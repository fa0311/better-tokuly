// This is a generated file - do not edit.
//
// Generated from tokuly/dev/v1/dev.proto.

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
import 'dev.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'dev.pbenum.dart';

/// One scope, as shown on the token form and the consent screen.
class ScopeInfo extends $pb.GeneratedMessage {
  factory ScopeInfo({
    $core.String? scope,
    $core.String? domain,
    $core.bool? write,
    $0.LocalizedText? description,
    $core.bool? sensitive,
  }) {
    final result = ScopeInfo._();
    if (scope != null) result.scope = scope;
    if (domain != null) result.domain = domain;
    if (write != null) result.write = write;
    if (description != null) result.description = description;
    if (sensitive != null) result.sensitive = sensitive;
    return result;
  }

  ScopeInfo._();

  factory ScopeInfo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ScopeInfo()..mergeFromBuffer(data, registry);
  factory ScopeInfo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ScopeInfo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ScopeInfo',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ScopeInfo.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'scope')
    ..aOS(2, _omitFieldNames ? '' : 'domain')
    ..aOB(3, _omitFieldNames ? '' : 'write')
    ..aOM<$0.LocalizedText>(4, _omitFieldNames ? '' : 'description',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'sensitive')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ScopeInfo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ScopeInfo copyWith(void Function(ScopeInfo) updates) =>
      super.copyWith((message) => updates(message as ScopeInfo)) as ScopeInfo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ScopeInfo() / ScopeInfo.new instead')
  static ScopeInfo create() => ScopeInfo._();
  static $pb.GeneratedMessage $_createMessage() => ScopeInfo._();
  @$core.override
  ScopeInfo createEmptyInstance() => ScopeInfo._();
  @$core.pragma('dart2js:noInline')
  static ScopeInfo getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ScopeInfo>(ScopeInfo.$_createMessage);
  static ScopeInfo? _defaultInstance;

  /// `<domain>:read` or `<domain>:write`.
  @$pb.TagNumber(1)
  $core.String get scope => $_getSZ(0);
  @$pb.TagNumber(1)
  set scope($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasScope() => $_has(0);
  @$pb.TagNumber(1)
  void clearScope() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get domain => $_getSZ(1);
  @$pb.TagNumber(2)
  set domain($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDomain() => $_has(1);
  @$pb.TagNumber(2)
  void clearDomain() => $_clearField(2);

  /// True for `:write` (which includes `:read`).
  @$pb.TagNumber(3)
  $core.bool get write => $_getBF(2);
  @$pb.TagNumber(3)
  set write($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWrite() => $_has(2);
  @$pb.TagNumber(3)
  void clearWrite() => $_clearField(3);

  /// What the scope lets a program do, in plain words.
  @$pb.TagNumber(4)
  $0.LocalizedText get description => $_getN(3);
  @$pb.TagNumber(4)
  set description($0.LocalizedText value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.LocalizedText ensureDescription() => $_ensure(3);

  /// Scopes over location, private messages, money and the account itself;
  /// clients set them apart on the consent screen.
  @$pb.TagNumber(5)
  $core.bool get sensitive => $_getBF(4);
  @$pb.TagNumber(5)
  set sensitive($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSensitive() => $_has(4);
  @$pb.TagNumber(5)
  void clearSensitive() => $_clearField(5);
}

class ListScopesRequest extends $pb.GeneratedMessage {
  factory ListScopesRequest() => ListScopesRequest._();

  ListScopesRequest._();

  factory ListScopesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListScopesRequest()..mergeFromBuffer(data, registry);
  factory ListScopesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListScopesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListScopesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListScopesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListScopesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListScopesRequest copyWith(void Function(ListScopesRequest) updates) =>
      super.copyWith((message) => updates(message as ListScopesRequest))
          as ListScopesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListScopesRequest() / ListScopesRequest.new instead')
  static ListScopesRequest create() => ListScopesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListScopesRequest._();
  @$core.override
  ListScopesRequest createEmptyInstance() => ListScopesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListScopesRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListScopesRequest>(
          ListScopesRequest.$_createMessage);
  static ListScopesRequest? _defaultInstance;
}

class ListScopesResponse extends $pb.GeneratedMessage {
  factory ListScopesResponse({
    $core.Iterable<ScopeInfo>? scopes,
  }) {
    final result = ListScopesResponse._();
    if (scopes != null) result.scopes.addAll(scopes);
    return result;
  }

  ListScopesResponse._();

  factory ListScopesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListScopesResponse()..mergeFromBuffer(data, registry);
  factory ListScopesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListScopesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListScopesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListScopesResponse.$_createMessage)
    ..pPM<ScopeInfo>(1, _omitFieldNames ? '' : 'scopes',
        subBuilder: ScopeInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListScopesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListScopesResponse copyWith(void Function(ListScopesResponse) updates) =>
      super.copyWith((message) => updates(message as ListScopesResponse))
          as ListScopesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListScopesResponse() / ListScopesResponse.new instead')
  static ListScopesResponse create() => ListScopesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListScopesResponse._();
  @$core.override
  ListScopesResponse createEmptyInstance() => ListScopesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListScopesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListScopesResponse>(
          ListScopesResponse.$_createMessage);
  static ListScopesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ScopeInfo> get scopes => $_getList(0);
}

/// A personal access token or a bot token. The secret itself is only ever
/// returned by the RPC that created it.
class AccessToken extends $pb.GeneratedMessage {
  factory AccessToken({
    $core.String? id,
    $core.String? name,
    $core.Iterable<$core.String>? scopes,
    $core.String? hint,
    $1.Timestamp? createdAt,
    $1.Timestamp? expiresAt,
    $1.Timestamp? lastUsedAt,
    $core.String? lastUsedIp,
    $core.bool? expired,
  }) {
    final result = AccessToken._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (scopes != null) result.scopes.addAll(scopes);
    if (hint != null) result.hint = hint;
    if (createdAt != null) result.createdAt = createdAt;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (lastUsedAt != null) result.lastUsedAt = lastUsedAt;
    if (lastUsedIp != null) result.lastUsedIp = lastUsedIp;
    if (expired != null) result.expired = expired;
    return result;
  }

  AccessToken._();

  factory AccessToken.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AccessToken()..mergeFromBuffer(data, registry);
  factory AccessToken.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AccessToken()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AccessToken',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: AccessToken.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..pPS(3, _omitFieldNames ? '' : 'scopes')
    ..aOS(4, _omitFieldNames ? '' : 'hint')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'lastUsedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(8, _omitFieldNames ? '' : 'lastUsedIp')
    ..aOB(9, _omitFieldNames ? '' : 'expired')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AccessToken clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AccessToken copyWith(void Function(AccessToken) updates) =>
      super.copyWith((message) => updates(message as AccessToken))
          as AccessToken;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AccessToken() / AccessToken.new instead')
  static AccessToken create() => AccessToken._();
  static $pb.GeneratedMessage $_createMessage() => AccessToken._();
  @$core.override
  AccessToken createEmptyInstance() => AccessToken._();
  @$core.pragma('dart2js:noInline')
  static AccessToken getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AccessToken>(
          AccessToken.$_createMessage);
  static AccessToken? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// What the owner called it, e.g. "backup script".
  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get scopes => $_getList(2);

  /// Enough of the secret to recognise it: `tkl_pat_…x7Qd`.
  @$pb.TagNumber(4)
  $core.String get hint => $_getSZ(3);
  @$pb.TagNumber(4)
  set hint($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasHint() => $_has(3);
  @$pb.TagNumber(4)
  void clearHint() => $_clearField(4);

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

  /// Unset for tokens that do not expire.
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

  /// Unset until the token is first used. Updated at most once a minute.
  @$pb.TagNumber(7)
  $1.Timestamp get lastUsedAt => $_getN(6);
  @$pb.TagNumber(7)
  set lastUsedAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasLastUsedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearLastUsedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureLastUsedAt() => $_ensure(6);

  /// Address of the last request made with it.
  @$pb.TagNumber(8)
  $core.String get lastUsedIp => $_getSZ(7);
  @$pb.TagNumber(8)
  set lastUsedIp($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasLastUsedIp() => $_has(7);
  @$pb.TagNumber(8)
  void clearLastUsedIp() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get expired => $_getBF(8);
  @$pb.TagNumber(9)
  set expired($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasExpired() => $_has(8);
  @$pb.TagNumber(9)
  void clearExpired() => $_clearField(9);
}

class CreateTokenRequest extends $pb.GeneratedMessage {
  factory CreateTokenRequest({
    $core.String? name,
    $core.Iterable<$core.String>? scopes,
    TokenExpiry? expiry,
  }) {
    final result = CreateTokenRequest._();
    if (name != null) result.name = name;
    if (scopes != null) result.scopes.addAll(scopes);
    if (expiry != null) result.expiry = expiry;
    return result;
  }

  CreateTokenRequest._();

  factory CreateTokenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTokenRequest()..mergeFromBuffer(data, registry);
  factory CreateTokenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTokenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateTokenRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateTokenRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..pPS(2, _omitFieldNames ? '' : 'scopes')
    ..aE<TokenExpiry>(3, _omitFieldNames ? '' : 'expiry',
        enumValues: TokenExpiry.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTokenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTokenRequest copyWith(void Function(CreateTokenRequest) updates) =>
      super.copyWith((message) => updates(message as CreateTokenRequest))
          as CreateTokenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateTokenRequest() / CreateTokenRequest.new instead')
  static CreateTokenRequest create() => CreateTokenRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateTokenRequest._();
  @$core.override
  CreateTokenRequest createEmptyInstance() => CreateTokenRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateTokenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateTokenRequest>(
          CreateTokenRequest.$_createMessage);
  static CreateTokenRequest? _defaultInstance;

  /// 1-60 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// At least one, from `ListScopes`.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get scopes => $_getList(1);

  @$pb.TagNumber(3)
  TokenExpiry get expiry => $_getN(2);
  @$pb.TagNumber(3)
  set expiry(TokenExpiry value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasExpiry() => $_has(2);
  @$pb.TagNumber(3)
  void clearExpiry() => $_clearField(3);
}

class CreateTokenResponse extends $pb.GeneratedMessage {
  factory CreateTokenResponse({
    AccessToken? token,
    $core.String? secret,
  }) {
    final result = CreateTokenResponse._();
    if (token != null) result.token = token;
    if (secret != null) result.secret = secret;
    return result;
  }

  CreateTokenResponse._();

  factory CreateTokenResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTokenResponse()..mergeFromBuffer(data, registry);
  factory CreateTokenResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateTokenResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateTokenResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateTokenResponse.$_createMessage)
    ..aOM<AccessToken>(1, _omitFieldNames ? '' : 'token',
        subBuilder: AccessToken.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'secret')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTokenResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateTokenResponse copyWith(void Function(CreateTokenResponse) updates) =>
      super.copyWith((message) => updates(message as CreateTokenResponse))
          as CreateTokenResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreateTokenResponse() / CreateTokenResponse.new instead')
  static CreateTokenResponse create() => CreateTokenResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateTokenResponse._();
  @$core.override
  CreateTokenResponse createEmptyInstance() => CreateTokenResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateTokenResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateTokenResponse>(
          CreateTokenResponse.$_createMessage);
  static CreateTokenResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AccessToken get token => $_getN(0);
  @$pb.TagNumber(1)
  set token(AccessToken value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearToken() => $_clearField(1);
  @$pb.TagNumber(1)
  AccessToken ensureToken() => $_ensure(0);

  /// The token itself (`tkl_pat_…`). Shown once.
  @$pb.TagNumber(2)
  $core.String get secret => $_getSZ(1);
  @$pb.TagNumber(2)
  set secret($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSecret() => $_has(1);
  @$pb.TagNumber(2)
  void clearSecret() => $_clearField(2);
}

class ListTokensRequest extends $pb.GeneratedMessage {
  factory ListTokensRequest({
    $0.PageRequest? page,
  }) {
    final result = ListTokensRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListTokensRequest._();

  factory ListTokensRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTokensRequest()..mergeFromBuffer(data, registry);
  factory ListTokensRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTokensRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTokensRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListTokensRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTokensRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTokensRequest copyWith(void Function(ListTokensRequest) updates) =>
      super.copyWith((message) => updates(message as ListTokensRequest))
          as ListTokensRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListTokensRequest() / ListTokensRequest.new instead')
  static ListTokensRequest create() => ListTokensRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListTokensRequest._();
  @$core.override
  ListTokensRequest createEmptyInstance() => ListTokensRequest._();
  @$core.pragma('dart2js:noInline')
  static ListTokensRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListTokensRequest>(
          ListTokensRequest.$_createMessage);
  static ListTokensRequest? _defaultInstance;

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

class ListTokensResponse extends $pb.GeneratedMessage {
  factory ListTokensResponse({
    $core.Iterable<AccessToken>? tokens,
    $0.PageInfo? page,
  }) {
    final result = ListTokensResponse._();
    if (tokens != null) result.tokens.addAll(tokens);
    if (page != null) result.page = page;
    return result;
  }

  ListTokensResponse._();

  factory ListTokensResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTokensResponse()..mergeFromBuffer(data, registry);
  factory ListTokensResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListTokensResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListTokensResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListTokensResponse.$_createMessage)
    ..pPM<AccessToken>(1, _omitFieldNames ? '' : 'tokens',
        subBuilder: AccessToken.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTokensResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListTokensResponse copyWith(void Function(ListTokensResponse) updates) =>
      super.copyWith((message) => updates(message as ListTokensResponse))
          as ListTokensResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListTokensResponse() / ListTokensResponse.new instead')
  static ListTokensResponse create() => ListTokensResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListTokensResponse._();
  @$core.override
  ListTokensResponse createEmptyInstance() => ListTokensResponse._();
  @$core.pragma('dart2js:noInline')
  static ListTokensResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListTokensResponse>(
          ListTokensResponse.$_createMessage);
  static ListTokensResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<AccessToken> get tokens => $_getList(0);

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

class RevokeTokenRequest extends $pb.GeneratedMessage {
  factory RevokeTokenRequest({
    $core.String? tokenId,
  }) {
    final result = RevokeTokenRequest._();
    if (tokenId != null) result.tokenId = tokenId;
    return result;
  }

  RevokeTokenRequest._();

  factory RevokeTokenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeTokenRequest()..mergeFromBuffer(data, registry);
  factory RevokeTokenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeTokenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeTokenRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RevokeTokenRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tokenId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeTokenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeTokenRequest copyWith(void Function(RevokeTokenRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeTokenRequest))
          as RevokeTokenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RevokeTokenRequest() / RevokeTokenRequest.new instead')
  static RevokeTokenRequest create() => RevokeTokenRequest._();
  static $pb.GeneratedMessage $_createMessage() => RevokeTokenRequest._();
  @$core.override
  RevokeTokenRequest createEmptyInstance() => RevokeTokenRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeTokenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeTokenRequest>(
          RevokeTokenRequest.$_createMessage);
  static RevokeTokenRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tokenId => $_getSZ(0);
  @$pb.TagNumber(1)
  set tokenId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTokenId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTokenId() => $_clearField(1);
}

class RevokeTokenResponse extends $pb.GeneratedMessage {
  factory RevokeTokenResponse() => RevokeTokenResponse._();

  RevokeTokenResponse._();

  factory RevokeTokenResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeTokenResponse()..mergeFromBuffer(data, registry);
  factory RevokeTokenResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeTokenResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeTokenResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RevokeTokenResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeTokenResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeTokenResponse copyWith(void Function(RevokeTokenResponse) updates) =>
      super.copyWith((message) => updates(message as RevokeTokenResponse))
          as RevokeTokenResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RevokeTokenResponse() / RevokeTokenResponse.new instead')
  static RevokeTokenResponse create() => RevokeTokenResponse._();
  static $pb.GeneratedMessage $_createMessage() => RevokeTokenResponse._();
  @$core.override
  RevokeTokenResponse createEmptyInstance() => RevokeTokenResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeTokenResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeTokenResponse>(
          RevokeTokenResponse.$_createMessage);
  static RevokeTokenResponse? _defaultInstance;
}

class GetCurrentTokenRequest extends $pb.GeneratedMessage {
  factory GetCurrentTokenRequest() => GetCurrentTokenRequest._();

  GetCurrentTokenRequest._();

  factory GetCurrentTokenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCurrentTokenRequest()..mergeFromBuffer(data, registry);
  factory GetCurrentTokenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCurrentTokenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCurrentTokenRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetCurrentTokenRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCurrentTokenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCurrentTokenRequest copyWith(
          void Function(GetCurrentTokenRequest) updates) =>
      super.copyWith((message) => updates(message as GetCurrentTokenRequest))
          as GetCurrentTokenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCurrentTokenRequest() / GetCurrentTokenRequest.new instead')
  static GetCurrentTokenRequest create() => GetCurrentTokenRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCurrentTokenRequest._();
  @$core.override
  GetCurrentTokenRequest createEmptyInstance() => GetCurrentTokenRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCurrentTokenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCurrentTokenRequest>(
          GetCurrentTokenRequest.$_createMessage);
  static GetCurrentTokenRequest? _defaultInstance;
}

class GetCurrentTokenResponse extends $pb.GeneratedMessage {
  factory GetCurrentTokenResponse({
    CredentialKind? kind,
    $0.UserSummary? user,
    $core.Iterable<$core.String>? scopes,
    $1.Timestamp? expiresAt,
    PublicApp? app,
    $core.int? rateLimitPerMinute,
    $core.String? credentialId,
  }) {
    final result = GetCurrentTokenResponse._();
    if (kind != null) result.kind = kind;
    if (user != null) result.user = user;
    if (scopes != null) result.scopes.addAll(scopes);
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (app != null) result.app = app;
    if (rateLimitPerMinute != null)
      result.rateLimitPerMinute = rateLimitPerMinute;
    if (credentialId != null) result.credentialId = credentialId;
    return result;
  }

  GetCurrentTokenResponse._();

  factory GetCurrentTokenResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCurrentTokenResponse()..mergeFromBuffer(data, registry);
  factory GetCurrentTokenResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCurrentTokenResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCurrentTokenResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetCurrentTokenResponse.$_createMessage)
    ..aE<CredentialKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: CredentialKind.values)
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPS(3, _omitFieldNames ? '' : 'scopes')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<PublicApp>(5, _omitFieldNames ? '' : 'app',
        subBuilder: PublicApp.$_createMessage)
    ..aI(6, _omitFieldNames ? '' : 'rateLimitPerMinute')
    ..aOS(7, _omitFieldNames ? '' : 'credentialId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCurrentTokenResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCurrentTokenResponse copyWith(
          void Function(GetCurrentTokenResponse) updates) =>
      super.copyWith((message) => updates(message as GetCurrentTokenResponse))
          as GetCurrentTokenResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetCurrentTokenResponse() / GetCurrentTokenResponse.new instead')
  static GetCurrentTokenResponse create() => GetCurrentTokenResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCurrentTokenResponse._();
  @$core.override
  GetCurrentTokenResponse createEmptyInstance() => GetCurrentTokenResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCurrentTokenResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetCurrentTokenResponse>(
          GetCurrentTokenResponse.$_createMessage);
  static GetCurrentTokenResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CredentialKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(CredentialKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// The account the credential acts as (the bot, for a bot token).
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

  /// Empty for a session.
  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get scopes => $_getList(2);

  /// Unset for a session and for tokens that do not expire.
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

  /// The application, for an OAuth access token.
  @$pb.TagNumber(5)
  PublicApp get app => $_getN(4);
  @$pb.TagNumber(5)
  set app(PublicApp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasApp() => $_has(4);
  @$pb.TagNumber(5)
  void clearApp() => $_clearField(5);
  @$pb.TagNumber(5)
  PublicApp ensureApp() => $_ensure(4);

  /// Requests per minute this credential may make; 0 = not limited.
  @$pb.TagNumber(6)
  $core.int get rateLimitPerMinute => $_getIZ(5);
  @$pb.TagNumber(6)
  set rateLimitPerMinute($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRateLimitPerMinute() => $_has(5);
  @$pb.TagNumber(6)
  void clearRateLimitPerMinute() => $_clearField(6);

  /// The personal or bot token's ID; for an application, the authorization.
  @$pb.TagNumber(7)
  $core.String get credentialId => $_getSZ(6);
  @$pb.TagNumber(7)
  set credentialId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCredentialId() => $_has(6);
  @$pb.TagNumber(7)
  void clearCredentialId() => $_clearField(7);
}

/// An application as its owner sees it.
class App extends $pb.GeneratedMessage {
  factory App({
    $core.String? id,
    $core.String? name,
    $core.String? description,
    $0.Image? icon,
    $core.String? homepageUrl,
    $core.String? privacyPolicyUrl,
    $core.Iterable<$core.String>? redirectUris,
    $core.Iterable<$core.String>? scopes,
    AppClientType? clientType,
    $core.String? clientSecretHint,
    AppStatus? status,
    $core.String? disabledReason,
    $core.int? userCount,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
    $1.Timestamp? previousSecretExpiresAt,
    $core.bool? deviceFlow,
  }) {
    final result = App._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (icon != null) result.icon = icon;
    if (homepageUrl != null) result.homepageUrl = homepageUrl;
    if (privacyPolicyUrl != null) result.privacyPolicyUrl = privacyPolicyUrl;
    if (redirectUris != null) result.redirectUris.addAll(redirectUris);
    if (scopes != null) result.scopes.addAll(scopes);
    if (clientType != null) result.clientType = clientType;
    if (clientSecretHint != null) result.clientSecretHint = clientSecretHint;
    if (status != null) result.status = status;
    if (disabledReason != null) result.disabledReason = disabledReason;
    if (userCount != null) result.userCount = userCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (previousSecretExpiresAt != null)
      result.previousSecretExpiresAt = previousSecretExpiresAt;
    if (deviceFlow != null) result.deviceFlow = deviceFlow;
    return result;
  }

  App._();

  factory App.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      App()..mergeFromBuffer(data, registry);
  factory App.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      App()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'App',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: App.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOM<$0.Image>(4, _omitFieldNames ? '' : 'icon',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'homepageUrl')
    ..aOS(6, _omitFieldNames ? '' : 'privacyPolicyUrl')
    ..pPS(7, _omitFieldNames ? '' : 'redirectUris')
    ..pPS(8, _omitFieldNames ? '' : 'scopes')
    ..aE<AppClientType>(9, _omitFieldNames ? '' : 'clientType',
        enumValues: AppClientType.values)
    ..aOS(10, _omitFieldNames ? '' : 'clientSecretHint')
    ..aE<AppStatus>(11, _omitFieldNames ? '' : 'status',
        enumValues: AppStatus.values)
    ..aOS(12, _omitFieldNames ? '' : 'disabledReason')
    ..aI(13, _omitFieldNames ? '' : 'userCount')
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(15, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(16, _omitFieldNames ? '' : 'previousSecretExpiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(17, _omitFieldNames ? '' : 'deviceFlow')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  App clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  App copyWith(void Function(App) updates) =>
      super.copyWith((message) => updates(message as App)) as App;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use App() / App.new instead')
  static App create() => App._();
  static $pb.GeneratedMessage $_createMessage() => App._();
  @$core.override
  App createEmptyInstance() => App._();
  @$core.pragma('dart2js:noInline')
  static App getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<App>(App.$_createMessage);
  static App? _defaultInstance;

  /// Also the OAuth `client_id`.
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
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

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
  $core.String get homepageUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set homepageUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHomepageUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearHomepageUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get privacyPolicyUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set privacyPolicyUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPrivacyPolicyUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearPrivacyPolicyUrl() => $_clearField(6);

  /// Compared exactly with the `redirect_uri` of an authorization request.
  /// For loopback addresses (`http://127.0.0.1/…`, `http://[::1]/…`) the port
  /// is ignored, as native apps pick one at run time.
  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get redirectUris => $_getList(6);

  /// The scopes the application may ask users for.
  @$pb.TagNumber(8)
  $pb.PbList<$core.String> get scopes => $_getList(7);

  @$pb.TagNumber(9)
  AppClientType get clientType => $_getN(8);
  @$pb.TagNumber(9)
  set clientType(AppClientType value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasClientType() => $_has(8);
  @$pb.TagNumber(9)
  void clearClientType() => $_clearField(9);

  /// Last characters of the current client secret; empty for public clients.
  @$pb.TagNumber(10)
  $core.String get clientSecretHint => $_getSZ(9);
  @$pb.TagNumber(10)
  set clientSecretHint($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasClientSecretHint() => $_has(9);
  @$pb.TagNumber(10)
  void clearClientSecretHint() => $_clearField(10);

  @$pb.TagNumber(11)
  AppStatus get status => $_getN(10);
  @$pb.TagNumber(11)
  set status(AppStatus value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasStatus() => $_has(10);
  @$pb.TagNumber(11)
  void clearStatus() => $_clearField(11);

  /// Why moderation disabled it.
  @$pb.TagNumber(12)
  $core.String get disabledReason => $_getSZ(11);
  @$pb.TagNumber(12)
  set disabledReason($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasDisabledReason() => $_has(11);
  @$pb.TagNumber(12)
  void clearDisabledReason() => $_clearField(12);

  /// Users with a live authorization.
  @$pb.TagNumber(13)
  $core.int get userCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set userCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasUserCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearUserCount() => $_clearField(13);

  @$pb.TagNumber(14)
  $1.Timestamp get createdAt => $_getN(13);
  @$pb.TagNumber(14)
  set createdAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasCreatedAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearCreatedAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureCreatedAt() => $_ensure(13);

  @$pb.TagNumber(15)
  $1.Timestamp get updatedAt => $_getN(14);
  @$pb.TagNumber(15)
  set updatedAt($1.Timestamp value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasUpdatedAt() => $_has(14);
  @$pb.TagNumber(15)
  void clearUpdatedAt() => $_clearField(15);
  @$pb.TagNumber(15)
  $1.Timestamp ensureUpdatedAt() => $_ensure(14);

  /// Until when the secret replaced by the last rotation still works.
  @$pb.TagNumber(16)
  $1.Timestamp get previousSecretExpiresAt => $_getN(15);
  @$pb.TagNumber(16)
  set previousSecretExpiresAt($1.Timestamp value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasPreviousSecretExpiresAt() => $_has(15);
  @$pb.TagNumber(16)
  void clearPreviousSecretExpiresAt() => $_clearField(16);
  @$pb.TagNumber(16)
  $1.Timestamp ensurePreviousSecretExpiresAt() => $_ensure(15);

  /// Whether the application may use the device flow (RFC 8628).
  @$pb.TagNumber(17)
  $core.bool get deviceFlow => $_getBF(16);
  @$pb.TagNumber(17)
  set deviceFlow($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasDeviceFlow() => $_has(16);
  @$pb.TagNumber(17)
  void clearDeviceFlow() => $_clearField(17);
}

/// An application as everyone else sees it (consent screen, authorized apps).
class PublicApp extends $pb.GeneratedMessage {
  factory PublicApp({
    $core.String? id,
    $core.String? name,
    $core.String? description,
    $0.Image? icon,
    $core.String? homepageUrl,
    $core.String? privacyPolicyUrl,
    $0.UserSummary? owner,
    $1.Timestamp? createdAt,
    $core.int? userCount,
  }) {
    final result = PublicApp._();
    if (id != null) result.id = id;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (icon != null) result.icon = icon;
    if (homepageUrl != null) result.homepageUrl = homepageUrl;
    if (privacyPolicyUrl != null) result.privacyPolicyUrl = privacyPolicyUrl;
    if (owner != null) result.owner = owner;
    if (createdAt != null) result.createdAt = createdAt;
    if (userCount != null) result.userCount = userCount;
    return result;
  }

  PublicApp._();

  factory PublicApp.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublicApp()..mergeFromBuffer(data, registry);
  factory PublicApp.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublicApp()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PublicApp',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: PublicApp.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOM<$0.Image>(4, _omitFieldNames ? '' : 'icon',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'homepageUrl')
    ..aOS(6, _omitFieldNames ? '' : 'privacyPolicyUrl')
    ..aOM<$0.UserSummary>(7, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(9, _omitFieldNames ? '' : 'userCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublicApp clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublicApp copyWith(void Function(PublicApp) updates) =>
      super.copyWith((message) => updates(message as PublicApp)) as PublicApp;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PublicApp() / PublicApp.new instead')
  static PublicApp create() => PublicApp._();
  static $pb.GeneratedMessage $_createMessage() => PublicApp._();
  @$core.override
  PublicApp createEmptyInstance() => PublicApp._();
  @$core.pragma('dart2js:noInline')
  static PublicApp getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PublicApp>(PublicApp.$_createMessage);
  static PublicApp? _defaultInstance;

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
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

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
  $core.String get homepageUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set homepageUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHomepageUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearHomepageUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get privacyPolicyUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set privacyPolicyUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPrivacyPolicyUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearPrivacyPolicyUrl() => $_clearField(6);

  /// Who registered it.
  @$pb.TagNumber(7)
  $0.UserSummary get owner => $_getN(6);
  @$pb.TagNumber(7)
  set owner($0.UserSummary value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasOwner() => $_has(6);
  @$pb.TagNumber(7)
  void clearOwner() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.UserSummary ensureOwner() => $_ensure(6);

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

  @$pb.TagNumber(9)
  $core.int get userCount => $_getIZ(8);
  @$pb.TagNumber(9)
  set userCount($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasUserCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearUserCount() => $_clearField(9);
}

class CreateAppRequest extends $pb.GeneratedMessage {
  factory CreateAppRequest({
    $core.String? name,
    $core.String? description,
    $core.String? homepageUrl,
    $core.String? privacyPolicyUrl,
    $core.Iterable<$core.String>? redirectUris,
    $core.Iterable<$core.String>? scopes,
    AppClientType? clientType,
    $core.String? iconAssetId,
    $core.bool? deviceFlow,
  }) {
    final result = CreateAppRequest._();
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (homepageUrl != null) result.homepageUrl = homepageUrl;
    if (privacyPolicyUrl != null) result.privacyPolicyUrl = privacyPolicyUrl;
    if (redirectUris != null) result.redirectUris.addAll(redirectUris);
    if (scopes != null) result.scopes.addAll(scopes);
    if (clientType != null) result.clientType = clientType;
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    if (deviceFlow != null) result.deviceFlow = deviceFlow;
    return result;
  }

  CreateAppRequest._();

  factory CreateAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAppRequest()..mergeFromBuffer(data, registry);
  factory CreateAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aOS(3, _omitFieldNames ? '' : 'homepageUrl')
    ..aOS(4, _omitFieldNames ? '' : 'privacyPolicyUrl')
    ..pPS(5, _omitFieldNames ? '' : 'redirectUris')
    ..pPS(6, _omitFieldNames ? '' : 'scopes')
    ..aE<AppClientType>(7, _omitFieldNames ? '' : 'clientType',
        enumValues: AppClientType.values)
    ..aOS(8, _omitFieldNames ? '' : 'iconAssetId')
    ..aOB(9, _omitFieldNames ? '' : 'deviceFlow')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAppRequest copyWith(void Function(CreateAppRequest) updates) =>
      super.copyWith((message) => updates(message as CreateAppRequest))
          as CreateAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateAppRequest() / CreateAppRequest.new instead')
  static CreateAppRequest create() => CreateAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateAppRequest._();
  @$core.override
  CreateAppRequest createEmptyInstance() => CreateAppRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateAppRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateAppRequest>(
          CreateAppRequest.$_createMessage);
  static CreateAppRequest? _defaultInstance;

  /// 1-60 characters.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// Up to 500 characters.
  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  /// https URL, or empty.
  @$pb.TagNumber(3)
  $core.String get homepageUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set homepageUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHomepageUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearHomepageUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get privacyPolicyUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set privacyPolicyUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPrivacyPolicyUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearPrivacyPolicyUrl() => $_clearField(4);

  /// 1-10 URIs: https, http on a loopback address, or (public clients) a
  /// private-use scheme such as `com.example.app:/callback`. No fragments.
  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get redirectUris => $_getList(4);

  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get scopes => $_getList(5);

  @$pb.TagNumber(7)
  AppClientType get clientType => $_getN(6);
  @$pb.TagNumber(7)
  set clientType(AppClientType value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasClientType() => $_has(6);
  @$pb.TagNumber(7)
  void clearClientType() => $_clearField(7);

  /// An image the caller uploaded (media domain); empty for no icon.
  @$pb.TagNumber(8)
  $core.String get iconAssetId => $_getSZ(7);
  @$pb.TagNumber(8)
  set iconAssetId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasIconAssetId() => $_has(7);
  @$pb.TagNumber(8)
  void clearIconAssetId() => $_clearField(8);

  /// Let the application use the device flow, where a person approves on
  /// another device by typing a code. Off unless asked for: it is the flow
  /// phishing uses, so only CLIs and devices without a browser should have it.
  @$pb.TagNumber(9)
  $core.bool get deviceFlow => $_getBF(8);
  @$pb.TagNumber(9)
  set deviceFlow($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasDeviceFlow() => $_has(8);
  @$pb.TagNumber(9)
  void clearDeviceFlow() => $_clearField(9);
}

class CreateAppResponse extends $pb.GeneratedMessage {
  factory CreateAppResponse({
    App? app,
    $core.String? clientSecret,
  }) {
    final result = CreateAppResponse._();
    if (app != null) result.app = app;
    if (clientSecret != null) result.clientSecret = clientSecret;
    return result;
  }

  CreateAppResponse._();

  factory CreateAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAppResponse()..mergeFromBuffer(data, registry);
  factory CreateAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateAppResponse.$_createMessage)
    ..aOM<App>(1, _omitFieldNames ? '' : 'app', subBuilder: App.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'clientSecret')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAppResponse copyWith(void Function(CreateAppResponse) updates) =>
      super.copyWith((message) => updates(message as CreateAppResponse))
          as CreateAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateAppResponse() / CreateAppResponse.new instead')
  static CreateAppResponse create() => CreateAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateAppResponse._();
  @$core.override
  CreateAppResponse createEmptyInstance() => CreateAppResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateAppResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateAppResponse>(
          CreateAppResponse.$_createMessage);
  static CreateAppResponse? _defaultInstance;

  @$pb.TagNumber(1)
  App get app => $_getN(0);
  @$pb.TagNumber(1)
  set app(App value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasApp() => $_has(0);
  @$pb.TagNumber(1)
  void clearApp() => $_clearField(1);
  @$pb.TagNumber(1)
  App ensureApp() => $_ensure(0);

  /// `tkl_cs_…`; shown once. Empty for public clients.
  @$pb.TagNumber(2)
  $core.String get clientSecret => $_getSZ(1);
  @$pb.TagNumber(2)
  set clientSecret($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasClientSecret() => $_has(1);
  @$pb.TagNumber(2)
  void clearClientSecret() => $_clearField(2);
}

class UpdateAppRequest extends $pb.GeneratedMessage {
  factory UpdateAppRequest({
    $core.String? appId,
    $core.String? name,
    $core.String? description,
    $core.String? homepageUrl,
    $core.String? privacyPolicyUrl,
    $core.Iterable<$core.String>? redirectUris,
    $core.Iterable<$core.String>? scopes,
    $core.String? iconAssetId,
    $core.bool? deviceFlow,
  }) {
    final result = UpdateAppRequest._();
    if (appId != null) result.appId = appId;
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (homepageUrl != null) result.homepageUrl = homepageUrl;
    if (privacyPolicyUrl != null) result.privacyPolicyUrl = privacyPolicyUrl;
    if (redirectUris != null) result.redirectUris.addAll(redirectUris);
    if (scopes != null) result.scopes.addAll(scopes);
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    if (deviceFlow != null) result.deviceFlow = deviceFlow;
    return result;
  }

  UpdateAppRequest._();

  factory UpdateAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAppRequest()..mergeFromBuffer(data, registry);
  factory UpdateAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: UpdateAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..aOS(4, _omitFieldNames ? '' : 'homepageUrl')
    ..aOS(5, _omitFieldNames ? '' : 'privacyPolicyUrl')
    ..pPS(6, _omitFieldNames ? '' : 'redirectUris')
    ..pPS(7, _omitFieldNames ? '' : 'scopes')
    ..aOS(8, _omitFieldNames ? '' : 'iconAssetId')
    ..aOB(9, _omitFieldNames ? '' : 'deviceFlow')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAppRequest copyWith(void Function(UpdateAppRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateAppRequest))
          as UpdateAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateAppRequest() / UpdateAppRequest.new instead')
  static UpdateAppRequest create() => UpdateAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAppRequest._();
  @$core.override
  UpdateAppRequest createEmptyInstance() => UpdateAppRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAppRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateAppRequest>(
          UpdateAppRequest.$_createMessage);
  static UpdateAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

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
  $core.String get homepageUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set homepageUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasHomepageUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearHomepageUrl() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get privacyPolicyUrl => $_getSZ(4);
  @$pb.TagNumber(5)
  set privacyPolicyUrl($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPrivacyPolicyUrl() => $_has(4);
  @$pb.TagNumber(5)
  void clearPrivacyPolicyUrl() => $_clearField(5);

  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get redirectUris => $_getList(5);

  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get scopes => $_getList(6);

  /// Unset keeps the icon, empty removes it.
  @$pb.TagNumber(8)
  $core.String get iconAssetId => $_getSZ(7);
  @$pb.TagNumber(8)
  set iconAssetId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasIconAssetId() => $_has(7);
  @$pb.TagNumber(8)
  void clearIconAssetId() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.bool get deviceFlow => $_getBF(8);
  @$pb.TagNumber(9)
  set deviceFlow($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasDeviceFlow() => $_has(8);
  @$pb.TagNumber(9)
  void clearDeviceFlow() => $_clearField(9);
}

class UpdateAppResponse extends $pb.GeneratedMessage {
  factory UpdateAppResponse({
    App? app,
  }) {
    final result = UpdateAppResponse._();
    if (app != null) result.app = app;
    return result;
  }

  UpdateAppResponse._();

  factory UpdateAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAppResponse()..mergeFromBuffer(data, registry);
  factory UpdateAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: UpdateAppResponse.$_createMessage)
    ..aOM<App>(1, _omitFieldNames ? '' : 'app', subBuilder: App.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAppResponse copyWith(void Function(UpdateAppResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateAppResponse))
          as UpdateAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateAppResponse() / UpdateAppResponse.new instead')
  static UpdateAppResponse create() => UpdateAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAppResponse._();
  @$core.override
  UpdateAppResponse createEmptyInstance() => UpdateAppResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAppResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateAppResponse>(
          UpdateAppResponse.$_createMessage);
  static UpdateAppResponse? _defaultInstance;

  @$pb.TagNumber(1)
  App get app => $_getN(0);
  @$pb.TagNumber(1)
  set app(App value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasApp() => $_has(0);
  @$pb.TagNumber(1)
  void clearApp() => $_clearField(1);
  @$pb.TagNumber(1)
  App ensureApp() => $_ensure(0);
}

class GetAppRequest extends $pb.GeneratedMessage {
  factory GetAppRequest({
    $core.String? appId,
  }) {
    final result = GetAppRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  GetAppRequest._();

  factory GetAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAppRequest()..mergeFromBuffer(data, registry);
  factory GetAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAppRequest copyWith(void Function(GetAppRequest) updates) =>
      super.copyWith((message) => updates(message as GetAppRequest))
          as GetAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetAppRequest() / GetAppRequest.new instead')
  static GetAppRequest create() => GetAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetAppRequest._();
  @$core.override
  GetAppRequest createEmptyInstance() => GetAppRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAppRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetAppRequest>(
          GetAppRequest.$_createMessage);
  static GetAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class GetAppResponse extends $pb.GeneratedMessage {
  factory GetAppResponse({
    App? app,
  }) {
    final result = GetAppResponse._();
    if (app != null) result.app = app;
    return result;
  }

  GetAppResponse._();

  factory GetAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAppResponse()..mergeFromBuffer(data, registry);
  factory GetAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetAppResponse.$_createMessage)
    ..aOM<App>(1, _omitFieldNames ? '' : 'app', subBuilder: App.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAppResponse copyWith(void Function(GetAppResponse) updates) =>
      super.copyWith((message) => updates(message as GetAppResponse))
          as GetAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetAppResponse() / GetAppResponse.new instead')
  static GetAppResponse create() => GetAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetAppResponse._();
  @$core.override
  GetAppResponse createEmptyInstance() => GetAppResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAppResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetAppResponse>(
          GetAppResponse.$_createMessage);
  static GetAppResponse? _defaultInstance;

  @$pb.TagNumber(1)
  App get app => $_getN(0);
  @$pb.TagNumber(1)
  set app(App value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasApp() => $_has(0);
  @$pb.TagNumber(1)
  void clearApp() => $_clearField(1);
  @$pb.TagNumber(1)
  App ensureApp() => $_ensure(0);
}

class ListAppsRequest extends $pb.GeneratedMessage {
  factory ListAppsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListAppsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListAppsRequest._();

  factory ListAppsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAppsRequest()..mergeFromBuffer(data, registry);
  factory ListAppsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAppsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAppsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListAppsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAppsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAppsRequest copyWith(void Function(ListAppsRequest) updates) =>
      super.copyWith((message) => updates(message as ListAppsRequest))
          as ListAppsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListAppsRequest() / ListAppsRequest.new instead')
  static ListAppsRequest create() => ListAppsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAppsRequest._();
  @$core.override
  ListAppsRequest createEmptyInstance() => ListAppsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAppsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListAppsRequest>(
          ListAppsRequest.$_createMessage);
  static ListAppsRequest? _defaultInstance;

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

class ListAppsResponse extends $pb.GeneratedMessage {
  factory ListAppsResponse({
    $core.Iterable<App>? apps,
    $0.PageInfo? page,
  }) {
    final result = ListAppsResponse._();
    if (apps != null) result.apps.addAll(apps);
    if (page != null) result.page = page;
    return result;
  }

  ListAppsResponse._();

  factory ListAppsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAppsResponse()..mergeFromBuffer(data, registry);
  factory ListAppsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAppsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAppsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListAppsResponse.$_createMessage)
    ..pPM<App>(1, _omitFieldNames ? '' : 'apps',
        subBuilder: App.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAppsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAppsResponse copyWith(void Function(ListAppsResponse) updates) =>
      super.copyWith((message) => updates(message as ListAppsResponse))
          as ListAppsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListAppsResponse() / ListAppsResponse.new instead')
  static ListAppsResponse create() => ListAppsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAppsResponse._();
  @$core.override
  ListAppsResponse createEmptyInstance() => ListAppsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAppsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListAppsResponse>(
          ListAppsResponse.$_createMessage);
  static ListAppsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<App> get apps => $_getList(0);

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

class DeleteAppRequest extends $pb.GeneratedMessage {
  factory DeleteAppRequest({
    $core.String? appId,
  }) {
    final result = DeleteAppRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  DeleteAppRequest._();

  factory DeleteAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAppRequest()..mergeFromBuffer(data, registry);
  factory DeleteAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeleteAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAppRequest copyWith(void Function(DeleteAppRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteAppRequest))
          as DeleteAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteAppRequest() / DeleteAppRequest.new instead')
  static DeleteAppRequest create() => DeleteAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAppRequest._();
  @$core.override
  DeleteAppRequest createEmptyInstance() => DeleteAppRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteAppRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteAppRequest>(
          DeleteAppRequest.$_createMessage);
  static DeleteAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class DeleteAppResponse extends $pb.GeneratedMessage {
  factory DeleteAppResponse() => DeleteAppResponse._();

  DeleteAppResponse._();

  factory DeleteAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAppResponse()..mergeFromBuffer(data, registry);
  factory DeleteAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeleteAppResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAppResponse copyWith(void Function(DeleteAppResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteAppResponse))
          as DeleteAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteAppResponse() / DeleteAppResponse.new instead')
  static DeleteAppResponse create() => DeleteAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAppResponse._();
  @$core.override
  DeleteAppResponse createEmptyInstance() => DeleteAppResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteAppResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteAppResponse>(
          DeleteAppResponse.$_createMessage);
  static DeleteAppResponse? _defaultInstance;
}

class RotateClientSecretRequest extends $pb.GeneratedMessage {
  factory RotateClientSecretRequest({
    $core.String? appId,
    $core.bool? revokePrevious,
  }) {
    final result = RotateClientSecretRequest._();
    if (appId != null) result.appId = appId;
    if (revokePrevious != null) result.revokePrevious = revokePrevious;
    return result;
  }

  RotateClientSecretRequest._();

  factory RotateClientSecretRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateClientSecretRequest()..mergeFromBuffer(data, registry);
  factory RotateClientSecretRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateClientSecretRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateClientSecretRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RotateClientSecretRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..aOB(2, _omitFieldNames ? '' : 'revokePrevious')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateClientSecretRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateClientSecretRequest copyWith(
          void Function(RotateClientSecretRequest) updates) =>
      super.copyWith((message) => updates(message as RotateClientSecretRequest))
          as RotateClientSecretRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateClientSecretRequest() / RotateClientSecretRequest.new instead')
  static RotateClientSecretRequest create() => RotateClientSecretRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RotateClientSecretRequest._();
  @$core.override
  RotateClientSecretRequest createEmptyInstance() =>
      RotateClientSecretRequest._();
  @$core.pragma('dart2js:noInline')
  static RotateClientSecretRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateClientSecretRequest>(
          RotateClientSecretRequest.$_createMessage);
  static RotateClientSecretRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

  /// Stop honouring the previous secret now (it leaked).
  @$pb.TagNumber(2)
  $core.bool get revokePrevious => $_getBF(1);
  @$pb.TagNumber(2)
  set revokePrevious($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRevokePrevious() => $_has(1);
  @$pb.TagNumber(2)
  void clearRevokePrevious() => $_clearField(2);
}

class RotateClientSecretResponse extends $pb.GeneratedMessage {
  factory RotateClientSecretResponse({
    App? app,
    $core.String? clientSecret,
  }) {
    final result = RotateClientSecretResponse._();
    if (app != null) result.app = app;
    if (clientSecret != null) result.clientSecret = clientSecret;
    return result;
  }

  RotateClientSecretResponse._();

  factory RotateClientSecretResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateClientSecretResponse()..mergeFromBuffer(data, registry);
  factory RotateClientSecretResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateClientSecretResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateClientSecretResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RotateClientSecretResponse.$_createMessage)
    ..aOM<App>(1, _omitFieldNames ? '' : 'app', subBuilder: App.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'clientSecret')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateClientSecretResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateClientSecretResponse copyWith(
          void Function(RotateClientSecretResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RotateClientSecretResponse))
          as RotateClientSecretResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateClientSecretResponse() / RotateClientSecretResponse.new instead')
  static RotateClientSecretResponse create() => RotateClientSecretResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RotateClientSecretResponse._();
  @$core.override
  RotateClientSecretResponse createEmptyInstance() =>
      RotateClientSecretResponse._();
  @$core.pragma('dart2js:noInline')
  static RotateClientSecretResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateClientSecretResponse>(
          RotateClientSecretResponse.$_createMessage);
  static RotateClientSecretResponse? _defaultInstance;

  @$pb.TagNumber(1)
  App get app => $_getN(0);
  @$pb.TagNumber(1)
  set app(App value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasApp() => $_has(0);
  @$pb.TagNumber(1)
  void clearApp() => $_clearField(1);
  @$pb.TagNumber(1)
  App ensureApp() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get clientSecret => $_getSZ(1);
  @$pb.TagNumber(2)
  set clientSecret($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasClientSecret() => $_has(1);
  @$pb.TagNumber(2)
  void clearClientSecret() => $_clearField(2);
}

class ListAppUsersRequest extends $pb.GeneratedMessage {
  factory ListAppUsersRequest({
    $core.String? appId,
    $0.PageRequest? page,
  }) {
    final result = ListAppUsersRequest._();
    if (appId != null) result.appId = appId;
    if (page != null) result.page = page;
    return result;
  }

  ListAppUsersRequest._();

  factory ListAppUsersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAppUsersRequest()..mergeFromBuffer(data, registry);
  factory ListAppUsersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAppUsersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAppUsersRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListAppUsersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAppUsersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAppUsersRequest copyWith(void Function(ListAppUsersRequest) updates) =>
      super.copyWith((message) => updates(message as ListAppUsersRequest))
          as ListAppUsersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListAppUsersRequest() / ListAppUsersRequest.new instead')
  static ListAppUsersRequest create() => ListAppUsersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAppUsersRequest._();
  @$core.override
  ListAppUsersRequest createEmptyInstance() => ListAppUsersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAppUsersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAppUsersRequest>(
          ListAppUsersRequest.$_createMessage);
  static ListAppUsersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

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

/// One user's authorization of an application, as the owner sees it.
class AppUser extends $pb.GeneratedMessage {
  factory AppUser({
    $0.UserSummary? user,
    $core.Iterable<$core.String>? scopes,
    $1.Timestamp? authorizedAt,
    $1.Timestamp? lastUsedAt,
  }) {
    final result = AppUser._();
    if (user != null) result.user = user;
    if (scopes != null) result.scopes.addAll(scopes);
    if (authorizedAt != null) result.authorizedAt = authorizedAt;
    if (lastUsedAt != null) result.lastUsedAt = lastUsedAt;
    return result;
  }

  AppUser._();

  factory AppUser.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AppUser()..mergeFromBuffer(data, registry);
  factory AppUser.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AppUser()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AppUser',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: AppUser.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..pPS(2, _omitFieldNames ? '' : 'scopes')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'authorizedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'lastUsedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AppUser clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AppUser copyWith(void Function(AppUser) updates) =>
      super.copyWith((message) => updates(message as AppUser)) as AppUser;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AppUser() / AppUser.new instead')
  static AppUser create() => AppUser._();
  static $pb.GeneratedMessage $_createMessage() => AppUser._();
  @$core.override
  AppUser createEmptyInstance() => AppUser._();
  @$core.pragma('dart2js:noInline')
  static AppUser getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AppUser>(AppUser.$_createMessage);
  static AppUser? _defaultInstance;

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
  $pb.PbList<$core.String> get scopes => $_getList(1);

  @$pb.TagNumber(3)
  $1.Timestamp get authorizedAt => $_getN(2);
  @$pb.TagNumber(3)
  set authorizedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAuthorizedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearAuthorizedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureAuthorizedAt() => $_ensure(2);

  /// Last request made with a token of this authorization.
  @$pb.TagNumber(4)
  $1.Timestamp get lastUsedAt => $_getN(3);
  @$pb.TagNumber(4)
  set lastUsedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLastUsedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearLastUsedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureLastUsedAt() => $_ensure(3);
}

class ListAppUsersResponse extends $pb.GeneratedMessage {
  factory ListAppUsersResponse({
    $core.Iterable<AppUser>? users,
    $0.PageInfo? page,
  }) {
    final result = ListAppUsersResponse._();
    if (users != null) result.users.addAll(users);
    if (page != null) result.page = page;
    return result;
  }

  ListAppUsersResponse._();

  factory ListAppUsersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAppUsersResponse()..mergeFromBuffer(data, registry);
  factory ListAppUsersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAppUsersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAppUsersResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListAppUsersResponse.$_createMessage)
    ..pPM<AppUser>(1, _omitFieldNames ? '' : 'users',
        subBuilder: AppUser.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAppUsersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAppUsersResponse copyWith(void Function(ListAppUsersResponse) updates) =>
      super.copyWith((message) => updates(message as ListAppUsersResponse))
          as ListAppUsersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAppUsersResponse() / ListAppUsersResponse.new instead')
  static ListAppUsersResponse create() => ListAppUsersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAppUsersResponse._();
  @$core.override
  ListAppUsersResponse createEmptyInstance() => ListAppUsersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAppUsersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAppUsersResponse>(
          ListAppUsersResponse.$_createMessage);
  static ListAppUsersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<AppUser> get users => $_getList(0);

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

class GetPublicAppRequest extends $pb.GeneratedMessage {
  factory GetPublicAppRequest({
    $core.String? appId,
  }) {
    final result = GetPublicAppRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  GetPublicAppRequest._();

  factory GetPublicAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPublicAppRequest()..mergeFromBuffer(data, registry);
  factory GetPublicAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPublicAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPublicAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetPublicAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPublicAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPublicAppRequest copyWith(void Function(GetPublicAppRequest) updates) =>
      super.copyWith((message) => updates(message as GetPublicAppRequest))
          as GetPublicAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetPublicAppRequest() / GetPublicAppRequest.new instead')
  static GetPublicAppRequest create() => GetPublicAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPublicAppRequest._();
  @$core.override
  GetPublicAppRequest createEmptyInstance() => GetPublicAppRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPublicAppRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPublicAppRequest>(
          GetPublicAppRequest.$_createMessage);
  static GetPublicAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class GetPublicAppResponse extends $pb.GeneratedMessage {
  factory GetPublicAppResponse({
    PublicApp? app,
  }) {
    final result = GetPublicAppResponse._();
    if (app != null) result.app = app;
    return result;
  }

  GetPublicAppResponse._();

  factory GetPublicAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPublicAppResponse()..mergeFromBuffer(data, registry);
  factory GetPublicAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPublicAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPublicAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetPublicAppResponse.$_createMessage)
    ..aOM<PublicApp>(1, _omitFieldNames ? '' : 'app',
        subBuilder: PublicApp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPublicAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPublicAppResponse copyWith(void Function(GetPublicAppResponse) updates) =>
      super.copyWith((message) => updates(message as GetPublicAppResponse))
          as GetPublicAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPublicAppResponse() / GetPublicAppResponse.new instead')
  static GetPublicAppResponse create() => GetPublicAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPublicAppResponse._();
  @$core.override
  GetPublicAppResponse createEmptyInstance() => GetPublicAppResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPublicAppResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPublicAppResponse>(
          GetPublicAppResponse.$_createMessage);
  static GetPublicAppResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PublicApp get app => $_getN(0);
  @$pb.TagNumber(1)
  set app(PublicApp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasApp() => $_has(0);
  @$pb.TagNumber(1)
  void clearApp() => $_clearField(1);
  @$pb.TagNumber(1)
  PublicApp ensureApp() => $_ensure(0);
}

/// The query parameters of an OAuth authorization request, as received.
class AuthorizationRequest extends $pb.GeneratedMessage {
  factory AuthorizationRequest({
    $core.String? clientId,
    $core.String? redirectUri,
    $core.String? responseType,
    $core.String? scope,
    $core.String? state,
    $core.String? codeChallenge,
    $core.String? codeChallengeMethod,
  }) {
    final result = AuthorizationRequest._();
    if (clientId != null) result.clientId = clientId;
    if (redirectUri != null) result.redirectUri = redirectUri;
    if (responseType != null) result.responseType = responseType;
    if (scope != null) result.scope = scope;
    if (state != null) result.state = state;
    if (codeChallenge != null) result.codeChallenge = codeChallenge;
    if (codeChallengeMethod != null)
      result.codeChallengeMethod = codeChallengeMethod;
    return result;
  }

  AuthorizationRequest._();

  factory AuthorizationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthorizationRequest()..mergeFromBuffer(data, registry);
  factory AuthorizationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthorizationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AuthorizationRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: AuthorizationRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'clientId')
    ..aOS(2, _omitFieldNames ? '' : 'redirectUri')
    ..aOS(3, _omitFieldNames ? '' : 'responseType')
    ..aOS(4, _omitFieldNames ? '' : 'scope')
    ..aOS(5, _omitFieldNames ? '' : 'state')
    ..aOS(6, _omitFieldNames ? '' : 'codeChallenge')
    ..aOS(7, _omitFieldNames ? '' : 'codeChallengeMethod')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthorizationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthorizationRequest copyWith(void Function(AuthorizationRequest) updates) =>
      super.copyWith((message) => updates(message as AuthorizationRequest))
          as AuthorizationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AuthorizationRequest() / AuthorizationRequest.new instead')
  static AuthorizationRequest create() => AuthorizationRequest._();
  static $pb.GeneratedMessage $_createMessage() => AuthorizationRequest._();
  @$core.override
  AuthorizationRequest createEmptyInstance() => AuthorizationRequest._();
  @$core.pragma('dart2js:noInline')
  static AuthorizationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AuthorizationRequest>(
          AuthorizationRequest.$_createMessage);
  static AuthorizationRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get clientId => $_getSZ(0);
  @$pb.TagNumber(1)
  set clientId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClientId() => $_has(0);
  @$pb.TagNumber(1)
  void clearClientId() => $_clearField(1);

  /// May be empty when the application registered exactly one.
  @$pb.TagNumber(2)
  $core.String get redirectUri => $_getSZ(1);
  @$pb.TagNumber(2)
  set redirectUri($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRedirectUri() => $_has(1);
  @$pb.TagNumber(2)
  void clearRedirectUri() => $_clearField(2);

  /// Must be `code`.
  @$pb.TagNumber(3)
  $core.String get responseType => $_getSZ(2);
  @$pb.TagNumber(3)
  set responseType($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasResponseType() => $_has(2);
  @$pb.TagNumber(3)
  void clearResponseType() => $_clearField(3);

  /// Space separated; empty asks for everything the application registered.
  @$pb.TagNumber(4)
  $core.String get scope => $_getSZ(3);
  @$pb.TagNumber(4)
  set scope($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasScope() => $_has(3);
  @$pb.TagNumber(4)
  void clearScope() => $_clearField(4);

  /// Opaque value handed back to the application.
  @$pb.TagNumber(5)
  $core.String get state => $_getSZ(4);
  @$pb.TagNumber(5)
  set state($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasState() => $_has(4);
  @$pb.TagNumber(5)
  void clearState() => $_clearField(5);

  /// PKCE (RFC 7636): base64url(SHA-256(verifier)), 43 characters.
  @$pb.TagNumber(6)
  $core.String get codeChallenge => $_getSZ(5);
  @$pb.TagNumber(6)
  set codeChallenge($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCodeChallenge() => $_has(5);
  @$pb.TagNumber(6)
  void clearCodeChallenge() => $_clearField(6);

  /// Must be `S256`.
  @$pb.TagNumber(7)
  $core.String get codeChallengeMethod => $_getSZ(6);
  @$pb.TagNumber(7)
  set codeChallengeMethod($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCodeChallengeMethod() => $_has(6);
  @$pb.TagNumber(7)
  void clearCodeChallengeMethod() => $_clearField(7);
}

/// What the consent screen shows.
class Consent extends $pb.GeneratedMessage {
  factory Consent({
    PublicApp? app,
    $core.Iterable<ScopeInfo>? scopes,
    $core.bool? alreadyGranted,
    $core.String? redirectHost,
  }) {
    final result = Consent._();
    if (app != null) result.app = app;
    if (scopes != null) result.scopes.addAll(scopes);
    if (alreadyGranted != null) result.alreadyGranted = alreadyGranted;
    if (redirectHost != null) result.redirectHost = redirectHost;
    return result;
  }

  Consent._();

  factory Consent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Consent()..mergeFromBuffer(data, registry);
  factory Consent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Consent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Consent',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: Consent.$_createMessage)
    ..aOM<PublicApp>(1, _omitFieldNames ? '' : 'app',
        subBuilder: PublicApp.$_createMessage)
    ..pPM<ScopeInfo>(2, _omitFieldNames ? '' : 'scopes',
        subBuilder: ScopeInfo.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'alreadyGranted')
    ..aOS(4, _omitFieldNames ? '' : 'redirectHost')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Consent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Consent copyWith(void Function(Consent) updates) =>
      super.copyWith((message) => updates(message as Consent)) as Consent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Consent() / Consent.new instead')
  static Consent create() => Consent._();
  static $pb.GeneratedMessage $_createMessage() => Consent._();
  @$core.override
  Consent createEmptyInstance() => Consent._();
  @$core.pragma('dart2js:noInline')
  static Consent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Consent>(Consent.$_createMessage);
  static Consent? _defaultInstance;

  /// Who is asking.
  @$pb.TagNumber(1)
  PublicApp get app => $_getN(0);
  @$pb.TagNumber(1)
  set app(PublicApp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasApp() => $_has(0);
  @$pb.TagNumber(1)
  void clearApp() => $_clearField(1);
  @$pb.TagNumber(1)
  PublicApp ensureApp() => $_ensure(0);

  /// What it asks for, in order of sensitivity.
  @$pb.TagNumber(2)
  $pb.PbList<ScopeInfo> get scopes => $_getList(1);

  /// The user already gave this application all of it: the screen may say
  /// so (it still has to ask).
  @$pb.TagNumber(3)
  $core.bool get alreadyGranted => $_getBF(2);
  @$pb.TagNumber(3)
  set alreadyGranted($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAlreadyGranted() => $_has(2);
  @$pb.TagNumber(3)
  void clearAlreadyGranted() => $_clearField(3);

  /// Where the browser goes afterwards (host of the redirect URI), so the
  /// user sees where the code is sent.
  @$pb.TagNumber(4)
  $core.String get redirectHost => $_getSZ(3);
  @$pb.TagNumber(4)
  set redirectHost($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRedirectHost() => $_has(3);
  @$pb.TagNumber(4)
  void clearRedirectHost() => $_clearField(4);
}

class GetConsentRequest extends $pb.GeneratedMessage {
  factory GetConsentRequest({
    AuthorizationRequest? request,
  }) {
    final result = GetConsentRequest._();
    if (request != null) result.request = request;
    return result;
  }

  GetConsentRequest._();

  factory GetConsentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetConsentRequest()..mergeFromBuffer(data, registry);
  factory GetConsentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetConsentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetConsentRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetConsentRequest.$_createMessage)
    ..aOM<AuthorizationRequest>(1, _omitFieldNames ? '' : 'request',
        subBuilder: AuthorizationRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetConsentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetConsentRequest copyWith(void Function(GetConsentRequest) updates) =>
      super.copyWith((message) => updates(message as GetConsentRequest))
          as GetConsentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetConsentRequest() / GetConsentRequest.new instead')
  static GetConsentRequest create() => GetConsentRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetConsentRequest._();
  @$core.override
  GetConsentRequest createEmptyInstance() => GetConsentRequest._();
  @$core.pragma('dart2js:noInline')
  static GetConsentRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetConsentRequest>(
          GetConsentRequest.$_createMessage);
  static GetConsentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AuthorizationRequest get request => $_getN(0);
  @$pb.TagNumber(1)
  set request(AuthorizationRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRequest() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequest() => $_clearField(1);
  @$pb.TagNumber(1)
  AuthorizationRequest ensureRequest() => $_ensure(0);
}

enum GetConsentResponse_Result { consent, redirectUrl, notSet }

class GetConsentResponse extends $pb.GeneratedMessage {
  factory GetConsentResponse({
    Consent? consent,
    $core.String? redirectUrl,
  }) {
    final result = GetConsentResponse._();
    if (consent != null) result.consent = consent;
    if (redirectUrl != null) result.redirectUrl = redirectUrl;
    return result;
  }

  GetConsentResponse._();

  factory GetConsentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetConsentResponse()..mergeFromBuffer(data, registry);
  factory GetConsentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetConsentResponse()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, GetConsentResponse_Result>
      _GetConsentResponse_ResultByTag = {
    1: GetConsentResponse_Result.consent,
    2: GetConsentResponse_Result.redirectUrl,
    0: GetConsentResponse_Result.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetConsentResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetConsentResponse.$_createMessage)
    ..oo(0, [1, 2])
    ..aOM<Consent>(1, _omitFieldNames ? '' : 'consent',
        subBuilder: Consent.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'redirectUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetConsentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetConsentResponse copyWith(void Function(GetConsentResponse) updates) =>
      super.copyWith((message) => updates(message as GetConsentResponse))
          as GetConsentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetConsentResponse() / GetConsentResponse.new instead')
  static GetConsentResponse create() => GetConsentResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetConsentResponse._();
  @$core.override
  GetConsentResponse createEmptyInstance() => GetConsentResponse._();
  @$core.pragma('dart2js:noInline')
  static GetConsentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetConsentResponse>(
          GetConsentResponse.$_createMessage);
  static GetConsentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  GetConsentResponse_Result whichResult() =>
      _GetConsentResponse_ResultByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearResult() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  Consent get consent => $_getN(0);
  @$pb.TagNumber(1)
  set consent(Consent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConsent() => $_has(0);
  @$pb.TagNumber(1)
  void clearConsent() => $_clearField(1);
  @$pb.TagNumber(1)
  Consent ensureConsent() => $_ensure(0);

  /// Send the browser here: the request cannot be granted and the
  /// application is told why.
  @$pb.TagNumber(2)
  $core.String get redirectUrl => $_getSZ(1);
  @$pb.TagNumber(2)
  set redirectUrl($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRedirectUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearRedirectUrl() => $_clearField(2);
}

class ApproveAuthorizationRequest extends $pb.GeneratedMessage {
  factory ApproveAuthorizationRequest({
    AuthorizationRequest? request,
  }) {
    final result = ApproveAuthorizationRequest._();
    if (request != null) result.request = request;
    return result;
  }

  ApproveAuthorizationRequest._();

  factory ApproveAuthorizationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveAuthorizationRequest()..mergeFromBuffer(data, registry);
  factory ApproveAuthorizationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveAuthorizationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveAuthorizationRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ApproveAuthorizationRequest.$_createMessage)
    ..aOM<AuthorizationRequest>(1, _omitFieldNames ? '' : 'request',
        subBuilder: AuthorizationRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveAuthorizationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveAuthorizationRequest copyWith(
          void Function(ApproveAuthorizationRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ApproveAuthorizationRequest))
          as ApproveAuthorizationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveAuthorizationRequest() / ApproveAuthorizationRequest.new instead')
  static ApproveAuthorizationRequest create() =>
      ApproveAuthorizationRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ApproveAuthorizationRequest._();
  @$core.override
  ApproveAuthorizationRequest createEmptyInstance() =>
      ApproveAuthorizationRequest._();
  @$core.pragma('dart2js:noInline')
  static ApproveAuthorizationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveAuthorizationRequest>(
          ApproveAuthorizationRequest.$_createMessage);
  static ApproveAuthorizationRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AuthorizationRequest get request => $_getN(0);
  @$pb.TagNumber(1)
  set request(AuthorizationRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRequest() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequest() => $_clearField(1);
  @$pb.TagNumber(1)
  AuthorizationRequest ensureRequest() => $_ensure(0);
}

class ApproveAuthorizationResponse extends $pb.GeneratedMessage {
  factory ApproveAuthorizationResponse({
    $core.String? redirectUrl,
  }) {
    final result = ApproveAuthorizationResponse._();
    if (redirectUrl != null) result.redirectUrl = redirectUrl;
    return result;
  }

  ApproveAuthorizationResponse._();

  factory ApproveAuthorizationResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveAuthorizationResponse()..mergeFromBuffer(data, registry);
  factory ApproveAuthorizationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveAuthorizationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveAuthorizationResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ApproveAuthorizationResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'redirectUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveAuthorizationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveAuthorizationResponse copyWith(
          void Function(ApproveAuthorizationResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ApproveAuthorizationResponse))
          as ApproveAuthorizationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveAuthorizationResponse() / ApproveAuthorizationResponse.new instead')
  static ApproveAuthorizationResponse create() =>
      ApproveAuthorizationResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ApproveAuthorizationResponse._();
  @$core.override
  ApproveAuthorizationResponse createEmptyInstance() =>
      ApproveAuthorizationResponse._();
  @$core.pragma('dart2js:noInline')
  static ApproveAuthorizationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveAuthorizationResponse>(
          ApproveAuthorizationResponse.$_createMessage);
  static ApproveAuthorizationResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get redirectUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set redirectUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRedirectUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearRedirectUrl() => $_clearField(1);
}

class DenyAuthorizationRequest extends $pb.GeneratedMessage {
  factory DenyAuthorizationRequest({
    AuthorizationRequest? request,
  }) {
    final result = DenyAuthorizationRequest._();
    if (request != null) result.request = request;
    return result;
  }

  DenyAuthorizationRequest._();

  factory DenyAuthorizationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DenyAuthorizationRequest()..mergeFromBuffer(data, registry);
  factory DenyAuthorizationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DenyAuthorizationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DenyAuthorizationRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DenyAuthorizationRequest.$_createMessage)
    ..aOM<AuthorizationRequest>(1, _omitFieldNames ? '' : 'request',
        subBuilder: AuthorizationRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DenyAuthorizationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DenyAuthorizationRequest copyWith(
          void Function(DenyAuthorizationRequest) updates) =>
      super.copyWith((message) => updates(message as DenyAuthorizationRequest))
          as DenyAuthorizationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DenyAuthorizationRequest() / DenyAuthorizationRequest.new instead')
  static DenyAuthorizationRequest create() => DenyAuthorizationRequest._();
  static $pb.GeneratedMessage $_createMessage() => DenyAuthorizationRequest._();
  @$core.override
  DenyAuthorizationRequest createEmptyInstance() =>
      DenyAuthorizationRequest._();
  @$core.pragma('dart2js:noInline')
  static DenyAuthorizationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DenyAuthorizationRequest>(
          DenyAuthorizationRequest.$_createMessage);
  static DenyAuthorizationRequest? _defaultInstance;

  @$pb.TagNumber(1)
  AuthorizationRequest get request => $_getN(0);
  @$pb.TagNumber(1)
  set request(AuthorizationRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRequest() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequest() => $_clearField(1);
  @$pb.TagNumber(1)
  AuthorizationRequest ensureRequest() => $_ensure(0);
}

class DenyAuthorizationResponse extends $pb.GeneratedMessage {
  factory DenyAuthorizationResponse({
    $core.String? redirectUrl,
  }) {
    final result = DenyAuthorizationResponse._();
    if (redirectUrl != null) result.redirectUrl = redirectUrl;
    return result;
  }

  DenyAuthorizationResponse._();

  factory DenyAuthorizationResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DenyAuthorizationResponse()..mergeFromBuffer(data, registry);
  factory DenyAuthorizationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DenyAuthorizationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DenyAuthorizationResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DenyAuthorizationResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'redirectUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DenyAuthorizationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DenyAuthorizationResponse copyWith(
          void Function(DenyAuthorizationResponse) updates) =>
      super.copyWith((message) => updates(message as DenyAuthorizationResponse))
          as DenyAuthorizationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DenyAuthorizationResponse() / DenyAuthorizationResponse.new instead')
  static DenyAuthorizationResponse create() => DenyAuthorizationResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DenyAuthorizationResponse._();
  @$core.override
  DenyAuthorizationResponse createEmptyInstance() =>
      DenyAuthorizationResponse._();
  @$core.pragma('dart2js:noInline')
  static DenyAuthorizationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DenyAuthorizationResponse>(
          DenyAuthorizationResponse.$_createMessage);
  static DenyAuthorizationResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get redirectUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set redirectUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRedirectUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearRedirectUrl() => $_clearField(1);
}

class GetDeviceConsentRequest extends $pb.GeneratedMessage {
  factory GetDeviceConsentRequest({
    $core.String? userCode,
  }) {
    final result = GetDeviceConsentRequest._();
    if (userCode != null) result.userCode = userCode;
    return result;
  }

  GetDeviceConsentRequest._();

  factory GetDeviceConsentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeviceConsentRequest()..mergeFromBuffer(data, registry);
  factory GetDeviceConsentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeviceConsentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDeviceConsentRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetDeviceConsentRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userCode')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeviceConsentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeviceConsentRequest copyWith(
          void Function(GetDeviceConsentRequest) updates) =>
      super.copyWith((message) => updates(message as GetDeviceConsentRequest))
          as GetDeviceConsentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetDeviceConsentRequest() / GetDeviceConsentRequest.new instead')
  static GetDeviceConsentRequest create() => GetDeviceConsentRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDeviceConsentRequest._();
  @$core.override
  GetDeviceConsentRequest createEmptyInstance() => GetDeviceConsentRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDeviceConsentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDeviceConsentRequest>(
          GetDeviceConsentRequest.$_createMessage);
  static GetDeviceConsentRequest? _defaultInstance;

  /// As shown by the device, with or without the dash, any case.
  @$pb.TagNumber(1)
  $core.String get userCode => $_getSZ(0);
  @$pb.TagNumber(1)
  set userCode($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserCode() => $_clearField(1);
}

class GetDeviceConsentResponse extends $pb.GeneratedMessage {
  factory GetDeviceConsentResponse({
    Consent? consent,
  }) {
    final result = GetDeviceConsentResponse._();
    if (consent != null) result.consent = consent;
    return result;
  }

  GetDeviceConsentResponse._();

  factory GetDeviceConsentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeviceConsentResponse()..mergeFromBuffer(data, registry);
  factory GetDeviceConsentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeviceConsentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDeviceConsentResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetDeviceConsentResponse.$_createMessage)
    ..aOM<Consent>(1, _omitFieldNames ? '' : 'consent',
        subBuilder: Consent.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeviceConsentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeviceConsentResponse copyWith(
          void Function(GetDeviceConsentResponse) updates) =>
      super.copyWith((message) => updates(message as GetDeviceConsentResponse))
          as GetDeviceConsentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetDeviceConsentResponse() / GetDeviceConsentResponse.new instead')
  static GetDeviceConsentResponse create() => GetDeviceConsentResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDeviceConsentResponse._();
  @$core.override
  GetDeviceConsentResponse createEmptyInstance() =>
      GetDeviceConsentResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDeviceConsentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDeviceConsentResponse>(
          GetDeviceConsentResponse.$_createMessage);
  static GetDeviceConsentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Consent get consent => $_getN(0);
  @$pb.TagNumber(1)
  set consent(Consent value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasConsent() => $_has(0);
  @$pb.TagNumber(1)
  void clearConsent() => $_clearField(1);
  @$pb.TagNumber(1)
  Consent ensureConsent() => $_ensure(0);
}

class ApproveDeviceRequest extends $pb.GeneratedMessage {
  factory ApproveDeviceRequest({
    $core.String? userCode,
  }) {
    final result = ApproveDeviceRequest._();
    if (userCode != null) result.userCode = userCode;
    return result;
  }

  ApproveDeviceRequest._();

  factory ApproveDeviceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveDeviceRequest()..mergeFromBuffer(data, registry);
  factory ApproveDeviceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveDeviceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveDeviceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ApproveDeviceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userCode')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveDeviceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveDeviceRequest copyWith(void Function(ApproveDeviceRequest) updates) =>
      super.copyWith((message) => updates(message as ApproveDeviceRequest))
          as ApproveDeviceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveDeviceRequest() / ApproveDeviceRequest.new instead')
  static ApproveDeviceRequest create() => ApproveDeviceRequest._();
  static $pb.GeneratedMessage $_createMessage() => ApproveDeviceRequest._();
  @$core.override
  ApproveDeviceRequest createEmptyInstance() => ApproveDeviceRequest._();
  @$core.pragma('dart2js:noInline')
  static ApproveDeviceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveDeviceRequest>(
          ApproveDeviceRequest.$_createMessage);
  static ApproveDeviceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userCode => $_getSZ(0);
  @$pb.TagNumber(1)
  set userCode($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserCode() => $_clearField(1);
}

class ApproveDeviceResponse extends $pb.GeneratedMessage {
  factory ApproveDeviceResponse() => ApproveDeviceResponse._();

  ApproveDeviceResponse._();

  factory ApproveDeviceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveDeviceResponse()..mergeFromBuffer(data, registry);
  factory ApproveDeviceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApproveDeviceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApproveDeviceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ApproveDeviceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveDeviceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApproveDeviceResponse copyWith(
          void Function(ApproveDeviceResponse) updates) =>
      super.copyWith((message) => updates(message as ApproveDeviceResponse))
          as ApproveDeviceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApproveDeviceResponse() / ApproveDeviceResponse.new instead')
  static ApproveDeviceResponse create() => ApproveDeviceResponse._();
  static $pb.GeneratedMessage $_createMessage() => ApproveDeviceResponse._();
  @$core.override
  ApproveDeviceResponse createEmptyInstance() => ApproveDeviceResponse._();
  @$core.pragma('dart2js:noInline')
  static ApproveDeviceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApproveDeviceResponse>(
          ApproveDeviceResponse.$_createMessage);
  static ApproveDeviceResponse? _defaultInstance;
}

class DenyDeviceRequest extends $pb.GeneratedMessage {
  factory DenyDeviceRequest({
    $core.String? userCode,
  }) {
    final result = DenyDeviceRequest._();
    if (userCode != null) result.userCode = userCode;
    return result;
  }

  DenyDeviceRequest._();

  factory DenyDeviceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DenyDeviceRequest()..mergeFromBuffer(data, registry);
  factory DenyDeviceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DenyDeviceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DenyDeviceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DenyDeviceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userCode')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DenyDeviceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DenyDeviceRequest copyWith(void Function(DenyDeviceRequest) updates) =>
      super.copyWith((message) => updates(message as DenyDeviceRequest))
          as DenyDeviceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DenyDeviceRequest() / DenyDeviceRequest.new instead')
  static DenyDeviceRequest create() => DenyDeviceRequest._();
  static $pb.GeneratedMessage $_createMessage() => DenyDeviceRequest._();
  @$core.override
  DenyDeviceRequest createEmptyInstance() => DenyDeviceRequest._();
  @$core.pragma('dart2js:noInline')
  static DenyDeviceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DenyDeviceRequest>(
          DenyDeviceRequest.$_createMessage);
  static DenyDeviceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userCode => $_getSZ(0);
  @$pb.TagNumber(1)
  set userCode($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserCode() => $_clearField(1);
}

class DenyDeviceResponse extends $pb.GeneratedMessage {
  factory DenyDeviceResponse() => DenyDeviceResponse._();

  DenyDeviceResponse._();

  factory DenyDeviceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DenyDeviceResponse()..mergeFromBuffer(data, registry);
  factory DenyDeviceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DenyDeviceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DenyDeviceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DenyDeviceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DenyDeviceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DenyDeviceResponse copyWith(void Function(DenyDeviceResponse) updates) =>
      super.copyWith((message) => updates(message as DenyDeviceResponse))
          as DenyDeviceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DenyDeviceResponse() / DenyDeviceResponse.new instead')
  static DenyDeviceResponse create() => DenyDeviceResponse._();
  static $pb.GeneratedMessage $_createMessage() => DenyDeviceResponse._();
  @$core.override
  DenyDeviceResponse createEmptyInstance() => DenyDeviceResponse._();
  @$core.pragma('dart2js:noInline')
  static DenyDeviceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DenyDeviceResponse>(
          DenyDeviceResponse.$_createMessage);
  static DenyDeviceResponse? _defaultInstance;
}

class ListAuthorizedAppsRequest extends $pb.GeneratedMessage {
  factory ListAuthorizedAppsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListAuthorizedAppsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListAuthorizedAppsRequest._();

  factory ListAuthorizedAppsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuthorizedAppsRequest()..mergeFromBuffer(data, registry);
  factory ListAuthorizedAppsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuthorizedAppsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAuthorizedAppsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListAuthorizedAppsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuthorizedAppsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuthorizedAppsRequest copyWith(
          void Function(ListAuthorizedAppsRequest) updates) =>
      super.copyWith((message) => updates(message as ListAuthorizedAppsRequest))
          as ListAuthorizedAppsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAuthorizedAppsRequest() / ListAuthorizedAppsRequest.new instead')
  static ListAuthorizedAppsRequest create() => ListAuthorizedAppsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAuthorizedAppsRequest._();
  @$core.override
  ListAuthorizedAppsRequest createEmptyInstance() =>
      ListAuthorizedAppsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAuthorizedAppsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAuthorizedAppsRequest>(
          ListAuthorizedAppsRequest.$_createMessage);
  static ListAuthorizedAppsRequest? _defaultInstance;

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

class AuthorizedApp extends $pb.GeneratedMessage {
  factory AuthorizedApp({
    PublicApp? app,
    $core.Iterable<ScopeInfo>? scopes,
    $1.Timestamp? authorizedAt,
    $1.Timestamp? lastUsedAt,
  }) {
    final result = AuthorizedApp._();
    if (app != null) result.app = app;
    if (scopes != null) result.scopes.addAll(scopes);
    if (authorizedAt != null) result.authorizedAt = authorizedAt;
    if (lastUsedAt != null) result.lastUsedAt = lastUsedAt;
    return result;
  }

  AuthorizedApp._();

  factory AuthorizedApp.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthorizedApp()..mergeFromBuffer(data, registry);
  factory AuthorizedApp.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuthorizedApp()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AuthorizedApp',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: AuthorizedApp.$_createMessage)
    ..aOM<PublicApp>(1, _omitFieldNames ? '' : 'app',
        subBuilder: PublicApp.$_createMessage)
    ..pPM<ScopeInfo>(2, _omitFieldNames ? '' : 'scopes',
        subBuilder: ScopeInfo.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'authorizedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'lastUsedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthorizedApp clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuthorizedApp copyWith(void Function(AuthorizedApp) updates) =>
      super.copyWith((message) => updates(message as AuthorizedApp))
          as AuthorizedApp;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AuthorizedApp() / AuthorizedApp.new instead')
  static AuthorizedApp create() => AuthorizedApp._();
  static $pb.GeneratedMessage $_createMessage() => AuthorizedApp._();
  @$core.override
  AuthorizedApp createEmptyInstance() => AuthorizedApp._();
  @$core.pragma('dart2js:noInline')
  static AuthorizedApp getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AuthorizedApp>(
          AuthorizedApp.$_createMessage);
  static AuthorizedApp? _defaultInstance;

  @$pb.TagNumber(1)
  PublicApp get app => $_getN(0);
  @$pb.TagNumber(1)
  set app(PublicApp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasApp() => $_has(0);
  @$pb.TagNumber(1)
  void clearApp() => $_clearField(1);
  @$pb.TagNumber(1)
  PublicApp ensureApp() => $_ensure(0);

  @$pb.TagNumber(2)
  $pb.PbList<ScopeInfo> get scopes => $_getList(1);

  @$pb.TagNumber(3)
  $1.Timestamp get authorizedAt => $_getN(2);
  @$pb.TagNumber(3)
  set authorizedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAuthorizedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearAuthorizedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureAuthorizedAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get lastUsedAt => $_getN(3);
  @$pb.TagNumber(4)
  set lastUsedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLastUsedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearLastUsedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureLastUsedAt() => $_ensure(3);
}

class ListAuthorizedAppsResponse extends $pb.GeneratedMessage {
  factory ListAuthorizedAppsResponse({
    $core.Iterable<AuthorizedApp>? apps,
    $0.PageInfo? page,
  }) {
    final result = ListAuthorizedAppsResponse._();
    if (apps != null) result.apps.addAll(apps);
    if (page != null) result.page = page;
    return result;
  }

  ListAuthorizedAppsResponse._();

  factory ListAuthorizedAppsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuthorizedAppsResponse()..mergeFromBuffer(data, registry);
  factory ListAuthorizedAppsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuthorizedAppsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAuthorizedAppsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListAuthorizedAppsResponse.$_createMessage)
    ..pPM<AuthorizedApp>(1, _omitFieldNames ? '' : 'apps',
        subBuilder: AuthorizedApp.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuthorizedAppsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuthorizedAppsResponse copyWith(
          void Function(ListAuthorizedAppsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListAuthorizedAppsResponse))
          as ListAuthorizedAppsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAuthorizedAppsResponse() / ListAuthorizedAppsResponse.new instead')
  static ListAuthorizedAppsResponse create() => ListAuthorizedAppsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAuthorizedAppsResponse._();
  @$core.override
  ListAuthorizedAppsResponse createEmptyInstance() =>
      ListAuthorizedAppsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAuthorizedAppsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAuthorizedAppsResponse>(
          ListAuthorizedAppsResponse.$_createMessage);
  static ListAuthorizedAppsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<AuthorizedApp> get apps => $_getList(0);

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

class RevokeAuthorizedAppRequest extends $pb.GeneratedMessage {
  factory RevokeAuthorizedAppRequest({
    $core.String? appId,
  }) {
    final result = RevokeAuthorizedAppRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  RevokeAuthorizedAppRequest._();

  factory RevokeAuthorizedAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeAuthorizedAppRequest()..mergeFromBuffer(data, registry);
  factory RevokeAuthorizedAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeAuthorizedAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeAuthorizedAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RevokeAuthorizedAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeAuthorizedAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeAuthorizedAppRequest copyWith(
          void Function(RevokeAuthorizedAppRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RevokeAuthorizedAppRequest))
          as RevokeAuthorizedAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeAuthorizedAppRequest() / RevokeAuthorizedAppRequest.new instead')
  static RevokeAuthorizedAppRequest create() => RevokeAuthorizedAppRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RevokeAuthorizedAppRequest._();
  @$core.override
  RevokeAuthorizedAppRequest createEmptyInstance() =>
      RevokeAuthorizedAppRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeAuthorizedAppRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeAuthorizedAppRequest>(
          RevokeAuthorizedAppRequest.$_createMessage);
  static RevokeAuthorizedAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class RevokeAuthorizedAppResponse extends $pb.GeneratedMessage {
  factory RevokeAuthorizedAppResponse() => RevokeAuthorizedAppResponse._();

  RevokeAuthorizedAppResponse._();

  factory RevokeAuthorizedAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeAuthorizedAppResponse()..mergeFromBuffer(data, registry);
  factory RevokeAuthorizedAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeAuthorizedAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeAuthorizedAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RevokeAuthorizedAppResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeAuthorizedAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeAuthorizedAppResponse copyWith(
          void Function(RevokeAuthorizedAppResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RevokeAuthorizedAppResponse))
          as RevokeAuthorizedAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeAuthorizedAppResponse() / RevokeAuthorizedAppResponse.new instead')
  static RevokeAuthorizedAppResponse create() =>
      RevokeAuthorizedAppResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RevokeAuthorizedAppResponse._();
  @$core.override
  RevokeAuthorizedAppResponse createEmptyInstance() =>
      RevokeAuthorizedAppResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeAuthorizedAppResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeAuthorizedAppResponse>(
          RevokeAuthorizedAppResponse.$_createMessage);
  static RevokeAuthorizedAppResponse? _defaultInstance;
}

/// An open offer to hand a bot over.
class BotTransfer extends $pb.GeneratedMessage {
  factory BotTransfer({
    $core.String? id,
    $0.UserSummary? bot,
    $0.UserSummary? from,
    $0.UserSummary? to,
    $1.Timestamp? createdAt,
    $1.Timestamp? expiresAt,
  }) {
    final result = BotTransfer._();
    if (id != null) result.id = id;
    if (bot != null) result.bot = bot;
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (createdAt != null) result.createdAt = createdAt;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  BotTransfer._();

  factory BotTransfer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BotTransfer()..mergeFromBuffer(data, registry);
  factory BotTransfer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BotTransfer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BotTransfer',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: BotTransfer.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'bot',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'from',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'to',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BotTransfer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BotTransfer copyWith(void Function(BotTransfer) updates) =>
      super.copyWith((message) => updates(message as BotTransfer))
          as BotTransfer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BotTransfer() / BotTransfer.new instead')
  static BotTransfer create() => BotTransfer._();
  static $pb.GeneratedMessage $_createMessage() => BotTransfer._();
  @$core.override
  BotTransfer createEmptyInstance() => BotTransfer._();
  @$core.pragma('dart2js:noInline')
  static BotTransfer getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BotTransfer>(
          BotTransfer.$_createMessage);
  static BotTransfer? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The bot as it is now.
  @$pb.TagNumber(2)
  $0.UserSummary get bot => $_getN(1);
  @$pb.TagNumber(2)
  set bot($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBot() => $_has(1);
  @$pb.TagNumber(2)
  void clearBot() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureBot() => $_ensure(1);

  /// Who offers it (its owner).
  @$pb.TagNumber(3)
  $0.UserSummary get from => $_getN(2);
  @$pb.TagNumber(3)
  set from($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasFrom() => $_has(2);
  @$pb.TagNumber(3)
  void clearFrom() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureFrom() => $_ensure(2);

  /// Who is to take it.
  @$pb.TagNumber(4)
  $0.UserSummary get to => $_getN(3);
  @$pb.TagNumber(4)
  set to($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasTo() => $_has(3);
  @$pb.TagNumber(4)
  void clearTo() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureTo() => $_ensure(3);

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
  $1.Timestamp get expiresAt => $_getN(5);
  @$pb.TagNumber(6)
  set expiresAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasExpiresAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearExpiresAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureExpiresAt() => $_ensure(5);
}

class OfferBotTransferRequest extends $pb.GeneratedMessage {
  factory OfferBotTransferRequest({
    $core.String? botId,
    $core.String? userId,
  }) {
    final result = OfferBotTransferRequest._();
    if (botId != null) result.botId = botId;
    if (userId != null) result.userId = userId;
    return result;
  }

  OfferBotTransferRequest._();

  factory OfferBotTransferRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OfferBotTransferRequest()..mergeFromBuffer(data, registry);
  factory OfferBotTransferRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OfferBotTransferRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OfferBotTransferRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: OfferBotTransferRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'botId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OfferBotTransferRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OfferBotTransferRequest copyWith(
          void Function(OfferBotTransferRequest) updates) =>
      super.copyWith((message) => updates(message as OfferBotTransferRequest))
          as OfferBotTransferRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use OfferBotTransferRequest() / OfferBotTransferRequest.new instead')
  static OfferBotTransferRequest create() => OfferBotTransferRequest._();
  static $pb.GeneratedMessage $_createMessage() => OfferBotTransferRequest._();
  @$core.override
  OfferBotTransferRequest createEmptyInstance() => OfferBotTransferRequest._();
  @$core.pragma('dart2js:noInline')
  static OfferBotTransferRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<OfferBotTransferRequest>(
          OfferBotTransferRequest.$_createMessage);
  static OfferBotTransferRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get botId => $_getSZ(0);
  @$pb.TagNumber(1)
  set botId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBotId() => $_clearField(1);

  /// The person to hand it to.
  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class OfferBotTransferResponse extends $pb.GeneratedMessage {
  factory OfferBotTransferResponse({
    BotTransfer? transfer,
  }) {
    final result = OfferBotTransferResponse._();
    if (transfer != null) result.transfer = transfer;
    return result;
  }

  OfferBotTransferResponse._();

  factory OfferBotTransferResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OfferBotTransferResponse()..mergeFromBuffer(data, registry);
  factory OfferBotTransferResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      OfferBotTransferResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'OfferBotTransferResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: OfferBotTransferResponse.$_createMessage)
    ..aOM<BotTransfer>(1, _omitFieldNames ? '' : 'transfer',
        subBuilder: BotTransfer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OfferBotTransferResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  OfferBotTransferResponse copyWith(
          void Function(OfferBotTransferResponse) updates) =>
      super.copyWith((message) => updates(message as OfferBotTransferResponse))
          as OfferBotTransferResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use OfferBotTransferResponse() / OfferBotTransferResponse.new instead')
  static OfferBotTransferResponse create() => OfferBotTransferResponse._();
  static $pb.GeneratedMessage $_createMessage() => OfferBotTransferResponse._();
  @$core.override
  OfferBotTransferResponse createEmptyInstance() =>
      OfferBotTransferResponse._();
  @$core.pragma('dart2js:noInline')
  static OfferBotTransferResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<OfferBotTransferResponse>(
          OfferBotTransferResponse.$_createMessage);
  static OfferBotTransferResponse? _defaultInstance;

  @$pb.TagNumber(1)
  BotTransfer get transfer => $_getN(0);
  @$pb.TagNumber(1)
  set transfer(BotTransfer value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTransfer() => $_has(0);
  @$pb.TagNumber(1)
  void clearTransfer() => $_clearField(1);
  @$pb.TagNumber(1)
  BotTransfer ensureTransfer() => $_ensure(0);
}

class ListBotTransfersRequest extends $pb.GeneratedMessage {
  factory ListBotTransfersRequest() => ListBotTransfersRequest._();

  ListBotTransfersRequest._();

  factory ListBotTransfersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotTransfersRequest()..mergeFromBuffer(data, registry);
  factory ListBotTransfersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotTransfersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBotTransfersRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListBotTransfersRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotTransfersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotTransfersRequest copyWith(
          void Function(ListBotTransfersRequest) updates) =>
      super.copyWith((message) => updates(message as ListBotTransfersRequest))
          as ListBotTransfersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBotTransfersRequest() / ListBotTransfersRequest.new instead')
  static ListBotTransfersRequest create() => ListBotTransfersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBotTransfersRequest._();
  @$core.override
  ListBotTransfersRequest createEmptyInstance() => ListBotTransfersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBotTransfersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBotTransfersRequest>(
          ListBotTransfersRequest.$_createMessage);
  static ListBotTransfersRequest? _defaultInstance;
}

class ListBotTransfersResponse extends $pb.GeneratedMessage {
  factory ListBotTransfersResponse({
    $core.Iterable<BotTransfer>? outgoing,
    $core.Iterable<BotTransfer>? incoming,
  }) {
    final result = ListBotTransfersResponse._();
    if (outgoing != null) result.outgoing.addAll(outgoing);
    if (incoming != null) result.incoming.addAll(incoming);
    return result;
  }

  ListBotTransfersResponse._();

  factory ListBotTransfersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotTransfersResponse()..mergeFromBuffer(data, registry);
  factory ListBotTransfersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotTransfersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBotTransfersResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListBotTransfersResponse.$_createMessage)
    ..pPM<BotTransfer>(1, _omitFieldNames ? '' : 'outgoing',
        subBuilder: BotTransfer.$_createMessage)
    ..pPM<BotTransfer>(2, _omitFieldNames ? '' : 'incoming',
        subBuilder: BotTransfer.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotTransfersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotTransfersResponse copyWith(
          void Function(ListBotTransfersResponse) updates) =>
      super.copyWith((message) => updates(message as ListBotTransfersResponse))
          as ListBotTransfersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBotTransfersResponse() / ListBotTransfersResponse.new instead')
  static ListBotTransfersResponse create() => ListBotTransfersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBotTransfersResponse._();
  @$core.override
  ListBotTransfersResponse createEmptyInstance() =>
      ListBotTransfersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBotTransfersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBotTransfersResponse>(
          ListBotTransfersResponse.$_createMessage);
  static ListBotTransfersResponse? _defaultInstance;

  /// Offers of the caller's bots, newest first.
  @$pb.TagNumber(1)
  $pb.PbList<BotTransfer> get outgoing => $_getList(0);

  /// Offers made to the caller, newest first.
  @$pb.TagNumber(2)
  $pb.PbList<BotTransfer> get incoming => $_getList(1);
}

class AcceptBotTransferRequest extends $pb.GeneratedMessage {
  factory AcceptBotTransferRequest({
    $core.String? transferId,
  }) {
    final result = AcceptBotTransferRequest._();
    if (transferId != null) result.transferId = transferId;
    return result;
  }

  AcceptBotTransferRequest._();

  factory AcceptBotTransferRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AcceptBotTransferRequest()..mergeFromBuffer(data, registry);
  factory AcceptBotTransferRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AcceptBotTransferRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AcceptBotTransferRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: AcceptBotTransferRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'transferId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AcceptBotTransferRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AcceptBotTransferRequest copyWith(
          void Function(AcceptBotTransferRequest) updates) =>
      super.copyWith((message) => updates(message as AcceptBotTransferRequest))
          as AcceptBotTransferRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AcceptBotTransferRequest() / AcceptBotTransferRequest.new instead')
  static AcceptBotTransferRequest create() => AcceptBotTransferRequest._();
  static $pb.GeneratedMessage $_createMessage() => AcceptBotTransferRequest._();
  @$core.override
  AcceptBotTransferRequest createEmptyInstance() =>
      AcceptBotTransferRequest._();
  @$core.pragma('dart2js:noInline')
  static AcceptBotTransferRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AcceptBotTransferRequest>(
          AcceptBotTransferRequest.$_createMessage);
  static AcceptBotTransferRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get transferId => $_getSZ(0);
  @$pb.TagNumber(1)
  set transferId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTransferId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTransferId() => $_clearField(1);
}

class AcceptBotTransferResponse extends $pb.GeneratedMessage {
  factory AcceptBotTransferResponse({
    Bot? bot,
  }) {
    final result = AcceptBotTransferResponse._();
    if (bot != null) result.bot = bot;
    return result;
  }

  AcceptBotTransferResponse._();

  factory AcceptBotTransferResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AcceptBotTransferResponse()..mergeFromBuffer(data, registry);
  factory AcceptBotTransferResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AcceptBotTransferResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AcceptBotTransferResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: AcceptBotTransferResponse.$_createMessage)
    ..aOM<Bot>(1, _omitFieldNames ? '' : 'bot', subBuilder: Bot.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AcceptBotTransferResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AcceptBotTransferResponse copyWith(
          void Function(AcceptBotTransferResponse) updates) =>
      super.copyWith((message) => updates(message as AcceptBotTransferResponse))
          as AcceptBotTransferResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AcceptBotTransferResponse() / AcceptBotTransferResponse.new instead')
  static AcceptBotTransferResponse create() => AcceptBotTransferResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      AcceptBotTransferResponse._();
  @$core.override
  AcceptBotTransferResponse createEmptyInstance() =>
      AcceptBotTransferResponse._();
  @$core.pragma('dart2js:noInline')
  static AcceptBotTransferResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AcceptBotTransferResponse>(
          AcceptBotTransferResponse.$_createMessage);
  static AcceptBotTransferResponse? _defaultInstance;

  /// The bot, now the caller's.
  @$pb.TagNumber(1)
  Bot get bot => $_getN(0);
  @$pb.TagNumber(1)
  set bot(Bot value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBot() => $_has(0);
  @$pb.TagNumber(1)
  void clearBot() => $_clearField(1);
  @$pb.TagNumber(1)
  Bot ensureBot() => $_ensure(0);
}

class CancelBotTransferRequest extends $pb.GeneratedMessage {
  factory CancelBotTransferRequest({
    $core.String? transferId,
  }) {
    final result = CancelBotTransferRequest._();
    if (transferId != null) result.transferId = transferId;
    return result;
  }

  CancelBotTransferRequest._();

  factory CancelBotTransferRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelBotTransferRequest()..mergeFromBuffer(data, registry);
  factory CancelBotTransferRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelBotTransferRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelBotTransferRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CancelBotTransferRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'transferId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelBotTransferRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelBotTransferRequest copyWith(
          void Function(CancelBotTransferRequest) updates) =>
      super.copyWith((message) => updates(message as CancelBotTransferRequest))
          as CancelBotTransferRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelBotTransferRequest() / CancelBotTransferRequest.new instead')
  static CancelBotTransferRequest create() => CancelBotTransferRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelBotTransferRequest._();
  @$core.override
  CancelBotTransferRequest createEmptyInstance() =>
      CancelBotTransferRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelBotTransferRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelBotTransferRequest>(
          CancelBotTransferRequest.$_createMessage);
  static CancelBotTransferRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get transferId => $_getSZ(0);
  @$pb.TagNumber(1)
  set transferId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTransferId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTransferId() => $_clearField(1);
}

class CancelBotTransferResponse extends $pb.GeneratedMessage {
  factory CancelBotTransferResponse() => CancelBotTransferResponse._();

  CancelBotTransferResponse._();

  factory CancelBotTransferResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelBotTransferResponse()..mergeFromBuffer(data, registry);
  factory CancelBotTransferResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelBotTransferResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelBotTransferResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CancelBotTransferResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelBotTransferResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelBotTransferResponse copyWith(
          void Function(CancelBotTransferResponse) updates) =>
      super.copyWith((message) => updates(message as CancelBotTransferResponse))
          as CancelBotTransferResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelBotTransferResponse() / CancelBotTransferResponse.new instead')
  static CancelBotTransferResponse create() => CancelBotTransferResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelBotTransferResponse._();
  @$core.override
  CancelBotTransferResponse createEmptyInstance() =>
      CancelBotTransferResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelBotTransferResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelBotTransferResponse>(
          CancelBotTransferResponse.$_createMessage);
  static CancelBotTransferResponse? _defaultInstance;
}

/// A bot as its owner sees it.
class Bot extends $pb.GeneratedMessage {
  factory Bot({
    $0.UserSummary? user,
    $core.String? bio,
    $core.bool? disabled,
    $1.Timestamp? createdAt,
    $core.int? tokenCount,
    $1.Timestamp? lastUsedAt,
    $0.UserSummary? owner,
    $core.bool? suspended,
  }) {
    final result = Bot._();
    if (user != null) result.user = user;
    if (bio != null) result.bio = bio;
    if (disabled != null) result.disabled = disabled;
    if (createdAt != null) result.createdAt = createdAt;
    if (tokenCount != null) result.tokenCount = tokenCount;
    if (lastUsedAt != null) result.lastUsedAt = lastUsedAt;
    if (owner != null) result.owner = owner;
    if (suspended != null) result.suspended = suspended;
    return result;
  }

  Bot._();

  factory Bot.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Bot()..mergeFromBuffer(data, registry);
  factory Bot.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Bot()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Bot',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: Bot.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'bio')
    ..aOB(3, _omitFieldNames ? '' : 'disabled')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'tokenCount')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'lastUsedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.UserSummary>(7, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'suspended')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Bot clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Bot copyWith(void Function(Bot) updates) =>
      super.copyWith((message) => updates(message as Bot)) as Bot;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Bot() / Bot.new instead')
  static Bot create() => Bot._();
  static $pb.GeneratedMessage $_createMessage() => Bot._();
  @$core.override
  Bot createEmptyInstance() => Bot._();
  @$core.pragma('dart2js:noInline')
  static Bot getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Bot>(Bot.$_createMessage);
  static Bot? _defaultInstance;

  /// The bot's account; its `id` is the bot ID.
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
  $core.String get bio => $_getSZ(1);
  @$pb.TagNumber(2)
  set bio($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBio() => $_has(1);
  @$pb.TagNumber(2)
  void clearBio() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get disabled => $_getBF(2);
  @$pb.TagNumber(3)
  set disabled($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDisabled() => $_has(2);
  @$pb.TagNumber(3)
  void clearDisabled() => $_clearField(3);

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

  /// Live tokens.
  @$pb.TagNumber(5)
  $core.int get tokenCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set tokenCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTokenCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearTokenCount() => $_clearField(5);

  /// Last request made with one of its tokens.
  @$pb.TagNumber(6)
  $1.Timestamp get lastUsedAt => $_getN(5);
  @$pb.TagNumber(6)
  set lastUsedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasLastUsedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearLastUsedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureLastUsedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $0.UserSummary get owner => $_getN(6);
  @$pb.TagNumber(7)
  set owner($0.UserSummary value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasOwner() => $_has(6);
  @$pb.TagNumber(7)
  void clearOwner() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.UserSummary ensureOwner() => $_ensure(6);

  /// Suspended by moderation: its tokens are refused, and it cannot be
  /// deleted while the suspension lasts.
  @$pb.TagNumber(8)
  $core.bool get suspended => $_getBF(7);
  @$pb.TagNumber(8)
  set suspended($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSuspended() => $_has(7);
  @$pb.TagNumber(8)
  void clearSuspended() => $_clearField(8);
}

class CreateBotRequest extends $pb.GeneratedMessage {
  factory CreateBotRequest({
    $core.String? handle,
    $core.String? displayName,
    $core.String? bio,
  }) {
    final result = CreateBotRequest._();
    if (handle != null) result.handle = handle;
    if (displayName != null) result.displayName = displayName;
    if (bio != null) result.bio = bio;
    return result;
  }

  CreateBotRequest._();

  factory CreateBotRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateBotRequest()..mergeFromBuffer(data, registry);
  factory CreateBotRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateBotRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateBotRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateBotRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'handle')
    ..aOS(2, _omitFieldNames ? '' : 'displayName')
    ..aOS(3, _omitFieldNames ? '' : 'bio')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateBotRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateBotRequest copyWith(void Function(CreateBotRequest) updates) =>
      super.copyWith((message) => updates(message as CreateBotRequest))
          as CreateBotRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateBotRequest() / CreateBotRequest.new instead')
  static CreateBotRequest create() => CreateBotRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateBotRequest._();
  @$core.override
  CreateBotRequest createEmptyInstance() => CreateBotRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateBotRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateBotRequest>(
          CreateBotRequest.$_createMessage);
  static CreateBotRequest? _defaultInstance;

  /// The bot's unique handle (same rules as for people).
  @$pb.TagNumber(1)
  $core.String get handle => $_getSZ(0);
  @$pb.TagNumber(1)
  set handle($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasHandle() => $_has(0);
  @$pb.TagNumber(1)
  void clearHandle() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get displayName => $_getSZ(1);
  @$pb.TagNumber(2)
  set displayName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDisplayName() => $_has(1);
  @$pb.TagNumber(2)
  void clearDisplayName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get bio => $_getSZ(2);
  @$pb.TagNumber(3)
  set bio($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBio() => $_has(2);
  @$pb.TagNumber(3)
  void clearBio() => $_clearField(3);
}

class CreateBotResponse extends $pb.GeneratedMessage {
  factory CreateBotResponse({
    Bot? bot,
  }) {
    final result = CreateBotResponse._();
    if (bot != null) result.bot = bot;
    return result;
  }

  CreateBotResponse._();

  factory CreateBotResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateBotResponse()..mergeFromBuffer(data, registry);
  factory CreateBotResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateBotResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateBotResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateBotResponse.$_createMessage)
    ..aOM<Bot>(1, _omitFieldNames ? '' : 'bot', subBuilder: Bot.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateBotResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateBotResponse copyWith(void Function(CreateBotResponse) updates) =>
      super.copyWith((message) => updates(message as CreateBotResponse))
          as CreateBotResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateBotResponse() / CreateBotResponse.new instead')
  static CreateBotResponse create() => CreateBotResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateBotResponse._();
  @$core.override
  CreateBotResponse createEmptyInstance() => CreateBotResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateBotResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateBotResponse>(
          CreateBotResponse.$_createMessage);
  static CreateBotResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Bot get bot => $_getN(0);
  @$pb.TagNumber(1)
  set bot(Bot value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBot() => $_has(0);
  @$pb.TagNumber(1)
  void clearBot() => $_clearField(1);
  @$pb.TagNumber(1)
  Bot ensureBot() => $_ensure(0);
}

class GetBotRequest extends $pb.GeneratedMessage {
  factory GetBotRequest({
    $core.String? botId,
  }) {
    final result = GetBotRequest._();
    if (botId != null) result.botId = botId;
    return result;
  }

  GetBotRequest._();

  factory GetBotRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBotRequest()..mergeFromBuffer(data, registry);
  factory GetBotRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBotRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBotRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetBotRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'botId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBotRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBotRequest copyWith(void Function(GetBotRequest) updates) =>
      super.copyWith((message) => updates(message as GetBotRequest))
          as GetBotRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetBotRequest() / GetBotRequest.new instead')
  static GetBotRequest create() => GetBotRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetBotRequest._();
  @$core.override
  GetBotRequest createEmptyInstance() => GetBotRequest._();
  @$core.pragma('dart2js:noInline')
  static GetBotRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetBotRequest>(
          GetBotRequest.$_createMessage);
  static GetBotRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get botId => $_getSZ(0);
  @$pb.TagNumber(1)
  set botId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBotId() => $_clearField(1);
}

class GetBotResponse extends $pb.GeneratedMessage {
  factory GetBotResponse({
    Bot? bot,
  }) {
    final result = GetBotResponse._();
    if (bot != null) result.bot = bot;
    return result;
  }

  GetBotResponse._();

  factory GetBotResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBotResponse()..mergeFromBuffer(data, registry);
  factory GetBotResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBotResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBotResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetBotResponse.$_createMessage)
    ..aOM<Bot>(1, _omitFieldNames ? '' : 'bot', subBuilder: Bot.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBotResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBotResponse copyWith(void Function(GetBotResponse) updates) =>
      super.copyWith((message) => updates(message as GetBotResponse))
          as GetBotResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetBotResponse() / GetBotResponse.new instead')
  static GetBotResponse create() => GetBotResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetBotResponse._();
  @$core.override
  GetBotResponse createEmptyInstance() => GetBotResponse._();
  @$core.pragma('dart2js:noInline')
  static GetBotResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetBotResponse>(
          GetBotResponse.$_createMessage);
  static GetBotResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Bot get bot => $_getN(0);
  @$pb.TagNumber(1)
  set bot(Bot value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBot() => $_has(0);
  @$pb.TagNumber(1)
  void clearBot() => $_clearField(1);
  @$pb.TagNumber(1)
  Bot ensureBot() => $_ensure(0);
}

class ListBotsRequest extends $pb.GeneratedMessage {
  factory ListBotsRequest() => ListBotsRequest._();

  ListBotsRequest._();

  factory ListBotsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotsRequest()..mergeFromBuffer(data, registry);
  factory ListBotsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBotsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListBotsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotsRequest copyWith(void Function(ListBotsRequest) updates) =>
      super.copyWith((message) => updates(message as ListBotsRequest))
          as ListBotsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListBotsRequest() / ListBotsRequest.new instead')
  static ListBotsRequest create() => ListBotsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBotsRequest._();
  @$core.override
  ListBotsRequest createEmptyInstance() => ListBotsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBotsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListBotsRequest>(
          ListBotsRequest.$_createMessage);
  static ListBotsRequest? _defaultInstance;
}

class ListBotsResponse extends $pb.GeneratedMessage {
  factory ListBotsResponse({
    $core.Iterable<Bot>? bots,
    $core.int? maxBots,
  }) {
    final result = ListBotsResponse._();
    if (bots != null) result.bots.addAll(bots);
    if (maxBots != null) result.maxBots = maxBots;
    return result;
  }

  ListBotsResponse._();

  factory ListBotsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotsResponse()..mergeFromBuffer(data, registry);
  factory ListBotsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBotsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListBotsResponse.$_createMessage)
    ..pPM<Bot>(1, _omitFieldNames ? '' : 'bots',
        subBuilder: Bot.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'maxBots')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotsResponse copyWith(void Function(ListBotsResponse) updates) =>
      super.copyWith((message) => updates(message as ListBotsResponse))
          as ListBotsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListBotsResponse() / ListBotsResponse.new instead')
  static ListBotsResponse create() => ListBotsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBotsResponse._();
  @$core.override
  ListBotsResponse createEmptyInstance() => ListBotsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBotsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListBotsResponse>(
          ListBotsResponse.$_createMessage);
  static ListBotsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Bot> get bots => $_getList(0);

  /// How many bots one person may have.
  @$pb.TagNumber(2)
  $core.int get maxBots => $_getIZ(1);
  @$pb.TagNumber(2)
  set maxBots($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMaxBots() => $_has(1);
  @$pb.TagNumber(2)
  void clearMaxBots() => $_clearField(2);
}

class UpdateBotRequest extends $pb.GeneratedMessage {
  factory UpdateBotRequest({
    $core.String? botId,
    $core.String? displayName,
    $core.String? handle,
    $core.String? bio,
    $core.String? avatarAssetId,
  }) {
    final result = UpdateBotRequest._();
    if (botId != null) result.botId = botId;
    if (displayName != null) result.displayName = displayName;
    if (handle != null) result.handle = handle;
    if (bio != null) result.bio = bio;
    if (avatarAssetId != null) result.avatarAssetId = avatarAssetId;
    return result;
  }

  UpdateBotRequest._();

  factory UpdateBotRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateBotRequest()..mergeFromBuffer(data, registry);
  factory UpdateBotRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateBotRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateBotRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: UpdateBotRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'botId')
    ..aOS(2, _omitFieldNames ? '' : 'displayName')
    ..aOS(3, _omitFieldNames ? '' : 'handle')
    ..aOS(4, _omitFieldNames ? '' : 'bio')
    ..aOS(5, _omitFieldNames ? '' : 'avatarAssetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateBotRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateBotRequest copyWith(void Function(UpdateBotRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateBotRequest))
          as UpdateBotRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateBotRequest() / UpdateBotRequest.new instead')
  static UpdateBotRequest create() => UpdateBotRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateBotRequest._();
  @$core.override
  UpdateBotRequest createEmptyInstance() => UpdateBotRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateBotRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateBotRequest>(
          UpdateBotRequest.$_createMessage);
  static UpdateBotRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get botId => $_getSZ(0);
  @$pb.TagNumber(1)
  set botId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBotId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get displayName => $_getSZ(1);
  @$pb.TagNumber(2)
  set displayName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDisplayName() => $_has(1);
  @$pb.TagNumber(2)
  void clearDisplayName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get handle => $_getSZ(2);
  @$pb.TagNumber(3)
  set handle($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHandle() => $_has(2);
  @$pb.TagNumber(3)
  void clearHandle() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get bio => $_getSZ(3);
  @$pb.TagNumber(4)
  set bio($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBio() => $_has(3);
  @$pb.TagNumber(4)
  void clearBio() => $_clearField(4);

  /// An image the caller uploaded; empty removes the avatar.
  @$pb.TagNumber(5)
  $core.String get avatarAssetId => $_getSZ(4);
  @$pb.TagNumber(5)
  set avatarAssetId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAvatarAssetId() => $_has(4);
  @$pb.TagNumber(5)
  void clearAvatarAssetId() => $_clearField(5);
}

class UpdateBotResponse extends $pb.GeneratedMessage {
  factory UpdateBotResponse({
    Bot? bot,
  }) {
    final result = UpdateBotResponse._();
    if (bot != null) result.bot = bot;
    return result;
  }

  UpdateBotResponse._();

  factory UpdateBotResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateBotResponse()..mergeFromBuffer(data, registry);
  factory UpdateBotResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateBotResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateBotResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: UpdateBotResponse.$_createMessage)
    ..aOM<Bot>(1, _omitFieldNames ? '' : 'bot', subBuilder: Bot.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateBotResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateBotResponse copyWith(void Function(UpdateBotResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateBotResponse))
          as UpdateBotResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateBotResponse() / UpdateBotResponse.new instead')
  static UpdateBotResponse create() => UpdateBotResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateBotResponse._();
  @$core.override
  UpdateBotResponse createEmptyInstance() => UpdateBotResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateBotResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateBotResponse>(
          UpdateBotResponse.$_createMessage);
  static UpdateBotResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Bot get bot => $_getN(0);
  @$pb.TagNumber(1)
  set bot(Bot value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBot() => $_has(0);
  @$pb.TagNumber(1)
  void clearBot() => $_clearField(1);
  @$pb.TagNumber(1)
  Bot ensureBot() => $_ensure(0);
}

class SetBotDisabledRequest extends $pb.GeneratedMessage {
  factory SetBotDisabledRequest({
    $core.String? botId,
    $core.bool? disabled,
  }) {
    final result = SetBotDisabledRequest._();
    if (botId != null) result.botId = botId;
    if (disabled != null) result.disabled = disabled;
    return result;
  }

  SetBotDisabledRequest._();

  factory SetBotDisabledRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotDisabledRequest()..mergeFromBuffer(data, registry);
  factory SetBotDisabledRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotDisabledRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBotDisabledRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: SetBotDisabledRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'botId')
    ..aOB(2, _omitFieldNames ? '' : 'disabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotDisabledRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotDisabledRequest copyWith(
          void Function(SetBotDisabledRequest) updates) =>
      super.copyWith((message) => updates(message as SetBotDisabledRequest))
          as SetBotDisabledRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBotDisabledRequest() / SetBotDisabledRequest.new instead')
  static SetBotDisabledRequest create() => SetBotDisabledRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetBotDisabledRequest._();
  @$core.override
  SetBotDisabledRequest createEmptyInstance() => SetBotDisabledRequest._();
  @$core.pragma('dart2js:noInline')
  static SetBotDisabledRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBotDisabledRequest>(
          SetBotDisabledRequest.$_createMessage);
  static SetBotDisabledRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get botId => $_getSZ(0);
  @$pb.TagNumber(1)
  set botId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBotId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get disabled => $_getBF(1);
  @$pb.TagNumber(2)
  set disabled($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDisabled() => $_has(1);
  @$pb.TagNumber(2)
  void clearDisabled() => $_clearField(2);
}

class SetBotDisabledResponse extends $pb.GeneratedMessage {
  factory SetBotDisabledResponse({
    Bot? bot,
  }) {
    final result = SetBotDisabledResponse._();
    if (bot != null) result.bot = bot;
    return result;
  }

  SetBotDisabledResponse._();

  factory SetBotDisabledResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotDisabledResponse()..mergeFromBuffer(data, registry);
  factory SetBotDisabledResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetBotDisabledResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetBotDisabledResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: SetBotDisabledResponse.$_createMessage)
    ..aOM<Bot>(1, _omitFieldNames ? '' : 'bot', subBuilder: Bot.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotDisabledResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetBotDisabledResponse copyWith(
          void Function(SetBotDisabledResponse) updates) =>
      super.copyWith((message) => updates(message as SetBotDisabledResponse))
          as SetBotDisabledResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetBotDisabledResponse() / SetBotDisabledResponse.new instead')
  static SetBotDisabledResponse create() => SetBotDisabledResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetBotDisabledResponse._();
  @$core.override
  SetBotDisabledResponse createEmptyInstance() => SetBotDisabledResponse._();
  @$core.pragma('dart2js:noInline')
  static SetBotDisabledResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetBotDisabledResponse>(
          SetBotDisabledResponse.$_createMessage);
  static SetBotDisabledResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Bot get bot => $_getN(0);
  @$pb.TagNumber(1)
  set bot(Bot value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBot() => $_has(0);
  @$pb.TagNumber(1)
  void clearBot() => $_clearField(1);
  @$pb.TagNumber(1)
  Bot ensureBot() => $_ensure(0);
}

class DeleteBotRequest extends $pb.GeneratedMessage {
  factory DeleteBotRequest({
    $core.String? botId,
  }) {
    final result = DeleteBotRequest._();
    if (botId != null) result.botId = botId;
    return result;
  }

  DeleteBotRequest._();

  factory DeleteBotRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteBotRequest()..mergeFromBuffer(data, registry);
  factory DeleteBotRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteBotRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteBotRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeleteBotRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'botId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteBotRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteBotRequest copyWith(void Function(DeleteBotRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteBotRequest))
          as DeleteBotRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteBotRequest() / DeleteBotRequest.new instead')
  static DeleteBotRequest create() => DeleteBotRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteBotRequest._();
  @$core.override
  DeleteBotRequest createEmptyInstance() => DeleteBotRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteBotRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteBotRequest>(
          DeleteBotRequest.$_createMessage);
  static DeleteBotRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get botId => $_getSZ(0);
  @$pb.TagNumber(1)
  set botId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBotId() => $_clearField(1);
}

class DeleteBotResponse extends $pb.GeneratedMessage {
  factory DeleteBotResponse() => DeleteBotResponse._();

  DeleteBotResponse._();

  factory DeleteBotResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteBotResponse()..mergeFromBuffer(data, registry);
  factory DeleteBotResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteBotResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteBotResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeleteBotResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteBotResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteBotResponse copyWith(void Function(DeleteBotResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteBotResponse))
          as DeleteBotResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteBotResponse() / DeleteBotResponse.new instead')
  static DeleteBotResponse create() => DeleteBotResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteBotResponse._();
  @$core.override
  DeleteBotResponse createEmptyInstance() => DeleteBotResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteBotResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteBotResponse>(
          DeleteBotResponse.$_createMessage);
  static DeleteBotResponse? _defaultInstance;
}

class CreateBotTokenRequest extends $pb.GeneratedMessage {
  factory CreateBotTokenRequest({
    $core.String? botId,
    $core.String? name,
    $core.Iterable<$core.String>? scopes,
    TokenExpiry? expiry,
  }) {
    final result = CreateBotTokenRequest._();
    if (botId != null) result.botId = botId;
    if (name != null) result.name = name;
    if (scopes != null) result.scopes.addAll(scopes);
    if (expiry != null) result.expiry = expiry;
    return result;
  }

  CreateBotTokenRequest._();

  factory CreateBotTokenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateBotTokenRequest()..mergeFromBuffer(data, registry);
  factory CreateBotTokenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateBotTokenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateBotTokenRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateBotTokenRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'botId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..pPS(3, _omitFieldNames ? '' : 'scopes')
    ..aE<TokenExpiry>(4, _omitFieldNames ? '' : 'expiry',
        enumValues: TokenExpiry.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateBotTokenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateBotTokenRequest copyWith(
          void Function(CreateBotTokenRequest) updates) =>
      super.copyWith((message) => updates(message as CreateBotTokenRequest))
          as CreateBotTokenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateBotTokenRequest() / CreateBotTokenRequest.new instead')
  static CreateBotTokenRequest create() => CreateBotTokenRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateBotTokenRequest._();
  @$core.override
  CreateBotTokenRequest createEmptyInstance() => CreateBotTokenRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateBotTokenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateBotTokenRequest>(
          CreateBotTokenRequest.$_createMessage);
  static CreateBotTokenRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get botId => $_getSZ(0);
  @$pb.TagNumber(1)
  set botId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBotId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get scopes => $_getList(2);

  @$pb.TagNumber(4)
  TokenExpiry get expiry => $_getN(3);
  @$pb.TagNumber(4)
  set expiry(TokenExpiry value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasExpiry() => $_has(3);
  @$pb.TagNumber(4)
  void clearExpiry() => $_clearField(4);
}

class CreateBotTokenResponse extends $pb.GeneratedMessage {
  factory CreateBotTokenResponse({
    AccessToken? token,
    $core.String? secret,
  }) {
    final result = CreateBotTokenResponse._();
    if (token != null) result.token = token;
    if (secret != null) result.secret = secret;
    return result;
  }

  CreateBotTokenResponse._();

  factory CreateBotTokenResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateBotTokenResponse()..mergeFromBuffer(data, registry);
  factory CreateBotTokenResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateBotTokenResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateBotTokenResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateBotTokenResponse.$_createMessage)
    ..aOM<AccessToken>(1, _omitFieldNames ? '' : 'token',
        subBuilder: AccessToken.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'secret')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateBotTokenResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateBotTokenResponse copyWith(
          void Function(CreateBotTokenResponse) updates) =>
      super.copyWith((message) => updates(message as CreateBotTokenResponse))
          as CreateBotTokenResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateBotTokenResponse() / CreateBotTokenResponse.new instead')
  static CreateBotTokenResponse create() => CreateBotTokenResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateBotTokenResponse._();
  @$core.override
  CreateBotTokenResponse createEmptyInstance() => CreateBotTokenResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateBotTokenResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateBotTokenResponse>(
          CreateBotTokenResponse.$_createMessage);
  static CreateBotTokenResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AccessToken get token => $_getN(0);
  @$pb.TagNumber(1)
  set token(AccessToken value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearToken() => $_clearField(1);
  @$pb.TagNumber(1)
  AccessToken ensureToken() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get secret => $_getSZ(1);
  @$pb.TagNumber(2)
  set secret($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSecret() => $_has(1);
  @$pb.TagNumber(2)
  void clearSecret() => $_clearField(2);
}

class ListBotTokensRequest extends $pb.GeneratedMessage {
  factory ListBotTokensRequest({
    $core.String? botId,
  }) {
    final result = ListBotTokensRequest._();
    if (botId != null) result.botId = botId;
    return result;
  }

  ListBotTokensRequest._();

  factory ListBotTokensRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotTokensRequest()..mergeFromBuffer(data, registry);
  factory ListBotTokensRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotTokensRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBotTokensRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListBotTokensRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'botId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotTokensRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotTokensRequest copyWith(void Function(ListBotTokensRequest) updates) =>
      super.copyWith((message) => updates(message as ListBotTokensRequest))
          as ListBotTokensRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBotTokensRequest() / ListBotTokensRequest.new instead')
  static ListBotTokensRequest create() => ListBotTokensRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBotTokensRequest._();
  @$core.override
  ListBotTokensRequest createEmptyInstance() => ListBotTokensRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBotTokensRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBotTokensRequest>(
          ListBotTokensRequest.$_createMessage);
  static ListBotTokensRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get botId => $_getSZ(0);
  @$pb.TagNumber(1)
  set botId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBotId() => $_clearField(1);
}

class ListBotTokensResponse extends $pb.GeneratedMessage {
  factory ListBotTokensResponse({
    $core.Iterable<AccessToken>? tokens,
  }) {
    final result = ListBotTokensResponse._();
    if (tokens != null) result.tokens.addAll(tokens);
    return result;
  }

  ListBotTokensResponse._();

  factory ListBotTokensResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotTokensResponse()..mergeFromBuffer(data, registry);
  factory ListBotTokensResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBotTokensResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBotTokensResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListBotTokensResponse.$_createMessage)
    ..pPM<AccessToken>(1, _omitFieldNames ? '' : 'tokens',
        subBuilder: AccessToken.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotTokensResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBotTokensResponse copyWith(
          void Function(ListBotTokensResponse) updates) =>
      super.copyWith((message) => updates(message as ListBotTokensResponse))
          as ListBotTokensResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBotTokensResponse() / ListBotTokensResponse.new instead')
  static ListBotTokensResponse create() => ListBotTokensResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBotTokensResponse._();
  @$core.override
  ListBotTokensResponse createEmptyInstance() => ListBotTokensResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBotTokensResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBotTokensResponse>(
          ListBotTokensResponse.$_createMessage);
  static ListBotTokensResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<AccessToken> get tokens => $_getList(0);
}

class RevokeBotTokenRequest extends $pb.GeneratedMessage {
  factory RevokeBotTokenRequest({
    $core.String? tokenId,
  }) {
    final result = RevokeBotTokenRequest._();
    if (tokenId != null) result.tokenId = tokenId;
    return result;
  }

  RevokeBotTokenRequest._();

  factory RevokeBotTokenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeBotTokenRequest()..mergeFromBuffer(data, registry);
  factory RevokeBotTokenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeBotTokenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeBotTokenRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RevokeBotTokenRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tokenId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeBotTokenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeBotTokenRequest copyWith(
          void Function(RevokeBotTokenRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeBotTokenRequest))
          as RevokeBotTokenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeBotTokenRequest() / RevokeBotTokenRequest.new instead')
  static RevokeBotTokenRequest create() => RevokeBotTokenRequest._();
  static $pb.GeneratedMessage $_createMessage() => RevokeBotTokenRequest._();
  @$core.override
  RevokeBotTokenRequest createEmptyInstance() => RevokeBotTokenRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeBotTokenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeBotTokenRequest>(
          RevokeBotTokenRequest.$_createMessage);
  static RevokeBotTokenRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tokenId => $_getSZ(0);
  @$pb.TagNumber(1)
  set tokenId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTokenId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTokenId() => $_clearField(1);
}

class RevokeBotTokenResponse extends $pb.GeneratedMessage {
  factory RevokeBotTokenResponse() => RevokeBotTokenResponse._();

  RevokeBotTokenResponse._();

  factory RevokeBotTokenResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeBotTokenResponse()..mergeFromBuffer(data, registry);
  factory RevokeBotTokenResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeBotTokenResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeBotTokenResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RevokeBotTokenResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeBotTokenResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeBotTokenResponse copyWith(
          void Function(RevokeBotTokenResponse) updates) =>
      super.copyWith((message) => updates(message as RevokeBotTokenResponse))
          as RevokeBotTokenResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeBotTokenResponse() / RevokeBotTokenResponse.new instead')
  static RevokeBotTokenResponse create() => RevokeBotTokenResponse._();
  static $pb.GeneratedMessage $_createMessage() => RevokeBotTokenResponse._();
  @$core.override
  RevokeBotTokenResponse createEmptyInstance() => RevokeBotTokenResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeBotTokenResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeBotTokenResponse>(
          RevokeBotTokenResponse.$_createMessage);
  static RevokeBotTokenResponse? _defaultInstance;
}

/// A kind of event a webhook can subscribe to.
class WebhookEventType extends $pb.GeneratedMessage {
  factory WebhookEventType({
    $core.String? type,
    $0.LocalizedText? description,
    $core.String? scope,
    $core.String? payload,
  }) {
    final result = WebhookEventType._();
    if (type != null) result.type = type;
    if (description != null) result.description = description;
    if (scope != null) result.scope = scope;
    if (payload != null) result.payload = payload;
    return result;
  }

  WebhookEventType._();

  factory WebhookEventType.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WebhookEventType()..mergeFromBuffer(data, registry);
  factory WebhookEventType.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WebhookEventType()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WebhookEventType',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: WebhookEventType.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'type')
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'description',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'scope')
    ..aOS(4, _omitFieldNames ? '' : 'payload')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WebhookEventType clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WebhookEventType copyWith(void Function(WebhookEventType) updates) =>
      super.copyWith((message) => updates(message as WebhookEventType))
          as WebhookEventType;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use WebhookEventType() / WebhookEventType.new instead')
  static WebhookEventType create() => WebhookEventType._();
  static $pb.GeneratedMessage $_createMessage() => WebhookEventType._();
  @$core.override
  WebhookEventType createEmptyInstance() => WebhookEventType._();
  @$core.pragma('dart2js:noInline')
  static WebhookEventType getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<WebhookEventType>(
          WebhookEventType.$_createMessage);
  static WebhookEventType? _defaultInstance;

  /// E.g. `friend.request_received`.
  @$pb.TagNumber(1)
  $core.String get type => $_getSZ(0);
  @$pb.TagNumber(1)
  set type($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasType() => $_has(0);
  @$pb.TagNumber(1)
  void clearType() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LocalizedText get description => $_getN(1);
  @$pb.TagNumber(2)
  set description($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureDescription() => $_ensure(1);

  /// The scopes (space separated) a token needs to read deliveries of it.
  @$pb.TagNumber(3)
  $core.String get scope => $_getSZ(2);
  @$pb.TagNumber(3)
  set scope($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasScope() => $_has(2);
  @$pb.TagNumber(3)
  void clearScope() => $_clearField(3);

  /// What `data` holds: the name of the domain event whose payload it is
  /// (listed in `docs/domains/<domain>.md#events`), or `notification` for a
  /// notification.
  @$pb.TagNumber(4)
  $core.String get payload => $_getSZ(3);
  @$pb.TagNumber(4)
  set payload($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPayload() => $_has(3);
  @$pb.TagNumber(4)
  void clearPayload() => $_clearField(4);
}

class ListEventTypesRequest extends $pb.GeneratedMessage {
  factory ListEventTypesRequest() => ListEventTypesRequest._();

  ListEventTypesRequest._();

  factory ListEventTypesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEventTypesRequest()..mergeFromBuffer(data, registry);
  factory ListEventTypesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEventTypesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEventTypesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListEventTypesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEventTypesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEventTypesRequest copyWith(
          void Function(ListEventTypesRequest) updates) =>
      super.copyWith((message) => updates(message as ListEventTypesRequest))
          as ListEventTypesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListEventTypesRequest() / ListEventTypesRequest.new instead')
  static ListEventTypesRequest create() => ListEventTypesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListEventTypesRequest._();
  @$core.override
  ListEventTypesRequest createEmptyInstance() => ListEventTypesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListEventTypesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListEventTypesRequest>(
          ListEventTypesRequest.$_createMessage);
  static ListEventTypesRequest? _defaultInstance;
}

class ListEventTypesResponse extends $pb.GeneratedMessage {
  factory ListEventTypesResponse({
    $core.Iterable<WebhookEventType>? eventTypes,
  }) {
    final result = ListEventTypesResponse._();
    if (eventTypes != null) result.eventTypes.addAll(eventTypes);
    return result;
  }

  ListEventTypesResponse._();

  factory ListEventTypesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEventTypesResponse()..mergeFromBuffer(data, registry);
  factory ListEventTypesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListEventTypesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListEventTypesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListEventTypesResponse.$_createMessage)
    ..pPM<WebhookEventType>(1, _omitFieldNames ? '' : 'eventTypes',
        subBuilder: WebhookEventType.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEventTypesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListEventTypesResponse copyWith(
          void Function(ListEventTypesResponse) updates) =>
      super.copyWith((message) => updates(message as ListEventTypesResponse))
          as ListEventTypesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListEventTypesResponse() / ListEventTypesResponse.new instead')
  static ListEventTypesResponse create() => ListEventTypesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListEventTypesResponse._();
  @$core.override
  ListEventTypesResponse createEmptyInstance() => ListEventTypesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListEventTypesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListEventTypesResponse>(
          ListEventTypesResponse.$_createMessage);
  static ListEventTypesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<WebhookEventType> get eventTypes => $_getList(0);
}

/// A webhook subscription, without its secret.
class Webhook extends $pb.GeneratedMessage {
  factory Webhook({
    $core.String? id,
    $core.String? accountId,
    $core.String? url,
    $core.String? description,
    $core.Iterable<$core.String>? eventTypes,
    WebhookStatus? status,
    $core.String? disabledReason,
    $core.String? secretHint,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
    $1.Timestamp? lastSuccessAt,
    $1.Timestamp? lastFailureAt,
    $core.int? consecutiveFailures,
    $1.Timestamp? previousSecretExpiresAt,
  }) {
    final result = Webhook._();
    if (id != null) result.id = id;
    if (accountId != null) result.accountId = accountId;
    if (url != null) result.url = url;
    if (description != null) result.description = description;
    if (eventTypes != null) result.eventTypes.addAll(eventTypes);
    if (status != null) result.status = status;
    if (disabledReason != null) result.disabledReason = disabledReason;
    if (secretHint != null) result.secretHint = secretHint;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    if (lastSuccessAt != null) result.lastSuccessAt = lastSuccessAt;
    if (lastFailureAt != null) result.lastFailureAt = lastFailureAt;
    if (consecutiveFailures != null)
      result.consecutiveFailures = consecutiveFailures;
    if (previousSecretExpiresAt != null)
      result.previousSecretExpiresAt = previousSecretExpiresAt;
    return result;
  }

  Webhook._();

  factory Webhook.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Webhook()..mergeFromBuffer(data, registry);
  factory Webhook.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Webhook()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Webhook',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: Webhook.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'accountId')
    ..aOS(3, _omitFieldNames ? '' : 'url')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..pPS(5, _omitFieldNames ? '' : 'eventTypes')
    ..aE<WebhookStatus>(6, _omitFieldNames ? '' : 'status',
        enumValues: WebhookStatus.values)
    ..aOS(7, _omitFieldNames ? '' : 'disabledReason')
    ..aOS(8, _omitFieldNames ? '' : 'secretHint')
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'lastSuccessAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'lastFailureAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(13, _omitFieldNames ? '' : 'consecutiveFailures')
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'previousSecretExpiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Webhook clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Webhook copyWith(void Function(Webhook) updates) =>
      super.copyWith((message) => updates(message as Webhook)) as Webhook;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Webhook() / Webhook.new instead')
  static Webhook create() => Webhook._();
  static $pb.GeneratedMessage $_createMessage() => Webhook._();
  @$core.override
  Webhook createEmptyInstance() => Webhook._();
  @$core.pragma('dart2js:noInline')
  static Webhook getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Webhook>(Webhook.$_createMessage);
  static Webhook? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// The account whose events it receives: the owner or one of their bots.
  @$pb.TagNumber(2)
  $core.String get accountId => $_getSZ(1);
  @$pb.TagNumber(2)
  set accountId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccountId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccountId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get url => $_getSZ(2);
  @$pb.TagNumber(3)
  set url($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get eventTypes => $_getList(4);

  @$pb.TagNumber(6)
  WebhookStatus get status => $_getN(5);
  @$pb.TagNumber(6)
  set status(WebhookStatus value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStatus() => $_has(5);
  @$pb.TagNumber(6)
  void clearStatus() => $_clearField(6);

  /// Why it was disabled, in words for the owner.
  @$pb.TagNumber(7)
  $core.String get disabledReason => $_getSZ(6);
  @$pb.TagNumber(7)
  set disabledReason($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDisabledReason() => $_has(6);
  @$pb.TagNumber(7)
  void clearDisabledReason() => $_clearField(7);

  /// Last characters of the signing secret.
  @$pb.TagNumber(8)
  $core.String get secretHint => $_getSZ(7);
  @$pb.TagNumber(8)
  set secretHint($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSecretHint() => $_has(7);
  @$pb.TagNumber(8)
  void clearSecretHint() => $_clearField(8);

  @$pb.TagNumber(9)
  $1.Timestamp get createdAt => $_getN(8);
  @$pb.TagNumber(9)
  set createdAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCreatedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearCreatedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureCreatedAt() => $_ensure(8);

  @$pb.TagNumber(10)
  $1.Timestamp get updatedAt => $_getN(9);
  @$pb.TagNumber(10)
  set updatedAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasUpdatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearUpdatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureUpdatedAt() => $_ensure(9);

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

  @$pb.TagNumber(12)
  $1.Timestamp get lastFailureAt => $_getN(11);
  @$pb.TagNumber(12)
  set lastFailureAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasLastFailureAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearLastFailureAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureLastFailureAt() => $_ensure(11);

  /// Failed attempts since the last success.
  @$pb.TagNumber(13)
  $core.int get consecutiveFailures => $_getIZ(12);
  @$pb.TagNumber(13)
  set consecutiveFailures($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasConsecutiveFailures() => $_has(12);
  @$pb.TagNumber(13)
  void clearConsecutiveFailures() => $_clearField(13);

  /// Until when deliveries also carry a signature of the previous secret.
  @$pb.TagNumber(14)
  $1.Timestamp get previousSecretExpiresAt => $_getN(13);
  @$pb.TagNumber(14)
  set previousSecretExpiresAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasPreviousSecretExpiresAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearPreviousSecretExpiresAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensurePreviousSecretExpiresAt() => $_ensure(13);
}

class CreateWebhookRequest extends $pb.GeneratedMessage {
  factory CreateWebhookRequest({
    $core.String? url,
    $core.String? description,
    $core.Iterable<$core.String>? eventTypes,
    $core.String? botId,
  }) {
    final result = CreateWebhookRequest._();
    if (url != null) result.url = url;
    if (description != null) result.description = description;
    if (eventTypes != null) result.eventTypes.addAll(eventTypes);
    if (botId != null) result.botId = botId;
    return result;
  }

  CreateWebhookRequest._();

  factory CreateWebhookRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateWebhookRequest()..mergeFromBuffer(data, registry);
  factory CreateWebhookRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateWebhookRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateWebhookRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateWebhookRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'url')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..pPS(3, _omitFieldNames ? '' : 'eventTypes')
    ..aOS(4, _omitFieldNames ? '' : 'botId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateWebhookRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateWebhookRequest copyWith(void Function(CreateWebhookRequest) updates) =>
      super.copyWith((message) => updates(message as CreateWebhookRequest))
          as CreateWebhookRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateWebhookRequest() / CreateWebhookRequest.new instead')
  static CreateWebhookRequest create() => CreateWebhookRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateWebhookRequest._();
  @$core.override
  CreateWebhookRequest createEmptyInstance() => CreateWebhookRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateWebhookRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateWebhookRequest>(
          CreateWebhookRequest.$_createMessage);
  static CreateWebhookRequest? _defaultInstance;

  /// https URL, up to 2000 characters.
  @$pb.TagNumber(1)
  $core.String get url => $_getSZ(0);
  @$pb.TagNumber(1)
  set url($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearUrl() => $_clearField(1);

  /// Up to 200 characters.
  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get eventTypes => $_getList(2);

  /// Receive a bot's events instead of the caller's own.
  @$pb.TagNumber(4)
  $core.String get botId => $_getSZ(3);
  @$pb.TagNumber(4)
  set botId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBotId() => $_has(3);
  @$pb.TagNumber(4)
  void clearBotId() => $_clearField(4);
}

class CreateWebhookResponse extends $pb.GeneratedMessage {
  factory CreateWebhookResponse({
    Webhook? webhook,
    $core.String? secret,
  }) {
    final result = CreateWebhookResponse._();
    if (webhook != null) result.webhook = webhook;
    if (secret != null) result.secret = secret;
    return result;
  }

  CreateWebhookResponse._();

  factory CreateWebhookResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateWebhookResponse()..mergeFromBuffer(data, registry);
  factory CreateWebhookResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateWebhookResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateWebhookResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CreateWebhookResponse.$_createMessage)
    ..aOM<Webhook>(1, _omitFieldNames ? '' : 'webhook',
        subBuilder: Webhook.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'secret')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateWebhookResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateWebhookResponse copyWith(
          void Function(CreateWebhookResponse) updates) =>
      super.copyWith((message) => updates(message as CreateWebhookResponse))
          as CreateWebhookResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateWebhookResponse() / CreateWebhookResponse.new instead')
  static CreateWebhookResponse create() => CreateWebhookResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateWebhookResponse._();
  @$core.override
  CreateWebhookResponse createEmptyInstance() => CreateWebhookResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateWebhookResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateWebhookResponse>(
          CreateWebhookResponse.$_createMessage);
  static CreateWebhookResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Webhook get webhook => $_getN(0);
  @$pb.TagNumber(1)
  set webhook(Webhook value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhook() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhook() => $_clearField(1);
  @$pb.TagNumber(1)
  Webhook ensureWebhook() => $_ensure(0);

  /// `tkl_whs_…`; shown once.
  @$pb.TagNumber(2)
  $core.String get secret => $_getSZ(1);
  @$pb.TagNumber(2)
  set secret($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSecret() => $_has(1);
  @$pb.TagNumber(2)
  void clearSecret() => $_clearField(2);
}

class UpdateWebhookRequest extends $pb.GeneratedMessage {
  factory UpdateWebhookRequest({
    $core.String? webhookId,
    $core.String? url,
    $core.String? description,
    $core.Iterable<$core.String>? eventTypes,
    $core.bool? paused,
  }) {
    final result = UpdateWebhookRequest._();
    if (webhookId != null) result.webhookId = webhookId;
    if (url != null) result.url = url;
    if (description != null) result.description = description;
    if (eventTypes != null) result.eventTypes.addAll(eventTypes);
    if (paused != null) result.paused = paused;
    return result;
  }

  UpdateWebhookRequest._();

  factory UpdateWebhookRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateWebhookRequest()..mergeFromBuffer(data, registry);
  factory UpdateWebhookRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateWebhookRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateWebhookRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: UpdateWebhookRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'webhookId')
    ..aOS(2, _omitFieldNames ? '' : 'url')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..pPS(4, _omitFieldNames ? '' : 'eventTypes')
    ..aOB(5, _omitFieldNames ? '' : 'paused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateWebhookRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateWebhookRequest copyWith(void Function(UpdateWebhookRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateWebhookRequest))
          as UpdateWebhookRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateWebhookRequest() / UpdateWebhookRequest.new instead')
  static UpdateWebhookRequest create() => UpdateWebhookRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateWebhookRequest._();
  @$core.override
  UpdateWebhookRequest createEmptyInstance() => UpdateWebhookRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateWebhookRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateWebhookRequest>(
          UpdateWebhookRequest.$_createMessage);
  static UpdateWebhookRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get webhookId => $_getSZ(0);
  @$pb.TagNumber(1)
  set webhookId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhookId() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhookId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get url => $_getSZ(1);
  @$pb.TagNumber(2)
  set url($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUrl() => $_has(1);
  @$pb.TagNumber(2)
  void clearUrl() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get eventTypes => $_getList(3);

  @$pb.TagNumber(5)
  $core.bool get paused => $_getBF(4);
  @$pb.TagNumber(5)
  set paused($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPaused() => $_has(4);
  @$pb.TagNumber(5)
  void clearPaused() => $_clearField(5);
}

class UpdateWebhookResponse extends $pb.GeneratedMessage {
  factory UpdateWebhookResponse({
    Webhook? webhook,
  }) {
    final result = UpdateWebhookResponse._();
    if (webhook != null) result.webhook = webhook;
    return result;
  }

  UpdateWebhookResponse._();

  factory UpdateWebhookResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateWebhookResponse()..mergeFromBuffer(data, registry);
  factory UpdateWebhookResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateWebhookResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateWebhookResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: UpdateWebhookResponse.$_createMessage)
    ..aOM<Webhook>(1, _omitFieldNames ? '' : 'webhook',
        subBuilder: Webhook.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateWebhookResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateWebhookResponse copyWith(
          void Function(UpdateWebhookResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateWebhookResponse))
          as UpdateWebhookResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateWebhookResponse() / UpdateWebhookResponse.new instead')
  static UpdateWebhookResponse create() => UpdateWebhookResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateWebhookResponse._();
  @$core.override
  UpdateWebhookResponse createEmptyInstance() => UpdateWebhookResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateWebhookResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateWebhookResponse>(
          UpdateWebhookResponse.$_createMessage);
  static UpdateWebhookResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Webhook get webhook => $_getN(0);
  @$pb.TagNumber(1)
  set webhook(Webhook value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhook() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhook() => $_clearField(1);
  @$pb.TagNumber(1)
  Webhook ensureWebhook() => $_ensure(0);
}

class GetWebhookRequest extends $pb.GeneratedMessage {
  factory GetWebhookRequest({
    $core.String? webhookId,
  }) {
    final result = GetWebhookRequest._();
    if (webhookId != null) result.webhookId = webhookId;
    return result;
  }

  GetWebhookRequest._();

  factory GetWebhookRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetWebhookRequest()..mergeFromBuffer(data, registry);
  factory GetWebhookRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetWebhookRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetWebhookRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetWebhookRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'webhookId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetWebhookRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetWebhookRequest copyWith(void Function(GetWebhookRequest) updates) =>
      super.copyWith((message) => updates(message as GetWebhookRequest))
          as GetWebhookRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetWebhookRequest() / GetWebhookRequest.new instead')
  static GetWebhookRequest create() => GetWebhookRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetWebhookRequest._();
  @$core.override
  GetWebhookRequest createEmptyInstance() => GetWebhookRequest._();
  @$core.pragma('dart2js:noInline')
  static GetWebhookRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetWebhookRequest>(
          GetWebhookRequest.$_createMessage);
  static GetWebhookRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get webhookId => $_getSZ(0);
  @$pb.TagNumber(1)
  set webhookId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhookId() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhookId() => $_clearField(1);
}

class GetWebhookResponse extends $pb.GeneratedMessage {
  factory GetWebhookResponse({
    Webhook? webhook,
  }) {
    final result = GetWebhookResponse._();
    if (webhook != null) result.webhook = webhook;
    return result;
  }

  GetWebhookResponse._();

  factory GetWebhookResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetWebhookResponse()..mergeFromBuffer(data, registry);
  factory GetWebhookResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetWebhookResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetWebhookResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetWebhookResponse.$_createMessage)
    ..aOM<Webhook>(1, _omitFieldNames ? '' : 'webhook',
        subBuilder: Webhook.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetWebhookResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetWebhookResponse copyWith(void Function(GetWebhookResponse) updates) =>
      super.copyWith((message) => updates(message as GetWebhookResponse))
          as GetWebhookResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetWebhookResponse() / GetWebhookResponse.new instead')
  static GetWebhookResponse create() => GetWebhookResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetWebhookResponse._();
  @$core.override
  GetWebhookResponse createEmptyInstance() => GetWebhookResponse._();
  @$core.pragma('dart2js:noInline')
  static GetWebhookResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetWebhookResponse>(
          GetWebhookResponse.$_createMessage);
  static GetWebhookResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Webhook get webhook => $_getN(0);
  @$pb.TagNumber(1)
  set webhook(Webhook value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhook() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhook() => $_clearField(1);
  @$pb.TagNumber(1)
  Webhook ensureWebhook() => $_ensure(0);
}

class ListWebhooksRequest extends $pb.GeneratedMessage {
  factory ListWebhooksRequest({
    $core.String? botId,
  }) {
    final result = ListWebhooksRequest._();
    if (botId != null) result.botId = botId;
    return result;
  }

  ListWebhooksRequest._();

  factory ListWebhooksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListWebhooksRequest()..mergeFromBuffer(data, registry);
  factory ListWebhooksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListWebhooksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListWebhooksRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListWebhooksRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'botId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListWebhooksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListWebhooksRequest copyWith(void Function(ListWebhooksRequest) updates) =>
      super.copyWith((message) => updates(message as ListWebhooksRequest))
          as ListWebhooksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListWebhooksRequest() / ListWebhooksRequest.new instead')
  static ListWebhooksRequest create() => ListWebhooksRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListWebhooksRequest._();
  @$core.override
  ListWebhooksRequest createEmptyInstance() => ListWebhooksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListWebhooksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListWebhooksRequest>(
          ListWebhooksRequest.$_createMessage);
  static ListWebhooksRequest? _defaultInstance;

  /// List a bot's webhooks instead of the caller's own.
  @$pb.TagNumber(1)
  $core.String get botId => $_getSZ(0);
  @$pb.TagNumber(1)
  set botId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBotId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBotId() => $_clearField(1);
}

class ListWebhooksResponse extends $pb.GeneratedMessage {
  factory ListWebhooksResponse({
    $core.Iterable<Webhook>? webhooks,
  }) {
    final result = ListWebhooksResponse._();
    if (webhooks != null) result.webhooks.addAll(webhooks);
    return result;
  }

  ListWebhooksResponse._();

  factory ListWebhooksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListWebhooksResponse()..mergeFromBuffer(data, registry);
  factory ListWebhooksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListWebhooksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListWebhooksResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListWebhooksResponse.$_createMessage)
    ..pPM<Webhook>(1, _omitFieldNames ? '' : 'webhooks',
        subBuilder: Webhook.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListWebhooksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListWebhooksResponse copyWith(void Function(ListWebhooksResponse) updates) =>
      super.copyWith((message) => updates(message as ListWebhooksResponse))
          as ListWebhooksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListWebhooksResponse() / ListWebhooksResponse.new instead')
  static ListWebhooksResponse create() => ListWebhooksResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListWebhooksResponse._();
  @$core.override
  ListWebhooksResponse createEmptyInstance() => ListWebhooksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListWebhooksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListWebhooksResponse>(
          ListWebhooksResponse.$_createMessage);
  static ListWebhooksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Webhook> get webhooks => $_getList(0);
}

class DeleteWebhookRequest extends $pb.GeneratedMessage {
  factory DeleteWebhookRequest({
    $core.String? webhookId,
  }) {
    final result = DeleteWebhookRequest._();
    if (webhookId != null) result.webhookId = webhookId;
    return result;
  }

  DeleteWebhookRequest._();

  factory DeleteWebhookRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteWebhookRequest()..mergeFromBuffer(data, registry);
  factory DeleteWebhookRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteWebhookRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteWebhookRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeleteWebhookRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'webhookId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteWebhookRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteWebhookRequest copyWith(void Function(DeleteWebhookRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteWebhookRequest))
          as DeleteWebhookRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteWebhookRequest() / DeleteWebhookRequest.new instead')
  static DeleteWebhookRequest create() => DeleteWebhookRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteWebhookRequest._();
  @$core.override
  DeleteWebhookRequest createEmptyInstance() => DeleteWebhookRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteWebhookRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteWebhookRequest>(
          DeleteWebhookRequest.$_createMessage);
  static DeleteWebhookRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get webhookId => $_getSZ(0);
  @$pb.TagNumber(1)
  set webhookId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhookId() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhookId() => $_clearField(1);
}

class DeleteWebhookResponse extends $pb.GeneratedMessage {
  factory DeleteWebhookResponse() => DeleteWebhookResponse._();

  DeleteWebhookResponse._();

  factory DeleteWebhookResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteWebhookResponse()..mergeFromBuffer(data, registry);
  factory DeleteWebhookResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteWebhookResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteWebhookResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeleteWebhookResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteWebhookResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteWebhookResponse copyWith(
          void Function(DeleteWebhookResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteWebhookResponse))
          as DeleteWebhookResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteWebhookResponse() / DeleteWebhookResponse.new instead')
  static DeleteWebhookResponse create() => DeleteWebhookResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteWebhookResponse._();
  @$core.override
  DeleteWebhookResponse createEmptyInstance() => DeleteWebhookResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteWebhookResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteWebhookResponse>(
          DeleteWebhookResponse.$_createMessage);
  static DeleteWebhookResponse? _defaultInstance;
}

class RotateWebhookSecretRequest extends $pb.GeneratedMessage {
  factory RotateWebhookSecretRequest({
    $core.String? webhookId,
  }) {
    final result = RotateWebhookSecretRequest._();
    if (webhookId != null) result.webhookId = webhookId;
    return result;
  }

  RotateWebhookSecretRequest._();

  factory RotateWebhookSecretRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateWebhookSecretRequest()..mergeFromBuffer(data, registry);
  factory RotateWebhookSecretRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateWebhookSecretRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateWebhookSecretRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RotateWebhookSecretRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'webhookId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateWebhookSecretRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateWebhookSecretRequest copyWith(
          void Function(RotateWebhookSecretRequest) updates) =>
      super.copyWith(
              (message) => updates(message as RotateWebhookSecretRequest))
          as RotateWebhookSecretRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateWebhookSecretRequest() / RotateWebhookSecretRequest.new instead')
  static RotateWebhookSecretRequest create() => RotateWebhookSecretRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RotateWebhookSecretRequest._();
  @$core.override
  RotateWebhookSecretRequest createEmptyInstance() =>
      RotateWebhookSecretRequest._();
  @$core.pragma('dart2js:noInline')
  static RotateWebhookSecretRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateWebhookSecretRequest>(
          RotateWebhookSecretRequest.$_createMessage);
  static RotateWebhookSecretRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get webhookId => $_getSZ(0);
  @$pb.TagNumber(1)
  set webhookId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhookId() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhookId() => $_clearField(1);
}

class RotateWebhookSecretResponse extends $pb.GeneratedMessage {
  factory RotateWebhookSecretResponse({
    Webhook? webhook,
    $core.String? secret,
  }) {
    final result = RotateWebhookSecretResponse._();
    if (webhook != null) result.webhook = webhook;
    if (secret != null) result.secret = secret;
    return result;
  }

  RotateWebhookSecretResponse._();

  factory RotateWebhookSecretResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateWebhookSecretResponse()..mergeFromBuffer(data, registry);
  factory RotateWebhookSecretResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RotateWebhookSecretResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RotateWebhookSecretResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RotateWebhookSecretResponse.$_createMessage)
    ..aOM<Webhook>(1, _omitFieldNames ? '' : 'webhook',
        subBuilder: Webhook.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'secret')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateWebhookSecretResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RotateWebhookSecretResponse copyWith(
          void Function(RotateWebhookSecretResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RotateWebhookSecretResponse))
          as RotateWebhookSecretResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RotateWebhookSecretResponse() / RotateWebhookSecretResponse.new instead')
  static RotateWebhookSecretResponse create() =>
      RotateWebhookSecretResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RotateWebhookSecretResponse._();
  @$core.override
  RotateWebhookSecretResponse createEmptyInstance() =>
      RotateWebhookSecretResponse._();
  @$core.pragma('dart2js:noInline')
  static RotateWebhookSecretResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RotateWebhookSecretResponse>(
          RotateWebhookSecretResponse.$_createMessage);
  static RotateWebhookSecretResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Webhook get webhook => $_getN(0);
  @$pb.TagNumber(1)
  set webhook(Webhook value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhook() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhook() => $_clearField(1);
  @$pb.TagNumber(1)
  Webhook ensureWebhook() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get secret => $_getSZ(1);
  @$pb.TagNumber(2)
  set secret($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSecret() => $_has(1);
  @$pb.TagNumber(2)
  void clearSecret() => $_clearField(2);
}

class PingWebhookRequest extends $pb.GeneratedMessage {
  factory PingWebhookRequest({
    $core.String? webhookId,
  }) {
    final result = PingWebhookRequest._();
    if (webhookId != null) result.webhookId = webhookId;
    return result;
  }

  PingWebhookRequest._();

  factory PingWebhookRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PingWebhookRequest()..mergeFromBuffer(data, registry);
  factory PingWebhookRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PingWebhookRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PingWebhookRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: PingWebhookRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'webhookId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PingWebhookRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PingWebhookRequest copyWith(void Function(PingWebhookRequest) updates) =>
      super.copyWith((message) => updates(message as PingWebhookRequest))
          as PingWebhookRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PingWebhookRequest() / PingWebhookRequest.new instead')
  static PingWebhookRequest create() => PingWebhookRequest._();
  static $pb.GeneratedMessage $_createMessage() => PingWebhookRequest._();
  @$core.override
  PingWebhookRequest createEmptyInstance() => PingWebhookRequest._();
  @$core.pragma('dart2js:noInline')
  static PingWebhookRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PingWebhookRequest>(
          PingWebhookRequest.$_createMessage);
  static PingWebhookRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get webhookId => $_getSZ(0);
  @$pb.TagNumber(1)
  set webhookId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhookId() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhookId() => $_clearField(1);
}

class PingWebhookResponse extends $pb.GeneratedMessage {
  factory PingWebhookResponse({
    Delivery? delivery,
  }) {
    final result = PingWebhookResponse._();
    if (delivery != null) result.delivery = delivery;
    return result;
  }

  PingWebhookResponse._();

  factory PingWebhookResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PingWebhookResponse()..mergeFromBuffer(data, registry);
  factory PingWebhookResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PingWebhookResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PingWebhookResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: PingWebhookResponse.$_createMessage)
    ..aOM<Delivery>(1, _omitFieldNames ? '' : 'delivery',
        subBuilder: Delivery.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PingWebhookResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PingWebhookResponse copyWith(void Function(PingWebhookResponse) updates) =>
      super.copyWith((message) => updates(message as PingWebhookResponse))
          as PingWebhookResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use PingWebhookResponse() / PingWebhookResponse.new instead')
  static PingWebhookResponse create() => PingWebhookResponse._();
  static $pb.GeneratedMessage $_createMessage() => PingWebhookResponse._();
  @$core.override
  PingWebhookResponse createEmptyInstance() => PingWebhookResponse._();
  @$core.pragma('dart2js:noInline')
  static PingWebhookResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PingWebhookResponse>(
          PingWebhookResponse.$_createMessage);
  static PingWebhookResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Delivery get delivery => $_getN(0);
  @$pb.TagNumber(1)
  set delivery(Delivery value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDelivery() => $_has(0);
  @$pb.TagNumber(1)
  void clearDelivery() => $_clearField(1);
  @$pb.TagNumber(1)
  Delivery ensureDelivery() => $_ensure(0);
}

/// One try at delivering an event.
class DeliveryAttempt extends $pb.GeneratedMessage {
  factory DeliveryAttempt({
    $1.Timestamp? at,
    $core.int? statusCode,
    $core.int? latencyMs,
    $core.String? responseSnippet,
    $core.String? error,
  }) {
    final result = DeliveryAttempt._();
    if (at != null) result.at = at;
    if (statusCode != null) result.statusCode = statusCode;
    if (latencyMs != null) result.latencyMs = latencyMs;
    if (responseSnippet != null) result.responseSnippet = responseSnippet;
    if (error != null) result.error = error;
    return result;
  }

  DeliveryAttempt._();

  factory DeliveryAttempt.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeliveryAttempt()..mergeFromBuffer(data, registry);
  factory DeliveryAttempt.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeliveryAttempt()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeliveryAttempt',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeliveryAttempt.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'at',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'statusCode')
    ..aI(3, _omitFieldNames ? '' : 'latencyMs')
    ..aOS(4, _omitFieldNames ? '' : 'responseSnippet')
    ..aOS(5, _omitFieldNames ? '' : 'error')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeliveryAttempt clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeliveryAttempt copyWith(void Function(DeliveryAttempt) updates) =>
      super.copyWith((message) => updates(message as DeliveryAttempt))
          as DeliveryAttempt;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeliveryAttempt() / DeliveryAttempt.new instead')
  static DeliveryAttempt create() => DeliveryAttempt._();
  static $pb.GeneratedMessage $_createMessage() => DeliveryAttempt._();
  @$core.override
  DeliveryAttempt createEmptyInstance() => DeliveryAttempt._();
  @$core.pragma('dart2js:noInline')
  static DeliveryAttempt getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeliveryAttempt>(
          DeliveryAttempt.$_createMessage);
  static DeliveryAttempt? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Timestamp get at => $_getN(0);
  @$pb.TagNumber(1)
  set at($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureAt() => $_ensure(0);

  /// HTTP status of the answer; 0 when there was none.
  @$pb.TagNumber(2)
  $core.int get statusCode => $_getIZ(1);
  @$pb.TagNumber(2)
  set statusCode($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStatusCode() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatusCode() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get latencyMs => $_getIZ(2);
  @$pb.TagNumber(3)
  set latencyMs($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLatencyMs() => $_has(2);
  @$pb.TagNumber(3)
  void clearLatencyMs() => $_clearField(3);

  /// The first few hundred characters of the response body.
  @$pb.TagNumber(4)
  $core.String get responseSnippet => $_getSZ(3);
  @$pb.TagNumber(4)
  set responseSnippet($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasResponseSnippet() => $_has(3);
  @$pb.TagNumber(4)
  void clearResponseSnippet() => $_clearField(4);

  /// Why it failed when there was no answer (`timeout`, `connection failed`,
  /// `address not allowed`…).
  @$pb.TagNumber(5)
  $core.String get error => $_getSZ(4);
  @$pb.TagNumber(5)
  set error($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasError() => $_has(4);
  @$pb.TagNumber(5)
  void clearError() => $_clearField(5);
}

/// An event sent (or being sent) to a webhook.
class Delivery extends $pb.GeneratedMessage {
  factory Delivery({
    $core.String? id,
    $core.String? webhookId,
    $core.String? eventId,
    $core.String? eventType,
    DeliveryStatus? status,
    $core.int? attemptCount,
    $1.Timestamp? createdAt,
    $1.Timestamp? nextAttemptAt,
    $1.Timestamp? completedAt,
    $core.String? replayOf,
    $core.Iterable<DeliveryAttempt>? attempts,
    $core.String? payload,
  }) {
    final result = Delivery._();
    if (id != null) result.id = id;
    if (webhookId != null) result.webhookId = webhookId;
    if (eventId != null) result.eventId = eventId;
    if (eventType != null) result.eventType = eventType;
    if (status != null) result.status = status;
    if (attemptCount != null) result.attemptCount = attemptCount;
    if (createdAt != null) result.createdAt = createdAt;
    if (nextAttemptAt != null) result.nextAttemptAt = nextAttemptAt;
    if (completedAt != null) result.completedAt = completedAt;
    if (replayOf != null) result.replayOf = replayOf;
    if (attempts != null) result.attempts.addAll(attempts);
    if (payload != null) result.payload = payload;
    return result;
  }

  Delivery._();

  factory Delivery.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Delivery()..mergeFromBuffer(data, registry);
  factory Delivery.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Delivery()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Delivery',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: Delivery.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'webhookId')
    ..aOS(3, _omitFieldNames ? '' : 'eventId')
    ..aOS(4, _omitFieldNames ? '' : 'eventType')
    ..aE<DeliveryStatus>(5, _omitFieldNames ? '' : 'status',
        enumValues: DeliveryStatus.values)
    ..aI(6, _omitFieldNames ? '' : 'attemptCount')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'nextAttemptAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'completedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(10, _omitFieldNames ? '' : 'replayOf')
    ..pPM<DeliveryAttempt>(11, _omitFieldNames ? '' : 'attempts',
        subBuilder: DeliveryAttempt.$_createMessage)
    ..aOS(12, _omitFieldNames ? '' : 'payload')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Delivery clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Delivery copyWith(void Function(Delivery) updates) =>
      super.copyWith((message) => updates(message as Delivery)) as Delivery;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Delivery() / Delivery.new instead')
  static Delivery create() => Delivery._();
  static $pb.GeneratedMessage $_createMessage() => Delivery._();
  @$core.override
  Delivery createEmptyInstance() => Delivery._();
  @$core.pragma('dart2js:noInline')
  static Delivery getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Delivery>(Delivery.$_createMessage);
  static Delivery? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get webhookId => $_getSZ(1);
  @$pb.TagNumber(2)
  set webhookId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasWebhookId() => $_has(1);
  @$pb.TagNumber(2)
  void clearWebhookId() => $_clearField(2);

  /// The `id` of the event; stays the same across retries and replays.
  @$pb.TagNumber(3)
  $core.String get eventId => $_getSZ(2);
  @$pb.TagNumber(3)
  set eventId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEventId() => $_has(2);
  @$pb.TagNumber(3)
  void clearEventId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get eventType => $_getSZ(3);
  @$pb.TagNumber(4)
  set eventType($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEventType() => $_has(3);
  @$pb.TagNumber(4)
  void clearEventType() => $_clearField(4);

  @$pb.TagNumber(5)
  DeliveryStatus get status => $_getN(4);
  @$pb.TagNumber(5)
  set status(DeliveryStatus value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStatus() => $_has(4);
  @$pb.TagNumber(5)
  void clearStatus() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.int get attemptCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set attemptCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAttemptCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearAttemptCount() => $_clearField(6);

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

  @$pb.TagNumber(8)
  $1.Timestamp get nextAttemptAt => $_getN(7);
  @$pb.TagNumber(8)
  set nextAttemptAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasNextAttemptAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearNextAttemptAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureNextAttemptAt() => $_ensure(7);

  @$pb.TagNumber(9)
  $1.Timestamp get completedAt => $_getN(8);
  @$pb.TagNumber(9)
  set completedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCompletedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearCompletedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureCompletedAt() => $_ensure(8);

  /// The delivery this one replays, if any.
  @$pb.TagNumber(10)
  $core.String get replayOf => $_getSZ(9);
  @$pb.TagNumber(10)
  set replayOf($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasReplayOf() => $_has(9);
  @$pb.TagNumber(10)
  void clearReplayOf() => $_clearField(10);

  /// The last attempt (all of them in `GetDelivery`).
  @$pb.TagNumber(11)
  $pb.PbList<DeliveryAttempt> get attempts => $_getList(10);

  /// The JSON body that is sent. Only set by `GetDelivery` and `PingWebhook`.
  @$pb.TagNumber(12)
  $core.String get payload => $_getSZ(11);
  @$pb.TagNumber(12)
  set payload($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasPayload() => $_has(11);
  @$pb.TagNumber(12)
  void clearPayload() => $_clearField(12);
}

class ListDeliveriesRequest extends $pb.GeneratedMessage {
  factory ListDeliveriesRequest({
    $core.String? webhookId,
    $0.PageRequest? page,
    DeliveryStatus? status,
  }) {
    final result = ListDeliveriesRequest._();
    if (webhookId != null) result.webhookId = webhookId;
    if (page != null) result.page = page;
    if (status != null) result.status = status;
    return result;
  }

  ListDeliveriesRequest._();

  factory ListDeliveriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeliveriesRequest()..mergeFromBuffer(data, registry);
  factory ListDeliveriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeliveriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDeliveriesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListDeliveriesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'webhookId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aE<DeliveryStatus>(3, _omitFieldNames ? '' : 'status',
        enumValues: DeliveryStatus.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeliveriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeliveriesRequest copyWith(
          void Function(ListDeliveriesRequest) updates) =>
      super.copyWith((message) => updates(message as ListDeliveriesRequest))
          as ListDeliveriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListDeliveriesRequest() / ListDeliveriesRequest.new instead')
  static ListDeliveriesRequest create() => ListDeliveriesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListDeliveriesRequest._();
  @$core.override
  ListDeliveriesRequest createEmptyInstance() => ListDeliveriesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListDeliveriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDeliveriesRequest>(
          ListDeliveriesRequest.$_createMessage);
  static ListDeliveriesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get webhookId => $_getSZ(0);
  @$pb.TagNumber(1)
  set webhookId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWebhookId() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebhookId() => $_clearField(1);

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

  /// Only deliveries in this state; unspecified = all.
  @$pb.TagNumber(3)
  DeliveryStatus get status => $_getN(2);
  @$pb.TagNumber(3)
  set status(DeliveryStatus value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStatus() => $_has(2);
  @$pb.TagNumber(3)
  void clearStatus() => $_clearField(3);
}

class ListDeliveriesResponse extends $pb.GeneratedMessage {
  factory ListDeliveriesResponse({
    $core.Iterable<Delivery>? deliveries,
    $0.PageInfo? page,
  }) {
    final result = ListDeliveriesResponse._();
    if (deliveries != null) result.deliveries.addAll(deliveries);
    if (page != null) result.page = page;
    return result;
  }

  ListDeliveriesResponse._();

  factory ListDeliveriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeliveriesResponse()..mergeFromBuffer(data, registry);
  factory ListDeliveriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeliveriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDeliveriesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListDeliveriesResponse.$_createMessage)
    ..pPM<Delivery>(1, _omitFieldNames ? '' : 'deliveries',
        subBuilder: Delivery.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeliveriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeliveriesResponse copyWith(
          void Function(ListDeliveriesResponse) updates) =>
      super.copyWith((message) => updates(message as ListDeliveriesResponse))
          as ListDeliveriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListDeliveriesResponse() / ListDeliveriesResponse.new instead')
  static ListDeliveriesResponse create() => ListDeliveriesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListDeliveriesResponse._();
  @$core.override
  ListDeliveriesResponse createEmptyInstance() => ListDeliveriesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListDeliveriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDeliveriesResponse>(
          ListDeliveriesResponse.$_createMessage);
  static ListDeliveriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Delivery> get deliveries => $_getList(0);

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

class GetDeliveryRequest extends $pb.GeneratedMessage {
  factory GetDeliveryRequest({
    $core.String? deliveryId,
  }) {
    final result = GetDeliveryRequest._();
    if (deliveryId != null) result.deliveryId = deliveryId;
    return result;
  }

  GetDeliveryRequest._();

  factory GetDeliveryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeliveryRequest()..mergeFromBuffer(data, registry);
  factory GetDeliveryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeliveryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDeliveryRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetDeliveryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'deliveryId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeliveryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeliveryRequest copyWith(void Function(GetDeliveryRequest) updates) =>
      super.copyWith((message) => updates(message as GetDeliveryRequest))
          as GetDeliveryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDeliveryRequest() / GetDeliveryRequest.new instead')
  static GetDeliveryRequest create() => GetDeliveryRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDeliveryRequest._();
  @$core.override
  GetDeliveryRequest createEmptyInstance() => GetDeliveryRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDeliveryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDeliveryRequest>(
          GetDeliveryRequest.$_createMessage);
  static GetDeliveryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get deliveryId => $_getSZ(0);
  @$pb.TagNumber(1)
  set deliveryId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeliveryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeliveryId() => $_clearField(1);
}

class GetDeliveryResponse extends $pb.GeneratedMessage {
  factory GetDeliveryResponse({
    Delivery? delivery,
  }) {
    final result = GetDeliveryResponse._();
    if (delivery != null) result.delivery = delivery;
    return result;
  }

  GetDeliveryResponse._();

  factory GetDeliveryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeliveryResponse()..mergeFromBuffer(data, registry);
  factory GetDeliveryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDeliveryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDeliveryResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetDeliveryResponse.$_createMessage)
    ..aOM<Delivery>(1, _omitFieldNames ? '' : 'delivery',
        subBuilder: Delivery.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeliveryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDeliveryResponse copyWith(void Function(GetDeliveryResponse) updates) =>
      super.copyWith((message) => updates(message as GetDeliveryResponse))
          as GetDeliveryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetDeliveryResponse() / GetDeliveryResponse.new instead')
  static GetDeliveryResponse create() => GetDeliveryResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDeliveryResponse._();
  @$core.override
  GetDeliveryResponse createEmptyInstance() => GetDeliveryResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDeliveryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDeliveryResponse>(
          GetDeliveryResponse.$_createMessage);
  static GetDeliveryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Delivery get delivery => $_getN(0);
  @$pb.TagNumber(1)
  set delivery(Delivery value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDelivery() => $_has(0);
  @$pb.TagNumber(1)
  void clearDelivery() => $_clearField(1);
  @$pb.TagNumber(1)
  Delivery ensureDelivery() => $_ensure(0);
}

class ReplayDeliveryRequest extends $pb.GeneratedMessage {
  factory ReplayDeliveryRequest({
    $core.String? deliveryId,
  }) {
    final result = ReplayDeliveryRequest._();
    if (deliveryId != null) result.deliveryId = deliveryId;
    return result;
  }

  ReplayDeliveryRequest._();

  factory ReplayDeliveryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplayDeliveryRequest()..mergeFromBuffer(data, registry);
  factory ReplayDeliveryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplayDeliveryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReplayDeliveryRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ReplayDeliveryRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'deliveryId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplayDeliveryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplayDeliveryRequest copyWith(
          void Function(ReplayDeliveryRequest) updates) =>
      super.copyWith((message) => updates(message as ReplayDeliveryRequest))
          as ReplayDeliveryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReplayDeliveryRequest() / ReplayDeliveryRequest.new instead')
  static ReplayDeliveryRequest create() => ReplayDeliveryRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReplayDeliveryRequest._();
  @$core.override
  ReplayDeliveryRequest createEmptyInstance() => ReplayDeliveryRequest._();
  @$core.pragma('dart2js:noInline')
  static ReplayDeliveryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReplayDeliveryRequest>(
          ReplayDeliveryRequest.$_createMessage);
  static ReplayDeliveryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get deliveryId => $_getSZ(0);
  @$pb.TagNumber(1)
  set deliveryId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeliveryId() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeliveryId() => $_clearField(1);
}

class ReplayDeliveryResponse extends $pb.GeneratedMessage {
  factory ReplayDeliveryResponse({
    Delivery? delivery,
  }) {
    final result = ReplayDeliveryResponse._();
    if (delivery != null) result.delivery = delivery;
    return result;
  }

  ReplayDeliveryResponse._();

  factory ReplayDeliveryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplayDeliveryResponse()..mergeFromBuffer(data, registry);
  factory ReplayDeliveryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReplayDeliveryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReplayDeliveryResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ReplayDeliveryResponse.$_createMessage)
    ..aOM<Delivery>(1, _omitFieldNames ? '' : 'delivery',
        subBuilder: Delivery.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplayDeliveryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReplayDeliveryResponse copyWith(
          void Function(ReplayDeliveryResponse) updates) =>
      super.copyWith((message) => updates(message as ReplayDeliveryResponse))
          as ReplayDeliveryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReplayDeliveryResponse() / ReplayDeliveryResponse.new instead')
  static ReplayDeliveryResponse create() => ReplayDeliveryResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReplayDeliveryResponse._();
  @$core.override
  ReplayDeliveryResponse createEmptyInstance() => ReplayDeliveryResponse._();
  @$core.pragma('dart2js:noInline')
  static ReplayDeliveryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReplayDeliveryResponse>(
          ReplayDeliveryResponse.$_createMessage);
  static ReplayDeliveryResponse? _defaultInstance;

  /// The new delivery.
  @$pb.TagNumber(1)
  Delivery get delivery => $_getN(0);
  @$pb.TagNumber(1)
  set delivery(Delivery value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDelivery() => $_has(0);
  @$pb.TagNumber(1)
  void clearDelivery() => $_clearField(1);
  @$pb.TagNumber(1)
  Delivery ensureDelivery() => $_ensure(0);
}

class ApiMethod extends $pb.GeneratedMessage {
  factory ApiMethod({
    $core.String? name,
    $core.String? service,
    $core.String? path,
    $core.String? description,
    $core.String? requestType,
    $core.String? responseType,
    $core.bool? clientStreaming,
    $core.bool? serverStreaming,
    ApiAccess? access,
    $core.String? scope,
    $core.String? requestSchema,
    $core.String? responseSchema,
  }) {
    final result = ApiMethod._();
    if (name != null) result.name = name;
    if (service != null) result.service = service;
    if (path != null) result.path = path;
    if (description != null) result.description = description;
    if (requestType != null) result.requestType = requestType;
    if (responseType != null) result.responseType = responseType;
    if (clientStreaming != null) result.clientStreaming = clientStreaming;
    if (serverStreaming != null) result.serverStreaming = serverStreaming;
    if (access != null) result.access = access;
    if (scope != null) result.scope = scope;
    if (requestSchema != null) result.requestSchema = requestSchema;
    if (responseSchema != null) result.responseSchema = responseSchema;
    return result;
  }

  ApiMethod._();

  factory ApiMethod.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApiMethod()..mergeFromBuffer(data, registry);
  factory ApiMethod.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApiMethod()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApiMethod',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ApiMethod.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'service')
    ..aOS(3, _omitFieldNames ? '' : 'path')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aOS(5, _omitFieldNames ? '' : 'requestType')
    ..aOS(6, _omitFieldNames ? '' : 'responseType')
    ..aOB(7, _omitFieldNames ? '' : 'clientStreaming')
    ..aOB(8, _omitFieldNames ? '' : 'serverStreaming')
    ..aE<ApiAccess>(9, _omitFieldNames ? '' : 'access',
        enumValues: ApiAccess.values)
    ..aOS(10, _omitFieldNames ? '' : 'scope')
    ..aOS(11, _omitFieldNames ? '' : 'requestSchema')
    ..aOS(12, _omitFieldNames ? '' : 'responseSchema')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApiMethod clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApiMethod copyWith(void Function(ApiMethod) updates) =>
      super.copyWith((message) => updates(message as ApiMethod)) as ApiMethod;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ApiMethod() / ApiMethod.new instead')
  static ApiMethod create() => ApiMethod._();
  static $pb.GeneratedMessage $_createMessage() => ApiMethod._();
  @$core.override
  ApiMethod createEmptyInstance() => ApiMethod._();
  @$core.pragma('dart2js:noInline')
  static ApiMethod getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApiMethod>(ApiMethod.$_createMessage);
  static ApiMethod? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// `tokuly.notes.v1.NoteService`.
  @$pb.TagNumber(2)
  $core.String get service => $_getSZ(1);
  @$pb.TagNumber(2)
  set service($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasService() => $_has(1);
  @$pb.TagNumber(2)
  void clearService() => $_clearField(2);

  /// What to POST to: `/tokuly.notes.v1.NoteService/CreateNote`.
  @$pb.TagNumber(3)
  $core.String get path => $_getSZ(2);
  @$pb.TagNumber(3)
  set path($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPath() => $_has(2);
  @$pb.TagNumber(3)
  void clearPath() => $_clearField(3);

  /// The comment on the RPC in the proto file.
  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  /// Full message names, e.g. `tokuly.notes.v1.CreateNoteRequest`.
  @$pb.TagNumber(5)
  $core.String get requestType => $_getSZ(4);
  @$pb.TagNumber(5)
  set requestType($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRequestType() => $_has(4);
  @$pb.TagNumber(5)
  void clearRequestType() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get responseType => $_getSZ(5);
  @$pb.TagNumber(6)
  set responseType($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasResponseType() => $_has(5);
  @$pb.TagNumber(6)
  void clearResponseType() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.bool get clientStreaming => $_getBF(6);
  @$pb.TagNumber(7)
  set clientStreaming($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasClientStreaming() => $_has(6);
  @$pb.TagNumber(7)
  void clearClientStreaming() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get serverStreaming => $_getBF(7);
  @$pb.TagNumber(8)
  set serverStreaming($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasServerStreaming() => $_has(7);
  @$pb.TagNumber(8)
  void clearServerStreaming() => $_clearField(8);

  @$pb.TagNumber(9)
  ApiAccess get access => $_getN(8);
  @$pb.TagNumber(9)
  set access(ApiAccess value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasAccess() => $_has(8);
  @$pb.TagNumber(9)
  void clearAccess() => $_clearField(9);

  /// The scopes needed when `access` is SCOPE, space separated: usually one
  /// (`<domain>:read` or `<domain>:write`), more where an RPC of one domain
  /// carries another's data (`feed:read geo:read`).
  @$pb.TagNumber(10)
  $core.String get scope => $_getSZ(9);
  @$pb.TagNumber(10)
  set scope($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasScope() => $_has(9);
  @$pb.TagNumber(10)
  void clearScope() => $_clearField(10);

  /// JSON Schema (2020-12) of the request and response in their JSON form,
  /// with the comments of the proto file as descriptions. Only `GetMethod`
  /// fills these.
  @$pb.TagNumber(11)
  $core.String get requestSchema => $_getSZ(10);
  @$pb.TagNumber(11)
  set requestSchema($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasRequestSchema() => $_has(10);
  @$pb.TagNumber(11)
  void clearRequestSchema() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.String get responseSchema => $_getSZ(11);
  @$pb.TagNumber(12)
  set responseSchema($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasResponseSchema() => $_has(11);
  @$pb.TagNumber(12)
  void clearResponseSchema() => $_clearField(12);
}

class ApiService extends $pb.GeneratedMessage {
  factory ApiService({
    $core.String? name,
    $core.String? domain,
    $core.String? description,
    $core.Iterable<ApiMethod>? methods,
  }) {
    final result = ApiService._();
    if (name != null) result.name = name;
    if (domain != null) result.domain = domain;
    if (description != null) result.description = description;
    if (methods != null) result.methods.addAll(methods);
    return result;
  }

  ApiService._();

  factory ApiService.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApiService()..mergeFromBuffer(data, registry);
  factory ApiService.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApiService()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApiService',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ApiService.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'domain')
    ..aOS(3, _omitFieldNames ? '' : 'description')
    ..pPM<ApiMethod>(4, _omitFieldNames ? '' : 'methods',
        subBuilder: ApiMethod.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApiService clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApiService copyWith(void Function(ApiService) updates) =>
      super.copyWith((message) => updates(message as ApiService)) as ApiService;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ApiService() / ApiService.new instead')
  static ApiService create() => ApiService._();
  static $pb.GeneratedMessage $_createMessage() => ApiService._();
  @$core.override
  ApiService createEmptyInstance() => ApiService._();
  @$core.pragma('dart2js:noInline')
  static ApiService getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApiService>(ApiService.$_createMessage);
  static ApiService? _defaultInstance;

  /// `tokuly.notes.v1.NoteService`.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// `notes`.
  @$pb.TagNumber(2)
  $core.String get domain => $_getSZ(1);
  @$pb.TagNumber(2)
  set domain($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDomain() => $_has(1);
  @$pb.TagNumber(2)
  void clearDomain() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get description => $_getSZ(2);
  @$pb.TagNumber(3)
  set description($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDescription() => $_has(2);
  @$pb.TagNumber(3)
  void clearDescription() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<ApiMethod> get methods => $_getList(3);
}

class ListServicesRequest extends $pb.GeneratedMessage {
  factory ListServicesRequest({
    $core.String? domain,
  }) {
    final result = ListServicesRequest._();
    if (domain != null) result.domain = domain;
    return result;
  }

  ListServicesRequest._();

  factory ListServicesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServicesRequest()..mergeFromBuffer(data, registry);
  factory ListServicesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServicesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListServicesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListServicesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'domain')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServicesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServicesRequest copyWith(void Function(ListServicesRequest) updates) =>
      super.copyWith((message) => updates(message as ListServicesRequest))
          as ListServicesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListServicesRequest() / ListServicesRequest.new instead')
  static ListServicesRequest create() => ListServicesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListServicesRequest._();
  @$core.override
  ListServicesRequest createEmptyInstance() => ListServicesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListServicesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListServicesRequest>(
          ListServicesRequest.$_createMessage);
  static ListServicesRequest? _defaultInstance;

  /// Only this domain (`notes`); empty = all.
  @$pb.TagNumber(1)
  $core.String get domain => $_getSZ(0);
  @$pb.TagNumber(1)
  set domain($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDomain() => $_has(0);
  @$pb.TagNumber(1)
  void clearDomain() => $_clearField(1);
}

class ListServicesResponse extends $pb.GeneratedMessage {
  factory ListServicesResponse({
    $core.Iterable<ApiService>? services,
  }) {
    final result = ListServicesResponse._();
    if (services != null) result.services.addAll(services);
    return result;
  }

  ListServicesResponse._();

  factory ListServicesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServicesResponse()..mergeFromBuffer(data, registry);
  factory ListServicesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServicesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListServicesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListServicesResponse.$_createMessage)
    ..pPM<ApiService>(1, _omitFieldNames ? '' : 'services',
        subBuilder: ApiService.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServicesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServicesResponse copyWith(void Function(ListServicesResponse) updates) =>
      super.copyWith((message) => updates(message as ListServicesResponse))
          as ListServicesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListServicesResponse() / ListServicesResponse.new instead')
  static ListServicesResponse create() => ListServicesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListServicesResponse._();
  @$core.override
  ListServicesResponse createEmptyInstance() => ListServicesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListServicesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListServicesResponse>(
          ListServicesResponse.$_createMessage);
  static ListServicesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ApiService> get services => $_getList(0);
}

class GetMethodRequest extends $pb.GeneratedMessage {
  factory GetMethodRequest({
    $core.String? path,
  }) {
    final result = GetMethodRequest._();
    if (path != null) result.path = path;
    return result;
  }

  GetMethodRequest._();

  factory GetMethodRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMethodRequest()..mergeFromBuffer(data, registry);
  factory GetMethodRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMethodRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMethodRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetMethodRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'path')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMethodRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMethodRequest copyWith(void Function(GetMethodRequest) updates) =>
      super.copyWith((message) => updates(message as GetMethodRequest))
          as GetMethodRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMethodRequest() / GetMethodRequest.new instead')
  static GetMethodRequest create() => GetMethodRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMethodRequest._();
  @$core.override
  GetMethodRequest createEmptyInstance() => GetMethodRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMethodRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMethodRequest>(
          GetMethodRequest.$_createMessage);
  static GetMethodRequest? _defaultInstance;

  /// `/tokuly.notes.v1.NoteService/CreateNote`, with or without the slash.
  @$pb.TagNumber(1)
  $core.String get path => $_getSZ(0);
  @$pb.TagNumber(1)
  set path($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPath() => $_has(0);
  @$pb.TagNumber(1)
  void clearPath() => $_clearField(1);
}

class GetMethodResponse extends $pb.GeneratedMessage {
  factory GetMethodResponse({
    ApiMethod? method,
  }) {
    final result = GetMethodResponse._();
    if (method != null) result.method = method;
    return result;
  }

  GetMethodResponse._();

  factory GetMethodResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMethodResponse()..mergeFromBuffer(data, registry);
  factory GetMethodResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMethodResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMethodResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetMethodResponse.$_createMessage)
    ..aOM<ApiMethod>(1, _omitFieldNames ? '' : 'method',
        subBuilder: ApiMethod.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMethodResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMethodResponse copyWith(void Function(GetMethodResponse) updates) =>
      super.copyWith((message) => updates(message as GetMethodResponse))
          as GetMethodResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMethodResponse() / GetMethodResponse.new instead')
  static GetMethodResponse create() => GetMethodResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMethodResponse._();
  @$core.override
  GetMethodResponse createEmptyInstance() => GetMethodResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMethodResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMethodResponse>(
          GetMethodResponse.$_createMessage);
  static GetMethodResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ApiMethod get method => $_getN(0);
  @$pb.TagNumber(1)
  set method(ApiMethod value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMethod() => $_has(0);
  @$pb.TagNumber(1)
  void clearMethod() => $_clearField(1);
  @$pb.TagNumber(1)
  ApiMethod ensureMethod() => $_ensure(0);
}

enum GetUsageRequest_Subject { tokenId, appId, botId, notSet }

class GetUsageRequest extends $pb.GeneratedMessage {
  factory GetUsageRequest({
    $core.String? tokenId,
    $core.String? appId,
    $core.String? botId,
    $core.int? days,
  }) {
    final result = GetUsageRequest._();
    if (tokenId != null) result.tokenId = tokenId;
    if (appId != null) result.appId = appId;
    if (botId != null) result.botId = botId;
    if (days != null) result.days = days;
    return result;
  }

  GetUsageRequest._();

  factory GetUsageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUsageRequest()..mergeFromBuffer(data, registry);
  factory GetUsageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUsageRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, GetUsageRequest_Subject>
      _GetUsageRequest_SubjectByTag = {
    1: GetUsageRequest_Subject.tokenId,
    2: GetUsageRequest_Subject.appId,
    3: GetUsageRequest_Subject.botId,
    0: GetUsageRequest_Subject.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUsageRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetUsageRequest.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'tokenId')
    ..aOS(2, _omitFieldNames ? '' : 'appId')
    ..aOS(3, _omitFieldNames ? '' : 'botId')
    ..aI(4, _omitFieldNames ? '' : 'days')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUsageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUsageRequest copyWith(void Function(GetUsageRequest) updates) =>
      super.copyWith((message) => updates(message as GetUsageRequest))
          as GetUsageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetUsageRequest() / GetUsageRequest.new instead')
  static GetUsageRequest create() => GetUsageRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetUsageRequest._();
  @$core.override
  GetUsageRequest createEmptyInstance() => GetUsageRequest._();
  @$core.pragma('dart2js:noInline')
  static GetUsageRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetUsageRequest>(
          GetUsageRequest.$_createMessage);
  static GetUsageRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  GetUsageRequest_Subject whichSubject() =>
      _GetUsageRequest_SubjectByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearSubject() => $_clearField($_whichOneof(0));

  /// One of the caller's personal access tokens.
  @$pb.TagNumber(1)
  $core.String get tokenId => $_getSZ(0);
  @$pb.TagNumber(1)
  set tokenId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTokenId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTokenId() => $_clearField(1);

  /// An application the caller owns (all of its users together).
  @$pb.TagNumber(2)
  $core.String get appId => $_getSZ(1);
  @$pb.TagNumber(2)
  set appId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAppId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAppId() => $_clearField(2);

  /// A bot the caller owns (all of its tokens together).
  @$pb.TagNumber(3)
  $core.String get botId => $_getSZ(2);
  @$pb.TagNumber(3)
  set botId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBotId() => $_has(2);
  @$pb.TagNumber(3)
  void clearBotId() => $_clearField(3);

  /// 1-90; 0 = 30.
  @$pb.TagNumber(4)
  $core.int get days => $_getIZ(3);
  @$pb.TagNumber(4)
  set days($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDays() => $_has(3);
  @$pb.TagNumber(4)
  void clearDays() => $_clearField(4);
}

class UsageDay extends $pb.GeneratedMessage {
  factory UsageDay({
    $core.String? date,
    $fixnum.Int64? requests,
    $fixnum.Int64? errors,
  }) {
    final result = UsageDay._();
    if (date != null) result.date = date;
    if (requests != null) result.requests = requests;
    if (errors != null) result.errors = errors;
    return result;
  }

  UsageDay._();

  factory UsageDay.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UsageDay()..mergeFromBuffer(data, registry);
  factory UsageDay.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UsageDay()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UsageDay',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: UsageDay.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aInt64(2, _omitFieldNames ? '' : 'requests')
    ..aInt64(3, _omitFieldNames ? '' : 'errors')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UsageDay clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UsageDay copyWith(void Function(UsageDay) updates) =>
      super.copyWith((message) => updates(message as UsageDay)) as UsageDay;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UsageDay() / UsageDay.new instead')
  static UsageDay create() => UsageDay._();
  static $pb.GeneratedMessage $_createMessage() => UsageDay._();
  @$core.override
  UsageDay createEmptyInstance() => UsageDay._();
  @$core.pragma('dart2js:noInline')
  static UsageDay getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UsageDay>(UsageDay.$_createMessage);
  static UsageDay? _defaultInstance;

  /// `YYYY-MM-DD` (UTC).
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get requests => $_getI64(1);
  @$pb.TagNumber(2)
  set requests($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRequests() => $_has(1);
  @$pb.TagNumber(2)
  void clearRequests() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get errors => $_getI64(2);
  @$pb.TagNumber(3)
  set errors($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasErrors() => $_has(2);
  @$pb.TagNumber(3)
  void clearErrors() => $_clearField(3);
}

class UsageMethod extends $pb.GeneratedMessage {
  factory UsageMethod({
    $core.String? procedure,
    $fixnum.Int64? requests,
    $fixnum.Int64? errors,
    $core.int? averageMs,
  }) {
    final result = UsageMethod._();
    if (procedure != null) result.procedure = procedure;
    if (requests != null) result.requests = requests;
    if (errors != null) result.errors = errors;
    if (averageMs != null) result.averageMs = averageMs;
    return result;
  }

  UsageMethod._();

  factory UsageMethod.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UsageMethod()..mergeFromBuffer(data, registry);
  factory UsageMethod.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UsageMethod()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UsageMethod',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: UsageMethod.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'procedure')
    ..aInt64(2, _omitFieldNames ? '' : 'requests')
    ..aInt64(3, _omitFieldNames ? '' : 'errors')
    ..aI(4, _omitFieldNames ? '' : 'averageMs')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UsageMethod clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UsageMethod copyWith(void Function(UsageMethod) updates) =>
      super.copyWith((message) => updates(message as UsageMethod))
          as UsageMethod;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UsageMethod() / UsageMethod.new instead')
  static UsageMethod create() => UsageMethod._();
  static $pb.GeneratedMessage $_createMessage() => UsageMethod._();
  @$core.override
  UsageMethod createEmptyInstance() => UsageMethod._();
  @$core.pragma('dart2js:noInline')
  static UsageMethod getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UsageMethod>(
          UsageMethod.$_createMessage);
  static UsageMethod? _defaultInstance;

  /// `tokuly.notes.v1.NoteService/CreateNote`.
  @$pb.TagNumber(1)
  $core.String get procedure => $_getSZ(0);
  @$pb.TagNumber(1)
  set procedure($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasProcedure() => $_has(0);
  @$pb.TagNumber(1)
  void clearProcedure() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get requests => $_getI64(1);
  @$pb.TagNumber(2)
  set requests($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRequests() => $_has(1);
  @$pb.TagNumber(2)
  void clearRequests() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get errors => $_getI64(2);
  @$pb.TagNumber(3)
  set errors($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasErrors() => $_has(2);
  @$pb.TagNumber(3)
  void clearErrors() => $_clearField(3);

  /// Mean time to answer, in milliseconds.
  @$pb.TagNumber(4)
  $core.int get averageMs => $_getIZ(3);
  @$pb.TagNumber(4)
  set averageMs($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAverageMs() => $_has(3);
  @$pb.TagNumber(4)
  void clearAverageMs() => $_clearField(4);
}

class GetUsageResponse extends $pb.GeneratedMessage {
  factory GetUsageResponse({
    $fixnum.Int64? requests,
    $fixnum.Int64? errors,
    $core.Iterable<UsageDay>? days,
    $core.Iterable<UsageMethod>? methods,
  }) {
    final result = GetUsageResponse._();
    if (requests != null) result.requests = requests;
    if (errors != null) result.errors = errors;
    if (days != null) result.days.addAll(days);
    if (methods != null) result.methods.addAll(methods);
    return result;
  }

  GetUsageResponse._();

  factory GetUsageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUsageResponse()..mergeFromBuffer(data, registry);
  factory GetUsageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUsageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUsageResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetUsageResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'requests')
    ..aInt64(2, _omitFieldNames ? '' : 'errors')
    ..pPM<UsageDay>(3, _omitFieldNames ? '' : 'days',
        subBuilder: UsageDay.$_createMessage)
    ..pPM<UsageMethod>(4, _omitFieldNames ? '' : 'methods',
        subBuilder: UsageMethod.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUsageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUsageResponse copyWith(void Function(GetUsageResponse) updates) =>
      super.copyWith((message) => updates(message as GetUsageResponse))
          as GetUsageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetUsageResponse() / GetUsageResponse.new instead')
  static GetUsageResponse create() => GetUsageResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetUsageResponse._();
  @$core.override
  GetUsageResponse createEmptyInstance() => GetUsageResponse._();
  @$core.pragma('dart2js:noInline')
  static GetUsageResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetUsageResponse>(
          GetUsageResponse.$_createMessage);
  static GetUsageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get requests => $_getI64(0);
  @$pb.TagNumber(1)
  set requests($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRequests() => $_has(0);
  @$pb.TagNumber(1)
  void clearRequests() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get errors => $_getI64(1);
  @$pb.TagNumber(2)
  set errors($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasErrors() => $_has(1);
  @$pb.TagNumber(2)
  void clearErrors() => $_clearField(2);

  /// One entry per day with traffic, oldest first.
  @$pb.TagNumber(3)
  $pb.PbList<UsageDay> get days => $_getList(2);

  /// Busiest first; at most 100.
  @$pb.TagNumber(4)
  $pb.PbList<UsageMethod> get methods => $_getList(3);
}

/// What a mini app is: reviewed as a whole.
class MiniAppManifest extends $pb.GeneratedMessage {
  factory MiniAppManifest({
    $core.String? name,
    $0.Image? icon,
    $core.String? launchUrl,
    $core.Iterable<$core.String>? scopes,
  }) {
    final result = MiniAppManifest._();
    if (name != null) result.name = name;
    if (icon != null) result.icon = icon;
    if (launchUrl != null) result.launchUrl = launchUrl;
    if (scopes != null) result.scopes.addAll(scopes);
    return result;
  }

  MiniAppManifest._();

  factory MiniAppManifest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniAppManifest()..mergeFromBuffer(data, registry);
  factory MiniAppManifest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniAppManifest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MiniAppManifest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: MiniAppManifest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Image>(2, _omitFieldNames ? '' : 'icon',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'launchUrl')
    ..pPS(4, _omitFieldNames ? '' : 'scopes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniAppManifest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniAppManifest copyWith(void Function(MiniAppManifest) updates) =>
      super.copyWith((message) => updates(message as MiniAppManifest))
          as MiniAppManifest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MiniAppManifest() / MiniAppManifest.new instead')
  static MiniAppManifest create() => MiniAppManifest._();
  static $pb.GeneratedMessage $_createMessage() => MiniAppManifest._();
  @$core.override
  MiniAppManifest createEmptyInstance() => MiniAppManifest._();
  @$core.pragma('dart2js:noInline')
  static MiniAppManifest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MiniAppManifest>(
          MiniAppManifest.$_createMessage);
  static MiniAppManifest? _defaultInstance;

  /// 1-30 characters, on cards and the frame's title bar.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.Image get icon => $_getN(1);
  @$pb.TagNumber(2)
  set icon($0.Image value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasIcon() => $_has(1);
  @$pb.TagNumber(2)
  void clearIcon() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Image ensureIcon() => $_ensure(1);

  /// The page that is opened: https, without credentials or fragment (http
  /// on a loopback address only where the server allows it for development).
  /// Its origin is the only one the frame may show.
  @$pb.TagNumber(3)
  $core.String get launchUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set launchUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLaunchUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearLaunchUrl() => $_clearField(3);

  /// Mini-app scopes the app asks people for.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get scopes => $_getList(3);
}

/// What a person can hand to a mini app; not an API scope.
class MiniAppScope extends $pb.GeneratedMessage {
  factory MiniAppScope({
    $core.String? scope,
    $0.LocalizedText? description,
  }) {
    final result = MiniAppScope._();
    if (scope != null) result.scope = scope;
    if (description != null) result.description = description;
    return result;
  }

  MiniAppScope._();

  factory MiniAppScope.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniAppScope()..mergeFromBuffer(data, registry);
  factory MiniAppScope.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniAppScope()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MiniAppScope',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: MiniAppScope.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'scope')
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'description',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniAppScope clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniAppScope copyWith(void Function(MiniAppScope) updates) =>
      super.copyWith((message) => updates(message as MiniAppScope))
          as MiniAppScope;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MiniAppScope() / MiniAppScope.new instead')
  static MiniAppScope create() => MiniAppScope._();
  static $pb.GeneratedMessage $_createMessage() => MiniAppScope._();
  @$core.override
  MiniAppScope createEmptyInstance() => MiniAppScope._();
  @$core.pragma('dart2js:noInline')
  static MiniAppScope getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MiniAppScope>(
          MiniAppScope.$_createMessage);
  static MiniAppScope? _defaultInstance;

  /// `profile`, `friends`, `account`.
  @$pb.TagNumber(1)
  $core.String get scope => $_getSZ(0);
  @$pb.TagNumber(1)
  set scope($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasScope() => $_has(0);
  @$pb.TagNumber(1)
  void clearScope() => $_clearField(1);

  /// What the person hands over, in plain words.
  @$pb.TagNumber(2)
  $0.LocalizedText get description => $_getN(1);
  @$pb.TagNumber(2)
  set description($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureDescription() => $_ensure(1);
}

/// A mini app's manifest with its review, as the owner and staff see it.
class MiniAppReview extends $pb.GeneratedMessage {
  factory MiniAppReview({
    $core.String? appId,
    PublicApp? app,
    MiniAppManifest? draft,
    MiniAppReviewState? state,
    $core.int? revision,
    $core.String? reviewNote,
    $1.Timestamp? submittedAt,
    $1.Timestamp? reviewedAt,
    MiniAppManifest? live,
    $1.Timestamp? approvedAt,
  }) {
    final result = MiniAppReview._();
    if (appId != null) result.appId = appId;
    if (app != null) result.app = app;
    if (draft != null) result.draft = draft;
    if (state != null) result.state = state;
    if (revision != null) result.revision = revision;
    if (reviewNote != null) result.reviewNote = reviewNote;
    if (submittedAt != null) result.submittedAt = submittedAt;
    if (reviewedAt != null) result.reviewedAt = reviewedAt;
    if (live != null) result.live = live;
    if (approvedAt != null) result.approvedAt = approvedAt;
    return result;
  }

  MiniAppReview._();

  factory MiniAppReview.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniAppReview()..mergeFromBuffer(data, registry);
  factory MiniAppReview.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniAppReview()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MiniAppReview',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: MiniAppReview.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..aOM<PublicApp>(2, _omitFieldNames ? '' : 'app',
        subBuilder: PublicApp.$_createMessage)
    ..aOM<MiniAppManifest>(3, _omitFieldNames ? '' : 'draft',
        subBuilder: MiniAppManifest.$_createMessage)
    ..aE<MiniAppReviewState>(4, _omitFieldNames ? '' : 'state',
        enumValues: MiniAppReviewState.values)
    ..aI(5, _omitFieldNames ? '' : 'revision')
    ..aOS(6, _omitFieldNames ? '' : 'reviewNote')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'submittedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'reviewedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<MiniAppManifest>(9, _omitFieldNames ? '' : 'live',
        subBuilder: MiniAppManifest.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'approvedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniAppReview clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniAppReview copyWith(void Function(MiniAppReview) updates) =>
      super.copyWith((message) => updates(message as MiniAppReview))
          as MiniAppReview;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MiniAppReview() / MiniAppReview.new instead')
  static MiniAppReview create() => MiniAppReview._();
  static $pb.GeneratedMessage $_createMessage() => MiniAppReview._();
  @$core.override
  MiniAppReview createEmptyInstance() => MiniAppReview._();
  @$core.pragma('dart2js:noInline')
  static MiniAppReview getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MiniAppReview>(
          MiniAppReview.$_createMessage);
  static MiniAppReview? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

  /// The application the manifest is on; `owner` is who registered it.
  @$pb.TagNumber(2)
  PublicApp get app => $_getN(1);
  @$pb.TagNumber(2)
  set app(PublicApp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasApp() => $_has(1);
  @$pb.TagNumber(2)
  void clearApp() => $_clearField(2);
  @$pb.TagNumber(2)
  PublicApp ensureApp() => $_ensure(1);

  @$pb.TagNumber(3)
  MiniAppManifest get draft => $_getN(2);
  @$pb.TagNumber(3)
  set draft(MiniAppManifest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasDraft() => $_has(2);
  @$pb.TagNumber(3)
  void clearDraft() => $_clearField(3);
  @$pb.TagNumber(3)
  MiniAppManifest ensureDraft() => $_ensure(2);

  @$pb.TagNumber(4)
  MiniAppReviewState get state => $_getN(3);
  @$pb.TagNumber(4)
  set state(MiniAppReviewState value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasState() => $_has(3);
  @$pb.TagNumber(4)
  void clearState() => $_clearField(4);

  /// Grows with every change of the draft; a review names the one it read.
  @$pb.TagNumber(5)
  $core.int get revision => $_getIZ(4);
  @$pb.TagNumber(5)
  set revision($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRevision() => $_has(4);
  @$pb.TagNumber(5)
  void clearRevision() => $_clearField(5);

  /// Why staff rejected it; empty otherwise.
  @$pb.TagNumber(6)
  $core.String get reviewNote => $_getSZ(5);
  @$pb.TagNumber(6)
  set reviewNote($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasReviewNote() => $_has(5);
  @$pb.TagNumber(6)
  void clearReviewNote() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Timestamp get submittedAt => $_getN(6);
  @$pb.TagNumber(7)
  set submittedAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasSubmittedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearSubmittedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureSubmittedAt() => $_ensure(6);

  @$pb.TagNumber(8)
  $1.Timestamp get reviewedAt => $_getN(7);
  @$pb.TagNumber(8)
  set reviewedAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasReviewedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearReviewedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureReviewedAt() => $_ensure(7);

  /// The copy people open; unset until the first approval.
  @$pb.TagNumber(9)
  MiniAppManifest get live => $_getN(8);
  @$pb.TagNumber(9)
  set live(MiniAppManifest value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasLive() => $_has(8);
  @$pb.TagNumber(9)
  void clearLive() => $_clearField(9);
  @$pb.TagNumber(9)
  MiniAppManifest ensureLive() => $_ensure(8);

  @$pb.TagNumber(10)
  $1.Timestamp get approvedAt => $_getN(9);
  @$pb.TagNumber(10)
  set approvedAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasApprovedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearApprovedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureApprovedAt() => $_ensure(9);
}

/// An approved mini app, as people open it.
class MiniApp extends $pb.GeneratedMessage {
  factory MiniApp({
    $core.String? appId,
    $core.String? name,
    $0.Image? icon,
    $core.String? launchUrl,
    $core.String? origin,
    $core.Iterable<MiniAppScope>? scopes,
    $0.UserSummary? developer,
  }) {
    final result = MiniApp._();
    if (appId != null) result.appId = appId;
    if (name != null) result.name = name;
    if (icon != null) result.icon = icon;
    if (launchUrl != null) result.launchUrl = launchUrl;
    if (origin != null) result.origin = origin;
    if (scopes != null) result.scopes.addAll(scopes);
    if (developer != null) result.developer = developer;
    return result;
  }

  MiniApp._();

  factory MiniApp.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniApp()..mergeFromBuffer(data, registry);
  factory MiniApp.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniApp()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MiniApp',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: MiniApp.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOM<$0.Image>(3, _omitFieldNames ? '' : 'icon',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'launchUrl')
    ..aOS(5, _omitFieldNames ? '' : 'origin')
    ..pPM<MiniAppScope>(6, _omitFieldNames ? '' : 'scopes',
        subBuilder: MiniAppScope.$_createMessage)
    ..aOM<$0.UserSummary>(7, _omitFieldNames ? '' : 'developer',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniApp clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniApp copyWith(void Function(MiniApp) updates) =>
      super.copyWith((message) => updates(message as MiniApp)) as MiniApp;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MiniApp() / MiniApp.new instead')
  static MiniApp create() => MiniApp._();
  static $pb.GeneratedMessage $_createMessage() => MiniApp._();
  @$core.override
  MiniApp createEmptyInstance() => MiniApp._();
  @$core.pragma('dart2js:noInline')
  static MiniApp getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MiniApp>(MiniApp.$_createMessage);
  static MiniApp? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Image get icon => $_getN(2);
  @$pb.TagNumber(3)
  set icon($0.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasIcon() => $_has(2);
  @$pb.TagNumber(3)
  void clearIcon() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Image ensureIcon() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get launchUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set launchUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLaunchUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearLaunchUrl() => $_clearField(4);

  /// `scheme://host[:port]` of `launch_url`: the only origin the frame may show.
  @$pb.TagNumber(5)
  $core.String get origin => $_getSZ(4);
  @$pb.TagNumber(5)
  set origin($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasOrigin() => $_has(4);
  @$pb.TagNumber(5)
  void clearOrigin() => $_clearField(5);

  @$pb.TagNumber(6)
  $pb.PbList<MiniAppScope> get scopes => $_getList(5);

  /// Who registered the application.
  @$pb.TagNumber(7)
  $0.UserSummary get developer => $_getN(6);
  @$pb.TagNumber(7)
  set developer($0.UserSummary value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasDeveloper() => $_has(6);
  @$pb.TagNumber(7)
  void clearDeveloper() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.UserSummary ensureDeveloper() => $_ensure(6);
}

class ListMiniAppScopesRequest extends $pb.GeneratedMessage {
  factory ListMiniAppScopesRequest() => ListMiniAppScopesRequest._();

  ListMiniAppScopesRequest._();

  factory ListMiniAppScopesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppScopesRequest()..mergeFromBuffer(data, registry);
  factory ListMiniAppScopesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppScopesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMiniAppScopesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListMiniAppScopesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppScopesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppScopesRequest copyWith(
          void Function(ListMiniAppScopesRequest) updates) =>
      super.copyWith((message) => updates(message as ListMiniAppScopesRequest))
          as ListMiniAppScopesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMiniAppScopesRequest() / ListMiniAppScopesRequest.new instead')
  static ListMiniAppScopesRequest create() => ListMiniAppScopesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMiniAppScopesRequest._();
  @$core.override
  ListMiniAppScopesRequest createEmptyInstance() =>
      ListMiniAppScopesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMiniAppScopesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMiniAppScopesRequest>(
          ListMiniAppScopesRequest.$_createMessage);
  static ListMiniAppScopesRequest? _defaultInstance;
}

class ListMiniAppScopesResponse extends $pb.GeneratedMessage {
  factory ListMiniAppScopesResponse({
    $core.Iterable<MiniAppScope>? scopes,
  }) {
    final result = ListMiniAppScopesResponse._();
    if (scopes != null) result.scopes.addAll(scopes);
    return result;
  }

  ListMiniAppScopesResponse._();

  factory ListMiniAppScopesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppScopesResponse()..mergeFromBuffer(data, registry);
  factory ListMiniAppScopesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppScopesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMiniAppScopesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListMiniAppScopesResponse.$_createMessage)
    ..pPM<MiniAppScope>(1, _omitFieldNames ? '' : 'scopes',
        subBuilder: MiniAppScope.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppScopesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppScopesResponse copyWith(
          void Function(ListMiniAppScopesResponse) updates) =>
      super.copyWith((message) => updates(message as ListMiniAppScopesResponse))
          as ListMiniAppScopesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMiniAppScopesResponse() / ListMiniAppScopesResponse.new instead')
  static ListMiniAppScopesResponse create() => ListMiniAppScopesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListMiniAppScopesResponse._();
  @$core.override
  ListMiniAppScopesResponse createEmptyInstance() =>
      ListMiniAppScopesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMiniAppScopesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMiniAppScopesResponse>(
          ListMiniAppScopesResponse.$_createMessage);
  static ListMiniAppScopesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MiniAppScope> get scopes => $_getList(0);
}

class GetMiniAppReviewRequest extends $pb.GeneratedMessage {
  factory GetMiniAppReviewRequest({
    $core.String? appId,
  }) {
    final result = GetMiniAppReviewRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  GetMiniAppReviewRequest._();

  factory GetMiniAppReviewRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppReviewRequest()..mergeFromBuffer(data, registry);
  factory GetMiniAppReviewRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppReviewRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMiniAppReviewRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetMiniAppReviewRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppReviewRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppReviewRequest copyWith(
          void Function(GetMiniAppReviewRequest) updates) =>
      super.copyWith((message) => updates(message as GetMiniAppReviewRequest))
          as GetMiniAppReviewRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMiniAppReviewRequest() / GetMiniAppReviewRequest.new instead')
  static GetMiniAppReviewRequest create() => GetMiniAppReviewRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMiniAppReviewRequest._();
  @$core.override
  GetMiniAppReviewRequest createEmptyInstance() => GetMiniAppReviewRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMiniAppReviewRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMiniAppReviewRequest>(
          GetMiniAppReviewRequest.$_createMessage);
  static GetMiniAppReviewRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class GetMiniAppReviewResponse extends $pb.GeneratedMessage {
  factory GetMiniAppReviewResponse({
    MiniAppReview? review,
  }) {
    final result = GetMiniAppReviewResponse._();
    if (review != null) result.review = review;
    return result;
  }

  GetMiniAppReviewResponse._();

  factory GetMiniAppReviewResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppReviewResponse()..mergeFromBuffer(data, registry);
  factory GetMiniAppReviewResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppReviewResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMiniAppReviewResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetMiniAppReviewResponse.$_createMessage)
    ..aOM<MiniAppReview>(1, _omitFieldNames ? '' : 'review',
        subBuilder: MiniAppReview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppReviewResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppReviewResponse copyWith(
          void Function(GetMiniAppReviewResponse) updates) =>
      super.copyWith((message) => updates(message as GetMiniAppReviewResponse))
          as GetMiniAppReviewResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMiniAppReviewResponse() / GetMiniAppReviewResponse.new instead')
  static GetMiniAppReviewResponse create() => GetMiniAppReviewResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMiniAppReviewResponse._();
  @$core.override
  GetMiniAppReviewResponse createEmptyInstance() =>
      GetMiniAppReviewResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMiniAppReviewResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMiniAppReviewResponse>(
          GetMiniAppReviewResponse.$_createMessage);
  static GetMiniAppReviewResponse? _defaultInstance;

  @$pb.TagNumber(1)
  MiniAppReview get review => $_getN(0);
  @$pb.TagNumber(1)
  set review(MiniAppReview value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReview() => $_has(0);
  @$pb.TagNumber(1)
  void clearReview() => $_clearField(1);
  @$pb.TagNumber(1)
  MiniAppReview ensureReview() => $_ensure(0);
}

class SetMiniAppManifestRequest extends $pb.GeneratedMessage {
  factory SetMiniAppManifestRequest({
    $core.String? appId,
    $core.String? name,
    $core.String? iconAssetId,
    $core.String? launchUrl,
    $core.Iterable<$core.String>? scopes,
  }) {
    final result = SetMiniAppManifestRequest._();
    if (appId != null) result.appId = appId;
    if (name != null) result.name = name;
    if (iconAssetId != null) result.iconAssetId = iconAssetId;
    if (launchUrl != null) result.launchUrl = launchUrl;
    if (scopes != null) result.scopes.addAll(scopes);
    return result;
  }

  SetMiniAppManifestRequest._();

  factory SetMiniAppManifestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetMiniAppManifestRequest()..mergeFromBuffer(data, registry);
  factory SetMiniAppManifestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetMiniAppManifestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetMiniAppManifestRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: SetMiniAppManifestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'iconAssetId')
    ..aOS(4, _omitFieldNames ? '' : 'launchUrl')
    ..pPS(5, _omitFieldNames ? '' : 'scopes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetMiniAppManifestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetMiniAppManifestRequest copyWith(
          void Function(SetMiniAppManifestRequest) updates) =>
      super.copyWith((message) => updates(message as SetMiniAppManifestRequest))
          as SetMiniAppManifestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetMiniAppManifestRequest() / SetMiniAppManifestRequest.new instead')
  static SetMiniAppManifestRequest create() => SetMiniAppManifestRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetMiniAppManifestRequest._();
  @$core.override
  SetMiniAppManifestRequest createEmptyInstance() =>
      SetMiniAppManifestRequest._();
  @$core.pragma('dart2js:noInline')
  static SetMiniAppManifestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetMiniAppManifestRequest>(
          SetMiniAppManifestRequest.$_createMessage);
  static SetMiniAppManifestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  /// An image the caller uploaded. Unset keeps the icon, empty removes it.
  @$pb.TagNumber(3)
  $core.String get iconAssetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set iconAssetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIconAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearIconAssetId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get launchUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set launchUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLaunchUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearLaunchUrl() => $_clearField(4);

  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get scopes => $_getList(4);
}

class SetMiniAppManifestResponse extends $pb.GeneratedMessage {
  factory SetMiniAppManifestResponse({
    MiniAppReview? review,
  }) {
    final result = SetMiniAppManifestResponse._();
    if (review != null) result.review = review;
    return result;
  }

  SetMiniAppManifestResponse._();

  factory SetMiniAppManifestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetMiniAppManifestResponse()..mergeFromBuffer(data, registry);
  factory SetMiniAppManifestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetMiniAppManifestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetMiniAppManifestResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: SetMiniAppManifestResponse.$_createMessage)
    ..aOM<MiniAppReview>(1, _omitFieldNames ? '' : 'review',
        subBuilder: MiniAppReview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetMiniAppManifestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetMiniAppManifestResponse copyWith(
          void Function(SetMiniAppManifestResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetMiniAppManifestResponse))
          as SetMiniAppManifestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetMiniAppManifestResponse() / SetMiniAppManifestResponse.new instead')
  static SetMiniAppManifestResponse create() => SetMiniAppManifestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetMiniAppManifestResponse._();
  @$core.override
  SetMiniAppManifestResponse createEmptyInstance() =>
      SetMiniAppManifestResponse._();
  @$core.pragma('dart2js:noInline')
  static SetMiniAppManifestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetMiniAppManifestResponse>(
          SetMiniAppManifestResponse.$_createMessage);
  static SetMiniAppManifestResponse? _defaultInstance;

  @$pb.TagNumber(1)
  MiniAppReview get review => $_getN(0);
  @$pb.TagNumber(1)
  set review(MiniAppReview value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReview() => $_has(0);
  @$pb.TagNumber(1)
  void clearReview() => $_clearField(1);
  @$pb.TagNumber(1)
  MiniAppReview ensureReview() => $_ensure(0);
}

class SubmitMiniAppRequest extends $pb.GeneratedMessage {
  factory SubmitMiniAppRequest({
    $core.String? appId,
  }) {
    final result = SubmitMiniAppRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  SubmitMiniAppRequest._();

  factory SubmitMiniAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitMiniAppRequest()..mergeFromBuffer(data, registry);
  factory SubmitMiniAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitMiniAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubmitMiniAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: SubmitMiniAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitMiniAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitMiniAppRequest copyWith(void Function(SubmitMiniAppRequest) updates) =>
      super.copyWith((message) => updates(message as SubmitMiniAppRequest))
          as SubmitMiniAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SubmitMiniAppRequest() / SubmitMiniAppRequest.new instead')
  static SubmitMiniAppRequest create() => SubmitMiniAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => SubmitMiniAppRequest._();
  @$core.override
  SubmitMiniAppRequest createEmptyInstance() => SubmitMiniAppRequest._();
  @$core.pragma('dart2js:noInline')
  static SubmitMiniAppRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SubmitMiniAppRequest>(
          SubmitMiniAppRequest.$_createMessage);
  static SubmitMiniAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class SubmitMiniAppResponse extends $pb.GeneratedMessage {
  factory SubmitMiniAppResponse({
    MiniAppReview? review,
  }) {
    final result = SubmitMiniAppResponse._();
    if (review != null) result.review = review;
    return result;
  }

  SubmitMiniAppResponse._();

  factory SubmitMiniAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitMiniAppResponse()..mergeFromBuffer(data, registry);
  factory SubmitMiniAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SubmitMiniAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SubmitMiniAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: SubmitMiniAppResponse.$_createMessage)
    ..aOM<MiniAppReview>(1, _omitFieldNames ? '' : 'review',
        subBuilder: MiniAppReview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitMiniAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SubmitMiniAppResponse copyWith(
          void Function(SubmitMiniAppResponse) updates) =>
      super.copyWith((message) => updates(message as SubmitMiniAppResponse))
          as SubmitMiniAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SubmitMiniAppResponse() / SubmitMiniAppResponse.new instead')
  static SubmitMiniAppResponse create() => SubmitMiniAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => SubmitMiniAppResponse._();
  @$core.override
  SubmitMiniAppResponse createEmptyInstance() => SubmitMiniAppResponse._();
  @$core.pragma('dart2js:noInline')
  static SubmitMiniAppResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SubmitMiniAppResponse>(
          SubmitMiniAppResponse.$_createMessage);
  static SubmitMiniAppResponse? _defaultInstance;

  @$pb.TagNumber(1)
  MiniAppReview get review => $_getN(0);
  @$pb.TagNumber(1)
  set review(MiniAppReview value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReview() => $_has(0);
  @$pb.TagNumber(1)
  void clearReview() => $_clearField(1);
  @$pb.TagNumber(1)
  MiniAppReview ensureReview() => $_ensure(0);
}

class DeleteMiniAppRequest extends $pb.GeneratedMessage {
  factory DeleteMiniAppRequest({
    $core.String? appId,
  }) {
    final result = DeleteMiniAppRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  DeleteMiniAppRequest._();

  factory DeleteMiniAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMiniAppRequest()..mergeFromBuffer(data, registry);
  factory DeleteMiniAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMiniAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteMiniAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeleteMiniAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMiniAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMiniAppRequest copyWith(void Function(DeleteMiniAppRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteMiniAppRequest))
          as DeleteMiniAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteMiniAppRequest() / DeleteMiniAppRequest.new instead')
  static DeleteMiniAppRequest create() => DeleteMiniAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteMiniAppRequest._();
  @$core.override
  DeleteMiniAppRequest createEmptyInstance() => DeleteMiniAppRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteMiniAppRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteMiniAppRequest>(
          DeleteMiniAppRequest.$_createMessage);
  static DeleteMiniAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class DeleteMiniAppResponse extends $pb.GeneratedMessage {
  factory DeleteMiniAppResponse() => DeleteMiniAppResponse._();

  DeleteMiniAppResponse._();

  factory DeleteMiniAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMiniAppResponse()..mergeFromBuffer(data, registry);
  factory DeleteMiniAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteMiniAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteMiniAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: DeleteMiniAppResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMiniAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteMiniAppResponse copyWith(
          void Function(DeleteMiniAppResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteMiniAppResponse))
          as DeleteMiniAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteMiniAppResponse() / DeleteMiniAppResponse.new instead')
  static DeleteMiniAppResponse create() => DeleteMiniAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteMiniAppResponse._();
  @$core.override
  DeleteMiniAppResponse createEmptyInstance() => DeleteMiniAppResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteMiniAppResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteMiniAppResponse>(
          DeleteMiniAppResponse.$_createMessage);
  static DeleteMiniAppResponse? _defaultInstance;
}

class GetMiniAppRequest extends $pb.GeneratedMessage {
  factory GetMiniAppRequest({
    $core.String? appId,
  }) {
    final result = GetMiniAppRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  GetMiniAppRequest._();

  factory GetMiniAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppRequest()..mergeFromBuffer(data, registry);
  factory GetMiniAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMiniAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetMiniAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppRequest copyWith(void Function(GetMiniAppRequest) updates) =>
      super.copyWith((message) => updates(message as GetMiniAppRequest))
          as GetMiniAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMiniAppRequest() / GetMiniAppRequest.new instead')
  static GetMiniAppRequest create() => GetMiniAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMiniAppRequest._();
  @$core.override
  GetMiniAppRequest createEmptyInstance() => GetMiniAppRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMiniAppRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetMiniAppRequest>(
          GetMiniAppRequest.$_createMessage);
  static GetMiniAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class GetMiniAppResponse extends $pb.GeneratedMessage {
  factory GetMiniAppResponse({
    MiniApp? miniApp,
    $core.Iterable<$core.String>? grantedScopes,
  }) {
    final result = GetMiniAppResponse._();
    if (miniApp != null) result.miniApp = miniApp;
    if (grantedScopes != null) result.grantedScopes.addAll(grantedScopes);
    return result;
  }

  GetMiniAppResponse._();

  factory GetMiniAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppResponse()..mergeFromBuffer(data, registry);
  factory GetMiniAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMiniAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetMiniAppResponse.$_createMessage)
    ..aOM<MiniApp>(1, _omitFieldNames ? '' : 'miniApp',
        subBuilder: MiniApp.$_createMessage)
    ..pPS(2, _omitFieldNames ? '' : 'grantedScopes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppResponse copyWith(void Function(GetMiniAppResponse) updates) =>
      super.copyWith((message) => updates(message as GetMiniAppResponse))
          as GetMiniAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetMiniAppResponse() / GetMiniAppResponse.new instead')
  static GetMiniAppResponse create() => GetMiniAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMiniAppResponse._();
  @$core.override
  GetMiniAppResponse createEmptyInstance() => GetMiniAppResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMiniAppResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMiniAppResponse>(
          GetMiniAppResponse.$_createMessage);
  static GetMiniAppResponse? _defaultInstance;

  @$pb.TagNumber(1)
  MiniApp get miniApp => $_getN(0);
  @$pb.TagNumber(1)
  set miniApp(MiniApp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMiniApp() => $_has(0);
  @$pb.TagNumber(1)
  void clearMiniApp() => $_clearField(1);
  @$pb.TagNumber(1)
  MiniApp ensureMiniApp() => $_ensure(0);

  /// The scopes of `mini_app` the caller granted.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get grantedScopes => $_getList(1);
}

class StartMiniAppSignInRequest extends $pb.GeneratedMessage {
  factory StartMiniAppSignInRequest({
    $core.String? appId,
    $core.String? codeChallenge,
  }) {
    final result = StartMiniAppSignInRequest._();
    if (appId != null) result.appId = appId;
    if (codeChallenge != null) result.codeChallenge = codeChallenge;
    return result;
  }

  StartMiniAppSignInRequest._();

  factory StartMiniAppSignInRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartMiniAppSignInRequest()..mergeFromBuffer(data, registry);
  factory StartMiniAppSignInRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartMiniAppSignInRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartMiniAppSignInRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: StartMiniAppSignInRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..aOS(2, _omitFieldNames ? '' : 'codeChallenge')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartMiniAppSignInRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartMiniAppSignInRequest copyWith(
          void Function(StartMiniAppSignInRequest) updates) =>
      super.copyWith((message) => updates(message as StartMiniAppSignInRequest))
          as StartMiniAppSignInRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartMiniAppSignInRequest() / StartMiniAppSignInRequest.new instead')
  static StartMiniAppSignInRequest create() => StartMiniAppSignInRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      StartMiniAppSignInRequest._();
  @$core.override
  StartMiniAppSignInRequest createEmptyInstance() =>
      StartMiniAppSignInRequest._();
  @$core.pragma('dart2js:noInline')
  static StartMiniAppSignInRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartMiniAppSignInRequest>(
          StartMiniAppSignInRequest.$_createMessage);
  static StartMiniAppSignInRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

  /// `BASE64URL(SHA256(code_verifier))`, unpadded (RFC 7636 `S256`).
  @$pb.TagNumber(2)
  $core.String get codeChallenge => $_getSZ(1);
  @$pb.TagNumber(2)
  set codeChallenge($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCodeChallenge() => $_has(1);
  @$pb.TagNumber(2)
  void clearCodeChallenge() => $_clearField(2);
}

class StartMiniAppSignInResponse extends $pb.GeneratedMessage {
  factory StartMiniAppSignInResponse({
    $core.String? code,
  }) {
    final result = StartMiniAppSignInResponse._();
    if (code != null) result.code = code;
    return result;
  }

  StartMiniAppSignInResponse._();

  factory StartMiniAppSignInResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartMiniAppSignInResponse()..mergeFromBuffer(data, registry);
  factory StartMiniAppSignInResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartMiniAppSignInResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartMiniAppSignInResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: StartMiniAppSignInResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartMiniAppSignInResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartMiniAppSignInResponse copyWith(
          void Function(StartMiniAppSignInResponse) updates) =>
      super.copyWith(
              (message) => updates(message as StartMiniAppSignInResponse))
          as StartMiniAppSignInResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartMiniAppSignInResponse() / StartMiniAppSignInResponse.new instead')
  static StartMiniAppSignInResponse create() => StartMiniAppSignInResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      StartMiniAppSignInResponse._();
  @$core.override
  StartMiniAppSignInResponse createEmptyInstance() =>
      StartMiniAppSignInResponse._();
  @$core.pragma('dart2js:noInline')
  static StartMiniAppSignInResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartMiniAppSignInResponse>(
          StartMiniAppSignInResponse.$_createMessage);
  static StartMiniAppSignInResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);
}

class ListMiniAppsRequest extends $pb.GeneratedMessage {
  factory ListMiniAppsRequest({
    $core.String? query,
    $0.PageRequest? page,
  }) {
    final result = ListMiniAppsRequest._();
    if (query != null) result.query = query;
    if (page != null) result.page = page;
    return result;
  }

  ListMiniAppsRequest._();

  factory ListMiniAppsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppsRequest()..mergeFromBuffer(data, registry);
  factory ListMiniAppsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMiniAppsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListMiniAppsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppsRequest copyWith(void Function(ListMiniAppsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMiniAppsRequest))
          as ListMiniAppsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMiniAppsRequest() / ListMiniAppsRequest.new instead')
  static ListMiniAppsRequest create() => ListMiniAppsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMiniAppsRequest._();
  @$core.override
  ListMiniAppsRequest createEmptyInstance() => ListMiniAppsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMiniAppsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMiniAppsRequest>(
          ListMiniAppsRequest.$_createMessage);
  static ListMiniAppsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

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

class ListMiniAppsResponse extends $pb.GeneratedMessage {
  factory ListMiniAppsResponse({
    $core.Iterable<MiniApp>? miniApps,
    $0.PageInfo? page,
  }) {
    final result = ListMiniAppsResponse._();
    if (miniApps != null) result.miniApps.addAll(miniApps);
    if (page != null) result.page = page;
    return result;
  }

  ListMiniAppsResponse._();

  factory ListMiniAppsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppsResponse()..mergeFromBuffer(data, registry);
  factory ListMiniAppsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMiniAppsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListMiniAppsResponse.$_createMessage)
    ..pPM<MiniApp>(1, _omitFieldNames ? '' : 'miniApps',
        subBuilder: MiniApp.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppsResponse copyWith(void Function(ListMiniAppsResponse) updates) =>
      super.copyWith((message) => updates(message as ListMiniAppsResponse))
          as ListMiniAppsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMiniAppsResponse() / ListMiniAppsResponse.new instead')
  static ListMiniAppsResponse create() => ListMiniAppsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMiniAppsResponse._();
  @$core.override
  ListMiniAppsResponse createEmptyInstance() => ListMiniAppsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMiniAppsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMiniAppsResponse>(
          ListMiniAppsResponse.$_createMessage);
  static ListMiniAppsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MiniApp> get miniApps => $_getList(0);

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

class GrantMiniAppRequest extends $pb.GeneratedMessage {
  factory GrantMiniAppRequest({
    $core.String? appId,
    $core.Iterable<$core.String>? scopes,
  }) {
    final result = GrantMiniAppRequest._();
    if (appId != null) result.appId = appId;
    if (scopes != null) result.scopes.addAll(scopes);
    return result;
  }

  GrantMiniAppRequest._();

  factory GrantMiniAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GrantMiniAppRequest()..mergeFromBuffer(data, registry);
  factory GrantMiniAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GrantMiniAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GrantMiniAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GrantMiniAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..pPS(2, _omitFieldNames ? '' : 'scopes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GrantMiniAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GrantMiniAppRequest copyWith(void Function(GrantMiniAppRequest) updates) =>
      super.copyWith((message) => updates(message as GrantMiniAppRequest))
          as GrantMiniAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GrantMiniAppRequest() / GrantMiniAppRequest.new instead')
  static GrantMiniAppRequest create() => GrantMiniAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => GrantMiniAppRequest._();
  @$core.override
  GrantMiniAppRequest createEmptyInstance() => GrantMiniAppRequest._();
  @$core.pragma('dart2js:noInline')
  static GrantMiniAppRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GrantMiniAppRequest>(
          GrantMiniAppRequest.$_createMessage);
  static GrantMiniAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get scopes => $_getList(1);
}

class GrantMiniAppResponse extends $pb.GeneratedMessage {
  factory GrantMiniAppResponse({
    $core.Iterable<$core.String>? grantedScopes,
  }) {
    final result = GrantMiniAppResponse._();
    if (grantedScopes != null) result.grantedScopes.addAll(grantedScopes);
    return result;
  }

  GrantMiniAppResponse._();

  factory GrantMiniAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GrantMiniAppResponse()..mergeFromBuffer(data, registry);
  factory GrantMiniAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GrantMiniAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GrantMiniAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GrantMiniAppResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'grantedScopes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GrantMiniAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GrantMiniAppResponse copyWith(void Function(GrantMiniAppResponse) updates) =>
      super.copyWith((message) => updates(message as GrantMiniAppResponse))
          as GrantMiniAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GrantMiniAppResponse() / GrantMiniAppResponse.new instead')
  static GrantMiniAppResponse create() => GrantMiniAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => GrantMiniAppResponse._();
  @$core.override
  GrantMiniAppResponse createEmptyInstance() => GrantMiniAppResponse._();
  @$core.pragma('dart2js:noInline')
  static GrantMiniAppResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GrantMiniAppResponse>(
          GrantMiniAppResponse.$_createMessage);
  static GrantMiniAppResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get grantedScopes => $_getList(0);
}

class RevokeMiniAppGrantRequest extends $pb.GeneratedMessage {
  factory RevokeMiniAppGrantRequest({
    $core.String? appId,
  }) {
    final result = RevokeMiniAppGrantRequest._();
    if (appId != null) result.appId = appId;
    return result;
  }

  RevokeMiniAppGrantRequest._();

  factory RevokeMiniAppGrantRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeMiniAppGrantRequest()..mergeFromBuffer(data, registry);
  factory RevokeMiniAppGrantRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeMiniAppGrantRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeMiniAppGrantRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RevokeMiniAppGrantRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeMiniAppGrantRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeMiniAppGrantRequest copyWith(
          void Function(RevokeMiniAppGrantRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeMiniAppGrantRequest))
          as RevokeMiniAppGrantRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeMiniAppGrantRequest() / RevokeMiniAppGrantRequest.new instead')
  static RevokeMiniAppGrantRequest create() => RevokeMiniAppGrantRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RevokeMiniAppGrantRequest._();
  @$core.override
  RevokeMiniAppGrantRequest createEmptyInstance() =>
      RevokeMiniAppGrantRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeMiniAppGrantRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeMiniAppGrantRequest>(
          RevokeMiniAppGrantRequest.$_createMessage);
  static RevokeMiniAppGrantRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);
}

class RevokeMiniAppGrantResponse extends $pb.GeneratedMessage {
  factory RevokeMiniAppGrantResponse() => RevokeMiniAppGrantResponse._();

  RevokeMiniAppGrantResponse._();

  factory RevokeMiniAppGrantResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeMiniAppGrantResponse()..mergeFromBuffer(data, registry);
  factory RevokeMiniAppGrantResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeMiniAppGrantResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeMiniAppGrantResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: RevokeMiniAppGrantResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeMiniAppGrantResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeMiniAppGrantResponse copyWith(
          void Function(RevokeMiniAppGrantResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RevokeMiniAppGrantResponse))
          as RevokeMiniAppGrantResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeMiniAppGrantResponse() / RevokeMiniAppGrantResponse.new instead')
  static RevokeMiniAppGrantResponse create() => RevokeMiniAppGrantResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RevokeMiniAppGrantResponse._();
  @$core.override
  RevokeMiniAppGrantResponse createEmptyInstance() =>
      RevokeMiniAppGrantResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeMiniAppGrantResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeMiniAppGrantResponse>(
          RevokeMiniAppGrantResponse.$_createMessage);
  static RevokeMiniAppGrantResponse? _defaultInstance;
}

/// A person as a mini app sees them.
class MiniAppPerson extends $pb.GeneratedMessage {
  factory MiniAppPerson({
    $core.String? userId,
    $core.String? appUserId,
    $core.String? name,
    $core.String? avatarUrl,
  }) {
    final result = MiniAppPerson._();
    if (userId != null) result.userId = userId;
    if (appUserId != null) result.appUserId = appUserId;
    if (name != null) result.name = name;
    if (avatarUrl != null) result.avatarUrl = avatarUrl;
    return result;
  }

  MiniAppPerson._();

  factory MiniAppPerson.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniAppPerson()..mergeFromBuffer(data, registry);
  factory MiniAppPerson.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MiniAppPerson()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MiniAppPerson',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: MiniAppPerson.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'appUserId')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'avatarUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniAppPerson clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MiniAppPerson copyWith(void Function(MiniAppPerson) updates) =>
      super.copyWith((message) => updates(message as MiniAppPerson))
          as MiniAppPerson;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MiniAppPerson() / MiniAppPerson.new instead')
  static MiniAppPerson create() => MiniAppPerson._();
  static $pb.GeneratedMessage $_createMessage() => MiniAppPerson._();
  @$core.override
  MiniAppPerson createEmptyInstance() => MiniAppPerson._();
  @$core.pragma('dart2js:noInline')
  static MiniAppPerson getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<MiniAppPerson>(
          MiniAppPerson.$_createMessage);
  static MiniAppPerson? _defaultInstance;

  /// Tokuly's ID, for the client's own use: never handed to the mini app.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// The person's ID for this mini app: stable for it, different for every
  /// other mini app, and new when the server secret is replaced.
  @$pb.TagNumber(2)
  $core.String get appUserId => $_getSZ(1);
  @$pb.TagNumber(2)
  set appUserId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAppUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAppUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// Empty for a minor and for people without a picture.
  @$pb.TagNumber(4)
  $core.String get avatarUrl => $_getSZ(3);
  @$pb.TagNumber(4)
  set avatarUrl($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAvatarUrl() => $_has(3);
  @$pb.TagNumber(4)
  void clearAvatarUrl() => $_clearField(4);
}

class GetMiniAppPeopleRequest extends $pb.GeneratedMessage {
  factory GetMiniAppPeopleRequest({
    $core.String? appId,
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = GetMiniAppPeopleRequest._();
    if (appId != null) result.appId = appId;
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  GetMiniAppPeopleRequest._();

  factory GetMiniAppPeopleRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppPeopleRequest()..mergeFromBuffer(data, registry);
  factory GetMiniAppPeopleRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppPeopleRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMiniAppPeopleRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetMiniAppPeopleRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..pPS(2, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppPeopleRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppPeopleRequest copyWith(
          void Function(GetMiniAppPeopleRequest) updates) =>
      super.copyWith((message) => updates(message as GetMiniAppPeopleRequest))
          as GetMiniAppPeopleRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMiniAppPeopleRequest() / GetMiniAppPeopleRequest.new instead')
  static GetMiniAppPeopleRequest create() => GetMiniAppPeopleRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMiniAppPeopleRequest._();
  @$core.override
  GetMiniAppPeopleRequest createEmptyInstance() => GetMiniAppPeopleRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMiniAppPeopleRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMiniAppPeopleRequest>(
          GetMiniAppPeopleRequest.$_createMessage);
  static GetMiniAppPeopleRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

  /// The caller and up to 20 friends they picked.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get userIds => $_getList(1);
}

class GetMiniAppPeopleResponse extends $pb.GeneratedMessage {
  factory GetMiniAppPeopleResponse({
    $core.Iterable<MiniAppPerson>? people,
  }) {
    final result = GetMiniAppPeopleResponse._();
    if (people != null) result.people.addAll(people);
    return result;
  }

  GetMiniAppPeopleResponse._();

  factory GetMiniAppPeopleResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppPeopleResponse()..mergeFromBuffer(data, registry);
  factory GetMiniAppPeopleResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMiniAppPeopleResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMiniAppPeopleResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: GetMiniAppPeopleResponse.$_createMessage)
    ..pPM<MiniAppPerson>(1, _omitFieldNames ? '' : 'people',
        subBuilder: MiniAppPerson.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppPeopleResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMiniAppPeopleResponse copyWith(
          void Function(GetMiniAppPeopleResponse) updates) =>
      super.copyWith((message) => updates(message as GetMiniAppPeopleResponse))
          as GetMiniAppPeopleResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMiniAppPeopleResponse() / GetMiniAppPeopleResponse.new instead')
  static GetMiniAppPeopleResponse create() => GetMiniAppPeopleResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMiniAppPeopleResponse._();
  @$core.override
  GetMiniAppPeopleResponse createEmptyInstance() =>
      GetMiniAppPeopleResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMiniAppPeopleResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMiniAppPeopleResponse>(
          GetMiniAppPeopleResponse.$_createMessage);
  static GetMiniAppPeopleResponse? _defaultInstance;

  /// In the order asked.
  @$pb.TagNumber(1)
  $pb.PbList<MiniAppPerson> get people => $_getList(0);
}

class CheckMiniAppFriendsRequest extends $pb.GeneratedMessage {
  factory CheckMiniAppFriendsRequest({
    $core.Iterable<$core.String>? userIds,
  }) {
    final result = CheckMiniAppFriendsRequest._();
    if (userIds != null) result.userIds.addAll(userIds);
    return result;
  }

  CheckMiniAppFriendsRequest._();

  factory CheckMiniAppFriendsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckMiniAppFriendsRequest()..mergeFromBuffer(data, registry);
  factory CheckMiniAppFriendsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckMiniAppFriendsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckMiniAppFriendsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CheckMiniAppFriendsRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'userIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckMiniAppFriendsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckMiniAppFriendsRequest copyWith(
          void Function(CheckMiniAppFriendsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as CheckMiniAppFriendsRequest))
          as CheckMiniAppFriendsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CheckMiniAppFriendsRequest() / CheckMiniAppFriendsRequest.new instead')
  static CheckMiniAppFriendsRequest create() => CheckMiniAppFriendsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CheckMiniAppFriendsRequest._();
  @$core.override
  CheckMiniAppFriendsRequest createEmptyInstance() =>
      CheckMiniAppFriendsRequest._();
  @$core.pragma('dart2js:noInline')
  static CheckMiniAppFriendsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckMiniAppFriendsRequest>(
          CheckMiniAppFriendsRequest.$_createMessage);
  static CheckMiniAppFriendsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get userIds => $_getList(0);
}

class CheckMiniAppFriendsResponse extends $pb.GeneratedMessage {
  factory CheckMiniAppFriendsResponse({
    $core.Iterable<$core.String>? unshareableUserIds,
  }) {
    final result = CheckMiniAppFriendsResponse._();
    if (unshareableUserIds != null)
      result.unshareableUserIds.addAll(unshareableUserIds);
    return result;
  }

  CheckMiniAppFriendsResponse._();

  factory CheckMiniAppFriendsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckMiniAppFriendsResponse()..mergeFromBuffer(data, registry);
  factory CheckMiniAppFriendsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckMiniAppFriendsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckMiniAppFriendsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: CheckMiniAppFriendsResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'unshareableUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckMiniAppFriendsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckMiniAppFriendsResponse copyWith(
          void Function(CheckMiniAppFriendsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CheckMiniAppFriendsResponse))
          as CheckMiniAppFriendsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CheckMiniAppFriendsResponse() / CheckMiniAppFriendsResponse.new instead')
  static CheckMiniAppFriendsResponse create() =>
      CheckMiniAppFriendsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CheckMiniAppFriendsResponse._();
  @$core.override
  CheckMiniAppFriendsResponse createEmptyInstance() =>
      CheckMiniAppFriendsResponse._();
  @$core.pragma('dart2js:noInline')
  static CheckMiniAppFriendsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CheckMiniAppFriendsResponse>(
          CheckMiniAppFriendsResponse.$_createMessage);
  static CheckMiniAppFriendsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get unshareableUserIds => $_getList(0);
}

class ListMiniAppReviewsRequest extends $pb.GeneratedMessage {
  factory ListMiniAppReviewsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListMiniAppReviewsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListMiniAppReviewsRequest._();

  factory ListMiniAppReviewsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppReviewsRequest()..mergeFromBuffer(data, registry);
  factory ListMiniAppReviewsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppReviewsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMiniAppReviewsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListMiniAppReviewsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppReviewsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppReviewsRequest copyWith(
          void Function(ListMiniAppReviewsRequest) updates) =>
      super.copyWith((message) => updates(message as ListMiniAppReviewsRequest))
          as ListMiniAppReviewsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMiniAppReviewsRequest() / ListMiniAppReviewsRequest.new instead')
  static ListMiniAppReviewsRequest create() => ListMiniAppReviewsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListMiniAppReviewsRequest._();
  @$core.override
  ListMiniAppReviewsRequest createEmptyInstance() =>
      ListMiniAppReviewsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMiniAppReviewsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMiniAppReviewsRequest>(
          ListMiniAppReviewsRequest.$_createMessage);
  static ListMiniAppReviewsRequest? _defaultInstance;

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

class ListMiniAppReviewsResponse extends $pb.GeneratedMessage {
  factory ListMiniAppReviewsResponse({
    $core.Iterable<MiniAppReview>? reviews,
    $0.PageInfo? page,
  }) {
    final result = ListMiniAppReviewsResponse._();
    if (reviews != null) result.reviews.addAll(reviews);
    if (page != null) result.page = page;
    return result;
  }

  ListMiniAppReviewsResponse._();

  factory ListMiniAppReviewsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppReviewsResponse()..mergeFromBuffer(data, registry);
  factory ListMiniAppReviewsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMiniAppReviewsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMiniAppReviewsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ListMiniAppReviewsResponse.$_createMessage)
    ..pPM<MiniAppReview>(1, _omitFieldNames ? '' : 'reviews',
        subBuilder: MiniAppReview.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppReviewsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMiniAppReviewsResponse copyWith(
          void Function(ListMiniAppReviewsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListMiniAppReviewsResponse))
          as ListMiniAppReviewsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMiniAppReviewsResponse() / ListMiniAppReviewsResponse.new instead')
  static ListMiniAppReviewsResponse create() => ListMiniAppReviewsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListMiniAppReviewsResponse._();
  @$core.override
  ListMiniAppReviewsResponse createEmptyInstance() =>
      ListMiniAppReviewsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMiniAppReviewsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMiniAppReviewsResponse>(
          ListMiniAppReviewsResponse.$_createMessage);
  static ListMiniAppReviewsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<MiniAppReview> get reviews => $_getList(0);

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

class ReviewMiniAppRequest extends $pb.GeneratedMessage {
  factory ReviewMiniAppRequest({
    $core.String? appId,
    $core.int? revision,
    $core.bool? approve,
    $core.String? note,
  }) {
    final result = ReviewMiniAppRequest._();
    if (appId != null) result.appId = appId;
    if (revision != null) result.revision = revision;
    if (approve != null) result.approve = approve;
    if (note != null) result.note = note;
    return result;
  }

  ReviewMiniAppRequest._();

  factory ReviewMiniAppRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewMiniAppRequest()..mergeFromBuffer(data, registry);
  factory ReviewMiniAppRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewMiniAppRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReviewMiniAppRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ReviewMiniAppRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'appId')
    ..aI(2, _omitFieldNames ? '' : 'revision')
    ..aOB(3, _omitFieldNames ? '' : 'approve')
    ..aOS(4, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewMiniAppRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewMiniAppRequest copyWith(void Function(ReviewMiniAppRequest) updates) =>
      super.copyWith((message) => updates(message as ReviewMiniAppRequest))
          as ReviewMiniAppRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReviewMiniAppRequest() / ReviewMiniAppRequest.new instead')
  static ReviewMiniAppRequest create() => ReviewMiniAppRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReviewMiniAppRequest._();
  @$core.override
  ReviewMiniAppRequest createEmptyInstance() => ReviewMiniAppRequest._();
  @$core.pragma('dart2js:noInline')
  static ReviewMiniAppRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReviewMiniAppRequest>(
          ReviewMiniAppRequest.$_createMessage);
  static ReviewMiniAppRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get appId => $_getSZ(0);
  @$pb.TagNumber(1)
  set appId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAppId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAppId() => $_clearField(1);

  /// `MiniAppReview.revision` as the moderator read it.
  @$pb.TagNumber(2)
  $core.int get revision => $_getIZ(1);
  @$pb.TagNumber(2)
  set revision($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRevision() => $_has(1);
  @$pb.TagNumber(2)
  void clearRevision() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get approve => $_getBF(2);
  @$pb.TagNumber(3)
  set approve($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasApprove() => $_has(2);
  @$pb.TagNumber(3)
  void clearApprove() => $_clearField(3);

  /// Shown to the owner; required to reject. At most 500 characters.
  @$pb.TagNumber(4)
  $core.String get note => $_getSZ(3);
  @$pb.TagNumber(4)
  set note($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNote() => $_has(3);
  @$pb.TagNumber(4)
  void clearNote() => $_clearField(4);
}

class ReviewMiniAppResponse extends $pb.GeneratedMessage {
  factory ReviewMiniAppResponse({
    MiniAppReview? review,
  }) {
    final result = ReviewMiniAppResponse._();
    if (review != null) result.review = review;
    return result;
  }

  ReviewMiniAppResponse._();

  factory ReviewMiniAppResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewMiniAppResponse()..mergeFromBuffer(data, registry);
  factory ReviewMiniAppResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReviewMiniAppResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReviewMiniAppResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.dev.v1'),
      createEmptyInstance: ReviewMiniAppResponse.$_createMessage)
    ..aOM<MiniAppReview>(1, _omitFieldNames ? '' : 'review',
        subBuilder: MiniAppReview.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewMiniAppResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReviewMiniAppResponse copyWith(
          void Function(ReviewMiniAppResponse) updates) =>
      super.copyWith((message) => updates(message as ReviewMiniAppResponse))
          as ReviewMiniAppResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReviewMiniAppResponse() / ReviewMiniAppResponse.new instead')
  static ReviewMiniAppResponse create() => ReviewMiniAppResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReviewMiniAppResponse._();
  @$core.override
  ReviewMiniAppResponse createEmptyInstance() => ReviewMiniAppResponse._();
  @$core.pragma('dart2js:noInline')
  static ReviewMiniAppResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReviewMiniAppResponse>(
          ReviewMiniAppResponse.$_createMessage);
  static ReviewMiniAppResponse? _defaultInstance;

  @$pb.TagNumber(1)
  MiniAppReview get review => $_getN(0);
  @$pb.TagNumber(1)
  set review(MiniAppReview value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasReview() => $_has(0);
  @$pb.TagNumber(1)
  void clearReview() => $_clearField(1);
  @$pb.TagNumber(1)
  MiniAppReview ensureReview() => $_ensure(0);
}

/// Personal access tokens, and what any token can learn about itself.
///
/// Except for `GetCurrentToken` and `ListScopes`, these RPCs need a signed-in
/// session: a token cannot mint or revoke tokens.
class TokenServiceApi {
  final $pb.RpcClient _client;

  TokenServiceApi(this._client);

  /// Every scope a token can hold, with the wording shown to people.
  $async.Future<ListScopesResponse> listScopes(
          $pb.ClientContext? ctx, ListScopesRequest request) =>
      _client.invoke<ListScopesResponse>(
          ctx, 'TokenService', 'ListScopes', request, ListScopesResponse());

  /// Creates a personal access token. The secret is in the response and
  /// nowhere else, ever. The account gets a notification and a security
  /// event. Errors: TOKEN_NAME_INVALID, SCOPES_REQUIRED, SCOPE_UNKNOWN,
  /// EXPIRY_INVALID, TOO_MANY_TOKENS.
  $async.Future<CreateTokenResponse> createToken(
          $pb.ClientContext? ctx, CreateTokenRequest request) =>
      _client.invoke<CreateTokenResponse>(
          ctx, 'TokenService', 'CreateToken', request, CreateTokenResponse());

  /// The caller's personal access tokens, newest first. Revoked ones are gone.
  $async.Future<ListTokensResponse> listTokens(
          $pb.ClientContext? ctx, ListTokensRequest request) =>
      _client.invoke<ListTokensResponse>(
          ctx, 'TokenService', 'ListTokens', request, ListTokensResponse());

  /// Revokes one of the caller's tokens at once. Errors: TOKEN_NOT_FOUND.
  $async.Future<RevokeTokenResponse> revokeToken(
          $pb.ClientContext? ctx, RevokeTokenRequest request) =>
      _client.invoke<RevokeTokenResponse>(
          ctx, 'TokenService', 'RevokeToken', request, RevokeTokenResponse());

  /// What the credential making this call is and may do. Works with any
  /// token whatever its scopes, and with a session.
  $async.Future<GetCurrentTokenResponse> getCurrentToken(
          $pb.ClientContext? ctx, GetCurrentTokenRequest request) =>
      _client.invoke<GetCurrentTokenResponse>(ctx, 'TokenService',
          'GetCurrentToken', request, GetCurrentTokenResponse());
}

/// Registering OAuth 2.1 applications (the developer's side). Session only.
class AppServiceApi {
  final $pb.RpcClient _client;

  AppServiceApi(this._client);

  /// Registers an application. A confidential client gets its client secret
  /// in the response, once. Errors: APP_NAME_INVALID, DESCRIPTION_TOO_LONG,
  /// URL_INVALID, REDIRECT_URI_INVALID, SCOPES_REQUIRED, SCOPE_UNKNOWN,
  /// CLIENT_TYPE_REQUIRED, TOO_MANY_APPS, ICONS_UNAVAILABLE, plus the media
  /// reasons for a bad icon.
  $async.Future<CreateAppResponse> createApp(
          $pb.ClientContext? ctx, CreateAppRequest request) =>
      _client.invoke<CreateAppResponse>(
          ctx, 'AppService', 'CreateApp', request, CreateAppResponse());

  /// Replaces the editable fields of an application the caller owns. Removing
  /// a scope does not shrink authorizations users already gave. Errors: as
  /// `CreateApp` (without TOO_MANY_APPS and CLIENT_TYPE_REQUIRED),
  /// APP_NOT_FOUND.
  $async.Future<UpdateAppResponse> updateApp(
          $pb.ClientContext? ctx, UpdateAppRequest request) =>
      _client.invoke<UpdateAppResponse>(
          ctx, 'AppService', 'UpdateApp', request, UpdateAppResponse());

  /// An application the caller owns. Errors: APP_NOT_FOUND.
  $async.Future<GetAppResponse> getApp(
          $pb.ClientContext? ctx, GetAppRequest request) =>
      _client.invoke<GetAppResponse>(
          ctx, 'AppService', 'GetApp', request, GetAppResponse());

  /// The caller's applications, newest first.
  $async.Future<ListAppsResponse> listApps(
          $pb.ClientContext? ctx, ListAppsRequest request) =>
      _client.invoke<ListAppsResponse>(
          ctx, 'AppService', 'ListApps', request, ListAppsResponse());

  /// Deletes an application: every authorization and token of it stops
  /// working at once. Errors: APP_NOT_FOUND, APP_DISABLED (an
  /// application disabled by moderation stays on record).
  $async.Future<DeleteAppResponse> deleteApp(
          $pb.ClientContext? ctx, DeleteAppRequest request) =>
      _client.invoke<DeleteAppResponse>(
          ctx, 'AppService', 'DeleteApp', request, DeleteAppResponse());

  /// Issues a new client secret. The previous one keeps working for a day
  /// unless `revoke_previous` is set. Errors: APP_NOT_FOUND,
  /// CLIENT_IS_PUBLIC.
  $async.Future<RotateClientSecretResponse> rotateClientSecret(
          $pb.ClientContext? ctx, RotateClientSecretRequest request) =>
      _client.invoke<RotateClientSecretResponse>(ctx, 'AppService',
          'RotateClientSecret', request, RotateClientSecretResponse());

  /// Who authorized the application, most recently active first.
  $async.Future<ListAppUsersResponse> listAppUsers(
          $pb.ClientContext? ctx, ListAppUsersRequest request) =>
      _client.invoke<ListAppUsersResponse>(
          ctx, 'AppService', 'ListAppUsers', request, ListAppUsersResponse());
}

/// The user's side of OAuth: the consent screen, the device page and the
/// list of applications that have access. Session only, except
/// `GetPublicApp`, which anyone may call.
///
/// Authorization code flow: the application sends the browser to the web
/// app's consent page with the standard query parameters. The page passes
/// them to `GetConsent`, shows what comes back, and navigates to the
/// `redirect_url` returned by `ApproveAuthorization` / `DenyAuthorization`.
/// PKCE with `S256` is required for every client.
class AuthorizationServiceApi {
  final $pb.RpcClient _client;

  AuthorizationServiceApi(this._client);

  /// An application's public card. Errors: APP_NOT_FOUND.
  $async.Future<GetPublicAppResponse> getPublicApp(
          $pb.ClientContext? ctx, GetPublicAppRequest request) =>
      _client.invoke<GetPublicAppResponse>(ctx, 'AuthorizationService',
          'GetPublicApp', request, GetPublicAppResponse());

  /// Checks an authorization request and describes it for the consent
  /// screen. A request that names no usable client (unknown, or disabled) or
  /// a redirect URI that is not registered fails here and must be shown to
  /// the user, never redirected: CLIENT_NOT_FOUND, REDIRECT_URI_MISMATCH.
  /// Every other problem comes back as `redirect_url`, carrying the OAuth
  /// error (`invalid_request`, `unsupported_response_type`, `invalid_scope`)
  /// to the application.
  $async.Future<GetConsentResponse> getConsent(
          $pb.ClientContext? ctx, GetConsentRequest request) =>
      _client.invoke<GetConsentResponse>(ctx, 'AuthorizationService',
          'GetConsent', request, GetConsentResponse());

  /// The user agrees: records the authorization and returns the redirect
  /// with a one-time `code` (valid for a minute or so) and `state`.
  /// Errors: as `GetConsent`, plus AUTHORIZATION_REQUEST_INVALID when the
  /// request would have been answered with an error redirect.
  $async.Future<ApproveAuthorizationResponse> approveAuthorization(
          $pb.ClientContext? ctx, ApproveAuthorizationRequest request) =>
      _client.invoke<ApproveAuthorizationResponse>(ctx, 'AuthorizationService',
          'ApproveAuthorization', request, ApproveAuthorizationResponse());

  /// The user refuses: the redirect carries `error=access_denied`.
  $async.Future<DenyAuthorizationResponse> denyAuthorization(
          $pb.ClientContext? ctx, DenyAuthorizationRequest request) =>
      _client.invoke<DenyAuthorizationResponse>(ctx, 'AuthorizationService',
          'DenyAuthorization', request, DenyAuthorizationResponse());

  /// Device flow (RFC 8628): what the code typed on the device page stands
  /// for. Errors: DEVICE_CODE_INVALID (unknown, expired or already answered).
  $async.Future<GetDeviceConsentResponse> getDeviceConsent(
          $pb.ClientContext? ctx, GetDeviceConsentRequest request) =>
      _client.invoke<GetDeviceConsentResponse>(ctx, 'AuthorizationService',
          'GetDeviceConsent', request, GetDeviceConsentResponse());

  /// Lets the waiting device in. Errors: DEVICE_CODE_INVALID.
  $async.Future<ApproveDeviceResponse> approveDevice(
          $pb.ClientContext? ctx, ApproveDeviceRequest request) =>
      _client.invoke<ApproveDeviceResponse>(ctx, 'AuthorizationService',
          'ApproveDevice', request, ApproveDeviceResponse());

  /// Turns the waiting device away.
  $async.Future<DenyDeviceResponse> denyDevice(
          $pb.ClientContext? ctx, DenyDeviceRequest request) =>
      _client.invoke<DenyDeviceResponse>(ctx, 'AuthorizationService',
          'DenyDevice', request, DenyDeviceResponse());

  /// Applications that have access to the caller's account.
  $async.Future<ListAuthorizedAppsResponse> listAuthorizedApps(
          $pb.ClientContext? ctx, ListAuthorizedAppsRequest request) =>
      _client.invoke<ListAuthorizedAppsResponse>(ctx, 'AuthorizationService',
          'ListAuthorizedApps', request, ListAuthorizedAppsResponse());

  /// Withdraws an application's access: its tokens stop working at once.
  /// Errors: AUTHORIZATION_NOT_FOUND.
  $async.Future<RevokeAuthorizedAppResponse> revokeAuthorizedApp(
          $pb.ClientContext? ctx, RevokeAuthorizedAppRequest request) =>
      _client.invoke<RevokeAuthorizedAppResponse>(ctx, 'AuthorizationService',
          'RevokeAuthorizedApp', request, RevokeAuthorizedAppResponse());
}

/// Bots: accounts of their own that act through the API, each owned by the
/// person who created it. Session only. Every RPC that names a bot fails
/// with BOT_NOT_FOUND unless the caller owns it.
class BotServiceApi {
  final $pb.RpcClient _client;

  BotServiceApi(this._client);

  /// Creates a bot account. Errors: HANDLE_INVALID, HANDLE_RESERVED,
  /// HANDLE_TAKEN, DISPLAY_NAME_INVALID, BIO_TOO_LONG, TOO_MANY_BOTS.
  $async.Future<CreateBotResponse> createBot(
          $pb.ClientContext? ctx, CreateBotRequest request) =>
      _client.invoke<CreateBotResponse>(
          ctx, 'BotService', 'CreateBot', request, CreateBotResponse());

  /// One of the caller's bots.
  $async.Future<GetBotResponse> getBot(
          $pb.ClientContext? ctx, GetBotRequest request) =>
      _client.invoke<GetBotResponse>(
          ctx, 'BotService', 'GetBot', request, GetBotResponse());

  /// The caller's bots, oldest first.
  $async.Future<ListBotsResponse> listBots(
          $pb.ClientContext? ctx, ListBotsRequest request) =>
      _client.invoke<ListBotsResponse>(
          ctx, 'BotService', 'ListBots', request, ListBotsResponse());

  /// Renames a bot, edits its bio or changes its avatar. Errors: as
  /// `CreateBot`, ICONS_UNAVAILABLE.
  $async.Future<UpdateBotResponse> updateBot(
          $pb.ClientContext? ctx, UpdateBotRequest request) =>
      _client.invoke<UpdateBotResponse>(
          ctx, 'BotService', 'UpdateBot', request, UpdateBotResponse());

  /// Switches a bot off (its tokens are refused and its webhooks stop) or
  /// back on.
  $async.Future<SetBotDisabledResponse> setBotDisabled(
          $pb.ClientContext? ctx, SetBotDisabledRequest request) =>
      _client.invoke<SetBotDisabledResponse>(ctx, 'BotService',
          'SetBotDisabled', request, SetBotDisabledResponse());

  /// Deletes the bot account for good, with its tokens and webhooks. Who
  /// owned it stays on record for moderation for a while. Errors:
  /// BOT_SUSPENDED (a bot suspended by moderation cannot be deleted).
  $async.Future<DeleteBotResponse> deleteBot(
          $pb.ClientContext? ctx, DeleteBotRequest request) =>
      _client.invoke<DeleteBotResponse>(
          ctx, 'BotService', 'DeleteBot', request, DeleteBotResponse());

  /// Creates a token that acts as the bot (`tkl_bot_…`, shown once). A bot
  /// token cannot hold wallet scopes, and write scopes only for the bot's
  /// own things (`identity`, `media`, `notify`, `search`, `feed`).
  /// Errors: as `TokenService.CreateToken`, SCOPE_NOT_FOR_BOTS.
  $async.Future<CreateBotTokenResponse> createBotToken(
          $pb.ClientContext? ctx, CreateBotTokenRequest request) =>
      _client.invoke<CreateBotTokenResponse>(ctx, 'BotService',
          'CreateBotToken', request, CreateBotTokenResponse());

  /// A bot's live tokens, newest first.
  $async.Future<ListBotTokensResponse> listBotTokens(
          $pb.ClientContext? ctx, ListBotTokensRequest request) =>
      _client.invoke<ListBotTokensResponse>(
          ctx, 'BotService', 'ListBotTokens', request, ListBotTokensResponse());

  /// Errors: TOKEN_NOT_FOUND.
  $async.Future<RevokeBotTokenResponse> revokeBotToken(
          $pb.ClientContext? ctx, RevokeBotTokenRequest request) =>
      _client.invoke<RevokeBotTokenResponse>(ctx, 'BotService',
          'RevokeBotToken', request, RevokeBotTokenResponse());

  /// Offers a bot to another person, who has to accept it (they are told in
  /// their inbox). A new offer of the same bot replaces the open one. The
  /// offer lasts 7 days. Errors: BOT_SUSPENDED, RECIPIENT_NOT_FOUND (no
  /// such person, the caller, a bot, a suspended account, or someone in a
  /// block relation with the caller).
  $async.Future<OfferBotTransferResponse> offerBotTransfer(
          $pb.ClientContext? ctx, OfferBotTransferRequest request) =>
      _client.invoke<OfferBotTransferResponse>(ctx, 'BotService',
          'OfferBotTransfer', request, OfferBotTransferResponse());

  /// Open offers: those the caller made and those made to them.
  $async.Future<ListBotTransfersResponse> listBotTransfers(
          $pb.ClientContext? ctx, ListBotTransfersRequest request) =>
      _client.invoke<ListBotTransfersResponse>(ctx, 'BotService',
          'ListBotTransfers', request, ListBotTransfersResponse());

  /// Takes an offered bot over. Every token of the bot is revoked (they were
  /// made by, and shown to, the previous owner) and its webhooks deleted (they
  /// point at the previous owner's servers, signed with secrets they know);
  /// its profile, followers and what it posted stay, and so does what it
  /// received (direct messages, inbox, shared notes), which the new owner can
  /// read from then on. Who owned it before stays on record for moderation.
  /// Errors: TRANSFER_NOT_FOUND (also when it ran out, was withdrawn, the
  /// offerer no longer owns the bot, or the two are in a block relation),
  /// BOT_SUSPENDED, TOO_MANY_BOTS.
  $async.Future<AcceptBotTransferResponse> acceptBotTransfer(
          $pb.ClientContext? ctx, AcceptBotTransferRequest request) =>
      _client.invoke<AcceptBotTransferResponse>(ctx, 'BotService',
          'AcceptBotTransfer', request, AcceptBotTransferResponse());

  /// Declines an offer made to the caller, or withdraws one the caller made.
  /// Errors: TRANSFER_NOT_FOUND.
  $async.Future<CancelBotTransferResponse> cancelBotTransfer(
          $pb.ClientContext? ctx, CancelBotTransferRequest request) =>
      _client.invoke<CancelBotTransferResponse>(ctx, 'BotService',
          'CancelBotTransfer', request, CancelBotTransferResponse());
}

/// Webhooks: Tokuly posts the events of an account to a URL of its owner.
///
/// A delivery is `POST <url>` with a JSON body
/// `{ "id", "type", "time", "data" }` and the headers `Tokuly-Event` (the
/// type), `Tokuly-Delivery` (delivery ID) and
/// `Tokuly-Signature: t=<unix seconds>,v1=<hex>` where `v1` is
/// HMAC-SHA256(secret, "<t>.<body>"). Check the signature and refuse old
/// timestamps. Any 2xx answer within the timeout counts as delivered;
/// redirects are not followed. Failed deliveries are retried with growing
/// pauses, and an endpoint that keeps failing is disabled. One person's
/// webhooks (their bots' included) send a limited number of events per
/// minute to the same host; events beyond that are dropped, not queued.
///
/// Creating, changing, deleting, pinging and replaying take a signed-in
/// session: a token cannot point a person's events somewhere new. A token
/// with `dev:read` may list webhooks and read the delivery log, but sees
/// only deliveries of event types whose scopes it holds itself.
///
/// The account is the caller, or a bot the caller owns (`bot_id`). Every RPC
/// naming a webhook or delivery fails
/// with WEBHOOK_NOT_FOUND / DELIVERY_NOT_FOUND for other people's.
class WebhookServiceApi {
  final $pb.RpcClient _client;

  WebhookServiceApi(this._client);

  /// The catalogue of event types.
  $async.Future<ListEventTypesResponse> listEventTypes(
          $pb.ClientContext? ctx, ListEventTypesRequest request) =>
      _client.invoke<ListEventTypesResponse>(ctx, 'WebhookService',
          'ListEventTypes', request, ListEventTypesResponse());

  /// Subscribes a URL. The signing secret is in the response, once.
  /// Errors: WEBHOOK_URL_INVALID (not https, credentials in it, or a
  /// host that is not public), EVENT_TYPES_REQUIRED, EVENT_TYPE_UNKNOWN,
  /// DESCRIPTION_TOO_LONG, TOO_MANY_WEBHOOKS, BOT_NOT_FOUND.
  $async.Future<CreateWebhookResponse> createWebhook(
          $pb.ClientContext? ctx, CreateWebhookRequest request) =>
      _client.invoke<CreateWebhookResponse>(ctx, 'WebhookService',
          'CreateWebhook', request, CreateWebhookResponse());

  /// Replaces URL, description and event types, and pauses or resumes.
  /// Resuming a disabled webhook gives it a fresh start. Errors: as
  /// `CreateWebhook` (without TOO_MANY_WEBHOOKS and BOT_NOT_FOUND).
  $async.Future<UpdateWebhookResponse> updateWebhook(
          $pb.ClientContext? ctx, UpdateWebhookRequest request) =>
      _client.invoke<UpdateWebhookResponse>(ctx, 'WebhookService',
          'UpdateWebhook', request, UpdateWebhookResponse());

  /// One webhook with its delivery state.
  $async.Future<GetWebhookResponse> getWebhook(
          $pb.ClientContext? ctx, GetWebhookRequest request) =>
      _client.invoke<GetWebhookResponse>(
          ctx, 'WebhookService', 'GetWebhook', request, GetWebhookResponse());

  /// The webhooks of the caller, or of a bot they own (`bot_id`), oldest
  /// first.
  $async.Future<ListWebhooksResponse> listWebhooks(
          $pb.ClientContext? ctx, ListWebhooksRequest request) =>
      _client.invoke<ListWebhooksResponse>(ctx, 'WebhookService',
          'ListWebhooks', request, ListWebhooksResponse());

  /// Deletes a webhook with its delivery log.
  $async.Future<DeleteWebhookResponse> deleteWebhook(
          $pb.ClientContext? ctx, DeleteWebhookRequest request) =>
      _client.invoke<DeleteWebhookResponse>(ctx, 'WebhookService',
          'DeleteWebhook', request, DeleteWebhookResponse());

  /// Issues a new signing secret. For a day, deliveries are signed with
  /// both (two `v1=` values) so the receiver can switch over.
  $async.Future<RotateWebhookSecretResponse> rotateWebhookSecret(
          $pb.ClientContext? ctx, RotateWebhookSecretRequest request) =>
      _client.invoke<RotateWebhookSecretResponse>(ctx, 'WebhookService',
          'RotateWebhookSecret', request, RotateWebhookSecretResponse());

  /// Sends a `ping` event now and returns how the endpoint answered. Works
  /// on paused and disabled webhooks too.
  $async.Future<PingWebhookResponse> pingWebhook(
          $pb.ClientContext? ctx, PingWebhookRequest request) =>
      _client.invoke<PingWebhookResponse>(
          ctx, 'WebhookService', 'PingWebhook', request, PingWebhookResponse());

  /// The delivery log of a webhook, newest first.
  $async.Future<ListDeliveriesResponse> listDeliveries(
          $pb.ClientContext? ctx, ListDeliveriesRequest request) =>
      _client.invoke<ListDeliveriesResponse>(ctx, 'WebhookService',
          'ListDeliveries', request, ListDeliveriesResponse());

  /// One delivery with its payload and every attempt. Errors:
  /// INSUFFICIENT_SCOPE (a token without the event type's scopes).
  $async.Future<GetDeliveryResponse> getDelivery(
          $pb.ClientContext? ctx, GetDeliveryRequest request) =>
      _client.invoke<GetDeliveryResponse>(
          ctx, 'WebhookService', 'GetDelivery', request, GetDeliveryResponse());

  /// Sends the same event again as a new delivery. Errors:
  /// DELIVERY_NOT_FOUND, WEBHOOK_NOT_ACTIVE.
  $async.Future<ReplayDeliveryResponse> replayDelivery(
          $pb.ClientContext? ctx, ReplayDeliveryRequest request) =>
      _client.invoke<ReplayDeliveryResponse>(ctx, 'WebhookService',
          'ReplayDelivery', request, ReplayDeliveryResponse());
}

/// The API described by the server that serves it: what an API explorer and
/// code generators need. Public: no sign-in, any token. The raw descriptor
/// set (`google.protobuf.FileDescriptorSet`, with comments) is served at
/// `GET /reference/descriptor.binpb`.
class ReferenceServiceApi {
  final $pb.RpcClient _client;

  ReferenceServiceApi(this._client);

  /// Every service and method with its documentation and what a token
  /// needs to call it.
  $async.Future<ListServicesResponse> listServices(
          $pb.ClientContext? ctx, ListServicesRequest request) =>
      _client.invoke<ListServicesResponse>(ctx, 'ReferenceService',
          'ListServices', request, ListServicesResponse());

  /// One method with the JSON Schemas of its request and response.
  /// Errors: METHOD_NOT_FOUND.
  $async.Future<GetMethodResponse> getMethod(
          $pb.ClientContext? ctx, GetMethodRequest request) =>
      _client.invoke<GetMethodResponse>(
          ctx, 'ReferenceService', 'GetMethod', request, GetMethodResponse());
}

/// How much a token, application or bot uses the API.
class UsageServiceApi {
  final $pb.RpcClient _client;

  UsageServiceApi(this._client);

  /// Requests and errors of one credential over the last days, by day and
  /// by method. Errors: TOKEN_NOT_FOUND, APP_NOT_FOUND, BOT_NOT_FOUND,
  /// USAGE_SUBJECT_REQUIRED, ANALYTICS_UNAVAILABLE.
  $async.Future<GetUsageResponse> getUsage(
          $pb.ClientContext? ctx, GetUsageRequest request) =>
      _client.invoke<GetUsageResponse>(
          ctx, 'UsageService', 'GetUsage', request, GetUsageResponse());
}

/// Mini apps: an application's web page that people open inside Tokuly,
/// from a card in a conversation. It runs in a sandboxed frame and talks to
/// Tokuly only through a message bridge (`docs/develop/miniapps.md`): who the
/// person is, friends they pick, a card shared back to the conversation.
///
/// The owner writes a manifest on one of their applications and submits it;
/// staff review it (`MiniAppReviewService`). People open the approved copy,
/// so an edit is reviewed before anyone sees it. What the bridge hands over
/// is decided by mini-app scopes (`ListMiniAppScopes`), which a person grants
/// once per mini app and approved origin and scope set; they are not API
/// scopes and give the app no token. A mini app never learns Tokuly's user IDs
/// or handles: each person has an ID of their own per mini app
/// (`MiniAppPerson.app_user_id`).
///
/// Session only, except `ListMiniAppScopes`.
class MiniAppServiceApi {
  final $pb.RpcClient _client;

  MiniAppServiceApi(this._client);

  /// The mini-app scopes, in the words people agree to.
  $async.Future<ListMiniAppScopesResponse> listMiniAppScopes(
          $pb.ClientContext? ctx, ListMiniAppScopesRequest request) =>
      _client.invoke<ListMiniAppScopesResponse>(ctx, 'MiniAppService',
          'ListMiniAppScopes', request, ListMiniAppScopesResponse());

  /// The manifest and review state of an application the caller owns.
  /// Errors: APP_NOT_FOUND, MINI_APP_NOT_FOUND (no manifest yet).
  $async.Future<GetMiniAppReviewResponse> getMiniAppReview(
          $pb.ClientContext? ctx, GetMiniAppReviewRequest request) =>
      _client.invoke<GetMiniAppReviewResponse>(ctx, 'MiniAppService',
          'GetMiniAppReview', request, GetMiniAppReviewResponse());

  /// Writes the draft manifest of an application the caller owns. The draft
  /// goes back to `DRAFT` (a review under way is abandoned); an approved copy
  /// keeps running until the draft is approved. Errors: APP_NOT_FOUND,
  /// APP_DISABLED, MINI_APP_NAME_INVALID, LAUNCH_URL_INVALID,
  /// MINI_APP_SCOPE_UNKNOWN, ICONS_UNAVAILABLE,
  /// MINI_APP_SCOPE_NEEDS_SECRET (`account` asks for an application with a
  /// client secret: its server redeems the sign-in), plus the media reasons
  /// for a bad icon.
  $async.Future<SetMiniAppManifestResponse> setMiniAppManifest(
          $pb.ClientContext? ctx, SetMiniAppManifestRequest request) =>
      _client.invoke<SetMiniAppManifestResponse>(ctx, 'MiniAppService',
          'SetMiniAppManifest', request, SetMiniAppManifestResponse());

  /// Sends the draft to review. Submitting one that is already in review
  /// changes nothing. Errors: APP_NOT_FOUND, APP_DISABLED,
  /// MINI_APP_NOT_FOUND, MINI_APP_UNCHANGED (approved or rejected as it
  /// is: change it first).
  $async.Future<SubmitMiniAppResponse> submitMiniApp(
          $pb.ClientContext? ctx, SubmitMiniAppRequest request) =>
      _client.invoke<SubmitMiniAppResponse>(ctx, 'MiniAppService',
          'SubmitMiniApp', request, SubmitMiniAppResponse());

  /// Takes the mini app out of Tokuly: the manifest, its approved copy and
  /// every person's grant. Errors: APP_NOT_FOUND, MINI_APP_NOT_FOUND,
  /// APP_DISABLED.
  $async.Future<DeleteMiniAppResponse> deleteMiniApp(
          $pb.ClientContext? ctx, DeleteMiniAppRequest request) =>
      _client.invoke<DeleteMiniAppResponse>(ctx, 'MiniAppService',
          'DeleteMiniApp', request, DeleteMiniAppResponse());

  /// An approved mini app, as people open it, and what the caller granted
  /// it. Errors: MINI_APP_NOT_FOUND (never approved, deleted, or its
  /// application is unavailable).
  $async.Future<GetMiniAppResponse> getMiniApp(
          $pb.ClientContext? ctx, GetMiniAppRequest request) =>
      _client.invoke<GetMiniAppResponse>(
          ctx, 'MiniAppService', 'GetMiniApp', request, GetMiniAppResponse());

  /// The approved mini apps people can open, most recently approved first:
  /// the store and the chat's picker. `query` keeps those whose name contains
  /// it, ignoring case. A page may hold fewer than asked for (an application
  /// taken down meanwhile is left out). Errors: QUERY_TOO_LONG (over 50
  /// characters).
  $async.Future<ListMiniAppsResponse> listMiniApps(
          $pb.ClientContext? ctx, ListMiniAppsRequest request) =>
      _client.invoke<ListMiniAppsResponse>(ctx, 'MiniAppService',
          'ListMiniApps', request, ListMiniAppsResponse());

  /// The caller grants scopes the approved copy asks for (added to what they
  /// granted before). Errors: MINI_APP_NOT_FOUND, MINI_APP_SCOPE_UNKNOWN
  /// (a scope the approved copy does not ask for).
  $async.Future<GrantMiniAppResponse> grantMiniApp(
          $pb.ClientContext? ctx, GrantMiniAppRequest request) =>
      _client.invoke<GrantMiniAppResponse>(ctx, 'MiniAppService',
          'GrantMiniApp', request, GrantMiniAppResponse());

  /// Withdraws everything the caller granted a mini app. Not an error when
  /// there was nothing.
  $async.Future<RevokeMiniAppGrantResponse> revokeMiniAppGrant(
          $pb.ClientContext? ctx, RevokeMiniAppGrantRequest request) =>
      _client.invoke<RevokeMiniAppGrantResponse>(ctx, 'MiniAppService',
          'RevokeMiniAppGrant', request, RevokeMiniAppGrantResponse());

  /// The people the caller hands to a mini app, as the mini app may see
  /// them: the caller (needs `profile`) and friends they picked (needs
  /// `friends`; never a minor). All or nothing. Errors: MINI_APP_NOT_FOUND,
  /// MINI_APP_SCOPE_NOT_GRANTED, PERSON_NOT_SHAREABLE (not a friend, or a
  /// minor).
  $async.Future<GetMiniAppPeopleResponse> getMiniAppPeople(
          $pb.ClientContext? ctx, GetMiniAppPeopleRequest request) =>
      _client.invoke<GetMiniAppPeopleResponse>(ctx, 'MiniAppService',
          'GetMiniAppPeople', request, GetMiniAppPeopleResponse());

  /// Which of the caller's friends cannot be handed to a mini app (shown
  /// disabled in the picker).
  $async.Future<CheckMiniAppFriendsResponse> checkMiniAppFriends(
          $pb.ClientContext? ctx, CheckMiniAppFriendsRequest request) =>
      _client.invoke<CheckMiniAppFriendsResponse>(ctx, 'MiniAppService',
          'CheckMiniAppFriends', request, CheckMiniAppFriendsResponse());

  /// A one-time authorization code that signs the caller in to the mini
  /// app's server (the bridge's `requestSignIn`, see
  /// `docs/develop/miniapps.md`): the server redeems it at the token endpoint
  /// with the PKCE verifier of `code_challenge` and its client secret, for
  /// scope `miniapp:account`,
  /// and introspects the token (RFC 7662) to learn `sub`, the caller's ID
  /// for this mini app. Valid for the authorization code lifetime, once.
  /// Errors: MINI_APP_NOT_FOUND, MINI_APP_SCOPE_NOT_GRANTED (`account`),
  /// CODE_CHALLENGE_INVALID (not an S256 challenge),
  /// MINI_APP_SCOPE_NEEDS_SECRET (the application has no client secret any
  /// more).
  $async.Future<StartMiniAppSignInResponse> startMiniAppSignIn(
          $pb.ClientContext? ctx, StartMiniAppSignInRequest request) =>
      _client.invoke<StartMiniAppSignInResponse>(ctx, 'MiniAppService',
          'StartMiniAppSignIn', request, StartMiniAppSignInResponse());
}

/// Reviewing mini apps. Moderators only (`FORBIDDEN`); session only.
class MiniAppReviewServiceApi {
  final $pb.RpcClient _client;

  MiniAppReviewServiceApi(this._client);

  /// Manifests waiting for review, longest waiting first.
  $async.Future<ListMiniAppReviewsResponse> listMiniAppReviews(
          $pb.ClientContext? ctx, ListMiniAppReviewsRequest request) =>
      _client.invoke<ListMiniAppReviewsResponse>(ctx, 'MiniAppReviewService',
          'ListMiniAppReviews', request, ListMiniAppReviewsResponse());

  /// Approves or rejects the revision of a draft the moderator looked at.
  /// Approving makes it the copy people open. The owner is notified.
  /// Errors: MINI_APP_NOT_FOUND, OWN_APP (nobody reviews their own),
  /// REVIEW_OUTDATED (changed or withdrawn since, or already decided),
  /// REVIEW_NOTE_REQUIRED (rejecting needs a reason), REVIEW_NOTE_TOO_LONG.
  $async.Future<ReviewMiniAppResponse> reviewMiniApp(
          $pb.ClientContext? ctx, ReviewMiniAppRequest request) =>
      _client.invoke<ReviewMiniAppResponse>(ctx, 'MiniAppReviewService',
          'ReviewMiniApp', request, ReviewMiniAppResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
