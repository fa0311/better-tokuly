// This is a generated file - do not edit.
//
// Generated from tokuly/stamp/v1/stamp.proto.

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

@$core.Deprecated('Use packStatusDescriptor instead')
const PackStatus$json = {
  '1': 'PackStatus',
  '2': [
    {'1': 'PACK_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'PACK_STATUS_DRAFT', '2': 1},
    {'1': 'PACK_STATUS_IN_REVIEW', '2': 2},
    {'1': 'PACK_STATUS_PUBLISHED', '2': 3},
    {'1': 'PACK_STATUS_REJECTED', '2': 4},
    {'1': 'PACK_STATUS_REMOVED', '2': 5},
  ],
};

/// Descriptor for `PackStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List packStatusDescriptor = $convert.base64Decode(
    'CgpQYWNrU3RhdHVzEhsKF1BBQ0tfU1RBVFVTX1VOU1BFQ0lGSUVEEAASFQoRUEFDS19TVEFUVV'
    'NfRFJBRlQQARIZChVQQUNLX1NUQVRVU19JTl9SRVZJRVcQAhIZChVQQUNLX1NUQVRVU19QVUJM'
    'SVNIRUQQAxIYChRQQUNLX1NUQVRVU19SRUpFQ1RFRBAEEhcKE1BBQ0tfU1RBVFVTX1JFTU9WRU'
    'QQBQ==');

@$core.Deprecated('Use usageContextDescriptor instead')
const UsageContext$json = {
  '1': 'UsageContext',
  '2': [
    {'1': 'USAGE_CONTEXT_UNSPECIFIED', '2': 0},
    {'1': 'USAGE_CONTEXT_CHAT', '2': 1},
    {'1': 'USAGE_CONTEXT_LIVE_CHAT', '2': 2},
    {'1': 'USAGE_CONTEXT_COMMENT', '2': 3},
    {'1': 'USAGE_CONTEXT_NOTE', '2': 4},
    {'1': 'USAGE_CONTEXT_MAP', '2': 5},
  ],
};

/// Descriptor for `UsageContext`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List usageContextDescriptor = $convert.base64Decode(
    'CgxVc2FnZUNvbnRleHQSHQoZVVNBR0VfQ09OVEVYVF9VTlNQRUNJRklFRBAAEhYKElVTQUdFX0'
    'NPTlRFWFRfQ0hBVBABEhsKF1VTQUdFX0NPTlRFWFRfTElWRV9DSEFUEAISGQoVVVNBR0VfQ09O'
    'VEVYVF9DT01NRU5UEAMSFgoSVVNBR0VfQ09OVEVYVF9OT1RFEAQSFQoRVVNBR0VfQ09OVEVYVF'
    '9NQVAQBQ==');

@$core.Deprecated('Use storeSectionDescriptor instead')
const StoreSection$json = {
  '1': 'StoreSection',
  '2': [
    {'1': 'STORE_SECTION_UNSPECIFIED', '2': 0},
    {'1': 'STORE_SECTION_FEATURED', '2': 1},
    {'1': 'STORE_SECTION_NEW', '2': 2},
    {'1': 'STORE_SECTION_POPULAR', '2': 3},
    {'1': 'STORE_SECTION_OFFICIAL', '2': 4},
  ],
};

/// Descriptor for `StoreSection`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List storeSectionDescriptor = $convert.base64Decode(
    'CgxTdG9yZVNlY3Rpb24SHQoZU1RPUkVfU0VDVElPTl9VTlNQRUNJRklFRBAAEhoKFlNUT1JFX1'
    'NFQ1RJT05fRkVBVFVSRUQQARIVChFTVE9SRV9TRUNUSU9OX05FVxACEhkKFVNUT1JFX1NFQ1RJ'
    'T05fUE9QVUxBUhADEhoKFlNUT1JFX1NFQ1RJT05fT0ZGSUNJQUwQBA==');

@$core.Deprecated('Use priceFilterDescriptor instead')
const PriceFilter$json = {
  '1': 'PriceFilter',
  '2': [
    {'1': 'PRICE_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'PRICE_FILTER_FREE', '2': 1},
    {'1': 'PRICE_FILTER_PAID', '2': 2},
  ],
};

/// Descriptor for `PriceFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List priceFilterDescriptor = $convert.base64Decode(
    'CgtQcmljZUZpbHRlchIcChhQUklDRV9GSUxURVJfVU5TUEVDSUZJRUQQABIVChFQUklDRV9GSU'
    'xURVJfRlJFRRABEhUKEVBSSUNFX0ZJTFRFUl9QQUlEEAI=');

@$core.Deprecated('Use recentOrderDescriptor instead')
const RecentOrder$json = {
  '1': 'RecentOrder',
  '2': [
    {'1': 'RECENT_ORDER_UNSPECIFIED', '2': 0},
    {'1': 'RECENT_ORDER_LAST_USED', '2': 1},
    {'1': 'RECENT_ORDER_MOST_USED', '2': 2},
  ],
};

/// Descriptor for `RecentOrder`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List recentOrderDescriptor = $convert.base64Decode(
    'CgtSZWNlbnRPcmRlchIcChhSRUNFTlRfT1JERVJfVU5TUEVDSUZJRUQQABIaChZSRUNFTlRfT1'
    'JERVJfTEFTVF9VU0VEEAESGgoWUkVDRU5UX09SREVSX01PU1RfVVNFRBAC');

@$core.Deprecated('Use saveOutcomeDescriptor instead')
const SaveOutcome$json = {
  '1': 'SaveOutcome',
  '2': [
    {'1': 'SAVE_OUTCOME_UNSPECIFIED', '2': 0},
    {'1': 'SAVE_OUTCOME_PACK_INSTALLED', '2': 1},
    {'1': 'SAVE_OUTCOME_SAVED_AS_PERSONAL', '2': 2},
    {'1': 'SAVE_OUTCOME_ALREADY_IN_LIBRARY', '2': 3},
    {'1': 'SAVE_OUTCOME_PURCHASE_REQUIRED', '2': 4},
  ],
};

/// Descriptor for `SaveOutcome`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List saveOutcomeDescriptor = $convert.base64Decode(
    'CgtTYXZlT3V0Y29tZRIcChhTQVZFX09VVENPTUVfVU5TUEVDSUZJRUQQABIfChtTQVZFX09VVE'
    'NPTUVfUEFDS19JTlNUQUxMRUQQARIiCh5TQVZFX09VVENPTUVfU0FWRURfQVNfUEVSU09OQUwQ'
    'AhIjCh9TQVZFX09VVENPTUVfQUxSRUFEWV9JTl9MSUJSQVJZEAMSIgoeU0FWRV9PVVRDT01FX1'
    'BVUkNIQVNFX1JFUVVJUkVEEAQ=');

@$core.Deprecated('Use reviewDecisionDescriptor instead')
const ReviewDecision$json = {
  '1': 'ReviewDecision',
  '2': [
    {'1': 'REVIEW_DECISION_UNSPECIFIED', '2': 0},
    {'1': 'REVIEW_DECISION_APPROVED', '2': 1},
    {'1': 'REVIEW_DECISION_REJECTED', '2': 2},
    {'1': 'REVIEW_DECISION_REMOVED', '2': 3},
  ],
};

/// Descriptor for `ReviewDecision`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List reviewDecisionDescriptor = $convert.base64Decode(
    'Cg5SZXZpZXdEZWNpc2lvbhIfChtSRVZJRVdfREVDSVNJT05fVU5TUEVDSUZJRUQQABIcChhSRV'
    'ZJRVdfREVDSVNJT05fQVBQUk9WRUQQARIcChhSRVZJRVdfREVDSVNJT05fUkVKRUNURUQQAhIb'
    'ChdSRVZJRVdfREVDSVNJT05fUkVNT1ZFRBAD');

@$core.Deprecated('Use stampDescriptor instead')
const Stamp$json = {
  '1': 'Stamp',
  '2': [
    {
      '1': 'stamp_ref',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stampRef'
    },
    {
      '1': 'image',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'keywords', '3': 4, '4': 3, '5': 9, '10': 'keywords'},
    {'1': 'personal', '3': 5, '4': 1, '5': 8, '10': 'personal'},
    {'1': 'favorited', '3': 6, '4': 1, '5': 8, '10': 'favorited'},
    {'1': 'usable', '3': 7, '4': 1, '5': 8, '10': 'usable'},
    {'1': 'pending_review', '3': 8, '4': 1, '5': 8, '10': 'pendingReview'},
    {
      '1': 'created_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `Stamp`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stampDescriptor = $convert.base64Decode(
    'CgVTdGFtcBI3CglzdGFtcF9yZWYYASABKAsyGi50b2t1bHkuY29tbW9uLnYxLlN0YW1wUmVmUg'
    'hzdGFtcFJlZhItCgVpbWFnZRgCIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBWltYWdl'
    'EhQKBWVtb2ppGAMgASgJUgVlbW9qaRIaCghrZXl3b3JkcxgEIAMoCVIIa2V5d29yZHMSGgoIcG'
    'Vyc29uYWwYBSABKAhSCHBlcnNvbmFsEhwKCWZhdm9yaXRlZBgGIAEoCFIJZmF2b3JpdGVkEhYK'
    'BnVzYWJsZRgHIAEoCFIGdXNhYmxlEiUKDnBlbmRpbmdfcmV2aWV3GAggASgIUg1wZW5kaW5nUm'
    'V2aWV3EjkKCmNyZWF0ZWRfYXQYCSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglj'
    'cmVhdGVkQXQ=');

@$core.Deprecated('Use packViewerStateDescriptor instead')
const PackViewerState$json = {
  '1': 'PackViewerState',
  '2': [
    {'1': 'installed', '3': 1, '4': 1, '5': 8, '10': 'installed'},
    {'1': 'owned', '3': 2, '4': 1, '5': 8, '10': 'owned'},
    {'1': 'can_manage', '3': 3, '4': 1, '5': 8, '10': 'canManage'},
    {'1': 'usable', '3': 4, '4': 1, '5': 8, '10': 'usable'},
  ],
};

/// Descriptor for `PackViewerState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List packViewerStateDescriptor = $convert.base64Decode(
    'Cg9QYWNrVmlld2VyU3RhdGUSHAoJaW5zdGFsbGVkGAEgASgIUglpbnN0YWxsZWQSFAoFb3duZW'
    'QYAiABKAhSBW93bmVkEh0KCmNhbl9tYW5hZ2UYAyABKAhSCWNhbk1hbmFnZRIWCgZ1c2FibGUY'
    'BCABKAhSBnVzYWJsZQ==');

@$core.Deprecated('Use packSummaryDescriptor instead')
const PackSummary$json = {
  '1': 'PackSummary',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'short_id', '3': 2, '4': 1, '5': 9, '10': 'shortId'},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'cover',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'cover'
    },
    {
      '1': 'creator',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'creator'
    },
    {'1': 'official', '3': 6, '4': 1, '5': 8, '10': 'official'},
    {'1': 'price', '3': 7, '4': 1, '5': 5, '10': 'price'},
    {'1': 'stamp_count', '3': 8, '4': 1, '5': 5, '10': 'stampCount'},
    {'1': 'animated', '3': 9, '4': 1, '5': 8, '10': 'animated'},
    {'1': 'tags', '3': 10, '4': 3, '5': 9, '10': 'tags'},
    {
      '1': 'status',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.PackStatus',
      '10': 'status'
    },
    {'1': 'featured', '3': 12, '4': 1, '5': 8, '10': 'featured'},
    {'1': 'install_count', '3': 13, '4': 1, '5': 3, '10': 'installCount'},
    {'1': 'send_count', '3': 14, '4': 1, '5': 3, '10': 'sendCount'},
    {'1': 'like_count', '3': 15, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'comment_count', '3': 16, '4': 1, '5': 3, '10': 'commentCount'},
    {
      '1': 'published_at',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishedAt'
    },
    {
      '1': 'previews',
      '3': 18,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'previews'
    },
    {
      '1': 'viewer',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackViewerState',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `PackSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List packSummaryDescriptor = $convert.base64Decode(
    'CgtQYWNrU3VtbWFyeRIOCgJpZBgBIAEoCVICaWQSGQoIc2hvcnRfaWQYAiABKAlSB3Nob3J0SW'
    'QSEgoEbmFtZRgDIAEoCVIEbmFtZRItCgVjb3ZlchgEIAEoCzIXLnRva3VseS5jb21tb24udjEu'
    'SW1hZ2VSBWNvdmVyEjcKB2NyZWF0b3IYBSABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW'
    '1tYXJ5UgdjcmVhdG9yEhoKCG9mZmljaWFsGAYgASgIUghvZmZpY2lhbBIUCgVwcmljZRgHIAEo'
    'BVIFcHJpY2USHwoLc3RhbXBfY291bnQYCCABKAVSCnN0YW1wQ291bnQSGgoIYW5pbWF0ZWQYCS'
    'ABKAhSCGFuaW1hdGVkEhIKBHRhZ3MYCiADKAlSBHRhZ3MSMwoGc3RhdHVzGAsgASgOMhsudG9r'
    'dWx5LnN0YW1wLnYxLlBhY2tTdGF0dXNSBnN0YXR1cxIaCghmZWF0dXJlZBgMIAEoCFIIZmVhdH'
    'VyZWQSIwoNaW5zdGFsbF9jb3VudBgNIAEoA1IMaW5zdGFsbENvdW50Eh0KCnNlbmRfY291bnQY'
    'DiABKANSCXNlbmRDb3VudBIdCgpsaWtlX2NvdW50GA8gASgDUglsaWtlQ291bnQSIwoNY29tbW'
    'VudF9jb3VudBgQIAEoA1IMY29tbWVudENvdW50Ej0KDHB1Ymxpc2hlZF9hdBgRIAEoCzIaLmdv'
    'b2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSC3B1Ymxpc2hlZEF0EjYKCHByZXZpZXdzGBIgAygLMh'
    'oudG9rdWx5LmNvbW1vbi52MS5TdGFtcFJlZlIIcHJldmlld3MSOAoGdmlld2VyGBMgASgLMiAu'
    'dG9rdWx5LnN0YW1wLnYxLlBhY2tWaWV3ZXJTdGF0ZVIGdmlld2Vy');

@$core.Deprecated('Use packReviewDescriptor instead')
const PackReview$json = {
  '1': 'PackReview',
  '2': [
    {
      '1': 'submitted_at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'submittedAt'
    },
    {
      '1': 'reviewed_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reviewedAt'
    },
    {'1': 'note', '3': 3, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'pending_stamp_count',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'pendingStampCount'
    },
    {'1': 'needs_review', '3': 5, '4': 1, '5': 8, '10': 'needsReview'},
  ],
};

/// Descriptor for `PackReview`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List packReviewDescriptor = $convert.base64Decode(
    'CgpQYWNrUmV2aWV3Ej0KDHN1Ym1pdHRlZF9hdBgBIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW'
    '1lc3RhbXBSC3N1Ym1pdHRlZEF0EjsKC3Jldmlld2VkX2F0GAIgASgLMhouZ29vZ2xlLnByb3Rv'
    'YnVmLlRpbWVzdGFtcFIKcmV2aWV3ZWRBdBISCgRub3RlGAMgASgJUgRub3RlEi4KE3BlbmRpbm'
    'dfc3RhbXBfY291bnQYBCABKAVSEXBlbmRpbmdTdGFtcENvdW50EiEKDG5lZWRzX3JldmlldxgF'
    'IAEoCFILbmVlZHNSZXZpZXc=');

@$core.Deprecated('Use packDescriptor instead')
const Pack$json = {
  '1': 'Pack',
  '2': [
    {
      '1': 'summary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'summary'
    },
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'stamps',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamps'
    },
    {'1': 'cover_stamp_id', '3': 4, '4': 1, '5': 9, '10': 'coverStampId'},
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {
      '1': 'review',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackReview',
      '10': 'review'
    },
  ],
};

/// Descriptor for `Pack`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List packDescriptor = $convert.base64Decode(
    'CgRQYWNrEjYKB3N1bW1hcnkYASABKAsyHC50b2t1bHkuc3RhbXAudjEuUGFja1N1bW1hcnlSB3'
    'N1bW1hcnkSIAoLZGVzY3JpcHRpb24YAiABKAlSC2Rlc2NyaXB0aW9uEi4KBnN0YW1wcxgDIAMo'
    'CzIWLnRva3VseS5zdGFtcC52MS5TdGFtcFIGc3RhbXBzEiQKDmNvdmVyX3N0YW1wX2lkGAQgAS'
    'gJUgxjb3ZlclN0YW1wSWQSOQoKY3JlYXRlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5U'
    'aW1lc3RhbXBSCWNyZWF0ZWRBdBI5Cgp1cGRhdGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYn'
    'VmLlRpbWVzdGFtcFIJdXBkYXRlZEF0EjMKBnJldmlldxgHIAEoCzIbLnRva3VseS5zdGFtcC52'
    'MS5QYWNrUmV2aWV3UgZyZXZpZXc=');

@$core.Deprecated('Use tagListDescriptor instead')
const TagList$json = {
  '1': 'TagList',
  '2': [
    {'1': 'tags', '3': 1, '4': 3, '5': 9, '10': 'tags'},
  ],
};

/// Descriptor for `TagList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List tagListDescriptor =
    $convert.base64Decode('CgdUYWdMaXN0EhIKBHRhZ3MYASADKAlSBHRhZ3M=');

@$core.Deprecated('Use keywordListDescriptor instead')
const KeywordList$json = {
  '1': 'KeywordList',
  '2': [
    {'1': 'keywords', '3': 1, '4': 3, '5': 9, '10': 'keywords'},
  ],
};

/// Descriptor for `KeywordList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List keywordListDescriptor = $convert
    .base64Decode('CgtLZXl3b3JkTGlzdBIaCghrZXl3b3JkcxgBIAMoCVIIa2V5d29yZHM=');

@$core.Deprecated('Use tagCountDescriptor instead')
const TagCount$json = {
  '1': 'TagCount',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'pack_count', '3': 2, '4': 1, '5': 5, '10': 'packCount'},
  ],
};

/// Descriptor for `TagCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List tagCountDescriptor = $convert.base64Decode(
    'CghUYWdDb3VudBIQCgN0YWcYASABKAlSA3RhZxIdCgpwYWNrX2NvdW50GAIgASgFUglwYWNrQ2'
    '91bnQ=');

@$core.Deprecated('Use getStoreHomeRequestDescriptor instead')
const GetStoreHomeRequest$json = {
  '1': 'GetStoreHomeRequest',
};

/// Descriptor for `GetStoreHomeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStoreHomeRequestDescriptor =
    $convert.base64Decode('ChNHZXRTdG9yZUhvbWVSZXF1ZXN0');

@$core.Deprecated('Use getStoreHomeResponseDescriptor instead')
const GetStoreHomeResponse$json = {
  '1': 'GetStoreHomeResponse',
  '2': [
    {
      '1': 'featured',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'featured'
    },
    {
      '1': 'popular',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'popular'
    },
    {
      '1': 'newest',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'newest'
    },
    {
      '1': 'tags',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.TagCount',
      '10': 'tags'
    },
  ],
};

/// Descriptor for `GetStoreHomeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStoreHomeResponseDescriptor = $convert.base64Decode(
    'ChRHZXRTdG9yZUhvbWVSZXNwb25zZRI4CghmZWF0dXJlZBgBIAMoCzIcLnRva3VseS5zdGFtcC'
    '52MS5QYWNrU3VtbWFyeVIIZmVhdHVyZWQSNgoHcG9wdWxhchgCIAMoCzIcLnRva3VseS5zdGFt'
    'cC52MS5QYWNrU3VtbWFyeVIHcG9wdWxhchI0CgZuZXdlc3QYAyADKAsyHC50b2t1bHkuc3RhbX'
    'AudjEuUGFja1N1bW1hcnlSBm5ld2VzdBItCgR0YWdzGAQgAygLMhkudG9rdWx5LnN0YW1wLnYx'
    'LlRhZ0NvdW50UgR0YWdz');

@$core.Deprecated('Use listStorePacksRequestDescriptor instead')
const ListStorePacksRequest$json = {
  '1': 'ListStorePacksRequest',
  '2': [
    {
      '1': 'section',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.StoreSection',
      '10': 'section'
    },
    {'1': 'tag', '3': 2, '4': 1, '5': 9, '10': 'tag'},
    {
      '1': 'price',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.PriceFilter',
      '10': 'price'
    },
    {
      '1': 'page',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListStorePacksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStorePacksRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0U3RvcmVQYWNrc1JlcXVlc3QSNwoHc2VjdGlvbhgBIAEoDjIdLnRva3VseS5zdGFtcC'
    '52MS5TdG9yZVNlY3Rpb25SB3NlY3Rpb24SEAoDdGFnGAIgASgJUgN0YWcSMgoFcHJpY2UYAyAB'
    'KA4yHC50b2t1bHkuc3RhbXAudjEuUHJpY2VGaWx0ZXJSBXByaWNlEjEKBHBhZ2UYBCABKAsyHS'
    '50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listStorePacksResponseDescriptor instead')
const ListStorePacksResponse$json = {
  '1': 'ListStorePacksResponse',
  '2': [
    {
      '1': 'packs',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'packs'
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

/// Descriptor for `ListStorePacksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStorePacksResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0U3RvcmVQYWNrc1Jlc3BvbnNlEjIKBXBhY2tzGAEgAygLMhwudG9rdWx5LnN0YW1wLn'
    'YxLlBhY2tTdW1tYXJ5UgVwYWNrcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use searchPacksRequestDescriptor instead')
const SearchPacksRequest$json = {
  '1': 'SearchPacksRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'price',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.PriceFilter',
      '10': 'price'
    },
    {
      '1': 'page',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `SearchPacksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchPacksRequestDescriptor = $convert.base64Decode(
    'ChJTZWFyY2hQYWNrc1JlcXVlc3QSFAoFcXVlcnkYASABKAlSBXF1ZXJ5EjIKBXByaWNlGAIgAS'
    'gOMhwudG9rdWx5LnN0YW1wLnYxLlByaWNlRmlsdGVyUgVwcmljZRIxCgRwYWdlGAMgASgLMh0u'
    'dG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use searchPacksResponseDescriptor instead')
const SearchPacksResponse$json = {
  '1': 'SearchPacksResponse',
  '2': [
    {
      '1': 'packs',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'packs'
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

/// Descriptor for `SearchPacksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchPacksResponseDescriptor = $convert.base64Decode(
    'ChNTZWFyY2hQYWNrc1Jlc3BvbnNlEjIKBXBhY2tzGAEgAygLMhwudG9rdWx5LnN0YW1wLnYxLl'
    'BhY2tTdW1tYXJ5UgVwYWNrcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'SW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listPopularTagsRequestDescriptor instead')
const ListPopularTagsRequest$json = {
  '1': 'ListPopularTagsRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListPopularTagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPopularTagsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0UG9wdWxhclRhZ3NSZXF1ZXN0EhQKBWxpbWl0GAEgASgFUgVsaW1pdA==');

@$core.Deprecated('Use listPopularTagsResponseDescriptor instead')
const ListPopularTagsResponse$json = {
  '1': 'ListPopularTagsResponse',
  '2': [
    {
      '1': 'tags',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.TagCount',
      '10': 'tags'
    },
  ],
};

/// Descriptor for `ListPopularTagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPopularTagsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0UG9wdWxhclRhZ3NSZXNwb25zZRItCgR0YWdzGAEgAygLMhkudG9rdWx5LnN0YW1wLn'
        'YxLlRhZ0NvdW50UgR0YWdz');

@$core.Deprecated('Use listCreatorPacksRequestDescriptor instead')
const ListCreatorPacksRequest$json = {
  '1': 'ListCreatorPacksRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListCreatorPacksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCreatorPacksRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0Q3JlYXRvclBhY2tzUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSMQoEcG'
        'FnZRgCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listCreatorPacksResponseDescriptor instead')
const ListCreatorPacksResponse$json = {
  '1': 'ListCreatorPacksResponse',
  '2': [
    {
      '1': 'creator',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'creator'
    },
    {
      '1': 'packs',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'packs'
    },
    {
      '1': 'page',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListCreatorPacksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCreatorPacksResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0Q3JlYXRvclBhY2tzUmVzcG9uc2USNwoHY3JlYXRvchgBIAEoCzIdLnRva3VseS5jb2'
    '1tb24udjEuVXNlclN1bW1hcnlSB2NyZWF0b3ISMgoFcGFja3MYAiADKAsyHC50b2t1bHkuc3Rh'
    'bXAudjEuUGFja1N1bW1hcnlSBXBhY2tzEi4KBHBhZ2UYAyABKAsyGi50b2t1bHkuY29tbW9uLn'
    'YxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use getPackRequestDescriptor instead')
const GetPackRequest$json = {
  '1': 'GetPackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
  ],
};

/// Descriptor for `GetPackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPackRequestDescriptor = $convert
    .base64Decode('Cg5HZXRQYWNrUmVxdWVzdBIXCgdwYWNrX2lkGAEgASgJUgZwYWNrSWQ=');

@$core.Deprecated('Use getPackResponseDescriptor instead')
const GetPackResponse$json = {
  '1': 'GetPackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `GetPackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPackResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRQYWNrUmVzcG9uc2USKQoEcGFjaxgBIAEoCzIVLnRva3VseS5zdGFtcC52MS5QYWNrUg'
    'RwYWNr');

@$core.Deprecated('Use getStampRequestDescriptor instead')
const GetStampRequest$json = {
  '1': 'GetStampRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `GetStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStampRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRTdGFtcFJlcXVlc3QSGQoIc3RhbXBfaWQYASABKAlSB3N0YW1wSWQ=');

@$core.Deprecated('Use getStampResponseDescriptor instead')
const GetStampResponse$json = {
  '1': 'GetStampResponse',
  '2': [
    {
      '1': 'stamp',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamp'
    },
    {
      '1': 'pack',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'pack'
    },
    {'1': 'can_save', '3': 3, '4': 1, '5': 8, '10': 'canSave'},
  ],
};

/// Descriptor for `GetStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStampResponseDescriptor = $convert.base64Decode(
    'ChBHZXRTdGFtcFJlc3BvbnNlEiwKBXN0YW1wGAEgASgLMhYudG9rdWx5LnN0YW1wLnYxLlN0YW'
    '1wUgVzdGFtcBIwCgRwYWNrGAIgASgLMhwudG9rdWx5LnN0YW1wLnYxLlBhY2tTdW1tYXJ5UgRw'
    'YWNrEhkKCGNhbl9zYXZlGAMgASgIUgdjYW5TYXZl');

@$core.Deprecated('Use cutOutSubjectRequestDescriptor instead')
const CutOutSubjectRequest$json = {
  '1': 'CutOutSubjectRequest',
  '2': [
    {'1': 'image', '3': 1, '4': 1, '5': 12, '8': {}, '10': 'image'},
  ],
};

/// Descriptor for `CutOutSubjectRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cutOutSubjectRequestDescriptor = $convert.base64Decode(
    'ChRDdXRPdXRTdWJqZWN0UmVxdWVzdBJXCgVpbWFnZRgBIAEoDEJBukgJegcQARiAkvQBgrUYDU'
    'lNQUdFX0lOVkFMSUSKtRggCg1ieXRlcy5tYXhfbGVuEg9JTUFHRV9UT09fTEFSR0VSBWltYWdl');

@$core.Deprecated('Use cutOutSubjectResponseDescriptor instead')
const CutOutSubjectResponse$json = {
  '1': 'CutOutSubjectResponse',
  '2': [
    {'1': 'mask', '3': 1, '4': 1, '5': 12, '10': 'mask'},
  ],
};

/// Descriptor for `CutOutSubjectResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cutOutSubjectResponseDescriptor =
    $convert.base64Decode(
        'ChVDdXRPdXRTdWJqZWN0UmVzcG9uc2USEgoEbWFzaxgBIAEoDFIEbWFzaw==');

@$core.Deprecated('Use getLibraryRequestDescriptor instead')
const GetLibraryRequest$json = {
  '1': 'GetLibraryRequest',
};

/// Descriptor for `GetLibraryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLibraryRequestDescriptor =
    $convert.base64Decode('ChFHZXRMaWJyYXJ5UmVxdWVzdA==');

@$core.Deprecated('Use getLibraryResponseDescriptor instead')
const GetLibraryResponse$json = {
  '1': 'GetLibraryResponse',
  '2': [
    {
      '1': 'installed',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'installed'
    },
    {
      '1': 'recents',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'recents'
    },
    {
      '1': 'favorites',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'favorites'
    },
    {
      '1': 'personal',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'personal'
    },
    {'1': 'more_installed', '3': 5, '4': 1, '5': 8, '10': 'moreInstalled'},
    {'1': 'more_favorites', '3': 6, '4': 1, '5': 8, '10': 'moreFavorites'},
    {'1': 'more_personal', '3': 7, '4': 1, '5': 8, '10': 'morePersonal'},
  ],
};

/// Descriptor for `GetLibraryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLibraryResponseDescriptor = $convert.base64Decode(
    'ChJHZXRMaWJyYXJ5UmVzcG9uc2USOgoJaW5zdGFsbGVkGAEgAygLMhwudG9rdWx5LnN0YW1wLn'
    'YxLlBhY2tTdW1tYXJ5UglpbnN0YWxsZWQSMAoHcmVjZW50cxgCIAMoCzIWLnRva3VseS5zdGFt'
    'cC52MS5TdGFtcFIHcmVjZW50cxI0CglmYXZvcml0ZXMYAyADKAsyFi50b2t1bHkuc3RhbXAudj'
    'EuU3RhbXBSCWZhdm9yaXRlcxIyCghwZXJzb25hbBgEIAMoCzIWLnRva3VseS5zdGFtcC52MS5T'
    'dGFtcFIIcGVyc29uYWwSJQoObW9yZV9pbnN0YWxsZWQYBSABKAhSDW1vcmVJbnN0YWxsZWQSJQ'
    'oObW9yZV9mYXZvcml0ZXMYBiABKAhSDW1vcmVGYXZvcml0ZXMSIwoNbW9yZV9wZXJzb25hbBgH'
    'IAEoCFIMbW9yZVBlcnNvbmFs');

@$core.Deprecated('Use listInstalledPacksRequestDescriptor instead')
const ListInstalledPacksRequest$json = {
  '1': 'ListInstalledPacksRequest',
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

/// Descriptor for `ListInstalledPacksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInstalledPacksRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0SW5zdGFsbGVkUGFja3NSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listInstalledPacksResponseDescriptor instead')
const ListInstalledPacksResponse$json = {
  '1': 'ListInstalledPacksResponse',
  '2': [
    {
      '1': 'packs',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'packs'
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

/// Descriptor for `ListInstalledPacksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInstalledPacksResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0SW5zdGFsbGVkUGFja3NSZXNwb25zZRIyCgVwYWNrcxgBIAMoCzIcLnRva3VseS5zdG'
        'FtcC52MS5QYWNrU3VtbWFyeVIFcGFja3MSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
        'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use installPackRequestDescriptor instead')
const InstallPackRequest$json = {
  '1': 'InstallPackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
  ],
};

/// Descriptor for `InstallPackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List installPackRequestDescriptor =
    $convert.base64Decode(
        'ChJJbnN0YWxsUGFja1JlcXVlc3QSFwoHcGFja19pZBgBIAEoCVIGcGFja0lk');

@$core.Deprecated('Use installPackResponseDescriptor instead')
const InstallPackResponse$json = {
  '1': 'InstallPackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `InstallPackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List installPackResponseDescriptor = $convert.base64Decode(
    'ChNJbnN0YWxsUGFja1Jlc3BvbnNlEjAKBHBhY2sYASABKAsyHC50b2t1bHkuc3RhbXAudjEuUG'
    'Fja1N1bW1hcnlSBHBhY2s=');

@$core.Deprecated('Use uninstallPackRequestDescriptor instead')
const UninstallPackRequest$json = {
  '1': 'UninstallPackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
  ],
};

/// Descriptor for `UninstallPackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List uninstallPackRequestDescriptor =
    $convert.base64Decode(
        'ChRVbmluc3RhbGxQYWNrUmVxdWVzdBIXCgdwYWNrX2lkGAEgASgJUgZwYWNrSWQ=');

@$core.Deprecated('Use uninstallPackResponseDescriptor instead')
const UninstallPackResponse$json = {
  '1': 'UninstallPackResponse',
};

/// Descriptor for `UninstallPackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List uninstallPackResponseDescriptor =
    $convert.base64Decode('ChVVbmluc3RhbGxQYWNrUmVzcG9uc2U=');

@$core.Deprecated('Use reorderInstalledPacksRequestDescriptor instead')
const ReorderInstalledPacksRequest$json = {
  '1': 'ReorderInstalledPacksRequest',
  '2': [
    {'1': 'pack_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'packIds'},
  ],
};

/// Descriptor for `ReorderInstalledPacksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderInstalledPacksRequestDescriptor =
    $convert.base64Decode(
        'ChxSZW9yZGVySW5zdGFsbGVkUGFja3NSZXF1ZXN0EjYKCHBhY2tfaWRzGAEgAygJQhu6SAaSAQ'
        'MQrAKCtRgOT1JERVJfTUlTTUFUQ0hSB3BhY2tJZHM=');

@$core.Deprecated('Use reorderInstalledPacksResponseDescriptor instead')
const ReorderInstalledPacksResponse$json = {
  '1': 'ReorderInstalledPacksResponse',
};

/// Descriptor for `ReorderInstalledPacksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderInstalledPacksResponseDescriptor =
    $convert.base64Decode('Ch1SZW9yZGVySW5zdGFsbGVkUGFja3NSZXNwb25zZQ==');

@$core.Deprecated('Use purchasePackRequestDescriptor instead')
const PurchasePackRequest$json = {
  '1': 'PurchasePackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
    {'1': 'expected_price', '3': 2, '4': 1, '5': 5, '10': 'expectedPrice'},
  ],
};

/// Descriptor for `PurchasePackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List purchasePackRequestDescriptor = $convert.base64Decode(
    'ChNQdXJjaGFzZVBhY2tSZXF1ZXN0EhcKB3BhY2tfaWQYASABKAlSBnBhY2tJZBIlCg5leHBlY3'
    'RlZF9wcmljZRgCIAEoBVINZXhwZWN0ZWRQcmljZQ==');

@$core.Deprecated('Use purchasePackResponseDescriptor instead')
const PurchasePackResponse$json = {
  '1': 'PurchasePackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'pack'
    },
    {'1': 'charged', '3': 2, '4': 1, '5': 5, '10': 'charged'},
  ],
};

/// Descriptor for `PurchasePackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List purchasePackResponseDescriptor = $convert.base64Decode(
    'ChRQdXJjaGFzZVBhY2tSZXNwb25zZRIwCgRwYWNrGAEgASgLMhwudG9rdWx5LnN0YW1wLnYxLl'
    'BhY2tTdW1tYXJ5UgRwYWNrEhgKB2NoYXJnZWQYAiABKAVSB2NoYXJnZWQ=');

@$core.Deprecated('Use listPurchasedPacksRequestDescriptor instead')
const ListPurchasedPacksRequest$json = {
  '1': 'ListPurchasedPacksRequest',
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

/// Descriptor for `ListPurchasedPacksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPurchasedPacksRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0UHVyY2hhc2VkUGFja3NSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listPurchasedPacksResponseDescriptor instead')
const ListPurchasedPacksResponse$json = {
  '1': 'ListPurchasedPacksResponse',
  '2': [
    {
      '1': 'packs',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'packs'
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

/// Descriptor for `ListPurchasedPacksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPurchasedPacksResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0UHVyY2hhc2VkUGFja3NSZXNwb25zZRIyCgVwYWNrcxgBIAMoCzIcLnRva3VseS5zdG'
        'FtcC52MS5QYWNrU3VtbWFyeVIFcGFja3MSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
        'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listFavoriteStampsRequestDescriptor instead')
const ListFavoriteStampsRequest$json = {
  '1': 'ListFavoriteStampsRequest',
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

/// Descriptor for `ListFavoriteStampsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFavoriteStampsRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0RmF2b3JpdGVTdGFtcHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listFavoriteStampsResponseDescriptor instead')
const ListFavoriteStampsResponse$json = {
  '1': 'ListFavoriteStampsResponse',
  '2': [
    {
      '1': 'stamps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamps'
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

/// Descriptor for `ListFavoriteStampsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFavoriteStampsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0RmF2b3JpdGVTdGFtcHNSZXNwb25zZRIuCgZzdGFtcHMYASADKAsyFi50b2t1bHkuc3'
        'RhbXAudjEuU3RhbXBSBnN0YW1wcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
        'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use favoriteStampRequestDescriptor instead')
const FavoriteStampRequest$json = {
  '1': 'FavoriteStampRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `FavoriteStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List favoriteStampRequestDescriptor =
    $convert.base64Decode(
        'ChRGYXZvcml0ZVN0YW1wUmVxdWVzdBIZCghzdGFtcF9pZBgBIAEoCVIHc3RhbXBJZA==');

@$core.Deprecated('Use favoriteStampResponseDescriptor instead')
const FavoriteStampResponse$json = {
  '1': 'FavoriteStampResponse',
};

/// Descriptor for `FavoriteStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List favoriteStampResponseDescriptor =
    $convert.base64Decode('ChVGYXZvcml0ZVN0YW1wUmVzcG9uc2U=');

@$core.Deprecated('Use unfavoriteStampRequestDescriptor instead')
const UnfavoriteStampRequest$json = {
  '1': 'UnfavoriteStampRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `UnfavoriteStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfavoriteStampRequestDescriptor =
    $convert.base64Decode(
        'ChZVbmZhdm9yaXRlU3RhbXBSZXF1ZXN0EhkKCHN0YW1wX2lkGAEgASgJUgdzdGFtcElk');

@$core.Deprecated('Use unfavoriteStampResponseDescriptor instead')
const UnfavoriteStampResponse$json = {
  '1': 'UnfavoriteStampResponse',
};

/// Descriptor for `UnfavoriteStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfavoriteStampResponseDescriptor =
    $convert.base64Decode('ChdVbmZhdm9yaXRlU3RhbXBSZXNwb25zZQ==');

@$core.Deprecated('Use listRecentStampsRequestDescriptor instead')
const ListRecentStampsRequest$json = {
  '1': 'ListRecentStampsRequest',
  '2': [
    {
      '1': 'order',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.RecentOrder',
      '10': 'order'
    },
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListRecentStampsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRecentStampsRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0UmVjZW50U3RhbXBzUmVxdWVzdBIyCgVvcmRlchgBIAEoDjIcLnRva3VseS5zdGFtcC'
        '52MS5SZWNlbnRPcmRlclIFb3JkZXISFAoFbGltaXQYAiABKAVSBWxpbWl0');

@$core.Deprecated('Use listRecentStampsResponseDescriptor instead')
const ListRecentStampsResponse$json = {
  '1': 'ListRecentStampsResponse',
  '2': [
    {
      '1': 'stamps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamps'
    },
  ],
};

/// Descriptor for `ListRecentStampsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRecentStampsResponseDescriptor =
    $convert.base64Decode(
        'ChhMaXN0UmVjZW50U3RhbXBzUmVzcG9uc2USLgoGc3RhbXBzGAEgAygLMhYudG9rdWx5LnN0YW'
        '1wLnYxLlN0YW1wUgZzdGFtcHM=');

@$core.Deprecated('Use clearRecentStampsRequestDescriptor instead')
const ClearRecentStampsRequest$json = {
  '1': 'ClearRecentStampsRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `ClearRecentStampsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearRecentStampsRequestDescriptor =
    $convert.base64Decode(
        'ChhDbGVhclJlY2VudFN0YW1wc1JlcXVlc3QSGQoIc3RhbXBfaWQYASABKAlSB3N0YW1wSWQ=');

@$core.Deprecated('Use clearRecentStampsResponseDescriptor instead')
const ClearRecentStampsResponse$json = {
  '1': 'ClearRecentStampsResponse',
};

/// Descriptor for `ClearRecentStampsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearRecentStampsResponseDescriptor =
    $convert.base64Decode('ChlDbGVhclJlY2VudFN0YW1wc1Jlc3BvbnNl');

@$core.Deprecated('Use saveStampRequestDescriptor instead')
const SaveStampRequest$json = {
  '1': 'SaveStampRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `SaveStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveStampRequestDescriptor = $convert.base64Decode(
    'ChBTYXZlU3RhbXBSZXF1ZXN0EhkKCHN0YW1wX2lkGAEgASgJUgdzdGFtcElk');

@$core.Deprecated('Use saveStampResponseDescriptor instead')
const SaveStampResponse$json = {
  '1': 'SaveStampResponse',
  '2': [
    {
      '1': 'outcome',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.SaveOutcome',
      '10': 'outcome'
    },
    {
      '1': 'stamp',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamp'
    },
    {
      '1': 'pack',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `SaveStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveStampResponseDescriptor = $convert.base64Decode(
    'ChFTYXZlU3RhbXBSZXNwb25zZRI2CgdvdXRjb21lGAEgASgOMhwudG9rdWx5LnN0YW1wLnYxLl'
    'NhdmVPdXRjb21lUgdvdXRjb21lEiwKBXN0YW1wGAIgASgLMhYudG9rdWx5LnN0YW1wLnYxLlN0'
    'YW1wUgVzdGFtcBIwCgRwYWNrGAMgASgLMhwudG9rdWx5LnN0YW1wLnYxLlBhY2tTdW1tYXJ5Ug'
    'RwYWNr');

@$core.Deprecated('Use createPersonalStampRequestDescriptor instead')
const CreatePersonalStampRequest$json = {
  '1': 'CreatePersonalStampRequest',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'keywords', '3': 4, '4': 3, '5': 9, '10': 'keywords'},
  ],
};

/// Descriptor for `CreatePersonalStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPersonalStampRequestDescriptor =
    $convert.base64Decode(
        'ChpDcmVhdGVQZXJzb25hbFN0YW1wUmVxdWVzdBIZCghhc3NldF9pZBgBIAEoCVIHYXNzZXRJZB'
        'ISCgRuYW1lGAIgASgJUgRuYW1lEhQKBWVtb2ppGAMgASgJUgVlbW9qaRIaCghrZXl3b3JkcxgE'
        'IAMoCVIIa2V5d29yZHM=');

@$core.Deprecated('Use createPersonalStampResponseDescriptor instead')
const CreatePersonalStampResponse$json = {
  '1': 'CreatePersonalStampResponse',
  '2': [
    {
      '1': 'stamp',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamp'
    },
  ],
};

/// Descriptor for `CreatePersonalStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPersonalStampResponseDescriptor =
    $convert.base64Decode(
        'ChtDcmVhdGVQZXJzb25hbFN0YW1wUmVzcG9uc2USLAoFc3RhbXAYASABKAsyFi50b2t1bHkuc3'
        'RhbXAudjEuU3RhbXBSBXN0YW1w');

@$core.Deprecated('Use listPersonalStampsRequestDescriptor instead')
const ListPersonalStampsRequest$json = {
  '1': 'ListPersonalStampsRequest',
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

/// Descriptor for `ListPersonalStampsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPersonalStampsRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0UGVyc29uYWxTdGFtcHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listPersonalStampsResponseDescriptor instead')
const ListPersonalStampsResponse$json = {
  '1': 'ListPersonalStampsResponse',
  '2': [
    {
      '1': 'stamps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamps'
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

/// Descriptor for `ListPersonalStampsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPersonalStampsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0UGVyc29uYWxTdGFtcHNSZXNwb25zZRIuCgZzdGFtcHMYASADKAsyFi50b2t1bHkuc3'
        'RhbXAudjEuU3RhbXBSBnN0YW1wcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
        'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use updatePersonalStampRequestDescriptor instead')
const UpdatePersonalStampRequest$json = {
  '1': 'UpdatePersonalStampRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'emoji', '17': true},
    {
      '1': 'keywords',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.KeywordList',
      '10': 'keywords'
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_emoji'},
  ],
};

/// Descriptor for `UpdatePersonalStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePersonalStampRequestDescriptor = $convert.base64Decode(
    'ChpVcGRhdGVQZXJzb25hbFN0YW1wUmVxdWVzdBIZCghzdGFtcF9pZBgBIAEoCVIHc3RhbXBJZB'
    'IXCgRuYW1lGAIgASgJSABSBG5hbWWIAQESGQoFZW1vamkYAyABKAlIAVIFZW1vammIAQESOAoI'
    'a2V5d29yZHMYBCABKAsyHC50b2t1bHkuc3RhbXAudjEuS2V5d29yZExpc3RSCGtleXdvcmRzQg'
    'cKBV9uYW1lQggKBl9lbW9qaQ==');

@$core.Deprecated('Use updatePersonalStampResponseDescriptor instead')
const UpdatePersonalStampResponse$json = {
  '1': 'UpdatePersonalStampResponse',
  '2': [
    {
      '1': 'stamp',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamp'
    },
  ],
};

/// Descriptor for `UpdatePersonalStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePersonalStampResponseDescriptor =
    $convert.base64Decode(
        'ChtVcGRhdGVQZXJzb25hbFN0YW1wUmVzcG9uc2USLAoFc3RhbXAYASABKAsyFi50b2t1bHkuc3'
        'RhbXAudjEuU3RhbXBSBXN0YW1w');

@$core.Deprecated('Use deletePersonalStampRequestDescriptor instead')
const DeletePersonalStampRequest$json = {
  '1': 'DeletePersonalStampRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `DeletePersonalStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePersonalStampRequestDescriptor =
    $convert.base64Decode(
        'ChpEZWxldGVQZXJzb25hbFN0YW1wUmVxdWVzdBIZCghzdGFtcF9pZBgBIAEoCVIHc3RhbXBJZA'
        '==');

@$core.Deprecated('Use deletePersonalStampResponseDescriptor instead')
const DeletePersonalStampResponse$json = {
  '1': 'DeletePersonalStampResponse',
};

/// Descriptor for `DeletePersonalStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePersonalStampResponseDescriptor =
    $convert.base64Decode('ChtEZWxldGVQZXJzb25hbFN0YW1wUmVzcG9uc2U=');

@$core.Deprecated('Use reorderPersonalStampsRequestDescriptor instead')
const ReorderPersonalStampsRequest$json = {
  '1': 'ReorderPersonalStampsRequest',
  '2': [
    {'1': 'stamp_ids', '3': 1, '4': 3, '5': 9, '10': 'stampIds'},
  ],
};

/// Descriptor for `ReorderPersonalStampsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderPersonalStampsRequestDescriptor =
    $convert.base64Decode(
        'ChxSZW9yZGVyUGVyc29uYWxTdGFtcHNSZXF1ZXN0EhsKCXN0YW1wX2lkcxgBIAMoCVIIc3RhbX'
        'BJZHM=');

@$core.Deprecated('Use reorderPersonalStampsResponseDescriptor instead')
const ReorderPersonalStampsResponse$json = {
  '1': 'ReorderPersonalStampsResponse',
};

/// Descriptor for `ReorderPersonalStampsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderPersonalStampsResponseDescriptor =
    $convert.base64Decode('Ch1SZW9yZGVyUGVyc29uYWxTdGFtcHNSZXNwb25zZQ==');

@$core.Deprecated('Use searchLibraryStampsRequestDescriptor instead')
const SearchLibraryStampsRequest$json = {
  '1': 'SearchLibraryStampsRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `SearchLibraryStampsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchLibraryStampsRequestDescriptor =
    $convert.base64Decode(
        'ChpTZWFyY2hMaWJyYXJ5U3RhbXBzUmVxdWVzdBIUCgVxdWVyeRgBIAEoCVIFcXVlcnkSFAoFbG'
        'ltaXQYAiABKAVSBWxpbWl0');

@$core.Deprecated('Use searchLibraryStampsResponseDescriptor instead')
const SearchLibraryStampsResponse$json = {
  '1': 'SearchLibraryStampsResponse',
  '2': [
    {
      '1': 'stamps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamps'
    },
  ],
};

/// Descriptor for `SearchLibraryStampsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchLibraryStampsResponseDescriptor =
    $convert.base64Decode(
        'ChtTZWFyY2hMaWJyYXJ5U3RhbXBzUmVzcG9uc2USLgoGc3RhbXBzGAEgAygLMhYudG9rdWx5Ln'
        'N0YW1wLnYxLlN0YW1wUgZzdGFtcHM=');

@$core.Deprecated('Use usageEntryDescriptor instead')
const UsageEntry$json = {
  '1': 'UsageEntry',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'stamp',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamp'
    },
    {
      '1': 'context',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.UsageContext',
      '10': 'context'
    },
    {
      '1': 'sent_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'sentAt'
    },
  ],
};

/// Descriptor for `UsageEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List usageEntryDescriptor = $convert.base64Decode(
    'CgpVc2FnZUVudHJ5Eg4KAmlkGAEgASgJUgJpZBIsCgVzdGFtcBgCIAEoCzIWLnRva3VseS5zdG'
    'FtcC52MS5TdGFtcFIFc3RhbXASNwoHY29udGV4dBgDIAEoDjIdLnRva3VseS5zdGFtcC52MS5V'
    'c2FnZUNvbnRleHRSB2NvbnRleHQSMwoHc2VudF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi'
    '5UaW1lc3RhbXBSBnNlbnRBdA==');

@$core.Deprecated('Use listUsageLogRequestDescriptor instead')
const ListUsageLogRequest$json = {
  '1': 'ListUsageLogRequest',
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

/// Descriptor for `ListUsageLogRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUsageLogRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0VXNhZ2VMb2dSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLl'
    'BhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listUsageLogResponseDescriptor instead')
const ListUsageLogResponse$json = {
  '1': 'ListUsageLogResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.UsageEntry',
      '10': 'entries'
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

/// Descriptor for `ListUsageLogResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUsageLogResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0VXNhZ2VMb2dSZXNwb25zZRI1CgdlbnRyaWVzGAEgAygLMhsudG9rdWx5LnN0YW1wLn'
    'YxLlVzYWdlRW50cnlSB2VudHJpZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEu'
    'UGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use creatorProfileDescriptor instead')
const CreatorProfile$json = {
  '1': 'CreatorProfile',
  '2': [
    {'1': 'trusted', '3': 1, '4': 1, '5': 8, '10': 'trusted'},
    {'1': 'pack_count', '3': 2, '4': 1, '5': 5, '10': 'packCount'},
    {
      '1': 'published_pack_count',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'publishedPackCount'
    },
    {'1': 'install_count', '3': 4, '4': 1, '5': 3, '10': 'installCount'},
    {'1': 'send_count', '3': 5, '4': 1, '5': 3, '10': 'sendCount'},
    {'1': 'sale_count', '3': 6, '4': 1, '5': 3, '10': 'saleCount'},
    {'1': 'earnings', '3': 7, '4': 1, '5': 3, '10': 'earnings'},
    {'1': 'fee_percent', '3': 8, '4': 1, '5': 5, '10': 'feePercent'},
    {'1': 'max_packs', '3': 9, '4': 1, '5': 5, '10': 'maxPacks'},
    {
      '1': 'max_stamps_per_pack',
      '3': 10,
      '4': 1,
      '5': 5,
      '10': 'maxStampsPerPack'
    },
    {'1': 'min_price', '3': 11, '4': 1, '5': 5, '10': 'minPrice'},
    {'1': 'max_price', '3': 12, '4': 1, '5': 5, '10': 'maxPrice'},
  ],
};

/// Descriptor for `CreatorProfile`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List creatorProfileDescriptor = $convert.base64Decode(
    'Cg5DcmVhdG9yUHJvZmlsZRIYCgd0cnVzdGVkGAEgASgIUgd0cnVzdGVkEh0KCnBhY2tfY291bn'
    'QYAiABKAVSCXBhY2tDb3VudBIwChRwdWJsaXNoZWRfcGFja19jb3VudBgDIAEoBVIScHVibGlz'
    'aGVkUGFja0NvdW50EiMKDWluc3RhbGxfY291bnQYBCABKANSDGluc3RhbGxDb3VudBIdCgpzZW'
    '5kX2NvdW50GAUgASgDUglzZW5kQ291bnQSHQoKc2FsZV9jb3VudBgGIAEoA1IJc2FsZUNvdW50'
    'EhoKCGVhcm5pbmdzGAcgASgDUghlYXJuaW5ncxIfCgtmZWVfcGVyY2VudBgIIAEoBVIKZmVlUG'
    'VyY2VudBIbCgltYXhfcGFja3MYCSABKAVSCG1heFBhY2tzEi0KE21heF9zdGFtcHNfcGVyX3Bh'
    'Y2sYCiABKAVSEG1heFN0YW1wc1BlclBhY2sSGwoJbWluX3ByaWNlGAsgASgFUghtaW5QcmljZR'
    'IbCgltYXhfcHJpY2UYDCABKAVSCG1heFByaWNl');

@$core.Deprecated('Use getCreatorProfileRequestDescriptor instead')
const GetCreatorProfileRequest$json = {
  '1': 'GetCreatorProfileRequest',
};

/// Descriptor for `GetCreatorProfileRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCreatorProfileRequestDescriptor =
    $convert.base64Decode('ChhHZXRDcmVhdG9yUHJvZmlsZVJlcXVlc3Q=');

@$core.Deprecated('Use getCreatorProfileResponseDescriptor instead')
const GetCreatorProfileResponse$json = {
  '1': 'GetCreatorProfileResponse',
  '2': [
    {
      '1': 'profile',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.CreatorProfile',
      '10': 'profile'
    },
  ],
};

/// Descriptor for `GetCreatorProfileResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCreatorProfileResponseDescriptor =
    $convert.base64Decode(
        'ChlHZXRDcmVhdG9yUHJvZmlsZVJlc3BvbnNlEjkKB3Byb2ZpbGUYASABKAsyHy50b2t1bHkuc3'
        'RhbXAudjEuQ3JlYXRvclByb2ZpbGVSB3Byb2ZpbGU=');

@$core.Deprecated('Use listMyPacksRequestDescriptor instead')
const ListMyPacksRequest$json = {
  '1': 'ListMyPacksRequest',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.PackStatus',
      '10': 'status'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'official', '3': 3, '4': 1, '5': 8, '10': 'official'},
  ],
};

/// Descriptor for `ListMyPacksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyPacksRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0TXlQYWNrc1JlcXVlc3QSMwoGc3RhdHVzGAEgASgOMhsudG9rdWx5LnN0YW1wLnYxLl'
    'BhY2tTdGF0dXNSBnN0YXR1cxIxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'UmVxdWVzdFIEcGFnZRIaCghvZmZpY2lhbBgDIAEoCFIIb2ZmaWNpYWw=');

@$core.Deprecated('Use listMyPacksResponseDescriptor instead')
const ListMyPacksResponse$json = {
  '1': 'ListMyPacksResponse',
  '2': [
    {
      '1': 'packs',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'packs'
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

/// Descriptor for `ListMyPacksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyPacksResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0TXlQYWNrc1Jlc3BvbnNlEjIKBXBhY2tzGAEgAygLMhwudG9rdWx5LnN0YW1wLnYxLl'
    'BhY2tTdW1tYXJ5UgVwYWNrcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'SW5mb1IEcGFnZQ==');

@$core.Deprecated('Use createPackRequestDescriptor instead')
const CreatePackRequest$json = {
  '1': 'CreatePackRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'tags', '3': 3, '4': 3, '5': 9, '10': 'tags'},
    {'1': 'price', '3': 4, '4': 1, '5': 5, '10': 'price'},
    {'1': 'official', '3': 5, '4': 1, '5': 8, '10': 'official'},
  ],
};

/// Descriptor for `CreatePackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPackRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVQYWNrUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEiAKC2Rlc2NyaXB0aW9uGA'
    'IgASgJUgtkZXNjcmlwdGlvbhISCgR0YWdzGAMgAygJUgR0YWdzEhQKBXByaWNlGAQgASgFUgVw'
    'cmljZRIaCghvZmZpY2lhbBgFIAEoCFIIb2ZmaWNpYWw=');

@$core.Deprecated('Use createPackResponseDescriptor instead')
const CreatePackResponse$json = {
  '1': 'CreatePackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `CreatePackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPackResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVQYWNrUmVzcG9uc2USKQoEcGFjaxgBIAEoCzIVLnRva3VseS5zdGFtcC52MS5QYW'
    'NrUgRwYWNr');

@$core.Deprecated('Use updatePackRequestDescriptor instead')
const UpdatePackRequest$json = {
  '1': 'UpdatePackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'description',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'description',
      '17': true
    },
    {
      '1': 'tags',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.TagList',
      '10': 'tags'
    },
    {'1': 'price', '3': 5, '4': 1, '5': 5, '9': 2, '10': 'price', '17': true},
    {
      '1': 'cover_stamp_id',
      '3': 6,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'coverStampId',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_description'},
    {'1': '_price'},
    {'1': '_cover_stamp_id'},
  ],
};

/// Descriptor for `UpdatePackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePackRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVQYWNrUmVxdWVzdBIXCgdwYWNrX2lkGAEgASgJUgZwYWNrSWQSFwoEbmFtZRgCIA'
    'EoCUgAUgRuYW1liAEBEiUKC2Rlc2NyaXB0aW9uGAMgASgJSAFSC2Rlc2NyaXB0aW9uiAEBEiwK'
    'BHRhZ3MYBCABKAsyGC50b2t1bHkuc3RhbXAudjEuVGFnTGlzdFIEdGFncxIZCgVwcmljZRgFIA'
    'EoBUgCUgVwcmljZYgBARIpCg5jb3Zlcl9zdGFtcF9pZBgGIAEoCUgDUgxjb3ZlclN0YW1wSWSI'
    'AQFCBwoFX25hbWVCDgoMX2Rlc2NyaXB0aW9uQggKBl9wcmljZUIRCg9fY292ZXJfc3RhbXBfaW'
    'Q=');

@$core.Deprecated('Use updatePackResponseDescriptor instead')
const UpdatePackResponse$json = {
  '1': 'UpdatePackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `UpdatePackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePackResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVQYWNrUmVzcG9uc2USKQoEcGFjaxgBIAEoCzIVLnRva3VseS5zdGFtcC52MS5QYW'
    'NrUgRwYWNr');

@$core.Deprecated('Use deletePackRequestDescriptor instead')
const DeletePackRequest$json = {
  '1': 'DeletePackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
  ],
};

/// Descriptor for `DeletePackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePackRequestDescriptor = $convert.base64Decode(
    'ChFEZWxldGVQYWNrUmVxdWVzdBIXCgdwYWNrX2lkGAEgASgJUgZwYWNrSWQ=');

@$core.Deprecated('Use deletePackResponseDescriptor instead')
const DeletePackResponse$json = {
  '1': 'DeletePackResponse',
};

/// Descriptor for `DeletePackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePackResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVQYWNrUmVzcG9uc2U=');

@$core.Deprecated('Use newStampDescriptor instead')
const NewStamp$json = {
  '1': 'NewStamp',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'keywords', '3': 4, '4': 3, '5': 9, '10': 'keywords'},
  ],
};

/// Descriptor for `NewStamp`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List newStampDescriptor = $convert.base64Decode(
    'CghOZXdTdGFtcBIZCghhc3NldF9pZBgBIAEoCVIHYXNzZXRJZBISCgRuYW1lGAIgASgJUgRuYW'
    '1lEhQKBWVtb2ppGAMgASgJUgVlbW9qaRIaCghrZXl3b3JkcxgEIAMoCVIIa2V5d29yZHM=');

@$core.Deprecated('Use addStampsRequestDescriptor instead')
const AddStampsRequest$json = {
  '1': 'AddStampsRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
    {
      '1': 'stamps',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.NewStamp',
      '8': {},
      '10': 'stamps'
    },
  ],
};

/// Descriptor for `AddStampsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addStampsRequestDescriptor = $convert.base64Decode(
    'ChBBZGRTdGFtcHNSZXF1ZXN0EhcKB3BhY2tfaWQYASABKAlSBnBhY2tJZBJ5CgZzdGFtcHMYAi'
    'ADKAsyGS50b2t1bHkuc3RhbXAudjEuTmV3U3RhbXBCRrpIB5IBBAgBEB6CtRgPU1RBTVBTX1JF'
    'UVVJUkVEirUYJQoScmVwZWF0ZWQubWF4X2l0ZW1zEg9UT09fTUFOWV9TVEFNUFNSBnN0YW1wcw'
    '==');

@$core.Deprecated('Use addStampsResponseDescriptor instead')
const AddStampsResponse$json = {
  '1': 'AddStampsResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `AddStampsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addStampsResponseDescriptor = $convert.base64Decode(
    'ChFBZGRTdGFtcHNSZXNwb25zZRIpCgRwYWNrGAEgASgLMhUudG9rdWx5LnN0YW1wLnYxLlBhY2'
    'tSBHBhY2s=');

@$core.Deprecated('Use updateStampRequestDescriptor instead')
const UpdateStampRequest$json = {
  '1': 'UpdateStampRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'emoji', '17': true},
    {
      '1': 'keywords',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.KeywordList',
      '10': 'keywords'
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_emoji'},
  ],
};

/// Descriptor for `UpdateStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateStampRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVTdGFtcFJlcXVlc3QSGQoIc3RhbXBfaWQYASABKAlSB3N0YW1wSWQSFwoEbmFtZR'
    'gCIAEoCUgAUgRuYW1liAEBEhkKBWVtb2ppGAMgASgJSAFSBWVtb2ppiAEBEjgKCGtleXdvcmRz'
    'GAQgASgLMhwudG9rdWx5LnN0YW1wLnYxLktleXdvcmRMaXN0UghrZXl3b3Jkc0IHCgVfbmFtZU'
    'IICgZfZW1vamk=');

@$core.Deprecated('Use updateStampResponseDescriptor instead')
const UpdateStampResponse$json = {
  '1': 'UpdateStampResponse',
  '2': [
    {
      '1': 'stamp',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamp'
    },
  ],
};

/// Descriptor for `UpdateStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateStampResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVTdGFtcFJlc3BvbnNlEiwKBXN0YW1wGAEgASgLMhYudG9rdWx5LnN0YW1wLnYxLl'
    'N0YW1wUgVzdGFtcA==');

@$core.Deprecated('Use removeStampRequestDescriptor instead')
const RemoveStampRequest$json = {
  '1': 'RemoveStampRequest',
  '2': [
    {'1': 'stamp_id', '3': 1, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `RemoveStampRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeStampRequestDescriptor =
    $convert.base64Decode(
        'ChJSZW1vdmVTdGFtcFJlcXVlc3QSGQoIc3RhbXBfaWQYASABKAlSB3N0YW1wSWQ=');

@$core.Deprecated('Use removeStampResponseDescriptor instead')
const RemoveStampResponse$json = {
  '1': 'RemoveStampResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `RemoveStampResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeStampResponseDescriptor = $convert.base64Decode(
    'ChNSZW1vdmVTdGFtcFJlc3BvbnNlEikKBHBhY2sYASABKAsyFS50b2t1bHkuc3RhbXAudjEuUG'
    'Fja1IEcGFjaw==');

@$core.Deprecated('Use reorderStampsRequestDescriptor instead')
const ReorderStampsRequest$json = {
  '1': 'ReorderStampsRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
    {'1': 'stamp_ids', '3': 2, '4': 3, '5': 9, '8': {}, '10': 'stampIds'},
  ],
};

/// Descriptor for `ReorderStampsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderStampsRequestDescriptor = $convert.base64Decode(
    'ChRSZW9yZGVyU3RhbXBzUmVxdWVzdBIXCgdwYWNrX2lkGAEgASgJUgZwYWNrSWQSNwoJc3RhbX'
    'BfaWRzGAIgAygJQhq6SAWSAQIQeIK1GA5PUkRFUl9NSVNNQVRDSFIIc3RhbXBJZHM=');

@$core.Deprecated('Use reorderStampsResponseDescriptor instead')
const ReorderStampsResponse$json = {
  '1': 'ReorderStampsResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `ReorderStampsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderStampsResponseDescriptor = $convert.base64Decode(
    'ChVSZW9yZGVyU3RhbXBzUmVzcG9uc2USKQoEcGFjaxgBIAEoCzIVLnRva3VseS5zdGFtcC52MS'
    '5QYWNrUgRwYWNr');

@$core.Deprecated('Use submitPackRequestDescriptor instead')
const SubmitPackRequest$json = {
  '1': 'SubmitPackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
  ],
};

/// Descriptor for `SubmitPackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List submitPackRequestDescriptor = $convert.base64Decode(
    'ChFTdWJtaXRQYWNrUmVxdWVzdBIXCgdwYWNrX2lkGAEgASgJUgZwYWNrSWQ=');

@$core.Deprecated('Use submitPackResponseDescriptor instead')
const SubmitPackResponse$json = {
  '1': 'SubmitPackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `SubmitPackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List submitPackResponseDescriptor = $convert.base64Decode(
    'ChJTdWJtaXRQYWNrUmVzcG9uc2USKQoEcGFjaxgBIAEoCzIVLnRva3VseS5zdGFtcC52MS5QYW'
    'NrUgRwYWNr');

@$core.Deprecated('Use unpublishPackRequestDescriptor instead')
const UnpublishPackRequest$json = {
  '1': 'UnpublishPackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
  ],
};

/// Descriptor for `UnpublishPackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpublishPackRequestDescriptor =
    $convert.base64Decode(
        'ChRVbnB1Ymxpc2hQYWNrUmVxdWVzdBIXCgdwYWNrX2lkGAEgASgJUgZwYWNrSWQ=');

@$core.Deprecated('Use unpublishPackResponseDescriptor instead')
const UnpublishPackResponse$json = {
  '1': 'UnpublishPackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `UnpublishPackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpublishPackResponseDescriptor = $convert.base64Decode(
    'ChVVbnB1Ymxpc2hQYWNrUmVzcG9uc2USKQoEcGFjaxgBIAEoCzIVLnRva3VseS5zdGFtcC52MS'
    '5QYWNrUgRwYWNr');

@$core.Deprecated('Use dailyPackStatsDescriptor instead')
const DailyPackStats$json = {
  '1': 'DailyPackStats',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'sends', '3': 2, '4': 1, '5': 3, '10': 'sends'},
    {'1': 'installs', '3': 3, '4': 1, '5': 3, '10': 'installs'},
    {'1': 'sales', '3': 4, '4': 1, '5': 3, '10': 'sales'},
    {'1': 'earnings', '3': 5, '4': 1, '5': 3, '10': 'earnings'},
  ],
};

/// Descriptor for `DailyPackStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dailyPackStatsDescriptor = $convert.base64Decode(
    'Cg5EYWlseVBhY2tTdGF0cxISCgRkYXRlGAEgASgJUgRkYXRlEhQKBXNlbmRzGAIgASgDUgVzZW'
    '5kcxIaCghpbnN0YWxscxgDIAEoA1IIaW5zdGFsbHMSFAoFc2FsZXMYBCABKANSBXNhbGVzEhoK'
    'CGVhcm5pbmdzGAUgASgDUghlYXJuaW5ncw==');

@$core.Deprecated('Use contextSendsDescriptor instead')
const ContextSends$json = {
  '1': 'ContextSends',
  '2': [
    {
      '1': 'context',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.UsageContext',
      '10': 'context'
    },
    {'1': 'sends', '3': 2, '4': 1, '5': 3, '10': 'sends'},
  ],
};

/// Descriptor for `ContextSends`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List contextSendsDescriptor = $convert.base64Decode(
    'CgxDb250ZXh0U2VuZHMSNwoHY29udGV4dBgBIAEoDjIdLnRva3VseS5zdGFtcC52MS5Vc2FnZU'
    'NvbnRleHRSB2NvbnRleHQSFAoFc2VuZHMYAiABKANSBXNlbmRz');

@$core.Deprecated('Use stampSendsDescriptor instead')
const StampSends$json = {
  '1': 'StampSends',
  '2': [
    {
      '1': 'stamp',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Stamp',
      '10': 'stamp'
    },
    {'1': 'sends', '3': 2, '4': 1, '5': 3, '10': 'sends'},
  ],
};

/// Descriptor for `StampSends`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stampSendsDescriptor = $convert.base64Decode(
    'CgpTdGFtcFNlbmRzEiwKBXN0YW1wGAEgASgLMhYudG9rdWx5LnN0YW1wLnYxLlN0YW1wUgVzdG'
    'FtcBIUCgVzZW5kcxgCIAEoA1IFc2VuZHM=');

@$core.Deprecated('Use getPackStatsRequestDescriptor instead')
const GetPackStatsRequest$json = {
  '1': 'GetPackStatsRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
    {'1': 'days', '3': 2, '4': 1, '5': 5, '10': 'days'},
  ],
};

/// Descriptor for `GetPackStatsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPackStatsRequestDescriptor = $convert.base64Decode(
    'ChNHZXRQYWNrU3RhdHNSZXF1ZXN0EhcKB3BhY2tfaWQYASABKAlSBnBhY2tJZBISCgRkYXlzGA'
    'IgASgFUgRkYXlz');

@$core.Deprecated('Use getPackStatsResponseDescriptor instead')
const GetPackStatsResponse$json = {
  '1': 'GetPackStatsResponse',
  '2': [
    {'1': 'install_count', '3': 1, '4': 1, '5': 3, '10': 'installCount'},
    {'1': 'send_count', '3': 2, '4': 1, '5': 3, '10': 'sendCount'},
    {'1': 'sale_count', '3': 3, '4': 1, '5': 3, '10': 'saleCount'},
    {'1': 'earnings', '3': 4, '4': 1, '5': 3, '10': 'earnings'},
    {'1': 'like_count', '3': 5, '4': 1, '5': 3, '10': 'likeCount'},
    {
      '1': 'daily',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.DailyPackStats',
      '10': 'daily'
    },
    {
      '1': 'contexts',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.ContextSends',
      '10': 'contexts'
    },
    {
      '1': 'top_stamps',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.StampSends',
      '10': 'topStamps'
    },
  ],
};

/// Descriptor for `GetPackStatsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPackStatsResponseDescriptor = $convert.base64Decode(
    'ChRHZXRQYWNrU3RhdHNSZXNwb25zZRIjCg1pbnN0YWxsX2NvdW50GAEgASgDUgxpbnN0YWxsQ2'
    '91bnQSHQoKc2VuZF9jb3VudBgCIAEoA1IJc2VuZENvdW50Eh0KCnNhbGVfY291bnQYAyABKANS'
    'CXNhbGVDb3VudBIaCghlYXJuaW5ncxgEIAEoA1IIZWFybmluZ3MSHQoKbGlrZV9jb3VudBgFIA'
    'EoA1IJbGlrZUNvdW50EjUKBWRhaWx5GAYgAygLMh8udG9rdWx5LnN0YW1wLnYxLkRhaWx5UGFj'
    'a1N0YXRzUgVkYWlseRI5Cghjb250ZXh0cxgHIAMoCzIdLnRva3VseS5zdGFtcC52MS5Db250ZX'
    'h0U2VuZHNSCGNvbnRleHRzEjoKCnRvcF9zdGFtcHMYCCADKAsyGy50b2t1bHkuc3RhbXAudjEu'
    'U3RhbXBTZW5kc1IJdG9wU3RhbXBz');

@$core.Deprecated('Use reviewRecordDescriptor instead')
const ReviewRecord$json = {
  '1': 'ReviewRecord',
  '2': [
    {
      '1': 'decision',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.stamp.v1.ReviewDecision',
      '10': 'decision'
    },
    {'1': 'note', '3': 2, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'moderator',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'moderator'
    },
    {
      '1': 'decided_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'decidedAt'
    },
  ],
};

/// Descriptor for `ReviewRecord`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewRecordDescriptor = $convert.base64Decode(
    'CgxSZXZpZXdSZWNvcmQSOwoIZGVjaXNpb24YASABKA4yHy50b2t1bHkuc3RhbXAudjEuUmV2aW'
    'V3RGVjaXNpb25SCGRlY2lzaW9uEhIKBG5vdGUYAiABKAlSBG5vdGUSOwoJbW9kZXJhdG9yGAMg'
    'ASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIJbW9kZXJhdG9yEjkKCmRlY2lkZW'
    'RfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglkZWNpZGVkQXQ=');

@$core.Deprecated('Use reviewItemDescriptor instead')
const ReviewItem$json = {
  '1': 'ReviewItem',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
    {
      '1': 'history',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.ReviewRecord',
      '10': 'history'
    },
  ],
};

/// Descriptor for `ReviewItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewItemDescriptor = $convert.base64Decode(
    'CgpSZXZpZXdJdGVtEikKBHBhY2sYASABKAsyFS50b2t1bHkuc3RhbXAudjEuUGFja1IEcGFjax'
    'I3CgdoaXN0b3J5GAIgAygLMh0udG9rdWx5LnN0YW1wLnYxLlJldmlld1JlY29yZFIHaGlzdG9y'
    'eQ==');

@$core.Deprecated('Use listReviewQueueRequestDescriptor instead')
const ListReviewQueueRequest$json = {
  '1': 'ListReviewQueueRequest',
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

/// Descriptor for `ListReviewQueueRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReviewQueueRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0UmV2aWV3UXVldWVSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listReviewQueueResponseDescriptor instead')
const ListReviewQueueResponse$json = {
  '1': 'ListReviewQueueResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.stamp.v1.ReviewItem',
      '10': 'items'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'pending_count', '3': 3, '4': 1, '5': 5, '10': 'pendingCount'},
  ],
};

/// Descriptor for `ListReviewQueueResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReviewQueueResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0UmV2aWV3UXVldWVSZXNwb25zZRIxCgVpdGVtcxgBIAMoCzIbLnRva3VseS5zdGFtcC'
    '52MS5SZXZpZXdJdGVtUgVpdGVtcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZRIjCg1wZW5kaW5nX2NvdW50GAMgASgFUgxwZW5kaW5nQ291bnQ=');

@$core.Deprecated('Use approvePackRequestDescriptor instead')
const ApprovePackRequest$json = {
  '1': 'ApprovePackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
  ],
};

/// Descriptor for `ApprovePackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approvePackRequestDescriptor =
    $convert.base64Decode(
        'ChJBcHByb3ZlUGFja1JlcXVlc3QSFwoHcGFja19pZBgBIAEoCVIGcGFja0lk');

@$core.Deprecated('Use approvePackResponseDescriptor instead')
const ApprovePackResponse$json = {
  '1': 'ApprovePackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `ApprovePackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approvePackResponseDescriptor = $convert.base64Decode(
    'ChNBcHByb3ZlUGFja1Jlc3BvbnNlEikKBHBhY2sYASABKAsyFS50b2t1bHkuc3RhbXAudjEuUG'
    'Fja1IEcGFjaw==');

@$core.Deprecated('Use rejectPackRequestDescriptor instead')
const RejectPackRequest$json = {
  '1': 'RejectPackRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `RejectPackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rejectPackRequestDescriptor = $convert.base64Decode(
    'ChFSZWplY3RQYWNrUmVxdWVzdBIXCgdwYWNrX2lkGAEgASgJUgZwYWNrSWQSFgoGcmVhc29uGA'
    'IgASgJUgZyZWFzb24=');

@$core.Deprecated('Use rejectPackResponseDescriptor instead')
const RejectPackResponse$json = {
  '1': 'RejectPackResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.Pack',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `RejectPackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rejectPackResponseDescriptor = $convert.base64Decode(
    'ChJSZWplY3RQYWNrUmVzcG9uc2USKQoEcGFjaxgBIAEoCzIVLnRva3VseS5zdGFtcC52MS5QYW'
    'NrUgRwYWNr');

@$core.Deprecated('Use setCreatorTrustedRequestDescriptor instead')
const SetCreatorTrustedRequest$json = {
  '1': 'SetCreatorTrustedRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'trusted', '3': 2, '4': 1, '5': 8, '10': 'trusted'},
  ],
};

/// Descriptor for `SetCreatorTrustedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setCreatorTrustedRequestDescriptor =
    $convert.base64Decode(
        'ChhTZXRDcmVhdG9yVHJ1c3RlZFJlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEhgKB3'
        'RydXN0ZWQYAiABKAhSB3RydXN0ZWQ=');

@$core.Deprecated('Use setCreatorTrustedResponseDescriptor instead')
const SetCreatorTrustedResponse$json = {
  '1': 'SetCreatorTrustedResponse',
};

/// Descriptor for `SetCreatorTrustedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setCreatorTrustedResponseDescriptor =
    $convert.base64Decode('ChlTZXRDcmVhdG9yVHJ1c3RlZFJlc3BvbnNl');

@$core.Deprecated('Use setPackFeaturedRequestDescriptor instead')
const SetPackFeaturedRequest$json = {
  '1': 'SetPackFeaturedRequest',
  '2': [
    {'1': 'pack_id', '3': 1, '4': 1, '5': 9, '10': 'packId'},
    {'1': 'featured', '3': 2, '4': 1, '5': 8, '10': 'featured'},
  ],
};

/// Descriptor for `SetPackFeaturedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPackFeaturedRequestDescriptor =
    $convert.base64Decode(
        'ChZTZXRQYWNrRmVhdHVyZWRSZXF1ZXN0EhcKB3BhY2tfaWQYASABKAlSBnBhY2tJZBIaCghmZW'
        'F0dXJlZBgCIAEoCFIIZmVhdHVyZWQ=');

@$core.Deprecated('Use setPackFeaturedResponseDescriptor instead')
const SetPackFeaturedResponse$json = {
  '1': 'SetPackFeaturedResponse',
  '2': [
    {
      '1': 'pack',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.stamp.v1.PackSummary',
      '10': 'pack'
    },
  ],
};

/// Descriptor for `SetPackFeaturedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPackFeaturedResponseDescriptor =
    $convert.base64Decode(
        'ChdTZXRQYWNrRmVhdHVyZWRSZXNwb25zZRIwCgRwYWNrGAEgASgLMhwudG9rdWx5LnN0YW1wLn'
        'YxLlBhY2tTdW1tYXJ5UgRwYWNr');

const $core.Map<$core.String, $core.dynamic> StampStoreServiceBase$json = {
  '1': 'StampStoreService',
  '2': [
    {
      '1': 'GetStoreHome',
      '2': '.tokuly.stamp.v1.GetStoreHomeRequest',
      '3': '.tokuly.stamp.v1.GetStoreHomeResponse'
    },
    {
      '1': 'ListStorePacks',
      '2': '.tokuly.stamp.v1.ListStorePacksRequest',
      '3': '.tokuly.stamp.v1.ListStorePacksResponse'
    },
    {
      '1': 'SearchPacks',
      '2': '.tokuly.stamp.v1.SearchPacksRequest',
      '3': '.tokuly.stamp.v1.SearchPacksResponse'
    },
    {
      '1': 'ListPopularTags',
      '2': '.tokuly.stamp.v1.ListPopularTagsRequest',
      '3': '.tokuly.stamp.v1.ListPopularTagsResponse'
    },
    {
      '1': 'ListCreatorPacks',
      '2': '.tokuly.stamp.v1.ListCreatorPacksRequest',
      '3': '.tokuly.stamp.v1.ListCreatorPacksResponse'
    },
    {
      '1': 'GetPack',
      '2': '.tokuly.stamp.v1.GetPackRequest',
      '3': '.tokuly.stamp.v1.GetPackResponse'
    },
    {
      '1': 'GetStamp',
      '2': '.tokuly.stamp.v1.GetStampRequest',
      '3': '.tokuly.stamp.v1.GetStampResponse'
    },
  ],
};

@$core.Deprecated('Use stampStoreServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StampStoreServiceBase$messageJson = {
  '.tokuly.stamp.v1.GetStoreHomeRequest': GetStoreHomeRequest$json,
  '.tokuly.stamp.v1.GetStoreHomeResponse': GetStoreHomeResponse$json,
  '.tokuly.stamp.v1.PackSummary': PackSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.stamp.v1.PackViewerState': PackViewerState$json,
  '.tokuly.stamp.v1.TagCount': TagCount$json,
  '.tokuly.stamp.v1.ListStorePacksRequest': ListStorePacksRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.stamp.v1.ListStorePacksResponse': ListStorePacksResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.stamp.v1.SearchPacksRequest': SearchPacksRequest$json,
  '.tokuly.stamp.v1.SearchPacksResponse': SearchPacksResponse$json,
  '.tokuly.stamp.v1.ListPopularTagsRequest': ListPopularTagsRequest$json,
  '.tokuly.stamp.v1.ListPopularTagsResponse': ListPopularTagsResponse$json,
  '.tokuly.stamp.v1.ListCreatorPacksRequest': ListCreatorPacksRequest$json,
  '.tokuly.stamp.v1.ListCreatorPacksResponse': ListCreatorPacksResponse$json,
  '.tokuly.stamp.v1.GetPackRequest': GetPackRequest$json,
  '.tokuly.stamp.v1.GetPackResponse': GetPackResponse$json,
  '.tokuly.stamp.v1.Pack': Pack$json,
  '.tokuly.stamp.v1.Stamp': Stamp$json,
  '.tokuly.stamp.v1.PackReview': PackReview$json,
  '.tokuly.stamp.v1.GetStampRequest': GetStampRequest$json,
  '.tokuly.stamp.v1.GetStampResponse': GetStampResponse$json,
};

/// Descriptor for `StampStoreService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List stampStoreServiceDescriptor = $convert.base64Decode(
    'ChFTdGFtcFN0b3JlU2VydmljZRJbCgxHZXRTdG9yZUhvbWUSJC50b2t1bHkuc3RhbXAudjEuR2'
    'V0U3RvcmVIb21lUmVxdWVzdBolLnRva3VseS5zdGFtcC52MS5HZXRTdG9yZUhvbWVSZXNwb25z'
    'ZRJhCg5MaXN0U3RvcmVQYWNrcxImLnRva3VseS5zdGFtcC52MS5MaXN0U3RvcmVQYWNrc1JlcX'
    'Vlc3QaJy50b2t1bHkuc3RhbXAudjEuTGlzdFN0b3JlUGFja3NSZXNwb25zZRJYCgtTZWFyY2hQ'
    'YWNrcxIjLnRva3VseS5zdGFtcC52MS5TZWFyY2hQYWNrc1JlcXVlc3QaJC50b2t1bHkuc3RhbX'
    'AudjEuU2VhcmNoUGFja3NSZXNwb25zZRJkCg9MaXN0UG9wdWxhclRhZ3MSJy50b2t1bHkuc3Rh'
    'bXAudjEuTGlzdFBvcHVsYXJUYWdzUmVxdWVzdBooLnRva3VseS5zdGFtcC52MS5MaXN0UG9wdW'
    'xhclRhZ3NSZXNwb25zZRJnChBMaXN0Q3JlYXRvclBhY2tzEigudG9rdWx5LnN0YW1wLnYxLkxp'
    'c3RDcmVhdG9yUGFja3NSZXF1ZXN0GikudG9rdWx5LnN0YW1wLnYxLkxpc3RDcmVhdG9yUGFja3'
    'NSZXNwb25zZRJMCgdHZXRQYWNrEh8udG9rdWx5LnN0YW1wLnYxLkdldFBhY2tSZXF1ZXN0GiAu'
    'dG9rdWx5LnN0YW1wLnYxLkdldFBhY2tSZXNwb25zZRJPCghHZXRTdGFtcBIgLnRva3VseS5zdG'
    'FtcC52MS5HZXRTdGFtcFJlcXVlc3QaIS50b2t1bHkuc3RhbXAudjEuR2V0U3RhbXBSZXNwb25z'
    'ZQ==');

const $core.Map<$core.String, $core.dynamic> StampLibraryServiceBase$json = {
  '1': 'StampLibraryService',
  '2': [
    {
      '1': 'GetLibrary',
      '2': '.tokuly.stamp.v1.GetLibraryRequest',
      '3': '.tokuly.stamp.v1.GetLibraryResponse'
    },
    {
      '1': 'ListInstalledPacks',
      '2': '.tokuly.stamp.v1.ListInstalledPacksRequest',
      '3': '.tokuly.stamp.v1.ListInstalledPacksResponse'
    },
    {
      '1': 'InstallPack',
      '2': '.tokuly.stamp.v1.InstallPackRequest',
      '3': '.tokuly.stamp.v1.InstallPackResponse'
    },
    {
      '1': 'UninstallPack',
      '2': '.tokuly.stamp.v1.UninstallPackRequest',
      '3': '.tokuly.stamp.v1.UninstallPackResponse'
    },
    {
      '1': 'ReorderInstalledPacks',
      '2': '.tokuly.stamp.v1.ReorderInstalledPacksRequest',
      '3': '.tokuly.stamp.v1.ReorderInstalledPacksResponse'
    },
    {
      '1': 'PurchasePack',
      '2': '.tokuly.stamp.v1.PurchasePackRequest',
      '3': '.tokuly.stamp.v1.PurchasePackResponse'
    },
    {
      '1': 'ListPurchasedPacks',
      '2': '.tokuly.stamp.v1.ListPurchasedPacksRequest',
      '3': '.tokuly.stamp.v1.ListPurchasedPacksResponse'
    },
    {
      '1': 'ListFavoriteStamps',
      '2': '.tokuly.stamp.v1.ListFavoriteStampsRequest',
      '3': '.tokuly.stamp.v1.ListFavoriteStampsResponse'
    },
    {
      '1': 'FavoriteStamp',
      '2': '.tokuly.stamp.v1.FavoriteStampRequest',
      '3': '.tokuly.stamp.v1.FavoriteStampResponse'
    },
    {
      '1': 'UnfavoriteStamp',
      '2': '.tokuly.stamp.v1.UnfavoriteStampRequest',
      '3': '.tokuly.stamp.v1.UnfavoriteStampResponse'
    },
    {
      '1': 'ListRecentStamps',
      '2': '.tokuly.stamp.v1.ListRecentStampsRequest',
      '3': '.tokuly.stamp.v1.ListRecentStampsResponse'
    },
    {
      '1': 'ClearRecentStamps',
      '2': '.tokuly.stamp.v1.ClearRecentStampsRequest',
      '3': '.tokuly.stamp.v1.ClearRecentStampsResponse'
    },
    {
      '1': 'SaveStamp',
      '2': '.tokuly.stamp.v1.SaveStampRequest',
      '3': '.tokuly.stamp.v1.SaveStampResponse'
    },
    {
      '1': 'CutOutSubject',
      '2': '.tokuly.stamp.v1.CutOutSubjectRequest',
      '3': '.tokuly.stamp.v1.CutOutSubjectResponse'
    },
    {
      '1': 'CreatePersonalStamp',
      '2': '.tokuly.stamp.v1.CreatePersonalStampRequest',
      '3': '.tokuly.stamp.v1.CreatePersonalStampResponse'
    },
    {
      '1': 'ListPersonalStamps',
      '2': '.tokuly.stamp.v1.ListPersonalStampsRequest',
      '3': '.tokuly.stamp.v1.ListPersonalStampsResponse'
    },
    {
      '1': 'UpdatePersonalStamp',
      '2': '.tokuly.stamp.v1.UpdatePersonalStampRequest',
      '3': '.tokuly.stamp.v1.UpdatePersonalStampResponse'
    },
    {
      '1': 'DeletePersonalStamp',
      '2': '.tokuly.stamp.v1.DeletePersonalStampRequest',
      '3': '.tokuly.stamp.v1.DeletePersonalStampResponse'
    },
    {
      '1': 'ReorderPersonalStamps',
      '2': '.tokuly.stamp.v1.ReorderPersonalStampsRequest',
      '3': '.tokuly.stamp.v1.ReorderPersonalStampsResponse'
    },
    {
      '1': 'SearchLibraryStamps',
      '2': '.tokuly.stamp.v1.SearchLibraryStampsRequest',
      '3': '.tokuly.stamp.v1.SearchLibraryStampsResponse'
    },
    {
      '1': 'ListUsageLog',
      '2': '.tokuly.stamp.v1.ListUsageLogRequest',
      '3': '.tokuly.stamp.v1.ListUsageLogResponse'
    },
  ],
};

@$core.Deprecated('Use stampLibraryServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StampLibraryServiceBase$messageJson = {
  '.tokuly.stamp.v1.GetLibraryRequest': GetLibraryRequest$json,
  '.tokuly.stamp.v1.GetLibraryResponse': GetLibraryResponse$json,
  '.tokuly.stamp.v1.PackSummary': PackSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.stamp.v1.PackViewerState': PackViewerState$json,
  '.tokuly.stamp.v1.Stamp': Stamp$json,
  '.tokuly.stamp.v1.ListInstalledPacksRequest': ListInstalledPacksRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.stamp.v1.ListInstalledPacksResponse':
      ListInstalledPacksResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.stamp.v1.InstallPackRequest': InstallPackRequest$json,
  '.tokuly.stamp.v1.InstallPackResponse': InstallPackResponse$json,
  '.tokuly.stamp.v1.UninstallPackRequest': UninstallPackRequest$json,
  '.tokuly.stamp.v1.UninstallPackResponse': UninstallPackResponse$json,
  '.tokuly.stamp.v1.ReorderInstalledPacksRequest':
      ReorderInstalledPacksRequest$json,
  '.tokuly.stamp.v1.ReorderInstalledPacksResponse':
      ReorderInstalledPacksResponse$json,
  '.tokuly.stamp.v1.PurchasePackRequest': PurchasePackRequest$json,
  '.tokuly.stamp.v1.PurchasePackResponse': PurchasePackResponse$json,
  '.tokuly.stamp.v1.ListPurchasedPacksRequest': ListPurchasedPacksRequest$json,
  '.tokuly.stamp.v1.ListPurchasedPacksResponse':
      ListPurchasedPacksResponse$json,
  '.tokuly.stamp.v1.ListFavoriteStampsRequest': ListFavoriteStampsRequest$json,
  '.tokuly.stamp.v1.ListFavoriteStampsResponse':
      ListFavoriteStampsResponse$json,
  '.tokuly.stamp.v1.FavoriteStampRequest': FavoriteStampRequest$json,
  '.tokuly.stamp.v1.FavoriteStampResponse': FavoriteStampResponse$json,
  '.tokuly.stamp.v1.UnfavoriteStampRequest': UnfavoriteStampRequest$json,
  '.tokuly.stamp.v1.UnfavoriteStampResponse': UnfavoriteStampResponse$json,
  '.tokuly.stamp.v1.ListRecentStampsRequest': ListRecentStampsRequest$json,
  '.tokuly.stamp.v1.ListRecentStampsResponse': ListRecentStampsResponse$json,
  '.tokuly.stamp.v1.ClearRecentStampsRequest': ClearRecentStampsRequest$json,
  '.tokuly.stamp.v1.ClearRecentStampsResponse': ClearRecentStampsResponse$json,
  '.tokuly.stamp.v1.SaveStampRequest': SaveStampRequest$json,
  '.tokuly.stamp.v1.SaveStampResponse': SaveStampResponse$json,
  '.tokuly.stamp.v1.CutOutSubjectRequest': CutOutSubjectRequest$json,
  '.tokuly.stamp.v1.CutOutSubjectResponse': CutOutSubjectResponse$json,
  '.tokuly.stamp.v1.CreatePersonalStampRequest':
      CreatePersonalStampRequest$json,
  '.tokuly.stamp.v1.CreatePersonalStampResponse':
      CreatePersonalStampResponse$json,
  '.tokuly.stamp.v1.ListPersonalStampsRequest': ListPersonalStampsRequest$json,
  '.tokuly.stamp.v1.ListPersonalStampsResponse':
      ListPersonalStampsResponse$json,
  '.tokuly.stamp.v1.UpdatePersonalStampRequest':
      UpdatePersonalStampRequest$json,
  '.tokuly.stamp.v1.KeywordList': KeywordList$json,
  '.tokuly.stamp.v1.UpdatePersonalStampResponse':
      UpdatePersonalStampResponse$json,
  '.tokuly.stamp.v1.DeletePersonalStampRequest':
      DeletePersonalStampRequest$json,
  '.tokuly.stamp.v1.DeletePersonalStampResponse':
      DeletePersonalStampResponse$json,
  '.tokuly.stamp.v1.ReorderPersonalStampsRequest':
      ReorderPersonalStampsRequest$json,
  '.tokuly.stamp.v1.ReorderPersonalStampsResponse':
      ReorderPersonalStampsResponse$json,
  '.tokuly.stamp.v1.SearchLibraryStampsRequest':
      SearchLibraryStampsRequest$json,
  '.tokuly.stamp.v1.SearchLibraryStampsResponse':
      SearchLibraryStampsResponse$json,
  '.tokuly.stamp.v1.ListUsageLogRequest': ListUsageLogRequest$json,
  '.tokuly.stamp.v1.ListUsageLogResponse': ListUsageLogResponse$json,
  '.tokuly.stamp.v1.UsageEntry': UsageEntry$json,
};

/// Descriptor for `StampLibraryService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List stampLibraryServiceDescriptor = $convert.base64Decode(
    'ChNTdGFtcExpYnJhcnlTZXJ2aWNlElUKCkdldExpYnJhcnkSIi50b2t1bHkuc3RhbXAudjEuR2'
    'V0TGlicmFyeVJlcXVlc3QaIy50b2t1bHkuc3RhbXAudjEuR2V0TGlicmFyeVJlc3BvbnNlEm0K'
    'Ekxpc3RJbnN0YWxsZWRQYWNrcxIqLnRva3VseS5zdGFtcC52MS5MaXN0SW5zdGFsbGVkUGFja3'
    'NSZXF1ZXN0GisudG9rdWx5LnN0YW1wLnYxLkxpc3RJbnN0YWxsZWRQYWNrc1Jlc3BvbnNlElgK'
    'C0luc3RhbGxQYWNrEiMudG9rdWx5LnN0YW1wLnYxLkluc3RhbGxQYWNrUmVxdWVzdBokLnRva3'
    'VseS5zdGFtcC52MS5JbnN0YWxsUGFja1Jlc3BvbnNlEl4KDVVuaW5zdGFsbFBhY2sSJS50b2t1'
    'bHkuc3RhbXAudjEuVW5pbnN0YWxsUGFja1JlcXVlc3QaJi50b2t1bHkuc3RhbXAudjEuVW5pbn'
    'N0YWxsUGFja1Jlc3BvbnNlEnYKFVJlb3JkZXJJbnN0YWxsZWRQYWNrcxItLnRva3VseS5zdGFt'
    'cC52MS5SZW9yZGVySW5zdGFsbGVkUGFja3NSZXF1ZXN0Gi4udG9rdWx5LnN0YW1wLnYxLlJlb3'
    'JkZXJJbnN0YWxsZWRQYWNrc1Jlc3BvbnNlElsKDFB1cmNoYXNlUGFjaxIkLnRva3VseS5zdGFt'
    'cC52MS5QdXJjaGFzZVBhY2tSZXF1ZXN0GiUudG9rdWx5LnN0YW1wLnYxLlB1cmNoYXNlUGFja1'
    'Jlc3BvbnNlEm0KEkxpc3RQdXJjaGFzZWRQYWNrcxIqLnRva3VseS5zdGFtcC52MS5MaXN0UHVy'
    'Y2hhc2VkUGFja3NSZXF1ZXN0GisudG9rdWx5LnN0YW1wLnYxLkxpc3RQdXJjaGFzZWRQYWNrc1'
    'Jlc3BvbnNlEm0KEkxpc3RGYXZvcml0ZVN0YW1wcxIqLnRva3VseS5zdGFtcC52MS5MaXN0RmF2'
    'b3JpdGVTdGFtcHNSZXF1ZXN0GisudG9rdWx5LnN0YW1wLnYxLkxpc3RGYXZvcml0ZVN0YW1wc1'
    'Jlc3BvbnNlEl4KDUZhdm9yaXRlU3RhbXASJS50b2t1bHkuc3RhbXAudjEuRmF2b3JpdGVTdGFt'
    'cFJlcXVlc3QaJi50b2t1bHkuc3RhbXAudjEuRmF2b3JpdGVTdGFtcFJlc3BvbnNlEmQKD1VuZm'
    'F2b3JpdGVTdGFtcBInLnRva3VseS5zdGFtcC52MS5VbmZhdm9yaXRlU3RhbXBSZXF1ZXN0Gigu'
    'dG9rdWx5LnN0YW1wLnYxLlVuZmF2b3JpdGVTdGFtcFJlc3BvbnNlEmcKEExpc3RSZWNlbnRTdG'
    'FtcHMSKC50b2t1bHkuc3RhbXAudjEuTGlzdFJlY2VudFN0YW1wc1JlcXVlc3QaKS50b2t1bHku'
    'c3RhbXAudjEuTGlzdFJlY2VudFN0YW1wc1Jlc3BvbnNlEmoKEUNsZWFyUmVjZW50U3RhbXBzEi'
    'kudG9rdWx5LnN0YW1wLnYxLkNsZWFyUmVjZW50U3RhbXBzUmVxdWVzdBoqLnRva3VseS5zdGFt'
    'cC52MS5DbGVhclJlY2VudFN0YW1wc1Jlc3BvbnNlElIKCVNhdmVTdGFtcBIhLnRva3VseS5zdG'
    'FtcC52MS5TYXZlU3RhbXBSZXF1ZXN0GiIudG9rdWx5LnN0YW1wLnYxLlNhdmVTdGFtcFJlc3Bv'
    'bnNlEl4KDUN1dE91dFN1YmplY3QSJS50b2t1bHkuc3RhbXAudjEuQ3V0T3V0U3ViamVjdFJlcX'
    'Vlc3QaJi50b2t1bHkuc3RhbXAudjEuQ3V0T3V0U3ViamVjdFJlc3BvbnNlEnAKE0NyZWF0ZVBl'
    'cnNvbmFsU3RhbXASKy50b2t1bHkuc3RhbXAudjEuQ3JlYXRlUGVyc29uYWxTdGFtcFJlcXVlc3'
    'QaLC50b2t1bHkuc3RhbXAudjEuQ3JlYXRlUGVyc29uYWxTdGFtcFJlc3BvbnNlEm0KEkxpc3RQ'
    'ZXJzb25hbFN0YW1wcxIqLnRva3VseS5zdGFtcC52MS5MaXN0UGVyc29uYWxTdGFtcHNSZXF1ZX'
    'N0GisudG9rdWx5LnN0YW1wLnYxLkxpc3RQZXJzb25hbFN0YW1wc1Jlc3BvbnNlEnAKE1VwZGF0'
    'ZVBlcnNvbmFsU3RhbXASKy50b2t1bHkuc3RhbXAudjEuVXBkYXRlUGVyc29uYWxTdGFtcFJlcX'
    'Vlc3QaLC50b2t1bHkuc3RhbXAudjEuVXBkYXRlUGVyc29uYWxTdGFtcFJlc3BvbnNlEnAKE0Rl'
    'bGV0ZVBlcnNvbmFsU3RhbXASKy50b2t1bHkuc3RhbXAudjEuRGVsZXRlUGVyc29uYWxTdGFtcF'
    'JlcXVlc3QaLC50b2t1bHkuc3RhbXAudjEuRGVsZXRlUGVyc29uYWxTdGFtcFJlc3BvbnNlEnYK'
    'FVJlb3JkZXJQZXJzb25hbFN0YW1wcxItLnRva3VseS5zdGFtcC52MS5SZW9yZGVyUGVyc29uYW'
    'xTdGFtcHNSZXF1ZXN0Gi4udG9rdWx5LnN0YW1wLnYxLlJlb3JkZXJQZXJzb25hbFN0YW1wc1Jl'
    'c3BvbnNlEnAKE1NlYXJjaExpYnJhcnlTdGFtcHMSKy50b2t1bHkuc3RhbXAudjEuU2VhcmNoTG'
    'licmFyeVN0YW1wc1JlcXVlc3QaLC50b2t1bHkuc3RhbXAudjEuU2VhcmNoTGlicmFyeVN0YW1w'
    'c1Jlc3BvbnNlElsKDExpc3RVc2FnZUxvZxIkLnRva3VseS5zdGFtcC52MS5MaXN0VXNhZ2VMb2'
    'dSZXF1ZXN0GiUudG9rdWx5LnN0YW1wLnYxLkxpc3RVc2FnZUxvZ1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> StampStudioServiceBase$json = {
  '1': 'StampStudioService',
  '2': [
    {
      '1': 'GetCreatorProfile',
      '2': '.tokuly.stamp.v1.GetCreatorProfileRequest',
      '3': '.tokuly.stamp.v1.GetCreatorProfileResponse'
    },
    {
      '1': 'ListMyPacks',
      '2': '.tokuly.stamp.v1.ListMyPacksRequest',
      '3': '.tokuly.stamp.v1.ListMyPacksResponse'
    },
    {
      '1': 'CreatePack',
      '2': '.tokuly.stamp.v1.CreatePackRequest',
      '3': '.tokuly.stamp.v1.CreatePackResponse'
    },
    {
      '1': 'UpdatePack',
      '2': '.tokuly.stamp.v1.UpdatePackRequest',
      '3': '.tokuly.stamp.v1.UpdatePackResponse'
    },
    {
      '1': 'DeletePack',
      '2': '.tokuly.stamp.v1.DeletePackRequest',
      '3': '.tokuly.stamp.v1.DeletePackResponse'
    },
    {
      '1': 'AddStamps',
      '2': '.tokuly.stamp.v1.AddStampsRequest',
      '3': '.tokuly.stamp.v1.AddStampsResponse'
    },
    {
      '1': 'UpdateStamp',
      '2': '.tokuly.stamp.v1.UpdateStampRequest',
      '3': '.tokuly.stamp.v1.UpdateStampResponse'
    },
    {
      '1': 'RemoveStamp',
      '2': '.tokuly.stamp.v1.RemoveStampRequest',
      '3': '.tokuly.stamp.v1.RemoveStampResponse'
    },
    {
      '1': 'ReorderStamps',
      '2': '.tokuly.stamp.v1.ReorderStampsRequest',
      '3': '.tokuly.stamp.v1.ReorderStampsResponse'
    },
    {
      '1': 'SubmitPack',
      '2': '.tokuly.stamp.v1.SubmitPackRequest',
      '3': '.tokuly.stamp.v1.SubmitPackResponse'
    },
    {
      '1': 'UnpublishPack',
      '2': '.tokuly.stamp.v1.UnpublishPackRequest',
      '3': '.tokuly.stamp.v1.UnpublishPackResponse'
    },
    {
      '1': 'GetPackStats',
      '2': '.tokuly.stamp.v1.GetPackStatsRequest',
      '3': '.tokuly.stamp.v1.GetPackStatsResponse'
    },
  ],
};

@$core.Deprecated('Use stampStudioServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StampStudioServiceBase$messageJson = {
  '.tokuly.stamp.v1.GetCreatorProfileRequest': GetCreatorProfileRequest$json,
  '.tokuly.stamp.v1.GetCreatorProfileResponse': GetCreatorProfileResponse$json,
  '.tokuly.stamp.v1.CreatorProfile': CreatorProfile$json,
  '.tokuly.stamp.v1.ListMyPacksRequest': ListMyPacksRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.stamp.v1.ListMyPacksResponse': ListMyPacksResponse$json,
  '.tokuly.stamp.v1.PackSummary': PackSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.stamp.v1.PackViewerState': PackViewerState$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.stamp.v1.CreatePackRequest': CreatePackRequest$json,
  '.tokuly.stamp.v1.CreatePackResponse': CreatePackResponse$json,
  '.tokuly.stamp.v1.Pack': Pack$json,
  '.tokuly.stamp.v1.Stamp': Stamp$json,
  '.tokuly.stamp.v1.PackReview': PackReview$json,
  '.tokuly.stamp.v1.UpdatePackRequest': UpdatePackRequest$json,
  '.tokuly.stamp.v1.TagList': TagList$json,
  '.tokuly.stamp.v1.UpdatePackResponse': UpdatePackResponse$json,
  '.tokuly.stamp.v1.DeletePackRequest': DeletePackRequest$json,
  '.tokuly.stamp.v1.DeletePackResponse': DeletePackResponse$json,
  '.tokuly.stamp.v1.AddStampsRequest': AddStampsRequest$json,
  '.tokuly.stamp.v1.NewStamp': NewStamp$json,
  '.tokuly.stamp.v1.AddStampsResponse': AddStampsResponse$json,
  '.tokuly.stamp.v1.UpdateStampRequest': UpdateStampRequest$json,
  '.tokuly.stamp.v1.KeywordList': KeywordList$json,
  '.tokuly.stamp.v1.UpdateStampResponse': UpdateStampResponse$json,
  '.tokuly.stamp.v1.RemoveStampRequest': RemoveStampRequest$json,
  '.tokuly.stamp.v1.RemoveStampResponse': RemoveStampResponse$json,
  '.tokuly.stamp.v1.ReorderStampsRequest': ReorderStampsRequest$json,
  '.tokuly.stamp.v1.ReorderStampsResponse': ReorderStampsResponse$json,
  '.tokuly.stamp.v1.SubmitPackRequest': SubmitPackRequest$json,
  '.tokuly.stamp.v1.SubmitPackResponse': SubmitPackResponse$json,
  '.tokuly.stamp.v1.UnpublishPackRequest': UnpublishPackRequest$json,
  '.tokuly.stamp.v1.UnpublishPackResponse': UnpublishPackResponse$json,
  '.tokuly.stamp.v1.GetPackStatsRequest': GetPackStatsRequest$json,
  '.tokuly.stamp.v1.GetPackStatsResponse': GetPackStatsResponse$json,
  '.tokuly.stamp.v1.DailyPackStats': DailyPackStats$json,
  '.tokuly.stamp.v1.ContextSends': ContextSends$json,
  '.tokuly.stamp.v1.StampSends': StampSends$json,
};

/// Descriptor for `StampStudioService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List stampStudioServiceDescriptor = $convert.base64Decode(
    'ChJTdGFtcFN0dWRpb1NlcnZpY2USagoRR2V0Q3JlYXRvclByb2ZpbGUSKS50b2t1bHkuc3RhbX'
    'AudjEuR2V0Q3JlYXRvclByb2ZpbGVSZXF1ZXN0GioudG9rdWx5LnN0YW1wLnYxLkdldENyZWF0'
    'b3JQcm9maWxlUmVzcG9uc2USWAoLTGlzdE15UGFja3MSIy50b2t1bHkuc3RhbXAudjEuTGlzdE'
    '15UGFja3NSZXF1ZXN0GiQudG9rdWx5LnN0YW1wLnYxLkxpc3RNeVBhY2tzUmVzcG9uc2USVQoK'
    'Q3JlYXRlUGFjaxIiLnRva3VseS5zdGFtcC52MS5DcmVhdGVQYWNrUmVxdWVzdBojLnRva3VseS'
    '5zdGFtcC52MS5DcmVhdGVQYWNrUmVzcG9uc2USVQoKVXBkYXRlUGFjaxIiLnRva3VseS5zdGFt'
    'cC52MS5VcGRhdGVQYWNrUmVxdWVzdBojLnRva3VseS5zdGFtcC52MS5VcGRhdGVQYWNrUmVzcG'
    '9uc2USVQoKRGVsZXRlUGFjaxIiLnRva3VseS5zdGFtcC52MS5EZWxldGVQYWNrUmVxdWVzdBoj'
    'LnRva3VseS5zdGFtcC52MS5EZWxldGVQYWNrUmVzcG9uc2USUgoJQWRkU3RhbXBzEiEudG9rdW'
    'x5LnN0YW1wLnYxLkFkZFN0YW1wc1JlcXVlc3QaIi50b2t1bHkuc3RhbXAudjEuQWRkU3RhbXBz'
    'UmVzcG9uc2USWAoLVXBkYXRlU3RhbXASIy50b2t1bHkuc3RhbXAudjEuVXBkYXRlU3RhbXBSZX'
    'F1ZXN0GiQudG9rdWx5LnN0YW1wLnYxLlVwZGF0ZVN0YW1wUmVzcG9uc2USWAoLUmVtb3ZlU3Rh'
    'bXASIy50b2t1bHkuc3RhbXAudjEuUmVtb3ZlU3RhbXBSZXF1ZXN0GiQudG9rdWx5LnN0YW1wLn'
    'YxLlJlbW92ZVN0YW1wUmVzcG9uc2USXgoNUmVvcmRlclN0YW1wcxIlLnRva3VseS5zdGFtcC52'
    'MS5SZW9yZGVyU3RhbXBzUmVxdWVzdBomLnRva3VseS5zdGFtcC52MS5SZW9yZGVyU3RhbXBzUm'
    'VzcG9uc2USVQoKU3VibWl0UGFjaxIiLnRva3VseS5zdGFtcC52MS5TdWJtaXRQYWNrUmVxdWVz'
    'dBojLnRva3VseS5zdGFtcC52MS5TdWJtaXRQYWNrUmVzcG9uc2USXgoNVW5wdWJsaXNoUGFjax'
    'IlLnRva3VseS5zdGFtcC52MS5VbnB1Ymxpc2hQYWNrUmVxdWVzdBomLnRva3VseS5zdGFtcC52'
    'MS5VbnB1Ymxpc2hQYWNrUmVzcG9uc2USWwoMR2V0UGFja1N0YXRzEiQudG9rdWx5LnN0YW1wLn'
    'YxLkdldFBhY2tTdGF0c1JlcXVlc3QaJS50b2t1bHkuc3RhbXAudjEuR2V0UGFja1N0YXRzUmVz'
    'cG9uc2U=');

const $core.Map<$core.String, $core.dynamic> StampReviewServiceBase$json = {
  '1': 'StampReviewService',
  '2': [
    {
      '1': 'ListReviewQueue',
      '2': '.tokuly.stamp.v1.ListReviewQueueRequest',
      '3': '.tokuly.stamp.v1.ListReviewQueueResponse'
    },
    {
      '1': 'ApprovePack',
      '2': '.tokuly.stamp.v1.ApprovePackRequest',
      '3': '.tokuly.stamp.v1.ApprovePackResponse'
    },
    {
      '1': 'RejectPack',
      '2': '.tokuly.stamp.v1.RejectPackRequest',
      '3': '.tokuly.stamp.v1.RejectPackResponse'
    },
    {
      '1': 'SetCreatorTrusted',
      '2': '.tokuly.stamp.v1.SetCreatorTrustedRequest',
      '3': '.tokuly.stamp.v1.SetCreatorTrustedResponse'
    },
    {
      '1': 'SetPackFeatured',
      '2': '.tokuly.stamp.v1.SetPackFeaturedRequest',
      '3': '.tokuly.stamp.v1.SetPackFeaturedResponse'
    },
  ],
};

@$core.Deprecated('Use stampReviewServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StampReviewServiceBase$messageJson = {
  '.tokuly.stamp.v1.ListReviewQueueRequest': ListReviewQueueRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.stamp.v1.ListReviewQueueResponse': ListReviewQueueResponse$json,
  '.tokuly.stamp.v1.ReviewItem': ReviewItem$json,
  '.tokuly.stamp.v1.Pack': Pack$json,
  '.tokuly.stamp.v1.PackSummary': PackSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.stamp.v1.PackViewerState': PackViewerState$json,
  '.tokuly.stamp.v1.Stamp': Stamp$json,
  '.tokuly.stamp.v1.PackReview': PackReview$json,
  '.tokuly.stamp.v1.ReviewRecord': ReviewRecord$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.stamp.v1.ApprovePackRequest': ApprovePackRequest$json,
  '.tokuly.stamp.v1.ApprovePackResponse': ApprovePackResponse$json,
  '.tokuly.stamp.v1.RejectPackRequest': RejectPackRequest$json,
  '.tokuly.stamp.v1.RejectPackResponse': RejectPackResponse$json,
  '.tokuly.stamp.v1.SetCreatorTrustedRequest': SetCreatorTrustedRequest$json,
  '.tokuly.stamp.v1.SetCreatorTrustedResponse': SetCreatorTrustedResponse$json,
  '.tokuly.stamp.v1.SetPackFeaturedRequest': SetPackFeaturedRequest$json,
  '.tokuly.stamp.v1.SetPackFeaturedResponse': SetPackFeaturedResponse$json,
};

/// Descriptor for `StampReviewService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List stampReviewServiceDescriptor = $convert.base64Decode(
    'ChJTdGFtcFJldmlld1NlcnZpY2USZAoPTGlzdFJldmlld1F1ZXVlEicudG9rdWx5LnN0YW1wLn'
    'YxLkxpc3RSZXZpZXdRdWV1ZVJlcXVlc3QaKC50b2t1bHkuc3RhbXAudjEuTGlzdFJldmlld1F1'
    'ZXVlUmVzcG9uc2USWAoLQXBwcm92ZVBhY2sSIy50b2t1bHkuc3RhbXAudjEuQXBwcm92ZVBhY2'
    'tSZXF1ZXN0GiQudG9rdWx5LnN0YW1wLnYxLkFwcHJvdmVQYWNrUmVzcG9uc2USVQoKUmVqZWN0'
    'UGFjaxIiLnRva3VseS5zdGFtcC52MS5SZWplY3RQYWNrUmVxdWVzdBojLnRva3VseS5zdGFtcC'
    '52MS5SZWplY3RQYWNrUmVzcG9uc2USagoRU2V0Q3JlYXRvclRydXN0ZWQSKS50b2t1bHkuc3Rh'
    'bXAudjEuU2V0Q3JlYXRvclRydXN0ZWRSZXF1ZXN0GioudG9rdWx5LnN0YW1wLnYxLlNldENyZW'
    'F0b3JUcnVzdGVkUmVzcG9uc2USZAoPU2V0UGFja0ZlYXR1cmVkEicudG9rdWx5LnN0YW1wLnYx'
    'LlNldFBhY2tGZWF0dXJlZFJlcXVlc3QaKC50b2t1bHkuc3RhbXAudjEuU2V0UGFja0ZlYXR1cm'
    'VkUmVzcG9uc2U=');
