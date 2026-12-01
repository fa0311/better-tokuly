// This is a generated file - do not edit.
//
// Generated from tokuly/video/v1/video.proto.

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
import '../../media/v1/media.pb.dart' as $2;
import 'video.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'video.pbenum.dart';

/// A link shown on the channel's about tab.
class ChannelLink extends $pb.GeneratedMessage {
  factory ChannelLink({
    $core.String? title,
    $core.String? url,
  }) {
    final result = ChannelLink._();
    if (title != null) result.title = title;
    if (url != null) result.url = url;
    return result;
  }

  ChannelLink._();

  factory ChannelLink.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelLink()..mergeFromBuffer(data, registry);
  factory ChannelLink.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelLink()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChannelLink',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ChannelLink.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelLink clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelLink copyWith(void Function(ChannelLink) updates) =>
      super.copyWith((message) => updates(message as ChannelLink))
          as ChannelLink;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChannelLink() / ChannelLink.new instead')
  static ChannelLink create() => ChannelLink._();
  static $pb.GeneratedMessage $_createMessage() => ChannelLink._();
  @$core.override
  ChannelLink createEmptyInstance() => ChannelLink._();
  @$core.pragma('dart2js:noInline')
  static ChannelLink getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChannelLink>(
          ChannelLink.$_createMessage);
  static ChannelLink? _defaultInstance;

  /// At most 30 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// http(s) URL, at most 500 characters.
  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);
}

/// What the caller has to do with a channel. Unset for anonymous callers.
class ChannelViewerState extends $pb.GeneratedMessage {
  factory ChannelViewerState({
    $core.bool? isOwner,
    $core.bool? subscribed,
    NotificationLevel? notificationLevel,
    $0.Timestamp? subscribedAt,
    $core.bool? isDefault,
  }) {
    final result = ChannelViewerState._();
    if (isOwner != null) result.isOwner = isOwner;
    if (subscribed != null) result.subscribed = subscribed;
    if (notificationLevel != null) result.notificationLevel = notificationLevel;
    if (subscribedAt != null) result.subscribedAt = subscribedAt;
    if (isDefault != null) result.isDefault = isDefault;
    return result;
  }

  ChannelViewerState._();

  factory ChannelViewerState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelViewerState()..mergeFromBuffer(data, registry);
  factory ChannelViewerState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelViewerState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChannelViewerState',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ChannelViewerState.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'isOwner')
    ..aOB(2, _omitFieldNames ? '' : 'subscribed')
    ..aE<NotificationLevel>(3, _omitFieldNames ? '' : 'notificationLevel',
        enumValues: NotificationLevel.values)
    ..aOM<$0.Timestamp>(4, _omitFieldNames ? '' : 'subscribedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'isDefault')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelViewerState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelViewerState copyWith(void Function(ChannelViewerState) updates) =>
      super.copyWith((message) => updates(message as ChannelViewerState))
          as ChannelViewerState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChannelViewerState() / ChannelViewerState.new instead')
  static ChannelViewerState create() => ChannelViewerState._();
  static $pb.GeneratedMessage $_createMessage() => ChannelViewerState._();
  @$core.override
  ChannelViewerState createEmptyInstance() => ChannelViewerState._();
  @$core.pragma('dart2js:noInline')
  static ChannelViewerState getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ChannelViewerState>(
          ChannelViewerState.$_createMessage);
  static ChannelViewerState? _defaultInstance;

  /// The channel belongs to the caller.
  @$pb.TagNumber(1)
  $core.bool get isOwner => $_getBF(0);
  @$pb.TagNumber(1)
  set isOwner($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasIsOwner() => $_has(0);
  @$pb.TagNumber(1)
  void clearIsOwner() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get subscribed => $_getBF(1);
  @$pb.TagNumber(2)
  set subscribed($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSubscribed() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubscribed() => $_clearField(2);

  /// Only meaningful while `subscribed`.
  @$pb.TagNumber(3)
  NotificationLevel get notificationLevel => $_getN(2);
  @$pb.TagNumber(3)
  set notificationLevel(NotificationLevel value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasNotificationLevel() => $_has(2);
  @$pb.TagNumber(3)
  void clearNotificationLevel() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.Timestamp get subscribedAt => $_getN(3);
  @$pb.TagNumber(4)
  set subscribedAt($0.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSubscribedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubscribedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Timestamp ensureSubscribedAt() => $_ensure(3);

  /// The channel is the caller's default posting identity.
  @$pb.TagNumber(5)
  $core.bool get isDefault => $_getBF(4);
  @$pb.TagNumber(5)
  set isDefault($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasIsDefault() => $_has(4);
  @$pb.TagNumber(5)
  void clearIsDefault() => $_clearField(5);
}

/// A channel page header and about tab.
class Channel extends $pb.GeneratedMessage {
  factory Channel({
    $1.ChannelSummary? summary,
    $core.String? description,
    $1.Image? banner,
    $core.Iterable<ChannelLink>? links,
    $fixnum.Int64? videoCount,
    $fixnum.Int64? viewCount,
    $0.Timestamp? createdAt,
    $core.String? trailerVideoId,
    ChannelViewerState? viewer,
  }) {
    final result = Channel._();
    if (summary != null) result.summary = summary;
    if (description != null) result.description = description;
    if (banner != null) result.banner = banner;
    if (links != null) result.links.addAll(links);
    if (videoCount != null) result.videoCount = videoCount;
    if (viewCount != null) result.viewCount = viewCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (trailerVideoId != null) result.trailerVideoId = trailerVideoId;
    if (viewer != null) result.viewer = viewer;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: Channel.$_createMessage)
    ..aOM<$1.ChannelSummary>(1, _omitFieldNames ? '' : 'summary',
        subBuilder: $1.ChannelSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aOM<$1.Image>(3, _omitFieldNames ? '' : 'banner',
        subBuilder: $1.Image.$_createMessage)
    ..pPM<ChannelLink>(4, _omitFieldNames ? '' : 'links',
        subBuilder: ChannelLink.$_createMessage)
    ..aInt64(5, _omitFieldNames ? '' : 'videoCount')
    ..aInt64(6, _omitFieldNames ? '' : 'viewCount')
    ..aOM<$0.Timestamp>(7, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'trailerVideoId')
    ..aOM<ChannelViewerState>(9, _omitFieldNames ? '' : 'viewer',
        subBuilder: ChannelViewerState.$_createMessage)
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
  $1.ChannelSummary get summary => $_getN(0);
  @$pb.TagNumber(1)
  set summary($1.ChannelSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSummary() => $_has(0);
  @$pb.TagNumber(1)
  void clearSummary() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.ChannelSummary ensureSummary() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Image get banner => $_getN(2);
  @$pb.TagNumber(3)
  set banner($1.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBanner() => $_has(2);
  @$pb.TagNumber(3)
  void clearBanner() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Image ensureBanner() => $_ensure(2);

  @$pb.TagNumber(4)
  $pb.PbList<ChannelLink> get links => $_getList(3);

  /// Videos listed on the channel page for everyone (PUBLIC and NO_FEED).
  @$pb.TagNumber(5)
  $fixnum.Int64 get videoCount => $_getI64(4);
  @$pb.TagNumber(5)
  set videoCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasVideoCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearVideoCount() => $_clearField(5);

  /// Views of all the channel's videos.
  @$pb.TagNumber(6)
  $fixnum.Int64 get viewCount => $_getI64(5);
  @$pb.TagNumber(6)
  set viewCount($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasViewCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearViewCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $0.Timestamp get createdAt => $_getN(6);
  @$pb.TagNumber(7)
  set createdAt($0.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCreatedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearCreatedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.Timestamp ensureCreatedAt() => $_ensure(6);

  /// Short ID of the video featured at the top of the page; empty when none.
  @$pb.TagNumber(8)
  $core.String get trailerVideoId => $_getSZ(7);
  @$pb.TagNumber(8)
  set trailerVideoId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasTrailerVideoId() => $_has(7);
  @$pb.TagNumber(8)
  void clearTrailerVideoId() => $_clearField(8);

  @$pb.TagNumber(9)
  ChannelViewerState get viewer => $_getN(8);
  @$pb.TagNumber(9)
  set viewer(ChannelViewerState value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasViewer() => $_has(8);
  @$pb.TagNumber(9)
  void clearViewer() => $_clearField(9);
  @$pb.TagNumber(9)
  ChannelViewerState ensureViewer() => $_ensure(8);
}

class CreateChannelRequest extends $pb.GeneratedMessage {
  factory CreateChannelRequest({
    $core.String? handle,
    $core.String? name,
    $core.String? description,
    $core.String? iconAssetId,
    $core.String? bannerAssetId,
    $core.Iterable<ChannelLink>? links,
  }) {
    final result = CreateChannelRequest._();
    if (handle != null) result.handle = handle;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    if (bannerAssetId != null) result.bannerAssetId = bannerAssetId;
    if (links != null) result.links.addAll(links);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CreateChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'handle')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOS(4, _omitFieldNames ? '' : 'iconAssetId')
    ..aOS(5, _omitFieldNames ? '' : 'bannerAssetId')
    ..pPM<ChannelLink>(6, _omitFieldNames ? '' : 'links',
        subBuilder: ChannelLink.$_createMessage)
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

  /// 3-24 characters: a-z, 0-9, `_`, `-`; unique among channels.
  @$pb.TagNumber(1)
  $core.String get handle => $_getSZ(0);
  @$pb.TagNumber(1)
  set handle($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHandle() => $_has(0);
  @$pb.TagNumber(1)
  void clearHandle() => $_clearField(1);

  /// 1-50 characters.
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// At most 1000 characters.
  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  /// A READY image upload with `ASSET_PURPOSE_CHANNEL_ICON`; empty = none.
  @$pb.TagNumber(4)
  $core.String get iconAssetId => $_getSZ(3);
  @$pb.TagNumber(4)
  set iconAssetId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasIconAssetId() => $_has(3);
  @$pb.TagNumber(4)
  void clearIconAssetId() => $_clearField(4);

  /// A READY image upload with `ASSET_PURPOSE_CHANNEL_BANNER`; empty = none.
  @$pb.TagNumber(5)
  $core.String get bannerAssetId => $_getSZ(4);
  @$pb.TagNumber(5)
  set bannerAssetId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBannerAssetId() => $_has(4);
  @$pb.TagNumber(5)
  void clearBannerAssetId() => $_clearField(5);

  /// At most 5.
  @$pb.TagNumber(6)
  $pb.PbList<ChannelLink> get links => $_getList(5);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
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

/// Wrapper so "replace the links" can be told apart from "leave them".
class ChannelLinkList extends $pb.GeneratedMessage {
  factory ChannelLinkList({
    $core.Iterable<ChannelLink>? links,
  }) {
    final result = ChannelLinkList._();
    if (links != null) result.links.addAll(links);
    return result;
  }

  ChannelLinkList._();

  factory ChannelLinkList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelLinkList()..mergeFromBuffer(data, registry);
  factory ChannelLinkList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelLinkList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChannelLinkList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ChannelLinkList.$_createMessage)
    ..pPM<ChannelLink>(1, _omitFieldNames ? '' : 'links',
        subBuilder: ChannelLink.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelLinkList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelLinkList copyWith(void Function(ChannelLinkList) updates) =>
      super.copyWith((message) => updates(message as ChannelLinkList))
          as ChannelLinkList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChannelLinkList() / ChannelLinkList.new instead')
  static ChannelLinkList create() => ChannelLinkList._();
  static $pb.GeneratedMessage $_createMessage() => ChannelLinkList._();
  @$core.override
  ChannelLinkList createEmptyInstance() => ChannelLinkList._();
  @$core.pragma('dart2js:noInline')
  static ChannelLinkList getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChannelLinkList>(
          ChannelLinkList.$_createMessage);
  static ChannelLinkList? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ChannelLink> get links => $_getList(0);
}

class UpdateChannelRequest extends $pb.GeneratedMessage {
  factory UpdateChannelRequest({
    $core.String? channelId,
    $core.String? handle,
    $core.String? name,
    $core.String? description,
    $core.String? iconAssetId,
    $core.String? bannerAssetId,
    ChannelLinkList? links,
    $core.String? trailerVideoId,
  }) {
    final result = UpdateChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    if (handle != null) result.handle = handle;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    if (bannerAssetId != null) result.bannerAssetId = bannerAssetId;
    if (links != null) result.links = links;
    if (trailerVideoId != null) result.trailerVideoId = trailerVideoId;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdateChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'handle')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOS(5, _omitFieldNames ? '' : 'iconAssetId')
    ..aOS(6, _omitFieldNames ? '' : 'bannerAssetId')
    ..aOM<ChannelLinkList>(7, _omitFieldNames ? '' : 'links',
        subBuilder: ChannelLinkList.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'trailerVideoId')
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

  /// Empty string removes the icon.
  @$pb.TagNumber(5)
  $core.String get iconAssetId => $_getSZ(4);
  @$pb.TagNumber(5)
  set iconAssetId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasIconAssetId() => $_has(4);
  @$pb.TagNumber(5)
  void clearIconAssetId() => $_clearField(5);

  /// Empty string removes the banner.
  @$pb.TagNumber(6)
  $core.String get bannerAssetId => $_getSZ(5);
  @$pb.TagNumber(6)
  set bannerAssetId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasBannerAssetId() => $_has(5);
  @$pb.TagNumber(6)
  void clearBannerAssetId() => $_clearField(6);

  @$pb.TagNumber(7)
  ChannelLinkList get links => $_getN(6);
  @$pb.TagNumber(7)
  set links(ChannelLinkList value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasLinks() => $_has(6);
  @$pb.TagNumber(7)
  void clearLinks() => $_clearField(7);
  @$pb.TagNumber(7)
  ChannelLinkList ensureLinks() => $_ensure(6);

  /// A public video of this channel to feature; empty string = none.
  @$pb.TagNumber(8)
  $core.String get trailerVideoId => $_getSZ(7);
  @$pb.TagNumber(8)
  set trailerVideoId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasTrailerVideoId() => $_has(7);
  @$pb.TagNumber(8)
  void clearTrailerVideoId() => $_clearField(8);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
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

class ListMyChannelsRequest extends $pb.GeneratedMessage {
  factory ListMyChannelsRequest() => ListMyChannelsRequest._();

  ListMyChannelsRequest._();

  factory ListMyChannelsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyChannelsRequest()..mergeFromBuffer(data, registry);
  factory ListMyChannelsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyChannelsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyChannelsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListMyChannelsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyChannelsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyChannelsRequest copyWith(
          void Function(ListMyChannelsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyChannelsRequest))
          as ListMyChannelsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyChannelsRequest() / ListMyChannelsRequest.new instead')
  static ListMyChannelsRequest create() => ListMyChannelsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyChannelsRequest._();
  @$core.override
  ListMyChannelsRequest createEmptyInstance() => ListMyChannelsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyChannelsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyChannelsRequest>(
          ListMyChannelsRequest.$_createMessage);
  static ListMyChannelsRequest? _defaultInstance;
}

class ListMyChannelsResponse extends $pb.GeneratedMessage {
  factory ListMyChannelsResponse({
    $core.Iterable<Channel>? channels,
    $core.int? maxChannels,
  }) {
    final result = ListMyChannelsResponse._();
    if (channels != null) result.channels.addAll(channels);
    if (maxChannels != null) result.maxChannels = maxChannels;
    return result;
  }

  ListMyChannelsResponse._();

  factory ListMyChannelsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyChannelsResponse()..mergeFromBuffer(data, registry);
  factory ListMyChannelsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyChannelsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyChannelsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListMyChannelsResponse.$_createMessage)
    ..pPM<Channel>(1, _omitFieldNames ? '' : 'channels',
        subBuilder: Channel.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'maxChannels')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyChannelsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyChannelsResponse copyWith(
          void Function(ListMyChannelsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyChannelsResponse))
          as ListMyChannelsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyChannelsResponse() / ListMyChannelsResponse.new instead')
  static ListMyChannelsResponse create() => ListMyChannelsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyChannelsResponse._();
  @$core.override
  ListMyChannelsResponse createEmptyInstance() => ListMyChannelsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyChannelsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyChannelsResponse>(
          ListMyChannelsResponse.$_createMessage);
  static ListMyChannelsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Channel> get channels => $_getList(0);

  /// How many channels one account may own.
  @$pb.TagNumber(2)
  $core.int get maxChannels => $_getIZ(1);
  @$pb.TagNumber(2)
  set maxChannels($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMaxChannels() => $_has(1);
  @$pb.TagNumber(2)
  void clearMaxChannels() => $_clearField(2);
}

class SetDefaultChannelRequest extends $pb.GeneratedMessage {
  factory SetDefaultChannelRequest({
    $core.String? channelId,
  }) {
    final result = SetDefaultChannelRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  SetDefaultChannelRequest._();

  factory SetDefaultChannelRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDefaultChannelRequest()..mergeFromBuffer(data, registry);
  factory SetDefaultChannelRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDefaultChannelRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetDefaultChannelRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetDefaultChannelRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDefaultChannelRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDefaultChannelRequest copyWith(
          void Function(SetDefaultChannelRequest) updates) =>
      super.copyWith((message) => updates(message as SetDefaultChannelRequest))
          as SetDefaultChannelRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetDefaultChannelRequest() / SetDefaultChannelRequest.new instead')
  static SetDefaultChannelRequest create() => SetDefaultChannelRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetDefaultChannelRequest._();
  @$core.override
  SetDefaultChannelRequest createEmptyInstance() =>
      SetDefaultChannelRequest._();
  @$core.pragma('dart2js:noInline')
  static SetDefaultChannelRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetDefaultChannelRequest>(
          SetDefaultChannelRequest.$_createMessage);
  static SetDefaultChannelRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class SetDefaultChannelResponse extends $pb.GeneratedMessage {
  factory SetDefaultChannelResponse({
    Channel? channel,
  }) {
    final result = SetDefaultChannelResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  SetDefaultChannelResponse._();

  factory SetDefaultChannelResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDefaultChannelResponse()..mergeFromBuffer(data, registry);
  factory SetDefaultChannelResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDefaultChannelResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetDefaultChannelResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetDefaultChannelResponse.$_createMessage)
    ..aOM<Channel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: Channel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDefaultChannelResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDefaultChannelResponse copyWith(
          void Function(SetDefaultChannelResponse) updates) =>
      super.copyWith((message) => updates(message as SetDefaultChannelResponse))
          as SetDefaultChannelResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetDefaultChannelResponse() / SetDefaultChannelResponse.new instead')
  static SetDefaultChannelResponse create() => SetDefaultChannelResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetDefaultChannelResponse._();
  @$core.override
  SetDefaultChannelResponse createEmptyInstance() =>
      SetDefaultChannelResponse._();
  @$core.pragma('dart2js:noInline')
  static SetDefaultChannelResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetDefaultChannelResponse>(
          SetDefaultChannelResponse.$_createMessage);
  static SetDefaultChannelResponse? _defaultInstance;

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

class CheckChannelHandleRequest extends $pb.GeneratedMessage {
  factory CheckChannelHandleRequest({
    $core.String? handle,
  }) {
    final result = CheckChannelHandleRequest._();
    if (handle != null) result.handle = handle;
    return result;
  }

  CheckChannelHandleRequest._();

  factory CheckChannelHandleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckChannelHandleRequest()..mergeFromBuffer(data, registry);
  factory CheckChannelHandleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckChannelHandleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckChannelHandleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CheckChannelHandleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'handle')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckChannelHandleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckChannelHandleRequest copyWith(
          void Function(CheckChannelHandleRequest) updates) =>
      super.copyWith((message) => updates(message as CheckChannelHandleRequest))
          as CheckChannelHandleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CheckChannelHandleRequest() / CheckChannelHandleRequest.new instead')
  static CheckChannelHandleRequest create() => CheckChannelHandleRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CheckChannelHandleRequest._();
  @$core.override
  CheckChannelHandleRequest createEmptyInstance() =>
      CheckChannelHandleRequest._();
  @$core.pragma('dart2js:noInline')
  static CheckChannelHandleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckChannelHandleRequest>(
          CheckChannelHandleRequest.$_createMessage);
  static CheckChannelHandleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get handle => $_getSZ(0);
  @$pb.TagNumber(1)
  set handle($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHandle() => $_has(0);
  @$pb.TagNumber(1)
  void clearHandle() => $_clearField(1);
}

class CheckChannelHandleResponse extends $pb.GeneratedMessage {
  factory CheckChannelHandleResponse({
    $core.bool? available,
    $core.String? normalized,
    $core.String? reason,
  }) {
    final result = CheckChannelHandleResponse._();
    if (available != null) result.available = available;
    if (normalized != null) result.normalized = normalized;
    if (reason != null) result.reason = reason;
    return result;
  }

  CheckChannelHandleResponse._();

  factory CheckChannelHandleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckChannelHandleResponse()..mergeFromBuffer(data, registry);
  factory CheckChannelHandleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckChannelHandleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckChannelHandleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CheckChannelHandleResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'available')
    ..aOS(2, _omitFieldNames ? '' : 'normalized')
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckChannelHandleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckChannelHandleResponse copyWith(
          void Function(CheckChannelHandleResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CheckChannelHandleResponse))
          as CheckChannelHandleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CheckChannelHandleResponse() / CheckChannelHandleResponse.new instead')
  static CheckChannelHandleResponse create() => CheckChannelHandleResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CheckChannelHandleResponse._();
  @$core.override
  CheckChannelHandleResponse createEmptyInstance() =>
      CheckChannelHandleResponse._();
  @$core.pragma('dart2js:noInline')
  static CheckChannelHandleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckChannelHandleResponse>(
          CheckChannelHandleResponse.$_createMessage);
  static CheckChannelHandleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get available => $_getBF(0);
  @$pb.TagNumber(1)
  set available($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAvailable() => $_has(0);
  @$pb.TagNumber(1)
  void clearAvailable() => $_clearField(1);

  /// The handle as it would be stored (lowercase, no '@'); empty when invalid.
  @$pb.TagNumber(2)
  $core.String get normalized => $_getSZ(1);
  @$pb.TagNumber(2)
  set normalized($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNormalized() => $_has(1);
  @$pb.TagNumber(2)
  void clearNormalized() => $_clearField(2);

  /// Why it is not available: HANDLE_INVALID, HANDLE_RESERVED or HANDLE_TAKEN.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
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
    Channel? channel,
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetChannelResponse.$_createMessage)
    ..aOM<Channel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: Channel.$_createMessage)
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

/// One block of a channel's home tab: `videos` or `playlists`, by `kind`.
class ChannelSection extends $pb.GeneratedMessage {
  factory ChannelSection({
    ChannelSectionKind? kind,
    $core.Iterable<VideoSummary>? videos,
    $core.Iterable<Playlist>? playlists,
  }) {
    final result = ChannelSection._();
    if (kind != null) result.kind = kind;
    if (videos != null) result.videos.addAll(videos);
    if (playlists != null) result.playlists.addAll(playlists);
    return result;
  }

  ChannelSection._();

  factory ChannelSection.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelSection()..mergeFromBuffer(data, registry);
  factory ChannelSection.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChannelSection()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChannelSection',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ChannelSection.$_createMessage)
    ..aE<ChannelSectionKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: ChannelSectionKind.values)
    ..pPM<VideoSummary>(2, _omitFieldNames ? '' : 'videos',
        subBuilder: VideoSummary.$_createMessage)
    ..pPM<Playlist>(3, _omitFieldNames ? '' : 'playlists',
        subBuilder: Playlist.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelSection clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChannelSection copyWith(void Function(ChannelSection) updates) =>
      super.copyWith((message) => updates(message as ChannelSection))
          as ChannelSection;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChannelSection() / ChannelSection.new instead')
  static ChannelSection create() => ChannelSection._();
  static $pb.GeneratedMessage $_createMessage() => ChannelSection._();
  @$core.override
  ChannelSection createEmptyInstance() => ChannelSection._();
  @$core.pragma('dart2js:noInline')
  static ChannelSection getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChannelSection>(
          ChannelSection.$_createMessage);
  static ChannelSection? _defaultInstance;

  @$pb.TagNumber(1)
  ChannelSectionKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(ChannelSectionKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<VideoSummary> get videos => $_getList(1);

  @$pb.TagNumber(3)
  $pb.PbList<Playlist> get playlists => $_getList(2);
}

class GetChannelPageRequest extends $pb.GeneratedMessage {
  factory GetChannelPageRequest({
    $core.String? channelId,
  }) {
    final result = GetChannelPageRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  GetChannelPageRequest._();

  factory GetChannelPageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelPageRequest()..mergeFromBuffer(data, registry);
  factory GetChannelPageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelPageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelPageRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetChannelPageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelPageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelPageRequest copyWith(
          void Function(GetChannelPageRequest) updates) =>
      super.copyWith((message) => updates(message as GetChannelPageRequest))
          as GetChannelPageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetChannelPageRequest() / GetChannelPageRequest.new instead')
  static GetChannelPageRequest create() => GetChannelPageRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetChannelPageRequest._();
  @$core.override
  GetChannelPageRequest createEmptyInstance() => GetChannelPageRequest._();
  @$core.pragma('dart2js:noInline')
  static GetChannelPageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelPageRequest>(
          GetChannelPageRequest.$_createMessage);
  static GetChannelPageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class GetChannelPageResponse extends $pb.GeneratedMessage {
  factory GetChannelPageResponse({
    Channel? channel,
    $core.Iterable<ChannelSection>? sections,
  }) {
    final result = GetChannelPageResponse._();
    if (channel != null) result.channel = channel;
    if (sections != null) result.sections.addAll(sections);
    return result;
  }

  GetChannelPageResponse._();

  factory GetChannelPageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelPageResponse()..mergeFromBuffer(data, registry);
  factory GetChannelPageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelPageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelPageResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetChannelPageResponse.$_createMessage)
    ..aOM<Channel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: Channel.$_createMessage)
    ..pPM<ChannelSection>(2, _omitFieldNames ? '' : 'sections',
        subBuilder: ChannelSection.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelPageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelPageResponse copyWith(
          void Function(GetChannelPageResponse) updates) =>
      super.copyWith((message) => updates(message as GetChannelPageResponse))
          as GetChannelPageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetChannelPageResponse() / GetChannelPageResponse.new instead')
  static GetChannelPageResponse create() => GetChannelPageResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetChannelPageResponse._();
  @$core.override
  GetChannelPageResponse createEmptyInstance() => GetChannelPageResponse._();
  @$core.pragma('dart2js:noInline')
  static GetChannelPageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelPageResponse>(
          GetChannelPageResponse.$_createMessage);
  static GetChannelPageResponse? _defaultInstance;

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

  @$pb.TagNumber(2)
  $pb.PbList<ChannelSection> get sections => $_getList(1);
}

class ListChannelVideosRequest extends $pb.GeneratedMessage {
  factory ListChannelVideosRequest({
    $core.String? channelId,
    ChannelVideoSort? sort,
    VideoOrigin? origin,
    $1.PageRequest? page,
  }) {
    final result = ListChannelVideosRequest._();
    if (channelId != null) result.channelId = channelId;
    if (sort != null) result.sort = sort;
    if (origin != null) result.origin = origin;
    if (page != null) result.page = page;
    return result;
  }

  ListChannelVideosRequest._();

  factory ListChannelVideosRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelVideosRequest()..mergeFromBuffer(data, registry);
  factory ListChannelVideosRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelVideosRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelVideosRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListChannelVideosRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<ChannelVideoSort>(2, _omitFieldNames ? '' : 'sort',
        enumValues: ChannelVideoSort.values)
    ..aE<VideoOrigin>(3, _omitFieldNames ? '' : 'origin',
        enumValues: VideoOrigin.values)
    ..aOM<$1.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelVideosRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelVideosRequest copyWith(
          void Function(ListChannelVideosRequest) updates) =>
      super.copyWith((message) => updates(message as ListChannelVideosRequest))
          as ListChannelVideosRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelVideosRequest() / ListChannelVideosRequest.new instead')
  static ListChannelVideosRequest create() => ListChannelVideosRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListChannelVideosRequest._();
  @$core.override
  ListChannelVideosRequest createEmptyInstance() =>
      ListChannelVideosRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChannelVideosRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelVideosRequest>(
          ListChannelVideosRequest.$_createMessage);
  static ListChannelVideosRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  ChannelVideoSort get sort => $_getN(1);
  @$pb.TagNumber(2)
  set sort(ChannelVideoSort value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSort() => $_has(1);
  @$pb.TagNumber(2)
  void clearSort() => $_clearField(2);

  /// Only videos of this origin; unspecified = all.
  @$pb.TagNumber(3)
  VideoOrigin get origin => $_getN(2);
  @$pb.TagNumber(3)
  set origin(VideoOrigin value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasOrigin() => $_has(2);
  @$pb.TagNumber(3)
  void clearOrigin() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.PageRequest get page => $_getN(3);
  @$pb.TagNumber(4)
  set page($1.PageRequest value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPage() => $_has(3);
  @$pb.TagNumber(4)
  void clearPage() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.PageRequest ensurePage() => $_ensure(3);
}

class ListChannelVideosResponse extends $pb.GeneratedMessage {
  factory ListChannelVideosResponse({
    $core.Iterable<VideoSummary>? videos,
    $1.PageInfo? page,
  }) {
    final result = ListChannelVideosResponse._();
    if (videos != null) result.videos.addAll(videos);
    if (page != null) result.page = page;
    return result;
  }

  ListChannelVideosResponse._();

  factory ListChannelVideosResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelVideosResponse()..mergeFromBuffer(data, registry);
  factory ListChannelVideosResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelVideosResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelVideosResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListChannelVideosResponse.$_createMessage)
    ..pPM<VideoSummary>(1, _omitFieldNames ? '' : 'videos',
        subBuilder: VideoSummary.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelVideosResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelVideosResponse copyWith(
          void Function(ListChannelVideosResponse) updates) =>
      super.copyWith((message) => updates(message as ListChannelVideosResponse))
          as ListChannelVideosResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelVideosResponse() / ListChannelVideosResponse.new instead')
  static ListChannelVideosResponse create() => ListChannelVideosResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChannelVideosResponse._();
  @$core.override
  ListChannelVideosResponse createEmptyInstance() =>
      ListChannelVideosResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChannelVideosResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelVideosResponse>(
          ListChannelVideosResponse.$_createMessage);
  static ListChannelVideosResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<VideoSummary> get videos => $_getList(0);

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

class SubscribeRequest extends $pb.GeneratedMessage {
  factory SubscribeRequest({
    $core.String? channelId,
    NotificationLevel? notificationLevel,
    $core.String? sourceVideoId,
  }) {
    final result = SubscribeRequest._();
    if (channelId != null) result.channelId = channelId;
    if (notificationLevel != null) result.notificationLevel = notificationLevel;
    if (sourceVideoId != null) result.sourceVideoId = sourceVideoId;
    return result;
  }

  SubscribeRequest._();

  factory SubscribeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubscribeRequest()..mergeFromBuffer(data, registry);
  factory SubscribeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubscribeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubscribeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SubscribeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<NotificationLevel>(2, _omitFieldNames ? '' : 'notificationLevel',
        enumValues: NotificationLevel.values)
    ..aOS(3, _omitFieldNames ? '' : 'sourceVideoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubscribeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubscribeRequest copyWith(void Function(SubscribeRequest) updates) =>
      super.copyWith((message) => updates(message as SubscribeRequest))
          as SubscribeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubscribeRequest() / SubscribeRequest.new instead')
  static SubscribeRequest create() => SubscribeRequest._();
  static $pb.GeneratedMessage $_createMessage() => SubscribeRequest._();
  @$core.override
  SubscribeRequest createEmptyInstance() => SubscribeRequest._();
  @$core.pragma('dart2js:noInline')
  static SubscribeRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubscribeRequest>(
          SubscribeRequest.$_createMessage);
  static SubscribeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  /// Unspecified = PERSONALIZED for a new subscription, unchanged for an
  /// existing one.
  @$pb.TagNumber(2)
  NotificationLevel get notificationLevel => $_getN(1);
  @$pb.TagNumber(2)
  set notificationLevel(NotificationLevel value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNotificationLevel() => $_has(1);
  @$pb.TagNumber(2)
  void clearNotificationLevel() => $_clearField(2);

  /// The video the caller was watching when they subscribed, for the
  /// creator's analytics. Optional.
  @$pb.TagNumber(3)
  $core.String get sourceVideoId => $_getSZ(2);
  @$pb.TagNumber(3)
  set sourceVideoId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSourceVideoId() => $_has(2);
  @$pb.TagNumber(3)
  void clearSourceVideoId() => $_clearField(3);
}

class SubscribeResponse extends $pb.GeneratedMessage {
  factory SubscribeResponse({
    Channel? channel,
  }) {
    final result = SubscribeResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  SubscribeResponse._();

  factory SubscribeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubscribeResponse()..mergeFromBuffer(data, registry);
  factory SubscribeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubscribeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubscribeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SubscribeResponse.$_createMessage)
    ..aOM<Channel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: Channel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubscribeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubscribeResponse copyWith(void Function(SubscribeResponse) updates) =>
      super.copyWith((message) => updates(message as SubscribeResponse))
          as SubscribeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubscribeResponse() / SubscribeResponse.new instead')
  static SubscribeResponse create() => SubscribeResponse._();
  static $pb.GeneratedMessage $_createMessage() => SubscribeResponse._();
  @$core.override
  SubscribeResponse createEmptyInstance() => SubscribeResponse._();
  @$core.pragma('dart2js:noInline')
  static SubscribeResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubscribeResponse>(
          SubscribeResponse.$_createMessage);
  static SubscribeResponse? _defaultInstance;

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

class UnsubscribeRequest extends $pb.GeneratedMessage {
  factory UnsubscribeRequest({
    $core.String? channelId,
  }) {
    final result = UnsubscribeRequest._();
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  UnsubscribeRequest._();

  factory UnsubscribeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsubscribeRequest()..mergeFromBuffer(data, registry);
  factory UnsubscribeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsubscribeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnsubscribeRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UnsubscribeRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsubscribeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsubscribeRequest copyWith(void Function(UnsubscribeRequest) updates) =>
      super.copyWith((message) => updates(message as UnsubscribeRequest))
          as UnsubscribeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnsubscribeRequest() / UnsubscribeRequest.new instead')
  static UnsubscribeRequest create() => UnsubscribeRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnsubscribeRequest._();
  @$core.override
  UnsubscribeRequest createEmptyInstance() => UnsubscribeRequest._();
  @$core.pragma('dart2js:noInline')
  static UnsubscribeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnsubscribeRequest>(
          UnsubscribeRequest.$_createMessage);
  static UnsubscribeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);
}

class UnsubscribeResponse extends $pb.GeneratedMessage {
  factory UnsubscribeResponse({
    Channel? channel,
  }) {
    final result = UnsubscribeResponse._();
    if (channel != null) result.channel = channel;
    return result;
  }

  UnsubscribeResponse._();

  factory UnsubscribeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsubscribeResponse()..mergeFromBuffer(data, registry);
  factory UnsubscribeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsubscribeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnsubscribeResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UnsubscribeResponse.$_createMessage)
    ..aOM<Channel>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: Channel.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsubscribeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsubscribeResponse copyWith(void Function(UnsubscribeResponse) updates) =>
      super.copyWith((message) => updates(message as UnsubscribeResponse))
          as UnsubscribeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnsubscribeResponse() / UnsubscribeResponse.new instead')
  static UnsubscribeResponse create() => UnsubscribeResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnsubscribeResponse._();
  @$core.override
  UnsubscribeResponse createEmptyInstance() => UnsubscribeResponse._();
  @$core.pragma('dart2js:noInline')
  static UnsubscribeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnsubscribeResponse>(
          UnsubscribeResponse.$_createMessage);
  static UnsubscribeResponse? _defaultInstance;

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

class ListSubscriptionsRequest extends $pb.GeneratedMessage {
  factory ListSubscriptionsRequest({
    $1.PageRequest? page,
  }) {
    final result = ListSubscriptionsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSubscriptionsRequest._();

  factory ListSubscriptionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscriptionsRequest()..mergeFromBuffer(data, registry);
  factory ListSubscriptionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscriptionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubscriptionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListSubscriptionsRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscriptionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscriptionsRequest copyWith(
          void Function(ListSubscriptionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSubscriptionsRequest))
          as ListSubscriptionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubscriptionsRequest() / ListSubscriptionsRequest.new instead')
  static ListSubscriptionsRequest create() => ListSubscriptionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSubscriptionsRequest._();
  @$core.override
  ListSubscriptionsRequest createEmptyInstance() =>
      ListSubscriptionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSubscriptionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubscriptionsRequest>(
          ListSubscriptionsRequest.$_createMessage);
  static ListSubscriptionsRequest? _defaultInstance;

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

class Subscription extends $pb.GeneratedMessage {
  factory Subscription({
    $1.ChannelSummary? channel,
    NotificationLevel? notificationLevel,
    $0.Timestamp? subscribedAt,
  }) {
    final result = Subscription._();
    if (channel != null) result.channel = channel;
    if (notificationLevel != null) result.notificationLevel = notificationLevel;
    if (subscribedAt != null) result.subscribedAt = subscribedAt;
    return result;
  }

  Subscription._();

  factory Subscription.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Subscription()..mergeFromBuffer(data, registry);
  factory Subscription.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Subscription()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Subscription',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: Subscription.$_createMessage)
    ..aOM<$1.ChannelSummary>(1, _omitFieldNames ? '' : 'channel',
        subBuilder: $1.ChannelSummary.$_createMessage)
    ..aE<NotificationLevel>(2, _omitFieldNames ? '' : 'notificationLevel',
        enumValues: NotificationLevel.values)
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'subscribedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Subscription clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Subscription copyWith(void Function(Subscription) updates) =>
      super.copyWith((message) => updates(message as Subscription))
          as Subscription;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Subscription() / Subscription.new instead')
  static Subscription create() => Subscription._();
  static $pb.GeneratedMessage $_createMessage() => Subscription._();
  @$core.override
  Subscription createEmptyInstance() => Subscription._();
  @$core.pragma('dart2js:noInline')
  static Subscription getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Subscription>(
          Subscription.$_createMessage);
  static Subscription? _defaultInstance;

  @$pb.TagNumber(1)
  $1.ChannelSummary get channel => $_getN(0);
  @$pb.TagNumber(1)
  set channel($1.ChannelSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasChannel() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannel() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.ChannelSummary ensureChannel() => $_ensure(0);

  @$pb.TagNumber(2)
  NotificationLevel get notificationLevel => $_getN(1);
  @$pb.TagNumber(2)
  set notificationLevel(NotificationLevel value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNotificationLevel() => $_has(1);
  @$pb.TagNumber(2)
  void clearNotificationLevel() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Timestamp get subscribedAt => $_getN(2);
  @$pb.TagNumber(3)
  set subscribedAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSubscribedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubscribedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureSubscribedAt() => $_ensure(2);
}

class ListSubscriptionsResponse extends $pb.GeneratedMessage {
  factory ListSubscriptionsResponse({
    $core.Iterable<Subscription>? subscriptions,
    $1.PageInfo? page,
  }) {
    final result = ListSubscriptionsResponse._();
    if (subscriptions != null) result.subscriptions.addAll(subscriptions);
    if (page != null) result.page = page;
    return result;
  }

  ListSubscriptionsResponse._();

  factory ListSubscriptionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscriptionsResponse()..mergeFromBuffer(data, registry);
  factory ListSubscriptionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscriptionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubscriptionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListSubscriptionsResponse.$_createMessage)
    ..pPM<Subscription>(1, _omitFieldNames ? '' : 'subscriptions',
        subBuilder: Subscription.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscriptionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscriptionsResponse copyWith(
          void Function(ListSubscriptionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSubscriptionsResponse))
          as ListSubscriptionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubscriptionsResponse() / ListSubscriptionsResponse.new instead')
  static ListSubscriptionsResponse create() => ListSubscriptionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSubscriptionsResponse._();
  @$core.override
  ListSubscriptionsResponse createEmptyInstance() =>
      ListSubscriptionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSubscriptionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubscriptionsResponse>(
          ListSubscriptionsResponse.$_createMessage);
  static ListSubscriptionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Subscription> get subscriptions => $_getList(0);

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

class ListSubscribersRequest extends $pb.GeneratedMessage {
  factory ListSubscribersRequest({
    $core.String? channelId,
    $1.PageRequest? page,
  }) {
    final result = ListSubscribersRequest._();
    if (channelId != null) result.channelId = channelId;
    if (page != null) result.page = page;
    return result;
  }

  ListSubscribersRequest._();

  factory ListSubscribersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscribersRequest()..mergeFromBuffer(data, registry);
  factory ListSubscribersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscribersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubscribersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListSubscribersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOM<$1.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscribersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscribersRequest copyWith(
          void Function(ListSubscribersRequest) updates) =>
      super.copyWith((message) => updates(message as ListSubscribersRequest))
          as ListSubscribersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubscribersRequest() / ListSubscribersRequest.new instead')
  static ListSubscribersRequest create() => ListSubscribersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSubscribersRequest._();
  @$core.override
  ListSubscribersRequest createEmptyInstance() => ListSubscribersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSubscribersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubscribersRequest>(
          ListSubscribersRequest.$_createMessage);
  static ListSubscribersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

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

class Subscriber extends $pb.GeneratedMessage {
  factory Subscriber({
    $1.UserSummary? user,
    $0.Timestamp? subscribedAt,
  }) {
    final result = Subscriber._();
    if (user != null) result.user = user;
    if (subscribedAt != null) result.subscribedAt = subscribedAt;
    return result;
  }

  Subscriber._();

  factory Subscriber.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Subscriber()..mergeFromBuffer(data, registry);
  factory Subscriber.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Subscriber()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Subscriber',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: Subscriber.$_createMessage)
    ..aOM<$1.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'subscribedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Subscriber clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Subscriber copyWith(void Function(Subscriber) updates) =>
      super.copyWith((message) => updates(message as Subscriber)) as Subscriber;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Subscriber() / Subscriber.new instead')
  static Subscriber create() => Subscriber._();
  static $pb.GeneratedMessage $_createMessage() => Subscriber._();
  @$core.override
  Subscriber createEmptyInstance() => Subscriber._();
  @$core.pragma('dart2js:noInline')
  static Subscriber getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Subscriber>(Subscriber.$_createMessage);
  static Subscriber? _defaultInstance;

  @$pb.TagNumber(1)
  $1.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($1.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.Timestamp get subscribedAt => $_getN(1);
  @$pb.TagNumber(2)
  set subscribedAt($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubscribedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubscribedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureSubscribedAt() => $_ensure(1);
}

class ListSubscribersResponse extends $pb.GeneratedMessage {
  factory ListSubscribersResponse({
    $core.Iterable<Subscriber>? subscribers,
    $1.PageInfo? page,
    $fixnum.Int64? subscriberCount,
  }) {
    final result = ListSubscribersResponse._();
    if (subscribers != null) result.subscribers.addAll(subscribers);
    if (page != null) result.page = page;
    if (subscriberCount != null) result.subscriberCount = subscriberCount;
    return result;
  }

  ListSubscribersResponse._();

  factory ListSubscribersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscribersResponse()..mergeFromBuffer(data, registry);
  factory ListSubscribersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubscribersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubscribersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListSubscribersResponse.$_createMessage)
    ..pPM<Subscriber>(1, _omitFieldNames ? '' : 'subscribers',
        subBuilder: Subscriber.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'subscriberCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscribersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubscribersResponse copyWith(
          void Function(ListSubscribersResponse) updates) =>
      super.copyWith((message) => updates(message as ListSubscribersResponse))
          as ListSubscribersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubscribersResponse() / ListSubscribersResponse.new instead')
  static ListSubscribersResponse create() => ListSubscribersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSubscribersResponse._();
  @$core.override
  ListSubscribersResponse createEmptyInstance() => ListSubscribersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSubscribersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubscribersResponse>(
          ListSubscribersResponse.$_createMessage);
  static ListSubscribersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Subscriber> get subscribers => $_getList(0);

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
  $fixnum.Int64 get subscriberCount => $_getI64(2);
  @$pb.TagNumber(3)
  set subscriberCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSubscriberCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubscriberCount() => $_clearField(3);
}

class ListRecommendedChannelsRequest extends $pb.GeneratedMessage {
  factory ListRecommendedChannelsRequest({
    $core.int? limit,
  }) {
    final result = ListRecommendedChannelsRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  ListRecommendedChannelsRequest._();

  factory ListRecommendedChannelsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecommendedChannelsRequest()..mergeFromBuffer(data, registry);
  factory ListRecommendedChannelsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecommendedChannelsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRecommendedChannelsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListRecommendedChannelsRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecommendedChannelsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecommendedChannelsRequest copyWith(
          void Function(ListRecommendedChannelsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListRecommendedChannelsRequest))
          as ListRecommendedChannelsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRecommendedChannelsRequest() / ListRecommendedChannelsRequest.new instead')
  static ListRecommendedChannelsRequest create() =>
      ListRecommendedChannelsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRecommendedChannelsRequest._();
  @$core.override
  ListRecommendedChannelsRequest createEmptyInstance() =>
      ListRecommendedChannelsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRecommendedChannelsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRecommendedChannelsRequest>(
          ListRecommendedChannelsRequest.$_createMessage);
  static ListRecommendedChannelsRequest? _defaultInstance;

  /// 1-50, default 12.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class ListRecommendedChannelsResponse extends $pb.GeneratedMessage {
  factory ListRecommendedChannelsResponse({
    $core.Iterable<$1.ChannelSummary>? channels,
  }) {
    final result = ListRecommendedChannelsResponse._();
    if (channels != null) result.channels.addAll(channels);
    return result;
  }

  ListRecommendedChannelsResponse._();

  factory ListRecommendedChannelsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecommendedChannelsResponse()..mergeFromBuffer(data, registry);
  factory ListRecommendedChannelsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecommendedChannelsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRecommendedChannelsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListRecommendedChannelsResponse.$_createMessage)
    ..pPM<$1.ChannelSummary>(1, _omitFieldNames ? '' : 'channels',
        subBuilder: $1.ChannelSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecommendedChannelsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecommendedChannelsResponse copyWith(
          void Function(ListRecommendedChannelsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListRecommendedChannelsResponse))
          as ListRecommendedChannelsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRecommendedChannelsResponse() / ListRecommendedChannelsResponse.new instead')
  static ListRecommendedChannelsResponse create() =>
      ListRecommendedChannelsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRecommendedChannelsResponse._();
  @$core.override
  ListRecommendedChannelsResponse createEmptyInstance() =>
      ListRecommendedChannelsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRecommendedChannelsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRecommendedChannelsResponse>(
          ListRecommendedChannelsResponse.$_createMessage);
  static ListRecommendedChannelsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$1.ChannelSummary> get channels => $_getList(0);
}

/// A named position in a video.
class Chapter extends $pb.GeneratedMessage {
  factory Chapter({
    $core.double? startSeconds,
    $core.String? title,
  }) {
    final result = Chapter._();
    if (startSeconds != null) result.startSeconds = startSeconds;
    if (title != null) result.title = title;
    return result;
  }

  Chapter._();

  factory Chapter.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Chapter()..mergeFromBuffer(data, registry);
  factory Chapter.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Chapter()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Chapter',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: Chapter.$_createMessage)
    ..aD(1, _omitFieldNames ? '' : 'startSeconds')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Chapter clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Chapter copyWith(void Function(Chapter) updates) =>
      super.copyWith((message) => updates(message as Chapter)) as Chapter;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Chapter() / Chapter.new instead')
  static Chapter create() => Chapter._();
  static $pb.GeneratedMessage $_createMessage() => Chapter._();
  @$core.override
  Chapter createEmptyInstance() => Chapter._();
  @$core.pragma('dart2js:noInline')
  static Chapter getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Chapter>(Chapter.$_createMessage);
  static Chapter? _defaultInstance;

  @$pb.TagNumber(1)
  $core.double get startSeconds => $_getN(0);
  @$pb.TagNumber(1)
  set startSeconds($core.double value) => $_setDouble(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStartSeconds() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartSeconds() => $_clearField(1);

  /// 1-100 characters.
  @$pb.TagNumber(2)
  $core.String get title => $_getSZ(1);
  @$pb.TagNumber(2)
  set title($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);
}

/// A video as shown on cards and in lists.
class VideoSummary extends $pb.GeneratedMessage {
  factory VideoSummary({
    $core.String? id,
    $core.String? shortId,
    $core.String? title,
    $1.Image? thumbnail,
    $core.double? durationSeconds,
    $1.ChannelSummary? channel,
    $fixnum.Int64? viewCount,
    $fixnum.Int64? likeCount,
    $fixnum.Int64? commentCount,
    $0.Timestamp? publishedAt,
    $1.Visibility? visibility,
    VideoStatus? status,
    ProcessingState? processing,
    $core.String? previewUrl,
    $core.bool? ageRestricted,
    VideoOrigin? origin,
    VideoCategory? category,
    $core.double? resumePositionSeconds,
    $core.bool? watched,
    $0.Timestamp? createdAt,
    $0.Timestamp? scheduledAt,
  }) {
    final result = VideoSummary._();
    if (id != null) result.id = id;
    if (shortId != null) result.shortId = shortId;
    if (title != null) result.title = title;
    if (thumbnail != null) result.thumbnail = thumbnail;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (channel != null) result.channel = channel;
    if (viewCount != null) result.viewCount = viewCount;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    if (publishedAt != null) result.publishedAt = publishedAt;
    if (visibility != null) result.visibility = visibility;
    if (status != null) result.status = status;
    if (processing != null) result.processing = processing;
    if (previewUrl != null) result.previewUrl = previewUrl;
    if (ageRestricted != null) result.ageRestricted = ageRestricted;
    if (origin != null) result.origin = origin;
    if (category != null) result.category = category;
    if (resumePositionSeconds != null)
      result.resumePositionSeconds = resumePositionSeconds;
    if (watched != null) result.watched = watched;
    if (createdAt != null) result.createdAt = createdAt;
    if (scheduledAt != null) result.scheduledAt = scheduledAt;
    return result;
  }

  VideoSummary._();

  factory VideoSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoSummary()..mergeFromBuffer(data, registry);
  factory VideoSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VideoSummary',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: VideoSummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOM<$1.Image>(4, _omitFieldNames ? '' : 'thumbnail',
        subBuilder: $1.Image.$_createMessage)
    ..aD(5, _omitFieldNames ? '' : 'durationSeconds')
    ..aOM<$1.ChannelSummary>(6, _omitFieldNames ? '' : 'channel',
        subBuilder: $1.ChannelSummary.$_createMessage)
    ..aInt64(7, _omitFieldNames ? '' : 'viewCount')
    ..aInt64(8, _omitFieldNames ? '' : 'likeCount')
    ..aInt64(9, _omitFieldNames ? '' : 'commentCount')
    ..aOM<$0.Timestamp>(10, _omitFieldNames ? '' : 'publishedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aE<$1.Visibility>(11, _omitFieldNames ? '' : 'visibility',
        enumValues: $1.Visibility.values)
    ..aE<VideoStatus>(12, _omitFieldNames ? '' : 'status',
        enumValues: VideoStatus.values)
    ..aE<ProcessingState>(13, _omitFieldNames ? '' : 'processing',
        enumValues: ProcessingState.values)
    ..aOS(14, _omitFieldNames ? '' : 'previewUrl')
    ..aOB(15, _omitFieldNames ? '' : 'ageRestricted')
    ..aE<VideoOrigin>(16, _omitFieldNames ? '' : 'origin',
        enumValues: VideoOrigin.values)
    ..aE<VideoCategory>(17, _omitFieldNames ? '' : 'category',
        enumValues: VideoCategory.values)
    ..aD(18, _omitFieldNames ? '' : 'resumePositionSeconds')
    ..aOB(19, _omitFieldNames ? '' : 'watched')
    ..aOM<$0.Timestamp>(20, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(21, _omitFieldNames ? '' : 'scheduledAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoSummary copyWith(void Function(VideoSummary) updates) =>
      super.copyWith((message) => updates(message as VideoSummary))
          as VideoSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VideoSummary() / VideoSummary.new instead')
  static VideoSummary create() => VideoSummary._();
  static $pb.GeneratedMessage $_createMessage() => VideoSummary._();
  @$core.override
  VideoSummary createEmptyInstance() => VideoSummary._();
  @$core.pragma('dart2js:noInline')
  static VideoSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<VideoSummary>(
          VideoSummary.$_createMessage);
  static VideoSummary? _defaultInstance;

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
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// The custom thumbnail, otherwise the poster frame. Unset while processing.
  @$pb.TagNumber(4)
  $1.Image get thumbnail => $_getN(3);
  @$pb.TagNumber(4)
  set thumbnail($1.Image value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasThumbnail() => $_has(3);
  @$pb.TagNumber(4)
  void clearThumbnail() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Image ensureThumbnail() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.double get durationSeconds => $_getN(4);
  @$pb.TagNumber(5)
  set durationSeconds($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDurationSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearDurationSeconds() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.ChannelSummary get channel => $_getN(5);
  @$pb.TagNumber(6)
  set channel($1.ChannelSummary value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasChannel() => $_has(5);
  @$pb.TagNumber(6)
  void clearChannel() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.ChannelSummary ensureChannel() => $_ensure(5);

  @$pb.TagNumber(7)
  $fixnum.Int64 get viewCount => $_getI64(6);
  @$pb.TagNumber(7)
  set viewCount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasViewCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearViewCount() => $_clearField(7);

  @$pb.TagNumber(8)
  $fixnum.Int64 get likeCount => $_getI64(7);
  @$pb.TagNumber(8)
  set likeCount($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasLikeCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearLikeCount() => $_clearField(8);

  @$pb.TagNumber(9)
  $fixnum.Int64 get commentCount => $_getI64(8);
  @$pb.TagNumber(9)
  set commentCount($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasCommentCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearCommentCount() => $_clearField(9);

  /// When it (first) went public. Unset for drafts.
  @$pb.TagNumber(10)
  $0.Timestamp get publishedAt => $_getN(9);
  @$pb.TagNumber(10)
  set publishedAt($0.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasPublishedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearPublishedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $0.Timestamp ensurePublishedAt() => $_ensure(9);

  /// Who may watch it: PUBLIC, NO_FEED, UNLISTED, FOLLOWERS, FRIENDS,
  /// CLOSE_FRIENDS, CIRCLE or PRIVATE (tokuly.social.v1 audiences). To
  /// anyone but the owner a CIRCLE video reads as FOLLOWERS: members of a
  /// custom circle never learn about it (CLOSE_FRIENDS is shown, the
  /// close-friends mark). The open ones of a locked account reach only its
  /// followers and friends.
  @$pb.TagNumber(11)
  $1.Visibility get visibility => $_getN(10);
  @$pb.TagNumber(11)
  set visibility($1.Visibility value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasVisibility() => $_has(10);
  @$pb.TagNumber(11)
  void clearVisibility() => $_clearField(11);

  @$pb.TagNumber(12)
  VideoStatus get status => $_getN(11);
  @$pb.TagNumber(12)
  set status(VideoStatus value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasStatus() => $_has(11);
  @$pb.TagNumber(12)
  void clearStatus() => $_clearField(12);

  @$pb.TagNumber(13)
  ProcessingState get processing => $_getN(12);
  @$pb.TagNumber(13)
  set processing(ProcessingState value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasProcessing() => $_has(12);
  @$pb.TagNumber(13)
  void clearProcessing() => $_clearField(13);

  /// Short muted animated preview for hover cards; may be empty.
  @$pb.TagNumber(14)
  $core.String get previewUrl => $_getSZ(13);
  @$pb.TagNumber(14)
  set previewUrl($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasPreviewUrl() => $_has(13);
  @$pb.TagNumber(14)
  void clearPreviewUrl() => $_clearField(14);

  @$pb.TagNumber(15)
  $core.bool get ageRestricted => $_getBF(14);
  @$pb.TagNumber(15)
  set ageRestricted($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasAgeRestricted() => $_has(14);
  @$pb.TagNumber(15)
  void clearAgeRestricted() => $_clearField(15);

  @$pb.TagNumber(16)
  VideoOrigin get origin => $_getN(15);
  @$pb.TagNumber(16)
  set origin(VideoOrigin value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasOrigin() => $_has(15);
  @$pb.TagNumber(16)
  void clearOrigin() => $_clearField(16);

  @$pb.TagNumber(17)
  VideoCategory get category => $_getN(16);
  @$pb.TagNumber(17)
  set category(VideoCategory value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasCategory() => $_has(16);
  @$pb.TagNumber(17)
  void clearCategory() => $_clearField(17);

  /// Where the caller left off (0 = from the start), for progress bars.
  @$pb.TagNumber(18)
  $core.double get resumePositionSeconds => $_getN(17);
  @$pb.TagNumber(18)
  set resumePositionSeconds($core.double value) => $_setDouble(17, value);
  @$pb.TagNumber(18)
  $core.bool hasResumePositionSeconds() => $_has(17);
  @$pb.TagNumber(18)
  void clearResumePositionSeconds() => $_clearField(18);

  /// The caller watched it to the end.
  @$pb.TagNumber(19)
  $core.bool get watched => $_getBF(18);
  @$pb.TagNumber(19)
  set watched($core.bool value) => $_setBool(18, value);
  @$pb.TagNumber(19)
  $core.bool hasWatched() => $_has(18);
  @$pb.TagNumber(19)
  void clearWatched() => $_clearField(19);

  @$pb.TagNumber(20)
  $0.Timestamp get createdAt => $_getN(19);
  @$pb.TagNumber(20)
  set createdAt($0.Timestamp value) => $_setField(20, value);
  @$pb.TagNumber(20)
  $core.bool hasCreatedAt() => $_has(19);
  @$pb.TagNumber(20)
  void clearCreatedAt() => $_clearField(20);
  @$pb.TagNumber(20)
  $0.Timestamp ensureCreatedAt() => $_ensure(19);

  /// Set while `status` is SCHEDULED.
  @$pb.TagNumber(21)
  $0.Timestamp get scheduledAt => $_getN(20);
  @$pb.TagNumber(21)
  set scheduledAt($0.Timestamp value) => $_setField(21, value);
  @$pb.TagNumber(21)
  $core.bool hasScheduledAt() => $_has(20);
  @$pb.TagNumber(21)
  void clearScheduledAt() => $_clearField(21);
  @$pb.TagNumber(21)
  $0.Timestamp ensureScheduledAt() => $_ensure(20);
}

/// What the caller has to do with a video. Unset for anonymous callers.
class VideoViewerState extends $pb.GeneratedMessage {
  factory VideoViewerState({
    $core.bool? isOwner,
    Rating? rating,
    $core.bool? inWatchLater,
    $core.bool? subscribed,
    NotificationLevel? notificationLevel,
  }) {
    final result = VideoViewerState._();
    if (isOwner != null) result.isOwner = isOwner;
    if (rating != null) result.rating = rating;
    if (inWatchLater != null) result.inWatchLater = inWatchLater;
    if (subscribed != null) result.subscribed = subscribed;
    if (notificationLevel != null) result.notificationLevel = notificationLevel;
    return result;
  }

  VideoViewerState._();

  factory VideoViewerState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoViewerState()..mergeFromBuffer(data, registry);
  factory VideoViewerState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoViewerState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VideoViewerState',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: VideoViewerState.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'isOwner')
    ..aE<Rating>(2, _omitFieldNames ? '' : 'rating', enumValues: Rating.values)
    ..aOB(3, _omitFieldNames ? '' : 'inWatchLater')
    ..aOB(4, _omitFieldNames ? '' : 'subscribed')
    ..aE<NotificationLevel>(5, _omitFieldNames ? '' : 'notificationLevel',
        enumValues: NotificationLevel.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoViewerState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoViewerState copyWith(void Function(VideoViewerState) updates) =>
      super.copyWith((message) => updates(message as VideoViewerState))
          as VideoViewerState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VideoViewerState() / VideoViewerState.new instead')
  static VideoViewerState create() => VideoViewerState._();
  static $pb.GeneratedMessage $_createMessage() => VideoViewerState._();
  @$core.override
  VideoViewerState createEmptyInstance() => VideoViewerState._();
  @$core.pragma('dart2js:noInline')
  static VideoViewerState getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<VideoViewerState>(
          VideoViewerState.$_createMessage);
  static VideoViewerState? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get isOwner => $_getBF(0);
  @$pb.TagNumber(1)
  set isOwner($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasIsOwner() => $_has(0);
  @$pb.TagNumber(1)
  void clearIsOwner() => $_clearField(1);

  @$pb.TagNumber(2)
  Rating get rating => $_getN(1);
  @$pb.TagNumber(2)
  set rating(Rating value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRating() => $_has(1);
  @$pb.TagNumber(2)
  void clearRating() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get inWatchLater => $_getBF(2);
  @$pb.TagNumber(3)
  set inWatchLater($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasInWatchLater() => $_has(2);
  @$pb.TagNumber(3)
  void clearInWatchLater() => $_clearField(3);

  /// The caller's subscription to the video's channel.
  @$pb.TagNumber(4)
  $core.bool get subscribed => $_getBF(3);
  @$pb.TagNumber(4)
  set subscribed($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSubscribed() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubscribed() => $_clearField(4);

  @$pb.TagNumber(5)
  NotificationLevel get notificationLevel => $_getN(4);
  @$pb.TagNumber(5)
  set notificationLevel(NotificationLevel value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasNotificationLevel() => $_has(4);
  @$pb.TagNumber(5)
  void clearNotificationLevel() => $_clearField(5);
}

/// Details only the owner sees.
class VideoStudioInfo extends $pb.GeneratedMessage {
  factory VideoStudioInfo({
    $core.String? assetId,
    $core.String? processingError,
    $core.bool? hasCustomThumbnail,
    $core.bool? notifySubscribers,
    $fixnum.Int64? dislikeCount,
    $core.String? originId,
    $core.String? circleId,
  }) {
    final result = VideoStudioInfo._();
    if (assetId != null) result.assetId = assetId;
    if (processingError != null) result.processingError = processingError;
    if (hasCustomThumbnail != null)
      result.hasCustomThumbnail = hasCustomThumbnail;
    if (notifySubscribers != null) result.notifySubscribers = notifySubscribers;
    if (dislikeCount != null) result.dislikeCount = dislikeCount;
    if (originId != null) result.originId = originId;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  VideoStudioInfo._();

  factory VideoStudioInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoStudioInfo()..mergeFromBuffer(data, registry);
  factory VideoStudioInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoStudioInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VideoStudioInfo',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: VideoStudioInfo.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOS(2, _omitFieldNames ? '' : 'processingError')
    ..aOB(3, _omitFieldNames ? '' : 'hasCustomThumbnail')
    ..aOB(4, _omitFieldNames ? '' : 'notifySubscribers')
    ..aInt64(5, _omitFieldNames ? '' : 'dislikeCount')
    ..aOS(6, _omitFieldNames ? '' : 'originId')
    ..aOS(7, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoStudioInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoStudioInfo copyWith(void Function(VideoStudioInfo) updates) =>
      super.copyWith((message) => updates(message as VideoStudioInfo))
          as VideoStudioInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VideoStudioInfo() / VideoStudioInfo.new instead')
  static VideoStudioInfo create() => VideoStudioInfo._();
  static $pb.GeneratedMessage $_createMessage() => VideoStudioInfo._();
  @$core.override
  VideoStudioInfo createEmptyInstance() => VideoStudioInfo._();
  @$core.pragma('dart2js:noInline')
  static VideoStudioInfo getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<VideoStudioInfo>(
          VideoStudioInfo.$_createMessage);
  static VideoStudioInfo? _defaultInstance;

  /// The upload the video plays.
  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  /// Media failure reason (e.g. CORRUPT_MEDIA) while processing FAILED.
  @$pb.TagNumber(2)
  $core.String get processingError => $_getSZ(1);
  @$pb.TagNumber(2)
  set processingError($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasProcessingError() => $_has(1);
  @$pb.TagNumber(2)
  void clearProcessingError() => $_clearField(2);

  /// A custom thumbnail is set (otherwise the poster frame is used).
  @$pb.TagNumber(3)
  $core.bool get hasCustomThumbnail => $_getBF(2);
  @$pb.TagNumber(3)
  set hasCustomThumbnail($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHasCustomThumbnail() => $_has(2);
  @$pb.TagNumber(3)
  void clearHasCustomThumbnail() => $_clearField(3);

  /// Subscribers are notified when the video goes public.
  @$pb.TagNumber(4)
  $core.bool get notifySubscribers => $_getBF(3);
  @$pb.TagNumber(4)
  set notifySubscribers($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNotifySubscribers() => $_has(3);
  @$pb.TagNumber(4)
  void clearNotifySubscribers() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get dislikeCount => $_getI64(4);
  @$pb.TagNumber(5)
  set dislikeCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDislikeCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearDislikeCount() => $_clearField(5);

  /// The live stream this video is the archive of; empty for uploads.
  @$pb.TagNumber(6)
  $core.String get originId => $_getSZ(5);
  @$pb.TagNumber(6)
  set originId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasOriginId() => $_has(5);
  @$pb.TagNumber(6)
  void clearOriginId() => $_clearField(6);

  /// VISIBILITY_CIRCLE: the caller's circle the video is shared with.
  @$pb.TagNumber(7)
  $core.String get circleId => $_getSZ(6);
  @$pb.TagNumber(7)
  set circleId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCircleId() => $_has(6);
  @$pb.TagNumber(7)
  void clearCircleId() => $_clearField(7);
}

/// A video with everything the watch page (or the studio editor) shows.
class Video extends $pb.GeneratedMessage {
  factory Video({
    VideoSummary? summary,
    $core.String? description,
    $core.Iterable<$core.String>? tags,
    $core.String? game,
    $core.Iterable<Chapter>? chapters,
    $core.bool? commentsEnabled,
    $2.VideoInfo? playback,
    PlaybackBlock? playbackBlock,
    $core.Iterable<SubtitleTrack>? subtitles,
    VideoViewerState? viewer,
    VideoStudioInfo? studio,
    $core.bool? allowLink,
  }) {
    final result = Video._();
    if (summary != null) result.summary = summary;
    if (description != null) result.description = description;
    if (tags != null) result.tags.addAll(tags);
    if (game != null) result.game = game;
    if (chapters != null) result.chapters.addAll(chapters);
    if (commentsEnabled != null) result.commentsEnabled = commentsEnabled;
    if (playback != null) result.playback = playback;
    if (playbackBlock != null) result.playbackBlock = playbackBlock;
    if (subtitles != null) result.subtitles.addAll(subtitles);
    if (viewer != null) result.viewer = viewer;
    if (studio != null) result.studio = studio;
    if (allowLink != null) result.allowLink = allowLink;
    return result;
  }

  Video._();

  factory Video.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Video()..mergeFromBuffer(data, registry);
  factory Video.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Video()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Video',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: Video.$_createMessage)
    ..aOM<VideoSummary>(1, _omitFieldNames ? '' : 'summary',
        subBuilder: VideoSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..pPS(3, _omitFieldNames ? '' : 'tags')
    ..aOS(4, _omitFieldNames ? '' : 'game')
    ..pPM<Chapter>(5, _omitFieldNames ? '' : 'chapters',
        subBuilder: Chapter.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'commentsEnabled')
    ..aOM<$2.VideoInfo>(7, _omitFieldNames ? '' : 'playback',
        subBuilder: $2.VideoInfo.$_createMessage)
    ..aE<PlaybackBlock>(8, _omitFieldNames ? '' : 'playbackBlock',
        enumValues: PlaybackBlock.values)
    ..pPM<SubtitleTrack>(9, _omitFieldNames ? '' : 'subtitles',
        subBuilder: SubtitleTrack.$_createMessage)
    ..aOM<VideoViewerState>(10, _omitFieldNames ? '' : 'viewer',
        subBuilder: VideoViewerState.$_createMessage)
    ..aOM<VideoStudioInfo>(11, _omitFieldNames ? '' : 'studio',
        subBuilder: VideoStudioInfo.$_createMessage)
    ..aOB(12, _omitFieldNames ? '' : 'allowLink')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Video clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Video copyWith(void Function(Video) updates) =>
      super.copyWith((message) => updates(message as Video)) as Video;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Video() / Video.new instead')
  static Video create() => Video._();
  static $pb.GeneratedMessage $_createMessage() => Video._();
  @$core.override
  Video createEmptyInstance() => Video._();
  @$core.pragma('dart2js:noInline')
  static Video getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Video>(Video.$_createMessage);
  static Video? _defaultInstance;

  @$pb.TagNumber(1)
  VideoSummary get summary => $_getN(0);
  @$pb.TagNumber(1)
  set summary(VideoSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSummary() => $_has(0);
  @$pb.TagNumber(1)
  void clearSummary() => $_clearField(1);
  @$pb.TagNumber(1)
  VideoSummary ensureSummary() => $_ensure(0);

  /// At most 5000 characters.
  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  /// Lowercase, without '#'.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get tags => $_getList(2);

  /// Game title; may be empty.
  @$pb.TagNumber(4)
  $core.String get game => $_getSZ(3);
  @$pb.TagNumber(4)
  set game($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasGame() => $_has(3);
  @$pb.TagNumber(4)
  void clearGame() => $_clearField(4);

  /// Sorted by `start_seconds`; empty or starting at 0.
  @$pb.TagNumber(5)
  $pb.PbList<Chapter> get chapters => $_getList(4);

  /// Comments (engagement service, `SUBJECT_TYPE_VIDEO`) are accepted.
  @$pb.TagNumber(6)
  $core.bool get commentsEnabled => $_getBF(5);
  @$pb.TagNumber(6)
  set commentsEnabled($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCommentsEnabled() => $_has(5);
  @$pb.TagNumber(6)
  void clearCommentsEnabled() => $_clearField(6);

  /// Streams, poster, storyboard and preview of the processed upload. Unset
  /// when `playback_block` is set.
  @$pb.TagNumber(7)
  $2.VideoInfo get playback => $_getN(6);
  @$pb.TagNumber(7)
  set playback($2.VideoInfo value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPlayback() => $_has(6);
  @$pb.TagNumber(7)
  void clearPlayback() => $_clearField(7);
  @$pb.TagNumber(7)
  $2.VideoInfo ensurePlayback() => $_ensure(6);

  @$pb.TagNumber(8)
  PlaybackBlock get playbackBlock => $_getN(7);
  @$pb.TagNumber(8)
  set playbackBlock(PlaybackBlock value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPlaybackBlock() => $_has(7);
  @$pb.TagNumber(8)
  void clearPlaybackBlock() => $_clearField(8);

  @$pb.TagNumber(9)
  $pb.PbList<SubtitleTrack> get subtitles => $_getList(8);

  @$pb.TagNumber(10)
  VideoViewerState get viewer => $_getN(9);
  @$pb.TagNumber(10)
  set viewer(VideoViewerState value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasViewer() => $_has(9);
  @$pb.TagNumber(10)
  void clearViewer() => $_clearField(10);
  @$pb.TagNumber(10)
  VideoViewerState ensureViewer() => $_ensure(9);

  /// Only set for the owner.
  @$pb.TagNumber(11)
  VideoStudioInfo get studio => $_getN(10);
  @$pb.TagNumber(11)
  set studio(VideoStudioInfo value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasStudio() => $_has(10);
  @$pb.TagNumber(11)
  void clearStudio() => $_clearField(11);
  @$pb.TagNumber(11)
  VideoStudioInfo ensureStudio() => $_ensure(10);

  /// FRIENDS visibility only: anyone who has the link may watch, while the
  /// video is still listed for friends only.
  @$pb.TagNumber(12)
  $core.bool get allowLink => $_getBF(11);
  @$pb.TagNumber(12)
  set allowLink($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasAllowLink() => $_has(11);
  @$pb.TagNumber(12)
  void clearAllowLink() => $_clearField(12);
}

/// Wrapper so "replace the tags" can be told apart from "leave them".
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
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

  /// At most 20 tags of at most 30 characters each; '#' is stripped.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get tags => $_getList(0);
}

/// Wrapper so "replace the chapters" can be told apart from "leave them".
class ChapterList extends $pb.GeneratedMessage {
  factory ChapterList({
    $core.Iterable<Chapter>? chapters,
  }) {
    final result = ChapterList._();
    if (chapters != null) result.chapters.addAll(chapters);
    return result;
  }

  ChapterList._();

  factory ChapterList.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChapterList()..mergeFromBuffer(data, registry);
  factory ChapterList.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ChapterList()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ChapterList',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ChapterList.$_createMessage)
    ..pPM<Chapter>(1, _omitFieldNames ? '' : 'chapters',
        subBuilder: Chapter.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChapterList clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ChapterList copyWith(void Function(ChapterList) updates) =>
      super.copyWith((message) => updates(message as ChapterList))
          as ChapterList;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ChapterList() / ChapterList.new instead')
  static ChapterList create() => ChapterList._();
  static $pb.GeneratedMessage $_createMessage() => ChapterList._();
  @$core.override
  ChapterList createEmptyInstance() => ChapterList._();
  @$core.pragma('dart2js:noInline')
  static ChapterList getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ChapterList>(
          ChapterList.$_createMessage);
  static ChapterList? _defaultInstance;

  /// At most 100. If any are given the first must start at 0, each must
  /// start at least 5 s after the previous one and before the video ends.
  @$pb.TagNumber(1)
  $pb.PbList<Chapter> get chapters => $_getList(0);
}

class CreateVideoRequest extends $pb.GeneratedMessage {
  factory CreateVideoRequest({
    $core.String? channelId,
    $core.String? assetId,
    $core.String? title,
    $core.String? description,
    $core.Iterable<$core.String>? tags,
    VideoCategory? category,
    $core.String? game,
    $1.Visibility? visibility,
    $core.bool? ageRestricted,
    $core.bool? commentsEnabled,
    $core.bool? notifySubscribers,
    $core.String? thumbnailAssetId,
    $core.Iterable<Chapter>? chapters,
    $core.bool? allowLink,
    $core.String? circleId,
  }) {
    final result = CreateVideoRequest._();
    if (channelId != null) result.channelId = channelId;
    if (assetId != null) result.assetId = assetId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (tags != null) result.tags.addAll(tags);
    if (category != null) result.category = category;
    if (game != null) result.game = game;
    if (visibility != null) result.visibility = visibility;
    if (ageRestricted != null) result.ageRestricted = ageRestricted;
    if (commentsEnabled != null) result.commentsEnabled = commentsEnabled;
    if (notifySubscribers != null) result.notifySubscribers = notifySubscribers;
    if (thumbnailAssetId != null) result.thumbnailAssetId = thumbnailAssetId;
    if (chapters != null) result.chapters.addAll(chapters);
    if (allowLink != null) result.allowLink = allowLink;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  CreateVideoRequest._();

  factory CreateVideoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateVideoRequest()..mergeFromBuffer(data, registry);
  factory CreateVideoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateVideoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateVideoRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CreateVideoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'assetId')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..pPS(5, _omitFieldNames ? '' : 'tags')
    ..aE<VideoCategory>(6, _omitFieldNames ? '' : 'category',
        enumValues: VideoCategory.values)
    ..aOS(7, _omitFieldNames ? '' : 'game')
    ..aE<$1.Visibility>(8, _omitFieldNames ? '' : 'visibility',
        enumValues: $1.Visibility.values)
    ..aOB(9, _omitFieldNames ? '' : 'ageRestricted')
    ..aOB(10, _omitFieldNames ? '' : 'commentsEnabled')
    ..aOB(11, _omitFieldNames ? '' : 'notifySubscribers')
    ..aOS(12, _omitFieldNames ? '' : 'thumbnailAssetId')
    ..pPM<Chapter>(13, _omitFieldNames ? '' : 'chapters',
        subBuilder: Chapter.$_createMessage)
    ..aOB(14, _omitFieldNames ? '' : 'allowLink')
    ..aOS(15, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateVideoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateVideoRequest copyWith(void Function(CreateVideoRequest) updates) =>
      super.copyWith((message) => updates(message as CreateVideoRequest))
          as CreateVideoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateVideoRequest() / CreateVideoRequest.new instead')
  static CreateVideoRequest create() => CreateVideoRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateVideoRequest._();
  @$core.override
  CreateVideoRequest createEmptyInstance() => CreateVideoRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateVideoRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateVideoRequest>(
          CreateVideoRequest.$_createMessage);
  static CreateVideoRequest? _defaultInstance;

  /// Empty = the caller's default channel.
  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  /// An upload with `ASSET_PURPOSE_VIDEO` owned by the caller.
  @$pb.TagNumber(2)
  $core.String get assetId => $_getSZ(1);
  @$pb.TagNumber(2)
  set assetId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAssetId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssetId() => $_clearField(2);

  /// 1-100 characters. Empty = the upload's file name.
  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get tags => $_getList(4);

  @$pb.TagNumber(6)
  VideoCategory get category => $_getN(5);
  @$pb.TagNumber(6)
  set category(VideoCategory value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCategory() => $_has(5);
  @$pb.TagNumber(6)
  void clearCategory() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get game => $_getSZ(6);
  @$pb.TagNumber(7)
  set game($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasGame() => $_has(6);
  @$pb.TagNumber(7)
  void clearGame() => $_clearField(7);

  /// Unspecified = PRIVATE. See `VideoSummary.visibility`.
  @$pb.TagNumber(8)
  $1.Visibility get visibility => $_getN(7);
  @$pb.TagNumber(8)
  set visibility($1.Visibility value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasVisibility() => $_has(7);
  @$pb.TagNumber(8)
  void clearVisibility() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get ageRestricted => $_getBF(8);
  @$pb.TagNumber(9)
  set ageRestricted($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasAgeRestricted() => $_has(8);
  @$pb.TagNumber(9)
  void clearAgeRestricted() => $_clearField(9);

  /// Unset = comments enabled.
  @$pb.TagNumber(10)
  $core.bool get commentsEnabled => $_getBF(9);
  @$pb.TagNumber(10)
  set commentsEnabled($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCommentsEnabled() => $_has(9);
  @$pb.TagNumber(10)
  void clearCommentsEnabled() => $_clearField(10);

  /// Unset = subscribers are notified.
  @$pb.TagNumber(11)
  $core.bool get notifySubscribers => $_getBF(10);
  @$pb.TagNumber(11)
  set notifySubscribers($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasNotifySubscribers() => $_has(10);
  @$pb.TagNumber(11)
  void clearNotifySubscribers() => $_clearField(11);

  /// A READY image upload with `ASSET_PURPOSE_THUMBNAIL`; empty = poster frame.
  @$pb.TagNumber(12)
  $core.String get thumbnailAssetId => $_getSZ(11);
  @$pb.TagNumber(12)
  set thumbnailAssetId($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasThumbnailAssetId() => $_has(11);
  @$pb.TagNumber(12)
  void clearThumbnailAssetId() => $_clearField(12);

  @$pb.TagNumber(13)
  $pb.PbList<Chapter> get chapters => $_getList(12);

  /// See `Video.allow_link`.
  @$pb.TagNumber(14)
  $core.bool get allowLink => $_getBF(13);
  @$pb.TagNumber(14)
  set allowLink($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasAllowLink() => $_has(13);
  @$pb.TagNumber(14)
  void clearAllowLink() => $_clearField(14);

  /// For VISIBILITY_CIRCLE: one of the caller's circles.
  @$pb.TagNumber(15)
  $core.String get circleId => $_getSZ(14);
  @$pb.TagNumber(15)
  set circleId($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasCircleId() => $_has(14);
  @$pb.TagNumber(15)
  void clearCircleId() => $_clearField(15);
}

class CreateVideoResponse extends $pb.GeneratedMessage {
  factory CreateVideoResponse({
    Video? video,
  }) {
    final result = CreateVideoResponse._();
    if (video != null) result.video = video;
    return result;
  }

  CreateVideoResponse._();

  factory CreateVideoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateVideoResponse()..mergeFromBuffer(data, registry);
  factory CreateVideoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateVideoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateVideoResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CreateVideoResponse.$_createMessage)
    ..aOM<Video>(1, _omitFieldNames ? '' : 'video',
        subBuilder: Video.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateVideoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateVideoResponse copyWith(void Function(CreateVideoResponse) updates) =>
      super.copyWith((message) => updates(message as CreateVideoResponse))
          as CreateVideoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateVideoResponse() / CreateVideoResponse.new instead')
  static CreateVideoResponse create() => CreateVideoResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateVideoResponse._();
  @$core.override
  CreateVideoResponse createEmptyInstance() => CreateVideoResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateVideoResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateVideoResponse>(
          CreateVideoResponse.$_createMessage);
  static CreateVideoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Video get video => $_getN(0);
  @$pb.TagNumber(1)
  set video(Video value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideo() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideo() => $_clearField(1);
  @$pb.TagNumber(1)
  Video ensureVideo() => $_ensure(0);
}

class UpdateVideoRequest extends $pb.GeneratedMessage {
  factory UpdateVideoRequest({
    $core.String? videoId,
    $core.String? title,
    $core.String? description,
    TagList? tags,
    VideoCategory? category,
    $core.String? game,
    $1.Visibility? visibility,
    $core.bool? ageRestricted,
    $core.bool? commentsEnabled,
    $core.bool? notifySubscribers,
    $core.String? thumbnailAssetId,
    ChapterList? chapters,
    $core.bool? allowLink,
    $core.String? circleId,
  }) {
    final result = UpdateVideoRequest._();
    if (videoId != null) result.videoId = videoId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (tags != null) result.tags = tags;
    if (category != null) result.category = category;
    if (game != null) result.game = game;
    if (visibility != null) result.visibility = visibility;
    if (ageRestricted != null) result.ageRestricted = ageRestricted;
    if (commentsEnabled != null) result.commentsEnabled = commentsEnabled;
    if (notifySubscribers != null) result.notifySubscribers = notifySubscribers;
    if (thumbnailAssetId != null) result.thumbnailAssetId = thumbnailAssetId;
    if (chapters != null) result.chapters = chapters;
    if (allowLink != null) result.allowLink = allowLink;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  UpdateVideoRequest._();

  factory UpdateVideoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateVideoRequest()..mergeFromBuffer(data, registry);
  factory UpdateVideoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateVideoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateVideoRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdateVideoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOM<TagList>(4, _omitFieldNames ? '' : 'tags',
        subBuilder: TagList.$_createMessage)
    ..aE<VideoCategory>(5, _omitFieldNames ? '' : 'category',
        enumValues: VideoCategory.values)
    ..aOS(6, _omitFieldNames ? '' : 'game')
    ..aE<$1.Visibility>(7, _omitFieldNames ? '' : 'visibility',
        enumValues: $1.Visibility.values)
    ..aOB(8, _omitFieldNames ? '' : 'ageRestricted')
    ..aOB(9, _omitFieldNames ? '' : 'commentsEnabled')
    ..aOB(10, _omitFieldNames ? '' : 'notifySubscribers')
    ..aOS(11, _omitFieldNames ? '' : 'thumbnailAssetId')
    ..aOM<ChapterList>(12, _omitFieldNames ? '' : 'chapters',
        subBuilder: ChapterList.$_createMessage)
    ..aOB(13, _omitFieldNames ? '' : 'allowLink')
    ..aOS(14, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateVideoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateVideoRequest copyWith(void Function(UpdateVideoRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateVideoRequest))
          as UpdateVideoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateVideoRequest() / UpdateVideoRequest.new instead')
  static UpdateVideoRequest create() => UpdateVideoRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateVideoRequest._();
  @$core.override
  UpdateVideoRequest createEmptyInstance() => UpdateVideoRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateVideoRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateVideoRequest>(
          UpdateVideoRequest.$_createMessage);
  static UpdateVideoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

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
  VideoCategory get category => $_getN(4);
  @$pb.TagNumber(5)
  set category(VideoCategory value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCategory() => $_has(4);
  @$pb.TagNumber(5)
  void clearCategory() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get game => $_getSZ(5);
  @$pb.TagNumber(6)
  set game($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasGame() => $_has(5);
  @$pb.TagNumber(6)
  void clearGame() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Visibility get visibility => $_getN(6);
  @$pb.TagNumber(7)
  set visibility($1.Visibility value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasVisibility() => $_has(6);
  @$pb.TagNumber(7)
  void clearVisibility() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get ageRestricted => $_getBF(7);
  @$pb.TagNumber(8)
  set ageRestricted($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAgeRestricted() => $_has(7);
  @$pb.TagNumber(8)
  void clearAgeRestricted() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get commentsEnabled => $_getBF(8);
  @$pb.TagNumber(9)
  set commentsEnabled($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasCommentsEnabled() => $_has(8);
  @$pb.TagNumber(9)
  void clearCommentsEnabled() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.bool get notifySubscribers => $_getBF(9);
  @$pb.TagNumber(10)
  set notifySubscribers($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasNotifySubscribers() => $_has(9);
  @$pb.TagNumber(10)
  void clearNotifySubscribers() => $_clearField(10);

  /// Empty string goes back to the poster frame.
  @$pb.TagNumber(11)
  $core.String get thumbnailAssetId => $_getSZ(10);
  @$pb.TagNumber(11)
  set thumbnailAssetId($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasThumbnailAssetId() => $_has(10);
  @$pb.TagNumber(11)
  void clearThumbnailAssetId() => $_clearField(11);

  @$pb.TagNumber(12)
  ChapterList get chapters => $_getN(11);
  @$pb.TagNumber(12)
  set chapters(ChapterList value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasChapters() => $_has(11);
  @$pb.TagNumber(12)
  void clearChapters() => $_clearField(12);
  @$pb.TagNumber(12)
  ChapterList ensureChapters() => $_ensure(11);

  @$pb.TagNumber(13)
  $core.bool get allowLink => $_getBF(12);
  @$pb.TagNumber(13)
  set allowLink($core.bool value) => $_setBool(12, value);
  @$pb.TagNumber(13)
  $core.bool hasAllowLink() => $_has(12);
  @$pb.TagNumber(13)
  void clearAllowLink() => $_clearField(13);

  /// With `visibility` = VISIBILITY_CIRCLE: one of the caller's circles.
  @$pb.TagNumber(14)
  $core.String get circleId => $_getSZ(13);
  @$pb.TagNumber(14)
  set circleId($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasCircleId() => $_has(13);
  @$pb.TagNumber(14)
  void clearCircleId() => $_clearField(14);
}

class UpdateVideoResponse extends $pb.GeneratedMessage {
  factory UpdateVideoResponse({
    Video? video,
  }) {
    final result = UpdateVideoResponse._();
    if (video != null) result.video = video;
    return result;
  }

  UpdateVideoResponse._();

  factory UpdateVideoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateVideoResponse()..mergeFromBuffer(data, registry);
  factory UpdateVideoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateVideoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateVideoResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdateVideoResponse.$_createMessage)
    ..aOM<Video>(1, _omitFieldNames ? '' : 'video',
        subBuilder: Video.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateVideoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateVideoResponse copyWith(void Function(UpdateVideoResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateVideoResponse))
          as UpdateVideoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateVideoResponse() / UpdateVideoResponse.new instead')
  static UpdateVideoResponse create() => UpdateVideoResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateVideoResponse._();
  @$core.override
  UpdateVideoResponse createEmptyInstance() => UpdateVideoResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateVideoResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateVideoResponse>(
          UpdateVideoResponse.$_createMessage);
  static UpdateVideoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Video get video => $_getN(0);
  @$pb.TagNumber(1)
  set video(Video value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideo() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideo() => $_clearField(1);
  @$pb.TagNumber(1)
  Video ensureVideo() => $_ensure(0);
}

class PublishVideoRequest extends $pb.GeneratedMessage {
  factory PublishVideoRequest({
    $core.String? videoId,
    $0.Timestamp? publishAt,
    $1.Visibility? visibility,
    $core.String? circleId,
  }) {
    final result = PublishVideoRequest._();
    if (videoId != null) result.videoId = videoId;
    if (publishAt != null) result.publishAt = publishAt;
    if (visibility != null) result.visibility = visibility;
    if (circleId != null) result.circleId = circleId;
    return result;
  }

  PublishVideoRequest._();

  factory PublishVideoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishVideoRequest()..mergeFromBuffer(data, registry);
  factory PublishVideoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishVideoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PublishVideoRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PublishVideoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'publishAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aE<$1.Visibility>(3, _omitFieldNames ? '' : 'visibility',
        enumValues: $1.Visibility.values)
    ..aOS(4, _omitFieldNames ? '' : 'circleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishVideoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishVideoRequest copyWith(void Function(PublishVideoRequest) updates) =>
      super.copyWith((message) => updates(message as PublishVideoRequest))
          as PublishVideoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use PublishVideoRequest() / PublishVideoRequest.new instead')
  static PublishVideoRequest create() => PublishVideoRequest._();
  static $pb.GeneratedMessage $_createMessage() => PublishVideoRequest._();
  @$core.override
  PublishVideoRequest createEmptyInstance() => PublishVideoRequest._();
  @$core.pragma('dart2js:noInline')
  static PublishVideoRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PublishVideoRequest>(
          PublishVideoRequest.$_createMessage);
  static PublishVideoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  /// Unset = now.
  @$pb.TagNumber(2)
  $0.Timestamp get publishAt => $_getN(1);
  @$pb.TagNumber(2)
  set publishAt($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPublishAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearPublishAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensurePublishAt() => $_ensure(1);

  /// Applied before publishing when set.
  @$pb.TagNumber(3)
  $1.Visibility get visibility => $_getN(2);
  @$pb.TagNumber(3)
  set visibility($1.Visibility value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasVisibility() => $_has(2);
  @$pb.TagNumber(3)
  void clearVisibility() => $_clearField(3);

  /// With `visibility` = VISIBILITY_CIRCLE: one of the caller's circles.
  @$pb.TagNumber(4)
  $core.String get circleId => $_getSZ(3);
  @$pb.TagNumber(4)
  set circleId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCircleId() => $_has(3);
  @$pb.TagNumber(4)
  void clearCircleId() => $_clearField(4);
}

class PublishVideoResponse extends $pb.GeneratedMessage {
  factory PublishVideoResponse({
    Video? video,
  }) {
    final result = PublishVideoResponse._();
    if (video != null) result.video = video;
    return result;
  }

  PublishVideoResponse._();

  factory PublishVideoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishVideoResponse()..mergeFromBuffer(data, registry);
  factory PublishVideoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishVideoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PublishVideoResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PublishVideoResponse.$_createMessage)
    ..aOM<Video>(1, _omitFieldNames ? '' : 'video',
        subBuilder: Video.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishVideoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishVideoResponse copyWith(void Function(PublishVideoResponse) updates) =>
      super.copyWith((message) => updates(message as PublishVideoResponse))
          as PublishVideoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PublishVideoResponse() / PublishVideoResponse.new instead')
  static PublishVideoResponse create() => PublishVideoResponse._();
  static $pb.GeneratedMessage $_createMessage() => PublishVideoResponse._();
  @$core.override
  PublishVideoResponse createEmptyInstance() => PublishVideoResponse._();
  @$core.pragma('dart2js:noInline')
  static PublishVideoResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PublishVideoResponse>(
          PublishVideoResponse.$_createMessage);
  static PublishVideoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Video get video => $_getN(0);
  @$pb.TagNumber(1)
  set video(Video value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideo() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideo() => $_clearField(1);
  @$pb.TagNumber(1)
  Video ensureVideo() => $_ensure(0);
}

class UnpublishVideoRequest extends $pb.GeneratedMessage {
  factory UnpublishVideoRequest({
    $core.String? videoId,
  }) {
    final result = UnpublishVideoRequest._();
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  UnpublishVideoRequest._();

  factory UnpublishVideoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishVideoRequest()..mergeFromBuffer(data, registry);
  factory UnpublishVideoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishVideoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpublishVideoRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UnpublishVideoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishVideoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishVideoRequest copyWith(
          void Function(UnpublishVideoRequest) updates) =>
      super.copyWith((message) => updates(message as UnpublishVideoRequest))
          as UnpublishVideoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpublishVideoRequest() / UnpublishVideoRequest.new instead')
  static UnpublishVideoRequest create() => UnpublishVideoRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnpublishVideoRequest._();
  @$core.override
  UnpublishVideoRequest createEmptyInstance() => UnpublishVideoRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpublishVideoRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpublishVideoRequest>(
          UnpublishVideoRequest.$_createMessage);
  static UnpublishVideoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);
}

class UnpublishVideoResponse extends $pb.GeneratedMessage {
  factory UnpublishVideoResponse({
    Video? video,
  }) {
    final result = UnpublishVideoResponse._();
    if (video != null) result.video = video;
    return result;
  }

  UnpublishVideoResponse._();

  factory UnpublishVideoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishVideoResponse()..mergeFromBuffer(data, registry);
  factory UnpublishVideoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishVideoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpublishVideoResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UnpublishVideoResponse.$_createMessage)
    ..aOM<Video>(1, _omitFieldNames ? '' : 'video',
        subBuilder: Video.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishVideoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishVideoResponse copyWith(
          void Function(UnpublishVideoResponse) updates) =>
      super.copyWith((message) => updates(message as UnpublishVideoResponse))
          as UnpublishVideoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpublishVideoResponse() / UnpublishVideoResponse.new instead')
  static UnpublishVideoResponse create() => UnpublishVideoResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnpublishVideoResponse._();
  @$core.override
  UnpublishVideoResponse createEmptyInstance() => UnpublishVideoResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpublishVideoResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpublishVideoResponse>(
          UnpublishVideoResponse.$_createMessage);
  static UnpublishVideoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Video get video => $_getN(0);
  @$pb.TagNumber(1)
  set video(Video value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideo() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideo() => $_clearField(1);
  @$pb.TagNumber(1)
  Video ensureVideo() => $_ensure(0);
}

class DeleteVideoRequest extends $pb.GeneratedMessage {
  factory DeleteVideoRequest({
    $core.String? videoId,
  }) {
    final result = DeleteVideoRequest._();
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  DeleteVideoRequest._();

  factory DeleteVideoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteVideoRequest()..mergeFromBuffer(data, registry);
  factory DeleteVideoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteVideoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteVideoRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: DeleteVideoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteVideoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteVideoRequest copyWith(void Function(DeleteVideoRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteVideoRequest))
          as DeleteVideoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteVideoRequest() / DeleteVideoRequest.new instead')
  static DeleteVideoRequest create() => DeleteVideoRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteVideoRequest._();
  @$core.override
  DeleteVideoRequest createEmptyInstance() => DeleteVideoRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteVideoRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteVideoRequest>(
          DeleteVideoRequest.$_createMessage);
  static DeleteVideoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);
}

class DeleteVideoResponse extends $pb.GeneratedMessage {
  factory DeleteVideoResponse() => DeleteVideoResponse._();

  DeleteVideoResponse._();

  factory DeleteVideoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteVideoResponse()..mergeFromBuffer(data, registry);
  factory DeleteVideoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteVideoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteVideoResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: DeleteVideoResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteVideoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteVideoResponse copyWith(void Function(DeleteVideoResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteVideoResponse))
          as DeleteVideoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteVideoResponse() / DeleteVideoResponse.new instead')
  static DeleteVideoResponse create() => DeleteVideoResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteVideoResponse._();
  @$core.override
  DeleteVideoResponse createEmptyInstance() => DeleteVideoResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteVideoResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteVideoResponse>(
          DeleteVideoResponse.$_createMessage);
  static DeleteVideoResponse? _defaultInstance;
}

class GetVideoRequest extends $pb.GeneratedMessage {
  factory GetVideoRequest({
    $core.String? videoId,
  }) {
    final result = GetVideoRequest._();
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  GetVideoRequest._();

  factory GetVideoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetVideoRequest()..mergeFromBuffer(data, registry);
  factory GetVideoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetVideoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetVideoRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetVideoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetVideoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetVideoRequest copyWith(void Function(GetVideoRequest) updates) =>
      super.copyWith((message) => updates(message as GetVideoRequest))
          as GetVideoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetVideoRequest() / GetVideoRequest.new instead')
  static GetVideoRequest create() => GetVideoRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetVideoRequest._();
  @$core.override
  GetVideoRequest createEmptyInstance() => GetVideoRequest._();
  @$core.pragma('dart2js:noInline')
  static GetVideoRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetVideoRequest>(
          GetVideoRequest.$_createMessage);
  static GetVideoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);
}

class GetVideoResponse extends $pb.GeneratedMessage {
  factory GetVideoResponse({
    Video? video,
  }) {
    final result = GetVideoResponse._();
    if (video != null) result.video = video;
    return result;
  }

  GetVideoResponse._();

  factory GetVideoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetVideoResponse()..mergeFromBuffer(data, registry);
  factory GetVideoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetVideoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetVideoResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetVideoResponse.$_createMessage)
    ..aOM<Video>(1, _omitFieldNames ? '' : 'video',
        subBuilder: Video.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetVideoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetVideoResponse copyWith(void Function(GetVideoResponse) updates) =>
      super.copyWith((message) => updates(message as GetVideoResponse))
          as GetVideoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetVideoResponse() / GetVideoResponse.new instead')
  static GetVideoResponse create() => GetVideoResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetVideoResponse._();
  @$core.override
  GetVideoResponse createEmptyInstance() => GetVideoResponse._();
  @$core.pragma('dart2js:noInline')
  static GetVideoResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetVideoResponse>(
          GetVideoResponse.$_createMessage);
  static GetVideoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Video get video => $_getN(0);
  @$pb.TagNumber(1)
  set video(Video value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideo() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideo() => $_clearField(1);
  @$pb.TagNumber(1)
  Video ensureVideo() => $_ensure(0);
}

class BatchGetVideosRequest extends $pb.GeneratedMessage {
  factory BatchGetVideosRequest({
    $core.Iterable<$core.String>? videoIds,
  }) {
    final result = BatchGetVideosRequest._();
    if (videoIds != null) result.videoIds.addAll(videoIds);
    return result;
  }

  BatchGetVideosRequest._();

  factory BatchGetVideosRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetVideosRequest()..mergeFromBuffer(data, registry);
  factory BatchGetVideosRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetVideosRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetVideosRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: BatchGetVideosRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'videoIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetVideosRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetVideosRequest copyWith(
          void Function(BatchGetVideosRequest) updates) =>
      super.copyWith((message) => updates(message as BatchGetVideosRequest))
          as BatchGetVideosRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetVideosRequest() / BatchGetVideosRequest.new instead')
  static BatchGetVideosRequest create() => BatchGetVideosRequest._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetVideosRequest._();
  @$core.override
  BatchGetVideosRequest createEmptyInstance() => BatchGetVideosRequest._();
  @$core.pragma('dart2js:noInline')
  static BatchGetVideosRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetVideosRequest>(
          BatchGetVideosRequest.$_createMessage);
  static BatchGetVideosRequest? _defaultInstance;

  /// UUIDs or short IDs, at most 100.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get videoIds => $_getList(0);
}

class BatchGetVideosResponse extends $pb.GeneratedMessage {
  factory BatchGetVideosResponse({
    $core.Iterable<VideoSummary>? videos,
  }) {
    final result = BatchGetVideosResponse._();
    if (videos != null) result.videos.addAll(videos);
    return result;
  }

  BatchGetVideosResponse._();

  factory BatchGetVideosResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetVideosResponse()..mergeFromBuffer(data, registry);
  factory BatchGetVideosResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BatchGetVideosResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BatchGetVideosResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: BatchGetVideosResponse.$_createMessage)
    ..pPM<VideoSummary>(1, _omitFieldNames ? '' : 'videos',
        subBuilder: VideoSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetVideosResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BatchGetVideosResponse copyWith(
          void Function(BatchGetVideosResponse) updates) =>
      super.copyWith((message) => updates(message as BatchGetVideosResponse))
          as BatchGetVideosResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use BatchGetVideosResponse() / BatchGetVideosResponse.new instead')
  static BatchGetVideosResponse create() => BatchGetVideosResponse._();
  static $pb.GeneratedMessage $_createMessage() => BatchGetVideosResponse._();
  @$core.override
  BatchGetVideosResponse createEmptyInstance() => BatchGetVideosResponse._();
  @$core.pragma('dart2js:noInline')
  static BatchGetVideosResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BatchGetVideosResponse>(
          BatchGetVideosResponse.$_createMessage);
  static BatchGetVideosResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<VideoSummary> get videos => $_getList(0);
}

class ListStudioVideosRequest extends $pb.GeneratedMessage {
  factory ListStudioVideosRequest({
    $core.String? channelId,
    VideoStatus? status,
    $1.PageRequest? page,
  }) {
    final result = ListStudioVideosRequest._();
    if (channelId != null) result.channelId = channelId;
    if (status != null) result.status = status;
    if (page != null) result.page = page;
    return result;
  }

  ListStudioVideosRequest._();

  factory ListStudioVideosRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudioVideosRequest()..mergeFromBuffer(data, registry);
  factory ListStudioVideosRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudioVideosRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudioVideosRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListStudioVideosRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aE<VideoStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: VideoStatus.values)
    ..aOM<$1.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudioVideosRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudioVideosRequest copyWith(
          void Function(ListStudioVideosRequest) updates) =>
      super.copyWith((message) => updates(message as ListStudioVideosRequest))
          as ListStudioVideosRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudioVideosRequest() / ListStudioVideosRequest.new instead')
  static ListStudioVideosRequest create() => ListStudioVideosRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListStudioVideosRequest._();
  @$core.override
  ListStudioVideosRequest createEmptyInstance() => ListStudioVideosRequest._();
  @$core.pragma('dart2js:noInline')
  static ListStudioVideosRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudioVideosRequest>(
          ListStudioVideosRequest.$_createMessage);
  static ListStudioVideosRequest? _defaultInstance;

  /// One of the caller's channels; empty = all of them.
  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  /// Only videos in this status; unspecified = all.
  @$pb.TagNumber(2)
  VideoStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(VideoStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.PageRequest get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($1.PageRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.PageRequest ensurePage() => $_ensure(2);
}

class ListStudioVideosResponse extends $pb.GeneratedMessage {
  factory ListStudioVideosResponse({
    $core.Iterable<VideoSummary>? videos,
    $1.PageInfo? page,
  }) {
    final result = ListStudioVideosResponse._();
    if (videos != null) result.videos.addAll(videos);
    if (page != null) result.page = page;
    return result;
  }

  ListStudioVideosResponse._();

  factory ListStudioVideosResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudioVideosResponse()..mergeFromBuffer(data, registry);
  factory ListStudioVideosResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListStudioVideosResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListStudioVideosResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListStudioVideosResponse.$_createMessage)
    ..pPM<VideoSummary>(1, _omitFieldNames ? '' : 'videos',
        subBuilder: VideoSummary.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudioVideosResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListStudioVideosResponse copyWith(
          void Function(ListStudioVideosResponse) updates) =>
      super.copyWith((message) => updates(message as ListStudioVideosResponse))
          as ListStudioVideosResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListStudioVideosResponse() / ListStudioVideosResponse.new instead')
  static ListStudioVideosResponse create() => ListStudioVideosResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListStudioVideosResponse._();
  @$core.override
  ListStudioVideosResponse createEmptyInstance() =>
      ListStudioVideosResponse._();
  @$core.pragma('dart2js:noInline')
  static ListStudioVideosResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListStudioVideosResponse>(
          ListStudioVideosResponse.$_createMessage);
  static ListStudioVideosResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<VideoSummary> get videos => $_getList(0);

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

class RateVideoRequest extends $pb.GeneratedMessage {
  factory RateVideoRequest({
    $core.String? videoId,
    Rating? rating,
  }) {
    final result = RateVideoRequest._();
    if (videoId != null) result.videoId = videoId;
    if (rating != null) result.rating = rating;
    return result;
  }

  RateVideoRequest._();

  factory RateVideoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RateVideoRequest()..mergeFromBuffer(data, registry);
  factory RateVideoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RateVideoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RateVideoRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: RateVideoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aE<Rating>(2, _omitFieldNames ? '' : 'rating', enumValues: Rating.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RateVideoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RateVideoRequest copyWith(void Function(RateVideoRequest) updates) =>
      super.copyWith((message) => updates(message as RateVideoRequest))
          as RateVideoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RateVideoRequest() / RateVideoRequest.new instead')
  static RateVideoRequest create() => RateVideoRequest._();
  static $pb.GeneratedMessage $_createMessage() => RateVideoRequest._();
  @$core.override
  RateVideoRequest createEmptyInstance() => RateVideoRequest._();
  @$core.pragma('dart2js:noInline')
  static RateVideoRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RateVideoRequest>(
          RateVideoRequest.$_createMessage);
  static RateVideoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  /// LIKE, DISLIKE or NONE (take the rating back).
  @$pb.TagNumber(2)
  Rating get rating => $_getN(1);
  @$pb.TagNumber(2)
  set rating(Rating value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRating() => $_has(1);
  @$pb.TagNumber(2)
  void clearRating() => $_clearField(2);
}

class RateVideoResponse extends $pb.GeneratedMessage {
  factory RateVideoResponse({
    Rating? rating,
    $fixnum.Int64? likeCount,
  }) {
    final result = RateVideoResponse._();
    if (rating != null) result.rating = rating;
    if (likeCount != null) result.likeCount = likeCount;
    return result;
  }

  RateVideoResponse._();

  factory RateVideoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RateVideoResponse()..mergeFromBuffer(data, registry);
  factory RateVideoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RateVideoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RateVideoResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: RateVideoResponse.$_createMessage)
    ..aE<Rating>(1, _omitFieldNames ? '' : 'rating', enumValues: Rating.values)
    ..aInt64(2, _omitFieldNames ? '' : 'likeCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RateVideoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RateVideoResponse copyWith(void Function(RateVideoResponse) updates) =>
      super.copyWith((message) => updates(message as RateVideoResponse))
          as RateVideoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RateVideoResponse() / RateVideoResponse.new instead')
  static RateVideoResponse create() => RateVideoResponse._();
  static $pb.GeneratedMessage $_createMessage() => RateVideoResponse._();
  @$core.override
  RateVideoResponse createEmptyInstance() => RateVideoResponse._();
  @$core.pragma('dart2js:noInline')
  static RateVideoResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RateVideoResponse>(
          RateVideoResponse.$_createMessage);
  static RateVideoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Rating get rating => $_getN(0);
  @$pb.TagNumber(1)
  set rating(Rating value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRating() => $_has(0);
  @$pb.TagNumber(1)
  void clearRating() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get likeCount => $_getI64(1);
  @$pb.TagNumber(2)
  set likeCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLikeCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearLikeCount() => $_clearField(2);
}

class SuggestGamesRequest extends $pb.GeneratedMessage {
  factory SuggestGamesRequest({
    $core.String? query,
    $core.int? limit,
  }) {
    final result = SuggestGamesRequest._();
    if (query != null) result.query = query;
    if (limit != null) result.limit = limit;
    return result;
  }

  SuggestGamesRequest._();

  factory SuggestGamesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestGamesRequest()..mergeFromBuffer(data, registry);
  factory SuggestGamesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestGamesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestGamesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SuggestGamesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestGamesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestGamesRequest copyWith(void Function(SuggestGamesRequest) updates) =>
      super.copyWith((message) => updates(message as SuggestGamesRequest))
          as SuggestGamesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SuggestGamesRequest() / SuggestGamesRequest.new instead')
  static SuggestGamesRequest create() => SuggestGamesRequest._();
  static $pb.GeneratedMessage $_createMessage() => SuggestGamesRequest._();
  @$core.override
  SuggestGamesRequest createEmptyInstance() => SuggestGamesRequest._();
  @$core.pragma('dart2js:noInline')
  static SuggestGamesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestGamesRequest>(
          SuggestGamesRequest.$_createMessage);
  static SuggestGamesRequest? _defaultInstance;

  /// May be empty: the most used titles.
  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  /// 1-20, default 10.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class SuggestGamesResponse extends $pb.GeneratedMessage {
  factory SuggestGamesResponse({
    $core.Iterable<$core.String>? games,
  }) {
    final result = SuggestGamesResponse._();
    if (games != null) result.games.addAll(games);
    return result;
  }

  SuggestGamesResponse._();

  factory SuggestGamesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestGamesResponse()..mergeFromBuffer(data, registry);
  factory SuggestGamesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestGamesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestGamesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SuggestGamesResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'games')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestGamesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestGamesResponse copyWith(void Function(SuggestGamesResponse) updates) =>
      super.copyWith((message) => updates(message as SuggestGamesResponse))
          as SuggestGamesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SuggestGamesResponse() / SuggestGamesResponse.new instead')
  static SuggestGamesResponse create() => SuggestGamesResponse._();
  static $pb.GeneratedMessage $_createMessage() => SuggestGamesResponse._();
  @$core.override
  SuggestGamesResponse createEmptyInstance() => SuggestGamesResponse._();
  @$core.pragma('dart2js:noInline')
  static SuggestGamesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuggestGamesResponse>(
          SuggestGamesResponse.$_createMessage);
  static SuggestGamesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get games => $_getList(0);
}

class SubtitleTrack extends $pb.GeneratedMessage {
  factory SubtitleTrack({
    $core.String? id,
    $core.String? language,
    $core.String? label,
    $core.String? url,
    $core.bool? isDefault,
    SubtitleFormat? originalFormat,
    $core.int? cueCount,
    $0.Timestamp? createdAt,
  }) {
    final result = SubtitleTrack._();
    if (id != null) result.id = id;
    if (language != null) result.language = language;
    if (label != null) result.label = label;
    if (url != null) result.url = url;
    if (isDefault != null) result.isDefault = isDefault;
    if (originalFormat != null) result.originalFormat = originalFormat;
    if (cueCount != null) result.cueCount = cueCount;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  SubtitleTrack._();

  factory SubtitleTrack.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubtitleTrack()..mergeFromBuffer(data, registry);
  factory SubtitleTrack.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubtitleTrack()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubtitleTrack',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SubtitleTrack.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'language')
    ..aOS(3, _omitFieldNames ? '' : 'label')
    ..aOS(4, _omitFieldNames ? '' : 'url')
    ..aOB(5, _omitFieldNames ? '' : 'isDefault')
    ..aE<SubtitleFormat>(6, _omitFieldNames ? '' : 'originalFormat',
        enumValues: SubtitleFormat.values)
    ..aI(7, _omitFieldNames ? '' : 'cueCount')
    ..aOM<$0.Timestamp>(8, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubtitleTrack clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubtitleTrack copyWith(void Function(SubtitleTrack) updates) =>
      super.copyWith((message) => updates(message as SubtitleTrack))
          as SubtitleTrack;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SubtitleTrack() / SubtitleTrack.new instead')
  static SubtitleTrack create() => SubtitleTrack._();
  static $pb.GeneratedMessage $_createMessage() => SubtitleTrack._();
  @$core.override
  SubtitleTrack createEmptyInstance() => SubtitleTrack._();
  @$core.pragma('dart2js:noInline')
  static SubtitleTrack getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SubtitleTrack>(
          SubtitleTrack.$_createMessage);
  static SubtitleTrack? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// BCP 47 tag, lowercase language: `ja`, `en`, `zh-Hant`, `pt-BR`.
  @$pb.TagNumber(2)
  $core.String get language => $_getSZ(1);
  @$pb.TagNumber(2)
  set language($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLanguage() => $_has(1);
  @$pb.TagNumber(2)
  void clearLanguage() => $_clearField(2);

  /// Shown in the player's menu, e.g. "日本語".
  @$pb.TagNumber(3)
  $core.String get label => $_getSZ(2);
  @$pb.TagNumber(3)
  set label($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLabel() => $_has(2);
  @$pb.TagNumber(3)
  void clearLabel() => $_clearField(3);

  /// WebVTT file in the media bucket.
  @$pb.TagNumber(4)
  $core.String get url => $_getSZ(3);
  @$pb.TagNumber(4)
  set url($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearUrl() => $_clearField(4);

  /// Shown by default when the viewer has no preference. At most one track
  /// of a video is the default; a video may have none (subtitles start off).
  @$pb.TagNumber(5)
  $core.bool get isDefault => $_getBF(4);
  @$pb.TagNumber(5)
  set isDefault($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasIsDefault() => $_has(4);
  @$pb.TagNumber(5)
  void clearIsDefault() => $_clearField(5);

  @$pb.TagNumber(6)
  SubtitleFormat get originalFormat => $_getN(5);
  @$pb.TagNumber(6)
  set originalFormat(SubtitleFormat value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasOriginalFormat() => $_has(5);
  @$pb.TagNumber(6)
  void clearOriginalFormat() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get cueCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set cueCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCueCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearCueCount() => $_clearField(7);

  @$pb.TagNumber(8)
  $0.Timestamp get createdAt => $_getN(7);
  @$pb.TagNumber(8)
  set createdAt($0.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasCreatedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearCreatedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $0.Timestamp ensureCreatedAt() => $_ensure(7);
}

enum AddSubtitleRequest_Source { assetId, content, notSet }

class AddSubtitleRequest extends $pb.GeneratedMessage {
  factory AddSubtitleRequest({
    $core.String? videoId,
    $core.String? assetId,
    $core.String? content,
    $core.String? language,
    $core.String? label,
    $core.bool? isDefault,
  }) {
    final result = AddSubtitleRequest._();
    if (videoId != null) result.videoId = videoId;
    if (assetId != null) result.assetId = assetId;
    if (content != null) result.content = content;
    if (language != null) result.language = language;
    if (label != null) result.label = label;
    if (isDefault != null) result.isDefault = isDefault;
    return result;
  }

  AddSubtitleRequest._();

  factory AddSubtitleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddSubtitleRequest()..mergeFromBuffer(data, registry);
  factory AddSubtitleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddSubtitleRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, AddSubtitleRequest_Source>
      _AddSubtitleRequest_SourceByTag = {
    2: AddSubtitleRequest_Source.assetId,
    3: AddSubtitleRequest_Source.content,
    0: AddSubtitleRequest_Source.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddSubtitleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: AddSubtitleRequest.$_createMessage)
    ..oo(0, [2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aOS(2, _omitFieldNames ? '' : 'assetId')
    ..aOS(3, _omitFieldNames ? '' : 'content')
    ..aOS(4, _omitFieldNames ? '' : 'language')
    ..aOS(5, _omitFieldNames ? '' : 'label')
    ..aOB(6, _omitFieldNames ? '' : 'isDefault')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddSubtitleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddSubtitleRequest copyWith(void Function(AddSubtitleRequest) updates) =>
      super.copyWith((message) => updates(message as AddSubtitleRequest))
          as AddSubtitleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddSubtitleRequest() / AddSubtitleRequest.new instead')
  static AddSubtitleRequest create() => AddSubtitleRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddSubtitleRequest._();
  @$core.override
  AddSubtitleRequest createEmptyInstance() => AddSubtitleRequest._();
  @$core.pragma('dart2js:noInline')
  static AddSubtitleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddSubtitleRequest>(
          AddSubtitleRequest.$_createMessage);
  static AddSubtitleRequest? _defaultInstance;

  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  AddSubtitleRequest_Source whichSource() =>
      _AddSubtitleRequest_SourceByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearSource() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get assetId => $_getSZ(1);
  @$pb.TagNumber(2)
  set assetId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAssetId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssetId() => $_clearField(2);

  /// WebVTT or SRT text, at most 1 MiB.
  @$pb.TagNumber(3)
  $core.String get content => $_getSZ(2);
  @$pb.TagNumber(3)
  set content($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasContent() => $_has(2);
  @$pb.TagNumber(3)
  void clearContent() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get language => $_getSZ(3);
  @$pb.TagNumber(4)
  set language($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLanguage() => $_has(3);
  @$pb.TagNumber(4)
  void clearLanguage() => $_clearField(4);

  /// 1-40 characters. Empty = the language tag.
  @$pb.TagNumber(5)
  $core.String get label => $_getSZ(4);
  @$pb.TagNumber(5)
  set label($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLabel() => $_has(4);
  @$pb.TagNumber(5)
  void clearLabel() => $_clearField(5);

  /// Make this the default track (the previous default stops being one).
  @$pb.TagNumber(6)
  $core.bool get isDefault => $_getBF(5);
  @$pb.TagNumber(6)
  set isDefault($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasIsDefault() => $_has(5);
  @$pb.TagNumber(6)
  void clearIsDefault() => $_clearField(6);
}

class AddSubtitleResponse extends $pb.GeneratedMessage {
  factory AddSubtitleResponse({
    SubtitleTrack? subtitle,
  }) {
    final result = AddSubtitleResponse._();
    if (subtitle != null) result.subtitle = subtitle;
    return result;
  }

  AddSubtitleResponse._();

  factory AddSubtitleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddSubtitleResponse()..mergeFromBuffer(data, registry);
  factory AddSubtitleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddSubtitleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddSubtitleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: AddSubtitleResponse.$_createMessage)
    ..aOM<SubtitleTrack>(1, _omitFieldNames ? '' : 'subtitle',
        subBuilder: SubtitleTrack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddSubtitleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddSubtitleResponse copyWith(void Function(AddSubtitleResponse) updates) =>
      super.copyWith((message) => updates(message as AddSubtitleResponse))
          as AddSubtitleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use AddSubtitleResponse() / AddSubtitleResponse.new instead')
  static AddSubtitleResponse create() => AddSubtitleResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddSubtitleResponse._();
  @$core.override
  AddSubtitleResponse createEmptyInstance() => AddSubtitleResponse._();
  @$core.pragma('dart2js:noInline')
  static AddSubtitleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddSubtitleResponse>(
          AddSubtitleResponse.$_createMessage);
  static AddSubtitleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SubtitleTrack get subtitle => $_getN(0);
  @$pb.TagNumber(1)
  set subtitle(SubtitleTrack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubtitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubtitle() => $_clearField(1);
  @$pb.TagNumber(1)
  SubtitleTrack ensureSubtitle() => $_ensure(0);
}

enum UpdateSubtitleRequest_Source { assetId, content, notSet }

class UpdateSubtitleRequest extends $pb.GeneratedMessage {
  factory UpdateSubtitleRequest({
    $core.String? subtitleId,
    $core.String? language,
    $core.String? label,
    $core.bool? isDefault,
    $core.String? assetId,
    $core.String? content,
  }) {
    final result = UpdateSubtitleRequest._();
    if (subtitleId != null) result.subtitleId = subtitleId;
    if (language != null) result.language = language;
    if (label != null) result.label = label;
    if (isDefault != null) result.isDefault = isDefault;
    if (assetId != null) result.assetId = assetId;
    if (content != null) result.content = content;
    return result;
  }

  UpdateSubtitleRequest._();

  factory UpdateSubtitleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubtitleRequest()..mergeFromBuffer(data, registry);
  factory UpdateSubtitleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubtitleRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, UpdateSubtitleRequest_Source>
      _UpdateSubtitleRequest_SourceByTag = {
    5: UpdateSubtitleRequest_Source.assetId,
    6: UpdateSubtitleRequest_Source.content,
    0: UpdateSubtitleRequest_Source.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSubtitleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdateSubtitleRequest.$_createMessage)
    ..oo(0, [5, 6])
    ..aOS(1, _omitFieldNames ? '' : 'subtitleId')
    ..aOS(2, _omitFieldNames ? '' : 'language')
    ..aOS(3, _omitFieldNames ? '' : 'label')
    ..aOB(4, _omitFieldNames ? '' : 'isDefault')
    ..aOS(5, _omitFieldNames ? '' : 'assetId')
    ..aOS(6, _omitFieldNames ? '' : 'content')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubtitleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubtitleRequest copyWith(
          void Function(UpdateSubtitleRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateSubtitleRequest))
          as UpdateSubtitleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSubtitleRequest() / UpdateSubtitleRequest.new instead')
  static UpdateSubtitleRequest create() => UpdateSubtitleRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSubtitleRequest._();
  @$core.override
  UpdateSubtitleRequest createEmptyInstance() => UpdateSubtitleRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateSubtitleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSubtitleRequest>(
          UpdateSubtitleRequest.$_createMessage);
  static UpdateSubtitleRequest? _defaultInstance;

  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  UpdateSubtitleRequest_Source whichSource() =>
      _UpdateSubtitleRequest_SourceByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  void clearSource() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get subtitleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set subtitleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSubtitleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubtitleId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get language => $_getSZ(1);
  @$pb.TagNumber(2)
  set language($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLanguage() => $_has(1);
  @$pb.TagNumber(2)
  void clearLanguage() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get label => $_getSZ(2);
  @$pb.TagNumber(3)
  set label($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLabel() => $_has(2);
  @$pb.TagNumber(3)
  void clearLabel() => $_clearField(3);

  /// True makes it the default track (the previous default stops being
  /// one); false leaves the video without a default track.
  @$pb.TagNumber(4)
  $core.bool get isDefault => $_getBF(3);
  @$pb.TagNumber(4)
  set isDefault($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasIsDefault() => $_has(3);
  @$pb.TagNumber(4)
  void clearIsDefault() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get assetId => $_getSZ(4);
  @$pb.TagNumber(5)
  set assetId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAssetId() => $_has(4);
  @$pb.TagNumber(5)
  void clearAssetId() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get content => $_getSZ(5);
  @$pb.TagNumber(6)
  set content($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasContent() => $_has(5);
  @$pb.TagNumber(6)
  void clearContent() => $_clearField(6);
}

class UpdateSubtitleResponse extends $pb.GeneratedMessage {
  factory UpdateSubtitleResponse({
    SubtitleTrack? subtitle,
  }) {
    final result = UpdateSubtitleResponse._();
    if (subtitle != null) result.subtitle = subtitle;
    return result;
  }

  UpdateSubtitleResponse._();

  factory UpdateSubtitleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubtitleResponse()..mergeFromBuffer(data, registry);
  factory UpdateSubtitleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSubtitleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSubtitleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdateSubtitleResponse.$_createMessage)
    ..aOM<SubtitleTrack>(1, _omitFieldNames ? '' : 'subtitle',
        subBuilder: SubtitleTrack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubtitleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSubtitleResponse copyWith(
          void Function(UpdateSubtitleResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateSubtitleResponse))
          as UpdateSubtitleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSubtitleResponse() / UpdateSubtitleResponse.new instead')
  static UpdateSubtitleResponse create() => UpdateSubtitleResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSubtitleResponse._();
  @$core.override
  UpdateSubtitleResponse createEmptyInstance() => UpdateSubtitleResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateSubtitleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSubtitleResponse>(
          UpdateSubtitleResponse.$_createMessage);
  static UpdateSubtitleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SubtitleTrack get subtitle => $_getN(0);
  @$pb.TagNumber(1)
  set subtitle(SubtitleTrack value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubtitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubtitle() => $_clearField(1);
  @$pb.TagNumber(1)
  SubtitleTrack ensureSubtitle() => $_ensure(0);
}

class DeleteSubtitleRequest extends $pb.GeneratedMessage {
  factory DeleteSubtitleRequest({
    $core.String? subtitleId,
  }) {
    final result = DeleteSubtitleRequest._();
    if (subtitleId != null) result.subtitleId = subtitleId;
    return result;
  }

  DeleteSubtitleRequest._();

  factory DeleteSubtitleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSubtitleRequest()..mergeFromBuffer(data, registry);
  factory DeleteSubtitleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSubtitleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteSubtitleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: DeleteSubtitleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'subtitleId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSubtitleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSubtitleRequest copyWith(
          void Function(DeleteSubtitleRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteSubtitleRequest))
          as DeleteSubtitleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteSubtitleRequest() / DeleteSubtitleRequest.new instead')
  static DeleteSubtitleRequest create() => DeleteSubtitleRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteSubtitleRequest._();
  @$core.override
  DeleteSubtitleRequest createEmptyInstance() => DeleteSubtitleRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteSubtitleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteSubtitleRequest>(
          DeleteSubtitleRequest.$_createMessage);
  static DeleteSubtitleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get subtitleId => $_getSZ(0);
  @$pb.TagNumber(1)
  set subtitleId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSubtitleId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubtitleId() => $_clearField(1);
}

class DeleteSubtitleResponse extends $pb.GeneratedMessage {
  factory DeleteSubtitleResponse() => DeleteSubtitleResponse._();

  DeleteSubtitleResponse._();

  factory DeleteSubtitleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSubtitleResponse()..mergeFromBuffer(data, registry);
  factory DeleteSubtitleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSubtitleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteSubtitleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: DeleteSubtitleResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSubtitleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSubtitleResponse copyWith(
          void Function(DeleteSubtitleResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteSubtitleResponse))
          as DeleteSubtitleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteSubtitleResponse() / DeleteSubtitleResponse.new instead')
  static DeleteSubtitleResponse create() => DeleteSubtitleResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteSubtitleResponse._();
  @$core.override
  DeleteSubtitleResponse createEmptyInstance() => DeleteSubtitleResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteSubtitleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteSubtitleResponse>(
          DeleteSubtitleResponse.$_createMessage);
  static DeleteSubtitleResponse? _defaultInstance;
}

class ListSubtitlesRequest extends $pb.GeneratedMessage {
  factory ListSubtitlesRequest({
    $core.String? videoId,
  }) {
    final result = ListSubtitlesRequest._();
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  ListSubtitlesRequest._();

  factory ListSubtitlesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubtitlesRequest()..mergeFromBuffer(data, registry);
  factory ListSubtitlesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubtitlesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubtitlesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListSubtitlesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubtitlesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubtitlesRequest copyWith(void Function(ListSubtitlesRequest) updates) =>
      super.copyWith((message) => updates(message as ListSubtitlesRequest))
          as ListSubtitlesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubtitlesRequest() / ListSubtitlesRequest.new instead')
  static ListSubtitlesRequest create() => ListSubtitlesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSubtitlesRequest._();
  @$core.override
  ListSubtitlesRequest createEmptyInstance() => ListSubtitlesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSubtitlesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubtitlesRequest>(
          ListSubtitlesRequest.$_createMessage);
  static ListSubtitlesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);
}

class ListSubtitlesResponse extends $pb.GeneratedMessage {
  factory ListSubtitlesResponse({
    $core.Iterable<SubtitleTrack>? subtitles,
  }) {
    final result = ListSubtitlesResponse._();
    if (subtitles != null) result.subtitles.addAll(subtitles);
    return result;
  }

  ListSubtitlesResponse._();

  factory ListSubtitlesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubtitlesResponse()..mergeFromBuffer(data, registry);
  factory ListSubtitlesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSubtitlesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSubtitlesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListSubtitlesResponse.$_createMessage)
    ..pPM<SubtitleTrack>(1, _omitFieldNames ? '' : 'subtitles',
        subBuilder: SubtitleTrack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubtitlesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSubtitlesResponse copyWith(
          void Function(ListSubtitlesResponse) updates) =>
      super.copyWith((message) => updates(message as ListSubtitlesResponse))
          as ListSubtitlesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSubtitlesResponse() / ListSubtitlesResponse.new instead')
  static ListSubtitlesResponse create() => ListSubtitlesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSubtitlesResponse._();
  @$core.override
  ListSubtitlesResponse createEmptyInstance() => ListSubtitlesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSubtitlesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSubtitlesResponse>(
          ListSubtitlesResponse.$_createMessage);
  static ListSubtitlesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<SubtitleTrack> get subtitles => $_getList(0);
}

class StartPlaybackRequest extends $pb.GeneratedMessage {
  factory StartPlaybackRequest({
    $core.String? videoId,
    TrafficSource? source,
    $core.double? positionSeconds,
  }) {
    final result = StartPlaybackRequest._();
    if (videoId != null) result.videoId = videoId;
    if (source != null) result.source = source;
    if (positionSeconds != null) result.positionSeconds = positionSeconds;
    return result;
  }

  StartPlaybackRequest._();

  factory StartPlaybackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartPlaybackRequest()..mergeFromBuffer(data, registry);
  factory StartPlaybackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartPlaybackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartPlaybackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: StartPlaybackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aE<TrafficSource>(2, _omitFieldNames ? '' : 'source',
        enumValues: TrafficSource.values)
    ..aD(3, _omitFieldNames ? '' : 'positionSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartPlaybackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartPlaybackRequest copyWith(void Function(StartPlaybackRequest) updates) =>
      super.copyWith((message) => updates(message as StartPlaybackRequest))
          as StartPlaybackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartPlaybackRequest() / StartPlaybackRequest.new instead')
  static StartPlaybackRequest create() => StartPlaybackRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartPlaybackRequest._();
  @$core.override
  StartPlaybackRequest createEmptyInstance() => StartPlaybackRequest._();
  @$core.pragma('dart2js:noInline')
  static StartPlaybackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartPlaybackRequest>(
          StartPlaybackRequest.$_createMessage);
  static StartPlaybackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  @$pb.TagNumber(2)
  TrafficSource get source => $_getN(1);
  @$pb.TagNumber(2)
  set source(TrafficSource value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSource() => $_has(1);
  @$pb.TagNumber(2)
  void clearSource() => $_clearField(2);

  /// Where playback starts (the resume position, a `?t=` value, or 0).
  @$pb.TagNumber(3)
  $core.double get positionSeconds => $_getN(2);
  @$pb.TagNumber(3)
  set positionSeconds($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPositionSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearPositionSeconds() => $_clearField(3);
}

class StartPlaybackResponse extends $pb.GeneratedMessage {
  factory StartPlaybackResponse({
    $core.String? sessionId,
    $core.double? resumePositionSeconds,
    $core.double? minViewSeconds,
    $core.int? reportIntervalSeconds,
    $fixnum.Int64? viewCount,
  }) {
    final result = StartPlaybackResponse._();
    if (sessionId != null) result.sessionId = sessionId;
    if (resumePositionSeconds != null)
      result.resumePositionSeconds = resumePositionSeconds;
    if (minViewSeconds != null) result.minViewSeconds = minViewSeconds;
    if (reportIntervalSeconds != null)
      result.reportIntervalSeconds = reportIntervalSeconds;
    if (viewCount != null) result.viewCount = viewCount;
    return result;
  }

  StartPlaybackResponse._();

  factory StartPlaybackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartPlaybackResponse()..mergeFromBuffer(data, registry);
  factory StartPlaybackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartPlaybackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartPlaybackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: StartPlaybackResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..aD(2, _omitFieldNames ? '' : 'resumePositionSeconds')
    ..aD(3, _omitFieldNames ? '' : 'minViewSeconds')
    ..aI(4, _omitFieldNames ? '' : 'reportIntervalSeconds')
    ..aInt64(5, _omitFieldNames ? '' : 'viewCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartPlaybackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartPlaybackResponse copyWith(
          void Function(StartPlaybackResponse) updates) =>
      super.copyWith((message) => updates(message as StartPlaybackResponse))
          as StartPlaybackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartPlaybackResponse() / StartPlaybackResponse.new instead')
  static StartPlaybackResponse create() => StartPlaybackResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartPlaybackResponse._();
  @$core.override
  StartPlaybackResponse createEmptyInstance() => StartPlaybackResponse._();
  @$core.pragma('dart2js:noInline')
  static StartPlaybackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartPlaybackResponse>(
          StartPlaybackResponse.$_createMessage);
  static StartPlaybackResponse? _defaultInstance;

  /// Opaque; pass to ReportPlayback. Valid until two hours without a report.
  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);

  /// Where the caller left off earlier; 0 when unknown or watched to the end.
  @$pb.TagNumber(2)
  $core.double get resumePositionSeconds => $_getN(1);
  @$pb.TagNumber(2)
  set resumePositionSeconds($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasResumePositionSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearResumePositionSeconds() => $_clearField(2);

  /// Seconds of watching after which the view counts.
  @$pb.TagNumber(3)
  $core.double get minViewSeconds => $_getN(2);
  @$pb.TagNumber(3)
  set minViewSeconds($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMinViewSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearMinViewSeconds() => $_clearField(3);

  /// How often to report while playing.
  @$pb.TagNumber(4)
  $core.int get reportIntervalSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set reportIntervalSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReportIntervalSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearReportIntervalSeconds() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get viewCount => $_getI64(4);
  @$pb.TagNumber(5)
  set viewCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasViewCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearViewCount() => $_clearField(5);
}

class ReportPlaybackRequest extends $pb.GeneratedMessage {
  factory ReportPlaybackRequest({
    $core.String? sessionId,
    $core.double? positionSeconds,
    $core.bool? playing,
    $core.bool? ended,
  }) {
    final result = ReportPlaybackRequest._();
    if (sessionId != null) result.sessionId = sessionId;
    if (positionSeconds != null) result.positionSeconds = positionSeconds;
    if (playing != null) result.playing = playing;
    if (ended != null) result.ended = ended;
    return result;
  }

  ReportPlaybackRequest._();

  factory ReportPlaybackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportPlaybackRequest()..mergeFromBuffer(data, registry);
  factory ReportPlaybackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportPlaybackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReportPlaybackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ReportPlaybackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sessionId')
    ..aD(2, _omitFieldNames ? '' : 'positionSeconds')
    ..aOB(3, _omitFieldNames ? '' : 'playing')
    ..aOB(4, _omitFieldNames ? '' : 'ended')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportPlaybackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportPlaybackRequest copyWith(
          void Function(ReportPlaybackRequest) updates) =>
      super.copyWith((message) => updates(message as ReportPlaybackRequest))
          as ReportPlaybackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReportPlaybackRequest() / ReportPlaybackRequest.new instead')
  static ReportPlaybackRequest create() => ReportPlaybackRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReportPlaybackRequest._();
  @$core.override
  ReportPlaybackRequest createEmptyInstance() => ReportPlaybackRequest._();
  @$core.pragma('dart2js:noInline')
  static ReportPlaybackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReportPlaybackRequest>(
          ReportPlaybackRequest.$_createMessage);
  static ReportPlaybackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get sessionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sessionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSessionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSessionId() => $_clearField(1);

  /// Current position.
  @$pb.TagNumber(2)
  $core.double get positionSeconds => $_getN(1);
  @$pb.TagNumber(2)
  set positionSeconds($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPositionSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearPositionSeconds() => $_clearField(2);

  /// The player is playing right now (false: paused, buffering, hidden).
  @$pb.TagNumber(3)
  $core.bool get playing => $_getBF(2);
  @$pb.TagNumber(3)
  set playing($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPlaying() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlaying() => $_clearField(3);

  /// Playback reached the end.
  @$pb.TagNumber(4)
  $core.bool get ended => $_getBF(3);
  @$pb.TagNumber(4)
  set ended($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEnded() => $_has(3);
  @$pb.TagNumber(4)
  void clearEnded() => $_clearField(4);
}

class ReportPlaybackResponse extends $pb.GeneratedMessage {
  factory ReportPlaybackResponse({
    $core.bool? viewCounted,
    $fixnum.Int64? viewCount,
  }) {
    final result = ReportPlaybackResponse._();
    if (viewCounted != null) result.viewCounted = viewCounted;
    if (viewCount != null) result.viewCount = viewCount;
    return result;
  }

  ReportPlaybackResponse._();

  factory ReportPlaybackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportPlaybackResponse()..mergeFromBuffer(data, registry);
  factory ReportPlaybackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportPlaybackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReportPlaybackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ReportPlaybackResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'viewCounted')
    ..aInt64(2, _omitFieldNames ? '' : 'viewCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportPlaybackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportPlaybackResponse copyWith(
          void Function(ReportPlaybackResponse) updates) =>
      super.copyWith((message) => updates(message as ReportPlaybackResponse))
          as ReportPlaybackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReportPlaybackResponse() / ReportPlaybackResponse.new instead')
  static ReportPlaybackResponse create() => ReportPlaybackResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReportPlaybackResponse._();
  @$core.override
  ReportPlaybackResponse createEmptyInstance() => ReportPlaybackResponse._();
  @$core.pragma('dart2js:noInline')
  static ReportPlaybackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReportPlaybackResponse>(
          ReportPlaybackResponse.$_createMessage);
  static ReportPlaybackResponse? _defaultInstance;

  /// This session's view has been counted (now or earlier).
  @$pb.TagNumber(1)
  $core.bool get viewCounted => $_getBF(0);
  @$pb.TagNumber(1)
  set viewCounted($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasViewCounted() => $_has(0);
  @$pb.TagNumber(1)
  void clearViewCounted() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get viewCount => $_getI64(1);
  @$pb.TagNumber(2)
  set viewCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViewCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearViewCount() => $_clearField(2);
}

class WatchHistoryItem extends $pb.GeneratedMessage {
  factory WatchHistoryItem({
    VideoSummary? video,
    $0.Timestamp? lastWatchedAt,
    $core.double? watchedSeconds,
  }) {
    final result = WatchHistoryItem._();
    if (video != null) result.video = video;
    if (lastWatchedAt != null) result.lastWatchedAt = lastWatchedAt;
    if (watchedSeconds != null) result.watchedSeconds = watchedSeconds;
    return result;
  }

  WatchHistoryItem._();

  factory WatchHistoryItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchHistoryItem()..mergeFromBuffer(data, registry);
  factory WatchHistoryItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchHistoryItem()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchHistoryItem',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: WatchHistoryItem.$_createMessage)
    ..aOM<VideoSummary>(1, _omitFieldNames ? '' : 'video',
        subBuilder: VideoSummary.$_createMessage)
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'lastWatchedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aD(3, _omitFieldNames ? '' : 'watchedSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchHistoryItem clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchHistoryItem copyWith(void Function(WatchHistoryItem) updates) =>
      super.copyWith((message) => updates(message as WatchHistoryItem))
          as WatchHistoryItem;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use WatchHistoryItem() / WatchHistoryItem.new instead')
  static WatchHistoryItem create() => WatchHistoryItem._();
  static $pb.GeneratedMessage $_createMessage() => WatchHistoryItem._();
  @$core.override
  WatchHistoryItem createEmptyInstance() => WatchHistoryItem._();
  @$core.pragma('dart2js:noInline')
  static WatchHistoryItem getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<WatchHistoryItem>(
          WatchHistoryItem.$_createMessage);
  static WatchHistoryItem? _defaultInstance;

  @$pb.TagNumber(1)
  VideoSummary get video => $_getN(0);
  @$pb.TagNumber(1)
  set video(VideoSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideo() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideo() => $_clearField(1);
  @$pb.TagNumber(1)
  VideoSummary ensureVideo() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.Timestamp get lastWatchedAt => $_getN(1);
  @$pb.TagNumber(2)
  set lastWatchedAt($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasLastWatchedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearLastWatchedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureLastWatchedAt() => $_ensure(1);

  /// Seconds the caller spent watching it, over all sessions.
  @$pb.TagNumber(3)
  $core.double get watchedSeconds => $_getN(2);
  @$pb.TagNumber(3)
  set watchedSeconds($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWatchedSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearWatchedSeconds() => $_clearField(3);
}

class ListWatchHistoryRequest extends $pb.GeneratedMessage {
  factory ListWatchHistoryRequest({
    $1.PageRequest? page,
  }) {
    final result = ListWatchHistoryRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListWatchHistoryRequest._();

  factory ListWatchHistoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListWatchHistoryRequest()..mergeFromBuffer(data, registry);
  factory ListWatchHistoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListWatchHistoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListWatchHistoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListWatchHistoryRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListWatchHistoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListWatchHistoryRequest copyWith(
          void Function(ListWatchHistoryRequest) updates) =>
      super.copyWith((message) => updates(message as ListWatchHistoryRequest))
          as ListWatchHistoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListWatchHistoryRequest() / ListWatchHistoryRequest.new instead')
  static ListWatchHistoryRequest create() => ListWatchHistoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListWatchHistoryRequest._();
  @$core.override
  ListWatchHistoryRequest createEmptyInstance() => ListWatchHistoryRequest._();
  @$core.pragma('dart2js:noInline')
  static ListWatchHistoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListWatchHistoryRequest>(
          ListWatchHistoryRequest.$_createMessage);
  static ListWatchHistoryRequest? _defaultInstance;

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

class ListWatchHistoryResponse extends $pb.GeneratedMessage {
  factory ListWatchHistoryResponse({
    $core.Iterable<WatchHistoryItem>? items,
    $1.PageInfo? page,
    $core.bool? paused,
  }) {
    final result = ListWatchHistoryResponse._();
    if (items != null) result.items.addAll(items);
    if (page != null) result.page = page;
    if (paused != null) result.paused = paused;
    return result;
  }

  ListWatchHistoryResponse._();

  factory ListWatchHistoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListWatchHistoryResponse()..mergeFromBuffer(data, registry);
  factory ListWatchHistoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListWatchHistoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListWatchHistoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListWatchHistoryResponse.$_createMessage)
    ..pPM<WatchHistoryItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: WatchHistoryItem.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'paused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListWatchHistoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListWatchHistoryResponse copyWith(
          void Function(ListWatchHistoryResponse) updates) =>
      super.copyWith((message) => updates(message as ListWatchHistoryResponse))
          as ListWatchHistoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListWatchHistoryResponse() / ListWatchHistoryResponse.new instead')
  static ListWatchHistoryResponse create() => ListWatchHistoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListWatchHistoryResponse._();
  @$core.override
  ListWatchHistoryResponse createEmptyInstance() =>
      ListWatchHistoryResponse._();
  @$core.pragma('dart2js:noInline')
  static ListWatchHistoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListWatchHistoryResponse>(
          ListWatchHistoryResponse.$_createMessage);
  static ListWatchHistoryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<WatchHistoryItem> get items => $_getList(0);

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
  $core.bool get paused => $_getBF(2);
  @$pb.TagNumber(3)
  set paused($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPaused() => $_has(2);
  @$pb.TagNumber(3)
  void clearPaused() => $_clearField(3);
}

class RemoveWatchHistoryItemRequest extends $pb.GeneratedMessage {
  factory RemoveWatchHistoryItemRequest({
    $core.String? videoId,
  }) {
    final result = RemoveWatchHistoryItemRequest._();
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  RemoveWatchHistoryItemRequest._();

  factory RemoveWatchHistoryItemRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveWatchHistoryItemRequest()..mergeFromBuffer(data, registry);
  factory RemoveWatchHistoryItemRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveWatchHistoryItemRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveWatchHistoryItemRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: RemoveWatchHistoryItemRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveWatchHistoryItemRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveWatchHistoryItemRequest copyWith(
          void Function(RemoveWatchHistoryItemRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveWatchHistoryItemRequest))
          as RemoveWatchHistoryItemRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveWatchHistoryItemRequest() / RemoveWatchHistoryItemRequest.new instead')
  static RemoveWatchHistoryItemRequest create() =>
      RemoveWatchHistoryItemRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveWatchHistoryItemRequest._();
  @$core.override
  RemoveWatchHistoryItemRequest createEmptyInstance() =>
      RemoveWatchHistoryItemRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveWatchHistoryItemRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveWatchHistoryItemRequest>(
          RemoveWatchHistoryItemRequest.$_createMessage);
  static RemoveWatchHistoryItemRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);
}

class RemoveWatchHistoryItemResponse extends $pb.GeneratedMessage {
  factory RemoveWatchHistoryItemResponse() =>
      RemoveWatchHistoryItemResponse._();

  RemoveWatchHistoryItemResponse._();

  factory RemoveWatchHistoryItemResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveWatchHistoryItemResponse()..mergeFromBuffer(data, registry);
  factory RemoveWatchHistoryItemResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveWatchHistoryItemResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveWatchHistoryItemResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: RemoveWatchHistoryItemResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveWatchHistoryItemResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveWatchHistoryItemResponse copyWith(
          void Function(RemoveWatchHistoryItemResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemoveWatchHistoryItemResponse))
          as RemoveWatchHistoryItemResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveWatchHistoryItemResponse() / RemoveWatchHistoryItemResponse.new instead')
  static RemoveWatchHistoryItemResponse create() =>
      RemoveWatchHistoryItemResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveWatchHistoryItemResponse._();
  @$core.override
  RemoveWatchHistoryItemResponse createEmptyInstance() =>
      RemoveWatchHistoryItemResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveWatchHistoryItemResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveWatchHistoryItemResponse>(
          RemoveWatchHistoryItemResponse.$_createMessage);
  static RemoveWatchHistoryItemResponse? _defaultInstance;
}

class ClearWatchHistoryRequest extends $pb.GeneratedMessage {
  factory ClearWatchHistoryRequest() => ClearWatchHistoryRequest._();

  ClearWatchHistoryRequest._();

  factory ClearWatchHistoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearWatchHistoryRequest()..mergeFromBuffer(data, registry);
  factory ClearWatchHistoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearWatchHistoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearWatchHistoryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ClearWatchHistoryRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearWatchHistoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearWatchHistoryRequest copyWith(
          void Function(ClearWatchHistoryRequest) updates) =>
      super.copyWith((message) => updates(message as ClearWatchHistoryRequest))
          as ClearWatchHistoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearWatchHistoryRequest() / ClearWatchHistoryRequest.new instead')
  static ClearWatchHistoryRequest create() => ClearWatchHistoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClearWatchHistoryRequest._();
  @$core.override
  ClearWatchHistoryRequest createEmptyInstance() =>
      ClearWatchHistoryRequest._();
  @$core.pragma('dart2js:noInline')
  static ClearWatchHistoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearWatchHistoryRequest>(
          ClearWatchHistoryRequest.$_createMessage);
  static ClearWatchHistoryRequest? _defaultInstance;
}

class ClearWatchHistoryResponse extends $pb.GeneratedMessage {
  factory ClearWatchHistoryResponse() => ClearWatchHistoryResponse._();

  ClearWatchHistoryResponse._();

  factory ClearWatchHistoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearWatchHistoryResponse()..mergeFromBuffer(data, registry);
  factory ClearWatchHistoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearWatchHistoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearWatchHistoryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ClearWatchHistoryResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearWatchHistoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearWatchHistoryResponse copyWith(
          void Function(ClearWatchHistoryResponse) updates) =>
      super.copyWith((message) => updates(message as ClearWatchHistoryResponse))
          as ClearWatchHistoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearWatchHistoryResponse() / ClearWatchHistoryResponse.new instead')
  static ClearWatchHistoryResponse create() => ClearWatchHistoryResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ClearWatchHistoryResponse._();
  @$core.override
  ClearWatchHistoryResponse createEmptyInstance() =>
      ClearWatchHistoryResponse._();
  @$core.pragma('dart2js:noInline')
  static ClearWatchHistoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearWatchHistoryResponse>(
          ClearWatchHistoryResponse.$_createMessage);
  static ClearWatchHistoryResponse? _defaultInstance;
}

class GetWatchHistorySettingsRequest extends $pb.GeneratedMessage {
  factory GetWatchHistorySettingsRequest() =>
      GetWatchHistorySettingsRequest._();

  GetWatchHistorySettingsRequest._();

  factory GetWatchHistorySettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetWatchHistorySettingsRequest()..mergeFromBuffer(data, registry);
  factory GetWatchHistorySettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetWatchHistorySettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetWatchHistorySettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetWatchHistorySettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetWatchHistorySettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetWatchHistorySettingsRequest copyWith(
          void Function(GetWatchHistorySettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetWatchHistorySettingsRequest))
          as GetWatchHistorySettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetWatchHistorySettingsRequest() / GetWatchHistorySettingsRequest.new instead')
  static GetWatchHistorySettingsRequest create() =>
      GetWatchHistorySettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetWatchHistorySettingsRequest._();
  @$core.override
  GetWatchHistorySettingsRequest createEmptyInstance() =>
      GetWatchHistorySettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetWatchHistorySettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetWatchHistorySettingsRequest>(
          GetWatchHistorySettingsRequest.$_createMessage);
  static GetWatchHistorySettingsRequest? _defaultInstance;
}

class GetWatchHistorySettingsResponse extends $pb.GeneratedMessage {
  factory GetWatchHistorySettingsResponse({
    $core.bool? paused,
  }) {
    final result = GetWatchHistorySettingsResponse._();
    if (paused != null) result.paused = paused;
    return result;
  }

  GetWatchHistorySettingsResponse._();

  factory GetWatchHistorySettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetWatchHistorySettingsResponse()..mergeFromBuffer(data, registry);
  factory GetWatchHistorySettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetWatchHistorySettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetWatchHistorySettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetWatchHistorySettingsResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'paused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetWatchHistorySettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetWatchHistorySettingsResponse copyWith(
          void Function(GetWatchHistorySettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetWatchHistorySettingsResponse))
          as GetWatchHistorySettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetWatchHistorySettingsResponse() / GetWatchHistorySettingsResponse.new instead')
  static GetWatchHistorySettingsResponse create() =>
      GetWatchHistorySettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetWatchHistorySettingsResponse._();
  @$core.override
  GetWatchHistorySettingsResponse createEmptyInstance() =>
      GetWatchHistorySettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetWatchHistorySettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetWatchHistorySettingsResponse>(
          GetWatchHistorySettingsResponse.$_createMessage);
  static GetWatchHistorySettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get paused => $_getBF(0);
  @$pb.TagNumber(1)
  set paused($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPaused() => $_has(0);
  @$pb.TagNumber(1)
  void clearPaused() => $_clearField(1);
}

class SetWatchHistoryPausedRequest extends $pb.GeneratedMessage {
  factory SetWatchHistoryPausedRequest({
    $core.bool? paused,
  }) {
    final result = SetWatchHistoryPausedRequest._();
    if (paused != null) result.paused = paused;
    return result;
  }

  SetWatchHistoryPausedRequest._();

  factory SetWatchHistoryPausedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetWatchHistoryPausedRequest()..mergeFromBuffer(data, registry);
  factory SetWatchHistoryPausedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetWatchHistoryPausedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetWatchHistoryPausedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetWatchHistoryPausedRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'paused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetWatchHistoryPausedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetWatchHistoryPausedRequest copyWith(
          void Function(SetWatchHistoryPausedRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetWatchHistoryPausedRequest))
          as SetWatchHistoryPausedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetWatchHistoryPausedRequest() / SetWatchHistoryPausedRequest.new instead')
  static SetWatchHistoryPausedRequest create() =>
      SetWatchHistoryPausedRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetWatchHistoryPausedRequest._();
  @$core.override
  SetWatchHistoryPausedRequest createEmptyInstance() =>
      SetWatchHistoryPausedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetWatchHistoryPausedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetWatchHistoryPausedRequest>(
          SetWatchHistoryPausedRequest.$_createMessage);
  static SetWatchHistoryPausedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get paused => $_getBF(0);
  @$pb.TagNumber(1)
  set paused($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPaused() => $_has(0);
  @$pb.TagNumber(1)
  void clearPaused() => $_clearField(1);
}

class SetWatchHistoryPausedResponse extends $pb.GeneratedMessage {
  factory SetWatchHistoryPausedResponse({
    $core.bool? paused,
  }) {
    final result = SetWatchHistoryPausedResponse._();
    if (paused != null) result.paused = paused;
    return result;
  }

  SetWatchHistoryPausedResponse._();

  factory SetWatchHistoryPausedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetWatchHistoryPausedResponse()..mergeFromBuffer(data, registry);
  factory SetWatchHistoryPausedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetWatchHistoryPausedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetWatchHistoryPausedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetWatchHistoryPausedResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'paused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetWatchHistoryPausedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetWatchHistoryPausedResponse copyWith(
          void Function(SetWatchHistoryPausedResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetWatchHistoryPausedResponse))
          as SetWatchHistoryPausedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetWatchHistoryPausedResponse() / SetWatchHistoryPausedResponse.new instead')
  static SetWatchHistoryPausedResponse create() =>
      SetWatchHistoryPausedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetWatchHistoryPausedResponse._();
  @$core.override
  SetWatchHistoryPausedResponse createEmptyInstance() =>
      SetWatchHistoryPausedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetWatchHistoryPausedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetWatchHistoryPausedResponse>(
          SetWatchHistoryPausedResponse.$_createMessage);
  static SetWatchHistoryPausedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get paused => $_getBF(0);
  @$pb.TagNumber(1)
  set paused($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPaused() => $_has(0);
  @$pb.TagNumber(1)
  void clearPaused() => $_clearField(1);
}

class Playlist extends $pb.GeneratedMessage {
  factory Playlist({
    $core.String? id,
    $core.String? shortId,
    PlaylistKind? kind,
    $core.String? title,
    $core.String? description,
    $1.Visibility? visibility,
    $core.int? itemCount,
    $1.Image? thumbnail,
    $1.UserSummary? owner,
    $1.ChannelSummary? channel,
    $fixnum.Int64? likeCount,
    $0.Timestamp? createdAt,
    $0.Timestamp? updatedAt,
    $core.bool? isOwner,
    $core.bool? containsVideo,
  }) {
    final result = Playlist._();
    if (id != null) result.id = id;
    if (shortId != null) result.shortId = shortId;
    if (kind != null) result.kind = kind;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (visibility != null) result.visibility = visibility;
    if (itemCount != null) result.itemCount = itemCount;
    if (thumbnail != null) result.thumbnail = thumbnail;
    if (owner != null) result.owner = owner;
    if (channel != null) result.channel = channel;
    if (likeCount != null) result.likeCount = likeCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (isOwner != null) result.isOwner = isOwner;
    if (containsVideo != null) result.containsVideo = containsVideo;
    return result;
  }

  Playlist._();

  factory Playlist.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Playlist()..mergeFromBuffer(data, registry);
  factory Playlist.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Playlist()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Playlist',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: Playlist.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'shortId')
    ..aE<PlaylistKind>(3, _omitFieldNames ? '' : 'kind',
        enumValues: PlaylistKind.values)
    ..aOS(4, _omitFieldNames ? '' : 'title')
    ..aOS(5, _omitFieldNames ? '' : 'description')
    ..aE<$1.Visibility>(6, _omitFieldNames ? '' : 'visibility',
        enumValues: $1.Visibility.values)
    ..aI(7, _omitFieldNames ? '' : 'itemCount')
    ..aOM<$1.Image>(8, _omitFieldNames ? '' : 'thumbnail',
        subBuilder: $1.Image.$_createMessage)
    ..aOM<$1.UserSummary>(9, _omitFieldNames ? '' : 'owner',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOM<$1.ChannelSummary>(10, _omitFieldNames ? '' : 'channel',
        subBuilder: $1.ChannelSummary.$_createMessage)
    ..aInt64(11, _omitFieldNames ? '' : 'likeCount')
    ..aOM<$0.Timestamp>(12, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(13, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOB(14, _omitFieldNames ? '' : 'isOwner')
    ..aOB(15, _omitFieldNames ? '' : 'containsVideo')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Playlist clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Playlist copyWith(void Function(Playlist) updates) =>
      super.copyWith((message) => updates(message as Playlist)) as Playlist;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Playlist() / Playlist.new instead')
  static Playlist create() => Playlist._();
  static $pb.GeneratedMessage $_createMessage() => Playlist._();
  @$core.override
  Playlist createEmptyInstance() => Playlist._();
  @$core.pragma('dart2js:noInline')
  static Playlist getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Playlist>(Playlist.$_createMessage);
  static Playlist? _defaultInstance;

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
  PlaylistKind get kind => $_getN(2);
  @$pb.TagNumber(3)
  set kind(PlaylistKind value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(2);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  /// Empty for built-in lists (clients show a localized name).
  @$pb.TagNumber(4)
  $core.String get title => $_getSZ(3);
  @$pb.TagNumber(4)
  set title($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTitle() => $_has(3);
  @$pb.TagNumber(4)
  void clearTitle() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get description => $_getSZ(4);
  @$pb.TagNumber(5)
  set description($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDescription() => $_has(4);
  @$pb.TagNumber(5)
  void clearDescription() => $_clearField(5);

  /// PUBLIC, UNLISTED or PRIVATE.
  @$pb.TagNumber(6)
  $1.Visibility get visibility => $_getN(5);
  @$pb.TagNumber(6)
  set visibility($1.Visibility value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasVisibility() => $_has(5);
  @$pb.TagNumber(6)
  void clearVisibility() => $_clearField(6);

  /// Videos in the list, including ones the caller cannot see.
  @$pb.TagNumber(7)
  $core.int get itemCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set itemCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasItemCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearItemCount() => $_clearField(7);

  /// Thumbnail of the first video the caller may see.
  @$pb.TagNumber(8)
  $1.Image get thumbnail => $_getN(7);
  @$pb.TagNumber(8)
  set thumbnail($1.Image value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasThumbnail() => $_has(7);
  @$pb.TagNumber(8)
  void clearThumbnail() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Image ensureThumbnail() => $_ensure(7);

  /// The account that made the playlist. Unset for a playlist published on a
  /// channel (channels do not reveal their owner), except to the owner.
  @$pb.TagNumber(9)
  $1.UserSummary get owner => $_getN(8);
  @$pb.TagNumber(9)
  set owner($1.UserSummary value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasOwner() => $_has(8);
  @$pb.TagNumber(9)
  void clearOwner() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.UserSummary ensureOwner() => $_ensure(8);

  /// The channel the playlist is published on; unset for personal playlists.
  @$pb.TagNumber(10)
  $1.ChannelSummary get channel => $_getN(9);
  @$pb.TagNumber(10)
  set channel($1.ChannelSummary value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasChannel() => $_has(9);
  @$pb.TagNumber(10)
  void clearChannel() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.ChannelSummary ensureChannel() => $_ensure(9);

  @$pb.TagNumber(11)
  $fixnum.Int64 get likeCount => $_getI64(10);
  @$pb.TagNumber(11)
  set likeCount($fixnum.Int64 value) => $_setInt64(10, value);
  @$pb.TagNumber(11)
  $core.bool hasLikeCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearLikeCount() => $_clearField(11);

  @$pb.TagNumber(12)
  $0.Timestamp get createdAt => $_getN(11);
  @$pb.TagNumber(12)
  set createdAt($0.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasCreatedAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearCreatedAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $0.Timestamp ensureCreatedAt() => $_ensure(11);

  @$pb.TagNumber(13)
  $0.Timestamp get updatedAt => $_getN(12);
  @$pb.TagNumber(13)
  set updatedAt($0.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasUpdatedAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearUpdatedAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $0.Timestamp ensureUpdatedAt() => $_ensure(12);

  /// The caller owns the playlist.
  @$pb.TagNumber(14)
  $core.bool get isOwner => $_getBF(13);
  @$pb.TagNumber(14)
  set isOwner($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasIsOwner() => $_has(13);
  @$pb.TagNumber(14)
  void clearIsOwner() => $_clearField(14);

  /// Only in ListMyPlaylists with `contains_video_id`: the list has that video.
  @$pb.TagNumber(15)
  $core.bool get containsVideo => $_getBF(14);
  @$pb.TagNumber(15)
  set containsVideo($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasContainsVideo() => $_has(14);
  @$pb.TagNumber(15)
  void clearContainsVideo() => $_clearField(15);
}

class CreatePlaylistRequest extends $pb.GeneratedMessage {
  factory CreatePlaylistRequest({
    $core.String? title,
    $core.String? description,
    $1.Visibility? visibility,
    $core.String? channelId,
    $core.String? videoId,
  }) {
    final result = CreatePlaylistRequest._();
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (visibility != null) result.visibility = visibility;
    if (channelId != null) result.channelId = channelId;
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  CreatePlaylistRequest._();

  factory CreatePlaylistRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaylistRequest()..mergeFromBuffer(data, registry);
  factory CreatePlaylistRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaylistRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePlaylistRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CreatePlaylistRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aE<$1.Visibility>(3, _omitFieldNames ? '' : 'visibility',
        enumValues: $1.Visibility.values)
    ..aOS(4, _omitFieldNames ? '' : 'channelId')
    ..aOS(5, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaylistRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaylistRequest copyWith(
          void Function(CreatePlaylistRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePlaylistRequest))
          as CreatePlaylistRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreatePlaylistRequest() / CreatePlaylistRequest.new instead')
  static CreatePlaylistRequest create() => CreatePlaylistRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePlaylistRequest._();
  @$core.override
  CreatePlaylistRequest createEmptyInstance() => CreatePlaylistRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePlaylistRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePlaylistRequest>(
          CreatePlaylistRequest.$_createMessage);
  static CreatePlaylistRequest? _defaultInstance;

  /// 1-100 characters.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// At most 1000 characters.
  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  /// Unspecified = PRIVATE.
  @$pb.TagNumber(3)
  $1.Visibility get visibility => $_getN(2);
  @$pb.TagNumber(3)
  set visibility($1.Visibility value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasVisibility() => $_has(2);
  @$pb.TagNumber(3)
  void clearVisibility() => $_clearField(3);

  /// One of the caller's channels to publish the playlist on; empty = a
  /// personal playlist.
  @$pb.TagNumber(4)
  $core.String get channelId => $_getSZ(3);
  @$pb.TagNumber(4)
  set channelId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasChannelId() => $_has(3);
  @$pb.TagNumber(4)
  void clearChannelId() => $_clearField(4);

  /// A video to start the list with. Optional.
  @$pb.TagNumber(5)
  $core.String get videoId => $_getSZ(4);
  @$pb.TagNumber(5)
  set videoId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasVideoId() => $_has(4);
  @$pb.TagNumber(5)
  void clearVideoId() => $_clearField(5);
}

class CreatePlaylistResponse extends $pb.GeneratedMessage {
  factory CreatePlaylistResponse({
    Playlist? playlist,
  }) {
    final result = CreatePlaylistResponse._();
    if (playlist != null) result.playlist = playlist;
    return result;
  }

  CreatePlaylistResponse._();

  factory CreatePlaylistResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaylistResponse()..mergeFromBuffer(data, registry);
  factory CreatePlaylistResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaylistResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePlaylistResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CreatePlaylistResponse.$_createMessage)
    ..aOM<Playlist>(1, _omitFieldNames ? '' : 'playlist',
        subBuilder: Playlist.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaylistResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaylistResponse copyWith(
          void Function(CreatePlaylistResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePlaylistResponse))
          as CreatePlaylistResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreatePlaylistResponse() / CreatePlaylistResponse.new instead')
  static CreatePlaylistResponse create() => CreatePlaylistResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePlaylistResponse._();
  @$core.override
  CreatePlaylistResponse createEmptyInstance() => CreatePlaylistResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePlaylistResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePlaylistResponse>(
          CreatePlaylistResponse.$_createMessage);
  static CreatePlaylistResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Playlist get playlist => $_getN(0);
  @$pb.TagNumber(1)
  set playlist(Playlist value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylist() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylist() => $_clearField(1);
  @$pb.TagNumber(1)
  Playlist ensurePlaylist() => $_ensure(0);
}

class UpdatePlaylistRequest extends $pb.GeneratedMessage {
  factory UpdatePlaylistRequest({
    $core.String? playlistId,
    $core.String? title,
    $core.String? description,
    $1.Visibility? visibility,
    $core.String? channelId,
  }) {
    final result = UpdatePlaylistRequest._();
    if (playlistId != null) result.playlistId = playlistId;
    if (title != null) result.title = title;
    if (description != null) result.description = description;
    if (visibility != null) result.visibility = visibility;
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  UpdatePlaylistRequest._();

  factory UpdatePlaylistRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlaylistRequest()..mergeFromBuffer(data, registry);
  factory UpdatePlaylistRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlaylistRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePlaylistRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdatePlaylistRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'playlistId')
    ..aOS(2, _omitFieldNames ? '' : 'title')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aE<$1.Visibility>(4, _omitFieldNames ? '' : 'visibility',
        enumValues: $1.Visibility.values)
    ..aOS(5, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlaylistRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlaylistRequest copyWith(
          void Function(UpdatePlaylistRequest) updates) =>
      super.copyWith((message) => updates(message as UpdatePlaylistRequest))
          as UpdatePlaylistRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePlaylistRequest() / UpdatePlaylistRequest.new instead')
  static UpdatePlaylistRequest create() => UpdatePlaylistRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePlaylistRequest._();
  @$core.override
  UpdatePlaylistRequest createEmptyInstance() => UpdatePlaylistRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePlaylistRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePlaylistRequest>(
          UpdatePlaylistRequest.$_createMessage);
  static UpdatePlaylistRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get playlistId => $_getSZ(0);
  @$pb.TagNumber(1)
  set playlistId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylistId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylistId() => $_clearField(1);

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
  $1.Visibility get visibility => $_getN(3);
  @$pb.TagNumber(4)
  set visibility($1.Visibility value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasVisibility() => $_has(3);
  @$pb.TagNumber(4)
  void clearVisibility() => $_clearField(4);

  /// Empty string makes it a personal playlist.
  @$pb.TagNumber(5)
  $core.String get channelId => $_getSZ(4);
  @$pb.TagNumber(5)
  set channelId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasChannelId() => $_has(4);
  @$pb.TagNumber(5)
  void clearChannelId() => $_clearField(5);
}

class UpdatePlaylistResponse extends $pb.GeneratedMessage {
  factory UpdatePlaylistResponse({
    Playlist? playlist,
  }) {
    final result = UpdatePlaylistResponse._();
    if (playlist != null) result.playlist = playlist;
    return result;
  }

  UpdatePlaylistResponse._();

  factory UpdatePlaylistResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlaylistResponse()..mergeFromBuffer(data, registry);
  factory UpdatePlaylistResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlaylistResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePlaylistResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdatePlaylistResponse.$_createMessage)
    ..aOM<Playlist>(1, _omitFieldNames ? '' : 'playlist',
        subBuilder: Playlist.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlaylistResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlaylistResponse copyWith(
          void Function(UpdatePlaylistResponse) updates) =>
      super.copyWith((message) => updates(message as UpdatePlaylistResponse))
          as UpdatePlaylistResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdatePlaylistResponse() / UpdatePlaylistResponse.new instead')
  static UpdatePlaylistResponse create() => UpdatePlaylistResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePlaylistResponse._();
  @$core.override
  UpdatePlaylistResponse createEmptyInstance() => UpdatePlaylistResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePlaylistResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePlaylistResponse>(
          UpdatePlaylistResponse.$_createMessage);
  static UpdatePlaylistResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Playlist get playlist => $_getN(0);
  @$pb.TagNumber(1)
  set playlist(Playlist value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylist() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylist() => $_clearField(1);
  @$pb.TagNumber(1)
  Playlist ensurePlaylist() => $_ensure(0);
}

class DeletePlaylistRequest extends $pb.GeneratedMessage {
  factory DeletePlaylistRequest({
    $core.String? playlistId,
  }) {
    final result = DeletePlaylistRequest._();
    if (playlistId != null) result.playlistId = playlistId;
    return result;
  }

  DeletePlaylistRequest._();

  factory DeletePlaylistRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaylistRequest()..mergeFromBuffer(data, registry);
  factory DeletePlaylistRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaylistRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePlaylistRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: DeletePlaylistRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'playlistId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaylistRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaylistRequest copyWith(
          void Function(DeletePlaylistRequest) updates) =>
      super.copyWith((message) => updates(message as DeletePlaylistRequest))
          as DeletePlaylistRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePlaylistRequest() / DeletePlaylistRequest.new instead')
  static DeletePlaylistRequest create() => DeletePlaylistRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeletePlaylistRequest._();
  @$core.override
  DeletePlaylistRequest createEmptyInstance() => DeletePlaylistRequest._();
  @$core.pragma('dart2js:noInline')
  static DeletePlaylistRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePlaylistRequest>(
          DeletePlaylistRequest.$_createMessage);
  static DeletePlaylistRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get playlistId => $_getSZ(0);
  @$pb.TagNumber(1)
  set playlistId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylistId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylistId() => $_clearField(1);
}

class DeletePlaylistResponse extends $pb.GeneratedMessage {
  factory DeletePlaylistResponse() => DeletePlaylistResponse._();

  DeletePlaylistResponse._();

  factory DeletePlaylistResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaylistResponse()..mergeFromBuffer(data, registry);
  factory DeletePlaylistResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaylistResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePlaylistResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: DeletePlaylistResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaylistResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaylistResponse copyWith(
          void Function(DeletePlaylistResponse) updates) =>
      super.copyWith((message) => updates(message as DeletePlaylistResponse))
          as DeletePlaylistResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePlaylistResponse() / DeletePlaylistResponse.new instead')
  static DeletePlaylistResponse create() => DeletePlaylistResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeletePlaylistResponse._();
  @$core.override
  DeletePlaylistResponse createEmptyInstance() => DeletePlaylistResponse._();
  @$core.pragma('dart2js:noInline')
  static DeletePlaylistResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePlaylistResponse>(
          DeletePlaylistResponse.$_createMessage);
  static DeletePlaylistResponse? _defaultInstance;
}

class GetPlaylistRequest extends $pb.GeneratedMessage {
  factory GetPlaylistRequest({
    $core.String? playlistId,
  }) {
    final result = GetPlaylistRequest._();
    if (playlistId != null) result.playlistId = playlistId;
    return result;
  }

  GetPlaylistRequest._();

  factory GetPlaylistRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlaylistRequest()..mergeFromBuffer(data, registry);
  factory GetPlaylistRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlaylistRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPlaylistRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetPlaylistRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'playlistId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlaylistRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlaylistRequest copyWith(void Function(GetPlaylistRequest) updates) =>
      super.copyWith((message) => updates(message as GetPlaylistRequest))
          as GetPlaylistRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPlaylistRequest() / GetPlaylistRequest.new instead')
  static GetPlaylistRequest create() => GetPlaylistRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPlaylistRequest._();
  @$core.override
  GetPlaylistRequest createEmptyInstance() => GetPlaylistRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPlaylistRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPlaylistRequest>(
          GetPlaylistRequest.$_createMessage);
  static GetPlaylistRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get playlistId => $_getSZ(0);
  @$pb.TagNumber(1)
  set playlistId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylistId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylistId() => $_clearField(1);
}

class GetPlaylistResponse extends $pb.GeneratedMessage {
  factory GetPlaylistResponse({
    Playlist? playlist,
  }) {
    final result = GetPlaylistResponse._();
    if (playlist != null) result.playlist = playlist;
    return result;
  }

  GetPlaylistResponse._();

  factory GetPlaylistResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlaylistResponse()..mergeFromBuffer(data, registry);
  factory GetPlaylistResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlaylistResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPlaylistResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetPlaylistResponse.$_createMessage)
    ..aOM<Playlist>(1, _omitFieldNames ? '' : 'playlist',
        subBuilder: Playlist.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlaylistResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlaylistResponse copyWith(void Function(GetPlaylistResponse) updates) =>
      super.copyWith((message) => updates(message as GetPlaylistResponse))
          as GetPlaylistResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetPlaylistResponse() / GetPlaylistResponse.new instead')
  static GetPlaylistResponse create() => GetPlaylistResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPlaylistResponse._();
  @$core.override
  GetPlaylistResponse createEmptyInstance() => GetPlaylistResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPlaylistResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPlaylistResponse>(
          GetPlaylistResponse.$_createMessage);
  static GetPlaylistResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Playlist get playlist => $_getN(0);
  @$pb.TagNumber(1)
  set playlist(Playlist value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylist() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylist() => $_clearField(1);
  @$pb.TagNumber(1)
  Playlist ensurePlaylist() => $_ensure(0);
}

class ListMyPlaylistsRequest extends $pb.GeneratedMessage {
  factory ListMyPlaylistsRequest({
    $core.String? containsVideoId,
  }) {
    final result = ListMyPlaylistsRequest._();
    if (containsVideoId != null) result.containsVideoId = containsVideoId;
    return result;
  }

  ListMyPlaylistsRequest._();

  factory ListMyPlaylistsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPlaylistsRequest()..mergeFromBuffer(data, registry);
  factory ListMyPlaylistsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPlaylistsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyPlaylistsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListMyPlaylistsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'containsVideoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPlaylistsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPlaylistsRequest copyWith(
          void Function(ListMyPlaylistsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyPlaylistsRequest))
          as ListMyPlaylistsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyPlaylistsRequest() / ListMyPlaylistsRequest.new instead')
  static ListMyPlaylistsRequest create() => ListMyPlaylistsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyPlaylistsRequest._();
  @$core.override
  ListMyPlaylistsRequest createEmptyInstance() => ListMyPlaylistsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyPlaylistsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyPlaylistsRequest>(
          ListMyPlaylistsRequest.$_createMessage);
  static ListMyPlaylistsRequest? _defaultInstance;

  /// Fills `Playlist.contains_video` for this video. Optional.
  @$pb.TagNumber(1)
  $core.String get containsVideoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set containsVideoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasContainsVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearContainsVideoId() => $_clearField(1);
}

class ListMyPlaylistsResponse extends $pb.GeneratedMessage {
  factory ListMyPlaylistsResponse({
    $core.Iterable<Playlist>? playlists,
  }) {
    final result = ListMyPlaylistsResponse._();
    if (playlists != null) result.playlists.addAll(playlists);
    return result;
  }

  ListMyPlaylistsResponse._();

  factory ListMyPlaylistsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPlaylistsResponse()..mergeFromBuffer(data, registry);
  factory ListMyPlaylistsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPlaylistsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyPlaylistsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListMyPlaylistsResponse.$_createMessage)
    ..pPM<Playlist>(1, _omitFieldNames ? '' : 'playlists',
        subBuilder: Playlist.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPlaylistsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPlaylistsResponse copyWith(
          void Function(ListMyPlaylistsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyPlaylistsResponse))
          as ListMyPlaylistsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyPlaylistsResponse() / ListMyPlaylistsResponse.new instead')
  static ListMyPlaylistsResponse create() => ListMyPlaylistsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyPlaylistsResponse._();
  @$core.override
  ListMyPlaylistsResponse createEmptyInstance() => ListMyPlaylistsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyPlaylistsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyPlaylistsResponse>(
          ListMyPlaylistsResponse.$_createMessage);
  static ListMyPlaylistsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Playlist> get playlists => $_getList(0);
}

class ListChannelPlaylistsRequest extends $pb.GeneratedMessage {
  factory ListChannelPlaylistsRequest({
    $core.String? channelId,
    $1.PageRequest? page,
  }) {
    final result = ListChannelPlaylistsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (page != null) result.page = page;
    return result;
  }

  ListChannelPlaylistsRequest._();

  factory ListChannelPlaylistsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelPlaylistsRequest()..mergeFromBuffer(data, registry);
  factory ListChannelPlaylistsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelPlaylistsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelPlaylistsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListChannelPlaylistsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOM<$1.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelPlaylistsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelPlaylistsRequest copyWith(
          void Function(ListChannelPlaylistsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListChannelPlaylistsRequest))
          as ListChannelPlaylistsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelPlaylistsRequest() / ListChannelPlaylistsRequest.new instead')
  static ListChannelPlaylistsRequest create() =>
      ListChannelPlaylistsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChannelPlaylistsRequest._();
  @$core.override
  ListChannelPlaylistsRequest createEmptyInstance() =>
      ListChannelPlaylistsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListChannelPlaylistsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelPlaylistsRequest>(
          ListChannelPlaylistsRequest.$_createMessage);
  static ListChannelPlaylistsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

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

class ListChannelPlaylistsResponse extends $pb.GeneratedMessage {
  factory ListChannelPlaylistsResponse({
    $core.Iterable<Playlist>? playlists,
    $1.PageInfo? page,
  }) {
    final result = ListChannelPlaylistsResponse._();
    if (playlists != null) result.playlists.addAll(playlists);
    if (page != null) result.page = page;
    return result;
  }

  ListChannelPlaylistsResponse._();

  factory ListChannelPlaylistsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelPlaylistsResponse()..mergeFromBuffer(data, registry);
  factory ListChannelPlaylistsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListChannelPlaylistsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListChannelPlaylistsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListChannelPlaylistsResponse.$_createMessage)
    ..pPM<Playlist>(1, _omitFieldNames ? '' : 'playlists',
        subBuilder: Playlist.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelPlaylistsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListChannelPlaylistsResponse copyWith(
          void Function(ListChannelPlaylistsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListChannelPlaylistsResponse))
          as ListChannelPlaylistsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListChannelPlaylistsResponse() / ListChannelPlaylistsResponse.new instead')
  static ListChannelPlaylistsResponse create() =>
      ListChannelPlaylistsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListChannelPlaylistsResponse._();
  @$core.override
  ListChannelPlaylistsResponse createEmptyInstance() =>
      ListChannelPlaylistsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListChannelPlaylistsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListChannelPlaylistsResponse>(
          ListChannelPlaylistsResponse.$_createMessage);
  static ListChannelPlaylistsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Playlist> get playlists => $_getList(0);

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

class PlaylistItem extends $pb.GeneratedMessage {
  factory PlaylistItem({
    VideoSummary? video,
    $0.Timestamp? addedAt,
  }) {
    final result = PlaylistItem._();
    if (video != null) result.video = video;
    if (addedAt != null) result.addedAt = addedAt;
    return result;
  }

  PlaylistItem._();

  factory PlaylistItem.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaylistItem()..mergeFromBuffer(data, registry);
  factory PlaylistItem.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaylistItem()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaylistItem',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PlaylistItem.$_createMessage)
    ..aOM<VideoSummary>(1, _omitFieldNames ? '' : 'video',
        subBuilder: VideoSummary.$_createMessage)
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'addedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaylistItem clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaylistItem copyWith(void Function(PlaylistItem) updates) =>
      super.copyWith((message) => updates(message as PlaylistItem))
          as PlaylistItem;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlaylistItem() / PlaylistItem.new instead')
  static PlaylistItem create() => PlaylistItem._();
  static $pb.GeneratedMessage $_createMessage() => PlaylistItem._();
  @$core.override
  PlaylistItem createEmptyInstance() => PlaylistItem._();
  @$core.pragma('dart2js:noInline')
  static PlaylistItem getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlaylistItem>(
          PlaylistItem.$_createMessage);
  static PlaylistItem? _defaultInstance;

  @$pb.TagNumber(1)
  VideoSummary get video => $_getN(0);
  @$pb.TagNumber(1)
  set video(VideoSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideo() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideo() => $_clearField(1);
  @$pb.TagNumber(1)
  VideoSummary ensureVideo() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.Timestamp get addedAt => $_getN(1);
  @$pb.TagNumber(2)
  set addedAt($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAddedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearAddedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureAddedAt() => $_ensure(1);
}

class ListPlaylistItemsRequest extends $pb.GeneratedMessage {
  factory ListPlaylistItemsRequest({
    $core.String? playlistId,
    $1.PageRequest? page,
  }) {
    final result = ListPlaylistItemsRequest._();
    if (playlistId != null) result.playlistId = playlistId;
    if (page != null) result.page = page;
    return result;
  }

  ListPlaylistItemsRequest._();

  factory ListPlaylistItemsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaylistItemsRequest()..mergeFromBuffer(data, registry);
  factory ListPlaylistItemsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaylistItemsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPlaylistItemsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListPlaylistItemsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'playlistId')
    ..aOM<$1.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaylistItemsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaylistItemsRequest copyWith(
          void Function(ListPlaylistItemsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPlaylistItemsRequest))
          as ListPlaylistItemsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPlaylistItemsRequest() / ListPlaylistItemsRequest.new instead')
  static ListPlaylistItemsRequest create() => ListPlaylistItemsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPlaylistItemsRequest._();
  @$core.override
  ListPlaylistItemsRequest createEmptyInstance() =>
      ListPlaylistItemsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPlaylistItemsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPlaylistItemsRequest>(
          ListPlaylistItemsRequest.$_createMessage);
  static ListPlaylistItemsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get playlistId => $_getSZ(0);
  @$pb.TagNumber(1)
  set playlistId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylistId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylistId() => $_clearField(1);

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

class ListPlaylistItemsResponse extends $pb.GeneratedMessage {
  factory ListPlaylistItemsResponse({
    $core.Iterable<PlaylistItem>? items,
    $1.PageInfo? page,
  }) {
    final result = ListPlaylistItemsResponse._();
    if (items != null) result.items.addAll(items);
    if (page != null) result.page = page;
    return result;
  }

  ListPlaylistItemsResponse._();

  factory ListPlaylistItemsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaylistItemsResponse()..mergeFromBuffer(data, registry);
  factory ListPlaylistItemsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaylistItemsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPlaylistItemsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListPlaylistItemsResponse.$_createMessage)
    ..pPM<PlaylistItem>(1, _omitFieldNames ? '' : 'items',
        subBuilder: PlaylistItem.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaylistItemsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaylistItemsResponse copyWith(
          void Function(ListPlaylistItemsResponse) updates) =>
      super.copyWith((message) => updates(message as ListPlaylistItemsResponse))
          as ListPlaylistItemsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPlaylistItemsResponse() / ListPlaylistItemsResponse.new instead')
  static ListPlaylistItemsResponse create() => ListPlaylistItemsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPlaylistItemsResponse._();
  @$core.override
  ListPlaylistItemsResponse createEmptyInstance() =>
      ListPlaylistItemsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPlaylistItemsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPlaylistItemsResponse>(
          ListPlaylistItemsResponse.$_createMessage);
  static ListPlaylistItemsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PlaylistItem> get items => $_getList(0);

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

class AddPlaylistItemRequest extends $pb.GeneratedMessage {
  factory AddPlaylistItemRequest({
    $core.String? playlistId,
    $core.String? videoId,
  }) {
    final result = AddPlaylistItemRequest._();
    if (playlistId != null) result.playlistId = playlistId;
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  AddPlaylistItemRequest._();

  factory AddPlaylistItemRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddPlaylistItemRequest()..mergeFromBuffer(data, registry);
  factory AddPlaylistItemRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddPlaylistItemRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddPlaylistItemRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: AddPlaylistItemRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'playlistId')
    ..aOS(2, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddPlaylistItemRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddPlaylistItemRequest copyWith(
          void Function(AddPlaylistItemRequest) updates) =>
      super.copyWith((message) => updates(message as AddPlaylistItemRequest))
          as AddPlaylistItemRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddPlaylistItemRequest() / AddPlaylistItemRequest.new instead')
  static AddPlaylistItemRequest create() => AddPlaylistItemRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddPlaylistItemRequest._();
  @$core.override
  AddPlaylistItemRequest createEmptyInstance() => AddPlaylistItemRequest._();
  @$core.pragma('dart2js:noInline')
  static AddPlaylistItemRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddPlaylistItemRequest>(
          AddPlaylistItemRequest.$_createMessage);
  static AddPlaylistItemRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get playlistId => $_getSZ(0);
  @$pb.TagNumber(1)
  set playlistId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylistId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylistId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get videoId => $_getSZ(1);
  @$pb.TagNumber(2)
  set videoId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideoId() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideoId() => $_clearField(2);
}

class AddPlaylistItemResponse extends $pb.GeneratedMessage {
  factory AddPlaylistItemResponse({
    Playlist? playlist,
  }) {
    final result = AddPlaylistItemResponse._();
    if (playlist != null) result.playlist = playlist;
    return result;
  }

  AddPlaylistItemResponse._();

  factory AddPlaylistItemResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddPlaylistItemResponse()..mergeFromBuffer(data, registry);
  factory AddPlaylistItemResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddPlaylistItemResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddPlaylistItemResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: AddPlaylistItemResponse.$_createMessage)
    ..aOM<Playlist>(1, _omitFieldNames ? '' : 'playlist',
        subBuilder: Playlist.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddPlaylistItemResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddPlaylistItemResponse copyWith(
          void Function(AddPlaylistItemResponse) updates) =>
      super.copyWith((message) => updates(message as AddPlaylistItemResponse))
          as AddPlaylistItemResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddPlaylistItemResponse() / AddPlaylistItemResponse.new instead')
  static AddPlaylistItemResponse create() => AddPlaylistItemResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddPlaylistItemResponse._();
  @$core.override
  AddPlaylistItemResponse createEmptyInstance() => AddPlaylistItemResponse._();
  @$core.pragma('dart2js:noInline')
  static AddPlaylistItemResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddPlaylistItemResponse>(
          AddPlaylistItemResponse.$_createMessage);
  static AddPlaylistItemResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Playlist get playlist => $_getN(0);
  @$pb.TagNumber(1)
  set playlist(Playlist value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylist() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylist() => $_clearField(1);
  @$pb.TagNumber(1)
  Playlist ensurePlaylist() => $_ensure(0);
}

class RemovePlaylistItemRequest extends $pb.GeneratedMessage {
  factory RemovePlaylistItemRequest({
    $core.String? playlistId,
    $core.String? videoId,
  }) {
    final result = RemovePlaylistItemRequest._();
    if (playlistId != null) result.playlistId = playlistId;
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  RemovePlaylistItemRequest._();

  factory RemovePlaylistItemRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePlaylistItemRequest()..mergeFromBuffer(data, registry);
  factory RemovePlaylistItemRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePlaylistItemRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemovePlaylistItemRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: RemovePlaylistItemRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'playlistId')
    ..aOS(2, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePlaylistItemRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePlaylistItemRequest copyWith(
          void Function(RemovePlaylistItemRequest) updates) =>
      super.copyWith((message) => updates(message as RemovePlaylistItemRequest))
          as RemovePlaylistItemRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemovePlaylistItemRequest() / RemovePlaylistItemRequest.new instead')
  static RemovePlaylistItemRequest create() => RemovePlaylistItemRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemovePlaylistItemRequest._();
  @$core.override
  RemovePlaylistItemRequest createEmptyInstance() =>
      RemovePlaylistItemRequest._();
  @$core.pragma('dart2js:noInline')
  static RemovePlaylistItemRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemovePlaylistItemRequest>(
          RemovePlaylistItemRequest.$_createMessage);
  static RemovePlaylistItemRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get playlistId => $_getSZ(0);
  @$pb.TagNumber(1)
  set playlistId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylistId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylistId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get videoId => $_getSZ(1);
  @$pb.TagNumber(2)
  set videoId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideoId() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideoId() => $_clearField(2);
}

class RemovePlaylistItemResponse extends $pb.GeneratedMessage {
  factory RemovePlaylistItemResponse({
    Playlist? playlist,
  }) {
    final result = RemovePlaylistItemResponse._();
    if (playlist != null) result.playlist = playlist;
    return result;
  }

  RemovePlaylistItemResponse._();

  factory RemovePlaylistItemResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePlaylistItemResponse()..mergeFromBuffer(data, registry);
  factory RemovePlaylistItemResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePlaylistItemResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemovePlaylistItemResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: RemovePlaylistItemResponse.$_createMessage)
    ..aOM<Playlist>(1, _omitFieldNames ? '' : 'playlist',
        subBuilder: Playlist.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePlaylistItemResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePlaylistItemResponse copyWith(
          void Function(RemovePlaylistItemResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RemovePlaylistItemResponse))
          as RemovePlaylistItemResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemovePlaylistItemResponse() / RemovePlaylistItemResponse.new instead')
  static RemovePlaylistItemResponse create() => RemovePlaylistItemResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemovePlaylistItemResponse._();
  @$core.override
  RemovePlaylistItemResponse createEmptyInstance() =>
      RemovePlaylistItemResponse._();
  @$core.pragma('dart2js:noInline')
  static RemovePlaylistItemResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemovePlaylistItemResponse>(
          RemovePlaylistItemResponse.$_createMessage);
  static RemovePlaylistItemResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Playlist get playlist => $_getN(0);
  @$pb.TagNumber(1)
  set playlist(Playlist value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylist() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylist() => $_clearField(1);
  @$pb.TagNumber(1)
  Playlist ensurePlaylist() => $_ensure(0);
}

class MovePlaylistItemRequest extends $pb.GeneratedMessage {
  factory MovePlaylistItemRequest({
    $core.String? playlistId,
    $core.String? videoId,
    $core.String? afterVideoId,
  }) {
    final result = MovePlaylistItemRequest._();
    if (playlistId != null) result.playlistId = playlistId;
    if (videoId != null) result.videoId = videoId;
    if (afterVideoId != null) result.afterVideoId = afterVideoId;
    return result;
  }

  MovePlaylistItemRequest._();

  factory MovePlaylistItemRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MovePlaylistItemRequest()..mergeFromBuffer(data, registry);
  factory MovePlaylistItemRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MovePlaylistItemRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MovePlaylistItemRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: MovePlaylistItemRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'playlistId')
    ..aOS(2, _omitFieldNames ? '' : 'videoId')
    ..aOS(3, _omitFieldNames ? '' : 'afterVideoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MovePlaylistItemRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MovePlaylistItemRequest copyWith(
          void Function(MovePlaylistItemRequest) updates) =>
      super.copyWith((message) => updates(message as MovePlaylistItemRequest))
          as MovePlaylistItemRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MovePlaylistItemRequest() / MovePlaylistItemRequest.new instead')
  static MovePlaylistItemRequest create() => MovePlaylistItemRequest._();
  static $pb.GeneratedMessage $_createMessage() => MovePlaylistItemRequest._();
  @$core.override
  MovePlaylistItemRequest createEmptyInstance() => MovePlaylistItemRequest._();
  @$core.pragma('dart2js:noInline')
  static MovePlaylistItemRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MovePlaylistItemRequest>(
          MovePlaylistItemRequest.$_createMessage);
  static MovePlaylistItemRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get playlistId => $_getSZ(0);
  @$pb.TagNumber(1)
  set playlistId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaylistId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaylistId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get videoId => $_getSZ(1);
  @$pb.TagNumber(2)
  set videoId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideoId() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideoId() => $_clearField(2);

  /// The video it should come right after; empty = move to the front.
  @$pb.TagNumber(3)
  $core.String get afterVideoId => $_getSZ(2);
  @$pb.TagNumber(3)
  set afterVideoId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAfterVideoId() => $_has(2);
  @$pb.TagNumber(3)
  void clearAfterVideoId() => $_clearField(3);
}

class MovePlaylistItemResponse extends $pb.GeneratedMessage {
  factory MovePlaylistItemResponse() => MovePlaylistItemResponse._();

  MovePlaylistItemResponse._();

  factory MovePlaylistItemResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MovePlaylistItemResponse()..mergeFromBuffer(data, registry);
  factory MovePlaylistItemResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MovePlaylistItemResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MovePlaylistItemResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: MovePlaylistItemResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MovePlaylistItemResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MovePlaylistItemResponse copyWith(
          void Function(MovePlaylistItemResponse) updates) =>
      super.copyWith((message) => updates(message as MovePlaylistItemResponse))
          as MovePlaylistItemResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MovePlaylistItemResponse() / MovePlaylistItemResponse.new instead')
  static MovePlaylistItemResponse create() => MovePlaylistItemResponse._();
  static $pb.GeneratedMessage $_createMessage() => MovePlaylistItemResponse._();
  @$core.override
  MovePlaylistItemResponse createEmptyInstance() =>
      MovePlaylistItemResponse._();
  @$core.pragma('dart2js:noInline')
  static MovePlaylistItemResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MovePlaylistItemResponse>(
          MovePlaylistItemResponse.$_createMessage);
  static MovePlaylistItemResponse? _defaultInstance;
}

class GetHomeFeedRequest extends $pb.GeneratedMessage {
  factory GetHomeFeedRequest({
    $1.PageRequest? page,
  }) {
    final result = GetHomeFeedRequest._();
    if (page != null) result.page = page;
    return result;
  }

  GetHomeFeedRequest._();

  factory GetHomeFeedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHomeFeedRequest()..mergeFromBuffer(data, registry);
  factory GetHomeFeedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHomeFeedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHomeFeedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetHomeFeedRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHomeFeedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHomeFeedRequest copyWith(void Function(GetHomeFeedRequest) updates) =>
      super.copyWith((message) => updates(message as GetHomeFeedRequest))
          as GetHomeFeedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetHomeFeedRequest() / GetHomeFeedRequest.new instead')
  static GetHomeFeedRequest create() => GetHomeFeedRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetHomeFeedRequest._();
  @$core.override
  GetHomeFeedRequest createEmptyInstance() => GetHomeFeedRequest._();
  @$core.pragma('dart2js:noInline')
  static GetHomeFeedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHomeFeedRequest>(
          GetHomeFeedRequest.$_createMessage);
  static GetHomeFeedRequest? _defaultInstance;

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

class GetHomeFeedResponse extends $pb.GeneratedMessage {
  factory GetHomeFeedResponse({
    $core.Iterable<VideoSummary>? videos,
    $1.PageInfo? page,
  }) {
    final result = GetHomeFeedResponse._();
    if (videos != null) result.videos.addAll(videos);
    if (page != null) result.page = page;
    return result;
  }

  GetHomeFeedResponse._();

  factory GetHomeFeedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHomeFeedResponse()..mergeFromBuffer(data, registry);
  factory GetHomeFeedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetHomeFeedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetHomeFeedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetHomeFeedResponse.$_createMessage)
    ..pPM<VideoSummary>(1, _omitFieldNames ? '' : 'videos',
        subBuilder: VideoSummary.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHomeFeedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetHomeFeedResponse copyWith(void Function(GetHomeFeedResponse) updates) =>
      super.copyWith((message) => updates(message as GetHomeFeedResponse))
          as GetHomeFeedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetHomeFeedResponse() / GetHomeFeedResponse.new instead')
  static GetHomeFeedResponse create() => GetHomeFeedResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetHomeFeedResponse._();
  @$core.override
  GetHomeFeedResponse createEmptyInstance() => GetHomeFeedResponse._();
  @$core.pragma('dart2js:noInline')
  static GetHomeFeedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetHomeFeedResponse>(
          GetHomeFeedResponse.$_createMessage);
  static GetHomeFeedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<VideoSummary> get videos => $_getList(0);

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

class GetSubscriptionsFeedRequest extends $pb.GeneratedMessage {
  factory GetSubscriptionsFeedRequest({
    $1.PageRequest? page,
  }) {
    final result = GetSubscriptionsFeedRequest._();
    if (page != null) result.page = page;
    return result;
  }

  GetSubscriptionsFeedRequest._();

  factory GetSubscriptionsFeedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSubscriptionsFeedRequest()..mergeFromBuffer(data, registry);
  factory GetSubscriptionsFeedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSubscriptionsFeedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSubscriptionsFeedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetSubscriptionsFeedRequest.$_createMessage)
    ..aOM<$1.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSubscriptionsFeedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSubscriptionsFeedRequest copyWith(
          void Function(GetSubscriptionsFeedRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetSubscriptionsFeedRequest))
          as GetSubscriptionsFeedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSubscriptionsFeedRequest() / GetSubscriptionsFeedRequest.new instead')
  static GetSubscriptionsFeedRequest create() =>
      GetSubscriptionsFeedRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetSubscriptionsFeedRequest._();
  @$core.override
  GetSubscriptionsFeedRequest createEmptyInstance() =>
      GetSubscriptionsFeedRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSubscriptionsFeedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSubscriptionsFeedRequest>(
          GetSubscriptionsFeedRequest.$_createMessage);
  static GetSubscriptionsFeedRequest? _defaultInstance;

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

class GetSubscriptionsFeedResponse extends $pb.GeneratedMessage {
  factory GetSubscriptionsFeedResponse({
    $core.Iterable<VideoSummary>? videos,
    $1.PageInfo? page,
  }) {
    final result = GetSubscriptionsFeedResponse._();
    if (videos != null) result.videos.addAll(videos);
    if (page != null) result.page = page;
    return result;
  }

  GetSubscriptionsFeedResponse._();

  factory GetSubscriptionsFeedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSubscriptionsFeedResponse()..mergeFromBuffer(data, registry);
  factory GetSubscriptionsFeedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSubscriptionsFeedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSubscriptionsFeedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetSubscriptionsFeedResponse.$_createMessage)
    ..pPM<VideoSummary>(1, _omitFieldNames ? '' : 'videos',
        subBuilder: VideoSummary.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSubscriptionsFeedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSubscriptionsFeedResponse copyWith(
          void Function(GetSubscriptionsFeedResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetSubscriptionsFeedResponse))
          as GetSubscriptionsFeedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSubscriptionsFeedResponse() / GetSubscriptionsFeedResponse.new instead')
  static GetSubscriptionsFeedResponse create() =>
      GetSubscriptionsFeedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetSubscriptionsFeedResponse._();
  @$core.override
  GetSubscriptionsFeedResponse createEmptyInstance() =>
      GetSubscriptionsFeedResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSubscriptionsFeedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSubscriptionsFeedResponse>(
          GetSubscriptionsFeedResponse.$_createMessage);
  static GetSubscriptionsFeedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<VideoSummary> get videos => $_getList(0);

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

class ListTrendingRequest extends $pb.GeneratedMessage {
  factory ListTrendingRequest({
    VideoCategory? category,
    $1.PageRequest? page,
  }) {
    final result = ListTrendingRequest._();
    if (category != null) result.category = category;
    if (page != null) result.page = page;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListTrendingRequest.$_createMessage)
    ..aE<VideoCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: VideoCategory.values)
    ..aOM<$1.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageRequest.$_createMessage)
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

  /// Only this category; unspecified = all.
  @$pb.TagNumber(1)
  VideoCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category(VideoCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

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

class ListTrendingResponse extends $pb.GeneratedMessage {
  factory ListTrendingResponse({
    $core.Iterable<VideoSummary>? videos,
    $1.PageInfo? page,
  }) {
    final result = ListTrendingResponse._();
    if (videos != null) result.videos.addAll(videos);
    if (page != null) result.page = page;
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
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListTrendingResponse.$_createMessage)
    ..pPM<VideoSummary>(1, _omitFieldNames ? '' : 'videos',
        subBuilder: VideoSummary.$_createMessage)
    ..aOM<$1.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $1.PageInfo.$_createMessage)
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
  $pb.PbList<VideoSummary> get videos => $_getList(0);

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

class ListRelatedVideosRequest extends $pb.GeneratedMessage {
  factory ListRelatedVideosRequest({
    $core.String? videoId,
    $core.int? limit,
  }) {
    final result = ListRelatedVideosRequest._();
    if (videoId != null) result.videoId = videoId;
    if (limit != null) result.limit = limit;
    return result;
  }

  ListRelatedVideosRequest._();

  factory ListRelatedVideosRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRelatedVideosRequest()..mergeFromBuffer(data, registry);
  factory ListRelatedVideosRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRelatedVideosRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRelatedVideosRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListRelatedVideosRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRelatedVideosRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRelatedVideosRequest copyWith(
          void Function(ListRelatedVideosRequest) updates) =>
      super.copyWith((message) => updates(message as ListRelatedVideosRequest))
          as ListRelatedVideosRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRelatedVideosRequest() / ListRelatedVideosRequest.new instead')
  static ListRelatedVideosRequest create() => ListRelatedVideosRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListRelatedVideosRequest._();
  @$core.override
  ListRelatedVideosRequest createEmptyInstance() =>
      ListRelatedVideosRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRelatedVideosRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRelatedVideosRequest>(
          ListRelatedVideosRequest.$_createMessage);
  static ListRelatedVideosRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  /// 1-50, default 20.
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class ListRelatedVideosResponse extends $pb.GeneratedMessage {
  factory ListRelatedVideosResponse({
    $core.Iterable<VideoSummary>? videos,
  }) {
    final result = ListRelatedVideosResponse._();
    if (videos != null) result.videos.addAll(videos);
    return result;
  }

  ListRelatedVideosResponse._();

  factory ListRelatedVideosResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRelatedVideosResponse()..mergeFromBuffer(data, registry);
  factory ListRelatedVideosResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRelatedVideosResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRelatedVideosResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: ListRelatedVideosResponse.$_createMessage)
    ..pPM<VideoSummary>(1, _omitFieldNames ? '' : 'videos',
        subBuilder: VideoSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRelatedVideosResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRelatedVideosResponse copyWith(
          void Function(ListRelatedVideosResponse) updates) =>
      super.copyWith((message) => updates(message as ListRelatedVideosResponse))
          as ListRelatedVideosResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRelatedVideosResponse() / ListRelatedVideosResponse.new instead')
  static ListRelatedVideosResponse create() => ListRelatedVideosResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRelatedVideosResponse._();
  @$core.override
  ListRelatedVideosResponse createEmptyInstance() =>
      ListRelatedVideosResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRelatedVideosResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRelatedVideosResponse>(
          ListRelatedVideosResponse.$_createMessage);
  static ListRelatedVideosResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<VideoSummary> get videos => $_getList(0);
}

enum MarkNotInterestedRequest_Target { videoId, channelId, notSet }

class MarkNotInterestedRequest extends $pb.GeneratedMessage {
  factory MarkNotInterestedRequest({
    $core.String? videoId,
    $core.String? channelId,
  }) {
    final result = MarkNotInterestedRequest._();
    if (videoId != null) result.videoId = videoId;
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  MarkNotInterestedRequest._();

  factory MarkNotInterestedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkNotInterestedRequest()..mergeFromBuffer(data, registry);
  factory MarkNotInterestedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkNotInterestedRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, MarkNotInterestedRequest_Target>
      _MarkNotInterestedRequest_TargetByTag = {
    1: MarkNotInterestedRequest_Target.videoId,
    2: MarkNotInterestedRequest_Target.channelId,
    0: MarkNotInterestedRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkNotInterestedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: MarkNotInterestedRequest.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aOS(2, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkNotInterestedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkNotInterestedRequest copyWith(
          void Function(MarkNotInterestedRequest) updates) =>
      super.copyWith((message) => updates(message as MarkNotInterestedRequest))
          as MarkNotInterestedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkNotInterestedRequest() / MarkNotInterestedRequest.new instead')
  static MarkNotInterestedRequest create() => MarkNotInterestedRequest._();
  static $pb.GeneratedMessage $_createMessage() => MarkNotInterestedRequest._();
  @$core.override
  MarkNotInterestedRequest createEmptyInstance() =>
      MarkNotInterestedRequest._();
  @$core.pragma('dart2js:noInline')
  static MarkNotInterestedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkNotInterestedRequest>(
          MarkNotInterestedRequest.$_createMessage);
  static MarkNotInterestedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  MarkNotInterestedRequest_Target whichTarget() =>
      _MarkNotInterestedRequest_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  /// "Don't recommend this channel".
  @$pb.TagNumber(2)
  $core.String get channelId => $_getSZ(1);
  @$pb.TagNumber(2)
  set channelId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasChannelId() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannelId() => $_clearField(2);
}

class MarkNotInterestedResponse extends $pb.GeneratedMessage {
  factory MarkNotInterestedResponse() => MarkNotInterestedResponse._();

  MarkNotInterestedResponse._();

  factory MarkNotInterestedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkNotInterestedResponse()..mergeFromBuffer(data, registry);
  factory MarkNotInterestedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkNotInterestedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkNotInterestedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: MarkNotInterestedResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkNotInterestedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkNotInterestedResponse copyWith(
          void Function(MarkNotInterestedResponse) updates) =>
      super.copyWith((message) => updates(message as MarkNotInterestedResponse))
          as MarkNotInterestedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkNotInterestedResponse() / MarkNotInterestedResponse.new instead')
  static MarkNotInterestedResponse create() => MarkNotInterestedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      MarkNotInterestedResponse._();
  @$core.override
  MarkNotInterestedResponse createEmptyInstance() =>
      MarkNotInterestedResponse._();
  @$core.pragma('dart2js:noInline')
  static MarkNotInterestedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkNotInterestedResponse>(
          MarkNotInterestedResponse.$_createMessage);
  static MarkNotInterestedResponse? _defaultInstance;
}

enum UndoNotInterestedRequest_Target { videoId, channelId, notSet }

class UndoNotInterestedRequest extends $pb.GeneratedMessage {
  factory UndoNotInterestedRequest({
    $core.String? videoId,
    $core.String? channelId,
  }) {
    final result = UndoNotInterestedRequest._();
    if (videoId != null) result.videoId = videoId;
    if (channelId != null) result.channelId = channelId;
    return result;
  }

  UndoNotInterestedRequest._();

  factory UndoNotInterestedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoNotInterestedRequest()..mergeFromBuffer(data, registry);
  factory UndoNotInterestedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoNotInterestedRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, UndoNotInterestedRequest_Target>
      _UndoNotInterestedRequest_TargetByTag = {
    1: UndoNotInterestedRequest_Target.videoId,
    2: UndoNotInterestedRequest_Target.channelId,
    0: UndoNotInterestedRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UndoNotInterestedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UndoNotInterestedRequest.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aOS(2, _omitFieldNames ? '' : 'channelId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoNotInterestedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoNotInterestedRequest copyWith(
          void Function(UndoNotInterestedRequest) updates) =>
      super.copyWith((message) => updates(message as UndoNotInterestedRequest))
          as UndoNotInterestedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UndoNotInterestedRequest() / UndoNotInterestedRequest.new instead')
  static UndoNotInterestedRequest create() => UndoNotInterestedRequest._();
  static $pb.GeneratedMessage $_createMessage() => UndoNotInterestedRequest._();
  @$core.override
  UndoNotInterestedRequest createEmptyInstance() =>
      UndoNotInterestedRequest._();
  @$core.pragma('dart2js:noInline')
  static UndoNotInterestedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UndoNotInterestedRequest>(
          UndoNotInterestedRequest.$_createMessage);
  static UndoNotInterestedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  UndoNotInterestedRequest_Target whichTarget() =>
      _UndoNotInterestedRequest_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get channelId => $_getSZ(1);
  @$pb.TagNumber(2)
  set channelId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasChannelId() => $_has(1);
  @$pb.TagNumber(2)
  void clearChannelId() => $_clearField(2);
}

class UndoNotInterestedResponse extends $pb.GeneratedMessage {
  factory UndoNotInterestedResponse() => UndoNotInterestedResponse._();

  UndoNotInterestedResponse._();

  factory UndoNotInterestedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoNotInterestedResponse()..mergeFromBuffer(data, registry);
  factory UndoNotInterestedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoNotInterestedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UndoNotInterestedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UndoNotInterestedResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoNotInterestedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoNotInterestedResponse copyWith(
          void Function(UndoNotInterestedResponse) updates) =>
      super.copyWith((message) => updates(message as UndoNotInterestedResponse))
          as UndoNotInterestedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UndoNotInterestedResponse() / UndoNotInterestedResponse.new instead')
  static UndoNotInterestedResponse create() => UndoNotInterestedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UndoNotInterestedResponse._();
  @$core.override
  UndoNotInterestedResponse createEmptyInstance() =>
      UndoNotInterestedResponse._();
  @$core.pragma('dart2js:noInline')
  static UndoNotInterestedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UndoNotInterestedResponse>(
          UndoNotInterestedResponse.$_createMessage);
  static UndoNotInterestedResponse? _defaultInstance;
}

/// The authoritative playback state of a party.
class PartyPlayback extends $pb.GeneratedMessage {
  factory PartyPlayback({
    $core.bool? playing,
    $core.double? positionSeconds,
    $core.double? rate,
    $0.Timestamp? updatedAt,
    $fixnum.Int64? sequence,
    $core.String? changedByMemberId,
  }) {
    final result = PartyPlayback._();
    if (playing != null) result.playing = playing;
    if (positionSeconds != null) result.positionSeconds = positionSeconds;
    if (rate != null) result.rate = rate;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (sequence != null) result.sequence = sequence;
    if (changedByMemberId != null) result.changedByMemberId = changedByMemberId;
    return result;
  }

  PartyPlayback._();

  factory PartyPlayback.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyPlayback()..mergeFromBuffer(data, registry);
  factory PartyPlayback.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyPlayback()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PartyPlayback',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PartyPlayback.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'playing')
    ..aD(2, _omitFieldNames ? '' : 'positionSeconds')
    ..aD(3, _omitFieldNames ? '' : 'rate')
    ..aOM<$0.Timestamp>(4, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aInt64(5, _omitFieldNames ? '' : 'sequence')
    ..aOS(6, _omitFieldNames ? '' : 'changedByMemberId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyPlayback clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyPlayback copyWith(void Function(PartyPlayback) updates) =>
      super.copyWith((message) => updates(message as PartyPlayback))
          as PartyPlayback;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PartyPlayback() / PartyPlayback.new instead')
  static PartyPlayback create() => PartyPlayback._();
  static $pb.GeneratedMessage $_createMessage() => PartyPlayback._();
  @$core.override
  PartyPlayback createEmptyInstance() => PartyPlayback._();
  @$core.pragma('dart2js:noInline')
  static PartyPlayback getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PartyPlayback>(
          PartyPlayback.$_createMessage);
  static PartyPlayback? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get playing => $_getBF(0);
  @$pb.TagNumber(1)
  set playing($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaying() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaying() => $_clearField(1);

  /// Position at `updated_at`.
  @$pb.TagNumber(2)
  $core.double get positionSeconds => $_getN(1);
  @$pb.TagNumber(2)
  set positionSeconds($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPositionSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearPositionSeconds() => $_clearField(2);

  /// Playback speed, 0.25-2.
  @$pb.TagNumber(3)
  $core.double get rate => $_getN(2);
  @$pb.TagNumber(3)
  set rate($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRate() => $_has(2);
  @$pb.TagNumber(3)
  void clearRate() => $_clearField(3);

  /// Server time the state was set.
  @$pb.TagNumber(4)
  $0.Timestamp get updatedAt => $_getN(3);
  @$pb.TagNumber(4)
  set updatedAt($0.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasUpdatedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearUpdatedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Timestamp ensureUpdatedAt() => $_ensure(3);

  /// Grows with every change; ignore states older than the one applied.
  @$pb.TagNumber(5)
  $fixnum.Int64 get sequence => $_getI64(4);
  @$pb.TagNumber(5)
  set sequence($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSequence() => $_has(4);
  @$pb.TagNumber(5)
  void clearSequence() => $_clearField(5);

  /// Member who made the change; empty for the initial state.
  @$pb.TagNumber(6)
  $core.String get changedByMemberId => $_getSZ(5);
  @$pb.TagNumber(6)
  set changedByMemberId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasChangedByMemberId() => $_has(5);
  @$pb.TagNumber(6)
  void clearChangedByMemberId() => $_clearField(6);
}

/// Someone in a party.
class PartyMember extends $pb.GeneratedMessage {
  factory PartyMember({
    $core.String? id,
    $1.UserSummary? user,
    $core.String? name,
    PartyRole? role,
    $core.bool? isGuest,
    $0.Timestamp? joinedAt,
  }) {
    final result = PartyMember._();
    if (id != null) result.id = id;
    if (user != null) result.user = user;
    if (name != null) result.name = name;
    if (role != null) result.role = role;
    if (isGuest != null) result.isGuest = isGuest;
    if (joinedAt != null) result.joinedAt = joinedAt;
    return result;
  }

  PartyMember._();

  factory PartyMember.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyMember()..mergeFromBuffer(data, registry);
  factory PartyMember.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyMember()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PartyMember',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PartyMember.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$1.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $1.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aE<PartyRole>(4, _omitFieldNames ? '' : 'role',
        enumValues: PartyRole.values)
    ..aOB(5, _omitFieldNames ? '' : 'isGuest')
    ..aOM<$0.Timestamp>(6, _omitFieldNames ? '' : 'joinedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyMember clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyMember copyWith(void Function(PartyMember) updates) =>
      super.copyWith((message) => updates(message as PartyMember))
          as PartyMember;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PartyMember() / PartyMember.new instead')
  static PartyMember create() => PartyMember._();
  static $pb.GeneratedMessage $_createMessage() => PartyMember._();
  @$core.override
  PartyMember createEmptyInstance() => PartyMember._();
  @$core.pragma('dart2js:noInline')
  static PartyMember getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PartyMember>(
          PartyMember.$_createMessage);
  static PartyMember? _defaultInstance;

  /// ID of the seat (not the user ID).
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Unset for guests.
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

  /// Display name: the user's, or the one a guest chose.
  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  @$pb.TagNumber(4)
  PartyRole get role => $_getN(3);
  @$pb.TagNumber(4)
  set role(PartyRole value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasRole() => $_has(3);
  @$pb.TagNumber(4)
  void clearRole() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get isGuest => $_getBF(4);
  @$pb.TagNumber(5)
  set isGuest($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasIsGuest() => $_has(4);
  @$pb.TagNumber(5)
  void clearIsGuest() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.Timestamp get joinedAt => $_getN(5);
  @$pb.TagNumber(6)
  set joinedAt($0.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasJoinedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearJoinedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Timestamp ensureJoinedAt() => $_ensure(5);
}

class PartyMessage extends $pb.GeneratedMessage {
  factory PartyMessage({
    $core.String? id,
    PartyMember? sender,
    $core.String? text,
    $1.StampRef? stamp,
    $0.Timestamp? sentAt,
  }) {
    final result = PartyMessage._();
    if (id != null) result.id = id;
    if (sender != null) result.sender = sender;
    if (text != null) result.text = text;
    if (stamp != null) result.stamp = stamp;
    if (sentAt != null) result.sentAt = sentAt;
    return result;
  }

  PartyMessage._();

  factory PartyMessage.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyMessage()..mergeFromBuffer(data, registry);
  factory PartyMessage.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyMessage()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PartyMessage',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PartyMessage.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<PartyMember>(2, _omitFieldNames ? '' : 'sender',
        subBuilder: PartyMember.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..aOM<$1.StampRef>(4, _omitFieldNames ? '' : 'stamp',
        subBuilder: $1.StampRef.$_createMessage)
    ..aOM<$0.Timestamp>(5, _omitFieldNames ? '' : 'sentAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyMessage clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyMessage copyWith(void Function(PartyMessage) updates) =>
      super.copyWith((message) => updates(message as PartyMessage))
          as PartyMessage;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PartyMessage() / PartyMessage.new instead')
  static PartyMessage create() => PartyMessage._();
  static $pb.GeneratedMessage $_createMessage() => PartyMessage._();
  @$core.override
  PartyMessage createEmptyInstance() => PartyMessage._();
  @$core.pragma('dart2js:noInline')
  static PartyMessage getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PartyMessage>(
          PartyMessage.$_createMessage);
  static PartyMessage? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The sender's seat as it was when the message was sent.
  @$pb.TagNumber(2)
  PartyMember get sender => $_getN(1);
  @$pb.TagNumber(2)
  set sender(PartyMember value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSender() => $_has(1);
  @$pb.TagNumber(2)
  void clearSender() => $_clearField(2);
  @$pb.TagNumber(2)
  PartyMember ensureSender() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  /// Unset when the message has no stamp.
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
  $0.Timestamp get sentAt => $_getN(4);
  @$pb.TagNumber(5)
  set sentAt($0.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSentAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearSentAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Timestamp ensureSentAt() => $_ensure(4);
}

class Party extends $pb.GeneratedMessage {
  factory Party({
    $core.String? id,
    $core.String? code,
    $core.String? inviteUrl,
    VideoSummary? video,
    $core.String? playlistId,
    PartyPlayback? playback,
    $core.bool? allowGuests,
    $core.int? memberCount,
    $core.int? maxMembers,
    $0.Timestamp? createdAt,
    $0.Timestamp? endedAt,
  }) {
    final result = Party._();
    if (id != null) result.id = id;
    if (code != null) result.code = code;
    if (inviteUrl != null) result.inviteUrl = inviteUrl;
    if (video != null) result.video = video;
    if (playlistId != null) result.playlistId = playlistId;
    if (playback != null) result.playback = playback;
    if (allowGuests != null) result.allowGuests = allowGuests;
    if (memberCount != null) result.memberCount = memberCount;
    if (maxMembers != null) result.maxMembers = maxMembers;
    if (createdAt != null) result.createdAt = createdAt;
    if (endedAt != null) result.endedAt = endedAt;
    return result;
  }

  Party._();

  factory Party.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Party()..mergeFromBuffer(data, registry);
  factory Party.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Party()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Party',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: Party.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'code')
    ..aOS(3, _omitFieldNames ? '' : 'inviteUrl')
    ..aOM<VideoSummary>(4, _omitFieldNames ? '' : 'video',
        subBuilder: VideoSummary.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'playlistId')
    ..aOM<PartyPlayback>(6, _omitFieldNames ? '' : 'playback',
        subBuilder: PartyPlayback.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'allowGuests')
    ..aI(8, _omitFieldNames ? '' : 'memberCount')
    ..aI(9, _omitFieldNames ? '' : 'maxMembers')
    ..aOM<$0.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOM<$0.Timestamp>(11, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Party clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Party copyWith(void Function(Party) updates) =>
      super.copyWith((message) => updates(message as Party)) as Party;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Party() / Party.new instead')
  static Party create() => Party._();
  static $pb.GeneratedMessage $_createMessage() => Party._();
  @$core.override
  Party createEmptyInstance() => Party._();
  @$core.pragma('dart2js:noInline')
  static Party getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Party>(Party.$_createMessage);
  static Party? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Join code; the invite link is `invite_url`.
  @$pb.TagNumber(2)
  $core.String get code => $_getSZ(1);
  @$pb.TagNumber(2)
  set code($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCode() => $_has(1);
  @$pb.TagNumber(2)
  void clearCode() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get inviteUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set inviteUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasInviteUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearInviteUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  VideoSummary get video => $_getN(3);
  @$pb.TagNumber(4)
  set video(VideoSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasVideo() => $_has(3);
  @$pb.TagNumber(4)
  void clearVideo() => $_clearField(4);
  @$pb.TagNumber(4)
  VideoSummary ensureVideo() => $_ensure(3);

  /// The playlist the party is going through; empty when none.
  @$pb.TagNumber(5)
  $core.String get playlistId => $_getSZ(4);
  @$pb.TagNumber(5)
  set playlistId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPlaylistId() => $_has(4);
  @$pb.TagNumber(5)
  void clearPlaylistId() => $_clearField(5);

  @$pb.TagNumber(6)
  PartyPlayback get playback => $_getN(5);
  @$pb.TagNumber(6)
  set playback(PartyPlayback value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPlayback() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlayback() => $_clearField(6);
  @$pb.TagNumber(6)
  PartyPlayback ensurePlayback() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get allowGuests => $_getBF(6);
  @$pb.TagNumber(7)
  set allowGuests($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasAllowGuests() => $_has(6);
  @$pb.TagNumber(7)
  void clearAllowGuests() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get memberCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set memberCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasMemberCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearMemberCount() => $_clearField(8);

  /// Most members a party takes.
  @$pb.TagNumber(9)
  $core.int get maxMembers => $_getIZ(8);
  @$pb.TagNumber(9)
  set maxMembers($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMaxMembers() => $_has(8);
  @$pb.TagNumber(9)
  void clearMaxMembers() => $_clearField(9);

  @$pb.TagNumber(10)
  $0.Timestamp get createdAt => $_getN(9);
  @$pb.TagNumber(10)
  set createdAt($0.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasCreatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearCreatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $0.Timestamp ensureCreatedAt() => $_ensure(9);

  /// Set once the party is over.
  @$pb.TagNumber(11)
  $0.Timestamp get endedAt => $_getN(10);
  @$pb.TagNumber(11)
  set endedAt($0.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasEndedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearEndedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $0.Timestamp ensureEndedAt() => $_ensure(10);
}

class CreatePartyRequest extends $pb.GeneratedMessage {
  factory CreatePartyRequest({
    $core.String? videoId,
    $core.String? playlistId,
    $core.bool? allowGuests,
    $core.double? positionSeconds,
  }) {
    final result = CreatePartyRequest._();
    if (videoId != null) result.videoId = videoId;
    if (playlistId != null) result.playlistId = playlistId;
    if (allowGuests != null) result.allowGuests = allowGuests;
    if (positionSeconds != null) result.positionSeconds = positionSeconds;
    return result;
  }

  CreatePartyRequest._();

  factory CreatePartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePartyRequest()..mergeFromBuffer(data, registry);
  factory CreatePartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CreatePartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aOS(2, _omitFieldNames ? '' : 'playlistId')
    ..aOB(3, _omitFieldNames ? '' : 'allowGuests')
    ..aD(4, _omitFieldNames ? '' : 'positionSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePartyRequest copyWith(void Function(CreatePartyRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePartyRequest))
          as CreatePartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePartyRequest() / CreatePartyRequest.new instead')
  static CreatePartyRequest create() => CreatePartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePartyRequest._();
  @$core.override
  CreatePartyRequest createEmptyInstance() => CreatePartyRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePartyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePartyRequest>(
          CreatePartyRequest.$_createMessage);
  static CreatePartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  /// The playlist the video is played from. Optional.
  @$pb.TagNumber(2)
  $core.String get playlistId => $_getSZ(1);
  @$pb.TagNumber(2)
  set playlistId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPlaylistId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlaylistId() => $_clearField(2);

  /// Unset = guests may join.
  @$pb.TagNumber(3)
  $core.bool get allowGuests => $_getBF(2);
  @$pb.TagNumber(3)
  set allowGuests($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAllowGuests() => $_has(2);
  @$pb.TagNumber(3)
  void clearAllowGuests() => $_clearField(3);

  /// Where playback starts.
  @$pb.TagNumber(4)
  $core.double get positionSeconds => $_getN(3);
  @$pb.TagNumber(4)
  set positionSeconds($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPositionSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearPositionSeconds() => $_clearField(4);
}

/// A member's view of the party, returned by create, join and get.
class PartySession extends $pb.GeneratedMessage {
  factory PartySession({
    Party? party,
    PartyMember? self,
    $core.Iterable<PartyMember>? members,
    $core.Iterable<PartyMessage>? recentMessages,
    $core.String? realtimeTopic,
    $0.Timestamp? serverTime,
    $core.String? guestToken,
  }) {
    final result = PartySession._();
    if (party != null) result.party = party;
    if (self != null) result.self = self;
    if (members != null) result.members.addAll(members);
    if (recentMessages != null) result.recentMessages.addAll(recentMessages);
    if (realtimeTopic != null) result.realtimeTopic = realtimeTopic;
    if (serverTime != null) result.serverTime = serverTime;
    if (guestToken != null) result.guestToken = guestToken;
    return result;
  }

  PartySession._();

  factory PartySession.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartySession()..mergeFromBuffer(data, registry);
  factory PartySession.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartySession()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PartySession',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PartySession.$_createMessage)
    ..aOM<Party>(1, _omitFieldNames ? '' : 'party',
        subBuilder: Party.$_createMessage)
    ..aOM<PartyMember>(2, _omitFieldNames ? '' : 'self',
        subBuilder: PartyMember.$_createMessage)
    ..pPM<PartyMember>(3, _omitFieldNames ? '' : 'members',
        subBuilder: PartyMember.$_createMessage)
    ..pPM<PartyMessage>(4, _omitFieldNames ? '' : 'recentMessages',
        subBuilder: PartyMessage.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'realtimeTopic')
    ..aOM<$0.Timestamp>(6, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'guestToken')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartySession clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartySession copyWith(void Function(PartySession) updates) =>
      super.copyWith((message) => updates(message as PartySession))
          as PartySession;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PartySession() / PartySession.new instead')
  static PartySession create() => PartySession._();
  static $pb.GeneratedMessage $_createMessage() => PartySession._();
  @$core.override
  PartySession createEmptyInstance() => PartySession._();
  @$core.pragma('dart2js:noInline')
  static PartySession getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PartySession>(
          PartySession.$_createMessage);
  static PartySession? _defaultInstance;

  @$pb.TagNumber(1)
  Party get party => $_getN(0);
  @$pb.TagNumber(1)
  set party(Party value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasParty() => $_has(0);
  @$pb.TagNumber(1)
  void clearParty() => $_clearField(1);
  @$pb.TagNumber(1)
  Party ensureParty() => $_ensure(0);

  /// The caller's seat.
  @$pb.TagNumber(2)
  PartyMember get self => $_getN(1);
  @$pb.TagNumber(2)
  set self(PartyMember value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSelf() => $_has(1);
  @$pb.TagNumber(2)
  void clearSelf() => $_clearField(2);
  @$pb.TagNumber(2)
  PartyMember ensureSelf() => $_ensure(1);

  /// Everyone present, host first.
  @$pb.TagNumber(3)
  $pb.PbList<PartyMember> get members => $_getList(2);

  /// The latest messages, oldest first (at most 50).
  @$pb.TagNumber(4)
  $pb.PbList<PartyMessage> get recentMessages => $_getList(3);

  /// Realtime topic to subscribe to (see the service comment).
  @$pb.TagNumber(5)
  $core.String get realtimeTopic => $_getSZ(4);
  @$pb.TagNumber(5)
  set realtimeTopic($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRealtimeTopic() => $_has(4);
  @$pb.TagNumber(5)
  void clearRealtimeTopic() => $_clearField(5);

  /// For estimating the client's clock offset.
  @$pb.TagNumber(6)
  $0.Timestamp get serverTime => $_getN(5);
  @$pb.TagNumber(6)
  set serverTime($0.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasServerTime() => $_has(5);
  @$pb.TagNumber(6)
  void clearServerTime() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Timestamp ensureServerTime() => $_ensure(5);

  /// Guests only, and only from JoinParty: the secret proving the seat.
  @$pb.TagNumber(7)
  $core.String get guestToken => $_getSZ(6);
  @$pb.TagNumber(7)
  set guestToken($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasGuestToken() => $_has(6);
  @$pb.TagNumber(7)
  void clearGuestToken() => $_clearField(7);
}

class CreatePartyResponse extends $pb.GeneratedMessage {
  factory CreatePartyResponse({
    PartySession? session,
  }) {
    final result = CreatePartyResponse._();
    if (session != null) result.session = session;
    return result;
  }

  CreatePartyResponse._();

  factory CreatePartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePartyResponse()..mergeFromBuffer(data, registry);
  factory CreatePartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: CreatePartyResponse.$_createMessage)
    ..aOM<PartySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: PartySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePartyResponse copyWith(void Function(CreatePartyResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePartyResponse))
          as CreatePartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreatePartyResponse() / CreatePartyResponse.new instead')
  static CreatePartyResponse create() => CreatePartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePartyResponse._();
  @$core.override
  CreatePartyResponse createEmptyInstance() => CreatePartyResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePartyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePartyResponse>(
          CreatePartyResponse.$_createMessage);
  static CreatePartyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PartySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(PartySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  PartySession ensureSession() => $_ensure(0);
}

class PreviewPartyRequest extends $pb.GeneratedMessage {
  factory PreviewPartyRequest({
    $core.String? code,
  }) {
    final result = PreviewPartyRequest._();
    if (code != null) result.code = code;
    return result;
  }

  PreviewPartyRequest._();

  factory PreviewPartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PreviewPartyRequest()..mergeFromBuffer(data, registry);
  factory PreviewPartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PreviewPartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PreviewPartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PreviewPartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PreviewPartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PreviewPartyRequest copyWith(void Function(PreviewPartyRequest) updates) =>
      super.copyWith((message) => updates(message as PreviewPartyRequest))
          as PreviewPartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use PreviewPartyRequest() / PreviewPartyRequest.new instead')
  static PreviewPartyRequest create() => PreviewPartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => PreviewPartyRequest._();
  @$core.override
  PreviewPartyRequest createEmptyInstance() => PreviewPartyRequest._();
  @$core.pragma('dart2js:noInline')
  static PreviewPartyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PreviewPartyRequest>(
          PreviewPartyRequest.$_createMessage);
  static PreviewPartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);
}

class PreviewPartyResponse extends $pb.GeneratedMessage {
  factory PreviewPartyResponse({
    Party? party,
    PartyMember? host,
  }) {
    final result = PreviewPartyResponse._();
    if (party != null) result.party = party;
    if (host != null) result.host = host;
    return result;
  }

  PreviewPartyResponse._();

  factory PreviewPartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PreviewPartyResponse()..mergeFromBuffer(data, registry);
  factory PreviewPartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PreviewPartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PreviewPartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PreviewPartyResponse.$_createMessage)
    ..aOM<Party>(1, _omitFieldNames ? '' : 'party',
        subBuilder: Party.$_createMessage)
    ..aOM<PartyMember>(2, _omitFieldNames ? '' : 'host',
        subBuilder: PartyMember.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PreviewPartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PreviewPartyResponse copyWith(void Function(PreviewPartyResponse) updates) =>
      super.copyWith((message) => updates(message as PreviewPartyResponse))
          as PreviewPartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PreviewPartyResponse() / PreviewPartyResponse.new instead')
  static PreviewPartyResponse create() => PreviewPartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => PreviewPartyResponse._();
  @$core.override
  PreviewPartyResponse createEmptyInstance() => PreviewPartyResponse._();
  @$core.pragma('dart2js:noInline')
  static PreviewPartyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PreviewPartyResponse>(
          PreviewPartyResponse.$_createMessage);
  static PreviewPartyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Party get party => $_getN(0);
  @$pb.TagNumber(1)
  set party(Party value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasParty() => $_has(0);
  @$pb.TagNumber(1)
  void clearParty() => $_clearField(1);
  @$pb.TagNumber(1)
  Party ensureParty() => $_ensure(0);

  @$pb.TagNumber(2)
  PartyMember get host => $_getN(1);
  @$pb.TagNumber(2)
  set host(PartyMember value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasHost() => $_has(1);
  @$pb.TagNumber(2)
  void clearHost() => $_clearField(2);
  @$pb.TagNumber(2)
  PartyMember ensureHost() => $_ensure(1);
}

class JoinPartyRequest extends $pb.GeneratedMessage {
  factory JoinPartyRequest({
    $core.String? code,
    $core.String? guestName,
    $core.String? guestToken,
  }) {
    final result = JoinPartyRequest._();
    if (code != null) result.code = code;
    if (guestName != null) result.guestName = guestName;
    if (guestToken != null) result.guestToken = guestToken;
    return result;
  }

  JoinPartyRequest._();

  factory JoinPartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinPartyRequest()..mergeFromBuffer(data, registry);
  factory JoinPartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinPartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinPartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: JoinPartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..aOS(2, _omitFieldNames ? '' : 'guestName')
    ..aOS(3, _omitFieldNames ? '' : 'guestToken')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinPartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinPartyRequest copyWith(void Function(JoinPartyRequest) updates) =>
      super.copyWith((message) => updates(message as JoinPartyRequest))
          as JoinPartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinPartyRequest() / JoinPartyRequest.new instead')
  static JoinPartyRequest create() => JoinPartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => JoinPartyRequest._();
  @$core.override
  JoinPartyRequest createEmptyInstance() => JoinPartyRequest._();
  @$core.pragma('dart2js:noInline')
  static JoinPartyRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<JoinPartyRequest>(
          JoinPartyRequest.$_createMessage);
  static JoinPartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);

  /// Guests: 1-24 characters. Ignored for signed-in callers.
  @$pb.TagNumber(2)
  $core.String get guestName => $_getSZ(1);
  @$pb.TagNumber(2)
  set guestName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasGuestName() => $_has(1);
  @$pb.TagNumber(2)
  void clearGuestName() => $_clearField(2);

  /// A guest rejoining with the same seat (e.g. after a reload). Optional.
  @$pb.TagNumber(3)
  $core.String get guestToken => $_getSZ(2);
  @$pb.TagNumber(3)
  set guestToken($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasGuestToken() => $_has(2);
  @$pb.TagNumber(3)
  void clearGuestToken() => $_clearField(3);
}

class JoinPartyResponse extends $pb.GeneratedMessage {
  factory JoinPartyResponse({
    PartySession? session,
  }) {
    final result = JoinPartyResponse._();
    if (session != null) result.session = session;
    return result;
  }

  JoinPartyResponse._();

  factory JoinPartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinPartyResponse()..mergeFromBuffer(data, registry);
  factory JoinPartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      JoinPartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'JoinPartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: JoinPartyResponse.$_createMessage)
    ..aOM<PartySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: PartySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinPartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  JoinPartyResponse copyWith(void Function(JoinPartyResponse) updates) =>
      super.copyWith((message) => updates(message as JoinPartyResponse))
          as JoinPartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use JoinPartyResponse() / JoinPartyResponse.new instead')
  static JoinPartyResponse create() => JoinPartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => JoinPartyResponse._();
  @$core.override
  JoinPartyResponse createEmptyInstance() => JoinPartyResponse._();
  @$core.pragma('dart2js:noInline')
  static JoinPartyResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<JoinPartyResponse>(
          JoinPartyResponse.$_createMessage);
  static JoinPartyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PartySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(PartySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  PartySession ensureSession() => $_ensure(0);
}

class GetPartyRequest extends $pb.GeneratedMessage {
  factory GetPartyRequest({
    $core.String? partyId,
    $core.String? guestToken,
  }) {
    final result = GetPartyRequest._();
    if (partyId != null) result.partyId = partyId;
    if (guestToken != null) result.guestToken = guestToken;
    return result;
  }

  GetPartyRequest._();

  factory GetPartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPartyRequest()..mergeFromBuffer(data, registry);
  factory GetPartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetPartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOS(2, _omitFieldNames ? '' : 'guestToken')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPartyRequest copyWith(void Function(GetPartyRequest) updates) =>
      super.copyWith((message) => updates(message as GetPartyRequest))
          as GetPartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPartyRequest() / GetPartyRequest.new instead')
  static GetPartyRequest create() => GetPartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPartyRequest._();
  @$core.override
  GetPartyRequest createEmptyInstance() => GetPartyRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPartyRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPartyRequest>(
          GetPartyRequest.$_createMessage);
  static GetPartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get guestToken => $_getSZ(1);
  @$pb.TagNumber(2)
  set guestToken($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasGuestToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearGuestToken() => $_clearField(2);
}

class GetPartyResponse extends $pb.GeneratedMessage {
  factory GetPartyResponse({
    PartySession? session,
  }) {
    final result = GetPartyResponse._();
    if (session != null) result.session = session;
    return result;
  }

  GetPartyResponse._();

  factory GetPartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPartyResponse()..mergeFromBuffer(data, registry);
  factory GetPartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetPartyResponse.$_createMessage)
    ..aOM<PartySession>(1, _omitFieldNames ? '' : 'session',
        subBuilder: PartySession.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPartyResponse copyWith(void Function(GetPartyResponse) updates) =>
      super.copyWith((message) => updates(message as GetPartyResponse))
          as GetPartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPartyResponse() / GetPartyResponse.new instead')
  static GetPartyResponse create() => GetPartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPartyResponse._();
  @$core.override
  GetPartyResponse createEmptyInstance() => GetPartyResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPartyResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPartyResponse>(
          GetPartyResponse.$_createMessage);
  static GetPartyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PartySession get session => $_getN(0);
  @$pb.TagNumber(1)
  set session(PartySession value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSession() => $_has(0);
  @$pb.TagNumber(1)
  void clearSession() => $_clearField(1);
  @$pb.TagNumber(1)
  PartySession ensureSession() => $_ensure(0);
}

class HeartbeatPartyRequest extends $pb.GeneratedMessage {
  factory HeartbeatPartyRequest({
    $core.String? partyId,
    $core.String? guestToken,
  }) {
    final result = HeartbeatPartyRequest._();
    if (partyId != null) result.partyId = partyId;
    if (guestToken != null) result.guestToken = guestToken;
    return result;
  }

  HeartbeatPartyRequest._();

  factory HeartbeatPartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HeartbeatPartyRequest()..mergeFromBuffer(data, registry);
  factory HeartbeatPartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HeartbeatPartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HeartbeatPartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: HeartbeatPartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOS(2, _omitFieldNames ? '' : 'guestToken')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HeartbeatPartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HeartbeatPartyRequest copyWith(
          void Function(HeartbeatPartyRequest) updates) =>
      super.copyWith((message) => updates(message as HeartbeatPartyRequest))
          as HeartbeatPartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HeartbeatPartyRequest() / HeartbeatPartyRequest.new instead')
  static HeartbeatPartyRequest create() => HeartbeatPartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => HeartbeatPartyRequest._();
  @$core.override
  HeartbeatPartyRequest createEmptyInstance() => HeartbeatPartyRequest._();
  @$core.pragma('dart2js:noInline')
  static HeartbeatPartyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HeartbeatPartyRequest>(
          HeartbeatPartyRequest.$_createMessage);
  static HeartbeatPartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get guestToken => $_getSZ(1);
  @$pb.TagNumber(2)
  set guestToken($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasGuestToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearGuestToken() => $_clearField(2);
}

class HeartbeatPartyResponse extends $pb.GeneratedMessage {
  factory HeartbeatPartyResponse({
    PartyPlayback? playback,
    $0.Timestamp? serverTime,
    $core.int? memberCount,
  }) {
    final result = HeartbeatPartyResponse._();
    if (playback != null) result.playback = playback;
    if (serverTime != null) result.serverTime = serverTime;
    if (memberCount != null) result.memberCount = memberCount;
    return result;
  }

  HeartbeatPartyResponse._();

  factory HeartbeatPartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HeartbeatPartyResponse()..mergeFromBuffer(data, registry);
  factory HeartbeatPartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      HeartbeatPartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'HeartbeatPartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: HeartbeatPartyResponse.$_createMessage)
    ..aOM<PartyPlayback>(1, _omitFieldNames ? '' : 'playback',
        subBuilder: PartyPlayback.$_createMessage)
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'memberCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HeartbeatPartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  HeartbeatPartyResponse copyWith(
          void Function(HeartbeatPartyResponse) updates) =>
      super.copyWith((message) => updates(message as HeartbeatPartyResponse))
          as HeartbeatPartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use HeartbeatPartyResponse() / HeartbeatPartyResponse.new instead')
  static HeartbeatPartyResponse create() => HeartbeatPartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => HeartbeatPartyResponse._();
  @$core.override
  HeartbeatPartyResponse createEmptyInstance() => HeartbeatPartyResponse._();
  @$core.pragma('dart2js:noInline')
  static HeartbeatPartyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<HeartbeatPartyResponse>(
          HeartbeatPartyResponse.$_createMessage);
  static HeartbeatPartyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PartyPlayback get playback => $_getN(0);
  @$pb.TagNumber(1)
  set playback(PartyPlayback value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlayback() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlayback() => $_clearField(1);
  @$pb.TagNumber(1)
  PartyPlayback ensurePlayback() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.Timestamp get serverTime => $_getN(1);
  @$pb.TagNumber(2)
  set serverTime($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasServerTime() => $_has(1);
  @$pb.TagNumber(2)
  void clearServerTime() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureServerTime() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.int get memberCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set memberCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMemberCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearMemberCount() => $_clearField(3);
}

class LeavePartyRequest extends $pb.GeneratedMessage {
  factory LeavePartyRequest({
    $core.String? partyId,
    $core.String? guestToken,
  }) {
    final result = LeavePartyRequest._();
    if (partyId != null) result.partyId = partyId;
    if (guestToken != null) result.guestToken = guestToken;
    return result;
  }

  LeavePartyRequest._();

  factory LeavePartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePartyRequest()..mergeFromBuffer(data, registry);
  factory LeavePartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeavePartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: LeavePartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOS(2, _omitFieldNames ? '' : 'guestToken')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePartyRequest copyWith(void Function(LeavePartyRequest) updates) =>
      super.copyWith((message) => updates(message as LeavePartyRequest))
          as LeavePartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeavePartyRequest() / LeavePartyRequest.new instead')
  static LeavePartyRequest create() => LeavePartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => LeavePartyRequest._();
  @$core.override
  LeavePartyRequest createEmptyInstance() => LeavePartyRequest._();
  @$core.pragma('dart2js:noInline')
  static LeavePartyRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeavePartyRequest>(
          LeavePartyRequest.$_createMessage);
  static LeavePartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get guestToken => $_getSZ(1);
  @$pb.TagNumber(2)
  set guestToken($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasGuestToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearGuestToken() => $_clearField(2);
}

class LeavePartyResponse extends $pb.GeneratedMessage {
  factory LeavePartyResponse() => LeavePartyResponse._();

  LeavePartyResponse._();

  factory LeavePartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePartyResponse()..mergeFromBuffer(data, registry);
  factory LeavePartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeavePartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeavePartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: LeavePartyResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeavePartyResponse copyWith(void Function(LeavePartyResponse) updates) =>
      super.copyWith((message) => updates(message as LeavePartyResponse))
          as LeavePartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeavePartyResponse() / LeavePartyResponse.new instead')
  static LeavePartyResponse create() => LeavePartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => LeavePartyResponse._();
  @$core.override
  LeavePartyResponse createEmptyInstance() => LeavePartyResponse._();
  @$core.pragma('dart2js:noInline')
  static LeavePartyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LeavePartyResponse>(
          LeavePartyResponse.$_createMessage);
  static LeavePartyResponse? _defaultInstance;
}

class SetPartyPlaybackRequest extends $pb.GeneratedMessage {
  factory SetPartyPlaybackRequest({
    $core.String? partyId,
    $core.bool? playing,
    $core.double? positionSeconds,
    $core.double? rate,
  }) {
    final result = SetPartyPlaybackRequest._();
    if (partyId != null) result.partyId = partyId;
    if (playing != null) result.playing = playing;
    if (positionSeconds != null) result.positionSeconds = positionSeconds;
    if (rate != null) result.rate = rate;
    return result;
  }

  SetPartyPlaybackRequest._();

  factory SetPartyPlaybackRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyPlaybackRequest()..mergeFromBuffer(data, registry);
  factory SetPartyPlaybackRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyPlaybackRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPartyPlaybackRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetPartyPlaybackRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOB(2, _omitFieldNames ? '' : 'playing')
    ..aD(3, _omitFieldNames ? '' : 'positionSeconds')
    ..aD(4, _omitFieldNames ? '' : 'rate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyPlaybackRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyPlaybackRequest copyWith(
          void Function(SetPartyPlaybackRequest) updates) =>
      super.copyWith((message) => updates(message as SetPartyPlaybackRequest))
          as SetPartyPlaybackRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPartyPlaybackRequest() / SetPartyPlaybackRequest.new instead')
  static SetPartyPlaybackRequest create() => SetPartyPlaybackRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetPartyPlaybackRequest._();
  @$core.override
  SetPartyPlaybackRequest createEmptyInstance() => SetPartyPlaybackRequest._();
  @$core.pragma('dart2js:noInline')
  static SetPartyPlaybackRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPartyPlaybackRequest>(
          SetPartyPlaybackRequest.$_createMessage);
  static SetPartyPlaybackRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get playing => $_getBF(1);
  @$pb.TagNumber(2)
  set playing($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPlaying() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlaying() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.double get positionSeconds => $_getN(2);
  @$pb.TagNumber(3)
  set positionSeconds($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPositionSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearPositionSeconds() => $_clearField(3);

  /// 0 = keep the current rate.
  @$pb.TagNumber(4)
  $core.double get rate => $_getN(3);
  @$pb.TagNumber(4)
  set rate($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRate() => $_has(3);
  @$pb.TagNumber(4)
  void clearRate() => $_clearField(4);
}

class SetPartyPlaybackResponse extends $pb.GeneratedMessage {
  factory SetPartyPlaybackResponse({
    PartyPlayback? playback,
    $0.Timestamp? serverTime,
  }) {
    final result = SetPartyPlaybackResponse._();
    if (playback != null) result.playback = playback;
    if (serverTime != null) result.serverTime = serverTime;
    return result;
  }

  SetPartyPlaybackResponse._();

  factory SetPartyPlaybackResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyPlaybackResponse()..mergeFromBuffer(data, registry);
  factory SetPartyPlaybackResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyPlaybackResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPartyPlaybackResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetPartyPlaybackResponse.$_createMessage)
    ..aOM<PartyPlayback>(1, _omitFieldNames ? '' : 'playback',
        subBuilder: PartyPlayback.$_createMessage)
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyPlaybackResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyPlaybackResponse copyWith(
          void Function(SetPartyPlaybackResponse) updates) =>
      super.copyWith((message) => updates(message as SetPartyPlaybackResponse))
          as SetPartyPlaybackResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPartyPlaybackResponse() / SetPartyPlaybackResponse.new instead')
  static SetPartyPlaybackResponse create() => SetPartyPlaybackResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetPartyPlaybackResponse._();
  @$core.override
  SetPartyPlaybackResponse createEmptyInstance() =>
      SetPartyPlaybackResponse._();
  @$core.pragma('dart2js:noInline')
  static SetPartyPlaybackResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPartyPlaybackResponse>(
          SetPartyPlaybackResponse.$_createMessage);
  static SetPartyPlaybackResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PartyPlayback get playback => $_getN(0);
  @$pb.TagNumber(1)
  set playback(PartyPlayback value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlayback() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlayback() => $_clearField(1);
  @$pb.TagNumber(1)
  PartyPlayback ensurePlayback() => $_ensure(0);

  @$pb.TagNumber(2)
  $0.Timestamp get serverTime => $_getN(1);
  @$pb.TagNumber(2)
  set serverTime($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasServerTime() => $_has(1);
  @$pb.TagNumber(2)
  void clearServerTime() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureServerTime() => $_ensure(1);
}

class SetPartyVideoRequest extends $pb.GeneratedMessage {
  factory SetPartyVideoRequest({
    $core.String? partyId,
    $core.String? videoId,
    $core.String? playlistId,
  }) {
    final result = SetPartyVideoRequest._();
    if (partyId != null) result.partyId = partyId;
    if (videoId != null) result.videoId = videoId;
    if (playlistId != null) result.playlistId = playlistId;
    return result;
  }

  SetPartyVideoRequest._();

  factory SetPartyVideoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyVideoRequest()..mergeFromBuffer(data, registry);
  factory SetPartyVideoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyVideoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPartyVideoRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetPartyVideoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOS(2, _omitFieldNames ? '' : 'videoId')
    ..aOS(3, _omitFieldNames ? '' : 'playlistId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyVideoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyVideoRequest copyWith(void Function(SetPartyVideoRequest) updates) =>
      super.copyWith((message) => updates(message as SetPartyVideoRequest))
          as SetPartyVideoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPartyVideoRequest() / SetPartyVideoRequest.new instead')
  static SetPartyVideoRequest create() => SetPartyVideoRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetPartyVideoRequest._();
  @$core.override
  SetPartyVideoRequest createEmptyInstance() => SetPartyVideoRequest._();
  @$core.pragma('dart2js:noInline')
  static SetPartyVideoRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPartyVideoRequest>(
          SetPartyVideoRequest.$_createMessage);
  static SetPartyVideoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get videoId => $_getSZ(1);
  @$pb.TagNumber(2)
  set videoId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideoId() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideoId() => $_clearField(2);

  /// Unset keeps the party's playlist; empty string clears it.
  @$pb.TagNumber(3)
  $core.String get playlistId => $_getSZ(2);
  @$pb.TagNumber(3)
  set playlistId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPlaylistId() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlaylistId() => $_clearField(3);
}

class SetPartyVideoResponse extends $pb.GeneratedMessage {
  factory SetPartyVideoResponse({
    Party? party,
  }) {
    final result = SetPartyVideoResponse._();
    if (party != null) result.party = party;
    return result;
  }

  SetPartyVideoResponse._();

  factory SetPartyVideoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyVideoResponse()..mergeFromBuffer(data, registry);
  factory SetPartyVideoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyVideoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPartyVideoResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetPartyVideoResponse.$_createMessage)
    ..aOM<Party>(1, _omitFieldNames ? '' : 'party',
        subBuilder: Party.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyVideoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyVideoResponse copyWith(
          void Function(SetPartyVideoResponse) updates) =>
      super.copyWith((message) => updates(message as SetPartyVideoResponse))
          as SetPartyVideoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPartyVideoResponse() / SetPartyVideoResponse.new instead')
  static SetPartyVideoResponse create() => SetPartyVideoResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetPartyVideoResponse._();
  @$core.override
  SetPartyVideoResponse createEmptyInstance() => SetPartyVideoResponse._();
  @$core.pragma('dart2js:noInline')
  static SetPartyVideoResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPartyVideoResponse>(
          SetPartyVideoResponse.$_createMessage);
  static SetPartyVideoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Party get party => $_getN(0);
  @$pb.TagNumber(1)
  set party(Party value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasParty() => $_has(0);
  @$pb.TagNumber(1)
  void clearParty() => $_clearField(1);
  @$pb.TagNumber(1)
  Party ensureParty() => $_ensure(0);
}

class SetPartyMemberRoleRequest extends $pb.GeneratedMessage {
  factory SetPartyMemberRoleRequest({
    $core.String? partyId,
    $core.String? memberId,
    PartyRole? role,
  }) {
    final result = SetPartyMemberRoleRequest._();
    if (partyId != null) result.partyId = partyId;
    if (memberId != null) result.memberId = memberId;
    if (role != null) result.role = role;
    return result;
  }

  SetPartyMemberRoleRequest._();

  factory SetPartyMemberRoleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyMemberRoleRequest()..mergeFromBuffer(data, registry);
  factory SetPartyMemberRoleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyMemberRoleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPartyMemberRoleRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetPartyMemberRoleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOS(2, _omitFieldNames ? '' : 'memberId')
    ..aE<PartyRole>(3, _omitFieldNames ? '' : 'role',
        enumValues: PartyRole.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyMemberRoleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyMemberRoleRequest copyWith(
          void Function(SetPartyMemberRoleRequest) updates) =>
      super.copyWith((message) => updates(message as SetPartyMemberRoleRequest))
          as SetPartyMemberRoleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPartyMemberRoleRequest() / SetPartyMemberRoleRequest.new instead')
  static SetPartyMemberRoleRequest create() => SetPartyMemberRoleRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetPartyMemberRoleRequest._();
  @$core.override
  SetPartyMemberRoleRequest createEmptyInstance() =>
      SetPartyMemberRoleRequest._();
  @$core.pragma('dart2js:noInline')
  static SetPartyMemberRoleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPartyMemberRoleRequest>(
          SetPartyMemberRoleRequest.$_createMessage);
  static SetPartyMemberRoleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get memberId => $_getSZ(1);
  @$pb.TagNumber(2)
  set memberId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMemberId() => $_has(1);
  @$pb.TagNumber(2)
  void clearMemberId() => $_clearField(2);

  @$pb.TagNumber(3)
  PartyRole get role => $_getN(2);
  @$pb.TagNumber(3)
  set role(PartyRole value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasRole() => $_has(2);
  @$pb.TagNumber(3)
  void clearRole() => $_clearField(3);
}

class SetPartyMemberRoleResponse extends $pb.GeneratedMessage {
  factory SetPartyMemberRoleResponse({
    $core.Iterable<PartyMember>? members,
  }) {
    final result = SetPartyMemberRoleResponse._();
    if (members != null) result.members.addAll(members);
    return result;
  }

  SetPartyMemberRoleResponse._();

  factory SetPartyMemberRoleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyMemberRoleResponse()..mergeFromBuffer(data, registry);
  factory SetPartyMemberRoleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPartyMemberRoleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPartyMemberRoleResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SetPartyMemberRoleResponse.$_createMessage)
    ..pPM<PartyMember>(1, _omitFieldNames ? '' : 'members',
        subBuilder: PartyMember.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyMemberRoleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPartyMemberRoleResponse copyWith(
          void Function(SetPartyMemberRoleResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetPartyMemberRoleResponse))
          as SetPartyMemberRoleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPartyMemberRoleResponse() / SetPartyMemberRoleResponse.new instead')
  static SetPartyMemberRoleResponse create() => SetPartyMemberRoleResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetPartyMemberRoleResponse._();
  @$core.override
  SetPartyMemberRoleResponse createEmptyInstance() =>
      SetPartyMemberRoleResponse._();
  @$core.pragma('dart2js:noInline')
  static SetPartyMemberRoleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPartyMemberRoleResponse>(
          SetPartyMemberRoleResponse.$_createMessage);
  static SetPartyMemberRoleResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PartyMember> get members => $_getList(0);
}

class RemovePartyMemberRequest extends $pb.GeneratedMessage {
  factory RemovePartyMemberRequest({
    $core.String? partyId,
    $core.String? memberId,
  }) {
    final result = RemovePartyMemberRequest._();
    if (partyId != null) result.partyId = partyId;
    if (memberId != null) result.memberId = memberId;
    return result;
  }

  RemovePartyMemberRequest._();

  factory RemovePartyMemberRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePartyMemberRequest()..mergeFromBuffer(data, registry);
  factory RemovePartyMemberRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePartyMemberRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemovePartyMemberRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: RemovePartyMemberRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOS(2, _omitFieldNames ? '' : 'memberId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePartyMemberRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePartyMemberRequest copyWith(
          void Function(RemovePartyMemberRequest) updates) =>
      super.copyWith((message) => updates(message as RemovePartyMemberRequest))
          as RemovePartyMemberRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemovePartyMemberRequest() / RemovePartyMemberRequest.new instead')
  static RemovePartyMemberRequest create() => RemovePartyMemberRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemovePartyMemberRequest._();
  @$core.override
  RemovePartyMemberRequest createEmptyInstance() =>
      RemovePartyMemberRequest._();
  @$core.pragma('dart2js:noInline')
  static RemovePartyMemberRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemovePartyMemberRequest>(
          RemovePartyMemberRequest.$_createMessage);
  static RemovePartyMemberRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get memberId => $_getSZ(1);
  @$pb.TagNumber(2)
  set memberId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMemberId() => $_has(1);
  @$pb.TagNumber(2)
  void clearMemberId() => $_clearField(2);
}

class RemovePartyMemberResponse extends $pb.GeneratedMessage {
  factory RemovePartyMemberResponse() => RemovePartyMemberResponse._();

  RemovePartyMemberResponse._();

  factory RemovePartyMemberResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePartyMemberResponse()..mergeFromBuffer(data, registry);
  factory RemovePartyMemberResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemovePartyMemberResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemovePartyMemberResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: RemovePartyMemberResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePartyMemberResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemovePartyMemberResponse copyWith(
          void Function(RemovePartyMemberResponse) updates) =>
      super.copyWith((message) => updates(message as RemovePartyMemberResponse))
          as RemovePartyMemberResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemovePartyMemberResponse() / RemovePartyMemberResponse.new instead')
  static RemovePartyMemberResponse create() => RemovePartyMemberResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemovePartyMemberResponse._();
  @$core.override
  RemovePartyMemberResponse createEmptyInstance() =>
      RemovePartyMemberResponse._();
  @$core.pragma('dart2js:noInline')
  static RemovePartyMemberResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemovePartyMemberResponse>(
          RemovePartyMemberResponse.$_createMessage);
  static RemovePartyMemberResponse? _defaultInstance;
}

class UpdatePartyRequest extends $pb.GeneratedMessage {
  factory UpdatePartyRequest({
    $core.String? partyId,
    $core.bool? allowGuests,
  }) {
    final result = UpdatePartyRequest._();
    if (partyId != null) result.partyId = partyId;
    if (allowGuests != null) result.allowGuests = allowGuests;
    return result;
  }

  UpdatePartyRequest._();

  factory UpdatePartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePartyRequest()..mergeFromBuffer(data, registry);
  factory UpdatePartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdatePartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOB(2, _omitFieldNames ? '' : 'allowGuests')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePartyRequest copyWith(void Function(UpdatePartyRequest) updates) =>
      super.copyWith((message) => updates(message as UpdatePartyRequest))
          as UpdatePartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdatePartyRequest() / UpdatePartyRequest.new instead')
  static UpdatePartyRequest create() => UpdatePartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePartyRequest._();
  @$core.override
  UpdatePartyRequest createEmptyInstance() => UpdatePartyRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePartyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePartyRequest>(
          UpdatePartyRequest.$_createMessage);
  static UpdatePartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get allowGuests => $_getBF(1);
  @$pb.TagNumber(2)
  set allowGuests($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAllowGuests() => $_has(1);
  @$pb.TagNumber(2)
  void clearAllowGuests() => $_clearField(2);
}

class UpdatePartyResponse extends $pb.GeneratedMessage {
  factory UpdatePartyResponse({
    Party? party,
  }) {
    final result = UpdatePartyResponse._();
    if (party != null) result.party = party;
    return result;
  }

  UpdatePartyResponse._();

  factory UpdatePartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePartyResponse()..mergeFromBuffer(data, registry);
  factory UpdatePartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: UpdatePartyResponse.$_createMessage)
    ..aOM<Party>(1, _omitFieldNames ? '' : 'party',
        subBuilder: Party.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePartyResponse copyWith(void Function(UpdatePartyResponse) updates) =>
      super.copyWith((message) => updates(message as UpdatePartyResponse))
          as UpdatePartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdatePartyResponse() / UpdatePartyResponse.new instead')
  static UpdatePartyResponse create() => UpdatePartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePartyResponse._();
  @$core.override
  UpdatePartyResponse createEmptyInstance() => UpdatePartyResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePartyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePartyResponse>(
          UpdatePartyResponse.$_createMessage);
  static UpdatePartyResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Party get party => $_getN(0);
  @$pb.TagNumber(1)
  set party(Party value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasParty() => $_has(0);
  @$pb.TagNumber(1)
  void clearParty() => $_clearField(1);
  @$pb.TagNumber(1)
  Party ensureParty() => $_ensure(0);
}

class SendPartyMessageRequest extends $pb.GeneratedMessage {
  factory SendPartyMessageRequest({
    $core.String? partyId,
    $core.String? guestToken,
    $core.String? text,
    $core.String? stampId,
  }) {
    final result = SendPartyMessageRequest._();
    if (partyId != null) result.partyId = partyId;
    if (guestToken != null) result.guestToken = guestToken;
    if (text != null) result.text = text;
    if (stampId != null) result.stampId = stampId;
    return result;
  }

  SendPartyMessageRequest._();

  factory SendPartyMessageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendPartyMessageRequest()..mergeFromBuffer(data, registry);
  factory SendPartyMessageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendPartyMessageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendPartyMessageRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SendPartyMessageRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aOS(2, _omitFieldNames ? '' : 'guestToken')
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..aOS(4, _omitFieldNames ? '' : 'stampId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendPartyMessageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendPartyMessageRequest copyWith(
          void Function(SendPartyMessageRequest) updates) =>
      super.copyWith((message) => updates(message as SendPartyMessageRequest))
          as SendPartyMessageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendPartyMessageRequest() / SendPartyMessageRequest.new instead')
  static SendPartyMessageRequest create() => SendPartyMessageRequest._();
  static $pb.GeneratedMessage $_createMessage() => SendPartyMessageRequest._();
  @$core.override
  SendPartyMessageRequest createEmptyInstance() => SendPartyMessageRequest._();
  @$core.pragma('dart2js:noInline')
  static SendPartyMessageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendPartyMessageRequest>(
          SendPartyMessageRequest.$_createMessage);
  static SendPartyMessageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get guestToken => $_getSZ(1);
  @$pb.TagNumber(2)
  set guestToken($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasGuestToken() => $_has(1);
  @$pb.TagNumber(2)
  void clearGuestToken() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  /// Signed-in members only. Optional.
  @$pb.TagNumber(4)
  $core.String get stampId => $_getSZ(3);
  @$pb.TagNumber(4)
  set stampId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStampId() => $_has(3);
  @$pb.TagNumber(4)
  void clearStampId() => $_clearField(4);
}

class SendPartyMessageResponse extends $pb.GeneratedMessage {
  factory SendPartyMessageResponse({
    PartyMessage? message,
  }) {
    final result = SendPartyMessageResponse._();
    if (message != null) result.message = message;
    return result;
  }

  SendPartyMessageResponse._();

  factory SendPartyMessageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendPartyMessageResponse()..mergeFromBuffer(data, registry);
  factory SendPartyMessageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SendPartyMessageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SendPartyMessageResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: SendPartyMessageResponse.$_createMessage)
    ..aOM<PartyMessage>(1, _omitFieldNames ? '' : 'message',
        subBuilder: PartyMessage.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendPartyMessageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SendPartyMessageResponse copyWith(
          void Function(SendPartyMessageResponse) updates) =>
      super.copyWith((message) => updates(message as SendPartyMessageResponse))
          as SendPartyMessageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SendPartyMessageResponse() / SendPartyMessageResponse.new instead')
  static SendPartyMessageResponse create() => SendPartyMessageResponse._();
  static $pb.GeneratedMessage $_createMessage() => SendPartyMessageResponse._();
  @$core.override
  SendPartyMessageResponse createEmptyInstance() =>
      SendPartyMessageResponse._();
  @$core.pragma('dart2js:noInline')
  static SendPartyMessageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SendPartyMessageResponse>(
          SendPartyMessageResponse.$_createMessage);
  static SendPartyMessageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PartyMessage get message => $_getN(0);
  @$pb.TagNumber(1)
  set message(PartyMessage value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);
  @$pb.TagNumber(1)
  PartyMessage ensureMessage() => $_ensure(0);
}

class InviteToPartyRequest extends $pb.GeneratedMessage {
  factory InviteToPartyRequest({
    $core.String? partyId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = InviteToPartyRequest._();
    if (partyId != null) result.partyId = partyId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  InviteToPartyRequest._();

  factory InviteToPartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPartyRequest()..mergeFromBuffer(data, registry);
  factory InviteToPartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToPartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: InviteToPartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPartyRequest copyWith(void Function(InviteToPartyRequest) updates) =>
      super.copyWith((message) => updates(message as InviteToPartyRequest))
          as InviteToPartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToPartyRequest() / InviteToPartyRequest.new instead')
  static InviteToPartyRequest create() => InviteToPartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => InviteToPartyRequest._();
  @$core.override
  InviteToPartyRequest createEmptyInstance() => InviteToPartyRequest._();
  @$core.pragma('dart2js:noInline')
  static InviteToPartyRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToPartyRequest>(
          InviteToPartyRequest.$_createMessage);
  static InviteToPartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  /// Friends of the caller, at most 20 per call.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class InviteToPartyResponse extends $pb.GeneratedMessage {
  factory InviteToPartyResponse() => InviteToPartyResponse._();

  InviteToPartyResponse._();

  factory InviteToPartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPartyResponse()..mergeFromBuffer(data, registry);
  factory InviteToPartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InviteToPartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InviteToPartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: InviteToPartyResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InviteToPartyResponse copyWith(
          void Function(InviteToPartyResponse) updates) =>
      super.copyWith((message) => updates(message as InviteToPartyResponse))
          as InviteToPartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InviteToPartyResponse() / InviteToPartyResponse.new instead')
  static InviteToPartyResponse create() => InviteToPartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => InviteToPartyResponse._();
  @$core.override
  InviteToPartyResponse createEmptyInstance() => InviteToPartyResponse._();
  @$core.pragma('dart2js:noInline')
  static InviteToPartyResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InviteToPartyResponse>(
          InviteToPartyResponse.$_createMessage);
  static InviteToPartyResponse? _defaultInstance;
}

class EndPartyRequest extends $pb.GeneratedMessage {
  factory EndPartyRequest({
    $core.String? partyId,
  }) {
    final result = EndPartyRequest._();
    if (partyId != null) result.partyId = partyId;
    return result;
  }

  EndPartyRequest._();

  factory EndPartyRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndPartyRequest()..mergeFromBuffer(data, registry);
  factory EndPartyRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndPartyRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndPartyRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: EndPartyRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndPartyRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndPartyRequest copyWith(void Function(EndPartyRequest) updates) =>
      super.copyWith((message) => updates(message as EndPartyRequest))
          as EndPartyRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndPartyRequest() / EndPartyRequest.new instead')
  static EndPartyRequest create() => EndPartyRequest._();
  static $pb.GeneratedMessage $_createMessage() => EndPartyRequest._();
  @$core.override
  EndPartyRequest createEmptyInstance() => EndPartyRequest._();
  @$core.pragma('dart2js:noInline')
  static EndPartyRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndPartyRequest>(
          EndPartyRequest.$_createMessage);
  static EndPartyRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);
}

class EndPartyResponse extends $pb.GeneratedMessage {
  factory EndPartyResponse() => EndPartyResponse._();

  EndPartyResponse._();

  factory EndPartyResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndPartyResponse()..mergeFromBuffer(data, registry);
  factory EndPartyResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndPartyResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndPartyResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: EndPartyResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndPartyResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndPartyResponse copyWith(void Function(EndPartyResponse) updates) =>
      super.copyWith((message) => updates(message as EndPartyResponse))
          as EndPartyResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndPartyResponse() / EndPartyResponse.new instead')
  static EndPartyResponse create() => EndPartyResponse._();
  static $pb.GeneratedMessage $_createMessage() => EndPartyResponse._();
  @$core.override
  EndPartyResponse createEmptyInstance() => EndPartyResponse._();
  @$core.pragma('dart2js:noInline')
  static EndPartyResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndPartyResponse>(
          EndPartyResponse.$_createMessage);
  static EndPartyResponse? _defaultInstance;
}

/// An inclusive range of calendar days.
class DateRange extends $pb.GeneratedMessage {
  factory DateRange({
    $core.String? startDate,
    $core.String? endDate,
    $core.String? timeZone,
  }) {
    final result = DateRange._();
    if (startDate != null) result.startDate = startDate;
    if (endDate != null) result.endDate = endDate;
    if (timeZone != null) result.timeZone = timeZone;
    return result;
  }

  DateRange._();

  factory DateRange.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DateRange()..mergeFromBuffer(data, registry);
  factory DateRange.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DateRange()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DateRange',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: DateRange.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'startDate')
    ..aOS(2, _omitFieldNames ? '' : 'endDate')
    ..aOS(3, _omitFieldNames ? '' : 'timeZone')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DateRange clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DateRange copyWith(void Function(DateRange) updates) =>
      super.copyWith((message) => updates(message as DateRange)) as DateRange;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DateRange() / DateRange.new instead')
  static DateRange create() => DateRange._();
  static $pb.GeneratedMessage $_createMessage() => DateRange._();
  @$core.override
  DateRange createEmptyInstance() => DateRange._();
  @$core.pragma('dart2js:noInline')
  static DateRange getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DateRange>(DateRange.$_createMessage);
  static DateRange? _defaultInstance;

  /// `YYYY-MM-DD`.
  @$pb.TagNumber(1)
  $core.String get startDate => $_getSZ(0);
  @$pb.TagNumber(1)
  set startDate($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasStartDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearStartDate() => $_clearField(1);

  /// `YYYY-MM-DD`; at most 366 days after `start_date`.
  @$pb.TagNumber(2)
  $core.String get endDate => $_getSZ(1);
  @$pb.TagNumber(2)
  set endDate($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEndDate() => $_has(1);
  @$pb.TagNumber(2)
  void clearEndDate() => $_clearField(2);

  /// IANA zone the days are cut in, e.g. `Asia/Tokyo`. Empty = UTC.
  @$pb.TagNumber(3)
  $core.String get timeZone => $_getSZ(2);
  @$pb.TagNumber(3)
  set timeZone($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTimeZone() => $_has(2);
  @$pb.TagNumber(3)
  void clearTimeZone() => $_clearField(3);
}

/// Reports describe an audience only from a minimum size (the deployment's
/// TOKULY_VIDEO_ANALYTICS_MIN_AUDIENCE, default 5 distinct viewers): below it,
/// and when the range differs by fewer than that many viewers from the same
/// range one day shorter at either end, `unique_viewers`, the watch times,
/// traffic sources, retention and the watch time of top videos are 0 or
/// empty; a day with fewer viewers than the minimum has all its numbers at 0
/// (subscriber changes excepted). Views are always counted. Best effort: it
/// rules out the obvious comparisons, not every one.
class AnalyticsTotals extends $pb.GeneratedMessage {
  factory AnalyticsTotals({
    $fixnum.Int64? views,
    $fixnum.Int64? uniqueViewers,
    $core.double? watchTimeSeconds,
    $core.double? averageViewDurationSeconds,
    $fixnum.Int64? subscribersGained,
    $fixnum.Int64? subscribersLost,
    $fixnum.Int64? likes,
    $fixnum.Int64? dislikes,
  }) {
    final result = AnalyticsTotals._();
    if (views != null) result.views = views;
    if (uniqueViewers != null) result.uniqueViewers = uniqueViewers;
    if (watchTimeSeconds != null) result.watchTimeSeconds = watchTimeSeconds;
    if (averageViewDurationSeconds != null)
      result.averageViewDurationSeconds = averageViewDurationSeconds;
    if (subscribersGained != null) result.subscribersGained = subscribersGained;
    if (subscribersLost != null) result.subscribersLost = subscribersLost;
    if (likes != null) result.likes = likes;
    if (dislikes != null) result.dislikes = dislikes;
    return result;
  }

  AnalyticsTotals._();

  factory AnalyticsTotals.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnalyticsTotals()..mergeFromBuffer(data, registry);
  factory AnalyticsTotals.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnalyticsTotals()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnalyticsTotals',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: AnalyticsTotals.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'views')
    ..aInt64(2, _omitFieldNames ? '' : 'uniqueViewers')
    ..aD(3, _omitFieldNames ? '' : 'watchTimeSeconds')
    ..aD(4, _omitFieldNames ? '' : 'averageViewDurationSeconds')
    ..aInt64(5, _omitFieldNames ? '' : 'subscribersGained')
    ..aInt64(6, _omitFieldNames ? '' : 'subscribersLost')
    ..aInt64(7, _omitFieldNames ? '' : 'likes')
    ..aInt64(8, _omitFieldNames ? '' : 'dislikes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnalyticsTotals clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnalyticsTotals copyWith(void Function(AnalyticsTotals) updates) =>
      super.copyWith((message) => updates(message as AnalyticsTotals))
          as AnalyticsTotals;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AnalyticsTotals() / AnalyticsTotals.new instead')
  static AnalyticsTotals create() => AnalyticsTotals._();
  static $pb.GeneratedMessage $_createMessage() => AnalyticsTotals._();
  @$core.override
  AnalyticsTotals createEmptyInstance() => AnalyticsTotals._();
  @$core.pragma('dart2js:noInline')
  static AnalyticsTotals getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AnalyticsTotals>(
          AnalyticsTotals.$_createMessage);
  static AnalyticsTotals? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get views => $_getI64(0);
  @$pb.TagNumber(1)
  set views($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasViews() => $_has(0);
  @$pb.TagNumber(1)
  void clearViews() => $_clearField(1);

  /// Distinct viewers (accounts, and network addresses of anonymous viewers).
  @$pb.TagNumber(2)
  $fixnum.Int64 get uniqueViewers => $_getI64(1);
  @$pb.TagNumber(2)
  set uniqueViewers($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUniqueViewers() => $_has(1);
  @$pb.TagNumber(2)
  void clearUniqueViewers() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.double get watchTimeSeconds => $_getN(2);
  @$pb.TagNumber(3)
  set watchTimeSeconds($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWatchTimeSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearWatchTimeSeconds() => $_clearField(3);

  /// `watch_time_seconds / views`; 0 without views.
  @$pb.TagNumber(4)
  $core.double get averageViewDurationSeconds => $_getN(3);
  @$pb.TagNumber(4)
  set averageViewDurationSeconds($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAverageViewDurationSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearAverageViewDurationSeconds() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get subscribersGained => $_getI64(4);
  @$pb.TagNumber(5)
  set subscribersGained($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSubscribersGained() => $_has(4);
  @$pb.TagNumber(5)
  void clearSubscribersGained() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get subscribersLost => $_getI64(5);
  @$pb.TagNumber(6)
  set subscribersLost($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSubscribersLost() => $_has(5);
  @$pb.TagNumber(6)
  void clearSubscribersLost() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get likes => $_getI64(6);
  @$pb.TagNumber(7)
  set likes($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasLikes() => $_has(6);
  @$pb.TagNumber(7)
  void clearLikes() => $_clearField(7);

  @$pb.TagNumber(8)
  $fixnum.Int64 get dislikes => $_getI64(7);
  @$pb.TagNumber(8)
  set dislikes($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasDislikes() => $_has(7);
  @$pb.TagNumber(8)
  void clearDislikes() => $_clearField(8);
}

class DailyAnalytics extends $pb.GeneratedMessage {
  factory DailyAnalytics({
    $core.String? date,
    $fixnum.Int64? views,
    $fixnum.Int64? uniqueViewers,
    $core.double? watchTimeSeconds,
    $fixnum.Int64? subscribersGained,
    $fixnum.Int64? subscribersLost,
  }) {
    final result = DailyAnalytics._();
    if (date != null) result.date = date;
    if (views != null) result.views = views;
    if (uniqueViewers != null) result.uniqueViewers = uniqueViewers;
    if (watchTimeSeconds != null) result.watchTimeSeconds = watchTimeSeconds;
    if (subscribersGained != null) result.subscribersGained = subscribersGained;
    if (subscribersLost != null) result.subscribersLost = subscribersLost;
    return result;
  }

  DailyAnalytics._();

  factory DailyAnalytics.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyAnalytics()..mergeFromBuffer(data, registry);
  factory DailyAnalytics.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyAnalytics()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DailyAnalytics',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: DailyAnalytics.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aInt64(2, _omitFieldNames ? '' : 'views')
    ..aInt64(3, _omitFieldNames ? '' : 'uniqueViewers')
    ..aD(4, _omitFieldNames ? '' : 'watchTimeSeconds')
    ..aInt64(5, _omitFieldNames ? '' : 'subscribersGained')
    ..aInt64(6, _omitFieldNames ? '' : 'subscribersLost')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyAnalytics clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyAnalytics copyWith(void Function(DailyAnalytics) updates) =>
      super.copyWith((message) => updates(message as DailyAnalytics))
          as DailyAnalytics;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DailyAnalytics() / DailyAnalytics.new instead')
  static DailyAnalytics create() => DailyAnalytics._();
  static $pb.GeneratedMessage $_createMessage() => DailyAnalytics._();
  @$core.override
  DailyAnalytics createEmptyInstance() => DailyAnalytics._();
  @$core.pragma('dart2js:noInline')
  static DailyAnalytics getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DailyAnalytics>(
          DailyAnalytics.$_createMessage);
  static DailyAnalytics? _defaultInstance;

  /// `YYYY-MM-DD` in the requested time zone.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get views => $_getI64(1);
  @$pb.TagNumber(2)
  set views($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViews() => $_has(1);
  @$pb.TagNumber(2)
  void clearViews() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get uniqueViewers => $_getI64(2);
  @$pb.TagNumber(3)
  set uniqueViewers($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUniqueViewers() => $_has(2);
  @$pb.TagNumber(3)
  void clearUniqueViewers() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.double get watchTimeSeconds => $_getN(3);
  @$pb.TagNumber(4)
  set watchTimeSeconds($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasWatchTimeSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearWatchTimeSeconds() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get subscribersGained => $_getI64(4);
  @$pb.TagNumber(5)
  set subscribersGained($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSubscribersGained() => $_has(4);
  @$pb.TagNumber(5)
  void clearSubscribersGained() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get subscribersLost => $_getI64(5);
  @$pb.TagNumber(6)
  set subscribersLost($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSubscribersLost() => $_has(5);
  @$pb.TagNumber(6)
  void clearSubscribersLost() => $_clearField(6);
}

class TrafficSourceStats extends $pb.GeneratedMessage {
  factory TrafficSourceStats({
    TrafficSource? source,
    $fixnum.Int64? views,
    $core.double? watchTimeSeconds,
  }) {
    final result = TrafficSourceStats._();
    if (source != null) result.source = source;
    if (views != null) result.views = views;
    if (watchTimeSeconds != null) result.watchTimeSeconds = watchTimeSeconds;
    return result;
  }

  TrafficSourceStats._();

  factory TrafficSourceStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TrafficSourceStats()..mergeFromBuffer(data, registry);
  factory TrafficSourceStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TrafficSourceStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TrafficSourceStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: TrafficSourceStats.$_createMessage)
    ..aE<TrafficSource>(1, _omitFieldNames ? '' : 'source',
        enumValues: TrafficSource.values)
    ..aInt64(2, _omitFieldNames ? '' : 'views')
    ..aD(3, _omitFieldNames ? '' : 'watchTimeSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TrafficSourceStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TrafficSourceStats copyWith(void Function(TrafficSourceStats) updates) =>
      super.copyWith((message) => updates(message as TrafficSourceStats))
          as TrafficSourceStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TrafficSourceStats() / TrafficSourceStats.new instead')
  static TrafficSourceStats create() => TrafficSourceStats._();
  static $pb.GeneratedMessage $_createMessage() => TrafficSourceStats._();
  @$core.override
  TrafficSourceStats createEmptyInstance() => TrafficSourceStats._();
  @$core.pragma('dart2js:noInline')
  static TrafficSourceStats getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TrafficSourceStats>(
          TrafficSourceStats.$_createMessage);
  static TrafficSourceStats? _defaultInstance;

  @$pb.TagNumber(1)
  TrafficSource get source => $_getN(0);
  @$pb.TagNumber(1)
  set source(TrafficSource value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSource() => $_has(0);
  @$pb.TagNumber(1)
  void clearSource() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get views => $_getI64(1);
  @$pb.TagNumber(2)
  set views($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViews() => $_has(1);
  @$pb.TagNumber(2)
  void clearViews() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.double get watchTimeSeconds => $_getN(2);
  @$pb.TagNumber(3)
  set watchTimeSeconds($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWatchTimeSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearWatchTimeSeconds() => $_clearField(3);
}

class VideoStats extends $pb.GeneratedMessage {
  factory VideoStats({
    VideoSummary? video,
    $fixnum.Int64? views,
    $core.double? watchTimeSeconds,
  }) {
    final result = VideoStats._();
    if (video != null) result.video = video;
    if (views != null) result.views = views;
    if (watchTimeSeconds != null) result.watchTimeSeconds = watchTimeSeconds;
    return result;
  }

  VideoStats._();

  factory VideoStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoStats()..mergeFromBuffer(data, registry);
  factory VideoStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VideoStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: VideoStats.$_createMessage)
    ..aOM<VideoSummary>(1, _omitFieldNames ? '' : 'video',
        subBuilder: VideoSummary.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'views')
    ..aD(3, _omitFieldNames ? '' : 'watchTimeSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoStats copyWith(void Function(VideoStats) updates) =>
      super.copyWith((message) => updates(message as VideoStats)) as VideoStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VideoStats() / VideoStats.new instead')
  static VideoStats create() => VideoStats._();
  static $pb.GeneratedMessage $_createMessage() => VideoStats._();
  @$core.override
  VideoStats createEmptyInstance() => VideoStats._();
  @$core.pragma('dart2js:noInline')
  static VideoStats getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<VideoStats>(VideoStats.$_createMessage);
  static VideoStats? _defaultInstance;

  @$pb.TagNumber(1)
  VideoSummary get video => $_getN(0);
  @$pb.TagNumber(1)
  set video(VideoSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideo() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideo() => $_clearField(1);
  @$pb.TagNumber(1)
  VideoSummary ensureVideo() => $_ensure(0);

  @$pb.TagNumber(2)
  $fixnum.Int64 get views => $_getI64(1);
  @$pb.TagNumber(2)
  set views($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasViews() => $_has(1);
  @$pb.TagNumber(2)
  void clearViews() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.double get watchTimeSeconds => $_getN(2);
  @$pb.TagNumber(3)
  set watchTimeSeconds($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWatchTimeSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearWatchTimeSeconds() => $_clearField(3);
}

class GetChannelAnalyticsRequest extends $pb.GeneratedMessage {
  factory GetChannelAnalyticsRequest({
    $core.String? channelId,
    DateRange? range,
  }) {
    final result = GetChannelAnalyticsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (range != null) result.range = range;
    return result;
  }

  GetChannelAnalyticsRequest._();

  factory GetChannelAnalyticsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelAnalyticsRequest()..mergeFromBuffer(data, registry);
  factory GetChannelAnalyticsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelAnalyticsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelAnalyticsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetChannelAnalyticsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOM<DateRange>(2, _omitFieldNames ? '' : 'range',
        subBuilder: DateRange.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelAnalyticsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelAnalyticsRequest copyWith(
          void Function(GetChannelAnalyticsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetChannelAnalyticsRequest))
          as GetChannelAnalyticsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetChannelAnalyticsRequest() / GetChannelAnalyticsRequest.new instead')
  static GetChannelAnalyticsRequest create() => GetChannelAnalyticsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetChannelAnalyticsRequest._();
  @$core.override
  GetChannelAnalyticsRequest createEmptyInstance() =>
      GetChannelAnalyticsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetChannelAnalyticsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelAnalyticsRequest>(
          GetChannelAnalyticsRequest.$_createMessage);
  static GetChannelAnalyticsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  DateRange get range => $_getN(1);
  @$pb.TagNumber(2)
  set range(DateRange value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRange() => $_has(1);
  @$pb.TagNumber(2)
  void clearRange() => $_clearField(2);
  @$pb.TagNumber(2)
  DateRange ensureRange() => $_ensure(1);
}

class GetChannelAnalyticsResponse extends $pb.GeneratedMessage {
  factory GetChannelAnalyticsResponse({
    AnalyticsTotals? totals,
    $core.Iterable<DailyAnalytics>? daily,
    $core.Iterable<TrafficSourceStats>? trafficSources,
    $core.Iterable<VideoStats>? topVideos,
    $fixnum.Int64? subscriberCount,
  }) {
    final result = GetChannelAnalyticsResponse._();
    if (totals != null) result.totals = totals;
    if (daily != null) result.daily.addAll(daily);
    if (trafficSources != null) result.trafficSources.addAll(trafficSources);
    if (topVideos != null) result.topVideos.addAll(topVideos);
    if (subscriberCount != null) result.subscriberCount = subscriberCount;
    return result;
  }

  GetChannelAnalyticsResponse._();

  factory GetChannelAnalyticsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelAnalyticsResponse()..mergeFromBuffer(data, registry);
  factory GetChannelAnalyticsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetChannelAnalyticsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetChannelAnalyticsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetChannelAnalyticsResponse.$_createMessage)
    ..aOM<AnalyticsTotals>(1, _omitFieldNames ? '' : 'totals',
        subBuilder: AnalyticsTotals.$_createMessage)
    ..pPM<DailyAnalytics>(2, _omitFieldNames ? '' : 'daily',
        subBuilder: DailyAnalytics.$_createMessage)
    ..pPM<TrafficSourceStats>(3, _omitFieldNames ? '' : 'trafficSources',
        subBuilder: TrafficSourceStats.$_createMessage)
    ..pPM<VideoStats>(4, _omitFieldNames ? '' : 'topVideos',
        subBuilder: VideoStats.$_createMessage)
    ..aInt64(5, _omitFieldNames ? '' : 'subscriberCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelAnalyticsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetChannelAnalyticsResponse copyWith(
          void Function(GetChannelAnalyticsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetChannelAnalyticsResponse))
          as GetChannelAnalyticsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetChannelAnalyticsResponse() / GetChannelAnalyticsResponse.new instead')
  static GetChannelAnalyticsResponse create() =>
      GetChannelAnalyticsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetChannelAnalyticsResponse._();
  @$core.override
  GetChannelAnalyticsResponse createEmptyInstance() =>
      GetChannelAnalyticsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetChannelAnalyticsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetChannelAnalyticsResponse>(
          GetChannelAnalyticsResponse.$_createMessage);
  static GetChannelAnalyticsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AnalyticsTotals get totals => $_getN(0);
  @$pb.TagNumber(1)
  set totals(AnalyticsTotals value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTotals() => $_has(0);
  @$pb.TagNumber(1)
  void clearTotals() => $_clearField(1);
  @$pb.TagNumber(1)
  AnalyticsTotals ensureTotals() => $_ensure(0);

  /// One entry per day of the range, including days without activity.
  @$pb.TagNumber(2)
  $pb.PbList<DailyAnalytics> get daily => $_getList(1);

  /// Empty while fewer distinct viewers than the deployment's minimum
  /// audience (default 5) watched in the range.
  @$pb.TagNumber(3)
  $pb.PbList<TrafficSourceStats> get trafficSources => $_getList(2);

  /// The ten most viewed videos of the range.
  @$pb.TagNumber(4)
  $pb.PbList<VideoStats> get topVideos => $_getList(3);

  /// Current number of subscribers.
  @$pb.TagNumber(5)
  $fixnum.Int64 get subscriberCount => $_getI64(4);
  @$pb.TagNumber(5)
  set subscriberCount($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSubscriberCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearSubscriberCount() => $_clearField(5);
}

class GetVideoAnalyticsRequest extends $pb.GeneratedMessage {
  factory GetVideoAnalyticsRequest({
    $core.String? videoId,
    DateRange? range,
  }) {
    final result = GetVideoAnalyticsRequest._();
    if (videoId != null) result.videoId = videoId;
    if (range != null) result.range = range;
    return result;
  }

  GetVideoAnalyticsRequest._();

  factory GetVideoAnalyticsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetVideoAnalyticsRequest()..mergeFromBuffer(data, registry);
  factory GetVideoAnalyticsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetVideoAnalyticsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetVideoAnalyticsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetVideoAnalyticsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'videoId')
    ..aOM<DateRange>(2, _omitFieldNames ? '' : 'range',
        subBuilder: DateRange.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetVideoAnalyticsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetVideoAnalyticsRequest copyWith(
          void Function(GetVideoAnalyticsRequest) updates) =>
      super.copyWith((message) => updates(message as GetVideoAnalyticsRequest))
          as GetVideoAnalyticsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetVideoAnalyticsRequest() / GetVideoAnalyticsRequest.new instead')
  static GetVideoAnalyticsRequest create() => GetVideoAnalyticsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetVideoAnalyticsRequest._();
  @$core.override
  GetVideoAnalyticsRequest createEmptyInstance() =>
      GetVideoAnalyticsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetVideoAnalyticsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetVideoAnalyticsRequest>(
          GetVideoAnalyticsRequest.$_createMessage);
  static GetVideoAnalyticsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get videoId => $_getSZ(0);
  @$pb.TagNumber(1)
  set videoId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoId() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoId() => $_clearField(1);

  @$pb.TagNumber(2)
  DateRange get range => $_getN(1);
  @$pb.TagNumber(2)
  set range(DateRange value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRange() => $_has(1);
  @$pb.TagNumber(2)
  void clearRange() => $_clearField(2);
  @$pb.TagNumber(2)
  DateRange ensureRange() => $_ensure(1);
}

class GetVideoAnalyticsResponse extends $pb.GeneratedMessage {
  factory GetVideoAnalyticsResponse({
    AnalyticsTotals? totals,
    $core.Iterable<DailyAnalytics>? daily,
    $core.Iterable<TrafficSourceStats>? trafficSources,
    $core.Iterable<$core.double>? retention,
  }) {
    final result = GetVideoAnalyticsResponse._();
    if (totals != null) result.totals = totals;
    if (daily != null) result.daily.addAll(daily);
    if (trafficSources != null) result.trafficSources.addAll(trafficSources);
    if (retention != null) result.retention.addAll(retention);
    return result;
  }

  GetVideoAnalyticsResponse._();

  factory GetVideoAnalyticsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetVideoAnalyticsResponse()..mergeFromBuffer(data, registry);
  factory GetVideoAnalyticsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetVideoAnalyticsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetVideoAnalyticsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetVideoAnalyticsResponse.$_createMessage)
    ..aOM<AnalyticsTotals>(1, _omitFieldNames ? '' : 'totals',
        subBuilder: AnalyticsTotals.$_createMessage)
    ..pPM<DailyAnalytics>(2, _omitFieldNames ? '' : 'daily',
        subBuilder: DailyAnalytics.$_createMessage)
    ..pPM<TrafficSourceStats>(3, _omitFieldNames ? '' : 'trafficSources',
        subBuilder: TrafficSourceStats.$_createMessage)
    ..p<$core.double>(4, _omitFieldNames ? '' : 'retention', $pb.PbFieldType.KD)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetVideoAnalyticsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetVideoAnalyticsResponse copyWith(
          void Function(GetVideoAnalyticsResponse) updates) =>
      super.copyWith((message) => updates(message as GetVideoAnalyticsResponse))
          as GetVideoAnalyticsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetVideoAnalyticsResponse() / GetVideoAnalyticsResponse.new instead')
  static GetVideoAnalyticsResponse create() => GetVideoAnalyticsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetVideoAnalyticsResponse._();
  @$core.override
  GetVideoAnalyticsResponse createEmptyInstance() =>
      GetVideoAnalyticsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetVideoAnalyticsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetVideoAnalyticsResponse>(
          GetVideoAnalyticsResponse.$_createMessage);
  static GetVideoAnalyticsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AnalyticsTotals get totals => $_getN(0);
  @$pb.TagNumber(1)
  set totals(AnalyticsTotals value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTotals() => $_has(0);
  @$pb.TagNumber(1)
  void clearTotals() => $_clearField(1);
  @$pb.TagNumber(1)
  AnalyticsTotals ensureTotals() => $_ensure(0);

  @$pb.TagNumber(2)
  $pb.PbList<DailyAnalytics> get daily => $_getList(1);

  @$pb.TagNumber(3)
  $pb.PbList<TrafficSourceStats> get trafficSources => $_getList(2);

  /// 100 values: the share (0-1) of playback sessions that watched each
  /// hundredth of the video. Empty without sessions, and (like
  /// `traffic_sources`) while fewer distinct viewers than the deployment's
  /// minimum audience (default 5) watched in the range: a breakdown of one or
  /// two viewers tells what those people did.
  @$pb.TagNumber(4)
  $pb.PbList<$core.double> get retention => $_getList(3);
}

enum GetRealtimeAnalyticsRequest_Target { channelId, videoId, notSet }

class GetRealtimeAnalyticsRequest extends $pb.GeneratedMessage {
  factory GetRealtimeAnalyticsRequest({
    $core.String? channelId,
    $core.String? videoId,
  }) {
    final result = GetRealtimeAnalyticsRequest._();
    if (channelId != null) result.channelId = channelId;
    if (videoId != null) result.videoId = videoId;
    return result;
  }

  GetRealtimeAnalyticsRequest._();

  factory GetRealtimeAnalyticsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRealtimeAnalyticsRequest()..mergeFromBuffer(data, registry);
  factory GetRealtimeAnalyticsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRealtimeAnalyticsRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, GetRealtimeAnalyticsRequest_Target>
      _GetRealtimeAnalyticsRequest_TargetByTag = {
    1: GetRealtimeAnalyticsRequest_Target.channelId,
    2: GetRealtimeAnalyticsRequest_Target.videoId,
    0: GetRealtimeAnalyticsRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRealtimeAnalyticsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetRealtimeAnalyticsRequest.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'channelId')
    ..aOS(2, _omitFieldNames ? '' : 'videoId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRealtimeAnalyticsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRealtimeAnalyticsRequest copyWith(
          void Function(GetRealtimeAnalyticsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetRealtimeAnalyticsRequest))
          as GetRealtimeAnalyticsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetRealtimeAnalyticsRequest() / GetRealtimeAnalyticsRequest.new instead')
  static GetRealtimeAnalyticsRequest create() =>
      GetRealtimeAnalyticsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetRealtimeAnalyticsRequest._();
  @$core.override
  GetRealtimeAnalyticsRequest createEmptyInstance() =>
      GetRealtimeAnalyticsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetRealtimeAnalyticsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetRealtimeAnalyticsRequest>(
          GetRealtimeAnalyticsRequest.$_createMessage);
  static GetRealtimeAnalyticsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  GetRealtimeAnalyticsRequest_Target whichTarget() =>
      _GetRealtimeAnalyticsRequest_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearTarget() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get channelId => $_getSZ(0);
  @$pb.TagNumber(1)
  set channelId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasChannelId() => $_has(0);
  @$pb.TagNumber(1)
  void clearChannelId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get videoId => $_getSZ(1);
  @$pb.TagNumber(2)
  set videoId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVideoId() => $_has(1);
  @$pb.TagNumber(2)
  void clearVideoId() => $_clearField(2);
}

class GetRealtimeAnalyticsResponse extends $pb.GeneratedMessage {
  factory GetRealtimeAnalyticsResponse({
    $core.Iterable<$fixnum.Int64>? viewsPerHour,
    $core.Iterable<$fixnum.Int64>? viewsPerMinute,
    $fixnum.Int64? viewsLast48Hours,
    $fixnum.Int64? viewsLast60Minutes,
    $core.Iterable<VideoStats>? topVideos,
  }) {
    final result = GetRealtimeAnalyticsResponse._();
    if (viewsPerHour != null) result.viewsPerHour.addAll(viewsPerHour);
    if (viewsPerMinute != null) result.viewsPerMinute.addAll(viewsPerMinute);
    if (viewsLast48Hours != null) result.viewsLast48Hours = viewsLast48Hours;
    if (viewsLast60Minutes != null)
      result.viewsLast60Minutes = viewsLast60Minutes;
    if (topVideos != null) result.topVideos.addAll(topVideos);
    return result;
  }

  GetRealtimeAnalyticsResponse._();

  factory GetRealtimeAnalyticsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRealtimeAnalyticsResponse()..mergeFromBuffer(data, registry);
  factory GetRealtimeAnalyticsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRealtimeAnalyticsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRealtimeAnalyticsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: GetRealtimeAnalyticsResponse.$_createMessage)
    ..p<$fixnum.Int64>(
        1, _omitFieldNames ? '' : 'viewsPerHour', $pb.PbFieldType.K6)
    ..p<$fixnum.Int64>(
        2, _omitFieldNames ? '' : 'viewsPerMinute', $pb.PbFieldType.K6)
    ..aInt64(3, _omitFieldNames ? '' : 'viewsLast48Hours',
        protoName: 'views_last_48_hours')
    ..aInt64(4, _omitFieldNames ? '' : 'viewsLast60Minutes',
        protoName: 'views_last_60_minutes')
    ..pPM<VideoStats>(5, _omitFieldNames ? '' : 'topVideos',
        subBuilder: VideoStats.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRealtimeAnalyticsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRealtimeAnalyticsResponse copyWith(
          void Function(GetRealtimeAnalyticsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetRealtimeAnalyticsResponse))
          as GetRealtimeAnalyticsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetRealtimeAnalyticsResponse() / GetRealtimeAnalyticsResponse.new instead')
  static GetRealtimeAnalyticsResponse create() =>
      GetRealtimeAnalyticsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetRealtimeAnalyticsResponse._();
  @$core.override
  GetRealtimeAnalyticsResponse createEmptyInstance() =>
      GetRealtimeAnalyticsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetRealtimeAnalyticsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetRealtimeAnalyticsResponse>(
          GetRealtimeAnalyticsResponse.$_createMessage);
  static GetRealtimeAnalyticsResponse? _defaultInstance;

  /// 48 values, oldest first; the last is the current hour.
  @$pb.TagNumber(1)
  $pb.PbList<$fixnum.Int64> get viewsPerHour => $_getList(0);

  /// 60 values, oldest first; the last is the current minute.
  @$pb.TagNumber(2)
  $pb.PbList<$fixnum.Int64> get viewsPerMinute => $_getList(1);

  @$pb.TagNumber(3)
  $fixnum.Int64 get viewsLast48Hours => $_getI64(2);
  @$pb.TagNumber(3)
  set viewsLast48Hours($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasViewsLast48Hours() => $_has(2);
  @$pb.TagNumber(3)
  void clearViewsLast48Hours() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get viewsLast60Minutes => $_getI64(3);
  @$pb.TagNumber(4)
  set viewsLast60Minutes($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasViewsLast60Minutes() => $_has(3);
  @$pb.TagNumber(4)
  void clearViewsLast60Minutes() => $_clearField(4);

  /// Channel target only: the most viewed videos of the last 48 hours.
  @$pb.TagNumber(5)
  $pb.PbList<VideoStats> get topVideos => $_getList(4);
}

enum VideoEvent_Event {
  videoUpdated,
  partyPlayback,
  partyMemberJoined,
  partyMemberLeft,
  partyMemberUpdated,
  partyMessage,
  partyUpdated,
  partyEnded,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
///
/// `video_updated` is sent to the owner (user-scoped). The `party_*` events
/// are sent on the topic `party:<party id>` to the signed-in members and, to
/// guests, on a topic of their own that `JoinParty` returns (see
/// WatchPartyService).
class VideoEvent extends $pb.GeneratedMessage {
  factory VideoEvent({
    VideoSummary? videoUpdated,
    PartyPlayback? partyPlayback,
    PartyMember? partyMemberJoined,
    PartyMemberLeft? partyMemberLeft,
    PartyMember? partyMemberUpdated,
    PartyMessage? partyMessage,
    Party? partyUpdated,
    PartyEnded? partyEnded,
  }) {
    final result = VideoEvent._();
    if (videoUpdated != null) result.videoUpdated = videoUpdated;
    if (partyPlayback != null) result.partyPlayback = partyPlayback;
    if (partyMemberJoined != null) result.partyMemberJoined = partyMemberJoined;
    if (partyMemberLeft != null) result.partyMemberLeft = partyMemberLeft;
    if (partyMemberUpdated != null)
      result.partyMemberUpdated = partyMemberUpdated;
    if (partyMessage != null) result.partyMessage = partyMessage;
    if (partyUpdated != null) result.partyUpdated = partyUpdated;
    if (partyEnded != null) result.partyEnded = partyEnded;
    return result;
  }

  VideoEvent._();

  factory VideoEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoEvent()..mergeFromBuffer(data, registry);
  factory VideoEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VideoEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, VideoEvent_Event> _VideoEvent_EventByTag = {
    1: VideoEvent_Event.videoUpdated,
    2: VideoEvent_Event.partyPlayback,
    3: VideoEvent_Event.partyMemberJoined,
    4: VideoEvent_Event.partyMemberLeft,
    5: VideoEvent_Event.partyMemberUpdated,
    6: VideoEvent_Event.partyMessage,
    7: VideoEvent_Event.partyUpdated,
    8: VideoEvent_Event.partyEnded,
    0: VideoEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VideoEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: VideoEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8])
    ..aOM<VideoSummary>(1, _omitFieldNames ? '' : 'videoUpdated',
        subBuilder: VideoSummary.$_createMessage)
    ..aOM<PartyPlayback>(2, _omitFieldNames ? '' : 'partyPlayback',
        subBuilder: PartyPlayback.$_createMessage)
    ..aOM<PartyMember>(3, _omitFieldNames ? '' : 'partyMemberJoined',
        subBuilder: PartyMember.$_createMessage)
    ..aOM<PartyMemberLeft>(4, _omitFieldNames ? '' : 'partyMemberLeft',
        subBuilder: PartyMemberLeft.$_createMessage)
    ..aOM<PartyMember>(5, _omitFieldNames ? '' : 'partyMemberUpdated',
        subBuilder: PartyMember.$_createMessage)
    ..aOM<PartyMessage>(6, _omitFieldNames ? '' : 'partyMessage',
        subBuilder: PartyMessage.$_createMessage)
    ..aOM<Party>(7, _omitFieldNames ? '' : 'partyUpdated',
        subBuilder: Party.$_createMessage)
    ..aOM<PartyEnded>(8, _omitFieldNames ? '' : 'partyEnded',
        subBuilder: PartyEnded.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VideoEvent copyWith(void Function(VideoEvent) updates) =>
      super.copyWith((message) => updates(message as VideoEvent)) as VideoEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VideoEvent() / VideoEvent.new instead')
  static VideoEvent create() => VideoEvent._();
  static $pb.GeneratedMessage $_createMessage() => VideoEvent._();
  @$core.override
  VideoEvent createEmptyInstance() => VideoEvent._();
  @$core.pragma('dart2js:noInline')
  static VideoEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<VideoEvent>(VideoEvent.$_createMessage);
  static VideoEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  VideoEvent_Event whichEvent() => _VideoEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// A video of the caller changed state: processing finished or failed,
  /// or a scheduled video went live.
  @$pb.TagNumber(1)
  VideoSummary get videoUpdated => $_getN(0);
  @$pb.TagNumber(1)
  set videoUpdated(VideoSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVideoUpdated() => $_has(0);
  @$pb.TagNumber(1)
  void clearVideoUpdated() => $_clearField(1);
  @$pb.TagNumber(1)
  VideoSummary ensureVideoUpdated() => $_ensure(0);

  /// Play, pause, seek or speed changed; clients drop one whose `sequence`
  /// is older than the one they hold.
  @$pb.TagNumber(2)
  PartyPlayback get partyPlayback => $_getN(1);
  @$pb.TagNumber(2)
  set partyPlayback(PartyPlayback value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPartyPlayback() => $_has(1);
  @$pb.TagNumber(2)
  void clearPartyPlayback() => $_clearField(2);
  @$pb.TagNumber(2)
  PartyPlayback ensurePartyPlayback() => $_ensure(1);

  @$pb.TagNumber(3)
  PartyMember get partyMemberJoined => $_getN(2);
  @$pb.TagNumber(3)
  set partyMemberJoined(PartyMember value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPartyMemberJoined() => $_has(2);
  @$pb.TagNumber(3)
  void clearPartyMemberJoined() => $_clearField(3);
  @$pb.TagNumber(3)
  PartyMember ensurePartyMemberJoined() => $_ensure(2);

  @$pb.TagNumber(4)
  PartyMemberLeft get partyMemberLeft => $_getN(3);
  @$pb.TagNumber(4)
  set partyMemberLeft(PartyMemberLeft value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPartyMemberLeft() => $_has(3);
  @$pb.TagNumber(4)
  void clearPartyMemberLeft() => $_clearField(4);
  @$pb.TagNumber(4)
  PartyMemberLeft ensurePartyMemberLeft() => $_ensure(3);

  /// A member's role changed.
  @$pb.TagNumber(5)
  PartyMember get partyMemberUpdated => $_getN(4);
  @$pb.TagNumber(5)
  set partyMemberUpdated(PartyMember value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPartyMemberUpdated() => $_has(4);
  @$pb.TagNumber(5)
  void clearPartyMemberUpdated() => $_clearField(5);
  @$pb.TagNumber(5)
  PartyMember ensurePartyMemberUpdated() => $_ensure(4);

  /// A chat message of the party.
  @$pb.TagNumber(6)
  PartyMessage get partyMessage => $_getN(5);
  @$pb.TagNumber(6)
  set partyMessage(PartyMessage value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPartyMessage() => $_has(5);
  @$pb.TagNumber(6)
  void clearPartyMessage() => $_clearField(6);
  @$pb.TagNumber(6)
  PartyMessage ensurePartyMessage() => $_ensure(5);

  /// The party switched videos or its settings changed; `playback` restarts.
  @$pb.TagNumber(7)
  Party get partyUpdated => $_getN(6);
  @$pb.TagNumber(7)
  set partyUpdated(Party value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPartyUpdated() => $_has(6);
  @$pb.TagNumber(7)
  void clearPartyUpdated() => $_clearField(7);
  @$pb.TagNumber(7)
  Party ensurePartyUpdated() => $_ensure(6);

  /// The party is over: the host ended it, it ran out of time or members, or
  /// its video is gone.
  @$pb.TagNumber(8)
  PartyEnded get partyEnded => $_getN(7);
  @$pb.TagNumber(8)
  set partyEnded(PartyEnded value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPartyEnded() => $_has(7);
  @$pb.TagNumber(8)
  void clearPartyEnded() => $_clearField(8);
  @$pb.TagNumber(8)
  PartyEnded ensurePartyEnded() => $_ensure(7);
}

class PartyMemberLeft extends $pb.GeneratedMessage {
  factory PartyMemberLeft({
    $core.String? memberId,
    PartyLeaveReason? reason,
    $core.int? memberCount,
  }) {
    final result = PartyMemberLeft._();
    if (memberId != null) result.memberId = memberId;
    if (reason != null) result.reason = reason;
    if (memberCount != null) result.memberCount = memberCount;
    return result;
  }

  PartyMemberLeft._();

  factory PartyMemberLeft.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyMemberLeft()..mergeFromBuffer(data, registry);
  factory PartyMemberLeft.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyMemberLeft()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PartyMemberLeft',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PartyMemberLeft.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'memberId')
    ..aE<PartyLeaveReason>(2, _omitFieldNames ? '' : 'reason',
        enumValues: PartyLeaveReason.values)
    ..aI(3, _omitFieldNames ? '' : 'memberCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyMemberLeft clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyMemberLeft copyWith(void Function(PartyMemberLeft) updates) =>
      super.copyWith((message) => updates(message as PartyMemberLeft))
          as PartyMemberLeft;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PartyMemberLeft() / PartyMemberLeft.new instead')
  static PartyMemberLeft create() => PartyMemberLeft._();
  static $pb.GeneratedMessage $_createMessage() => PartyMemberLeft._();
  @$core.override
  PartyMemberLeft createEmptyInstance() => PartyMemberLeft._();
  @$core.pragma('dart2js:noInline')
  static PartyMemberLeft getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PartyMemberLeft>(
          PartyMemberLeft.$_createMessage);
  static PartyMemberLeft? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get memberId => $_getSZ(0);
  @$pb.TagNumber(1)
  set memberId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMemberId() => $_has(0);
  @$pb.TagNumber(1)
  void clearMemberId() => $_clearField(1);

  @$pb.TagNumber(2)
  PartyLeaveReason get reason => $_getN(1);
  @$pb.TagNumber(2)
  set reason(PartyLeaveReason value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get memberCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set memberCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMemberCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearMemberCount() => $_clearField(3);
}

class PartyEnded extends $pb.GeneratedMessage {
  factory PartyEnded({
    $core.String? partyId,
    PartyEndReason? reason,
  }) {
    final result = PartyEnded._();
    if (partyId != null) result.partyId = partyId;
    if (reason != null) result.reason = reason;
    return result;
  }

  PartyEnded._();

  factory PartyEnded.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyEnded()..mergeFromBuffer(data, registry);
  factory PartyEnded.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PartyEnded()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PartyEnded',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.video.v1'),
      createEmptyInstance: PartyEnded.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'partyId')
    ..aE<PartyEndReason>(2, _omitFieldNames ? '' : 'reason',
        enumValues: PartyEndReason.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyEnded clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PartyEnded copyWith(void Function(PartyEnded) updates) =>
      super.copyWith((message) => updates(message as PartyEnded)) as PartyEnded;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PartyEnded() / PartyEnded.new instead')
  static PartyEnded create() => PartyEnded._();
  static $pb.GeneratedMessage $_createMessage() => PartyEnded._();
  @$core.override
  PartyEnded createEmptyInstance() => PartyEnded._();
  @$core.pragma('dart2js:noInline')
  static PartyEnded getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PartyEnded>(PartyEnded.$_createMessage);
  static PartyEnded? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get partyId => $_getSZ(0);
  @$pb.TagNumber(1)
  set partyId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPartyId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPartyId() => $_clearField(1);

  @$pb.TagNumber(2)
  PartyEndReason get reason => $_getN(1);
  @$pb.TagNumber(2)
  set reason(PartyEndReason value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

/// Channels, their pages and subscriptions.
class ChannelServiceApi {
  final $pb.RpcClient _client;

  ChannelServiceApi(this._client);

  /// Creates a channel for the caller. The first channel becomes the default.
  /// Errors: CHANNEL_LIMIT_REACHED, HANDLE_INVALID, HANDLE_RESERVED,
  /// HANDLE_TAKEN, CHANNEL_NAME_INVALID, CHANNEL_DESCRIPTION_TOO_LONG,
  /// CHANNEL_LINKS_INVALID, ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE,
  /// ASSET_NOT_READY, ASSET_NOT_IMAGE.
  $async.Future<CreateChannelResponse> createChannel(
          $pb.ClientContext? ctx, CreateChannelRequest request) =>
      _client.invoke<CreateChannelResponse>(ctx, 'ChannelService',
          'CreateChannel', request, CreateChannelResponse());

  /// Changes a channel of the caller. Unset fields stay as they are.
  /// Errors: CHANNEL_NOT_FOUND, plus the validation errors of CreateChannel,
  /// TRAILER_NOT_FOUND (the trailer must be a public video of the channel).
  $async.Future<UpdateChannelResponse> updateChannel(
          $pb.ClientContext? ctx, UpdateChannelRequest request) =>
      _client.invoke<UpdateChannelResponse>(ctx, 'ChannelService',
          'UpdateChannel', request, UpdateChannelResponse());

  /// Deletes a channel of the caller with everything on it: videos, playlists,
  /// subscriptions. If it was the default, the oldest remaining channel
  /// becomes the default.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<DeleteChannelResponse> deleteChannel(
          $pb.ClientContext? ctx, DeleteChannelRequest request) =>
      _client.invoke<DeleteChannelResponse>(ctx, 'ChannelService',
          'DeleteChannel', request, DeleteChannelResponse());

  /// The caller's channels, default first.
  $async.Future<ListMyChannelsResponse> listMyChannels(
          $pb.ClientContext? ctx, ListMyChannelsRequest request) =>
      _client.invoke<ListMyChannelsResponse>(ctx, 'ChannelService',
          'ListMyChannels', request, ListMyChannelsResponse());

  /// Makes a channel the caller's default posting identity.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<SetDefaultChannelResponse> setDefaultChannel(
          $pb.ClientContext? ctx, SetDefaultChannelRequest request) =>
      _client.invoke<SetDefaultChannelResponse>(ctx, 'ChannelService',
          'SetDefaultChannel', request, SetDefaultChannelResponse());

  /// Whether a channel handle can be taken. Public; never an error for a
  /// well-formed request (the answer is in the response).
  $async.Future<CheckChannelHandleResponse> checkChannelHandle(
          $pb.ClientContext? ctx, CheckChannelHandleRequest request) =>
      _client.invoke<CheckChannelHandleResponse>(ctx, 'ChannelService',
          'CheckChannelHandle', request, CheckChannelHandleResponse());

  /// A channel by ID or handle. Public.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<GetChannelResponse> getChannel(
          $pb.ClientContext? ctx, GetChannelRequest request) =>
      _client.invoke<GetChannelResponse>(
          ctx, 'ChannelService', 'GetChannel', request, GetChannelResponse());

  /// The channel's home tab: trailer, latest and popular videos, live
  /// archives, playlists. Sections without content are omitted. Shorts and
  /// live streams come from their own services. Public.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<GetChannelPageResponse> getChannelPage(
          $pb.ClientContext? ctx, GetChannelPageRequest request) =>
      _client.invoke<GetChannelPageResponse>(ctx, 'ChannelService',
          'GetChannelPage', request, GetChannelPageResponse());

  /// Videos of a channel that the caller may see listed. Public.
  /// Errors: CHANNEL_NOT_FOUND, SORT_INVALID.
  $async.Future<ListChannelVideosResponse> listChannelVideos(
          $pb.ClientContext? ctx, ListChannelVideosRequest request) =>
      _client.invoke<ListChannelVideosResponse>(ctx, 'ChannelService',
          'ListChannelVideos', request, ListChannelVideosResponse());

  /// Subscribes the caller to a channel, or changes the notification level of
  /// an existing subscription.
  /// Errors: CHANNEL_NOT_FOUND, CANNOT_SUBSCRIBE_TO_OWN_CHANNEL,
  /// NOTIFICATION_LEVEL_INVALID.
  $async.Future<SubscribeResponse> subscribe(
          $pb.ClientContext? ctx, SubscribeRequest request) =>
      _client.invoke<SubscribeResponse>(
          ctx, 'ChannelService', 'Subscribe', request, SubscribeResponse());

  /// Ends the caller's subscription. Not being subscribed is not an error.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<UnsubscribeResponse> unsubscribe(
          $pb.ClientContext? ctx, UnsubscribeRequest request) =>
      _client.invoke<UnsubscribeResponse>(
          ctx, 'ChannelService', 'Unsubscribe', request, UnsubscribeResponse());

  /// Channels the caller subscribes to, most recently subscribed first.
  $async.Future<ListSubscriptionsResponse> listSubscriptions(
          $pb.ClientContext? ctx, ListSubscriptionsRequest request) =>
      _client.invoke<ListSubscriptionsResponse>(ctx, 'ChannelService',
          'ListSubscriptions', request, ListSubscriptionsResponse());

  /// Subscribers of one of the caller's channels, newest first.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<ListSubscribersResponse> listSubscribers(
          $pb.ClientContext? ctx, ListSubscribersRequest request) =>
      _client.invoke<ListSubscribersResponse>(ctx, 'ChannelService',
          'ListSubscribers', request, ListSubscribersResponse());

  /// Channels worth a look: popular ones the caller does not subscribe to.
  /// Public.
  $async.Future<ListRecommendedChannelsResponse> listRecommendedChannels(
          $pb.ClientContext? ctx, ListRecommendedChannelsRequest request) =>
      _client.invoke<ListRecommendedChannelsResponse>(
          ctx,
          'ChannelService',
          'ListRecommendedChannels',
          request,
          ListRecommendedChannelsResponse());
}

/// Videos: the studio side (create, edit, publish, subtitles) and the watch
/// page (get, rate).
class VideoServiceApi {
  final $pb.RpcClient _client;

  VideoServiceApi(this._client);

  /// Creates a draft video on one of the caller's channels from an upload,
  /// which may still be processing.
  /// Errors: CHANNEL_REQUIRED (the caller has no channel), CHANNEL_NOT_FOUND,
  /// ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE, ASSET_FAILED, ASSET_NOT_READY (the
  /// upload itself is unfinished), ASSET_ALREADY_USED, plus the validation
  /// errors of UpdateVideo.
  $async.Future<CreateVideoResponse> createVideo(
          $pb.ClientContext? ctx, CreateVideoRequest request) =>
      _client.invoke<CreateVideoResponse>(
          ctx, 'VideoService', 'CreateVideo', request, CreateVideoResponse());

  /// Changes a video of the caller. Unset fields stay as they are.
  /// Errors: VIDEO_NOT_FOUND, TITLE_INVALID, DESCRIPTION_TOO_LONG, TAGS_INVALID,
  /// GAME_INVALID, CATEGORY_INVALID, CHAPTERS_INVALID, VISIBILITY_INVALID,
  /// CIRCLE_REQUIRED (VISIBILITY_CIRCLE without `circle_id`), CIRCLE_NOT_FOUND
  /// (not one of the caller's circles), ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE,
  /// ASSET_NOT_READY, ASSET_NOT_IMAGE.
  $async.Future<UpdateVideoResponse> updateVideo(
          $pb.ClientContext? ctx, UpdateVideoRequest request) =>
      _client.invoke<UpdateVideoResponse>(
          ctx, 'VideoService', 'UpdateVideo', request, UpdateVideoResponse());

  /// Publishes a video now or at `publish_at`. A video still processing is
  /// published as soon as it is ready (or at `publish_at`, whichever is
  /// later).
  /// Errors: VIDEO_NOT_FOUND, VIDEO_PROCESSING_FAILED, SCHEDULE_INVALID (in the
  /// past or more than a year ahead), and the visibility errors of UpdateVideo.
  $async.Future<PublishVideoResponse> publishVideo(
          $pb.ClientContext? ctx, PublishVideoRequest request) =>
      _client.invoke<PublishVideoResponse>(
          ctx, 'VideoService', 'PublishVideo', request, PublishVideoResponse());

  /// Takes a video back to DRAFT (also cancels a schedule).
  /// Errors: VIDEO_NOT_FOUND.
  $async.Future<UnpublishVideoResponse> unpublishVideo(
          $pb.ClientContext? ctx, UnpublishVideoRequest request) =>
      _client.invoke<UnpublishVideoResponse>(ctx, 'VideoService',
          'UnpublishVideo', request, UnpublishVideoResponse());

  /// Deletes a video of the caller with its upload.
  /// Errors: VIDEO_NOT_FOUND.
  $async.Future<DeleteVideoResponse> deleteVideo(
          $pb.ClientContext? ctx, DeleteVideoRequest request) =>
      _client.invoke<DeleteVideoResponse>(
          ctx, 'VideoService', 'DeleteVideo', request, DeleteVideoResponse());

  /// A video for the watch page. Public. An age-restricted video is returned
  /// without `playback` to callers who may not watch it (`playback_block`
  /// says why).
  /// Errors: VIDEO_NOT_FOUND.
  $async.Future<GetVideoResponse> getVideo(
          $pb.ClientContext? ctx, GetVideoRequest request) =>
      _client.invoke<GetVideoResponse>(
          ctx, 'VideoService', 'GetVideo', request, GetVideoResponse());

  /// Cards for up to 100 videos, in request order (e.g. to render activity
  /// feed entries or chat embeds). Videos that do not exist or that the
  /// caller may not watch are left out. Public.
  $async.Future<BatchGetVideosResponse> batchGetVideos(
          $pb.ClientContext? ctx, BatchGetVideosRequest request) =>
      _client.invoke<BatchGetVideosResponse>(ctx, 'VideoService',
          'BatchGetVideos', request, BatchGetVideosResponse());

  /// Every video on the caller's channels, in any state, newest first.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<ListStudioVideosResponse> listStudioVideos(
          $pb.ClientContext? ctx, ListStudioVideosRequest request) =>
      _client.invoke<ListStudioVideosResponse>(ctx, 'VideoService',
          'ListStudioVideos', request, ListStudioVideosResponse());

  /// Likes or dislikes a video, or takes the rating back. Liked videos appear
  /// in the caller's `LL` playlist.
  /// Errors: VIDEO_NOT_FOUND, RATING_INVALID.
  $async.Future<RateVideoResponse> rateVideo(
          $pb.ClientContext? ctx, RateVideoRequest request) =>
      _client.invoke<RateVideoResponse>(
          ctx, 'VideoService', 'RateVideo', request, RateVideoResponse());

  /// Game titles that start with or resemble `query`, most used first. Public.
  /// Errors: QUERY_TOO_LONG.
  $async.Future<SuggestGamesResponse> suggestGames(
          $pb.ClientContext? ctx, SuggestGamesRequest request) =>
      _client.invoke<SuggestGamesResponse>(
          ctx, 'VideoService', 'SuggestGames', request, SuggestGamesResponse());

  /// Adds a subtitle track from a WebVTT or SRT file (SRT is converted).
  /// Errors: VIDEO_NOT_FOUND, SUBTITLE_SOURCE_REQUIRED,
  /// SUBTITLE_LANGUAGE_INVALID, SUBTITLE_LANGUAGE_EXISTS,
  /// SUBTITLE_LABEL_INVALID, SUBTITLE_INVALID (not WebVTT/SRT, no cues or
  /// malformed timings), SUBTITLE_TOO_LARGE, SUBTITLE_LIMIT_REACHED,
  /// ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE, ASSET_NOT_READY.
  $async.Future<AddSubtitleResponse> addSubtitle(
          $pb.ClientContext? ctx, AddSubtitleRequest request) =>
      _client.invoke<AddSubtitleResponse>(
          ctx, 'VideoService', 'AddSubtitle', request, AddSubtitleResponse());

  /// Changes a track's label, language, default flag or content.
  /// Errors: SUBTITLE_NOT_FOUND, plus the validation errors of AddSubtitle.
  $async.Future<UpdateSubtitleResponse> updateSubtitle(
          $pb.ClientContext? ctx, UpdateSubtitleRequest request) =>
      _client.invoke<UpdateSubtitleResponse>(ctx, 'VideoService',
          'UpdateSubtitle', request, UpdateSubtitleResponse());

  /// Errors: SUBTITLE_NOT_FOUND.
  $async.Future<DeleteSubtitleResponse> deleteSubtitle(
          $pb.ClientContext? ctx, DeleteSubtitleRequest request) =>
      _client.invoke<DeleteSubtitleResponse>(ctx, 'VideoService',
          'DeleteSubtitle', request, DeleteSubtitleResponse());

  /// The subtitle tracks of a video the caller may watch. Public.
  /// Errors: VIDEO_NOT_FOUND.
  $async.Future<ListSubtitlesResponse> listSubtitles(
          $pb.ClientContext? ctx, ListSubtitlesRequest request) =>
      _client.invoke<ListSubtitlesResponse>(ctx, 'VideoService',
          'ListSubtitles', request, ListSubtitlesResponse());
}

/// Playback sessions (view counting, watch time, resume position) and the
/// watch history built from them.
class PlaybackServiceApi {
  final $pb.RpcClient _client;

  PlaybackServiceApi(this._client);

  /// Call when playback starts. Opens a session for `ReportPlayback` and
  /// returns where to resume. Public (anonymous viewers are counted by
  /// network address).
  /// Errors: VIDEO_NOT_FOUND, PLAYBACK_BLOCKED (not ready, or age-restricted for
  /// this caller).
  $async.Future<StartPlaybackResponse> startPlayback(
          $pb.ClientContext? ctx, StartPlaybackRequest request) =>
      _client.invoke<StartPlaybackResponse>(ctx, 'PlaybackService',
          'StartPlayback', request, StartPlaybackResponse());

  /// Call every `report_interval_seconds` while the session lasts and once
  /// when playback pauses, seeks or ends. Feeds watch time, the resume
  /// position and audience retention; a view is counted once the session
  /// accumulated `min_view_seconds` of watching, at most once per viewer and
  /// video within the de-duplication period. Views of the channel's owner
  /// are never counted. Public.
  /// Errors: PLAYBACK_SESSION_NOT_FOUND (expired, someone else's, or the video
  /// is gone: start a new one).
  $async.Future<ReportPlaybackResponse> reportPlayback(
          $pb.ClientContext? ctx, ReportPlaybackRequest request) =>
      _client.invoke<ReportPlaybackResponse>(ctx, 'PlaybackService',
          'ReportPlayback', request, ReportPlaybackResponse());

  /// The caller's watch history, most recently watched first.
  $async.Future<ListWatchHistoryResponse> listWatchHistory(
          $pb.ClientContext? ctx, ListWatchHistoryRequest request) =>
      _client.invoke<ListWatchHistoryResponse>(ctx, 'PlaybackService',
          'ListWatchHistory', request, ListWatchHistoryResponse());

  /// Removes one video from the history (and forgets its resume position).
  $async.Future<RemoveWatchHistoryItemResponse> removeWatchHistoryItem(
          $pb.ClientContext? ctx, RemoveWatchHistoryItemRequest request) =>
      _client.invoke<RemoveWatchHistoryItemResponse>(ctx, 'PlaybackService',
          'RemoveWatchHistoryItem', request, RemoveWatchHistoryItemResponse());

  /// Removes everything from the history.
  $async.Future<ClearWatchHistoryResponse> clearWatchHistory(
          $pb.ClientContext? ctx, ClearWatchHistoryRequest request) =>
      _client.invoke<ClearWatchHistoryResponse>(ctx, 'PlaybackService',
          'ClearWatchHistory', request, ClearWatchHistoryResponse());

  /// Whether recording is paused.
  $async.Future<GetWatchHistorySettingsResponse> getWatchHistorySettings(
          $pb.ClientContext? ctx, GetWatchHistorySettingsRequest request) =>
      _client.invoke<GetWatchHistorySettingsResponse>(
          ctx,
          'PlaybackService',
          'GetWatchHistorySettings',
          request,
          GetWatchHistorySettingsResponse());

  /// Pauses or resumes recording. While paused nothing is added and resume
  /// positions do not move.
  $async.Future<SetWatchHistoryPausedResponse> setWatchHistoryPaused(
          $pb.ClientContext? ctx, SetWatchHistoryPausedRequest request) =>
      _client.invoke<SetWatchHistoryPausedResponse>(ctx, 'PlaybackService',
          'SetWatchHistoryPaused', request, SetWatchHistoryPausedResponse());
}

/// Playlists, including the two built-in ones: watch later (`WL`) and liked
/// videos (`LL`, maintained by `VideoService.RateVideo`).
///
/// Naming `WL` or `LL` as `playlist_id` needs a signed-in caller, else the
/// RPC returns SIGN_IN_REQUIRED (not repeated on the RPCs).
class PlaylistServiceApi {
  final $pb.RpcClient _client;

  PlaylistServiceApi(this._client);

  /// Creates a custom playlist for the caller.
  /// Errors: PLAYLIST_LIMIT_REACHED, PLAYLIST_TITLE_INVALID,
  /// PLAYLIST_DESCRIPTION_TOO_LONG, VISIBILITY_INVALID (playlists are PUBLIC,
  /// UNLISTED or PRIVATE), CHANNEL_NOT_FOUND.
  $async.Future<CreatePlaylistResponse> createPlaylist(
          $pb.ClientContext? ctx, CreatePlaylistRequest request) =>
      _client.invoke<CreatePlaylistResponse>(ctx, 'PlaylistService',
          'CreatePlaylist', request, CreatePlaylistResponse());

  /// Changes a custom playlist of the caller.
  /// Errors: PLAYLIST_NOT_FOUND, PLAYLIST_BUILT_IN (built-in lists cannot be
  /// edited), plus the validation errors of CreatePlaylist.
  $async.Future<UpdatePlaylistResponse> updatePlaylist(
          $pb.ClientContext? ctx, UpdatePlaylistRequest request) =>
      _client.invoke<UpdatePlaylistResponse>(ctx, 'PlaylistService',
          'UpdatePlaylist', request, UpdatePlaylistResponse());

  /// Deletes a custom playlist of the caller.
  /// Errors: PLAYLIST_NOT_FOUND, PLAYLIST_BUILT_IN.
  $async.Future<DeletePlaylistResponse> deletePlaylist(
          $pb.ClientContext? ctx, DeletePlaylistRequest request) =>
      _client.invoke<DeletePlaylistResponse>(ctx, 'PlaylistService',
          'DeletePlaylist', request, DeletePlaylistResponse());

  /// A playlist the caller may see. Public for PUBLIC and UNLISTED lists.
  /// Errors: PLAYLIST_NOT_FOUND.
  $async.Future<GetPlaylistResponse> getPlaylist(
          $pb.ClientContext? ctx, GetPlaylistRequest request) =>
      _client.invoke<GetPlaylistResponse>(ctx, 'PlaylistService', 'GetPlaylist',
          request, GetPlaylistResponse());

  /// The caller's playlists (built-in ones first), optionally with whether
  /// each contains a given video ("save to..." dialog).
  /// Errors: VIDEO_NOT_FOUND (`contains_video_id` names no video).
  $async.Future<ListMyPlaylistsResponse> listMyPlaylists(
          $pb.ClientContext? ctx, ListMyPlaylistsRequest request) =>
      _client.invoke<ListMyPlaylistsResponse>(ctx, 'PlaylistService',
          'ListMyPlaylists', request, ListMyPlaylistsResponse());

  /// Public playlists shown on a channel's page. Public.
  /// Errors: CHANNEL_NOT_FOUND.
  $async.Future<ListChannelPlaylistsResponse> listChannelPlaylists(
          $pb.ClientContext? ctx, ListChannelPlaylistsRequest request) =>
      _client.invoke<ListChannelPlaylistsResponse>(ctx, 'PlaylistService',
          'ListChannelPlaylists', request, ListChannelPlaylistsResponse());

  /// Videos of a playlist in order (built-in lists: newest first). Videos the
  /// caller may not see are left out.
  /// Errors: PLAYLIST_NOT_FOUND.
  $async.Future<ListPlaylistItemsResponse> listPlaylistItems(
          $pb.ClientContext? ctx, ListPlaylistItemsRequest request) =>
      _client.invoke<ListPlaylistItemsResponse>(ctx, 'PlaylistService',
          'ListPlaylistItems', request, ListPlaylistItemsResponse());

  /// Appends a video the caller may watch. Adding a video twice is a no-op.
  /// Errors: PLAYLIST_NOT_FOUND, PLAYLIST_FULL, VIDEO_NOT_FOUND,
  /// PLAYLIST_READ_ONLY (`LL` changes only through RateVideo), RATE_LIMITED
  /// (adding and removing items share one limit).
  $async.Future<AddPlaylistItemResponse> addPlaylistItem(
          $pb.ClientContext? ctx, AddPlaylistItemRequest request) =>
      _client.invoke<AddPlaylistItemResponse>(ctx, 'PlaylistService',
          'AddPlaylistItem', request, AddPlaylistItemResponse());

  /// Takes a video out of a playlist of the caller.
  /// Errors: PLAYLIST_NOT_FOUND, PLAYLIST_READ_ONLY.
  $async.Future<RemovePlaylistItemResponse> removePlaylistItem(
          $pb.ClientContext? ctx, RemovePlaylistItemRequest request) =>
      _client.invoke<RemovePlaylistItemResponse>(ctx, 'PlaylistService',
          'RemovePlaylistItem', request, RemovePlaylistItemResponse());

  /// Moves a video to a new place in the list.
  /// Errors: PLAYLIST_NOT_FOUND, PLAYLIST_ITEM_NOT_FOUND, PLAYLIST_READ_ONLY
  /// (built-in lists are ordered by when things were added).
  $async.Future<MovePlaylistItemResponse> movePlaylistItem(
          $pb.ClientContext? ctx, MovePlaylistItemRequest request) =>
      _client.invoke<MovePlaylistItemResponse>(ctx, 'PlaylistService',
          'MovePlaylistItem', request, MovePlaylistItemResponse());
}

/// Video discovery: home, subscriptions, trending, related.
class VideoFeedServiceApi {
  final $pb.RpcClient _client;

  VideoFeedServiceApi(this._client);

  /// Recommendations: a mix of the caller's subscriptions, what their friends
  /// publish and like, and what is popular — without videos they finished or
  /// marked "not interested". Anonymous callers get popular and new videos.
  /// The ranking is fixed for a visit: following `next_cursor` never repeats
  /// or skips a video; a request without a cursor starts a fresh visit.
  /// Public.
  $async.Future<GetHomeFeedResponse> getHomeFeed(
          $pb.ClientContext? ctx, GetHomeFeedRequest request) =>
      _client.invoke<GetHomeFeedResponse>(ctx, 'VideoFeedService',
          'GetHomeFeed', request, GetHomeFeedResponse());

  /// Newest videos of the channels the caller subscribes to.
  $async.Future<GetSubscriptionsFeedResponse> getSubscriptionsFeed(
          $pb.ClientContext? ctx, GetSubscriptionsFeedRequest request) =>
      _client.invoke<GetSubscriptionsFeedResponse>(ctx, 'VideoFeedService',
          'GetSubscriptionsFeed', request, GetSubscriptionsFeedResponse());

  /// Public videos ranked by recent views and likes with time decay. Public.
  /// Errors: CATEGORY_INVALID.
  $async.Future<ListTrendingResponse> listTrending(
          $pb.ClientContext? ctx, ListTrendingRequest request) =>
      _client.invoke<ListTrendingResponse>(ctx, 'VideoFeedService',
          'ListTrending', request, ListTrendingResponse());

  /// Videos to watch next: same channel, shared tags, same game or category.
  /// Public.
  /// Errors: VIDEO_NOT_FOUND.
  $async.Future<ListRelatedVideosResponse> listRelatedVideos(
          $pb.ClientContext? ctx, ListRelatedVideosRequest request) =>
      _client.invoke<ListRelatedVideosResponse>(ctx, 'VideoFeedService',
          'ListRelatedVideos', request, ListRelatedVideosResponse());

  /// Keeps a video, or everything of a channel, out of the caller's home feed.
  /// Errors: VIDEO_NOT_FOUND, CHANNEL_NOT_FOUND, TARGET_REQUIRED.
  $async.Future<MarkNotInterestedResponse> markNotInterested(
          $pb.ClientContext? ctx, MarkNotInterestedRequest request) =>
      _client.invoke<MarkNotInterestedResponse>(ctx, 'VideoFeedService',
          'MarkNotInterested', request, MarkNotInterestedResponse());

  /// Takes a "not interested" back.
  /// Errors: TARGET_REQUIRED.
  $async.Future<UndoNotInterestedResponse> undoNotInterested(
          $pb.ClientContext? ctx, UndoNotInterestedRequest request) =>
      _client.invoke<UndoNotInterestedResponse>(ctx, 'VideoFeedService',
          'UndoNotInterested', request, UndoNotInterestedResponse());
}

/// Watch parties (一緒に見る): a host plays a video and everyone in the party
/// follows. Up to 100 members, guests by link.
///
/// Joining returns the realtime topic that carries the party's `VideoEvent`s:
/// `party:{party_id}` for signed-in members (the gateway admits members
/// only), `party:{party_id}:{key}` for a guest, where the key is a secret of
/// that guest's seat — knowing the party ID is not enough to listen, and a
/// guest who leaves or is removed stops receiving events at once.
///
/// Playback is authoritative on the server: `PartyPlayback` says where the
/// video was (`position_seconds`) at `updated_at` server time and whether and
/// how fast it has been moving since. Clients estimate their clock offset
/// from `server_time` in responses and seek to
/// `position_seconds + (now - updated_at) * rate` while `playing`.
///
/// Guests act with the `guest_token` they got from JoinParty; signed-in
/// members leave it empty.
class WatchPartyServiceApi {
  final $pb.RpcClient _client;

  WatchPartyServiceApi(this._client);

  /// Starts a party for a video the caller may watch and joins as host.
  /// Errors: VIDEO_NOT_FOUND, PLAYBACK_BLOCKED, PLAYLIST_NOT_FOUND,
  /// PLAYBACK_INVALID (the start position is outside the video),
  /// PARTY_LIMIT_REACHED (the caller hosts too many parties),
  /// PARTY_CODE_UNAVAILABLE (no free join code was found: try again).
  $async.Future<CreatePartyResponse> createParty(
          $pb.ClientContext? ctx, CreatePartyRequest request) =>
      _client.invoke<CreatePartyResponse>(ctx, 'WatchPartyService',
          'CreateParty', request, CreatePartyResponse());

  /// What an invite link shows before joining. Public; by join code only.
  /// Errors: PARTY_NOT_FOUND.
  $async.Future<PreviewPartyResponse> previewParty(
          $pb.ClientContext? ctx, PreviewPartyRequest request) =>
      _client.invoke<PreviewPartyResponse>(ctx, 'WatchPartyService',
          'PreviewParty', request, PreviewPartyResponse());

  /// Joins by join code — signed in, or as a guest with a display name.
  /// Joining again returns the existing seat. Public.
  /// Errors: PARTY_NOT_FOUND, PARTY_FULL, PARTY_GUESTS_NOT_ALLOWED,
  /// GUEST_NAME_INVALID, PARTY_BANNED (removed by the host), VIDEO_NOT_FOUND or
  /// PLAYBACK_BLOCKED (the caller may not watch the video).
  $async.Future<JoinPartyResponse> joinParty(
          $pb.ClientContext? ctx, JoinPartyRequest request) =>
      _client.invoke<JoinPartyResponse>(
          ctx, 'WatchPartyService', 'JoinParty', request, JoinPartyResponse());

  /// The party as a member sees it: playback, members, recent chat. A party
  /// that ended stays readable (with `ended_at`) for those who were in it
  /// until it is deleted a day later.
  /// Errors: PARTY_NOT_FOUND, NOT_A_PARTY_MEMBER.
  $async.Future<GetPartyResponse> getParty(
          $pb.ClientContext? ctx, GetPartyRequest request) =>
      _client.invoke<GetPartyResponse>(
          ctx, 'WatchPartyService', 'GetParty', request, GetPartyResponse());

  /// Keeps the caller's seat (members silent for a minute are dropped) and
  /// returns the current playback state. Call every 20 s.
  /// Errors: PARTY_NOT_FOUND, NOT_A_PARTY_MEMBER.
  $async.Future<HeartbeatPartyResponse> heartbeatParty(
          $pb.ClientContext? ctx, HeartbeatPartyRequest request) =>
      _client.invoke<HeartbeatPartyResponse>(ctx, 'WatchPartyService',
          'HeartbeatParty', request, HeartbeatPartyResponse());

  /// Leaves the party. When the host leaves, the longest-present co-host (or
  /// else signed-in member) becomes host; a party without signed-in members
  /// ends.
  /// Errors: PARTY_NOT_FOUND.
  $async.Future<LeavePartyResponse> leaveParty(
          $pb.ClientContext? ctx, LeavePartyRequest request) =>
      _client.invoke<LeavePartyResponse>(ctx, 'WatchPartyService', 'LeaveParty',
          request, LeavePartyResponse());

  /// Play, pause, seek or change speed. Host and co-hosts only.
  /// Errors: PARTY_NOT_FOUND, NOT_A_PARTY_MEMBER, NOT_PARTY_HOST,
  /// PLAYBACK_INVALID (position or rate out of range).
  $async.Future<SetPartyPlaybackResponse> setPartyPlayback(
          $pb.ClientContext? ctx, SetPartyPlaybackRequest request) =>
      _client.invoke<SetPartyPlaybackResponse>(ctx, 'WatchPartyService',
          'SetPartyPlayback', request, SetPartyPlaybackResponse());

  /// Switches the party to another video (e.g. the next playlist item).
  /// Playback restarts paused at the beginning. Host and co-hosts only.
  /// Errors: as SetPartyPlayback, VIDEO_NOT_FOUND, PLAYBACK_BLOCKED,
  /// PLAYLIST_NOT_FOUND.
  $async.Future<SetPartyVideoResponse> setPartyVideo(
          $pb.ClientContext? ctx, SetPartyVideoRequest request) =>
      _client.invoke<SetPartyVideoResponse>(ctx, 'WatchPartyService',
          'SetPartyVideo', request, SetPartyVideoResponse());

  /// Makes a signed-in member a co-host or a plain member again, or hands the
  /// party over (role HOST: the caller becomes a co-host). Host only.
  /// Errors: PARTY_NOT_FOUND, NOT_PARTY_HOST, PARTY_MEMBER_NOT_FOUND,
  /// GUESTS_CANNOT_HOST, ROLE_INVALID.
  $async.Future<SetPartyMemberRoleResponse> setPartyMemberRole(
          $pb.ClientContext? ctx, SetPartyMemberRoleRequest request) =>
      _client.invoke<SetPartyMemberRoleResponse>(ctx, 'WatchPartyService',
          'SetPartyMemberRole', request, SetPartyMemberRoleResponse());

  /// Removes a member. A removed account cannot rejoin; a removed guest is
  /// refused from the same network address. Host and co-hosts (co-hosts
  /// cannot remove the host or other co-hosts).
  /// Errors: PARTY_NOT_FOUND, NOT_A_PARTY_MEMBER, NOT_PARTY_HOST,
  /// PARTY_MEMBER_NOT_FOUND, CANNOT_REMOVE_SELF.
  $async.Future<RemovePartyMemberResponse> removePartyMember(
          $pb.ClientContext? ctx, RemovePartyMemberRequest request) =>
      _client.invoke<RemovePartyMemberResponse>(ctx, 'WatchPartyService',
          'RemovePartyMember', request, RemovePartyMemberResponse());

  /// Changes whether guests may join. Host only.
  /// Errors: PARTY_NOT_FOUND, NOT_PARTY_HOST.
  $async.Future<UpdatePartyResponse> updateParty(
          $pb.ClientContext? ctx, UpdatePartyRequest request) =>
      _client.invoke<UpdatePartyResponse>(ctx, 'WatchPartyService',
          'UpdateParty', request, UpdatePartyResponse());

  /// Sends a chat message: text of at most 500 characters and/or, for
  /// signed-in members, a stamp.
  /// Errors: PARTY_NOT_FOUND, NOT_A_PARTY_MEMBER, MESSAGE_EMPTY,
  /// MESSAGE_TOO_LONG, STAMP_NOT_USABLE (also for guests and when the server has
  /// no stamp service).
  $async.Future<SendPartyMessageResponse> sendPartyMessage(
          $pb.ClientContext? ctx, SendPartyMessageRequest request) =>
      _client.invoke<SendPartyMessageResponse>(ctx, 'WatchPartyService',
          'SendPartyMessage', request, SendPartyMessageResponse());

  /// Notifies friends of the caller with a link to the party.
  /// Errors: PARTY_NOT_FOUND, NOT_A_PARTY_MEMBER, NOT_FRIENDS.
  $async.Future<InviteToPartyResponse> inviteToParty(
          $pb.ClientContext? ctx, InviteToPartyRequest request) =>
      _client.invoke<InviteToPartyResponse>(ctx, 'WatchPartyService',
          'InviteToParty', request, InviteToPartyResponse());

  /// Ends the party for everyone. Host only.
  /// Errors: PARTY_NOT_FOUND, NOT_PARTY_HOST.
  $async.Future<EndPartyResponse> endParty(
          $pb.ClientContext? ctx, EndPartyRequest request) =>
      _client.invoke<EndPartyResponse>(
          ctx, 'WatchPartyService', 'EndParty', request, EndPartyResponse());
}

/// Studio analytics for the owner of a channel.
class StudioAnalyticsServiceApi {
  final $pb.RpcClient _client;

  StudioAnalyticsServiceApi(this._client);

  /// Totals, a daily series, traffic sources and top videos of a channel
  /// over a date range.
  /// Errors: CHANNEL_NOT_FOUND, DATE_RANGE_INVALID, TIME_ZONE_INVALID,
  /// ANALYTICS_UNAVAILABLE.
  $async.Future<GetChannelAnalyticsResponse> getChannelAnalytics(
          $pb.ClientContext? ctx, GetChannelAnalyticsRequest request) =>
      _client.invoke<GetChannelAnalyticsResponse>(ctx, 'StudioAnalyticsService',
          'GetChannelAnalytics', request, GetChannelAnalyticsResponse());

  /// The same for one video, plus its audience retention curve.
  /// Errors: VIDEO_NOT_FOUND, DATE_RANGE_INVALID, TIME_ZONE_INVALID,
  /// ANALYTICS_UNAVAILABLE.
  $async.Future<GetVideoAnalyticsResponse> getVideoAnalytics(
          $pb.ClientContext? ctx, GetVideoAnalyticsRequest request) =>
      _client.invoke<GetVideoAnalyticsResponse>(ctx, 'StudioAnalyticsService',
          'GetVideoAnalytics', request, GetVideoAnalyticsResponse());

  /// Views of the last 48 hours (per hour) and 60 minutes (per minute) for a
  /// channel or one video.
  /// Errors: CHANNEL_NOT_FOUND, VIDEO_NOT_FOUND, TARGET_REQUIRED,
  /// ANALYTICS_UNAVAILABLE.
  $async.Future<GetRealtimeAnalyticsResponse> getRealtimeAnalytics(
          $pb.ClientContext? ctx, GetRealtimeAnalyticsRequest request) =>
      _client.invoke<GetRealtimeAnalyticsResponse>(
          ctx,
          'StudioAnalyticsService',
          'GetRealtimeAnalytics',
          request,
          GetRealtimeAnalyticsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
