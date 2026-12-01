// This is a generated file - do not edit.
//
// Generated from tokuly/search/v1/search.proto.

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
import 'search.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'search.pbenum.dart';

/// A run of text that either matched the query or did not. Texts with matches
/// are returned as segments instead of markup, so clients style the
/// highlighted runs themselves and never interpret user-written text as HTML.
class TextSegment extends $pb.GeneratedMessage {
  factory TextSegment({
    $core.String? text,
    $core.bool? highlighted,
  }) {
    final result = TextSegment._();
    if (text != null) result.text = text;
    if (highlighted != null) result.highlighted = highlighted;
    return result;
  }

  TextSegment._();

  factory TextSegment.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextSegment()..mergeFromBuffer(data, registry);
  factory TextSegment.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TextSegment()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TextSegment',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: TextSegment.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aOB(2, _omitFieldNames ? '' : 'highlighted')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextSegment clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TextSegment copyWith(void Function(TextSegment) updates) =>
      super.copyWith((message) => updates(message as TextSegment))
          as TextSegment;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TextSegment() / TextSegment.new instead')
  static TextSegment create() => TextSegment._();
  static $pb.GeneratedMessage $_createMessage() => TextSegment._();
  @$core.override
  TextSegment createEmptyInstance() => TextSegment._();
  @$core.pragma('dart2js:noInline')
  static TextSegment getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TextSegment>(
          TextSegment.$_createMessage);
  static TextSegment? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  /// True when this run matched the query.
  @$pb.TagNumber(2)
  $core.bool get highlighted => $_getBF(1);
  @$pb.TagNumber(2)
  set highlighted($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHighlighted() => $_has(1);
  @$pb.TagNumber(2)
  void clearHighlighted() => $_clearField(2);
}

/// One search result.
class SearchHit extends $pb.GeneratedMessage {
  factory SearchHit({
    SearchKind? kind,
    $core.String? id,
    $core.String? title,
    $core.Iterable<TextSegment>? titleSegments,
    $core.Iterable<TextSegment>? snippet,
    $core.String? imageUrl,
    $core.String? path,
    $0.UserSummary? owner,
    $1.Timestamp? createdAt,
    $core.Iterable<$core.String>? tags,
    $core.String? extraJson,
  }) {
    final result = SearchHit._();
    if (kind != null) result.kind = kind;
    if (id != null) result.id = id;
    if (title != null) result.title = title;
    if (titleSegments != null) result.titleSegments.addAll(titleSegments);
    if (snippet != null) result.snippet.addAll(snippet);
    if (imageUrl != null) result.imageUrl = imageUrl;
    if (path != null) result.path = path;
    if (owner != null) result.owner = owner;
    if (createdAt != null) result.createdAt = createdAt;
    if (tags != null) result.tags.addAll(tags);
    if (extraJson != null) result.extraJson = extraJson;
    return result;
  }

  SearchHit._();

  factory SearchHit.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchHit()..mergeFromBuffer(data, registry);
  factory SearchHit.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchHit()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchHit',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SearchHit.$_createMessage)
    ..aE<SearchKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: SearchKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'id')
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..pPM<TextSegment>(4, _omitFieldNames ? '' : 'titleSegments',
        subBuilder: TextSegment.$_createMessage)
    ..pPM<TextSegment>(5, _omitFieldNames ? '' : 'snippet',
        subBuilder: TextSegment.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'imageUrl')
    ..aOS(7, _omitFieldNames ? '' : 'path')
    ..aOM<$0.UserSummary>(8, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPS(10, _omitFieldNames ? '' : 'tags')
    ..aOS(11, _omitFieldNames ? '' : 'extraJson')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchHit clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchHit copyWith(void Function(SearchHit) updates) =>
      super.copyWith((message) => updates(message as SearchHit)) as SearchHit;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SearchHit() / SearchHit.new instead')
  static SearchHit create() => SearchHit._();
  static $pb.GeneratedMessage $_createMessage() => SearchHit._();
  @$core.override
  SearchHit createEmptyInstance() => SearchHit._();
  @$core.pragma('dart2js:noInline')
  static SearchHit getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchHit>(SearchHit.$_createMessage);
  static SearchHit? _defaultInstance;

  @$pb.TagNumber(1)
  SearchKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(SearchKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// ID of the user, video, note... in its own domain.
  @$pb.TagNumber(2)
  $core.String get id => $_getSZ(1);
  @$pb.TagNumber(2)
  set id($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasId() => $_has(1);
  @$pb.TagNumber(2)
  void clearId() => $_clearField(2);

  /// Display title: a user's display name, a video title, a place name...
  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// `title` split into matching and non-matching runs.
  @$pb.TagNumber(4)
  $pb.PbList<TextSegment> get titleSegments => $_getList(3);

  /// Excerpt of the body text (description, note text, bio) around the first
  /// match, or its beginning when only the title matched. Empty when the
  /// document has no body. Cut-off ends are marked with "…".
  @$pb.TagNumber(5)
  $pb.PbList<TextSegment> get snippet => $_getList(4);

  /// Thumbnail, avatar or cover; empty when there is none.
  @$pb.TagNumber(6)
  $core.String get imageUrl => $_getSZ(5);
  @$pb.TagNumber(6)
  set imageUrl($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasImageUrl() => $_has(5);
  @$pb.TagNumber(6)
  void clearImageUrl() => $_clearField(6);

  /// Path in the app, e.g. `/watch/<short_id>` or `/@handle`.
  @$pb.TagNumber(7)
  $core.String get path => $_getSZ(6);
  @$pb.TagNumber(7)
  set path($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasPath() => $_has(6);
  @$pb.TagNumber(7)
  void clearPath() => $_clearField(7);

  /// Who owns the document; for a user hit, the user. Unset for content
  /// without an owning account (official content, places, hashtags), and for
  /// channel content (channels, videos, shorts, live streams, playlists on a
  /// channel) except when the caller owns it: a channel does not reveal the
  /// account behind it.
  @$pb.TagNumber(8)
  $0.UserSummary get owner => $_getN(7);
  @$pb.TagNumber(8)
  set owner($0.UserSummary value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasOwner() => $_has(7);
  @$pb.TagNumber(8)
  void clearOwner() => $_clearField(8);
  @$pb.TagNumber(8)
  $0.UserSummary ensureOwner() => $_ensure(7);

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
  $pb.PbList<$core.String> get tags => $_getList(9);

  /// Kind-specific fields from the publishing domain as a JSON object
  /// (a user's `handle`, a pack's `price`, a video's `duration_seconds`...).
  /// "{}" when there are none.
  @$pb.TagNumber(11)
  $core.String get extraJson => $_getSZ(10);
  @$pb.TagNumber(11)
  set extraJson($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasExtraJson() => $_has(10);
  @$pb.TagNumber(11)
  void clearExtraJson() => $_clearField(11);
}

/// How many documents of a kind match the query.
class KindCount extends $pb.GeneratedMessage {
  factory KindCount({
    SearchKind? kind,
    $fixnum.Int64? count,
  }) {
    final result = KindCount._();
    if (kind != null) result.kind = kind;
    if (count != null) result.count = count;
    return result;
  }

  KindCount._();

  factory KindCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KindCount()..mergeFromBuffer(data, registry);
  factory KindCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      KindCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'KindCount',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: KindCount.$_createMessage)
    ..aE<SearchKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: SearchKind.values)
    ..aInt64(2, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KindCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  KindCount copyWith(void Function(KindCount) updates) =>
      super.copyWith((message) => updates(message as KindCount)) as KindCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use KindCount() / KindCount.new instead')
  static KindCount create() => KindCount._();
  static $pb.GeneratedMessage $_createMessage() => KindCount._();
  @$core.override
  KindCount createEmptyInstance() => KindCount._();
  @$core.pragma('dart2js:noInline')
  static KindCount getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<KindCount>(KindCount.$_createMessage);
  static KindCount? _defaultInstance;

  @$pb.TagNumber(1)
  SearchKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(SearchKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// An estimate; exact for small result sets.
  @$pb.TagNumber(2)
  $fixnum.Int64 get count => $_getI64(1);
  @$pb.TagNumber(2)
  set count($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);
}

class SearchRequest extends $pb.GeneratedMessage {
  factory SearchRequest({
    $core.String? query,
    SearchKind? kind,
    SearchSort? sort,
    $0.PageRequest? page,
    $core.String? ownerId,
    $core.bool? skipHistory,
  }) {
    final result = SearchRequest._();
    if (query != null) result.query = query;
    if (kind != null) result.kind = kind;
    if (sort != null) result.sort = sort;
    if (page != null) result.page = page;
    if (ownerId != null) result.ownerId = ownerId;
    if (skipHistory != null) result.skipHistory = skipHistory;
    return result;
  }

  SearchRequest._();

  factory SearchRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchRequest()..mergeFromBuffer(data, registry);
  factory SearchRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SearchRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aE<SearchKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: SearchKind.values)
    ..aE<SearchSort>(3, _omitFieldNames ? '' : 'sort',
        enumValues: SearchSort.values)
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(5, _omitFieldNames ? '' : 'ownerId')
    ..aOB(6, _omitFieldNames ? '' : 'skipHistory')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchRequest copyWith(void Function(SearchRequest) updates) =>
      super.copyWith((message) => updates(message as SearchRequest))
          as SearchRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SearchRequest() / SearchRequest.new instead')
  static SearchRequest create() => SearchRequest._();
  static $pb.GeneratedMessage $_createMessage() => SearchRequest._();
  @$core.override
  SearchRequest createEmptyInstance() => SearchRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SearchRequest>(
          SearchRequest.$_createMessage);
  static SearchRequest? _defaultInstance;

  /// 1-100 characters after trimming. A leading '#' searches tags only.
  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  /// The tab: only this kind. Unspecified searches every kind at once.
  @$pb.TagNumber(2)
  SearchKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(SearchKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  @$pb.TagNumber(3)
  SearchSort get sort => $_getN(2);
  @$pb.TagNumber(3)
  set sort(SearchSort value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSort() => $_has(2);
  @$pb.TagNumber(3)
  void clearSort() => $_clearField(3);

  /// Default 20, at most 50 hits per page. Results beyond the first 1000 of a
  /// query are not reachable.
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

  /// Only documents owned by this user ("search this profile"). Empty = anyone.
  /// Channels, videos, shorts, live streams and playlists are left out unless
  /// the caller is that user: a channel does not reveal the account behind it.
  @$pb.TagNumber(5)
  $core.String get ownerId => $_getSZ(4);
  @$pb.TagNumber(5)
  set ownerId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasOwnerId() => $_has(4);
  @$pb.TagNumber(5)
  void clearOwnerId() => $_clearField(5);

  /// Do not remember this query in the caller's recent searches and do not
  /// count it towards trending (e.g. a query replayed from a shared link).
  @$pb.TagNumber(6)
  $core.bool get skipHistory => $_getBF(5);
  @$pb.TagNumber(6)
  set skipHistory($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSkipHistory() => $_has(5);
  @$pb.TagNumber(6)
  void clearSkipHistory() => $_clearField(6);
}

class SearchResponse extends $pb.GeneratedMessage {
  factory SearchResponse({
    $core.Iterable<SearchHit>? hits,
    $0.PageInfo? page,
    $core.Iterable<KindCount>? counts,
    $fixnum.Int64? total,
    $core.String? query,
  }) {
    final result = SearchResponse._();
    if (hits != null) result.hits.addAll(hits);
    if (page != null) result.page = page;
    if (counts != null) result.counts.addAll(counts);
    if (total != null) result.total = total;
    if (query != null) result.query = query;
    return result;
  }

  SearchResponse._();

  factory SearchResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchResponse()..mergeFromBuffer(data, registry);
  factory SearchResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SearchResponse.$_createMessage)
    ..pPM<SearchHit>(1, _omitFieldNames ? '' : 'hits',
        subBuilder: SearchHit.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..pPM<KindCount>(3, _omitFieldNames ? '' : 'counts',
        subBuilder: KindCount.$_createMessage)
    ..aInt64(4, _omitFieldNames ? '' : 'total')
    ..aOS(5, _omitFieldNames ? '' : 'query')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchResponse copyWith(void Function(SearchResponse) updates) =>
      super.copyWith((message) => updates(message as SearchResponse))
          as SearchResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SearchResponse() / SearchResponse.new instead')
  static SearchResponse create() => SearchResponse._();
  static $pb.GeneratedMessage $_createMessage() => SearchResponse._();
  @$core.override
  SearchResponse createEmptyInstance() => SearchResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SearchResponse>(
          SearchResponse.$_createMessage);
  static SearchResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<SearchHit> get hits => $_getList(0);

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

  /// Matches per kind, for the tab badges; kinds without matches are absent.
  /// Only filled on the first page (empty cursor): the counts belong to the
  /// query, not to the page.
  @$pb.TagNumber(3)
  $pb.PbList<KindCount> get counts => $_getList(2);

  /// Estimated number of matches in the selected tab.
  @$pb.TagNumber(4)
  $fixnum.Int64 get total => $_getI64(3);
  @$pb.TagNumber(4)
  set total($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTotal() => $_has(3);
  @$pb.TagNumber(4)
  void clearTotal() => $_clearField(4);

  /// The query as it was searched (trimmed, Unicode-normalized).
  @$pb.TagNumber(5)
  $core.String get query => $_getSZ(4);
  @$pb.TagNumber(5)
  set query($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasQuery() => $_has(4);
  @$pb.TagNumber(5)
  void clearQuery() => $_clearField(5);
}

/// A query the search box offers to complete the input with.
class Completion extends $pb.GeneratedMessage {
  factory Completion({
    $core.String? query,
    CompletionSource? source,
    $core.String? recentSearchId,
  }) {
    final result = Completion._();
    if (query != null) result.query = query;
    if (source != null) result.source = source;
    if (recentSearchId != null) result.recentSearchId = recentSearchId;
    return result;
  }

  Completion._();

  factory Completion.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Completion()..mergeFromBuffer(data, registry);
  factory Completion.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Completion()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Completion',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: Completion.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aE<CompletionSource>(2, _omitFieldNames ? '' : 'source',
        enumValues: CompletionSource.values)
    ..aOS(3, _omitFieldNames ? '' : 'recentSearchId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Completion clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Completion copyWith(void Function(Completion) updates) =>
      super.copyWith((message) => updates(message as Completion)) as Completion;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Completion() / Completion.new instead')
  static Completion create() => Completion._();
  static $pb.GeneratedMessage $_createMessage() => Completion._();
  @$core.override
  Completion createEmptyInstance() => Completion._();
  @$core.pragma('dart2js:noInline')
  static Completion getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Completion>(Completion.$_createMessage);
  static Completion? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  @$pb.TagNumber(2)
  CompletionSource get source => $_getN(1);
  @$pb.TagNumber(2)
  set source(CompletionSource value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSource() => $_has(1);
  @$pb.TagNumber(2)
  void clearSource() => $_clearField(2);

  /// For RECENT completions: the recent search's ID, so the dropdown can
  /// offer to forget it (`DeleteRecentSearch`).
  @$pb.TagNumber(3)
  $core.String get recentSearchId => $_getSZ(2);
  @$pb.TagNumber(3)
  set recentSearchId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRecentSearchId() => $_has(2);
  @$pb.TagNumber(3)
  void clearRecentSearchId() => $_clearField(3);
}

class SuggestRequest extends $pb.GeneratedMessage {
  factory SuggestRequest({
    $core.String? query,
    SearchKind? kind,
    $core.int? hitLimit,
    $core.int? completionLimit,
  }) {
    final result = SuggestRequest._();
    if (query != null) result.query = query;
    if (kind != null) result.kind = kind;
    if (hitLimit != null) result.hitLimit = hitLimit;
    if (completionLimit != null) result.completionLimit = completionLimit;
    return result;
  }

  SuggestRequest._();

  factory SuggestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestRequest()..mergeFromBuffer(data, registry);
  factory SuggestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SuggestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aE<SearchKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: SearchKind.values)
    ..aI(3, _omitFieldNames ? '' : 'hitLimit')
    ..aI(4, _omitFieldNames ? '' : 'completionLimit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestRequest copyWith(void Function(SuggestRequest) updates) =>
      super.copyWith((message) => updates(message as SuggestRequest))
          as SuggestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SuggestRequest() / SuggestRequest.new instead')
  static SuggestRequest create() => SuggestRequest._();
  static $pb.GeneratedMessage $_createMessage() => SuggestRequest._();
  @$core.override
  SuggestRequest createEmptyInstance() => SuggestRequest._();
  @$core.pragma('dart2js:noInline')
  static SuggestRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SuggestRequest>(
          SuggestRequest.$_createMessage);
  static SuggestRequest? _defaultInstance;

  /// What the user typed so far; at most 100 characters.
  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  /// Restricts the top hits to one kind (the active tab). Unspecified = all.
  @$pb.TagNumber(2)
  SearchKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(SearchKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// Top hits wanted: 0 = default (6), at most 10.
  @$pb.TagNumber(3)
  $core.int get hitLimit => $_getIZ(2);
  @$pb.TagNumber(3)
  set hitLimit($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHitLimit() => $_has(2);
  @$pb.TagNumber(3)
  void clearHitLimit() => $_clearField(3);

  /// Completions wanted: 0 = default (8), at most 10.
  @$pb.TagNumber(4)
  $core.int get completionLimit => $_getIZ(3);
  @$pb.TagNumber(4)
  set completionLimit($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCompletionLimit() => $_has(3);
  @$pb.TagNumber(4)
  void clearCompletionLimit() => $_clearField(4);
}

class SuggestResponse extends $pb.GeneratedMessage {
  factory SuggestResponse({
    $core.Iterable<Completion>? completions,
    $core.Iterable<SearchHit>? hits,
  }) {
    final result = SuggestResponse._();
    if (completions != null) result.completions.addAll(completions);
    if (hits != null) result.hits.addAll(hits);
    return result;
  }

  SuggestResponse._();

  factory SuggestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestResponse()..mergeFromBuffer(data, registry);
  factory SuggestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuggestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuggestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SuggestResponse.$_createMessage)
    ..pPM<Completion>(1, _omitFieldNames ? '' : 'completions',
        subBuilder: Completion.$_createMessage)
    ..pPM<SearchHit>(2, _omitFieldNames ? '' : 'hits',
        subBuilder: SearchHit.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuggestResponse copyWith(void Function(SuggestResponse) updates) =>
      super.copyWith((message) => updates(message as SuggestResponse))
          as SuggestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SuggestResponse() / SuggestResponse.new instead')
  static SuggestResponse create() => SuggestResponse._();
  static $pb.GeneratedMessage $_createMessage() => SuggestResponse._();
  @$core.override
  SuggestResponse createEmptyInstance() => SuggestResponse._();
  @$core.pragma('dart2js:noInline')
  static SuggestResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SuggestResponse>(
          SuggestResponse.$_createMessage);
  static SuggestResponse? _defaultInstance;

  /// The caller's matching recent searches first, then popular queries.
  @$pb.TagNumber(1)
  $pb.PbList<Completion> get completions => $_getList(0);

  /// Best matches by title, handle and tag, without snippets.
  @$pb.TagNumber(2)
  $pb.PbList<SearchHit> get hits => $_getList(1);
}

/// A query that is trending.
class TrendingQuery extends $pb.GeneratedMessage {
  factory TrendingQuery({
    $core.String? query,
    $core.int? rank,
  }) {
    final result = TrendingQuery._();
    if (query != null) result.query = query;
    if (rank != null) result.rank = rank;
    return result;
  }

  TrendingQuery._();

  factory TrendingQuery.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TrendingQuery()..mergeFromBuffer(data, registry);
  factory TrendingQuery.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TrendingQuery()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TrendingQuery',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: TrendingQuery.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aI(2, _omitFieldNames ? '' : 'rank')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TrendingQuery clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TrendingQuery copyWith(void Function(TrendingQuery) updates) =>
      super.copyWith((message) => updates(message as TrendingQuery))
          as TrendingQuery;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TrendingQuery() / TrendingQuery.new instead')
  static TrendingQuery create() => TrendingQuery._();
  static $pb.GeneratedMessage $_createMessage() => TrendingQuery._();
  @$core.override
  TrendingQuery createEmptyInstance() => TrendingQuery._();
  @$core.pragma('dart2js:noInline')
  static TrendingQuery getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TrendingQuery>(
          TrendingQuery.$_createMessage);
  static TrendingQuery? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  /// 1 = the most searched.
  @$pb.TagNumber(2)
  $core.int get rank => $_getIZ(1);
  @$pb.TagNumber(2)
  set rank($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasRank() => $_has(1);
  @$pb.TagNumber(2)
  void clearRank() => $_clearField(2);
}

class GetTrendingRequest extends $pb.GeneratedMessage {
  factory GetTrendingRequest({
    $core.int? limit,
  }) {
    final result = GetTrendingRequest._();
    if (limit != null) result.limit = limit;
    return result;
  }

  GetTrendingRequest._();

  factory GetTrendingRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTrendingRequest()..mergeFromBuffer(data, registry);
  factory GetTrendingRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTrendingRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTrendingRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: GetTrendingRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTrendingRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTrendingRequest copyWith(void Function(GetTrendingRequest) updates) =>
      super.copyWith((message) => updates(message as GetTrendingRequest))
          as GetTrendingRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetTrendingRequest() / GetTrendingRequest.new instead')
  static GetTrendingRequest create() => GetTrendingRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetTrendingRequest._();
  @$core.override
  GetTrendingRequest createEmptyInstance() => GetTrendingRequest._();
  @$core.pragma('dart2js:noInline')
  static GetTrendingRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetTrendingRequest>(
          GetTrendingRequest.$_createMessage);
  static GetTrendingRequest? _defaultInstance;

  /// 0 = default (10), at most 20.
  @$pb.TagNumber(1)
  $core.int get limit => $_getIZ(0);
  @$pb.TagNumber(1)
  set limit($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
}

class GetTrendingResponse extends $pb.GeneratedMessage {
  factory GetTrendingResponse({
    $core.Iterable<TrendingQuery>? queries,
    $1.Timestamp? updatedAt,
  }) {
    final result = GetTrendingResponse._();
    if (queries != null) result.queries.addAll(queries);
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  GetTrendingResponse._();

  factory GetTrendingResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTrendingResponse()..mergeFromBuffer(data, registry);
  factory GetTrendingResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTrendingResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTrendingResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: GetTrendingResponse.$_createMessage)
    ..pPM<TrendingQuery>(1, _omitFieldNames ? '' : 'queries',
        subBuilder: TrendingQuery.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTrendingResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTrendingResponse copyWith(void Function(GetTrendingResponse) updates) =>
      super.copyWith((message) => updates(message as GetTrendingResponse))
          as GetTrendingResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetTrendingResponse() / GetTrendingResponse.new instead')
  static GetTrendingResponse create() => GetTrendingResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetTrendingResponse._();
  @$core.override
  GetTrendingResponse createEmptyInstance() => GetTrendingResponse._();
  @$core.pragma('dart2js:noInline')
  static GetTrendingResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetTrendingResponse>(
          GetTrendingResponse.$_createMessage);
  static GetTrendingResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<TrendingQuery> get queries => $_getList(0);

  /// When the list was last computed; unset before the first computation.
  @$pb.TagNumber(2)
  $1.Timestamp get updatedAt => $_getN(1);
  @$pb.TagNumber(2)
  set updatedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUpdatedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearUpdatedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureUpdatedAt() => $_ensure(1);
}

/// A query the caller searched.
class RecentSearch extends $pb.GeneratedMessage {
  factory RecentSearch({
    $core.String? id,
    $core.String? query,
    SearchKind? kind,
    $1.Timestamp? searchedAt,
  }) {
    final result = RecentSearch._();
    if (id != null) result.id = id;
    if (query != null) result.query = query;
    if (kind != null) result.kind = kind;
    if (searchedAt != null) result.searchedAt = searchedAt;
    return result;
  }

  RecentSearch._();

  factory RecentSearch.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecentSearch()..mergeFromBuffer(data, registry);
  factory RecentSearch.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RecentSearch()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RecentSearch',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: RecentSearch.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aE<SearchKind>(3, _omitFieldNames ? '' : 'kind',
        enumValues: SearchKind.values)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'searchedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecentSearch clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RecentSearch copyWith(void Function(RecentSearch) updates) =>
      super.copyWith((message) => updates(message as RecentSearch))
          as RecentSearch;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RecentSearch() / RecentSearch.new instead')
  static RecentSearch create() => RecentSearch._();
  static $pb.GeneratedMessage $_createMessage() => RecentSearch._();
  @$core.override
  RecentSearch createEmptyInstance() => RecentSearch._();
  @$core.pragma('dart2js:noInline')
  static RecentSearch getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<RecentSearch>(
          RecentSearch.$_createMessage);
  static RecentSearch? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

  /// The tab it was last searched in; unspecified = all kinds.
  @$pb.TagNumber(3)
  SearchKind get kind => $_getN(2);
  @$pb.TagNumber(3)
  set kind(SearchKind value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasKind() => $_has(2);
  @$pb.TagNumber(3)
  void clearKind() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get searchedAt => $_getN(3);
  @$pb.TagNumber(4)
  set searchedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSearchedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearSearchedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureSearchedAt() => $_ensure(3);
}

class ListRecentSearchesRequest extends $pb.GeneratedMessage {
  factory ListRecentSearchesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListRecentSearchesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListRecentSearchesRequest._();

  factory ListRecentSearchesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentSearchesRequest()..mergeFromBuffer(data, registry);
  factory ListRecentSearchesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentSearchesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRecentSearchesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ListRecentSearchesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentSearchesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentSearchesRequest copyWith(
          void Function(ListRecentSearchesRequest) updates) =>
      super.copyWith((message) => updates(message as ListRecentSearchesRequest))
          as ListRecentSearchesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRecentSearchesRequest() / ListRecentSearchesRequest.new instead')
  static ListRecentSearchesRequest create() => ListRecentSearchesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRecentSearchesRequest._();
  @$core.override
  ListRecentSearchesRequest createEmptyInstance() =>
      ListRecentSearchesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListRecentSearchesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRecentSearchesRequest>(
          ListRecentSearchesRequest.$_createMessage);
  static ListRecentSearchesRequest? _defaultInstance;

  /// Default 20, at most 50.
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

class ListRecentSearchesResponse extends $pb.GeneratedMessage {
  factory ListRecentSearchesResponse({
    $core.Iterable<RecentSearch>? searches,
    $0.PageInfo? page,
    $core.bool? historyPaused,
  }) {
    final result = ListRecentSearchesResponse._();
    if (searches != null) result.searches.addAll(searches);
    if (page != null) result.page = page;
    if (historyPaused != null) result.historyPaused = historyPaused;
    return result;
  }

  ListRecentSearchesResponse._();

  factory ListRecentSearchesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentSearchesResponse()..mergeFromBuffer(data, registry);
  factory ListRecentSearchesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListRecentSearchesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListRecentSearchesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ListRecentSearchesResponse.$_createMessage)
    ..pPM<RecentSearch>(1, _omitFieldNames ? '' : 'searches',
        subBuilder: RecentSearch.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'historyPaused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentSearchesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListRecentSearchesResponse copyWith(
          void Function(ListRecentSearchesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListRecentSearchesResponse))
          as ListRecentSearchesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListRecentSearchesResponse() / ListRecentSearchesResponse.new instead')
  static ListRecentSearchesResponse create() => ListRecentSearchesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListRecentSearchesResponse._();
  @$core.override
  ListRecentSearchesResponse createEmptyInstance() =>
      ListRecentSearchesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListRecentSearchesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListRecentSearchesResponse>(
          ListRecentSearchesResponse.$_createMessage);
  static ListRecentSearchesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<RecentSearch> get searches => $_getList(0);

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

  /// Whether the caller paused their search history.
  @$pb.TagNumber(3)
  $core.bool get historyPaused => $_getBF(2);
  @$pb.TagNumber(3)
  set historyPaused($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHistoryPaused() => $_has(2);
  @$pb.TagNumber(3)
  void clearHistoryPaused() => $_clearField(3);
}

class DeleteRecentSearchRequest extends $pb.GeneratedMessage {
  factory DeleteRecentSearchRequest({
    $core.String? id,
  }) {
    final result = DeleteRecentSearchRequest._();
    if (id != null) result.id = id;
    return result;
  }

  DeleteRecentSearchRequest._();

  factory DeleteRecentSearchRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteRecentSearchRequest()..mergeFromBuffer(data, registry);
  factory DeleteRecentSearchRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteRecentSearchRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteRecentSearchRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: DeleteRecentSearchRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteRecentSearchRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteRecentSearchRequest copyWith(
          void Function(DeleteRecentSearchRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteRecentSearchRequest))
          as DeleteRecentSearchRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteRecentSearchRequest() / DeleteRecentSearchRequest.new instead')
  static DeleteRecentSearchRequest create() => DeleteRecentSearchRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteRecentSearchRequest._();
  @$core.override
  DeleteRecentSearchRequest createEmptyInstance() =>
      DeleteRecentSearchRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteRecentSearchRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteRecentSearchRequest>(
          DeleteRecentSearchRequest.$_createMessage);
  static DeleteRecentSearchRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);
}

class DeleteRecentSearchResponse extends $pb.GeneratedMessage {
  factory DeleteRecentSearchResponse() => DeleteRecentSearchResponse._();

  DeleteRecentSearchResponse._();

  factory DeleteRecentSearchResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteRecentSearchResponse()..mergeFromBuffer(data, registry);
  factory DeleteRecentSearchResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteRecentSearchResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteRecentSearchResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: DeleteRecentSearchResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteRecentSearchResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteRecentSearchResponse copyWith(
          void Function(DeleteRecentSearchResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteRecentSearchResponse))
          as DeleteRecentSearchResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteRecentSearchResponse() / DeleteRecentSearchResponse.new instead')
  static DeleteRecentSearchResponse create() => DeleteRecentSearchResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteRecentSearchResponse._();
  @$core.override
  DeleteRecentSearchResponse createEmptyInstance() =>
      DeleteRecentSearchResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteRecentSearchResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteRecentSearchResponse>(
          DeleteRecentSearchResponse.$_createMessage);
  static DeleteRecentSearchResponse? _defaultInstance;
}

class ClearRecentSearchesRequest extends $pb.GeneratedMessage {
  factory ClearRecentSearchesRequest() => ClearRecentSearchesRequest._();

  ClearRecentSearchesRequest._();

  factory ClearRecentSearchesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentSearchesRequest()..mergeFromBuffer(data, registry);
  factory ClearRecentSearchesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentSearchesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearRecentSearchesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ClearRecentSearchesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentSearchesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentSearchesRequest copyWith(
          void Function(ClearRecentSearchesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ClearRecentSearchesRequest))
          as ClearRecentSearchesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearRecentSearchesRequest() / ClearRecentSearchesRequest.new instead')
  static ClearRecentSearchesRequest create() => ClearRecentSearchesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ClearRecentSearchesRequest._();
  @$core.override
  ClearRecentSearchesRequest createEmptyInstance() =>
      ClearRecentSearchesRequest._();
  @$core.pragma('dart2js:noInline')
  static ClearRecentSearchesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearRecentSearchesRequest>(
          ClearRecentSearchesRequest.$_createMessage);
  static ClearRecentSearchesRequest? _defaultInstance;
}

class ClearRecentSearchesResponse extends $pb.GeneratedMessage {
  factory ClearRecentSearchesResponse({
    $core.int? deletedCount,
  }) {
    final result = ClearRecentSearchesResponse._();
    if (deletedCount != null) result.deletedCount = deletedCount;
    return result;
  }

  ClearRecentSearchesResponse._();

  factory ClearRecentSearchesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentSearchesResponse()..mergeFromBuffer(data, registry);
  factory ClearRecentSearchesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClearRecentSearchesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClearRecentSearchesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ClearRecentSearchesResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'deletedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentSearchesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClearRecentSearchesResponse copyWith(
          void Function(ClearRecentSearchesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ClearRecentSearchesResponse))
          as ClearRecentSearchesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClearRecentSearchesResponse() / ClearRecentSearchesResponse.new instead')
  static ClearRecentSearchesResponse create() =>
      ClearRecentSearchesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ClearRecentSearchesResponse._();
  @$core.override
  ClearRecentSearchesResponse createEmptyInstance() =>
      ClearRecentSearchesResponse._();
  @$core.pragma('dart2js:noInline')
  static ClearRecentSearchesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClearRecentSearchesResponse>(
          ClearRecentSearchesResponse.$_createMessage);
  static ClearRecentSearchesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get deletedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set deletedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDeletedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearDeletedCount() => $_clearField(1);
}

class SetHistoryPausedRequest extends $pb.GeneratedMessage {
  factory SetHistoryPausedRequest({
    $core.bool? paused,
  }) {
    final result = SetHistoryPausedRequest._();
    if (paused != null) result.paused = paused;
    return result;
  }

  SetHistoryPausedRequest._();

  factory SetHistoryPausedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHistoryPausedRequest()..mergeFromBuffer(data, registry);
  factory SetHistoryPausedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHistoryPausedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetHistoryPausedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SetHistoryPausedRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'paused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHistoryPausedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHistoryPausedRequest copyWith(
          void Function(SetHistoryPausedRequest) updates) =>
      super.copyWith((message) => updates(message as SetHistoryPausedRequest))
          as SetHistoryPausedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetHistoryPausedRequest() / SetHistoryPausedRequest.new instead')
  static SetHistoryPausedRequest create() => SetHistoryPausedRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetHistoryPausedRequest._();
  @$core.override
  SetHistoryPausedRequest createEmptyInstance() => SetHistoryPausedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetHistoryPausedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetHistoryPausedRequest>(
          SetHistoryPausedRequest.$_createMessage);
  static SetHistoryPausedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get paused => $_getBF(0);
  @$pb.TagNumber(1)
  set paused($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPaused() => $_has(0);
  @$pb.TagNumber(1)
  void clearPaused() => $_clearField(1);
}

class SetHistoryPausedResponse extends $pb.GeneratedMessage {
  factory SetHistoryPausedResponse({
    $core.bool? paused,
  }) {
    final result = SetHistoryPausedResponse._();
    if (paused != null) result.paused = paused;
    return result;
  }

  SetHistoryPausedResponse._();

  factory SetHistoryPausedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHistoryPausedResponse()..mergeFromBuffer(data, registry);
  factory SetHistoryPausedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetHistoryPausedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetHistoryPausedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SetHistoryPausedResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'paused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHistoryPausedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetHistoryPausedResponse copyWith(
          void Function(SetHistoryPausedResponse) updates) =>
      super.copyWith((message) => updates(message as SetHistoryPausedResponse))
          as SetHistoryPausedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetHistoryPausedResponse() / SetHistoryPausedResponse.new instead')
  static SetHistoryPausedResponse create() => SetHistoryPausedResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetHistoryPausedResponse._();
  @$core.override
  SetHistoryPausedResponse createEmptyInstance() =>
      SetHistoryPausedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetHistoryPausedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetHistoryPausedResponse>(
          SetHistoryPausedResponse.$_createMessage);
  static SetHistoryPausedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get paused => $_getBF(0);
  @$pb.TagNumber(1)
  set paused($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPaused() => $_has(0);
  @$pb.TagNumber(1)
  void clearPaused() => $_clearField(1);
}

/// One kind's index.
class IndexStats extends $pb.GeneratedMessage {
  factory IndexStats({
    SearchKind? kind,
    $core.String? indexUid,
    $core.bool? exists,
    $fixnum.Int64? indexedDocuments,
    $core.bool? indexing,
    $fixnum.Int64? registeredDocuments,
    $fixnum.Int64? pendingDocuments,
    $1.Timestamp? lastChangedAt,
  }) {
    final result = IndexStats._();
    if (kind != null) result.kind = kind;
    if (indexUid != null) result.indexUid = indexUid;
    if (exists != null) result.exists = exists;
    if (indexedDocuments != null) result.indexedDocuments = indexedDocuments;
    if (indexing != null) result.indexing = indexing;
    if (registeredDocuments != null)
      result.registeredDocuments = registeredDocuments;
    if (pendingDocuments != null) result.pendingDocuments = pendingDocuments;
    if (lastChangedAt != null) result.lastChangedAt = lastChangedAt;
    return result;
  }

  IndexStats._();

  factory IndexStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      IndexStats()..mergeFromBuffer(data, registry);
  factory IndexStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      IndexStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'IndexStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: IndexStats.$_createMessage)
    ..aE<SearchKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: SearchKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'indexUid')
    ..aOB(3, _omitFieldNames ? '' : 'exists')
    ..aInt64(4, _omitFieldNames ? '' : 'indexedDocuments')
    ..aOB(5, _omitFieldNames ? '' : 'indexing')
    ..aInt64(6, _omitFieldNames ? '' : 'registeredDocuments')
    ..aInt64(7, _omitFieldNames ? '' : 'pendingDocuments')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'lastChangedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  IndexStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  IndexStats copyWith(void Function(IndexStats) updates) =>
      super.copyWith((message) => updates(message as IndexStats)) as IndexStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use IndexStats() / IndexStats.new instead')
  static IndexStats create() => IndexStats._();
  static $pb.GeneratedMessage $_createMessage() => IndexStats._();
  @$core.override
  IndexStats createEmptyInstance() => IndexStats._();
  @$core.pragma('dart2js:noInline')
  static IndexStats getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<IndexStats>(IndexStats.$_createMessage);
  static IndexStats? _defaultInstance;

  @$pb.TagNumber(1)
  SearchKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(SearchKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// Name of the index in Meilisearch.
  @$pb.TagNumber(2)
  $core.String get indexUid => $_getSZ(1);
  @$pb.TagNumber(2)
  set indexUid($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasIndexUid() => $_has(1);
  @$pb.TagNumber(2)
  void clearIndexUid() => $_clearField(2);

  /// False when the index does not exist yet (setup has not run).
  @$pb.TagNumber(3)
  $core.bool get exists => $_getBF(2);
  @$pb.TagNumber(3)
  set exists($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasExists() => $_has(2);
  @$pb.TagNumber(3)
  void clearExists() => $_clearField(3);

  /// Documents the index holds.
  @$pb.TagNumber(4)
  $fixnum.Int64 get indexedDocuments => $_getI64(3);
  @$pb.TagNumber(4)
  set indexedDocuments($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasIndexedDocuments() => $_has(3);
  @$pb.TagNumber(4)
  void clearIndexedDocuments() => $_clearField(4);

  /// The engine is still working through writes to this index.
  @$pb.TagNumber(5)
  $core.bool get indexing => $_getBF(4);
  @$pb.TagNumber(5)
  set indexing($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasIndexing() => $_has(4);
  @$pb.TagNumber(5)
  void clearIndexing() => $_clearField(5);

  /// Documents the search domain holds for the kind, i.e. what the index
  /// should contain (documents of suspended owners are held but not indexed).
  @$pb.TagNumber(6)
  $fixnum.Int64 get registeredDocuments => $_getI64(5);
  @$pb.TagNumber(6)
  set registeredDocuments($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRegisteredDocuments() => $_has(5);
  @$pb.TagNumber(6)
  void clearRegisteredDocuments() => $_clearField(6);

  /// Changes not yet written to the index. Stays above zero when the engine
  /// is unreachable or rejects writes.
  @$pb.TagNumber(7)
  $fixnum.Int64 get pendingDocuments => $_getI64(6);
  @$pb.TagNumber(7)
  set pendingDocuments($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasPendingDocuments() => $_has(6);
  @$pb.TagNumber(7)
  void clearPendingDocuments() => $_clearField(7);

  /// When a document of this kind last changed; unset when there are none.
  @$pb.TagNumber(8)
  $1.Timestamp get lastChangedAt => $_getN(7);
  @$pb.TagNumber(8)
  set lastChangedAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasLastChangedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearLastChangedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureLastChangedAt() => $_ensure(7);
}

class GetIndexStatsRequest extends $pb.GeneratedMessage {
  factory GetIndexStatsRequest() => GetIndexStatsRequest._();

  GetIndexStatsRequest._();

  factory GetIndexStatsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetIndexStatsRequest()..mergeFromBuffer(data, registry);
  factory GetIndexStatsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetIndexStatsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetIndexStatsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: GetIndexStatsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetIndexStatsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetIndexStatsRequest copyWith(void Function(GetIndexStatsRequest) updates) =>
      super.copyWith((message) => updates(message as GetIndexStatsRequest))
          as GetIndexStatsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetIndexStatsRequest() / GetIndexStatsRequest.new instead')
  static GetIndexStatsRequest create() => GetIndexStatsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetIndexStatsRequest._();
  @$core.override
  GetIndexStatsRequest createEmptyInstance() => GetIndexStatsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetIndexStatsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetIndexStatsRequest>(
          GetIndexStatsRequest.$_createMessage);
  static GetIndexStatsRequest? _defaultInstance;
}

class GetIndexStatsResponse extends $pb.GeneratedMessage {
  factory GetIndexStatsResponse({
    $core.Iterable<IndexStats>? indexes,
    $core.bool? healthy,
    $core.String? engineVersion,
    $fixnum.Int64? databaseSizeBytes,
  }) {
    final result = GetIndexStatsResponse._();
    if (indexes != null) result.indexes.addAll(indexes);
    if (healthy != null) result.healthy = healthy;
    if (engineVersion != null) result.engineVersion = engineVersion;
    if (databaseSizeBytes != null) result.databaseSizeBytes = databaseSizeBytes;
    return result;
  }

  GetIndexStatsResponse._();

  factory GetIndexStatsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetIndexStatsResponse()..mergeFromBuffer(data, registry);
  factory GetIndexStatsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetIndexStatsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetIndexStatsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: GetIndexStatsResponse.$_createMessage)
    ..pPM<IndexStats>(1, _omitFieldNames ? '' : 'indexes',
        subBuilder: IndexStats.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'healthy')
    ..aOS(3, _omitFieldNames ? '' : 'engineVersion')
    ..aInt64(4, _omitFieldNames ? '' : 'databaseSizeBytes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetIndexStatsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetIndexStatsResponse copyWith(
          void Function(GetIndexStatsResponse) updates) =>
      super.copyWith((message) => updates(message as GetIndexStatsResponse))
          as GetIndexStatsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetIndexStatsResponse() / GetIndexStatsResponse.new instead')
  static GetIndexStatsResponse create() => GetIndexStatsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetIndexStatsResponse._();
  @$core.override
  GetIndexStatsResponse createEmptyInstance() => GetIndexStatsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetIndexStatsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetIndexStatsResponse>(
          GetIndexStatsResponse.$_createMessage);
  static GetIndexStatsResponse? _defaultInstance;

  /// One entry per kind, in `SearchKind` order.
  @$pb.TagNumber(1)
  $pb.PbList<IndexStats> get indexes => $_getList(0);

  /// Whether Meilisearch answered. When false the engine-side numbers
  /// (`exists`, `indexed_documents`, `indexing`) are not filled.
  @$pb.TagNumber(2)
  $core.bool get healthy => $_getBF(1);
  @$pb.TagNumber(2)
  set healthy($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasHealthy() => $_has(1);
  @$pb.TagNumber(2)
  void clearHealthy() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get engineVersion => $_getSZ(2);
  @$pb.TagNumber(3)
  set engineVersion($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEngineVersion() => $_has(2);
  @$pb.TagNumber(3)
  void clearEngineVersion() => $_clearField(3);

  /// Disk space the engine uses for all its indexes.
  @$pb.TagNumber(4)
  $fixnum.Int64 get databaseSizeBytes => $_getI64(3);
  @$pb.TagNumber(4)
  set databaseSizeBytes($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDatabaseSizeBytes() => $_has(3);
  @$pb.TagNumber(4)
  void clearDatabaseSizeBytes() => $_clearField(4);
}

class ReindexRequest extends $pb.GeneratedMessage {
  factory ReindexRequest({
    SearchKind? kind,
  }) {
    final result = ReindexRequest._();
    if (kind != null) result.kind = kind;
    return result;
  }

  ReindexRequest._();

  factory ReindexRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReindexRequest()..mergeFromBuffer(data, registry);
  factory ReindexRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReindexRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReindexRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ReindexRequest.$_createMessage)
    ..aE<SearchKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: SearchKind.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReindexRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReindexRequest copyWith(void Function(ReindexRequest) updates) =>
      super.copyWith((message) => updates(message as ReindexRequest))
          as ReindexRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReindexRequest() / ReindexRequest.new instead')
  static ReindexRequest create() => ReindexRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReindexRequest._();
  @$core.override
  ReindexRequest createEmptyInstance() => ReindexRequest._();
  @$core.pragma('dart2js:noInline')
  static ReindexRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReindexRequest>(
          ReindexRequest.$_createMessage);
  static ReindexRequest? _defaultInstance;

  @$pb.TagNumber(1)
  SearchKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(SearchKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);
}

class ReindexResponse extends $pb.GeneratedMessage {
  factory ReindexResponse({
    $fixnum.Int64? queuedDocuments,
  }) {
    final result = ReindexResponse._();
    if (queuedDocuments != null) result.queuedDocuments = queuedDocuments;
    return result;
  }

  ReindexResponse._();

  factory ReindexResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReindexResponse()..mergeFromBuffer(data, registry);
  factory ReindexResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReindexResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReindexResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ReindexResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'queuedDocuments')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReindexResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReindexResponse copyWith(void Function(ReindexResponse) updates) =>
      super.copyWith((message) => updates(message as ReindexResponse))
          as ReindexResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReindexResponse() / ReindexResponse.new instead')
  static ReindexResponse create() => ReindexResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReindexResponse._();
  @$core.override
  ReindexResponse createEmptyInstance() => ReindexResponse._();
  @$core.pragma('dart2js:noInline')
  static ReindexResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReindexResponse>(
          ReindexResponse.$_createMessage);
  static ReindexResponse? _defaultInstance;

  /// Documents queued to be written to the index again.
  @$pb.TagNumber(1)
  $fixnum.Int64 get queuedDocuments => $_getI64(0);
  @$pb.TagNumber(1)
  set queuedDocuments($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQueuedDocuments() => $_has(0);
  @$pb.TagNumber(1)
  void clearQueuedDocuments() => $_clearField(1);
}

class DeleteDocumentRequest extends $pb.GeneratedMessage {
  factory DeleteDocumentRequest({
    SearchKind? kind,
    $core.String? id,
  }) {
    final result = DeleteDocumentRequest._();
    if (kind != null) result.kind = kind;
    if (id != null) result.id = id;
    return result;
  }

  DeleteDocumentRequest._();

  factory DeleteDocumentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDocumentRequest()..mergeFromBuffer(data, registry);
  factory DeleteDocumentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDocumentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteDocumentRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: DeleteDocumentRequest.$_createMessage)
    ..aE<SearchKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: SearchKind.values)
    ..aOS(2, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDocumentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDocumentRequest copyWith(
          void Function(DeleteDocumentRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteDocumentRequest))
          as DeleteDocumentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteDocumentRequest() / DeleteDocumentRequest.new instead')
  static DeleteDocumentRequest create() => DeleteDocumentRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteDocumentRequest._();
  @$core.override
  DeleteDocumentRequest createEmptyInstance() => DeleteDocumentRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteDocumentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteDocumentRequest>(
          DeleteDocumentRequest.$_createMessage);
  static DeleteDocumentRequest? _defaultInstance;

  @$pb.TagNumber(1)
  SearchKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(SearchKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get id => $_getSZ(1);
  @$pb.TagNumber(2)
  set id($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasId() => $_has(1);
  @$pb.TagNumber(2)
  void clearId() => $_clearField(2);
}

class DeleteDocumentResponse extends $pb.GeneratedMessage {
  factory DeleteDocumentResponse({
    $core.bool? existed,
  }) {
    final result = DeleteDocumentResponse._();
    if (existed != null) result.existed = existed;
    return result;
  }

  DeleteDocumentResponse._();

  factory DeleteDocumentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDocumentResponse()..mergeFromBuffer(data, registry);
  factory DeleteDocumentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteDocumentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteDocumentResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: DeleteDocumentResponse.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'existed')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDocumentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteDocumentResponse copyWith(
          void Function(DeleteDocumentResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteDocumentResponse))
          as DeleteDocumentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteDocumentResponse() / DeleteDocumentResponse.new instead')
  static DeleteDocumentResponse create() => DeleteDocumentResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteDocumentResponse._();
  @$core.override
  DeleteDocumentResponse createEmptyInstance() => DeleteDocumentResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteDocumentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteDocumentResponse>(
          DeleteDocumentResponse.$_createMessage);
  static DeleteDocumentResponse? _defaultInstance;

  /// Whether the search domain held the document.
  @$pb.TagNumber(1)
  $core.bool get existed => $_getBF(0);
  @$pb.TagNumber(1)
  set existed($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasExisted() => $_has(0);
  @$pb.TagNumber(1)
  void clearExisted() => $_clearField(1);
}

/// A term moderators keep out of trending and completions.
class BlockedTerm extends $pb.GeneratedMessage {
  factory BlockedTerm({
    $core.String? term,
    $core.String? note,
    $0.UserSummary? addedBy,
    $1.Timestamp? createdAt,
  }) {
    final result = BlockedTerm._();
    if (term != null) result.term = term;
    if (note != null) result.note = note;
    if (addedBy != null) result.addedBy = addedBy;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  BlockedTerm._();

  factory BlockedTerm.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockedTerm()..mergeFromBuffer(data, registry);
  factory BlockedTerm.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockedTerm()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockedTerm',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: BlockedTerm.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'term')
    ..aOS(2, _omitFieldNames ? '' : 'note')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'addedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockedTerm clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockedTerm copyWith(void Function(BlockedTerm) updates) =>
      super.copyWith((message) => updates(message as BlockedTerm))
          as BlockedTerm;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BlockedTerm() / BlockedTerm.new instead')
  static BlockedTerm create() => BlockedTerm._();
  static $pb.GeneratedMessage $_createMessage() => BlockedTerm._();
  @$core.override
  BlockedTerm createEmptyInstance() => BlockedTerm._();
  @$core.pragma('dart2js:noInline')
  static BlockedTerm getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BlockedTerm>(
          BlockedTerm.$_createMessage);
  static BlockedTerm? _defaultInstance;

  /// Normalized: lowercase, width-folded, single spaces.
  @$pb.TagNumber(1)
  $core.String get term => $_getSZ(0);
  @$pb.TagNumber(1)
  set term($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);

  /// Why it is blocked; for other moderators.
  @$pb.TagNumber(2)
  $core.String get note => $_getSZ(1);
  @$pb.TagNumber(2)
  set note($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.UserSummary get addedBy => $_getN(2);
  @$pb.TagNumber(3)
  set addedBy($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAddedBy() => $_has(2);
  @$pb.TagNumber(3)
  void clearAddedBy() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureAddedBy() => $_ensure(2);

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
}

class ListBlockedTermsRequest extends $pb.GeneratedMessage {
  factory ListBlockedTermsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListBlockedTermsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListBlockedTermsRequest._();

  factory ListBlockedTermsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedTermsRequest()..mergeFromBuffer(data, registry);
  factory ListBlockedTermsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedTermsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBlockedTermsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ListBlockedTermsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedTermsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedTermsRequest copyWith(
          void Function(ListBlockedTermsRequest) updates) =>
      super.copyWith((message) => updates(message as ListBlockedTermsRequest))
          as ListBlockedTermsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBlockedTermsRequest() / ListBlockedTermsRequest.new instead')
  static ListBlockedTermsRequest create() => ListBlockedTermsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListBlockedTermsRequest._();
  @$core.override
  ListBlockedTermsRequest createEmptyInstance() => ListBlockedTermsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListBlockedTermsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBlockedTermsRequest>(
          ListBlockedTermsRequest.$_createMessage);
  static ListBlockedTermsRequest? _defaultInstance;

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

class ListBlockedTermsResponse extends $pb.GeneratedMessage {
  factory ListBlockedTermsResponse({
    $core.Iterable<BlockedTerm>? terms,
    $0.PageInfo? page,
  }) {
    final result = ListBlockedTermsResponse._();
    if (terms != null) result.terms.addAll(terms);
    if (page != null) result.page = page;
    return result;
  }

  ListBlockedTermsResponse._();

  factory ListBlockedTermsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedTermsResponse()..mergeFromBuffer(data, registry);
  factory ListBlockedTermsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListBlockedTermsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListBlockedTermsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ListBlockedTermsResponse.$_createMessage)
    ..pPM<BlockedTerm>(1, _omitFieldNames ? '' : 'terms',
        subBuilder: BlockedTerm.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedTermsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListBlockedTermsResponse copyWith(
          void Function(ListBlockedTermsResponse) updates) =>
      super.copyWith((message) => updates(message as ListBlockedTermsResponse))
          as ListBlockedTermsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListBlockedTermsResponse() / ListBlockedTermsResponse.new instead')
  static ListBlockedTermsResponse create() => ListBlockedTermsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListBlockedTermsResponse._();
  @$core.override
  ListBlockedTermsResponse createEmptyInstance() =>
      ListBlockedTermsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListBlockedTermsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListBlockedTermsResponse>(
          ListBlockedTermsResponse.$_createMessage);
  static ListBlockedTermsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<BlockedTerm> get terms => $_getList(0);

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

class AddBlockedTermRequest extends $pb.GeneratedMessage {
  factory AddBlockedTermRequest({
    $core.String? term,
    $core.String? note,
  }) {
    final result = AddBlockedTermRequest._();
    if (term != null) result.term = term;
    if (note != null) result.note = note;
    return result;
  }

  AddBlockedTermRequest._();

  factory AddBlockedTermRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddBlockedTermRequest()..mergeFromBuffer(data, registry);
  factory AddBlockedTermRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddBlockedTermRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddBlockedTermRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: AddBlockedTermRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'term')
    ..aOS(2, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddBlockedTermRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddBlockedTermRequest copyWith(
          void Function(AddBlockedTermRequest) updates) =>
      super.copyWith((message) => updates(message as AddBlockedTermRequest))
          as AddBlockedTermRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddBlockedTermRequest() / AddBlockedTermRequest.new instead')
  static AddBlockedTermRequest create() => AddBlockedTermRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddBlockedTermRequest._();
  @$core.override
  AddBlockedTermRequest createEmptyInstance() => AddBlockedTermRequest._();
  @$core.pragma('dart2js:noInline')
  static AddBlockedTermRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddBlockedTermRequest>(
          AddBlockedTermRequest.$_createMessage);
  static AddBlockedTermRequest? _defaultInstance;

  /// 1-64 characters.
  @$pb.TagNumber(1)
  $core.String get term => $_getSZ(0);
  @$pb.TagNumber(1)
  set term($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);

  /// At most 200 characters.
  @$pb.TagNumber(2)
  $core.String get note => $_getSZ(1);
  @$pb.TagNumber(2)
  set note($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);
}

class AddBlockedTermResponse extends $pb.GeneratedMessage {
  factory AddBlockedTermResponse({
    BlockedTerm? term,
  }) {
    final result = AddBlockedTermResponse._();
    if (term != null) result.term = term;
    return result;
  }

  AddBlockedTermResponse._();

  factory AddBlockedTermResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddBlockedTermResponse()..mergeFromBuffer(data, registry);
  factory AddBlockedTermResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddBlockedTermResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddBlockedTermResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: AddBlockedTermResponse.$_createMessage)
    ..aOM<BlockedTerm>(1, _omitFieldNames ? '' : 'term',
        subBuilder: BlockedTerm.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddBlockedTermResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddBlockedTermResponse copyWith(
          void Function(AddBlockedTermResponse) updates) =>
      super.copyWith((message) => updates(message as AddBlockedTermResponse))
          as AddBlockedTermResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddBlockedTermResponse() / AddBlockedTermResponse.new instead')
  static AddBlockedTermResponse create() => AddBlockedTermResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddBlockedTermResponse._();
  @$core.override
  AddBlockedTermResponse createEmptyInstance() => AddBlockedTermResponse._();
  @$core.pragma('dart2js:noInline')
  static AddBlockedTermResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddBlockedTermResponse>(
          AddBlockedTermResponse.$_createMessage);
  static AddBlockedTermResponse? _defaultInstance;

  @$pb.TagNumber(1)
  BlockedTerm get term => $_getN(0);
  @$pb.TagNumber(1)
  set term(BlockedTerm value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);
  @$pb.TagNumber(1)
  BlockedTerm ensureTerm() => $_ensure(0);
}

class RemoveBlockedTermRequest extends $pb.GeneratedMessage {
  factory RemoveBlockedTermRequest({
    $core.String? term,
  }) {
    final result = RemoveBlockedTermRequest._();
    if (term != null) result.term = term;
    return result;
  }

  RemoveBlockedTermRequest._();

  factory RemoveBlockedTermRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveBlockedTermRequest()..mergeFromBuffer(data, registry);
  factory RemoveBlockedTermRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveBlockedTermRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveBlockedTermRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: RemoveBlockedTermRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'term')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveBlockedTermRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveBlockedTermRequest copyWith(
          void Function(RemoveBlockedTermRequest) updates) =>
      super.copyWith((message) => updates(message as RemoveBlockedTermRequest))
          as RemoveBlockedTermRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveBlockedTermRequest() / RemoveBlockedTermRequest.new instead')
  static RemoveBlockedTermRequest create() => RemoveBlockedTermRequest._();
  static $pb.GeneratedMessage $_createMessage() => RemoveBlockedTermRequest._();
  @$core.override
  RemoveBlockedTermRequest createEmptyInstance() =>
      RemoveBlockedTermRequest._();
  @$core.pragma('dart2js:noInline')
  static RemoveBlockedTermRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveBlockedTermRequest>(
          RemoveBlockedTermRequest.$_createMessage);
  static RemoveBlockedTermRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get term => $_getSZ(0);
  @$pb.TagNumber(1)
  set term($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTerm() => $_has(0);
  @$pb.TagNumber(1)
  void clearTerm() => $_clearField(1);
}

class RemoveBlockedTermResponse extends $pb.GeneratedMessage {
  factory RemoveBlockedTermResponse() => RemoveBlockedTermResponse._();

  RemoveBlockedTermResponse._();

  factory RemoveBlockedTermResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveBlockedTermResponse()..mergeFromBuffer(data, registry);
  factory RemoveBlockedTermResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RemoveBlockedTermResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RemoveBlockedTermResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: RemoveBlockedTermResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveBlockedTermResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RemoveBlockedTermResponse copyWith(
          void Function(RemoveBlockedTermResponse) updates) =>
      super.copyWith((message) => updates(message as RemoveBlockedTermResponse))
          as RemoveBlockedTermResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RemoveBlockedTermResponse() / RemoveBlockedTermResponse.new instead')
  static RemoveBlockedTermResponse create() => RemoveBlockedTermResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RemoveBlockedTermResponse._();
  @$core.override
  RemoveBlockedTermResponse createEmptyInstance() =>
      RemoveBlockedTermResponse._();
  @$core.pragma('dart2js:noInline')
  static RemoveBlockedTermResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RemoveBlockedTermResponse>(
          RemoveBlockedTermResponse.$_createMessage);
  static RemoveBlockedTermResponse? _defaultInstance;
}

/// Words that mean the same for search: a query for one finds documents
/// containing any of the others ("スタンプ", "ステッカー", "sticker").
class SynonymGroup extends $pb.GeneratedMessage {
  factory SynonymGroup({
    $core.String? id,
    $core.Iterable<$core.String>? words,
    $1.Timestamp? updatedAt,
  }) {
    final result = SynonymGroup._();
    if (id != null) result.id = id;
    if (words != null) result.words.addAll(words);
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  SynonymGroup._();

  factory SynonymGroup.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SynonymGroup()..mergeFromBuffer(data, registry);
  factory SynonymGroup.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SynonymGroup()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SynonymGroup',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SynonymGroup.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..pPS(2, _omitFieldNames ? '' : 'words')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SynonymGroup clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SynonymGroup copyWith(void Function(SynonymGroup) updates) =>
      super.copyWith((message) => updates(message as SynonymGroup))
          as SynonymGroup;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SynonymGroup() / SynonymGroup.new instead')
  static SynonymGroup create() => SynonymGroup._();
  static $pb.GeneratedMessage $_createMessage() => SynonymGroup._();
  @$core.override
  SynonymGroup createEmptyInstance() => SynonymGroup._();
  @$core.pragma('dart2js:noInline')
  static SynonymGroup getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SynonymGroup>(
          SynonymGroup.$_createMessage);
  static SynonymGroup? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// 2-20 words, normalized like blocked terms.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get words => $_getList(1);

  @$pb.TagNumber(3)
  $1.Timestamp get updatedAt => $_getN(2);
  @$pb.TagNumber(3)
  set updatedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUpdatedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearUpdatedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureUpdatedAt() => $_ensure(2);
}

class ListSynonymGroupsRequest extends $pb.GeneratedMessage {
  factory ListSynonymGroupsRequest() => ListSynonymGroupsRequest._();

  ListSynonymGroupsRequest._();

  factory ListSynonymGroupsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSynonymGroupsRequest()..mergeFromBuffer(data, registry);
  factory ListSynonymGroupsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSynonymGroupsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSynonymGroupsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ListSynonymGroupsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSynonymGroupsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSynonymGroupsRequest copyWith(
          void Function(ListSynonymGroupsRequest) updates) =>
      super.copyWith((message) => updates(message as ListSynonymGroupsRequest))
          as ListSynonymGroupsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSynonymGroupsRequest() / ListSynonymGroupsRequest.new instead')
  static ListSynonymGroupsRequest create() => ListSynonymGroupsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSynonymGroupsRequest._();
  @$core.override
  ListSynonymGroupsRequest createEmptyInstance() =>
      ListSynonymGroupsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSynonymGroupsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSynonymGroupsRequest>(
          ListSynonymGroupsRequest.$_createMessage);
  static ListSynonymGroupsRequest? _defaultInstance;
}

class ListSynonymGroupsResponse extends $pb.GeneratedMessage {
  factory ListSynonymGroupsResponse({
    $core.Iterable<SynonymGroup>? groups,
  }) {
    final result = ListSynonymGroupsResponse._();
    if (groups != null) result.groups.addAll(groups);
    return result;
  }

  ListSynonymGroupsResponse._();

  factory ListSynonymGroupsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSynonymGroupsResponse()..mergeFromBuffer(data, registry);
  factory ListSynonymGroupsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSynonymGroupsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSynonymGroupsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: ListSynonymGroupsResponse.$_createMessage)
    ..pPM<SynonymGroup>(1, _omitFieldNames ? '' : 'groups',
        subBuilder: SynonymGroup.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSynonymGroupsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSynonymGroupsResponse copyWith(
          void Function(ListSynonymGroupsResponse) updates) =>
      super.copyWith((message) => updates(message as ListSynonymGroupsResponse))
          as ListSynonymGroupsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSynonymGroupsResponse() / ListSynonymGroupsResponse.new instead')
  static ListSynonymGroupsResponse create() => ListSynonymGroupsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListSynonymGroupsResponse._();
  @$core.override
  ListSynonymGroupsResponse createEmptyInstance() =>
      ListSynonymGroupsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSynonymGroupsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSynonymGroupsResponse>(
          ListSynonymGroupsResponse.$_createMessage);
  static ListSynonymGroupsResponse? _defaultInstance;

  /// Oldest first; at most 500 exist.
  @$pb.TagNumber(1)
  $pb.PbList<SynonymGroup> get groups => $_getList(0);
}

class SaveSynonymGroupRequest extends $pb.GeneratedMessage {
  factory SaveSynonymGroupRequest({
    $core.String? id,
    $core.Iterable<$core.String>? words,
  }) {
    final result = SaveSynonymGroupRequest._();
    if (id != null) result.id = id;
    if (words != null) result.words.addAll(words);
    return result;
  }

  SaveSynonymGroupRequest._();

  factory SaveSynonymGroupRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveSynonymGroupRequest()..mergeFromBuffer(data, registry);
  factory SaveSynonymGroupRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveSynonymGroupRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveSynonymGroupRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SaveSynonymGroupRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..pPS(2, _omitFieldNames ? '' : 'words')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveSynonymGroupRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveSynonymGroupRequest copyWith(
          void Function(SaveSynonymGroupRequest) updates) =>
      super.copyWith((message) => updates(message as SaveSynonymGroupRequest))
          as SaveSynonymGroupRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SaveSynonymGroupRequest() / SaveSynonymGroupRequest.new instead')
  static SaveSynonymGroupRequest create() => SaveSynonymGroupRequest._();
  static $pb.GeneratedMessage $_createMessage() => SaveSynonymGroupRequest._();
  @$core.override
  SaveSynonymGroupRequest createEmptyInstance() => SaveSynonymGroupRequest._();
  @$core.pragma('dart2js:noInline')
  static SaveSynonymGroupRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SaveSynonymGroupRequest>(
          SaveSynonymGroupRequest.$_createMessage);
  static SaveSynonymGroupRequest? _defaultInstance;

  /// Empty creates a group.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get words => $_getList(1);
}

class SaveSynonymGroupResponse extends $pb.GeneratedMessage {
  factory SaveSynonymGroupResponse({
    SynonymGroup? group,
  }) {
    final result = SaveSynonymGroupResponse._();
    if (group != null) result.group = group;
    return result;
  }

  SaveSynonymGroupResponse._();

  factory SaveSynonymGroupResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveSynonymGroupResponse()..mergeFromBuffer(data, registry);
  factory SaveSynonymGroupResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveSynonymGroupResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveSynonymGroupResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: SaveSynonymGroupResponse.$_createMessage)
    ..aOM<SynonymGroup>(1, _omitFieldNames ? '' : 'group',
        subBuilder: SynonymGroup.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveSynonymGroupResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveSynonymGroupResponse copyWith(
          void Function(SaveSynonymGroupResponse) updates) =>
      super.copyWith((message) => updates(message as SaveSynonymGroupResponse))
          as SaveSynonymGroupResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SaveSynonymGroupResponse() / SaveSynonymGroupResponse.new instead')
  static SaveSynonymGroupResponse create() => SaveSynonymGroupResponse._();
  static $pb.GeneratedMessage $_createMessage() => SaveSynonymGroupResponse._();
  @$core.override
  SaveSynonymGroupResponse createEmptyInstance() =>
      SaveSynonymGroupResponse._();
  @$core.pragma('dart2js:noInline')
  static SaveSynonymGroupResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SaveSynonymGroupResponse>(
          SaveSynonymGroupResponse.$_createMessage);
  static SaveSynonymGroupResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SynonymGroup get group => $_getN(0);
  @$pb.TagNumber(1)
  set group(SynonymGroup value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasGroup() => $_has(0);
  @$pb.TagNumber(1)
  void clearGroup() => $_clearField(1);
  @$pb.TagNumber(1)
  SynonymGroup ensureGroup() => $_ensure(0);
}

class DeleteSynonymGroupRequest extends $pb.GeneratedMessage {
  factory DeleteSynonymGroupRequest({
    $core.String? id,
  }) {
    final result = DeleteSynonymGroupRequest._();
    if (id != null) result.id = id;
    return result;
  }

  DeleteSynonymGroupRequest._();

  factory DeleteSynonymGroupRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSynonymGroupRequest()..mergeFromBuffer(data, registry);
  factory DeleteSynonymGroupRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSynonymGroupRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteSynonymGroupRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: DeleteSynonymGroupRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSynonymGroupRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSynonymGroupRequest copyWith(
          void Function(DeleteSynonymGroupRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteSynonymGroupRequest))
          as DeleteSynonymGroupRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteSynonymGroupRequest() / DeleteSynonymGroupRequest.new instead')
  static DeleteSynonymGroupRequest create() => DeleteSynonymGroupRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteSynonymGroupRequest._();
  @$core.override
  DeleteSynonymGroupRequest createEmptyInstance() =>
      DeleteSynonymGroupRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteSynonymGroupRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteSynonymGroupRequest>(
          DeleteSynonymGroupRequest.$_createMessage);
  static DeleteSynonymGroupRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);
}

class DeleteSynonymGroupResponse extends $pb.GeneratedMessage {
  factory DeleteSynonymGroupResponse() => DeleteSynonymGroupResponse._();

  DeleteSynonymGroupResponse._();

  factory DeleteSynonymGroupResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSynonymGroupResponse()..mergeFromBuffer(data, registry);
  factory DeleteSynonymGroupResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteSynonymGroupResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteSynonymGroupResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.search.v1'),
      createEmptyInstance: DeleteSynonymGroupResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSynonymGroupResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteSynonymGroupResponse copyWith(
          void Function(DeleteSynonymGroupResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteSynonymGroupResponse))
          as DeleteSynonymGroupResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteSynonymGroupResponse() / DeleteSynonymGroupResponse.new instead')
  static DeleteSynonymGroupResponse create() => DeleteSynonymGroupResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteSynonymGroupResponse._();
  @$core.override
  DeleteSynonymGroupResponse createEmptyInstance() =>
      DeleteSynonymGroupResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteSynonymGroupResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteSynonymGroupResponse>(
          DeleteSynonymGroupResponse.$_createMessage);
  static DeleteSynonymGroupResponse? _defaultInstance;
}

/// Searching, typeahead, trending queries and the caller's search history.
class SearchServiceApi {
  final $pb.RpcClient _client;

  SearchServiceApi(this._client);

  /// Full search with one tab per kind. A document matches when it contains
  /// every word of the query, in its title, handle, tags or body; the last
  /// word may be the beginning of a word and longer words may be misspelt.
  /// Words in double quotes must appear together, in that order.
  /// Works anonymously. On the first page a signed-in caller's query is
  /// remembered in their recent searches (unless paused or `skip_history`)
  /// and counts towards trending.
  /// Errors: QUERY_REQUIRED, QUERY_TOO_LONG, KIND_UNKNOWN, SORT_UNKNOWN,
  /// INVALID_ID (`owner_id`), INVALID_CURSOR, RATE_LIMITED, SEARCH_UNAVAILABLE.
  $async.Future<SearchResponse> search(
          $pb.ClientContext? ctx, SearchRequest request) =>
      _client.invoke<SearchResponse>(
          ctx, 'SearchService', 'Search', request, SearchResponse());

  /// Typeahead while the user types: query completions and a few top hits.
  /// Clients debounce (~150 ms) and drop responses to superseded input. An
  /// empty query returns an empty response. Works anonymously. Nothing is
  /// remembered.
  /// Errors: QUERY_TOO_LONG, KIND_UNKNOWN, RATE_LIMITED,
  /// SEARCH_UNAVAILABLE.
  $async.Future<SuggestResponse> suggest(
          $pb.ClientContext? ctx, SuggestRequest request) =>
      _client.invoke<SuggestResponse>(
          ctx, 'SearchService', 'Suggest', request, SuggestResponse());

  /// What many people are searching for right now. A query only trends once
  /// enough different signed-in users searched it, and never when it matches
  /// the moderators' blocklist. Works anonymously.
  /// Errors: RATE_LIMITED.
  $async.Future<GetTrendingResponse> getTrending(
          $pb.ClientContext? ctx, GetTrendingRequest request) =>
      _client.invoke<GetTrendingResponse>(
          ctx, 'SearchService', 'GetTrending', request, GetTrendingResponse());

  /// The caller's recent searches, newest first (at most 50 are kept).
  /// Errors: INVALID_CURSOR.
  $async.Future<ListRecentSearchesResponse> listRecentSearches(
          $pb.ClientContext? ctx, ListRecentSearchesRequest request) =>
      _client.invoke<ListRecentSearchesResponse>(ctx, 'SearchService',
          'ListRecentSearches', request, ListRecentSearchesResponse());

  /// Forgets one recent search.
  /// Errors: INVALID_ID, RECENT_SEARCH_NOT_FOUND.
  $async.Future<DeleteRecentSearchResponse> deleteRecentSearch(
          $pb.ClientContext? ctx, DeleteRecentSearchRequest request) =>
      _client.invoke<DeleteRecentSearchResponse>(ctx, 'SearchService',
          'DeleteRecentSearch', request, DeleteRecentSearchResponse());

  /// Forgets every recent search of the caller.
  $async.Future<ClearRecentSearchesResponse> clearRecentSearches(
          $pb.ClientContext? ctx, ClearRecentSearchesRequest request) =>
      _client.invoke<ClearRecentSearchesResponse>(ctx, 'SearchService',
          'ClearRecentSearches', request, ClearRecentSearchesResponse());

  /// Pauses or resumes the caller's search history. While paused nothing new
  /// is remembered and the caller's searches do not count towards trending;
  /// what was remembered before stays until deleted.
  $async.Future<SetHistoryPausedResponse> setHistoryPaused(
          $pb.ClientContext? ctx, SetHistoryPausedRequest request) =>
      _client.invoke<SetHistoryPausedResponse>(ctx, 'SearchService',
          'SetHistoryPaused', request, SetHistoryPausedResponse());
}

/// Index operations and the word lists moderators maintain. Every RPC needs
/// the `admin` role (FORBIDDEN otherwise, SIGN_IN_REQUIRED when anonymous).
class SearchAdminServiceApi {
  final $pb.RpcClient _client;

  SearchAdminServiceApi(this._client);

  /// State of every index next to what it should contain.
  $async.Future<GetIndexStatsResponse> getIndexStats(
          $pb.ClientContext? ctx, GetIndexStatsRequest request) =>
      _client.invoke<GetIndexStatsResponse>(ctx, 'SearchAdminService',
          'GetIndexStats', request, GetIndexStatsResponse());

  /// Rebuilds one kind: every document the search domain holds for the kind is
  /// written to its index again, and `search.reindex.requested { kind }` asks
  /// the owning domain to publish its documents afresh (users are republished
  /// by the search domain itself). Runs in the background.
  /// Errors: KIND_REQUIRED, KIND_UNKNOWN.
  $async.Future<ReindexResponse> reindex(
          $pb.ClientContext? ctx, ReindexRequest request) =>
      _client.invoke<ReindexResponse>(
          ctx, 'SearchAdminService', 'Reindex', request, ReindexResponse());

  /// Takes one document out of the index. It returns when the owning domain
  /// publishes it again; to remove content for good, remove it in its domain.
  /// Errors: KIND_REQUIRED, KIND_UNKNOWN, INVALID_ID.
  $async.Future<DeleteDocumentResponse> deleteDocument(
          $pb.ClientContext? ctx, DeleteDocumentRequest request) =>
      _client.invoke<DeleteDocumentResponse>(ctx, 'SearchAdminService',
          'DeleteDocument', request, DeleteDocumentResponse());

  /// Words that keep a query out of trending and out of popular completions.
  /// Alphabetical.
  /// Errors: INVALID_CURSOR.
  $async.Future<ListBlockedTermsResponse> listBlockedTerms(
          $pb.ClientContext? ctx, ListBlockedTermsRequest request) =>
      _client.invoke<ListBlockedTermsResponse>(ctx, 'SearchAdminService',
          'ListBlockedTerms', request, ListBlockedTermsResponse());

  /// Blocks every query containing the term (case and width insensitive).
  /// Adding a term that is already blocked updates its note.
  /// Errors: TERM_INVALID (empty or longer than 64 characters), NOTE_TOO_LONG.
  $async.Future<AddBlockedTermResponse> addBlockedTerm(
          $pb.ClientContext? ctx, AddBlockedTermRequest request) =>
      _client.invoke<AddBlockedTermResponse>(ctx, 'SearchAdminService',
          'AddBlockedTerm', request, AddBlockedTermResponse());

  /// Errors: TERM_NOT_FOUND.
  $async.Future<RemoveBlockedTermResponse> removeBlockedTerm(
          $pb.ClientContext? ctx, RemoveBlockedTermRequest request) =>
      _client.invoke<RemoveBlockedTermResponse>(ctx, 'SearchAdminService',
          'RemoveBlockedTerm', request, RemoveBlockedTermResponse());

  /// Groups of words that find each other's documents.
  $async.Future<ListSynonymGroupsResponse> listSynonymGroups(
          $pb.ClientContext? ctx, ListSynonymGroupsRequest request) =>
      _client.invoke<ListSynonymGroupsResponse>(ctx, 'SearchAdminService',
          'ListSynonymGroups', request, ListSynonymGroupsResponse());

  /// Creates a group (empty `id`) or replaces the words of an existing one,
  /// then applies the synonyms to every index in the background.
  /// Errors: SYNONYMS_INVALID (fewer than 2 or more than 20 distinct words, or
  /// a word that is empty or longer than 64 characters), INVALID_ID,
  /// SYNONYM_GROUP_NOT_FOUND, TOO_MANY_SYNONYM_GROUPS (500).
  $async.Future<SaveSynonymGroupResponse> saveSynonymGroup(
          $pb.ClientContext? ctx, SaveSynonymGroupRequest request) =>
      _client.invoke<SaveSynonymGroupResponse>(ctx, 'SearchAdminService',
          'SaveSynonymGroup', request, SaveSynonymGroupResponse());

  /// Errors: INVALID_ID, SYNONYM_GROUP_NOT_FOUND.
  $async.Future<DeleteSynonymGroupResponse> deleteSynonymGroup(
          $pb.ClientContext? ctx, DeleteSynonymGroupRequest request) =>
      _client.invoke<DeleteSynonymGroupResponse>(ctx, 'SearchAdminService',
          'DeleteSynonymGroup', request, DeleteSynonymGroupResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
