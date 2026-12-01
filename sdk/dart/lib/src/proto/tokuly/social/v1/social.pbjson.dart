// This is a generated file - do not edit.
//
// Generated from tokuly/social/v1/social.proto.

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
import '../../identity/v1/identity.pbjson.dart' as $2;

@$core.Deprecated('Use friendSourceDescriptor instead')
const FriendSource$json = {
  '1': 'FriendSource',
  '2': [
    {'1': 'FRIEND_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'FRIEND_SOURCE_HANDLE', '2': 1},
    {'1': 'FRIEND_SOURCE_QR', '2': 2},
    {'1': 'FRIEND_SOURCE_INVITE_LINK', '2': 3},
    {'1': 'FRIEND_SOURCE_NEARBY', '2': 4},
    {'1': 'FRIEND_SOURCE_BUMP', '2': 5},
    {'1': 'FRIEND_SOURCE_SUGGESTION', '2': 6},
    {'1': 'FRIEND_SOURCE_CONTACTS', '2': 7},
    {'1': 'FRIEND_SOURCE_PROFILE', '2': 8},
  ],
};

/// Descriptor for `FriendSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List friendSourceDescriptor = $convert.base64Decode(
    'CgxGcmllbmRTb3VyY2USHQoZRlJJRU5EX1NPVVJDRV9VTlNQRUNJRklFRBAAEhgKFEZSSUVORF'
    '9TT1VSQ0VfSEFORExFEAESFAoQRlJJRU5EX1NPVVJDRV9RUhACEh0KGUZSSUVORF9TT1VSQ0Vf'
    'SU5WSVRFX0xJTksQAxIYChRGUklFTkRfU09VUkNFX05FQVJCWRAEEhYKEkZSSUVORF9TT1VSQ0'
    'VfQlVNUBAFEhwKGEZSSUVORF9TT1VSQ0VfU1VHR0VTVElPThAGEhoKFkZSSUVORF9TT1VSQ0Vf'
    'Q09OVEFDVFMQBxIZChVGUklFTkRfU09VUkNFX1BST0ZJTEUQCA==');

@$core.Deprecated('Use friendRequestDirectionDescriptor instead')
const FriendRequestDirection$json = {
  '1': 'FriendRequestDirection',
  '2': [
    {'1': 'FRIEND_REQUEST_DIRECTION_UNSPECIFIED', '2': 0},
    {'1': 'FRIEND_REQUEST_DIRECTION_INCOMING', '2': 1},
    {'1': 'FRIEND_REQUEST_DIRECTION_OUTGOING', '2': 2},
  ],
};

/// Descriptor for `FriendRequestDirection`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List friendRequestDirectionDescriptor = $convert.base64Decode(
    'ChZGcmllbmRSZXF1ZXN0RGlyZWN0aW9uEigKJEZSSUVORF9SRVFVRVNUX0RJUkVDVElPTl9VTl'
    'NQRUNJRklFRBAAEiUKIUZSSUVORF9SRVFVRVNUX0RJUkVDVElPTl9JTkNPTUlORxABEiUKIUZS'
    'SUVORF9SRVFVRVNUX0RJUkVDVElPTl9PVVRHT0lORxAC');

@$core.Deprecated('Use mapReactionKindDescriptor instead')
const MapReactionKind$json = {
  '1': 'MapReactionKind',
  '2': [
    {'1': 'MAP_REACTION_KIND_UNSPECIFIED', '2': 0},
    {'1': 'MAP_REACTION_KIND_HEARTS', '2': 1},
    {'1': 'MAP_REACTION_KIND_EYES', '2': 2},
    {'1': 'MAP_REACTION_KIND_DRINKS', '2': 3},
    {'1': 'MAP_REACTION_KIND_EMOJI', '2': 4},
    {'1': 'MAP_REACTION_KIND_STAMP', '2': 5},
  ],
};

/// Descriptor for `MapReactionKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List mapReactionKindDescriptor = $convert.base64Decode(
    'Cg9NYXBSZWFjdGlvbktpbmQSIQodTUFQX1JFQUNUSU9OX0tJTkRfVU5TUEVDSUZJRUQQABIcCh'
    'hNQVBfUkVBQ1RJT05fS0lORF9IRUFSVFMQARIaChZNQVBfUkVBQ1RJT05fS0lORF9FWUVTEAIS'
    'HAoYTUFQX1JFQUNUSU9OX0tJTkRfRFJJTktTEAMSGwoXTUFQX1JFQUNUSU9OX0tJTkRfRU1PSk'
    'kQBBIbChdNQVBfUkVBQ1RJT05fS0lORF9TVEFNUBAF');

@$core.Deprecated('Use followStateDescriptor instead')
const FollowState$json = {
  '1': 'FollowState',
  '2': [
    {'1': 'FOLLOW_STATE_UNSPECIFIED', '2': 0},
    {'1': 'FOLLOW_STATE_NONE', '2': 1},
    {'1': 'FOLLOW_STATE_FOLLOWING', '2': 2},
    {'1': 'FOLLOW_STATE_REQUESTED', '2': 3},
  ],
};

/// Descriptor for `FollowState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List followStateDescriptor = $convert.base64Decode(
    'CgtGb2xsb3dTdGF0ZRIcChhGT0xMT1dfU1RBVEVfVU5TUEVDSUZJRUQQABIVChFGT0xMT1dfU1'
    'RBVEVfTk9ORRABEhoKFkZPTExPV19TVEFURV9GT0xMT1dJTkcQAhIaChZGT0xMT1dfU1RBVEVf'
    'UkVRVUVTVEVEEAM=');

@$core.Deprecated('Use followNotifyLevelDescriptor instead')
const FollowNotifyLevel$json = {
  '1': 'FollowNotifyLevel',
  '2': [
    {'1': 'FOLLOW_NOTIFY_LEVEL_UNSPECIFIED', '2': 0},
    {'1': 'FOLLOW_NOTIFY_LEVEL_NONE', '2': 1},
    {'1': 'FOLLOW_NOTIFY_LEVEL_ALL', '2': 2},
  ],
};

/// Descriptor for `FollowNotifyLevel`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List followNotifyLevelDescriptor = $convert.base64Decode(
    'ChFGb2xsb3dOb3RpZnlMZXZlbBIjCh9GT0xMT1dfTk9USUZZX0xFVkVMX1VOU1BFQ0lGSUVEEA'
    'ASHAoYRk9MTE9XX05PVElGWV9MRVZFTF9OT05FEAESGwoXRk9MTE9XX05PVElGWV9MRVZFTF9B'
    'TEwQAg==');

@$core.Deprecated('Use followRequestDirectionDescriptor instead')
const FollowRequestDirection$json = {
  '1': 'FollowRequestDirection',
  '2': [
    {'1': 'FOLLOW_REQUEST_DIRECTION_UNSPECIFIED', '2': 0},
    {'1': 'FOLLOW_REQUEST_DIRECTION_INCOMING', '2': 1},
    {'1': 'FOLLOW_REQUEST_DIRECTION_OUTGOING', '2': 2},
  ],
};

/// Descriptor for `FollowRequestDirection`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List followRequestDirectionDescriptor = $convert.base64Decode(
    'ChZGb2xsb3dSZXF1ZXN0RGlyZWN0aW9uEigKJEZPTExPV19SRVFVRVNUX0RJUkVDVElPTl9VTl'
    'NQRUNJRklFRBAAEiUKIUZPTExPV19SRVFVRVNUX0RJUkVDVElPTl9JTkNPTUlORxABEiUKIUZP'
    'TExPV19SRVFVRVNUX0RJUkVDVElPTl9PVVRHT0lORxAC');

@$core.Deprecated('Use followListDescriptor instead')
const FollowList$json = {
  '1': 'FollowList',
  '2': [
    {'1': 'FOLLOW_LIST_UNSPECIFIED', '2': 0},
    {'1': 'FOLLOW_LIST_FOLLOWERS', '2': 1},
    {'1': 'FOLLOW_LIST_FOLLOWING', '2': 2},
    {'1': 'FOLLOW_LIST_MUTUALS', '2': 3},
    {'1': 'FOLLOW_LIST_KNOWN_FOLLOWERS', '2': 4},
  ],
};

/// Descriptor for `FollowList`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List followListDescriptor = $convert.base64Decode(
    'CgpGb2xsb3dMaXN0EhsKF0ZPTExPV19MSVNUX1VOU1BFQ0lGSUVEEAASGQoVRk9MTE9XX0xJU1'
    'RfRk9MTE9XRVJTEAESGQoVRk9MTE9XX0xJU1RfRk9MTE9XSU5HEAISFwoTRk9MTE9XX0xJU1Rf'
    'TVVUVUFMUxADEh8KG0ZPTExPV19MSVNUX0tOT1dOX0ZPTExPV0VSUxAE');

@$core.Deprecated('Use circleKindDescriptor instead')
const CircleKind$json = {
  '1': 'CircleKind',
  '2': [
    {'1': 'CIRCLE_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CIRCLE_KIND_CLOSE_FRIENDS', '2': 1},
    {'1': 'CIRCLE_KIND_CUSTOM', '2': 2},
  ],
};

/// Descriptor for `CircleKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List circleKindDescriptor = $convert.base64Decode(
    'CgpDaXJjbGVLaW5kEhsKF0NJUkNMRV9LSU5EX1VOU1BFQ0lGSUVEEAASHQoZQ0lSQ0xFX0tJTk'
    'RfQ0xPU0VfRlJJRU5EUxABEhYKEkNJUkNMRV9LSU5EX0NVU1RPTRAC');

@$core.Deprecated('Use circleColorDescriptor instead')
const CircleColor$json = {
  '1': 'CircleColor',
  '2': [
    {'1': 'CIRCLE_COLOR_UNSPECIFIED', '2': 0},
    {'1': 'CIRCLE_COLOR_BRAND', '2': 1},
    {'1': 'CIRCLE_COLOR_LIME', '2': 2},
    {'1': 'CIRCLE_COLOR_SUN', '2': 3},
    {'1': 'CIRCLE_COLOR_SKY', '2': 4},
    {'1': 'CIRCLE_COLOR_PINK', '2': 5},
    {'1': 'CIRCLE_COLOR_MINT', '2': 6},
    {'1': 'CIRCLE_COLOR_CORAL', '2': 7},
  ],
};

/// Descriptor for `CircleColor`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List circleColorDescriptor = $convert.base64Decode(
    'CgtDaXJjbGVDb2xvchIcChhDSVJDTEVfQ09MT1JfVU5TUEVDSUZJRUQQABIWChJDSVJDTEVfQ0'
    '9MT1JfQlJBTkQQARIVChFDSVJDTEVfQ09MT1JfTElNRRACEhQKEENJUkNMRV9DT0xPUl9TVU4Q'
    'AxIUChBDSVJDTEVfQ09MT1JfU0tZEAQSFQoRQ0lSQ0xFX0NPTE9SX1BJTksQBRIVChFDSVJDTE'
    'VfQ09MT1JfTUlOVBAGEhYKEkNJUkNMRV9DT0xPUl9DT1JBTBAH');

@$core.Deprecated('Use sendFriendRequestRequestDescriptor instead')
const SendFriendRequestRequest$json = {
  '1': 'SendFriendRequestRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'userId'},
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'handle'},
    {
      '1': 'source',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FriendSource',
      '10': 'source'
    },
    {'1': 'message', '3': 4, '4': 1, '5': 9, '10': 'message'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `SendFriendRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendFriendRequestRequestDescriptor = $convert.base64Decode(
    'ChhTZW5kRnJpZW5kUmVxdWVzdFJlcXVlc3QSGQoHdXNlcl9pZBgBIAEoCUgAUgZ1c2VySWQSGA'
    'oGaGFuZGxlGAIgASgJSABSBmhhbmRsZRI2CgZzb3VyY2UYAyABKA4yHi50b2t1bHkuc29jaWFs'
    'LnYxLkZyaWVuZFNvdXJjZVIGc291cmNlEhgKB21lc3NhZ2UYBCABKAlSB21lc3NhZ2VCCAoGdG'
    'FyZ2V0');

@$core.Deprecated('Use sendFriendRequestResponseDescriptor instead')
const SendFriendRequestResponse$json = {
  '1': 'SendFriendRequestResponse',
  '2': [
    {
      '1': 'relationship',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Relationship',
      '10': 'relationship'
    },
    {
      '1': 'request',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FriendRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `SendFriendRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendFriendRequestResponseDescriptor = $convert.base64Decode(
    'ChlTZW5kRnJpZW5kUmVxdWVzdFJlc3BvbnNlEkQKDHJlbGF0aW9uc2hpcBgBIAEoDjIgLnRva3'
    'VseS5pZGVudGl0eS52MS5SZWxhdGlvbnNoaXBSDHJlbGF0aW9uc2hpcBI5CgdyZXF1ZXN0GAIg'
    'ASgLMh8udG9rdWx5LnNvY2lhbC52MS5GcmllbmRSZXF1ZXN0UgdyZXF1ZXN0');

@$core.Deprecated('Use cancelFriendRequestRequestDescriptor instead')
const CancelFriendRequestRequest$json = {
  '1': 'CancelFriendRequestRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
  ],
};

/// Descriptor for `CancelFriendRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelFriendRequestRequestDescriptor =
    $convert.base64Decode(
        'ChpDYW5jZWxGcmllbmRSZXF1ZXN0UmVxdWVzdBIdCgpyZXF1ZXN0X2lkGAEgASgJUglyZXF1ZX'
        'N0SWQ=');

@$core.Deprecated('Use cancelFriendRequestResponseDescriptor instead')
const CancelFriendRequestResponse$json = {
  '1': 'CancelFriendRequestResponse',
};

/// Descriptor for `CancelFriendRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelFriendRequestResponseDescriptor =
    $convert.base64Decode('ChtDYW5jZWxGcmllbmRSZXF1ZXN0UmVzcG9uc2U=');

@$core.Deprecated('Use respondFriendRequestRequestDescriptor instead')
const RespondFriendRequestRequest$json = {
  '1': 'RespondFriendRequestRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
    {'1': 'accept', '3': 2, '4': 1, '5': 8, '10': 'accept'},
  ],
};

/// Descriptor for `RespondFriendRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondFriendRequestRequestDescriptor =
    $convert.base64Decode(
        'ChtSZXNwb25kRnJpZW5kUmVxdWVzdFJlcXVlc3QSHQoKcmVxdWVzdF9pZBgBIAEoCVIJcmVxdW'
        'VzdElkEhYKBmFjY2VwdBgCIAEoCFIGYWNjZXB0');

@$core.Deprecated('Use respondFriendRequestResponseDescriptor instead')
const RespondFriendRequestResponse$json = {
  '1': 'RespondFriendRequestResponse',
  '2': [
    {
      '1': 'friend',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Friend',
      '10': 'friend'
    },
  ],
};

/// Descriptor for `RespondFriendRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondFriendRequestResponseDescriptor =
    $convert.base64Decode(
        'ChxSZXNwb25kRnJpZW5kUmVxdWVzdFJlc3BvbnNlEjAKBmZyaWVuZBgBIAEoCzIYLnRva3VseS'
        '5zb2NpYWwudjEuRnJpZW5kUgZmcmllbmQ=');

@$core.Deprecated('Use friendRequestDescriptor instead')
const FriendRequest$json = {
  '1': 'FriendRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'from',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'from'
    },
    {
      '1': 'to',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'to'
    },
    {
      '1': 'source',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FriendSource',
      '10': 'source'
    },
    {'1': 'message', '3': 5, '4': 1, '5': 9, '10': 'message'},
    {
      '1': 'created_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'mutual_friend_count',
      '3': 7,
      '4': 1,
      '5': 5,
      '10': 'mutualFriendCount'
    },
    {
      '1': 'mutual_friends',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'mutualFriends'
    },
  ],
};

/// Descriptor for `FriendRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List friendRequestDescriptor = $convert.base64Decode(
    'Cg1GcmllbmRSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBIxCgRmcm9tGAIgASgLMh0udG9rdWx5Lm'
    'NvbW1vbi52MS5Vc2VyU3VtbWFyeVIEZnJvbRItCgJ0bxgDIAEoCzIdLnRva3VseS5jb21tb24u'
    'djEuVXNlclN1bW1hcnlSAnRvEjYKBnNvdXJjZRgEIAEoDjIeLnRva3VseS5zb2NpYWwudjEuRn'
    'JpZW5kU291cmNlUgZzb3VyY2USGAoHbWVzc2FnZRgFIAEoCVIHbWVzc2FnZRI5CgpjcmVhdGVk'
    'X2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0Ei4KE211dH'
    'VhbF9mcmllbmRfY291bnQYByABKAVSEW11dHVhbEZyaWVuZENvdW50EkQKDm11dHVhbF9mcmll'
    'bmRzGAggAygLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVINbXV0dWFsRnJpZW5kcw'
    '==');

@$core.Deprecated('Use listFriendRequestsRequestDescriptor instead')
const ListFriendRequestsRequest$json = {
  '1': 'ListFriendRequestsRequest',
  '2': [
    {
      '1': 'direction',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FriendRequestDirection',
      '10': 'direction'
    },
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

/// Descriptor for `ListFriendRequestsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendRequestsRequestDescriptor = $convert.base64Decode(
    'ChlMaXN0RnJpZW5kUmVxdWVzdHNSZXF1ZXN0EkYKCWRpcmVjdGlvbhgBIAEoDjIoLnRva3VseS'
    '5zb2NpYWwudjEuRnJpZW5kUmVxdWVzdERpcmVjdGlvblIJZGlyZWN0aW9uEjEKBHBhZ2UYAiAB'
    'KAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listFriendRequestsResponseDescriptor instead')
const ListFriendRequestsResponse$json = {
  '1': 'ListFriendRequestsResponse',
  '2': [
    {
      '1': 'requests',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.FriendRequest',
      '10': 'requests'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'incoming_count', '3': 3, '4': 1, '5': 5, '10': 'incomingCount'},
  ],
};

/// Descriptor for `ListFriendRequestsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendRequestsResponseDescriptor = $convert.base64Decode(
    'ChpMaXN0RnJpZW5kUmVxdWVzdHNSZXNwb25zZRI7CghyZXF1ZXN0cxgBIAMoCzIfLnRva3VseS'
    '5zb2NpYWwudjEuRnJpZW5kUmVxdWVzdFIIcmVxdWVzdHMSLgoEcGFnZRgCIAEoCzIaLnRva3Vs'
    'eS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2USJQoOaW5jb21pbmdfY291bnQYAyABKAVSDWluY2'
    '9taW5nQ291bnQ=');

@$core.Deprecated('Use friendDescriptor instead')
const Friend$json = {
  '1': 'Friend',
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
      '1': 'friends_since',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'friendsSince'
    },
    {'1': 'nickname', '3': 3, '4': 1, '5': 9, '10': 'nickname'},
    {'1': 'favorite', '3': 4, '4': 1, '5': 8, '10': 'favorite'},
    {'1': 'best_friend_rank', '3': 5, '4': 1, '5': 5, '10': 'bestFriendRank'},
    {'1': 'muted', '3': 6, '4': 1, '5': 8, '10': 'muted'},
    {
      '1': 'status',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Status',
      '10': 'status'
    },
    {'1': 'online', '3': 8, '4': 1, '5': 8, '10': 'online'},
    {
      '1': 'last_seen_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastSeenAt'
    },
  ],
};

/// Descriptor for `Friend`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List friendDescriptor = $convert.base64Decode(
    'CgZGcmllbmQSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBH'
    'VzZXISPwoNZnJpZW5kc19zaW5jZRgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBS'
    'DGZyaWVuZHNTaW5jZRIaCghuaWNrbmFtZRgDIAEoCVIIbmlja25hbWUSGgoIZmF2b3JpdGUYBC'
    'ABKAhSCGZhdm9yaXRlEigKEGJlc3RfZnJpZW5kX3JhbmsYBSABKAVSDmJlc3RGcmllbmRSYW5r'
    'EhQKBW11dGVkGAYgASgIUgVtdXRlZBIyCgZzdGF0dXMYByABKAsyGi50b2t1bHkuaWRlbnRpdH'
    'kudjEuU3RhdHVzUgZzdGF0dXMSFgoGb25saW5lGAggASgIUgZvbmxpbmUSPAoMbGFzdF9zZWVu'
    'X2F0GAkgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKbGFzdFNlZW5BdA==');

@$core.Deprecated('Use listFriendsRequestDescriptor instead')
const ListFriendsRequest$json = {
  '1': 'ListFriendsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'query', '3': 2, '4': 1, '5': 9, '10': 'query'},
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

/// Descriptor for `ListFriendsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendsRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0RnJpZW5kc1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEhQKBXF1ZXJ5GA'
    'IgASgJUgVxdWVyeRIxCgRwYWdlGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVz'
    'dFIEcGFnZQ==');

@$core.Deprecated('Use listFriendsResponseDescriptor instead')
const ListFriendsResponse$json = {
  '1': 'ListFriendsResponse',
  '2': [
    {
      '1': 'friends',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.Friend',
      '10': 'friends'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'total', '3': 3, '4': 1, '5': 5, '10': 'total'},
  ],
};

/// Descriptor for `ListFriendsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendsResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0RnJpZW5kc1Jlc3BvbnNlEjIKB2ZyaWVuZHMYASADKAsyGC50b2t1bHkuc29jaWFsLn'
    'YxLkZyaWVuZFIHZnJpZW5kcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'SW5mb1IEcGFnZRIUCgV0b3RhbBgDIAEoBVIFdG90YWw=');

@$core.Deprecated('Use removeFriendRequestDescriptor instead')
const RemoveFriendRequest$json = {
  '1': 'RemoveFriendRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemoveFriendRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeFriendRequestDescriptor =
    $convert.base64Decode(
        'ChNSZW1vdmVGcmllbmRSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use removeFriendResponseDescriptor instead')
const RemoveFriendResponse$json = {
  '1': 'RemoveFriendResponse',
};

/// Descriptor for `RemoveFriendResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeFriendResponseDescriptor =
    $convert.base64Decode('ChRSZW1vdmVGcmllbmRSZXNwb25zZQ==');

@$core.Deprecated('Use getFriendshipRequestDescriptor instead')
const GetFriendshipRequest$json = {
  '1': 'GetFriendshipRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetFriendshipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFriendshipRequestDescriptor =
    $convert.base64Decode(
        'ChRHZXRGcmllbmRzaGlwUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use getFriendshipResponseDescriptor instead')
const GetFriendshipResponse$json = {
  '1': 'GetFriendshipResponse',
  '2': [
    {
      '1': 'friendship',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Friendship',
      '10': 'friendship'
    },
  ],
};

/// Descriptor for `GetFriendshipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFriendshipResponseDescriptor = $convert.base64Decode(
    'ChVHZXRGcmllbmRzaGlwUmVzcG9uc2USPAoKZnJpZW5kc2hpcBgBIAEoCzIcLnRva3VseS5zb2'
    'NpYWwudjEuRnJpZW5kc2hpcFIKZnJpZW5kc2hpcA==');

@$core.Deprecated('Use friendshipDescriptor instead')
const Friendship$json = {
  '1': 'Friendship',
  '2': [
    {
      '1': 'friend',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Friend',
      '10': 'friend'
    },
    {
      '1': 'source',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FriendSource',
      '10': 'source'
    },
    {'1': 'bump_count', '3': 3, '4': 1, '5': 5, '10': 'bumpCount'},
    {
      '1': 'last_bump_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastBumpAt'
    },
    {
      '1': 'time_together_seconds',
      '3': 5,
      '4': 1,
      '5': 3,
      '10': 'timeTogetherSeconds'
    },
    {'1': 'nights_together', '3': 6, '4': 1, '5': 5, '10': 'nightsTogether'},
    {'1': 'streak_weeks', '3': 7, '4': 1, '5': 5, '10': 'streakWeeks'},
    {'1': 'titles', '3': 8, '4': 3, '5': 9, '10': 'titles'},
    {
      '1': 'mutual_friend_count',
      '3': 9,
      '4': 1,
      '5': 5,
      '10': 'mutualFriendCount'
    },
    {
      '1': 'interaction_score',
      '3': 10,
      '4': 1,
      '5': 5,
      '10': 'interactionScore'
    },
  ],
};

/// Descriptor for `Friendship`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List friendshipDescriptor = $convert.base64Decode(
    'CgpGcmllbmRzaGlwEjAKBmZyaWVuZBgBIAEoCzIYLnRva3VseS5zb2NpYWwudjEuRnJpZW5kUg'
    'ZmcmllbmQSNgoGc291cmNlGAIgASgOMh4udG9rdWx5LnNvY2lhbC52MS5GcmllbmRTb3VyY2VS'
    'BnNvdXJjZRIdCgpidW1wX2NvdW50GAMgASgFUglidW1wQ291bnQSPAoMbGFzdF9idW1wX2F0GA'
    'QgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKbGFzdEJ1bXBBdBIyChV0aW1lX3Rv'
    'Z2V0aGVyX3NlY29uZHMYBSABKANSE3RpbWVUb2dldGhlclNlY29uZHMSJwoPbmlnaHRzX3RvZ2'
    'V0aGVyGAYgASgFUg5uaWdodHNUb2dldGhlchIhCgxzdHJlYWtfd2Vla3MYByABKAVSC3N0cmVh'
    'a1dlZWtzEhYKBnRpdGxlcxgIIAMoCVIGdGl0bGVzEi4KE211dHVhbF9mcmllbmRfY291bnQYCS'
    'ABKAVSEW11dHVhbEZyaWVuZENvdW50EisKEWludGVyYWN0aW9uX3Njb3JlGAogASgFUhBpbnRl'
    'cmFjdGlvblNjb3Jl');

@$core.Deprecated('Use updateFriendPrefsRequestDescriptor instead')
const UpdateFriendPrefsRequest$json = {
  '1': 'UpdateFriendPrefsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'nickname',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'nickname',
      '17': true
    },
    {
      '1': 'favorite',
      '3': 3,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'favorite',
      '17': true
    },
    {'1': 'muted', '3': 4, '4': 1, '5': 8, '9': 2, '10': 'muted', '17': true},
  ],
  '8': [
    {'1': '_nickname'},
    {'1': '_favorite'},
    {'1': '_muted'},
  ],
};

/// Descriptor for `UpdateFriendPrefsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFriendPrefsRequestDescriptor = $convert.base64Decode(
    'ChhVcGRhdGVGcmllbmRQcmVmc1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEh8KCG'
    '5pY2tuYW1lGAIgASgJSABSCG5pY2tuYW1liAEBEh8KCGZhdm9yaXRlGAMgASgISAFSCGZhdm9y'
    'aXRliAEBEhkKBW11dGVkGAQgASgISAJSBW11dGVkiAEBQgsKCV9uaWNrbmFtZUILCglfZmF2b3'
    'JpdGVCCAoGX211dGVk');

@$core.Deprecated('Use updateFriendPrefsResponseDescriptor instead')
const UpdateFriendPrefsResponse$json = {
  '1': 'UpdateFriendPrefsResponse',
  '2': [
    {
      '1': 'friend',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Friend',
      '10': 'friend'
    },
  ],
};

/// Descriptor for `UpdateFriendPrefsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFriendPrefsResponseDescriptor =
    $convert.base64Decode(
        'ChlVcGRhdGVGcmllbmRQcmVmc1Jlc3BvbnNlEjAKBmZyaWVuZBgBIAEoCzIYLnRva3VseS5zb2'
        'NpYWwudjEuRnJpZW5kUgZmcmllbmQ=');

@$core.Deprecated('Use listBestFriendsRequestDescriptor instead')
const ListBestFriendsRequest$json = {
  '1': 'ListBestFriendsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ListBestFriendsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBestFriendsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0QmVzdEZyaWVuZHNSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use listBestFriendsResponseDescriptor instead')
const ListBestFriendsResponse$json = {
  '1': 'ListBestFriendsResponse',
  '2': [
    {
      '1': 'friends',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.Friend',
      '10': 'friends'
    },
  ],
};

/// Descriptor for `ListBestFriendsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBestFriendsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0QmVzdEZyaWVuZHNSZXNwb25zZRIyCgdmcmllbmRzGAEgAygLMhgudG9rdWx5LnNvY2'
        'lhbC52MS5GcmllbmRSB2ZyaWVuZHM=');

@$core.Deprecated('Use suggestionDescriptor instead')
const Suggestion$json = {
  '1': 'Suggestion',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
    {
      '1': 'mutual_friend_count',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'mutualFriendCount'
    },
    {
      '1': 'mutual_friends',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'mutualFriends'
    },
  ],
};

/// Descriptor for `Suggestion`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestionDescriptor = $convert.base64Decode(
    'CgpTdWdnZXN0aW9uEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYX'
    'J5UgR1c2VyEhYKBnJlYXNvbhgCIAEoCVIGcmVhc29uEi4KE211dHVhbF9mcmllbmRfY291bnQY'
    'AyABKAVSEW11dHVhbEZyaWVuZENvdW50EkQKDm11dHVhbF9mcmllbmRzGAQgAygLMh0udG9rdW'
    'x5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVINbXV0dWFsRnJpZW5kcw==');

@$core.Deprecated('Use listSuggestionsRequestDescriptor instead')
const ListSuggestionsRequest$json = {
  '1': 'ListSuggestionsRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListSuggestionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSuggestionsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0U3VnZ2VzdGlvbnNSZXF1ZXN0EhQKBWxpbWl0GAEgASgFUgVsaW1pdA==');

@$core.Deprecated('Use listSuggestionsResponseDescriptor instead')
const ListSuggestionsResponse$json = {
  '1': 'ListSuggestionsResponse',
  '2': [
    {
      '1': 'suggestions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.Suggestion',
      '10': 'suggestions'
    },
  ],
};

/// Descriptor for `ListSuggestionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSuggestionsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0U3VnZ2VzdGlvbnNSZXNwb25zZRI+CgtzdWdnZXN0aW9ucxgBIAMoCzIcLnRva3VseS'
        '5zb2NpYWwudjEuU3VnZ2VzdGlvblILc3VnZ2VzdGlvbnM=');

@$core.Deprecated('Use dismissSuggestionRequestDescriptor instead')
const DismissSuggestionRequest$json = {
  '1': 'DismissSuggestionRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `DismissSuggestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dismissSuggestionRequestDescriptor =
    $convert.base64Decode(
        'ChhEaXNtaXNzU3VnZ2VzdGlvblJlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklk');

@$core.Deprecated('Use dismissSuggestionResponseDescriptor instead')
const DismissSuggestionResponse$json = {
  '1': 'DismissSuggestionResponse',
};

/// Descriptor for `DismissSuggestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dismissSuggestionResponseDescriptor =
    $convert.base64Decode('ChlEaXNtaXNzU3VnZ2VzdGlvblJlc3BvbnNl');

@$core.Deprecated('Use matchContactsRequestDescriptor instead')
const MatchContactsRequest$json = {
  '1': 'MatchContactsRequest',
  '2': [
    {
      '1': 'contact_hashes',
      '3': 1,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'contactHashes'
    },
  ],
};

/// Descriptor for `MatchContactsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List matchContactsRequestDescriptor = $convert.base64Decode(
    'ChRNYXRjaENvbnRhY3RzUmVxdWVzdBKMAQoOY29udGFjdF9oYXNoZXMYASADKAlCZbpII5IBIB'
    'DQDyIbchkyF15ccypbMC05QS1GYS1mXXs2NH1ccyokgrUYEVRPT19NQU5ZX0NPTlRBQ1RTirUY'
    'JgoOc3RyaW5nLnBhdHRlcm4SFElOVkFMSURfQ09OVEFDVF9IQVNIUg1jb250YWN0SGFzaGVz');

@$core.Deprecated('Use matchContactsResponseDescriptor instead')
const MatchContactsResponse$json = {
  '1': 'MatchContactsResponse',
  '2': [
    {
      '1': 'matches',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.ContactMatch',
      '10': 'matches'
    },
  ],
};

/// Descriptor for `MatchContactsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List matchContactsResponseDescriptor = $convert.base64Decode(
    'ChVNYXRjaENvbnRhY3RzUmVzcG9uc2USOAoHbWF0Y2hlcxgBIAMoCzIeLnRva3VseS5zb2NpYW'
    'wudjEuQ29udGFjdE1hdGNoUgdtYXRjaGVz');

@$core.Deprecated('Use contactMatchDescriptor instead')
const ContactMatch$json = {
  '1': 'ContactMatch',
  '2': [
    {'1': 'contact_hash', '3': 1, '4': 1, '5': 9, '10': 'contactHash'},
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'relationship',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Relationship',
      '10': 'relationship'
    },
  ],
};

/// Descriptor for `ContactMatch`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List contactMatchDescriptor = $convert.base64Decode(
    'CgxDb250YWN0TWF0Y2gSIQoMY29udGFjdF9oYXNoGAEgASgJUgtjb250YWN0SGFzaBIxCgR1c2'
    'VyGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIEdXNlchJECgxyZWxhdGlv'
    'bnNoaXAYAyABKA4yIC50b2t1bHkuaWRlbnRpdHkudjEuUmVsYXRpb25zaGlwUgxyZWxhdGlvbn'
    'NoaXA=');

@$core.Deprecated('Use blockUserRequestDescriptor instead')
const BlockUserRequest$json = {
  '1': 'BlockUserRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `BlockUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockUserRequestDescriptor = $convert.base64Decode(
    'ChBCbG9ja1VzZXJSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use blockUserResponseDescriptor instead')
const BlockUserResponse$json = {
  '1': 'BlockUserResponse',
};

/// Descriptor for `BlockUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockUserResponseDescriptor =
    $convert.base64Decode('ChFCbG9ja1VzZXJSZXNwb25zZQ==');

@$core.Deprecated('Use unblockUserRequestDescriptor instead')
const UnblockUserRequest$json = {
  '1': 'UnblockUserRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `UnblockUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unblockUserRequestDescriptor =
    $convert.base64Decode(
        'ChJVbmJsb2NrVXNlclJlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklk');

@$core.Deprecated('Use unblockUserResponseDescriptor instead')
const UnblockUserResponse$json = {
  '1': 'UnblockUserResponse',
};

/// Descriptor for `UnblockUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unblockUserResponseDescriptor =
    $convert.base64Decode('ChNVbmJsb2NrVXNlclJlc3BvbnNl');

@$core.Deprecated('Use listBlockedUsersRequestDescriptor instead')
const ListBlockedUsersRequest$json = {
  '1': 'ListBlockedUsersRequest',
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

/// Descriptor for `ListBlockedUsersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBlockedUsersRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0QmxvY2tlZFVzZXJzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi'
        '52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listBlockedUsersResponseDescriptor instead')
const ListBlockedUsersResponse$json = {
  '1': 'ListBlockedUsersResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'users'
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

/// Descriptor for `ListBlockedUsersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBlockedUsersResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0QmxvY2tlZFVzZXJzUmVzcG9uc2USMwoFdXNlcnMYASADKAsyHS50b2t1bHkuY29tbW'
    '9uLnYxLlVzZXJTdW1tYXJ5UgV1c2VycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use inviteDescriptor instead')
const Invite$json = {
  '1': 'Invite',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
    {'1': 'intro_count', '3': 3, '4': 1, '5': 5, '10': 'introCount'},
  ],
};

/// Descriptor for `Invite`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteDescriptor = $convert.base64Decode(
    'CgZJbnZpdGUSEgoEY29kZRgBIAEoCVIEY29kZRIQCgN1cmwYAiABKAlSA3VybBIfCgtpbnRyb1'
    '9jb3VudBgDIAEoBVIKaW50cm9Db3VudA==');

@$core.Deprecated('Use getMyInviteRequestDescriptor instead')
const GetMyInviteRequest$json = {
  '1': 'GetMyInviteRequest',
};

/// Descriptor for `GetMyInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMyInviteRequestDescriptor =
    $convert.base64Decode('ChJHZXRNeUludml0ZVJlcXVlc3Q=');

@$core.Deprecated('Use getMyInviteResponseDescriptor instead')
const GetMyInviteResponse$json = {
  '1': 'GetMyInviteResponse',
  '2': [
    {
      '1': 'invite',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Invite',
      '10': 'invite'
    },
  ],
};

/// Descriptor for `GetMyInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMyInviteResponseDescriptor = $convert.base64Decode(
    'ChNHZXRNeUludml0ZVJlc3BvbnNlEjAKBmludml0ZRgBIAEoCzIYLnRva3VseS5zb2NpYWwudj'
    'EuSW52aXRlUgZpbnZpdGU=');

@$core.Deprecated('Use resetMyInviteRequestDescriptor instead')
const ResetMyInviteRequest$json = {
  '1': 'ResetMyInviteRequest',
};

/// Descriptor for `ResetMyInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resetMyInviteRequestDescriptor =
    $convert.base64Decode('ChRSZXNldE15SW52aXRlUmVxdWVzdA==');

@$core.Deprecated('Use resetMyInviteResponseDescriptor instead')
const ResetMyInviteResponse$json = {
  '1': 'ResetMyInviteResponse',
  '2': [
    {
      '1': 'invite',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Invite',
      '10': 'invite'
    },
  ],
};

/// Descriptor for `ResetMyInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resetMyInviteResponseDescriptor = $convert.base64Decode(
    'ChVSZXNldE15SW52aXRlUmVzcG9uc2USMAoGaW52aXRlGAEgASgLMhgudG9rdWx5LnNvY2lhbC'
    '52MS5JbnZpdGVSBmludml0ZQ==');

@$core.Deprecated('Use resolveInviteRequestDescriptor instead')
const ResolveInviteRequest$json = {
  '1': 'ResolveInviteRequest',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
  ],
};

/// Descriptor for `ResolveInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resolveInviteRequestDescriptor = $convert
    .base64Decode('ChRSZXNvbHZlSW52aXRlUmVxdWVzdBISCgRjb2RlGAEgASgJUgRjb2Rl');

@$core.Deprecated('Use resolveInviteResponseDescriptor instead')
const ResolveInviteResponse$json = {
  '1': 'ResolveInviteResponse',
  '2': [
    {
      '1': 'inviter',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'inviter'
    },
    {
      '1': 'relationship',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Relationship',
      '10': 'relationship'
    },
  ],
};

/// Descriptor for `ResolveInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resolveInviteResponseDescriptor = $convert.base64Decode(
    'ChVSZXNvbHZlSW52aXRlUmVzcG9uc2USNwoHaW52aXRlchgBIAEoCzIdLnRva3VseS5jb21tb2'
    '4udjEuVXNlclN1bW1hcnlSB2ludml0ZXISRAoMcmVsYXRpb25zaGlwGAIgASgOMiAudG9rdWx5'
    'LmlkZW50aXR5LnYxLlJlbGF0aW9uc2hpcFIMcmVsYXRpb25zaGlw');

@$core.Deprecated('Use listIntrosRequestDescriptor instead')
const ListIntrosRequest$json = {
  '1': 'ListIntrosRequest',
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

/// Descriptor for `ListIntrosRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listIntrosRequestDescriptor = $convert.base64Decode(
    'ChFMaXN0SW50cm9zUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSMQoEcGFnZRgCIA'
    'EoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listIntrosResponseDescriptor instead')
const ListIntrosResponse$json = {
  '1': 'ListIntrosResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'users'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'total', '3': 3, '4': 1, '5': 5, '10': 'total'},
  ],
};

/// Descriptor for `ListIntrosResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listIntrosResponseDescriptor = $convert.base64Decode(
    'ChJMaXN0SW50cm9zUmVzcG9uc2USMwoFdXNlcnMYASADKAsyHS50b2t1bHkuY29tbW9uLnYxLl'
    'VzZXJTdW1tYXJ5UgV1c2VycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'SW5mb1IEcGFnZRIUCgV0b3RhbBgDIAEoBVIFdG90YWw=');

@$core.Deprecated('Use discoverNearbyRequestDescriptor instead')
const DiscoverNearbyRequest$json = {
  '1': 'DiscoverNearbyRequest',
  '2': [
    {
      '1': 'location',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'location'
    },
    {'1': 'accuracy_meters', '3': 2, '4': 1, '5': 1, '10': 'accuracyMeters'},
  ],
};

/// Descriptor for `DiscoverNearbyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List discoverNearbyRequestDescriptor = $convert.base64Decode(
    'ChVEaXNjb3Zlck5lYXJieVJlcXVlc3QSNAoIbG9jYXRpb24YASABKAsyGC50b2t1bHkuY29tbW'
    '9uLnYxLkxhdExuZ1IIbG9jYXRpb24SJwoPYWNjdXJhY3lfbWV0ZXJzGAIgASgBUg5hY2N1cmFj'
    'eU1ldGVycw==');

@$core.Deprecated('Use discoverNearbyResponseDescriptor instead')
const DiscoverNearbyResponse$json = {
  '1': 'DiscoverNearbyResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.NearbyUser',
      '10': 'users'
    },
  ],
};

/// Descriptor for `DiscoverNearbyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List discoverNearbyResponseDescriptor =
    $convert.base64Decode(
        'ChZEaXNjb3Zlck5lYXJieVJlc3BvbnNlEjIKBXVzZXJzGAEgAygLMhwudG9rdWx5LnNvY2lhbC'
        '52MS5OZWFyYnlVc2VyUgV1c2Vycw==');

@$core.Deprecated('Use nearbyUserDescriptor instead')
const NearbyUser$json = {
  '1': 'NearbyUser',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'distance_meters', '3': 2, '4': 1, '5': 1, '10': 'distanceMeters'},
    {
      '1': 'relationship',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Relationship',
      '10': 'relationship'
    },
  ],
};

/// Descriptor for `NearbyUser`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List nearbyUserDescriptor = $convert.base64Decode(
    'CgpOZWFyYnlVc2VyEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYX'
    'J5UgR1c2VyEicKD2Rpc3RhbmNlX21ldGVycxgCIAEoAVIOZGlzdGFuY2VNZXRlcnMSRAoMcmVs'
    'YXRpb25zaGlwGAMgASgOMiAudG9rdWx5LmlkZW50aXR5LnYxLlJlbGF0aW9uc2hpcFIMcmVsYX'
    'Rpb25zaGlw');

@$core.Deprecated('Use bumpRequestDescriptor instead')
const BumpRequest$json = {
  '1': 'BumpRequest',
  '2': [
    {
      '1': 'location',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'location'
    },
    {'1': 'accuracy_meters', '3': 2, '4': 1, '5': 1, '10': 'accuracyMeters'},
    {
      '1': 'shaken_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'shakenAt'
    },
    {'1': 'intensity', '3': 4, '4': 1, '5': 1, '10': 'intensity'},
  ],
};

/// Descriptor for `BumpRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List bumpRequestDescriptor = $convert.base64Decode(
    'CgtCdW1wUmVxdWVzdBI0Cghsb2NhdGlvbhgBIAEoCzIYLnRva3VseS5jb21tb24udjEuTGF0TG'
    '5nUghsb2NhdGlvbhInCg9hY2N1cmFjeV9tZXRlcnMYAiABKAFSDmFjY3VyYWN5TWV0ZXJzEjcK'
    'CXNoYWtlbl9hdBgDIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCHNoYWtlbkF0Eh'
    'wKCWludGVuc2l0eRgEIAEoAVIJaW50ZW5zaXR5');

@$core.Deprecated('Use bumpResponseDescriptor instead')
const BumpResponse$json = {
  '1': 'BumpResponse',
  '2': [
    {
      '1': 'bumps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.Bump',
      '10': 'bumps'
    },
  ],
};

/// Descriptor for `BumpResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List bumpResponseDescriptor = $convert.base64Decode(
    'CgxCdW1wUmVzcG9uc2USLAoFYnVtcHMYASADKAsyFi50b2t1bHkuc29jaWFsLnYxLkJ1bXBSBW'
    'J1bXBz');

@$core.Deprecated('Use bumpDescriptor instead')
const Bump$json = {
  '1': 'Bump',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'participants',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'participants'
    },
    {
      '1': 'location',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'location'
    },
    {'1': 'place_name', '3': 4, '4': 1, '5': 9, '10': 'placeName'},
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'pair_count', '3': 6, '4': 1, '5': 5, '10': 'pairCount'},
    {
      '1': 'friend_request_created',
      '3': 7,
      '4': 1,
      '5': 8,
      '10': 'friendRequestCreated'
    },
  ],
};

/// Descriptor for `Bump`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List bumpDescriptor = $convert.base64Decode(
    'CgRCdW1wEg4KAmlkGAEgASgJUgJpZBJBCgxwYXJ0aWNpcGFudHMYAiADKAsyHS50b2t1bHkuY2'
    '9tbW9uLnYxLlVzZXJTdW1tYXJ5UgxwYXJ0aWNpcGFudHMSNAoIbG9jYXRpb24YAyABKAsyGC50'
    'b2t1bHkuY29tbW9uLnYxLkxhdExuZ1IIbG9jYXRpb24SHQoKcGxhY2VfbmFtZRgEIAEoCVIJcG'
    'xhY2VOYW1lEjkKCmNyZWF0ZWRfYXQYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'UgljcmVhdGVkQXQSHQoKcGFpcl9jb3VudBgGIAEoBVIJcGFpckNvdW50EjQKFmZyaWVuZF9yZX'
    'F1ZXN0X2NyZWF0ZWQYByABKAhSFGZyaWVuZFJlcXVlc3RDcmVhdGVk');

@$core.Deprecated('Use listBumpsRequestDescriptor instead')
const ListBumpsRequest$json = {
  '1': 'ListBumpsRequest',
  '2': [
    {'1': 'with_user_id', '3': 1, '4': 1, '5': 9, '10': 'withUserId'},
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

/// Descriptor for `ListBumpsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBumpsRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0QnVtcHNSZXF1ZXN0EiAKDHdpdGhfdXNlcl9pZBgBIAEoCVIKd2l0aFVzZXJJZBIxCg'
    'RwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listBumpsResponseDescriptor instead')
const ListBumpsResponse$json = {
  '1': 'ListBumpsResponse',
  '2': [
    {
      '1': 'bumps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.Bump',
      '10': 'bumps'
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

/// Descriptor for `ListBumpsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBumpsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0QnVtcHNSZXNwb25zZRIsCgVidW1wcxgBIAMoCzIWLnRva3VseS5zb2NpYWwudjEuQn'
    'VtcFIFYnVtcHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBh'
    'Z2U=');

@$core.Deprecated('Use buzzRequestDescriptor instead')
const BuzzRequest$json = {
  '1': 'BuzzRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `BuzzRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List buzzRequestDescriptor = $convert
    .base64Decode('CgtCdXp6UmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use buzzResponseDescriptor instead')
const BuzzResponse$json = {
  '1': 'BuzzResponse',
};

/// Descriptor for `BuzzResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List buzzResponseDescriptor =
    $convert.base64Decode('CgxCdXp6UmVzcG9uc2U=');

@$core.Deprecated('Use knockRequestDescriptor instead')
const KnockRequest$json = {
  '1': 'KnockRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'count', '3': 2, '4': 1, '5': 5, '8': {}, '10': 'count'},
  ],
};

/// Descriptor for `KnockRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List knockRequestDescriptor = $convert.base64Decode(
    'CgxLbm9ja1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEjYKBWNvdW50GAIgASgFQi'
    'C6SAYaBBgUKAGCtRgTSU5WQUxJRF9LTk9DS19DT1VOVFIFY291bnQ=');

@$core.Deprecated('Use knockResponseDescriptor instead')
const KnockResponse$json = {
  '1': 'KnockResponse',
};

/// Descriptor for `KnockResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List knockResponseDescriptor =
    $convert.base64Decode('Cg1Lbm9ja1Jlc3BvbnNl');

@$core.Deprecated('Use sendMapReactionRequestDescriptor instead')
const SendMapReactionRequest$json = {
  '1': 'SendMapReactionRequest',
  '2': [
    {'1': 'user_ids', '3': 1, '4': 3, '5': 9, '10': 'userIds'},
    {
      '1': 'kind',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.MapReactionKind',
      '10': 'kind'
    },
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'stamp_id', '3': 5, '4': 1, '5': 9, '10': 'stampId'},
    {'1': 'intensity', '3': 6, '4': 1, '5': 5, '8': {}, '10': 'intensity'},
  ],
  '9': [
    {'1': 2, '2': 3},
  ],
};

/// Descriptor for `SendMapReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendMapReactionRequestDescriptor = $convert.base64Decode(
    'ChZTZW5kTWFwUmVhY3Rpb25SZXF1ZXN0EhkKCHVzZXJfaWRzGAEgAygJUgd1c2VySWRzEjUKBG'
    'tpbmQYAyABKA4yIS50b2t1bHkuc29jaWFsLnYxLk1hcFJlYWN0aW9uS2luZFIEa2luZBIUCgVl'
    'bW9qaRgEIAEoCVIFZW1vamkSGQoIc3RhbXBfaWQYBSABKAlSB3N0YW1wSWQSPAoJaW50ZW5zaX'
    'R5GAYgASgFQh66SAYaBBgFKACCtRgRSU5WQUxJRF9JTlRFTlNJVFlSCWludGVuc2l0eUoECAIQ'
    'Aw==');

@$core.Deprecated('Use sendMapReactionResponseDescriptor instead')
const SendMapReactionResponse$json = {
  '1': 'SendMapReactionResponse',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.MapReaction',
      '10': 'reactions'
    },
  ],
};

/// Descriptor for `SendMapReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendMapReactionResponseDescriptor =
    $convert.base64Decode(
        'ChdTZW5kTWFwUmVhY3Rpb25SZXNwb25zZRI7CglyZWFjdGlvbnMYASADKAsyHS50b2t1bHkuc2'
        '9jaWFsLnYxLk1hcFJlYWN0aW9uUglyZWFjdGlvbnM=');

@$core.Deprecated('Use mapReactionDescriptor instead')
const MapReaction$json = {
  '1': 'MapReaction',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'from',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'from'
    },
    {'1': 'to_user_id', '3': 3, '4': 1, '5': 9, '10': 'toUserId'},
    {
      '1': 'kind',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.MapReactionKind',
      '10': 'kind'
    },
    {'1': 'emoji', '3': 5, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'stamp',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {'1': 'intensity', '3': 7, '4': 1, '5': 5, '10': 'intensity'},
    {
      '1': 'created_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `MapReaction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mapReactionDescriptor = $convert.base64Decode(
    'CgtNYXBSZWFjdGlvbhIOCgJpZBgBIAEoCVICaWQSMQoEZnJvbRgCIAEoCzIdLnRva3VseS5jb2'
    '1tb24udjEuVXNlclN1bW1hcnlSBGZyb20SHAoKdG9fdXNlcl9pZBgDIAEoCVIIdG9Vc2VySWQS'
    'NQoEa2luZBgEIAEoDjIhLnRva3VseS5zb2NpYWwudjEuTWFwUmVhY3Rpb25LaW5kUgRraW5kEh'
    'QKBWVtb2ppGAUgASgJUgVlbW9qaRIwCgVzdGFtcBgGIAEoCzIaLnRva3VseS5jb21tb24udjEu'
    'U3RhbXBSZWZSBXN0YW1wEhwKCWludGVuc2l0eRgHIAEoBVIJaW50ZW5zaXR5EjkKCmNyZWF0ZW'
    'RfYXQYCCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQ=');

@$core.Deprecated('Use listPendingMapReactionsRequestDescriptor instead')
const ListPendingMapReactionsRequest$json = {
  '1': 'ListPendingMapReactionsRequest',
};

/// Descriptor for `ListPendingMapReactionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPendingMapReactionsRequestDescriptor =
    $convert.base64Decode('Ch5MaXN0UGVuZGluZ01hcFJlYWN0aW9uc1JlcXVlc3Q=');

@$core.Deprecated('Use listPendingMapReactionsResponseDescriptor instead')
const ListPendingMapReactionsResponse$json = {
  '1': 'ListPendingMapReactionsResponse',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.MapReaction',
      '10': 'reactions'
    },
  ],
};

/// Descriptor for `ListPendingMapReactionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPendingMapReactionsResponseDescriptor =
    $convert.base64Decode(
        'Ch9MaXN0UGVuZGluZ01hcFJlYWN0aW9uc1Jlc3BvbnNlEjsKCXJlYWN0aW9ucxgBIAMoCzIdLn'
        'Rva3VseS5zb2NpYWwudjEuTWFwUmVhY3Rpb25SCXJlYWN0aW9ucw==');

@$core.Deprecated('Use ackMapReactionsRequestDescriptor instead')
const AckMapReactionsRequest$json = {
  '1': 'AckMapReactionsRequest',
  '2': [
    {'1': 'reaction_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'reactionIds'},
  ],
};

/// Descriptor for `AckMapReactionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ackMapReactionsRequestDescriptor = $convert.base64Decode(
    'ChZBY2tNYXBSZWFjdGlvbnNSZXF1ZXN0EmAKDHJlYWN0aW9uX2lkcxgBIAMoCUI9ukgNkgEKEP'
    'QDIgVyA7ABAYK1GAxUT09fTUFOWV9JRFOKtRgZCgtzdHJpbmcudXVpZBIKSU5WQUxJRF9JRFIL'
    'cmVhY3Rpb25JZHM=');

@$core.Deprecated('Use ackMapReactionsResponseDescriptor instead')
const AckMapReactionsResponse$json = {
  '1': 'AckMapReactionsResponse',
};

/// Descriptor for `AckMapReactionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ackMapReactionsResponseDescriptor =
    $convert.base64Decode('ChdBY2tNYXBSZWFjdGlvbnNSZXNwb25zZQ==');

@$core.Deprecated('Use recordMapViewRequestDescriptor instead')
const RecordMapViewRequest$json = {
  '1': 'RecordMapViewRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RecordMapViewRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordMapViewRequestDescriptor =
    $convert.base64Decode(
        'ChRSZWNvcmRNYXBWaWV3UmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use recordMapViewResponseDescriptor instead')
const RecordMapViewResponse$json = {
  '1': 'RecordMapViewResponse',
};

/// Descriptor for `RecordMapViewResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordMapViewResponseDescriptor =
    $convert.base64Decode('ChVSZWNvcmRNYXBWaWV3UmVzcG9uc2U=');

@$core.Deprecated('Use getMapViewsRequestDescriptor instead')
const GetMapViewsRequest$json = {
  '1': 'GetMapViewsRequest',
};

/// Descriptor for `GetMapViewsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMapViewsRequestDescriptor =
    $convert.base64Decode('ChJHZXRNYXBWaWV3c1JlcXVlc3Q=');

@$core.Deprecated('Use getMapViewsResponseDescriptor instead')
const GetMapViewsResponse$json = {
  '1': 'GetMapViewsResponse',
  '2': [
    {'1': 'viewer_count', '3': 1, '4': 1, '5': 5, '10': 'viewerCount'},
    {'1': 'view_count', '3': 2, '4': 1, '5': 5, '10': 'viewCount'},
    {
      '1': 'viewers',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'viewers'
    },
  ],
};

/// Descriptor for `GetMapViewsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMapViewsResponseDescriptor = $convert.base64Decode(
    'ChNHZXRNYXBWaWV3c1Jlc3BvbnNlEiEKDHZpZXdlcl9jb3VudBgBIAEoBVILdmlld2VyQ291bn'
    'QSHQoKdmlld19jb3VudBgCIAEoBVIJdmlld0NvdW50EjcKB3ZpZXdlcnMYAyADKAsyHS50b2t1'
    'bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ugd2aWV3ZXJz');

@$core.Deprecated('Use followRelationDescriptor instead')
const FollowRelation$json = {
  '1': 'FollowRelation',
  '2': [
    {
      '1': 'following',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FollowState',
      '10': 'following'
    },
    {'1': 'follows_you', '3': 2, '4': 1, '5': 8, '10': 'followsYou'},
    {'1': 'friends', '3': 3, '4': 1, '5': 8, '10': 'friends'},
    {'1': 'self', '3': 4, '4': 1, '5': 8, '10': 'self'},
    {'1': 'blocked', '3': 5, '4': 1, '5': 8, '10': 'blocked'},
  ],
};

/// Descriptor for `FollowRelation`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followRelationDescriptor = $convert.base64Decode(
    'Cg5Gb2xsb3dSZWxhdGlvbhI7Cglmb2xsb3dpbmcYASABKA4yHS50b2t1bHkuc29jaWFsLnYxLk'
    'ZvbGxvd1N0YXRlUglmb2xsb3dpbmcSHwoLZm9sbG93c195b3UYAiABKAhSCmZvbGxvd3NZb3US'
    'GAoHZnJpZW5kcxgDIAEoCFIHZnJpZW5kcxISCgRzZWxmGAQgASgIUgRzZWxmEhgKB2Jsb2NrZW'
    'QYBSABKAhSB2Jsb2NrZWQ=');

@$core.Deprecated('Use followRequestDescriptor instead')
const FollowRequest$json = {
  '1': 'FollowRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'userId'},
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'handle'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `FollowRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followRequestDescriptor = $convert.base64Decode(
    'Cg1Gb2xsb3dSZXF1ZXN0EhkKB3VzZXJfaWQYASABKAlIAFIGdXNlcklkEhgKBmhhbmRsZRgCIA'
    'EoCUgAUgZoYW5kbGVCCAoGdGFyZ2V0');

@$core.Deprecated('Use followResponseDescriptor instead')
const FollowResponse$json = {
  '1': 'FollowResponse',
  '2': [
    {
      '1': 'state',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FollowState',
      '10': 'state'
    },
    {
      '1': 'request',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowRequestEntry',
      '10': 'request'
    },
  ],
};

/// Descriptor for `FollowResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followResponseDescriptor = $convert.base64Decode(
    'Cg5Gb2xsb3dSZXNwb25zZRIzCgVzdGF0ZRgBIAEoDjIdLnRva3VseS5zb2NpYWwudjEuRm9sbG'
    '93U3RhdGVSBXN0YXRlEj4KB3JlcXVlc3QYAiABKAsyJC50b2t1bHkuc29jaWFsLnYxLkZvbGxv'
    'd1JlcXVlc3RFbnRyeVIHcmVxdWVzdA==');

@$core.Deprecated('Use unfollowRequestDescriptor instead')
const UnfollowRequest$json = {
  '1': 'UnfollowRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `UnfollowRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfollowRequestDescriptor = $convert
    .base64Decode('Cg9VbmZvbGxvd1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklk');

@$core.Deprecated('Use unfollowResponseDescriptor instead')
const UnfollowResponse$json = {
  '1': 'UnfollowResponse',
};

/// Descriptor for `UnfollowResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfollowResponseDescriptor =
    $convert.base64Decode('ChBVbmZvbGxvd1Jlc3BvbnNl');

@$core.Deprecated('Use removeFollowerRequestDescriptor instead')
const RemoveFollowerRequest$json = {
  '1': 'RemoveFollowerRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemoveFollowerRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeFollowerRequestDescriptor =
    $convert.base64Decode(
        'ChVSZW1vdmVGb2xsb3dlclJlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklk');

@$core.Deprecated('Use removeFollowerResponseDescriptor instead')
const RemoveFollowerResponse$json = {
  '1': 'RemoveFollowerResponse',
};

/// Descriptor for `RemoveFollowerResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeFollowerResponseDescriptor =
    $convert.base64Decode('ChZSZW1vdmVGb2xsb3dlclJlc3BvbnNl');

@$core.Deprecated('Use followRequestEntryDescriptor instead')
const FollowRequestEntry$json = {
  '1': 'FollowRequestEntry',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'from',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'from'
    },
    {
      '1': 'to',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'to'
    },
    {
      '1': 'created_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'known_follower_count',
      '3': 5,
      '4': 1,
      '5': 5,
      '10': 'knownFollowerCount'
    },
  ],
};

/// Descriptor for `FollowRequestEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followRequestEntryDescriptor = $convert.base64Decode(
    'ChJGb2xsb3dSZXF1ZXN0RW50cnkSDgoCaWQYASABKAlSAmlkEjEKBGZyb20YAiABKAsyHS50b2'
    't1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgRmcm9tEi0KAnRvGAMgASgLMh0udG9rdWx5LmNv'
    'bW1vbi52MS5Vc2VyU3VtbWFyeVICdG8SOQoKY3JlYXRlZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm'
    '90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBIwChRrbm93bl9mb2xsb3dlcl9jb3VudBgFIAEo'
    'BVISa25vd25Gb2xsb3dlckNvdW50');

@$core.Deprecated('Use listFollowRequestsRequestDescriptor instead')
const ListFollowRequestsRequest$json = {
  '1': 'ListFollowRequestsRequest',
  '2': [
    {
      '1': 'direction',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FollowRequestDirection',
      '10': 'direction'
    },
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

/// Descriptor for `ListFollowRequestsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowRequestsRequestDescriptor = $convert.base64Decode(
    'ChlMaXN0Rm9sbG93UmVxdWVzdHNSZXF1ZXN0EkYKCWRpcmVjdGlvbhgBIAEoDjIoLnRva3VseS'
    '5zb2NpYWwudjEuRm9sbG93UmVxdWVzdERpcmVjdGlvblIJZGlyZWN0aW9uEjEKBHBhZ2UYAiAB'
    'KAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listFollowRequestsResponseDescriptor instead')
const ListFollowRequestsResponse$json = {
  '1': 'ListFollowRequestsResponse',
  '2': [
    {
      '1': 'requests',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.FollowRequestEntry',
      '10': 'requests'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'incoming_count', '3': 3, '4': 1, '5': 5, '10': 'incomingCount'},
  ],
};

/// Descriptor for `ListFollowRequestsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowRequestsResponseDescriptor = $convert.base64Decode(
    'ChpMaXN0Rm9sbG93UmVxdWVzdHNSZXNwb25zZRJACghyZXF1ZXN0cxgBIAMoCzIkLnRva3VseS'
    '5zb2NpYWwudjEuRm9sbG93UmVxdWVzdEVudHJ5UghyZXF1ZXN0cxIuCgRwYWdlGAIgASgLMhou'
    'dG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZRIlCg5pbmNvbWluZ19jb3VudBgDIAEoBV'
    'INaW5jb21pbmdDb3VudA==');

@$core.Deprecated('Use respondFollowRequestRequestDescriptor instead')
const RespondFollowRequestRequest$json = {
  '1': 'RespondFollowRequestRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
    {'1': 'approve', '3': 2, '4': 1, '5': 8, '10': 'approve'},
  ],
};

/// Descriptor for `RespondFollowRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondFollowRequestRequestDescriptor =
    $convert.base64Decode(
        'ChtSZXNwb25kRm9sbG93UmVxdWVzdFJlcXVlc3QSHQoKcmVxdWVzdF9pZBgBIAEoCVIJcmVxdW'
        'VzdElkEhgKB2FwcHJvdmUYAiABKAhSB2FwcHJvdmU=');

@$core.Deprecated('Use respondFollowRequestResponseDescriptor instead')
const RespondFollowRequestResponse$json = {
  '1': 'RespondFollowRequestResponse',
  '2': [
    {
      '1': 'follower',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowEntry',
      '10': 'follower'
    },
  ],
};

/// Descriptor for `RespondFollowRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondFollowRequestResponseDescriptor =
    $convert.base64Decode(
        'ChxSZXNwb25kRm9sbG93UmVxdWVzdFJlc3BvbnNlEjkKCGZvbGxvd2VyGAEgASgLMh0udG9rdW'
        'x5LnNvY2lhbC52MS5Gb2xsb3dFbnRyeVIIZm9sbG93ZXI=');

@$core.Deprecated('Use cancelFollowRequestRequestDescriptor instead')
const CancelFollowRequestRequest$json = {
  '1': 'CancelFollowRequestRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
  ],
};

/// Descriptor for `CancelFollowRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelFollowRequestRequestDescriptor =
    $convert.base64Decode(
        'ChpDYW5jZWxGb2xsb3dSZXF1ZXN0UmVxdWVzdBIdCgpyZXF1ZXN0X2lkGAEgASgJUglyZXF1ZX'
        'N0SWQ=');

@$core.Deprecated('Use cancelFollowRequestResponseDescriptor instead')
const CancelFollowRequestResponse$json = {
  '1': 'CancelFollowRequestResponse',
};

/// Descriptor for `CancelFollowRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelFollowRequestResponseDescriptor =
    $convert.base64Decode('ChtDYW5jZWxGb2xsb3dSZXF1ZXN0UmVzcG9uc2U=');

@$core.Deprecated('Use followEntryDescriptor instead')
const FollowEntry$json = {
  '1': 'FollowEntry',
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
      '1': 'followed_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'followedAt'
    },
    {
      '1': 'relation',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowRelation',
      '10': 'relation'
    },
    {
      '1': 'prefs',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowPrefs',
      '10': 'prefs'
    },
  ],
};

/// Descriptor for `FollowEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followEntryDescriptor = $convert.base64Decode(
    'CgtGb2xsb3dFbnRyeRIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbW'
    'FyeVIEdXNlchI7Cgtmb2xsb3dlZF9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCmZvbGxvd2VkQXQSPAoIcmVsYXRpb24YAyABKAsyIC50b2t1bHkuc29jaWFsLnYxLkZvbG'
    'xvd1JlbGF0aW9uUghyZWxhdGlvbhIzCgVwcmVmcxgEIAEoCzIdLnRva3VseS5zb2NpYWwudjEu'
    'Rm9sbG93UHJlZnNSBXByZWZz');

@$core.Deprecated('Use followPrefsDescriptor instead')
const FollowPrefs$json = {
  '1': 'FollowPrefs',
  '2': [
    {'1': 'muted', '3': 1, '4': 1, '5': 8, '10': 'muted'},
    {
      '1': 'muted_until',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'mutedUntil'
    },
    {
      '1': 'notify_level',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FollowNotifyLevel',
      '10': 'notifyLevel'
    },
  ],
};

/// Descriptor for `FollowPrefs`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followPrefsDescriptor = $convert.base64Decode(
    'CgtGb2xsb3dQcmVmcxIUCgVtdXRlZBgBIAEoCFIFbXV0ZWQSOwoLbXV0ZWRfdW50aWwYAiABKA'
    'syGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgptdXRlZFVudGlsEkYKDG5vdGlmeV9sZXZl'
    'bBgDIAEoDjIjLnRva3VseS5zb2NpYWwudjEuRm9sbG93Tm90aWZ5TGV2ZWxSC25vdGlmeUxldm'
    'Vs');

@$core.Deprecated('Use listFollowsRequestDescriptor instead')
const ListFollowsRequest$json = {
  '1': 'ListFollowsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'list',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FollowList',
      '10': 'list'
    },
    {'1': 'query', '3': 3, '4': 1, '5': 9, '10': 'query'},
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

/// Descriptor for `ListFollowsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowsRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0Rm9sbG93c1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEjAKBGxpc3QYAi'
    'ABKA4yHC50b2t1bHkuc29jaWFsLnYxLkZvbGxvd0xpc3RSBGxpc3QSFAoFcXVlcnkYAyABKAlS'
    'BXF1ZXJ5EjEKBHBhZ2UYBCABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYW'
    'dl');

@$core.Deprecated('Use listFollowsResponseDescriptor instead')
const ListFollowsResponse$json = {
  '1': 'ListFollowsResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.FollowEntry',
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
    {'1': 'total', '3': 3, '4': 1, '5': 5, '10': 'total'},
  ],
};

/// Descriptor for `ListFollowsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowsResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0Rm9sbG93c1Jlc3BvbnNlEjcKB2VudHJpZXMYASADKAsyHS50b2t1bHkuc29jaWFsLn'
    'YxLkZvbGxvd0VudHJ5UgdlbnRyaWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYx'
    'LlBhZ2VJbmZvUgRwYWdlEhQKBXRvdGFsGAMgASgFUgV0b3RhbA==');

@$core.Deprecated('Use getFollowSummaryRequestDescriptor instead')
const GetFollowSummaryRequest$json = {
  '1': 'GetFollowSummaryRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetFollowSummaryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFollowSummaryRequestDescriptor =
    $convert.base64Decode(
        'ChdHZXRGb2xsb3dTdW1tYXJ5UmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use getFollowSummaryResponseDescriptor instead')
const GetFollowSummaryResponse$json = {
  '1': 'GetFollowSummaryResponse',
  '2': [
    {
      '1': 'summary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowSummary',
      '10': 'summary'
    },
  ],
};

/// Descriptor for `GetFollowSummaryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFollowSummaryResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRGb2xsb3dTdW1tYXJ5UmVzcG9uc2USOQoHc3VtbWFyeRgBIAEoCzIfLnRva3VseS5zb2'
        'NpYWwudjEuRm9sbG93U3VtbWFyeVIHc3VtbWFyeQ==');

@$core.Deprecated('Use followSummaryDescriptor instead')
const FollowSummary$json = {
  '1': 'FollowSummary',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'follower_count', '3': 2, '4': 1, '5': 5, '10': 'followerCount'},
    {'1': 'following_count', '3': 3, '4': 1, '5': 5, '10': 'followingCount'},
    {
      '1': 'relation',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowRelation',
      '10': 'relation'
    },
    {'1': 'locked', '3': 5, '4': 1, '5': 8, '10': 'locked'},
    {
      '1': 'known_follower_count',
      '3': 6,
      '4': 1,
      '5': 5,
      '10': 'knownFollowerCount'
    },
    {
      '1': 'known_followers',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'knownFollowers'
    },
    {
      '1': 'prefs',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowPrefs',
      '10': 'prefs'
    },
  ],
};

/// Descriptor for `FollowSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followSummaryDescriptor = $convert.base64Decode(
    'Cg1Gb2xsb3dTdW1tYXJ5EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIlCg5mb2xsb3dlcl9jb3'
    'VudBgCIAEoBVINZm9sbG93ZXJDb3VudBInCg9mb2xsb3dpbmdfY291bnQYAyABKAVSDmZvbGxv'
    'd2luZ0NvdW50EjwKCHJlbGF0aW9uGAQgASgLMiAudG9rdWx5LnNvY2lhbC52MS5Gb2xsb3dSZW'
    'xhdGlvblIIcmVsYXRpb24SFgoGbG9ja2VkGAUgASgIUgZsb2NrZWQSMAoUa25vd25fZm9sbG93'
    'ZXJfY291bnQYBiABKAVSEmtub3duRm9sbG93ZXJDb3VudBJGCg9rbm93bl9mb2xsb3dlcnMYBy'
    'ADKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ug5rbm93bkZvbGxvd2VycxIzCgVw'
    'cmVmcxgIIAEoCzIdLnRva3VseS5zb2NpYWwudjEuRm9sbG93UHJlZnNSBXByZWZz');

@$core.Deprecated('Use updateFollowPrefsRequestDescriptor instead')
const UpdateFollowPrefsRequest$json = {
  '1': 'UpdateFollowPrefsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'muted', '3': 2, '4': 1, '5': 8, '9': 0, '10': 'muted', '17': true},
    {'1': 'mute_seconds', '3': 3, '4': 1, '5': 3, '10': 'muteSeconds'},
    {
      '1': 'notify_level',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.FollowNotifyLevel',
      '9': 1,
      '10': 'notifyLevel',
      '17': true
    },
  ],
  '8': [
    {'1': '_muted'},
    {'1': '_notify_level'},
  ],
};

/// Descriptor for `UpdateFollowPrefsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFollowPrefsRequestDescriptor = $convert.base64Decode(
    'ChhVcGRhdGVGb2xsb3dQcmVmc1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEhkKBW'
    '11dGVkGAIgASgISABSBW11dGVkiAEBEiEKDG11dGVfc2Vjb25kcxgDIAEoA1ILbXV0ZVNlY29u'
    'ZHMSSwoMbm90aWZ5X2xldmVsGAQgASgOMiMudG9rdWx5LnNvY2lhbC52MS5Gb2xsb3dOb3RpZn'
    'lMZXZlbEgBUgtub3RpZnlMZXZlbIgBAUIICgZfbXV0ZWRCDwoNX25vdGlmeV9sZXZlbA==');

@$core.Deprecated('Use updateFollowPrefsResponseDescriptor instead')
const UpdateFollowPrefsResponse$json = {
  '1': 'UpdateFollowPrefsResponse',
  '2': [
    {
      '1': 'prefs',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowPrefs',
      '10': 'prefs'
    },
  ],
};

/// Descriptor for `UpdateFollowPrefsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFollowPrefsResponseDescriptor =
    $convert.base64Decode(
        'ChlVcGRhdGVGb2xsb3dQcmVmc1Jlc3BvbnNlEjMKBXByZWZzGAEgASgLMh0udG9rdWx5LnNvY2'
        'lhbC52MS5Gb2xsb3dQcmVmc1IFcHJlZnM=');

@$core.Deprecated('Use followSettingsDescriptor instead')
const FollowSettings$json = {
  '1': 'FollowSettings',
  '2': [
    {'1': 'locked', '3': 1, '4': 1, '5': 8, '10': 'locked'},
  ],
};

/// Descriptor for `FollowSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followSettingsDescriptor = $convert
    .base64Decode('Cg5Gb2xsb3dTZXR0aW5ncxIWCgZsb2NrZWQYASABKAhSBmxvY2tlZA==');

@$core.Deprecated('Use getFollowSettingsRequestDescriptor instead')
const GetFollowSettingsRequest$json = {
  '1': 'GetFollowSettingsRequest',
};

/// Descriptor for `GetFollowSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFollowSettingsRequestDescriptor =
    $convert.base64Decode('ChhHZXRGb2xsb3dTZXR0aW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use getFollowSettingsResponseDescriptor instead')
const GetFollowSettingsResponse$json = {
  '1': 'GetFollowSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowSettings',
      '10': 'settings'
    },
    {
      '1': 'pending_request_count',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'pendingRequestCount'
    },
  ],
};

/// Descriptor for `GetFollowSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFollowSettingsResponseDescriptor = $convert.base64Decode(
    'ChlHZXRGb2xsb3dTZXR0aW5nc1Jlc3BvbnNlEjwKCHNldHRpbmdzGAEgASgLMiAudG9rdWx5Ln'
    'NvY2lhbC52MS5Gb2xsb3dTZXR0aW5nc1IIc2V0dGluZ3MSMgoVcGVuZGluZ19yZXF1ZXN0X2Nv'
    'dW50GAIgASgFUhNwZW5kaW5nUmVxdWVzdENvdW50');

@$core.Deprecated('Use updateFollowSettingsRequestDescriptor instead')
const UpdateFollowSettingsRequest$json = {
  '1': 'UpdateFollowSettingsRequest',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateFollowSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFollowSettingsRequestDescriptor =
    $convert.base64Decode(
        'ChtVcGRhdGVGb2xsb3dTZXR0aW5nc1JlcXVlc3QSPAoIc2V0dGluZ3MYASABKAsyIC50b2t1bH'
        'kuc29jaWFsLnYxLkZvbGxvd1NldHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use updateFollowSettingsResponseDescriptor instead')
const UpdateFollowSettingsResponse$json = {
  '1': 'UpdateFollowSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowSettings',
      '10': 'settings'
    },
    {
      '1': 'approved_request_count',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'approvedRequestCount'
    },
  ],
};

/// Descriptor for `UpdateFollowSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFollowSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChxVcGRhdGVGb2xsb3dTZXR0aW5nc1Jlc3BvbnNlEjwKCHNldHRpbmdzGAEgASgLMiAudG9rdW'
        'x5LnNvY2lhbC52MS5Gb2xsb3dTZXR0aW5nc1IIc2V0dGluZ3MSNAoWYXBwcm92ZWRfcmVxdWVz'
        'dF9jb3VudBgCIAEoBVIUYXBwcm92ZWRSZXF1ZXN0Q291bnQ=');

@$core.Deprecated('Use followSuggestionDescriptor instead')
const FollowSuggestion$json = {
  '1': 'FollowSuggestion',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'reasons', '3': 2, '4': 3, '5': 9, '10': 'reasons'},
    {
      '1': 'followed_by',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'followedBy'
    },
    {'1': 'followed_by_count', '3': 4, '4': 1, '5': 5, '10': 'followedByCount'},
    {
      '1': 'relation',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowRelation',
      '10': 'relation'
    },
  ],
};

/// Descriptor for `FollowSuggestion`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followSuggestionDescriptor = $convert.base64Decode(
    'ChBGb2xsb3dTdWdnZXN0aW9uEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZX'
    'JTdW1tYXJ5UgR1c2VyEhgKB3JlYXNvbnMYAiADKAlSB3JlYXNvbnMSPgoLZm9sbG93ZWRfYnkY'
    'AyADKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ugpmb2xsb3dlZEJ5EioKEWZvbG'
    'xvd2VkX2J5X2NvdW50GAQgASgFUg9mb2xsb3dlZEJ5Q291bnQSPAoIcmVsYXRpb24YBSABKAsy'
    'IC50b2t1bHkuc29jaWFsLnYxLkZvbGxvd1JlbGF0aW9uUghyZWxhdGlvbg==');

@$core.Deprecated('Use listFollowSuggestionsRequestDescriptor instead')
const ListFollowSuggestionsRequest$json = {
  '1': 'ListFollowSuggestionsRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListFollowSuggestionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowSuggestionsRequestDescriptor =
    $convert.base64Decode(
        'ChxMaXN0Rm9sbG93U3VnZ2VzdGlvbnNSZXF1ZXN0EhQKBWxpbWl0GAEgASgFUgVsaW1pdA==');

@$core.Deprecated('Use listFollowSuggestionsResponseDescriptor instead')
const ListFollowSuggestionsResponse$json = {
  '1': 'ListFollowSuggestionsResponse',
  '2': [
    {
      '1': 'suggestions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.FollowSuggestion',
      '10': 'suggestions'
    },
  ],
};

/// Descriptor for `ListFollowSuggestionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowSuggestionsResponseDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0Rm9sbG93U3VnZ2VzdGlvbnNSZXNwb25zZRJECgtzdWdnZXN0aW9ucxgBIAMoCzIiLn'
        'Rva3VseS5zb2NpYWwudjEuRm9sbG93U3VnZ2VzdGlvblILc3VnZ2VzdGlvbnM=');

@$core.Deprecated('Use dismissFollowSuggestionRequestDescriptor instead')
const DismissFollowSuggestionRequest$json = {
  '1': 'DismissFollowSuggestionRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `DismissFollowSuggestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dismissFollowSuggestionRequestDescriptor =
    $convert.base64Decode(
        'Ch5EaXNtaXNzRm9sbG93U3VnZ2VzdGlvblJlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlck'
        'lk');

@$core.Deprecated('Use dismissFollowSuggestionResponseDescriptor instead')
const DismissFollowSuggestionResponse$json = {
  '1': 'DismissFollowSuggestionResponse',
};

/// Descriptor for `DismissFollowSuggestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dismissFollowSuggestionResponseDescriptor =
    $convert.base64Decode('Ch9EaXNtaXNzRm9sbG93U3VnZ2VzdGlvblJlc3BvbnNl');

@$core.Deprecated('Use circleDescriptor instead')
const Circle$json = {
  '1': 'Circle',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.CircleKind',
      '10': 'kind'
    },
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'color',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.CircleColor',
      '10': 'color'
    },
    {'1': 'member_count', '3': 6, '4': 1, '5': 5, '10': 'memberCount'},
    {
      '1': 'created_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `Circle`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List circleDescriptor = $convert.base64Decode(
    'CgZDaXJjbGUSDgoCaWQYASABKAlSAmlkEjAKBGtpbmQYAiABKA4yHC50b2t1bHkuc29jaWFsLn'
    'YxLkNpcmNsZUtpbmRSBGtpbmQSEgoEbmFtZRgDIAEoCVIEbmFtZRIUCgVlbW9qaRgEIAEoCVIF'
    'ZW1vamkSMwoFY29sb3IYBSABKA4yHS50b2t1bHkuc29jaWFsLnYxLkNpcmNsZUNvbG9yUgVjb2'
    'xvchIhCgxtZW1iZXJfY291bnQYBiABKAVSC21lbWJlckNvdW50EjkKCmNyZWF0ZWRfYXQYByAB'
    'KAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSOQoKdXBkYXRlZF9hdB'
    'gIIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXVwZGF0ZWRBdA==');

@$core.Deprecated('Use listCirclesRequestDescriptor instead')
const ListCirclesRequest$json = {
  '1': 'ListCirclesRequest',
};

/// Descriptor for `ListCirclesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCirclesRequestDescriptor =
    $convert.base64Decode('ChJMaXN0Q2lyY2xlc1JlcXVlc3Q=');

@$core.Deprecated('Use listCirclesResponseDescriptor instead')
const ListCirclesResponse$json = {
  '1': 'ListCirclesResponse',
  '2': [
    {
      '1': 'circles',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.Circle',
      '10': 'circles'
    },
  ],
};

/// Descriptor for `ListCirclesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCirclesResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0Q2lyY2xlc1Jlc3BvbnNlEjIKB2NpcmNsZXMYASADKAsyGC50b2t1bHkuc29jaWFsLn'
    'YxLkNpcmNsZVIHY2lyY2xlcw==');

@$core.Deprecated('Use getCircleRequestDescriptor instead')
const GetCircleRequest$json = {
  '1': 'GetCircleRequest',
  '2': [
    {'1': 'circle_id', '3': 1, '4': 1, '5': 9, '10': 'circleId'},
  ],
};

/// Descriptor for `GetCircleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCircleRequestDescriptor = $convert.base64Decode(
    'ChBHZXRDaXJjbGVSZXF1ZXN0EhsKCWNpcmNsZV9pZBgBIAEoCVIIY2lyY2xlSWQ=');

@$core.Deprecated('Use getCircleResponseDescriptor instead')
const GetCircleResponse$json = {
  '1': 'GetCircleResponse',
  '2': [
    {
      '1': 'circle',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Circle',
      '10': 'circle'
    },
  ],
};

/// Descriptor for `GetCircleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCircleResponseDescriptor = $convert.base64Decode(
    'ChFHZXRDaXJjbGVSZXNwb25zZRIwCgZjaXJjbGUYASABKAsyGC50b2t1bHkuc29jaWFsLnYxLk'
    'NpcmNsZVIGY2lyY2xl');

@$core.Deprecated('Use createCircleRequestDescriptor instead')
const CreateCircleRequest$json = {
  '1': 'CreateCircleRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'color',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.CircleColor',
      '10': 'color'
    },
  ],
};

/// Descriptor for `CreateCircleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCircleRequestDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVDaXJjbGVSZXF1ZXN0EhIKBG5hbWUYASABKAlSBG5hbWUSFAoFZW1vamkYAiABKA'
    'lSBWVtb2ppEjMKBWNvbG9yGAMgASgOMh0udG9rdWx5LnNvY2lhbC52MS5DaXJjbGVDb2xvclIF'
    'Y29sb3I=');

@$core.Deprecated('Use createCircleResponseDescriptor instead')
const CreateCircleResponse$json = {
  '1': 'CreateCircleResponse',
  '2': [
    {
      '1': 'circle',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Circle',
      '10': 'circle'
    },
  ],
};

/// Descriptor for `CreateCircleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCircleResponseDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVDaXJjbGVSZXNwb25zZRIwCgZjaXJjbGUYASABKAsyGC50b2t1bHkuc29jaWFsLn'
    'YxLkNpcmNsZVIGY2lyY2xl');

@$core.Deprecated('Use updateCircleRequestDescriptor instead')
const UpdateCircleRequest$json = {
  '1': 'UpdateCircleRequest',
  '2': [
    {'1': 'circle_id', '3': 1, '4': 1, '5': 9, '10': 'circleId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'emoji', '17': true},
    {
      '1': 'color',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.social.v1.CircleColor',
      '9': 2,
      '10': 'color',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_emoji'},
    {'1': '_color'},
  ],
};

/// Descriptor for `UpdateCircleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCircleRequestDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVDaXJjbGVSZXF1ZXN0EhsKCWNpcmNsZV9pZBgBIAEoCVIIY2lyY2xlSWQSFwoEbm'
    'FtZRgCIAEoCUgAUgRuYW1liAEBEhkKBWVtb2ppGAMgASgJSAFSBWVtb2ppiAEBEjgKBWNvbG9y'
    'GAQgASgOMh0udG9rdWx5LnNvY2lhbC52MS5DaXJjbGVDb2xvckgCUgVjb2xvcogBAUIHCgVfbm'
    'FtZUIICgZfZW1vamlCCAoGX2NvbG9y');

@$core.Deprecated('Use updateCircleResponseDescriptor instead')
const UpdateCircleResponse$json = {
  '1': 'UpdateCircleResponse',
  '2': [
    {
      '1': 'circle',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Circle',
      '10': 'circle'
    },
  ],
};

/// Descriptor for `UpdateCircleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCircleResponseDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVDaXJjbGVSZXNwb25zZRIwCgZjaXJjbGUYASABKAsyGC50b2t1bHkuc29jaWFsLn'
    'YxLkNpcmNsZVIGY2lyY2xl');

@$core.Deprecated('Use deleteCircleRequestDescriptor instead')
const DeleteCircleRequest$json = {
  '1': 'DeleteCircleRequest',
  '2': [
    {'1': 'circle_id', '3': 1, '4': 1, '5': 9, '10': 'circleId'},
  ],
};

/// Descriptor for `DeleteCircleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCircleRequestDescriptor =
    $convert.base64Decode(
        'ChNEZWxldGVDaXJjbGVSZXF1ZXN0EhsKCWNpcmNsZV9pZBgBIAEoCVIIY2lyY2xlSWQ=');

@$core.Deprecated('Use deleteCircleResponseDescriptor instead')
const DeleteCircleResponse$json = {
  '1': 'DeleteCircleResponse',
};

/// Descriptor for `DeleteCircleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCircleResponseDescriptor =
    $convert.base64Decode('ChREZWxldGVDaXJjbGVSZXNwb25zZQ==');

@$core.Deprecated('Use reorderCirclesRequestDescriptor instead')
const ReorderCirclesRequest$json = {
  '1': 'ReorderCirclesRequest',
  '2': [
    {'1': 'circle_ids', '3': 1, '4': 3, '5': 9, '10': 'circleIds'},
  ],
};

/// Descriptor for `ReorderCirclesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderCirclesRequestDescriptor = $convert.base64Decode(
    'ChVSZW9yZGVyQ2lyY2xlc1JlcXVlc3QSHQoKY2lyY2xlX2lkcxgBIAMoCVIJY2lyY2xlSWRz');

@$core.Deprecated('Use reorderCirclesResponseDescriptor instead')
const ReorderCirclesResponse$json = {
  '1': 'ReorderCirclesResponse',
  '2': [
    {
      '1': 'circles',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.Circle',
      '10': 'circles'
    },
  ],
};

/// Descriptor for `ReorderCirclesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderCirclesResponseDescriptor =
    $convert.base64Decode(
        'ChZSZW9yZGVyQ2lyY2xlc1Jlc3BvbnNlEjIKB2NpcmNsZXMYASADKAsyGC50b2t1bHkuc29jaW'
        'FsLnYxLkNpcmNsZVIHY2lyY2xlcw==');

@$core.Deprecated('Use addCircleMembersRequestDescriptor instead')
const AddCircleMembersRequest$json = {
  '1': 'AddCircleMembersRequest',
  '2': [
    {'1': 'circle_id', '3': 1, '4': 1, '5': 9, '10': 'circleId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `AddCircleMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addCircleMembersRequestDescriptor = $convert.base64Decode(
    'ChdBZGRDaXJjbGVNZW1iZXJzUmVxdWVzdBIbCgljaXJjbGVfaWQYASABKAlSCGNpcmNsZUlkEl'
    'cKCHVzZXJfaWRzGAIgAygJQjy6SAySAQkQZCIFcgOwAQGCtRgMVE9PX01BTllfSURTirUYGQoL'
    'c3RyaW5nLnV1aWQSCklOVkFMSURfSURSB3VzZXJJZHM=');

@$core.Deprecated('Use addCircleMembersResponseDescriptor instead')
const AddCircleMembersResponse$json = {
  '1': 'AddCircleMembersResponse',
  '2': [
    {
      '1': 'circle',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Circle',
      '10': 'circle'
    },
  ],
};

/// Descriptor for `AddCircleMembersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addCircleMembersResponseDescriptor =
    $convert.base64Decode(
        'ChhBZGRDaXJjbGVNZW1iZXJzUmVzcG9uc2USMAoGY2lyY2xlGAEgASgLMhgudG9rdWx5LnNvY2'
        'lhbC52MS5DaXJjbGVSBmNpcmNsZQ==');

@$core.Deprecated('Use removeCircleMembersRequestDescriptor instead')
const RemoveCircleMembersRequest$json = {
  '1': 'RemoveCircleMembersRequest',
  '2': [
    {'1': 'circle_id', '3': 1, '4': 1, '5': 9, '10': 'circleId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `RemoveCircleMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeCircleMembersRequestDescriptor =
    $convert.base64Decode(
        'ChpSZW1vdmVDaXJjbGVNZW1iZXJzUmVxdWVzdBIbCgljaXJjbGVfaWQYASABKAlSCGNpcmNsZU'
        'lkElcKCHVzZXJfaWRzGAIgAygJQjy6SAySAQkQZCIFcgOwAQGCtRgMVE9PX01BTllfSURTirUY'
        'GQoLc3RyaW5nLnV1aWQSCklOVkFMSURfSURSB3VzZXJJZHM=');

@$core.Deprecated('Use removeCircleMembersResponseDescriptor instead')
const RemoveCircleMembersResponse$json = {
  '1': 'RemoveCircleMembersResponse',
  '2': [
    {
      '1': 'circle',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Circle',
      '10': 'circle'
    },
  ],
};

/// Descriptor for `RemoveCircleMembersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeCircleMembersResponseDescriptor =
    $convert.base64Decode(
        'ChtSZW1vdmVDaXJjbGVNZW1iZXJzUmVzcG9uc2USMAoGY2lyY2xlGAEgASgLMhgudG9rdWx5Ln'
        'NvY2lhbC52MS5DaXJjbGVSBmNpcmNsZQ==');

@$core.Deprecated('Use circleMemberDescriptor instead')
const CircleMember$json = {
  '1': 'CircleMember',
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
      '1': 'added_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'addedAt'
    },
    {'1': 'friend', '3': 3, '4': 1, '5': 8, '10': 'friend'},
    {'1': 'follower', '3': 4, '4': 1, '5': 8, '10': 'follower'},
  ],
};

/// Descriptor for `CircleMember`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List circleMemberDescriptor = $convert.base64Decode(
    'CgxDaXJjbGVNZW1iZXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW'
    '1hcnlSBHVzZXISNQoIYWRkZWRfYXQYAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'UgdhZGRlZEF0EhYKBmZyaWVuZBgDIAEoCFIGZnJpZW5kEhoKCGZvbGxvd2VyGAQgASgIUghmb2'
    'xsb3dlcg==');

@$core.Deprecated('Use listCircleMembersRequestDescriptor instead')
const ListCircleMembersRequest$json = {
  '1': 'ListCircleMembersRequest',
  '2': [
    {'1': 'circle_id', '3': 1, '4': 1, '5': 9, '10': 'circleId'},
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

/// Descriptor for `ListCircleMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCircleMembersRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0Q2lyY2xlTWVtYmVyc1JlcXVlc3QSGwoJY2lyY2xlX2lkGAEgASgJUghjaXJjbGVJZB'
        'IxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listCircleMembersResponseDescriptor instead')
const ListCircleMembersResponse$json = {
  '1': 'ListCircleMembersResponse',
  '2': [
    {
      '1': 'members',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.CircleMember',
      '10': 'members'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'total', '3': 3, '4': 1, '5': 5, '10': 'total'},
  ],
};

/// Descriptor for `ListCircleMembersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCircleMembersResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0Q2lyY2xlTWVtYmVyc1Jlc3BvbnNlEjgKB21lbWJlcnMYASADKAsyHi50b2t1bHkuc2'
    '9jaWFsLnYxLkNpcmNsZU1lbWJlclIHbWVtYmVycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNv'
    'bW1vbi52MS5QYWdlSW5mb1IEcGFnZRIUCgV0b3RhbBgDIAEoBVIFdG90YWw=');

@$core.Deprecated('Use circleCandidateDescriptor instead')
const CircleCandidate$json = {
  '1': 'CircleCandidate',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'friend', '3': 2, '4': 1, '5': 8, '10': 'friend'},
    {'1': 'follower', '3': 3, '4': 1, '5': 8, '10': 'follower'},
    {'1': 'member', '3': 4, '4': 1, '5': 8, '10': 'member'},
  ],
};

/// Descriptor for `CircleCandidate`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List circleCandidateDescriptor = $convert.base64Decode(
    'Cg9DaXJjbGVDYW5kaWRhdGUSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlcl'
    'N1bW1hcnlSBHVzZXISFgoGZnJpZW5kGAIgASgIUgZmcmllbmQSGgoIZm9sbG93ZXIYAyABKAhS'
    'CGZvbGxvd2VyEhYKBm1lbWJlchgEIAEoCFIGbWVtYmVy');

@$core.Deprecated('Use listCircleCandidatesRequestDescriptor instead')
const ListCircleCandidatesRequest$json = {
  '1': 'ListCircleCandidatesRequest',
  '2': [
    {'1': 'circle_id', '3': 1, '4': 1, '5': 9, '10': 'circleId'},
    {'1': 'query', '3': 2, '4': 1, '5': 9, '10': 'query'},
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

/// Descriptor for `ListCircleCandidatesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCircleCandidatesRequestDescriptor =
    $convert.base64Decode(
        'ChtMaXN0Q2lyY2xlQ2FuZGlkYXRlc1JlcXVlc3QSGwoJY2lyY2xlX2lkGAEgASgJUghjaXJjbG'
        'VJZBIUCgVxdWVyeRgCIAEoCVIFcXVlcnkSMQoEcGFnZRgDIAEoCzIdLnRva3VseS5jb21tb24u'
        'djEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listCircleCandidatesResponseDescriptor instead')
const ListCircleCandidatesResponse$json = {
  '1': 'ListCircleCandidatesResponse',
  '2': [
    {
      '1': 'candidates',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.social.v1.CircleCandidate',
      '10': 'candidates'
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

/// Descriptor for `ListCircleCandidatesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCircleCandidatesResponseDescriptor =
    $convert.base64Decode(
        'ChxMaXN0Q2lyY2xlQ2FuZGlkYXRlc1Jlc3BvbnNlEkEKCmNhbmRpZGF0ZXMYASADKAsyIS50b2'
        't1bHkuc29jaWFsLnYxLkNpcmNsZUNhbmRpZGF0ZVIKY2FuZGlkYXRlcxIuCgRwYWdlGAIgASgL'
        'MhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use socialEventDescriptor instead')
const SocialEvent$json = {
  '1': 'SocialEvent',
  '2': [
    {
      '1': 'friend_request_received',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FriendRequest',
      '9': 0,
      '10': 'friendRequestReceived'
    },
    {
      '1': 'friend_request_accepted',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Friend',
      '9': 0,
      '10': 'friendRequestAccepted'
    },
    {
      '1': 'friend_removed_user_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'friendRemovedUserId'
    },
    {
      '1': 'bump',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Bump',
      '9': 0,
      '10': 'bump'
    },
    {
      '1': 'friends_bumped',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.Bump',
      '9': 0,
      '10': 'friendsBumped'
    },
    {
      '1': 'buzz',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.BuzzEvent',
      '9': 0,
      '10': 'buzz'
    },
    {
      '1': 'knock',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.KnockEvent',
      '9': 0,
      '10': 'knock'
    },
    {
      '1': 'map_reaction',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.MapReaction',
      '9': 0,
      '10': 'mapReaction'
    },
    {
      '1': 'map_view',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.MapViewEvent',
      '9': 0,
      '10': 'mapView'
    },
    {
      '1': 'friend_request_cancelled_id',
      '3': 10,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'friendRequestCancelledId'
    },
    {
      '1': 'follow_request_received',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowRequestEntry',
      '9': 0,
      '10': 'followRequestReceived'
    },
    {
      '1': 'follow_request_cancelled_id',
      '3': 12,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'followRequestCancelledId'
    },
    {
      '1': 'follow_request_approved',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowEntry',
      '9': 0,
      '10': 'followRequestApproved'
    },
    {
      '1': 'new_follower',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.social.v1.FollowEntry',
      '9': 0,
      '10': 'newFollower'
    },
    {
      '1': 'blocked_user_id',
      '3': 15,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'blockedUserId'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `SocialEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List socialEventDescriptor = $convert.base64Decode(
    'CgtTb2NpYWxFdmVudBJZChdmcmllbmRfcmVxdWVzdF9yZWNlaXZlZBgBIAEoCzIfLnRva3VseS'
    '5zb2NpYWwudjEuRnJpZW5kUmVxdWVzdEgAUhVmcmllbmRSZXF1ZXN0UmVjZWl2ZWQSUgoXZnJp'
    'ZW5kX3JlcXVlc3RfYWNjZXB0ZWQYAiABKAsyGC50b2t1bHkuc29jaWFsLnYxLkZyaWVuZEgAUh'
    'VmcmllbmRSZXF1ZXN0QWNjZXB0ZWQSNQoWZnJpZW5kX3JlbW92ZWRfdXNlcl9pZBgDIAEoCUgA'
    'UhNmcmllbmRSZW1vdmVkVXNlcklkEiwKBGJ1bXAYBCABKAsyFi50b2t1bHkuc29jaWFsLnYxLk'
    'J1bXBIAFIEYnVtcBI/Cg5mcmllbmRzX2J1bXBlZBgFIAEoCzIWLnRva3VseS5zb2NpYWwudjEu'
    'QnVtcEgAUg1mcmllbmRzQnVtcGVkEjEKBGJ1enoYBiABKAsyGy50b2t1bHkuc29jaWFsLnYxLk'
    'J1enpFdmVudEgAUgRidXp6EjQKBWtub2NrGAcgASgLMhwudG9rdWx5LnNvY2lhbC52MS5Lbm9j'
    'a0V2ZW50SABSBWtub2NrEkIKDG1hcF9yZWFjdGlvbhgIIAEoCzIdLnRva3VseS5zb2NpYWwudj'
    'EuTWFwUmVhY3Rpb25IAFILbWFwUmVhY3Rpb24SOwoIbWFwX3ZpZXcYCSABKAsyHi50b2t1bHku'
    'c29jaWFsLnYxLk1hcFZpZXdFdmVudEgAUgdtYXBWaWV3Ej8KG2ZyaWVuZF9yZXF1ZXN0X2Nhbm'
    'NlbGxlZF9pZBgKIAEoCUgAUhhmcmllbmRSZXF1ZXN0Q2FuY2VsbGVkSWQSXgoXZm9sbG93X3Jl'
    'cXVlc3RfcmVjZWl2ZWQYCyABKAsyJC50b2t1bHkuc29jaWFsLnYxLkZvbGxvd1JlcXVlc3RFbn'
    'RyeUgAUhVmb2xsb3dSZXF1ZXN0UmVjZWl2ZWQSPwobZm9sbG93X3JlcXVlc3RfY2FuY2VsbGVk'
    'X2lkGAwgASgJSABSGGZvbGxvd1JlcXVlc3RDYW5jZWxsZWRJZBJXChdmb2xsb3dfcmVxdWVzdF'
    '9hcHByb3ZlZBgNIAEoCzIdLnRva3VseS5zb2NpYWwudjEuRm9sbG93RW50cnlIAFIVZm9sbG93'
    'UmVxdWVzdEFwcHJvdmVkEkIKDG5ld19mb2xsb3dlchgOIAEoCzIdLnRva3VseS5zb2NpYWwudj'
    'EuRm9sbG93RW50cnlIAFILbmV3Rm9sbG93ZXISKAoPYmxvY2tlZF91c2VyX2lkGA8gASgJSABS'
    'DWJsb2NrZWRVc2VySWRCBwoFZXZlbnQ=');

@$core.Deprecated('Use buzzEventDescriptor instead')
const BuzzEvent$json = {
  '1': 'BuzzEvent',
  '2': [
    {
      '1': 'from',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'from'
    },
    {
      '1': 'created_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `BuzzEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List buzzEventDescriptor = $convert.base64Decode(
    'CglCdXp6RXZlbnQSMQoEZnJvbRgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcn'
    'lSBGZyb20SOQoKY3JlYXRlZF9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBS'
    'CWNyZWF0ZWRBdA==');

@$core.Deprecated('Use knockEventDescriptor instead')
const KnockEvent$json = {
  '1': 'KnockEvent',
  '2': [
    {
      '1': 'from',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'from'
    },
    {'1': 'count', '3': 2, '4': 1, '5': 5, '10': 'count'},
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

/// Descriptor for `KnockEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List knockEventDescriptor = $convert.base64Decode(
    'CgpLbm9ja0V2ZW50EjEKBGZyb20YASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYX'
    'J5UgRmcm9tEhQKBWNvdW50GAIgASgFUgVjb3VudBI5CgpjcmVhdGVkX2F0GAMgASgLMhouZ29v'
    'Z2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0');

@$core.Deprecated('Use mapViewEventDescriptor instead')
const MapViewEvent$json = {
  '1': 'MapViewEvent',
  '2': [
    {
      '1': 'viewer',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'viewer'
    },
    {'1': 'viewer_count_24h', '3': 2, '4': 1, '5': 5, '10': 'viewerCount24h'},
  ],
};

/// Descriptor for `MapViewEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mapViewEventDescriptor = $convert.base64Decode(
    'CgxNYXBWaWV3RXZlbnQSNQoGdmlld2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3'
    'VtbWFyeVIGdmlld2VyEigKEHZpZXdlcl9jb3VudF8yNGgYAiABKAVSDnZpZXdlckNvdW50MjRo');

const $core.Map<$core.String, $core.dynamic> FriendServiceBase$json = {
  '1': 'FriendService',
  '2': [
    {
      '1': 'SendFriendRequest',
      '2': '.tokuly.social.v1.SendFriendRequestRequest',
      '3': '.tokuly.social.v1.SendFriendRequestResponse'
    },
    {
      '1': 'CancelFriendRequest',
      '2': '.tokuly.social.v1.CancelFriendRequestRequest',
      '3': '.tokuly.social.v1.CancelFriendRequestResponse'
    },
    {
      '1': 'RespondFriendRequest',
      '2': '.tokuly.social.v1.RespondFriendRequestRequest',
      '3': '.tokuly.social.v1.RespondFriendRequestResponse'
    },
    {
      '1': 'ListFriendRequests',
      '2': '.tokuly.social.v1.ListFriendRequestsRequest',
      '3': '.tokuly.social.v1.ListFriendRequestsResponse'
    },
    {
      '1': 'ListFriends',
      '2': '.tokuly.social.v1.ListFriendsRequest',
      '3': '.tokuly.social.v1.ListFriendsResponse'
    },
    {
      '1': 'RemoveFriend',
      '2': '.tokuly.social.v1.RemoveFriendRequest',
      '3': '.tokuly.social.v1.RemoveFriendResponse'
    },
    {
      '1': 'GetFriendship',
      '2': '.tokuly.social.v1.GetFriendshipRequest',
      '3': '.tokuly.social.v1.GetFriendshipResponse'
    },
    {
      '1': 'UpdateFriendPrefs',
      '2': '.tokuly.social.v1.UpdateFriendPrefsRequest',
      '3': '.tokuly.social.v1.UpdateFriendPrefsResponse'
    },
    {
      '1': 'ListBestFriends',
      '2': '.tokuly.social.v1.ListBestFriendsRequest',
      '3': '.tokuly.social.v1.ListBestFriendsResponse'
    },
    {
      '1': 'ListSuggestions',
      '2': '.tokuly.social.v1.ListSuggestionsRequest',
      '3': '.tokuly.social.v1.ListSuggestionsResponse'
    },
    {
      '1': 'DismissSuggestion',
      '2': '.tokuly.social.v1.DismissSuggestionRequest',
      '3': '.tokuly.social.v1.DismissSuggestionResponse'
    },
    {
      '1': 'MatchContacts',
      '2': '.tokuly.social.v1.MatchContactsRequest',
      '3': '.tokuly.social.v1.MatchContactsResponse'
    },
    {
      '1': 'BlockUser',
      '2': '.tokuly.social.v1.BlockUserRequest',
      '3': '.tokuly.social.v1.BlockUserResponse'
    },
    {
      '1': 'UnblockUser',
      '2': '.tokuly.social.v1.UnblockUserRequest',
      '3': '.tokuly.social.v1.UnblockUserResponse'
    },
    {
      '1': 'ListBlockedUsers',
      '2': '.tokuly.social.v1.ListBlockedUsersRequest',
      '3': '.tokuly.social.v1.ListBlockedUsersResponse'
    },
    {
      '1': 'GetMyInvite',
      '2': '.tokuly.social.v1.GetMyInviteRequest',
      '3': '.tokuly.social.v1.GetMyInviteResponse'
    },
    {
      '1': 'ResetMyInvite',
      '2': '.tokuly.social.v1.ResetMyInviteRequest',
      '3': '.tokuly.social.v1.ResetMyInviteResponse'
    },
    {
      '1': 'ResolveInvite',
      '2': '.tokuly.social.v1.ResolveInviteRequest',
      '3': '.tokuly.social.v1.ResolveInviteResponse'
    },
    {
      '1': 'ListIntros',
      '2': '.tokuly.social.v1.ListIntrosRequest',
      '3': '.tokuly.social.v1.ListIntrosResponse'
    },
    {
      '1': 'DiscoverNearby',
      '2': '.tokuly.social.v1.DiscoverNearbyRequest',
      '3': '.tokuly.social.v1.DiscoverNearbyResponse',
      '6': true
    },
  ],
};

@$core.Deprecated('Use friendServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    FriendServiceBase$messageJson = {
  '.tokuly.social.v1.SendFriendRequestRequest': SendFriendRequestRequest$json,
  '.tokuly.social.v1.SendFriendRequestResponse': SendFriendRequestResponse$json,
  '.tokuly.social.v1.FriendRequest': FriendRequest$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.social.v1.CancelFriendRequestRequest':
      CancelFriendRequestRequest$json,
  '.tokuly.social.v1.CancelFriendRequestResponse':
      CancelFriendRequestResponse$json,
  '.tokuly.social.v1.RespondFriendRequestRequest':
      RespondFriendRequestRequest$json,
  '.tokuly.social.v1.RespondFriendRequestResponse':
      RespondFriendRequestResponse$json,
  '.tokuly.social.v1.Friend': Friend$json,
  '.tokuly.identity.v1.Status': $2.Status$json,
  '.tokuly.social.v1.ListFriendRequestsRequest': ListFriendRequestsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.social.v1.ListFriendRequestsResponse':
      ListFriendRequestsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.social.v1.ListFriendsRequest': ListFriendsRequest$json,
  '.tokuly.social.v1.ListFriendsResponse': ListFriendsResponse$json,
  '.tokuly.social.v1.RemoveFriendRequest': RemoveFriendRequest$json,
  '.tokuly.social.v1.RemoveFriendResponse': RemoveFriendResponse$json,
  '.tokuly.social.v1.GetFriendshipRequest': GetFriendshipRequest$json,
  '.tokuly.social.v1.GetFriendshipResponse': GetFriendshipResponse$json,
  '.tokuly.social.v1.Friendship': Friendship$json,
  '.tokuly.social.v1.UpdateFriendPrefsRequest': UpdateFriendPrefsRequest$json,
  '.tokuly.social.v1.UpdateFriendPrefsResponse': UpdateFriendPrefsResponse$json,
  '.tokuly.social.v1.ListBestFriendsRequest': ListBestFriendsRequest$json,
  '.tokuly.social.v1.ListBestFriendsResponse': ListBestFriendsResponse$json,
  '.tokuly.social.v1.ListSuggestionsRequest': ListSuggestionsRequest$json,
  '.tokuly.social.v1.ListSuggestionsResponse': ListSuggestionsResponse$json,
  '.tokuly.social.v1.Suggestion': Suggestion$json,
  '.tokuly.social.v1.DismissSuggestionRequest': DismissSuggestionRequest$json,
  '.tokuly.social.v1.DismissSuggestionResponse': DismissSuggestionResponse$json,
  '.tokuly.social.v1.MatchContactsRequest': MatchContactsRequest$json,
  '.tokuly.social.v1.MatchContactsResponse': MatchContactsResponse$json,
  '.tokuly.social.v1.ContactMatch': ContactMatch$json,
  '.tokuly.social.v1.BlockUserRequest': BlockUserRequest$json,
  '.tokuly.social.v1.BlockUserResponse': BlockUserResponse$json,
  '.tokuly.social.v1.UnblockUserRequest': UnblockUserRequest$json,
  '.tokuly.social.v1.UnblockUserResponse': UnblockUserResponse$json,
  '.tokuly.social.v1.ListBlockedUsersRequest': ListBlockedUsersRequest$json,
  '.tokuly.social.v1.ListBlockedUsersResponse': ListBlockedUsersResponse$json,
  '.tokuly.social.v1.GetMyInviteRequest': GetMyInviteRequest$json,
  '.tokuly.social.v1.GetMyInviteResponse': GetMyInviteResponse$json,
  '.tokuly.social.v1.Invite': Invite$json,
  '.tokuly.social.v1.ResetMyInviteRequest': ResetMyInviteRequest$json,
  '.tokuly.social.v1.ResetMyInviteResponse': ResetMyInviteResponse$json,
  '.tokuly.social.v1.ResolveInviteRequest': ResolveInviteRequest$json,
  '.tokuly.social.v1.ResolveInviteResponse': ResolveInviteResponse$json,
  '.tokuly.social.v1.ListIntrosRequest': ListIntrosRequest$json,
  '.tokuly.social.v1.ListIntrosResponse': ListIntrosResponse$json,
  '.tokuly.social.v1.DiscoverNearbyRequest': DiscoverNearbyRequest$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.social.v1.DiscoverNearbyResponse': DiscoverNearbyResponse$json,
  '.tokuly.social.v1.NearbyUser': NearbyUser$json,
};

/// Descriptor for `FriendService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List friendServiceDescriptor = $convert.base64Decode(
    'Cg1GcmllbmRTZXJ2aWNlEmwKEVNlbmRGcmllbmRSZXF1ZXN0EioudG9rdWx5LnNvY2lhbC52MS'
    '5TZW5kRnJpZW5kUmVxdWVzdFJlcXVlc3QaKy50b2t1bHkuc29jaWFsLnYxLlNlbmRGcmllbmRS'
    'ZXF1ZXN0UmVzcG9uc2UScgoTQ2FuY2VsRnJpZW5kUmVxdWVzdBIsLnRva3VseS5zb2NpYWwudj'
    'EuQ2FuY2VsRnJpZW5kUmVxdWVzdFJlcXVlc3QaLS50b2t1bHkuc29jaWFsLnYxLkNhbmNlbEZy'
    'aWVuZFJlcXVlc3RSZXNwb25zZRJ1ChRSZXNwb25kRnJpZW5kUmVxdWVzdBItLnRva3VseS5zb2'
    'NpYWwudjEuUmVzcG9uZEZyaWVuZFJlcXVlc3RSZXF1ZXN0Gi4udG9rdWx5LnNvY2lhbC52MS5S'
    'ZXNwb25kRnJpZW5kUmVxdWVzdFJlc3BvbnNlEm8KEkxpc3RGcmllbmRSZXF1ZXN0cxIrLnRva3'
    'VseS5zb2NpYWwudjEuTGlzdEZyaWVuZFJlcXVlc3RzUmVxdWVzdBosLnRva3VseS5zb2NpYWwu'
    'djEuTGlzdEZyaWVuZFJlcXVlc3RzUmVzcG9uc2USWgoLTGlzdEZyaWVuZHMSJC50b2t1bHkuc2'
    '9jaWFsLnYxLkxpc3RGcmllbmRzUmVxdWVzdBolLnRva3VseS5zb2NpYWwudjEuTGlzdEZyaWVu'
    'ZHNSZXNwb25zZRJdCgxSZW1vdmVGcmllbmQSJS50b2t1bHkuc29jaWFsLnYxLlJlbW92ZUZyaW'
    'VuZFJlcXVlc3QaJi50b2t1bHkuc29jaWFsLnYxLlJlbW92ZUZyaWVuZFJlc3BvbnNlEmAKDUdl'
    'dEZyaWVuZHNoaXASJi50b2t1bHkuc29jaWFsLnYxLkdldEZyaWVuZHNoaXBSZXF1ZXN0GicudG'
    '9rdWx5LnNvY2lhbC52MS5HZXRGcmllbmRzaGlwUmVzcG9uc2USbAoRVXBkYXRlRnJpZW5kUHJl'
    'ZnMSKi50b2t1bHkuc29jaWFsLnYxLlVwZGF0ZUZyaWVuZFByZWZzUmVxdWVzdBorLnRva3VseS'
    '5zb2NpYWwudjEuVXBkYXRlRnJpZW5kUHJlZnNSZXNwb25zZRJmCg9MaXN0QmVzdEZyaWVuZHMS'
    'KC50b2t1bHkuc29jaWFsLnYxLkxpc3RCZXN0RnJpZW5kc1JlcXVlc3QaKS50b2t1bHkuc29jaW'
    'FsLnYxLkxpc3RCZXN0RnJpZW5kc1Jlc3BvbnNlEmYKD0xpc3RTdWdnZXN0aW9ucxIoLnRva3Vs'
    'eS5zb2NpYWwudjEuTGlzdFN1Z2dlc3Rpb25zUmVxdWVzdBopLnRva3VseS5zb2NpYWwudjEuTG'
    'lzdFN1Z2dlc3Rpb25zUmVzcG9uc2USbAoRRGlzbWlzc1N1Z2dlc3Rpb24SKi50b2t1bHkuc29j'
    'aWFsLnYxLkRpc21pc3NTdWdnZXN0aW9uUmVxdWVzdBorLnRva3VseS5zb2NpYWwudjEuRGlzbW'
    'lzc1N1Z2dlc3Rpb25SZXNwb25zZRJgCg1NYXRjaENvbnRhY3RzEiYudG9rdWx5LnNvY2lhbC52'
    'MS5NYXRjaENvbnRhY3RzUmVxdWVzdBonLnRva3VseS5zb2NpYWwudjEuTWF0Y2hDb250YWN0c1'
    'Jlc3BvbnNlElQKCUJsb2NrVXNlchIiLnRva3VseS5zb2NpYWwudjEuQmxvY2tVc2VyUmVxdWVz'
    'dBojLnRva3VseS5zb2NpYWwudjEuQmxvY2tVc2VyUmVzcG9uc2USWgoLVW5ibG9ja1VzZXISJC'
    '50b2t1bHkuc29jaWFsLnYxLlVuYmxvY2tVc2VyUmVxdWVzdBolLnRva3VseS5zb2NpYWwudjEu'
    'VW5ibG9ja1VzZXJSZXNwb25zZRJpChBMaXN0QmxvY2tlZFVzZXJzEikudG9rdWx5LnNvY2lhbC'
    '52MS5MaXN0QmxvY2tlZFVzZXJzUmVxdWVzdBoqLnRva3VseS5zb2NpYWwudjEuTGlzdEJsb2Nr'
    'ZWRVc2Vyc1Jlc3BvbnNlEloKC0dldE15SW52aXRlEiQudG9rdWx5LnNvY2lhbC52MS5HZXRNeU'
    'ludml0ZVJlcXVlc3QaJS50b2t1bHkuc29jaWFsLnYxLkdldE15SW52aXRlUmVzcG9uc2USYAoN'
    'UmVzZXRNeUludml0ZRImLnRva3VseS5zb2NpYWwudjEuUmVzZXRNeUludml0ZVJlcXVlc3QaJy'
    '50b2t1bHkuc29jaWFsLnYxLlJlc2V0TXlJbnZpdGVSZXNwb25zZRJgCg1SZXNvbHZlSW52aXRl'
    'EiYudG9rdWx5LnNvY2lhbC52MS5SZXNvbHZlSW52aXRlUmVxdWVzdBonLnRva3VseS5zb2NpYW'
    'wudjEuUmVzb2x2ZUludml0ZVJlc3BvbnNlElcKCkxpc3RJbnRyb3MSIy50b2t1bHkuc29jaWFs'
    'LnYxLkxpc3RJbnRyb3NSZXF1ZXN0GiQudG9rdWx5LnNvY2lhbC52MS5MaXN0SW50cm9zUmVzcG'
    '9uc2USZQoORGlzY292ZXJOZWFyYnkSJy50b2t1bHkuc29jaWFsLnYxLkRpc2NvdmVyTmVhcmJ5'
    'UmVxdWVzdBooLnRva3VseS5zb2NpYWwudjEuRGlzY292ZXJOZWFyYnlSZXNwb25zZTAB');

const $core.Map<$core.String, $core.dynamic> InteractionServiceBase$json = {
  '1': 'InteractionService',
  '2': [
    {
      '1': 'Bump',
      '2': '.tokuly.social.v1.BumpRequest',
      '3': '.tokuly.social.v1.BumpResponse'
    },
    {
      '1': 'ListBumps',
      '2': '.tokuly.social.v1.ListBumpsRequest',
      '3': '.tokuly.social.v1.ListBumpsResponse'
    },
    {
      '1': 'Buzz',
      '2': '.tokuly.social.v1.BuzzRequest',
      '3': '.tokuly.social.v1.BuzzResponse'
    },
    {
      '1': 'Knock',
      '2': '.tokuly.social.v1.KnockRequest',
      '3': '.tokuly.social.v1.KnockResponse'
    },
    {
      '1': 'SendMapReaction',
      '2': '.tokuly.social.v1.SendMapReactionRequest',
      '3': '.tokuly.social.v1.SendMapReactionResponse'
    },
    {
      '1': 'ListPendingMapReactions',
      '2': '.tokuly.social.v1.ListPendingMapReactionsRequest',
      '3': '.tokuly.social.v1.ListPendingMapReactionsResponse'
    },
    {
      '1': 'AckMapReactions',
      '2': '.tokuly.social.v1.AckMapReactionsRequest',
      '3': '.tokuly.social.v1.AckMapReactionsResponse'
    },
    {
      '1': 'RecordMapView',
      '2': '.tokuly.social.v1.RecordMapViewRequest',
      '3': '.tokuly.social.v1.RecordMapViewResponse'
    },
    {
      '1': 'GetMapViews',
      '2': '.tokuly.social.v1.GetMapViewsRequest',
      '3': '.tokuly.social.v1.GetMapViewsResponse'
    },
  ],
};

@$core.Deprecated('Use interactionServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    InteractionServiceBase$messageJson = {
  '.tokuly.social.v1.BumpRequest': BumpRequest$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.social.v1.BumpResponse': BumpResponse$json,
  '.tokuly.social.v1.Bump': Bump$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.social.v1.ListBumpsRequest': ListBumpsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.social.v1.ListBumpsResponse': ListBumpsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.social.v1.BuzzRequest': BuzzRequest$json,
  '.tokuly.social.v1.BuzzResponse': BuzzResponse$json,
  '.tokuly.social.v1.KnockRequest': KnockRequest$json,
  '.tokuly.social.v1.KnockResponse': KnockResponse$json,
  '.tokuly.social.v1.SendMapReactionRequest': SendMapReactionRequest$json,
  '.tokuly.social.v1.SendMapReactionResponse': SendMapReactionResponse$json,
  '.tokuly.social.v1.MapReaction': MapReaction$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.social.v1.ListPendingMapReactionsRequest':
      ListPendingMapReactionsRequest$json,
  '.tokuly.social.v1.ListPendingMapReactionsResponse':
      ListPendingMapReactionsResponse$json,
  '.tokuly.social.v1.AckMapReactionsRequest': AckMapReactionsRequest$json,
  '.tokuly.social.v1.AckMapReactionsResponse': AckMapReactionsResponse$json,
  '.tokuly.social.v1.RecordMapViewRequest': RecordMapViewRequest$json,
  '.tokuly.social.v1.RecordMapViewResponse': RecordMapViewResponse$json,
  '.tokuly.social.v1.GetMapViewsRequest': GetMapViewsRequest$json,
  '.tokuly.social.v1.GetMapViewsResponse': GetMapViewsResponse$json,
};

/// Descriptor for `InteractionService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List interactionServiceDescriptor = $convert.base64Decode(
    'ChJJbnRlcmFjdGlvblNlcnZpY2USRQoEQnVtcBIdLnRva3VseS5zb2NpYWwudjEuQnVtcFJlcX'
    'Vlc3QaHi50b2t1bHkuc29jaWFsLnYxLkJ1bXBSZXNwb25zZRJUCglMaXN0QnVtcHMSIi50b2t1'
    'bHkuc29jaWFsLnYxLkxpc3RCdW1wc1JlcXVlc3QaIy50b2t1bHkuc29jaWFsLnYxLkxpc3RCdW'
    '1wc1Jlc3BvbnNlEkUKBEJ1enoSHS50b2t1bHkuc29jaWFsLnYxLkJ1enpSZXF1ZXN0Gh4udG9r'
    'dWx5LnNvY2lhbC52MS5CdXp6UmVzcG9uc2USSAoFS25vY2sSHi50b2t1bHkuc29jaWFsLnYxLk'
    'tub2NrUmVxdWVzdBofLnRva3VseS5zb2NpYWwudjEuS25vY2tSZXNwb25zZRJmCg9TZW5kTWFw'
    'UmVhY3Rpb24SKC50b2t1bHkuc29jaWFsLnYxLlNlbmRNYXBSZWFjdGlvblJlcXVlc3QaKS50b2'
    't1bHkuc29jaWFsLnYxLlNlbmRNYXBSZWFjdGlvblJlc3BvbnNlEn4KF0xpc3RQZW5kaW5nTWFw'
    'UmVhY3Rpb25zEjAudG9rdWx5LnNvY2lhbC52MS5MaXN0UGVuZGluZ01hcFJlYWN0aW9uc1JlcX'
    'Vlc3QaMS50b2t1bHkuc29jaWFsLnYxLkxpc3RQZW5kaW5nTWFwUmVhY3Rpb25zUmVzcG9uc2US'
    'ZgoPQWNrTWFwUmVhY3Rpb25zEigudG9rdWx5LnNvY2lhbC52MS5BY2tNYXBSZWFjdGlvbnNSZX'
    'F1ZXN0GikudG9rdWx5LnNvY2lhbC52MS5BY2tNYXBSZWFjdGlvbnNSZXNwb25zZRJgCg1SZWNv'
    'cmRNYXBWaWV3EiYudG9rdWx5LnNvY2lhbC52MS5SZWNvcmRNYXBWaWV3UmVxdWVzdBonLnRva3'
    'VseS5zb2NpYWwudjEuUmVjb3JkTWFwVmlld1Jlc3BvbnNlEloKC0dldE1hcFZpZXdzEiQudG9r'
    'dWx5LnNvY2lhbC52MS5HZXRNYXBWaWV3c1JlcXVlc3QaJS50b2t1bHkuc29jaWFsLnYxLkdldE'
    '1hcFZpZXdzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> FollowServiceBase$json = {
  '1': 'FollowService',
  '2': [
    {
      '1': 'Follow',
      '2': '.tokuly.social.v1.FollowRequest',
      '3': '.tokuly.social.v1.FollowResponse'
    },
    {
      '1': 'Unfollow',
      '2': '.tokuly.social.v1.UnfollowRequest',
      '3': '.tokuly.social.v1.UnfollowResponse'
    },
    {
      '1': 'RemoveFollower',
      '2': '.tokuly.social.v1.RemoveFollowerRequest',
      '3': '.tokuly.social.v1.RemoveFollowerResponse'
    },
    {
      '1': 'ListFollowRequests',
      '2': '.tokuly.social.v1.ListFollowRequestsRequest',
      '3': '.tokuly.social.v1.ListFollowRequestsResponse'
    },
    {
      '1': 'RespondFollowRequest',
      '2': '.tokuly.social.v1.RespondFollowRequestRequest',
      '3': '.tokuly.social.v1.RespondFollowRequestResponse'
    },
    {
      '1': 'CancelFollowRequest',
      '2': '.tokuly.social.v1.CancelFollowRequestRequest',
      '3': '.tokuly.social.v1.CancelFollowRequestResponse'
    },
    {
      '1': 'ListFollows',
      '2': '.tokuly.social.v1.ListFollowsRequest',
      '3': '.tokuly.social.v1.ListFollowsResponse'
    },
    {
      '1': 'GetFollowSummary',
      '2': '.tokuly.social.v1.GetFollowSummaryRequest',
      '3': '.tokuly.social.v1.GetFollowSummaryResponse'
    },
    {
      '1': 'UpdateFollowPrefs',
      '2': '.tokuly.social.v1.UpdateFollowPrefsRequest',
      '3': '.tokuly.social.v1.UpdateFollowPrefsResponse'
    },
    {
      '1': 'GetFollowSettings',
      '2': '.tokuly.social.v1.GetFollowSettingsRequest',
      '3': '.tokuly.social.v1.GetFollowSettingsResponse'
    },
    {
      '1': 'UpdateFollowSettings',
      '2': '.tokuly.social.v1.UpdateFollowSettingsRequest',
      '3': '.tokuly.social.v1.UpdateFollowSettingsResponse'
    },
    {
      '1': 'ListFollowSuggestions',
      '2': '.tokuly.social.v1.ListFollowSuggestionsRequest',
      '3': '.tokuly.social.v1.ListFollowSuggestionsResponse'
    },
    {
      '1': 'DismissFollowSuggestion',
      '2': '.tokuly.social.v1.DismissFollowSuggestionRequest',
      '3': '.tokuly.social.v1.DismissFollowSuggestionResponse'
    },
  ],
};

@$core.Deprecated('Use followServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    FollowServiceBase$messageJson = {
  '.tokuly.social.v1.FollowRequest': FollowRequest$json,
  '.tokuly.social.v1.FollowResponse': FollowResponse$json,
  '.tokuly.social.v1.FollowRequestEntry': FollowRequestEntry$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.social.v1.UnfollowRequest': UnfollowRequest$json,
  '.tokuly.social.v1.UnfollowResponse': UnfollowResponse$json,
  '.tokuly.social.v1.RemoveFollowerRequest': RemoveFollowerRequest$json,
  '.tokuly.social.v1.RemoveFollowerResponse': RemoveFollowerResponse$json,
  '.tokuly.social.v1.ListFollowRequestsRequest': ListFollowRequestsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.social.v1.ListFollowRequestsResponse':
      ListFollowRequestsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.social.v1.RespondFollowRequestRequest':
      RespondFollowRequestRequest$json,
  '.tokuly.social.v1.RespondFollowRequestResponse':
      RespondFollowRequestResponse$json,
  '.tokuly.social.v1.FollowEntry': FollowEntry$json,
  '.tokuly.social.v1.FollowRelation': FollowRelation$json,
  '.tokuly.social.v1.FollowPrefs': FollowPrefs$json,
  '.tokuly.social.v1.CancelFollowRequestRequest':
      CancelFollowRequestRequest$json,
  '.tokuly.social.v1.CancelFollowRequestResponse':
      CancelFollowRequestResponse$json,
  '.tokuly.social.v1.ListFollowsRequest': ListFollowsRequest$json,
  '.tokuly.social.v1.ListFollowsResponse': ListFollowsResponse$json,
  '.tokuly.social.v1.GetFollowSummaryRequest': GetFollowSummaryRequest$json,
  '.tokuly.social.v1.GetFollowSummaryResponse': GetFollowSummaryResponse$json,
  '.tokuly.social.v1.FollowSummary': FollowSummary$json,
  '.tokuly.social.v1.UpdateFollowPrefsRequest': UpdateFollowPrefsRequest$json,
  '.tokuly.social.v1.UpdateFollowPrefsResponse': UpdateFollowPrefsResponse$json,
  '.tokuly.social.v1.GetFollowSettingsRequest': GetFollowSettingsRequest$json,
  '.tokuly.social.v1.GetFollowSettingsResponse': GetFollowSettingsResponse$json,
  '.tokuly.social.v1.FollowSettings': FollowSettings$json,
  '.tokuly.social.v1.UpdateFollowSettingsRequest':
      UpdateFollowSettingsRequest$json,
  '.tokuly.social.v1.UpdateFollowSettingsResponse':
      UpdateFollowSettingsResponse$json,
  '.tokuly.social.v1.ListFollowSuggestionsRequest':
      ListFollowSuggestionsRequest$json,
  '.tokuly.social.v1.ListFollowSuggestionsResponse':
      ListFollowSuggestionsResponse$json,
  '.tokuly.social.v1.FollowSuggestion': FollowSuggestion$json,
  '.tokuly.social.v1.DismissFollowSuggestionRequest':
      DismissFollowSuggestionRequest$json,
  '.tokuly.social.v1.DismissFollowSuggestionResponse':
      DismissFollowSuggestionResponse$json,
};

/// Descriptor for `FollowService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List followServiceDescriptor = $convert.base64Decode(
    'Cg1Gb2xsb3dTZXJ2aWNlEksKBkZvbGxvdxIfLnRva3VseS5zb2NpYWwudjEuRm9sbG93UmVxdW'
    'VzdBogLnRva3VseS5zb2NpYWwudjEuRm9sbG93UmVzcG9uc2USUQoIVW5mb2xsb3cSIS50b2t1'
    'bHkuc29jaWFsLnYxLlVuZm9sbG93UmVxdWVzdBoiLnRva3VseS5zb2NpYWwudjEuVW5mb2xsb3'
    'dSZXNwb25zZRJjCg5SZW1vdmVGb2xsb3dlchInLnRva3VseS5zb2NpYWwudjEuUmVtb3ZlRm9s'
    'bG93ZXJSZXF1ZXN0GigudG9rdWx5LnNvY2lhbC52MS5SZW1vdmVGb2xsb3dlclJlc3BvbnNlEm'
    '8KEkxpc3RGb2xsb3dSZXF1ZXN0cxIrLnRva3VseS5zb2NpYWwudjEuTGlzdEZvbGxvd1JlcXVl'
    'c3RzUmVxdWVzdBosLnRva3VseS5zb2NpYWwudjEuTGlzdEZvbGxvd1JlcXVlc3RzUmVzcG9uc2'
    'USdQoUUmVzcG9uZEZvbGxvd1JlcXVlc3QSLS50b2t1bHkuc29jaWFsLnYxLlJlc3BvbmRGb2xs'
    'b3dSZXF1ZXN0UmVxdWVzdBouLnRva3VseS5zb2NpYWwudjEuUmVzcG9uZEZvbGxvd1JlcXVlc3'
    'RSZXNwb25zZRJyChNDYW5jZWxGb2xsb3dSZXF1ZXN0EiwudG9rdWx5LnNvY2lhbC52MS5DYW5j'
    'ZWxGb2xsb3dSZXF1ZXN0UmVxdWVzdBotLnRva3VseS5zb2NpYWwudjEuQ2FuY2VsRm9sbG93Um'
    'VxdWVzdFJlc3BvbnNlEloKC0xpc3RGb2xsb3dzEiQudG9rdWx5LnNvY2lhbC52MS5MaXN0Rm9s'
    'bG93c1JlcXVlc3QaJS50b2t1bHkuc29jaWFsLnYxLkxpc3RGb2xsb3dzUmVzcG9uc2USaQoQR2'
    'V0Rm9sbG93U3VtbWFyeRIpLnRva3VseS5zb2NpYWwudjEuR2V0Rm9sbG93U3VtbWFyeVJlcXVl'
    'c3QaKi50b2t1bHkuc29jaWFsLnYxLkdldEZvbGxvd1N1bW1hcnlSZXNwb25zZRJsChFVcGRhdG'
    'VGb2xsb3dQcmVmcxIqLnRva3VseS5zb2NpYWwudjEuVXBkYXRlRm9sbG93UHJlZnNSZXF1ZXN0'
    'GisudG9rdWx5LnNvY2lhbC52MS5VcGRhdGVGb2xsb3dQcmVmc1Jlc3BvbnNlEmwKEUdldEZvbG'
    'xvd1NldHRpbmdzEioudG9rdWx5LnNvY2lhbC52MS5HZXRGb2xsb3dTZXR0aW5nc1JlcXVlc3Qa'
    'Ky50b2t1bHkuc29jaWFsLnYxLkdldEZvbGxvd1NldHRpbmdzUmVzcG9uc2USdQoUVXBkYXRlRm'
    '9sbG93U2V0dGluZ3MSLS50b2t1bHkuc29jaWFsLnYxLlVwZGF0ZUZvbGxvd1NldHRpbmdzUmVx'
    'dWVzdBouLnRva3VseS5zb2NpYWwudjEuVXBkYXRlRm9sbG93U2V0dGluZ3NSZXNwb25zZRJ4Ch'
    'VMaXN0Rm9sbG93U3VnZ2VzdGlvbnMSLi50b2t1bHkuc29jaWFsLnYxLkxpc3RGb2xsb3dTdWdn'
    'ZXN0aW9uc1JlcXVlc3QaLy50b2t1bHkuc29jaWFsLnYxLkxpc3RGb2xsb3dTdWdnZXN0aW9uc1'
    'Jlc3BvbnNlEn4KF0Rpc21pc3NGb2xsb3dTdWdnZXN0aW9uEjAudG9rdWx5LnNvY2lhbC52MS5E'
    'aXNtaXNzRm9sbG93U3VnZ2VzdGlvblJlcXVlc3QaMS50b2t1bHkuc29jaWFsLnYxLkRpc21pc3'
    'NGb2xsb3dTdWdnZXN0aW9uUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> CircleServiceBase$json = {
  '1': 'CircleService',
  '2': [
    {
      '1': 'ListCircles',
      '2': '.tokuly.social.v1.ListCirclesRequest',
      '3': '.tokuly.social.v1.ListCirclesResponse'
    },
    {
      '1': 'GetCircle',
      '2': '.tokuly.social.v1.GetCircleRequest',
      '3': '.tokuly.social.v1.GetCircleResponse'
    },
    {
      '1': 'CreateCircle',
      '2': '.tokuly.social.v1.CreateCircleRequest',
      '3': '.tokuly.social.v1.CreateCircleResponse'
    },
    {
      '1': 'UpdateCircle',
      '2': '.tokuly.social.v1.UpdateCircleRequest',
      '3': '.tokuly.social.v1.UpdateCircleResponse'
    },
    {
      '1': 'DeleteCircle',
      '2': '.tokuly.social.v1.DeleteCircleRequest',
      '3': '.tokuly.social.v1.DeleteCircleResponse'
    },
    {
      '1': 'ReorderCircles',
      '2': '.tokuly.social.v1.ReorderCirclesRequest',
      '3': '.tokuly.social.v1.ReorderCirclesResponse'
    },
    {
      '1': 'AddCircleMembers',
      '2': '.tokuly.social.v1.AddCircleMembersRequest',
      '3': '.tokuly.social.v1.AddCircleMembersResponse'
    },
    {
      '1': 'RemoveCircleMembers',
      '2': '.tokuly.social.v1.RemoveCircleMembersRequest',
      '3': '.tokuly.social.v1.RemoveCircleMembersResponse'
    },
    {
      '1': 'ListCircleMembers',
      '2': '.tokuly.social.v1.ListCircleMembersRequest',
      '3': '.tokuly.social.v1.ListCircleMembersResponse'
    },
    {
      '1': 'ListCircleCandidates',
      '2': '.tokuly.social.v1.ListCircleCandidatesRequest',
      '3': '.tokuly.social.v1.ListCircleCandidatesResponse'
    },
  ],
};

@$core.Deprecated('Use circleServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CircleServiceBase$messageJson = {
  '.tokuly.social.v1.ListCirclesRequest': ListCirclesRequest$json,
  '.tokuly.social.v1.ListCirclesResponse': ListCirclesResponse$json,
  '.tokuly.social.v1.Circle': Circle$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.social.v1.GetCircleRequest': GetCircleRequest$json,
  '.tokuly.social.v1.GetCircleResponse': GetCircleResponse$json,
  '.tokuly.social.v1.CreateCircleRequest': CreateCircleRequest$json,
  '.tokuly.social.v1.CreateCircleResponse': CreateCircleResponse$json,
  '.tokuly.social.v1.UpdateCircleRequest': UpdateCircleRequest$json,
  '.tokuly.social.v1.UpdateCircleResponse': UpdateCircleResponse$json,
  '.tokuly.social.v1.DeleteCircleRequest': DeleteCircleRequest$json,
  '.tokuly.social.v1.DeleteCircleResponse': DeleteCircleResponse$json,
  '.tokuly.social.v1.ReorderCirclesRequest': ReorderCirclesRequest$json,
  '.tokuly.social.v1.ReorderCirclesResponse': ReorderCirclesResponse$json,
  '.tokuly.social.v1.AddCircleMembersRequest': AddCircleMembersRequest$json,
  '.tokuly.social.v1.AddCircleMembersResponse': AddCircleMembersResponse$json,
  '.tokuly.social.v1.RemoveCircleMembersRequest':
      RemoveCircleMembersRequest$json,
  '.tokuly.social.v1.RemoveCircleMembersResponse':
      RemoveCircleMembersResponse$json,
  '.tokuly.social.v1.ListCircleMembersRequest': ListCircleMembersRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.social.v1.ListCircleMembersResponse': ListCircleMembersResponse$json,
  '.tokuly.social.v1.CircleMember': CircleMember$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.social.v1.ListCircleCandidatesRequest':
      ListCircleCandidatesRequest$json,
  '.tokuly.social.v1.ListCircleCandidatesResponse':
      ListCircleCandidatesResponse$json,
  '.tokuly.social.v1.CircleCandidate': CircleCandidate$json,
};

/// Descriptor for `CircleService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List circleServiceDescriptor = $convert.base64Decode(
    'Cg1DaXJjbGVTZXJ2aWNlEloKC0xpc3RDaXJjbGVzEiQudG9rdWx5LnNvY2lhbC52MS5MaXN0Q2'
    'lyY2xlc1JlcXVlc3QaJS50b2t1bHkuc29jaWFsLnYxLkxpc3RDaXJjbGVzUmVzcG9uc2USVAoJ'
    'R2V0Q2lyY2xlEiIudG9rdWx5LnNvY2lhbC52MS5HZXRDaXJjbGVSZXF1ZXN0GiMudG9rdWx5Ln'
    'NvY2lhbC52MS5HZXRDaXJjbGVSZXNwb25zZRJdCgxDcmVhdGVDaXJjbGUSJS50b2t1bHkuc29j'
    'aWFsLnYxLkNyZWF0ZUNpcmNsZVJlcXVlc3QaJi50b2t1bHkuc29jaWFsLnYxLkNyZWF0ZUNpcm'
    'NsZVJlc3BvbnNlEl0KDFVwZGF0ZUNpcmNsZRIlLnRva3VseS5zb2NpYWwudjEuVXBkYXRlQ2ly'
    'Y2xlUmVxdWVzdBomLnRva3VseS5zb2NpYWwudjEuVXBkYXRlQ2lyY2xlUmVzcG9uc2USXQoMRG'
    'VsZXRlQ2lyY2xlEiUudG9rdWx5LnNvY2lhbC52MS5EZWxldGVDaXJjbGVSZXF1ZXN0GiYudG9r'
    'dWx5LnNvY2lhbC52MS5EZWxldGVDaXJjbGVSZXNwb25zZRJjCg5SZW9yZGVyQ2lyY2xlcxInLn'
    'Rva3VseS5zb2NpYWwudjEuUmVvcmRlckNpcmNsZXNSZXF1ZXN0GigudG9rdWx5LnNvY2lhbC52'
    'MS5SZW9yZGVyQ2lyY2xlc1Jlc3BvbnNlEmkKEEFkZENpcmNsZU1lbWJlcnMSKS50b2t1bHkuc2'
    '9jaWFsLnYxLkFkZENpcmNsZU1lbWJlcnNSZXF1ZXN0GioudG9rdWx5LnNvY2lhbC52MS5BZGRD'
    'aXJjbGVNZW1iZXJzUmVzcG9uc2UScgoTUmVtb3ZlQ2lyY2xlTWVtYmVycxIsLnRva3VseS5zb2'
    'NpYWwudjEuUmVtb3ZlQ2lyY2xlTWVtYmVyc1JlcXVlc3QaLS50b2t1bHkuc29jaWFsLnYxLlJl'
    'bW92ZUNpcmNsZU1lbWJlcnNSZXNwb25zZRJsChFMaXN0Q2lyY2xlTWVtYmVycxIqLnRva3VseS'
    '5zb2NpYWwudjEuTGlzdENpcmNsZU1lbWJlcnNSZXF1ZXN0GisudG9rdWx5LnNvY2lhbC52MS5M'
    'aXN0Q2lyY2xlTWVtYmVyc1Jlc3BvbnNlEnUKFExpc3RDaXJjbGVDYW5kaWRhdGVzEi0udG9rdW'
    'x5LnNvY2lhbC52MS5MaXN0Q2lyY2xlQ2FuZGlkYXRlc1JlcXVlc3QaLi50b2t1bHkuc29jaWFs'
    'LnYxLkxpc3RDaXJjbGVDYW5kaWRhdGVzUmVzcG9uc2U=');
