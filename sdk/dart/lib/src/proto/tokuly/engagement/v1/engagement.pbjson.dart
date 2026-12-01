// This is a generated file - do not edit.
//
// Generated from tokuly/engagement/v1/engagement.proto.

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

@$core.Deprecated('Use commentStatusDescriptor instead')
const CommentStatus$json = {
  '1': 'CommentStatus',
  '2': [
    {'1': 'COMMENT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'COMMENT_STATUS_PUBLISHED', '2': 1},
    {'1': 'COMMENT_STATUS_HELD', '2': 2},
    {'1': 'COMMENT_STATUS_HIDDEN', '2': 3},
  ],
};

/// Descriptor for `CommentStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List commentStatusDescriptor = $convert.base64Decode(
    'Cg1Db21tZW50U3RhdHVzEh4KGkNPTU1FTlRfU1RBVFVTX1VOU1BFQ0lGSUVEEAASHAoYQ09NTU'
    'VOVF9TVEFUVVNfUFVCTElTSEVEEAESFwoTQ09NTUVOVF9TVEFUVVNfSEVMRBACEhkKFUNPTU1F'
    'TlRfU1RBVFVTX0hJRERFThAD');

@$core.Deprecated('Use holdReasonDescriptor instead')
const HoldReason$json = {
  '1': 'HoldReason',
  '2': [
    {'1': 'HOLD_REASON_UNSPECIFIED', '2': 0},
    {'1': 'HOLD_REASON_REVIEW_ALL', '2': 1},
    {'1': 'HOLD_REASON_BLOCKED_WORD', '2': 2},
    {'1': 'HOLD_REASON_LINK', '2': 3},
    {'1': 'HOLD_REASON_HIDDEN_BY_OWNER', '2': 4},
    {'1': 'HOLD_REASON_BLOCKED_COMMENTER', '2': 5},
  ],
};

/// Descriptor for `HoldReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List holdReasonDescriptor = $convert.base64Decode(
    'CgpIb2xkUmVhc29uEhsKF0hPTERfUkVBU09OX1VOU1BFQ0lGSUVEEAASGgoWSE9MRF9SRUFTT0'
    '5fUkVWSUVXX0FMTBABEhwKGEhPTERfUkVBU09OX0JMT0NLRURfV09SRBACEhQKEEhPTERfUkVB'
    'U09OX0xJTksQAxIfChtIT0xEX1JFQVNPTl9ISURERU5fQllfT1dORVIQBBIhCh1IT0xEX1JFQV'
    'NPTl9CTE9DS0VEX0NPTU1FTlRFUhAF');

@$core.Deprecated('Use commentSortDescriptor instead')
const CommentSort$json = {
  '1': 'CommentSort',
  '2': [
    {'1': 'COMMENT_SORT_UNSPECIFIED', '2': 0},
    {'1': 'COMMENT_SORT_TOP', '2': 1},
    {'1': 'COMMENT_SORT_NEWEST', '2': 2},
  ],
};

/// Descriptor for `CommentSort`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List commentSortDescriptor = $convert.base64Decode(
    'CgtDb21tZW50U29ydBIcChhDT01NRU5UX1NPUlRfVU5TUEVDSUZJRUQQABIUChBDT01NRU5UX1'
    'NPUlRfVE9QEAESFwoTQ09NTUVOVF9TT1JUX05FV0VTVBAC');

@$core.Deprecated('Use authorKindDescriptor instead')
const AuthorKind$json = {
  '1': 'AuthorKind',
  '2': [
    {'1': 'AUTHOR_KIND_UNSPECIFIED', '2': 0},
    {'1': 'AUTHOR_KIND_USER', '2': 1},
    {'1': 'AUTHOR_KIND_CHANNEL', '2': 2},
  ],
};

/// Descriptor for `AuthorKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List authorKindDescriptor = $convert.base64Decode(
    'CgpBdXRob3JLaW5kEhsKF0FVVEhPUl9LSU5EX1VOU1BFQ0lGSUVEEAASFAoQQVVUSE9SX0tJTk'
    'RfVVNFUhABEhcKE0FVVEhPUl9LSU5EX0NIQU5ORUwQAg==');

@$core.Deprecated('Use reactionKindDescriptor instead')
const ReactionKind$json = {
  '1': 'ReactionKind',
  '2': [
    {'1': 'REACTION_KIND_UNSPECIFIED', '2': 0},
    {'1': 'REACTION_KIND_LIKE', '2': 1},
    {'1': 'REACTION_KIND_DISLIKE', '2': 2},
    {'1': 'REACTION_KIND_EMOJI', '2': 3},
  ],
};

/// Descriptor for `ReactionKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List reactionKindDescriptor = $convert.base64Decode(
    'CgxSZWFjdGlvbktpbmQSHQoZUkVBQ1RJT05fS0lORF9VTlNQRUNJRklFRBAAEhYKElJFQUNUSU'
    '9OX0tJTkRfTElLRRABEhkKFVJFQUNUSU9OX0tJTkRfRElTTElLRRACEhcKE1JFQUNUSU9OX0tJ'
    'TkRfRU1PSkkQAw==');

@$core.Deprecated('Use shareTargetDescriptor instead')
const ShareTarget$json = {
  '1': 'ShareTarget',
  '2': [
    {'1': 'SHARE_TARGET_UNSPECIFIED', '2': 0},
    {'1': 'SHARE_TARGET_LINK_COPY', '2': 1},
    {'1': 'SHARE_TARGET_CHAT', '2': 2},
    {'1': 'SHARE_TARGET_EXTERNAL', '2': 3},
  ],
};

/// Descriptor for `ShareTarget`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List shareTargetDescriptor = $convert.base64Decode(
    'CgtTaGFyZVRhcmdldBIcChhTSEFSRV9UQVJHRVRfVU5TUEVDSUZJRUQQABIaChZTSEFSRV9UQV'
    'JHRVRfTElOS19DT1BZEAESFQoRU0hBUkVfVEFSR0VUX0NIQVQQAhIZChVTSEFSRV9UQVJHRVRf'
    'RVhURVJOQUwQAw==');

@$core.Deprecated('Use reportCategoryDescriptor instead')
const ReportCategory$json = {
  '1': 'ReportCategory',
  '2': [
    {'1': 'REPORT_CATEGORY_UNSPECIFIED', '2': 0},
    {'1': 'REPORT_CATEGORY_SPAM', '2': 1},
    {'1': 'REPORT_CATEGORY_HARASSMENT', '2': 2},
    {'1': 'REPORT_CATEGORY_HATE', '2': 3},
    {'1': 'REPORT_CATEGORY_SEXUAL', '2': 4},
    {'1': 'REPORT_CATEGORY_VIOLENCE', '2': 5},
    {'1': 'REPORT_CATEGORY_SELF_HARM', '2': 6},
    {'1': 'REPORT_CATEGORY_ILLEGAL', '2': 7},
    {'1': 'REPORT_CATEGORY_IMPERSONATION', '2': 8},
    {'1': 'REPORT_CATEGORY_COPYRIGHT', '2': 9},
    {'1': 'REPORT_CATEGORY_OTHER', '2': 10},
  ],
};

/// Descriptor for `ReportCategory`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List reportCategoryDescriptor = $convert.base64Decode(
    'Cg5SZXBvcnRDYXRlZ29yeRIfChtSRVBPUlRfQ0FURUdPUllfVU5TUEVDSUZJRUQQABIYChRSRV'
    'BPUlRfQ0FURUdPUllfU1BBTRABEh4KGlJFUE9SVF9DQVRFR09SWV9IQVJBU1NNRU5UEAISGAoU'
    'UkVQT1JUX0NBVEVHT1JZX0hBVEUQAxIaChZSRVBPUlRfQ0FURUdPUllfU0VYVUFMEAQSHAoYUk'
    'VQT1JUX0NBVEVHT1JZX1ZJT0xFTkNFEAUSHQoZUkVQT1JUX0NBVEVHT1JZX1NFTEZfSEFSTRAG'
    'EhsKF1JFUE9SVF9DQVRFR09SWV9JTExFR0FMEAcSIQodUkVQT1JUX0NBVEVHT1JZX0lNUEVSU0'
    '9OQVRJT04QCBIdChlSRVBPUlRfQ0FURUdPUllfQ09QWVJJR0hUEAkSGQoVUkVQT1JUX0NBVEVH'
    'T1JZX09USEVSEAo=');

@$core.Deprecated('Use reportStatusDescriptor instead')
const ReportStatus$json = {
  '1': 'ReportStatus',
  '2': [
    {'1': 'REPORT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'REPORT_STATUS_SUBMITTED', '2': 1},
    {'1': 'REPORT_STATUS_ACTION_TAKEN', '2': 2},
    {'1': 'REPORT_STATUS_NO_ACTION', '2': 3},
    {'1': 'REPORT_STATUS_SUPERSEDED', '2': 4},
  ],
};

/// Descriptor for `ReportStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List reportStatusDescriptor = $convert.base64Decode(
    'CgxSZXBvcnRTdGF0dXMSHQoZUkVQT1JUX1NUQVRVU19VTlNQRUNJRklFRBAAEhsKF1JFUE9SVF'
    '9TVEFUVVNfU1VCTUlUVEVEEAESHgoaUkVQT1JUX1NUQVRVU19BQ1RJT05fVEFLRU4QAhIbChdS'
    'RVBPUlRfU1RBVFVTX05PX0FDVElPThADEhwKGFJFUE9SVF9TVEFUVVNfU1VQRVJTRURFRBAE');

@$core.Deprecated('Use subjectPreviewDescriptor instead')
const SubjectPreview$json = {
  '1': 'SubjectPreview',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'path', '3': 3, '4': 1, '5': 9, '10': 'path'},
    {'1': 'image_url', '3': 4, '4': 1, '5': 9, '10': 'imageUrl'},
    {'1': 'available', '3': 5, '4': 1, '5': 8, '10': 'available'},
  ],
};

/// Descriptor for `SubjectPreview`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subjectPreviewDescriptor = $convert.base64Decode(
    'Cg5TdWJqZWN0UHJldmlldxI2CgdzdWJqZWN0GAEgASgLMhwudG9rdWx5LmNvbW1vbi52MS5TdW'
    'JqZWN0UmVmUgdzdWJqZWN0EhQKBXRpdGxlGAIgASgJUgV0aXRsZRISCgRwYXRoGAMgASgJUgRw'
    'YXRoEhsKCWltYWdlX3VybBgEIAEoCVIIaW1hZ2VVcmwSHAoJYXZhaWxhYmxlGAUgASgIUglhdm'
    'FpbGFibGU=');

@$core.Deprecated('Use commentViewerStateDescriptor instead')
const CommentViewerState$json = {
  '1': 'CommentViewerState',
  '2': [
    {
      '1': 'reaction',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reaction',
      '10': 'reaction'
    },
    {'1': 'is_author', '3': 2, '4': 1, '5': 8, '10': 'isAuthor'},
    {'1': 'can_edit', '3': 3, '4': 1, '5': 8, '10': 'canEdit'},
    {'1': 'can_delete', '3': 4, '4': 1, '5': 8, '10': 'canDelete'},
    {'1': 'can_moderate', '3': 5, '4': 1, '5': 8, '10': 'canModerate'},
  ],
};

/// Descriptor for `CommentViewerState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List commentViewerStateDescriptor = $convert.base64Decode(
    'ChJDb21tZW50Vmlld2VyU3RhdGUSOgoIcmVhY3Rpb24YASABKAsyHi50b2t1bHkuZW5nYWdlbW'
    'VudC52MS5SZWFjdGlvblIIcmVhY3Rpb24SGwoJaXNfYXV0aG9yGAIgASgIUghpc0F1dGhvchIZ'
    'CghjYW5fZWRpdBgDIAEoCFIHY2FuRWRpdBIdCgpjYW5fZGVsZXRlGAQgASgIUgljYW5EZWxldG'
    'USIQoMY2FuX21vZGVyYXRlGAUgASgIUgtjYW5Nb2RlcmF0ZQ==');

@$core.Deprecated('Use commentDescriptor instead')
const Comment$json = {
  '1': 'Comment',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'subject',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'parent_id', '3': 3, '4': 1, '5': 9, '10': 'parentId'},
    {
      '1': 'author',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Author',
      '10': 'author'
    },
    {'1': 'text', '3': 5, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'mentions',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'mentions'
    },
    {
      '1': 'stamp',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {
      '1': 'image',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {
      '1': 'timestamp_seconds',
      '3': 9,
      '4': 1,
      '5': 5,
      '9': 0,
      '10': 'timestampSeconds',
      '17': true
    },
    {
      '1': 'status',
      '3': 10,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.CommentStatus',
      '10': 'status'
    },
    {'1': 'like_count', '3': 11, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'dislike_count', '3': 12, '4': 1, '5': 3, '10': 'dislikeCount'},
    {'1': 'reply_count', '3': 13, '4': 1, '5': 5, '10': 'replyCount'},
    {'1': 'pinned', '3': 14, '4': 1, '5': 8, '10': 'pinned'},
    {'1': 'hearted', '3': 15, '4': 1, '5': 8, '10': 'hearted'},
    {'1': 'edited', '3': 16, '4': 1, '5': 8, '10': 'edited'},
    {
      '1': 'created_at',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'edited_at',
      '3': 18,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'editedAt'
    },
    {
      '1': 'reply_to',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Author',
      '10': 'replyTo'
    },
    {
      '1': 'viewer',
      '3': 20,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.CommentViewerState',
      '10': 'viewer'
    },
    {
      '1': 'hold_reason',
      '3': 21,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.HoldReason',
      '10': 'holdReason'
    },
  ],
  '8': [
    {'1': '_timestamp_seconds'},
  ],
};

/// Descriptor for `Comment`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List commentDescriptor = $convert.base64Decode(
    'CgdDb21tZW50Eg4KAmlkGAEgASgJUgJpZBI2CgdzdWJqZWN0GAIgASgLMhwudG9rdWx5LmNvbW'
    '1vbi52MS5TdWJqZWN0UmVmUgdzdWJqZWN0EhsKCXBhcmVudF9pZBgDIAEoCVIIcGFyZW50SWQS'
    'MAoGYXV0aG9yGAQgASgLMhgudG9rdWx5LmNvbW1vbi52MS5BdXRob3JSBmF1dGhvchISCgR0ZX'
    'h0GAUgASgJUgR0ZXh0EjkKCG1lbnRpb25zGAYgAygLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2Vy'
    'U3VtbWFyeVIIbWVudGlvbnMSMAoFc3RhbXAYByABKAsyGi50b2t1bHkuY29tbW9uLnYxLlN0YW'
    '1wUmVmUgVzdGFtcBItCgVpbWFnZRgIIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBWlt'
    'YWdlEjAKEXRpbWVzdGFtcF9zZWNvbmRzGAkgASgFSABSEHRpbWVzdGFtcFNlY29uZHOIAQESOw'
    'oGc3RhdHVzGAogASgOMiMudG9rdWx5LmVuZ2FnZW1lbnQudjEuQ29tbWVudFN0YXR1c1IGc3Rh'
    'dHVzEh0KCmxpa2VfY291bnQYCyABKANSCWxpa2VDb3VudBIjCg1kaXNsaWtlX2NvdW50GAwgAS'
    'gDUgxkaXNsaWtlQ291bnQSHwoLcmVwbHlfY291bnQYDSABKAVSCnJlcGx5Q291bnQSFgoGcGlu'
    'bmVkGA4gASgIUgZwaW5uZWQSGAoHaGVhcnRlZBgPIAEoCFIHaGVhcnRlZBIWCgZlZGl0ZWQYEC'
    'ABKAhSBmVkaXRlZBI5CgpjcmVhdGVkX2F0GBEgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVz'
    'dGFtcFIJY3JlYXRlZEF0EjcKCWVkaXRlZF9hdBgSIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW'
    '1lc3RhbXBSCGVkaXRlZEF0EjMKCHJlcGx5X3RvGBMgASgLMhgudG9rdWx5LmNvbW1vbi52MS5B'
    'dXRob3JSB3JlcGx5VG8SQAoGdmlld2VyGBQgASgLMigudG9rdWx5LmVuZ2FnZW1lbnQudjEuQ2'
    '9tbWVudFZpZXdlclN0YXRlUgZ2aWV3ZXISQQoLaG9sZF9yZWFzb24YFSABKA4yIC50b2t1bHku'
    'ZW5nYWdlbWVudC52MS5Ib2xkUmVhc29uUgpob2xkUmVhc29uQhQKEl90aW1lc3RhbXBfc2Vjb2'
    '5kcw==');

@$core.Deprecated('Use commentInContextDescriptor instead')
const CommentInContext$json = {
  '1': 'CommentInContext',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
    {
      '1': 'subject',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.SubjectPreview',
      '10': 'subject'
    },
  ],
};

/// Descriptor for `CommentInContext`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List commentInContextDescriptor = $convert.base64Decode(
    'ChBDb21tZW50SW5Db250ZXh0EjcKB2NvbW1lbnQYASABKAsyHS50b2t1bHkuZW5nYWdlbWVudC'
    '52MS5Db21tZW50Ugdjb21tZW50Ej4KB3N1YmplY3QYAiABKAsyJC50b2t1bHkuZW5nYWdlbWVu'
    'dC52MS5TdWJqZWN0UHJldmlld1IHc3ViamVjdA==');

@$core.Deprecated('Use listCommentsRequestDescriptor instead')
const ListCommentsRequest$json = {
  '1': 'ListCommentsRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {
      '1': 'sort',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.CommentSort',
      '10': 'sort'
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

/// Descriptor for `ListCommentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCommentsRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0Q29tbWVudHNSZXF1ZXN0EjYKB3N1YmplY3QYASABKAsyHC50b2t1bHkuY29tbW9uLn'
    'YxLlN1YmplY3RSZWZSB3N1YmplY3QSNQoEc29ydBgCIAEoDjIhLnRva3VseS5lbmdhZ2VtZW50'
    'LnYxLkNvbW1lbnRTb3J0UgRzb3J0EjEKBHBhZ2UYAyABKAsyHS50b2t1bHkuY29tbW9uLnYxLl'
    'BhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listCommentsResponseDescriptor instead')
const ListCommentsResponse$json = {
  '1': 'ListCommentsResponse',
  '2': [
    {
      '1': 'comments',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comments'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'total_count', '3': 3, '4': 1, '5': 3, '10': 'totalCount'},
    {'1': 'comments_enabled', '3': 4, '4': 1, '5': 8, '10': 'commentsEnabled'},
    {
      '1': 'viewer_can_moderate',
      '3': 5,
      '4': 1,
      '5': 8,
      '10': 'viewerCanModerate'
    },
  ],
};

/// Descriptor for `ListCommentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCommentsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0Q29tbWVudHNSZXNwb25zZRI5Cghjb21tZW50cxgBIAMoCzIdLnRva3VseS5lbmdhZ2'
    'VtZW50LnYxLkNvbW1lbnRSCGNvbW1lbnRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9u'
    'LnYxLlBhZ2VJbmZvUgRwYWdlEh8KC3RvdGFsX2NvdW50GAMgASgDUgp0b3RhbENvdW50EikKEG'
    'NvbW1lbnRzX2VuYWJsZWQYBCABKAhSD2NvbW1lbnRzRW5hYmxlZBIuChN2aWV3ZXJfY2FuX21v'
    'ZGVyYXRlGAUgASgIUhF2aWV3ZXJDYW5Nb2RlcmF0ZQ==');

@$core.Deprecated('Use listRepliesRequestDescriptor instead')
const ListRepliesRequest$json = {
  '1': 'ListRepliesRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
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

/// Descriptor for `ListRepliesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRepliesRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0UmVwbGllc1JlcXVlc3QSHQoKY29tbWVudF9pZBgBIAEoCVIJY29tbWVudElkEjEKBH'
    'BhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listRepliesResponseDescriptor instead')
const ListRepliesResponse$json = {
  '1': 'ListRepliesResponse',
  '2': [
    {
      '1': 'replies',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'replies'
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

/// Descriptor for `ListRepliesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRepliesResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0UmVwbGllc1Jlc3BvbnNlEjcKB3JlcGxpZXMYASADKAsyHS50b2t1bHkuZW5nYWdlbW'
    'VudC52MS5Db21tZW50UgdyZXBsaWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYx'
    'LlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use getCommentRequestDescriptor instead')
const GetCommentRequest$json = {
  '1': 'GetCommentRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
  ],
};

/// Descriptor for `GetCommentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCommentRequestDescriptor = $convert.base64Decode(
    'ChFHZXRDb21tZW50UmVxdWVzdBIdCgpjb21tZW50X2lkGAEgASgJUgljb21tZW50SWQ=');

@$core.Deprecated('Use getCommentResponseDescriptor instead')
const GetCommentResponse$json = {
  '1': 'GetCommentResponse',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
    {
      '1': 'parent',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'parent'
    },
    {
      '1': 'subject',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.SubjectPreview',
      '10': 'subject'
    },
  ],
};

/// Descriptor for `GetCommentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCommentResponseDescriptor = $convert.base64Decode(
    'ChJHZXRDb21tZW50UmVzcG9uc2USNwoHY29tbWVudBgBIAEoCzIdLnRva3VseS5lbmdhZ2VtZW'
    '50LnYxLkNvbW1lbnRSB2NvbW1lbnQSNQoGcGFyZW50GAIgASgLMh0udG9rdWx5LmVuZ2FnZW1l'
    'bnQudjEuQ29tbWVudFIGcGFyZW50Ej4KB3N1YmplY3QYAyABKAsyJC50b2t1bHkuZW5nYWdlbW'
    'VudC52MS5TdWJqZWN0UHJldmlld1IHc3ViamVjdA==');

@$core.Deprecated('Use createCommentRequestDescriptor instead')
const CreateCommentRequest$json = {
  '1': 'CreateCommentRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'parent_id', '3': 2, '4': 1, '5': 9, '10': 'parentId'},
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {'1': 'stamp_id', '3': 4, '4': 1, '5': 9, '10': 'stampId'},
    {'1': 'image_asset_id', '3': 5, '4': 1, '5': 9, '10': 'imageAssetId'},
    {
      '1': 'timestamp_seconds',
      '3': 6,
      '4': 1,
      '5': 5,
      '9': 0,
      '10': 'timestampSeconds',
      '17': true
    },
    {'1': 'channel_id', '3': 7, '4': 1, '5': 9, '10': 'channelId'},
  ],
  '8': [
    {'1': '_timestamp_seconds'},
  ],
};

/// Descriptor for `CreateCommentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCommentRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVDb21tZW50UmVxdWVzdBI2CgdzdWJqZWN0GAEgASgLMhwudG9rdWx5LmNvbW1vbi'
    '52MS5TdWJqZWN0UmVmUgdzdWJqZWN0EhsKCXBhcmVudF9pZBgCIAEoCVIIcGFyZW50SWQSEgoE'
    'dGV4dBgDIAEoCVIEdGV4dBIZCghzdGFtcF9pZBgEIAEoCVIHc3RhbXBJZBIkCg5pbWFnZV9hc3'
    'NldF9pZBgFIAEoCVIMaW1hZ2VBc3NldElkEjAKEXRpbWVzdGFtcF9zZWNvbmRzGAYgASgFSABS'
    'EHRpbWVzdGFtcFNlY29uZHOIAQESHQoKY2hhbm5lbF9pZBgHIAEoCVIJY2hhbm5lbElkQhQKEl'
    '90aW1lc3RhbXBfc2Vjb25kcw==');

@$core.Deprecated('Use createCommentResponseDescriptor instead')
const CreateCommentResponse$json = {
  '1': 'CreateCommentResponse',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `CreateCommentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCommentResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVDb21tZW50UmVzcG9uc2USNwoHY29tbWVudBgBIAEoCzIdLnRva3VseS5lbmdhZ2'
    'VtZW50LnYxLkNvbW1lbnRSB2NvbW1lbnQ=');

@$core.Deprecated('Use updateCommentRequestDescriptor instead')
const UpdateCommentRequest$json = {
  '1': 'UpdateCommentRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
  ],
};

/// Descriptor for `UpdateCommentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCommentRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVDb21tZW50UmVxdWVzdBIdCgpjb21tZW50X2lkGAEgASgJUgljb21tZW50SWQSEg'
    'oEdGV4dBgCIAEoCVIEdGV4dA==');

@$core.Deprecated('Use updateCommentResponseDescriptor instead')
const UpdateCommentResponse$json = {
  '1': 'UpdateCommentResponse',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `UpdateCommentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCommentResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVDb21tZW50UmVzcG9uc2USNwoHY29tbWVudBgBIAEoCzIdLnRva3VseS5lbmdhZ2'
    'VtZW50LnYxLkNvbW1lbnRSB2NvbW1lbnQ=');

@$core.Deprecated('Use deleteCommentRequestDescriptor instead')
const DeleteCommentRequest$json = {
  '1': 'DeleteCommentRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
  ],
};

/// Descriptor for `DeleteCommentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCommentRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVDb21tZW50UmVxdWVzdBIdCgpjb21tZW50X2lkGAEgASgJUgljb21tZW50SWQ=');

@$core.Deprecated('Use deleteCommentResponseDescriptor instead')
const DeleteCommentResponse$json = {
  '1': 'DeleteCommentResponse',
  '2': [
    {'1': 'removed_count', '3': 1, '4': 1, '5': 5, '10': 'removedCount'},
  ],
};

/// Descriptor for `DeleteCommentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCommentResponseDescriptor = $convert.base64Decode(
    'ChVEZWxldGVDb21tZW50UmVzcG9uc2USIwoNcmVtb3ZlZF9jb3VudBgBIAEoBVIMcmVtb3ZlZE'
    'NvdW50');

@$core.Deprecated('Use pinCommentRequestDescriptor instead')
const PinCommentRequest$json = {
  '1': 'PinCommentRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
  ],
};

/// Descriptor for `PinCommentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinCommentRequestDescriptor = $convert.base64Decode(
    'ChFQaW5Db21tZW50UmVxdWVzdBIdCgpjb21tZW50X2lkGAEgASgJUgljb21tZW50SWQ=');

@$core.Deprecated('Use pinCommentResponseDescriptor instead')
const PinCommentResponse$json = {
  '1': 'PinCommentResponse',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `PinCommentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinCommentResponseDescriptor = $convert.base64Decode(
    'ChJQaW5Db21tZW50UmVzcG9uc2USNwoHY29tbWVudBgBIAEoCzIdLnRva3VseS5lbmdhZ2VtZW'
    '50LnYxLkNvbW1lbnRSB2NvbW1lbnQ=');

@$core.Deprecated('Use unpinCommentRequestDescriptor instead')
const UnpinCommentRequest$json = {
  '1': 'UnpinCommentRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
  ],
};

/// Descriptor for `UnpinCommentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinCommentRequestDescriptor = $convert.base64Decode(
    'ChNVbnBpbkNvbW1lbnRSZXF1ZXN0Eh0KCmNvbW1lbnRfaWQYASABKAlSCWNvbW1lbnRJZA==');

@$core.Deprecated('Use unpinCommentResponseDescriptor instead')
const UnpinCommentResponse$json = {
  '1': 'UnpinCommentResponse',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `UnpinCommentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinCommentResponseDescriptor = $convert.base64Decode(
    'ChRVbnBpbkNvbW1lbnRSZXNwb25zZRI3Cgdjb21tZW50GAEgASgLMh0udG9rdWx5LmVuZ2FnZW'
    '1lbnQudjEuQ29tbWVudFIHY29tbWVudA==');

@$core.Deprecated('Use setCommentHeartRequestDescriptor instead')
const SetCommentHeartRequest$json = {
  '1': 'SetCommentHeartRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
    {'1': 'hearted', '3': 2, '4': 1, '5': 8, '10': 'hearted'},
  ],
};

/// Descriptor for `SetCommentHeartRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setCommentHeartRequestDescriptor =
    $convert.base64Decode(
        'ChZTZXRDb21tZW50SGVhcnRSZXF1ZXN0Eh0KCmNvbW1lbnRfaWQYASABKAlSCWNvbW1lbnRJZB'
        'IYCgdoZWFydGVkGAIgASgIUgdoZWFydGVk');

@$core.Deprecated('Use setCommentHeartResponseDescriptor instead')
const SetCommentHeartResponse$json = {
  '1': 'SetCommentHeartResponse',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `SetCommentHeartResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setCommentHeartResponseDescriptor =
    $convert.base64Decode(
        'ChdTZXRDb21tZW50SGVhcnRSZXNwb25zZRI3Cgdjb21tZW50GAEgASgLMh0udG9rdWx5LmVuZ2'
        'FnZW1lbnQudjEuQ29tbWVudFIHY29tbWVudA==');

@$core.Deprecated('Use listMyCommentsRequestDescriptor instead')
const ListMyCommentsRequest$json = {
  '1': 'ListMyCommentsRequest',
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

/// Descriptor for `ListMyCommentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyCommentsRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0TXlDb21tZW50c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udj'
    'EuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listMyCommentsResponseDescriptor instead')
const ListMyCommentsResponse$json = {
  '1': 'ListMyCommentsResponse',
  '2': [
    {
      '1': 'comments',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.CommentInContext',
      '10': 'comments'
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

/// Descriptor for `ListMyCommentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyCommentsResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0TXlDb21tZW50c1Jlc3BvbnNlEkIKCGNvbW1lbnRzGAEgAygLMiYudG9rdWx5LmVuZ2'
    'FnZW1lbnQudjEuQ29tbWVudEluQ29udGV4dFIIY29tbWVudHMSLgoEcGFnZRgCIAEoCzIaLnRv'
    'a3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use moderationSettingsDescriptor instead')
const ModerationSettings$json = {
  '1': 'ModerationSettings',
  '2': [
    {'1': 'hold_all', '3': 1, '4': 1, '5': 8, '10': 'holdAll'},
    {'1': 'hold_links', '3': 2, '4': 1, '5': 8, '10': 'holdLinks'},
    {'1': 'blocked_words', '3': 3, '4': 3, '5': 9, '10': 'blockedWords'},
  ],
};

/// Descriptor for `ModerationSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moderationSettingsDescriptor = $convert.base64Decode(
    'ChJNb2RlcmF0aW9uU2V0dGluZ3MSGQoIaG9sZF9hbGwYASABKAhSB2hvbGRBbGwSHQoKaG9sZF'
    '9saW5rcxgCIAEoCFIJaG9sZExpbmtzEiMKDWJsb2NrZWRfd29yZHMYAyADKAlSDGJsb2NrZWRX'
    'b3Jkcw==');

@$core.Deprecated('Use blockedCommenterDescriptor instead')
const BlockedCommenter$json = {
  '1': 'BlockedCommenter',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'commenter',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Author',
      '10': 'commenter'
    },
    {
      '1': 'created_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `BlockedCommenter`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockedCommenterDescriptor = $convert.base64Decode(
    'ChBCbG9ja2VkQ29tbWVudGVyEg4KAmlkGAEgASgJUgJpZBI2Cgljb21tZW50ZXIYAiABKAsyGC'
    '50b2t1bHkuY29tbW9uLnYxLkF1dGhvclIJY29tbWVudGVyEjkKCmNyZWF0ZWRfYXQYAyABKAsy'
    'Gi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQ=');

@$core.Deprecated('Use listReceivedCommentsRequestDescriptor instead')
const ListReceivedCommentsRequest$json = {
  '1': 'ListReceivedCommentsRequest',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.CommentStatus',
      '10': 'status'
    },
    {
      '1': 'subject',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'query', '3': 3, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'author_of_comment_id',
      '3': 4,
      '4': 1,
      '5': 9,
      '10': 'authorOfCommentId'
    },
    {
      '1': 'author_kind',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.AuthorKind',
      '10': 'authorKind'
    },
    {
      '1': 'created_after',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAfter'
    },
    {
      '1': 'created_before',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdBefore'
    },
    {
      '1': 'page',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListReceivedCommentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReceivedCommentsRequestDescriptor = $convert.base64Decode(
    'ChtMaXN0UmVjZWl2ZWRDb21tZW50c1JlcXVlc3QSOwoGc3RhdHVzGAEgASgOMiMudG9rdWx5Lm'
    'VuZ2FnZW1lbnQudjEuQ29tbWVudFN0YXR1c1IGc3RhdHVzEjYKB3N1YmplY3QYAiABKAsyHC50'
    'b2t1bHkuY29tbW9uLnYxLlN1YmplY3RSZWZSB3N1YmplY3QSFAoFcXVlcnkYAyABKAlSBXF1ZX'
    'J5Ei8KFGF1dGhvcl9vZl9jb21tZW50X2lkGAQgASgJUhFhdXRob3JPZkNvbW1lbnRJZBJBCgth'
    'dXRob3Jfa2luZBgFIAEoDjIgLnRva3VseS5lbmdhZ2VtZW50LnYxLkF1dGhvcktpbmRSCmF1dG'
    'hvcktpbmQSPwoNY3JlYXRlZF9hZnRlchgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSDGNyZWF0ZWRBZnRlchJBCg5jcmVhdGVkX2JlZm9yZRgHIAEoCzIaLmdvb2dsZS5wcm90b2'
    'J1Zi5UaW1lc3RhbXBSDWNyZWF0ZWRCZWZvcmUSMQoEcGFnZRgIIAEoCzIdLnRva3VseS5jb21t'
    'b24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listReceivedCommentsResponseDescriptor instead')
const ListReceivedCommentsResponse$json = {
  '1': 'ListReceivedCommentsResponse',
  '2': [
    {
      '1': 'comments',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.CommentInContext',
      '10': 'comments'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'held_count', '3': 3, '4': 1, '5': 3, '10': 'heldCount'},
  ],
};

/// Descriptor for `ListReceivedCommentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReceivedCommentsResponseDescriptor = $convert.base64Decode(
    'ChxMaXN0UmVjZWl2ZWRDb21tZW50c1Jlc3BvbnNlEkIKCGNvbW1lbnRzGAEgAygLMiYudG9rdW'
    'x5LmVuZ2FnZW1lbnQudjEuQ29tbWVudEluQ29udGV4dFIIY29tbWVudHMSLgoEcGFnZRgCIAEo'
    'CzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2USHQoKaGVsZF9jb3VudBgDIAEoA1'
    'IJaGVsZENvdW50');

@$core.Deprecated('Use approveCommentRequestDescriptor instead')
const ApproveCommentRequest$json = {
  '1': 'ApproveCommentRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
  ],
};

/// Descriptor for `ApproveCommentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveCommentRequestDescriptor = $convert.base64Decode(
    'ChVBcHByb3ZlQ29tbWVudFJlcXVlc3QSHQoKY29tbWVudF9pZBgBIAEoCVIJY29tbWVudElk');

@$core.Deprecated('Use approveCommentResponseDescriptor instead')
const ApproveCommentResponse$json = {
  '1': 'ApproveCommentResponse',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `ApproveCommentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveCommentResponseDescriptor =
    $convert.base64Decode(
        'ChZBcHByb3ZlQ29tbWVudFJlc3BvbnNlEjcKB2NvbW1lbnQYASABKAsyHS50b2t1bHkuZW5nYW'
        'dlbWVudC52MS5Db21tZW50Ugdjb21tZW50');

@$core.Deprecated('Use hideCommentRequestDescriptor instead')
const HideCommentRequest$json = {
  '1': 'HideCommentRequest',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
  ],
};

/// Descriptor for `HideCommentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hideCommentRequestDescriptor =
    $convert.base64Decode(
        'ChJIaWRlQ29tbWVudFJlcXVlc3QSHQoKY29tbWVudF9pZBgBIAEoCVIJY29tbWVudElk');

@$core.Deprecated('Use hideCommentResponseDescriptor instead')
const HideCommentResponse$json = {
  '1': 'HideCommentResponse',
  '2': [
    {
      '1': 'comment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `HideCommentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hideCommentResponseDescriptor = $convert.base64Decode(
    'ChNIaWRlQ29tbWVudFJlc3BvbnNlEjcKB2NvbW1lbnQYASABKAsyHS50b2t1bHkuZW5nYWdlbW'
    'VudC52MS5Db21tZW50Ugdjb21tZW50');

@$core.Deprecated('Use getModerationSettingsRequestDescriptor instead')
const GetModerationSettingsRequest$json = {
  '1': 'GetModerationSettingsRequest',
};

/// Descriptor for `GetModerationSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getModerationSettingsRequestDescriptor =
    $convert.base64Decode('ChxHZXRNb2RlcmF0aW9uU2V0dGluZ3NSZXF1ZXN0');

@$core.Deprecated('Use getModerationSettingsResponseDescriptor instead')
const GetModerationSettingsResponse$json = {
  '1': 'GetModerationSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ModerationSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetModerationSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getModerationSettingsResponseDescriptor =
    $convert.base64Decode(
        'Ch1HZXRNb2RlcmF0aW9uU2V0dGluZ3NSZXNwb25zZRJECghzZXR0aW5ncxgBIAEoCzIoLnRva3'
        'VseS5lbmdhZ2VtZW50LnYxLk1vZGVyYXRpb25TZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use updateModerationSettingsRequestDescriptor instead')
const UpdateModerationSettingsRequest$json = {
  '1': 'UpdateModerationSettingsRequest',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ModerationSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateModerationSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateModerationSettingsRequestDescriptor =
    $convert.base64Decode(
        'Ch9VcGRhdGVNb2RlcmF0aW9uU2V0dGluZ3NSZXF1ZXN0EkQKCHNldHRpbmdzGAEgASgLMigudG'
        '9rdWx5LmVuZ2FnZW1lbnQudjEuTW9kZXJhdGlvblNldHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use updateModerationSettingsResponseDescriptor instead')
const UpdateModerationSettingsResponse$json = {
  '1': 'UpdateModerationSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ModerationSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateModerationSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateModerationSettingsResponseDescriptor =
    $convert.base64Decode(
        'CiBVcGRhdGVNb2RlcmF0aW9uU2V0dGluZ3NSZXNwb25zZRJECghzZXR0aW5ncxgBIAEoCzIoLn'
        'Rva3VseS5lbmdhZ2VtZW50LnYxLk1vZGVyYXRpb25TZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use blockCommenterRequestDescriptor instead')
const BlockCommenterRequest$json = {
  '1': 'BlockCommenterRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'userId'},
    {'1': 'comment_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'commentId'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `BlockCommenterRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockCommenterRequestDescriptor = $convert.base64Decode(
    'ChVCbG9ja0NvbW1lbnRlclJlcXVlc3QSGQoHdXNlcl9pZBgBIAEoCUgAUgZ1c2VySWQSHwoKY2'
    '9tbWVudF9pZBgCIAEoCUgAUgljb21tZW50SWRCCAoGdGFyZ2V0');

@$core.Deprecated('Use blockCommenterResponseDescriptor instead')
const BlockCommenterResponse$json = {
  '1': 'BlockCommenterResponse',
  '2': [
    {
      '1': 'blocked',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.BlockedCommenter',
      '10': 'blocked'
    },
  ],
};

/// Descriptor for `BlockCommenterResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockCommenterResponseDescriptor =
    $convert.base64Decode(
        'ChZCbG9ja0NvbW1lbnRlclJlc3BvbnNlEkAKB2Jsb2NrZWQYASABKAsyJi50b2t1bHkuZW5nYW'
        'dlbWVudC52MS5CbG9ja2VkQ29tbWVudGVyUgdibG9ja2Vk');

@$core.Deprecated('Use unblockCommenterRequestDescriptor instead')
const UnblockCommenterRequest$json = {
  '1': 'UnblockCommenterRequest',
  '2': [
    {'1': 'block_id', '3': 1, '4': 1, '5': 9, '10': 'blockId'},
  ],
};

/// Descriptor for `UnblockCommenterRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unblockCommenterRequestDescriptor =
    $convert.base64Decode(
        'ChdVbmJsb2NrQ29tbWVudGVyUmVxdWVzdBIZCghibG9ja19pZBgBIAEoCVIHYmxvY2tJZA==');

@$core.Deprecated('Use unblockCommenterResponseDescriptor instead')
const UnblockCommenterResponse$json = {
  '1': 'UnblockCommenterResponse',
};

/// Descriptor for `UnblockCommenterResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unblockCommenterResponseDescriptor =
    $convert.base64Decode('ChhVbmJsb2NrQ29tbWVudGVyUmVzcG9uc2U=');

@$core.Deprecated('Use listBlockedCommentersRequestDescriptor instead')
const ListBlockedCommentersRequest$json = {
  '1': 'ListBlockedCommentersRequest',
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

/// Descriptor for `ListBlockedCommentersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBlockedCommentersRequestDescriptor =
    $convert.base64Decode(
        'ChxMaXN0QmxvY2tlZENvbW1lbnRlcnNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY2'
        '9tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listBlockedCommentersResponseDescriptor instead')
const ListBlockedCommentersResponse$json = {
  '1': 'ListBlockedCommentersResponse',
  '2': [
    {
      '1': 'commenters',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.BlockedCommenter',
      '10': 'commenters'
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

/// Descriptor for `ListBlockedCommentersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBlockedCommentersResponseDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0QmxvY2tlZENvbW1lbnRlcnNSZXNwb25zZRJGCgpjb21tZW50ZXJzGAEgAygLMiYudG'
        '9rdWx5LmVuZ2FnZW1lbnQudjEuQmxvY2tlZENvbW1lbnRlclIKY29tbWVudGVycxIuCgRwYWdl'
        'GAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use reactionDescriptor instead')
const Reaction$json = {
  '1': 'Reaction',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.ReactionKind',
      '10': 'kind'
    },
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'custom',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionEmoji',
      '10': 'custom'
    },
  ],
};

/// Descriptor for `Reaction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionDescriptor = $convert.base64Decode(
    'CghSZWFjdGlvbhI2CgRraW5kGAEgASgOMiIudG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVhY3Rpb2'
    '5LaW5kUgRraW5kEhQKBWVtb2ppGAIgASgJUgVlbW9qaRI7CgZjdXN0b20YAyABKAsyIy50b2t1'
    'bHkuZW5nYWdlbWVudC52MS5SZWFjdGlvbkVtb2ppUgZjdXN0b20=');

@$core.Deprecated('Use reactionEmojiDescriptor instead')
const ReactionEmoji$json = {
  '1': 'ReactionEmoji',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'image',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'static_url', '3': 3, '4': 1, '5': 9, '10': 'staticUrl'},
    {'1': 'animated', '3': 4, '4': 1, '5': 8, '10': 'animated'},
    {'1': 'sensitive', '3': 5, '4': 1, '5': 8, '10': 'sensitive'},
    {'1': 'available', '3': 6, '4': 1, '5': 8, '10': 'available'},
  ],
};

/// Descriptor for `ReactionEmoji`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionEmojiDescriptor = $convert.base64Decode(
    'Cg1SZWFjdGlvbkVtb2ppEhIKBG5hbWUYASABKAlSBG5hbWUSLQoFaW1hZ2UYAiABKAsyFy50b2'
    't1bHkuY29tbW9uLnYxLkltYWdlUgVpbWFnZRIdCgpzdGF0aWNfdXJsGAMgASgJUglzdGF0aWNV'
    'cmwSGgoIYW5pbWF0ZWQYBCABKAhSCGFuaW1hdGVkEhwKCXNlbnNpdGl2ZRgFIAEoCFIJc2Vuc2'
    'l0aXZlEhwKCWF2YWlsYWJsZRgGIAEoCFIJYXZhaWxhYmxl');

@$core.Deprecated('Use emojiCountDescriptor instead')
const EmojiCount$json = {
  '1': 'EmojiCount',
  '2': [
    {'1': 'emoji', '3': 1, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'count', '3': 2, '4': 1, '5': 3, '10': 'count'},
    {
      '1': 'custom',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionEmoji',
      '10': 'custom'
    },
  ],
};

/// Descriptor for `EmojiCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List emojiCountDescriptor = $convert.base64Decode(
    'CgpFbW9qaUNvdW50EhQKBWVtb2ppGAEgASgJUgVlbW9qaRIUCgVjb3VudBgCIAEoA1IFY291bn'
    'QSOwoGY3VzdG9tGAMgASgLMiMudG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVhY3Rpb25FbW9qaVIG'
    'Y3VzdG9t');

@$core.Deprecated('Use reactionRulesDescriptor instead')
const ReactionRules$json = {
  '1': 'ReactionRules',
  '2': [
    {'1': 'emoji', '3': 1, '4': 1, '5': 8, '10': 'emoji'},
    {'1': 'multiple', '3': 2, '4': 1, '5': 8, '10': 'multiple'},
    {'1': 'max_per_person', '3': 3, '4': 1, '5': 5, '10': 'maxPerPerson'},
    {
      '1': 'max_distinct_emoji',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'maxDistinctEmoji'
    },
    {'1': 'custom_emoji', '3': 5, '4': 1, '5': 8, '10': 'customEmoji'},
    {'1': 'sensitive_emoji', '3': 6, '4': 1, '5': 8, '10': 'sensitiveEmoji'},
  ],
};

/// Descriptor for `ReactionRules`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionRulesDescriptor = $convert.base64Decode(
    'Cg1SZWFjdGlvblJ1bGVzEhQKBWVtb2ppGAEgASgIUgVlbW9qaRIaCghtdWx0aXBsZRgCIAEoCF'
    'IIbXVsdGlwbGUSJAoObWF4X3Blcl9wZXJzb24YAyABKAVSDG1heFBlclBlcnNvbhIsChJtYXhf'
    'ZGlzdGluY3RfZW1vamkYBCABKAVSEG1heERpc3RpbmN0RW1vamkSIQoMY3VzdG9tX2Vtb2ppGA'
    'UgASgIUgtjdXN0b21FbW9qaRInCg9zZW5zaXRpdmVfZW1vamkYBiABKAhSDnNlbnNpdGl2ZUVt'
    'b2pp');

@$core.Deprecated('Use reactionSummaryDescriptor instead')
const ReactionSummary$json = {
  '1': 'ReactionSummary',
  '2': [
    {'1': 'like_count', '3': 1, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'dislike_count', '3': 2, '4': 1, '5': 3, '10': 'dislikeCount'},
    {
      '1': 'emoji_counts',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.EmojiCount',
      '10': 'emojiCounts'
    },
    {'1': 'emoji_total', '3': 4, '4': 1, '5': 3, '10': 'emojiTotal'},
    {'1': 'distinct_emoji', '3': 8, '4': 1, '5': 5, '10': 'distinctEmoji'},
    {
      '1': 'viewer_reaction',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reaction',
      '10': 'viewerReaction'
    },
    {
      '1': 'viewer_reactions',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reaction',
      '10': 'viewerReactions'
    },
    {
      '1': 'rules',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionRules',
      '10': 'rules'
    },
  ],
};

/// Descriptor for `ReactionSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionSummaryDescriptor = $convert.base64Decode(
    'Cg9SZWFjdGlvblN1bW1hcnkSHQoKbGlrZV9jb3VudBgBIAEoA1IJbGlrZUNvdW50EiMKDWRpc2'
    'xpa2VfY291bnQYAiABKANSDGRpc2xpa2VDb3VudBJDCgxlbW9qaV9jb3VudHMYAyADKAsyIC50'
    'b2t1bHkuZW5nYWdlbWVudC52MS5FbW9qaUNvdW50UgtlbW9qaUNvdW50cxIfCgtlbW9qaV90b3'
    'RhbBgEIAEoA1IKZW1vamlUb3RhbBIlCg5kaXN0aW5jdF9lbW9qaRgIIAEoBVINZGlzdGluY3RF'
    'bW9qaRJHCg92aWV3ZXJfcmVhY3Rpb24YBSABKAsyHi50b2t1bHkuZW5nYWdlbWVudC52MS5SZW'
    'FjdGlvblIOdmlld2VyUmVhY3Rpb24SSQoQdmlld2VyX3JlYWN0aW9ucxgGIAMoCzIeLnRva3Vs'
    'eS5lbmdhZ2VtZW50LnYxLlJlYWN0aW9uUg92aWV3ZXJSZWFjdGlvbnMSOQoFcnVsZXMYByABKA'
    'syIy50b2t1bHkuZW5nYWdlbWVudC52MS5SZWFjdGlvblJ1bGVzUgVydWxlcw==');

@$core.Deprecated('Use reactorDescriptor instead')
const Reactor$json = {
  '1': 'Reactor',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'reaction',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reaction',
      '10': 'reaction'
    },
    {
      '1': 'reacted_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reactedAt'
    },
  ],
};

/// Descriptor for `Reactor`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactorDescriptor = $convert.base64Decode(
    'CgdSZWFjdG9yEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ug'
    'R1c2VyEjoKCHJlYWN0aW9uGAIgASgLMh4udG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVhY3Rpb25S'
    'CHJlYWN0aW9uEjkKCnJlYWN0ZWRfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW'
    '1wUglyZWFjdGVkQXQ=');

@$core.Deprecated('Use reactedSubjectDescriptor instead')
const ReactedSubject$json = {
  '1': 'ReactedSubject',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.SubjectPreview',
      '10': 'subject'
    },
    {
      '1': 'reaction',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reaction',
      '10': 'reaction'
    },
    {
      '1': 'reacted_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reactedAt'
    },
  ],
};

/// Descriptor for `ReactedSubject`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactedSubjectDescriptor = $convert.base64Decode(
    'Cg5SZWFjdGVkU3ViamVjdBI+CgdzdWJqZWN0GAEgASgLMiQudG9rdWx5LmVuZ2FnZW1lbnQudj'
    'EuU3ViamVjdFByZXZpZXdSB3N1YmplY3QSOgoIcmVhY3Rpb24YAiABKAsyHi50b2t1bHkuZW5n'
    'YWdlbWVudC52MS5SZWFjdGlvblIIcmVhY3Rpb24SOQoKcmVhY3RlZF9hdBgDIAEoCzIaLmdvb2'
    'dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXJlYWN0ZWRBdA==');

@$core.Deprecated('Use reactionSettingsDescriptor instead')
const ReactionSettings$json = {
  '1': 'ReactionSettings',
  '2': [
    {'1': 'custom_emoji', '3': 1, '4': 1, '5': 8, '10': 'customEmoji'},
    {'1': 'sensitive_emoji', '3': 2, '4': 1, '5': 8, '10': 'sensitiveEmoji'},
  ],
};

/// Descriptor for `ReactionSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionSettingsDescriptor = $convert.base64Decode(
    'ChBSZWFjdGlvblNldHRpbmdzEiEKDGN1c3RvbV9lbW9qaRgBIAEoCFILY3VzdG9tRW1vamkSJw'
    'oPc2Vuc2l0aXZlX2Vtb2ppGAIgASgIUg5zZW5zaXRpdmVFbW9qaQ==');

@$core.Deprecated('Use setReactionRequestDescriptor instead')
const SetReactionRequest$json = {
  '1': 'SetReactionRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {
      '1': 'reaction',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reaction',
      '10': 'reaction'
    },
  ],
};

/// Descriptor for `SetReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setReactionRequestDescriptor = $convert.base64Decode(
    'ChJTZXRSZWFjdGlvblJlcXVlc3QSNgoHc3ViamVjdBgBIAEoCzIcLnRva3VseS5jb21tb24udj'
    'EuU3ViamVjdFJlZlIHc3ViamVjdBI6CghyZWFjdGlvbhgCIAEoCzIeLnRva3VseS5lbmdhZ2Vt'
    'ZW50LnYxLlJlYWN0aW9uUghyZWFjdGlvbg==');

@$core.Deprecated('Use setReactionResponseDescriptor instead')
const SetReactionResponse$json = {
  '1': 'SetReactionResponse',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionSummary',
      '10': 'reactions'
    },
  ],
};

/// Descriptor for `SetReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setReactionResponseDescriptor = $convert.base64Decode(
    'ChNTZXRSZWFjdGlvblJlc3BvbnNlEkMKCXJlYWN0aW9ucxgBIAEoCzIlLnRva3VseS5lbmdhZ2'
    'VtZW50LnYxLlJlYWN0aW9uU3VtbWFyeVIJcmVhY3Rpb25z');

@$core.Deprecated('Use removeReactionRequestDescriptor instead')
const RemoveReactionRequest$json = {
  '1': 'RemoveReactionRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {
      '1': 'reaction',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reaction',
      '10': 'reaction'
    },
  ],
};

/// Descriptor for `RemoveReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeReactionRequestDescriptor = $convert.base64Decode(
    'ChVSZW1vdmVSZWFjdGlvblJlcXVlc3QSNgoHc3ViamVjdBgBIAEoCzIcLnRva3VseS5jb21tb2'
    '4udjEuU3ViamVjdFJlZlIHc3ViamVjdBI6CghyZWFjdGlvbhgCIAEoCzIeLnRva3VseS5lbmdh'
    'Z2VtZW50LnYxLlJlYWN0aW9uUghyZWFjdGlvbg==');

@$core.Deprecated('Use removeReactionResponseDescriptor instead')
const RemoveReactionResponse$json = {
  '1': 'RemoveReactionResponse',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionSummary',
      '10': 'reactions'
    },
  ],
};

/// Descriptor for `RemoveReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeReactionResponseDescriptor =
    $convert.base64Decode(
        'ChZSZW1vdmVSZWFjdGlvblJlc3BvbnNlEkMKCXJlYWN0aW9ucxgBIAEoCzIlLnRva3VseS5lbm'
        'dhZ2VtZW50LnYxLlJlYWN0aW9uU3VtbWFyeVIJcmVhY3Rpb25z');

@$core.Deprecated('Use listReactionsRequestDescriptor instead')
const ListReactionsRequest$json = {
  '1': 'ListReactionsRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.ReactionKind',
      '10': 'kind'
    },
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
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

/// Descriptor for `ListReactionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReactionsRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0UmVhY3Rpb25zUmVxdWVzdBI2CgdzdWJqZWN0GAEgASgLMhwudG9rdWx5LmNvbW1vbi'
    '52MS5TdWJqZWN0UmVmUgdzdWJqZWN0EjYKBGtpbmQYAiABKA4yIi50b2t1bHkuZW5nYWdlbWVu'
    'dC52MS5SZWFjdGlvbktpbmRSBGtpbmQSFAoFZW1vamkYAyABKAlSBWVtb2ppEjEKBHBhZ2UYBC'
    'ABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listReactionsResponseDescriptor instead')
const ListReactionsResponse$json = {
  '1': 'ListReactionsResponse',
  '2': [
    {
      '1': 'reactors',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reactor',
      '10': 'reactors'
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

/// Descriptor for `ListReactionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReactionsResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0UmVhY3Rpb25zUmVzcG9uc2USOQoIcmVhY3RvcnMYASADKAsyHS50b2t1bHkuZW5nYW'
    'dlbWVudC52MS5SZWFjdG9yUghyZWFjdG9ycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listMyReactionsRequestDescriptor instead')
const ListMyReactionsRequest$json = {
  '1': 'ListMyReactionsRequest',
  '2': [
    {
      '1': 'subject_type',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.SubjectType',
      '10': 'subjectType'
    },
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.ReactionKind',
      '10': 'kind'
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

/// Descriptor for `ListMyReactionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyReactionsRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0TXlSZWFjdGlvbnNSZXF1ZXN0EkAKDHN1YmplY3RfdHlwZRgBIAEoDjIdLnRva3VseS'
    '5jb21tb24udjEuU3ViamVjdFR5cGVSC3N1YmplY3RUeXBlEjYKBGtpbmQYAiABKA4yIi50b2t1'
    'bHkuZW5nYWdlbWVudC52MS5SZWFjdGlvbktpbmRSBGtpbmQSMQoEcGFnZRgDIAEoCzIdLnRva3'
    'VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listMyReactionsResponseDescriptor instead')
const ListMyReactionsResponse$json = {
  '1': 'ListMyReactionsResponse',
  '2': [
    {
      '1': 'subjects',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactedSubject',
      '10': 'subjects'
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

/// Descriptor for `ListMyReactionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyReactionsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0TXlSZWFjdGlvbnNSZXNwb25zZRJACghzdWJqZWN0cxgBIAMoCzIkLnRva3VseS5lbm'
    'dhZ2VtZW50LnYxLlJlYWN0ZWRTdWJqZWN0UghzdWJqZWN0cxIuCgRwYWdlGAIgASgLMhoudG9r'
    'dWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getReactionSettingsRequestDescriptor instead')
const GetReactionSettingsRequest$json = {
  '1': 'GetReactionSettingsRequest',
};

/// Descriptor for `GetReactionSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getReactionSettingsRequestDescriptor =
    $convert.base64Decode('ChpHZXRSZWFjdGlvblNldHRpbmdzUmVxdWVzdA==');

@$core.Deprecated('Use getReactionSettingsResponseDescriptor instead')
const GetReactionSettingsResponse$json = {
  '1': 'GetReactionSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetReactionSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getReactionSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChtHZXRSZWFjdGlvblNldHRpbmdzUmVzcG9uc2USQgoIc2V0dGluZ3MYASABKAsyJi50b2t1bH'
        'kuZW5nYWdlbWVudC52MS5SZWFjdGlvblNldHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use updateReactionSettingsRequestDescriptor instead')
const UpdateReactionSettingsRequest$json = {
  '1': 'UpdateReactionSettingsRequest',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateReactionSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateReactionSettingsRequestDescriptor =
    $convert.base64Decode(
        'Ch1VcGRhdGVSZWFjdGlvblNldHRpbmdzUmVxdWVzdBJCCghzZXR0aW5ncxgBIAEoCzImLnRva3'
        'VseS5lbmdhZ2VtZW50LnYxLlJlYWN0aW9uU2V0dGluZ3NSCHNldHRpbmdz');

@$core.Deprecated('Use updateReactionSettingsResponseDescriptor instead')
const UpdateReactionSettingsResponse$json = {
  '1': 'UpdateReactionSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateReactionSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateReactionSettingsResponseDescriptor =
    $convert.base64Decode(
        'Ch5VcGRhdGVSZWFjdGlvblNldHRpbmdzUmVzcG9uc2USQgoIc2V0dGluZ3MYASABKAsyJi50b2'
        't1bHkuZW5nYWdlbWVudC52MS5SZWFjdGlvblNldHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use collectionDescriptor instead')
const Collection$json = {
  '1': 'Collection',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'is_default', '3': 3, '4': 1, '5': 8, '10': 'isDefault'},
    {'1': 'item_count', '3': 4, '4': 1, '5': 5, '10': 'itemCount'},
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
    {'1': 'contains_subject', '3': 7, '4': 1, '5': 8, '10': 'containsSubject'},
  ],
};

/// Descriptor for `Collection`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List collectionDescriptor = $convert.base64Decode(
    'CgpDb2xsZWN0aW9uEg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEh0KCmlzX2'
    'RlZmF1bHQYAyABKAhSCWlzRGVmYXVsdBIdCgppdGVtX2NvdW50GAQgASgFUglpdGVtQ291bnQS'
    'OQoKY3JlYXRlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZW'
    'RBdBI5Cgp1cGRhdGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJdXBk'
    'YXRlZEF0EikKEGNvbnRhaW5zX3N1YmplY3QYByABKAhSD2NvbnRhaW5zU3ViamVjdA==');

@$core.Deprecated('Use bookmarkDescriptor instead')
const Bookmark$json = {
  '1': 'Bookmark',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.SubjectPreview',
      '10': 'subject'
    },
    {
      '1': 'saved_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'savedAt'
    },
  ],
};

/// Descriptor for `Bookmark`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List bookmarkDescriptor = $convert.base64Decode(
    'CghCb29rbWFyaxI+CgdzdWJqZWN0GAEgASgLMiQudG9rdWx5LmVuZ2FnZW1lbnQudjEuU3Viam'
    'VjdFByZXZpZXdSB3N1YmplY3QSNQoIc2F2ZWRfYXQYAiABKAsyGi5nb29nbGUucHJvdG9idWYu'
    'VGltZXN0YW1wUgdzYXZlZEF0');

@$core.Deprecated('Use addBookmarkRequestDescriptor instead')
const AddBookmarkRequest$json = {
  '1': 'AddBookmarkRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'collection_id', '3': 2, '4': 1, '5': 9, '10': 'collectionId'},
  ],
};

/// Descriptor for `AddBookmarkRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addBookmarkRequestDescriptor = $convert.base64Decode(
    'ChJBZGRCb29rbWFya1JlcXVlc3QSNgoHc3ViamVjdBgBIAEoCzIcLnRva3VseS5jb21tb24udj'
    'EuU3ViamVjdFJlZlIHc3ViamVjdBIjCg1jb2xsZWN0aW9uX2lkGAIgASgJUgxjb2xsZWN0aW9u'
    'SWQ=');

@$core.Deprecated('Use addBookmarkResponseDescriptor instead')
const AddBookmarkResponse$json = {
  '1': 'AddBookmarkResponse',
  '2': [
    {'1': 'bookmark_count', '3': 1, '4': 1, '5': 3, '10': 'bookmarkCount'},
  ],
};

/// Descriptor for `AddBookmarkResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addBookmarkResponseDescriptor = $convert.base64Decode(
    'ChNBZGRCb29rbWFya1Jlc3BvbnNlEiUKDmJvb2ttYXJrX2NvdW50GAEgASgDUg1ib29rbWFya0'
    'NvdW50');

@$core.Deprecated('Use removeBookmarkRequestDescriptor instead')
const RemoveBookmarkRequest$json = {
  '1': 'RemoveBookmarkRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'collection_id', '3': 2, '4': 1, '5': 9, '10': 'collectionId'},
  ],
};

/// Descriptor for `RemoveBookmarkRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeBookmarkRequestDescriptor = $convert.base64Decode(
    'ChVSZW1vdmVCb29rbWFya1JlcXVlc3QSNgoHc3ViamVjdBgBIAEoCzIcLnRva3VseS5jb21tb2'
    '4udjEuU3ViamVjdFJlZlIHc3ViamVjdBIjCg1jb2xsZWN0aW9uX2lkGAIgASgJUgxjb2xsZWN0'
    'aW9uSWQ=');

@$core.Deprecated('Use removeBookmarkResponseDescriptor instead')
const RemoveBookmarkResponse$json = {
  '1': 'RemoveBookmarkResponse',
  '2': [
    {'1': 'bookmarked', '3': 1, '4': 1, '5': 8, '10': 'bookmarked'},
    {'1': 'bookmark_count', '3': 2, '4': 1, '5': 3, '10': 'bookmarkCount'},
  ],
};

/// Descriptor for `RemoveBookmarkResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeBookmarkResponseDescriptor =
    $convert.base64Decode(
        'ChZSZW1vdmVCb29rbWFya1Jlc3BvbnNlEh4KCmJvb2ttYXJrZWQYASABKAhSCmJvb2ttYXJrZW'
        'QSJQoOYm9va21hcmtfY291bnQYAiABKANSDWJvb2ttYXJrQ291bnQ=');

@$core.Deprecated('Use listBookmarksRequestDescriptor instead')
const ListBookmarksRequest$json = {
  '1': 'ListBookmarksRequest',
  '2': [
    {'1': 'collection_id', '3': 1, '4': 1, '5': 9, '10': 'collectionId'},
    {
      '1': 'subject_type',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.SubjectType',
      '10': 'subjectType'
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

/// Descriptor for `ListBookmarksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBookmarksRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0Qm9va21hcmtzUmVxdWVzdBIjCg1jb2xsZWN0aW9uX2lkGAEgASgJUgxjb2xsZWN0aW'
    '9uSWQSQAoMc3ViamVjdF90eXBlGAIgASgOMh0udG9rdWx5LmNvbW1vbi52MS5TdWJqZWN0VHlw'
    'ZVILc3ViamVjdFR5cGUSMQoEcGFnZRgDIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcX'
    'Vlc3RSBHBhZ2U=');

@$core.Deprecated('Use listBookmarksResponseDescriptor instead')
const ListBookmarksResponse$json = {
  '1': 'ListBookmarksResponse',
  '2': [
    {
      '1': 'bookmarks',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.Bookmark',
      '10': 'bookmarks'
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

/// Descriptor for `ListBookmarksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBookmarksResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0Qm9va21hcmtzUmVzcG9uc2USPAoJYm9va21hcmtzGAEgAygLMh4udG9rdWx5LmVuZ2'
    'FnZW1lbnQudjEuQm9va21hcmtSCWJvb2ttYXJrcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNv'
    'bW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listCollectionsRequestDescriptor instead')
const ListCollectionsRequest$json = {
  '1': 'ListCollectionsRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
  ],
};

/// Descriptor for `ListCollectionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCollectionsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0Q29sbGVjdGlvbnNSZXF1ZXN0EjYKB3N1YmplY3QYASABKAsyHC50b2t1bHkuY29tbW'
        '9uLnYxLlN1YmplY3RSZWZSB3N1YmplY3Q=');

@$core.Deprecated('Use listCollectionsResponseDescriptor instead')
const ListCollectionsResponse$json = {
  '1': 'ListCollectionsResponse',
  '2': [
    {
      '1': 'collections',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.Collection',
      '10': 'collections'
    },
  ],
};

/// Descriptor for `ListCollectionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCollectionsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0Q29sbGVjdGlvbnNSZXNwb25zZRJCCgtjb2xsZWN0aW9ucxgBIAMoCzIgLnRva3VseS'
        '5lbmdhZ2VtZW50LnYxLkNvbGxlY3Rpb25SC2NvbGxlY3Rpb25z');

@$core.Deprecated('Use createCollectionRequestDescriptor instead')
const CreateCollectionRequest$json = {
  '1': 'CreateCollectionRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
  ],
};

/// Descriptor for `CreateCollectionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCollectionRequestDescriptor =
    $convert.base64Decode(
        'ChdDcmVhdGVDb2xsZWN0aW9uUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1l');

@$core.Deprecated('Use createCollectionResponseDescriptor instead')
const CreateCollectionResponse$json = {
  '1': 'CreateCollectionResponse',
  '2': [
    {
      '1': 'collection',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Collection',
      '10': 'collection'
    },
  ],
};

/// Descriptor for `CreateCollectionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCollectionResponseDescriptor =
    $convert.base64Decode(
        'ChhDcmVhdGVDb2xsZWN0aW9uUmVzcG9uc2USQAoKY29sbGVjdGlvbhgBIAEoCzIgLnRva3VseS'
        '5lbmdhZ2VtZW50LnYxLkNvbGxlY3Rpb25SCmNvbGxlY3Rpb24=');

@$core.Deprecated('Use updateCollectionRequestDescriptor instead')
const UpdateCollectionRequest$json = {
  '1': 'UpdateCollectionRequest',
  '2': [
    {'1': 'collection_id', '3': 1, '4': 1, '5': 9, '10': 'collectionId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
  ],
};

/// Descriptor for `UpdateCollectionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCollectionRequestDescriptor =
    $convert.base64Decode(
        'ChdVcGRhdGVDb2xsZWN0aW9uUmVxdWVzdBIjCg1jb2xsZWN0aW9uX2lkGAEgASgJUgxjb2xsZW'
        'N0aW9uSWQSEgoEbmFtZRgCIAEoCVIEbmFtZQ==');

@$core.Deprecated('Use updateCollectionResponseDescriptor instead')
const UpdateCollectionResponse$json = {
  '1': 'UpdateCollectionResponse',
  '2': [
    {
      '1': 'collection',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Collection',
      '10': 'collection'
    },
  ],
};

/// Descriptor for `UpdateCollectionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCollectionResponseDescriptor =
    $convert.base64Decode(
        'ChhVcGRhdGVDb2xsZWN0aW9uUmVzcG9uc2USQAoKY29sbGVjdGlvbhgBIAEoCzIgLnRva3VseS'
        '5lbmdhZ2VtZW50LnYxLkNvbGxlY3Rpb25SCmNvbGxlY3Rpb24=');

@$core.Deprecated('Use deleteCollectionRequestDescriptor instead')
const DeleteCollectionRequest$json = {
  '1': 'DeleteCollectionRequest',
  '2': [
    {'1': 'collection_id', '3': 1, '4': 1, '5': 9, '10': 'collectionId'},
  ],
};

/// Descriptor for `DeleteCollectionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCollectionRequestDescriptor =
    $convert.base64Decode(
        'ChdEZWxldGVDb2xsZWN0aW9uUmVxdWVzdBIjCg1jb2xsZWN0aW9uX2lkGAEgASgJUgxjb2xsZW'
        'N0aW9uSWQ=');

@$core.Deprecated('Use deleteCollectionResponseDescriptor instead')
const DeleteCollectionResponse$json = {
  '1': 'DeleteCollectionResponse',
};

/// Descriptor for `DeleteCollectionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCollectionResponseDescriptor =
    $convert.base64Decode('ChhEZWxldGVDb2xsZWN0aW9uUmVzcG9uc2U=');

@$core.Deprecated('Use subjectEngagementDescriptor instead')
const SubjectEngagement$json = {
  '1': 'SubjectEngagement',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'requested_id', '3': 2, '4': 1, '5': 9, '10': 'requestedId'},
    {
      '1': 'reactions',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionSummary',
      '10': 'reactions'
    },
    {'1': 'comment_count', '3': 4, '4': 1, '5': 3, '10': 'commentCount'},
    {'1': 'bookmark_count', '3': 5, '4': 1, '5': 3, '10': 'bookmarkCount'},
    {'1': 'share_count', '3': 6, '4': 1, '5': 3, '10': 'shareCount'},
    {'1': 'bookmarked', '3': 7, '4': 1, '5': 8, '10': 'bookmarked'},
    {
      '1': 'interactions_enabled',
      '3': 8,
      '4': 1,
      '5': 8,
      '10': 'interactionsEnabled'
    },
  ],
};

/// Descriptor for `SubjectEngagement`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subjectEngagementDescriptor = $convert.base64Decode(
    'ChFTdWJqZWN0RW5nYWdlbWVudBI2CgdzdWJqZWN0GAEgASgLMhwudG9rdWx5LmNvbW1vbi52MS'
    '5TdWJqZWN0UmVmUgdzdWJqZWN0EiEKDHJlcXVlc3RlZF9pZBgCIAEoCVILcmVxdWVzdGVkSWQS'
    'QwoJcmVhY3Rpb25zGAMgASgLMiUudG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVhY3Rpb25TdW1tYX'
    'J5UglyZWFjdGlvbnMSIwoNY29tbWVudF9jb3VudBgEIAEoA1IMY29tbWVudENvdW50EiUKDmJv'
    'b2ttYXJrX2NvdW50GAUgASgDUg1ib29rbWFya0NvdW50Eh8KC3NoYXJlX2NvdW50GAYgASgDUg'
    'pzaGFyZUNvdW50Eh4KCmJvb2ttYXJrZWQYByABKAhSCmJvb2ttYXJrZWQSMQoUaW50ZXJhY3Rp'
    'b25zX2VuYWJsZWQYCCABKAhSE2ludGVyYWN0aW9uc0VuYWJsZWQ=');

@$core.Deprecated('Use shareTargetCountDescriptor instead')
const ShareTargetCount$json = {
  '1': 'ShareTargetCount',
  '2': [
    {
      '1': 'target',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.ShareTarget',
      '10': 'target'
    },
    {'1': 'count', '3': 2, '4': 1, '5': 3, '10': 'count'},
  ],
};

/// Descriptor for `ShareTargetCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shareTargetCountDescriptor = $convert.base64Decode(
    'ChBTaGFyZVRhcmdldENvdW50EjkKBnRhcmdldBgBIAEoDjIhLnRva3VseS5lbmdhZ2VtZW50Ln'
    'YxLlNoYXJlVGFyZ2V0UgZ0YXJnZXQSFAoFY291bnQYAiABKANSBWNvdW50');

@$core.Deprecated('Use getEngagementRequestDescriptor instead')
const GetEngagementRequest$json = {
  '1': 'GetEngagementRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
  ],
};

/// Descriptor for `GetEngagementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEngagementRequestDescriptor = $convert.base64Decode(
    'ChRHZXRFbmdhZ2VtZW50UmVxdWVzdBI2CgdzdWJqZWN0GAEgASgLMhwudG9rdWx5LmNvbW1vbi'
    '52MS5TdWJqZWN0UmVmUgdzdWJqZWN0');

@$core.Deprecated('Use getEngagementResponseDescriptor instead')
const GetEngagementResponse$json = {
  '1': 'GetEngagementResponse',
  '2': [
    {
      '1': 'engagement',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.SubjectEngagement',
      '10': 'engagement'
    },
  ],
};

/// Descriptor for `GetEngagementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEngagementResponseDescriptor = $convert.base64Decode(
    'ChVHZXRFbmdhZ2VtZW50UmVzcG9uc2USRwoKZW5nYWdlbWVudBgBIAEoCzInLnRva3VseS5lbm'
    'dhZ2VtZW50LnYxLlN1YmplY3RFbmdhZ2VtZW50UgplbmdhZ2VtZW50');

@$core.Deprecated('Use batchGetEngagementRequestDescriptor instead')
const BatchGetEngagementRequest$json = {
  '1': 'BatchGetEngagementRequest',
  '2': [
    {
      '1': 'subjects',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '8': {},
      '10': 'subjects'
    },
  ],
};

/// Descriptor for `BatchGetEngagementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetEngagementRequestDescriptor = $convert.base64Decode(
    'ChlCYXRjaEdldEVuZ2FnZW1lbnRSZXF1ZXN0ElcKCHN1YmplY3RzGAEgAygLMhwudG9rdWx5Lm'
    'NvbW1vbi52MS5TdWJqZWN0UmVmQh26SAWSAQIQZIK1GBFUT09fTUFOWV9TVUJKRUNUU1IIc3Vi'
    'amVjdHM=');

@$core.Deprecated('Use batchGetEngagementResponseDescriptor instead')
const BatchGetEngagementResponse$json = {
  '1': 'BatchGetEngagementResponse',
  '2': [
    {
      '1': 'engagements',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.SubjectEngagement',
      '10': 'engagements'
    },
  ],
};

/// Descriptor for `BatchGetEngagementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetEngagementResponseDescriptor =
    $convert.base64Decode(
        'ChpCYXRjaEdldEVuZ2FnZW1lbnRSZXNwb25zZRJJCgtlbmdhZ2VtZW50cxgBIAMoCzInLnRva3'
        'VseS5lbmdhZ2VtZW50LnYxLlN1YmplY3RFbmdhZ2VtZW50UgtlbmdhZ2VtZW50cw==');

@$core.Deprecated('Use recordShareRequestDescriptor instead')
const RecordShareRequest$json = {
  '1': 'RecordShareRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {
      '1': 'target',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.ShareTarget',
      '10': 'target'
    },
  ],
};

/// Descriptor for `RecordShareRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordShareRequestDescriptor = $convert.base64Decode(
    'ChJSZWNvcmRTaGFyZVJlcXVlc3QSNgoHc3ViamVjdBgBIAEoCzIcLnRva3VseS5jb21tb24udj'
    'EuU3ViamVjdFJlZlIHc3ViamVjdBI5CgZ0YXJnZXQYAiABKA4yIS50b2t1bHkuZW5nYWdlbWVu'
    'dC52MS5TaGFyZVRhcmdldFIGdGFyZ2V0');

@$core.Deprecated('Use recordShareResponseDescriptor instead')
const RecordShareResponse$json = {
  '1': 'RecordShareResponse',
  '2': [
    {'1': 'share_count', '3': 1, '4': 1, '5': 3, '10': 'shareCount'},
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
  ],
};

/// Descriptor for `RecordShareResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordShareResponseDescriptor = $convert.base64Decode(
    'ChNSZWNvcmRTaGFyZVJlc3BvbnNlEh8KC3NoYXJlX2NvdW50GAEgASgDUgpzaGFyZUNvdW50Eh'
    'AKA3VybBgCIAEoCVIDdXJs');

@$core.Deprecated('Use getShareStatsRequestDescriptor instead')
const GetShareStatsRequest$json = {
  '1': 'GetShareStatsRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
  ],
};

/// Descriptor for `GetShareStatsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getShareStatsRequestDescriptor = $convert.base64Decode(
    'ChRHZXRTaGFyZVN0YXRzUmVxdWVzdBI2CgdzdWJqZWN0GAEgASgLMhwudG9rdWx5LmNvbW1vbi'
    '52MS5TdWJqZWN0UmVmUgdzdWJqZWN0');

@$core.Deprecated('Use getShareStatsResponseDescriptor instead')
const GetShareStatsResponse$json = {
  '1': 'GetShareStatsResponse',
  '2': [
    {'1': 'share_count', '3': 1, '4': 1, '5': 3, '10': 'shareCount'},
    {
      '1': 'targets',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.ShareTargetCount',
      '10': 'targets'
    },
  ],
};

/// Descriptor for `GetShareStatsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getShareStatsResponseDescriptor = $convert.base64Decode(
    'ChVHZXRTaGFyZVN0YXRzUmVzcG9uc2USHwoLc2hhcmVfY291bnQYASABKANSCnNoYXJlQ291bn'
    'QSQAoHdGFyZ2V0cxgCIAMoCzImLnRva3VseS5lbmdhZ2VtZW50LnYxLlNoYXJlVGFyZ2V0Q291'
    'bnRSB3RhcmdldHM=');

@$core.Deprecated('Use reportDescriptor instead')
const Report$json = {
  '1': 'Report',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'subject',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'subject_title', '3': 3, '4': 1, '5': 9, '10': 'subjectTitle'},
    {'1': 'subject_path', '3': 4, '4': 1, '5': 9, '10': 'subjectPath'},
    {
      '1': 'category',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.ReportCategory',
      '10': 'category'
    },
    {'1': 'text', '3': 6, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'status',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.ReportStatus',
      '10': 'status'
    },
    {
      '1': 'created_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'resolved_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'resolvedAt'
    },
  ],
};

/// Descriptor for `Report`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportDescriptor = $convert.base64Decode(
    'CgZSZXBvcnQSDgoCaWQYASABKAlSAmlkEjYKB3N1YmplY3QYAiABKAsyHC50b2t1bHkuY29tbW'
    '9uLnYxLlN1YmplY3RSZWZSB3N1YmplY3QSIwoNc3ViamVjdF90aXRsZRgDIAEoCVIMc3ViamVj'
    'dFRpdGxlEiEKDHN1YmplY3RfcGF0aBgEIAEoCVILc3ViamVjdFBhdGgSQAoIY2F0ZWdvcnkYBS'
    'ABKA4yJC50b2t1bHkuZW5nYWdlbWVudC52MS5SZXBvcnRDYXRlZ29yeVIIY2F0ZWdvcnkSEgoE'
    'dGV4dBgGIAEoCVIEdGV4dBI6CgZzdGF0dXMYByABKA4yIi50b2t1bHkuZW5nYWdlbWVudC52MS'
    '5SZXBvcnRTdGF0dXNSBnN0YXR1cxI5CgpjcmVhdGVkX2F0GAggASgLMhouZ29vZ2xlLnByb3Rv'
    'YnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjsKC3Jlc29sdmVkX2F0GAkgASgLMhouZ29vZ2xlLn'
    'Byb3RvYnVmLlRpbWVzdGFtcFIKcmVzb2x2ZWRBdA==');

@$core.Deprecated('Use createReportRequestDescriptor instead')
const CreateReportRequest$json = {
  '1': 'CreateReportRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {
      '1': 'category',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.engagement.v1.ReportCategory',
      '10': 'category'
    },
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {'1': 'forward_to_remote', '3': 4, '4': 1, '5': 8, '10': 'forwardToRemote'},
  ],
};

/// Descriptor for `CreateReportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createReportRequestDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVSZXBvcnRSZXF1ZXN0EjYKB3N1YmplY3QYASABKAsyHC50b2t1bHkuY29tbW9uLn'
    'YxLlN1YmplY3RSZWZSB3N1YmplY3QSQAoIY2F0ZWdvcnkYAiABKA4yJC50b2t1bHkuZW5nYWdl'
    'bWVudC52MS5SZXBvcnRDYXRlZ29yeVIIY2F0ZWdvcnkSEgoEdGV4dBgDIAEoCVIEdGV4dBIqCh'
    'Fmb3J3YXJkX3RvX3JlbW90ZRgEIAEoCFIPZm9yd2FyZFRvUmVtb3Rl');

@$core.Deprecated('Use createReportResponseDescriptor instead')
const CreateReportResponse$json = {
  '1': 'CreateReportResponse',
  '2': [
    {
      '1': 'report',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Report',
      '10': 'report'
    },
  ],
};

/// Descriptor for `CreateReportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createReportResponseDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVSZXBvcnRSZXNwb25zZRI0CgZyZXBvcnQYASABKAsyHC50b2t1bHkuZW5nYWdlbW'
    'VudC52MS5SZXBvcnRSBnJlcG9ydA==');

@$core.Deprecated('Use listMyReportsRequestDescriptor instead')
const ListMyReportsRequest$json = {
  '1': 'ListMyReportsRequest',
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

/// Descriptor for `ListMyReportsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyReportsRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0TXlSZXBvcnRzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS'
    '5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listMyReportsResponseDescriptor instead')
const ListMyReportsResponse$json = {
  '1': 'ListMyReportsResponse',
  '2': [
    {
      '1': 'reports',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.engagement.v1.Report',
      '10': 'reports'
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

/// Descriptor for `ListMyReportsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyReportsResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0TXlSZXBvcnRzUmVzcG9uc2USNgoHcmVwb3J0cxgBIAMoCzIcLnRva3VseS5lbmdhZ2'
    'VtZW50LnYxLlJlcG9ydFIHcmVwb3J0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use engagementEventDescriptor instead')
const EngagementEvent$json = {
  '1': 'EngagementEvent',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {
      '1': 'comment_added',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.CommentAdded',
      '9': 0,
      '10': 'commentAdded'
    },
    {
      '1': 'comment_updated',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.CommentUpdated',
      '9': 0,
      '10': 'commentUpdated'
    },
    {
      '1': 'comment_removed',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.CommentRemoved',
      '9': 0,
      '10': 'commentRemoved'
    },
    {
      '1': 'comment_pinned',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.CommentPinned',
      '9': 0,
      '10': 'commentPinned'
    },
    {
      '1': 'counters_changed',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.CountersChanged',
      '9': 0,
      '10': 'countersChanged'
    },
    {
      '1': 'review_queue_changed',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReviewQueueChanged',
      '9': 0,
      '10': 'reviewQueueChanged'
    },
    {
      '1': 'reaction_added',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionAdded',
      '9': 0,
      '10': 'reactionAdded'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `EngagementEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List engagementEventDescriptor = $convert.base64Decode(
    'Cg9FbmdhZ2VtZW50RXZlbnQSNgoHc3ViamVjdBgBIAEoCzIcLnRva3VseS5jb21tb24udjEuU3'
    'ViamVjdFJlZlIHc3ViamVjdBJJCg1jb21tZW50X2FkZGVkGAIgASgLMiIudG9rdWx5LmVuZ2Fn'
    'ZW1lbnQudjEuQ29tbWVudEFkZGVkSABSDGNvbW1lbnRBZGRlZBJPCg9jb21tZW50X3VwZGF0ZW'
    'QYAyABKAsyJC50b2t1bHkuZW5nYWdlbWVudC52MS5Db21tZW50VXBkYXRlZEgAUg5jb21tZW50'
    'VXBkYXRlZBJPCg9jb21tZW50X3JlbW92ZWQYBCABKAsyJC50b2t1bHkuZW5nYWdlbWVudC52MS'
    '5Db21tZW50UmVtb3ZlZEgAUg5jb21tZW50UmVtb3ZlZBJMCg5jb21tZW50X3Bpbm5lZBgFIAEo'
    'CzIjLnRva3VseS5lbmdhZ2VtZW50LnYxLkNvbW1lbnRQaW5uZWRIAFINY29tbWVudFBpbm5lZB'
    'JSChBjb3VudGVyc19jaGFuZ2VkGAYgASgLMiUudG9rdWx5LmVuZ2FnZW1lbnQudjEuQ291bnRl'
    'cnNDaGFuZ2VkSABSD2NvdW50ZXJzQ2hhbmdlZBJcChRyZXZpZXdfcXVldWVfY2hhbmdlZBgHIA'
    'EoCzIoLnRva3VseS5lbmdhZ2VtZW50LnYxLlJldmlld1F1ZXVlQ2hhbmdlZEgAUhJyZXZpZXdR'
    'dWV1ZUNoYW5nZWQSTAoOcmVhY3Rpb25fYWRkZWQYCCABKAsyIy50b2t1bHkuZW5nYWdlbWVudC'
    '52MS5SZWFjdGlvbkFkZGVkSABSDXJlYWN0aW9uQWRkZWRCBwoFZXZlbnQ=');

@$core.Deprecated('Use commentAddedDescriptor instead')
const CommentAdded$json = {
  '1': 'CommentAdded',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
    {'1': 'parent_id', '3': 2, '4': 1, '5': 9, '10': 'parentId'},
    {
      '1': 'comment',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `CommentAdded`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List commentAddedDescriptor = $convert.base64Decode(
    'CgxDb21tZW50QWRkZWQSHQoKY29tbWVudF9pZBgBIAEoCVIJY29tbWVudElkEhsKCXBhcmVudF'
    '9pZBgCIAEoCVIIcGFyZW50SWQSNwoHY29tbWVudBgDIAEoCzIdLnRva3VseS5lbmdhZ2VtZW50'
    'LnYxLkNvbW1lbnRSB2NvbW1lbnQ=');

@$core.Deprecated('Use commentUpdatedDescriptor instead')
const CommentUpdated$json = {
  '1': 'CommentUpdated',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
    {'1': 'parent_id', '3': 2, '4': 1, '5': 9, '10': 'parentId'},
    {
      '1': 'comment',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Comment',
      '10': 'comment'
    },
  ],
};

/// Descriptor for `CommentUpdated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List commentUpdatedDescriptor = $convert.base64Decode(
    'Cg5Db21tZW50VXBkYXRlZBIdCgpjb21tZW50X2lkGAEgASgJUgljb21tZW50SWQSGwoJcGFyZW'
    '50X2lkGAIgASgJUghwYXJlbnRJZBI3Cgdjb21tZW50GAMgASgLMh0udG9rdWx5LmVuZ2FnZW1l'
    'bnQudjEuQ29tbWVudFIHY29tbWVudA==');

@$core.Deprecated('Use commentRemovedDescriptor instead')
const CommentRemoved$json = {
  '1': 'CommentRemoved',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
    {'1': 'parent_id', '3': 2, '4': 1, '5': 9, '10': 'parentId'},
    {'1': 'removed_count', '3': 3, '4': 1, '5': 5, '10': 'removedCount'},
  ],
};

/// Descriptor for `CommentRemoved`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List commentRemovedDescriptor = $convert.base64Decode(
    'Cg5Db21tZW50UmVtb3ZlZBIdCgpjb21tZW50X2lkGAEgASgJUgljb21tZW50SWQSGwoJcGFyZW'
    '50X2lkGAIgASgJUghwYXJlbnRJZBIjCg1yZW1vdmVkX2NvdW50GAMgASgFUgxyZW1vdmVkQ291'
    'bnQ=');

@$core.Deprecated('Use commentPinnedDescriptor instead')
const CommentPinned$json = {
  '1': 'CommentPinned',
  '2': [
    {'1': 'comment_id', '3': 1, '4': 1, '5': 9, '10': 'commentId'},
    {'1': 'pinned', '3': 2, '4': 1, '5': 8, '10': 'pinned'},
  ],
};

/// Descriptor for `CommentPinned`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List commentPinnedDescriptor = $convert.base64Decode(
    'Cg1Db21tZW50UGlubmVkEh0KCmNvbW1lbnRfaWQYASABKAlSCWNvbW1lbnRJZBIWCgZwaW5uZW'
    'QYAiABKAhSBnBpbm5lZA==');

@$core.Deprecated('Use countersChangedDescriptor instead')
const CountersChanged$json = {
  '1': 'CountersChanged',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.ReactionSummary',
      '10': 'reactions'
    },
    {'1': 'comment_count', '3': 2, '4': 1, '5': 3, '10': 'commentCount'},
    {'1': 'bookmark_count', '3': 3, '4': 1, '5': 3, '10': 'bookmarkCount'},
    {'1': 'share_count', '3': 4, '4': 1, '5': 3, '10': 'shareCount'},
  ],
};

/// Descriptor for `CountersChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List countersChangedDescriptor = $convert.base64Decode(
    'Cg9Db3VudGVyc0NoYW5nZWQSQwoJcmVhY3Rpb25zGAEgASgLMiUudG9rdWx5LmVuZ2FnZW1lbn'
    'QudjEuUmVhY3Rpb25TdW1tYXJ5UglyZWFjdGlvbnMSIwoNY29tbWVudF9jb3VudBgCIAEoA1IM'
    'Y29tbWVudENvdW50EiUKDmJvb2ttYXJrX2NvdW50GAMgASgDUg1ib29rbWFya0NvdW50Eh8KC3'
    'NoYXJlX2NvdW50GAQgASgDUgpzaGFyZUNvdW50');

@$core.Deprecated('Use reactionAddedDescriptor instead')
const ReactionAdded$json = {
  '1': 'ReactionAdded',
  '2': [
    {
      '1': 'reaction',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.engagement.v1.Reaction',
      '10': 'reaction'
    },
  ],
};

/// Descriptor for `ReactionAdded`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionAddedDescriptor = $convert.base64Decode(
    'Cg1SZWFjdGlvbkFkZGVkEjoKCHJlYWN0aW9uGAEgASgLMh4udG9rdWx5LmVuZ2FnZW1lbnQudj'
    'EuUmVhY3Rpb25SCHJlYWN0aW9u');

@$core.Deprecated('Use reviewQueueChangedDescriptor instead')
const ReviewQueueChanged$json = {
  '1': 'ReviewQueueChanged',
  '2': [
    {'1': 'held_count', '3': 1, '4': 1, '5': 3, '10': 'heldCount'},
  ],
};

/// Descriptor for `ReviewQueueChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewQueueChangedDescriptor =
    $convert.base64Decode(
        'ChJSZXZpZXdRdWV1ZUNoYW5nZWQSHQoKaGVsZF9jb3VudBgBIAEoA1IJaGVsZENvdW50');

const $core.Map<$core.String, $core.dynamic> CommentServiceBase$json = {
  '1': 'CommentService',
  '2': [
    {
      '1': 'ListComments',
      '2': '.tokuly.engagement.v1.ListCommentsRequest',
      '3': '.tokuly.engagement.v1.ListCommentsResponse'
    },
    {
      '1': 'ListReplies',
      '2': '.tokuly.engagement.v1.ListRepliesRequest',
      '3': '.tokuly.engagement.v1.ListRepliesResponse'
    },
    {
      '1': 'GetComment',
      '2': '.tokuly.engagement.v1.GetCommentRequest',
      '3': '.tokuly.engagement.v1.GetCommentResponse'
    },
    {
      '1': 'CreateComment',
      '2': '.tokuly.engagement.v1.CreateCommentRequest',
      '3': '.tokuly.engagement.v1.CreateCommentResponse'
    },
    {
      '1': 'UpdateComment',
      '2': '.tokuly.engagement.v1.UpdateCommentRequest',
      '3': '.tokuly.engagement.v1.UpdateCommentResponse'
    },
    {
      '1': 'DeleteComment',
      '2': '.tokuly.engagement.v1.DeleteCommentRequest',
      '3': '.tokuly.engagement.v1.DeleteCommentResponse'
    },
    {
      '1': 'PinComment',
      '2': '.tokuly.engagement.v1.PinCommentRequest',
      '3': '.tokuly.engagement.v1.PinCommentResponse'
    },
    {
      '1': 'UnpinComment',
      '2': '.tokuly.engagement.v1.UnpinCommentRequest',
      '3': '.tokuly.engagement.v1.UnpinCommentResponse'
    },
    {
      '1': 'SetCommentHeart',
      '2': '.tokuly.engagement.v1.SetCommentHeartRequest',
      '3': '.tokuly.engagement.v1.SetCommentHeartResponse'
    },
    {
      '1': 'ListMyComments',
      '2': '.tokuly.engagement.v1.ListMyCommentsRequest',
      '3': '.tokuly.engagement.v1.ListMyCommentsResponse'
    },
  ],
};

@$core.Deprecated('Use commentServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CommentServiceBase$messageJson = {
  '.tokuly.engagement.v1.ListCommentsRequest': ListCommentsRequest$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.engagement.v1.ListCommentsResponse': ListCommentsResponse$json,
  '.tokuly.engagement.v1.Comment': Comment$json,
  '.tokuly.common.v1.Author': $0.Author$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.engagement.v1.CommentViewerState': CommentViewerState$json,
  '.tokuly.engagement.v1.Reaction': Reaction$json,
  '.tokuly.engagement.v1.ReactionEmoji': ReactionEmoji$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.engagement.v1.ListRepliesRequest': ListRepliesRequest$json,
  '.tokuly.engagement.v1.ListRepliesResponse': ListRepliesResponse$json,
  '.tokuly.engagement.v1.GetCommentRequest': GetCommentRequest$json,
  '.tokuly.engagement.v1.GetCommentResponse': GetCommentResponse$json,
  '.tokuly.engagement.v1.SubjectPreview': SubjectPreview$json,
  '.tokuly.engagement.v1.CreateCommentRequest': CreateCommentRequest$json,
  '.tokuly.engagement.v1.CreateCommentResponse': CreateCommentResponse$json,
  '.tokuly.engagement.v1.UpdateCommentRequest': UpdateCommentRequest$json,
  '.tokuly.engagement.v1.UpdateCommentResponse': UpdateCommentResponse$json,
  '.tokuly.engagement.v1.DeleteCommentRequest': DeleteCommentRequest$json,
  '.tokuly.engagement.v1.DeleteCommentResponse': DeleteCommentResponse$json,
  '.tokuly.engagement.v1.PinCommentRequest': PinCommentRequest$json,
  '.tokuly.engagement.v1.PinCommentResponse': PinCommentResponse$json,
  '.tokuly.engagement.v1.UnpinCommentRequest': UnpinCommentRequest$json,
  '.tokuly.engagement.v1.UnpinCommentResponse': UnpinCommentResponse$json,
  '.tokuly.engagement.v1.SetCommentHeartRequest': SetCommentHeartRequest$json,
  '.tokuly.engagement.v1.SetCommentHeartResponse': SetCommentHeartResponse$json,
  '.tokuly.engagement.v1.ListMyCommentsRequest': ListMyCommentsRequest$json,
  '.tokuly.engagement.v1.ListMyCommentsResponse': ListMyCommentsResponse$json,
  '.tokuly.engagement.v1.CommentInContext': CommentInContext$json,
};

/// Descriptor for `CommentService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List commentServiceDescriptor = $convert.base64Decode(
    'Cg5Db21tZW50U2VydmljZRJlCgxMaXN0Q29tbWVudHMSKS50b2t1bHkuZW5nYWdlbWVudC52MS'
    '5MaXN0Q29tbWVudHNSZXF1ZXN0GioudG9rdWx5LmVuZ2FnZW1lbnQudjEuTGlzdENvbW1lbnRz'
    'UmVzcG9uc2USYgoLTGlzdFJlcGxpZXMSKC50b2t1bHkuZW5nYWdlbWVudC52MS5MaXN0UmVwbG'
    'llc1JlcXVlc3QaKS50b2t1bHkuZW5nYWdlbWVudC52MS5MaXN0UmVwbGllc1Jlc3BvbnNlEl8K'
    'CkdldENvbW1lbnQSJy50b2t1bHkuZW5nYWdlbWVudC52MS5HZXRDb21tZW50UmVxdWVzdBooLn'
    'Rva3VseS5lbmdhZ2VtZW50LnYxLkdldENvbW1lbnRSZXNwb25zZRJoCg1DcmVhdGVDb21tZW50'
    'EioudG9rdWx5LmVuZ2FnZW1lbnQudjEuQ3JlYXRlQ29tbWVudFJlcXVlc3QaKy50b2t1bHkuZW'
    '5nYWdlbWVudC52MS5DcmVhdGVDb21tZW50UmVzcG9uc2USaAoNVXBkYXRlQ29tbWVudBIqLnRv'
    'a3VseS5lbmdhZ2VtZW50LnYxLlVwZGF0ZUNvbW1lbnRSZXF1ZXN0GisudG9rdWx5LmVuZ2FnZW'
    '1lbnQudjEuVXBkYXRlQ29tbWVudFJlc3BvbnNlEmgKDURlbGV0ZUNvbW1lbnQSKi50b2t1bHku'
    'ZW5nYWdlbWVudC52MS5EZWxldGVDb21tZW50UmVxdWVzdBorLnRva3VseS5lbmdhZ2VtZW50Ln'
    'YxLkRlbGV0ZUNvbW1lbnRSZXNwb25zZRJfCgpQaW5Db21tZW50EicudG9rdWx5LmVuZ2FnZW1l'
    'bnQudjEuUGluQ29tbWVudFJlcXVlc3QaKC50b2t1bHkuZW5nYWdlbWVudC52MS5QaW5Db21tZW'
    '50UmVzcG9uc2USZQoMVW5waW5Db21tZW50EikudG9rdWx5LmVuZ2FnZW1lbnQudjEuVW5waW5D'
    'b21tZW50UmVxdWVzdBoqLnRva3VseS5lbmdhZ2VtZW50LnYxLlVucGluQ29tbWVudFJlc3Bvbn'
    'NlEm4KD1NldENvbW1lbnRIZWFydBIsLnRva3VseS5lbmdhZ2VtZW50LnYxLlNldENvbW1lbnRI'
    'ZWFydFJlcXVlc3QaLS50b2t1bHkuZW5nYWdlbWVudC52MS5TZXRDb21tZW50SGVhcnRSZXNwb2'
    '5zZRJrCg5MaXN0TXlDb21tZW50cxIrLnRva3VseS5lbmdhZ2VtZW50LnYxLkxpc3RNeUNvbW1l'
    'bnRzUmVxdWVzdBosLnRva3VseS5lbmdhZ2VtZW50LnYxLkxpc3RNeUNvbW1lbnRzUmVzcG9uc2'
    'U=');

const $core.Map<$core.String, $core.dynamic> CommentModerationServiceBase$json =
    {
  '1': 'CommentModerationService',
  '2': [
    {
      '1': 'ListReceivedComments',
      '2': '.tokuly.engagement.v1.ListReceivedCommentsRequest',
      '3': '.tokuly.engagement.v1.ListReceivedCommentsResponse'
    },
    {
      '1': 'ApproveComment',
      '2': '.tokuly.engagement.v1.ApproveCommentRequest',
      '3': '.tokuly.engagement.v1.ApproveCommentResponse'
    },
    {
      '1': 'HideComment',
      '2': '.tokuly.engagement.v1.HideCommentRequest',
      '3': '.tokuly.engagement.v1.HideCommentResponse'
    },
    {
      '1': 'GetModerationSettings',
      '2': '.tokuly.engagement.v1.GetModerationSettingsRequest',
      '3': '.tokuly.engagement.v1.GetModerationSettingsResponse'
    },
    {
      '1': 'UpdateModerationSettings',
      '2': '.tokuly.engagement.v1.UpdateModerationSettingsRequest',
      '3': '.tokuly.engagement.v1.UpdateModerationSettingsResponse'
    },
    {
      '1': 'BlockCommenter',
      '2': '.tokuly.engagement.v1.BlockCommenterRequest',
      '3': '.tokuly.engagement.v1.BlockCommenterResponse'
    },
    {
      '1': 'UnblockCommenter',
      '2': '.tokuly.engagement.v1.UnblockCommenterRequest',
      '3': '.tokuly.engagement.v1.UnblockCommenterResponse'
    },
    {
      '1': 'ListBlockedCommenters',
      '2': '.tokuly.engagement.v1.ListBlockedCommentersRequest',
      '3': '.tokuly.engagement.v1.ListBlockedCommentersResponse'
    },
  ],
};

@$core.Deprecated('Use commentModerationServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CommentModerationServiceBase$messageJson = {
  '.tokuly.engagement.v1.ListReceivedCommentsRequest':
      ListReceivedCommentsRequest$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.engagement.v1.ListReceivedCommentsResponse':
      ListReceivedCommentsResponse$json,
  '.tokuly.engagement.v1.CommentInContext': CommentInContext$json,
  '.tokuly.engagement.v1.Comment': Comment$json,
  '.tokuly.common.v1.Author': $0.Author$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.engagement.v1.CommentViewerState': CommentViewerState$json,
  '.tokuly.engagement.v1.Reaction': Reaction$json,
  '.tokuly.engagement.v1.ReactionEmoji': ReactionEmoji$json,
  '.tokuly.engagement.v1.SubjectPreview': SubjectPreview$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.engagement.v1.ApproveCommentRequest': ApproveCommentRequest$json,
  '.tokuly.engagement.v1.ApproveCommentResponse': ApproveCommentResponse$json,
  '.tokuly.engagement.v1.HideCommentRequest': HideCommentRequest$json,
  '.tokuly.engagement.v1.HideCommentResponse': HideCommentResponse$json,
  '.tokuly.engagement.v1.GetModerationSettingsRequest':
      GetModerationSettingsRequest$json,
  '.tokuly.engagement.v1.GetModerationSettingsResponse':
      GetModerationSettingsResponse$json,
  '.tokuly.engagement.v1.ModerationSettings': ModerationSettings$json,
  '.tokuly.engagement.v1.UpdateModerationSettingsRequest':
      UpdateModerationSettingsRequest$json,
  '.tokuly.engagement.v1.UpdateModerationSettingsResponse':
      UpdateModerationSettingsResponse$json,
  '.tokuly.engagement.v1.BlockCommenterRequest': BlockCommenterRequest$json,
  '.tokuly.engagement.v1.BlockCommenterResponse': BlockCommenterResponse$json,
  '.tokuly.engagement.v1.BlockedCommenter': BlockedCommenter$json,
  '.tokuly.engagement.v1.UnblockCommenterRequest': UnblockCommenterRequest$json,
  '.tokuly.engagement.v1.UnblockCommenterResponse':
      UnblockCommenterResponse$json,
  '.tokuly.engagement.v1.ListBlockedCommentersRequest':
      ListBlockedCommentersRequest$json,
  '.tokuly.engagement.v1.ListBlockedCommentersResponse':
      ListBlockedCommentersResponse$json,
};

/// Descriptor for `CommentModerationService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List commentModerationServiceDescriptor = $convert.base64Decode(
    'ChhDb21tZW50TW9kZXJhdGlvblNlcnZpY2USfQoUTGlzdFJlY2VpdmVkQ29tbWVudHMSMS50b2'
    't1bHkuZW5nYWdlbWVudC52MS5MaXN0UmVjZWl2ZWRDb21tZW50c1JlcXVlc3QaMi50b2t1bHku'
    'ZW5nYWdlbWVudC52MS5MaXN0UmVjZWl2ZWRDb21tZW50c1Jlc3BvbnNlEmsKDkFwcHJvdmVDb2'
    '1tZW50EisudG9rdWx5LmVuZ2FnZW1lbnQudjEuQXBwcm92ZUNvbW1lbnRSZXF1ZXN0GiwudG9r'
    'dWx5LmVuZ2FnZW1lbnQudjEuQXBwcm92ZUNvbW1lbnRSZXNwb25zZRJiCgtIaWRlQ29tbWVudB'
    'IoLnRva3VseS5lbmdhZ2VtZW50LnYxLkhpZGVDb21tZW50UmVxdWVzdBopLnRva3VseS5lbmdh'
    'Z2VtZW50LnYxLkhpZGVDb21tZW50UmVzcG9uc2USgAEKFUdldE1vZGVyYXRpb25TZXR0aW5ncx'
    'IyLnRva3VseS5lbmdhZ2VtZW50LnYxLkdldE1vZGVyYXRpb25TZXR0aW5nc1JlcXVlc3QaMy50'
    'b2t1bHkuZW5nYWdlbWVudC52MS5HZXRNb2RlcmF0aW9uU2V0dGluZ3NSZXNwb25zZRKJAQoYVX'
    'BkYXRlTW9kZXJhdGlvblNldHRpbmdzEjUudG9rdWx5LmVuZ2FnZW1lbnQudjEuVXBkYXRlTW9k'
    'ZXJhdGlvblNldHRpbmdzUmVxdWVzdBo2LnRva3VseS5lbmdhZ2VtZW50LnYxLlVwZGF0ZU1vZG'
    'VyYXRpb25TZXR0aW5nc1Jlc3BvbnNlEmsKDkJsb2NrQ29tbWVudGVyEisudG9rdWx5LmVuZ2Fn'
    'ZW1lbnQudjEuQmxvY2tDb21tZW50ZXJSZXF1ZXN0GiwudG9rdWx5LmVuZ2FnZW1lbnQudjEuQm'
    'xvY2tDb21tZW50ZXJSZXNwb25zZRJxChBVbmJsb2NrQ29tbWVudGVyEi0udG9rdWx5LmVuZ2Fn'
    'ZW1lbnQudjEuVW5ibG9ja0NvbW1lbnRlclJlcXVlc3QaLi50b2t1bHkuZW5nYWdlbWVudC52MS'
    '5VbmJsb2NrQ29tbWVudGVyUmVzcG9uc2USgAEKFUxpc3RCbG9ja2VkQ29tbWVudGVycxIyLnRv'
    'a3VseS5lbmdhZ2VtZW50LnYxLkxpc3RCbG9ja2VkQ29tbWVudGVyc1JlcXVlc3QaMy50b2t1bH'
    'kuZW5nYWdlbWVudC52MS5MaXN0QmxvY2tlZENvbW1lbnRlcnNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> ReactionServiceBase$json = {
  '1': 'ReactionService',
  '2': [
    {
      '1': 'SetReaction',
      '2': '.tokuly.engagement.v1.SetReactionRequest',
      '3': '.tokuly.engagement.v1.SetReactionResponse'
    },
    {
      '1': 'RemoveReaction',
      '2': '.tokuly.engagement.v1.RemoveReactionRequest',
      '3': '.tokuly.engagement.v1.RemoveReactionResponse'
    },
    {
      '1': 'ListReactions',
      '2': '.tokuly.engagement.v1.ListReactionsRequest',
      '3': '.tokuly.engagement.v1.ListReactionsResponse'
    },
    {
      '1': 'ListMyReactions',
      '2': '.tokuly.engagement.v1.ListMyReactionsRequest',
      '3': '.tokuly.engagement.v1.ListMyReactionsResponse'
    },
    {
      '1': 'GetReactionSettings',
      '2': '.tokuly.engagement.v1.GetReactionSettingsRequest',
      '3': '.tokuly.engagement.v1.GetReactionSettingsResponse'
    },
    {
      '1': 'UpdateReactionSettings',
      '2': '.tokuly.engagement.v1.UpdateReactionSettingsRequest',
      '3': '.tokuly.engagement.v1.UpdateReactionSettingsResponse'
    },
  ],
};

@$core.Deprecated('Use reactionServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ReactionServiceBase$messageJson = {
  '.tokuly.engagement.v1.SetReactionRequest': SetReactionRequest$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.engagement.v1.Reaction': Reaction$json,
  '.tokuly.engagement.v1.ReactionEmoji': ReactionEmoji$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.engagement.v1.SetReactionResponse': SetReactionResponse$json,
  '.tokuly.engagement.v1.ReactionSummary': ReactionSummary$json,
  '.tokuly.engagement.v1.EmojiCount': EmojiCount$json,
  '.tokuly.engagement.v1.ReactionRules': ReactionRules$json,
  '.tokuly.engagement.v1.RemoveReactionRequest': RemoveReactionRequest$json,
  '.tokuly.engagement.v1.RemoveReactionResponse': RemoveReactionResponse$json,
  '.tokuly.engagement.v1.ListReactionsRequest': ListReactionsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.engagement.v1.ListReactionsResponse': ListReactionsResponse$json,
  '.tokuly.engagement.v1.Reactor': Reactor$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.engagement.v1.ListMyReactionsRequest': ListMyReactionsRequest$json,
  '.tokuly.engagement.v1.ListMyReactionsResponse': ListMyReactionsResponse$json,
  '.tokuly.engagement.v1.ReactedSubject': ReactedSubject$json,
  '.tokuly.engagement.v1.SubjectPreview': SubjectPreview$json,
  '.tokuly.engagement.v1.GetReactionSettingsRequest':
      GetReactionSettingsRequest$json,
  '.tokuly.engagement.v1.GetReactionSettingsResponse':
      GetReactionSettingsResponse$json,
  '.tokuly.engagement.v1.ReactionSettings': ReactionSettings$json,
  '.tokuly.engagement.v1.UpdateReactionSettingsRequest':
      UpdateReactionSettingsRequest$json,
  '.tokuly.engagement.v1.UpdateReactionSettingsResponse':
      UpdateReactionSettingsResponse$json,
};

/// Descriptor for `ReactionService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List reactionServiceDescriptor = $convert.base64Decode(
    'Cg9SZWFjdGlvblNlcnZpY2USYgoLU2V0UmVhY3Rpb24SKC50b2t1bHkuZW5nYWdlbWVudC52MS'
    '5TZXRSZWFjdGlvblJlcXVlc3QaKS50b2t1bHkuZW5nYWdlbWVudC52MS5TZXRSZWFjdGlvblJl'
    'c3BvbnNlEmsKDlJlbW92ZVJlYWN0aW9uEisudG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVtb3ZlUm'
    'VhY3Rpb25SZXF1ZXN0GiwudG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVtb3ZlUmVhY3Rpb25SZXNw'
    'b25zZRJoCg1MaXN0UmVhY3Rpb25zEioudG9rdWx5LmVuZ2FnZW1lbnQudjEuTGlzdFJlYWN0aW'
    '9uc1JlcXVlc3QaKy50b2t1bHkuZW5nYWdlbWVudC52MS5MaXN0UmVhY3Rpb25zUmVzcG9uc2US'
    'bgoPTGlzdE15UmVhY3Rpb25zEiwudG9rdWx5LmVuZ2FnZW1lbnQudjEuTGlzdE15UmVhY3Rpb2'
    '5zUmVxdWVzdBotLnRva3VseS5lbmdhZ2VtZW50LnYxLkxpc3RNeVJlYWN0aW9uc1Jlc3BvbnNl'
    'EnoKE0dldFJlYWN0aW9uU2V0dGluZ3MSMC50b2t1bHkuZW5nYWdlbWVudC52MS5HZXRSZWFjdG'
    'lvblNldHRpbmdzUmVxdWVzdBoxLnRva3VseS5lbmdhZ2VtZW50LnYxLkdldFJlYWN0aW9uU2V0'
    'dGluZ3NSZXNwb25zZRKDAQoWVXBkYXRlUmVhY3Rpb25TZXR0aW5ncxIzLnRva3VseS5lbmdhZ2'
    'VtZW50LnYxLlVwZGF0ZVJlYWN0aW9uU2V0dGluZ3NSZXF1ZXN0GjQudG9rdWx5LmVuZ2FnZW1l'
    'bnQudjEuVXBkYXRlUmVhY3Rpb25TZXR0aW5nc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> BookmarkServiceBase$json = {
  '1': 'BookmarkService',
  '2': [
    {
      '1': 'AddBookmark',
      '2': '.tokuly.engagement.v1.AddBookmarkRequest',
      '3': '.tokuly.engagement.v1.AddBookmarkResponse'
    },
    {
      '1': 'RemoveBookmark',
      '2': '.tokuly.engagement.v1.RemoveBookmarkRequest',
      '3': '.tokuly.engagement.v1.RemoveBookmarkResponse'
    },
    {
      '1': 'ListBookmarks',
      '2': '.tokuly.engagement.v1.ListBookmarksRequest',
      '3': '.tokuly.engagement.v1.ListBookmarksResponse'
    },
    {
      '1': 'ListCollections',
      '2': '.tokuly.engagement.v1.ListCollectionsRequest',
      '3': '.tokuly.engagement.v1.ListCollectionsResponse'
    },
    {
      '1': 'CreateCollection',
      '2': '.tokuly.engagement.v1.CreateCollectionRequest',
      '3': '.tokuly.engagement.v1.CreateCollectionResponse'
    },
    {
      '1': 'UpdateCollection',
      '2': '.tokuly.engagement.v1.UpdateCollectionRequest',
      '3': '.tokuly.engagement.v1.UpdateCollectionResponse'
    },
    {
      '1': 'DeleteCollection',
      '2': '.tokuly.engagement.v1.DeleteCollectionRequest',
      '3': '.tokuly.engagement.v1.DeleteCollectionResponse'
    },
  ],
};

@$core.Deprecated('Use bookmarkServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    BookmarkServiceBase$messageJson = {
  '.tokuly.engagement.v1.AddBookmarkRequest': AddBookmarkRequest$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.engagement.v1.AddBookmarkResponse': AddBookmarkResponse$json,
  '.tokuly.engagement.v1.RemoveBookmarkRequest': RemoveBookmarkRequest$json,
  '.tokuly.engagement.v1.RemoveBookmarkResponse': RemoveBookmarkResponse$json,
  '.tokuly.engagement.v1.ListBookmarksRequest': ListBookmarksRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.engagement.v1.ListBookmarksResponse': ListBookmarksResponse$json,
  '.tokuly.engagement.v1.Bookmark': Bookmark$json,
  '.tokuly.engagement.v1.SubjectPreview': SubjectPreview$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.engagement.v1.ListCollectionsRequest': ListCollectionsRequest$json,
  '.tokuly.engagement.v1.ListCollectionsResponse': ListCollectionsResponse$json,
  '.tokuly.engagement.v1.Collection': Collection$json,
  '.tokuly.engagement.v1.CreateCollectionRequest': CreateCollectionRequest$json,
  '.tokuly.engagement.v1.CreateCollectionResponse':
      CreateCollectionResponse$json,
  '.tokuly.engagement.v1.UpdateCollectionRequest': UpdateCollectionRequest$json,
  '.tokuly.engagement.v1.UpdateCollectionResponse':
      UpdateCollectionResponse$json,
  '.tokuly.engagement.v1.DeleteCollectionRequest': DeleteCollectionRequest$json,
  '.tokuly.engagement.v1.DeleteCollectionResponse':
      DeleteCollectionResponse$json,
};

/// Descriptor for `BookmarkService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List bookmarkServiceDescriptor = $convert.base64Decode(
    'Cg9Cb29rbWFya1NlcnZpY2USYgoLQWRkQm9va21hcmsSKC50b2t1bHkuZW5nYWdlbWVudC52MS'
    '5BZGRCb29rbWFya1JlcXVlc3QaKS50b2t1bHkuZW5nYWdlbWVudC52MS5BZGRCb29rbWFya1Jl'
    'c3BvbnNlEmsKDlJlbW92ZUJvb2ttYXJrEisudG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVtb3ZlQm'
    '9va21hcmtSZXF1ZXN0GiwudG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVtb3ZlQm9va21hcmtSZXNw'
    'b25zZRJoCg1MaXN0Qm9va21hcmtzEioudG9rdWx5LmVuZ2FnZW1lbnQudjEuTGlzdEJvb2ttYX'
    'Jrc1JlcXVlc3QaKy50b2t1bHkuZW5nYWdlbWVudC52MS5MaXN0Qm9va21hcmtzUmVzcG9uc2US'
    'bgoPTGlzdENvbGxlY3Rpb25zEiwudG9rdWx5LmVuZ2FnZW1lbnQudjEuTGlzdENvbGxlY3Rpb2'
    '5zUmVxdWVzdBotLnRva3VseS5lbmdhZ2VtZW50LnYxLkxpc3RDb2xsZWN0aW9uc1Jlc3BvbnNl'
    'EnEKEENyZWF0ZUNvbGxlY3Rpb24SLS50b2t1bHkuZW5nYWdlbWVudC52MS5DcmVhdGVDb2xsZW'
    'N0aW9uUmVxdWVzdBouLnRva3VseS5lbmdhZ2VtZW50LnYxLkNyZWF0ZUNvbGxlY3Rpb25SZXNw'
    'b25zZRJxChBVcGRhdGVDb2xsZWN0aW9uEi0udG9rdWx5LmVuZ2FnZW1lbnQudjEuVXBkYXRlQ2'
    '9sbGVjdGlvblJlcXVlc3QaLi50b2t1bHkuZW5nYWdlbWVudC52MS5VcGRhdGVDb2xsZWN0aW9u'
    'UmVzcG9uc2UScQoQRGVsZXRlQ29sbGVjdGlvbhItLnRva3VseS5lbmdhZ2VtZW50LnYxLkRlbG'
    'V0ZUNvbGxlY3Rpb25SZXF1ZXN0Gi4udG9rdWx5LmVuZ2FnZW1lbnQudjEuRGVsZXRlQ29sbGVj'
    'dGlvblJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> EngagementServiceBase$json = {
  '1': 'EngagementService',
  '2': [
    {
      '1': 'GetEngagement',
      '2': '.tokuly.engagement.v1.GetEngagementRequest',
      '3': '.tokuly.engagement.v1.GetEngagementResponse'
    },
    {
      '1': 'BatchGetEngagement',
      '2': '.tokuly.engagement.v1.BatchGetEngagementRequest',
      '3': '.tokuly.engagement.v1.BatchGetEngagementResponse'
    },
    {
      '1': 'RecordShare',
      '2': '.tokuly.engagement.v1.RecordShareRequest',
      '3': '.tokuly.engagement.v1.RecordShareResponse'
    },
    {
      '1': 'GetShareStats',
      '2': '.tokuly.engagement.v1.GetShareStatsRequest',
      '3': '.tokuly.engagement.v1.GetShareStatsResponse'
    },
  ],
};

@$core.Deprecated('Use engagementServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    EngagementServiceBase$messageJson = {
  '.tokuly.engagement.v1.GetEngagementRequest': GetEngagementRequest$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.engagement.v1.GetEngagementResponse': GetEngagementResponse$json,
  '.tokuly.engagement.v1.SubjectEngagement': SubjectEngagement$json,
  '.tokuly.engagement.v1.ReactionSummary': ReactionSummary$json,
  '.tokuly.engagement.v1.EmojiCount': EmojiCount$json,
  '.tokuly.engagement.v1.ReactionEmoji': ReactionEmoji$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.engagement.v1.Reaction': Reaction$json,
  '.tokuly.engagement.v1.ReactionRules': ReactionRules$json,
  '.tokuly.engagement.v1.BatchGetEngagementRequest':
      BatchGetEngagementRequest$json,
  '.tokuly.engagement.v1.BatchGetEngagementResponse':
      BatchGetEngagementResponse$json,
  '.tokuly.engagement.v1.RecordShareRequest': RecordShareRequest$json,
  '.tokuly.engagement.v1.RecordShareResponse': RecordShareResponse$json,
  '.tokuly.engagement.v1.GetShareStatsRequest': GetShareStatsRequest$json,
  '.tokuly.engagement.v1.GetShareStatsResponse': GetShareStatsResponse$json,
  '.tokuly.engagement.v1.ShareTargetCount': ShareTargetCount$json,
};

/// Descriptor for `EngagementService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List engagementServiceDescriptor = $convert.base64Decode(
    'ChFFbmdhZ2VtZW50U2VydmljZRJoCg1HZXRFbmdhZ2VtZW50EioudG9rdWx5LmVuZ2FnZW1lbn'
    'QudjEuR2V0RW5nYWdlbWVudFJlcXVlc3QaKy50b2t1bHkuZW5nYWdlbWVudC52MS5HZXRFbmdh'
    'Z2VtZW50UmVzcG9uc2USdwoSQmF0Y2hHZXRFbmdhZ2VtZW50Ei8udG9rdWx5LmVuZ2FnZW1lbn'
    'QudjEuQmF0Y2hHZXRFbmdhZ2VtZW50UmVxdWVzdBowLnRva3VseS5lbmdhZ2VtZW50LnYxLkJh'
    'dGNoR2V0RW5nYWdlbWVudFJlc3BvbnNlEmIKC1JlY29yZFNoYXJlEigudG9rdWx5LmVuZ2FnZW'
    '1lbnQudjEuUmVjb3JkU2hhcmVSZXF1ZXN0GikudG9rdWx5LmVuZ2FnZW1lbnQudjEuUmVjb3Jk'
    'U2hhcmVSZXNwb25zZRJoCg1HZXRTaGFyZVN0YXRzEioudG9rdWx5LmVuZ2FnZW1lbnQudjEuR2'
    'V0U2hhcmVTdGF0c1JlcXVlc3QaKy50b2t1bHkuZW5nYWdlbWVudC52MS5HZXRTaGFyZVN0YXRz'
    'UmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> ReportServiceBase$json = {
  '1': 'ReportService',
  '2': [
    {
      '1': 'CreateReport',
      '2': '.tokuly.engagement.v1.CreateReportRequest',
      '3': '.tokuly.engagement.v1.CreateReportResponse'
    },
    {
      '1': 'ListMyReports',
      '2': '.tokuly.engagement.v1.ListMyReportsRequest',
      '3': '.tokuly.engagement.v1.ListMyReportsResponse'
    },
  ],
};

@$core.Deprecated('Use reportServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ReportServiceBase$messageJson = {
  '.tokuly.engagement.v1.CreateReportRequest': CreateReportRequest$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.engagement.v1.CreateReportResponse': CreateReportResponse$json,
  '.tokuly.engagement.v1.Report': Report$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.engagement.v1.ListMyReportsRequest': ListMyReportsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.engagement.v1.ListMyReportsResponse': ListMyReportsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `ReportService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List reportServiceDescriptor = $convert.base64Decode(
    'Cg1SZXBvcnRTZXJ2aWNlEmUKDENyZWF0ZVJlcG9ydBIpLnRva3VseS5lbmdhZ2VtZW50LnYxLk'
    'NyZWF0ZVJlcG9ydFJlcXVlc3QaKi50b2t1bHkuZW5nYWdlbWVudC52MS5DcmVhdGVSZXBvcnRS'
    'ZXNwb25zZRJoCg1MaXN0TXlSZXBvcnRzEioudG9rdWx5LmVuZ2FnZW1lbnQudjEuTGlzdE15Um'
    'Vwb3J0c1JlcXVlc3QaKy50b2t1bHkuZW5nYWdlbWVudC52MS5MaXN0TXlSZXBvcnRzUmVzcG9u'
    'c2U=');
