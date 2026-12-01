// This is a generated file - do not edit.
//
// Generated from tokuly/search/v1/search.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports
// ignore_for_file: unused_import

import 'dart:convert' as $convert;
import 'dart:core' as $core;
import 'dart:typed_data' as $typed_data;

import 'package:protobuf/well_known_types/google/protobuf/timestamp.pbjson.dart'
    as $1;

import '../../common/v1/common.pbjson.dart' as $0;

@$core.Deprecated('Use searchKindDescriptor instead')
const SearchKind$json = {
  '1': 'SearchKind',
  '2': [
    {'1': 'SEARCH_KIND_UNSPECIFIED', '2': 0},
    {'1': 'SEARCH_KIND_USER', '2': 1},
    {'1': 'SEARCH_KIND_CHANNEL', '2': 2},
    {'1': 'SEARCH_KIND_NOTE', '2': 3},
    {'1': 'SEARCH_KIND_VIDEO', '2': 4},
    {'1': 'SEARCH_KIND_SHORT', '2': 5},
    {'1': 'SEARCH_KIND_LIVE', '2': 6},
    {'1': 'SEARCH_KIND_CLIP', '2': 7},
    {'1': 'SEARCH_KIND_PLAYLIST', '2': 8},
    {'1': 'SEARCH_KIND_STAMP_PACK', '2': 9},
    {'1': 'SEARCH_KIND_PLACE', '2': 10},
    {'1': 'SEARCH_KIND_HASHTAG', '2': 11},
    {'1': 'SEARCH_KIND_NEWS', '2': 12},
    {'1': 'SEARCH_KIND_ANSWER', '2': 13},
    {'1': 'SEARCH_KIND_EMOJI', '2': 14},
    {'1': 'SEARCH_KIND_COMMUNITY', '2': 15},
    {'1': 'SEARCH_KIND_THREAD', '2': 16},
    {'1': 'SEARCH_KIND_SPACE', '2': 17},
  ],
};

/// Descriptor for `SearchKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List searchKindDescriptor = $convert.base64Decode(
    'CgpTZWFyY2hLaW5kEhsKF1NFQVJDSF9LSU5EX1VOU1BFQ0lGSUVEEAASFAoQU0VBUkNIX0tJTk'
    'RfVVNFUhABEhcKE1NFQVJDSF9LSU5EX0NIQU5ORUwQAhIUChBTRUFSQ0hfS0lORF9OT1RFEAMS'
    'FQoRU0VBUkNIX0tJTkRfVklERU8QBBIVChFTRUFSQ0hfS0lORF9TSE9SVBAFEhQKEFNFQVJDSF'
    '9LSU5EX0xJVkUQBhIUChBTRUFSQ0hfS0lORF9DTElQEAcSGAoUU0VBUkNIX0tJTkRfUExBWUxJ'
    'U1QQCBIaChZTRUFSQ0hfS0lORF9TVEFNUF9QQUNLEAkSFQoRU0VBUkNIX0tJTkRfUExBQ0UQCh'
    'IXChNTRUFSQ0hfS0lORF9IQVNIVEFHEAsSFAoQU0VBUkNIX0tJTkRfTkVXUxAMEhYKElNFQVJD'
    'SF9LSU5EX0FOU1dFUhANEhUKEVNFQVJDSF9LSU5EX0VNT0pJEA4SGQoVU0VBUkNIX0tJTkRfQ0'
    '9NTVVOSVRZEA8SFgoSU0VBUkNIX0tJTkRfVEhSRUFEEBASFQoRU0VBUkNIX0tJTkRfU1BBQ0UQ'
    'EQ==');

@$core.Deprecated('Use searchSortDescriptor instead')
const SearchSort$json = {
  '1': 'SearchSort',
  '2': [
    {'1': 'SEARCH_SORT_UNSPECIFIED', '2': 0},
    {'1': 'SEARCH_SORT_RELEVANCE', '2': 1},
    {'1': 'SEARCH_SORT_NEWEST', '2': 2},
    {'1': 'SEARCH_SORT_POPULAR', '2': 3},
  ],
};

/// Descriptor for `SearchSort`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List searchSortDescriptor = $convert.base64Decode(
    'CgpTZWFyY2hTb3J0EhsKF1NFQVJDSF9TT1JUX1VOU1BFQ0lGSUVEEAASGQoVU0VBUkNIX1NPUl'
    'RfUkVMRVZBTkNFEAESFgoSU0VBUkNIX1NPUlRfTkVXRVNUEAISFwoTU0VBUkNIX1NPUlRfUE9Q'
    'VUxBUhAD');

@$core.Deprecated('Use completionSourceDescriptor instead')
const CompletionSource$json = {
  '1': 'CompletionSource',
  '2': [
    {'1': 'COMPLETION_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'COMPLETION_SOURCE_RECENT', '2': 1},
    {'1': 'COMPLETION_SOURCE_POPULAR', '2': 2},
  ],
};

/// Descriptor for `CompletionSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List completionSourceDescriptor = $convert.base64Decode(
    'ChBDb21wbGV0aW9uU291cmNlEiEKHUNPTVBMRVRJT05fU09VUkNFX1VOU1BFQ0lGSUVEEAASHA'
    'oYQ09NUExFVElPTl9TT1VSQ0VfUkVDRU5UEAESHQoZQ09NUExFVElPTl9TT1VSQ0VfUE9QVUxB'
    'UhAC');

@$core.Deprecated('Use textSegmentDescriptor instead')
const TextSegment$json = {
  '1': 'TextSegment',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'highlighted', '3': 2, '4': 1, '5': 8, '10': 'highlighted'},
  ],
};

/// Descriptor for `TextSegment`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textSegmentDescriptor = $convert.base64Decode(
    'CgtUZXh0U2VnbWVudBISCgR0ZXh0GAEgASgJUgR0ZXh0EiAKC2hpZ2hsaWdodGVkGAIgASgIUg'
    'toaWdobGlnaHRlZA==');

@$core.Deprecated('Use searchHitDescriptor instead')
const SearchHit$json = {
  '1': 'SearchHit',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchKind',
      '10': 'kind'
    },
    {'1': 'id', '3': 2, '4': 1, '5': 9, '10': 'id'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'title_segments',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.TextSegment',
      '10': 'titleSegments'
    },
    {
      '1': 'snippet',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.TextSegment',
      '10': 'snippet'
    },
    {'1': 'image_url', '3': 6, '4': 1, '5': 9, '10': 'imageUrl'},
    {'1': 'path', '3': 7, '4': 1, '5': 9, '10': 'path'},
    {
      '1': 'owner',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'owner'
    },
    {
      '1': 'created_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'tags', '3': 10, '4': 3, '5': 9, '10': 'tags'},
    {'1': 'extra_json', '3': 11, '4': 1, '5': 9, '10': 'extraJson'},
  ],
};

/// Descriptor for `SearchHit`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchHitDescriptor = $convert.base64Decode(
    'CglTZWFyY2hIaXQSMAoEa2luZBgBIAEoDjIcLnRva3VseS5zZWFyY2gudjEuU2VhcmNoS2luZF'
    'IEa2luZBIOCgJpZBgCIAEoCVICaWQSFAoFdGl0bGUYAyABKAlSBXRpdGxlEkQKDnRpdGxlX3Nl'
    'Z21lbnRzGAQgAygLMh0udG9rdWx5LnNlYXJjaC52MS5UZXh0U2VnbWVudFINdGl0bGVTZWdtZW'
    '50cxI3CgdzbmlwcGV0GAUgAygLMh0udG9rdWx5LnNlYXJjaC52MS5UZXh0U2VnbWVudFIHc25p'
    'cHBldBIbCglpbWFnZV91cmwYBiABKAlSCGltYWdlVXJsEhIKBHBhdGgYByABKAlSBHBhdGgSMw'
    'oFb3duZXIYCCABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgVvd25lchI5Cgpj'
    'cmVhdGVkX2F0GAkgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0Eh'
    'IKBHRhZ3MYCiADKAlSBHRhZ3MSHQoKZXh0cmFfanNvbhgLIAEoCVIJZXh0cmFKc29u');

@$core.Deprecated('Use kindCountDescriptor instead')
const KindCount$json = {
  '1': 'KindCount',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchKind',
      '10': 'kind'
    },
    {'1': 'count', '3': 2, '4': 1, '5': 3, '10': 'count'},
  ],
};

/// Descriptor for `KindCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List kindCountDescriptor = $convert.base64Decode(
    'CglLaW5kQ291bnQSMAoEa2luZBgBIAEoDjIcLnRva3VseS5zZWFyY2gudjEuU2VhcmNoS2luZF'
    'IEa2luZBIUCgVjb3VudBgCIAEoA1IFY291bnQ=');

@$core.Deprecated('Use searchRequestDescriptor instead')
const SearchRequest$json = {
  '1': 'SearchRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchKind',
      '10': 'kind'
    },
    {
      '1': 'sort',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchSort',
      '10': 'sort'
    },
    {
      '1': 'page',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'owner_id', '3': 5, '4': 1, '5': 9, '10': 'ownerId'},
    {'1': 'skip_history', '3': 6, '4': 1, '5': 8, '10': 'skipHistory'},
  ],
};

/// Descriptor for `SearchRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchRequestDescriptor = $convert.base64Decode(
    'Cg1TZWFyY2hSZXF1ZXN0EhQKBXF1ZXJ5GAEgASgJUgVxdWVyeRIwCgRraW5kGAIgASgOMhwudG'
    '9rdWx5LnNlYXJjaC52MS5TZWFyY2hLaW5kUgRraW5kEjAKBHNvcnQYAyABKA4yHC50b2t1bHku'
    'c2VhcmNoLnYxLlNlYXJjaFNvcnRSBHNvcnQSMQoEcGFnZRgEIAEoCzIdLnRva3VseS5jb21tb2'
    '4udjEuUGFnZVJlcXVlc3RSBHBhZ2USGQoIb3duZXJfaWQYBSABKAlSB293bmVySWQSIQoMc2tp'
    'cF9oaXN0b3J5GAYgASgIUgtza2lwSGlzdG9yeQ==');

@$core.Deprecated('Use searchResponseDescriptor instead')
const SearchResponse$json = {
  '1': 'SearchResponse',
  '2': [
    {
      '1': 'hits',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.SearchHit',
      '10': 'hits'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {
      '1': 'counts',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.KindCount',
      '10': 'counts'
    },
    {'1': 'total', '3': 4, '4': 1, '5': 3, '10': 'total'},
    {'1': 'query', '3': 5, '4': 1, '5': 9, '10': 'query'},
  ],
};

/// Descriptor for `SearchResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchResponseDescriptor = $convert.base64Decode(
    'Cg5TZWFyY2hSZXNwb25zZRIvCgRoaXRzGAEgAygLMhsudG9rdWx5LnNlYXJjaC52MS5TZWFyY2'
    'hIaXRSBGhpdHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBh'
    'Z2USMwoGY291bnRzGAMgAygLMhsudG9rdWx5LnNlYXJjaC52MS5LaW5kQ291bnRSBmNvdW50cx'
    'IUCgV0b3RhbBgEIAEoA1IFdG90YWwSFAoFcXVlcnkYBSABKAlSBXF1ZXJ5');

@$core.Deprecated('Use completionDescriptor instead')
const Completion$json = {
  '1': 'Completion',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'source',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.CompletionSource',
      '10': 'source'
    },
    {'1': 'recent_search_id', '3': 3, '4': 1, '5': 9, '10': 'recentSearchId'},
  ],
};

/// Descriptor for `Completion`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List completionDescriptor = $convert.base64Decode(
    'CgpDb21wbGV0aW9uEhQKBXF1ZXJ5GAEgASgJUgVxdWVyeRI6CgZzb3VyY2UYAiABKA4yIi50b2'
    't1bHkuc2VhcmNoLnYxLkNvbXBsZXRpb25Tb3VyY2VSBnNvdXJjZRIoChByZWNlbnRfc2VhcmNo'
    'X2lkGAMgASgJUg5yZWNlbnRTZWFyY2hJZA==');

@$core.Deprecated('Use suggestRequestDescriptor instead')
const SuggestRequest$json = {
  '1': 'SuggestRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchKind',
      '10': 'kind'
    },
    {'1': 'hit_limit', '3': 3, '4': 1, '5': 5, '10': 'hitLimit'},
    {'1': 'completion_limit', '3': 4, '4': 1, '5': 5, '10': 'completionLimit'},
  ],
};

/// Descriptor for `SuggestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestRequestDescriptor = $convert.base64Decode(
    'Cg5TdWdnZXN0UmVxdWVzdBIUCgVxdWVyeRgBIAEoCVIFcXVlcnkSMAoEa2luZBgCIAEoDjIcLn'
    'Rva3VseS5zZWFyY2gudjEuU2VhcmNoS2luZFIEa2luZBIbCgloaXRfbGltaXQYAyABKAVSCGhp'
    'dExpbWl0EikKEGNvbXBsZXRpb25fbGltaXQYBCABKAVSD2NvbXBsZXRpb25MaW1pdA==');

@$core.Deprecated('Use suggestResponseDescriptor instead')
const SuggestResponse$json = {
  '1': 'SuggestResponse',
  '2': [
    {
      '1': 'completions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.Completion',
      '10': 'completions'
    },
    {
      '1': 'hits',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.SearchHit',
      '10': 'hits'
    },
  ],
};

/// Descriptor for `SuggestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestResponseDescriptor = $convert.base64Decode(
    'Cg9TdWdnZXN0UmVzcG9uc2USPgoLY29tcGxldGlvbnMYASADKAsyHC50b2t1bHkuc2VhcmNoLn'
    'YxLkNvbXBsZXRpb25SC2NvbXBsZXRpb25zEi8KBGhpdHMYAiADKAsyGy50b2t1bHkuc2VhcmNo'
    'LnYxLlNlYXJjaEhpdFIEaGl0cw==');

@$core.Deprecated('Use trendingQueryDescriptor instead')
const TrendingQuery$json = {
  '1': 'TrendingQuery',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {'1': 'rank', '3': 2, '4': 1, '5': 5, '10': 'rank'},
  ],
};

/// Descriptor for `TrendingQuery`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List trendingQueryDescriptor = $convert.base64Decode(
    'Cg1UcmVuZGluZ1F1ZXJ5EhQKBXF1ZXJ5GAEgASgJUgVxdWVyeRISCgRyYW5rGAIgASgFUgRyYW'
    '5r');

@$core.Deprecated('Use getTrendingRequestDescriptor instead')
const GetTrendingRequest$json = {
  '1': 'GetTrendingRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `GetTrendingRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTrendingRequestDescriptor = $convert
    .base64Decode('ChJHZXRUcmVuZGluZ1JlcXVlc3QSFAoFbGltaXQYASABKAVSBWxpbWl0');

@$core.Deprecated('Use getTrendingResponseDescriptor instead')
const GetTrendingResponse$json = {
  '1': 'GetTrendingResponse',
  '2': [
    {
      '1': 'queries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.TrendingQuery',
      '10': 'queries'
    },
    {
      '1': 'updated_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `GetTrendingResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTrendingResponseDescriptor = $convert.base64Decode(
    'ChNHZXRUcmVuZGluZ1Jlc3BvbnNlEjkKB3F1ZXJpZXMYASADKAsyHy50b2t1bHkuc2VhcmNoLn'
    'YxLlRyZW5kaW5nUXVlcnlSB3F1ZXJpZXMSOQoKdXBkYXRlZF9hdBgCIAEoCzIaLmdvb2dsZS5w'
    'cm90b2J1Zi5UaW1lc3RhbXBSCXVwZGF0ZWRBdA==');

@$core.Deprecated('Use recentSearchDescriptor instead')
const RecentSearch$json = {
  '1': 'RecentSearch',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'query', '3': 2, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'kind',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchKind',
      '10': 'kind'
    },
    {
      '1': 'searched_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'searchedAt'
    },
  ],
};

/// Descriptor for `RecentSearch`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recentSearchDescriptor = $convert.base64Decode(
    'CgxSZWNlbnRTZWFyY2gSDgoCaWQYASABKAlSAmlkEhQKBXF1ZXJ5GAIgASgJUgVxdWVyeRIwCg'
    'RraW5kGAMgASgOMhwudG9rdWx5LnNlYXJjaC52MS5TZWFyY2hLaW5kUgRraW5kEjsKC3NlYXJj'
    'aGVkX2F0GAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKc2VhcmNoZWRBdA==');

@$core.Deprecated('Use listRecentSearchesRequestDescriptor instead')
const ListRecentSearchesRequest$json = {
  '1': 'ListRecentSearchesRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListRecentSearchesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRecentSearchesRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0UmVjZW50U2VhcmNoZXNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listRecentSearchesResponseDescriptor instead')
const ListRecentSearchesResponse$json = {
  '1': 'ListRecentSearchesResponse',
  '2': [
    {
      '1': 'searches',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.RecentSearch',
      '10': 'searches'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'history_paused', '3': 3, '4': 1, '5': 8, '10': 'historyPaused'},
  ],
};

/// Descriptor for `ListRecentSearchesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRecentSearchesResponseDescriptor = $convert.base64Decode(
    'ChpMaXN0UmVjZW50U2VhcmNoZXNSZXNwb25zZRI6CghzZWFyY2hlcxgBIAMoCzIeLnRva3VseS'
    '5zZWFyY2gudjEuUmVjZW50U2VhcmNoUghzZWFyY2hlcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5'
    'LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZRIlCg5oaXN0b3J5X3BhdXNlZBgDIAEoCFINaGlzdG'
    '9yeVBhdXNlZA==');

@$core.Deprecated('Use deleteRecentSearchRequestDescriptor instead')
const DeleteRecentSearchRequest$json = {
  '1': 'DeleteRecentSearchRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `DeleteRecentSearchRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteRecentSearchRequestDescriptor =
    $convert.base64Decode(
        'ChlEZWxldGVSZWNlbnRTZWFyY2hSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZA==');

@$core.Deprecated('Use deleteRecentSearchResponseDescriptor instead')
const DeleteRecentSearchResponse$json = {
  '1': 'DeleteRecentSearchResponse',
};

/// Descriptor for `DeleteRecentSearchResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteRecentSearchResponseDescriptor =
    $convert.base64Decode('ChpEZWxldGVSZWNlbnRTZWFyY2hSZXNwb25zZQ==');

@$core.Deprecated('Use clearRecentSearchesRequestDescriptor instead')
const ClearRecentSearchesRequest$json = {
  '1': 'ClearRecentSearchesRequest',
};

/// Descriptor for `ClearRecentSearchesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearRecentSearchesRequestDescriptor =
    $convert.base64Decode('ChpDbGVhclJlY2VudFNlYXJjaGVzUmVxdWVzdA==');

@$core.Deprecated('Use clearRecentSearchesResponseDescriptor instead')
const ClearRecentSearchesResponse$json = {
  '1': 'ClearRecentSearchesResponse',
  '2': [
    {'1': 'deleted_count', '3': 1, '4': 1, '5': 5, '10': 'deletedCount'},
  ],
};

/// Descriptor for `ClearRecentSearchesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearRecentSearchesResponseDescriptor =
    $convert.base64Decode(
        'ChtDbGVhclJlY2VudFNlYXJjaGVzUmVzcG9uc2USIwoNZGVsZXRlZF9jb3VudBgBIAEoBVIMZG'
        'VsZXRlZENvdW50');

@$core.Deprecated('Use setHistoryPausedRequestDescriptor instead')
const SetHistoryPausedRequest$json = {
  '1': 'SetHistoryPausedRequest',
  '2': [
    {'1': 'paused', '3': 1, '4': 1, '5': 8, '10': 'paused'},
  ],
};

/// Descriptor for `SetHistoryPausedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setHistoryPausedRequestDescriptor =
    $convert.base64Decode(
        'ChdTZXRIaXN0b3J5UGF1c2VkUmVxdWVzdBIWCgZwYXVzZWQYASABKAhSBnBhdXNlZA==');

@$core.Deprecated('Use setHistoryPausedResponseDescriptor instead')
const SetHistoryPausedResponse$json = {
  '1': 'SetHistoryPausedResponse',
  '2': [
    {'1': 'paused', '3': 1, '4': 1, '5': 8, '10': 'paused'},
  ],
};

/// Descriptor for `SetHistoryPausedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setHistoryPausedResponseDescriptor =
    $convert.base64Decode(
        'ChhTZXRIaXN0b3J5UGF1c2VkUmVzcG9uc2USFgoGcGF1c2VkGAEgASgIUgZwYXVzZWQ=');

@$core.Deprecated('Use indexStatsDescriptor instead')
const IndexStats$json = {
  '1': 'IndexStats',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchKind',
      '10': 'kind'
    },
    {'1': 'index_uid', '3': 2, '4': 1, '5': 9, '10': 'indexUid'},
    {'1': 'exists', '3': 3, '4': 1, '5': 8, '10': 'exists'},
    {
      '1': 'indexed_documents',
      '3': 4,
      '4': 1,
      '5': 3,
      '10': 'indexedDocuments'
    },
    {'1': 'indexing', '3': 5, '4': 1, '5': 8, '10': 'indexing'},
    {
      '1': 'registered_documents',
      '3': 6,
      '4': 1,
      '5': 3,
      '10': 'registeredDocuments'
    },
    {
      '1': 'pending_documents',
      '3': 7,
      '4': 1,
      '5': 3,
      '10': 'pendingDocuments'
    },
    {
      '1': 'last_changed_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastChangedAt'
    },
  ],
};

/// Descriptor for `IndexStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List indexStatsDescriptor = $convert.base64Decode(
    'CgpJbmRleFN0YXRzEjAKBGtpbmQYASABKA4yHC50b2t1bHkuc2VhcmNoLnYxLlNlYXJjaEtpbm'
    'RSBGtpbmQSGwoJaW5kZXhfdWlkGAIgASgJUghpbmRleFVpZBIWCgZleGlzdHMYAyABKAhSBmV4'
    'aXN0cxIrChFpbmRleGVkX2RvY3VtZW50cxgEIAEoA1IQaW5kZXhlZERvY3VtZW50cxIaCghpbm'
    'RleGluZxgFIAEoCFIIaW5kZXhpbmcSMQoUcmVnaXN0ZXJlZF9kb2N1bWVudHMYBiABKANSE3Jl'
    'Z2lzdGVyZWREb2N1bWVudHMSKwoRcGVuZGluZ19kb2N1bWVudHMYByABKANSEHBlbmRpbmdEb2'
    'N1bWVudHMSQgoPbGFzdF9jaGFuZ2VkX2F0GAggASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVz'
    'dGFtcFINbGFzdENoYW5nZWRBdA==');

@$core.Deprecated('Use getIndexStatsRequestDescriptor instead')
const GetIndexStatsRequest$json = {
  '1': 'GetIndexStatsRequest',
};

/// Descriptor for `GetIndexStatsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getIndexStatsRequestDescriptor =
    $convert.base64Decode('ChRHZXRJbmRleFN0YXRzUmVxdWVzdA==');

@$core.Deprecated('Use getIndexStatsResponseDescriptor instead')
const GetIndexStatsResponse$json = {
  '1': 'GetIndexStatsResponse',
  '2': [
    {
      '1': 'indexes',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.IndexStats',
      '10': 'indexes'
    },
    {'1': 'healthy', '3': 2, '4': 1, '5': 8, '10': 'healthy'},
    {'1': 'engine_version', '3': 3, '4': 1, '5': 9, '10': 'engineVersion'},
    {
      '1': 'database_size_bytes',
      '3': 4,
      '4': 1,
      '5': 3,
      '10': 'databaseSizeBytes'
    },
  ],
};

/// Descriptor for `GetIndexStatsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getIndexStatsResponseDescriptor = $convert.base64Decode(
    'ChVHZXRJbmRleFN0YXRzUmVzcG9uc2USNgoHaW5kZXhlcxgBIAMoCzIcLnRva3VseS5zZWFyY2'
    'gudjEuSW5kZXhTdGF0c1IHaW5kZXhlcxIYCgdoZWFsdGh5GAIgASgIUgdoZWFsdGh5EiUKDmVu'
    'Z2luZV92ZXJzaW9uGAMgASgJUg1lbmdpbmVWZXJzaW9uEi4KE2RhdGFiYXNlX3NpemVfYnl0ZX'
    'MYBCABKANSEWRhdGFiYXNlU2l6ZUJ5dGVz');

@$core.Deprecated('Use reindexRequestDescriptor instead')
const ReindexRequest$json = {
  '1': 'ReindexRequest',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchKind',
      '10': 'kind'
    },
  ],
};

/// Descriptor for `ReindexRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reindexRequestDescriptor = $convert.base64Decode(
    'Cg5SZWluZGV4UmVxdWVzdBIwCgRraW5kGAEgASgOMhwudG9rdWx5LnNlYXJjaC52MS5TZWFyY2'
    'hLaW5kUgRraW5k');

@$core.Deprecated('Use reindexResponseDescriptor instead')
const ReindexResponse$json = {
  '1': 'ReindexResponse',
  '2': [
    {'1': 'queued_documents', '3': 1, '4': 1, '5': 3, '10': 'queuedDocuments'},
  ],
};

/// Descriptor for `ReindexResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reindexResponseDescriptor = $convert.base64Decode(
    'Cg9SZWluZGV4UmVzcG9uc2USKQoQcXVldWVkX2RvY3VtZW50cxgBIAEoA1IPcXVldWVkRG9jdW'
    '1lbnRz');

@$core.Deprecated('Use deleteDocumentRequestDescriptor instead')
const DeleteDocumentRequest$json = {
  '1': 'DeleteDocumentRequest',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.search.v1.SearchKind',
      '10': 'kind'
    },
    {'1': 'id', '3': 2, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `DeleteDocumentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteDocumentRequestDescriptor = $convert.base64Decode(
    'ChVEZWxldGVEb2N1bWVudFJlcXVlc3QSMAoEa2luZBgBIAEoDjIcLnRva3VseS5zZWFyY2gudj'
    'EuU2VhcmNoS2luZFIEa2luZBIOCgJpZBgCIAEoCVICaWQ=');

@$core.Deprecated('Use deleteDocumentResponseDescriptor instead')
const DeleteDocumentResponse$json = {
  '1': 'DeleteDocumentResponse',
  '2': [
    {'1': 'existed', '3': 1, '4': 1, '5': 8, '10': 'existed'},
  ],
};

/// Descriptor for `DeleteDocumentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteDocumentResponseDescriptor =
    $convert.base64Decode(
        'ChZEZWxldGVEb2N1bWVudFJlc3BvbnNlEhgKB2V4aXN0ZWQYASABKAhSB2V4aXN0ZWQ=');

@$core.Deprecated('Use blockedTermDescriptor instead')
const BlockedTerm$json = {
  '1': 'BlockedTerm',
  '2': [
    {'1': 'term', '3': 1, '4': 1, '5': 9, '10': 'term'},
    {'1': 'note', '3': 2, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'added_by',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'addedBy'
    },
    {
      '1': 'created_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `BlockedTerm`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockedTermDescriptor = $convert.base64Decode(
    'CgtCbG9ja2VkVGVybRISCgR0ZXJtGAEgASgJUgR0ZXJtEhIKBG5vdGUYAiABKAlSBG5vdGUSOA'
    'oIYWRkZWRfYnkYAyABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgdhZGRlZEJ5'
    'EjkKCmNyZWF0ZWRfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdG'
    'VkQXQ=');

@$core.Deprecated('Use listBlockedTermsRequestDescriptor instead')
const ListBlockedTermsRequest$json = {
  '1': 'ListBlockedTermsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListBlockedTermsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBlockedTermsRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0QmxvY2tlZFRlcm1zUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi'
        '52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listBlockedTermsResponseDescriptor instead')
const ListBlockedTermsResponse$json = {
  '1': 'ListBlockedTermsResponse',
  '2': [
    {
      '1': 'terms',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.BlockedTerm',
      '10': 'terms'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListBlockedTermsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBlockedTermsResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0QmxvY2tlZFRlcm1zUmVzcG9uc2USMwoFdGVybXMYASADKAsyHS50b2t1bHkuc2Vhcm'
    'NoLnYxLkJsb2NrZWRUZXJtUgV0ZXJtcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use addBlockedTermRequestDescriptor instead')
const AddBlockedTermRequest$json = {
  '1': 'AddBlockedTermRequest',
  '2': [
    {'1': 'term', '3': 1, '4': 1, '5': 9, '10': 'term'},
    {'1': 'note', '3': 2, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `AddBlockedTermRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addBlockedTermRequestDescriptor = $convert.base64Decode(
    'ChVBZGRCbG9ja2VkVGVybVJlcXVlc3QSEgoEdGVybRgBIAEoCVIEdGVybRISCgRub3RlGAIgAS'
    'gJUgRub3Rl');

@$core.Deprecated('Use addBlockedTermResponseDescriptor instead')
const AddBlockedTermResponse$json = {
  '1': 'AddBlockedTermResponse',
  '2': [
    {
      '1': 'term',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.search.v1.BlockedTerm',
      '10': 'term'
    },
  ],
};

/// Descriptor for `AddBlockedTermResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addBlockedTermResponseDescriptor =
    $convert.base64Decode(
        'ChZBZGRCbG9ja2VkVGVybVJlc3BvbnNlEjEKBHRlcm0YASABKAsyHS50b2t1bHkuc2VhcmNoLn'
        'YxLkJsb2NrZWRUZXJtUgR0ZXJt');

@$core.Deprecated('Use removeBlockedTermRequestDescriptor instead')
const RemoveBlockedTermRequest$json = {
  '1': 'RemoveBlockedTermRequest',
  '2': [
    {'1': 'term', '3': 1, '4': 1, '5': 9, '10': 'term'},
  ],
};

/// Descriptor for `RemoveBlockedTermRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeBlockedTermRequestDescriptor =
    $convert.base64Decode(
        'ChhSZW1vdmVCbG9ja2VkVGVybVJlcXVlc3QSEgoEdGVybRgBIAEoCVIEdGVybQ==');

@$core.Deprecated('Use removeBlockedTermResponseDescriptor instead')
const RemoveBlockedTermResponse$json = {
  '1': 'RemoveBlockedTermResponse',
};

/// Descriptor for `RemoveBlockedTermResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeBlockedTermResponseDescriptor =
    $convert.base64Decode('ChlSZW1vdmVCbG9ja2VkVGVybVJlc3BvbnNl');

@$core.Deprecated('Use synonymGroupDescriptor instead')
const SynonymGroup$json = {
  '1': 'SynonymGroup',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'words', '3': 2, '4': 3, '5': 9, '10': 'words'},
    {
      '1': 'updated_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `SynonymGroup`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List synonymGroupDescriptor = $convert.base64Decode(
    'CgxTeW5vbnltR3JvdXASDgoCaWQYASABKAlSAmlkEhQKBXdvcmRzGAIgAygJUgV3b3JkcxI5Cg'
    'p1cGRhdGVkX2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJdXBkYXRlZEF0');

@$core.Deprecated('Use listSynonymGroupsRequestDescriptor instead')
const ListSynonymGroupsRequest$json = {
  '1': 'ListSynonymGroupsRequest',
};

/// Descriptor for `ListSynonymGroupsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSynonymGroupsRequestDescriptor =
    $convert.base64Decode('ChhMaXN0U3lub255bUdyb3Vwc1JlcXVlc3Q=');

@$core.Deprecated('Use listSynonymGroupsResponseDescriptor instead')
const ListSynonymGroupsResponse$json = {
  '1': 'ListSynonymGroupsResponse',
  '2': [
    {
      '1': 'groups',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.search.v1.SynonymGroup',
      '10': 'groups'
    },
  ],
};

/// Descriptor for `ListSynonymGroupsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSynonymGroupsResponseDescriptor =
    $convert.base64Decode(
        'ChlMaXN0U3lub255bUdyb3Vwc1Jlc3BvbnNlEjYKBmdyb3VwcxgBIAMoCzIeLnRva3VseS5zZW'
        'FyY2gudjEuU3lub255bUdyb3VwUgZncm91cHM=');

@$core.Deprecated('Use saveSynonymGroupRequestDescriptor instead')
const SaveSynonymGroupRequest$json = {
  '1': 'SaveSynonymGroupRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'words', '3': 2, '4': 3, '5': 9, '10': 'words'},
  ],
};

/// Descriptor for `SaveSynonymGroupRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveSynonymGroupRequestDescriptor =
    $convert.base64Decode(
        'ChdTYXZlU3lub255bUdyb3VwUmVxdWVzdBIOCgJpZBgBIAEoCVICaWQSFAoFd29yZHMYAiADKA'
        'lSBXdvcmRz');

@$core.Deprecated('Use saveSynonymGroupResponseDescriptor instead')
const SaveSynonymGroupResponse$json = {
  '1': 'SaveSynonymGroupResponse',
  '2': [
    {
      '1': 'group',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.search.v1.SynonymGroup',
      '10': 'group'
    },
  ],
};

/// Descriptor for `SaveSynonymGroupResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveSynonymGroupResponseDescriptor =
    $convert.base64Decode(
        'ChhTYXZlU3lub255bUdyb3VwUmVzcG9uc2USNAoFZ3JvdXAYASABKAsyHi50b2t1bHkuc2Vhcm'
        'NoLnYxLlN5bm9ueW1Hcm91cFIFZ3JvdXA=');

@$core.Deprecated('Use deleteSynonymGroupRequestDescriptor instead')
const DeleteSynonymGroupRequest$json = {
  '1': 'DeleteSynonymGroupRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `DeleteSynonymGroupRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteSynonymGroupRequestDescriptor =
    $convert.base64Decode(
        'ChlEZWxldGVTeW5vbnltR3JvdXBSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZA==');

@$core.Deprecated('Use deleteSynonymGroupResponseDescriptor instead')
const DeleteSynonymGroupResponse$json = {
  '1': 'DeleteSynonymGroupResponse',
};

/// Descriptor for `DeleteSynonymGroupResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteSynonymGroupResponseDescriptor =
    $convert.base64Decode('ChpEZWxldGVTeW5vbnltR3JvdXBSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> SearchServiceBase$json = {
  '1': 'SearchService',
  '2': [
    {
      '1': 'Search',
      '2': '.tokuly.search.v1.SearchRequest',
      '3': '.tokuly.search.v1.SearchResponse'
    },
    {
      '1': 'Suggest',
      '2': '.tokuly.search.v1.SuggestRequest',
      '3': '.tokuly.search.v1.SuggestResponse'
    },
    {
      '1': 'GetTrending',
      '2': '.tokuly.search.v1.GetTrendingRequest',
      '3': '.tokuly.search.v1.GetTrendingResponse'
    },
    {
      '1': 'ListRecentSearches',
      '2': '.tokuly.search.v1.ListRecentSearchesRequest',
      '3': '.tokuly.search.v1.ListRecentSearchesResponse'
    },
    {
      '1': 'DeleteRecentSearch',
      '2': '.tokuly.search.v1.DeleteRecentSearchRequest',
      '3': '.tokuly.search.v1.DeleteRecentSearchResponse'
    },
    {
      '1': 'ClearRecentSearches',
      '2': '.tokuly.search.v1.ClearRecentSearchesRequest',
      '3': '.tokuly.search.v1.ClearRecentSearchesResponse'
    },
    {
      '1': 'SetHistoryPaused',
      '2': '.tokuly.search.v1.SetHistoryPausedRequest',
      '3': '.tokuly.search.v1.SetHistoryPausedResponse'
    },
  ],
};

@$core.Deprecated('Use searchServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    SearchServiceBase$messageJson = {
  '.tokuly.search.v1.SearchRequest': SearchRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.search.v1.SearchResponse': SearchResponse$json,
  '.tokuly.search.v1.SearchHit': SearchHit$json,
  '.tokuly.search.v1.TextSegment': TextSegment$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.search.v1.KindCount': KindCount$json,
  '.tokuly.search.v1.SuggestRequest': SuggestRequest$json,
  '.tokuly.search.v1.SuggestResponse': SuggestResponse$json,
  '.tokuly.search.v1.Completion': Completion$json,
  '.tokuly.search.v1.GetTrendingRequest': GetTrendingRequest$json,
  '.tokuly.search.v1.GetTrendingResponse': GetTrendingResponse$json,
  '.tokuly.search.v1.TrendingQuery': TrendingQuery$json,
  '.tokuly.search.v1.ListRecentSearchesRequest': ListRecentSearchesRequest$json,
  '.tokuly.search.v1.ListRecentSearchesResponse':
      ListRecentSearchesResponse$json,
  '.tokuly.search.v1.RecentSearch': RecentSearch$json,
  '.tokuly.search.v1.DeleteRecentSearchRequest': DeleteRecentSearchRequest$json,
  '.tokuly.search.v1.DeleteRecentSearchResponse':
      DeleteRecentSearchResponse$json,
  '.tokuly.search.v1.ClearRecentSearchesRequest':
      ClearRecentSearchesRequest$json,
  '.tokuly.search.v1.ClearRecentSearchesResponse':
      ClearRecentSearchesResponse$json,
  '.tokuly.search.v1.SetHistoryPausedRequest': SetHistoryPausedRequest$json,
  '.tokuly.search.v1.SetHistoryPausedResponse': SetHistoryPausedResponse$json,
};

/// Descriptor for `SearchService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List searchServiceDescriptor = $convert.base64Decode(
    'Cg1TZWFyY2hTZXJ2aWNlEksKBlNlYXJjaBIfLnRva3VseS5zZWFyY2gudjEuU2VhcmNoUmVxdW'
    'VzdBogLnRva3VseS5zZWFyY2gudjEuU2VhcmNoUmVzcG9uc2USTgoHU3VnZ2VzdBIgLnRva3Vs'
    'eS5zZWFyY2gudjEuU3VnZ2VzdFJlcXVlc3QaIS50b2t1bHkuc2VhcmNoLnYxLlN1Z2dlc3RSZX'
    'Nwb25zZRJaCgtHZXRUcmVuZGluZxIkLnRva3VseS5zZWFyY2gudjEuR2V0VHJlbmRpbmdSZXF1'
    'ZXN0GiUudG9rdWx5LnNlYXJjaC52MS5HZXRUcmVuZGluZ1Jlc3BvbnNlEm8KEkxpc3RSZWNlbn'
    'RTZWFyY2hlcxIrLnRva3VseS5zZWFyY2gudjEuTGlzdFJlY2VudFNlYXJjaGVzUmVxdWVzdBos'
    'LnRva3VseS5zZWFyY2gudjEuTGlzdFJlY2VudFNlYXJjaGVzUmVzcG9uc2USbwoSRGVsZXRlUm'
    'VjZW50U2VhcmNoEisudG9rdWx5LnNlYXJjaC52MS5EZWxldGVSZWNlbnRTZWFyY2hSZXF1ZXN0'
    'GiwudG9rdWx5LnNlYXJjaC52MS5EZWxldGVSZWNlbnRTZWFyY2hSZXNwb25zZRJyChNDbGVhcl'
    'JlY2VudFNlYXJjaGVzEiwudG9rdWx5LnNlYXJjaC52MS5DbGVhclJlY2VudFNlYXJjaGVzUmVx'
    'dWVzdBotLnRva3VseS5zZWFyY2gudjEuQ2xlYXJSZWNlbnRTZWFyY2hlc1Jlc3BvbnNlEmkKEF'
    'NldEhpc3RvcnlQYXVzZWQSKS50b2t1bHkuc2VhcmNoLnYxLlNldEhpc3RvcnlQYXVzZWRSZXF1'
    'ZXN0GioudG9rdWx5LnNlYXJjaC52MS5TZXRIaXN0b3J5UGF1c2VkUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> SearchAdminServiceBase$json = {
  '1': 'SearchAdminService',
  '2': [
    {
      '1': 'GetIndexStats',
      '2': '.tokuly.search.v1.GetIndexStatsRequest',
      '3': '.tokuly.search.v1.GetIndexStatsResponse'
    },
    {
      '1': 'Reindex',
      '2': '.tokuly.search.v1.ReindexRequest',
      '3': '.tokuly.search.v1.ReindexResponse'
    },
    {
      '1': 'DeleteDocument',
      '2': '.tokuly.search.v1.DeleteDocumentRequest',
      '3': '.tokuly.search.v1.DeleteDocumentResponse'
    },
    {
      '1': 'ListBlockedTerms',
      '2': '.tokuly.search.v1.ListBlockedTermsRequest',
      '3': '.tokuly.search.v1.ListBlockedTermsResponse'
    },
    {
      '1': 'AddBlockedTerm',
      '2': '.tokuly.search.v1.AddBlockedTermRequest',
      '3': '.tokuly.search.v1.AddBlockedTermResponse'
    },
    {
      '1': 'RemoveBlockedTerm',
      '2': '.tokuly.search.v1.RemoveBlockedTermRequest',
      '3': '.tokuly.search.v1.RemoveBlockedTermResponse'
    },
    {
      '1': 'ListSynonymGroups',
      '2': '.tokuly.search.v1.ListSynonymGroupsRequest',
      '3': '.tokuly.search.v1.ListSynonymGroupsResponse'
    },
    {
      '1': 'SaveSynonymGroup',
      '2': '.tokuly.search.v1.SaveSynonymGroupRequest',
      '3': '.tokuly.search.v1.SaveSynonymGroupResponse'
    },
    {
      '1': 'DeleteSynonymGroup',
      '2': '.tokuly.search.v1.DeleteSynonymGroupRequest',
      '3': '.tokuly.search.v1.DeleteSynonymGroupResponse'
    },
  ],
};

@$core.Deprecated('Use searchAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    SearchAdminServiceBase$messageJson = {
  '.tokuly.search.v1.GetIndexStatsRequest': GetIndexStatsRequest$json,
  '.tokuly.search.v1.GetIndexStatsResponse': GetIndexStatsResponse$json,
  '.tokuly.search.v1.IndexStats': IndexStats$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.search.v1.ReindexRequest': ReindexRequest$json,
  '.tokuly.search.v1.ReindexResponse': ReindexResponse$json,
  '.tokuly.search.v1.DeleteDocumentRequest': DeleteDocumentRequest$json,
  '.tokuly.search.v1.DeleteDocumentResponse': DeleteDocumentResponse$json,
  '.tokuly.search.v1.ListBlockedTermsRequest': ListBlockedTermsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.search.v1.ListBlockedTermsResponse': ListBlockedTermsResponse$json,
  '.tokuly.search.v1.BlockedTerm': BlockedTerm$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.search.v1.AddBlockedTermRequest': AddBlockedTermRequest$json,
  '.tokuly.search.v1.AddBlockedTermResponse': AddBlockedTermResponse$json,
  '.tokuly.search.v1.RemoveBlockedTermRequest': RemoveBlockedTermRequest$json,
  '.tokuly.search.v1.RemoveBlockedTermResponse': RemoveBlockedTermResponse$json,
  '.tokuly.search.v1.ListSynonymGroupsRequest': ListSynonymGroupsRequest$json,
  '.tokuly.search.v1.ListSynonymGroupsResponse': ListSynonymGroupsResponse$json,
  '.tokuly.search.v1.SynonymGroup': SynonymGroup$json,
  '.tokuly.search.v1.SaveSynonymGroupRequest': SaveSynonymGroupRequest$json,
  '.tokuly.search.v1.SaveSynonymGroupResponse': SaveSynonymGroupResponse$json,
  '.tokuly.search.v1.DeleteSynonymGroupRequest': DeleteSynonymGroupRequest$json,
  '.tokuly.search.v1.DeleteSynonymGroupResponse':
      DeleteSynonymGroupResponse$json,
};

/// Descriptor for `SearchAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List searchAdminServiceDescriptor = $convert.base64Decode(
    'ChJTZWFyY2hBZG1pblNlcnZpY2USYAoNR2V0SW5kZXhTdGF0cxImLnRva3VseS5zZWFyY2gudj'
    'EuR2V0SW5kZXhTdGF0c1JlcXVlc3QaJy50b2t1bHkuc2VhcmNoLnYxLkdldEluZGV4U3RhdHNS'
    'ZXNwb25zZRJOCgdSZWluZGV4EiAudG9rdWx5LnNlYXJjaC52MS5SZWluZGV4UmVxdWVzdBohLn'
    'Rva3VseS5zZWFyY2gudjEuUmVpbmRleFJlc3BvbnNlEmMKDkRlbGV0ZURvY3VtZW50EicudG9r'
    'dWx5LnNlYXJjaC52MS5EZWxldGVEb2N1bWVudFJlcXVlc3QaKC50b2t1bHkuc2VhcmNoLnYxLk'
    'RlbGV0ZURvY3VtZW50UmVzcG9uc2USaQoQTGlzdEJsb2NrZWRUZXJtcxIpLnRva3VseS5zZWFy'
    'Y2gudjEuTGlzdEJsb2NrZWRUZXJtc1JlcXVlc3QaKi50b2t1bHkuc2VhcmNoLnYxLkxpc3RCbG'
    '9ja2VkVGVybXNSZXNwb25zZRJjCg5BZGRCbG9ja2VkVGVybRInLnRva3VseS5zZWFyY2gudjEu'
    'QWRkQmxvY2tlZFRlcm1SZXF1ZXN0GigudG9rdWx5LnNlYXJjaC52MS5BZGRCbG9ja2VkVGVybV'
    'Jlc3BvbnNlEmwKEVJlbW92ZUJsb2NrZWRUZXJtEioudG9rdWx5LnNlYXJjaC52MS5SZW1vdmVC'
    'bG9ja2VkVGVybVJlcXVlc3QaKy50b2t1bHkuc2VhcmNoLnYxLlJlbW92ZUJsb2NrZWRUZXJtUm'
    'VzcG9uc2USbAoRTGlzdFN5bm9ueW1Hcm91cHMSKi50b2t1bHkuc2VhcmNoLnYxLkxpc3RTeW5v'
    'bnltR3JvdXBzUmVxdWVzdBorLnRva3VseS5zZWFyY2gudjEuTGlzdFN5bm9ueW1Hcm91cHNSZX'
    'Nwb25zZRJpChBTYXZlU3lub255bUdyb3VwEikudG9rdWx5LnNlYXJjaC52MS5TYXZlU3lub255'
    'bUdyb3VwUmVxdWVzdBoqLnRva3VseS5zZWFyY2gudjEuU2F2ZVN5bm9ueW1Hcm91cFJlc3Bvbn'
    'NlEm8KEkRlbGV0ZVN5bm9ueW1Hcm91cBIrLnRva3VseS5zZWFyY2gudjEuRGVsZXRlU3lub255'
    'bUdyb3VwUmVxdWVzdBosLnRva3VseS5zZWFyY2gudjEuRGVsZXRlU3lub255bUdyb3VwUmVzcG'
    '9uc2U=');
