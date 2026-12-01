// This is a generated file - do not edit.
//
// Generated from tokuly/federation/v1/federation.proto.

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
    as $0;

import '../../common/v1/common.pbjson.dart' as $1;

@$core.Deprecated('Use federationUnavailableReasonDescriptor instead')
const FederationUnavailableReason$json = {
  '1': 'FederationUnavailableReason',
  '2': [
    {'1': 'FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED', '2': 0},
    {'1': 'FEDERATION_UNAVAILABLE_REASON_SERVER', '2': 1},
    {'1': 'FEDERATION_UNAVAILABLE_REASON_MINOR', '2': 2},
  ],
};

/// Descriptor for `FederationUnavailableReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List federationUnavailableReasonDescriptor =
    $convert.base64Decode(
        'ChtGZWRlcmF0aW9uVW5hdmFpbGFibGVSZWFzb24SLQopRkVERVJBVElPTl9VTkFWQUlMQUJMRV'
        '9SRUFTT05fVU5TUEVDSUZJRUQQABIoCiRGRURFUkFUSU9OX1VOQVZBSUxBQkxFX1JFQVNPTl9T'
        'RVJWRVIQARInCiNGRURFUkFUSU9OX1VOQVZBSUxBQkxFX1JFQVNPTl9NSU5PUhAC');

@$core.Deprecated('Use remoteFollowStateDescriptor instead')
const RemoteFollowState$json = {
  '1': 'RemoteFollowState',
  '2': [
    {'1': 'REMOTE_FOLLOW_STATE_UNSPECIFIED', '2': 0},
    {'1': 'REMOTE_FOLLOW_STATE_PENDING', '2': 1},
    {'1': 'REMOTE_FOLLOW_STATE_FOLLOWING', '2': 2},
  ],
};

/// Descriptor for `RemoteFollowState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List remoteFollowStateDescriptor = $convert.base64Decode(
    'ChFSZW1vdGVGb2xsb3dTdGF0ZRIjCh9SRU1PVEVfRk9MTE9XX1NUQVRFX1VOU1BFQ0lGSUVEEA'
    'ASHwobUkVNT1RFX0ZPTExPV19TVEFURV9QRU5ESU5HEAESIQodUkVNT1RFX0ZPTExPV19TVEFU'
    'RV9GT0xMT1dJTkcQAg==');

@$core.Deprecated('Use instancePolicyDescriptor instead')
const InstancePolicy$json = {
  '1': 'InstancePolicy',
  '2': [
    {'1': 'INSTANCE_POLICY_UNSPECIFIED', '2': 0},
    {'1': 'INSTANCE_POLICY_SILENCE', '2': 1},
    {'1': 'INSTANCE_POLICY_LIMIT', '2': 2},
    {'1': 'INSTANCE_POLICY_SUSPEND', '2': 3},
  ],
};

/// Descriptor for `InstancePolicy`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List instancePolicyDescriptor = $convert.base64Decode(
    'Cg5JbnN0YW5jZVBvbGljeRIfChtJTlNUQU5DRV9QT0xJQ1lfVU5TUEVDSUZJRUQQABIbChdJTl'
    'NUQU5DRV9QT0xJQ1lfU0lMRU5DRRABEhkKFUlOU1RBTkNFX1BPTElDWV9MSU1JVBACEhsKF0lO'
    'U1RBTkNFX1BPTElDWV9TVVNQRU5EEAM=');

@$core.Deprecated('Use federationSettingsDescriptor instead')
const FederationSettings$json = {
  '1': 'FederationSettings',
  '2': [
    {'1': 'enabled', '3': 1, '4': 1, '5': 8, '10': 'enabled'},
    {
      '1': 'unavailable_reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.federation.v1.FederationUnavailableReason',
      '10': 'unavailableReason'
    },
    {'1': 'address', '3': 3, '4': 1, '5': 9, '10': 'address'},
    {'1': 'actor_url', '3': 4, '4': 1, '5': 9, '10': 'actorUrl'},
    {
      '1': 'key_created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'keyCreatedAt'
    },
    {
      '1': 'remote_follower_count',
      '3': 6,
      '4': 1,
      '5': 5,
      '10': 'remoteFollowerCount'
    },
    {
      '1': 'remote_following_count',
      '3': 7,
      '4': 1,
      '5': 5,
      '10': 'remoteFollowingCount'
    },
  ],
};

/// Descriptor for `FederationSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List federationSettingsDescriptor = $convert.base64Decode(
    'ChJGZWRlcmF0aW9uU2V0dGluZ3MSGAoHZW5hYmxlZBgBIAEoCFIHZW5hYmxlZBJgChJ1bmF2YW'
    'lsYWJsZV9yZWFzb24YAiABKA4yMS50b2t1bHkuZmVkZXJhdGlvbi52MS5GZWRlcmF0aW9uVW5h'
    'dmFpbGFibGVSZWFzb25SEXVuYXZhaWxhYmxlUmVhc29uEhgKB2FkZHJlc3MYAyABKAlSB2FkZH'
    'Jlc3MSGwoJYWN0b3JfdXJsGAQgASgJUghhY3RvclVybBJACg5rZXlfY3JlYXRlZF9hdBgFIAEo'
    'CzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSDGtleUNyZWF0ZWRBdBIyChVyZW1vdGVfZm'
    '9sbG93ZXJfY291bnQYBiABKAVSE3JlbW90ZUZvbGxvd2VyQ291bnQSNAoWcmVtb3RlX2ZvbGxv'
    'd2luZ19jb3VudBgHIAEoBVIUcmVtb3RlRm9sbG93aW5nQ291bnQ=');

@$core.Deprecated('Use getFederationSettingsRequestDescriptor instead')
const GetFederationSettingsRequest$json = {
  '1': 'GetFederationSettingsRequest',
};

/// Descriptor for `GetFederationSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFederationSettingsRequestDescriptor =
    $convert.base64Decode('ChxHZXRGZWRlcmF0aW9uU2V0dGluZ3NSZXF1ZXN0');

@$core.Deprecated('Use getFederationSettingsResponseDescriptor instead')
const GetFederationSettingsResponse$json = {
  '1': 'GetFederationSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.federation.v1.FederationSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetFederationSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFederationSettingsResponseDescriptor =
    $convert.base64Decode(
        'Ch1HZXRGZWRlcmF0aW9uU2V0dGluZ3NSZXNwb25zZRJECghzZXR0aW5ncxgBIAEoCzIoLnRva3'
        'VseS5mZWRlcmF0aW9uLnYxLkZlZGVyYXRpb25TZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use updateFederationSettingsRequestDescriptor instead')
const UpdateFederationSettingsRequest$json = {
  '1': 'UpdateFederationSettingsRequest',
  '2': [
    {'1': 'enabled', '3': 1, '4': 1, '5': 8, '10': 'enabled'},
  ],
};

/// Descriptor for `UpdateFederationSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFederationSettingsRequestDescriptor =
    $convert.base64Decode(
        'Ch9VcGRhdGVGZWRlcmF0aW9uU2V0dGluZ3NSZXF1ZXN0EhgKB2VuYWJsZWQYASABKAhSB2VuYW'
        'JsZWQ=');

@$core.Deprecated('Use updateFederationSettingsResponseDescriptor instead')
const UpdateFederationSettingsResponse$json = {
  '1': 'UpdateFederationSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.federation.v1.FederationSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateFederationSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFederationSettingsResponseDescriptor =
    $convert.base64Decode(
        'CiBVcGRhdGVGZWRlcmF0aW9uU2V0dGluZ3NSZXNwb25zZRJECghzZXR0aW5ncxgBIAEoCzIoLn'
        'Rva3VseS5mZWRlcmF0aW9uLnYxLkZlZGVyYXRpb25TZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use rotateFederationKeyRequestDescriptor instead')
const RotateFederationKeyRequest$json = {
  '1': 'RotateFederationKeyRequest',
};

/// Descriptor for `RotateFederationKeyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateFederationKeyRequestDescriptor =
    $convert.base64Decode('ChpSb3RhdGVGZWRlcmF0aW9uS2V5UmVxdWVzdA==');

@$core.Deprecated('Use rotateFederationKeyResponseDescriptor instead')
const RotateFederationKeyResponse$json = {
  '1': 'RotateFederationKeyResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.federation.v1.FederationSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `RotateFederationKeyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateFederationKeyResponseDescriptor =
    $convert.base64Decode(
        'ChtSb3RhdGVGZWRlcmF0aW9uS2V5UmVzcG9uc2USRAoIc2V0dGluZ3MYASABKAsyKC50b2t1bH'
        'kuZmVkZXJhdGlvbi52MS5GZWRlcmF0aW9uU2V0dGluZ3NSCHNldHRpbmdz');

@$core.Deprecated('Use remoteFollowerDescriptor instead')
const RemoteFollower$json = {
  '1': 'RemoteFollower',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'actor_url', '3': 2, '4': 1, '5': 9, '10': 'actorUrl'},
    {'1': 'address', '3': 3, '4': 1, '5': 9, '10': 'address'},
    {'1': 'display_name', '3': 4, '4': 1, '5': 9, '10': 'displayName'},
    {'1': 'profile_url', '3': 5, '4': 1, '5': 9, '10': 'profileUrl'},
    {
      '1': 'followed_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'followedAt'
    },
  ],
};

/// Descriptor for `RemoteFollower`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remoteFollowerDescriptor = $convert.base64Decode(
    'Cg5SZW1vdGVGb2xsb3dlchIOCgJpZBgBIAEoCVICaWQSGwoJYWN0b3JfdXJsGAIgASgJUghhY3'
    'RvclVybBIYCgdhZGRyZXNzGAMgASgJUgdhZGRyZXNzEiEKDGRpc3BsYXlfbmFtZRgEIAEoCVIL'
    'ZGlzcGxheU5hbWUSHwoLcHJvZmlsZV91cmwYBSABKAlSCnByb2ZpbGVVcmwSOwoLZm9sbG93ZW'
    'RfYXQYBiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpmb2xsb3dlZEF0');

@$core.Deprecated('Use listRemoteFollowersRequestDescriptor instead')
const ListRemoteFollowersRequest$json = {
  '1': 'ListRemoteFollowersRequest',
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

/// Descriptor for `ListRemoteFollowersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRemoteFollowersRequestDescriptor =
    $convert.base64Decode(
        'ChpMaXN0UmVtb3RlRm9sbG93ZXJzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW'
        '1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listRemoteFollowersResponseDescriptor instead')
const ListRemoteFollowersResponse$json = {
  '1': 'ListRemoteFollowersResponse',
  '2': [
    {
      '1': 'followers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.federation.v1.RemoteFollower',
      '10': 'followers'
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

/// Descriptor for `ListRemoteFollowersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRemoteFollowersResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0UmVtb3RlRm9sbG93ZXJzUmVzcG9uc2USQgoJZm9sbG93ZXJzGAEgAygLMiQudG9rdW'
        'x5LmZlZGVyYXRpb24udjEuUmVtb3RlRm9sbG93ZXJSCWZvbGxvd2VycxIuCgRwYWdlGAIgASgL'
        'MhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use removeRemoteFollowerRequestDescriptor instead')
const RemoveRemoteFollowerRequest$json = {
  '1': 'RemoveRemoteFollowerRequest',
  '2': [
    {'1': 'follower_id', '3': 1, '4': 1, '5': 9, '10': 'followerId'},
    {'1': 'block', '3': 2, '4': 1, '5': 8, '10': 'block'},
  ],
};

/// Descriptor for `RemoveRemoteFollowerRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeRemoteFollowerRequestDescriptor =
    $convert.base64Decode(
        'ChtSZW1vdmVSZW1vdGVGb2xsb3dlclJlcXVlc3QSHwoLZm9sbG93ZXJfaWQYASABKAlSCmZvbG'
        'xvd2VySWQSFAoFYmxvY2sYAiABKAhSBWJsb2Nr');

@$core.Deprecated('Use removeRemoteFollowerResponseDescriptor instead')
const RemoveRemoteFollowerResponse$json = {
  '1': 'RemoveRemoteFollowerResponse',
};

/// Descriptor for `RemoveRemoteFollowerResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeRemoteFollowerResponseDescriptor =
    $convert.base64Decode('ChxSZW1vdmVSZW1vdGVGb2xsb3dlclJlc3BvbnNl');

@$core.Deprecated('Use remoteAccountDescriptor instead')
const RemoteAccount$json = {
  '1': 'RemoteAccount',
  '2': [
    {'1': 'actor_url', '3': 1, '4': 1, '5': 9, '10': 'actorUrl'},
    {'1': 'address', '3': 2, '4': 1, '5': 9, '10': 'address'},
    {'1': 'display_name', '3': 3, '4': 1, '5': 9, '10': 'displayName'},
    {'1': 'summary', '3': 4, '4': 1, '5': 9, '10': 'summary'},
    {'1': 'profile_url', '3': 5, '4': 1, '5': 9, '10': 'profileUrl'},
    {'1': 'bot', '3': 6, '4': 1, '5': 8, '10': 'bot'},
    {
      '1': 'follow_state',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.federation.v1.RemoteFollowState',
      '10': 'followState'
    },
    {'1': 'blocked', '3': 8, '4': 1, '5': 8, '10': 'blocked'},
    {'1': 'server_hidden', '3': 9, '4': 1, '5': 8, '10': 'serverHidden'},
    {'1': 'id', '3': 10, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'avatar',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'avatar'
    },
    {
      '1': 'header',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'header'
    },
    {
      '1': 'fields',
      '3': 13,
      '4': 3,
      '5': 11,
      '6': '.tokuly.federation.v1.RemoteProfileField',
      '10': 'fields'
    },
    {
      '1': 'emojis',
      '3': 14,
      '4': 3,
      '5': 11,
      '6': '.tokuly.federation.v1.RemoteEmoji',
      '10': 'emojis'
    },
  ],
};

/// Descriptor for `RemoteAccount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remoteAccountDescriptor = $convert.base64Decode(
    'Cg1SZW1vdGVBY2NvdW50EhsKCWFjdG9yX3VybBgBIAEoCVIIYWN0b3JVcmwSGAoHYWRkcmVzcx'
    'gCIAEoCVIHYWRkcmVzcxIhCgxkaXNwbGF5X25hbWUYAyABKAlSC2Rpc3BsYXlOYW1lEhgKB3N1'
    'bW1hcnkYBCABKAlSB3N1bW1hcnkSHwoLcHJvZmlsZV91cmwYBSABKAlSCnByb2ZpbGVVcmwSEA'
    'oDYm90GAYgASgIUgNib3QSSgoMZm9sbG93X3N0YXRlGAcgASgOMicudG9rdWx5LmZlZGVyYXRp'
    'b24udjEuUmVtb3RlRm9sbG93U3RhdGVSC2ZvbGxvd1N0YXRlEhgKB2Jsb2NrZWQYCCABKAhSB2'
    'Jsb2NrZWQSIwoNc2VydmVyX2hpZGRlbhgJIAEoCFIMc2VydmVySGlkZGVuEg4KAmlkGAogASgJ'
    'UgJpZBIvCgZhdmF0YXIYCyABKAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUgZhdmF0YXISLw'
    'oGaGVhZGVyGAwgASgLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIGaGVhZGVyEkAKBmZpZWxk'
    'cxgNIAMoCzIoLnRva3VseS5mZWRlcmF0aW9uLnYxLlJlbW90ZVByb2ZpbGVGaWVsZFIGZmllbG'
    'RzEjkKBmVtb2ppcxgOIAMoCzIhLnRva3VseS5mZWRlcmF0aW9uLnYxLlJlbW90ZUVtb2ppUgZl'
    'bW9qaXM=');

@$core.Deprecated('Use remoteProfileFieldDescriptor instead')
const RemoteProfileField$json = {
  '1': 'RemoteProfileField',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'value', '3': 2, '4': 1, '5': 9, '10': 'value'},
  ],
};

/// Descriptor for `RemoteProfileField`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remoteProfileFieldDescriptor = $convert.base64Decode(
    'ChJSZW1vdGVQcm9maWxlRmllbGQSEgoEbmFtZRgBIAEoCVIEbmFtZRIUCgV2YWx1ZRgCIAEoCV'
    'IFdmFsdWU=');

@$core.Deprecated('Use remoteEmojiDescriptor instead')
const RemoteEmoji$json = {
  '1': 'RemoteEmoji',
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
  ],
};

/// Descriptor for `RemoteEmoji`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remoteEmojiDescriptor = $convert.base64Decode(
    'CgtSZW1vdGVFbW9qaRISCgRuYW1lGAEgASgJUgRuYW1lEi0KBWltYWdlGAIgASgLMhcudG9rdW'
    'x5LmNvbW1vbi52MS5JbWFnZVIFaW1hZ2U=');

@$core.Deprecated('Use lookUpRemoteAccountRequestDescriptor instead')
const LookUpRemoteAccountRequest$json = {
  '1': 'LookUpRemoteAccountRequest',
  '2': [
    {'1': 'address', '3': 1, '4': 1, '5': 9, '10': 'address'},
  ],
};

/// Descriptor for `LookUpRemoteAccountRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List lookUpRemoteAccountRequestDescriptor =
    $convert.base64Decode(
        'ChpMb29rVXBSZW1vdGVBY2NvdW50UmVxdWVzdBIYCgdhZGRyZXNzGAEgASgJUgdhZGRyZXNz');

@$core.Deprecated('Use lookUpRemoteAccountResponseDescriptor instead')
const LookUpRemoteAccountResponse$json = {
  '1': 'LookUpRemoteAccountResponse',
  '2': [
    {
      '1': 'account',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.federation.v1.RemoteAccount',
      '10': 'account'
    },
  ],
};

/// Descriptor for `LookUpRemoteAccountResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List lookUpRemoteAccountResponseDescriptor =
    $convert.base64Decode(
        'ChtMb29rVXBSZW1vdGVBY2NvdW50UmVzcG9uc2USPQoHYWNjb3VudBgBIAEoCzIjLnRva3VseS'
        '5mZWRlcmF0aW9uLnYxLlJlbW90ZUFjY291bnRSB2FjY291bnQ=');

@$core.Deprecated('Use followRemoteAccountRequestDescriptor instead')
const FollowRemoteAccountRequest$json = {
  '1': 'FollowRemoteAccountRequest',
  '2': [
    {'1': 'actor_url', '3': 1, '4': 1, '5': 9, '10': 'actorUrl'},
  ],
};

/// Descriptor for `FollowRemoteAccountRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followRemoteAccountRequestDescriptor =
    $convert.base64Decode(
        'ChpGb2xsb3dSZW1vdGVBY2NvdW50UmVxdWVzdBIbCglhY3Rvcl91cmwYASABKAlSCGFjdG9yVX'
        'Js');

@$core.Deprecated('Use followRemoteAccountResponseDescriptor instead')
const FollowRemoteAccountResponse$json = {
  '1': 'FollowRemoteAccountResponse',
  '2': [
    {
      '1': 'account',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.federation.v1.RemoteAccount',
      '10': 'account'
    },
  ],
};

/// Descriptor for `FollowRemoteAccountResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followRemoteAccountResponseDescriptor =
    $convert.base64Decode(
        'ChtGb2xsb3dSZW1vdGVBY2NvdW50UmVzcG9uc2USPQoHYWNjb3VudBgBIAEoCzIjLnRva3VseS'
        '5mZWRlcmF0aW9uLnYxLlJlbW90ZUFjY291bnRSB2FjY291bnQ=');

@$core.Deprecated('Use unfollowRemoteAccountRequestDescriptor instead')
const UnfollowRemoteAccountRequest$json = {
  '1': 'UnfollowRemoteAccountRequest',
  '2': [
    {'1': 'actor_url', '3': 1, '4': 1, '5': 9, '10': 'actorUrl'},
  ],
};

/// Descriptor for `UnfollowRemoteAccountRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfollowRemoteAccountRequestDescriptor =
    $convert.base64Decode(
        'ChxVbmZvbGxvd1JlbW90ZUFjY291bnRSZXF1ZXN0EhsKCWFjdG9yX3VybBgBIAEoCVIIYWN0b3'
        'JVcmw=');

@$core.Deprecated('Use unfollowRemoteAccountResponseDescriptor instead')
const UnfollowRemoteAccountResponse$json = {
  '1': 'UnfollowRemoteAccountResponse',
};

/// Descriptor for `UnfollowRemoteAccountResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfollowRemoteAccountResponseDescriptor =
    $convert.base64Decode('Ch1VbmZvbGxvd1JlbW90ZUFjY291bnRSZXNwb25zZQ==');

@$core.Deprecated('Use listRemoteFollowingRequestDescriptor instead')
const ListRemoteFollowingRequest$json = {
  '1': 'ListRemoteFollowingRequest',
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

/// Descriptor for `ListRemoteFollowingRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRemoteFollowingRequestDescriptor =
    $convert.base64Decode(
        'ChpMaXN0UmVtb3RlRm9sbG93aW5nUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW'
        '1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listRemoteFollowingResponseDescriptor instead')
const ListRemoteFollowingResponse$json = {
  '1': 'ListRemoteFollowingResponse',
  '2': [
    {
      '1': 'accounts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.federation.v1.RemoteAccount',
      '10': 'accounts'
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

/// Descriptor for `ListRemoteFollowingResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRemoteFollowingResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0UmVtb3RlRm9sbG93aW5nUmVzcG9uc2USPwoIYWNjb3VudHMYASADKAsyIy50b2t1bH'
        'kuZmVkZXJhdGlvbi52MS5SZW1vdGVBY2NvdW50UghhY2NvdW50cxIuCgRwYWdlGAIgASgLMhou'
        'dG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use blockRemoteAccountRequestDescriptor instead')
const BlockRemoteAccountRequest$json = {
  '1': 'BlockRemoteAccountRequest',
  '2': [
    {'1': 'actor_url', '3': 1, '4': 1, '5': 9, '10': 'actorUrl'},
  ],
};

/// Descriptor for `BlockRemoteAccountRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockRemoteAccountRequestDescriptor =
    $convert.base64Decode(
        'ChlCbG9ja1JlbW90ZUFjY291bnRSZXF1ZXN0EhsKCWFjdG9yX3VybBgBIAEoCVIIYWN0b3JVcm'
        'w=');

@$core.Deprecated('Use blockRemoteAccountResponseDescriptor instead')
const BlockRemoteAccountResponse$json = {
  '1': 'BlockRemoteAccountResponse',
};

/// Descriptor for `BlockRemoteAccountResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockRemoteAccountResponseDescriptor =
    $convert.base64Decode('ChpCbG9ja1JlbW90ZUFjY291bnRSZXNwb25zZQ==');

@$core.Deprecated('Use unblockRemoteAccountRequestDescriptor instead')
const UnblockRemoteAccountRequest$json = {
  '1': 'UnblockRemoteAccountRequest',
  '2': [
    {'1': 'actor_url', '3': 1, '4': 1, '5': 9, '10': 'actorUrl'},
  ],
};

/// Descriptor for `UnblockRemoteAccountRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unblockRemoteAccountRequestDescriptor =
    $convert.base64Decode(
        'ChtVbmJsb2NrUmVtb3RlQWNjb3VudFJlcXVlc3QSGwoJYWN0b3JfdXJsGAEgASgJUghhY3Rvcl'
        'VybA==');

@$core.Deprecated('Use unblockRemoteAccountResponseDescriptor instead')
const UnblockRemoteAccountResponse$json = {
  '1': 'UnblockRemoteAccountResponse',
};

/// Descriptor for `UnblockRemoteAccountResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unblockRemoteAccountResponseDescriptor =
    $convert.base64Decode('ChxVbmJsb2NrUmVtb3RlQWNjb3VudFJlc3BvbnNl');

@$core.Deprecated('Use hideRemoteServerRequestDescriptor instead')
const HideRemoteServerRequest$json = {
  '1': 'HideRemoteServerRequest',
  '2': [
    {'1': 'host', '3': 1, '4': 1, '5': 9, '10': 'host'},
  ],
};

/// Descriptor for `HideRemoteServerRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hideRemoteServerRequestDescriptor =
    $convert.base64Decode(
        'ChdIaWRlUmVtb3RlU2VydmVyUmVxdWVzdBISCgRob3N0GAEgASgJUgRob3N0');

@$core.Deprecated('Use hideRemoteServerResponseDescriptor instead')
const HideRemoteServerResponse$json = {
  '1': 'HideRemoteServerResponse',
};

/// Descriptor for `HideRemoteServerResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hideRemoteServerResponseDescriptor =
    $convert.base64Decode('ChhIaWRlUmVtb3RlU2VydmVyUmVzcG9uc2U=');

@$core.Deprecated('Use unhideRemoteServerRequestDescriptor instead')
const UnhideRemoteServerRequest$json = {
  '1': 'UnhideRemoteServerRequest',
  '2': [
    {'1': 'host', '3': 1, '4': 1, '5': 9, '10': 'host'},
  ],
};

/// Descriptor for `UnhideRemoteServerRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unhideRemoteServerRequestDescriptor =
    $convert.base64Decode(
        'ChlVbmhpZGVSZW1vdGVTZXJ2ZXJSZXF1ZXN0EhIKBGhvc3QYASABKAlSBGhvc3Q=');

@$core.Deprecated('Use unhideRemoteServerResponseDescriptor instead')
const UnhideRemoteServerResponse$json = {
  '1': 'UnhideRemoteServerResponse',
};

/// Descriptor for `UnhideRemoteServerResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unhideRemoteServerResponseDescriptor =
    $convert.base64Decode('ChpVbmhpZGVSZW1vdGVTZXJ2ZXJSZXNwb25zZQ==');

@$core.Deprecated('Use listHiddenRemoteServersRequestDescriptor instead')
const ListHiddenRemoteServersRequest$json = {
  '1': 'ListHiddenRemoteServersRequest',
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

/// Descriptor for `ListHiddenRemoteServersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHiddenRemoteServersRequestDescriptor =
    $convert.base64Decode(
        'Ch5MaXN0SGlkZGVuUmVtb3RlU2VydmVyc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS'
        '5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listHiddenRemoteServersResponseDescriptor instead')
const ListHiddenRemoteServersResponse$json = {
  '1': 'ListHiddenRemoteServersResponse',
  '2': [
    {'1': 'hosts', '3': 1, '4': 3, '5': 9, '10': 'hosts'},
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

/// Descriptor for `ListHiddenRemoteServersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHiddenRemoteServersResponseDescriptor =
    $convert.base64Decode(
        'Ch9MaXN0SGlkZGVuUmVtb3RlU2VydmVyc1Jlc3BvbnNlEhQKBWhvc3RzGAEgAygJUgVob3N0cx'
        'IuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use instanceDescriptor instead')
const Instance$json = {
  '1': 'Instance',
  '2': [
    {'1': 'host', '3': 1, '4': 1, '5': 9, '10': 'host'},
    {
      '1': 'policy',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.federation.v1.InstancePolicy',
      '10': 'policy'
    },
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
    {
      '1': 'first_seen_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'firstSeenAt'
    },
    {
      '1': 'last_seen_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastSeenAt'
    },
    {
      '1': 'policy_changed_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'policyChangedAt'
    },
    {'1': 'account_count', '3': 7, '4': 1, '5': 3, '10': 'accountCount'},
    {'1': 'follower_count', '3': 8, '4': 1, '5': 3, '10': 'followerCount'},
    {'1': 'following_count', '3': 9, '4': 1, '5': 3, '10': 'followingCount'},
    {
      '1': 'interaction_count',
      '3': 10,
      '4': 1,
      '5': 3,
      '10': 'interactionCount'
    },
  ],
};

/// Descriptor for `Instance`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List instanceDescriptor = $convert.base64Decode(
    'CghJbnN0YW5jZRISCgRob3N0GAEgASgJUgRob3N0EjwKBnBvbGljeRgCIAEoDjIkLnRva3VseS'
    '5mZWRlcmF0aW9uLnYxLkluc3RhbmNlUG9saWN5UgZwb2xpY3kSFgoGcmVhc29uGAMgASgJUgZy'
    'ZWFzb24SPgoNZmlyc3Rfc2Vlbl9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbX'
    'BSC2ZpcnN0U2VlbkF0EjwKDGxhc3Rfc2Vlbl9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5U'
    'aW1lc3RhbXBSCmxhc3RTZWVuQXQSRgoRcG9saWN5X2NoYW5nZWRfYXQYBiABKAsyGi5nb29nbG'
    'UucHJvdG9idWYuVGltZXN0YW1wUg9wb2xpY3lDaGFuZ2VkQXQSIwoNYWNjb3VudF9jb3VudBgH'
    'IAEoA1IMYWNjb3VudENvdW50EiUKDmZvbGxvd2VyX2NvdW50GAggASgDUg1mb2xsb3dlckNvdW'
    '50EicKD2ZvbGxvd2luZ19jb3VudBgJIAEoA1IOZm9sbG93aW5nQ291bnQSKwoRaW50ZXJhY3Rp'
    'b25fY291bnQYCiABKANSEGludGVyYWN0aW9uQ291bnQ=');

@$core.Deprecated('Use listInstancesRequestDescriptor instead')
const ListInstancesRequest$json = {
  '1': 'ListInstancesRequest',
  '2': [
    {
      '1': 'policy',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.federation.v1.InstancePolicy',
      '9': 0,
      '10': 'policy',
      '17': true
    },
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
  '8': [
    {'1': '_policy'},
  ],
};

/// Descriptor for `ListInstancesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInstancesRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0SW5zdGFuY2VzUmVxdWVzdBJBCgZwb2xpY3kYASABKA4yJC50b2t1bHkuZmVkZXJhdG'
    'lvbi52MS5JbnN0YW5jZVBvbGljeUgAUgZwb2xpY3mIAQESFAoFcXVlcnkYAiABKAlSBXF1ZXJ5'
    'EjEKBHBhZ2UYAyABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdlQgkKB1'
    '9wb2xpY3k=');

@$core.Deprecated('Use listInstancesResponseDescriptor instead')
const ListInstancesResponse$json = {
  '1': 'ListInstancesResponse',
  '2': [
    {
      '1': 'instances',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.federation.v1.Instance',
      '10': 'instances'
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

/// Descriptor for `ListInstancesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInstancesResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0SW5zdGFuY2VzUmVzcG9uc2USPAoJaW5zdGFuY2VzGAEgAygLMh4udG9rdWx5LmZlZG'
    'VyYXRpb24udjEuSW5zdGFuY2VSCWluc3RhbmNlcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNv'
    'bW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use setInstancePolicyRequestDescriptor instead')
const SetInstancePolicyRequest$json = {
  '1': 'SetInstancePolicyRequest',
  '2': [
    {'1': 'host', '3': 1, '4': 1, '5': 9, '10': 'host'},
    {
      '1': 'policy',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.federation.v1.InstancePolicy',
      '10': 'policy'
    },
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `SetInstancePolicyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setInstancePolicyRequestDescriptor = $convert.base64Decode(
    'ChhTZXRJbnN0YW5jZVBvbGljeVJlcXVlc3QSEgoEaG9zdBgBIAEoCVIEaG9zdBI8CgZwb2xpY3'
    'kYAiABKA4yJC50b2t1bHkuZmVkZXJhdGlvbi52MS5JbnN0YW5jZVBvbGljeVIGcG9saWN5EhYK'
    'BnJlYXNvbhgDIAEoCVIGcmVhc29u');

@$core.Deprecated('Use setInstancePolicyResponseDescriptor instead')
const SetInstancePolicyResponse$json = {
  '1': 'SetInstancePolicyResponse',
};

/// Descriptor for `SetInstancePolicyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setInstancePolicyResponseDescriptor =
    $convert.base64Decode('ChlTZXRJbnN0YW5jZVBvbGljeVJlc3BvbnNl');

@$core.Deprecated('Use instanceActionDescriptor instead')
const InstanceAction$json = {
  '1': 'InstanceAction',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'host', '3': 2, '4': 1, '5': 9, '10': 'host'},
    {
      '1': 'policy_before',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.federation.v1.InstancePolicy',
      '10': 'policyBefore'
    },
    {
      '1': 'policy_after',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.federation.v1.InstancePolicy',
      '10': 'policyAfter'
    },
    {'1': 'reason', '3': 5, '4': 1, '5': 9, '10': 'reason'},
    {
      '1': 'staff',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'staff'
    },
    {
      '1': 'created_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `InstanceAction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List instanceActionDescriptor = $convert.base64Decode(
    'Cg5JbnN0YW5jZUFjdGlvbhIOCgJpZBgBIAEoCVICaWQSEgoEaG9zdBgCIAEoCVIEaG9zdBJJCg'
    '1wb2xpY3lfYmVmb3JlGAMgASgOMiQudG9rdWx5LmZlZGVyYXRpb24udjEuSW5zdGFuY2VQb2xp'
    'Y3lSDHBvbGljeUJlZm9yZRJHCgxwb2xpY3lfYWZ0ZXIYBCABKA4yJC50b2t1bHkuZmVkZXJhdG'
    'lvbi52MS5JbnN0YW5jZVBvbGljeVILcG9saWN5QWZ0ZXISFgoGcmVhc29uGAUgASgJUgZyZWFz'
    'b24SMwoFc3RhZmYYBiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgVzdGFmZh'
    'I5CgpjcmVhdGVkX2F0GAcgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRl'
    'ZEF0');

@$core.Deprecated('Use listInstanceActionsRequestDescriptor instead')
const ListInstanceActionsRequest$json = {
  '1': 'ListInstanceActionsRequest',
  '2': [
    {'1': 'host', '3': 1, '4': 1, '5': 9, '10': 'host'},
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

/// Descriptor for `ListInstanceActionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInstanceActionsRequestDescriptor =
    $convert.base64Decode(
        'ChpMaXN0SW5zdGFuY2VBY3Rpb25zUmVxdWVzdBISCgRob3N0GAEgASgJUgRob3N0EjEKBHBhZ2'
        'UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listInstanceActionsResponseDescriptor instead')
const ListInstanceActionsResponse$json = {
  '1': 'ListInstanceActionsResponse',
  '2': [
    {
      '1': 'actions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.federation.v1.InstanceAction',
      '10': 'actions'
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

/// Descriptor for `ListInstanceActionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInstanceActionsResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0SW5zdGFuY2VBY3Rpb25zUmVzcG9uc2USPgoHYWN0aW9ucxgBIAMoCzIkLnRva3VseS'
        '5mZWRlcmF0aW9uLnYxLkluc3RhbmNlQWN0aW9uUgdhY3Rpb25zEi4KBHBhZ2UYAiABKAsyGi50'
        'b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

const $core.Map<$core.String, $core.dynamic> FederationServiceBase$json = {
  '1': 'FederationService',
  '2': [
    {
      '1': 'GetFederationSettings',
      '2': '.tokuly.federation.v1.GetFederationSettingsRequest',
      '3': '.tokuly.federation.v1.GetFederationSettingsResponse'
    },
    {
      '1': 'UpdateFederationSettings',
      '2': '.tokuly.federation.v1.UpdateFederationSettingsRequest',
      '3': '.tokuly.federation.v1.UpdateFederationSettingsResponse'
    },
    {
      '1': 'RotateFederationKey',
      '2': '.tokuly.federation.v1.RotateFederationKeyRequest',
      '3': '.tokuly.federation.v1.RotateFederationKeyResponse'
    },
    {
      '1': 'ListRemoteFollowers',
      '2': '.tokuly.federation.v1.ListRemoteFollowersRequest',
      '3': '.tokuly.federation.v1.ListRemoteFollowersResponse'
    },
    {
      '1': 'RemoveRemoteFollower',
      '2': '.tokuly.federation.v1.RemoveRemoteFollowerRequest',
      '3': '.tokuly.federation.v1.RemoveRemoteFollowerResponse'
    },
    {
      '1': 'LookUpRemoteAccount',
      '2': '.tokuly.federation.v1.LookUpRemoteAccountRequest',
      '3': '.tokuly.federation.v1.LookUpRemoteAccountResponse'
    },
    {
      '1': 'FollowRemoteAccount',
      '2': '.tokuly.federation.v1.FollowRemoteAccountRequest',
      '3': '.tokuly.federation.v1.FollowRemoteAccountResponse'
    },
    {
      '1': 'UnfollowRemoteAccount',
      '2': '.tokuly.federation.v1.UnfollowRemoteAccountRequest',
      '3': '.tokuly.federation.v1.UnfollowRemoteAccountResponse'
    },
    {
      '1': 'ListRemoteFollowing',
      '2': '.tokuly.federation.v1.ListRemoteFollowingRequest',
      '3': '.tokuly.federation.v1.ListRemoteFollowingResponse'
    },
    {
      '1': 'BlockRemoteAccount',
      '2': '.tokuly.federation.v1.BlockRemoteAccountRequest',
      '3': '.tokuly.federation.v1.BlockRemoteAccountResponse'
    },
    {
      '1': 'UnblockRemoteAccount',
      '2': '.tokuly.federation.v1.UnblockRemoteAccountRequest',
      '3': '.tokuly.federation.v1.UnblockRemoteAccountResponse'
    },
    {
      '1': 'HideRemoteServer',
      '2': '.tokuly.federation.v1.HideRemoteServerRequest',
      '3': '.tokuly.federation.v1.HideRemoteServerResponse'
    },
    {
      '1': 'UnhideRemoteServer',
      '2': '.tokuly.federation.v1.UnhideRemoteServerRequest',
      '3': '.tokuly.federation.v1.UnhideRemoteServerResponse'
    },
    {
      '1': 'ListHiddenRemoteServers',
      '2': '.tokuly.federation.v1.ListHiddenRemoteServersRequest',
      '3': '.tokuly.federation.v1.ListHiddenRemoteServersResponse'
    },
  ],
};

@$core.Deprecated('Use federationServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    FederationServiceBase$messageJson = {
  '.tokuly.federation.v1.GetFederationSettingsRequest':
      GetFederationSettingsRequest$json,
  '.tokuly.federation.v1.GetFederationSettingsResponse':
      GetFederationSettingsResponse$json,
  '.tokuly.federation.v1.FederationSettings': FederationSettings$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.federation.v1.UpdateFederationSettingsRequest':
      UpdateFederationSettingsRequest$json,
  '.tokuly.federation.v1.UpdateFederationSettingsResponse':
      UpdateFederationSettingsResponse$json,
  '.tokuly.federation.v1.RotateFederationKeyRequest':
      RotateFederationKeyRequest$json,
  '.tokuly.federation.v1.RotateFederationKeyResponse':
      RotateFederationKeyResponse$json,
  '.tokuly.federation.v1.ListRemoteFollowersRequest':
      ListRemoteFollowersRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.federation.v1.ListRemoteFollowersResponse':
      ListRemoteFollowersResponse$json,
  '.tokuly.federation.v1.RemoteFollower': RemoteFollower$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.federation.v1.RemoveRemoteFollowerRequest':
      RemoveRemoteFollowerRequest$json,
  '.tokuly.federation.v1.RemoveRemoteFollowerResponse':
      RemoveRemoteFollowerResponse$json,
  '.tokuly.federation.v1.LookUpRemoteAccountRequest':
      LookUpRemoteAccountRequest$json,
  '.tokuly.federation.v1.LookUpRemoteAccountResponse':
      LookUpRemoteAccountResponse$json,
  '.tokuly.federation.v1.RemoteAccount': RemoteAccount$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.federation.v1.RemoteProfileField': RemoteProfileField$json,
  '.tokuly.federation.v1.RemoteEmoji': RemoteEmoji$json,
  '.tokuly.federation.v1.FollowRemoteAccountRequest':
      FollowRemoteAccountRequest$json,
  '.tokuly.federation.v1.FollowRemoteAccountResponse':
      FollowRemoteAccountResponse$json,
  '.tokuly.federation.v1.UnfollowRemoteAccountRequest':
      UnfollowRemoteAccountRequest$json,
  '.tokuly.federation.v1.UnfollowRemoteAccountResponse':
      UnfollowRemoteAccountResponse$json,
  '.tokuly.federation.v1.ListRemoteFollowingRequest':
      ListRemoteFollowingRequest$json,
  '.tokuly.federation.v1.ListRemoteFollowingResponse':
      ListRemoteFollowingResponse$json,
  '.tokuly.federation.v1.BlockRemoteAccountRequest':
      BlockRemoteAccountRequest$json,
  '.tokuly.federation.v1.BlockRemoteAccountResponse':
      BlockRemoteAccountResponse$json,
  '.tokuly.federation.v1.UnblockRemoteAccountRequest':
      UnblockRemoteAccountRequest$json,
  '.tokuly.federation.v1.UnblockRemoteAccountResponse':
      UnblockRemoteAccountResponse$json,
  '.tokuly.federation.v1.HideRemoteServerRequest': HideRemoteServerRequest$json,
  '.tokuly.federation.v1.HideRemoteServerResponse':
      HideRemoteServerResponse$json,
  '.tokuly.federation.v1.UnhideRemoteServerRequest':
      UnhideRemoteServerRequest$json,
  '.tokuly.federation.v1.UnhideRemoteServerResponse':
      UnhideRemoteServerResponse$json,
  '.tokuly.federation.v1.ListHiddenRemoteServersRequest':
      ListHiddenRemoteServersRequest$json,
  '.tokuly.federation.v1.ListHiddenRemoteServersResponse':
      ListHiddenRemoteServersResponse$json,
};

/// Descriptor for `FederationService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List federationServiceDescriptor = $convert.base64Decode(
    'ChFGZWRlcmF0aW9uU2VydmljZRKAAQoVR2V0RmVkZXJhdGlvblNldHRpbmdzEjIudG9rdWx5Lm'
    'ZlZGVyYXRpb24udjEuR2V0RmVkZXJhdGlvblNldHRpbmdzUmVxdWVzdBozLnRva3VseS5mZWRl'
    'cmF0aW9uLnYxLkdldEZlZGVyYXRpb25TZXR0aW5nc1Jlc3BvbnNlEokBChhVcGRhdGVGZWRlcm'
    'F0aW9uU2V0dGluZ3MSNS50b2t1bHkuZmVkZXJhdGlvbi52MS5VcGRhdGVGZWRlcmF0aW9uU2V0'
    'dGluZ3NSZXF1ZXN0GjYudG9rdWx5LmZlZGVyYXRpb24udjEuVXBkYXRlRmVkZXJhdGlvblNldH'
    'RpbmdzUmVzcG9uc2USegoTUm90YXRlRmVkZXJhdGlvbktleRIwLnRva3VseS5mZWRlcmF0aW9u'
    'LnYxLlJvdGF0ZUZlZGVyYXRpb25LZXlSZXF1ZXN0GjEudG9rdWx5LmZlZGVyYXRpb24udjEuUm'
    '90YXRlRmVkZXJhdGlvbktleVJlc3BvbnNlEnoKE0xpc3RSZW1vdGVGb2xsb3dlcnMSMC50b2t1'
    'bHkuZmVkZXJhdGlvbi52MS5MaXN0UmVtb3RlRm9sbG93ZXJzUmVxdWVzdBoxLnRva3VseS5mZW'
    'RlcmF0aW9uLnYxLkxpc3RSZW1vdGVGb2xsb3dlcnNSZXNwb25zZRJ9ChRSZW1vdmVSZW1vdGVG'
    'b2xsb3dlchIxLnRva3VseS5mZWRlcmF0aW9uLnYxLlJlbW92ZVJlbW90ZUZvbGxvd2VyUmVxdW'
    'VzdBoyLnRva3VseS5mZWRlcmF0aW9uLnYxLlJlbW92ZVJlbW90ZUZvbGxvd2VyUmVzcG9uc2US'
    'egoTTG9va1VwUmVtb3RlQWNjb3VudBIwLnRva3VseS5mZWRlcmF0aW9uLnYxLkxvb2tVcFJlbW'
    '90ZUFjY291bnRSZXF1ZXN0GjEudG9rdWx5LmZlZGVyYXRpb24udjEuTG9va1VwUmVtb3RlQWNj'
    'b3VudFJlc3BvbnNlEnoKE0ZvbGxvd1JlbW90ZUFjY291bnQSMC50b2t1bHkuZmVkZXJhdGlvbi'
    '52MS5Gb2xsb3dSZW1vdGVBY2NvdW50UmVxdWVzdBoxLnRva3VseS5mZWRlcmF0aW9uLnYxLkZv'
    'bGxvd1JlbW90ZUFjY291bnRSZXNwb25zZRKAAQoVVW5mb2xsb3dSZW1vdGVBY2NvdW50EjIudG'
    '9rdWx5LmZlZGVyYXRpb24udjEuVW5mb2xsb3dSZW1vdGVBY2NvdW50UmVxdWVzdBozLnRva3Vs'
    'eS5mZWRlcmF0aW9uLnYxLlVuZm9sbG93UmVtb3RlQWNjb3VudFJlc3BvbnNlEnoKE0xpc3RSZW'
    '1vdGVGb2xsb3dpbmcSMC50b2t1bHkuZmVkZXJhdGlvbi52MS5MaXN0UmVtb3RlRm9sbG93aW5n'
    'UmVxdWVzdBoxLnRva3VseS5mZWRlcmF0aW9uLnYxLkxpc3RSZW1vdGVGb2xsb3dpbmdSZXNwb2'
    '5zZRJ3ChJCbG9ja1JlbW90ZUFjY291bnQSLy50b2t1bHkuZmVkZXJhdGlvbi52MS5CbG9ja1Jl'
    'bW90ZUFjY291bnRSZXF1ZXN0GjAudG9rdWx5LmZlZGVyYXRpb24udjEuQmxvY2tSZW1vdGVBY2'
    'NvdW50UmVzcG9uc2USfQoUVW5ibG9ja1JlbW90ZUFjY291bnQSMS50b2t1bHkuZmVkZXJhdGlv'
    'bi52MS5VbmJsb2NrUmVtb3RlQWNjb3VudFJlcXVlc3QaMi50b2t1bHkuZmVkZXJhdGlvbi52MS'
    '5VbmJsb2NrUmVtb3RlQWNjb3VudFJlc3BvbnNlEnEKEEhpZGVSZW1vdGVTZXJ2ZXISLS50b2t1'
    'bHkuZmVkZXJhdGlvbi52MS5IaWRlUmVtb3RlU2VydmVyUmVxdWVzdBouLnRva3VseS5mZWRlcm'
    'F0aW9uLnYxLkhpZGVSZW1vdGVTZXJ2ZXJSZXNwb25zZRJ3ChJVbmhpZGVSZW1vdGVTZXJ2ZXIS'
    'Ly50b2t1bHkuZmVkZXJhdGlvbi52MS5VbmhpZGVSZW1vdGVTZXJ2ZXJSZXF1ZXN0GjAudG9rdW'
    'x5LmZlZGVyYXRpb24udjEuVW5oaWRlUmVtb3RlU2VydmVyUmVzcG9uc2UShgEKF0xpc3RIaWRk'
    'ZW5SZW1vdGVTZXJ2ZXJzEjQudG9rdWx5LmZlZGVyYXRpb24udjEuTGlzdEhpZGRlblJlbW90ZV'
    'NlcnZlcnNSZXF1ZXN0GjUudG9rdWx5LmZlZGVyYXRpb24udjEuTGlzdEhpZGRlblJlbW90ZVNl'
    'cnZlcnNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> FederationAdminServiceBase$json = {
  '1': 'FederationAdminService',
  '2': [
    {
      '1': 'ListInstances',
      '2': '.tokuly.federation.v1.ListInstancesRequest',
      '3': '.tokuly.federation.v1.ListInstancesResponse'
    },
    {
      '1': 'SetInstancePolicy',
      '2': '.tokuly.federation.v1.SetInstancePolicyRequest',
      '3': '.tokuly.federation.v1.SetInstancePolicyResponse'
    },
    {
      '1': 'ListInstanceActions',
      '2': '.tokuly.federation.v1.ListInstanceActionsRequest',
      '3': '.tokuly.federation.v1.ListInstanceActionsResponse'
    },
  ],
};

@$core.Deprecated('Use federationAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    FederationAdminServiceBase$messageJson = {
  '.tokuly.federation.v1.ListInstancesRequest': ListInstancesRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.federation.v1.ListInstancesResponse': ListInstancesResponse$json,
  '.tokuly.federation.v1.Instance': Instance$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.federation.v1.SetInstancePolicyRequest':
      SetInstancePolicyRequest$json,
  '.tokuly.federation.v1.SetInstancePolicyResponse':
      SetInstancePolicyResponse$json,
  '.tokuly.federation.v1.ListInstanceActionsRequest':
      ListInstanceActionsRequest$json,
  '.tokuly.federation.v1.ListInstanceActionsResponse':
      ListInstanceActionsResponse$json,
  '.tokuly.federation.v1.InstanceAction': InstanceAction$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
};

/// Descriptor for `FederationAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List federationAdminServiceDescriptor = $convert.base64Decode(
    'ChZGZWRlcmF0aW9uQWRtaW5TZXJ2aWNlEmgKDUxpc3RJbnN0YW5jZXMSKi50b2t1bHkuZmVkZX'
    'JhdGlvbi52MS5MaXN0SW5zdGFuY2VzUmVxdWVzdBorLnRva3VseS5mZWRlcmF0aW9uLnYxLkxp'
    'c3RJbnN0YW5jZXNSZXNwb25zZRJ0ChFTZXRJbnN0YW5jZVBvbGljeRIuLnRva3VseS5mZWRlcm'
    'F0aW9uLnYxLlNldEluc3RhbmNlUG9saWN5UmVxdWVzdBovLnRva3VseS5mZWRlcmF0aW9uLnYx'
    'LlNldEluc3RhbmNlUG9saWN5UmVzcG9uc2USegoTTGlzdEluc3RhbmNlQWN0aW9ucxIwLnRva3'
    'VseS5mZWRlcmF0aW9uLnYxLkxpc3RJbnN0YW5jZUFjdGlvbnNSZXF1ZXN0GjEudG9rdWx5LmZl'
    'ZGVyYXRpb24udjEuTGlzdEluc3RhbmNlQWN0aW9uc1Jlc3BvbnNl');
