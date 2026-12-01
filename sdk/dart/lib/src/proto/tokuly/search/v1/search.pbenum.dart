// This is a generated file - do not edit.
//
// Generated from tokuly/search/v1/search.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// What a search document is. Each kind has its own tab and its own index.
class SearchKind extends $pb.ProtobufEnum {
  /// In requests: every kind (the "すべて" tab).
  static const SearchKind SEARCH_KIND_UNSPECIFIED =
      SearchKind._(0, _omitEnumNames ? '' : 'SEARCH_KIND_UNSPECIFIED');
  static const SearchKind SEARCH_KIND_USER =
      SearchKind._(1, _omitEnumNames ? '' : 'SEARCH_KIND_USER');
  static const SearchKind SEARCH_KIND_CHANNEL =
      SearchKind._(2, _omitEnumNames ? '' : 'SEARCH_KIND_CHANNEL');
  static const SearchKind SEARCH_KIND_NOTE =
      SearchKind._(3, _omitEnumNames ? '' : 'SEARCH_KIND_NOTE');
  static const SearchKind SEARCH_KIND_VIDEO =
      SearchKind._(4, _omitEnumNames ? '' : 'SEARCH_KIND_VIDEO');
  static const SearchKind SEARCH_KIND_SHORT =
      SearchKind._(5, _omitEnumNames ? '' : 'SEARCH_KIND_SHORT');
  static const SearchKind SEARCH_KIND_LIVE =
      SearchKind._(6, _omitEnumNames ? '' : 'SEARCH_KIND_LIVE');
  static const SearchKind SEARCH_KIND_CLIP =
      SearchKind._(7, _omitEnumNames ? '' : 'SEARCH_KIND_CLIP');
  static const SearchKind SEARCH_KIND_PLAYLIST =
      SearchKind._(8, _omitEnumNames ? '' : 'SEARCH_KIND_PLAYLIST');
  static const SearchKind SEARCH_KIND_STAMP_PACK =
      SearchKind._(9, _omitEnumNames ? '' : 'SEARCH_KIND_STAMP_PACK');
  static const SearchKind SEARCH_KIND_PLACE =
      SearchKind._(10, _omitEnumNames ? '' : 'SEARCH_KIND_PLACE');
  static const SearchKind SEARCH_KIND_HASHTAG =
      SearchKind._(11, _omitEnumNames ? '' : 'SEARCH_KIND_HASHTAG');
  static const SearchKind SEARCH_KIND_NEWS =
      SearchKind._(12, _omitEnumNames ? '' : 'SEARCH_KIND_NEWS');

  /// A public answer in someone's question box, found by the question or the
  /// answer.
  static const SearchKind SEARCH_KIND_ANSWER =
      SearchKind._(13, _omitEnumNames ? '' : 'SEARCH_KIND_ANSWER');

  /// A custom emoji of the catalogue.
  static const SearchKind SEARCH_KIND_EMOJI =
      SearchKind._(14, _omitEnumNames ? '' : 'SEARCH_KIND_EMOJI');
  static const SearchKind SEARCH_KIND_COMMUNITY =
      SearchKind._(15, _omitEnumNames ? '' : 'SEARCH_KIND_COMMUNITY');

  /// A thread in a public community.
  static const SearchKind SEARCH_KIND_THREAD =
      SearchKind._(16, _omitEnumNames ? '' : 'SEARCH_KIND_THREAD');

  /// A public audio room that is upcoming or live.
  static const SearchKind SEARCH_KIND_SPACE =
      SearchKind._(17, _omitEnumNames ? '' : 'SEARCH_KIND_SPACE');

  static const $core.List<SearchKind> values = <SearchKind>[
    SEARCH_KIND_UNSPECIFIED,
    SEARCH_KIND_USER,
    SEARCH_KIND_CHANNEL,
    SEARCH_KIND_NOTE,
    SEARCH_KIND_VIDEO,
    SEARCH_KIND_SHORT,
    SEARCH_KIND_LIVE,
    SEARCH_KIND_CLIP,
    SEARCH_KIND_PLAYLIST,
    SEARCH_KIND_STAMP_PACK,
    SEARCH_KIND_PLACE,
    SEARCH_KIND_HASHTAG,
    SEARCH_KIND_NEWS,
    SEARCH_KIND_ANSWER,
    SEARCH_KIND_EMOJI,
    SEARCH_KIND_COMMUNITY,
    SEARCH_KIND_THREAD,
    SEARCH_KIND_SPACE,
  ];

  static final $core.List<SearchKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 17);
  static SearchKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SearchKind._(super.value, super.name);
}

/// Result order.
class SearchSort extends $pb.ProtobufEnum {
  /// Same as RELEVANCE.
  static const SearchSort SEARCH_SORT_UNSPECIFIED =
      SearchSort._(0, _omitEnumNames ? '' : 'SEARCH_SORT_UNSPECIFIED');

  /// Best match first; equally good matches are ordered by a blend of
  /// popularity and recency.
  static const SearchSort SEARCH_SORT_RELEVANCE =
      SearchSort._(1, _omitEnumNames ? '' : 'SEARCH_SORT_RELEVANCE');

  /// Newest first among the matches.
  static const SearchSort SEARCH_SORT_NEWEST =
      SearchSort._(2, _omitEnumNames ? '' : 'SEARCH_SORT_NEWEST');

  /// Most popular first among the matches.
  static const SearchSort SEARCH_SORT_POPULAR =
      SearchSort._(3, _omitEnumNames ? '' : 'SEARCH_SORT_POPULAR');

  static const $core.List<SearchSort> values = <SearchSort>[
    SEARCH_SORT_UNSPECIFIED,
    SEARCH_SORT_RELEVANCE,
    SEARCH_SORT_NEWEST,
    SEARCH_SORT_POPULAR,
  ];

  static final $core.List<SearchSort?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static SearchSort? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SearchSort._(super.value, super.name);
}

/// Where a completion comes from.
class CompletionSource extends $pb.ProtobufEnum {
  static const CompletionSource COMPLETION_SOURCE_UNSPECIFIED =
      CompletionSource._(
          0, _omitEnumNames ? '' : 'COMPLETION_SOURCE_UNSPECIFIED');

  /// One of the caller's own recent searches.
  static const CompletionSource COMPLETION_SOURCE_RECENT =
      CompletionSource._(1, _omitEnumNames ? '' : 'COMPLETION_SOURCE_RECENT');

  /// A query many people searched.
  static const CompletionSource COMPLETION_SOURCE_POPULAR =
      CompletionSource._(2, _omitEnumNames ? '' : 'COMPLETION_SOURCE_POPULAR');

  static const $core.List<CompletionSource> values = <CompletionSource>[
    COMPLETION_SOURCE_UNSPECIFIED,
    COMPLETION_SOURCE_RECENT,
    COMPLETION_SOURCE_POPULAR,
  ];

  static final $core.List<CompletionSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static CompletionSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CompletionSource._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
