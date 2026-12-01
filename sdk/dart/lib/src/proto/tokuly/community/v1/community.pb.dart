// This is a generated file - do not edit.
//
// Generated from tokuly/community/v1/community.proto.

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
import 'community.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'community.pbenum.dart';

/// One rule of a community.
class Rule extends $pb.GeneratedMessage {
  factory Rule({
    $core.String? title,
    $core.String? body,
  }) {
    final result = Rule._();
    if (title != null) result.title = title;
    if (body != null) result.body = body;
    return result;
  }

  Rule._();

  factory Rule.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Rule()..mergeFromBuffer(data, registry);
  factory Rule.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Rule()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Rule',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Rule.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'body')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Rule clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Rule copyWith(void Function(Rule) updates) =>
      super.copyWith((message) => updates(message as Rule)) as Rule;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Rule() / Rule.new instead')
  static Rule create() => Rule._();
  static $pb.GeneratedMessage $_createMessage() => Rule._();
  @$core.override
  Rule createEmptyInstance() => Rule._();
  @$core.pragma('dart2js:noInline')
  static Rule getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Rule>(Rule.$_createMessage);
  static Rule? _defaultInstance;

  /// 1-80 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// At most 500 characters.
  @$pb.TagNumber(2)
  $core.String get body => $_getSZ(1);
  @$pb.TagNumber(2)
  set body($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBody() => $_has(1);
  @$pb.TagNumber(2)
  void clearBody() => $_clearField(2);
}

/// Wrapper so an update can tell "leave the rules alone" from "no rules".
class RuleList extends $pb.GeneratedMessage {
  factory RuleList({
    $core.Iterable<Rule>? rules,
  }) {
    final result = RuleList._();
    if (rules != null) result.rules.addAll(rules);
    return result;
  }

  RuleList._();

  factory RuleList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RuleList()..mergeFromBuffer(data, registry);
  factory RuleList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RuleList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RuleList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RuleList.$_createMessage)
    ..pPM<Rule>(1, _omitFieldNames ? '' : 'rules',
        subBuilder: Rule.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RuleList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RuleList copyWith(void Function(RuleList) updates) =>
      super.copyWith((message) => updates(message as RuleList)) as RuleList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RuleList() / RuleList.new instead')
  static RuleList create() => RuleList._();
  static $pb.GeneratedMessage $_createMessage() => RuleList._();
  @$core.override
  RuleList createEmptyInstance() => RuleList._();
  @$core.pragma('dart2js:noInline')
  static RuleList getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RuleList>(RuleList.$_createMessage);
  static RuleList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Rule> get rules => $_getList(0);
}

/// Wrapper so an update can tell "leave the list alone" from "empty list".
class StringList extends $pb.GeneratedMessage {
  factory StringList({
    $core.Iterable<$core.String>? values,
  }) {
    final result = StringList._();
    if (values != null) result.values.addAll(values);
    return result;
  }

  StringList._();

  factory StringList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StringList()..mergeFromBuffer(data, registry);
  factory StringList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StringList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StringList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: StringList.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'values')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StringList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StringList copyWith(void Function(StringList) updates) =>
      super.copyWith((message) => updates(message as StringList)) as StringList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StringList() / StringList.new instead')
  static StringList create() => StringList._();
  static $pb.GeneratedMessage $_createMessage() => StringList._();
  @$core.override
  StringList createEmptyInstance() => StringList._();
  @$core.pragma('dart2js:noInline')
  static StringList getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StringList>(StringList.$_createMessage);
  static StringList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get values => $_getList(0);
}

/// Switches the staff can flip.
class CommunitySettings extends $pb.GeneratedMessage {
  factory CommunitySettings({
    $core.bool? membersCanInvite,
    $core.bool? membersCanCreateEvents,
  }) {
    final result = CommunitySettings._();
    if (membersCanInvite != null) result.membersCanInvite = membersCanInvite;
    if (membersCanCreateEvents != null)
      result.membersCanCreateEvents = membersCanCreateEvents;
    return result;
  }

  CommunitySettings._();

  factory CommunitySettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommunitySettings()..mergeFromBuffer(data, registry);
  factory CommunitySettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommunitySettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommunitySettings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CommunitySettings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'membersCanInvite')
    ..aOB(2, _omitFieldNames ? '' : 'membersCanCreateEvents')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommunitySettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommunitySettings copyWith(void Function(CommunitySettings) updates) =>
      super.copyWith((message) => updates(message as CommunitySettings))
          as CommunitySettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommunitySettings() / CommunitySettings.new instead')
  static CommunitySettings create() => CommunitySettings._();
  static $pb.GeneratedMessage $_createMessage() => CommunitySettings._();
  @$core.override
  CommunitySettings createEmptyInstance() => CommunitySettings._();
  @$core.pragma('dart2js:noInline')
  static CommunitySettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommunitySettings>(
          CommunitySettings.$_createMessage);
  static CommunitySettings? _defaultInstance;

  /// Plain members may create invites (otherwise moderators and up).
  @$pb.TagNumber(1)
  $core.bool get membersCanInvite => $_getBF(0);
  @$pb.TagNumber(1)
  set membersCanInvite($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMembersCanInvite() => $_has(0);
  @$pb.TagNumber(1)
  void clearMembersCanInvite() => $_clearField(1);

  /// Plain members may create events (otherwise moderators and up).
  @$pb.TagNumber(2)
  $core.bool get membersCanCreateEvents => $_getBF(1);
  @$pb.TagNumber(2)
  set membersCanCreateEvents($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMembersCanCreateEvents() => $_has(1);
  @$pb.TagNumber(2)
  void clearMembersCanCreateEvents() => $_clearField(2);
}

class Community extends $pb.GeneratedMessage {
  factory Community({
    $core.String? id,
    $core.String? handle,
    $core.String? name,
    $core.String? description,
    $0.Image? icon,
    $0.Image? banner,
    $core.Iterable<Rule>? rules,
    $core.Iterable<$core.String>? tags,
    CommunityCategory? category,
    $core.String? language,
    CommunityVisibility? visibility,
    $core.String? schoolName,
    $core.int? memberCount,
    $core.int? threadCount,
    $0.UserSummary? owner,
    $core.Iterable<$core.String>? joinQuestions,
    CommunitySettings? settings,
    $1.Timestamp? createdAt,
    $1.Timestamp? lastActivityAt,
    $core.int? maxMembers,
    CommunityViewer? viewer,
  }) {
    final result = Community._();
    if (id != null) result.id = id;
    if (handle != null) result.handle = handle;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (icon != null) result.icon = icon;
    if (banner != null) result.banner = banner;
    if (rules != null) result.rules.addAll(rules);
    if (tags != null) result.tags.addAll(tags);
    if (category != null) result.category = category;
    if (language != null) result.language = language;
    if (visibility != null) result.visibility = visibility;
    if (schoolName != null) result.schoolName = schoolName;
    if (memberCount != null) result.memberCount = memberCount;
    if (threadCount != null) result.threadCount = threadCount;
    if (owner != null) result.owner = owner;
    if (joinQuestions != null) result.joinQuestions.addAll(joinQuestions);
    if (settings != null) result.settings = settings;
    if (createdAt != null) result.createdAt = createdAt;
    if (lastActivityAt != null) result.lastActivityAt = lastActivityAt;
    if (maxMembers != null) result.maxMembers = maxMembers;
    if (viewer != null) result.viewer = viewer;
    return result;
  }

  Community._();

  factory Community.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Community()..mergeFromBuffer(data, registry);
  factory Community.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Community()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Community',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Community.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOM<$0.Image>(5, _omitFieldNames ? '' : 'icon',
        subBuilder: $0.Image.$_createMessage)
    ..aOM<$0.Image>(6, _omitFieldNames ? '' : 'banner',
        subBuilder: $0.Image.$_createMessage)
    ..pPM<Rule>(7, _omitFieldNames ? '' : 'rules',
        subBuilder: Rule.$_createMessage)
    ..pPS(8, _omitFieldNames ? '' : 'tags')
    ..aE<CommunityCategory>(9, _omitFieldNames ? '' : 'category',
        enumValues: CommunityCategory.values)
    ..aOS(10, _omitFieldNames ? '' : 'language')
    ..aE<CommunityVisibility>(11, _omitFieldNames ? '' : 'visibility',
        enumValues: CommunityVisibility.values)
    ..aOS(12, _omitFieldNames ? '' : 'schoolName')
    ..aI(13, _omitFieldNames ? '' : 'memberCount')
    ..aI(14, _omitFieldNames ? '' : 'threadCount')
    ..aOM<$0.UserSummary>(15, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPS(16, _omitFieldNames ? '' : 'joinQuestions')
    ..aOM<CommunitySettings>(17, _omitFieldNames ? '' : 'settings',
        subBuilder: CommunitySettings.$_createMessage)
    ..aOM<$1.Timestamp>(18, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(19, _omitFieldNames ? '' : 'lastActivityAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(20, _omitFieldNames ? '' : 'maxMembers')
    ..aOM<CommunityViewer>(21, _omitFieldNames ? '' : 'viewer',
        subBuilder: CommunityViewer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Community clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Community copyWith(void Function(Community) updates) =>
      super.copyWith((message) => updates(message as Community)) as Community;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Community() / Community.new instead')
  static Community create() => Community._();
  static $pb.GeneratedMessage $_createMessage() => Community._();
  @$core.override
  Community createEmptyInstance() => Community._();
  @$core.pragma('dart2js:noInline')
  static Community getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Community>(Community.$_createMessage);
  static Community? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Unique among communities (a namespace of its own, same format as user
  /// handles), without a leading '+'.
  @$pb.TagNumber(2)
  $core.String get handle => $_getSZ(1);
  @$pb.TagNumber(2)
  set handle($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHandle() => $_has(1);
  @$pb.TagNumber(2)
  void clearHandle() => $_clearField(2);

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
  $0.Image get icon => $_getN(4);
  @$pb.TagNumber(5)
  set icon($0.Image value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasIcon() => $_has(4);
  @$pb.TagNumber(5)
  void clearIcon() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Image ensureIcon() => $_ensure(4);

  @$pb.TagNumber(6)
  $0.Image get banner => $_getN(5);
  @$pb.TagNumber(6)
  set banner($0.Image value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasBanner() => $_has(5);
  @$pb.TagNumber(6)
  void clearBanner() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Image ensureBanner() => $_ensure(5);

  /// In display order.
  @$pb.TagNumber(7)
  $pb.PbList<Rule> get rules => $_getList(6);

  /// Normalized (lowercase, no '#'), at most 10.
  @$pb.TagNumber(8)
  $pb.PbList<$core.String> get tags => $_getList(7);

  @$pb.TagNumber(9)
  CommunityCategory get category => $_getN(8);
  @$pb.TagNumber(9)
  set category(CommunityCategory value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCategory() => $_has(8);
  @$pb.TagNumber(9)
  void clearCategory() => $_clearField(9);

  /// Main language as a locale tag, e.g. "ja".
  @$pb.TagNumber(10)
  $core.String get language => $_getSZ(9);
  @$pb.TagNumber(10)
  set language($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasLanguage() => $_has(9);
  @$pb.TagNumber(10)
  void clearLanguage() => $_clearField(10);

  @$pb.TagNumber(11)
  CommunityVisibility get visibility => $_getN(10);
  @$pb.TagNumber(11)
  set visibility(CommunityVisibility value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasVisibility() => $_has(10);
  @$pb.TagNumber(11)
  void clearVisibility() => $_clearField(11);

  /// The school a SCHOOL or CLUB community belongs to; empty otherwise.
  @$pb.TagNumber(12)
  $core.String get schoolName => $_getSZ(11);
  @$pb.TagNumber(12)
  set schoolName($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasSchoolName() => $_has(11);
  @$pb.TagNumber(12)
  void clearSchoolName() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.int get memberCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set memberCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasMemberCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearMemberCount() => $_clearField(13);

  /// Threads that are visible to members.
  @$pb.TagNumber(14)
  $core.int get threadCount => $_getIZ(13);
  @$pb.TagNumber(14)
  set threadCount($core.int value) => $_setSignedInt32(13, value);
  @$pb.TagNumber(14)
  $core.bool hasThreadCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearThreadCount() => $_clearField(14);

  @$pb.TagNumber(15)
  $0.UserSummary get owner => $_getN(14);
  @$pb.TagNumber(15)
  set owner($0.UserSummary value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasOwner() => $_has(14);
  @$pb.TagNumber(15)
  void clearOwner() => $_clearField(15);
  @$pb.TagNumber(15)
  $0.UserSummary ensureOwner() => $_ensure(14);

  /// Asked of people who request to join a restricted community.
  @$pb.TagNumber(16)
  $pb.PbList<$core.String> get joinQuestions => $_getList(15);

  @$pb.TagNumber(17)
  CommunitySettings get settings => $_getN(16);
  @$pb.TagNumber(17)
  set settings(CommunitySettings value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasSettings() => $_has(16);
  @$pb.TagNumber(17)
  void clearSettings() => $_clearField(17);
  @$pb.TagNumber(17)
  CommunitySettings ensureSettings() => $_ensure(16);

  @$pb.TagNumber(18)
  $1.Timestamp get createdAt => $_getN(17);
  @$pb.TagNumber(18)
  set createdAt($1.Timestamp value) => $_setField(18, value);
  @$pb.TagNumber(18)
  $core.bool hasCreatedAt() => $_has(17);
  @$pb.TagNumber(18)
  void clearCreatedAt() => $_clearField(18);
  @$pb.TagNumber(18)
  $1.Timestamp ensureCreatedAt() => $_ensure(17);

  /// When something was last posted.
  @$pb.TagNumber(19)
  $1.Timestamp get lastActivityAt => $_getN(18);
  @$pb.TagNumber(19)
  set lastActivityAt($1.Timestamp value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasLastActivityAt() => $_has(18);
  @$pb.TagNumber(19)
  void clearLastActivityAt() => $_clearField(19);
  @$pb.TagNumber(19)
  $1.Timestamp ensureLastActivityAt() => $_ensure(18);

  /// How many members the community may have.
  @$pb.TagNumber(20)
  $core.int get maxMembers => $_getIZ(19);
  @$pb.TagNumber(20)
  set maxMembers($core.int value) => $_setSignedInt32(19, value);
  @$pb.TagNumber(20)
  $core.bool hasMaxMembers() => $_has(19);
  @$pb.TagNumber(20)
  void clearMaxMembers() => $_clearField(20);

  /// The caller's relation to the community. Unset for anonymous callers.
  @$pb.TagNumber(21)
  CommunityViewer get viewer => $_getN(20);
  @$pb.TagNumber(21)
  set viewer(CommunityViewer value) => $_setField(21, value);
  @$pb.TagNumber(21)
  $core.bool hasViewer() => $_has(20);
  @$pb.TagNumber(21)
  void clearViewer() => $_clearField(21);
  @$pb.TagNumber(21)
  CommunityViewer ensureViewer() => $_ensure(20);
}

/// The caller's relation to a community.
class CommunityViewer extends $pb.GeneratedMessage {
  factory CommunityViewer({
    MembershipStatus? status,
    MemberRole? role,
    $core.Iterable<Permission>? permissions,
    NotificationLevel? notificationLevel,
    $core.bool? showOnProfile,
    $1.Timestamp? joinedAt,
    $1.Timestamp? timeoutUntil,
    $core.bool? hasUnread,
    $core.int? pendingRequestCount,
    $core.int? reviewQueueCount,
    $core.String? banReason,
    $1.Timestamp? banExpiresAt,
  }) {
    final result = CommunityViewer._();
    if (status != null) result.status = status;
    if (role != null) result.role = role;
    if (permissions != null) result.permissions.addAll(permissions);
    if (notificationLevel != null) result.notificationLevel = notificationLevel;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    if (joinedAt != null) result.joinedAt = joinedAt;
    if (timeoutUntil != null) result.timeoutUntil = timeoutUntil;
    if (hasUnread != null) result.hasUnread = hasUnread;
    if (pendingRequestCount != null)
      result.pendingRequestCount = pendingRequestCount;
    if (reviewQueueCount != null) result.reviewQueueCount = reviewQueueCount;
    if (banReason != null) result.banReason = banReason;
    if (banExpiresAt != null) result.banExpiresAt = banExpiresAt;
    return result;
  }

  CommunityViewer._();

  factory CommunityViewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommunityViewer()..mergeFromBuffer(data, registry);
  factory CommunityViewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommunityViewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommunityViewer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CommunityViewer.$_createMessage)
    ..aE<MembershipStatus>(1, _omitFieldNames ? '' : 'status',
        enumValues: MembershipStatus.values)
    ..aE<MemberRole>(2, _omitFieldNames ? '' : 'role',
        enumValues: MemberRole.values)
    ..pc<Permission>(
        3, _omitFieldNames ? '' : 'permissions', $pb.PbFieldType.KE,
        valueOf: Permission.valueOf,
        enumValues: Permission.values,
        defaultEnumValue: Permission.PERMISSION_UNSPECIFIED)
    ..aE<NotificationLevel>(4, _omitFieldNames ? '' : 'notificationLevel',
        enumValues: NotificationLevel.values)
    ..aOB(5, _omitFieldNames ? '' : 'showOnProfile')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'timeoutUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'hasUnread')
    ..aI(9, _omitFieldNames ? '' : 'pendingRequestCount')
    ..aI(10, _omitFieldNames ? '' : 'reviewQueueCount')
    ..aOS(11, _omitFieldNames ? '' : 'banReason')
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'banExpiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommunityViewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommunityViewer copyWith(void Function(CommunityViewer) updates) =>
      super.copyWith((message) => updates(message as CommunityViewer))
          as CommunityViewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommunityViewer() / CommunityViewer.new instead')
  static CommunityViewer create() => CommunityViewer._();
  static $pb.GeneratedMessage $_createMessage() => CommunityViewer._();
  @$core.override
  CommunityViewer createEmptyInstance() => CommunityViewer._();
  @$core.pragma('dart2js:noInline')
  static CommunityViewer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommunityViewer>(
          CommunityViewer.$_createMessage);
  static CommunityViewer? _defaultInstance;

  @$pb.TagNumber(1)
  MembershipStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(MembershipStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);

  /// Set for members.
  @$pb.TagNumber(2)
  MemberRole get role => $_getN(1);
  @$pb.TagNumber(2)
  set role(MemberRole value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRole() => $_has(1);
  @$pb.TagNumber(2)
  void clearRole() => $_clearField(2);

  /// What the caller may do here, per the permission table. Empty for non-members.
  @$pb.TagNumber(3)
  $pb.PbList<Permission> get permissions => $_getList(2);

  @$pb.TagNumber(4)
  NotificationLevel get notificationLevel => $_getN(3);
  @$pb.TagNumber(4)
  set notificationLevel(NotificationLevel value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasNotificationLevel() => $_has(3);
  @$pb.TagNumber(4)
  void clearNotificationLevel() => $_clearField(4);

  /// The membership shows on the caller's profile (public communities only).
  @$pb.TagNumber(5)
  $core.bool get showOnProfile => $_getBF(4);
  @$pb.TagNumber(5)
  set showOnProfile($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasShowOnProfile() => $_has(4);
  @$pb.TagNumber(5)
  void clearShowOnProfile() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get joinedAt => $_getN(5);
  @$pb.TagNumber(6)
  set joinedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasJoinedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearJoinedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureJoinedAt() => $_ensure(5);

  /// Set while the caller is timed out: no posting, voting or RSVP until then.
  @$pb.TagNumber(7)
  $1.Timestamp get timeoutUntil => $_getN(6);
  @$pb.TagNumber(7)
  set timeoutUntil($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasTimeoutUntil() => $_has(6);
  @$pb.TagNumber(7)
  void clearTimeoutUntil() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureTimeoutUntil() => $_ensure(6);

  /// Something was posted that the caller has not read.
  @$pb.TagNumber(8)
  $core.bool get hasUnread => $_getBF(7);
  @$pb.TagNumber(8)
  set hasUnread($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasHasUnread() => $_has(7);
  @$pb.TagNumber(8)
  void clearHasUnread() => $_clearField(8);

  /// Join requests waiting for a decision. Only for callers with MANAGE_MEMBERS.
  @$pb.TagNumber(9)
  $core.int get pendingRequestCount => $_getIZ(8);
  @$pb.TagNumber(9)
  set pendingRequestCount($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasPendingRequestCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearPendingRequestCount() => $_clearField(9);

  /// Hidden posts waiting for review. Only for callers with MODERATE_CONTENT.
  @$pb.TagNumber(10)
  $core.int get reviewQueueCount => $_getIZ(9);
  @$pb.TagNumber(10)
  set reviewQueueCount($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasReviewQueueCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearReviewQueueCount() => $_clearField(10);

  /// Set when the caller is banned.
  @$pb.TagNumber(11)
  $core.String get banReason => $_getSZ(10);
  @$pb.TagNumber(11)
  set banReason($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasBanReason() => $_has(10);
  @$pb.TagNumber(11)
  void clearBanReason() => $_clearField(11);

  /// When the ban ends; unset for a permanent ban.
  @$pb.TagNumber(12)
  $1.Timestamp get banExpiresAt => $_getN(11);
  @$pb.TagNumber(12)
  set banExpiresAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasBanExpiresAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearBanExpiresAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureBanExpiresAt() => $_ensure(11);
}

class Member extends $pb.GeneratedMessage {
  factory Member({
    $0.UserSummary? user,
    MemberRole? role,
    $1.Timestamp? joinedAt,
    $1.Timestamp? timeoutUntil,
    $core.String? timeoutReason,
  }) {
    final result = Member._();
    if (user != null) result.user = user;
    if (role != null) result.role = role;
    if (joinedAt != null) result.joinedAt = joinedAt;
    if (timeoutUntil != null) result.timeoutUntil = timeoutUntil;
    if (timeoutReason != null) result.timeoutReason = timeoutReason;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Member.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<MemberRole>(2, _omitFieldNames ? '' : 'role',
        enumValues: MemberRole.values)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'timeoutUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'timeoutReason')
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

  /// Set while the member is timed out. Shown to the staff and to the member.
  @$pb.TagNumber(4)
  $1.Timestamp get timeoutUntil => $_getN(3);
  @$pb.TagNumber(4)
  set timeoutUntil($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasTimeoutUntil() => $_has(3);
  @$pb.TagNumber(4)
  void clearTimeoutUntil() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureTimeoutUntil() => $_ensure(3);

  /// Shown to the staff and to the member.
  @$pb.TagNumber(5)
  $core.String get timeoutReason => $_getSZ(4);
  @$pb.TagNumber(5)
  set timeoutReason($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTimeoutReason() => $_has(4);
  @$pb.TagNumber(5)
  void clearTimeoutReason() => $_clearField(5);
}

/// An answer to one of the community's join questions.
class JoinAnswer extends $pb.GeneratedMessage {
  factory JoinAnswer({
    $core.String? question,
    $core.String? answer,
  }) {
    final result = JoinAnswer._();
    if (question != null) result.question = question;
    if (answer != null) result.answer = answer;
    return result;
  }

  JoinAnswer._();

  factory JoinAnswer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinAnswer()..mergeFromBuffer(data, registry);
  factory JoinAnswer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinAnswer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinAnswer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: JoinAnswer.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'question')
    ..aOS(2, _omitFieldNames ? '' : 'answer')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinAnswer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinAnswer copyWith(void Function(JoinAnswer) updates) =>
      super.copyWith((message) => updates(message as JoinAnswer)) as JoinAnswer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinAnswer() / JoinAnswer.new instead')
  static JoinAnswer create() => JoinAnswer._();
  static $pb.GeneratedMessage $_createMessage() => JoinAnswer._();
  @$core.override
  JoinAnswer createEmptyInstance() => JoinAnswer._();
  @$core.pragma('dart2js:noInline')
  static JoinAnswer getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<JoinAnswer>(JoinAnswer.$_createMessage);
  static JoinAnswer? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get question => $_getSZ(0);
  @$pb.TagNumber(1)
  set question($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);

  /// At most 500 characters.
  @$pb.TagNumber(2)
  $core.String get answer => $_getSZ(1);
  @$pb.TagNumber(2)
  set answer($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAnswer() => $_has(1);
  @$pb.TagNumber(2)
  void clearAnswer() => $_clearField(2);
}

class JoinRequest extends $pb.GeneratedMessage {
  factory JoinRequest({
    $core.String? id,
    $core.String? communityId,
    $0.UserSummary? user,
    $core.Iterable<JoinAnswer>? answers,
    $1.Timestamp? createdAt,
  }) {
    final result = JoinRequest._();
    if (id != null) result.id = id;
    if (communityId != null) result.communityId = communityId;
    if (user != null) result.user = user;
    if (answers != null) result.answers.addAll(answers);
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  JoinRequest._();

  factory JoinRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinRequest()..mergeFromBuffer(data, registry);
  factory JoinRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: JoinRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'communityId')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPM<JoinAnswer>(4, _omitFieldNames ? '' : 'answers',
        subBuilder: JoinAnswer.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinRequest copyWith(void Function(JoinRequest) updates) =>
      super.copyWith((message) => updates(message as JoinRequest))
          as JoinRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinRequest() / JoinRequest.new instead')
  static JoinRequest create() => JoinRequest._();
  static $pb.GeneratedMessage $_createMessage() => JoinRequest._();
  @$core.override
  JoinRequest createEmptyInstance() => JoinRequest._();
  @$core.pragma('dart2js:noInline')
  static JoinRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<JoinRequest>(
          JoinRequest.$_createMessage);
  static JoinRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get communityId => $_getSZ(1);
  @$pb.TagNumber(2)
  set communityId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCommunityId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommunityId() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.UserSummary get user => $_getN(2);
  @$pb.TagNumber(3)
  set user($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUser() => $_has(2);
  @$pb.TagNumber(3)
  void clearUser() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureUser() => $_ensure(2);

  @$pb.TagNumber(4)
  $pb.PbList<JoinAnswer> get answers => $_getList(3);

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

/// An invite: a code, the link that carries it, and the QR code clients draw
/// from the link.
class Invite extends $pb.GeneratedMessage {
  factory Invite({
    $core.String? id,
    $core.String? communityId,
    $core.String? code,
    $core.String? url,
    $0.UserSummary? creator,
    $1.Timestamp? expiresAt,
    $core.int? maxUses,
    $core.int? useCount,
    $core.String? note,
    $1.Timestamp? createdAt,
  }) {
    final result = Invite._();
    if (id != null) result.id = id;
    if (communityId != null) result.communityId = communityId;
    if (code != null) result.code = code;
    if (url != null) result.url = url;
    if (creator != null) result.creator = creator;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (maxUses != null) result.maxUses = maxUses;
    if (useCount != null) result.useCount = useCount;
    if (note != null) result.note = note;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  Invite._();

  factory Invite.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Invite()..mergeFromBuffer(data, registry);
  factory Invite.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Invite()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Invite',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Invite.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'communityId')
    ..aOS(3, _omitFieldNames ? '' : 'code')
    ..aOS(4, _omitFieldNames ? '' : 'url')
    ..aOM<$0.UserSummary>(5, _omitFieldNames ? '' : 'creator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(7, _omitFieldNames ? '' : 'maxUses')
    ..aI(8, _omitFieldNames ? '' : 'useCount')
    ..aOS(9, _omitFieldNames ? '' : 'note')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Invite clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Invite copyWith(void Function(Invite) updates) =>
      super.copyWith((message) => updates(message as Invite)) as Invite;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Invite() / Invite.new instead')
  static Invite create() => Invite._();
  static $pb.GeneratedMessage $_createMessage() => Invite._();
  @$core.override
  Invite createEmptyInstance() => Invite._();
  @$core.pragma('dart2js:noInline')
  static Invite getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Invite>(Invite.$_createMessage);
  static Invite? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get communityId => $_getSZ(1);
  @$pb.TagNumber(2)
  set communityId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCommunityId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommunityId() => $_clearField(2);

  /// 10 characters, case-sensitive.
  @$pb.TagNumber(3)
  $core.String get code => $_getSZ(2);
  @$pb.TagNumber(3)
  set code($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCode() => $_has(2);
  @$pb.TagNumber(3)
  void clearCode() => $_clearField(3);

  /// Link into the web app that opens the invite; also the QR payload.
  @$pb.TagNumber(4)
  $core.String get url => $_getSZ(3);
  @$pb.TagNumber(4)
  set url($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearUrl() => $_clearField(4);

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

  /// Unset = never expires.
  @$pb.TagNumber(6)
  $1.Timestamp get expiresAt => $_getN(5);
  @$pb.TagNumber(6)
  set expiresAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasExpiresAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearExpiresAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureExpiresAt() => $_ensure(5);

  /// 0 = unlimited.
  @$pb.TagNumber(7)
  $core.int get maxUses => $_getIZ(6);
  @$pb.TagNumber(7)
  set maxUses($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMaxUses() => $_has(6);
  @$pb.TagNumber(7)
  void clearMaxUses() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get useCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set useCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasUseCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearUseCount() => $_clearField(8);

  /// A label for the staff, at most 100 characters.
  @$pb.TagNumber(9)
  $core.String get note => $_getSZ(8);
  @$pb.TagNumber(9)
  set note($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasNote() => $_has(8);
  @$pb.TagNumber(9)
  void clearNote() => $_clearField(9);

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
}

class CreateCommunityRequest extends $pb.GeneratedMessage {
  factory CreateCommunityRequest({
    $core.String? name,
    $core.String? handle,
    $core.String? description,
    CommunityCategory? category,
    CommunityVisibility? visibility,
    $core.String? language,
    $core.Iterable<$core.String>? tags,
    $core.Iterable<Rule>? rules,
    $core.Iterable<$core.String>? joinQuestions,
    $core.String? iconAssetId,
    $core.String? bannerAssetId,
    $core.String? schoolName,
    CommunitySettings? settings,
  }) {
    final result = CreateCommunityRequest._();
    if (name != null) result.name = name;
    if (handle != null) result.handle = handle;
    if (description != null) result.description = description;
    if (category != null) result.category = category;
    if (visibility != null) result.visibility = visibility;
    if (language != null) result.language = language;
    if (tags != null) result.tags.addAll(tags);
    if (rules != null) result.rules.addAll(rules);
    if (joinQuestions != null) result.joinQuestions.addAll(joinQuestions);
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    if (bannerAssetId != null) result.bannerAssetId = bannerAssetId;
    if (schoolName != null) result.schoolName = schoolName;
    if (settings != null) result.settings = settings;
    return result;
  }

  CreateCommunityRequest._();

  factory CreateCommunityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCommunityRequest()..mergeFromBuffer(data, registry);
  factory CreateCommunityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCommunityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCommunityRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateCommunityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aE<CommunityCategory>(4, _omitFieldNames ? '' : 'category',
        enumValues: CommunityCategory.values)
    ..aE<CommunityVisibility>(5, _omitFieldNames ? '' : 'visibility',
        enumValues: CommunityVisibility.values)
    ..aOS(6, _omitFieldNames ? '' : 'language')
    ..pPS(7, _omitFieldNames ? '' : 'tags')
    ..pPM<Rule>(8, _omitFieldNames ? '' : 'rules',
        subBuilder: Rule.$_createMessage)
    ..pPS(9, _omitFieldNames ? '' : 'joinQuestions')
    ..aOS(10, _omitFieldNames ? '' : 'iconAssetId')
    ..aOS(11, _omitFieldNames ? '' : 'bannerAssetId')
    ..aOS(12, _omitFieldNames ? '' : 'schoolName')
    ..aOM<CommunitySettings>(13, _omitFieldNames ? '' : 'settings',
        subBuilder: CommunitySettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCommunityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCommunityRequest copyWith(
          void Function(CreateCommunityRequest) updates) =>
      super.copyWith((message) => updates(message as CreateCommunityRequest))
          as CreateCommunityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCommunityRequest() / CreateCommunityRequest.new instead')
  static CreateCommunityRequest create() => CreateCommunityRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateCommunityRequest._();
  @$core.override
  CreateCommunityRequest createEmptyInstance() => CreateCommunityRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateCommunityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCommunityRequest>(
          CreateCommunityRequest.$_createMessage);
  static CreateCommunityRequest? _defaultInstance;

  /// 1-50 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// 3-24 characters: a-z, 0-9, _ and -.
  @$pb.TagNumber(2)
  $core.String get handle => $_getSZ(1);
  @$pb.TagNumber(2)
  set handle($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHandle() => $_has(1);
  @$pb.TagNumber(2)
  void clearHandle() => $_clearField(2);

  /// At most 1000 characters.
  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  CommunityCategory get category => $_getN(3);
  @$pb.TagNumber(4)
  set category(CommunityCategory value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCategory() => $_has(3);
  @$pb.TagNumber(4)
  void clearCategory() => $_clearField(4);

  @$pb.TagNumber(5)
  CommunityVisibility get visibility => $_getN(4);
  @$pb.TagNumber(5)
  set visibility(CommunityVisibility value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasVisibility() => $_has(4);
  @$pb.TagNumber(5)
  void clearVisibility() => $_clearField(5);

  /// Locale tag; empty = the creator's language.
  @$pb.TagNumber(6)
  $core.String get language => $_getSZ(5);
  @$pb.TagNumber(6)
  set language($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLanguage() => $_has(5);
  @$pb.TagNumber(6)
  void clearLanguage() => $_clearField(6);

  /// At most 10, each at most 30 characters.
  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get tags => $_getList(6);

  @$pb.TagNumber(8)
  $pb.PbList<Rule> get rules => $_getList(7);

  /// At most 5, each at most 200 characters.
  @$pb.TagNumber(9)
  $pb.PbList<$core.String> get joinQuestions => $_getList(8);

  /// Image upload, purpose COMMUNITY_ICON (AVATAR and CHANNEL_ICON uploads are
  /// accepted too); empty = no icon.
  @$pb.TagNumber(10)
  $core.String get iconAssetId => $_getSZ(9);
  @$pb.TagNumber(10)
  set iconAssetId($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasIconAssetId() => $_has(9);
  @$pb.TagNumber(10)
  void clearIconAssetId() => $_clearField(10);

  /// Image upload, purpose COMMUNITY_BANNER (BANNER and CHANNEL_BANNER uploads
  /// are accepted too); empty = no banner.
  @$pb.TagNumber(11)
  $core.String get bannerAssetId => $_getSZ(10);
  @$pb.TagNumber(11)
  set bannerAssetId($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasBannerAssetId() => $_has(10);
  @$pb.TagNumber(11)
  void clearBannerAssetId() => $_clearField(11);

  /// For SCHOOL and CLUB communities; empty = the creator's school.
  @$pb.TagNumber(12)
  $core.String get schoolName => $_getSZ(11);
  @$pb.TagNumber(12)
  set schoolName($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasSchoolName() => $_has(11);
  @$pb.TagNumber(12)
  void clearSchoolName() => $_clearField(12);

  @$pb.TagNumber(13)
  CommunitySettings get settings => $_getN(12);
  @$pb.TagNumber(13)
  set settings(CommunitySettings value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasSettings() => $_has(12);
  @$pb.TagNumber(13)
  void clearSettings() => $_clearField(13);
  @$pb.TagNumber(13)
  CommunitySettings ensureSettings() => $_ensure(12);
}

class CreateCommunityResponse extends $pb.GeneratedMessage {
  factory CreateCommunityResponse({
    Community? community,
  }) {
    final result = CreateCommunityResponse._();
    if (community != null) result.community = community;
    return result;
  }

  CreateCommunityResponse._();

  factory CreateCommunityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCommunityResponse()..mergeFromBuffer(data, registry);
  factory CreateCommunityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateCommunityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateCommunityResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateCommunityResponse.$_createMessage)
    ..aOM<Community>(1, _omitFieldNames ? '' : 'community',
        subBuilder: Community.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCommunityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateCommunityResponse copyWith(
          void Function(CreateCommunityResponse) updates) =>
      super.copyWith((message) => updates(message as CreateCommunityResponse))
          as CreateCommunityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateCommunityResponse() / CreateCommunityResponse.new instead')
  static CreateCommunityResponse create() => CreateCommunityResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateCommunityResponse._();
  @$core.override
  CreateCommunityResponse createEmptyInstance() => CreateCommunityResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateCommunityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateCommunityResponse>(
          CreateCommunityResponse.$_createMessage);
  static CreateCommunityResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Community get community => $_getN(0);
  @$pb.TagNumber(1)
  set community(Community value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunity() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunity() => $_clearField(1);
  @$pb.TagNumber(1)
  Community ensureCommunity() => $_ensure(0);
}

class GetCommunityRequest extends $pb.GeneratedMessage {
  factory GetCommunityRequest({
    $core.String? communityId,
  }) {
    final result = GetCommunityRequest._();
    if (communityId != null) result.communityId = communityId;
    return result;
  }

  GetCommunityRequest._();

  factory GetCommunityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCommunityRequest()..mergeFromBuffer(data, registry);
  factory GetCommunityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCommunityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCommunityRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetCommunityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCommunityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCommunityRequest copyWith(void Function(GetCommunityRequest) updates) =>
      super.copyWith((message) => updates(message as GetCommunityRequest))
          as GetCommunityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetCommunityRequest() / GetCommunityRequest.new instead')
  static GetCommunityRequest create() => GetCommunityRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCommunityRequest._();
  @$core.override
  GetCommunityRequest createEmptyInstance() => GetCommunityRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCommunityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCommunityRequest>(
          GetCommunityRequest.$_createMessage);
  static GetCommunityRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);
}

class GetCommunityResponse extends $pb.GeneratedMessage {
  factory GetCommunityResponse({
    Community? community,
  }) {
    final result = GetCommunityResponse._();
    if (community != null) result.community = community;
    return result;
  }

  GetCommunityResponse._();

  factory GetCommunityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCommunityResponse()..mergeFromBuffer(data, registry);
  factory GetCommunityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCommunityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCommunityResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetCommunityResponse.$_createMessage)
    ..aOM<Community>(1, _omitFieldNames ? '' : 'community',
        subBuilder: Community.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCommunityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCommunityResponse copyWith(void Function(GetCommunityResponse) updates) =>
      super.copyWith((message) => updates(message as GetCommunityResponse))
          as GetCommunityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCommunityResponse() / GetCommunityResponse.new instead')
  static GetCommunityResponse create() => GetCommunityResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCommunityResponse._();
  @$core.override
  GetCommunityResponse createEmptyInstance() => GetCommunityResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCommunityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCommunityResponse>(
          GetCommunityResponse.$_createMessage);
  static GetCommunityResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Community get community => $_getN(0);
  @$pb.TagNumber(1)
  set community(Community value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunity() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunity() => $_clearField(1);
  @$pb.TagNumber(1)
  Community ensureCommunity() => $_ensure(0);
}

class UpdateCommunityRequest extends $pb.GeneratedMessage {
  factory UpdateCommunityRequest({
    $core.String? communityId,
    $core.String? name,
    $core.String? handle,
    $core.String? description,
    CommunityCategory? category,
    CommunityVisibility? visibility,
    $core.String? language,
    StringList? tags,
    RuleList? rules,
    StringList? joinQuestions,
    $core.String? iconAssetId,
    $core.String? bannerAssetId,
    $core.String? schoolName,
    CommunitySettings? settings,
  }) {
    final result = UpdateCommunityRequest._();
    if (communityId != null) result.communityId = communityId;
    if (name != null) result.name = name;
    if (handle != null) result.handle = handle;
    if (description != null) result.description = description;
    if (category != null) result.category = category;
    if (visibility != null) result.visibility = visibility;
    if (language != null) result.language = language;
    if (tags != null) result.tags = tags;
    if (rules != null) result.rules = rules;
    if (joinQuestions != null) result.joinQuestions = joinQuestions;
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    if (bannerAssetId != null) result.bannerAssetId = bannerAssetId;
    if (schoolName != null) result.schoolName = schoolName;
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateCommunityRequest._();

  factory UpdateCommunityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCommunityRequest()..mergeFromBuffer(data, registry);
  factory UpdateCommunityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCommunityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCommunityRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateCommunityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'handle')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aE<CommunityCategory>(5, _omitFieldNames ? '' : 'category',
        enumValues: CommunityCategory.values)
    ..aE<CommunityVisibility>(6, _omitFieldNames ? '' : 'visibility',
        enumValues: CommunityVisibility.values)
    ..aOS(7, _omitFieldNames ? '' : 'language')
    ..aOM<StringList>(8, _omitFieldNames ? '' : 'tags',
        subBuilder: StringList.$_createMessage)
    ..aOM<RuleList>(9, _omitFieldNames ? '' : 'rules',
        subBuilder: RuleList.$_createMessage)
    ..aOM<StringList>(10, _omitFieldNames ? '' : 'joinQuestions',
        subBuilder: StringList.$_createMessage)
    ..aOS(11, _omitFieldNames ? '' : 'iconAssetId')
    ..aOS(12, _omitFieldNames ? '' : 'bannerAssetId')
    ..aOS(13, _omitFieldNames ? '' : 'schoolName')
    ..aOM<CommunitySettings>(14, _omitFieldNames ? '' : 'settings',
        subBuilder: CommunitySettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCommunityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCommunityRequest copyWith(
          void Function(UpdateCommunityRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateCommunityRequest))
          as UpdateCommunityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCommunityRequest() / UpdateCommunityRequest.new instead')
  static UpdateCommunityRequest create() => UpdateCommunityRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCommunityRequest._();
  @$core.override
  UpdateCommunityRequest createEmptyInstance() => UpdateCommunityRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateCommunityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCommunityRequest>(
          UpdateCommunityRequest.$_createMessage);
  static UpdateCommunityRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get handle => $_getSZ(2);
  @$pb.TagNumber(3)
  set handle($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHandle() => $_has(2);
  @$pb.TagNumber(3)
  void clearHandle() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  CommunityCategory get category => $_getN(4);
  @$pb.TagNumber(5)
  set category(CommunityCategory value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCategory() => $_has(4);
  @$pb.TagNumber(5)
  void clearCategory() => $_clearField(5);

  @$pb.TagNumber(6)
  CommunityVisibility get visibility => $_getN(5);
  @$pb.TagNumber(6)
  set visibility(CommunityVisibility value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasVisibility() => $_has(5);
  @$pb.TagNumber(6)
  void clearVisibility() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get language => $_getSZ(6);
  @$pb.TagNumber(7)
  set language($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasLanguage() => $_has(6);
  @$pb.TagNumber(7)
  void clearLanguage() => $_clearField(7);

  @$pb.TagNumber(8)
  StringList get tags => $_getN(7);
  @$pb.TagNumber(8)
  set tags(StringList value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasTags() => $_has(7);
  @$pb.TagNumber(8)
  void clearTags() => $_clearField(8);
  @$pb.TagNumber(8)
  StringList ensureTags() => $_ensure(7);

  @$pb.TagNumber(9)
  RuleList get rules => $_getN(8);
  @$pb.TagNumber(9)
  set rules(RuleList value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasRules() => $_has(8);
  @$pb.TagNumber(9)
  void clearRules() => $_clearField(9);
  @$pb.TagNumber(9)
  RuleList ensureRules() => $_ensure(8);

  @$pb.TagNumber(10)
  StringList get joinQuestions => $_getN(9);
  @$pb.TagNumber(10)
  set joinQuestions(StringList value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasJoinQuestions() => $_has(9);
  @$pb.TagNumber(10)
  void clearJoinQuestions() => $_clearField(10);
  @$pb.TagNumber(10)
  StringList ensureJoinQuestions() => $_ensure(9);

  /// Empty string removes the icon.
  @$pb.TagNumber(11)
  $core.String get iconAssetId => $_getSZ(10);
  @$pb.TagNumber(11)
  set iconAssetId($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasIconAssetId() => $_has(10);
  @$pb.TagNumber(11)
  void clearIconAssetId() => $_clearField(11);

  /// Empty string removes the banner.
  @$pb.TagNumber(12)
  $core.String get bannerAssetId => $_getSZ(11);
  @$pb.TagNumber(12)
  set bannerAssetId($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasBannerAssetId() => $_has(11);
  @$pb.TagNumber(12)
  void clearBannerAssetId() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.String get schoolName => $_getSZ(12);
  @$pb.TagNumber(13)
  set schoolName($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasSchoolName() => $_has(12);
  @$pb.TagNumber(13)
  void clearSchoolName() => $_clearField(13);

  @$pb.TagNumber(14)
  CommunitySettings get settings => $_getN(13);
  @$pb.TagNumber(14)
  set settings(CommunitySettings value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasSettings() => $_has(13);
  @$pb.TagNumber(14)
  void clearSettings() => $_clearField(14);
  @$pb.TagNumber(14)
  CommunitySettings ensureSettings() => $_ensure(13);
}

class UpdateCommunityResponse extends $pb.GeneratedMessage {
  factory UpdateCommunityResponse({
    Community? community,
  }) {
    final result = UpdateCommunityResponse._();
    if (community != null) result.community = community;
    return result;
  }

  UpdateCommunityResponse._();

  factory UpdateCommunityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCommunityResponse()..mergeFromBuffer(data, registry);
  factory UpdateCommunityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateCommunityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateCommunityResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateCommunityResponse.$_createMessage)
    ..aOM<Community>(1, _omitFieldNames ? '' : 'community',
        subBuilder: Community.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCommunityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateCommunityResponse copyWith(
          void Function(UpdateCommunityResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateCommunityResponse))
          as UpdateCommunityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateCommunityResponse() / UpdateCommunityResponse.new instead')
  static UpdateCommunityResponse create() => UpdateCommunityResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateCommunityResponse._();
  @$core.override
  UpdateCommunityResponse createEmptyInstance() => UpdateCommunityResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateCommunityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateCommunityResponse>(
          UpdateCommunityResponse.$_createMessage);
  static UpdateCommunityResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Community get community => $_getN(0);
  @$pb.TagNumber(1)
  set community(Community value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunity() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunity() => $_clearField(1);
  @$pb.TagNumber(1)
  Community ensureCommunity() => $_ensure(0);
}

class DeleteCommunityRequest extends $pb.GeneratedMessage {
  factory DeleteCommunityRequest({
    $core.String? communityId,
  }) {
    final result = DeleteCommunityRequest._();
    if (communityId != null) result.communityId = communityId;
    return result;
  }

  DeleteCommunityRequest._();

  factory DeleteCommunityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCommunityRequest()..mergeFromBuffer(data, registry);
  factory DeleteCommunityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCommunityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCommunityRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteCommunityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCommunityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCommunityRequest copyWith(
          void Function(DeleteCommunityRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteCommunityRequest))
          as DeleteCommunityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCommunityRequest() / DeleteCommunityRequest.new instead')
  static DeleteCommunityRequest create() => DeleteCommunityRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCommunityRequest._();
  @$core.override
  DeleteCommunityRequest createEmptyInstance() => DeleteCommunityRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteCommunityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCommunityRequest>(
          DeleteCommunityRequest.$_createMessage);
  static DeleteCommunityRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);
}

class DeleteCommunityResponse extends $pb.GeneratedMessage {
  factory DeleteCommunityResponse() => DeleteCommunityResponse._();

  DeleteCommunityResponse._();

  factory DeleteCommunityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCommunityResponse()..mergeFromBuffer(data, registry);
  factory DeleteCommunityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteCommunityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteCommunityResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteCommunityResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCommunityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteCommunityResponse copyWith(
          void Function(DeleteCommunityResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteCommunityResponse))
          as DeleteCommunityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteCommunityResponse() / DeleteCommunityResponse.new instead')
  static DeleteCommunityResponse create() => DeleteCommunityResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteCommunityResponse._();
  @$core.override
  DeleteCommunityResponse createEmptyInstance() => DeleteCommunityResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteCommunityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteCommunityResponse>(
          DeleteCommunityResponse.$_createMessage);
  static DeleteCommunityResponse? _defaultInstance;
}

class CheckHandleRequest extends $pb.GeneratedMessage {
  factory CheckHandleRequest({
    $core.String? handle,
  }) {
    final result = CheckHandleRequest._();
    if (handle != null) result.handle = handle;
    return result;
  }

  CheckHandleRequest._();

  factory CheckHandleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckHandleRequest()..mergeFromBuffer(data, registry);
  factory CheckHandleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckHandleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckHandleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CheckHandleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'handle')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckHandleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckHandleRequest copyWith(void Function(CheckHandleRequest) updates) =>
      super.copyWith((message) => updates(message as CheckHandleRequest))
          as CheckHandleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheckHandleRequest() / CheckHandleRequest.new instead')
  static CheckHandleRequest create() => CheckHandleRequest._();
  static $pb.GeneratedMessage $_createMessage() => CheckHandleRequest._();
  @$core.override
  CheckHandleRequest createEmptyInstance() => CheckHandleRequest._();
  @$core.pragma('dart2js:noInline')
  static CheckHandleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckHandleRequest>(
          CheckHandleRequest.$_createMessage);
  static CheckHandleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get handle => $_getSZ(0);
  @$pb.TagNumber(1)
  set handle($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHandle() => $_has(0);
  @$pb.TagNumber(1)
  void clearHandle() => $_clearField(1);
}

class CheckHandleResponse extends $pb.GeneratedMessage {
  factory CheckHandleResponse({
    $core.bool? available,
    $core.String? reason,
    $core.String? normalized,
  }) {
    final result = CheckHandleResponse._();
    if (available != null) result.available = available;
    if (reason != null) result.reason = reason;
    if (normalized != null) result.normalized = normalized;
    return result;
  }

  CheckHandleResponse._();

  factory CheckHandleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckHandleResponse()..mergeFromBuffer(data, registry);
  factory CheckHandleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckHandleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckHandleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CheckHandleResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'available')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..aOS(3, _omitFieldNames ? '' : 'normalized')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckHandleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckHandleResponse copyWith(void Function(CheckHandleResponse) updates) =>
      super.copyWith((message) => updates(message as CheckHandleResponse))
          as CheckHandleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CheckHandleResponse() / CheckHandleResponse.new instead')
  static CheckHandleResponse create() => CheckHandleResponse._();
  static $pb.GeneratedMessage $_createMessage() => CheckHandleResponse._();
  @$core.override
  CheckHandleResponse createEmptyInstance() => CheckHandleResponse._();
  @$core.pragma('dart2js:noInline')
  static CheckHandleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckHandleResponse>(
          CheckHandleResponse.$_createMessage);
  static CheckHandleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get available => $_getBF(0);
  @$pb.TagNumber(1)
  set available($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAvailable() => $_has(0);
  @$pb.TagNumber(1)
  void clearAvailable() => $_clearField(1);

  /// Why not, when not: HANDLE_INVALID, HANDLE_RESERVED or HANDLE_TAKEN.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  /// The handle as it would be stored (lowercased).
  @$pb.TagNumber(3)
  $core.String get normalized => $_getSZ(2);
  @$pb.TagNumber(3)
  set normalized($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNormalized() => $_has(2);
  @$pb.TagNumber(3)
  void clearNormalized() => $_clearField(3);
}

class TransferOwnershipRequest extends $pb.GeneratedMessage {
  factory TransferOwnershipRequest({
    $core.String? communityId,
    $core.String? userId,
  }) {
    final result = TransferOwnershipRequest._();
    if (communityId != null) result.communityId = communityId;
    if (userId != null) result.userId = userId;
    return result;
  }

  TransferOwnershipRequest._();

  factory TransferOwnershipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferOwnershipRequest()..mergeFromBuffer(data, registry);
  factory TransferOwnershipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferOwnershipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TransferOwnershipRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: TransferOwnershipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferOwnershipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferOwnershipRequest copyWith(
          void Function(TransferOwnershipRequest) updates) =>
      super.copyWith((message) => updates(message as TransferOwnershipRequest))
          as TransferOwnershipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TransferOwnershipRequest() / TransferOwnershipRequest.new instead')
  static TransferOwnershipRequest create() => TransferOwnershipRequest._();
  static $pb.GeneratedMessage $_createMessage() => TransferOwnershipRequest._();
  @$core.override
  TransferOwnershipRequest createEmptyInstance() =>
      TransferOwnershipRequest._();
  @$core.pragma('dart2js:noInline')
  static TransferOwnershipRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TransferOwnershipRequest>(
          TransferOwnershipRequest.$_createMessage);
  static TransferOwnershipRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// The member who becomes owner.
  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class TransferOwnershipResponse extends $pb.GeneratedMessage {
  factory TransferOwnershipResponse({
    Community? community,
  }) {
    final result = TransferOwnershipResponse._();
    if (community != null) result.community = community;
    return result;
  }

  TransferOwnershipResponse._();

  factory TransferOwnershipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferOwnershipResponse()..mergeFromBuffer(data, registry);
  factory TransferOwnershipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TransferOwnershipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TransferOwnershipResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: TransferOwnershipResponse.$_createMessage)
    ..aOM<Community>(1, _omitFieldNames ? '' : 'community',
        subBuilder: Community.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferOwnershipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TransferOwnershipResponse copyWith(
          void Function(TransferOwnershipResponse) updates) =>
      super.copyWith((message) => updates(message as TransferOwnershipResponse))
          as TransferOwnershipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TransferOwnershipResponse() / TransferOwnershipResponse.new instead')
  static TransferOwnershipResponse create() => TransferOwnershipResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      TransferOwnershipResponse._();
  @$core.override
  TransferOwnershipResponse createEmptyInstance() =>
      TransferOwnershipResponse._();
  @$core.pragma('dart2js:noInline')
  static TransferOwnershipResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TransferOwnershipResponse>(
          TransferOwnershipResponse.$_createMessage);
  static TransferOwnershipResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Community get community => $_getN(0);
  @$pb.TagNumber(1)
  set community(Community value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunity() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunity() => $_clearField(1);
  @$pb.TagNumber(1)
  Community ensureCommunity() => $_ensure(0);
}

class ListMyCommunitiesRequest extends $pb.GeneratedMessage {
  factory ListMyCommunitiesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListMyCommunitiesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListMyCommunitiesRequest._();

  factory ListMyCommunitiesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyCommunitiesRequest()..mergeFromBuffer(data, registry);
  factory ListMyCommunitiesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyCommunitiesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyCommunitiesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListMyCommunitiesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyCommunitiesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyCommunitiesRequest copyWith(
          void Function(ListMyCommunitiesRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyCommunitiesRequest))
          as ListMyCommunitiesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyCommunitiesRequest() / ListMyCommunitiesRequest.new instead')
  static ListMyCommunitiesRequest create() => ListMyCommunitiesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyCommunitiesRequest._();
  @$core.override
  ListMyCommunitiesRequest createEmptyInstance() =>
      ListMyCommunitiesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyCommunitiesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyCommunitiesRequest>(
          ListMyCommunitiesRequest.$_createMessage);
  static ListMyCommunitiesRequest? _defaultInstance;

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

class ListMyCommunitiesResponse extends $pb.GeneratedMessage {
  factory ListMyCommunitiesResponse({
    $core.Iterable<Community>? communities,
    $core.Iterable<Community>? requested,
    $0.PageInfo? page,
    $core.int? maxOwned,
    $core.int? ownedCount,
  }) {
    final result = ListMyCommunitiesResponse._();
    if (communities != null) result.communities.addAll(communities);
    if (requested != null) result.requested.addAll(requested);
    if (page != null) result.page = page;
    if (maxOwned != null) result.maxOwned = maxOwned;
    if (ownedCount != null) result.ownedCount = ownedCount;
    return result;
  }

  ListMyCommunitiesResponse._();

  factory ListMyCommunitiesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyCommunitiesResponse()..mergeFromBuffer(data, registry);
  factory ListMyCommunitiesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyCommunitiesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyCommunitiesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListMyCommunitiesResponse.$_createMessage)
    ..pPM<Community>(1, _omitFieldNames ? '' : 'communities',
        subBuilder: Community.$_createMessage)
    ..pPM<Community>(2, _omitFieldNames ? '' : 'requested',
        subBuilder: Community.$_createMessage)
    ..aOM<$0.PageInfo>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'maxOwned')
    ..aI(5, _omitFieldNames ? '' : 'ownedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyCommunitiesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyCommunitiesResponse copyWith(
          void Function(ListMyCommunitiesResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyCommunitiesResponse))
          as ListMyCommunitiesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyCommunitiesResponse() / ListMyCommunitiesResponse.new instead')
  static ListMyCommunitiesResponse create() => ListMyCommunitiesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListMyCommunitiesResponse._();
  @$core.override
  ListMyCommunitiesResponse createEmptyInstance() =>
      ListMyCommunitiesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyCommunitiesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyCommunitiesResponse>(
          ListMyCommunitiesResponse.$_createMessage);
  static ListMyCommunitiesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Community> get communities => $_getList(0);

  /// Communities the caller asked to join and waits for (first page only).
  @$pb.TagNumber(2)
  $pb.PbList<Community> get requested => $_getList(1);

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

  /// How many communities one account may own.
  @$pb.TagNumber(4)
  $core.int get maxOwned => $_getIZ(3);
  @$pb.TagNumber(4)
  set maxOwned($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasMaxOwned() => $_has(3);
  @$pb.TagNumber(4)
  void clearMaxOwned() => $_clearField(4);

  /// How many of them the caller owns.
  @$pb.TagNumber(5)
  $core.int get ownedCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set ownedCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasOwnedCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearOwnedCount() => $_clearField(5);
}

class ListUserCommunitiesRequest extends $pb.GeneratedMessage {
  factory ListUserCommunitiesRequest({
    $core.String? userId,
    $0.PageRequest? page,
  }) {
    final result = ListUserCommunitiesRequest._();
    if (userId != null) result.userId = userId;
    if (page != null) result.page = page;
    return result;
  }

  ListUserCommunitiesRequest._();

  factory ListUserCommunitiesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserCommunitiesRequest()..mergeFromBuffer(data, registry);
  factory ListUserCommunitiesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserCommunitiesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserCommunitiesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListUserCommunitiesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserCommunitiesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserCommunitiesRequest copyWith(
          void Function(ListUserCommunitiesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListUserCommunitiesRequest))
          as ListUserCommunitiesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserCommunitiesRequest() / ListUserCommunitiesRequest.new instead')
  static ListUserCommunitiesRequest create() => ListUserCommunitiesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListUserCommunitiesRequest._();
  @$core.override
  ListUserCommunitiesRequest createEmptyInstance() =>
      ListUserCommunitiesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUserCommunitiesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserCommunitiesRequest>(
          ListUserCommunitiesRequest.$_createMessage);
  static ListUserCommunitiesRequest? _defaultInstance;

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

class ListUserCommunitiesResponse extends $pb.GeneratedMessage {
  factory ListUserCommunitiesResponse({
    $core.Iterable<Community>? communities,
    $0.PageInfo? page,
  }) {
    final result = ListUserCommunitiesResponse._();
    if (communities != null) result.communities.addAll(communities);
    if (page != null) result.page = page;
    return result;
  }

  ListUserCommunitiesResponse._();

  factory ListUserCommunitiesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserCommunitiesResponse()..mergeFromBuffer(data, registry);
  factory ListUserCommunitiesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserCommunitiesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserCommunitiesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListUserCommunitiesResponse.$_createMessage)
    ..pPM<Community>(1, _omitFieldNames ? '' : 'communities',
        subBuilder: Community.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserCommunitiesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserCommunitiesResponse copyWith(
          void Function(ListUserCommunitiesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListUserCommunitiesResponse))
          as ListUserCommunitiesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserCommunitiesResponse() / ListUserCommunitiesResponse.new instead')
  static ListUserCommunitiesResponse create() =>
      ListUserCommunitiesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListUserCommunitiesResponse._();
  @$core.override
  ListUserCommunitiesResponse createEmptyInstance() =>
      ListUserCommunitiesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUserCommunitiesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserCommunitiesResponse>(
          ListUserCommunitiesResponse.$_createMessage);
  static ListUserCommunitiesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Community> get communities => $_getList(0);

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

class JoinCommunityRequest extends $pb.GeneratedMessage {
  factory JoinCommunityRequest({
    $core.String? communityId,
    $core.String? inviteCode,
    $core.Iterable<$core.String>? answers,
  }) {
    final result = JoinCommunityRequest._();
    if (communityId != null) result.communityId = communityId;
    if (inviteCode != null) result.inviteCode = inviteCode;
    if (answers != null) result.answers.addAll(answers);
    return result;
  }

  JoinCommunityRequest._();

  factory JoinCommunityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinCommunityRequest()..mergeFromBuffer(data, registry);
  factory JoinCommunityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinCommunityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinCommunityRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: JoinCommunityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'inviteCode')
    ..pPS(3, _omitFieldNames ? '' : 'answers')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinCommunityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinCommunityRequest copyWith(void Function(JoinCommunityRequest) updates) =>
      super.copyWith((message) => updates(message as JoinCommunityRequest))
          as JoinCommunityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use JoinCommunityRequest() / JoinCommunityRequest.new instead')
  static JoinCommunityRequest create() => JoinCommunityRequest._();
  static $pb.GeneratedMessage $_createMessage() => JoinCommunityRequest._();
  @$core.override
  JoinCommunityRequest createEmptyInstance() => JoinCommunityRequest._();
  @$core.pragma('dart2js:noInline')
  static JoinCommunityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<JoinCommunityRequest>(
          JoinCommunityRequest.$_createMessage);
  static JoinCommunityRequest? _defaultInstance;

  /// The community to join; may be empty when `invite_code` is given.
  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get inviteCode => $_getSZ(1);
  @$pb.TagNumber(2)
  set inviteCode($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInviteCode() => $_has(1);
  @$pb.TagNumber(2)
  void clearInviteCode() => $_clearField(2);

  /// Answers to the community's join questions, in their order. Needed when
  /// the join becomes a request.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get answers => $_getList(2);
}

class JoinCommunityResponse extends $pb.GeneratedMessage {
  factory JoinCommunityResponse({
    MembershipStatus? status,
    Community? community,
  }) {
    final result = JoinCommunityResponse._();
    if (status != null) result.status = status;
    if (community != null) result.community = community;
    return result;
  }

  JoinCommunityResponse._();

  factory JoinCommunityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinCommunityResponse()..mergeFromBuffer(data, registry);
  factory JoinCommunityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinCommunityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinCommunityResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: JoinCommunityResponse.$_createMessage)
    ..aE<MembershipStatus>(1, _omitFieldNames ? '' : 'status',
        enumValues: MembershipStatus.values)
    ..aOM<Community>(2, _omitFieldNames ? '' : 'community',
        subBuilder: Community.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinCommunityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinCommunityResponse copyWith(
          void Function(JoinCommunityResponse) updates) =>
      super.copyWith((message) => updates(message as JoinCommunityResponse))
          as JoinCommunityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use JoinCommunityResponse() / JoinCommunityResponse.new instead')
  static JoinCommunityResponse create() => JoinCommunityResponse._();
  static $pb.GeneratedMessage $_createMessage() => JoinCommunityResponse._();
  @$core.override
  JoinCommunityResponse createEmptyInstance() => JoinCommunityResponse._();
  @$core.pragma('dart2js:noInline')
  static JoinCommunityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<JoinCommunityResponse>(
          JoinCommunityResponse.$_createMessage);
  static JoinCommunityResponse? _defaultInstance;

  /// MEMBER when the caller is in, REQUESTED when a request was filed.
  @$pb.TagNumber(1)
  MembershipStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(MembershipStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);

  @$pb.TagNumber(2)
  Community get community => $_getN(1);
  @$pb.TagNumber(2)
  set community(Community value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCommunity() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommunity() => $_clearField(2);
  @$pb.TagNumber(2)
  Community ensureCommunity() => $_ensure(1);
}

class PreviewInviteRequest extends $pb.GeneratedMessage {
  factory PreviewInviteRequest({
    $core.String? inviteCode,
  }) {
    final result = PreviewInviteRequest._();
    if (inviteCode != null) result.inviteCode = inviteCode;
    return result;
  }

  PreviewInviteRequest._();

  factory PreviewInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PreviewInviteRequest()..mergeFromBuffer(data, registry);
  factory PreviewInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PreviewInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PreviewInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: PreviewInviteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'inviteCode')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PreviewInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PreviewInviteRequest copyWith(void Function(PreviewInviteRequest) updates) =>
      super.copyWith((message) => updates(message as PreviewInviteRequest))
          as PreviewInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PreviewInviteRequest() / PreviewInviteRequest.new instead')
  static PreviewInviteRequest create() => PreviewInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() => PreviewInviteRequest._();
  @$core.override
  PreviewInviteRequest createEmptyInstance() => PreviewInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static PreviewInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PreviewInviteRequest>(
          PreviewInviteRequest.$_createMessage);
  static PreviewInviteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get inviteCode => $_getSZ(0);
  @$pb.TagNumber(1)
  set inviteCode($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasInviteCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearInviteCode() => $_clearField(1);
}

class PreviewInviteResponse extends $pb.GeneratedMessage {
  factory PreviewInviteResponse({
    Community? community,
    $0.UserSummary? inviter,
  }) {
    final result = PreviewInviteResponse._();
    if (community != null) result.community = community;
    if (inviter != null) result.inviter = inviter;
    return result;
  }

  PreviewInviteResponse._();

  factory PreviewInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PreviewInviteResponse()..mergeFromBuffer(data, registry);
  factory PreviewInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PreviewInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PreviewInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: PreviewInviteResponse.$_createMessage)
    ..aOM<Community>(1, _omitFieldNames ? '' : 'community',
        subBuilder: Community.$_createMessage)
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'inviter',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PreviewInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PreviewInviteResponse copyWith(
          void Function(PreviewInviteResponse) updates) =>
      super.copyWith((message) => updates(message as PreviewInviteResponse))
          as PreviewInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PreviewInviteResponse() / PreviewInviteResponse.new instead')
  static PreviewInviteResponse create() => PreviewInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() => PreviewInviteResponse._();
  @$core.override
  PreviewInviteResponse createEmptyInstance() => PreviewInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static PreviewInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PreviewInviteResponse>(
          PreviewInviteResponse.$_createMessage);
  static PreviewInviteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Community get community => $_getN(0);
  @$pb.TagNumber(1)
  set community(Community value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunity() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunity() => $_clearField(1);
  @$pb.TagNumber(1)
  Community ensureCommunity() => $_ensure(0);

  /// Who created the invite.
  @$pb.TagNumber(2)
  $0.UserSummary get inviter => $_getN(1);
  @$pb.TagNumber(2)
  set inviter($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasInviter() => $_has(1);
  @$pb.TagNumber(2)
  void clearInviter() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureInviter() => $_ensure(1);
}

class LeaveCommunityRequest extends $pb.GeneratedMessage {
  factory LeaveCommunityRequest({
    $core.String? communityId,
  }) {
    final result = LeaveCommunityRequest._();
    if (communityId != null) result.communityId = communityId;
    return result;
  }

  LeaveCommunityRequest._();

  factory LeaveCommunityRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveCommunityRequest()..mergeFromBuffer(data, registry);
  factory LeaveCommunityRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveCommunityRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveCommunityRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: LeaveCommunityRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveCommunityRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveCommunityRequest copyWith(
          void Function(LeaveCommunityRequest) updates) =>
      super.copyWith((message) => updates(message as LeaveCommunityRequest))
          as LeaveCommunityRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LeaveCommunityRequest() / LeaveCommunityRequest.new instead')
  static LeaveCommunityRequest create() => LeaveCommunityRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeaveCommunityRequest._();
  @$core.override
  LeaveCommunityRequest createEmptyInstance() => LeaveCommunityRequest._();
  @$core.pragma('dart2js:noInline')
  static LeaveCommunityRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveCommunityRequest>(
          LeaveCommunityRequest.$_createMessage);
  static LeaveCommunityRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);
}

class LeaveCommunityResponse extends $pb.GeneratedMessage {
  factory LeaveCommunityResponse() => LeaveCommunityResponse._();

  LeaveCommunityResponse._();

  factory LeaveCommunityResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveCommunityResponse()..mergeFromBuffer(data, registry);
  factory LeaveCommunityResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaveCommunityResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaveCommunityResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: LeaveCommunityResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveCommunityResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaveCommunityResponse copyWith(
          void Function(LeaveCommunityResponse) updates) =>
      super.copyWith((message) => updates(message as LeaveCommunityResponse))
          as LeaveCommunityResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use LeaveCommunityResponse() / LeaveCommunityResponse.new instead')
  static LeaveCommunityResponse create() => LeaveCommunityResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeaveCommunityResponse._();
  @$core.override
  LeaveCommunityResponse createEmptyInstance() => LeaveCommunityResponse._();
  @$core.pragma('dart2js:noInline')
  static LeaveCommunityResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeaveCommunityResponse>(
          LeaveCommunityResponse.$_createMessage);
  static LeaveCommunityResponse? _defaultInstance;
}

class CancelJoinRequestRequest extends $pb.GeneratedMessage {
  factory CancelJoinRequestRequest({
    $core.String? communityId,
  }) {
    final result = CancelJoinRequestRequest._();
    if (communityId != null) result.communityId = communityId;
    return result;
  }

  CancelJoinRequestRequest._();

  factory CancelJoinRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelJoinRequestRequest()..mergeFromBuffer(data, registry);
  factory CancelJoinRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelJoinRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelJoinRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CancelJoinRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelJoinRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelJoinRequestRequest copyWith(
          void Function(CancelJoinRequestRequest) updates) =>
      super.copyWith((message) => updates(message as CancelJoinRequestRequest))
          as CancelJoinRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelJoinRequestRequest() / CancelJoinRequestRequest.new instead')
  static CancelJoinRequestRequest create() => CancelJoinRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelJoinRequestRequest._();
  @$core.override
  CancelJoinRequestRequest createEmptyInstance() =>
      CancelJoinRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelJoinRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelJoinRequestRequest>(
          CancelJoinRequestRequest.$_createMessage);
  static CancelJoinRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);
}

class CancelJoinRequestResponse extends $pb.GeneratedMessage {
  factory CancelJoinRequestResponse() => CancelJoinRequestResponse._();

  CancelJoinRequestResponse._();

  factory CancelJoinRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelJoinRequestResponse()..mergeFromBuffer(data, registry);
  factory CancelJoinRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelJoinRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelJoinRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CancelJoinRequestResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelJoinRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelJoinRequestResponse copyWith(
          void Function(CancelJoinRequestResponse) updates) =>
      super.copyWith((message) => updates(message as CancelJoinRequestResponse))
          as CancelJoinRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelJoinRequestResponse() / CancelJoinRequestResponse.new instead')
  static CancelJoinRequestResponse create() => CancelJoinRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelJoinRequestResponse._();
  @$core.override
  CancelJoinRequestResponse createEmptyInstance() =>
      CancelJoinRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelJoinRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelJoinRequestResponse>(
          CancelJoinRequestResponse.$_createMessage);
  static CancelJoinRequestResponse? _defaultInstance;
}

class ListJoinRequestsRequest extends $pb.GeneratedMessage {
  factory ListJoinRequestsRequest({
    $core.String? communityId,
    $0.PageRequest? page,
  }) {
    final result = ListJoinRequestsRequest._();
    if (communityId != null) result.communityId = communityId;
    if (page != null) result.page = page;
    return result;
  }

  ListJoinRequestsRequest._();

  factory ListJoinRequestsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListJoinRequestsRequest()..mergeFromBuffer(data, registry);
  factory ListJoinRequestsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListJoinRequestsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListJoinRequestsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListJoinRequestsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListJoinRequestsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListJoinRequestsRequest copyWith(
          void Function(ListJoinRequestsRequest) updates) =>
      super.copyWith((message) => updates(message as ListJoinRequestsRequest))
          as ListJoinRequestsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListJoinRequestsRequest() / ListJoinRequestsRequest.new instead')
  static ListJoinRequestsRequest create() => ListJoinRequestsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListJoinRequestsRequest._();
  @$core.override
  ListJoinRequestsRequest createEmptyInstance() => ListJoinRequestsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListJoinRequestsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListJoinRequestsRequest>(
          ListJoinRequestsRequest.$_createMessage);
  static ListJoinRequestsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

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

class ListJoinRequestsResponse extends $pb.GeneratedMessage {
  factory ListJoinRequestsResponse({
    $core.Iterable<JoinRequest>? requests,
    $0.PageInfo? page,
  }) {
    final result = ListJoinRequestsResponse._();
    if (requests != null) result.requests.addAll(requests);
    if (page != null) result.page = page;
    return result;
  }

  ListJoinRequestsResponse._();

  factory ListJoinRequestsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListJoinRequestsResponse()..mergeFromBuffer(data, registry);
  factory ListJoinRequestsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListJoinRequestsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListJoinRequestsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListJoinRequestsResponse.$_createMessage)
    ..pPM<JoinRequest>(1, _omitFieldNames ? '' : 'requests',
        subBuilder: JoinRequest.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListJoinRequestsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListJoinRequestsResponse copyWith(
          void Function(ListJoinRequestsResponse) updates) =>
      super.copyWith((message) => updates(message as ListJoinRequestsResponse))
          as ListJoinRequestsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListJoinRequestsResponse() / ListJoinRequestsResponse.new instead')
  static ListJoinRequestsResponse create() => ListJoinRequestsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListJoinRequestsResponse._();
  @$core.override
  ListJoinRequestsResponse createEmptyInstance() =>
      ListJoinRequestsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListJoinRequestsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListJoinRequestsResponse>(
          ListJoinRequestsResponse.$_createMessage);
  static ListJoinRequestsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<JoinRequest> get requests => $_getList(0);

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

class RespondJoinRequestRequest extends $pb.GeneratedMessage {
  factory RespondJoinRequestRequest({
    $core.String? requestId,
    $core.bool? approve,
  }) {
    final result = RespondJoinRequestRequest._();
    if (requestId != null) result.requestId = requestId;
    if (approve != null) result.approve = approve;
    return result;
  }

  RespondJoinRequestRequest._();

  factory RespondJoinRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondJoinRequestRequest()..mergeFromBuffer(data, registry);
  factory RespondJoinRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondJoinRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondJoinRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RespondJoinRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'requestId')
    ..aOB(2, _omitFieldNames ? '' : 'approve')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondJoinRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondJoinRequestRequest copyWith(
          void Function(RespondJoinRequestRequest) updates) =>
      super.copyWith((message) => updates(message as RespondJoinRequestRequest))
          as RespondJoinRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondJoinRequestRequest() / RespondJoinRequestRequest.new instead')
  static RespondJoinRequestRequest create() => RespondJoinRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondJoinRequestRequest._();
  @$core.override
  RespondJoinRequestRequest createEmptyInstance() =>
      RespondJoinRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondJoinRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondJoinRequestRequest>(
          RespondJoinRequestRequest.$_createMessage);
  static RespondJoinRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get requestId => $_getSZ(0);
  @$pb.TagNumber(1)
  set requestId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequestId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequestId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get approve => $_getBF(1);
  @$pb.TagNumber(2)
  set approve($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasApprove() => $_has(1);
  @$pb.TagNumber(2)
  void clearApprove() => $_clearField(2);
}

class RespondJoinRequestResponse extends $pb.GeneratedMessage {
  factory RespondJoinRequestResponse({
    Member? member,
  }) {
    final result = RespondJoinRequestResponse._();
    if (member != null) result.member = member;
    return result;
  }

  RespondJoinRequestResponse._();

  factory RespondJoinRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondJoinRequestResponse()..mergeFromBuffer(data, registry);
  factory RespondJoinRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondJoinRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondJoinRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RespondJoinRequestResponse.$_createMessage)
    ..aOM<Member>(1, _omitFieldNames ? '' : 'member',
        subBuilder: Member.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondJoinRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondJoinRequestResponse copyWith(
          void Function(RespondJoinRequestResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RespondJoinRequestResponse))
          as RespondJoinRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondJoinRequestResponse() / RespondJoinRequestResponse.new instead')
  static RespondJoinRequestResponse create() => RespondJoinRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondJoinRequestResponse._();
  @$core.override
  RespondJoinRequestResponse createEmptyInstance() =>
      RespondJoinRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondJoinRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondJoinRequestResponse>(
          RespondJoinRequestResponse.$_createMessage);
  static RespondJoinRequestResponse? _defaultInstance;

  /// The new member, when approved.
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

class ListMembersRequest extends $pb.GeneratedMessage {
  factory ListMembersRequest({
    $core.String? communityId,
    $core.String? query,
    MemberRole? role,
    $0.PageRequest? page,
  }) {
    final result = ListMembersRequest._();
    if (communityId != null) result.communityId = communityId;
    if (query != null) result.query = query;
    if (role != null) result.role = role;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListMembersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aE<MemberRole>(3, _omitFieldNames ? '' : 'role',
        enumValues: MemberRole.values)
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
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
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// Matches display names and handles; at most 64 characters.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

  /// Only members of this role; unspecified = everyone.
  @$pb.TagNumber(3)
  MemberRole get role => $_getN(2);
  @$pb.TagNumber(3)
  set role(MemberRole value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRole() => $_has(2);
  @$pb.TagNumber(3)
  void clearRole() => $_clearField(3);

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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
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

class GetMemberRequest extends $pb.GeneratedMessage {
  factory GetMemberRequest({
    $core.String? communityId,
    $core.String? userId,
  }) {
    final result = GetMemberRequest._();
    if (communityId != null) result.communityId = communityId;
    if (userId != null) result.userId = userId;
    return result;
  }

  GetMemberRequest._();

  factory GetMemberRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMemberRequest()..mergeFromBuffer(data, registry);
  factory GetMemberRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMemberRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMemberRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMemberRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMemberRequest copyWith(void Function(GetMemberRequest) updates) =>
      super.copyWith((message) => updates(message as GetMemberRequest))
          as GetMemberRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMemberRequest() / GetMemberRequest.new instead')
  static GetMemberRequest create() => GetMemberRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMemberRequest._();
  @$core.override
  GetMemberRequest createEmptyInstance() => GetMemberRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMemberRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMemberRequest>(
          GetMemberRequest.$_createMessage);
  static GetMemberRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class GetMemberResponse extends $pb.GeneratedMessage {
  factory GetMemberResponse({
    Member? member,
  }) {
    final result = GetMemberResponse._();
    if (member != null) result.member = member;
    return result;
  }

  GetMemberResponse._();

  factory GetMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMemberResponse()..mergeFromBuffer(data, registry);
  factory GetMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMemberResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetMemberResponse.$_createMessage)
    ..aOM<Member>(1, _omitFieldNames ? '' : 'member',
        subBuilder: Member.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMemberResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMemberResponse copyWith(void Function(GetMemberResponse) updates) =>
      super.copyWith((message) => updates(message as GetMemberResponse))
          as GetMemberResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMemberResponse() / GetMemberResponse.new instead')
  static GetMemberResponse create() => GetMemberResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMemberResponse._();
  @$core.override
  GetMemberResponse createEmptyInstance() => GetMemberResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMemberResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMemberResponse>(
          GetMemberResponse.$_createMessage);
  static GetMemberResponse? _defaultInstance;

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

class SetMemberRoleRequest extends $pb.GeneratedMessage {
  factory SetMemberRoleRequest({
    $core.String? communityId,
    $core.String? userId,
    MemberRole? role,
  }) {
    final result = SetMemberRoleRequest._();
    if (communityId != null) result.communityId = communityId;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: SetMemberRoleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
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
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  /// MEMBER, MODERATOR or ADMIN.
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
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

class UpdateMembershipRequest extends $pb.GeneratedMessage {
  factory UpdateMembershipRequest({
    $core.String? communityId,
    NotificationLevel? notificationLevel,
    $core.bool? showOnProfile,
  }) {
    final result = UpdateMembershipRequest._();
    if (communityId != null) result.communityId = communityId;
    if (notificationLevel != null) result.notificationLevel = notificationLevel;
    if (showOnProfile != null) result.showOnProfile = showOnProfile;
    return result;
  }

  UpdateMembershipRequest._();

  factory UpdateMembershipRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMembershipRequest()..mergeFromBuffer(data, registry);
  factory UpdateMembershipRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMembershipRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateMembershipRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateMembershipRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aE<NotificationLevel>(2, _omitFieldNames ? '' : 'notificationLevel',
        enumValues: NotificationLevel.values)
    ..aOB(3, _omitFieldNames ? '' : 'showOnProfile')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMembershipRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMembershipRequest copyWith(
          void Function(UpdateMembershipRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateMembershipRequest))
          as UpdateMembershipRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateMembershipRequest() / UpdateMembershipRequest.new instead')
  static UpdateMembershipRequest create() => UpdateMembershipRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateMembershipRequest._();
  @$core.override
  UpdateMembershipRequest createEmptyInstance() => UpdateMembershipRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateMembershipRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateMembershipRequest>(
          UpdateMembershipRequest.$_createMessage);
  static UpdateMembershipRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  NotificationLevel get notificationLevel => $_getN(1);
  @$pb.TagNumber(2)
  set notificationLevel(NotificationLevel value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNotificationLevel() => $_has(1);
  @$pb.TagNumber(2)
  void clearNotificationLevel() => $_clearField(2);

  /// Only has an effect in public communities.
  @$pb.TagNumber(3)
  $core.bool get showOnProfile => $_getBF(2);
  @$pb.TagNumber(3)
  set showOnProfile($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasShowOnProfile() => $_has(2);
  @$pb.TagNumber(3)
  void clearShowOnProfile() => $_clearField(3);
}

class UpdateMembershipResponse extends $pb.GeneratedMessage {
  factory UpdateMembershipResponse({
    CommunityViewer? viewer,
  }) {
    final result = UpdateMembershipResponse._();
    if (viewer != null) result.viewer = viewer;
    return result;
  }

  UpdateMembershipResponse._();

  factory UpdateMembershipResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMembershipResponse()..mergeFromBuffer(data, registry);
  factory UpdateMembershipResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateMembershipResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateMembershipResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateMembershipResponse.$_createMessage)
    ..aOM<CommunityViewer>(1, _omitFieldNames ? '' : 'viewer',
        subBuilder: CommunityViewer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMembershipResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateMembershipResponse copyWith(
          void Function(UpdateMembershipResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateMembershipResponse))
          as UpdateMembershipResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateMembershipResponse() / UpdateMembershipResponse.new instead')
  static UpdateMembershipResponse create() => UpdateMembershipResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateMembershipResponse._();
  @$core.override
  UpdateMembershipResponse createEmptyInstance() =>
      UpdateMembershipResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateMembershipResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateMembershipResponse>(
          UpdateMembershipResponse.$_createMessage);
  static UpdateMembershipResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CommunityViewer get viewer => $_getN(0);
  @$pb.TagNumber(1)
  set viewer(CommunityViewer value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasViewer() => $_has(0);
  @$pb.TagNumber(1)
  void clearViewer() => $_clearField(1);
  @$pb.TagNumber(1)
  CommunityViewer ensureViewer() => $_ensure(0);
}

class CreateInviteRequest extends $pb.GeneratedMessage {
  factory CreateInviteRequest({
    $core.String? communityId,
    $core.int? expiresInSeconds,
    $core.int? maxUses,
    $core.String? note,
  }) {
    final result = CreateInviteRequest._();
    if (communityId != null) result.communityId = communityId;
    if (expiresInSeconds != null) result.expiresInSeconds = expiresInSeconds;
    if (maxUses != null) result.maxUses = maxUses;
    if (note != null) result.note = note;
    return result;
  }

  CreateInviteRequest._();

  factory CreateInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateInviteRequest()..mergeFromBuffer(data, registry);
  factory CreateInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateInviteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aI(2, _omitFieldNames ? '' : 'expiresInSeconds')
    ..aI(3, _omitFieldNames ? '' : 'maxUses')
    ..aOS(4, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateInviteRequest copyWith(void Function(CreateInviteRequest) updates) =>
      super.copyWith((message) => updates(message as CreateInviteRequest))
          as CreateInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateInviteRequest() / CreateInviteRequest.new instead')
  static CreateInviteRequest create() => CreateInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateInviteRequest._();
  @$core.override
  CreateInviteRequest createEmptyInstance() => CreateInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateInviteRequest>(
          CreateInviteRequest.$_createMessage);
  static CreateInviteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// Seconds until the invite expires: 0 = never, at most 30 days.
  @$pb.TagNumber(2)
  $core.int get expiresInSeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set expiresInSeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasExpiresInSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearExpiresInSeconds() => $_clearField(2);

  /// 0 = unlimited, at most 10000.
  @$pb.TagNumber(3)
  $core.int get maxUses => $_getIZ(2);
  @$pb.TagNumber(3)
  set maxUses($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMaxUses() => $_has(2);
  @$pb.TagNumber(3)
  void clearMaxUses() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get note => $_getSZ(3);
  @$pb.TagNumber(4)
  set note($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNote() => $_has(3);
  @$pb.TagNumber(4)
  void clearNote() => $_clearField(4);
}

class CreateInviteResponse extends $pb.GeneratedMessage {
  factory CreateInviteResponse({
    Invite? invite,
  }) {
    final result = CreateInviteResponse._();
    if (invite != null) result.invite = invite;
    return result;
  }

  CreateInviteResponse._();

  factory CreateInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateInviteResponse()..mergeFromBuffer(data, registry);
  factory CreateInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateInviteResponse.$_createMessage)
    ..aOM<Invite>(1, _omitFieldNames ? '' : 'invite',
        subBuilder: Invite.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateInviteResponse copyWith(void Function(CreateInviteResponse) updates) =>
      super.copyWith((message) => updates(message as CreateInviteResponse))
          as CreateInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateInviteResponse() / CreateInviteResponse.new instead')
  static CreateInviteResponse create() => CreateInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateInviteResponse._();
  @$core.override
  CreateInviteResponse createEmptyInstance() => CreateInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateInviteResponse>(
          CreateInviteResponse.$_createMessage);
  static CreateInviteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Invite get invite => $_getN(0);
  @$pb.TagNumber(1)
  set invite(Invite value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasInvite() => $_has(0);
  @$pb.TagNumber(1)
  void clearInvite() => $_clearField(1);
  @$pb.TagNumber(1)
  Invite ensureInvite() => $_ensure(0);
}

class ListInvitesRequest extends $pb.GeneratedMessage {
  factory ListInvitesRequest({
    $core.String? communityId,
    $0.PageRequest? page,
  }) {
    final result = ListInvitesRequest._();
    if (communityId != null) result.communityId = communityId;
    if (page != null) result.page = page;
    return result;
  }

  ListInvitesRequest._();

  factory ListInvitesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInvitesRequest()..mergeFromBuffer(data, registry);
  factory ListInvitesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInvitesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInvitesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListInvitesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInvitesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInvitesRequest copyWith(void Function(ListInvitesRequest) updates) =>
      super.copyWith((message) => updates(message as ListInvitesRequest))
          as ListInvitesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListInvitesRequest() / ListInvitesRequest.new instead')
  static ListInvitesRequest create() => ListInvitesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListInvitesRequest._();
  @$core.override
  ListInvitesRequest createEmptyInstance() => ListInvitesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListInvitesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListInvitesRequest>(
          ListInvitesRequest.$_createMessage);
  static ListInvitesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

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

class ListInvitesResponse extends $pb.GeneratedMessage {
  factory ListInvitesResponse({
    $core.Iterable<Invite>? invites,
    $0.PageInfo? page,
  }) {
    final result = ListInvitesResponse._();
    if (invites != null) result.invites.addAll(invites);
    if (page != null) result.page = page;
    return result;
  }

  ListInvitesResponse._();

  factory ListInvitesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInvitesResponse()..mergeFromBuffer(data, registry);
  factory ListInvitesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInvitesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInvitesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListInvitesResponse.$_createMessage)
    ..pPM<Invite>(1, _omitFieldNames ? '' : 'invites',
        subBuilder: Invite.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInvitesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInvitesResponse copyWith(void Function(ListInvitesResponse) updates) =>
      super.copyWith((message) => updates(message as ListInvitesResponse))
          as ListInvitesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListInvitesResponse() / ListInvitesResponse.new instead')
  static ListInvitesResponse create() => ListInvitesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListInvitesResponse._();
  @$core.override
  ListInvitesResponse createEmptyInstance() => ListInvitesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListInvitesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListInvitesResponse>(
          ListInvitesResponse.$_createMessage);
  static ListInvitesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Invite> get invites => $_getList(0);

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

class RevokeInviteRequest extends $pb.GeneratedMessage {
  factory RevokeInviteRequest({
    $core.String? inviteId,
  }) {
    final result = RevokeInviteRequest._();
    if (inviteId != null) result.inviteId = inviteId;
    return result;
  }

  RevokeInviteRequest._();

  factory RevokeInviteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeInviteRequest()..mergeFromBuffer(data, registry);
  factory RevokeInviteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeInviteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeInviteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RevokeInviteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'inviteId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeInviteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeInviteRequest copyWith(void Function(RevokeInviteRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeInviteRequest))
          as RevokeInviteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RevokeInviteRequest() / RevokeInviteRequest.new instead')
  static RevokeInviteRequest create() => RevokeInviteRequest._();
  static $pb.GeneratedMessage $_createMessage() => RevokeInviteRequest._();
  @$core.override
  RevokeInviteRequest createEmptyInstance() => RevokeInviteRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeInviteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeInviteRequest>(
          RevokeInviteRequest.$_createMessage);
  static RevokeInviteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get inviteId => $_getSZ(0);
  @$pb.TagNumber(1)
  set inviteId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasInviteId() => $_has(0);
  @$pb.TagNumber(1)
  void clearInviteId() => $_clearField(1);
}

class RevokeInviteResponse extends $pb.GeneratedMessage {
  factory RevokeInviteResponse() => RevokeInviteResponse._();

  RevokeInviteResponse._();

  factory RevokeInviteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeInviteResponse()..mergeFromBuffer(data, registry);
  factory RevokeInviteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeInviteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeInviteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RevokeInviteResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeInviteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeInviteResponse copyWith(void Function(RevokeInviteResponse) updates) =>
      super.copyWith((message) => updates(message as RevokeInviteResponse))
          as RevokeInviteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeInviteResponse() / RevokeInviteResponse.new instead')
  static RevokeInviteResponse create() => RevokeInviteResponse._();
  static $pb.GeneratedMessage $_createMessage() => RevokeInviteResponse._();
  @$core.override
  RevokeInviteResponse createEmptyInstance() => RevokeInviteResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeInviteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeInviteResponse>(
          RevokeInviteResponse.$_createMessage);
  static RevokeInviteResponse? _defaultInstance;
}

class Channel extends $pb.GeneratedMessage {
  factory Channel({
    $core.String? id,
    $core.String? communityId,
    $core.String? name,
    $core.String? description,
    $core.String? emoji,
    $core.int? position,
    PostingPolicy? posting,
    $core.bool? anonymous,
    $core.int? slowModeSeconds,
    $core.int? threadCount,
    $1.Timestamp? lastActivityAt,
    $core.bool? hasUnread,
    $core.bool? canPost,
  }) {
    final result = Channel._();
    if (id != null) result.id = id;
    if (communityId != null) result.communityId = communityId;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (emoji != null) result.emoji = emoji;
    if (position != null) result.position = position;
    if (posting != null) result.posting = posting;
    if (anonymous != null) result.anonymous = anonymous;
    if (slowModeSeconds != null) result.slowModeSeconds = slowModeSeconds;
    if (threadCount != null) result.threadCount = threadCount;
    if (lastActivityAt != null) result.lastActivityAt = lastActivityAt;
    if (hasUnread != null) result.hasUnread = hasUnread;
    if (canPost != null) result.canPost = canPost;
    return result;
  }

  Channel._();

  factory Channel.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Channel()..mergeFromBuffer(data, registry);
  factory Channel.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Channel()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Channel',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Channel.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'communityId')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOS(5, _omitFieldNames ? '' : 'emoji')
    ..aI(6, _omitFieldNames ? '' : 'position')
    ..aE<PostingPolicy>(7, _omitFieldNames ? '' : 'posting',
        enumValues: PostingPolicy.values)
    ..aOB(8, _omitFieldNames ? '' : 'anonymous')
    ..aI(9, _omitFieldNames ? '' : 'slowModeSeconds')
    ..aI(10, _omitFieldNames ? '' : 'threadCount')
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'lastActivityAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(12, _omitFieldNames ? '' : 'hasUnread')
    ..aOB(13, _omitFieldNames ? '' : 'canPost')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Channel clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Channel copyWith(void Function(Channel) updates) =>
      super.copyWith((message) => updates(message as Channel)) as Channel;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Channel() / Channel.new instead')
  static Channel create() => Channel._();
  static $pb.GeneratedMessage $_createMessage() => Channel._();
  @$core.override
  Channel createEmptyInstance() => Channel._();
  @$core.pragma('dart2js:noInline')
  static Channel getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Channel>(Channel.$_createMessage);
  static Channel? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get communityId => $_getSZ(1);
  @$pb.TagNumber(2)
  set communityId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCommunityId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommunityId() => $_clearField(2);

  /// 1-30 characters.
  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// At most 200 characters.
  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  /// One emoji shown next to the name; may be empty.
  @$pb.TagNumber(5)
  $core.String get emoji => $_getSZ(4);
  @$pb.TagNumber(5)
  set emoji($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasEmoji() => $_has(4);
  @$pb.TagNumber(5)
  void clearEmoji() => $_clearField(5);

  /// Position in the list, from 0.
  @$pb.TagNumber(6)
  $core.int get position => $_getIZ(5);
  @$pb.TagNumber(6)
  set position($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPosition() => $_has(5);
  @$pb.TagNumber(6)
  void clearPosition() => $_clearField(6);

  @$pb.TagNumber(7)
  PostingPolicy get posting => $_getN(6);
  @$pb.TagNumber(7)
  set posting(PostingPolicy value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPosting() => $_has(6);
  @$pb.TagNumber(7)
  void clearPosting() => $_clearField(7);

  /// Posts in this channel show a pseudonym instead of the author.
  @$pb.TagNumber(8)
  $core.bool get anonymous => $_getBF(7);
  @$pb.TagNumber(8)
  set anonymous($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAnonymous() => $_has(7);
  @$pb.TagNumber(8)
  void clearAnonymous() => $_clearField(8);

  /// Seconds a member waits between two posts here; 0 = off. Staff are
  /// exempt, except in anonymous channels (two quick posts under one
  /// pseudonym would say "staff").
  @$pb.TagNumber(9)
  $core.int get slowModeSeconds => $_getIZ(8);
  @$pb.TagNumber(9)
  set slowModeSeconds($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasSlowModeSeconds() => $_has(8);
  @$pb.TagNumber(9)
  void clearSlowModeSeconds() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.int get threadCount => $_getIZ(9);
  @$pb.TagNumber(10)
  set threadCount($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasThreadCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearThreadCount() => $_clearField(10);

  @$pb.TagNumber(11)
  $1.Timestamp get lastActivityAt => $_getN(10);
  @$pb.TagNumber(11)
  set lastActivityAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasLastActivityAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearLastActivityAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureLastActivityAt() => $_ensure(10);

  /// The caller has unread threads here. Members only.
  @$pb.TagNumber(12)
  $core.bool get hasUnread => $_getBF(11);
  @$pb.TagNumber(12)
  set hasUnread($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasHasUnread() => $_has(11);
  @$pb.TagNumber(12)
  void clearHasUnread() => $_clearField(12);

  /// The caller may post here right now.
  @$pb.TagNumber(13)
  $core.bool get canPost => $_getBF(12);
  @$pb.TagNumber(13)
  set canPost($core.bool value) => $_setBool(12, value);
  @$pb.TagNumber(13)
  $core.bool hasCanPost() => $_has(12);
  @$pb.TagNumber(13)
  void clearCanPost() => $_clearField(13);
}

/// The name an author goes by in one thread of an anonymous channel: an
/// animal in a colour plus a short tag. Derived with a server-side key from the
/// thread and the author, so it cannot be turned back into an account and
/// tells nothing about other threads.
class Pseudonym extends $pb.GeneratedMessage {
  factory Pseudonym({
    $0.LocalizedText? name,
    $core.String? emoji,
    $core.String? color,
    $core.String? tag,
  }) {
    final result = Pseudonym._();
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (color != null) result.color = color;
    if (tag != null) result.tag = tag;
    return result;
  }

  Pseudonym._();

  factory Pseudonym.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Pseudonym()..mergeFromBuffer(data, registry);
  factory Pseudonym.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Pseudonym()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Pseudonym',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Pseudonym.$_createMessage)
    ..aOM<$0.LocalizedText>(1, _omitFieldNames ? '' : 'name',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aOS(3, _omitFieldNames ? '' : 'color')
    ..aOS(4, _omitFieldNames ? '' : 'tag')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Pseudonym clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Pseudonym copyWith(void Function(Pseudonym) updates) =>
      super.copyWith((message) => updates(message as Pseudonym)) as Pseudonym;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Pseudonym() / Pseudonym.new instead')
  static Pseudonym create() => Pseudonym._();
  static $pb.GeneratedMessage $_createMessage() => Pseudonym._();
  @$core.override
  Pseudonym createEmptyInstance() => Pseudonym._();
  @$core.pragma('dart2js:noInline')
  static Pseudonym getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Pseudonym>(Pseudonym.$_createMessage);
  static Pseudonym? _defaultInstance;

  @$pb.TagNumber(1)
  $0.LocalizedText get name => $_getN(0);
  @$pb.TagNumber(1)
  set name($0.LocalizedText value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LocalizedText ensureName() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  /// Avatar colour as #rrggbb.
  @$pb.TagNumber(3)
  $core.String get color => $_getSZ(2);
  @$pb.TagNumber(3)
  set color($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasColor() => $_has(2);
  @$pb.TagNumber(3)
  void clearColor() => $_clearField(3);

  /// 4 characters telling apart two authors who drew the same animal.
  @$pb.TagNumber(4)
  $core.String get tag => $_getSZ(3);
  @$pb.TagNumber(4)
  set tag($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTag() => $_has(3);
  @$pb.TagNumber(4)
  void clearTag() => $_clearField(4);
}

/// A member mentioned in a post.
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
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

class PollOption extends $pb.GeneratedMessage {
  factory PollOption({
    $core.String? id,
    $core.String? text,
    $core.int? voteCount,
  }) {
    final result = PollOption._();
    if (id != null) result.id = id;
    if (text != null) result.text = text;
    if (voteCount != null) result.voteCount = voteCount;
    return result;
  }

  PollOption._();

  factory PollOption.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollOption()..mergeFromBuffer(data, registry);
  factory PollOption.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollOption()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollOption',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: PollOption.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aI(3, _omitFieldNames ? '' : 'voteCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollOption clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollOption copyWith(void Function(PollOption) updates) =>
      super.copyWith((message) => updates(message as PollOption)) as PollOption;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollOption() / PollOption.new instead')
  static PollOption create() => PollOption._();
  static $pb.GeneratedMessage $_createMessage() => PollOption._();
  @$core.override
  PollOption createEmptyInstance() => PollOption._();
  @$core.pragma('dart2js:noInline')
  static PollOption getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PollOption>(PollOption.$_createMessage);
  static PollOption? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// Filled in only when the poll's results are visible to the caller.
  @$pb.TagNumber(3)
  $core.int get voteCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set voteCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasVoteCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearVoteCount() => $_clearField(3);
}

class Poll extends $pb.GeneratedMessage {
  factory Poll({
    $core.Iterable<PollOption>? options,
    $core.bool? multipleChoice,
    $1.Timestamp? closesAt,
    $core.bool? closed,
    $core.int? voterCount,
    $core.bool? resultsVisible,
    $core.Iterable<$core.String>? myOptionIds,
  }) {
    final result = Poll._();
    if (options != null) result.options.addAll(options);
    if (multipleChoice != null) result.multipleChoice = multipleChoice;
    if (closesAt != null) result.closesAt = closesAt;
    if (closed != null) result.closed = closed;
    if (voterCount != null) result.voterCount = voterCount;
    if (resultsVisible != null) result.resultsVisible = resultsVisible;
    if (myOptionIds != null) result.myOptionIds.addAll(myOptionIds);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Poll.$_createMessage)
    ..pPM<PollOption>(1, _omitFieldNames ? '' : 'options',
        subBuilder: PollOption.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'multipleChoice')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'closesAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'closed')
    ..aI(5, _omitFieldNames ? '' : 'voterCount')
    ..aOB(6, _omitFieldNames ? '' : 'resultsVisible')
    ..pPS(7, _omitFieldNames ? '' : 'myOptionIds')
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
  $pb.PbList<PollOption> get options => $_getList(0);

  /// Voters may choose several options.
  @$pb.TagNumber(2)
  $core.bool get multipleChoice => $_getBF(1);
  @$pb.TagNumber(2)
  set multipleChoice($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMultipleChoice() => $_has(1);
  @$pb.TagNumber(2)
  void clearMultipleChoice() => $_clearField(2);

  /// Deadline; unset = open until closed by hand.
  @$pb.TagNumber(3)
  $1.Timestamp get closesAt => $_getN(2);
  @$pb.TagNumber(3)
  set closesAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasClosesAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearClosesAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureClosesAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.bool get closed => $_getBF(3);
  @$pb.TagNumber(4)
  set closed($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasClosed() => $_has(3);
  @$pb.TagNumber(4)
  void clearClosed() => $_clearField(4);

  /// How many members voted. Always shown.
  @$pb.TagNumber(5)
  $core.int get voterCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set voterCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasVoterCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearVoterCount() => $_clearField(5);

  /// Whether `vote_count` is filled in: after the caller voted, once the poll
  /// is closed, and for the thread's author.
  @$pb.TagNumber(6)
  $core.bool get resultsVisible => $_getBF(5);
  @$pb.TagNumber(6)
  set resultsVisible($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasResultsVisible() => $_has(5);
  @$pb.TagNumber(6)
  void clearResultsVisible() => $_clearField(6);

  /// What the caller chose.
  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get myOptionIds => $_getList(6);
}

/// A poll as written with a new thread.
class PollInput extends $pb.GeneratedMessage {
  factory PollInput({
    $core.Iterable<$core.String>? options,
    $core.bool? multipleChoice,
    $1.Timestamp? closesAt,
  }) {
    final result = PollInput._();
    if (options != null) result.options.addAll(options);
    if (multipleChoice != null) result.multipleChoice = multipleChoice;
    if (closesAt != null) result.closesAt = closesAt;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: PollInput.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'options')
    ..aOB(2, _omitFieldNames ? '' : 'multipleChoice')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'closesAt',
        subBuilder: $1.Timestamp.$_createMessage)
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

  /// 2-6 options, each 1-80 characters, all different.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get options => $_getList(0);

  @$pb.TagNumber(2)
  $core.bool get multipleChoice => $_getBF(1);
  @$pb.TagNumber(2)
  set multipleChoice($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMultipleChoice() => $_has(1);
  @$pb.TagNumber(2)
  void clearMultipleChoice() => $_clearField(2);

  /// Optional deadline, between 5 minutes and 30 days from now.
  @$pb.TagNumber(3)
  $1.Timestamp get closesAt => $_getN(2);
  @$pb.TagNumber(3)
  set closesAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasClosesAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearClosesAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureClosesAt() => $_ensure(2);
}

class Thread extends $pb.GeneratedMessage {
  factory Thread({
    $core.String? id,
    $core.String? shortId,
    $core.String? communityId,
    $core.String? channelId,
    $0.UserSummary? author,
    Pseudonym? pseudonym,
    $core.String? title,
    $core.String? body,
    $core.Iterable<Mention>? mentions,
    $core.Iterable<$0.Image>? images,
    $0.StampRef? stamp,
    Poll? poll,
    $core.Iterable<$core.String>? tags,
    $core.bool? pinned,
    $core.bool? locked,
    $core.bool? announcement,
    PostState? state,
    HiddenReason? hiddenReason,
    $core.int? replyCount,
    $fixnum.Int64? likeCount,
    $core.int? commentCount,
    $1.Timestamp? createdAt,
    $1.Timestamp? editedAt,
    $1.Timestamp? lastActivityAt,
    $core.String? path,
    ThreadViewer? viewer,
  }) {
    final result = Thread._();
    if (id != null) result.id = id;
    if (shortId != null) result.shortId = shortId;
    if (communityId != null) result.communityId = communityId;
    if (channelId != null) result.channelId = channelId;
    if (author != null) result.author = author;
    if (pseudonym != null) result.pseudonym = pseudonym;
    if (title != null) result.title = title;
    if (body != null) result.body = body;
    if (mentions != null) result.mentions.addAll(mentions);
    if (images != null) result.images.addAll(images);
    if (stamp != null) result.stamp = stamp;
    if (poll != null) result.poll = poll;
    if (tags != null) result.tags.addAll(tags);
    if (pinned != null) result.pinned = pinned;
    if (locked != null) result.locked = locked;
    if (announcement != null) result.announcement = announcement;
    if (state != null) result.state = state;
    if (hiddenReason != null) result.hiddenReason = hiddenReason;
    if (replyCount != null) result.replyCount = replyCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (editedAt != null) result.editedAt = editedAt;
    if (lastActivityAt != null) result.lastActivityAt = lastActivityAt;
    if (path != null) result.path = path;
    if (viewer != null) result.viewer = viewer;
    return result;
  }

  Thread._();

  factory Thread.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Thread()..mergeFromBuffer(data, registry);
  factory Thread.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Thread()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Thread',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Thread.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aOS(3, _omitFieldNames ? '' : 'communityId')
    ..aOS(4, _omitFieldNames ? '' : 'channelId')
    ..aOM<$0.UserSummary>(5, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Pseudonym>(6, _omitFieldNames ? '' : 'pseudonym',
        subBuilder: Pseudonym.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'title')
    ..aOS(8, _omitFieldNames ? '' : 'body')
    ..pPM<Mention>(9, _omitFieldNames ? '' : 'mentions',
        subBuilder: Mention.$_createMessage)
    ..pPM<$0.Image>(10, _omitFieldNames ? '' : 'images',
        subBuilder: $0.Image.$_createMessage)
    ..aOM<$0.StampRef>(11, _omitFieldNames ? '' : 'stamp',
        subBuilder: $0.StampRef.$_createMessage)
    ..aOM<Poll>(12, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..pPS(13, _omitFieldNames ? '' : 'tags')
    ..aOB(14, _omitFieldNames ? '' : 'pinned')
    ..aOB(15, _omitFieldNames ? '' : 'locked')
    ..aOB(16, _omitFieldNames ? '' : 'announcement')
    ..aE<PostState>(17, _omitFieldNames ? '' : 'state',
        enumValues: PostState.values)
    ..aE<HiddenReason>(18, _omitFieldNames ? '' : 'hiddenReason',
        enumValues: HiddenReason.values)
    ..aI(19, _omitFieldNames ? '' : 'replyCount')
    ..aInt64(20, _omitFieldNames ? '' : 'likeCount')
    ..aI(21, _omitFieldNames ? '' : 'commentCount')
    ..aOM<$1.Timestamp>(22, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(23, _omitFieldNames ? '' : 'editedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(24, _omitFieldNames ? '' : 'lastActivityAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(25, _omitFieldNames ? '' : 'path')
    ..aOM<ThreadViewer>(26, _omitFieldNames ? '' : 'viewer',
        subBuilder: ThreadViewer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Thread clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Thread copyWith(void Function(Thread) updates) =>
      super.copyWith((message) => updates(message as Thread)) as Thread;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Thread() / Thread.new instead')
  static Thread create() => Thread._();
  static $pb.GeneratedMessage $_createMessage() => Thread._();
  @$core.override
  Thread createEmptyInstance() => Thread._();
  @$core.pragma('dart2js:noInline')
  static Thread getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Thread>(Thread.$_createMessage);
  static Thread? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// 11 characters, for links.
  @$pb.TagNumber(2)
  $core.String get shortId => $_getSZ(1);
  @$pb.TagNumber(2)
  set shortId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShortId() => $_has(1);
  @$pb.TagNumber(2)
  void clearShortId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get communityId => $_getSZ(2);
  @$pb.TagNumber(3)
  set communityId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCommunityId() => $_has(2);
  @$pb.TagNumber(3)
  void clearCommunityId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get channelId => $_getSZ(3);
  @$pb.TagNumber(4)
  set channelId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasChannelId() => $_has(3);
  @$pb.TagNumber(4)
  void clearChannelId() => $_clearField(4);

  /// Unset in anonymous channels.
  @$pb.TagNumber(5)
  $0.UserSummary get author => $_getN(4);
  @$pb.TagNumber(5)
  set author($0.UserSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAuthor() => $_has(4);
  @$pb.TagNumber(5)
  void clearAuthor() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.UserSummary ensureAuthor() => $_ensure(4);

  /// Set in anonymous channels.
  @$pb.TagNumber(6)
  Pseudonym get pseudonym => $_getN(5);
  @$pb.TagNumber(6)
  set pseudonym(Pseudonym value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPseudonym() => $_has(5);
  @$pb.TagNumber(6)
  void clearPseudonym() => $_clearField(6);
  @$pb.TagNumber(6)
  Pseudonym ensurePseudonym() => $_ensure(5);

  /// 1-100 characters.
  @$pb.TagNumber(7)
  $core.String get title => $_getSZ(6);
  @$pb.TagNumber(7)
  set title($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasTitle() => $_has(6);
  @$pb.TagNumber(7)
  void clearTitle() => $_clearField(7);

  /// At most 5000 characters.
  @$pb.TagNumber(8)
  $core.String get body => $_getSZ(7);
  @$pb.TagNumber(8)
  set body($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasBody() => $_has(7);
  @$pb.TagNumber(8)
  void clearBody() => $_clearField(8);

  @$pb.TagNumber(9)
  $pb.PbList<Mention> get mentions => $_getList(8);

  /// Up to 4.
  @$pb.TagNumber(10)
  $pb.PbList<$0.Image> get images => $_getList(9);

  /// Unset when the thread has no stamp or the stamp is no longer available.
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

  @$pb.TagNumber(12)
  Poll get poll => $_getN(11);
  @$pb.TagNumber(12)
  set poll(Poll value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasPoll() => $_has(11);
  @$pb.TagNumber(12)
  void clearPoll() => $_clearField(12);
  @$pb.TagNumber(12)
  Poll ensurePoll() => $_ensure(11);

  /// Normalized (lowercase, no '#'), at most 5.
  @$pb.TagNumber(13)
  $pb.PbList<$core.String> get tags => $_getList(12);

  @$pb.TagNumber(14)
  $core.bool get pinned => $_getBF(13);
  @$pb.TagNumber(14)
  set pinned($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasPinned() => $_has(13);
  @$pb.TagNumber(14)
  void clearPinned() => $_clearField(14);

  @$pb.TagNumber(15)
  $core.bool get locked => $_getBF(14);
  @$pb.TagNumber(15)
  set locked($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasLocked() => $_has(14);
  @$pb.TagNumber(15)
  void clearLocked() => $_clearField(15);

  @$pb.TagNumber(16)
  $core.bool get announcement => $_getBF(15);
  @$pb.TagNumber(16)
  set announcement($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasAnnouncement() => $_has(15);
  @$pb.TagNumber(16)
  void clearAnnouncement() => $_clearField(16);

  @$pb.TagNumber(17)
  PostState get state => $_getN(16);
  @$pb.TagNumber(17)
  set state(PostState value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasState() => $_has(16);
  @$pb.TagNumber(17)
  void clearState() => $_clearField(17);

  /// Set while the thread is hidden.
  @$pb.TagNumber(18)
  HiddenReason get hiddenReason => $_getN(17);
  @$pb.TagNumber(18)
  set hiddenReason(HiddenReason value) => $_setField(18, value);
  @$pb.TagNumber(18)
  $core.bool hasHiddenReason() => $_has(17);
  @$pb.TagNumber(18)
  void clearHiddenReason() => $_clearField(18);

  /// Visible replies.
  @$pb.TagNumber(19)
  $core.int get replyCount => $_getIZ(18);
  @$pb.TagNumber(19)
  set replyCount($core.int value) => $_setSignedInt32(18, value);
  @$pb.TagNumber(19)
  $core.bool hasReplyCount() => $_has(18);
  @$pb.TagNumber(19)
  void clearReplyCount() => $_clearField(19);

  @$pb.TagNumber(20)
  $fixnum.Int64 get likeCount => $_getI64(19);
  @$pb.TagNumber(20)
  set likeCount($fixnum.Int64 value) => $_setInt64(19, value);
  @$pb.TagNumber(20)
  $core.bool hasLikeCount() => $_has(19);
  @$pb.TagNumber(20)
  void clearLikeCount() => $_clearField(20);

  /// Comments written through the engagement API.
  @$pb.TagNumber(21)
  $core.int get commentCount => $_getIZ(20);
  @$pb.TagNumber(21)
  set commentCount($core.int value) => $_setSignedInt32(20, value);
  @$pb.TagNumber(21)
  $core.bool hasCommentCount() => $_has(20);
  @$pb.TagNumber(21)
  void clearCommentCount() => $_clearField(21);

  @$pb.TagNumber(22)
  $1.Timestamp get createdAt => $_getN(21);
  @$pb.TagNumber(22)
  set createdAt($1.Timestamp value) => $_setField(22, value);
  @$pb.TagNumber(22)
  $core.bool hasCreatedAt() => $_has(21);
  @$pb.TagNumber(22)
  void clearCreatedAt() => $_clearField(22);
  @$pb.TagNumber(22)
  $1.Timestamp ensureCreatedAt() => $_ensure(21);

  /// Set once the thread was edited.
  @$pb.TagNumber(23)
  $1.Timestamp get editedAt => $_getN(22);
  @$pb.TagNumber(23)
  set editedAt($1.Timestamp value) => $_setField(23, value);
  @$pb.TagNumber(23)
  $core.bool hasEditedAt() => $_has(22);
  @$pb.TagNumber(23)
  void clearEditedAt() => $_clearField(23);
  @$pb.TagNumber(23)
  $1.Timestamp ensureEditedAt() => $_ensure(22);

  /// Creation or the latest reply.
  @$pb.TagNumber(24)
  $1.Timestamp get lastActivityAt => $_getN(23);
  @$pb.TagNumber(24)
  set lastActivityAt($1.Timestamp value) => $_setField(24, value);
  @$pb.TagNumber(24)
  $core.bool hasLastActivityAt() => $_has(23);
  @$pb.TagNumber(24)
  void clearLastActivityAt() => $_clearField(24);
  @$pb.TagNumber(24)
  $1.Timestamp ensureLastActivityAt() => $_ensure(23);

  /// Path of the thread in the web app.
  @$pb.TagNumber(25)
  $core.String get path => $_getSZ(24);
  @$pb.TagNumber(25)
  set path($core.String value) => $_setString(24, value);
  @$pb.TagNumber(25)
  $core.bool hasPath() => $_has(24);
  @$pb.TagNumber(25)
  void clearPath() => $_clearField(25);

  /// The caller's state. Unset for anonymous callers and in realtime pushes.
  @$pb.TagNumber(26)
  ThreadViewer get viewer => $_getN(25);
  @$pb.TagNumber(26)
  set viewer(ThreadViewer value) => $_setField(26, value);
  @$pb.TagNumber(26)
  $core.bool hasViewer() => $_has(25);
  @$pb.TagNumber(26)
  void clearViewer() => $_clearField(26);
  @$pb.TagNumber(26)
  ThreadViewer ensureViewer() => $_ensure(25);
}

/// What the caller is to a thread and may do with it.
class ThreadViewer extends $pb.GeneratedMessage {
  factory ThreadViewer({
    $core.bool? mine,
    $core.bool? following,
    $core.bool? unread,
    $core.int? unreadReplyCount,
    $core.bool? canEdit,
    $core.bool? canDelete,
    $core.bool? canModerate,
    $core.bool? canReply,
  }) {
    final result = ThreadViewer._();
    if (mine != null) result.mine = mine;
    if (following != null) result.following = following;
    if (unread != null) result.unread = unread;
    if (unreadReplyCount != null) result.unreadReplyCount = unreadReplyCount;
    if (canEdit != null) result.canEdit = canEdit;
    if (canDelete != null) result.canDelete = canDelete;
    if (canModerate != null) result.canModerate = canModerate;
    if (canReply != null) result.canReply = canReply;
    return result;
  }

  ThreadViewer._();

  factory ThreadViewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadViewer()..mergeFromBuffer(data, registry);
  factory ThreadViewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadViewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ThreadViewer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ThreadViewer.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'mine')
    ..aOB(2, _omitFieldNames ? '' : 'following')
    ..aOB(3, _omitFieldNames ? '' : 'unread')
    ..aI(4, _omitFieldNames ? '' : 'unreadReplyCount')
    ..aOB(5, _omitFieldNames ? '' : 'canEdit')
    ..aOB(6, _omitFieldNames ? '' : 'canDelete')
    ..aOB(7, _omitFieldNames ? '' : 'canModerate')
    ..aOB(8, _omitFieldNames ? '' : 'canReply')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadViewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadViewer copyWith(void Function(ThreadViewer) updates) =>
      super.copyWith((message) => updates(message as ThreadViewer))
          as ThreadViewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ThreadViewer() / ThreadViewer.new instead')
  static ThreadViewer create() => ThreadViewer._();
  static $pb.GeneratedMessage $_createMessage() => ThreadViewer._();
  @$core.override
  ThreadViewer createEmptyInstance() => ThreadViewer._();
  @$core.pragma('dart2js:noInline')
  static ThreadViewer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ThreadViewer>(
          ThreadViewer.$_createMessage);
  static ThreadViewer? _defaultInstance;

  /// The caller wrote it (the only way an anonymous post names its author:
  /// to the author).
  @$pb.TagNumber(1)
  $core.bool get mine => $_getBF(0);
  @$pb.TagNumber(1)
  set mine($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMine() => $_has(0);
  @$pb.TagNumber(1)
  void clearMine() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get following => $_getBF(1);
  @$pb.TagNumber(2)
  set following($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFollowing() => $_has(1);
  @$pb.TagNumber(2)
  void clearFollowing() => $_clearField(2);

  /// Something happened in the thread since the caller last read it.
  @$pb.TagNumber(3)
  $core.bool get unread => $_getBF(2);
  @$pb.TagNumber(3)
  set unread($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnread() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnread() => $_clearField(3);

  /// Replies written since the caller last read it.
  @$pb.TagNumber(4)
  $core.int get unreadReplyCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set unreadReplyCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUnreadReplyCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearUnreadReplyCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get canEdit => $_getBF(4);
  @$pb.TagNumber(5)
  set canEdit($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCanEdit() => $_has(4);
  @$pb.TagNumber(5)
  void clearCanEdit() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get canDelete => $_getBF(5);
  @$pb.TagNumber(6)
  set canDelete($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCanDelete() => $_has(5);
  @$pb.TagNumber(6)
  void clearCanDelete() => $_clearField(6);

  /// The caller may pin, lock and review it.
  @$pb.TagNumber(7)
  $core.bool get canModerate => $_getBF(6);
  @$pb.TagNumber(7)
  set canModerate($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCanModerate() => $_has(6);
  @$pb.TagNumber(7)
  void clearCanModerate() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get canReply => $_getBF(7);
  @$pb.TagNumber(8)
  set canReply($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasCanReply() => $_has(7);
  @$pb.TagNumber(8)
  void clearCanReply() => $_clearField(8);
}

/// The reply another reply answers, as shown above it.
class QuotedReply extends $pb.GeneratedMessage {
  factory QuotedReply({
    $core.String? replyId,
    $0.UserSummary? author,
    Pseudonym? pseudonym,
    $core.String? excerpt,
    $core.bool? unavailable,
  }) {
    final result = QuotedReply._();
    if (replyId != null) result.replyId = replyId;
    if (author != null) result.author = author;
    if (pseudonym != null) result.pseudonym = pseudonym;
    if (excerpt != null) result.excerpt = excerpt;
    if (unavailable != null) result.unavailable = unavailable;
    return result;
  }

  QuotedReply._();

  factory QuotedReply.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuotedReply()..mergeFromBuffer(data, registry);
  factory QuotedReply.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuotedReply()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuotedReply',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: QuotedReply.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'replyId')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Pseudonym>(3, _omitFieldNames ? '' : 'pseudonym',
        subBuilder: Pseudonym.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'excerpt')
    ..aOB(5, _omitFieldNames ? '' : 'unavailable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuotedReply clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuotedReply copyWith(void Function(QuotedReply) updates) =>
      super.copyWith((message) => updates(message as QuotedReply))
          as QuotedReply;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuotedReply() / QuotedReply.new instead')
  static QuotedReply create() => QuotedReply._();
  static $pb.GeneratedMessage $_createMessage() => QuotedReply._();
  @$core.override
  QuotedReply createEmptyInstance() => QuotedReply._();
  @$core.pragma('dart2js:noInline')
  static QuotedReply getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<QuotedReply>(
          QuotedReply.$_createMessage);
  static QuotedReply? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get replyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set replyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasReplyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearReplyId() => $_clearField(1);

  /// Unset in anonymous channels and when the reply is gone.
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

  @$pb.TagNumber(3)
  Pseudonym get pseudonym => $_getN(2);
  @$pb.TagNumber(3)
  set pseudonym(Pseudonym value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPseudonym() => $_has(2);
  @$pb.TagNumber(3)
  void clearPseudonym() => $_clearField(3);
  @$pb.TagNumber(3)
  Pseudonym ensurePseudonym() => $_ensure(2);

  /// The first 120 characters of its body. Empty when the reply is gone.
  @$pb.TagNumber(4)
  $core.String get excerpt => $_getSZ(3);
  @$pb.TagNumber(4)
  set excerpt($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasExcerpt() => $_has(3);
  @$pb.TagNumber(4)
  void clearExcerpt() => $_clearField(4);

  /// The quoted reply was deleted, is hidden, or was written by someone in a
  /// block with the caller.
  @$pb.TagNumber(5)
  $core.bool get unavailable => $_getBF(4);
  @$pb.TagNumber(5)
  set unavailable($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasUnavailable() => $_has(4);
  @$pb.TagNumber(5)
  void clearUnavailable() => $_clearField(5);
}

class Reply extends $pb.GeneratedMessage {
  factory Reply({
    $core.String? id,
    $core.String? threadId,
    $core.String? communityId,
    $0.UserSummary? author,
    Pseudonym? pseudonym,
    $core.String? body,
    $core.Iterable<Mention>? mentions,
    $core.Iterable<$0.Image>? images,
    $0.StampRef? stamp,
    QuotedReply? replyTo,
    PostState? state,
    HiddenReason? hiddenReason,
    $fixnum.Int64? likeCount,
    $core.int? commentCount,
    $core.int? number,
    $core.bool? byThreadAuthor,
    $1.Timestamp? createdAt,
    $1.Timestamp? editedAt,
    ReplyViewer? viewer,
  }) {
    final result = Reply._();
    if (id != null) result.id = id;
    if (threadId != null) result.threadId = threadId;
    if (communityId != null) result.communityId = communityId;
    if (author != null) result.author = author;
    if (pseudonym != null) result.pseudonym = pseudonym;
    if (body != null) result.body = body;
    if (mentions != null) result.mentions.addAll(mentions);
    if (images != null) result.images.addAll(images);
    if (stamp != null) result.stamp = stamp;
    if (replyTo != null) result.replyTo = replyTo;
    if (state != null) result.state = state;
    if (hiddenReason != null) result.hiddenReason = hiddenReason;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    if (number != null) result.number = number;
    if (byThreadAuthor != null) result.byThreadAuthor = byThreadAuthor;
    if (createdAt != null) result.createdAt = createdAt;
    if (editedAt != null) result.editedAt = editedAt;
    if (viewer != null) result.viewer = viewer;
    return result;
  }

  Reply._();

  factory Reply.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Reply()..mergeFromBuffer(data, registry);
  factory Reply.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Reply()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Reply',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Reply.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'threadId')
    ..aOS(3, _omitFieldNames ? '' : 'communityId')
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Pseudonym>(5, _omitFieldNames ? '' : 'pseudonym',
        subBuilder: Pseudonym.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'body')
    ..pPM<Mention>(7, _omitFieldNames ? '' : 'mentions',
        subBuilder: Mention.$_createMessage)
    ..pPM<$0.Image>(8, _omitFieldNames ? '' : 'images',
        subBuilder: $0.Image.$_createMessage)
    ..aOM<$0.StampRef>(9, _omitFieldNames ? '' : 'stamp',
        subBuilder: $0.StampRef.$_createMessage)
    ..aOM<QuotedReply>(10, _omitFieldNames ? '' : 'replyTo',
        subBuilder: QuotedReply.$_createMessage)
    ..aE<PostState>(11, _omitFieldNames ? '' : 'state',
        enumValues: PostState.values)
    ..aE<HiddenReason>(12, _omitFieldNames ? '' : 'hiddenReason',
        enumValues: HiddenReason.values)
    ..aInt64(13, _omitFieldNames ? '' : 'likeCount')
    ..aI(14, _omitFieldNames ? '' : 'commentCount')
    ..aI(15, _omitFieldNames ? '' : 'number')
    ..aOB(16, _omitFieldNames ? '' : 'byThreadAuthor')
    ..aOM<$1.Timestamp>(17, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(18, _omitFieldNames ? '' : 'editedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<ReplyViewer>(19, _omitFieldNames ? '' : 'viewer',
        subBuilder: ReplyViewer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Reply clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Reply copyWith(void Function(Reply) updates) =>
      super.copyWith((message) => updates(message as Reply)) as Reply;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Reply() / Reply.new instead')
  static Reply create() => Reply._();
  static $pb.GeneratedMessage $_createMessage() => Reply._();
  @$core.override
  Reply createEmptyInstance() => Reply._();
  @$core.pragma('dart2js:noInline')
  static Reply getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Reply>(Reply.$_createMessage);
  static Reply? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get threadId => $_getSZ(1);
  @$pb.TagNumber(2)
  set threadId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasThreadId() => $_has(1);
  @$pb.TagNumber(2)
  void clearThreadId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get communityId => $_getSZ(2);
  @$pb.TagNumber(3)
  set communityId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCommunityId() => $_has(2);
  @$pb.TagNumber(3)
  void clearCommunityId() => $_clearField(3);

  /// Unset in anonymous channels.
  @$pb.TagNumber(4)
  $0.UserSummary get author => $_getN(3);
  @$pb.TagNumber(4)
  set author($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAuthor() => $_has(3);
  @$pb.TagNumber(4)
  void clearAuthor() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureAuthor() => $_ensure(3);

  /// Set in anonymous channels. Equal to the thread's pseudonym when the
  /// thread's author replies.
  @$pb.TagNumber(5)
  Pseudonym get pseudonym => $_getN(4);
  @$pb.TagNumber(5)
  set pseudonym(Pseudonym value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPseudonym() => $_has(4);
  @$pb.TagNumber(5)
  void clearPseudonym() => $_clearField(5);
  @$pb.TagNumber(5)
  Pseudonym ensurePseudonym() => $_ensure(4);

  /// At most 2000 characters.
  @$pb.TagNumber(6)
  $core.String get body => $_getSZ(5);
  @$pb.TagNumber(6)
  set body($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasBody() => $_has(5);
  @$pb.TagNumber(6)
  void clearBody() => $_clearField(6);

  @$pb.TagNumber(7)
  $pb.PbList<Mention> get mentions => $_getList(6);

  /// Up to 4.
  @$pb.TagNumber(8)
  $pb.PbList<$0.Image> get images => $_getList(7);

  @$pb.TagNumber(9)
  $0.StampRef get stamp => $_getN(8);
  @$pb.TagNumber(9)
  set stamp($0.StampRef value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasStamp() => $_has(8);
  @$pb.TagNumber(9)
  void clearStamp() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.StampRef ensureStamp() => $_ensure(8);

  /// Set when the reply answers another reply.
  @$pb.TagNumber(10)
  QuotedReply get replyTo => $_getN(9);
  @$pb.TagNumber(10)
  set replyTo(QuotedReply value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasReplyTo() => $_has(9);
  @$pb.TagNumber(10)
  void clearReplyTo() => $_clearField(10);
  @$pb.TagNumber(10)
  QuotedReply ensureReplyTo() => $_ensure(9);

  @$pb.TagNumber(11)
  PostState get state => $_getN(10);
  @$pb.TagNumber(11)
  set state(PostState value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasState() => $_has(10);
  @$pb.TagNumber(11)
  void clearState() => $_clearField(11);

  @$pb.TagNumber(12)
  HiddenReason get hiddenReason => $_getN(11);
  @$pb.TagNumber(12)
  set hiddenReason(HiddenReason value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasHiddenReason() => $_has(11);
  @$pb.TagNumber(12)
  void clearHiddenReason() => $_clearField(12);

  @$pb.TagNumber(13)
  $fixnum.Int64 get likeCount => $_getI64(12);
  @$pb.TagNumber(13)
  set likeCount($fixnum.Int64 value) => $_setInt64(12, value);
  @$pb.TagNumber(13)
  $core.bool hasLikeCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearLikeCount() => $_clearField(13);

  @$pb.TagNumber(14)
  $core.int get commentCount => $_getIZ(13);
  @$pb.TagNumber(14)
  set commentCount($core.int value) => $_setSignedInt32(13, value);
  @$pb.TagNumber(14)
  $core.bool hasCommentCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearCommentCount() => $_clearField(14);

  /// Position in the thread, counting from 1 (gaps where replies were deleted).
  @$pb.TagNumber(15)
  $core.int get number => $_getIZ(14);
  @$pb.TagNumber(15)
  set number($core.int value) => $_setSignedInt32(14, value);
  @$pb.TagNumber(15)
  $core.bool hasNumber() => $_has(14);
  @$pb.TagNumber(15)
  void clearNumber() => $_clearField(15);

  /// Written by the thread's author.
  @$pb.TagNumber(16)
  $core.bool get byThreadAuthor => $_getBF(15);
  @$pb.TagNumber(16)
  set byThreadAuthor($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasByThreadAuthor() => $_has(15);
  @$pb.TagNumber(16)
  void clearByThreadAuthor() => $_clearField(16);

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

  /// Unset for anonymous callers and in realtime pushes.
  @$pb.TagNumber(19)
  ReplyViewer get viewer => $_getN(18);
  @$pb.TagNumber(19)
  set viewer(ReplyViewer value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasViewer() => $_has(18);
  @$pb.TagNumber(19)
  void clearViewer() => $_clearField(19);
  @$pb.TagNumber(19)
  ReplyViewer ensureViewer() => $_ensure(18);
}

class ReplyViewer extends $pb.GeneratedMessage {
  factory ReplyViewer({
    $core.bool? mine,
    $core.bool? canEdit,
    $core.bool? canDelete,
  }) {
    final result = ReplyViewer._();
    if (mine != null) result.mine = mine;
    if (canEdit != null) result.canEdit = canEdit;
    if (canDelete != null) result.canDelete = canDelete;
    return result;
  }

  ReplyViewer._();

  factory ReplyViewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyViewer()..mergeFromBuffer(data, registry);
  factory ReplyViewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyViewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReplyViewer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReplyViewer.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'mine')
    ..aOB(2, _omitFieldNames ? '' : 'canEdit')
    ..aOB(3, _omitFieldNames ? '' : 'canDelete')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyViewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyViewer copyWith(void Function(ReplyViewer) updates) =>
      super.copyWith((message) => updates(message as ReplyViewer))
          as ReplyViewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReplyViewer() / ReplyViewer.new instead')
  static ReplyViewer create() => ReplyViewer._();
  static $pb.GeneratedMessage $_createMessage() => ReplyViewer._();
  @$core.override
  ReplyViewer createEmptyInstance() => ReplyViewer._();
  @$core.pragma('dart2js:noInline')
  static ReplyViewer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReplyViewer>(
          ReplyViewer.$_createMessage);
  static ReplyViewer? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get mine => $_getBF(0);
  @$pb.TagNumber(1)
  set mine($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMine() => $_has(0);
  @$pb.TagNumber(1)
  void clearMine() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get canEdit => $_getBF(1);
  @$pb.TagNumber(2)
  set canEdit($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCanEdit() => $_has(1);
  @$pb.TagNumber(2)
  void clearCanEdit() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get canDelete => $_getBF(2);
  @$pb.TagNumber(3)
  set canDelete($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCanDelete() => $_has(2);
  @$pb.TagNumber(3)
  void clearCanDelete() => $_clearField(3);
}

class CreateChannelRequest extends $pb.GeneratedMessage {
  factory CreateChannelRequest({
    $core.String? communityId,
    $core.String? name,
    $core.String? description,
    $core.String? emoji,
    PostingPolicy? posting,
    $core.bool? anonymous,
  }) {
    final result = CreateChannelRequest._();
    if (communityId != null) result.communityId = communityId;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (emoji != null) result.emoji = emoji;
    if (posting != null) result.posting = posting;
    if (anonymous != null) result.anonymous = anonymous;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aE<PostingPolicy>(5, _omitFieldNames ? '' : 'posting',
        enumValues: PostingPolicy.values)
    ..aOB(6, _omitFieldNames ? '' : 'anonymous')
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
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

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
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

  /// Unspecified = EVERYONE.
  @$pb.TagNumber(5)
  PostingPolicy get posting => $_getN(4);
  @$pb.TagNumber(5)
  set posting(PostingPolicy value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPosting() => $_has(4);
  @$pb.TagNumber(5)
  void clearPosting() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get anonymous => $_getBF(5);
  @$pb.TagNumber(6)
  set anonymous($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAnonymous() => $_has(5);
  @$pb.TagNumber(6)
  void clearAnonymous() => $_clearField(6);
}

class CreateChannelResponse extends $pb.GeneratedMessage {
  factory CreateChannelResponse({
    Channel? channel,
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateChannelResponse.$_createMessage)
    ..aOM<Channel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: Channel.$_createMessage)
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
  Channel get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel(Channel value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  Channel ensureChannel() => $_ensure(0);
}

class UpdateChannelRequest extends $pb.GeneratedMessage {
  factory UpdateChannelRequest({
    $core.String? channelId,
    $core.String? name,
    $core.String? description,
    $core.String? emoji,
    PostingPolicy? posting,
    $core.bool? anonymous,
  }) {
    final result = UpdateChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (emoji != null) result.emoji = emoji;
    if (posting != null) result.posting = posting;
    if (anonymous != null) result.anonymous = anonymous;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aE<PostingPolicy>(5, _omitFieldNames ? '' : 'posting',
        enumValues: PostingPolicy.values)
    ..aOB(6, _omitFieldNames ? '' : 'anonymous')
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

  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

  @$pb.TagNumber(5)
  PostingPolicy get posting => $_getN(4);
  @$pb.TagNumber(5)
  set posting(PostingPolicy value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPosting() => $_has(4);
  @$pb.TagNumber(5)
  void clearPosting() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get anonymous => $_getBF(5);
  @$pb.TagNumber(6)
  set anonymous($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAnonymous() => $_has(5);
  @$pb.TagNumber(6)
  void clearAnonymous() => $_clearField(6);
}

class UpdateChannelResponse extends $pb.GeneratedMessage {
  factory UpdateChannelResponse({
    Channel? channel,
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateChannelResponse.$_createMessage)
    ..aOM<Channel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: Channel.$_createMessage)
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
  Channel get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel(Channel value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  Channel ensureChannel() => $_ensure(0);
}

class DeleteChannelRequest extends $pb.GeneratedMessage {
  factory DeleteChannelRequest({
    $core.String? channelId,
  }) {
    final result = DeleteChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  DeleteChannelRequest._();

  factory DeleteChannelRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteChannelRequest()..mergeFromBuffer(data, registry);
  factory DeleteChannelRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteChannelRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteChannelRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteChannelRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteChannelRequest copyWith(void Function(DeleteChannelRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteChannelRequest))
          as DeleteChannelRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteChannelRequest() / DeleteChannelRequest.new instead')
  static DeleteChannelRequest create() => DeleteChannelRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteChannelRequest._();
  @$core.override
  DeleteChannelRequest createEmptyInstance() => DeleteChannelRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteChannelRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteChannelRequest>(
          DeleteChannelRequest.$_createMessage);
  static DeleteChannelRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class DeleteChannelResponse extends $pb.GeneratedMessage {
  factory DeleteChannelResponse() => DeleteChannelResponse._();

  DeleteChannelResponse._();

  factory DeleteChannelResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteChannelResponse()..mergeFromBuffer(data, registry);
  factory DeleteChannelResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteChannelResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteChannelResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteChannelResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteChannelResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteChannelResponse copyWith(
          void Function(DeleteChannelResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteChannelResponse))
          as DeleteChannelResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteChannelResponse() / DeleteChannelResponse.new instead')
  static DeleteChannelResponse create() => DeleteChannelResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteChannelResponse._();
  @$core.override
  DeleteChannelResponse createEmptyInstance() => DeleteChannelResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteChannelResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteChannelResponse>(
          DeleteChannelResponse.$_createMessage);
  static DeleteChannelResponse? _defaultInstance;
}

class ReorderChannelsRequest extends $pb.GeneratedMessage {
  factory ReorderChannelsRequest({
    $core.String? communityId,
    $core.Iterable<$core.String>? channelIds,
  }) {
    final result = ReorderChannelsRequest._();
    if (communityId != null) result.communityId = communityId;
    if (channelIds != null) result.channelIds.addAll(channelIds);
    return result;
  }

  ReorderChannelsRequest._();

  factory ReorderChannelsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderChannelsRequest()..mergeFromBuffer(data, registry);
  factory ReorderChannelsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderChannelsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderChannelsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReorderChannelsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..pPS(2, _omitFieldNames ? '' : 'channelIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderChannelsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderChannelsRequest copyWith(
          void Function(ReorderChannelsRequest) updates) =>
      super.copyWith((message) => updates(message as ReorderChannelsRequest))
          as ReorderChannelsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderChannelsRequest() / ReorderChannelsRequest.new instead')
  static ReorderChannelsRequest create() => ReorderChannelsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReorderChannelsRequest._();
  @$core.override
  ReorderChannelsRequest createEmptyInstance() => ReorderChannelsRequest._();
  @$core.pragma('dart2js:noInline')
  static ReorderChannelsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderChannelsRequest>(
          ReorderChannelsRequest.$_createMessage);
  static ReorderChannelsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// Every channel of the community, in the new order.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get channelIds => $_getList(1);
}

class ReorderChannelsResponse extends $pb.GeneratedMessage {
  factory ReorderChannelsResponse({
    $core.Iterable<Channel>? channels,
  }) {
    final result = ReorderChannelsResponse._();
    if (channels != null) result.channels.addAll(channels);
    return result;
  }

  ReorderChannelsResponse._();

  factory ReorderChannelsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderChannelsResponse()..mergeFromBuffer(data, registry);
  factory ReorderChannelsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReorderChannelsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReorderChannelsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReorderChannelsResponse.$_createMessage)
    ..pPM<Channel>(1, _omitFieldNames ? '' : 'channels',
        subBuilder: Channel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderChannelsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReorderChannelsResponse copyWith(
          void Function(ReorderChannelsResponse) updates) =>
      super.copyWith((message) => updates(message as ReorderChannelsResponse))
          as ReorderChannelsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReorderChannelsResponse() / ReorderChannelsResponse.new instead')
  static ReorderChannelsResponse create() => ReorderChannelsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReorderChannelsResponse._();
  @$core.override
  ReorderChannelsResponse createEmptyInstance() => ReorderChannelsResponse._();
  @$core.pragma('dart2js:noInline')
  static ReorderChannelsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReorderChannelsResponse>(
          ReorderChannelsResponse.$_createMessage);
  static ReorderChannelsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Channel> get channels => $_getList(0);
}

class ListChannelsRequest extends $pb.GeneratedMessage {
  factory ListChannelsRequest({
    $core.String? communityId,
  }) {
    final result = ListChannelsRequest._();
    if (communityId != null) result.communityId = communityId;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListChannelsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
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
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);
}

class ListChannelsResponse extends $pb.GeneratedMessage {
  factory ListChannelsResponse({
    $core.Iterable<Channel>? channels,
  }) {
    final result = ListChannelsResponse._();
    if (channels != null) result.channels.addAll(channels);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListChannelsResponse.$_createMessage)
    ..pPM<Channel>(1, _omitFieldNames ? '' : 'channels',
        subBuilder: Channel.$_createMessage)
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
  $pb.PbList<Channel> get channels => $_getList(0);
}

class CreateThreadRequest extends $pb.GeneratedMessage {
  factory CreateThreadRequest({
    $core.String? channelId,
    $core.String? title,
    $core.String? body,
    $core.Iterable<$core.String>? assetIds,
    $core.String? stampId,
    PollInput? poll,
    $core.Iterable<$core.String>? tags,
  }) {
    final result = CreateThreadRequest._();
    if (channelId != null) result.channelId = channelId;
    if (title != null) result.title = title;
    if (body != null) result.body = body;
    if (assetIds != null) result.assetIds.addAll(assetIds);
    if (stampId != null) result.stampId = stampId;
    if (poll != null) result.poll = poll;
    if (tags != null) result.tags.addAll(tags);
    return result;
  }

  CreateThreadRequest._();

  factory CreateThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateThreadRequest()..mergeFromBuffer(data, registry);
  factory CreateThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'body')
    ..pPS(4, _omitFieldNames ? '' : 'assetIds')
    ..aOS(5, _omitFieldNames ? '' : 'stampId')
    ..aOM<PollInput>(6, _omitFieldNames ? '' : 'poll',
        subBuilder: PollInput.$_createMessage)
    ..pPS(7, _omitFieldNames ? '' : 'tags')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateThreadRequest copyWith(void Function(CreateThreadRequest) updates) =>
      super.copyWith((message) => updates(message as CreateThreadRequest))
          as CreateThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateThreadRequest() / CreateThreadRequest.new instead')
  static CreateThreadRequest create() => CreateThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateThreadRequest._();
  @$core.override
  CreateThreadRequest createEmptyInstance() => CreateThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateThreadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateThreadRequest>(
          CreateThreadRequest.$_createMessage);
  static CreateThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get body => $_getSZ(2);
  @$pb.TagNumber(3)
  set body($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBody() => $_has(2);
  @$pb.TagNumber(3)
  void clearBody() => $_clearField(3);

  /// Image uploads (purpose NOTE_IMAGE or CHAT_IMAGE), at most 4.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get assetIds => $_getList(3);

  /// Empty = no stamp.
  @$pb.TagNumber(5)
  $core.String get stampId => $_getSZ(4);
  @$pb.TagNumber(5)
  set stampId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasStampId() => $_has(4);
  @$pb.TagNumber(5)
  void clearStampId() => $_clearField(5);

  @$pb.TagNumber(6)
  PollInput get poll => $_getN(5);
  @$pb.TagNumber(6)
  set poll(PollInput value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPoll() => $_has(5);
  @$pb.TagNumber(6)
  void clearPoll() => $_clearField(6);
  @$pb.TagNumber(6)
  PollInput ensurePoll() => $_ensure(5);

  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get tags => $_getList(6);
}

class CreateThreadResponse extends $pb.GeneratedMessage {
  factory CreateThreadResponse({
    Thread? thread,
  }) {
    final result = CreateThreadResponse._();
    if (thread != null) result.thread = thread;
    return result;
  }

  CreateThreadResponse._();

  factory CreateThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateThreadResponse()..mergeFromBuffer(data, registry);
  factory CreateThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateThreadResponse.$_createMessage)
    ..aOM<Thread>(1, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateThreadResponse copyWith(void Function(CreateThreadResponse) updates) =>
      super.copyWith((message) => updates(message as CreateThreadResponse))
          as CreateThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateThreadResponse() / CreateThreadResponse.new instead')
  static CreateThreadResponse create() => CreateThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateThreadResponse._();
  @$core.override
  CreateThreadResponse createEmptyInstance() => CreateThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateThreadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateThreadResponse>(
          CreateThreadResponse.$_createMessage);
  static CreateThreadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Thread get thread => $_getN(0);
  @$pb.TagNumber(1)
  set thread(Thread value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThread() => $_has(0);
  @$pb.TagNumber(1)
  void clearThread() => $_clearField(1);
  @$pb.TagNumber(1)
  Thread ensureThread() => $_ensure(0);
}

class GetThreadRequest extends $pb.GeneratedMessage {
  factory GetThreadRequest({
    $core.String? threadId,
  }) {
    final result = GetThreadRequest._();
    if (threadId != null) result.threadId = threadId;
    return result;
  }

  GetThreadRequest._();

  factory GetThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetThreadRequest()..mergeFromBuffer(data, registry);
  factory GetThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetThreadRequest copyWith(void Function(GetThreadRequest) updates) =>
      super.copyWith((message) => updates(message as GetThreadRequest))
          as GetThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetThreadRequest() / GetThreadRequest.new instead')
  static GetThreadRequest create() => GetThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetThreadRequest._();
  @$core.override
  GetThreadRequest createEmptyInstance() => GetThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static GetThreadRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetThreadRequest>(
          GetThreadRequest.$_createMessage);
  static GetThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);
}

class GetThreadResponse extends $pb.GeneratedMessage {
  factory GetThreadResponse({
    Thread? thread,
  }) {
    final result = GetThreadResponse._();
    if (thread != null) result.thread = thread;
    return result;
  }

  GetThreadResponse._();

  factory GetThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetThreadResponse()..mergeFromBuffer(data, registry);
  factory GetThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetThreadResponse.$_createMessage)
    ..aOM<Thread>(1, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetThreadResponse copyWith(void Function(GetThreadResponse) updates) =>
      super.copyWith((message) => updates(message as GetThreadResponse))
          as GetThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetThreadResponse() / GetThreadResponse.new instead')
  static GetThreadResponse create() => GetThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetThreadResponse._();
  @$core.override
  GetThreadResponse createEmptyInstance() => GetThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static GetThreadResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetThreadResponse>(
          GetThreadResponse.$_createMessage);
  static GetThreadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Thread get thread => $_getN(0);
  @$pb.TagNumber(1)
  set thread(Thread value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThread() => $_has(0);
  @$pb.TagNumber(1)
  void clearThread() => $_clearField(1);
  @$pb.TagNumber(1)
  Thread ensureThread() => $_ensure(0);
}

class UpdateThreadRequest extends $pb.GeneratedMessage {
  factory UpdateThreadRequest({
    $core.String? threadId,
    $core.String? title,
    $core.String? body,
    StringList? tags,
  }) {
    final result = UpdateThreadRequest._();
    if (threadId != null) result.threadId = threadId;
    if (title != null) result.title = title;
    if (body != null) result.body = body;
    if (tags != null) result.tags = tags;
    return result;
  }

  UpdateThreadRequest._();

  factory UpdateThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateThreadRequest()..mergeFromBuffer(data, registry);
  factory UpdateThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'body')
    ..aOM<StringList>(4, _omitFieldNames ? '' : 'tags',
        subBuilder: StringList.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateThreadRequest copyWith(void Function(UpdateThreadRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateThreadRequest))
          as UpdateThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateThreadRequest() / UpdateThreadRequest.new instead')
  static UpdateThreadRequest create() => UpdateThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateThreadRequest._();
  @$core.override
  UpdateThreadRequest createEmptyInstance() => UpdateThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateThreadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateThreadRequest>(
          UpdateThreadRequest.$_createMessage);
  static UpdateThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get body => $_getSZ(2);
  @$pb.TagNumber(3)
  set body($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBody() => $_has(2);
  @$pb.TagNumber(3)
  void clearBody() => $_clearField(3);

  @$pb.TagNumber(4)
  StringList get tags => $_getN(3);
  @$pb.TagNumber(4)
  set tags(StringList value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasTags() => $_has(3);
  @$pb.TagNumber(4)
  void clearTags() => $_clearField(4);
  @$pb.TagNumber(4)
  StringList ensureTags() => $_ensure(3);
}

class UpdateThreadResponse extends $pb.GeneratedMessage {
  factory UpdateThreadResponse({
    Thread? thread,
  }) {
    final result = UpdateThreadResponse._();
    if (thread != null) result.thread = thread;
    return result;
  }

  UpdateThreadResponse._();

  factory UpdateThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateThreadResponse()..mergeFromBuffer(data, registry);
  factory UpdateThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateThreadResponse.$_createMessage)
    ..aOM<Thread>(1, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateThreadResponse copyWith(void Function(UpdateThreadResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateThreadResponse))
          as UpdateThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateThreadResponse() / UpdateThreadResponse.new instead')
  static UpdateThreadResponse create() => UpdateThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateThreadResponse._();
  @$core.override
  UpdateThreadResponse createEmptyInstance() => UpdateThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateThreadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateThreadResponse>(
          UpdateThreadResponse.$_createMessage);
  static UpdateThreadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Thread get thread => $_getN(0);
  @$pb.TagNumber(1)
  set thread(Thread value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThread() => $_has(0);
  @$pb.TagNumber(1)
  void clearThread() => $_clearField(1);
  @$pb.TagNumber(1)
  Thread ensureThread() => $_ensure(0);
}

class DeleteThreadRequest extends $pb.GeneratedMessage {
  factory DeleteThreadRequest({
    $core.String? threadId,
    $core.String? reason,
  }) {
    final result = DeleteThreadRequest._();
    if (threadId != null) result.threadId = threadId;
    if (reason != null) result.reason = reason;
    return result;
  }

  DeleteThreadRequest._();

  factory DeleteThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteThreadRequest()..mergeFromBuffer(data, registry);
  factory DeleteThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteThreadRequest copyWith(void Function(DeleteThreadRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteThreadRequest))
          as DeleteThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteThreadRequest() / DeleteThreadRequest.new instead')
  static DeleteThreadRequest create() => DeleteThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteThreadRequest._();
  @$core.override
  DeleteThreadRequest createEmptyInstance() => DeleteThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteThreadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteThreadRequest>(
          DeleteThreadRequest.$_createMessage);
  static DeleteThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  /// Required when deleting someone else's thread; at most 300 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class DeleteThreadResponse extends $pb.GeneratedMessage {
  factory DeleteThreadResponse() => DeleteThreadResponse._();

  DeleteThreadResponse._();

  factory DeleteThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteThreadResponse()..mergeFromBuffer(data, registry);
  factory DeleteThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteThreadResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteThreadResponse copyWith(void Function(DeleteThreadResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteThreadResponse))
          as DeleteThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteThreadResponse() / DeleteThreadResponse.new instead')
  static DeleteThreadResponse create() => DeleteThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteThreadResponse._();
  @$core.override
  DeleteThreadResponse createEmptyInstance() => DeleteThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteThreadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteThreadResponse>(
          DeleteThreadResponse.$_createMessage);
  static DeleteThreadResponse? _defaultInstance;
}

class ListThreadsRequest extends $pb.GeneratedMessage {
  factory ListThreadsRequest({
    $core.String? communityId,
    $core.String? channelId,
    ThreadSort? sort,
    TopWindow? window,
    $core.String? tag,
    $0.PageRequest? page,
  }) {
    final result = ListThreadsRequest._();
    if (communityId != null) result.communityId = communityId;
    if (channelId != null) result.channelId = channelId;
    if (sort != null) result.sort = sort;
    if (window != null) result.window = window;
    if (tag != null) result.tag = tag;
    if (page != null) result.page = page;
    return result;
  }

  ListThreadsRequest._();

  factory ListThreadsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListThreadsRequest()..mergeFromBuffer(data, registry);
  factory ListThreadsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListThreadsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListThreadsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListThreadsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'channelId')
    ..aE<ThreadSort>(3, _omitFieldNames ? '' : 'sort',
        enumValues: ThreadSort.values)
    ..aE<TopWindow>(4, _omitFieldNames ? '' : 'window',
        enumValues: TopWindow.values)
    ..aOS(5, _omitFieldNames ? '' : 'tag')
    ..aOM<$0.PageRequest>(6, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListThreadsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListThreadsRequest copyWith(void Function(ListThreadsRequest) updates) =>
      super.copyWith((message) => updates(message as ListThreadsRequest))
          as ListThreadsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListThreadsRequest() / ListThreadsRequest.new instead')
  static ListThreadsRequest create() => ListThreadsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListThreadsRequest._();
  @$core.override
  ListThreadsRequest createEmptyInstance() => ListThreadsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListThreadsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListThreadsRequest>(
          ListThreadsRequest.$_createMessage);
  static ListThreadsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// Only this channel; empty = all channels of the community.
  @$pb.TagNumber(2)
  $core.String get channelId => $_getSZ(1);
  @$pb.TagNumber(2)
  set channelId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasChannelId() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannelId() => $_clearField(2);

  /// Unspecified = HOT.
  @$pb.TagNumber(3)
  ThreadSort get sort => $_getN(2);
  @$pb.TagNumber(3)
  set sort(ThreadSort value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSort() => $_has(2);
  @$pb.TagNumber(3)
  void clearSort() => $_clearField(3);

  /// For TOP; unspecified = ALL.
  @$pb.TagNumber(4)
  TopWindow get window => $_getN(3);
  @$pb.TagNumber(4)
  set window(TopWindow value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasWindow() => $_has(3);
  @$pb.TagNumber(4)
  void clearWindow() => $_clearField(4);

  /// Only threads carrying this tag; empty = all.
  @$pb.TagNumber(5)
  $core.String get tag => $_getSZ(4);
  @$pb.TagNumber(5)
  set tag($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTag() => $_has(4);
  @$pb.TagNumber(5)
  void clearTag() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.PageRequest get page => $_getN(5);
  @$pb.TagNumber(6)
  set page($0.PageRequest value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPage() => $_has(5);
  @$pb.TagNumber(6)
  void clearPage() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.PageRequest ensurePage() => $_ensure(5);
}

class ListThreadsResponse extends $pb.GeneratedMessage {
  factory ListThreadsResponse({
    $core.Iterable<Thread>? pinned,
    $core.Iterable<Thread>? threads,
    $0.PageInfo? page,
  }) {
    final result = ListThreadsResponse._();
    if (pinned != null) result.pinned.addAll(pinned);
    if (threads != null) result.threads.addAll(threads);
    if (page != null) result.page = page;
    return result;
  }

  ListThreadsResponse._();

  factory ListThreadsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListThreadsResponse()..mergeFromBuffer(data, registry);
  factory ListThreadsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListThreadsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListThreadsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListThreadsResponse.$_createMessage)
    ..pPM<Thread>(1, _omitFieldNames ? '' : 'pinned',
        subBuilder: Thread.$_createMessage)
    ..pPM<Thread>(2, _omitFieldNames ? '' : 'threads',
        subBuilder: Thread.$_createMessage)
    ..aOM<$0.PageInfo>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListThreadsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListThreadsResponse copyWith(void Function(ListThreadsResponse) updates) =>
      super.copyWith((message) => updates(message as ListThreadsResponse))
          as ListThreadsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListThreadsResponse() / ListThreadsResponse.new instead')
  static ListThreadsResponse create() => ListThreadsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListThreadsResponse._();
  @$core.override
  ListThreadsResponse createEmptyInstance() => ListThreadsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListThreadsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListThreadsResponse>(
          ListThreadsResponse.$_createMessage);
  static ListThreadsResponse? _defaultInstance;

  /// Pinned threads in the order they were pinned, newest pin first. First
  /// page only.
  @$pb.TagNumber(1)
  $pb.PbList<Thread> get pinned => $_getList(0);

  @$pb.TagNumber(2)
  $pb.PbList<Thread> get threads => $_getList(1);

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

class ListAnnouncementsRequest extends $pb.GeneratedMessage {
  factory ListAnnouncementsRequest({
    $core.String? communityId,
    $0.PageRequest? page,
  }) {
    final result = ListAnnouncementsRequest._();
    if (communityId != null) result.communityId = communityId;
    if (page != null) result.page = page;
    return result;
  }

  ListAnnouncementsRequest._();

  factory ListAnnouncementsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnnouncementsRequest()..mergeFromBuffer(data, registry);
  factory ListAnnouncementsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnnouncementsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAnnouncementsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListAnnouncementsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnnouncementsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnnouncementsRequest copyWith(
          void Function(ListAnnouncementsRequest) updates) =>
      super.copyWith((message) => updates(message as ListAnnouncementsRequest))
          as ListAnnouncementsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAnnouncementsRequest() / ListAnnouncementsRequest.new instead')
  static ListAnnouncementsRequest create() => ListAnnouncementsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAnnouncementsRequest._();
  @$core.override
  ListAnnouncementsRequest createEmptyInstance() =>
      ListAnnouncementsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAnnouncementsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAnnouncementsRequest>(
          ListAnnouncementsRequest.$_createMessage);
  static ListAnnouncementsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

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

class ListAnnouncementsResponse extends $pb.GeneratedMessage {
  factory ListAnnouncementsResponse({
    $core.Iterable<Thread>? threads,
    $0.PageInfo? page,
  }) {
    final result = ListAnnouncementsResponse._();
    if (threads != null) result.threads.addAll(threads);
    if (page != null) result.page = page;
    return result;
  }

  ListAnnouncementsResponse._();

  factory ListAnnouncementsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnnouncementsResponse()..mergeFromBuffer(data, registry);
  factory ListAnnouncementsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnnouncementsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAnnouncementsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListAnnouncementsResponse.$_createMessage)
    ..pPM<Thread>(1, _omitFieldNames ? '' : 'threads',
        subBuilder: Thread.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnnouncementsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnnouncementsResponse copyWith(
          void Function(ListAnnouncementsResponse) updates) =>
      super.copyWith((message) => updates(message as ListAnnouncementsResponse))
          as ListAnnouncementsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAnnouncementsResponse() / ListAnnouncementsResponse.new instead')
  static ListAnnouncementsResponse create() => ListAnnouncementsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAnnouncementsResponse._();
  @$core.override
  ListAnnouncementsResponse createEmptyInstance() =>
      ListAnnouncementsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAnnouncementsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAnnouncementsResponse>(
          ListAnnouncementsResponse.$_createMessage);
  static ListAnnouncementsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Thread> get threads => $_getList(0);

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

class ListFollowedThreadsRequest extends $pb.GeneratedMessage {
  factory ListFollowedThreadsRequest({
    $core.String? communityId,
    $core.bool? unreadOnly,
    $0.PageRequest? page,
  }) {
    final result = ListFollowedThreadsRequest._();
    if (communityId != null) result.communityId = communityId;
    if (unreadOnly != null) result.unreadOnly = unreadOnly;
    if (page != null) result.page = page;
    return result;
  }

  ListFollowedThreadsRequest._();

  factory ListFollowedThreadsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowedThreadsRequest()..mergeFromBuffer(data, registry);
  factory ListFollowedThreadsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowedThreadsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowedThreadsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListFollowedThreadsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOB(2, _omitFieldNames ? '' : 'unreadOnly')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowedThreadsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowedThreadsRequest copyWith(
          void Function(ListFollowedThreadsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListFollowedThreadsRequest))
          as ListFollowedThreadsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFollowedThreadsRequest() / ListFollowedThreadsRequest.new instead')
  static ListFollowedThreadsRequest create() => ListFollowedThreadsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFollowedThreadsRequest._();
  @$core.override
  ListFollowedThreadsRequest createEmptyInstance() =>
      ListFollowedThreadsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFollowedThreadsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowedThreadsRequest>(
          ListFollowedThreadsRequest.$_createMessage);
  static ListFollowedThreadsRequest? _defaultInstance;

  /// Empty = every community.
  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// Only threads with something unread.
  @$pb.TagNumber(2)
  $core.bool get unreadOnly => $_getBF(1);
  @$pb.TagNumber(2)
  set unreadOnly($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnreadOnly() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnreadOnly() => $_clearField(2);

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

class ListFollowedThreadsResponse extends $pb.GeneratedMessage {
  factory ListFollowedThreadsResponse({
    $core.Iterable<Thread>? threads,
    $0.PageInfo? page,
  }) {
    final result = ListFollowedThreadsResponse._();
    if (threads != null) result.threads.addAll(threads);
    if (page != null) result.page = page;
    return result;
  }

  ListFollowedThreadsResponse._();

  factory ListFollowedThreadsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowedThreadsResponse()..mergeFromBuffer(data, registry);
  factory ListFollowedThreadsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFollowedThreadsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFollowedThreadsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListFollowedThreadsResponse.$_createMessage)
    ..pPM<Thread>(1, _omitFieldNames ? '' : 'threads',
        subBuilder: Thread.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowedThreadsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFollowedThreadsResponse copyWith(
          void Function(ListFollowedThreadsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFollowedThreadsResponse))
          as ListFollowedThreadsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFollowedThreadsResponse() / ListFollowedThreadsResponse.new instead')
  static ListFollowedThreadsResponse create() =>
      ListFollowedThreadsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFollowedThreadsResponse._();
  @$core.override
  ListFollowedThreadsResponse createEmptyInstance() =>
      ListFollowedThreadsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFollowedThreadsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFollowedThreadsResponse>(
          ListFollowedThreadsResponse.$_createMessage);
  static ListFollowedThreadsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Thread> get threads => $_getList(0);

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

class PinThreadRequest extends $pb.GeneratedMessage {
  factory PinThreadRequest({
    $core.String? threadId,
    $core.bool? pinned,
  }) {
    final result = PinThreadRequest._();
    if (threadId != null) result.threadId = threadId;
    if (pinned != null) result.pinned = pinned;
    return result;
  }

  PinThreadRequest._();

  factory PinThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinThreadRequest()..mergeFromBuffer(data, registry);
  factory PinThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: PinThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOB(2, _omitFieldNames ? '' : 'pinned')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinThreadRequest copyWith(void Function(PinThreadRequest) updates) =>
      super.copyWith((message) => updates(message as PinThreadRequest))
          as PinThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinThreadRequest() / PinThreadRequest.new instead')
  static PinThreadRequest create() => PinThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => PinThreadRequest._();
  @$core.override
  PinThreadRequest createEmptyInstance() => PinThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static PinThreadRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinThreadRequest>(
          PinThreadRequest.$_createMessage);
  static PinThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get pinned => $_getBF(1);
  @$pb.TagNumber(2)
  set pinned($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPinned() => $_has(1);
  @$pb.TagNumber(2)
  void clearPinned() => $_clearField(2);
}

class PinThreadResponse extends $pb.GeneratedMessage {
  factory PinThreadResponse({
    Thread? thread,
  }) {
    final result = PinThreadResponse._();
    if (thread != null) result.thread = thread;
    return result;
  }

  PinThreadResponse._();

  factory PinThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinThreadResponse()..mergeFromBuffer(data, registry);
  factory PinThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PinThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PinThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: PinThreadResponse.$_createMessage)
    ..aOM<Thread>(1, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PinThreadResponse copyWith(void Function(PinThreadResponse) updates) =>
      super.copyWith((message) => updates(message as PinThreadResponse))
          as PinThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PinThreadResponse() / PinThreadResponse.new instead')
  static PinThreadResponse create() => PinThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => PinThreadResponse._();
  @$core.override
  PinThreadResponse createEmptyInstance() => PinThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static PinThreadResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PinThreadResponse>(
          PinThreadResponse.$_createMessage);
  static PinThreadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Thread get thread => $_getN(0);
  @$pb.TagNumber(1)
  set thread(Thread value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThread() => $_has(0);
  @$pb.TagNumber(1)
  void clearThread() => $_clearField(1);
  @$pb.TagNumber(1)
  Thread ensureThread() => $_ensure(0);
}

class LockThreadRequest extends $pb.GeneratedMessage {
  factory LockThreadRequest({
    $core.String? threadId,
    $core.bool? locked,
  }) {
    final result = LockThreadRequest._();
    if (threadId != null) result.threadId = threadId;
    if (locked != null) result.locked = locked;
    return result;
  }

  LockThreadRequest._();

  factory LockThreadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LockThreadRequest()..mergeFromBuffer(data, registry);
  factory LockThreadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LockThreadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LockThreadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: LockThreadRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOB(2, _omitFieldNames ? '' : 'locked')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LockThreadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LockThreadRequest copyWith(void Function(LockThreadRequest) updates) =>
      super.copyWith((message) => updates(message as LockThreadRequest))
          as LockThreadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LockThreadRequest() / LockThreadRequest.new instead')
  static LockThreadRequest create() => LockThreadRequest._();
  static $pb.GeneratedMessage $_createMessage() => LockThreadRequest._();
  @$core.override
  LockThreadRequest createEmptyInstance() => LockThreadRequest._();
  @$core.pragma('dart2js:noInline')
  static LockThreadRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LockThreadRequest>(
          LockThreadRequest.$_createMessage);
  static LockThreadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get locked => $_getBF(1);
  @$pb.TagNumber(2)
  set locked($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLocked() => $_has(1);
  @$pb.TagNumber(2)
  void clearLocked() => $_clearField(2);
}

class LockThreadResponse extends $pb.GeneratedMessage {
  factory LockThreadResponse({
    Thread? thread,
  }) {
    final result = LockThreadResponse._();
    if (thread != null) result.thread = thread;
    return result;
  }

  LockThreadResponse._();

  factory LockThreadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LockThreadResponse()..mergeFromBuffer(data, registry);
  factory LockThreadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LockThreadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LockThreadResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: LockThreadResponse.$_createMessage)
    ..aOM<Thread>(1, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LockThreadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LockThreadResponse copyWith(void Function(LockThreadResponse) updates) =>
      super.copyWith((message) => updates(message as LockThreadResponse))
          as LockThreadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LockThreadResponse() / LockThreadResponse.new instead')
  static LockThreadResponse create() => LockThreadResponse._();
  static $pb.GeneratedMessage $_createMessage() => LockThreadResponse._();
  @$core.override
  LockThreadResponse createEmptyInstance() => LockThreadResponse._();
  @$core.pragma('dart2js:noInline')
  static LockThreadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LockThreadResponse>(
          LockThreadResponse.$_createMessage);
  static LockThreadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Thread get thread => $_getN(0);
  @$pb.TagNumber(1)
  set thread(Thread value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThread() => $_has(0);
  @$pb.TagNumber(1)
  void clearThread() => $_clearField(1);
  @$pb.TagNumber(1)
  Thread ensureThread() => $_ensure(0);
}

class SetAnnouncementRequest extends $pb.GeneratedMessage {
  factory SetAnnouncementRequest({
    $core.String? threadId,
    $core.bool? announcement,
  }) {
    final result = SetAnnouncementRequest._();
    if (threadId != null) result.threadId = threadId;
    if (announcement != null) result.announcement = announcement;
    return result;
  }

  SetAnnouncementRequest._();

  factory SetAnnouncementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetAnnouncementRequest()..mergeFromBuffer(data, registry);
  factory SetAnnouncementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetAnnouncementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetAnnouncementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: SetAnnouncementRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOB(2, _omitFieldNames ? '' : 'announcement')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetAnnouncementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetAnnouncementRequest copyWith(
          void Function(SetAnnouncementRequest) updates) =>
      super.copyWith((message) => updates(message as SetAnnouncementRequest))
          as SetAnnouncementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetAnnouncementRequest() / SetAnnouncementRequest.new instead')
  static SetAnnouncementRequest create() => SetAnnouncementRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetAnnouncementRequest._();
  @$core.override
  SetAnnouncementRequest createEmptyInstance() => SetAnnouncementRequest._();
  @$core.pragma('dart2js:noInline')
  static SetAnnouncementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetAnnouncementRequest>(
          SetAnnouncementRequest.$_createMessage);
  static SetAnnouncementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get announcement => $_getBF(1);
  @$pb.TagNumber(2)
  set announcement($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAnnouncement() => $_has(1);
  @$pb.TagNumber(2)
  void clearAnnouncement() => $_clearField(2);
}

class SetAnnouncementResponse extends $pb.GeneratedMessage {
  factory SetAnnouncementResponse({
    Thread? thread,
  }) {
    final result = SetAnnouncementResponse._();
    if (thread != null) result.thread = thread;
    return result;
  }

  SetAnnouncementResponse._();

  factory SetAnnouncementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetAnnouncementResponse()..mergeFromBuffer(data, registry);
  factory SetAnnouncementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetAnnouncementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetAnnouncementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: SetAnnouncementResponse.$_createMessage)
    ..aOM<Thread>(1, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetAnnouncementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetAnnouncementResponse copyWith(
          void Function(SetAnnouncementResponse) updates) =>
      super.copyWith((message) => updates(message as SetAnnouncementResponse))
          as SetAnnouncementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetAnnouncementResponse() / SetAnnouncementResponse.new instead')
  static SetAnnouncementResponse create() => SetAnnouncementResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetAnnouncementResponse._();
  @$core.override
  SetAnnouncementResponse createEmptyInstance() => SetAnnouncementResponse._();
  @$core.pragma('dart2js:noInline')
  static SetAnnouncementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetAnnouncementResponse>(
          SetAnnouncementResponse.$_createMessage);
  static SetAnnouncementResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Thread get thread => $_getN(0);
  @$pb.TagNumber(1)
  set thread(Thread value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThread() => $_has(0);
  @$pb.TagNumber(1)
  void clearThread() => $_clearField(1);
  @$pb.TagNumber(1)
  Thread ensureThread() => $_ensure(0);
}

class SetThreadFollowRequest extends $pb.GeneratedMessage {
  factory SetThreadFollowRequest({
    $core.String? threadId,
    $core.bool? following,
  }) {
    final result = SetThreadFollowRequest._();
    if (threadId != null) result.threadId = threadId;
    if (following != null) result.following = following;
    return result;
  }

  SetThreadFollowRequest._();

  factory SetThreadFollowRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetThreadFollowRequest()..mergeFromBuffer(data, registry);
  factory SetThreadFollowRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetThreadFollowRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetThreadFollowRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: SetThreadFollowRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOB(2, _omitFieldNames ? '' : 'following')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetThreadFollowRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetThreadFollowRequest copyWith(
          void Function(SetThreadFollowRequest) updates) =>
      super.copyWith((message) => updates(message as SetThreadFollowRequest))
          as SetThreadFollowRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetThreadFollowRequest() / SetThreadFollowRequest.new instead')
  static SetThreadFollowRequest create() => SetThreadFollowRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetThreadFollowRequest._();
  @$core.override
  SetThreadFollowRequest createEmptyInstance() => SetThreadFollowRequest._();
  @$core.pragma('dart2js:noInline')
  static SetThreadFollowRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetThreadFollowRequest>(
          SetThreadFollowRequest.$_createMessage);
  static SetThreadFollowRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get following => $_getBF(1);
  @$pb.TagNumber(2)
  set following($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFollowing() => $_has(1);
  @$pb.TagNumber(2)
  void clearFollowing() => $_clearField(2);
}

class SetThreadFollowResponse extends $pb.GeneratedMessage {
  factory SetThreadFollowResponse({
    $core.bool? following,
  }) {
    final result = SetThreadFollowResponse._();
    if (following != null) result.following = following;
    return result;
  }

  SetThreadFollowResponse._();

  factory SetThreadFollowResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetThreadFollowResponse()..mergeFromBuffer(data, registry);
  factory SetThreadFollowResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetThreadFollowResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetThreadFollowResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: SetThreadFollowResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'following')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetThreadFollowResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetThreadFollowResponse copyWith(
          void Function(SetThreadFollowResponse) updates) =>
      super.copyWith((message) => updates(message as SetThreadFollowResponse))
          as SetThreadFollowResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetThreadFollowResponse() / SetThreadFollowResponse.new instead')
  static SetThreadFollowResponse create() => SetThreadFollowResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetThreadFollowResponse._();
  @$core.override
  SetThreadFollowResponse createEmptyInstance() => SetThreadFollowResponse._();
  @$core.pragma('dart2js:noInline')
  static SetThreadFollowResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetThreadFollowResponse>(
          SetThreadFollowResponse.$_createMessage);
  static SetThreadFollowResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get following => $_getBF(0);
  @$pb.TagNumber(1)
  set following($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasFollowing() => $_has(0);
  @$pb.TagNumber(1)
  void clearFollowing() => $_clearField(1);
}

enum MarkReadRequest_Target { threadId, channelId, communityId, notSet }

class MarkReadRequest extends $pb.GeneratedMessage {
  factory MarkReadRequest({
    $core.String? threadId,
    $core.String? channelId,
    $core.String? communityId,
  }) {
    final result = MarkReadRequest._();
    if (threadId != null) result.threadId = threadId;
    if (channelId != null) result.channelId = channelId;
    if (communityId != null) result.communityId = communityId;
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
    1: MarkReadRequest_Target.threadId,
    2: MarkReadRequest_Target.channelId,
    3: MarkReadRequest_Target.communityId,
    0: MarkReadRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkReadRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: MarkReadRequest.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOS(2, _omitFieldNames ? '' : 'channelId')
    ..aOS(3, _omitFieldNames ? '' : 'communityId')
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

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get channelId => $_getSZ(1);
  @$pb.TagNumber(2)
  set channelId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasChannelId() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannelId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get communityId => $_getSZ(2);
  @$pb.TagNumber(3)
  set communityId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCommunityId() => $_has(2);
  @$pb.TagNumber(3)
  void clearCommunityId() => $_clearField(3);
}

class MarkReadResponse extends $pb.GeneratedMessage {
  factory MarkReadResponse() => MarkReadResponse._();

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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: MarkReadResponse.$_createMessage)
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
}

class VotePollRequest extends $pb.GeneratedMessage {
  factory VotePollRequest({
    $core.String? threadId,
    $core.Iterable<$core.String>? optionIds,
  }) {
    final result = VotePollRequest._();
    if (threadId != null) result.threadId = threadId;
    if (optionIds != null) result.optionIds.addAll(optionIds);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: VotePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..pPS(2, _omitFieldNames ? '' : 'optionIds')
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
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get optionIds => $_getList(1);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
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

class ClosePollRequest extends $pb.GeneratedMessage {
  factory ClosePollRequest({
    $core.String? threadId,
  }) {
    final result = ClosePollRequest._();
    if (threadId != null) result.threadId = threadId;
    return result;
  }

  ClosePollRequest._();

  factory ClosePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePollRequest()..mergeFromBuffer(data, registry);
  factory ClosePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClosePollRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ClosePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePollRequest copyWith(void Function(ClosePollRequest) updates) =>
      super.copyWith((message) => updates(message as ClosePollRequest))
          as ClosePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ClosePollRequest() / ClosePollRequest.new instead')
  static ClosePollRequest create() => ClosePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClosePollRequest._();
  @$core.override
  ClosePollRequest createEmptyInstance() => ClosePollRequest._();
  @$core.pragma('dart2js:noInline')
  static ClosePollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ClosePollRequest>(
          ClosePollRequest.$_createMessage);
  static ClosePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);
}

class ClosePollResponse extends $pb.GeneratedMessage {
  factory ClosePollResponse({
    Poll? poll,
  }) {
    final result = ClosePollResponse._();
    if (poll != null) result.poll = poll;
    return result;
  }

  ClosePollResponse._();

  factory ClosePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePollResponse()..mergeFromBuffer(data, registry);
  factory ClosePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClosePollResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ClosePollResponse.$_createMessage)
    ..aOM<Poll>(1, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePollResponse copyWith(void Function(ClosePollResponse) updates) =>
      super.copyWith((message) => updates(message as ClosePollResponse))
          as ClosePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ClosePollResponse() / ClosePollResponse.new instead')
  static ClosePollResponse create() => ClosePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClosePollResponse._();
  @$core.override
  ClosePollResponse createEmptyInstance() => ClosePollResponse._();
  @$core.pragma('dart2js:noInline')
  static ClosePollResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ClosePollResponse>(
          ClosePollResponse.$_createMessage);
  static ClosePollResponse? _defaultInstance;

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

class CreateReplyRequest extends $pb.GeneratedMessage {
  factory CreateReplyRequest({
    $core.String? threadId,
    $core.String? body,
    $core.Iterable<$core.String>? assetIds,
    $core.String? stampId,
    $core.String? replyToId,
  }) {
    final result = CreateReplyRequest._();
    if (threadId != null) result.threadId = threadId;
    if (body != null) result.body = body;
    if (assetIds != null) result.assetIds.addAll(assetIds);
    if (stampId != null) result.stampId = stampId;
    if (replyToId != null) result.replyToId = replyToId;
    return result;
  }

  CreateReplyRequest._();

  factory CreateReplyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateReplyRequest()..mergeFromBuffer(data, registry);
  factory CreateReplyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateReplyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateReplyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateReplyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOS(2, _omitFieldNames ? '' : 'body')
    ..pPS(3, _omitFieldNames ? '' : 'assetIds')
    ..aOS(4, _omitFieldNames ? '' : 'stampId')
    ..aOS(5, _omitFieldNames ? '' : 'replyToId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateReplyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateReplyRequest copyWith(void Function(CreateReplyRequest) updates) =>
      super.copyWith((message) => updates(message as CreateReplyRequest))
          as CreateReplyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateReplyRequest() / CreateReplyRequest.new instead')
  static CreateReplyRequest create() => CreateReplyRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateReplyRequest._();
  @$core.override
  CreateReplyRequest createEmptyInstance() => CreateReplyRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateReplyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateReplyRequest>(
          CreateReplyRequest.$_createMessage);
  static CreateReplyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get body => $_getSZ(1);
  @$pb.TagNumber(2)
  set body($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBody() => $_has(1);
  @$pb.TagNumber(2)
  void clearBody() => $_clearField(2);

  /// Image uploads (purpose NOTE_IMAGE or CHAT_IMAGE), at most 4.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get assetIds => $_getList(2);

  @$pb.TagNumber(4)
  $core.String get stampId => $_getSZ(3);
  @$pb.TagNumber(4)
  set stampId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStampId() => $_has(3);
  @$pb.TagNumber(4)
  void clearStampId() => $_clearField(4);

  /// A reply of the same thread this one answers; empty = the thread itself.
  @$pb.TagNumber(5)
  $core.String get replyToId => $_getSZ(4);
  @$pb.TagNumber(5)
  set replyToId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasReplyToId() => $_has(4);
  @$pb.TagNumber(5)
  void clearReplyToId() => $_clearField(5);
}

class CreateReplyResponse extends $pb.GeneratedMessage {
  factory CreateReplyResponse({
    Reply? reply,
  }) {
    final result = CreateReplyResponse._();
    if (reply != null) result.reply = reply;
    return result;
  }

  CreateReplyResponse._();

  factory CreateReplyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateReplyResponse()..mergeFromBuffer(data, registry);
  factory CreateReplyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateReplyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateReplyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateReplyResponse.$_createMessage)
    ..aOM<Reply>(1, _omitFieldNames ? '' : 'reply',
        subBuilder: Reply.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateReplyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateReplyResponse copyWith(void Function(CreateReplyResponse) updates) =>
      super.copyWith((message) => updates(message as CreateReplyResponse))
          as CreateReplyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateReplyResponse() / CreateReplyResponse.new instead')
  static CreateReplyResponse create() => CreateReplyResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateReplyResponse._();
  @$core.override
  CreateReplyResponse createEmptyInstance() => CreateReplyResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateReplyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateReplyResponse>(
          CreateReplyResponse.$_createMessage);
  static CreateReplyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Reply get reply => $_getN(0);
  @$pb.TagNumber(1)
  set reply(Reply value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReply() => $_has(0);
  @$pb.TagNumber(1)
  void clearReply() => $_clearField(1);
  @$pb.TagNumber(1)
  Reply ensureReply() => $_ensure(0);
}

class GetReplyRequest extends $pb.GeneratedMessage {
  factory GetReplyRequest({
    $core.String? replyId,
  }) {
    final result = GetReplyRequest._();
    if (replyId != null) result.replyId = replyId;
    return result;
  }

  GetReplyRequest._();

  factory GetReplyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReplyRequest()..mergeFromBuffer(data, registry);
  factory GetReplyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReplyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetReplyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetReplyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'replyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReplyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReplyRequest copyWith(void Function(GetReplyRequest) updates) =>
      super.copyWith((message) => updates(message as GetReplyRequest))
          as GetReplyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetReplyRequest() / GetReplyRequest.new instead')
  static GetReplyRequest create() => GetReplyRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetReplyRequest._();
  @$core.override
  GetReplyRequest createEmptyInstance() => GetReplyRequest._();
  @$core.pragma('dart2js:noInline')
  static GetReplyRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetReplyRequest>(
          GetReplyRequest.$_createMessage);
  static GetReplyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get replyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set replyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasReplyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearReplyId() => $_clearField(1);
}

class GetReplyResponse extends $pb.GeneratedMessage {
  factory GetReplyResponse({
    Reply? reply,
  }) {
    final result = GetReplyResponse._();
    if (reply != null) result.reply = reply;
    return result;
  }

  GetReplyResponse._();

  factory GetReplyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReplyResponse()..mergeFromBuffer(data, registry);
  factory GetReplyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReplyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetReplyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetReplyResponse.$_createMessage)
    ..aOM<Reply>(1, _omitFieldNames ? '' : 'reply',
        subBuilder: Reply.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReplyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReplyResponse copyWith(void Function(GetReplyResponse) updates) =>
      super.copyWith((message) => updates(message as GetReplyResponse))
          as GetReplyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetReplyResponse() / GetReplyResponse.new instead')
  static GetReplyResponse create() => GetReplyResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetReplyResponse._();
  @$core.override
  GetReplyResponse createEmptyInstance() => GetReplyResponse._();
  @$core.pragma('dart2js:noInline')
  static GetReplyResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetReplyResponse>(
          GetReplyResponse.$_createMessage);
  static GetReplyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Reply get reply => $_getN(0);
  @$pb.TagNumber(1)
  set reply(Reply value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReply() => $_has(0);
  @$pb.TagNumber(1)
  void clearReply() => $_clearField(1);
  @$pb.TagNumber(1)
  Reply ensureReply() => $_ensure(0);
}

class UpdateReplyRequest extends $pb.GeneratedMessage {
  factory UpdateReplyRequest({
    $core.String? replyId,
    $core.String? body,
  }) {
    final result = UpdateReplyRequest._();
    if (replyId != null) result.replyId = replyId;
    if (body != null) result.body = body;
    return result;
  }

  UpdateReplyRequest._();

  factory UpdateReplyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateReplyRequest()..mergeFromBuffer(data, registry);
  factory UpdateReplyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateReplyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateReplyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateReplyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'replyId')
    ..aOS(2, _omitFieldNames ? '' : 'body')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateReplyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateReplyRequest copyWith(void Function(UpdateReplyRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateReplyRequest))
          as UpdateReplyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateReplyRequest() / UpdateReplyRequest.new instead')
  static UpdateReplyRequest create() => UpdateReplyRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateReplyRequest._();
  @$core.override
  UpdateReplyRequest createEmptyInstance() => UpdateReplyRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateReplyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateReplyRequest>(
          UpdateReplyRequest.$_createMessage);
  static UpdateReplyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get replyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set replyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasReplyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearReplyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get body => $_getSZ(1);
  @$pb.TagNumber(2)
  set body($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBody() => $_has(1);
  @$pb.TagNumber(2)
  void clearBody() => $_clearField(2);
}

class UpdateReplyResponse extends $pb.GeneratedMessage {
  factory UpdateReplyResponse({
    Reply? reply,
  }) {
    final result = UpdateReplyResponse._();
    if (reply != null) result.reply = reply;
    return result;
  }

  UpdateReplyResponse._();

  factory UpdateReplyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateReplyResponse()..mergeFromBuffer(data, registry);
  factory UpdateReplyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateReplyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateReplyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateReplyResponse.$_createMessage)
    ..aOM<Reply>(1, _omitFieldNames ? '' : 'reply',
        subBuilder: Reply.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateReplyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateReplyResponse copyWith(void Function(UpdateReplyResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateReplyResponse))
          as UpdateReplyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateReplyResponse() / UpdateReplyResponse.new instead')
  static UpdateReplyResponse create() => UpdateReplyResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateReplyResponse._();
  @$core.override
  UpdateReplyResponse createEmptyInstance() => UpdateReplyResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateReplyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateReplyResponse>(
          UpdateReplyResponse.$_createMessage);
  static UpdateReplyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Reply get reply => $_getN(0);
  @$pb.TagNumber(1)
  set reply(Reply value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReply() => $_has(0);
  @$pb.TagNumber(1)
  void clearReply() => $_clearField(1);
  @$pb.TagNumber(1)
  Reply ensureReply() => $_ensure(0);
}

class DeleteReplyRequest extends $pb.GeneratedMessage {
  factory DeleteReplyRequest({
    $core.String? replyId,
    $core.String? reason,
  }) {
    final result = DeleteReplyRequest._();
    if (replyId != null) result.replyId = replyId;
    if (reason != null) result.reason = reason;
    return result;
  }

  DeleteReplyRequest._();

  factory DeleteReplyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteReplyRequest()..mergeFromBuffer(data, registry);
  factory DeleteReplyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteReplyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteReplyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteReplyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'replyId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteReplyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteReplyRequest copyWith(void Function(DeleteReplyRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteReplyRequest))
          as DeleteReplyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteReplyRequest() / DeleteReplyRequest.new instead')
  static DeleteReplyRequest create() => DeleteReplyRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteReplyRequest._();
  @$core.override
  DeleteReplyRequest createEmptyInstance() => DeleteReplyRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteReplyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteReplyRequest>(
          DeleteReplyRequest.$_createMessage);
  static DeleteReplyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get replyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set replyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasReplyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearReplyId() => $_clearField(1);

  /// Required when deleting someone else's reply; at most 300 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class DeleteReplyResponse extends $pb.GeneratedMessage {
  factory DeleteReplyResponse() => DeleteReplyResponse._();

  DeleteReplyResponse._();

  factory DeleteReplyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteReplyResponse()..mergeFromBuffer(data, registry);
  factory DeleteReplyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteReplyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteReplyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteReplyResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteReplyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteReplyResponse copyWith(void Function(DeleteReplyResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteReplyResponse))
          as DeleteReplyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteReplyResponse() / DeleteReplyResponse.new instead')
  static DeleteReplyResponse create() => DeleteReplyResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteReplyResponse._();
  @$core.override
  DeleteReplyResponse createEmptyInstance() => DeleteReplyResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteReplyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteReplyResponse>(
          DeleteReplyResponse.$_createMessage);
  static DeleteReplyResponse? _defaultInstance;
}

class ListRepliesRequest extends $pb.GeneratedMessage {
  factory ListRepliesRequest({
    $core.String? threadId,
    $core.bool? newestFirst,
    $0.PageRequest? page,
  }) {
    final result = ListRepliesRequest._();
    if (threadId != null) result.threadId = threadId;
    if (newestFirst != null) result.newestFirst = newestFirst;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListRepliesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOB(2, _omitFieldNames ? '' : 'newestFirst')
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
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

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get newestFirst => $_getBF(1);
  @$pb.TagNumber(2)
  set newestFirst($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNewestFirst() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewestFirst() => $_clearField(2);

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

class ListRepliesResponse extends $pb.GeneratedMessage {
  factory ListRepliesResponse({
    $core.Iterable<Reply>? replies,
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListRepliesResponse.$_createMessage)
    ..pPM<Reply>(1, _omitFieldNames ? '' : 'replies',
        subBuilder: Reply.$_createMessage)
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
  $pb.PbList<Reply> get replies => $_getList(0);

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

enum PostRef_Post { threadId, replyId, notSet }

/// A thread or a reply.
class PostRef extends $pb.GeneratedMessage {
  factory PostRef({
    $core.String? threadId,
    $core.String? replyId,
  }) {
    final result = PostRef._();
    if (threadId != null) result.threadId = threadId;
    if (replyId != null) result.replyId = replyId;
    return result;
  }

  PostRef._();

  factory PostRef.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PostRef()..mergeFromBuffer(data, registry);
  factory PostRef.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PostRef()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, PostRef_Post> _PostRef_PostByTag = {
    1: PostRef_Post.threadId,
    2: PostRef_Post.replyId,
    0: PostRef_Post.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PostRef',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: PostRef.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOS(2, _omitFieldNames ? '' : 'replyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PostRef clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PostRef copyWith(void Function(PostRef) updates) =>
      super.copyWith((message) => updates(message as PostRef)) as PostRef;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PostRef() / PostRef.new instead')
  static PostRef create() => PostRef._();
  static $pb.GeneratedMessage $_createMessage() => PostRef._();
  @$core.override
  PostRef createEmptyInstance() => PostRef._();
  @$core.pragma('dart2js:noInline')
  static PostRef getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PostRef>(PostRef.$_createMessage);
  static PostRef? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  PostRef_Post whichPost() => _PostRef_PostByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearPost() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get replyId => $_getSZ(1);
  @$pb.TagNumber(2)
  set replyId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReplyId() => $_has(1);
  @$pb.TagNumber(2)
  void clearReplyId() => $_clearField(2);
}

class Ban extends $pb.GeneratedMessage {
  factory Ban({
    $0.UserSummary? user,
    $core.String? reason,
    $0.UserSummary? bannedBy,
    $1.Timestamp? expiresAt,
    $1.Timestamp? createdAt,
  }) {
    final result = Ban._();
    if (user != null) result.user = user;
    if (reason != null) result.reason = reason;
    if (bannedBy != null) result.bannedBy = bannedBy;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  Ban._();

  factory Ban.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Ban()..mergeFromBuffer(data, registry);
  factory Ban.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Ban()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Ban',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Ban.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'bannedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Ban clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Ban copyWith(void Function(Ban) updates) =>
      super.copyWith((message) => updates(message as Ban)) as Ban;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Ban() / Ban.new instead')
  static Ban create() => Ban._();
  static $pb.GeneratedMessage $_createMessage() => Ban._();
  @$core.override
  Ban createEmptyInstance() => Ban._();
  @$core.pragma('dart2js:noInline')
  static Ban getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Ban>(Ban.$_createMessage);
  static Ban? _defaultInstance;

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
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.UserSummary get bannedBy => $_getN(2);
  @$pb.TagNumber(3)
  set bannedBy($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBannedBy() => $_has(2);
  @$pb.TagNumber(3)
  void clearBannedBy() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureBannedBy() => $_ensure(2);

  /// Unset = permanent.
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

class SafetySettings extends $pb.GeneratedMessage {
  factory SafetySettings({
    $core.Iterable<$core.String>? mutedWords,
    $core.int? autoHideReports,
    $core.int? effectiveAutoHideReports,
  }) {
    final result = SafetySettings._();
    if (mutedWords != null) result.mutedWords.addAll(mutedWords);
    if (autoHideReports != null) result.autoHideReports = autoHideReports;
    if (effectiveAutoHideReports != null)
      result.effectiveAutoHideReports = effectiveAutoHideReports;
    return result;
  }

  SafetySettings._();

  factory SafetySettings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SafetySettings()..mergeFromBuffer(data, registry);
  factory SafetySettings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SafetySettings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SafetySettings',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: SafetySettings.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'mutedWords')
    ..aI(2, _omitFieldNames ? '' : 'autoHideReports')
    ..aI(3, _omitFieldNames ? '' : 'effectiveAutoHideReports')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SafetySettings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SafetySettings copyWith(void Function(SafetySettings) updates) =>
      super.copyWith((message) => updates(message as SafetySettings))
          as SafetySettings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SafetySettings() / SafetySettings.new instead')
  static SafetySettings create() => SafetySettings._();
  static $pb.GeneratedMessage $_createMessage() => SafetySettings._();
  @$core.override
  SafetySettings createEmptyInstance() => SafetySettings._();
  @$core.pragma('dart2js:noInline')
  static SafetySettings getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SafetySettings>(
          SafetySettings.$_createMessage);
  static SafetySettings? _defaultInstance;

  /// Words and phrases (at most 200, each at most 40 characters). A post
  /// containing one is held for review. Matching ignores case and width.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get mutedWords => $_getList(0);

  /// Different members whose reports hide a post until reviewed; 0 = the
  /// server's default.
  @$pb.TagNumber(2)
  $core.int get autoHideReports => $_getIZ(1);
  @$pb.TagNumber(2)
  set autoHideReports($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAutoHideReports() => $_has(1);
  @$pb.TagNumber(2)
  void clearAutoHideReports() => $_clearField(2);

  /// The number in force (the community's, or the server's default).
  @$pb.TagNumber(3)
  $core.int get effectiveAutoHideReports => $_getIZ(2);
  @$pb.TagNumber(3)
  set effectiveAutoHideReports($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEffectiveAutoHideReports() => $_has(2);
  @$pb.TagNumber(3)
  void clearEffectiveAutoHideReports() => $_clearField(3);
}

enum ReviewItem_Post { thread, reply, notSet }

/// A hidden post in the review queue.
class ReviewItem extends $pb.GeneratedMessage {
  factory ReviewItem({
    Thread? thread,
    Reply? reply,
    HiddenReason? reason,
    $core.int? reportCount,
    $1.Timestamp? hiddenAt,
    $core.String? threadTitle,
  }) {
    final result = ReviewItem._();
    if (thread != null) result.thread = thread;
    if (reply != null) result.reply = reply;
    if (reason != null) result.reason = reason;
    if (reportCount != null) result.reportCount = reportCount;
    if (hiddenAt != null) result.hiddenAt = hiddenAt;
    if (threadTitle != null) result.threadTitle = threadTitle;
    return result;
  }

  ReviewItem._();

  factory ReviewItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewItem()..mergeFromBuffer(data, registry);
  factory ReviewItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewItem()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, ReviewItem_Post> _ReviewItem_PostByTag = {
    1: ReviewItem_Post.thread,
    2: ReviewItem_Post.reply,
    0: ReviewItem_Post.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReviewItem',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReviewItem.$_createMessage)
    ..oo(0, [1, 2])
    ..aOM<Thread>(1, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..aOM<Reply>(2, _omitFieldNames ? '' : 'reply',
        subBuilder: Reply.$_createMessage)
    ..aE<HiddenReason>(3, _omitFieldNames ? '' : 'reason',
        enumValues: HiddenReason.values)
    ..aI(4, _omitFieldNames ? '' : 'reportCount')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'hiddenAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'threadTitle')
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

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  ReviewItem_Post whichPost() => _ReviewItem_PostByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearPost() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  Thread get thread => $_getN(0);
  @$pb.TagNumber(1)
  set thread(Thread value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThread() => $_has(0);
  @$pb.TagNumber(1)
  void clearThread() => $_clearField(1);
  @$pb.TagNumber(1)
  Thread ensureThread() => $_ensure(0);

  @$pb.TagNumber(2)
  Reply get reply => $_getN(1);
  @$pb.TagNumber(2)
  set reply(Reply value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReply() => $_has(1);
  @$pb.TagNumber(2)
  void clearReply() => $_clearField(2);
  @$pb.TagNumber(2)
  Reply ensureReply() => $_ensure(1);

  @$pb.TagNumber(3)
  HiddenReason get reason => $_getN(2);
  @$pb.TagNumber(3)
  set reason(HiddenReason value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);

  /// Different members who reported it.
  @$pb.TagNumber(4)
  $core.int get reportCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set reportCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReportCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearReportCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get hiddenAt => $_getN(4);
  @$pb.TagNumber(5)
  set hiddenAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasHiddenAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearHiddenAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureHiddenAt() => $_ensure(4);

  /// Title of the thread the post is, or belongs to.
  @$pb.TagNumber(6)
  $core.String get threadTitle => $_getSZ(5);
  @$pb.TagNumber(6)
  set threadTitle($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasThreadTitle() => $_has(5);
  @$pb.TagNumber(6)
  void clearThreadTitle() => $_clearField(6);
}

class ModerationLogEntry extends $pb.GeneratedMessage {
  factory ModerationLogEntry({
    $core.String? id,
    ModerationAction? action,
    $0.UserSummary? actor,
    $core.bool? siteModeration,
    $0.UserSummary? targetUser,
    Pseudonym? targetPseudonym,
    $core.String? threadId,
    $core.String? replyId,
    $core.String? channelId,
    $core.String? eventId,
    $core.String? reason,
    $core.Iterable<$core.MapEntry<$core.String, $core.String>>? details,
    $1.Timestamp? createdAt,
  }) {
    final result = ModerationLogEntry._();
    if (id != null) result.id = id;
    if (action != null) result.action = action;
    if (actor != null) result.actor = actor;
    if (siteModeration != null) result.siteModeration = siteModeration;
    if (targetUser != null) result.targetUser = targetUser;
    if (targetPseudonym != null) result.targetPseudonym = targetPseudonym;
    if (threadId != null) result.threadId = threadId;
    if (replyId != null) result.replyId = replyId;
    if (channelId != null) result.channelId = channelId;
    if (eventId != null) result.eventId = eventId;
    if (reason != null) result.reason = reason;
    if (details != null) result.details.addEntries(details);
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  ModerationLogEntry._();

  factory ModerationLogEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationLogEntry()..mergeFromBuffer(data, registry);
  factory ModerationLogEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationLogEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ModerationLogEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ModerationLogEntry.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<ModerationAction>(2, _omitFieldNames ? '' : 'action',
        enumValues: ModerationAction.values)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'actor',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'siteModeration')
    ..aOM<$0.UserSummary>(5, _omitFieldNames ? '' : 'targetUser',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Pseudonym>(6, _omitFieldNames ? '' : 'targetPseudonym',
        subBuilder: Pseudonym.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'threadId')
    ..aOS(8, _omitFieldNames ? '' : 'replyId')
    ..aOS(9, _omitFieldNames ? '' : 'channelId')
    ..aOS(10, _omitFieldNames ? '' : 'eventId')
    ..aOS(11, _omitFieldNames ? '' : 'reason')
    ..m<$core.String, $core.String>(12, _omitFieldNames ? '' : 'details',
        entryClassName: 'ModerationLogEntry.DetailsEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.OS,
        packageName: const $pb.PackageName('tokuly.community.v1'))
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationLogEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationLogEntry copyWith(void Function(ModerationLogEntry) updates) =>
      super.copyWith((message) => updates(message as ModerationLogEntry))
          as ModerationLogEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ModerationLogEntry() / ModerationLogEntry.new instead')
  static ModerationLogEntry create() => ModerationLogEntry._();
  static $pb.GeneratedMessage $_createMessage() => ModerationLogEntry._();
  @$core.override
  ModerationLogEntry createEmptyInstance() => ModerationLogEntry._();
  @$core.pragma('dart2js:noInline')
  static ModerationLogEntry getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ModerationLogEntry>(
          ModerationLogEntry.$_createMessage);
  static ModerationLogEntry? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  ModerationAction get action => $_getN(1);
  @$pb.TagNumber(2)
  set action(ModerationAction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAction() => $_has(1);
  @$pb.TagNumber(2)
  void clearAction() => $_clearField(2);

  /// Who did it; unset for automatic actions.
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

  /// The actor acted as site moderation, not as a member of the staff.
  @$pb.TagNumber(4)
  $core.bool get siteModeration => $_getBF(3);
  @$pb.TagNumber(4)
  set siteModeration($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSiteModeration() => $_has(3);
  @$pb.TagNumber(4)
  void clearSiteModeration() => $_clearField(4);

  /// The member it was done to. Unset when the action concerns an anonymous
  /// post: the log never unmasks an author.
  @$pb.TagNumber(5)
  $0.UserSummary get targetUser => $_getN(4);
  @$pb.TagNumber(5)
  set targetUser($0.UserSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasTargetUser() => $_has(4);
  @$pb.TagNumber(5)
  void clearTargetUser() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.UserSummary ensureTargetUser() => $_ensure(4);

  /// The pseudonym of the author when the action concerns an anonymous post.
  @$pb.TagNumber(6)
  Pseudonym get targetPseudonym => $_getN(5);
  @$pb.TagNumber(6)
  set targetPseudonym(Pseudonym value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasTargetPseudonym() => $_has(5);
  @$pb.TagNumber(6)
  void clearTargetPseudonym() => $_clearField(6);
  @$pb.TagNumber(6)
  Pseudonym ensureTargetPseudonym() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.String get threadId => $_getSZ(6);
  @$pb.TagNumber(7)
  set threadId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasThreadId() => $_has(6);
  @$pb.TagNumber(7)
  void clearThreadId() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get replyId => $_getSZ(7);
  @$pb.TagNumber(8)
  set replyId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasReplyId() => $_has(7);
  @$pb.TagNumber(8)
  void clearReplyId() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get channelId => $_getSZ(8);
  @$pb.TagNumber(9)
  set channelId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasChannelId() => $_has(8);
  @$pb.TagNumber(9)
  void clearChannelId() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.String get eventId => $_getSZ(9);
  @$pb.TagNumber(10)
  set eventId($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasEventId() => $_has(9);
  @$pb.TagNumber(10)
  void clearEventId() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.String get reason => $_getSZ(10);
  @$pb.TagNumber(11)
  set reason($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasReason() => $_has(10);
  @$pb.TagNumber(11)
  void clearReason() => $_clearField(11);

  /// Action-specific values (see ModerationAction).
  @$pb.TagNumber(12)
  $pb.PbMap<$core.String, $core.String> get details => $_getMap(11);

  @$pb.TagNumber(13)
  $1.Timestamp get createdAt => $_getN(12);
  @$pb.TagNumber(13)
  set createdAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasCreatedAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearCreatedAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureCreatedAt() => $_ensure(12);
}

class RemoveMemberRequest extends $pb.GeneratedMessage {
  factory RemoveMemberRequest({
    $core.String? communityId,
    $core.String? userId,
    $core.String? reason,
  }) {
    final result = RemoveMemberRequest._();
    if (communityId != null) result.communityId = communityId;
    if (userId != null) result.userId = userId;
    if (reason != null) result.reason = reason;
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
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RemoveMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOS(3, _omitFieldNames ? '' : 'reason')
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
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  /// Told to the member; at most 300 characters.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
}

class RemoveMemberResponse extends $pb.GeneratedMessage {
  factory RemoveMemberResponse() => RemoveMemberResponse._();

  RemoveMemberResponse._();

  factory RemoveMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveMemberResponse()..mergeFromBuffer(data, registry);
  factory RemoveMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveMemberResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RemoveMemberResponse.$_createMessage)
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
}

class BanMemberRequest extends $pb.GeneratedMessage {
  factory BanMemberRequest({
    $core.String? communityId,
    $core.String? userId,
    $core.String? reason,
    $1.Timestamp? expiresAt,
  }) {
    final result = BanMemberRequest._();
    if (communityId != null) result.communityId = communityId;
    if (userId != null) result.userId = userId;
    if (reason != null) result.reason = reason;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  BanMemberRequest._();

  factory BanMemberRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BanMemberRequest()..mergeFromBuffer(data, registry);
  factory BanMemberRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BanMemberRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BanMemberRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: BanMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BanMemberRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BanMemberRequest copyWith(void Function(BanMemberRequest) updates) =>
      super.copyWith((message) => updates(message as BanMemberRequest))
          as BanMemberRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BanMemberRequest() / BanMemberRequest.new instead')
  static BanMemberRequest create() => BanMemberRequest._();
  static $pb.GeneratedMessage $_createMessage() => BanMemberRequest._();
  @$core.override
  BanMemberRequest createEmptyInstance() => BanMemberRequest._();
  @$core.pragma('dart2js:noInline')
  static BanMemberRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BanMemberRequest>(
          BanMemberRequest.$_createMessage);
  static BanMemberRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  /// Required; told to the user; at most 300 characters.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);

  /// Unset = permanent. Must be in the future.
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

class BanMemberResponse extends $pb.GeneratedMessage {
  factory BanMemberResponse({
    Ban? ban,
  }) {
    final result = BanMemberResponse._();
    if (ban != null) result.ban = ban;
    return result;
  }

  BanMemberResponse._();

  factory BanMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BanMemberResponse()..mergeFromBuffer(data, registry);
  factory BanMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BanMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BanMemberResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: BanMemberResponse.$_createMessage)
    ..aOM<Ban>(1, _omitFieldNames ? '' : 'ban', subBuilder: Ban.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BanMemberResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BanMemberResponse copyWith(void Function(BanMemberResponse) updates) =>
      super.copyWith((message) => updates(message as BanMemberResponse))
          as BanMemberResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BanMemberResponse() / BanMemberResponse.new instead')
  static BanMemberResponse create() => BanMemberResponse._();
  static $pb.GeneratedMessage $_createMessage() => BanMemberResponse._();
  @$core.override
  BanMemberResponse createEmptyInstance() => BanMemberResponse._();
  @$core.pragma('dart2js:noInline')
  static BanMemberResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BanMemberResponse>(
          BanMemberResponse.$_createMessage);
  static BanMemberResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Ban get ban => $_getN(0);
  @$pb.TagNumber(1)
  set ban(Ban value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBan() => $_has(0);
  @$pb.TagNumber(1)
  void clearBan() => $_clearField(1);
  @$pb.TagNumber(1)
  Ban ensureBan() => $_ensure(0);
}

class UnbanMemberRequest extends $pb.GeneratedMessage {
  factory UnbanMemberRequest({
    $core.String? communityId,
    $core.String? userId,
  }) {
    final result = UnbanMemberRequest._();
    if (communityId != null) result.communityId = communityId;
    if (userId != null) result.userId = userId;
    return result;
  }

  UnbanMemberRequest._();

  factory UnbanMemberRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnbanMemberRequest()..mergeFromBuffer(data, registry);
  factory UnbanMemberRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnbanMemberRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnbanMemberRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UnbanMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnbanMemberRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnbanMemberRequest copyWith(void Function(UnbanMemberRequest) updates) =>
      super.copyWith((message) => updates(message as UnbanMemberRequest))
          as UnbanMemberRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnbanMemberRequest() / UnbanMemberRequest.new instead')
  static UnbanMemberRequest create() => UnbanMemberRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnbanMemberRequest._();
  @$core.override
  UnbanMemberRequest createEmptyInstance() => UnbanMemberRequest._();
  @$core.pragma('dart2js:noInline')
  static UnbanMemberRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnbanMemberRequest>(
          UnbanMemberRequest.$_createMessage);
  static UnbanMemberRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class UnbanMemberResponse extends $pb.GeneratedMessage {
  factory UnbanMemberResponse() => UnbanMemberResponse._();

  UnbanMemberResponse._();

  factory UnbanMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnbanMemberResponse()..mergeFromBuffer(data, registry);
  factory UnbanMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnbanMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnbanMemberResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UnbanMemberResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnbanMemberResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnbanMemberResponse copyWith(void Function(UnbanMemberResponse) updates) =>
      super.copyWith((message) => updates(message as UnbanMemberResponse))
          as UnbanMemberResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnbanMemberResponse() / UnbanMemberResponse.new instead')
  static UnbanMemberResponse create() => UnbanMemberResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnbanMemberResponse._();
  @$core.override
  UnbanMemberResponse createEmptyInstance() => UnbanMemberResponse._();
  @$core.pragma('dart2js:noInline')
  static UnbanMemberResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnbanMemberResponse>(
          UnbanMemberResponse.$_createMessage);
  static UnbanMemberResponse? _defaultInstance;
}

class ListBansRequest extends $pb.GeneratedMessage {
  factory ListBansRequest({
    $core.String? communityId,
    $0.PageRequest? page,
  }) {
    final result = ListBansRequest._();
    if (communityId != null) result.communityId = communityId;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListBansRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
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
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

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

class ListBansResponse extends $pb.GeneratedMessage {
  factory ListBansResponse({
    $core.Iterable<Ban>? bans,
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListBansResponse.$_createMessage)
    ..pPM<Ban>(1, _omitFieldNames ? '' : 'bans',
        subBuilder: Ban.$_createMessage)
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
  $pb.PbList<Ban> get bans => $_getList(0);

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

class TimeoutMemberRequest extends $pb.GeneratedMessage {
  factory TimeoutMemberRequest({
    $core.String? communityId,
    $core.String? userId,
    $core.int? durationSeconds,
    $core.String? reason,
  }) {
    final result = TimeoutMemberRequest._();
    if (communityId != null) result.communityId = communityId;
    if (userId != null) result.userId = userId;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (reason != null) result.reason = reason;
    return result;
  }

  TimeoutMemberRequest._();

  factory TimeoutMemberRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimeoutMemberRequest()..mergeFromBuffer(data, registry);
  factory TimeoutMemberRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimeoutMemberRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TimeoutMemberRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: TimeoutMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aI(3, _omitFieldNames ? '' : 'durationSeconds')
    ..aOS(4, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimeoutMemberRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimeoutMemberRequest copyWith(void Function(TimeoutMemberRequest) updates) =>
      super.copyWith((message) => updates(message as TimeoutMemberRequest))
          as TimeoutMemberRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TimeoutMemberRequest() / TimeoutMemberRequest.new instead')
  static TimeoutMemberRequest create() => TimeoutMemberRequest._();
  static $pb.GeneratedMessage $_createMessage() => TimeoutMemberRequest._();
  @$core.override
  TimeoutMemberRequest createEmptyInstance() => TimeoutMemberRequest._();
  @$core.pragma('dart2js:noInline')
  static TimeoutMemberRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TimeoutMemberRequest>(
          TimeoutMemberRequest.$_createMessage);
  static TimeoutMemberRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  /// 60 seconds to 28 days.
  @$pb.TagNumber(3)
  $core.int get durationSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set durationSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDurationSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearDurationSeconds() => $_clearField(3);

  /// Told to the member; at most 300 characters.
  @$pb.TagNumber(4)
  $core.String get reason => $_getSZ(3);
  @$pb.TagNumber(4)
  set reason($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReason() => $_has(3);
  @$pb.TagNumber(4)
  void clearReason() => $_clearField(4);
}

class TimeoutMemberResponse extends $pb.GeneratedMessage {
  factory TimeoutMemberResponse({
    Member? member,
  }) {
    final result = TimeoutMemberResponse._();
    if (member != null) result.member = member;
    return result;
  }

  TimeoutMemberResponse._();

  factory TimeoutMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimeoutMemberResponse()..mergeFromBuffer(data, registry);
  factory TimeoutMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TimeoutMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TimeoutMemberResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: TimeoutMemberResponse.$_createMessage)
    ..aOM<Member>(1, _omitFieldNames ? '' : 'member',
        subBuilder: Member.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimeoutMemberResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TimeoutMemberResponse copyWith(
          void Function(TimeoutMemberResponse) updates) =>
      super.copyWith((message) => updates(message as TimeoutMemberResponse))
          as TimeoutMemberResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TimeoutMemberResponse() / TimeoutMemberResponse.new instead')
  static TimeoutMemberResponse create() => TimeoutMemberResponse._();
  static $pb.GeneratedMessage $_createMessage() => TimeoutMemberResponse._();
  @$core.override
  TimeoutMemberResponse createEmptyInstance() => TimeoutMemberResponse._();
  @$core.pragma('dart2js:noInline')
  static TimeoutMemberResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TimeoutMemberResponse>(
          TimeoutMemberResponse.$_createMessage);
  static TimeoutMemberResponse? _defaultInstance;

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

class ClearTimeoutRequest extends $pb.GeneratedMessage {
  factory ClearTimeoutRequest({
    $core.String? communityId,
    $core.String? userId,
  }) {
    final result = ClearTimeoutRequest._();
    if (communityId != null) result.communityId = communityId;
    if (userId != null) result.userId = userId;
    return result;
  }

  ClearTimeoutRequest._();

  factory ClearTimeoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearTimeoutRequest()..mergeFromBuffer(data, registry);
  factory ClearTimeoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearTimeoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearTimeoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ClearTimeoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearTimeoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearTimeoutRequest copyWith(void Function(ClearTimeoutRequest) updates) =>
      super.copyWith((message) => updates(message as ClearTimeoutRequest))
          as ClearTimeoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ClearTimeoutRequest() / ClearTimeoutRequest.new instead')
  static ClearTimeoutRequest create() => ClearTimeoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClearTimeoutRequest._();
  @$core.override
  ClearTimeoutRequest createEmptyInstance() => ClearTimeoutRequest._();
  @$core.pragma('dart2js:noInline')
  static ClearTimeoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearTimeoutRequest>(
          ClearTimeoutRequest.$_createMessage);
  static ClearTimeoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class ClearTimeoutResponse extends $pb.GeneratedMessage {
  factory ClearTimeoutResponse({
    Member? member,
  }) {
    final result = ClearTimeoutResponse._();
    if (member != null) result.member = member;
    return result;
  }

  ClearTimeoutResponse._();

  factory ClearTimeoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearTimeoutResponse()..mergeFromBuffer(data, registry);
  factory ClearTimeoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearTimeoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearTimeoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ClearTimeoutResponse.$_createMessage)
    ..aOM<Member>(1, _omitFieldNames ? '' : 'member',
        subBuilder: Member.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearTimeoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearTimeoutResponse copyWith(void Function(ClearTimeoutResponse) updates) =>
      super.copyWith((message) => updates(message as ClearTimeoutResponse))
          as ClearTimeoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearTimeoutResponse() / ClearTimeoutResponse.new instead')
  static ClearTimeoutResponse create() => ClearTimeoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClearTimeoutResponse._();
  @$core.override
  ClearTimeoutResponse createEmptyInstance() => ClearTimeoutResponse._();
  @$core.pragma('dart2js:noInline')
  static ClearTimeoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearTimeoutResponse>(
          ClearTimeoutResponse.$_createMessage);
  static ClearTimeoutResponse? _defaultInstance;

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

class GetSafetySettingsRequest extends $pb.GeneratedMessage {
  factory GetSafetySettingsRequest({
    $core.String? communityId,
  }) {
    final result = GetSafetySettingsRequest._();
    if (communityId != null) result.communityId = communityId;
    return result;
  }

  GetSafetySettingsRequest._();

  factory GetSafetySettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSafetySettingsRequest()..mergeFromBuffer(data, registry);
  factory GetSafetySettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSafetySettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSafetySettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetSafetySettingsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSafetySettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSafetySettingsRequest copyWith(
          void Function(GetSafetySettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetSafetySettingsRequest))
          as GetSafetySettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSafetySettingsRequest() / GetSafetySettingsRequest.new instead')
  static GetSafetySettingsRequest create() => GetSafetySettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSafetySettingsRequest._();
  @$core.override
  GetSafetySettingsRequest createEmptyInstance() =>
      GetSafetySettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSafetySettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSafetySettingsRequest>(
          GetSafetySettingsRequest.$_createMessage);
  static GetSafetySettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);
}

class GetSafetySettingsResponse extends $pb.GeneratedMessage {
  factory GetSafetySettingsResponse({
    SafetySettings? settings,
  }) {
    final result = GetSafetySettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetSafetySettingsResponse._();

  factory GetSafetySettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSafetySettingsResponse()..mergeFromBuffer(data, registry);
  factory GetSafetySettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSafetySettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSafetySettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetSafetySettingsResponse.$_createMessage)
    ..aOM<SafetySettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: SafetySettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSafetySettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSafetySettingsResponse copyWith(
          void Function(GetSafetySettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetSafetySettingsResponse))
          as GetSafetySettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSafetySettingsResponse() / GetSafetySettingsResponse.new instead')
  static GetSafetySettingsResponse create() => GetSafetySettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetSafetySettingsResponse._();
  @$core.override
  GetSafetySettingsResponse createEmptyInstance() =>
      GetSafetySettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSafetySettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSafetySettingsResponse>(
          GetSafetySettingsResponse.$_createMessage);
  static GetSafetySettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SafetySettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(SafetySettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  SafetySettings ensureSettings() => $_ensure(0);
}

class UpdateSafetySettingsRequest extends $pb.GeneratedMessage {
  factory UpdateSafetySettingsRequest({
    $core.String? communityId,
    StringList? mutedWords,
    $core.int? autoHideReports,
  }) {
    final result = UpdateSafetySettingsRequest._();
    if (communityId != null) result.communityId = communityId;
    if (mutedWords != null) result.mutedWords = mutedWords;
    if (autoHideReports != null) result.autoHideReports = autoHideReports;
    return result;
  }

  UpdateSafetySettingsRequest._();

  factory UpdateSafetySettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSafetySettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateSafetySettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSafetySettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSafetySettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateSafetySettingsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOM<StringList>(2, _omitFieldNames ? '' : 'mutedWords',
        subBuilder: StringList.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'autoHideReports')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSafetySettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSafetySettingsRequest copyWith(
          void Function(UpdateSafetySettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateSafetySettingsRequest))
          as UpdateSafetySettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSafetySettingsRequest() / UpdateSafetySettingsRequest.new instead')
  static UpdateSafetySettingsRequest create() =>
      UpdateSafetySettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateSafetySettingsRequest._();
  @$core.override
  UpdateSafetySettingsRequest createEmptyInstance() =>
      UpdateSafetySettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateSafetySettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSafetySettingsRequest>(
          UpdateSafetySettingsRequest.$_createMessage);
  static UpdateSafetySettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  StringList get mutedWords => $_getN(1);
  @$pb.TagNumber(2)
  set mutedWords(StringList value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMutedWords() => $_has(1);
  @$pb.TagNumber(2)
  void clearMutedWords() => $_clearField(2);
  @$pb.TagNumber(2)
  StringList ensureMutedWords() => $_ensure(1);

  /// 0 = the server's default, otherwise 2-50.
  @$pb.TagNumber(3)
  $core.int get autoHideReports => $_getIZ(2);
  @$pb.TagNumber(3)
  set autoHideReports($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAutoHideReports() => $_has(2);
  @$pb.TagNumber(3)
  void clearAutoHideReports() => $_clearField(3);
}

class UpdateSafetySettingsResponse extends $pb.GeneratedMessage {
  factory UpdateSafetySettingsResponse({
    SafetySettings? settings,
  }) {
    final result = UpdateSafetySettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateSafetySettingsResponse._();

  factory UpdateSafetySettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSafetySettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateSafetySettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSafetySettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSafetySettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateSafetySettingsResponse.$_createMessage)
    ..aOM<SafetySettings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: SafetySettings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSafetySettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSafetySettingsResponse copyWith(
          void Function(UpdateSafetySettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateSafetySettingsResponse))
          as UpdateSafetySettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSafetySettingsResponse() / UpdateSafetySettingsResponse.new instead')
  static UpdateSafetySettingsResponse create() =>
      UpdateSafetySettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateSafetySettingsResponse._();
  @$core.override
  UpdateSafetySettingsResponse createEmptyInstance() =>
      UpdateSafetySettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateSafetySettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSafetySettingsResponse>(
          UpdateSafetySettingsResponse.$_createMessage);
  static UpdateSafetySettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SafetySettings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(SafetySettings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  SafetySettings ensureSettings() => $_ensure(0);
}

class SetSlowModeRequest extends $pb.GeneratedMessage {
  factory SetSlowModeRequest({
    $core.String? channelId,
    $core.int? seconds,
  }) {
    final result = SetSlowModeRequest._();
    if (channelId != null) result.channelId = channelId;
    if (seconds != null) result.seconds = seconds;
    return result;
  }

  SetSlowModeRequest._();

  factory SetSlowModeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSlowModeRequest()..mergeFromBuffer(data, registry);
  factory SetSlowModeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSlowModeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetSlowModeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: SetSlowModeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aI(2, _omitFieldNames ? '' : 'seconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSlowModeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSlowModeRequest copyWith(void Function(SetSlowModeRequest) updates) =>
      super.copyWith((message) => updates(message as SetSlowModeRequest))
          as SetSlowModeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetSlowModeRequest() / SetSlowModeRequest.new instead')
  static SetSlowModeRequest create() => SetSlowModeRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetSlowModeRequest._();
  @$core.override
  SetSlowModeRequest createEmptyInstance() => SetSlowModeRequest._();
  @$core.pragma('dart2js:noInline')
  static SetSlowModeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetSlowModeRequest>(
          SetSlowModeRequest.$_createMessage);
  static SetSlowModeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  /// 0 = off, at most 21600.
  @$pb.TagNumber(2)
  $core.int get seconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set seconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearSeconds() => $_clearField(2);
}

class SetSlowModeResponse extends $pb.GeneratedMessage {
  factory SetSlowModeResponse({
    Channel? channel,
  }) {
    final result = SetSlowModeResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  SetSlowModeResponse._();

  factory SetSlowModeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSlowModeResponse()..mergeFromBuffer(data, registry);
  factory SetSlowModeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSlowModeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetSlowModeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: SetSlowModeResponse.$_createMessage)
    ..aOM<Channel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: Channel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSlowModeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSlowModeResponse copyWith(void Function(SetSlowModeResponse) updates) =>
      super.copyWith((message) => updates(message as SetSlowModeResponse))
          as SetSlowModeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetSlowModeResponse() / SetSlowModeResponse.new instead')
  static SetSlowModeResponse create() => SetSlowModeResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetSlowModeResponse._();
  @$core.override
  SetSlowModeResponse createEmptyInstance() => SetSlowModeResponse._();
  @$core.pragma('dart2js:noInline')
  static SetSlowModeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetSlowModeResponse>(
          SetSlowModeResponse.$_createMessage);
  static SetSlowModeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Channel get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel(Channel value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  Channel ensureChannel() => $_ensure(0);
}

class ListReviewQueueRequest extends $pb.GeneratedMessage {
  factory ListReviewQueueRequest({
    $core.String? communityId,
    $0.PageRequest? page,
  }) {
    final result = ListReviewQueueRequest._();
    if (communityId != null) result.communityId = communityId;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListReviewQueueRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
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
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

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

class ListReviewQueueResponse extends $pb.GeneratedMessage {
  factory ListReviewQueueResponse({
    $core.Iterable<ReviewItem>? items,
    $0.PageInfo? page,
  }) {
    final result = ListReviewQueueResponse._();
    if (items != null) result.items.addAll(items);
    if (page != null) result.page = page;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListReviewQueueResponse.$_createMessage)
    ..pPM<ReviewItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: ReviewItem.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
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
}

class ReviewPostRequest extends $pb.GeneratedMessage {
  factory ReviewPostRequest({
    PostRef? post,
    ReviewDecision? decision,
    $core.String? reason,
  }) {
    final result = ReviewPostRequest._();
    if (post != null) result.post = post;
    if (decision != null) result.decision = decision;
    if (reason != null) result.reason = reason;
    return result;
  }

  ReviewPostRequest._();

  factory ReviewPostRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewPostRequest()..mergeFromBuffer(data, registry);
  factory ReviewPostRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewPostRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReviewPostRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReviewPostRequest.$_createMessage)
    ..aOM<PostRef>(1, _omitFieldNames ? '' : 'post',
        subBuilder: PostRef.$_createMessage)
    ..aE<ReviewDecision>(2, _omitFieldNames ? '' : 'decision',
        enumValues: ReviewDecision.values)
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewPostRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewPostRequest copyWith(void Function(ReviewPostRequest) updates) =>
      super.copyWith((message) => updates(message as ReviewPostRequest))
          as ReviewPostRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReviewPostRequest() / ReviewPostRequest.new instead')
  static ReviewPostRequest create() => ReviewPostRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReviewPostRequest._();
  @$core.override
  ReviewPostRequest createEmptyInstance() => ReviewPostRequest._();
  @$core.pragma('dart2js:noInline')
  static ReviewPostRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReviewPostRequest>(
          ReviewPostRequest.$_createMessage);
  static ReviewPostRequest? _defaultInstance;

  @$pb.TagNumber(1)
  PostRef get post => $_getN(0);
  @$pb.TagNumber(1)
  set post(PostRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPost() => $_has(0);
  @$pb.TagNumber(1)
  void clearPost() => $_clearField(1);
  @$pb.TagNumber(1)
  PostRef ensurePost() => $_ensure(0);

  @$pb.TagNumber(2)
  ReviewDecision get decision => $_getN(1);
  @$pb.TagNumber(2)
  set decision(ReviewDecision value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasDecision() => $_has(1);
  @$pb.TagNumber(2)
  void clearDecision() => $_clearField(2);

  /// Told to the author when the post is removed; at most 300 characters.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
}

class ReviewPostResponse extends $pb.GeneratedMessage {
  factory ReviewPostResponse() => ReviewPostResponse._();

  ReviewPostResponse._();

  factory ReviewPostResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewPostResponse()..mergeFromBuffer(data, registry);
  factory ReviewPostResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewPostResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReviewPostResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReviewPostResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewPostResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewPostResponse copyWith(void Function(ReviewPostResponse) updates) =>
      super.copyWith((message) => updates(message as ReviewPostResponse))
          as ReviewPostResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReviewPostResponse() / ReviewPostResponse.new instead')
  static ReviewPostResponse create() => ReviewPostResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReviewPostResponse._();
  @$core.override
  ReviewPostResponse createEmptyInstance() => ReviewPostResponse._();
  @$core.pragma('dart2js:noInline')
  static ReviewPostResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReviewPostResponse>(
          ReviewPostResponse.$_createMessage);
  static ReviewPostResponse? _defaultInstance;
}

class RevealAuthorRequest extends $pb.GeneratedMessage {
  factory RevealAuthorRequest({
    PostRef? post,
    $core.String? reason,
  }) {
    final result = RevealAuthorRequest._();
    if (post != null) result.post = post;
    if (reason != null) result.reason = reason;
    return result;
  }

  RevealAuthorRequest._();

  factory RevealAuthorRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevealAuthorRequest()..mergeFromBuffer(data, registry);
  factory RevealAuthorRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevealAuthorRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevealAuthorRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RevealAuthorRequest.$_createMessage)
    ..aOM<PostRef>(1, _omitFieldNames ? '' : 'post',
        subBuilder: PostRef.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevealAuthorRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevealAuthorRequest copyWith(void Function(RevealAuthorRequest) updates) =>
      super.copyWith((message) => updates(message as RevealAuthorRequest))
          as RevealAuthorRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RevealAuthorRequest() / RevealAuthorRequest.new instead')
  static RevealAuthorRequest create() => RevealAuthorRequest._();
  static $pb.GeneratedMessage $_createMessage() => RevealAuthorRequest._();
  @$core.override
  RevealAuthorRequest createEmptyInstance() => RevealAuthorRequest._();
  @$core.pragma('dart2js:noInline')
  static RevealAuthorRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevealAuthorRequest>(
          RevealAuthorRequest.$_createMessage);
  static RevealAuthorRequest? _defaultInstance;

  @$pb.TagNumber(1)
  PostRef get post => $_getN(0);
  @$pb.TagNumber(1)
  set post(PostRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPost() => $_has(0);
  @$pb.TagNumber(1)
  void clearPost() => $_clearField(1);
  @$pb.TagNumber(1)
  PostRef ensurePost() => $_ensure(0);

  /// Why the author must be known; required, at most 300 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class RevealAuthorResponse extends $pb.GeneratedMessage {
  factory RevealAuthorResponse({
    $0.UserSummary? author,
    MemberRole? role,
  }) {
    final result = RevealAuthorResponse._();
    if (author != null) result.author = author;
    if (role != null) result.role = role;
    return result;
  }

  RevealAuthorResponse._();

  factory RevealAuthorResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevealAuthorResponse()..mergeFromBuffer(data, registry);
  factory RevealAuthorResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevealAuthorResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevealAuthorResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RevealAuthorResponse.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<MemberRole>(2, _omitFieldNames ? '' : 'role',
        enumValues: MemberRole.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevealAuthorResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevealAuthorResponse copyWith(void Function(RevealAuthorResponse) updates) =>
      super.copyWith((message) => updates(message as RevealAuthorResponse))
          as RevealAuthorResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevealAuthorResponse() / RevealAuthorResponse.new instead')
  static RevealAuthorResponse create() => RevealAuthorResponse._();
  static $pb.GeneratedMessage $_createMessage() => RevealAuthorResponse._();
  @$core.override
  RevealAuthorResponse createEmptyInstance() => RevealAuthorResponse._();
  @$core.pragma('dart2js:noInline')
  static RevealAuthorResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevealAuthorResponse>(
          RevealAuthorResponse.$_createMessage);
  static RevealAuthorResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get author => $_getN(0);
  @$pb.TagNumber(1)
  set author($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAuthor() => $_has(0);
  @$pb.TagNumber(1)
  void clearAuthor() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureAuthor() => $_ensure(0);

  /// Their role in the community; unspecified when they are no longer a member.
  @$pb.TagNumber(2)
  MemberRole get role => $_getN(1);
  @$pb.TagNumber(2)
  set role(MemberRole value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRole() => $_has(1);
  @$pb.TagNumber(2)
  void clearRole() => $_clearField(2);
}

enum ContentRef_Content { threadId, replyId, eventId, notSet }

/// A thread, a reply or an event.
class ContentRef extends $pb.GeneratedMessage {
  factory ContentRef({
    $core.String? threadId,
    $core.String? replyId,
    $core.String? eventId,
  }) {
    final result = ContentRef._();
    if (threadId != null) result.threadId = threadId;
    if (replyId != null) result.replyId = replyId;
    if (eventId != null) result.eventId = eventId;
    return result;
  }

  ContentRef._();

  factory ContentRef.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContentRef()..mergeFromBuffer(data, registry);
  factory ContentRef.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContentRef()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, ContentRef_Content>
      _ContentRef_ContentByTag = {
    1: ContentRef_Content.threadId,
    2: ContentRef_Content.replyId,
    3: ContentRef_Content.eventId,
    0: ContentRef_Content.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ContentRef',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ContentRef.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'threadId')
    ..aOS(2, _omitFieldNames ? '' : 'replyId')
    ..aOS(3, _omitFieldNames ? '' : 'eventId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContentRef clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContentRef copyWith(void Function(ContentRef) updates) =>
      super.copyWith((message) => updates(message as ContentRef)) as ContentRef;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ContentRef() / ContentRef.new instead')
  static ContentRef create() => ContentRef._();
  static $pb.GeneratedMessage $_createMessage() => ContentRef._();
  @$core.override
  ContentRef createEmptyInstance() => ContentRef._();
  @$core.pragma('dart2js:noInline')
  static ContentRef getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ContentRef>(ContentRef.$_createMessage);
  static ContentRef? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  ContentRef_Content whichContent() =>
      _ContentRef_ContentByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearContent() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get threadId => $_getSZ(0);
  @$pb.TagNumber(1)
  set threadId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadId() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get replyId => $_getSZ(1);
  @$pb.TagNumber(2)
  set replyId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReplyId() => $_has(1);
  @$pb.TagNumber(2)
  void clearReplyId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get eventId => $_getSZ(2);
  @$pb.TagNumber(3)
  set eventId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEventId() => $_has(2);
  @$pb.TagNumber(3)
  void clearEventId() => $_clearField(3);
}

/// What a post or an event said before one of its edits.
class ContentRevision extends $pb.GeneratedMessage {
  factory ContentRevision({
    $core.String? title,
    $core.String? body,
    $1.Timestamp? replacedAt,
  }) {
    final result = ContentRevision._();
    if (title != null) result.title = title;
    if (body != null) result.body = body;
    if (replacedAt != null) result.replacedAt = replacedAt;
    return result;
  }

  ContentRevision._();

  factory ContentRevision.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContentRevision()..mergeFromBuffer(data, registry);
  factory ContentRevision.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContentRevision()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ContentRevision',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ContentRevision.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'body')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'replacedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContentRevision clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContentRevision copyWith(void Function(ContentRevision) updates) =>
      super.copyWith((message) => updates(message as ContentRevision))
          as ContentRevision;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ContentRevision() / ContentRevision.new instead')
  static ContentRevision create() => ContentRevision._();
  static $pb.GeneratedMessage $_createMessage() => ContentRevision._();
  @$core.override
  ContentRevision createEmptyInstance() => ContentRevision._();
  @$core.pragma('dart2js:noInline')
  static ContentRevision getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ContentRevision>(
          ContentRevision.$_createMessage);
  static ContentRevision? _defaultInstance;

  /// Empty for replies.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// The body of a post. For an event: its description, then its place
  /// (name, address) and link, each on a line of its own.
  @$pb.TagNumber(2)
  $core.String get body => $_getSZ(1);
  @$pb.TagNumber(2)
  set body($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBody() => $_has(1);
  @$pb.TagNumber(2)
  void clearBody() => $_clearField(2);

  /// When this version was replaced.
  @$pb.TagNumber(3)
  $1.Timestamp get replacedAt => $_getN(2);
  @$pb.TagNumber(3)
  set replacedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasReplacedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearReplacedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureReplacedAt() => $_ensure(2);
}

class GetContentHistoryRequest extends $pb.GeneratedMessage {
  factory GetContentHistoryRequest({
    ContentRef? content,
  }) {
    final result = GetContentHistoryRequest._();
    if (content != null) result.content = content;
    return result;
  }

  GetContentHistoryRequest._();

  factory GetContentHistoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetContentHistoryRequest()..mergeFromBuffer(data, registry);
  factory GetContentHistoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetContentHistoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetContentHistoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetContentHistoryRequest.$_createMessage)
    ..aOM<ContentRef>(1, _omitFieldNames ? '' : 'content',
        subBuilder: ContentRef.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetContentHistoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetContentHistoryRequest copyWith(
          void Function(GetContentHistoryRequest) updates) =>
      super.copyWith((message) => updates(message as GetContentHistoryRequest))
          as GetContentHistoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetContentHistoryRequest() / GetContentHistoryRequest.new instead')
  static GetContentHistoryRequest create() => GetContentHistoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetContentHistoryRequest._();
  @$core.override
  GetContentHistoryRequest createEmptyInstance() =>
      GetContentHistoryRequest._();
  @$core.pragma('dart2js:noInline')
  static GetContentHistoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetContentHistoryRequest>(
          GetContentHistoryRequest.$_createMessage);
  static GetContentHistoryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  ContentRef get content => $_getN(0);
  @$pb.TagNumber(1)
  set content(ContentRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasContent() => $_has(0);
  @$pb.TagNumber(1)
  void clearContent() => $_clearField(1);
  @$pb.TagNumber(1)
  ContentRef ensureContent() => $_ensure(0);
}

enum GetContentHistoryResponse_Current { thread, reply, event, notSet }

class GetContentHistoryResponse extends $pb.GeneratedMessage {
  factory GetContentHistoryResponse({
    Thread? thread,
    Reply? reply,
    CalendarEvent? event,
    $1.Timestamp? removedAt,
    $core.Iterable<ContentRevision>? revisions,
  }) {
    final result = GetContentHistoryResponse._();
    if (thread != null) result.thread = thread;
    if (reply != null) result.reply = reply;
    if (event != null) result.event = event;
    if (removedAt != null) result.removedAt = removedAt;
    if (revisions != null) result.revisions.addAll(revisions);
    return result;
  }

  GetContentHistoryResponse._();

  factory GetContentHistoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetContentHistoryResponse()..mergeFromBuffer(data, registry);
  factory GetContentHistoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetContentHistoryResponse()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, GetContentHistoryResponse_Current>
      _GetContentHistoryResponse_CurrentByTag = {
    1: GetContentHistoryResponse_Current.thread,
    2: GetContentHistoryResponse_Current.reply,
    3: GetContentHistoryResponse_Current.event,
    0: GetContentHistoryResponse_Current.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetContentHistoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetContentHistoryResponse.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOM<Thread>(1, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..aOM<Reply>(2, _omitFieldNames ? '' : 'reply',
        subBuilder: Reply.$_createMessage)
    ..aOM<CalendarEvent>(3, _omitFieldNames ? '' : 'event',
        subBuilder: CalendarEvent.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'removedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPM<ContentRevision>(5, _omitFieldNames ? '' : 'revisions',
        subBuilder: ContentRevision.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetContentHistoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetContentHistoryResponse copyWith(
          void Function(GetContentHistoryResponse) updates) =>
      super.copyWith((message) => updates(message as GetContentHistoryResponse))
          as GetContentHistoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetContentHistoryResponse() / GetContentHistoryResponse.new instead')
  static GetContentHistoryResponse create() => GetContentHistoryResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetContentHistoryResponse._();
  @$core.override
  GetContentHistoryResponse createEmptyInstance() =>
      GetContentHistoryResponse._();
  @$core.pragma('dart2js:noInline')
  static GetContentHistoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetContentHistoryResponse>(
          GetContentHistoryResponse.$_createMessage);
  static GetContentHistoryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  GetContentHistoryResponse_Current whichCurrent() =>
      _GetContentHistoryResponse_CurrentByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearCurrent() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  Thread get thread => $_getN(0);
  @$pb.TagNumber(1)
  set thread(Thread value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThread() => $_has(0);
  @$pb.TagNumber(1)
  void clearThread() => $_clearField(1);
  @$pb.TagNumber(1)
  Thread ensureThread() => $_ensure(0);

  @$pb.TagNumber(2)
  Reply get reply => $_getN(1);
  @$pb.TagNumber(2)
  set reply(Reply value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReply() => $_has(1);
  @$pb.TagNumber(2)
  void clearReply() => $_clearField(2);
  @$pb.TagNumber(2)
  Reply ensureReply() => $_ensure(1);

  @$pb.TagNumber(3)
  CalendarEvent get event => $_getN(2);
  @$pb.TagNumber(3)
  set event(CalendarEvent value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasEvent() => $_has(2);
  @$pb.TagNumber(3)
  void clearEvent() => $_clearField(3);
  @$pb.TagNumber(3)
  CalendarEvent ensureEvent() => $_ensure(2);

  /// Set when it was removed.
  @$pb.TagNumber(4)
  $1.Timestamp get removedAt => $_getN(3);
  @$pb.TagNumber(4)
  set removedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasRemovedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearRemovedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureRemovedAt() => $_ensure(3);

  /// Earlier versions, oldest first.
  @$pb.TagNumber(5)
  $pb.PbList<ContentRevision> get revisions => $_getList(4);
}

class ListModerationLogRequest extends $pb.GeneratedMessage {
  factory ListModerationLogRequest({
    $core.String? communityId,
    ModerationAction? action,
    $0.PageRequest? page,
  }) {
    final result = ListModerationLogRequest._();
    if (communityId != null) result.communityId = communityId;
    if (action != null) result.action = action;
    if (page != null) result.page = page;
    return result;
  }

  ListModerationLogRequest._();

  factory ListModerationLogRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModerationLogRequest()..mergeFromBuffer(data, registry);
  factory ListModerationLogRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModerationLogRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListModerationLogRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListModerationLogRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aE<ModerationAction>(2, _omitFieldNames ? '' : 'action',
        enumValues: ModerationAction.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModerationLogRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModerationLogRequest copyWith(
          void Function(ListModerationLogRequest) updates) =>
      super.copyWith((message) => updates(message as ListModerationLogRequest))
          as ListModerationLogRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListModerationLogRequest() / ListModerationLogRequest.new instead')
  static ListModerationLogRequest create() => ListModerationLogRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListModerationLogRequest._();
  @$core.override
  ListModerationLogRequest createEmptyInstance() =>
      ListModerationLogRequest._();
  @$core.pragma('dart2js:noInline')
  static ListModerationLogRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListModerationLogRequest>(
          ListModerationLogRequest.$_createMessage);
  static ListModerationLogRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// Only entries of this action; unspecified = all.
  @$pb.TagNumber(2)
  ModerationAction get action => $_getN(1);
  @$pb.TagNumber(2)
  set action(ModerationAction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAction() => $_has(1);
  @$pb.TagNumber(2)
  void clearAction() => $_clearField(2);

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

class ListModerationLogResponse extends $pb.GeneratedMessage {
  factory ListModerationLogResponse({
    $core.Iterable<ModerationLogEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = ListModerationLogResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  ListModerationLogResponse._();

  factory ListModerationLogResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModerationLogResponse()..mergeFromBuffer(data, registry);
  factory ListModerationLogResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModerationLogResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListModerationLogResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListModerationLogResponse.$_createMessage)
    ..pPM<ModerationLogEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: ModerationLogEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModerationLogResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModerationLogResponse copyWith(
          void Function(ListModerationLogResponse) updates) =>
      super.copyWith((message) => updates(message as ListModerationLogResponse))
          as ListModerationLogResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListModerationLogResponse() / ListModerationLogResponse.new instead')
  static ListModerationLogResponse create() => ListModerationLogResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListModerationLogResponse._();
  @$core.override
  ListModerationLogResponse createEmptyInstance() =>
      ListModerationLogResponse._();
  @$core.pragma('dart2js:noInline')
  static ListModerationLogResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListModerationLogResponse>(
          ListModerationLogResponse.$_createMessage);
  static ListModerationLogResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ModerationLogEntry> get entries => $_getList(0);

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

/// Where an event takes place.
class EventPlace extends $pb.GeneratedMessage {
  factory EventPlace({
    $core.String? name,
    $core.String? address,
    $0.LatLng? location,
  }) {
    final result = EventPlace._();
    if (name != null) result.name = name;
    if (address != null) result.address = address;
    if (location != null) result.location = location;
    return result;
  }

  EventPlace._();

  factory EventPlace.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EventPlace()..mergeFromBuffer(data, registry);
  factory EventPlace.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EventPlace()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EventPlace',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: EventPlace.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'address')
    ..aOM<$0.LatLng>(3, _omitFieldNames ? '' : 'location',
        subBuilder: $0.LatLng.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EventPlace clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EventPlace copyWith(void Function(EventPlace) updates) =>
      super.copyWith((message) => updates(message as EventPlace)) as EventPlace;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EventPlace() / EventPlace.new instead')
  static EventPlace create() => EventPlace._();
  static $pb.GeneratedMessage $_createMessage() => EventPlace._();
  @$core.override
  EventPlace createEmptyInstance() => EventPlace._();
  @$core.pragma('dart2js:noInline')
  static EventPlace getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EventPlace>(EventPlace.$_createMessage);
  static EventPlace? _defaultInstance;

  /// 1-100 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// Optional address, at most 200 characters.
  @$pb.TagNumber(2)
  $core.String get address => $_getSZ(1);
  @$pb.TagNumber(2)
  set address($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAddress() => $_has(1);
  @$pb.TagNumber(2)
  void clearAddress() => $_clearField(2);

  /// Optional pin on the map.
  @$pb.TagNumber(3)
  $0.LatLng get location => $_getN(2);
  @$pb.TagNumber(3)
  set location($0.LatLng value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasLocation() => $_has(2);
  @$pb.TagNumber(3)
  void clearLocation() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.LatLng ensureLocation() => $_ensure(2);
}

/// An event on a community's calendar.
class CalendarEvent extends $pb.GeneratedMessage {
  factory CalendarEvent({
    $core.String? id,
    $core.String? communityId,
    $0.UserSummary? organizer,
    $core.String? title,
    $core.String? description,
    $1.Timestamp? startsAt,
    $1.Timestamp? endsAt,
    EventPlace? place,
    $core.bool? online,
    $core.String? onlineUrl,
    $0.Image? cover,
    $core.int? capacity,
    $core.int? goingCount,
    $core.int? waitlistCount,
    $core.int? interestedCount,
    $core.int? attendedCount,
    $core.bool? cancelled,
    $core.String? cancelReason,
    $fixnum.Int64? likeCount,
    $core.int? commentCount,
    $1.Timestamp? createdAt,
    $core.String? path,
    CalendarEventViewer? viewer,
  }) {
    final result = CalendarEvent._();
    if (id != null) result.id = id;
    if (communityId != null) result.communityId = communityId;
    if (organizer != null) result.organizer = organizer;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (startsAt != null) result.startsAt = startsAt;
    if (endsAt != null) result.endsAt = endsAt;
    if (place != null) result.place = place;
    if (online != null) result.online = online;
    if (onlineUrl != null) result.onlineUrl = onlineUrl;
    if (cover != null) result.cover = cover;
    if (capacity != null) result.capacity = capacity;
    if (goingCount != null) result.goingCount = goingCount;
    if (waitlistCount != null) result.waitlistCount = waitlistCount;
    if (interestedCount != null) result.interestedCount = interestedCount;
    if (attendedCount != null) result.attendedCount = attendedCount;
    if (cancelled != null) result.cancelled = cancelled;
    if (cancelReason != null) result.cancelReason = cancelReason;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (path != null) result.path = path;
    if (viewer != null) result.viewer = viewer;
    return result;
  }

  CalendarEvent._();

  factory CalendarEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarEvent()..mergeFromBuffer(data, registry);
  factory CalendarEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarEvent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CalendarEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CalendarEvent.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'communityId')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'organizer',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'title')
    ..aOS(5, _omitFieldNames ? '' : 'description')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'startsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<EventPlace>(8, _omitFieldNames ? '' : 'place',
        subBuilder: EventPlace.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'online')
    ..aOS(10, _omitFieldNames ? '' : 'onlineUrl')
    ..aOM<$0.Image>(11, _omitFieldNames ? '' : 'cover',
        subBuilder: $0.Image.$_createMessage)
    ..aI(12, _omitFieldNames ? '' : 'capacity')
    ..aI(13, _omitFieldNames ? '' : 'goingCount')
    ..aI(14, _omitFieldNames ? '' : 'waitlistCount')
    ..aI(15, _omitFieldNames ? '' : 'interestedCount')
    ..aI(16, _omitFieldNames ? '' : 'attendedCount')
    ..aOB(17, _omitFieldNames ? '' : 'cancelled')
    ..aOS(18, _omitFieldNames ? '' : 'cancelReason')
    ..aInt64(19, _omitFieldNames ? '' : 'likeCount')
    ..aI(20, _omitFieldNames ? '' : 'commentCount')
    ..aOM<$1.Timestamp>(21, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(22, _omitFieldNames ? '' : 'path')
    ..aOM<CalendarEventViewer>(23, _omitFieldNames ? '' : 'viewer',
        subBuilder: CalendarEventViewer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarEvent copyWith(void Function(CalendarEvent) updates) =>
      super.copyWith((message) => updates(message as CalendarEvent))
          as CalendarEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CalendarEvent() / CalendarEvent.new instead')
  static CalendarEvent create() => CalendarEvent._();
  static $pb.GeneratedMessage $_createMessage() => CalendarEvent._();
  @$core.override
  CalendarEvent createEmptyInstance() => CalendarEvent._();
  @$core.pragma('dart2js:noInline')
  static CalendarEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CalendarEvent>(
          CalendarEvent.$_createMessage);
  static CalendarEvent? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get communityId => $_getSZ(1);
  @$pb.TagNumber(2)
  set communityId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCommunityId() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommunityId() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.UserSummary get organizer => $_getN(2);
  @$pb.TagNumber(3)
  set organizer($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasOrganizer() => $_has(2);
  @$pb.TagNumber(3)
  void clearOrganizer() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureOrganizer() => $_ensure(2);

  /// 1-100 characters.
  @$pb.TagNumber(4)
  $core.String get title => $_getSZ(3);
  @$pb.TagNumber(4)
  set title($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTitle() => $_has(3);
  @$pb.TagNumber(4)
  void clearTitle() => $_clearField(4);

  /// At most 3000 characters.
  @$pb.TagNumber(5)
  $core.String get description => $_getSZ(4);
  @$pb.TagNumber(5)
  set description($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDescription() => $_has(4);
  @$pb.TagNumber(5)
  void clearDescription() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get startsAt => $_getN(5);
  @$pb.TagNumber(6)
  set startsAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStartsAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearStartsAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureStartsAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $1.Timestamp get endsAt => $_getN(6);
  @$pb.TagNumber(7)
  set endsAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasEndsAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearEndsAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureEndsAt() => $_ensure(6);

  /// Unset for online events.
  @$pb.TagNumber(8)
  EventPlace get place => $_getN(7);
  @$pb.TagNumber(8)
  set place(EventPlace value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPlace() => $_has(7);
  @$pb.TagNumber(8)
  void clearPlace() => $_clearField(8);
  @$pb.TagNumber(8)
  EventPlace ensurePlace() => $_ensure(7);

  /// The event happens online.
  @$pb.TagNumber(9)
  $core.bool get online => $_getBF(8);
  @$pb.TagNumber(9)
  set online($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasOnline() => $_has(8);
  @$pb.TagNumber(9)
  void clearOnline() => $_clearField(9);

  /// Where to join an online event (https). Shown to members who are going.
  @$pb.TagNumber(10)
  $core.String get onlineUrl => $_getSZ(9);
  @$pb.TagNumber(10)
  set onlineUrl($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasOnlineUrl() => $_has(9);
  @$pb.TagNumber(10)
  void clearOnlineUrl() => $_clearField(10);

  @$pb.TagNumber(11)
  $0.Image get cover => $_getN(10);
  @$pb.TagNumber(11)
  set cover($0.Image value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasCover() => $_has(10);
  @$pb.TagNumber(11)
  void clearCover() => $_clearField(11);
  @$pb.TagNumber(11)
  $0.Image ensureCover() => $_ensure(10);

  /// Places; 0 = unlimited.
  @$pb.TagNumber(12)
  $core.int get capacity => $_getIZ(11);
  @$pb.TagNumber(12)
  set capacity($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasCapacity() => $_has(11);
  @$pb.TagNumber(12)
  void clearCapacity() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.int get goingCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set goingCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasGoingCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearGoingCount() => $_clearField(13);

  @$pb.TagNumber(14)
  $core.int get waitlistCount => $_getIZ(13);
  @$pb.TagNumber(14)
  set waitlistCount($core.int value) => $_setSignedInt32(13, value);
  @$pb.TagNumber(14)
  $core.bool hasWaitlistCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearWaitlistCount() => $_clearField(14);

  @$pb.TagNumber(15)
  $core.int get interestedCount => $_getIZ(14);
  @$pb.TagNumber(15)
  set interestedCount($core.int value) => $_setSignedInt32(14, value);
  @$pb.TagNumber(15)
  $core.bool hasInterestedCount() => $_has(14);
  @$pb.TagNumber(15)
  void clearInterestedCount() => $_clearField(15);

  /// Members who checked in.
  @$pb.TagNumber(16)
  $core.int get attendedCount => $_getIZ(15);
  @$pb.TagNumber(16)
  set attendedCount($core.int value) => $_setSignedInt32(15, value);
  @$pb.TagNumber(16)
  $core.bool hasAttendedCount() => $_has(15);
  @$pb.TagNumber(16)
  void clearAttendedCount() => $_clearField(16);

  @$pb.TagNumber(17)
  $core.bool get cancelled => $_getBF(16);
  @$pb.TagNumber(17)
  set cancelled($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasCancelled() => $_has(16);
  @$pb.TagNumber(17)
  void clearCancelled() => $_clearField(17);

  /// Why it was called off.
  @$pb.TagNumber(18)
  $core.String get cancelReason => $_getSZ(17);
  @$pb.TagNumber(18)
  set cancelReason($core.String value) => $_setString(17, value);
  @$pb.TagNumber(18)
  $core.bool hasCancelReason() => $_has(17);
  @$pb.TagNumber(18)
  void clearCancelReason() => $_clearField(18);

  @$pb.TagNumber(19)
  $fixnum.Int64 get likeCount => $_getI64(18);
  @$pb.TagNumber(19)
  set likeCount($fixnum.Int64 value) => $_setInt64(18, value);
  @$pb.TagNumber(19)
  $core.bool hasLikeCount() => $_has(18);
  @$pb.TagNumber(19)
  void clearLikeCount() => $_clearField(19);

  @$pb.TagNumber(20)
  $core.int get commentCount => $_getIZ(19);
  @$pb.TagNumber(20)
  set commentCount($core.int value) => $_setSignedInt32(19, value);
  @$pb.TagNumber(20)
  $core.bool hasCommentCount() => $_has(19);
  @$pb.TagNumber(20)
  void clearCommentCount() => $_clearField(20);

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

  /// Path of the event in the web app.
  @$pb.TagNumber(22)
  $core.String get path => $_getSZ(21);
  @$pb.TagNumber(22)
  set path($core.String value) => $_setString(21, value);
  @$pb.TagNumber(22)
  $core.bool hasPath() => $_has(21);
  @$pb.TagNumber(22)
  void clearPath() => $_clearField(22);

  /// Unset for anonymous callers.
  @$pb.TagNumber(23)
  CalendarEventViewer get viewer => $_getN(22);
  @$pb.TagNumber(23)
  set viewer(CalendarEventViewer value) => $_setField(23, value);
  @$pb.TagNumber(23)
  $core.bool hasViewer() => $_has(22);
  @$pb.TagNumber(23)
  void clearViewer() => $_clearField(23);
  @$pb.TagNumber(23)
  CalendarEventViewer ensureViewer() => $_ensure(22);
}

class CalendarEventViewer extends $pb.GeneratedMessage {
  factory CalendarEventViewer({
    AttendanceStatus? status,
    $core.int? waitlistPosition,
    $1.Timestamp? checkedInAt,
    $core.bool? canManage,
  }) {
    final result = CalendarEventViewer._();
    if (status != null) result.status = status;
    if (waitlistPosition != null) result.waitlistPosition = waitlistPosition;
    if (checkedInAt != null) result.checkedInAt = checkedInAt;
    if (canManage != null) result.canManage = canManage;
    return result;
  }

  CalendarEventViewer._();

  factory CalendarEventViewer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarEventViewer()..mergeFromBuffer(data, registry);
  factory CalendarEventViewer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarEventViewer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CalendarEventViewer',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CalendarEventViewer.$_createMessage)
    ..aE<AttendanceStatus>(1, _omitFieldNames ? '' : 'status',
        enumValues: AttendanceStatus.values)
    ..aI(2, _omitFieldNames ? '' : 'waitlistPosition')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'checkedInAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'canManage')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarEventViewer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarEventViewer copyWith(void Function(CalendarEventViewer) updates) =>
      super.copyWith((message) => updates(message as CalendarEventViewer))
          as CalendarEventViewer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CalendarEventViewer() / CalendarEventViewer.new instead')
  static CalendarEventViewer create() => CalendarEventViewer._();
  static $pb.GeneratedMessage $_createMessage() => CalendarEventViewer._();
  @$core.override
  CalendarEventViewer createEmptyInstance() => CalendarEventViewer._();
  @$core.pragma('dart2js:noInline')
  static CalendarEventViewer getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CalendarEventViewer>(
          CalendarEventViewer.$_createMessage);
  static CalendarEventViewer? _defaultInstance;

  /// Unspecified when the caller has not answered.
  @$pb.TagNumber(1)
  AttendanceStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(AttendanceStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);

  /// Position on the waitlist from 1; 0 when not waitlisted.
  @$pb.TagNumber(2)
  $core.int get waitlistPosition => $_getIZ(1);
  @$pb.TagNumber(2)
  set waitlistPosition($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasWaitlistPosition() => $_has(1);
  @$pb.TagNumber(2)
  void clearWaitlistPosition() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get checkedInAt => $_getN(2);
  @$pb.TagNumber(3)
  set checkedInAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCheckedInAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearCheckedInAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureCheckedInAt() => $_ensure(2);

  /// The caller may edit, cancel and run check-in.
  @$pb.TagNumber(4)
  $core.bool get canManage => $_getBF(3);
  @$pb.TagNumber(4)
  set canManage($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCanManage() => $_has(3);
  @$pb.TagNumber(4)
  void clearCanManage() => $_clearField(4);
}

class Attendee extends $pb.GeneratedMessage {
  factory Attendee({
    $0.UserSummary? user,
    AttendanceStatus? status,
    $1.Timestamp? respondedAt,
    $1.Timestamp? checkedInAt,
  }) {
    final result = Attendee._();
    if (user != null) result.user = user;
    if (status != null) result.status = status;
    if (respondedAt != null) result.respondedAt = respondedAt;
    if (checkedInAt != null) result.checkedInAt = checkedInAt;
    return result;
  }

  Attendee._();

  factory Attendee.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Attendee()..mergeFromBuffer(data, registry);
  factory Attendee.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Attendee()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Attendee',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: Attendee.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<AttendanceStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: AttendanceStatus.values)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'respondedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'checkedInAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Attendee clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Attendee copyWith(void Function(Attendee) updates) =>
      super.copyWith((message) => updates(message as Attendee)) as Attendee;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Attendee() / Attendee.new instead')
  static Attendee create() => Attendee._();
  static $pb.GeneratedMessage $_createMessage() => Attendee._();
  @$core.override
  Attendee createEmptyInstance() => Attendee._();
  @$core.pragma('dart2js:noInline')
  static Attendee getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Attendee>(Attendee.$_createMessage);
  static Attendee? _defaultInstance;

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
  AttendanceStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(AttendanceStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get respondedAt => $_getN(2);
  @$pb.TagNumber(3)
  set respondedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRespondedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearRespondedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureRespondedAt() => $_ensure(2);

  /// Only for the organiser and the staff.
  @$pb.TagNumber(4)
  $1.Timestamp get checkedInAt => $_getN(3);
  @$pb.TagNumber(4)
  set checkedInAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCheckedInAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearCheckedInAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureCheckedInAt() => $_ensure(3);
}

class CreateEventRequest extends $pb.GeneratedMessage {
  factory CreateEventRequest({
    $core.String? communityId,
    $core.String? title,
    $core.String? description,
    $1.Timestamp? startsAt,
    $1.Timestamp? endsAt,
    EventPlace? place,
    $core.bool? online,
    $core.String? onlineUrl,
    $core.String? coverAssetId,
    $core.int? capacity,
  }) {
    final result = CreateEventRequest._();
    if (communityId != null) result.communityId = communityId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (startsAt != null) result.startsAt = startsAt;
    if (endsAt != null) result.endsAt = endsAt;
    if (place != null) result.place = place;
    if (online != null) result.online = online;
    if (onlineUrl != null) result.onlineUrl = onlineUrl;
    if (coverAssetId != null) result.coverAssetId = coverAssetId;
    if (capacity != null) result.capacity = capacity;
    return result;
  }

  CreateEventRequest._();

  factory CreateEventRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateEventRequest()..mergeFromBuffer(data, registry);
  factory CreateEventRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateEventRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateEventRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateEventRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'startsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<EventPlace>(6, _omitFieldNames ? '' : 'place',
        subBuilder: EventPlace.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'online')
    ..aOS(8, _omitFieldNames ? '' : 'onlineUrl')
    ..aOS(9, _omitFieldNames ? '' : 'coverAssetId')
    ..aI(10, _omitFieldNames ? '' : 'capacity')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateEventRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateEventRequest copyWith(void Function(CreateEventRequest) updates) =>
      super.copyWith((message) => updates(message as CreateEventRequest))
          as CreateEventRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateEventRequest() / CreateEventRequest.new instead')
  static CreateEventRequest create() => CreateEventRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateEventRequest._();
  @$core.override
  CreateEventRequest createEmptyInstance() => CreateEventRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateEventRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateEventRequest>(
          CreateEventRequest.$_createMessage);
  static CreateEventRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get startsAt => $_getN(3);
  @$pb.TagNumber(4)
  set startsAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStartsAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartsAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureStartsAt() => $_ensure(3);

  /// Unset = two hours after the start.
  @$pb.TagNumber(5)
  $1.Timestamp get endsAt => $_getN(4);
  @$pb.TagNumber(5)
  set endsAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasEndsAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearEndsAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureEndsAt() => $_ensure(4);

  /// Required unless `online`.
  @$pb.TagNumber(6)
  EventPlace get place => $_getN(5);
  @$pb.TagNumber(6)
  set place(EventPlace value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPlace() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlace() => $_clearField(6);
  @$pb.TagNumber(6)
  EventPlace ensurePlace() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get online => $_getBF(6);
  @$pb.TagNumber(7)
  set online($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasOnline() => $_has(6);
  @$pb.TagNumber(7)
  void clearOnline() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get onlineUrl => $_getSZ(7);
  @$pb.TagNumber(8)
  set onlineUrl($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasOnlineUrl() => $_has(7);
  @$pb.TagNumber(8)
  void clearOnlineUrl() => $_clearField(8);

  /// Image upload (purpose COMMUNITY_BANNER, BANNER, CHANNEL_BANNER,
  /// NOTE_IMAGE or THUMBNAIL).
  @$pb.TagNumber(9)
  $core.String get coverAssetId => $_getSZ(8);
  @$pb.TagNumber(9)
  set coverAssetId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasCoverAssetId() => $_has(8);
  @$pb.TagNumber(9)
  void clearCoverAssetId() => $_clearField(9);

  /// 0 = unlimited, at most 100000.
  @$pb.TagNumber(10)
  $core.int get capacity => $_getIZ(9);
  @$pb.TagNumber(10)
  set capacity($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCapacity() => $_has(9);
  @$pb.TagNumber(10)
  void clearCapacity() => $_clearField(10);
}

class CreateEventResponse extends $pb.GeneratedMessage {
  factory CreateEventResponse({
    CalendarEvent? event,
  }) {
    final result = CreateEventResponse._();
    if (event != null) result.event = event;
    return result;
  }

  CreateEventResponse._();

  factory CreateEventResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateEventResponse()..mergeFromBuffer(data, registry);
  factory CreateEventResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateEventResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateEventResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CreateEventResponse.$_createMessage)
    ..aOM<CalendarEvent>(1, _omitFieldNames ? '' : 'event',
        subBuilder: CalendarEvent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateEventResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateEventResponse copyWith(void Function(CreateEventResponse) updates) =>
      super.copyWith((message) => updates(message as CreateEventResponse))
          as CreateEventResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateEventResponse() / CreateEventResponse.new instead')
  static CreateEventResponse create() => CreateEventResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateEventResponse._();
  @$core.override
  CreateEventResponse createEmptyInstance() => CreateEventResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateEventResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateEventResponse>(
          CreateEventResponse.$_createMessage);
  static CreateEventResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CalendarEvent get event => $_getN(0);
  @$pb.TagNumber(1)
  set event(CalendarEvent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEvent() => $_has(0);
  @$pb.TagNumber(1)
  void clearEvent() => $_clearField(1);
  @$pb.TagNumber(1)
  CalendarEvent ensureEvent() => $_ensure(0);
}

class UpdateEventRequest extends $pb.GeneratedMessage {
  factory UpdateEventRequest({
    $core.String? eventId,
    $core.String? title,
    $core.String? description,
    $1.Timestamp? startsAt,
    $1.Timestamp? endsAt,
    EventPlace? place,
    $core.bool? online,
    $core.String? onlineUrl,
    $core.String? coverAssetId,
    $core.int? capacity,
  }) {
    final result = UpdateEventRequest._();
    if (eventId != null) result.eventId = eventId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (startsAt != null) result.startsAt = startsAt;
    if (endsAt != null) result.endsAt = endsAt;
    if (place != null) result.place = place;
    if (online != null) result.online = online;
    if (onlineUrl != null) result.onlineUrl = onlineUrl;
    if (coverAssetId != null) result.coverAssetId = coverAssetId;
    if (capacity != null) result.capacity = capacity;
    return result;
  }

  UpdateEventRequest._();

  factory UpdateEventRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEventRequest()..mergeFromBuffer(data, registry);
  factory UpdateEventRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEventRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateEventRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateEventRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'startsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'endsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<EventPlace>(6, _omitFieldNames ? '' : 'place',
        subBuilder: EventPlace.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'online')
    ..aOS(8, _omitFieldNames ? '' : 'onlineUrl')
    ..aOS(9, _omitFieldNames ? '' : 'coverAssetId')
    ..aI(10, _omitFieldNames ? '' : 'capacity')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEventRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEventRequest copyWith(void Function(UpdateEventRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateEventRequest))
          as UpdateEventRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateEventRequest() / UpdateEventRequest.new instead')
  static UpdateEventRequest create() => UpdateEventRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateEventRequest._();
  @$core.override
  UpdateEventRequest createEmptyInstance() => UpdateEventRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateEventRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateEventRequest>(
          UpdateEventRequest.$_createMessage);
  static UpdateEventRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get startsAt => $_getN(3);
  @$pb.TagNumber(4)
  set startsAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStartsAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartsAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureStartsAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $1.Timestamp get endsAt => $_getN(4);
  @$pb.TagNumber(5)
  set endsAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasEndsAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearEndsAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureEndsAt() => $_ensure(4);

  /// Setting a place makes the event an in-person one.
  @$pb.TagNumber(6)
  EventPlace get place => $_getN(5);
  @$pb.TagNumber(6)
  set place(EventPlace value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPlace() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlace() => $_clearField(6);
  @$pb.TagNumber(6)
  EventPlace ensurePlace() => $_ensure(5);

  /// True makes it an online event (the place is dropped).
  @$pb.TagNumber(7)
  $core.bool get online => $_getBF(6);
  @$pb.TagNumber(7)
  set online($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasOnline() => $_has(6);
  @$pb.TagNumber(7)
  void clearOnline() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get onlineUrl => $_getSZ(7);
  @$pb.TagNumber(8)
  set onlineUrl($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasOnlineUrl() => $_has(7);
  @$pb.TagNumber(8)
  void clearOnlineUrl() => $_clearField(8);

  /// Empty string removes the cover.
  @$pb.TagNumber(9)
  $core.String get coverAssetId => $_getSZ(8);
  @$pb.TagNumber(9)
  set coverAssetId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasCoverAssetId() => $_has(8);
  @$pb.TagNumber(9)
  void clearCoverAssetId() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.int get capacity => $_getIZ(9);
  @$pb.TagNumber(10)
  set capacity($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCapacity() => $_has(9);
  @$pb.TagNumber(10)
  void clearCapacity() => $_clearField(10);
}

class UpdateEventResponse extends $pb.GeneratedMessage {
  factory UpdateEventResponse({
    CalendarEvent? event,
  }) {
    final result = UpdateEventResponse._();
    if (event != null) result.event = event;
    return result;
  }

  UpdateEventResponse._();

  factory UpdateEventResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEventResponse()..mergeFromBuffer(data, registry);
  factory UpdateEventResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateEventResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateEventResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: UpdateEventResponse.$_createMessage)
    ..aOM<CalendarEvent>(1, _omitFieldNames ? '' : 'event',
        subBuilder: CalendarEvent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEventResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateEventResponse copyWith(void Function(UpdateEventResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateEventResponse))
          as UpdateEventResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateEventResponse() / UpdateEventResponse.new instead')
  static UpdateEventResponse create() => UpdateEventResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateEventResponse._();
  @$core.override
  UpdateEventResponse createEmptyInstance() => UpdateEventResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateEventResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateEventResponse>(
          UpdateEventResponse.$_createMessage);
  static UpdateEventResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CalendarEvent get event => $_getN(0);
  @$pb.TagNumber(1)
  set event(CalendarEvent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEvent() => $_has(0);
  @$pb.TagNumber(1)
  void clearEvent() => $_clearField(1);
  @$pb.TagNumber(1)
  CalendarEvent ensureEvent() => $_ensure(0);
}

class CancelEventRequest extends $pb.GeneratedMessage {
  factory CancelEventRequest({
    $core.String? eventId,
    $core.String? reason,
  }) {
    final result = CancelEventRequest._();
    if (eventId != null) result.eventId = eventId;
    if (reason != null) result.reason = reason;
    return result;
  }

  CancelEventRequest._();

  factory CancelEventRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelEventRequest()..mergeFromBuffer(data, registry);
  factory CancelEventRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelEventRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelEventRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CancelEventRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelEventRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelEventRequest copyWith(void Function(CancelEventRequest) updates) =>
      super.copyWith((message) => updates(message as CancelEventRequest))
          as CancelEventRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CancelEventRequest() / CancelEventRequest.new instead')
  static CancelEventRequest create() => CancelEventRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelEventRequest._();
  @$core.override
  CancelEventRequest createEmptyInstance() => CancelEventRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelEventRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelEventRequest>(
          CancelEventRequest.$_createMessage);
  static CancelEventRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);

  /// Told to everyone who answered; at most 300 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class CancelEventResponse extends $pb.GeneratedMessage {
  factory CancelEventResponse({
    CalendarEvent? event,
  }) {
    final result = CancelEventResponse._();
    if (event != null) result.event = event;
    return result;
  }

  CancelEventResponse._();

  factory CancelEventResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelEventResponse()..mergeFromBuffer(data, registry);
  factory CancelEventResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelEventResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelEventResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CancelEventResponse.$_createMessage)
    ..aOM<CalendarEvent>(1, _omitFieldNames ? '' : 'event',
        subBuilder: CalendarEvent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelEventResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelEventResponse copyWith(void Function(CancelEventResponse) updates) =>
      super.copyWith((message) => updates(message as CancelEventResponse))
          as CancelEventResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CancelEventResponse() / CancelEventResponse.new instead')
  static CancelEventResponse create() => CancelEventResponse._();
  static $pb.GeneratedMessage $_createMessage() => CancelEventResponse._();
  @$core.override
  CancelEventResponse createEmptyInstance() => CancelEventResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelEventResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelEventResponse>(
          CancelEventResponse.$_createMessage);
  static CancelEventResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CalendarEvent get event => $_getN(0);
  @$pb.TagNumber(1)
  set event(CalendarEvent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEvent() => $_has(0);
  @$pb.TagNumber(1)
  void clearEvent() => $_clearField(1);
  @$pb.TagNumber(1)
  CalendarEvent ensureEvent() => $_ensure(0);
}

class DeleteEventRequest extends $pb.GeneratedMessage {
  factory DeleteEventRequest({
    $core.String? eventId,
  }) {
    final result = DeleteEventRequest._();
    if (eventId != null) result.eventId = eventId;
    return result;
  }

  DeleteEventRequest._();

  factory DeleteEventRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteEventRequest()..mergeFromBuffer(data, registry);
  factory DeleteEventRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteEventRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteEventRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteEventRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteEventRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteEventRequest copyWith(void Function(DeleteEventRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteEventRequest))
          as DeleteEventRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteEventRequest() / DeleteEventRequest.new instead')
  static DeleteEventRequest create() => DeleteEventRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteEventRequest._();
  @$core.override
  DeleteEventRequest createEmptyInstance() => DeleteEventRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteEventRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteEventRequest>(
          DeleteEventRequest.$_createMessage);
  static DeleteEventRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);
}

class DeleteEventResponse extends $pb.GeneratedMessage {
  factory DeleteEventResponse() => DeleteEventResponse._();

  DeleteEventResponse._();

  factory DeleteEventResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteEventResponse()..mergeFromBuffer(data, registry);
  factory DeleteEventResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteEventResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteEventResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: DeleteEventResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteEventResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteEventResponse copyWith(void Function(DeleteEventResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteEventResponse))
          as DeleteEventResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteEventResponse() / DeleteEventResponse.new instead')
  static DeleteEventResponse create() => DeleteEventResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteEventResponse._();
  @$core.override
  DeleteEventResponse createEmptyInstance() => DeleteEventResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteEventResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteEventResponse>(
          DeleteEventResponse.$_createMessage);
  static DeleteEventResponse? _defaultInstance;
}

class GetEventRequest extends $pb.GeneratedMessage {
  factory GetEventRequest({
    $core.String? eventId,
  }) {
    final result = GetEventRequest._();
    if (eventId != null) result.eventId = eventId;
    return result;
  }

  GetEventRequest._();

  factory GetEventRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEventRequest()..mergeFromBuffer(data, registry);
  factory GetEventRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEventRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEventRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetEventRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEventRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEventRequest copyWith(void Function(GetEventRequest) updates) =>
      super.copyWith((message) => updates(message as GetEventRequest))
          as GetEventRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetEventRequest() / GetEventRequest.new instead')
  static GetEventRequest create() => GetEventRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetEventRequest._();
  @$core.override
  GetEventRequest createEmptyInstance() => GetEventRequest._();
  @$core.pragma('dart2js:noInline')
  static GetEventRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetEventRequest>(
          GetEventRequest.$_createMessage);
  static GetEventRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);
}

class GetEventResponse extends $pb.GeneratedMessage {
  factory GetEventResponse({
    CalendarEvent? event,
  }) {
    final result = GetEventResponse._();
    if (event != null) result.event = event;
    return result;
  }

  GetEventResponse._();

  factory GetEventResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEventResponse()..mergeFromBuffer(data, registry);
  factory GetEventResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEventResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEventResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetEventResponse.$_createMessage)
    ..aOM<CalendarEvent>(1, _omitFieldNames ? '' : 'event',
        subBuilder: CalendarEvent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEventResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEventResponse copyWith(void Function(GetEventResponse) updates) =>
      super.copyWith((message) => updates(message as GetEventResponse))
          as GetEventResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetEventResponse() / GetEventResponse.new instead')
  static GetEventResponse create() => GetEventResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetEventResponse._();
  @$core.override
  GetEventResponse createEmptyInstance() => GetEventResponse._();
  @$core.pragma('dart2js:noInline')
  static GetEventResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetEventResponse>(
          GetEventResponse.$_createMessage);
  static GetEventResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CalendarEvent get event => $_getN(0);
  @$pb.TagNumber(1)
  set event(CalendarEvent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEvent() => $_has(0);
  @$pb.TagNumber(1)
  void clearEvent() => $_clearField(1);
  @$pb.TagNumber(1)
  CalendarEvent ensureEvent() => $_ensure(0);
}

class ListEventsRequest extends $pb.GeneratedMessage {
  factory ListEventsRequest({
    $core.String? communityId,
    $1.Timestamp? from,
    $1.Timestamp? to,
    $core.bool? past,
    $0.PageRequest? page,
  }) {
    final result = ListEventsRequest._();
    if (communityId != null) result.communityId = communityId;
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (past != null) result.past = past;
    if (page != null) result.page = page;
    return result;
  }

  ListEventsRequest._();

  factory ListEventsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEventsRequest()..mergeFromBuffer(data, registry);
  factory ListEventsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEventsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEventsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListEventsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'past')
    ..aOM<$0.PageRequest>(5, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEventsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEventsRequest copyWith(void Function(ListEventsRequest) updates) =>
      super.copyWith((message) => updates(message as ListEventsRequest))
          as ListEventsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListEventsRequest() / ListEventsRequest.new instead')
  static ListEventsRequest create() => ListEventsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListEventsRequest._();
  @$core.override
  ListEventsRequest createEmptyInstance() => ListEventsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListEventsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListEventsRequest>(
          ListEventsRequest.$_createMessage);
  static ListEventsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// Calendar range (both or neither); at most 92 days.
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

  /// Without a range: events that are over, latest first.
  @$pb.TagNumber(4)
  $core.bool get past => $_getBF(3);
  @$pb.TagNumber(4)
  set past($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPast() => $_has(3);
  @$pb.TagNumber(4)
  void clearPast() => $_clearField(4);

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

class ListEventsResponse extends $pb.GeneratedMessage {
  factory ListEventsResponse({
    $core.Iterable<CalendarEvent>? events,
    $0.PageInfo? page,
  }) {
    final result = ListEventsResponse._();
    if (events != null) result.events.addAll(events);
    if (page != null) result.page = page;
    return result;
  }

  ListEventsResponse._();

  factory ListEventsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEventsResponse()..mergeFromBuffer(data, registry);
  factory ListEventsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEventsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEventsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListEventsResponse.$_createMessage)
    ..pPM<CalendarEvent>(1, _omitFieldNames ? '' : 'events',
        subBuilder: CalendarEvent.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEventsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEventsResponse copyWith(void Function(ListEventsResponse) updates) =>
      super.copyWith((message) => updates(message as ListEventsResponse))
          as ListEventsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListEventsResponse() / ListEventsResponse.new instead')
  static ListEventsResponse create() => ListEventsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListEventsResponse._();
  @$core.override
  ListEventsResponse createEmptyInstance() => ListEventsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListEventsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListEventsResponse>(
          ListEventsResponse.$_createMessage);
  static ListEventsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CalendarEvent> get events => $_getList(0);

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

class ListMyEventsRequest extends $pb.GeneratedMessage {
  factory ListMyEventsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListMyEventsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListMyEventsRequest._();

  factory ListMyEventsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyEventsRequest()..mergeFromBuffer(data, registry);
  factory ListMyEventsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyEventsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyEventsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListMyEventsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyEventsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyEventsRequest copyWith(void Function(ListMyEventsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyEventsRequest))
          as ListMyEventsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMyEventsRequest() / ListMyEventsRequest.new instead')
  static ListMyEventsRequest create() => ListMyEventsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyEventsRequest._();
  @$core.override
  ListMyEventsRequest createEmptyInstance() => ListMyEventsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyEventsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyEventsRequest>(
          ListMyEventsRequest.$_createMessage);
  static ListMyEventsRequest? _defaultInstance;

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

class ListMyEventsResponse extends $pb.GeneratedMessage {
  factory ListMyEventsResponse({
    $core.Iterable<CalendarEvent>? events,
    $0.PageInfo? page,
  }) {
    final result = ListMyEventsResponse._();
    if (events != null) result.events.addAll(events);
    if (page != null) result.page = page;
    return result;
  }

  ListMyEventsResponse._();

  factory ListMyEventsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyEventsResponse()..mergeFromBuffer(data, registry);
  factory ListMyEventsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyEventsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyEventsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListMyEventsResponse.$_createMessage)
    ..pPM<CalendarEvent>(1, _omitFieldNames ? '' : 'events',
        subBuilder: CalendarEvent.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyEventsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyEventsResponse copyWith(void Function(ListMyEventsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyEventsResponse))
          as ListMyEventsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyEventsResponse() / ListMyEventsResponse.new instead')
  static ListMyEventsResponse create() => ListMyEventsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyEventsResponse._();
  @$core.override
  ListMyEventsResponse createEmptyInstance() => ListMyEventsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyEventsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyEventsResponse>(
          ListMyEventsResponse.$_createMessage);
  static ListMyEventsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CalendarEvent> get events => $_getList(0);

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

class RsvpRequest extends $pb.GeneratedMessage {
  factory RsvpRequest({
    $core.String? eventId,
    RsvpAnswer? answer,
  }) {
    final result = RsvpRequest._();
    if (eventId != null) result.eventId = eventId;
    if (answer != null) result.answer = answer;
    return result;
  }

  RsvpRequest._();

  factory RsvpRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RsvpRequest()..mergeFromBuffer(data, registry);
  factory RsvpRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RsvpRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RsvpRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RsvpRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..aE<RsvpAnswer>(2, _omitFieldNames ? '' : 'answer',
        enumValues: RsvpAnswer.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RsvpRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RsvpRequest copyWith(void Function(RsvpRequest) updates) =>
      super.copyWith((message) => updates(message as RsvpRequest))
          as RsvpRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RsvpRequest() / RsvpRequest.new instead')
  static RsvpRequest create() => RsvpRequest._();
  static $pb.GeneratedMessage $_createMessage() => RsvpRequest._();
  @$core.override
  RsvpRequest createEmptyInstance() => RsvpRequest._();
  @$core.pragma('dart2js:noInline')
  static RsvpRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RsvpRequest>(
          RsvpRequest.$_createMessage);
  static RsvpRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);

  @$pb.TagNumber(2)
  RsvpAnswer get answer => $_getN(1);
  @$pb.TagNumber(2)
  set answer(RsvpAnswer value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAnswer() => $_has(1);
  @$pb.TagNumber(2)
  void clearAnswer() => $_clearField(2);
}

class RsvpResponse extends $pb.GeneratedMessage {
  factory RsvpResponse({
    CalendarEvent? event,
  }) {
    final result = RsvpResponse._();
    if (event != null) result.event = event;
    return result;
  }

  RsvpResponse._();

  factory RsvpResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RsvpResponse()..mergeFromBuffer(data, registry);
  factory RsvpResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RsvpResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RsvpResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: RsvpResponse.$_createMessage)
    ..aOM<CalendarEvent>(1, _omitFieldNames ? '' : 'event',
        subBuilder: CalendarEvent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RsvpResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RsvpResponse copyWith(void Function(RsvpResponse) updates) =>
      super.copyWith((message) => updates(message as RsvpResponse))
          as RsvpResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RsvpResponse() / RsvpResponse.new instead')
  static RsvpResponse create() => RsvpResponse._();
  static $pb.GeneratedMessage $_createMessage() => RsvpResponse._();
  @$core.override
  RsvpResponse createEmptyInstance() => RsvpResponse._();
  @$core.pragma('dart2js:noInline')
  static RsvpResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RsvpResponse>(
          RsvpResponse.$_createMessage);
  static RsvpResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CalendarEvent get event => $_getN(0);
  @$pb.TagNumber(1)
  set event(CalendarEvent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEvent() => $_has(0);
  @$pb.TagNumber(1)
  void clearEvent() => $_clearField(1);
  @$pb.TagNumber(1)
  CalendarEvent ensureEvent() => $_ensure(0);
}

class ListAttendeesRequest extends $pb.GeneratedMessage {
  factory ListAttendeesRequest({
    $core.String? eventId,
    AttendanceStatus? status,
    $core.bool? checkedInOnly,
    $0.PageRequest? page,
  }) {
    final result = ListAttendeesRequest._();
    if (eventId != null) result.eventId = eventId;
    if (status != null) result.status = status;
    if (checkedInOnly != null) result.checkedInOnly = checkedInOnly;
    if (page != null) result.page = page;
    return result;
  }

  ListAttendeesRequest._();

  factory ListAttendeesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAttendeesRequest()..mergeFromBuffer(data, registry);
  factory ListAttendeesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAttendeesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAttendeesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListAttendeesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..aE<AttendanceStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: AttendanceStatus.values)
    ..aOB(3, _omitFieldNames ? '' : 'checkedInOnly')
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAttendeesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAttendeesRequest copyWith(void Function(ListAttendeesRequest) updates) =>
      super.copyWith((message) => updates(message as ListAttendeesRequest))
          as ListAttendeesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAttendeesRequest() / ListAttendeesRequest.new instead')
  static ListAttendeesRequest create() => ListAttendeesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAttendeesRequest._();
  @$core.override
  ListAttendeesRequest createEmptyInstance() => ListAttendeesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAttendeesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAttendeesRequest>(
          ListAttendeesRequest.$_createMessage);
  static ListAttendeesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);

  /// Only this status; unspecified = going.
  @$pb.TagNumber(2)
  AttendanceStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(AttendanceStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  /// Only members who checked in (organiser and staff).
  @$pb.TagNumber(3)
  $core.bool get checkedInOnly => $_getBF(2);
  @$pb.TagNumber(3)
  set checkedInOnly($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCheckedInOnly() => $_has(2);
  @$pb.TagNumber(3)
  void clearCheckedInOnly() => $_clearField(3);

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

class ListAttendeesResponse extends $pb.GeneratedMessage {
  factory ListAttendeesResponse({
    $core.Iterable<Attendee>? attendees,
    $0.PageInfo? page,
  }) {
    final result = ListAttendeesResponse._();
    if (attendees != null) result.attendees.addAll(attendees);
    if (page != null) result.page = page;
    return result;
  }

  ListAttendeesResponse._();

  factory ListAttendeesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAttendeesResponse()..mergeFromBuffer(data, registry);
  factory ListAttendeesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAttendeesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAttendeesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListAttendeesResponse.$_createMessage)
    ..pPM<Attendee>(1, _omitFieldNames ? '' : 'attendees',
        subBuilder: Attendee.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAttendeesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAttendeesResponse copyWith(
          void Function(ListAttendeesResponse) updates) =>
      super.copyWith((message) => updates(message as ListAttendeesResponse))
          as ListAttendeesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAttendeesResponse() / ListAttendeesResponse.new instead')
  static ListAttendeesResponse create() => ListAttendeesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAttendeesResponse._();
  @$core.override
  ListAttendeesResponse createEmptyInstance() => ListAttendeesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAttendeesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAttendeesResponse>(
          ListAttendeesResponse.$_createMessage);
  static ListAttendeesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Attendee> get attendees => $_getList(0);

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

class GetCheckInCodeRequest extends $pb.GeneratedMessage {
  factory GetCheckInCodeRequest({
    $core.String? eventId,
  }) {
    final result = GetCheckInCodeRequest._();
    if (eventId != null) result.eventId = eventId;
    return result;
  }

  GetCheckInCodeRequest._();

  factory GetCheckInCodeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCheckInCodeRequest()..mergeFromBuffer(data, registry);
  factory GetCheckInCodeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCheckInCodeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCheckInCodeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetCheckInCodeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCheckInCodeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCheckInCodeRequest copyWith(
          void Function(GetCheckInCodeRequest) updates) =>
      super.copyWith((message) => updates(message as GetCheckInCodeRequest))
          as GetCheckInCodeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCheckInCodeRequest() / GetCheckInCodeRequest.new instead')
  static GetCheckInCodeRequest create() => GetCheckInCodeRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCheckInCodeRequest._();
  @$core.override
  GetCheckInCodeRequest createEmptyInstance() => GetCheckInCodeRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCheckInCodeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCheckInCodeRequest>(
          GetCheckInCodeRequest.$_createMessage);
  static GetCheckInCodeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);
}

class GetCheckInCodeResponse extends $pb.GeneratedMessage {
  factory GetCheckInCodeResponse({
    $core.String? code,
    $1.Timestamp? expiresAt,
  }) {
    final result = GetCheckInCodeResponse._();
    if (code != null) result.code = code;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  GetCheckInCodeResponse._();

  factory GetCheckInCodeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCheckInCodeResponse()..mergeFromBuffer(data, registry);
  factory GetCheckInCodeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCheckInCodeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCheckInCodeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: GetCheckInCodeResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCheckInCodeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCheckInCodeResponse copyWith(
          void Function(GetCheckInCodeResponse) updates) =>
      super.copyWith((message) => updates(message as GetCheckInCodeResponse))
          as GetCheckInCodeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCheckInCodeResponse() / GetCheckInCodeResponse.new instead')
  static GetCheckInCodeResponse create() => GetCheckInCodeResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCheckInCodeResponse._();
  @$core.override
  GetCheckInCodeResponse createEmptyInstance() => GetCheckInCodeResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCheckInCodeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCheckInCodeResponse>(
          GetCheckInCodeResponse.$_createMessage);
  static GetCheckInCodeResponse? _defaultInstance;

  /// 6 digits.
  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);

  /// When this code stops being shown; ask again then. (A code is accepted
  /// a little longer than it is shown.)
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
}

class CheckInRequest extends $pb.GeneratedMessage {
  factory CheckInRequest({
    $core.String? eventId,
    $core.String? code,
  }) {
    final result = CheckInRequest._();
    if (eventId != null) result.eventId = eventId;
    if (code != null) result.code = code;
    return result;
  }

  CheckInRequest._();

  factory CheckInRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInRequest()..mergeFromBuffer(data, registry);
  factory CheckInRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckInRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CheckInRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..aOS(2, _omitFieldNames ? '' : 'code')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInRequest copyWith(void Function(CheckInRequest) updates) =>
      super.copyWith((message) => updates(message as CheckInRequest))
          as CheckInRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheckInRequest() / CheckInRequest.new instead')
  static CheckInRequest create() => CheckInRequest._();
  static $pb.GeneratedMessage $_createMessage() => CheckInRequest._();
  @$core.override
  CheckInRequest createEmptyInstance() => CheckInRequest._();
  @$core.pragma('dart2js:noInline')
  static CheckInRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CheckInRequest>(
          CheckInRequest.$_createMessage);
  static CheckInRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get code => $_getSZ(1);
  @$pb.TagNumber(2)
  set code($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCode() => $_has(1);
  @$pb.TagNumber(2)
  void clearCode() => $_clearField(2);
}

class CheckInResponse extends $pb.GeneratedMessage {
  factory CheckInResponse({
    CalendarEvent? event,
  }) {
    final result = CheckInResponse._();
    if (event != null) result.event = event;
    return result;
  }

  CheckInResponse._();

  factory CheckInResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInResponse()..mergeFromBuffer(data, registry);
  factory CheckInResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckInResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CheckInResponse.$_createMessage)
    ..aOM<CalendarEvent>(1, _omitFieldNames ? '' : 'event',
        subBuilder: CalendarEvent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInResponse copyWith(void Function(CheckInResponse) updates) =>
      super.copyWith((message) => updates(message as CheckInResponse))
          as CheckInResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheckInResponse() / CheckInResponse.new instead')
  static CheckInResponse create() => CheckInResponse._();
  static $pb.GeneratedMessage $_createMessage() => CheckInResponse._();
  @$core.override
  CheckInResponse createEmptyInstance() => CheckInResponse._();
  @$core.pragma('dart2js:noInline')
  static CheckInResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CheckInResponse>(
          CheckInResponse.$_createMessage);
  static CheckInResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CalendarEvent get event => $_getN(0);
  @$pb.TagNumber(1)
  set event(CalendarEvent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEvent() => $_has(0);
  @$pb.TagNumber(1)
  void clearEvent() => $_clearField(1);
  @$pb.TagNumber(1)
  CalendarEvent ensureEvent() => $_ensure(0);
}

class CheckInAttendeeRequest extends $pb.GeneratedMessage {
  factory CheckInAttendeeRequest({
    $core.String? eventId,
    $core.String? userId,
  }) {
    final result = CheckInAttendeeRequest._();
    if (eventId != null) result.eventId = eventId;
    if (userId != null) result.userId = userId;
    return result;
  }

  CheckInAttendeeRequest._();

  factory CheckInAttendeeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInAttendeeRequest()..mergeFromBuffer(data, registry);
  factory CheckInAttendeeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInAttendeeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckInAttendeeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CheckInAttendeeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'eventId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInAttendeeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInAttendeeRequest copyWith(
          void Function(CheckInAttendeeRequest) updates) =>
      super.copyWith((message) => updates(message as CheckInAttendeeRequest))
          as CheckInAttendeeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CheckInAttendeeRequest() / CheckInAttendeeRequest.new instead')
  static CheckInAttendeeRequest create() => CheckInAttendeeRequest._();
  static $pb.GeneratedMessage $_createMessage() => CheckInAttendeeRequest._();
  @$core.override
  CheckInAttendeeRequest createEmptyInstance() => CheckInAttendeeRequest._();
  @$core.pragma('dart2js:noInline')
  static CheckInAttendeeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckInAttendeeRequest>(
          CheckInAttendeeRequest.$_createMessage);
  static CheckInAttendeeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get eventId => $_getSZ(0);
  @$pb.TagNumber(1)
  set eventId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasEventId() => $_has(0);
  @$pb.TagNumber(1)
  void clearEventId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class CheckInAttendeeResponse extends $pb.GeneratedMessage {
  factory CheckInAttendeeResponse({
    Attendee? attendee,
  }) {
    final result = CheckInAttendeeResponse._();
    if (attendee != null) result.attendee = attendee;
    return result;
  }

  CheckInAttendeeResponse._();

  factory CheckInAttendeeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInAttendeeResponse()..mergeFromBuffer(data, registry);
  factory CheckInAttendeeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInAttendeeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckInAttendeeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CheckInAttendeeResponse.$_createMessage)
    ..aOM<Attendee>(1, _omitFieldNames ? '' : 'attendee',
        subBuilder: Attendee.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInAttendeeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInAttendeeResponse copyWith(
          void Function(CheckInAttendeeResponse) updates) =>
      super.copyWith((message) => updates(message as CheckInAttendeeResponse))
          as CheckInAttendeeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CheckInAttendeeResponse() / CheckInAttendeeResponse.new instead')
  static CheckInAttendeeResponse create() => CheckInAttendeeResponse._();
  static $pb.GeneratedMessage $_createMessage() => CheckInAttendeeResponse._();
  @$core.override
  CheckInAttendeeResponse createEmptyInstance() => CheckInAttendeeResponse._();
  @$core.pragma('dart2js:noInline')
  static CheckInAttendeeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckInAttendeeResponse>(
          CheckInAttendeeResponse.$_createMessage);
  static CheckInAttendeeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Attendee get attendee => $_getN(0);
  @$pb.TagNumber(1)
  set attendee(Attendee value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAttendee() => $_has(0);
  @$pb.TagNumber(1)
  void clearAttendee() => $_clearField(1);
  @$pb.TagNumber(1)
  Attendee ensureAttendee() => $_ensure(0);
}

class ListDirectoryRequest extends $pb.GeneratedMessage {
  factory ListDirectoryRequest({
    CommunityCategory? category,
    $core.String? tag,
    $core.String? language,
    $core.String? query,
    DirectorySort? sort,
    $0.PageRequest? page,
  }) {
    final result = ListDirectoryRequest._();
    if (category != null) result.category = category;
    if (tag != null) result.tag = tag;
    if (language != null) result.language = language;
    if (query != null) result.query = query;
    if (sort != null) result.sort = sort;
    if (page != null) result.page = page;
    return result;
  }

  ListDirectoryRequest._();

  factory ListDirectoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDirectoryRequest()..mergeFromBuffer(data, registry);
  factory ListDirectoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDirectoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDirectoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListDirectoryRequest.$_createMessage)
    ..aE<CommunityCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: CommunityCategory.values)
    ..aOS(2, _omitFieldNames ? '' : 'tag')
    ..aOS(3, _omitFieldNames ? '' : 'language')
    ..aOS(4, _omitFieldNames ? '' : 'query')
    ..aE<DirectorySort>(5, _omitFieldNames ? '' : 'sort',
        enumValues: DirectorySort.values)
    ..aOM<$0.PageRequest>(6, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDirectoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDirectoryRequest copyWith(void Function(ListDirectoryRequest) updates) =>
      super.copyWith((message) => updates(message as ListDirectoryRequest))
          as ListDirectoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListDirectoryRequest() / ListDirectoryRequest.new instead')
  static ListDirectoryRequest create() => ListDirectoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListDirectoryRequest._();
  @$core.override
  ListDirectoryRequest createEmptyInstance() => ListDirectoryRequest._();
  @$core.pragma('dart2js:noInline')
  static ListDirectoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDirectoryRequest>(
          ListDirectoryRequest.$_createMessage);
  static ListDirectoryRequest? _defaultInstance;

  /// Unspecified = every category.
  @$pb.TagNumber(1)
  CommunityCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category(CommunityCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  /// Only communities carrying this tag.
  @$pb.TagNumber(2)
  $core.String get tag => $_getSZ(1);
  @$pb.TagNumber(2)
  set tag($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTag() => $_has(1);
  @$pb.TagNumber(2)
  void clearTag() => $_clearField(2);

  /// Only communities in this language (locale tag).
  @$pb.TagNumber(3)
  $core.String get language => $_getSZ(2);
  @$pb.TagNumber(3)
  set language($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLanguage() => $_has(2);
  @$pb.TagNumber(3)
  void clearLanguage() => $_clearField(3);

  /// Matches names, handles and descriptions; at most 64 characters.
  @$pb.TagNumber(4)
  $core.String get query => $_getSZ(3);
  @$pb.TagNumber(4)
  set query($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasQuery() => $_has(3);
  @$pb.TagNumber(4)
  void clearQuery() => $_clearField(4);

  @$pb.TagNumber(5)
  DirectorySort get sort => $_getN(4);
  @$pb.TagNumber(5)
  set sort(DirectorySort value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSort() => $_has(4);
  @$pb.TagNumber(5)
  void clearSort() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.PageRequest get page => $_getN(5);
  @$pb.TagNumber(6)
  set page($0.PageRequest value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPage() => $_has(5);
  @$pb.TagNumber(6)
  void clearPage() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.PageRequest ensurePage() => $_ensure(5);
}

class ListDirectoryResponse extends $pb.GeneratedMessage {
  factory ListDirectoryResponse({
    $core.Iterable<Community>? communities,
    $0.PageInfo? page,
  }) {
    final result = ListDirectoryResponse._();
    if (communities != null) result.communities.addAll(communities);
    if (page != null) result.page = page;
    return result;
  }

  ListDirectoryResponse._();

  factory ListDirectoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDirectoryResponse()..mergeFromBuffer(data, registry);
  factory ListDirectoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDirectoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDirectoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListDirectoryResponse.$_createMessage)
    ..pPM<Community>(1, _omitFieldNames ? '' : 'communities',
        subBuilder: Community.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDirectoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDirectoryResponse copyWith(
          void Function(ListDirectoryResponse) updates) =>
      super.copyWith((message) => updates(message as ListDirectoryResponse))
          as ListDirectoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListDirectoryResponse() / ListDirectoryResponse.new instead')
  static ListDirectoryResponse create() => ListDirectoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListDirectoryResponse._();
  @$core.override
  ListDirectoryResponse createEmptyInstance() => ListDirectoryResponse._();
  @$core.pragma('dart2js:noInline')
  static ListDirectoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDirectoryResponse>(
          ListDirectoryResponse.$_createMessage);
  static ListDirectoryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Community> get communities => $_getList(0);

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

class ListTrendingRequest extends $pb.GeneratedMessage {
  factory ListTrendingRequest({
    CommunityCategory? category,
    $core.int? limit,
  }) {
    final result = ListTrendingRequest._();
    if (category != null) result.category = category;
    if (limit != null) result.limit = limit;
    return result;
  }

  ListTrendingRequest._();

  factory ListTrendingRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingRequest()..mergeFromBuffer(data, registry);
  factory ListTrendingRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTrendingRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListTrendingRequest.$_createMessage)
    ..aE<CommunityCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: CommunityCategory.values)
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingRequest copyWith(void Function(ListTrendingRequest) updates) =>
      super.copyWith((message) => updates(message as ListTrendingRequest))
          as ListTrendingRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListTrendingRequest() / ListTrendingRequest.new instead')
  static ListTrendingRequest create() => ListTrendingRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListTrendingRequest._();
  @$core.override
  ListTrendingRequest createEmptyInstance() => ListTrendingRequest._();
  @$core.pragma('dart2js:noInline')
  static ListTrendingRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTrendingRequest>(
          ListTrendingRequest.$_createMessage);
  static ListTrendingRequest? _defaultInstance;

  @$pb.TagNumber(1)
  CommunityCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category(CommunityCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  /// At most 50; 0 = 20.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class ListTrendingResponse extends $pb.GeneratedMessage {
  factory ListTrendingResponse({
    $core.Iterable<Community>? communities,
  }) {
    final result = ListTrendingResponse._();
    if (communities != null) result.communities.addAll(communities);
    return result;
  }

  ListTrendingResponse._();

  factory ListTrendingResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingResponse()..mergeFromBuffer(data, registry);
  factory ListTrendingResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTrendingResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTrendingResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListTrendingResponse.$_createMessage)
    ..pPM<Community>(1, _omitFieldNames ? '' : 'communities',
        subBuilder: Community.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTrendingResponse copyWith(void Function(ListTrendingResponse) updates) =>
      super.copyWith((message) => updates(message as ListTrendingResponse))
          as ListTrendingResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListTrendingResponse() / ListTrendingResponse.new instead')
  static ListTrendingResponse create() => ListTrendingResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListTrendingResponse._();
  @$core.override
  ListTrendingResponse createEmptyInstance() => ListTrendingResponse._();
  @$core.pragma('dart2js:noInline')
  static ListTrendingResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTrendingResponse>(
          ListTrendingResponse.$_createMessage);
  static ListTrendingResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Community> get communities => $_getList(0);
}

/// A community some of the caller's friends are in.
class FriendsCommunity extends $pb.GeneratedMessage {
  factory FriendsCommunity({
    Community? community,
    $core.Iterable<$0.UserSummary>? friends,
    $core.int? friendCount,
  }) {
    final result = FriendsCommunity._();
    if (community != null) result.community = community;
    if (friends != null) result.friends.addAll(friends);
    if (friendCount != null) result.friendCount = friendCount;
    return result;
  }

  FriendsCommunity._();

  factory FriendsCommunity.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendsCommunity()..mergeFromBuffer(data, registry);
  factory FriendsCommunity.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendsCommunity()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FriendsCommunity',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: FriendsCommunity.$_createMessage)
    ..aOM<Community>(1, _omitFieldNames ? '' : 'community',
        subBuilder: Community.$_createMessage)
    ..pPM<$0.UserSummary>(2, _omitFieldNames ? '' : 'friends',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'friendCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendsCommunity clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendsCommunity copyWith(void Function(FriendsCommunity) updates) =>
      super.copyWith((message) => updates(message as FriendsCommunity))
          as FriendsCommunity;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FriendsCommunity() / FriendsCommunity.new instead')
  static FriendsCommunity create() => FriendsCommunity._();
  static $pb.GeneratedMessage $_createMessage() => FriendsCommunity._();
  @$core.override
  FriendsCommunity createEmptyInstance() => FriendsCommunity._();
  @$core.pragma('dart2js:noInline')
  static FriendsCommunity getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FriendsCommunity>(
          FriendsCommunity.$_createMessage);
  static FriendsCommunity? _defaultInstance;

  @$pb.TagNumber(1)
  Community get community => $_getN(0);
  @$pb.TagNumber(1)
  set community(Community value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunity() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunity() => $_clearField(1);
  @$pb.TagNumber(1)
  Community ensureCommunity() => $_ensure(0);

  /// Up to 3 of the friends who are members.
  @$pb.TagNumber(2)
  $pb.PbList<$0.UserSummary> get friends => $_getList(1);

  @$pb.TagNumber(3)
  $core.int get friendCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set friendCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFriendCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearFriendCount() => $_clearField(3);
}

class ListFriendsCommunitiesRequest extends $pb.GeneratedMessage {
  factory ListFriendsCommunitiesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFriendsCommunitiesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFriendsCommunitiesRequest._();

  factory ListFriendsCommunitiesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsCommunitiesRequest()..mergeFromBuffer(data, registry);
  factory ListFriendsCommunitiesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsCommunitiesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendsCommunitiesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListFriendsCommunitiesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsCommunitiesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsCommunitiesRequest copyWith(
          void Function(ListFriendsCommunitiesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendsCommunitiesRequest))
          as ListFriendsCommunitiesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendsCommunitiesRequest() / ListFriendsCommunitiesRequest.new instead')
  static ListFriendsCommunitiesRequest create() =>
      ListFriendsCommunitiesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendsCommunitiesRequest._();
  @$core.override
  ListFriendsCommunitiesRequest createEmptyInstance() =>
      ListFriendsCommunitiesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendsCommunitiesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendsCommunitiesRequest>(
          ListFriendsCommunitiesRequest.$_createMessage);
  static ListFriendsCommunitiesRequest? _defaultInstance;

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

class ListFriendsCommunitiesResponse extends $pb.GeneratedMessage {
  factory ListFriendsCommunitiesResponse({
    $core.Iterable<FriendsCommunity>? communities,
    $0.PageInfo? page,
  }) {
    final result = ListFriendsCommunitiesResponse._();
    if (communities != null) result.communities.addAll(communities);
    if (page != null) result.page = page;
    return result;
  }

  ListFriendsCommunitiesResponse._();

  factory ListFriendsCommunitiesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsCommunitiesResponse()..mergeFromBuffer(data, registry);
  factory ListFriendsCommunitiesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendsCommunitiesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendsCommunitiesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListFriendsCommunitiesResponse.$_createMessage)
    ..pPM<FriendsCommunity>(1, _omitFieldNames ? '' : 'communities',
        subBuilder: FriendsCommunity.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsCommunitiesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendsCommunitiesResponse copyWith(
          void Function(ListFriendsCommunitiesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendsCommunitiesResponse))
          as ListFriendsCommunitiesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendsCommunitiesResponse() / ListFriendsCommunitiesResponse.new instead')
  static ListFriendsCommunitiesResponse create() =>
      ListFriendsCommunitiesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendsCommunitiesResponse._();
  @$core.override
  ListFriendsCommunitiesResponse createEmptyInstance() =>
      ListFriendsCommunitiesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendsCommunitiesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendsCommunitiesResponse>(
          ListFriendsCommunitiesResponse.$_createMessage);
  static ListFriendsCommunitiesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FriendsCommunity> get communities => $_getList(0);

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

class ListSchoolCommunitiesRequest extends $pb.GeneratedMessage {
  factory ListSchoolCommunitiesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListSchoolCommunitiesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSchoolCommunitiesRequest._();

  factory ListSchoolCommunitiesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSchoolCommunitiesRequest()..mergeFromBuffer(data, registry);
  factory ListSchoolCommunitiesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSchoolCommunitiesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSchoolCommunitiesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListSchoolCommunitiesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSchoolCommunitiesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSchoolCommunitiesRequest copyWith(
          void Function(ListSchoolCommunitiesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListSchoolCommunitiesRequest))
          as ListSchoolCommunitiesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSchoolCommunitiesRequest() / ListSchoolCommunitiesRequest.new instead')
  static ListSchoolCommunitiesRequest create() =>
      ListSchoolCommunitiesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSchoolCommunitiesRequest._();
  @$core.override
  ListSchoolCommunitiesRequest createEmptyInstance() =>
      ListSchoolCommunitiesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSchoolCommunitiesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSchoolCommunitiesRequest>(
          ListSchoolCommunitiesRequest.$_createMessage);
  static ListSchoolCommunitiesRequest? _defaultInstance;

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

class ListSchoolCommunitiesResponse extends $pb.GeneratedMessage {
  factory ListSchoolCommunitiesResponse({
    $core.Iterable<Community>? communities,
    $0.PageInfo? page,
    $core.String? schoolName,
  }) {
    final result = ListSchoolCommunitiesResponse._();
    if (communities != null) result.communities.addAll(communities);
    if (page != null) result.page = page;
    if (schoolName != null) result.schoolName = schoolName;
    return result;
  }

  ListSchoolCommunitiesResponse._();

  factory ListSchoolCommunitiesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSchoolCommunitiesResponse()..mergeFromBuffer(data, registry);
  factory ListSchoolCommunitiesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSchoolCommunitiesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSchoolCommunitiesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListSchoolCommunitiesResponse.$_createMessage)
    ..pPM<Community>(1, _omitFieldNames ? '' : 'communities',
        subBuilder: Community.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'schoolName')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSchoolCommunitiesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSchoolCommunitiesResponse copyWith(
          void Function(ListSchoolCommunitiesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListSchoolCommunitiesResponse))
          as ListSchoolCommunitiesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSchoolCommunitiesResponse() / ListSchoolCommunitiesResponse.new instead')
  static ListSchoolCommunitiesResponse create() =>
      ListSchoolCommunitiesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSchoolCommunitiesResponse._();
  @$core.override
  ListSchoolCommunitiesResponse createEmptyInstance() =>
      ListSchoolCommunitiesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSchoolCommunitiesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSchoolCommunitiesResponse>(
          ListSchoolCommunitiesResponse.$_createMessage);
  static ListSchoolCommunitiesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Community> get communities => $_getList(0);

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

  /// The school the list is for; empty when the caller set none.
  @$pb.TagNumber(3)
  $core.String get schoolName => $_getSZ(2);
  @$pb.TagNumber(3)
  set schoolName($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSchoolName() => $_has(2);
  @$pb.TagNumber(3)
  void clearSchoolName() => $_clearField(3);
}

class ListPopularTagsRequest extends $pb.GeneratedMessage {
  factory ListPopularTagsRequest({
    CommunityCategory? category,
    $core.int? limit,
  }) {
    final result = ListPopularTagsRequest._();
    if (category != null) result.category = category;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ListPopularTagsRequest.$_createMessage)
    ..aE<CommunityCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: CommunityCategory.values)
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

  @$pb.TagNumber(1)
  CommunityCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category(CommunityCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  /// At most 100; 0 = 30.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class TagCount extends $pb.GeneratedMessage {
  factory TagCount({
    $core.String? tag,
    $core.int? communityCount,
  }) {
    final result = TagCount._();
    if (tag != null) result.tag = tag;
    if (communityCount != null) result.communityCount = communityCount;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: TagCount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tag')
    ..aI(2, _omitFieldNames ? '' : 'communityCount')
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

  @$pb.TagNumber(2)
  $core.int get communityCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set communityCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCommunityCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCommunityCount() => $_clearField(2);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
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

enum CommunityEvent_Event {
  threadCreated,
  threadUpdated,
  threadRemoved,
  replyCreated,
  replyUpdated,
  replyRemoved,
  threadCountsChanged,
  channelsChanged,
  calendarEventChanged,
  communityChanged,
  membershipChanged,
  staffQueueChanged,
  authorRevealed,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
///
/// Board and calendar events travel on the topic `community:<community id>`,
/// which members may follow (anyone, for a public community). Membership and
/// staff events go straight to the users concerned.
///
/// Posts on the topic carry no viewer state. A post or a calendar event is
/// left out of its push (only the IDs are sent) and must be fetched with
/// GetThread / GetReply / GetEvent, which check who is asking:
/// - always in a community that is not public — the topic is checked when it
///   is followed, so someone removed afterwards may still be listening;
/// - in a public community, when the post's author has a block with anyone.
/// Hidden posts never appear on the topic.
class CommunityEvent extends $pb.GeneratedMessage {
  factory CommunityEvent({
    ThreadCreated? threadCreated,
    ThreadUpdated? threadUpdated,
    ThreadRemoved? threadRemoved,
    ReplyCreated? replyCreated,
    ReplyUpdated? replyUpdated,
    ReplyRemoved? replyRemoved,
    ThreadCountsChanged? threadCountsChanged,
    ChannelsChanged? channelsChanged,
    CalendarEventChanged? calendarEventChanged,
    CommunityChanged? communityChanged,
    MembershipChanged? membershipChanged,
    StaffQueueChanged? staffQueueChanged,
    AuthorRevealed? authorRevealed,
  }) {
    final result = CommunityEvent._();
    if (threadCreated != null) result.threadCreated = threadCreated;
    if (threadUpdated != null) result.threadUpdated = threadUpdated;
    if (threadRemoved != null) result.threadRemoved = threadRemoved;
    if (replyCreated != null) result.replyCreated = replyCreated;
    if (replyUpdated != null) result.replyUpdated = replyUpdated;
    if (replyRemoved != null) result.replyRemoved = replyRemoved;
    if (threadCountsChanged != null)
      result.threadCountsChanged = threadCountsChanged;
    if (channelsChanged != null) result.channelsChanged = channelsChanged;
    if (calendarEventChanged != null)
      result.calendarEventChanged = calendarEventChanged;
    if (communityChanged != null) result.communityChanged = communityChanged;
    if (membershipChanged != null) result.membershipChanged = membershipChanged;
    if (staffQueueChanged != null) result.staffQueueChanged = staffQueueChanged;
    if (authorRevealed != null) result.authorRevealed = authorRevealed;
    return result;
  }

  CommunityEvent._();

  factory CommunityEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommunityEvent()..mergeFromBuffer(data, registry);
  factory CommunityEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommunityEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, CommunityEvent_Event>
      _CommunityEvent_EventByTag = {
    1: CommunityEvent_Event.threadCreated,
    2: CommunityEvent_Event.threadUpdated,
    3: CommunityEvent_Event.threadRemoved,
    4: CommunityEvent_Event.replyCreated,
    5: CommunityEvent_Event.replyUpdated,
    6: CommunityEvent_Event.replyRemoved,
    7: CommunityEvent_Event.threadCountsChanged,
    8: CommunityEvent_Event.channelsChanged,
    9: CommunityEvent_Event.calendarEventChanged,
    10: CommunityEvent_Event.communityChanged,
    11: CommunityEvent_Event.membershipChanged,
    12: CommunityEvent_Event.staffQueueChanged,
    13: CommunityEvent_Event.authorRevealed,
    0: CommunityEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommunityEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CommunityEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
    ..aOM<ThreadCreated>(1, _omitFieldNames ? '' : 'threadCreated',
        subBuilder: ThreadCreated.$_createMessage)
    ..aOM<ThreadUpdated>(2, _omitFieldNames ? '' : 'threadUpdated',
        subBuilder: ThreadUpdated.$_createMessage)
    ..aOM<ThreadRemoved>(3, _omitFieldNames ? '' : 'threadRemoved',
        subBuilder: ThreadRemoved.$_createMessage)
    ..aOM<ReplyCreated>(4, _omitFieldNames ? '' : 'replyCreated',
        subBuilder: ReplyCreated.$_createMessage)
    ..aOM<ReplyUpdated>(5, _omitFieldNames ? '' : 'replyUpdated',
        subBuilder: ReplyUpdated.$_createMessage)
    ..aOM<ReplyRemoved>(6, _omitFieldNames ? '' : 'replyRemoved',
        subBuilder: ReplyRemoved.$_createMessage)
    ..aOM<ThreadCountsChanged>(7, _omitFieldNames ? '' : 'threadCountsChanged',
        subBuilder: ThreadCountsChanged.$_createMessage)
    ..aOM<ChannelsChanged>(8, _omitFieldNames ? '' : 'channelsChanged',
        subBuilder: ChannelsChanged.$_createMessage)
    ..aOM<CalendarEventChanged>(
        9, _omitFieldNames ? '' : 'calendarEventChanged',
        subBuilder: CalendarEventChanged.$_createMessage)
    ..aOM<CommunityChanged>(10, _omitFieldNames ? '' : 'communityChanged',
        subBuilder: CommunityChanged.$_createMessage)
    ..aOM<MembershipChanged>(11, _omitFieldNames ? '' : 'membershipChanged',
        subBuilder: MembershipChanged.$_createMessage)
    ..aOM<StaffQueueChanged>(12, _omitFieldNames ? '' : 'staffQueueChanged',
        subBuilder: StaffQueueChanged.$_createMessage)
    ..aOM<AuthorRevealed>(13, _omitFieldNames ? '' : 'authorRevealed',
        subBuilder: AuthorRevealed.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommunityEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommunityEvent copyWith(void Function(CommunityEvent) updates) =>
      super.copyWith((message) => updates(message as CommunityEvent))
          as CommunityEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommunityEvent() / CommunityEvent.new instead')
  static CommunityEvent create() => CommunityEvent._();
  static $pb.GeneratedMessage $_createMessage() => CommunityEvent._();
  @$core.override
  CommunityEvent createEmptyInstance() => CommunityEvent._();
  @$core.pragma('dart2js:noInline')
  static CommunityEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommunityEvent>(
          CommunityEvent.$_createMessage);
  static CommunityEvent? _defaultInstance;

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
  @$pb.TagNumber(13)
  CommunityEvent_Event whichEvent() =>
      _CommunityEvent_EventByTag[$_whichOneof(0)]!;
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
  @$pb.TagNumber(13)
  void clearEvent() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  ThreadCreated get threadCreated => $_getN(0);
  @$pb.TagNumber(1)
  set threadCreated(ThreadCreated value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasThreadCreated() => $_has(0);
  @$pb.TagNumber(1)
  void clearThreadCreated() => $_clearField(1);
  @$pb.TagNumber(1)
  ThreadCreated ensureThreadCreated() => $_ensure(0);

  @$pb.TagNumber(2)
  ThreadUpdated get threadUpdated => $_getN(1);
  @$pb.TagNumber(2)
  set threadUpdated(ThreadUpdated value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasThreadUpdated() => $_has(1);
  @$pb.TagNumber(2)
  void clearThreadUpdated() => $_clearField(2);
  @$pb.TagNumber(2)
  ThreadUpdated ensureThreadUpdated() => $_ensure(1);

  @$pb.TagNumber(3)
  ThreadRemoved get threadRemoved => $_getN(2);
  @$pb.TagNumber(3)
  set threadRemoved(ThreadRemoved value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasThreadRemoved() => $_has(2);
  @$pb.TagNumber(3)
  void clearThreadRemoved() => $_clearField(3);
  @$pb.TagNumber(3)
  ThreadRemoved ensureThreadRemoved() => $_ensure(2);

  @$pb.TagNumber(4)
  ReplyCreated get replyCreated => $_getN(3);
  @$pb.TagNumber(4)
  set replyCreated(ReplyCreated value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasReplyCreated() => $_has(3);
  @$pb.TagNumber(4)
  void clearReplyCreated() => $_clearField(4);
  @$pb.TagNumber(4)
  ReplyCreated ensureReplyCreated() => $_ensure(3);

  @$pb.TagNumber(5)
  ReplyUpdated get replyUpdated => $_getN(4);
  @$pb.TagNumber(5)
  set replyUpdated(ReplyUpdated value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasReplyUpdated() => $_has(4);
  @$pb.TagNumber(5)
  void clearReplyUpdated() => $_clearField(5);
  @$pb.TagNumber(5)
  ReplyUpdated ensureReplyUpdated() => $_ensure(4);

  @$pb.TagNumber(6)
  ReplyRemoved get replyRemoved => $_getN(5);
  @$pb.TagNumber(6)
  set replyRemoved(ReplyRemoved value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasReplyRemoved() => $_has(5);
  @$pb.TagNumber(6)
  void clearReplyRemoved() => $_clearField(6);
  @$pb.TagNumber(6)
  ReplyRemoved ensureReplyRemoved() => $_ensure(5);

  @$pb.TagNumber(7)
  ThreadCountsChanged get threadCountsChanged => $_getN(6);
  @$pb.TagNumber(7)
  set threadCountsChanged(ThreadCountsChanged value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasThreadCountsChanged() => $_has(6);
  @$pb.TagNumber(7)
  void clearThreadCountsChanged() => $_clearField(7);
  @$pb.TagNumber(7)
  ThreadCountsChanged ensureThreadCountsChanged() => $_ensure(6);

  @$pb.TagNumber(8)
  ChannelsChanged get channelsChanged => $_getN(7);
  @$pb.TagNumber(8)
  set channelsChanged(ChannelsChanged value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasChannelsChanged() => $_has(7);
  @$pb.TagNumber(8)
  void clearChannelsChanged() => $_clearField(8);
  @$pb.TagNumber(8)
  ChannelsChanged ensureChannelsChanged() => $_ensure(7);

  @$pb.TagNumber(9)
  CalendarEventChanged get calendarEventChanged => $_getN(8);
  @$pb.TagNumber(9)
  set calendarEventChanged(CalendarEventChanged value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCalendarEventChanged() => $_has(8);
  @$pb.TagNumber(9)
  void clearCalendarEventChanged() => $_clearField(9);
  @$pb.TagNumber(9)
  CalendarEventChanged ensureCalendarEventChanged() => $_ensure(8);

  @$pb.TagNumber(10)
  CommunityChanged get communityChanged => $_getN(9);
  @$pb.TagNumber(10)
  set communityChanged(CommunityChanged value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasCommunityChanged() => $_has(9);
  @$pb.TagNumber(10)
  void clearCommunityChanged() => $_clearField(10);
  @$pb.TagNumber(10)
  CommunityChanged ensureCommunityChanged() => $_ensure(9);

  @$pb.TagNumber(11)
  MembershipChanged get membershipChanged => $_getN(10);
  @$pb.TagNumber(11)
  set membershipChanged(MembershipChanged value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasMembershipChanged() => $_has(10);
  @$pb.TagNumber(11)
  void clearMembershipChanged() => $_clearField(11);
  @$pb.TagNumber(11)
  MembershipChanged ensureMembershipChanged() => $_ensure(10);

  @$pb.TagNumber(12)
  StaffQueueChanged get staffQueueChanged => $_getN(11);
  @$pb.TagNumber(12)
  set staffQueueChanged(StaffQueueChanged value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasStaffQueueChanged() => $_has(11);
  @$pb.TagNumber(12)
  void clearStaffQueueChanged() => $_clearField(12);
  @$pb.TagNumber(12)
  StaffQueueChanged ensureStaffQueueChanged() => $_ensure(11);

  @$pb.TagNumber(13)
  AuthorRevealed get authorRevealed => $_getN(12);
  @$pb.TagNumber(13)
  set authorRevealed(AuthorRevealed value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasAuthorRevealed() => $_has(12);
  @$pb.TagNumber(13)
  void clearAuthorRevealed() => $_clearField(13);
  @$pb.TagNumber(13)
  AuthorRevealed ensureAuthorRevealed() => $_ensure(12);
}

/// A thread entered public view: posted, or restored after review.
class ThreadCreated extends $pb.GeneratedMessage {
  factory ThreadCreated({
    $core.String? communityId,
    $core.String? channelId,
    $core.String? threadId,
    Thread? thread,
  }) {
    final result = ThreadCreated._();
    if (communityId != null) result.communityId = communityId;
    if (channelId != null) result.channelId = channelId;
    if (threadId != null) result.threadId = threadId;
    if (thread != null) result.thread = thread;
    return result;
  }

  ThreadCreated._();

  factory ThreadCreated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadCreated()..mergeFromBuffer(data, registry);
  factory ThreadCreated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadCreated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ThreadCreated',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ThreadCreated.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'channelId')
    ..aOS(3, _omitFieldNames ? '' : 'threadId')
    ..aOM<Thread>(4, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadCreated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadCreated copyWith(void Function(ThreadCreated) updates) =>
      super.copyWith((message) => updates(message as ThreadCreated))
          as ThreadCreated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ThreadCreated() / ThreadCreated.new instead')
  static ThreadCreated create() => ThreadCreated._();
  static $pb.GeneratedMessage $_createMessage() => ThreadCreated._();
  @$core.override
  ThreadCreated createEmptyInstance() => ThreadCreated._();
  @$core.pragma('dart2js:noInline')
  static ThreadCreated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ThreadCreated>(
          ThreadCreated.$_createMessage);
  static ThreadCreated? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get channelId => $_getSZ(1);
  @$pb.TagNumber(2)
  set channelId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasChannelId() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannelId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get threadId => $_getSZ(2);
  @$pb.TagNumber(3)
  set threadId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasThreadId() => $_has(2);
  @$pb.TagNumber(3)
  void clearThreadId() => $_clearField(3);

  /// Unset when the thread must be fetched (see CommunityEvent).
  @$pb.TagNumber(4)
  Thread get thread => $_getN(3);
  @$pb.TagNumber(4)
  set thread(Thread value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasThread() => $_has(3);
  @$pb.TagNumber(4)
  void clearThread() => $_clearField(4);
  @$pb.TagNumber(4)
  Thread ensureThread() => $_ensure(3);
}

/// A thread was edited, pinned, locked, marked as an announcement, or its
/// poll changed.
class ThreadUpdated extends $pb.GeneratedMessage {
  factory ThreadUpdated({
    $core.String? communityId,
    $core.String? threadId,
    Thread? thread,
  }) {
    final result = ThreadUpdated._();
    if (communityId != null) result.communityId = communityId;
    if (threadId != null) result.threadId = threadId;
    if (thread != null) result.thread = thread;
    return result;
  }

  ThreadUpdated._();

  factory ThreadUpdated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadUpdated()..mergeFromBuffer(data, registry);
  factory ThreadUpdated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadUpdated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ThreadUpdated',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ThreadUpdated.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'threadId')
    ..aOM<Thread>(3, _omitFieldNames ? '' : 'thread',
        subBuilder: Thread.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadUpdated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadUpdated copyWith(void Function(ThreadUpdated) updates) =>
      super.copyWith((message) => updates(message as ThreadUpdated))
          as ThreadUpdated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ThreadUpdated() / ThreadUpdated.new instead')
  static ThreadUpdated create() => ThreadUpdated._();
  static $pb.GeneratedMessage $_createMessage() => ThreadUpdated._();
  @$core.override
  ThreadUpdated createEmptyInstance() => ThreadUpdated._();
  @$core.pragma('dart2js:noInline')
  static ThreadUpdated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ThreadUpdated>(
          ThreadUpdated.$_createMessage);
  static ThreadUpdated? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get threadId => $_getSZ(1);
  @$pb.TagNumber(2)
  set threadId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasThreadId() => $_has(1);
  @$pb.TagNumber(2)
  void clearThreadId() => $_clearField(2);

  @$pb.TagNumber(3)
  Thread get thread => $_getN(2);
  @$pb.TagNumber(3)
  set thread(Thread value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasThread() => $_has(2);
  @$pb.TagNumber(3)
  void clearThread() => $_clearField(3);
  @$pb.TagNumber(3)
  Thread ensureThread() => $_ensure(2);
}

/// A thread left public view: deleted, hidden or taken down.
class ThreadRemoved extends $pb.GeneratedMessage {
  factory ThreadRemoved({
    $core.String? communityId,
    $core.String? channelId,
    $core.String? threadId,
  }) {
    final result = ThreadRemoved._();
    if (communityId != null) result.communityId = communityId;
    if (channelId != null) result.channelId = channelId;
    if (threadId != null) result.threadId = threadId;
    return result;
  }

  ThreadRemoved._();

  factory ThreadRemoved.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadRemoved()..mergeFromBuffer(data, registry);
  factory ThreadRemoved.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadRemoved()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ThreadRemoved',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ThreadRemoved.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'channelId')
    ..aOS(3, _omitFieldNames ? '' : 'threadId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadRemoved clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadRemoved copyWith(void Function(ThreadRemoved) updates) =>
      super.copyWith((message) => updates(message as ThreadRemoved))
          as ThreadRemoved;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ThreadRemoved() / ThreadRemoved.new instead')
  static ThreadRemoved create() => ThreadRemoved._();
  static $pb.GeneratedMessage $_createMessage() => ThreadRemoved._();
  @$core.override
  ThreadRemoved createEmptyInstance() => ThreadRemoved._();
  @$core.pragma('dart2js:noInline')
  static ThreadRemoved getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ThreadRemoved>(
          ThreadRemoved.$_createMessage);
  static ThreadRemoved? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get channelId => $_getSZ(1);
  @$pb.TagNumber(2)
  set channelId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasChannelId() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannelId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get threadId => $_getSZ(2);
  @$pb.TagNumber(3)
  set threadId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasThreadId() => $_has(2);
  @$pb.TagNumber(3)
  void clearThreadId() => $_clearField(3);
}

/// A reply entered public view.
class ReplyCreated extends $pb.GeneratedMessage {
  factory ReplyCreated({
    $core.String? communityId,
    $core.String? threadId,
    $core.String? replyId,
    Reply? reply,
    $core.int? replyCount,
  }) {
    final result = ReplyCreated._();
    if (communityId != null) result.communityId = communityId;
    if (threadId != null) result.threadId = threadId;
    if (replyId != null) result.replyId = replyId;
    if (reply != null) result.reply = reply;
    if (replyCount != null) result.replyCount = replyCount;
    return result;
  }

  ReplyCreated._();

  factory ReplyCreated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyCreated()..mergeFromBuffer(data, registry);
  factory ReplyCreated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyCreated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReplyCreated',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReplyCreated.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'threadId')
    ..aOS(3, _omitFieldNames ? '' : 'replyId')
    ..aOM<Reply>(4, _omitFieldNames ? '' : 'reply',
        subBuilder: Reply.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'replyCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyCreated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyCreated copyWith(void Function(ReplyCreated) updates) =>
      super.copyWith((message) => updates(message as ReplyCreated))
          as ReplyCreated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReplyCreated() / ReplyCreated.new instead')
  static ReplyCreated create() => ReplyCreated._();
  static $pb.GeneratedMessage $_createMessage() => ReplyCreated._();
  @$core.override
  ReplyCreated createEmptyInstance() => ReplyCreated._();
  @$core.pragma('dart2js:noInline')
  static ReplyCreated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReplyCreated>(
          ReplyCreated.$_createMessage);
  static ReplyCreated? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get threadId => $_getSZ(1);
  @$pb.TagNumber(2)
  set threadId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasThreadId() => $_has(1);
  @$pb.TagNumber(2)
  void clearThreadId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get replyId => $_getSZ(2);
  @$pb.TagNumber(3)
  set replyId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReplyId() => $_has(2);
  @$pb.TagNumber(3)
  void clearReplyId() => $_clearField(3);

  /// Unset when the reply must be fetched (see CommunityEvent).
  @$pb.TagNumber(4)
  Reply get reply => $_getN(3);
  @$pb.TagNumber(4)
  set reply(Reply value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasReply() => $_has(3);
  @$pb.TagNumber(4)
  void clearReply() => $_clearField(4);
  @$pb.TagNumber(4)
  Reply ensureReply() => $_ensure(3);

  /// The thread's reply count after it.
  @$pb.TagNumber(5)
  $core.int get replyCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set replyCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasReplyCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearReplyCount() => $_clearField(5);
}

class ReplyUpdated extends $pb.GeneratedMessage {
  factory ReplyUpdated({
    $core.String? communityId,
    $core.String? threadId,
    $core.String? replyId,
    Reply? reply,
  }) {
    final result = ReplyUpdated._();
    if (communityId != null) result.communityId = communityId;
    if (threadId != null) result.threadId = threadId;
    if (replyId != null) result.replyId = replyId;
    if (reply != null) result.reply = reply;
    return result;
  }

  ReplyUpdated._();

  factory ReplyUpdated.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyUpdated()..mergeFromBuffer(data, registry);
  factory ReplyUpdated.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyUpdated()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReplyUpdated',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReplyUpdated.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'threadId')
    ..aOS(3, _omitFieldNames ? '' : 'replyId')
    ..aOM<Reply>(4, _omitFieldNames ? '' : 'reply',
        subBuilder: Reply.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyUpdated clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyUpdated copyWith(void Function(ReplyUpdated) updates) =>
      super.copyWith((message) => updates(message as ReplyUpdated))
          as ReplyUpdated;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReplyUpdated() / ReplyUpdated.new instead')
  static ReplyUpdated create() => ReplyUpdated._();
  static $pb.GeneratedMessage $_createMessage() => ReplyUpdated._();
  @$core.override
  ReplyUpdated createEmptyInstance() => ReplyUpdated._();
  @$core.pragma('dart2js:noInline')
  static ReplyUpdated getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReplyUpdated>(
          ReplyUpdated.$_createMessage);
  static ReplyUpdated? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get threadId => $_getSZ(1);
  @$pb.TagNumber(2)
  set threadId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasThreadId() => $_has(1);
  @$pb.TagNumber(2)
  void clearThreadId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get replyId => $_getSZ(2);
  @$pb.TagNumber(3)
  set replyId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReplyId() => $_has(2);
  @$pb.TagNumber(3)
  void clearReplyId() => $_clearField(3);

  @$pb.TagNumber(4)
  Reply get reply => $_getN(3);
  @$pb.TagNumber(4)
  set reply(Reply value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasReply() => $_has(3);
  @$pb.TagNumber(4)
  void clearReply() => $_clearField(4);
  @$pb.TagNumber(4)
  Reply ensureReply() => $_ensure(3);
}

/// A reply left public view.
class ReplyRemoved extends $pb.GeneratedMessage {
  factory ReplyRemoved({
    $core.String? communityId,
    $core.String? threadId,
    $core.String? replyId,
    $core.int? replyCount,
  }) {
    final result = ReplyRemoved._();
    if (communityId != null) result.communityId = communityId;
    if (threadId != null) result.threadId = threadId;
    if (replyId != null) result.replyId = replyId;
    if (replyCount != null) result.replyCount = replyCount;
    return result;
  }

  ReplyRemoved._();

  factory ReplyRemoved.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyRemoved()..mergeFromBuffer(data, registry);
  factory ReplyRemoved.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplyRemoved()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReplyRemoved',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ReplyRemoved.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'threadId')
    ..aOS(3, _omitFieldNames ? '' : 'replyId')
    ..aI(4, _omitFieldNames ? '' : 'replyCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyRemoved clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplyRemoved copyWith(void Function(ReplyRemoved) updates) =>
      super.copyWith((message) => updates(message as ReplyRemoved))
          as ReplyRemoved;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReplyRemoved() / ReplyRemoved.new instead')
  static ReplyRemoved create() => ReplyRemoved._();
  static $pb.GeneratedMessage $_createMessage() => ReplyRemoved._();
  @$core.override
  ReplyRemoved createEmptyInstance() => ReplyRemoved._();
  @$core.pragma('dart2js:noInline')
  static ReplyRemoved getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReplyRemoved>(
          ReplyRemoved.$_createMessage);
  static ReplyRemoved? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get threadId => $_getSZ(1);
  @$pb.TagNumber(2)
  set threadId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasThreadId() => $_has(1);
  @$pb.TagNumber(2)
  void clearThreadId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get replyId => $_getSZ(2);
  @$pb.TagNumber(3)
  set replyId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReplyId() => $_has(2);
  @$pb.TagNumber(3)
  void clearReplyId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get replyCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set replyCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReplyCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearReplyCount() => $_clearField(4);
}

/// Counters of a thread changed (likes and comments arrive at most about
/// once a second per thread).
class ThreadCountsChanged extends $pb.GeneratedMessage {
  factory ThreadCountsChanged({
    $core.String? communityId,
    $core.String? threadId,
    $core.int? replyCount,
    $fixnum.Int64? likeCount,
    $core.int? commentCount,
  }) {
    final result = ThreadCountsChanged._();
    if (communityId != null) result.communityId = communityId;
    if (threadId != null) result.threadId = threadId;
    if (replyCount != null) result.replyCount = replyCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    return result;
  }

  ThreadCountsChanged._();

  factory ThreadCountsChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadCountsChanged()..mergeFromBuffer(data, registry);
  factory ThreadCountsChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ThreadCountsChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ThreadCountsChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ThreadCountsChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'threadId')
    ..aI(3, _omitFieldNames ? '' : 'replyCount')
    ..aInt64(4, _omitFieldNames ? '' : 'likeCount')
    ..aI(5, _omitFieldNames ? '' : 'commentCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadCountsChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ThreadCountsChanged copyWith(void Function(ThreadCountsChanged) updates) =>
      super.copyWith((message) => updates(message as ThreadCountsChanged))
          as ThreadCountsChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ThreadCountsChanged() / ThreadCountsChanged.new instead')
  static ThreadCountsChanged create() => ThreadCountsChanged._();
  static $pb.GeneratedMessage $_createMessage() => ThreadCountsChanged._();
  @$core.override
  ThreadCountsChanged createEmptyInstance() => ThreadCountsChanged._();
  @$core.pragma('dart2js:noInline')
  static ThreadCountsChanged getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ThreadCountsChanged>(
          ThreadCountsChanged.$_createMessage);
  static ThreadCountsChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get threadId => $_getSZ(1);
  @$pb.TagNumber(2)
  set threadId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasThreadId() => $_has(1);
  @$pb.TagNumber(2)
  void clearThreadId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get replyCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set replyCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReplyCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearReplyCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get likeCount => $_getI64(3);
  @$pb.TagNumber(4)
  set likeCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLikeCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearLikeCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get commentCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set commentCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCommentCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearCommentCount() => $_clearField(5);
}

/// The channel list changed (created, edited, reordered, deleted, slow
/// mode): fetch it again.
class ChannelsChanged extends $pb.GeneratedMessage {
  factory ChannelsChanged({
    $core.String? communityId,
  }) {
    final result = ChannelsChanged._();
    if (communityId != null) result.communityId = communityId;
    return result;
  }

  ChannelsChanged._();

  factory ChannelsChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelsChanged()..mergeFromBuffer(data, registry);
  factory ChannelsChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelsChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChannelsChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: ChannelsChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelsChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelsChanged copyWith(void Function(ChannelsChanged) updates) =>
      super.copyWith((message) => updates(message as ChannelsChanged))
          as ChannelsChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChannelsChanged() / ChannelsChanged.new instead')
  static ChannelsChanged create() => ChannelsChanged._();
  static $pb.GeneratedMessage $_createMessage() => ChannelsChanged._();
  @$core.override
  ChannelsChanged createEmptyInstance() => ChannelsChanged._();
  @$core.pragma('dart2js:noInline')
  static ChannelsChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChannelsChanged>(
          ChannelsChanged.$_createMessage);
  static ChannelsChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);
}

/// An event was created, edited, cancelled, removed, or its counters moved.
class CalendarEventChanged extends $pb.GeneratedMessage {
  factory CalendarEventChanged({
    $core.String? communityId,
    $core.String? eventId,
    CalendarEvent? event,
  }) {
    final result = CalendarEventChanged._();
    if (communityId != null) result.communityId = communityId;
    if (eventId != null) result.eventId = eventId;
    if (event != null) result.event = event;
    return result;
  }

  CalendarEventChanged._();

  factory CalendarEventChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarEventChanged()..mergeFromBuffer(data, registry);
  factory CalendarEventChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CalendarEventChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CalendarEventChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CalendarEventChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOS(2, _omitFieldNames ? '' : 'eventId')
    ..aOM<CalendarEvent>(3, _omitFieldNames ? '' : 'event',
        subBuilder: CalendarEvent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarEventChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CalendarEventChanged copyWith(void Function(CalendarEventChanged) updates) =>
      super.copyWith((message) => updates(message as CalendarEventChanged))
          as CalendarEventChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CalendarEventChanged() / CalendarEventChanged.new instead')
  static CalendarEventChanged create() => CalendarEventChanged._();
  static $pb.GeneratedMessage $_createMessage() => CalendarEventChanged._();
  @$core.override
  CalendarEventChanged createEmptyInstance() => CalendarEventChanged._();
  @$core.pragma('dart2js:noInline')
  static CalendarEventChanged getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CalendarEventChanged>(
          CalendarEventChanged.$_createMessage);
  static CalendarEventChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get eventId => $_getSZ(1);
  @$pb.TagNumber(2)
  set eventId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEventId() => $_has(1);
  @$pb.TagNumber(2)
  void clearEventId() => $_clearField(2);

  /// Unset when the event was removed, and always in a community that is
  /// not public: GetEvent then tells which (EVENT_NOT_FOUND = removed).
  @$pb.TagNumber(3)
  CalendarEvent get event => $_getN(2);
  @$pb.TagNumber(3)
  set event(CalendarEvent value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasEvent() => $_has(2);
  @$pb.TagNumber(3)
  void clearEvent() => $_clearField(3);
  @$pb.TagNumber(3)
  CalendarEvent ensureEvent() => $_ensure(2);
}

/// The community's profile or member count changed.
class CommunityChanged extends $pb.GeneratedMessage {
  factory CommunityChanged({
    $core.String? communityId,
    $core.int? memberCount,
    $core.bool? deleted,
  }) {
    final result = CommunityChanged._();
    if (communityId != null) result.communityId = communityId;
    if (memberCount != null) result.memberCount = memberCount;
    if (deleted != null) result.deleted = deleted;
    return result;
  }

  CommunityChanged._();

  factory CommunityChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommunityChanged()..mergeFromBuffer(data, registry);
  factory CommunityChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CommunityChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CommunityChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: CommunityChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aI(2, _omitFieldNames ? '' : 'memberCount')
    ..aOB(3, _omitFieldNames ? '' : 'deleted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommunityChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CommunityChanged copyWith(void Function(CommunityChanged) updates) =>
      super.copyWith((message) => updates(message as CommunityChanged))
          as CommunityChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CommunityChanged() / CommunityChanged.new instead')
  static CommunityChanged create() => CommunityChanged._();
  static $pb.GeneratedMessage $_createMessage() => CommunityChanged._();
  @$core.override
  CommunityChanged createEmptyInstance() => CommunityChanged._();
  @$core.pragma('dart2js:noInline')
  static CommunityChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CommunityChanged>(
          CommunityChanged.$_createMessage);
  static CommunityChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get memberCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set memberCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMemberCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearMemberCount() => $_clearField(2);

  /// The community was closed.
  @$pb.TagNumber(3)
  $core.bool get deleted => $_getBF(2);
  @$pb.TagNumber(3)
  set deleted($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDeleted() => $_has(2);
  @$pb.TagNumber(3)
  void clearDeleted() => $_clearField(3);
}

/// To one user: their relation to a community changed (joined, request
/// approved, role changed, timed out, removed, banned).
class MembershipChanged extends $pb.GeneratedMessage {
  factory MembershipChanged({
    $core.String? communityId,
    MembershipStatus? status,
    MemberRole? role,
    $1.Timestamp? timeoutUntil,
  }) {
    final result = MembershipChanged._();
    if (communityId != null) result.communityId = communityId;
    if (status != null) result.status = status;
    if (role != null) result.role = role;
    if (timeoutUntil != null) result.timeoutUntil = timeoutUntil;
    return result;
  }

  MembershipChanged._();

  factory MembershipChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MembershipChanged()..mergeFromBuffer(data, registry);
  factory MembershipChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MembershipChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MembershipChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: MembershipChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aE<MembershipStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: MembershipStatus.values)
    ..aE<MemberRole>(3, _omitFieldNames ? '' : 'role',
        enumValues: MemberRole.values)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'timeoutUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MembershipChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MembershipChanged copyWith(void Function(MembershipChanged) updates) =>
      super.copyWith((message) => updates(message as MembershipChanged))
          as MembershipChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MembershipChanged() / MembershipChanged.new instead')
  static MembershipChanged create() => MembershipChanged._();
  static $pb.GeneratedMessage $_createMessage() => MembershipChanged._();
  @$core.override
  MembershipChanged createEmptyInstance() => MembershipChanged._();
  @$core.pragma('dart2js:noInline')
  static MembershipChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MembershipChanged>(
          MembershipChanged.$_createMessage);
  static MembershipChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  MembershipStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(MembershipStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  MemberRole get role => $_getN(2);
  @$pb.TagNumber(3)
  set role(MemberRole value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRole() => $_has(2);
  @$pb.TagNumber(3)
  void clearRole() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get timeoutUntil => $_getN(3);
  @$pb.TagNumber(4)
  set timeoutUntil($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasTimeoutUntil() => $_has(3);
  @$pb.TagNumber(4)
  void clearTimeoutUntil() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureTimeoutUntil() => $_ensure(3);
}

/// To the staff: the number of join requests or of posts waiting for review
/// changed.
class StaffQueueChanged extends $pb.GeneratedMessage {
  factory StaffQueueChanged({
    $core.String? communityId,
    $core.int? pendingRequestCount,
    $core.int? reviewQueueCount,
  }) {
    final result = StaffQueueChanged._();
    if (communityId != null) result.communityId = communityId;
    if (pendingRequestCount != null)
      result.pendingRequestCount = pendingRequestCount;
    if (reviewQueueCount != null) result.reviewQueueCount = reviewQueueCount;
    return result;
  }

  StaffQueueChanged._();

  factory StaffQueueChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StaffQueueChanged()..mergeFromBuffer(data, registry);
  factory StaffQueueChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StaffQueueChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StaffQueueChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: StaffQueueChanged.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aI(2, _omitFieldNames ? '' : 'pendingRequestCount')
    ..aI(3, _omitFieldNames ? '' : 'reviewQueueCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StaffQueueChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StaffQueueChanged copyWith(void Function(StaffQueueChanged) updates) =>
      super.copyWith((message) => updates(message as StaffQueueChanged))
          as StaffQueueChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StaffQueueChanged() / StaffQueueChanged.new instead')
  static StaffQueueChanged create() => StaffQueueChanged._();
  static $pb.GeneratedMessage $_createMessage() => StaffQueueChanged._();
  @$core.override
  StaffQueueChanged createEmptyInstance() => StaffQueueChanged._();
  @$core.pragma('dart2js:noInline')
  static StaffQueueChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StaffQueueChanged>(
          StaffQueueChanged.$_createMessage);
  static StaffQueueChanged? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get pendingRequestCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set pendingRequestCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPendingRequestCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearPendingRequestCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get reviewQueueCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set reviewQueueCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReviewQueueCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearReviewQueueCount() => $_clearField(3);
}

/// To the staff: someone looked up the author of an anonymous post. The
/// author is not named here.
class AuthorRevealed extends $pb.GeneratedMessage {
  factory AuthorRevealed({
    $core.String? communityId,
    $0.UserSummary? actor,
    $core.String? threadId,
    $core.String? replyId,
    $core.String? reason,
  }) {
    final result = AuthorRevealed._();
    if (communityId != null) result.communityId = communityId;
    if (actor != null) result.actor = actor;
    if (threadId != null) result.threadId = threadId;
    if (replyId != null) result.replyId = replyId;
    if (reason != null) result.reason = reason;
    return result;
  }

  AuthorRevealed._();

  factory AuthorRevealed.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthorRevealed()..mergeFromBuffer(data, registry);
  factory AuthorRevealed.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthorRevealed()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AuthorRevealed',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.community.v1'),
      createEmptyInstance: AuthorRevealed.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'communityId')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'actor',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'threadId')
    ..aOS(4, _omitFieldNames ? '' : 'replyId')
    ..aOS(5, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthorRevealed clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthorRevealed copyWith(void Function(AuthorRevealed) updates) =>
      super.copyWith((message) => updates(message as AuthorRevealed))
          as AuthorRevealed;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AuthorRevealed() / AuthorRevealed.new instead')
  static AuthorRevealed create() => AuthorRevealed._();
  static $pb.GeneratedMessage $_createMessage() => AuthorRevealed._();
  @$core.override
  AuthorRevealed createEmptyInstance() => AuthorRevealed._();
  @$core.pragma('dart2js:noInline')
  static AuthorRevealed getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AuthorRevealed>(
          AuthorRevealed.$_createMessage);
  static AuthorRevealed? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get communityId => $_getSZ(0);
  @$pb.TagNumber(1)
  set communityId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCommunityId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCommunityId() => $_clearField(1);

  /// Who looked.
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
  $core.String get threadId => $_getSZ(2);
  @$pb.TagNumber(3)
  set threadId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasThreadId() => $_has(2);
  @$pb.TagNumber(3)
  void clearThreadId() => $_clearField(3);

  /// Set when the post is a reply.
  @$pb.TagNumber(4)
  $core.String get replyId => $_getSZ(3);
  @$pb.TagNumber(4)
  set replyId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReplyId() => $_has(3);
  @$pb.TagNumber(4)
  void clearReplyId() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get reason => $_getSZ(4);
  @$pb.TagNumber(5)
  set reason($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasReason() => $_has(4);
  @$pb.TagNumber(5)
  void clearReason() => $_clearField(5);
}

/// Communities, membership, invites and roles.
///
/// Reading the front page of a public or restricted community works
/// anonymously; everything else needs a signed-in caller.
class CommunityServiceApi {
  final $pb.RpcClient _client;

  CommunityServiceApi(this._client);

  /// Creates a community owned by the caller, with a first channel
  /// ("general"). The caller becomes its owner and first member.
  /// Errors: NAME_INVALID, HANDLE_INVALID, HANDLE_RESERVED, HANDLE_TAKEN,
  /// DESCRIPTION_TOO_LONG, CATEGORY_INVALID, VISIBILITY_INVALID,
  /// LANGUAGE_INVALID, TOO_MANY_TAGS, TAG_INVALID, RULE_INVALID,
  /// TOO_MANY_QUESTIONS, QUESTION_INVALID, SCHOOL_NAME_INVALID,
  /// ASSET_NOT_FOUND, ASSET_NOT_READY, ASSET_NOT_IMAGE, ASSET_WRONG_PURPOSE,
  /// COMMUNITY_LIMIT_REACHED (the caller owns as many as one account may),
  /// RATE_LIMITED.
  $async.Future<CreateCommunityResponse> createCommunity(
          $pb.ClientContext? ctx, CreateCommunityRequest request) =>
      _client.invoke<CreateCommunityResponse>(ctx, 'CommunityService',
          'CreateCommunity', request, CreateCommunityResponse());

  /// One community as the caller sees it. A hidden community exists only for
  /// its members. Works anonymously.
  /// Errors: COMMUNITY_NOT_FOUND.
  $async.Future<GetCommunityResponse> getCommunity(
          $pb.ClientContext? ctx, GetCommunityRequest request) =>
      _client.invoke<GetCommunityResponse>(ctx, 'CommunityService',
          'GetCommunity', request, GetCommunityResponse());

  /// Changes the community's profile and settings. Needs MANAGE_COMMUNITY.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, plus the reasons of
  /// CreateCommunity.
  $async.Future<UpdateCommunityResponse> updateCommunity(
          $pb.ClientContext? ctx, UpdateCommunityRequest request) =>
      _client.invoke<UpdateCommunityResponse>(ctx, 'CommunityService',
          'UpdateCommunity', request, UpdateCommunityResponse());

  /// Closes the community for good: it disappears for everyone, its handle
  /// becomes free again. Owner only.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<DeleteCommunityResponse> deleteCommunity(
          $pb.ClientContext? ctx, DeleteCommunityRequest request) =>
      _client.invoke<DeleteCommunityResponse>(ctx, 'CommunityService',
          'DeleteCommunity', request, DeleteCommunityResponse());

  /// Whether a handle is well-formed and free, for the creation form.
  $async.Future<CheckHandleResponse> checkHandle(
          $pb.ClientContext? ctx, CheckHandleRequest request) =>
      _client.invoke<CheckHandleResponse>(ctx, 'CommunityService',
          'CheckHandle', request, CheckHandleResponse());

  /// Hands the community to another member, who becomes owner; the caller
  /// stays as an admin. Owner only.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, MEMBER_NOT_FOUND,
  /// CANNOT_TARGET_SELF, COMMUNITY_LIMIT_REACHED (the new owner owns as many
  /// as one account may).
  $async.Future<TransferOwnershipResponse> transferOwnership(
          $pb.ClientContext? ctx, TransferOwnershipRequest request) =>
      _client.invoke<TransferOwnershipResponse>(ctx, 'CommunityService',
          'TransferOwnership', request, TransferOwnershipResponse());

  /// The communities the caller is a member of, most recently active first,
  /// followed on the first page by the caller's pending join requests.
  $async.Future<ListMyCommunitiesResponse> listMyCommunities(
          $pb.ClientContext? ctx, ListMyCommunitiesRequest request) =>
      _client.invoke<ListMyCommunitiesResponse>(ctx, 'CommunityService',
          'ListMyCommunities', request, ListMyCommunitiesResponse());

  /// The public communities another user chose to show on their profile.
  /// Errors: USER_NOT_FOUND (also when either side blocked the other).
  $async.Future<ListUserCommunitiesResponse> listUserCommunities(
          $pb.ClientContext? ctx, ListUserCommunitiesRequest request) =>
      _client.invoke<ListUserCommunitiesResponse>(ctx, 'CommunityService',
          'ListUserCommunities', request, ListUserCommunitiesResponse());

  /// Joins a community. A public community is joined at once. A restricted
  /// one is joined at once with a valid invite code; without one the caller
  /// files a request (answering the join questions) that the staff approves
  /// or declines. A hidden community is joined by invite code only.
  /// Joining again while a member returns the membership.
  /// Errors: COMMUNITY_NOT_FOUND, INVITE_INVALID (unknown, expired, revoked,
  /// used up, or its creator left, was removed or may no longer invite),
  /// BANNED, COMMUNITY_FULL, JOIN_LIMIT_REACHED (the caller is in as many
  /// communities as one account may), ANSWERS_REQUIRED, ANSWER_TOO_LONG,
  /// RATE_LIMITED.
  $async.Future<JoinCommunityResponse> joinCommunity(
          $pb.ClientContext? ctx, JoinCommunityRequest request) =>
      _client.invoke<JoinCommunityResponse>(ctx, 'CommunityService',
          'JoinCommunity', request, JoinCommunityResponse());

  /// What an invite leads to: the community's front page, even when it is
  /// hidden.
  /// Errors: INVITE_INVALID, RATE_LIMITED.
  $async.Future<PreviewInviteResponse> previewInvite(
          $pb.ClientContext? ctx, PreviewInviteRequest request) =>
      _client.invoke<PreviewInviteResponse>(ctx, 'CommunityService',
          'PreviewInvite', request, PreviewInviteResponse());

  /// Leaves a community. The owner must transfer ownership (or delete the
  /// community) first.
  /// Errors: COMMUNITY_NOT_FOUND, NOT_A_MEMBER, OWNER_CANNOT_LEAVE.
  $async.Future<LeaveCommunityResponse> leaveCommunity(
          $pb.ClientContext? ctx, LeaveCommunityRequest request) =>
      _client.invoke<LeaveCommunityResponse>(ctx, 'CommunityService',
          'LeaveCommunity', request, LeaveCommunityResponse());

  /// Withdraws the caller's pending join request.
  /// Errors: COMMUNITY_NOT_FOUND, REQUEST_NOT_FOUND.
  $async.Future<CancelJoinRequestResponse> cancelJoinRequest(
          $pb.ClientContext? ctx, CancelJoinRequestRequest request) =>
      _client.invoke<CancelJoinRequestResponse>(ctx, 'CommunityService',
          'CancelJoinRequest', request, CancelJoinRequestResponse());

  /// Pending join requests, oldest first. Needs MANAGE_MEMBERS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<ListJoinRequestsResponse> listJoinRequests(
          $pb.ClientContext? ctx, ListJoinRequestsRequest request) =>
      _client.invoke<ListJoinRequestsResponse>(ctx, 'CommunityService',
          'ListJoinRequests', request, ListJoinRequestsResponse());

  /// Approves or declines a join request. Approval makes the requester a
  /// member and tells them; declining is silent (the requester keeps seeing
  /// the request as pending and may ask again a week later).
  /// Needs MANAGE_MEMBERS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, REQUEST_NOT_FOUND,
  /// COMMUNITY_FULL, JOIN_LIMIT_REACHED, BANNED.
  $async.Future<RespondJoinRequestResponse> respondJoinRequest(
          $pb.ClientContext? ctx, RespondJoinRequestRequest request) =>
      _client.invoke<RespondJoinRequestResponse>(ctx, 'CommunityService',
          'RespondJoinRequest', request, RespondJoinRequestResponse());

  /// The member directory: staff first, then by join date; `query` searches
  /// names and handles. Members only (the member count is public).
  /// Errors: COMMUNITY_NOT_FOUND, NOT_A_MEMBER, QUERY_TOO_LONG.
  $async.Future<ListMembersResponse> listMembers(
          $pb.ClientContext? ctx, ListMembersRequest request) =>
      _client.invoke<ListMembersResponse>(ctx, 'CommunityService',
          'ListMembers', request, ListMembersResponse());

  /// One member. Members only.
  /// Errors: COMMUNITY_NOT_FOUND, NOT_A_MEMBER, MEMBER_NOT_FOUND.
  $async.Future<GetMemberResponse> getMember(
          $pb.ClientContext? ctx, GetMemberRequest request) =>
      _client.invoke<GetMemberResponse>(
          ctx, 'CommunityService', 'GetMember', request, GetMemberResponse());

  /// Makes a member a moderator, an admin, or a plain member again. Admins
  /// appoint and dismiss moderators; only the owner appoints and dismisses
  /// admins. Ownership moves with TransferOwnership.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, MEMBER_NOT_FOUND,
  /// ROLE_INVALID, CANNOT_TARGET_SELF.
  $async.Future<SetMemberRoleResponse> setMemberRole(
          $pb.ClientContext? ctx, SetMemberRoleRequest request) =>
      _client.invoke<SetMemberRoleResponse>(ctx, 'CommunityService',
          'SetMemberRole', request, SetMemberRoleResponse());

  /// The caller's own settings in a community: notification level and
  /// whether the membership shows on their profile.
  /// Errors: COMMUNITY_NOT_FOUND, NOT_A_MEMBER, LEVEL_INVALID.
  $async.Future<UpdateMembershipResponse> updateMembership(
          $pb.ClientContext? ctx, UpdateMembershipRequest request) =>
      _client.invoke<UpdateMembershipResponse>(ctx, 'CommunityService',
          'UpdateMembership', request, UpdateMembershipResponse());

  /// Creates an invite: one token usable as a code, a link and a QR code,
  /// with an optional expiry and use limit. Needs CREATE_INVITE.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, EXPIRY_INVALID,
  /// MAX_USES_INVALID, NOTE_TOO_LONG, TOO_MANY_INVITES, RATE_LIMITED.
  $async.Future<CreateInviteResponse> createInvite(
          $pb.ClientContext? ctx, CreateInviteRequest request) =>
      _client.invoke<CreateInviteResponse>(ctx, 'CommunityService',
          'CreateInvite', request, CreateInviteResponse());

  /// The community's invites that can still be used, newest first. Staff see
  /// all of them, other members their own. Needs CREATE_INVITE.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<ListInvitesResponse> listInvites(
          $pb.ClientContext? ctx, ListInvitesRequest request) =>
      _client.invoke<ListInvitesResponse>(ctx, 'CommunityService',
          'ListInvites', request, ListInvitesResponse());

  /// Makes an invite unusable. Its creator, or anyone with MANAGE_MEMBERS.
  /// Errors: INVITE_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<RevokeInviteResponse> revokeInvite(
          $pb.ClientContext? ctx, RevokeInviteRequest request) =>
      _client.invoke<RevokeInviteResponse>(ctx, 'CommunityService',
          'RevokeInvite', request, RevokeInviteResponse());
}

/// Channels, threads, replies and polls.
///
/// Reading follows the community: a public community's boards are open to
/// everyone (anonymous callers included), any other community's to members
/// only. Posts by users in a block with the caller are left out of lists —
/// except in anonymous channels, where hiding them would tell who wrote what.
///
/// Anonymous channels: posts carry a `Pseudonym` instead of an author. The
/// pseudonym is stable for one author within one thread and unrelated across
/// threads. No response of this service names the author of an anonymous
/// post to anyone but the author (`viewer.mine`); the staff unmasks through
/// CommunityModerationService.RevealAuthor, which is logged.
/// So that nothing else gives an author away, an anonymous channel
/// - takes posts only while enough members could have written them
///   (TOO_FEW_MEMBERS below that);
/// - treats the staff like everyone else: slow mode, the word filter and
///   auto-hide on reports apply to them too;
/// - takes only stamps anyone could send (from published packs:
///   STAMP_NOT_ALLOWED otherwise) and only uploads that are used nowhere
///   else (ASSET_ALREADY_USED otherwise).
class CommunityBoardServiceApi {
  final $pb.RpcClient _client;

  CommunityBoardServiceApi(this._client);

  /// Adds a channel at the end of the list. Needs MANAGE_CHANNELS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, CHANNEL_NAME_INVALID,
  /// DESCRIPTION_TOO_LONG, EMOJI_INVALID, POSTING_INVALID, TOO_MANY_CHANNELS.
  $async.Future<CreateChannelResponse> createChannel(
          $pb.ClientContext? ctx, CreateChannelRequest request) =>
      _client.invoke<CreateChannelResponse>(ctx, 'CommunityBoardService',
          'CreateChannel', request, CreateChannelResponse());

  /// Edits a channel. Anonymous mode cannot be changed once the channel has
  /// threads. Needs MANAGE_CHANNELS.
  /// Errors: CHANNEL_NOT_FOUND, PERMISSION_DENIED, CHANNEL_NOT_EMPTY, plus
  /// the validation errors of CreateChannel.
  $async.Future<UpdateChannelResponse> updateChannel(
          $pb.ClientContext? ctx, UpdateChannelRequest request) =>
      _client.invoke<UpdateChannelResponse>(ctx, 'CommunityBoardService',
          'UpdateChannel', request, UpdateChannelResponse());

  /// Deletes a channel with everything in it. A community keeps at least one
  /// channel. Needs MANAGE_CHANNELS.
  /// Errors: CHANNEL_NOT_FOUND, PERMISSION_DENIED, LAST_CHANNEL.
  $async.Future<DeleteChannelResponse> deleteChannel(
          $pb.ClientContext? ctx, DeleteChannelRequest request) =>
      _client.invoke<DeleteChannelResponse>(ctx, 'CommunityBoardService',
          'DeleteChannel', request, DeleteChannelResponse());

  /// Sets the order of the channels; every channel must be named once.
  /// Needs MANAGE_CHANNELS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, CHANNEL_ORDER_MISMATCH.
  $async.Future<ReorderChannelsResponse> reorderChannels(
          $pb.ClientContext? ctx, ReorderChannelsRequest request) =>
      _client.invoke<ReorderChannelsResponse>(ctx, 'CommunityBoardService',
          'ReorderChannels', request, ReorderChannelsResponse());

  /// The channels of a community in display order.
  /// Errors: COMMUNITY_NOT_FOUND, NOT_A_MEMBER.
  $async.Future<ListChannelsResponse> listChannels(
          $pb.ClientContext? ctx, ListChannelsRequest request) =>
      _client.invoke<ListChannelsResponse>(ctx, 'CommunityBoardService',
          'ListChannels', request, ListChannelsResponse());

  /// Starts a thread. A thread needs a title and at least one of body,
  /// images, stamp or poll. `@handle` mentions notify members. The author
  /// follows the thread. A post containing one of the community's muted words
  /// is stored hidden and waits for the staff's review.
  /// Errors: CHANNEL_NOT_FOUND, NOT_A_MEMBER, POSTING_RESTRICTED (the channel
  /// is for moderators), TIMED_OUT, SLOW_MODE, TITLE_INVALID, BODY_TOO_LONG,
  /// THREAD_EMPTY, TOO_MANY_IMAGES, ASSET_NOT_FOUND, ASSET_NOT_READY,
  /// ASSET_NOT_IMAGE, ASSET_WRONG_PURPOSE, STAMP_NOT_USABLE, POLL_INVALID,
  /// TOO_MANY_TAGS, TAG_INVALID, RATE_LIMITED; in anonymous channels also
  /// TOO_FEW_MEMBERS, STAMP_NOT_ALLOWED, ASSET_ALREADY_USED.
  $async.Future<CreateThreadResponse> createThread(
          $pb.ClientContext? ctx, CreateThreadRequest request) =>
      _client.invoke<CreateThreadResponse>(ctx, 'CommunityBoardService',
          'CreateThread', request, CreateThreadResponse());

  /// One thread.
  /// Errors: THREAD_NOT_FOUND, NOT_A_MEMBER.
  $async.Future<GetThreadResponse> getThread(
          $pb.ClientContext? ctx, GetThreadRequest request) =>
      _client.invoke<GetThreadResponse>(ctx, 'CommunityBoardService',
          'GetThread', request, GetThreadResponse());

  /// Edits title, body and tags; the thread shows as edited. Author only.
  /// What the thread said before stays on file for the staff, and a thread
  /// can be edited 30 times.
  /// Errors: THREAD_NOT_FOUND, PERMISSION_DENIED, TIMED_OUT, THREAD_LOCKED,
  /// TITLE_INVALID, BODY_TOO_LONG, THREAD_EMPTY, TOO_MANY_TAGS, TAG_INVALID,
  /// TOO_MANY_EDITS, RATE_LIMITED.
  $async.Future<UpdateThreadResponse> updateThread(
          $pb.ClientContext? ctx, UpdateThreadRequest request) =>
      _client.invoke<UpdateThreadResponse>(ctx, 'CommunityBoardService',
          'UpdateThread', request, UpdateThreadResponse());

  /// Deletes a thread with its replies. The author, or a member with
  /// MODERATE_CONTENT, who must give a reason that lands in the moderation
  /// log and is told to the author.
  /// Errors: THREAD_NOT_FOUND, PERMISSION_DENIED, REASON_REQUIRED,
  /// REASON_TOO_LONG.
  $async.Future<DeleteThreadResponse> deleteThread(
          $pb.ClientContext? ctx, DeleteThreadRequest request) =>
      _client.invoke<DeleteThreadResponse>(ctx, 'CommunityBoardService',
          'DeleteThread', request, DeleteThreadResponse());

  /// Threads of a community or of one channel. Pinned threads come
  /// separately, on the first page; `threads` holds the rest in the chosen
  /// order. The hot order moves while it is read (scores are recomputed
  /// every few minutes): a later page may repeat a thread, which clients
  /// drop.
  /// Errors: COMMUNITY_NOT_FOUND, CHANNEL_NOT_FOUND, NOT_A_MEMBER,
  /// SORT_INVALID, TAG_INVALID.
  $async.Future<ListThreadsResponse> listThreads(
          $pb.ClientContext? ctx, ListThreadsRequest request) =>
      _client.invoke<ListThreadsResponse>(ctx, 'CommunityBoardService',
          'ListThreads', request, ListThreadsResponse());

  /// The community's announcements, newest first.
  /// Errors: COMMUNITY_NOT_FOUND, NOT_A_MEMBER.
  $async.Future<ListAnnouncementsResponse> listAnnouncements(
          $pb.ClientContext? ctx, ListAnnouncementsRequest request) =>
      _client.invoke<ListAnnouncementsResponse>(ctx, 'CommunityBoardService',
          'ListAnnouncements', request, ListAnnouncementsResponse());

  /// Threads the caller follows, most recently active first, optionally
  /// within one community.
  $async.Future<ListFollowedThreadsResponse> listFollowedThreads(
          $pb.ClientContext? ctx, ListFollowedThreadsRequest request) =>
      _client.invoke<ListFollowedThreadsResponse>(ctx, 'CommunityBoardService',
          'ListFollowedThreads', request, ListFollowedThreadsResponse());

  /// Pins a thread to the top of its channel, or unpins it. At most 5 pinned
  /// threads per channel. Needs MODERATE_CONTENT.
  /// Errors: THREAD_NOT_FOUND, PERMISSION_DENIED, TOO_MANY_PINNED.
  $async.Future<PinThreadResponse> pinThread(
          $pb.ClientContext? ctx, PinThreadRequest request) =>
      _client.invoke<PinThreadResponse>(ctx, 'CommunityBoardService',
          'PinThread', request, PinThreadResponse());

  /// Locks a thread (no new replies, no edits), or unlocks it.
  /// Needs MODERATE_CONTENT.
  /// Errors: THREAD_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<LockThreadResponse> lockThread(
          $pb.ClientContext? ctx, LockThreadRequest request) =>
      _client.invoke<LockThreadResponse>(ctx, 'CommunityBoardService',
          'LockThread', request, LockThreadResponse());

  /// Marks a thread as an announcement, or takes the mark back. The first
  /// time a thread becomes an announcement the members are notified, each
  /// according to their notification level. Needs ANNOUNCE.
  /// Errors: THREAD_NOT_FOUND, PERMISSION_DENIED, THREAD_HIDDEN, RATE_LIMITED.
  $async.Future<SetAnnouncementResponse> setAnnouncement(
          $pb.ClientContext? ctx, SetAnnouncementRequest request) =>
      _client.invoke<SetAnnouncementResponse>(ctx, 'CommunityBoardService',
          'SetAnnouncement', request, SetAnnouncementResponse());

  /// Follows a thread (notifications about new replies) or stops following.
  /// Members only.
  /// Errors: THREAD_NOT_FOUND, NOT_A_MEMBER.
  $async.Future<SetThreadFollowResponse> setThreadFollow(
          $pb.ClientContext? ctx, SetThreadFollowRequest request) =>
      _client.invoke<SetThreadFollowResponse>(ctx, 'CommunityBoardService',
          'SetThreadFollow', request, SetThreadFollowResponse());

  /// Marks a thread, a whole channel or a whole community as read.
  /// Errors: THREAD_NOT_FOUND, CHANNEL_NOT_FOUND, COMMUNITY_NOT_FOUND,
  /// NOT_A_MEMBER, TARGET_REQUIRED.
  $async.Future<MarkReadResponse> markRead(
          $pb.ClientContext? ctx, MarkReadRequest request) =>
      _client.invoke<MarkReadResponse>(ctx, 'CommunityBoardService', 'MarkRead',
          request, MarkReadResponse());

  /// Votes in a thread's poll, replacing the caller's earlier vote; no
  /// options takes the vote back. Results show once the caller has voted.
  /// Errors: THREAD_NOT_FOUND, NOT_A_MEMBER, TIMED_OUT, POLL_NOT_FOUND,
  /// POLL_CLOSED, OPTION_NOT_FOUND, SINGLE_CHOICE (several options chosen in
  /// a single-choice poll).
  $async.Future<VotePollResponse> votePoll(
          $pb.ClientContext? ctx, VotePollRequest request) =>
      _client.invoke<VotePollResponse>(ctx, 'CommunityBoardService', 'VotePoll',
          request, VotePollResponse());

  /// Ends a poll before its deadline. The thread's author or a member with
  /// MODERATE_CONTENT.
  /// Errors: THREAD_NOT_FOUND, PERMISSION_DENIED, POLL_NOT_FOUND.
  $async.Future<ClosePollResponse> closePoll(
          $pb.ClientContext? ctx, ClosePollRequest request) =>
      _client.invoke<ClosePollResponse>(ctx, 'CommunityBoardService',
          'ClosePoll', request, ClosePollResponse());

  /// Replies to a thread, optionally to another reply of it (shown with a
  /// quoted excerpt). Needs body, images or a stamp. The author starts
  /// following the thread. Notifies the thread's author and followers
  /// (once per thread until they read it) and mentioned members.
  /// Errors: THREAD_NOT_FOUND, NOT_A_MEMBER, POSTING_RESTRICTED, TIMED_OUT,
  /// THREAD_LOCKED, THREAD_HIDDEN (the thread waits for review), SLOW_MODE,
  /// BODY_TOO_LONG, REPLY_EMPTY, TOO_MANY_IMAGES, ASSET_NOT_FOUND,
  /// ASSET_NOT_READY, ASSET_NOT_IMAGE, ASSET_WRONG_PURPOSE, STAMP_NOT_USABLE,
  /// REPLY_NOT_FOUND (`reply_to_id` is not a reply of this thread),
  /// RATE_LIMITED; in anonymous channels also TOO_FEW_MEMBERS,
  /// STAMP_NOT_ALLOWED, ASSET_ALREADY_USED.
  $async.Future<CreateReplyResponse> createReply(
          $pb.ClientContext? ctx, CreateReplyRequest request) =>
      _client.invoke<CreateReplyResponse>(ctx, 'CommunityBoardService',
          'CreateReply', request, CreateReplyResponse());

  /// One reply.
  /// Errors: REPLY_NOT_FOUND, NOT_A_MEMBER.
  $async.Future<GetReplyResponse> getReply(
          $pb.ClientContext? ctx, GetReplyRequest request) =>
      _client.invoke<GetReplyResponse>(ctx, 'CommunityBoardService', 'GetReply',
          request, GetReplyResponse());

  /// Edits a reply's body; it shows as edited. Author only. What the reply
  /// said before stays on file for the staff, and a reply can be edited 30
  /// times.
  /// Errors: REPLY_NOT_FOUND, PERMISSION_DENIED, TIMED_OUT, THREAD_LOCKED,
  /// BODY_TOO_LONG, REPLY_EMPTY, TOO_MANY_EDITS, RATE_LIMITED.
  $async.Future<UpdateReplyResponse> updateReply(
          $pb.ClientContext? ctx, UpdateReplyRequest request) =>
      _client.invoke<UpdateReplyResponse>(ctx, 'CommunityBoardService',
          'UpdateReply', request, UpdateReplyResponse());

  /// Deletes a reply. The author, or a member with MODERATE_CONTENT, who
  /// must give a reason that lands in the moderation log.
  /// Errors: REPLY_NOT_FOUND, PERMISSION_DENIED, REASON_REQUIRED,
  /// REASON_TOO_LONG.
  $async.Future<DeleteReplyResponse> deleteReply(
          $pb.ClientContext? ctx, DeleteReplyRequest request) =>
      _client.invoke<DeleteReplyResponse>(ctx, 'CommunityBoardService',
          'DeleteReply', request, DeleteReplyResponse());

  /// The replies of a thread, oldest first (or newest first).
  /// Errors: THREAD_NOT_FOUND, NOT_A_MEMBER.
  $async.Future<ListRepliesResponse> listReplies(
          $pb.ClientContext? ctx, ListRepliesRequest request) =>
      _client.invoke<ListRepliesResponse>(ctx, 'CommunityBoardService',
          'ListReplies', request, ListRepliesResponse());
}

/// The staff's tools: sanctions, the review queue, word filters, slow mode,
/// the moderation log and unmasking anonymous authors.
///
/// Every RPC needs a signed-in member holding the permission it names; a
/// member only ever acts on members of a lower role. Everything done here
/// is written to the community's moderation log.
///
/// Nobody judges their own case: reviewing one's own hidden post, or looking
/// up the author of an anonymous post one is involved in, is refused with
/// CONFLICT_OF_INTEREST and left to another member of the staff (or to site
/// moderation).
class CommunityModerationServiceApi {
  final $pb.RpcClient _client;

  CommunityModerationServiceApi(this._client);

  /// Removes a member (they may join again). Needs MANAGE_MEMBERS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, MEMBER_NOT_FOUND,
  /// CANNOT_TARGET_SELF, REASON_TOO_LONG.
  $async.Future<RemoveMemberResponse> removeMember(
          $pb.ClientContext? ctx, RemoveMemberRequest request) =>
      _client.invoke<RemoveMemberResponse>(ctx, 'CommunityModerationService',
          'RemoveMember', request, RemoveMemberResponse());

  /// Bans a user: removes them if they are a member and keeps them from
  /// joining, for good or until `expires_at`. Needs MANAGE_MEMBERS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, USER_NOT_FOUND,
  /// CANNOT_TARGET_SELF, REASON_REQUIRED, REASON_TOO_LONG, EXPIRY_INVALID.
  $async.Future<BanMemberResponse> banMember(
          $pb.ClientContext? ctx, BanMemberRequest request) =>
      _client.invoke<BanMemberResponse>(ctx, 'CommunityModerationService',
          'BanMember', request, BanMemberResponse());

  /// Lifts a ban. Needs MANAGE_MEMBERS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, BAN_NOT_FOUND.
  $async.Future<UnbanMemberResponse> unbanMember(
          $pb.ClientContext? ctx, UnbanMemberRequest request) =>
      _client.invoke<UnbanMemberResponse>(ctx, 'CommunityModerationService',
          'UnbanMember', request, UnbanMemberResponse());

  /// Bans in force, newest first. Needs MANAGE_MEMBERS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<ListBansResponse> listBans(
          $pb.ClientContext? ctx, ListBansRequest request) =>
      _client.invoke<ListBansResponse>(ctx, 'CommunityModerationService',
          'ListBans', request, ListBansResponse());

  /// Times a member out: they keep reading but cannot post, vote or RSVP
  /// until the timeout ends (at most 28 days). Needs MANAGE_MEMBERS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, MEMBER_NOT_FOUND,
  /// CANNOT_TARGET_SELF, DURATION_INVALID, REASON_TOO_LONG.
  $async.Future<TimeoutMemberResponse> timeoutMember(
          $pb.ClientContext? ctx, TimeoutMemberRequest request) =>
      _client.invoke<TimeoutMemberResponse>(ctx, 'CommunityModerationService',
          'TimeoutMember', request, TimeoutMemberResponse());

  /// Ends a timeout early. Needs MANAGE_MEMBERS.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, MEMBER_NOT_FOUND.
  $async.Future<ClearTimeoutResponse> clearTimeout(
          $pb.ClientContext? ctx, ClearTimeoutRequest request) =>
      _client.invoke<ClearTimeoutResponse>(ctx, 'CommunityModerationService',
          'ClearTimeout', request, ClearTimeoutResponse());

  /// Muted words and the auto-hide threshold. Needs MANAGE_SAFETY.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<GetSafetySettingsResponse> getSafetySettings(
          $pb.ClientContext? ctx, GetSafetySettingsRequest request) =>
      _client.invoke<GetSafetySettingsResponse>(
          ctx,
          'CommunityModerationService',
          'GetSafetySettings',
          request,
          GetSafetySettingsResponse());

  /// Changes muted words and the auto-hide threshold. Needs MANAGE_SAFETY.
  /// The moderation log records which words were added and removed.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, TOO_MANY_MUTED_WORDS,
  /// MUTED_WORD_INVALID, THRESHOLD_INVALID.
  $async.Future<UpdateSafetySettingsResponse> updateSafetySettings(
          $pb.ClientContext? ctx, UpdateSafetySettingsRequest request) =>
      _client.invoke<UpdateSafetySettingsResponse>(
          ctx,
          'CommunityModerationService',
          'UpdateSafetySettings',
          request,
          UpdateSafetySettingsResponse());

  /// Sets a channel's slow mode (0 = off, at most 6 hours).
  /// Needs MANAGE_SAFETY.
  /// Errors: CHANNEL_NOT_FOUND, PERMISSION_DENIED, DURATION_INVALID.
  $async.Future<SetSlowModeResponse> setSlowMode(
          $pb.ClientContext? ctx, SetSlowModeRequest request) =>
      _client.invoke<SetSlowModeResponse>(ctx, 'CommunityModerationService',
          'SetSlowMode', request, SetSlowModeResponse());

  /// Hidden posts waiting for a decision, oldest first: posts hidden after
  /// reports and posts held for a muted word. Needs MODERATE_CONTENT.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<ListReviewQueueResponse> listReviewQueue(
          $pb.ClientContext? ctx, ListReviewQueueRequest request) =>
      _client.invoke<ListReviewQueueResponse>(ctx, 'CommunityModerationService',
          'ListReviewQueue', request, ListReviewQueueResponse());

  /// Decides about a hidden post: restore it to public view (its reports are
  /// cleared) or remove it for good. Needs MODERATE_CONTENT; not for the
  /// post's own author.
  /// Errors: POST_REQUIRED, THREAD_NOT_FOUND, REPLY_NOT_FOUND,
  /// PERMISSION_DENIED, CONFLICT_OF_INTEREST, POST_NOT_HIDDEN,
  /// DECISION_INVALID, REASON_TOO_LONG.
  $async.Future<ReviewPostResponse> reviewPost(
          $pb.ClientContext? ctx, ReviewPostRequest request) =>
      _client.invoke<ReviewPostResponse>(ctx, 'CommunityModerationService',
          'ReviewPost', request, ReviewPostResponse());

  /// Names the author of a post in an anonymous channel — also of one that
  /// was removed, for as long as it is retained. The use is written to the
  /// moderation log (without the author's name) and announced to the rest
  /// of the staff. Needs REVEAL_AUTHOR, or the site-wide moderator role.
  /// Refused for anyone involved (a pseudonym is one person within a
  /// thread, so this is about the whole thread): whoever wrote in the
  /// thread themselves, and whoever is mentioned, answered or was reported
  /// against by anything that author wrote in it.
  /// Errors: POST_REQUIRED, THREAD_NOT_FOUND, REPLY_NOT_FOUND,
  /// PERMISSION_DENIED, CONFLICT_OF_INTEREST, POST_NOT_ANONYMOUS,
  /// REASON_REQUIRED, REASON_TOO_LONG, RATE_LIMITED.
  $async.Future<RevealAuthorResponse> revealAuthor(
          $pb.ClientContext? ctx, RevealAuthorRequest request) =>
      _client.invoke<RevealAuthorResponse>(ctx, 'CommunityModerationService',
          'RevealAuthor', request, RevealAuthorResponse());

  /// A thread, a reply or an event as the staff may read it: what it says
  /// now — also after it was removed, for as long as it is retained — and
  /// what it said before each edit. This is what makes a report about an
  /// edited or deleted post something that can be acted on. Authors of
  /// anonymous posts stay pseudonyms. Needs MODERATE_CONTENT, or the
  /// site-wide moderator role (which it takes for a closed community).
  /// Errors: CONTENT_REQUIRED, THREAD_NOT_FOUND, REPLY_NOT_FOUND,
  /// EVENT_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<GetContentHistoryResponse> getContentHistory(
          $pb.ClientContext? ctx, GetContentHistoryRequest request) =>
      _client.invoke<GetContentHistoryResponse>(
          ctx,
          'CommunityModerationService',
          'GetContentHistory',
          request,
          GetContentHistoryResponse());

  /// The moderation log, newest first. Needs VIEW_MODERATION_LOG.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED.
  $async.Future<ListModerationLogResponse> listModerationLog(
          $pb.ClientContext? ctx, ListModerationLogRequest request) =>
      _client.invoke<ListModerationLogResponse>(
          ctx,
          'CommunityModerationService',
          'ListModerationLog',
          request,
          ListModerationLogResponse());
}

/// Events of a community: a time, a place (or online), a capacity with a
/// waitlist, RSVP, reminders and check-in.
///
/// Reading follows the community (public: everyone; otherwise members).
class CommunityEventServiceApi {
  final $pb.RpcClient _client;

  CommunityEventServiceApi(this._client);

  /// Creates an event; the caller is its organiser and is going.
  /// Needs CREATE_EVENT.
  /// Errors: COMMUNITY_NOT_FOUND, PERMISSION_DENIED, TIMED_OUT, TITLE_INVALID,
  /// DESCRIPTION_TOO_LONG, TIME_INVALID (start in the past, end before start,
  /// longer than 31 days), PLACE_INVALID, URL_INVALID, CAPACITY_INVALID,
  /// ASSET_NOT_FOUND, ASSET_NOT_READY, ASSET_NOT_IMAGE, ASSET_WRONG_PURPOSE,
  /// RATE_LIMITED.
  $async.Future<CreateEventResponse> createEvent(
          $pb.ClientContext? ctx, CreateEventRequest request) =>
      _client.invoke<CreateEventResponse>(ctx, 'CommunityEventService',
          'CreateEvent', request, CreateEventResponse());

  /// Edits an event. Raising the capacity lets people off the waitlist;
  /// moving the start tells everyone who answered. What the title, the
  /// description, the place and the link said before stays on file for the
  /// staff, and they can be reworded 30 times. The organiser, or a member
  /// with MODERATE_CONTENT.
  /// Errors: EVENT_NOT_FOUND, PERMISSION_DENIED, TIMED_OUT, EVENT_CANCELLED,
  /// TOO_MANY_EDITS, RATE_LIMITED, plus the validation errors of CreateEvent.
  $async.Future<UpdateEventResponse> updateEvent(
          $pb.ClientContext? ctx, UpdateEventRequest request) =>
      _client.invoke<UpdateEventResponse>(ctx, 'CommunityEventService',
          'UpdateEvent', request, UpdateEventResponse());

  /// Calls an event off; it stays visible as cancelled and everyone who
  /// answered is told. The organiser, or a member with MODERATE_CONTENT.
  /// Errors: EVENT_NOT_FOUND, PERMISSION_DENIED, TIMED_OUT, REASON_TOO_LONG.
  $async.Future<CancelEventResponse> cancelEvent(
          $pb.ClientContext? ctx, CancelEventRequest request) =>
      _client.invoke<CancelEventResponse>(ctx, 'CommunityEventService',
          'CancelEvent', request, CancelEventResponse());

  /// Removes an event. The organiser, or a member with MODERATE_CONTENT.
  /// Errors: EVENT_NOT_FOUND, PERMISSION_DENIED, TIMED_OUT.
  $async.Future<DeleteEventResponse> deleteEvent(
          $pb.ClientContext? ctx, DeleteEventRequest request) =>
      _client.invoke<DeleteEventResponse>(ctx, 'CommunityEventService',
          'DeleteEvent', request, DeleteEventResponse());

  /// One event.
  /// Errors: EVENT_NOT_FOUND, NOT_A_MEMBER.
  $async.Future<GetEventResponse> getEvent(
          $pb.ClientContext? ctx, GetEventRequest request) =>
      _client.invoke<GetEventResponse>(ctx, 'CommunityEventService', 'GetEvent',
          request, GetEventResponse());

  /// The community's calendar: events overlapping a time range, earliest
  /// first. Without a range: upcoming and running events (or past ones,
  /// latest first).
  /// Errors: COMMUNITY_NOT_FOUND, NOT_A_MEMBER, RANGE_INVALID.
  $async.Future<ListEventsResponse> listEvents(
          $pb.ClientContext? ctx, ListEventsRequest request) =>
      _client.invoke<ListEventsResponse>(ctx, 'CommunityEventService',
          'ListEvents', request, ListEventsResponse());

  /// The caller's calendar across communities: upcoming and running events
  /// they are going to, waitlisted for or interested in, earliest first.
  $async.Future<ListMyEventsResponse> listMyEvents(
          $pb.ClientContext? ctx, ListMyEventsRequest request) =>
      _client.invoke<ListMyEventsResponse>(ctx, 'CommunityEventService',
          'ListMyEvents', request, ListMyEventsResponse());

  /// Answers an event: going, interested or not going. When the event is
  /// full, "going" puts the caller on the waitlist; whoever is first on it
  /// moves up automatically when a place frees. Members only.
  /// Errors: EVENT_NOT_FOUND, NOT_A_MEMBER, TIMED_OUT, EVENT_CANCELLED,
  /// EVENT_ENDED, ANSWER_INVALID.
  $async.Future<RsvpResponse> rsvp(
          $pb.ClientContext? ctx, RsvpRequest request) =>
      _client.invoke<RsvpResponse>(
          ctx, 'CommunityEventService', 'Rsvp', request, RsvpResponse());

  /// Who answered, by answer. Members see who is going, waitlisted and
  /// interested; check-in times are for the organiser and the staff.
  /// Errors: EVENT_NOT_FOUND, NOT_A_MEMBER.
  $async.Future<ListAttendeesResponse> listAttendees(
          $pb.ClientContext? ctx, ListAttendeesRequest request) =>
      _client.invoke<ListAttendeesResponse>(ctx, 'CommunityEventService',
          'ListAttendees', request, ListAttendeesResponse());

  /// The code the organiser shows at the venue. It changes every minute or
  /// so; attendees enter the one on screen. The organiser, or a member with
  /// MODERATE_CONTENT.
  /// Errors: EVENT_NOT_FOUND, PERMISSION_DENIED, EVENT_CANCELLED,
  /// CHECK_IN_CLOSED (opens 1 hour before the start, closes 6 hours after the
  /// end).
  $async.Future<GetCheckInCodeResponse> getCheckInCode(
          $pb.ClientContext? ctx, GetCheckInCodeRequest request) =>
      _client.invoke<GetCheckInCodeResponse>(ctx, 'CommunityEventService',
          'GetCheckInCode', request, GetCheckInCodeResponse());

  /// Checks the caller in with the code on the organiser's screen. Anyone
  /// who is going may check in; checking in twice changes nothing.
  /// Errors: EVENT_NOT_FOUND, NOT_A_MEMBER, NOT_GOING, EVENT_CANCELLED,
  /// CHECK_IN_CLOSED, CODE_INVALID, RATE_LIMITED.
  $async.Future<CheckInResponse> checkIn(
          $pb.ClientContext? ctx, CheckInRequest request) =>
      _client.invoke<CheckInResponse>(
          ctx, 'CommunityEventService', 'CheckIn', request, CheckInResponse());

  /// Checks an attendee in by hand (a dead phone): a member who answered
  /// that they are going. The organiser confirms that answer and cannot
  /// give one for the member. The organiser, or a member with
  /// MODERATE_CONTENT.
  /// Errors: EVENT_NOT_FOUND, PERMISSION_DENIED, MEMBER_NOT_FOUND, NOT_GOING,
  /// EVENT_CANCELLED, CHECK_IN_CLOSED, RATE_LIMITED.
  $async.Future<CheckInAttendeeResponse> checkInAttendee(
          $pb.ClientContext? ctx, CheckInAttendeeRequest request) =>
      _client.invoke<CheckInAttendeeResponse>(ctx, 'CommunityEventService',
          'CheckInAttendee', request, CheckInAttendeeResponse());
}

/// Finding communities. Only listed communities (public and restricted) ever
/// appear; hidden ones are reached by invite. Works anonymously unless noted.
class CommunityDiscoveryServiceApi {
  final $pb.RpcClient _client;

  CommunityDiscoveryServiceApi(this._client);

  /// The directory: listed communities by category, tag, language and name.
  /// Errors: QUERY_TOO_LONG, TAG_INVALID, SORT_INVALID, RATE_LIMITED.
  $async.Future<ListDirectoryResponse> listDirectory(
          $pb.ClientContext? ctx, ListDirectoryRequest request) =>
      _client.invoke<ListDirectoryResponse>(ctx, 'CommunityDiscoveryService',
          'ListDirectory', request, ListDirectoryResponse());

  /// Communities that are growing and busy right now, best first. The score
  /// (new members and posts of the last week, relative to size) is
  /// recomputed by a worker.
  $async.Future<ListTrendingResponse> listTrending(
          $pb.ClientContext? ctx, ListTrendingRequest request) =>
      _client.invoke<ListTrendingResponse>(ctx, 'CommunityDiscoveryService',
          'ListTrending', request, ListTrendingResponse());

  /// Public communities the caller's friends are in — only friends who show
  /// that membership on their profile — with those friends, most friends
  /// first. Communities the caller is in are left out. Signed-in only.
  $async.Future<ListFriendsCommunitiesResponse> listFriendsCommunities(
          $pb.ClientContext? ctx, ListFriendsCommunitiesRequest request) =>
      _client.invoke<ListFriendsCommunitiesResponse>(
          ctx,
          'CommunityDiscoveryService',
          'ListFriendsCommunities',
          request,
          ListFriendsCommunitiesResponse());

  /// SCHOOL and CLUB communities of the caller's school (the school name on
  /// their profile), largest first. Empty when the caller set no school.
  /// Signed-in only.
  $async.Future<ListSchoolCommunitiesResponse> listSchoolCommunities(
          $pb.ClientContext? ctx, ListSchoolCommunitiesRequest request) =>
      _client.invoke<ListSchoolCommunitiesResponse>(
          ctx,
          'CommunityDiscoveryService',
          'ListSchoolCommunities',
          request,
          ListSchoolCommunitiesResponse());

  /// The most used tags among listed communities, optionally of one category.
  $async.Future<ListPopularTagsResponse> listPopularTags(
          $pb.ClientContext? ctx, ListPopularTagsRequest request) =>
      _client.invoke<ListPopularTagsResponse>(ctx, 'CommunityDiscoveryService',
          'ListPopularTags', request, ListPopularTagsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
