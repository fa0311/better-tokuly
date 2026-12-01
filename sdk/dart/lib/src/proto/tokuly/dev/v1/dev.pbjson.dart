// This is a generated file - do not edit.
//
// Generated from tokuly/dev/v1/dev.proto.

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

@$core.Deprecated('Use tokenExpiryDescriptor instead')
const TokenExpiry$json = {
  '1': 'TokenExpiry',
  '2': [
    {'1': 'TOKEN_EXPIRY_UNSPECIFIED', '2': 0},
    {'1': 'TOKEN_EXPIRY_7_DAYS', '2': 1},
    {'1': 'TOKEN_EXPIRY_30_DAYS', '2': 2},
    {'1': 'TOKEN_EXPIRY_90_DAYS', '2': 3},
    {'1': 'TOKEN_EXPIRY_1_YEAR', '2': 4},
    {'1': 'TOKEN_EXPIRY_NEVER', '2': 5},
  ],
};

/// Descriptor for `TokenExpiry`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List tokenExpiryDescriptor = $convert.base64Decode(
    'CgtUb2tlbkV4cGlyeRIcChhUT0tFTl9FWFBJUllfVU5TUEVDSUZJRUQQABIXChNUT0tFTl9FWF'
    'BJUllfN19EQVlTEAESGAoUVE9LRU5fRVhQSVJZXzMwX0RBWVMQAhIYChRUT0tFTl9FWFBJUllf'
    'OTBfREFZUxADEhcKE1RPS0VOX0VYUElSWV8xX1lFQVIQBBIWChJUT0tFTl9FWFBJUllfTkVWRV'
    'IQBQ==');

@$core.Deprecated('Use credentialKindDescriptor instead')
const CredentialKind$json = {
  '1': 'CredentialKind',
  '2': [
    {'1': 'CREDENTIAL_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CREDENTIAL_KIND_SESSION', '2': 1},
    {'1': 'CREDENTIAL_KIND_PERSONAL_TOKEN', '2': 2},
    {'1': 'CREDENTIAL_KIND_APP', '2': 3},
    {'1': 'CREDENTIAL_KIND_BOT', '2': 4},
  ],
};

/// Descriptor for `CredentialKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List credentialKindDescriptor = $convert.base64Decode(
    'Cg5DcmVkZW50aWFsS2luZBIfChtDUkVERU5USUFMX0tJTkRfVU5TUEVDSUZJRUQQABIbChdDUk'
    'VERU5USUFMX0tJTkRfU0VTU0lPThABEiIKHkNSRURFTlRJQUxfS0lORF9QRVJTT05BTF9UT0tF'
    'ThACEhcKE0NSRURFTlRJQUxfS0lORF9BUFAQAxIXChNDUkVERU5USUFMX0tJTkRfQk9UEAQ=');

@$core.Deprecated('Use appClientTypeDescriptor instead')
const AppClientType$json = {
  '1': 'AppClientType',
  '2': [
    {'1': 'APP_CLIENT_TYPE_UNSPECIFIED', '2': 0},
    {'1': 'APP_CLIENT_TYPE_CONFIDENTIAL', '2': 1},
    {'1': 'APP_CLIENT_TYPE_PUBLIC', '2': 2},
  ],
};

/// Descriptor for `AppClientType`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List appClientTypeDescriptor = $convert.base64Decode(
    'Cg1BcHBDbGllbnRUeXBlEh8KG0FQUF9DTElFTlRfVFlQRV9VTlNQRUNJRklFRBAAEiAKHEFQUF'
    '9DTElFTlRfVFlQRV9DT05GSURFTlRJQUwQARIaChZBUFBfQ0xJRU5UX1RZUEVfUFVCTElDEAI=');

@$core.Deprecated('Use appStatusDescriptor instead')
const AppStatus$json = {
  '1': 'AppStatus',
  '2': [
    {'1': 'APP_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'APP_STATUS_ACTIVE', '2': 1},
    {'1': 'APP_STATUS_DISABLED', '2': 2},
  ],
};

/// Descriptor for `AppStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List appStatusDescriptor = $convert.base64Decode(
    'CglBcHBTdGF0dXMSGgoWQVBQX1NUQVRVU19VTlNQRUNJRklFRBAAEhUKEUFQUF9TVEFUVVNfQU'
    'NUSVZFEAESFwoTQVBQX1NUQVRVU19ESVNBQkxFRBAC');

@$core.Deprecated('Use webhookStatusDescriptor instead')
const WebhookStatus$json = {
  '1': 'WebhookStatus',
  '2': [
    {'1': 'WEBHOOK_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'WEBHOOK_STATUS_ACTIVE', '2': 1},
    {'1': 'WEBHOOK_STATUS_PAUSED', '2': 2},
    {'1': 'WEBHOOK_STATUS_DISABLED', '2': 3},
  ],
};

/// Descriptor for `WebhookStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List webhookStatusDescriptor = $convert.base64Decode(
    'Cg1XZWJob29rU3RhdHVzEh4KGldFQkhPT0tfU1RBVFVTX1VOU1BFQ0lGSUVEEAASGQoVV0VCSE'
    '9PS19TVEFUVVNfQUNUSVZFEAESGQoVV0VCSE9PS19TVEFUVVNfUEFVU0VEEAISGwoXV0VCSE9P'
    'S19TVEFUVVNfRElTQUJMRUQQAw==');

@$core.Deprecated('Use deliveryStatusDescriptor instead')
const DeliveryStatus$json = {
  '1': 'DeliveryStatus',
  '2': [
    {'1': 'DELIVERY_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'DELIVERY_STATUS_PENDING', '2': 1},
    {'1': 'DELIVERY_STATUS_SUCCEEDED', '2': 2},
    {'1': 'DELIVERY_STATUS_RETRYING', '2': 3},
    {'1': 'DELIVERY_STATUS_FAILED', '2': 4},
  ],
};

/// Descriptor for `DeliveryStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List deliveryStatusDescriptor = $convert.base64Decode(
    'Cg5EZWxpdmVyeVN0YXR1cxIfChtERUxJVkVSWV9TVEFUVVNfVU5TUEVDSUZJRUQQABIbChdERU'
    'xJVkVSWV9TVEFUVVNfUEVORElORxABEh0KGURFTElWRVJZX1NUQVRVU19TVUNDRUVERUQQAhIc'
    'ChhERUxJVkVSWV9TVEFUVVNfUkVUUllJTkcQAxIaChZERUxJVkVSWV9TVEFUVVNfRkFJTEVEEA'
    'Q=');

@$core.Deprecated('Use apiAccessDescriptor instead')
const ApiAccess$json = {
  '1': 'ApiAccess',
  '2': [
    {'1': 'API_ACCESS_UNSPECIFIED', '2': 0},
    {'1': 'API_ACCESS_SCOPE', '2': 1},
    {'1': 'API_ACCESS_ANY_TOKEN', '2': 2},
    {'1': 'API_ACCESS_SESSION_ONLY', '2': 3},
  ],
};

/// Descriptor for `ApiAccess`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List apiAccessDescriptor = $convert.base64Decode(
    'CglBcGlBY2Nlc3MSGgoWQVBJX0FDQ0VTU19VTlNQRUNJRklFRBAAEhQKEEFQSV9BQ0NFU1NfU0'
    'NPUEUQARIYChRBUElfQUNDRVNTX0FOWV9UT0tFThACEhsKF0FQSV9BQ0NFU1NfU0VTU0lPTl9P'
    'TkxZEAM=');

@$core.Deprecated('Use miniAppReviewStateDescriptor instead')
const MiniAppReviewState$json = {
  '1': 'MiniAppReviewState',
  '2': [
    {'1': 'MINI_APP_REVIEW_STATE_UNSPECIFIED', '2': 0},
    {'1': 'MINI_APP_REVIEW_STATE_DRAFT', '2': 1},
    {'1': 'MINI_APP_REVIEW_STATE_IN_REVIEW', '2': 2},
    {'1': 'MINI_APP_REVIEW_STATE_APPROVED', '2': 3},
    {'1': 'MINI_APP_REVIEW_STATE_REJECTED', '2': 4},
  ],
};

/// Descriptor for `MiniAppReviewState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List miniAppReviewStateDescriptor = $convert.base64Decode(
    'ChJNaW5pQXBwUmV2aWV3U3RhdGUSJQohTUlOSV9BUFBfUkVWSUVXX1NUQVRFX1VOU1BFQ0lGSU'
    'VEEAASHwobTUlOSV9BUFBfUkVWSUVXX1NUQVRFX0RSQUZUEAESIwofTUlOSV9BUFBfUkVWSUVX'
    'X1NUQVRFX0lOX1JFVklFVxACEiIKHk1JTklfQVBQX1JFVklFV19TVEFURV9BUFBST1ZFRBADEi'
    'IKHk1JTklfQVBQX1JFVklFV19TVEFURV9SRUpFQ1RFRBAE');

@$core.Deprecated('Use scopeInfoDescriptor instead')
const ScopeInfo$json = {
  '1': 'ScopeInfo',
  '2': [
    {'1': 'scope', '3': 1, '4': 1, '5': 9, '10': 'scope'},
    {'1': 'domain', '3': 2, '4': 1, '5': 9, '10': 'domain'},
    {'1': 'write', '3': 3, '4': 1, '5': 8, '10': 'write'},
    {
      '1': 'description',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'description'
    },
    {'1': 'sensitive', '3': 5, '4': 1, '5': 8, '10': 'sensitive'},
  ],
};

/// Descriptor for `ScopeInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List scopeInfoDescriptor = $convert.base64Decode(
    'CglTY29wZUluZm8SFAoFc2NvcGUYASABKAlSBXNjb3BlEhYKBmRvbWFpbhgCIAEoCVIGZG9tYW'
    'luEhQKBXdyaXRlGAMgASgIUgV3cml0ZRJBCgtkZXNjcmlwdGlvbhgEIAEoCzIfLnRva3VseS5j'
    'b21tb24udjEuTG9jYWxpemVkVGV4dFILZGVzY3JpcHRpb24SHAoJc2Vuc2l0aXZlGAUgASgIUg'
    'lzZW5zaXRpdmU=');

@$core.Deprecated('Use listScopesRequestDescriptor instead')
const ListScopesRequest$json = {
  '1': 'ListScopesRequest',
};

/// Descriptor for `ListScopesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listScopesRequestDescriptor =
    $convert.base64Decode('ChFMaXN0U2NvcGVzUmVxdWVzdA==');

@$core.Deprecated('Use listScopesResponseDescriptor instead')
const ListScopesResponse$json = {
  '1': 'ListScopesResponse',
  '2': [
    {
      '1': 'scopes',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.ScopeInfo',
      '10': 'scopes'
    },
  ],
};

/// Descriptor for `ListScopesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listScopesResponseDescriptor = $convert.base64Decode(
    'ChJMaXN0U2NvcGVzUmVzcG9uc2USMAoGc2NvcGVzGAEgAygLMhgudG9rdWx5LmRldi52MS5TY2'
    '9wZUluZm9SBnNjb3Blcw==');

@$core.Deprecated('Use accessTokenDescriptor instead')
const AccessToken$json = {
  '1': 'AccessToken',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'scopes', '3': 3, '4': 3, '5': 9, '10': 'scopes'},
    {'1': 'hint', '3': 4, '4': 1, '5': 9, '10': 'hint'},
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'expires_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {
      '1': 'last_used_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastUsedAt'
    },
    {'1': 'last_used_ip', '3': 8, '4': 1, '5': 9, '10': 'lastUsedIp'},
    {'1': 'expired', '3': 9, '4': 1, '5': 8, '10': 'expired'},
  ],
};

/// Descriptor for `AccessToken`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List accessTokenDescriptor = $convert.base64Decode(
    'CgtBY2Nlc3NUb2tlbhIOCgJpZBgBIAEoCVICaWQSEgoEbmFtZRgCIAEoCVIEbmFtZRIWCgZzY2'
    '9wZXMYAyADKAlSBnNjb3BlcxISCgRoaW50GAQgASgJUgRoaW50EjkKCmNyZWF0ZWRfYXQYBSAB'
    'KAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSOQoKZXhwaXJlc19hdB'
    'gGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdBI8CgxsYXN0X3Vz'
    'ZWRfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpsYXN0VXNlZEF0EiAKDG'
    'xhc3RfdXNlZF9pcBgIIAEoCVIKbGFzdFVzZWRJcBIYCgdleHBpcmVkGAkgASgIUgdleHBpcmVk');

@$core.Deprecated('Use createTokenRequestDescriptor instead')
const CreateTokenRequest$json = {
  '1': 'CreateTokenRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'scopes', '3': 2, '4': 3, '5': 9, '10': 'scopes'},
    {
      '1': 'expiry',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.TokenExpiry',
      '10': 'expiry'
    },
  ],
};

/// Descriptor for `CreateTokenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createTokenRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVUb2tlblJlcXVlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZRIWCgZzY29wZXMYAiADKA'
    'lSBnNjb3BlcxIyCgZleHBpcnkYAyABKA4yGi50b2t1bHkuZGV2LnYxLlRva2VuRXhwaXJ5UgZl'
    'eHBpcnk=');

@$core.Deprecated('Use createTokenResponseDescriptor instead')
const CreateTokenResponse$json = {
  '1': 'CreateTokenResponse',
  '2': [
    {
      '1': 'token',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.AccessToken',
      '10': 'token'
    },
    {'1': 'secret', '3': 2, '4': 1, '5': 9, '10': 'secret'},
  ],
};

/// Descriptor for `CreateTokenResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createTokenResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVUb2tlblJlc3BvbnNlEjAKBXRva2VuGAEgASgLMhoudG9rdWx5LmRldi52MS5BY2'
    'Nlc3NUb2tlblIFdG9rZW4SFgoGc2VjcmV0GAIgASgJUgZzZWNyZXQ=');

@$core.Deprecated('Use listTokensRequestDescriptor instead')
const ListTokensRequest$json = {
  '1': 'ListTokensRequest',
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

/// Descriptor for `ListTokensRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTokensRequestDescriptor = $convert.base64Decode(
    'ChFMaXN0VG9rZW5zUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYW'
    'dlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listTokensResponseDescriptor instead')
const ListTokensResponse$json = {
  '1': 'ListTokensResponse',
  '2': [
    {
      '1': 'tokens',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.AccessToken',
      '10': 'tokens'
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

/// Descriptor for `ListTokensResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTokensResponseDescriptor = $convert.base64Decode(
    'ChJMaXN0VG9rZW5zUmVzcG9uc2USMgoGdG9rZW5zGAEgAygLMhoudG9rdWx5LmRldi52MS5BY2'
    'Nlc3NUb2tlblIGdG9rZW5zEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJ'
    'bmZvUgRwYWdl');

@$core.Deprecated('Use revokeTokenRequestDescriptor instead')
const RevokeTokenRequest$json = {
  '1': 'RevokeTokenRequest',
  '2': [
    {'1': 'token_id', '3': 1, '4': 1, '5': 9, '10': 'tokenId'},
  ],
};

/// Descriptor for `RevokeTokenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeTokenRequestDescriptor =
    $convert.base64Decode(
        'ChJSZXZva2VUb2tlblJlcXVlc3QSGQoIdG9rZW5faWQYASABKAlSB3Rva2VuSWQ=');

@$core.Deprecated('Use revokeTokenResponseDescriptor instead')
const RevokeTokenResponse$json = {
  '1': 'RevokeTokenResponse',
};

/// Descriptor for `RevokeTokenResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeTokenResponseDescriptor =
    $convert.base64Decode('ChNSZXZva2VUb2tlblJlc3BvbnNl');

@$core.Deprecated('Use getCurrentTokenRequestDescriptor instead')
const GetCurrentTokenRequest$json = {
  '1': 'GetCurrentTokenRequest',
};

/// Descriptor for `GetCurrentTokenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCurrentTokenRequestDescriptor =
    $convert.base64Decode('ChZHZXRDdXJyZW50VG9rZW5SZXF1ZXN0');

@$core.Deprecated('Use getCurrentTokenResponseDescriptor instead')
const GetCurrentTokenResponse$json = {
  '1': 'GetCurrentTokenResponse',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.CredentialKind',
      '10': 'kind'
    },
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'scopes', '3': 3, '4': 3, '5': 9, '10': 'scopes'},
    {
      '1': 'expires_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {
      '1': 'app',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.PublicApp',
      '10': 'app'
    },
    {
      '1': 'rate_limit_per_minute',
      '3': 6,
      '4': 1,
      '5': 5,
      '10': 'rateLimitPerMinute'
    },
    {'1': 'credential_id', '3': 7, '4': 1, '5': 9, '10': 'credentialId'},
  ],
};

/// Descriptor for `GetCurrentTokenResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCurrentTokenResponseDescriptor = $convert.base64Decode(
    'ChdHZXRDdXJyZW50VG9rZW5SZXNwb25zZRIxCgRraW5kGAEgASgOMh0udG9rdWx5LmRldi52MS'
    '5DcmVkZW50aWFsS2luZFIEa2luZBIxCgR1c2VyGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5V'
    'c2VyU3VtbWFyeVIEdXNlchIWCgZzY29wZXMYAyADKAlSBnNjb3BlcxI5CgpleHBpcmVzX2F0GA'
    'QgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJZXhwaXJlc0F0EioKA2FwcBgFIAEo'
    'CzIYLnRva3VseS5kZXYudjEuUHVibGljQXBwUgNhcHASMQoVcmF0ZV9saW1pdF9wZXJfbWludX'
    'RlGAYgASgFUhJyYXRlTGltaXRQZXJNaW51dGUSIwoNY3JlZGVudGlhbF9pZBgHIAEoCVIMY3Jl'
    'ZGVudGlhbElk');

@$core.Deprecated('Use appDescriptor instead')
const App$json = {
  '1': 'App',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'icon',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'icon'
    },
    {'1': 'homepage_url', '3': 5, '4': 1, '5': 9, '10': 'homepageUrl'},
    {
      '1': 'privacy_policy_url',
      '3': 6,
      '4': 1,
      '5': 9,
      '10': 'privacyPolicyUrl'
    },
    {'1': 'redirect_uris', '3': 7, '4': 3, '5': 9, '10': 'redirectUris'},
    {'1': 'scopes', '3': 8, '4': 3, '5': 9, '10': 'scopes'},
    {
      '1': 'client_type',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.AppClientType',
      '10': 'clientType'
    },
    {
      '1': 'client_secret_hint',
      '3': 10,
      '4': 1,
      '5': 9,
      '10': 'clientSecretHint'
    },
    {
      '1': 'status',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.AppStatus',
      '10': 'status'
    },
    {'1': 'disabled_reason', '3': 12, '4': 1, '5': 9, '10': 'disabledReason'},
    {'1': 'user_count', '3': 13, '4': 1, '5': 5, '10': 'userCount'},
    {
      '1': 'created_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {
      '1': 'previous_secret_expires_at',
      '3': 16,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'previousSecretExpiresAt'
    },
    {'1': 'device_flow', '3': 17, '4': 1, '5': 8, '10': 'deviceFlow'},
  ],
};

/// Descriptor for `App`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List appDescriptor = $convert.base64Decode(
    'CgNBcHASDgoCaWQYASABKAlSAmlkEhIKBG5hbWUYAiABKAlSBG5hbWUSIAoLZGVzY3JpcHRpb2'
    '4YAyABKAlSC2Rlc2NyaXB0aW9uEisKBGljb24YBCABKAsyFy50b2t1bHkuY29tbW9uLnYxLklt'
    'YWdlUgRpY29uEiEKDGhvbWVwYWdlX3VybBgFIAEoCVILaG9tZXBhZ2VVcmwSLAoScHJpdmFjeV'
    '9wb2xpY3lfdXJsGAYgASgJUhBwcml2YWN5UG9saWN5VXJsEiMKDXJlZGlyZWN0X3VyaXMYByAD'
    'KAlSDHJlZGlyZWN0VXJpcxIWCgZzY29wZXMYCCADKAlSBnNjb3BlcxI9CgtjbGllbnRfdHlwZR'
    'gJIAEoDjIcLnRva3VseS5kZXYudjEuQXBwQ2xpZW50VHlwZVIKY2xpZW50VHlwZRIsChJjbGll'
    'bnRfc2VjcmV0X2hpbnQYCiABKAlSEGNsaWVudFNlY3JldEhpbnQSMAoGc3RhdHVzGAsgASgOMh'
    'gudG9rdWx5LmRldi52MS5BcHBTdGF0dXNSBnN0YXR1cxInCg9kaXNhYmxlZF9yZWFzb24YDCAB'
    'KAlSDmRpc2FibGVkUmVhc29uEh0KCnVzZXJfY291bnQYDSABKAVSCXVzZXJDb3VudBI5Cgpjcm'
    'VhdGVkX2F0GA4gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjkK'
    'CnVwZGF0ZWRfYXQYDyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgl1cGRhdGVkQX'
    'QSVwoacHJldmlvdXNfc2VjcmV0X2V4cGlyZXNfYXQYECABKAsyGi5nb29nbGUucHJvdG9idWYu'
    'VGltZXN0YW1wUhdwcmV2aW91c1NlY3JldEV4cGlyZXNBdBIfCgtkZXZpY2VfZmxvdxgRIAEoCF'
    'IKZGV2aWNlRmxvdw==');

@$core.Deprecated('Use publicAppDescriptor instead')
const PublicApp$json = {
  '1': 'PublicApp',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'icon',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'icon'
    },
    {'1': 'homepage_url', '3': 5, '4': 1, '5': 9, '10': 'homepageUrl'},
    {
      '1': 'privacy_policy_url',
      '3': 6,
      '4': 1,
      '5': 9,
      '10': 'privacyPolicyUrl'
    },
    {
      '1': 'owner',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'owner'
    },
    {
      '1': 'created_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'user_count', '3': 9, '4': 1, '5': 5, '10': 'userCount'},
  ],
};

/// Descriptor for `PublicApp`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List publicAppDescriptor = $convert.base64Decode(
    'CglQdWJsaWNBcHASDgoCaWQYASABKAlSAmlkEhIKBG5hbWUYAiABKAlSBG5hbWUSIAoLZGVzY3'
    'JpcHRpb24YAyABKAlSC2Rlc2NyaXB0aW9uEisKBGljb24YBCABKAsyFy50b2t1bHkuY29tbW9u'
    'LnYxLkltYWdlUgRpY29uEiEKDGhvbWVwYWdlX3VybBgFIAEoCVILaG9tZXBhZ2VVcmwSLAoScH'
    'JpdmFjeV9wb2xpY3lfdXJsGAYgASgJUhBwcml2YWN5UG9saWN5VXJsEjMKBW93bmVyGAcgASgL'
    'Mh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIFb3duZXISOQoKY3JlYXRlZF9hdBgIIA'
    'EoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBIdCgp1c2VyX2NvdW50'
    'GAkgASgFUgl1c2VyQ291bnQ=');

@$core.Deprecated('Use createAppRequestDescriptor instead')
const CreateAppRequest$json = {
  '1': 'CreateAppRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'homepage_url', '3': 3, '4': 1, '5': 9, '10': 'homepageUrl'},
    {
      '1': 'privacy_policy_url',
      '3': 4,
      '4': 1,
      '5': 9,
      '10': 'privacyPolicyUrl'
    },
    {
      '1': 'redirect_uris',
      '3': 5,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'redirectUris'
    },
    {'1': 'scopes', '3': 6, '4': 3, '5': 9, '10': 'scopes'},
    {
      '1': 'client_type',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.AppClientType',
      '10': 'clientType'
    },
    {'1': 'icon_asset_id', '3': 8, '4': 1, '5': 9, '10': 'iconAssetId'},
    {'1': 'device_flow', '3': 9, '4': 1, '5': 8, '10': 'deviceFlow'},
  ],
};

/// Descriptor for `CreateAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAppRequestDescriptor = $convert.base64Decode(
    'ChBDcmVhdGVBcHBSZXF1ZXN0EhIKBG5hbWUYASABKAlSBG5hbWUSIAoLZGVzY3JpcHRpb24YAi'
    'ABKAlSC2Rlc2NyaXB0aW9uEiEKDGhvbWVwYWdlX3VybBgDIAEoCVILaG9tZXBhZ2VVcmwSLAoS'
    'cHJpdmFjeV9wb2xpY3lfdXJsGAQgASgJUhBwcml2YWN5UG9saWN5VXJsEngKDXJlZGlyZWN0X3'
    'VyaXMYBSADKAlCU7pIB5IBBAgBEAqCtRgVUkVESVJFQ1RfVVJJX1JFUVVJUkVEirUYLAoScmVw'
    'ZWF0ZWQubWF4X2l0ZW1zEhZUT09fTUFOWV9SRURJUkVDVF9VUklTUgxyZWRpcmVjdFVyaXMSFg'
    'oGc2NvcGVzGAYgAygJUgZzY29wZXMSPQoLY2xpZW50X3R5cGUYByABKA4yHC50b2t1bHkuZGV2'
    'LnYxLkFwcENsaWVudFR5cGVSCmNsaWVudFR5cGUSIgoNaWNvbl9hc3NldF9pZBgIIAEoCVILaW'
    'NvbkFzc2V0SWQSHwoLZGV2aWNlX2Zsb3cYCSABKAhSCmRldmljZUZsb3c=');

@$core.Deprecated('Use createAppResponseDescriptor instead')
const CreateAppResponse$json = {
  '1': 'CreateAppResponse',
  '2': [
    {
      '1': 'app',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.App',
      '10': 'app'
    },
    {'1': 'client_secret', '3': 2, '4': 1, '5': 9, '10': 'clientSecret'},
  ],
};

/// Descriptor for `CreateAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAppResponseDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVBcHBSZXNwb25zZRIkCgNhcHAYASABKAsyEi50b2t1bHkuZGV2LnYxLkFwcFIDYX'
    'BwEiMKDWNsaWVudF9zZWNyZXQYAiABKAlSDGNsaWVudFNlY3JldA==');

@$core.Deprecated('Use updateAppRequestDescriptor instead')
const UpdateAppRequest$json = {
  '1': 'UpdateAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'homepage_url', '3': 4, '4': 1, '5': 9, '10': 'homepageUrl'},
    {
      '1': 'privacy_policy_url',
      '3': 5,
      '4': 1,
      '5': 9,
      '10': 'privacyPolicyUrl'
    },
    {
      '1': 'redirect_uris',
      '3': 6,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'redirectUris'
    },
    {'1': 'scopes', '3': 7, '4': 3, '5': 9, '10': 'scopes'},
    {
      '1': 'icon_asset_id',
      '3': 8,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'iconAssetId',
      '17': true
    },
    {'1': 'device_flow', '3': 9, '4': 1, '5': 8, '10': 'deviceFlow'},
  ],
  '8': [
    {'1': '_icon_asset_id'},
  ],
};

/// Descriptor for `UpdateAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAppRequestDescriptor = $convert.base64Decode(
    'ChBVcGRhdGVBcHBSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQSEgoEbmFtZRgCIAEoCV'
    'IEbmFtZRIgCgtkZXNjcmlwdGlvbhgDIAEoCVILZGVzY3JpcHRpb24SIQoMaG9tZXBhZ2VfdXJs'
    'GAQgASgJUgtob21lcGFnZVVybBIsChJwcml2YWN5X3BvbGljeV91cmwYBSABKAlSEHByaXZhY3'
    'lQb2xpY3lVcmwSeAoNcmVkaXJlY3RfdXJpcxgGIAMoCUJTukgHkgEECAEQCoK1GBVSRURJUkVD'
    'VF9VUklfUkVRVUlSRUSKtRgsChJyZXBlYXRlZC5tYXhfaXRlbXMSFlRPT19NQU5ZX1JFRElSRU'
    'NUX1VSSVNSDHJlZGlyZWN0VXJpcxIWCgZzY29wZXMYByADKAlSBnNjb3BlcxInCg1pY29uX2Fz'
    'c2V0X2lkGAggASgJSABSC2ljb25Bc3NldElkiAEBEh8KC2RldmljZV9mbG93GAkgASgIUgpkZX'
    'ZpY2VGbG93QhAKDl9pY29uX2Fzc2V0X2lk');

@$core.Deprecated('Use updateAppResponseDescriptor instead')
const UpdateAppResponse$json = {
  '1': 'UpdateAppResponse',
  '2': [
    {
      '1': 'app',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.App',
      '10': 'app'
    },
  ],
};

/// Descriptor for `UpdateAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAppResponseDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVBcHBSZXNwb25zZRIkCgNhcHAYASABKAsyEi50b2t1bHkuZGV2LnYxLkFwcFIDYX'
    'Bw');

@$core.Deprecated('Use getAppRequestDescriptor instead')
const GetAppRequest$json = {
  '1': 'GetAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `GetAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAppRequestDescriptor = $convert
    .base64Decode('Cg1HZXRBcHBSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQ=');

@$core.Deprecated('Use getAppResponseDescriptor instead')
const GetAppResponse$json = {
  '1': 'GetAppResponse',
  '2': [
    {
      '1': 'app',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.App',
      '10': 'app'
    },
  ],
};

/// Descriptor for `GetAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAppResponseDescriptor = $convert.base64Decode(
    'Cg5HZXRBcHBSZXNwb25zZRIkCgNhcHAYASABKAsyEi50b2t1bHkuZGV2LnYxLkFwcFIDYXBw');

@$core.Deprecated('Use listAppsRequestDescriptor instead')
const ListAppsRequest$json = {
  '1': 'ListAppsRequest',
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

/// Descriptor for `ListAppsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAppsRequestDescriptor = $convert.base64Decode(
    'Cg9MaXN0QXBwc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZV'
    'JlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listAppsResponseDescriptor instead')
const ListAppsResponse$json = {
  '1': 'ListAppsResponse',
  '2': [
    {
      '1': 'apps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.App',
      '10': 'apps'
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

/// Descriptor for `ListAppsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAppsResponseDescriptor = $convert.base64Decode(
    'ChBMaXN0QXBwc1Jlc3BvbnNlEiYKBGFwcHMYASADKAsyEi50b2t1bHkuZGV2LnYxLkFwcFIEYX'
    'BwcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use deleteAppRequestDescriptor instead')
const DeleteAppRequest$json = {
  '1': 'DeleteAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `DeleteAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAppRequestDescriptor = $convert
    .base64Decode('ChBEZWxldGVBcHBSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQ=');

@$core.Deprecated('Use deleteAppResponseDescriptor instead')
const DeleteAppResponse$json = {
  '1': 'DeleteAppResponse',
};

/// Descriptor for `DeleteAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAppResponseDescriptor =
    $convert.base64Decode('ChFEZWxldGVBcHBSZXNwb25zZQ==');

@$core.Deprecated('Use rotateClientSecretRequestDescriptor instead')
const RotateClientSecretRequest$json = {
  '1': 'RotateClientSecretRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {'1': 'revoke_previous', '3': 2, '4': 1, '5': 8, '10': 'revokePrevious'},
  ],
};

/// Descriptor for `RotateClientSecretRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateClientSecretRequestDescriptor =
    $convert.base64Decode(
        'ChlSb3RhdGVDbGllbnRTZWNyZXRSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQSJwoPcm'
        'V2b2tlX3ByZXZpb3VzGAIgASgIUg5yZXZva2VQcmV2aW91cw==');

@$core.Deprecated('Use rotateClientSecretResponseDescriptor instead')
const RotateClientSecretResponse$json = {
  '1': 'RotateClientSecretResponse',
  '2': [
    {
      '1': 'app',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.App',
      '10': 'app'
    },
    {'1': 'client_secret', '3': 2, '4': 1, '5': 9, '10': 'clientSecret'},
  ],
};

/// Descriptor for `RotateClientSecretResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateClientSecretResponseDescriptor =
    $convert.base64Decode(
        'ChpSb3RhdGVDbGllbnRTZWNyZXRSZXNwb25zZRIkCgNhcHAYASABKAsyEi50b2t1bHkuZGV2Ln'
        'YxLkFwcFIDYXBwEiMKDWNsaWVudF9zZWNyZXQYAiABKAlSDGNsaWVudFNlY3JldA==');

@$core.Deprecated('Use listAppUsersRequestDescriptor instead')
const ListAppUsersRequest$json = {
  '1': 'ListAppUsersRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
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

/// Descriptor for `ListAppUsersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAppUsersRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0QXBwVXNlcnNSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQSMQoEcGFnZRgCIA'
    'EoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use appUserDescriptor instead')
const AppUser$json = {
  '1': 'AppUser',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'scopes', '3': 2, '4': 3, '5': 9, '10': 'scopes'},
    {
      '1': 'authorized_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'authorizedAt'
    },
    {
      '1': 'last_used_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastUsedAt'
    },
  ],
};

/// Descriptor for `AppUser`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List appUserDescriptor = $convert.base64Decode(
    'CgdBcHBVc2VyEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ug'
    'R1c2VyEhYKBnNjb3BlcxgCIAMoCVIGc2NvcGVzEj8KDWF1dGhvcml6ZWRfYXQYAyABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUgxhdXRob3JpemVkQXQSPAoMbGFzdF91c2VkX2F0GA'
    'QgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKbGFzdFVzZWRBdA==');

@$core.Deprecated('Use listAppUsersResponseDescriptor instead')
const ListAppUsersResponse$json = {
  '1': 'ListAppUsersResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.AppUser',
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

/// Descriptor for `ListAppUsersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAppUsersResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0QXBwVXNlcnNSZXNwb25zZRIsCgV1c2VycxgBIAMoCzIWLnRva3VseS5kZXYudjEuQX'
    'BwVXNlclIFdXNlcnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9S'
    'BHBhZ2U=');

@$core.Deprecated('Use getPublicAppRequestDescriptor instead')
const GetPublicAppRequest$json = {
  '1': 'GetPublicAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `GetPublicAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPublicAppRequestDescriptor =
    $convert.base64Decode(
        'ChNHZXRQdWJsaWNBcHBSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQ=');

@$core.Deprecated('Use getPublicAppResponseDescriptor instead')
const GetPublicAppResponse$json = {
  '1': 'GetPublicAppResponse',
  '2': [
    {
      '1': 'app',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.PublicApp',
      '10': 'app'
    },
  ],
};

/// Descriptor for `GetPublicAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPublicAppResponseDescriptor = $convert.base64Decode(
    'ChRHZXRQdWJsaWNBcHBSZXNwb25zZRIqCgNhcHAYASABKAsyGC50b2t1bHkuZGV2LnYxLlB1Ym'
    'xpY0FwcFIDYXBw');

@$core.Deprecated('Use authorizationRequestDescriptor instead')
const AuthorizationRequest$json = {
  '1': 'AuthorizationRequest',
  '2': [
    {'1': 'client_id', '3': 1, '4': 1, '5': 9, '10': 'clientId'},
    {'1': 'redirect_uri', '3': 2, '4': 1, '5': 9, '10': 'redirectUri'},
    {'1': 'response_type', '3': 3, '4': 1, '5': 9, '10': 'responseType'},
    {'1': 'scope', '3': 4, '4': 1, '5': 9, '10': 'scope'},
    {'1': 'state', '3': 5, '4': 1, '5': 9, '10': 'state'},
    {'1': 'code_challenge', '3': 6, '4': 1, '5': 9, '10': 'codeChallenge'},
    {
      '1': 'code_challenge_method',
      '3': 7,
      '4': 1,
      '5': 9,
      '10': 'codeChallengeMethod'
    },
  ],
};

/// Descriptor for `AuthorizationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List authorizationRequestDescriptor = $convert.base64Decode(
    'ChRBdXRob3JpemF0aW9uUmVxdWVzdBIbCgljbGllbnRfaWQYASABKAlSCGNsaWVudElkEiEKDH'
    'JlZGlyZWN0X3VyaRgCIAEoCVILcmVkaXJlY3RVcmkSIwoNcmVzcG9uc2VfdHlwZRgDIAEoCVIM'
    'cmVzcG9uc2VUeXBlEhQKBXNjb3BlGAQgASgJUgVzY29wZRIUCgVzdGF0ZRgFIAEoCVIFc3RhdG'
    'USJQoOY29kZV9jaGFsbGVuZ2UYBiABKAlSDWNvZGVDaGFsbGVuZ2USMgoVY29kZV9jaGFsbGVu'
    'Z2VfbWV0aG9kGAcgASgJUhNjb2RlQ2hhbGxlbmdlTWV0aG9k');

@$core.Deprecated('Use consentDescriptor instead')
const Consent$json = {
  '1': 'Consent',
  '2': [
    {
      '1': 'app',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.PublicApp',
      '10': 'app'
    },
    {
      '1': 'scopes',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.ScopeInfo',
      '10': 'scopes'
    },
    {'1': 'already_granted', '3': 3, '4': 1, '5': 8, '10': 'alreadyGranted'},
    {'1': 'redirect_host', '3': 4, '4': 1, '5': 9, '10': 'redirectHost'},
  ],
};

/// Descriptor for `Consent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List consentDescriptor = $convert.base64Decode(
    'CgdDb25zZW50EioKA2FwcBgBIAEoCzIYLnRva3VseS5kZXYudjEuUHVibGljQXBwUgNhcHASMA'
    'oGc2NvcGVzGAIgAygLMhgudG9rdWx5LmRldi52MS5TY29wZUluZm9SBnNjb3BlcxInCg9hbHJl'
    'YWR5X2dyYW50ZWQYAyABKAhSDmFscmVhZHlHcmFudGVkEiMKDXJlZGlyZWN0X2hvc3QYBCABKA'
    'lSDHJlZGlyZWN0SG9zdA==');

@$core.Deprecated('Use getConsentRequestDescriptor instead')
const GetConsentRequest$json = {
  '1': 'GetConsentRequest',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.AuthorizationRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `GetConsentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getConsentRequestDescriptor = $convert.base64Decode(
    'ChFHZXRDb25zZW50UmVxdWVzdBI9CgdyZXF1ZXN0GAEgASgLMiMudG9rdWx5LmRldi52MS5BdX'
    'Rob3JpemF0aW9uUmVxdWVzdFIHcmVxdWVzdA==');

@$core.Deprecated('Use getConsentResponseDescriptor instead')
const GetConsentResponse$json = {
  '1': 'GetConsentResponse',
  '2': [
    {
      '1': 'consent',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Consent',
      '9': 0,
      '10': 'consent'
    },
    {'1': 'redirect_url', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'redirectUrl'},
  ],
  '8': [
    {'1': 'result'},
  ],
};

/// Descriptor for `GetConsentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getConsentResponseDescriptor = $convert.base64Decode(
    'ChJHZXRDb25zZW50UmVzcG9uc2USMgoHY29uc2VudBgBIAEoCzIWLnRva3VseS5kZXYudjEuQ2'
    '9uc2VudEgAUgdjb25zZW50EiMKDHJlZGlyZWN0X3VybBgCIAEoCUgAUgtyZWRpcmVjdFVybEII'
    'CgZyZXN1bHQ=');

@$core.Deprecated('Use approveAuthorizationRequestDescriptor instead')
const ApproveAuthorizationRequest$json = {
  '1': 'ApproveAuthorizationRequest',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.AuthorizationRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `ApproveAuthorizationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveAuthorizationRequestDescriptor =
    $convert.base64Decode(
        'ChtBcHByb3ZlQXV0aG9yaXphdGlvblJlcXVlc3QSPQoHcmVxdWVzdBgBIAEoCzIjLnRva3VseS'
        '5kZXYudjEuQXV0aG9yaXphdGlvblJlcXVlc3RSB3JlcXVlc3Q=');

@$core.Deprecated('Use approveAuthorizationResponseDescriptor instead')
const ApproveAuthorizationResponse$json = {
  '1': 'ApproveAuthorizationResponse',
  '2': [
    {'1': 'redirect_url', '3': 1, '4': 1, '5': 9, '10': 'redirectUrl'},
  ],
};

/// Descriptor for `ApproveAuthorizationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveAuthorizationResponseDescriptor =
    $convert.base64Decode(
        'ChxBcHByb3ZlQXV0aG9yaXphdGlvblJlc3BvbnNlEiEKDHJlZGlyZWN0X3VybBgBIAEoCVILcm'
        'VkaXJlY3RVcmw=');

@$core.Deprecated('Use denyAuthorizationRequestDescriptor instead')
const DenyAuthorizationRequest$json = {
  '1': 'DenyAuthorizationRequest',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.AuthorizationRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `DenyAuthorizationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List denyAuthorizationRequestDescriptor =
    $convert.base64Decode(
        'ChhEZW55QXV0aG9yaXphdGlvblJlcXVlc3QSPQoHcmVxdWVzdBgBIAEoCzIjLnRva3VseS5kZX'
        'YudjEuQXV0aG9yaXphdGlvblJlcXVlc3RSB3JlcXVlc3Q=');

@$core.Deprecated('Use denyAuthorizationResponseDescriptor instead')
const DenyAuthorizationResponse$json = {
  '1': 'DenyAuthorizationResponse',
  '2': [
    {'1': 'redirect_url', '3': 1, '4': 1, '5': 9, '10': 'redirectUrl'},
  ],
};

/// Descriptor for `DenyAuthorizationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List denyAuthorizationResponseDescriptor =
    $convert.base64Decode(
        'ChlEZW55QXV0aG9yaXphdGlvblJlc3BvbnNlEiEKDHJlZGlyZWN0X3VybBgBIAEoCVILcmVkaX'
        'JlY3RVcmw=');

@$core.Deprecated('Use getDeviceConsentRequestDescriptor instead')
const GetDeviceConsentRequest$json = {
  '1': 'GetDeviceConsentRequest',
  '2': [
    {'1': 'user_code', '3': 1, '4': 1, '5': 9, '10': 'userCode'},
  ],
};

/// Descriptor for `GetDeviceConsentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDeviceConsentRequestDescriptor =
    $convert.base64Decode(
        'ChdHZXREZXZpY2VDb25zZW50UmVxdWVzdBIbCgl1c2VyX2NvZGUYASABKAlSCHVzZXJDb2Rl');

@$core.Deprecated('Use getDeviceConsentResponseDescriptor instead')
const GetDeviceConsentResponse$json = {
  '1': 'GetDeviceConsentResponse',
  '2': [
    {
      '1': 'consent',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Consent',
      '10': 'consent'
    },
  ],
};

/// Descriptor for `GetDeviceConsentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDeviceConsentResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXREZXZpY2VDb25zZW50UmVzcG9uc2USMAoHY29uc2VudBgBIAEoCzIWLnRva3VseS5kZX'
        'YudjEuQ29uc2VudFIHY29uc2VudA==');

@$core.Deprecated('Use approveDeviceRequestDescriptor instead')
const ApproveDeviceRequest$json = {
  '1': 'ApproveDeviceRequest',
  '2': [
    {'1': 'user_code', '3': 1, '4': 1, '5': 9, '10': 'userCode'},
  ],
};

/// Descriptor for `ApproveDeviceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveDeviceRequestDescriptor =
    $convert.base64Decode(
        'ChRBcHByb3ZlRGV2aWNlUmVxdWVzdBIbCgl1c2VyX2NvZGUYASABKAlSCHVzZXJDb2Rl');

@$core.Deprecated('Use approveDeviceResponseDescriptor instead')
const ApproveDeviceResponse$json = {
  '1': 'ApproveDeviceResponse',
};

/// Descriptor for `ApproveDeviceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveDeviceResponseDescriptor =
    $convert.base64Decode('ChVBcHByb3ZlRGV2aWNlUmVzcG9uc2U=');

@$core.Deprecated('Use denyDeviceRequestDescriptor instead')
const DenyDeviceRequest$json = {
  '1': 'DenyDeviceRequest',
  '2': [
    {'1': 'user_code', '3': 1, '4': 1, '5': 9, '10': 'userCode'},
  ],
};

/// Descriptor for `DenyDeviceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List denyDeviceRequestDescriptor = $convert.base64Decode(
    'ChFEZW55RGV2aWNlUmVxdWVzdBIbCgl1c2VyX2NvZGUYASABKAlSCHVzZXJDb2Rl');

@$core.Deprecated('Use denyDeviceResponseDescriptor instead')
const DenyDeviceResponse$json = {
  '1': 'DenyDeviceResponse',
};

/// Descriptor for `DenyDeviceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List denyDeviceResponseDescriptor =
    $convert.base64Decode('ChJEZW55RGV2aWNlUmVzcG9uc2U=');

@$core.Deprecated('Use listAuthorizedAppsRequestDescriptor instead')
const ListAuthorizedAppsRequest$json = {
  '1': 'ListAuthorizedAppsRequest',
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

/// Descriptor for `ListAuthorizedAppsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAuthorizedAppsRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0QXV0aG9yaXplZEFwcHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use authorizedAppDescriptor instead')
const AuthorizedApp$json = {
  '1': 'AuthorizedApp',
  '2': [
    {
      '1': 'app',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.PublicApp',
      '10': 'app'
    },
    {
      '1': 'scopes',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.ScopeInfo',
      '10': 'scopes'
    },
    {
      '1': 'authorized_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'authorizedAt'
    },
    {
      '1': 'last_used_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastUsedAt'
    },
  ],
};

/// Descriptor for `AuthorizedApp`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List authorizedAppDescriptor = $convert.base64Decode(
    'Cg1BdXRob3JpemVkQXBwEioKA2FwcBgBIAEoCzIYLnRva3VseS5kZXYudjEuUHVibGljQXBwUg'
    'NhcHASMAoGc2NvcGVzGAIgAygLMhgudG9rdWx5LmRldi52MS5TY29wZUluZm9SBnNjb3BlcxI/'
    'Cg1hdXRob3JpemVkX2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIMYXV0aG'
    '9yaXplZEF0EjwKDGxhc3RfdXNlZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCmxhc3RVc2VkQXQ=');

@$core.Deprecated('Use listAuthorizedAppsResponseDescriptor instead')
const ListAuthorizedAppsResponse$json = {
  '1': 'ListAuthorizedAppsResponse',
  '2': [
    {
      '1': 'apps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.AuthorizedApp',
      '10': 'apps'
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

/// Descriptor for `ListAuthorizedAppsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAuthorizedAppsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0QXV0aG9yaXplZEFwcHNSZXNwb25zZRIwCgRhcHBzGAEgAygLMhwudG9rdWx5LmRldi'
        '52MS5BdXRob3JpemVkQXBwUgRhcHBzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYx'
        'LlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use revokeAuthorizedAppRequestDescriptor instead')
const RevokeAuthorizedAppRequest$json = {
  '1': 'RevokeAuthorizedAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `RevokeAuthorizedAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeAuthorizedAppRequestDescriptor =
    $convert.base64Decode(
        'ChpSZXZva2VBdXRob3JpemVkQXBwUmVxdWVzdBIVCgZhcHBfaWQYASABKAlSBWFwcElk');

@$core.Deprecated('Use revokeAuthorizedAppResponseDescriptor instead')
const RevokeAuthorizedAppResponse$json = {
  '1': 'RevokeAuthorizedAppResponse',
};

/// Descriptor for `RevokeAuthorizedAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeAuthorizedAppResponseDescriptor =
    $convert.base64Decode('ChtSZXZva2VBdXRob3JpemVkQXBwUmVzcG9uc2U=');

@$core.Deprecated('Use botTransferDescriptor instead')
const BotTransfer$json = {
  '1': 'BotTransfer',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'bot',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'bot'
    },
    {
      '1': 'from',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'from'
    },
    {
      '1': 'to',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'to'
    },
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'expires_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `BotTransfer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List botTransferDescriptor = $convert.base64Decode(
    'CgtCb3RUcmFuc2ZlchIOCgJpZBgBIAEoCVICaWQSLwoDYm90GAIgASgLMh0udG9rdWx5LmNvbW'
    '1vbi52MS5Vc2VyU3VtbWFyeVIDYm90EjEKBGZyb20YAyABKAsyHS50b2t1bHkuY29tbW9uLnYx'
    'LlVzZXJTdW1tYXJ5UgRmcm9tEi0KAnRvGAQgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3'
    'VtbWFyeVICdG8SOQoKY3JlYXRlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCWNyZWF0ZWRBdBI5CgpleHBpcmVzX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbW'
    'VzdGFtcFIJZXhwaXJlc0F0');

@$core.Deprecated('Use offerBotTransferRequestDescriptor instead')
const OfferBotTransferRequest$json = {
  '1': 'OfferBotTransferRequest',
  '2': [
    {'1': 'bot_id', '3': 1, '4': 1, '5': 9, '10': 'botId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `OfferBotTransferRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List offerBotTransferRequestDescriptor =
    $convert.base64Decode(
        'ChdPZmZlckJvdFRyYW5zZmVyUmVxdWVzdBIVCgZib3RfaWQYASABKAlSBWJvdElkEhcKB3VzZX'
        'JfaWQYAiABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use offerBotTransferResponseDescriptor instead')
const OfferBotTransferResponse$json = {
  '1': 'OfferBotTransferResponse',
  '2': [
    {
      '1': 'transfer',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.BotTransfer',
      '10': 'transfer'
    },
  ],
};

/// Descriptor for `OfferBotTransferResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List offerBotTransferResponseDescriptor =
    $convert.base64Decode(
        'ChhPZmZlckJvdFRyYW5zZmVyUmVzcG9uc2USNgoIdHJhbnNmZXIYASABKAsyGi50b2t1bHkuZG'
        'V2LnYxLkJvdFRyYW5zZmVyUgh0cmFuc2Zlcg==');

@$core.Deprecated('Use listBotTransfersRequestDescriptor instead')
const ListBotTransfersRequest$json = {
  '1': 'ListBotTransfersRequest',
};

/// Descriptor for `ListBotTransfersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBotTransfersRequestDescriptor =
    $convert.base64Decode('ChdMaXN0Qm90VHJhbnNmZXJzUmVxdWVzdA==');

@$core.Deprecated('Use listBotTransfersResponseDescriptor instead')
const ListBotTransfersResponse$json = {
  '1': 'ListBotTransfersResponse',
  '2': [
    {
      '1': 'outgoing',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.BotTransfer',
      '10': 'outgoing'
    },
    {
      '1': 'incoming',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.BotTransfer',
      '10': 'incoming'
    },
  ],
};

/// Descriptor for `ListBotTransfersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBotTransfersResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0Qm90VHJhbnNmZXJzUmVzcG9uc2USNgoIb3V0Z29pbmcYASADKAsyGi50b2t1bHkuZG'
    'V2LnYxLkJvdFRyYW5zZmVyUghvdXRnb2luZxI2CghpbmNvbWluZxgCIAMoCzIaLnRva3VseS5k'
    'ZXYudjEuQm90VHJhbnNmZXJSCGluY29taW5n');

@$core.Deprecated('Use acceptBotTransferRequestDescriptor instead')
const AcceptBotTransferRequest$json = {
  '1': 'AcceptBotTransferRequest',
  '2': [
    {'1': 'transfer_id', '3': 1, '4': 1, '5': 9, '10': 'transferId'},
  ],
};

/// Descriptor for `AcceptBotTransferRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List acceptBotTransferRequestDescriptor =
    $convert.base64Decode(
        'ChhBY2NlcHRCb3RUcmFuc2ZlclJlcXVlc3QSHwoLdHJhbnNmZXJfaWQYASABKAlSCnRyYW5zZm'
        'VySWQ=');

@$core.Deprecated('Use acceptBotTransferResponseDescriptor instead')
const AcceptBotTransferResponse$json = {
  '1': 'AcceptBotTransferResponse',
  '2': [
    {
      '1': 'bot',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Bot',
      '10': 'bot'
    },
  ],
};

/// Descriptor for `AcceptBotTransferResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List acceptBotTransferResponseDescriptor =
    $convert.base64Decode(
        'ChlBY2NlcHRCb3RUcmFuc2ZlclJlc3BvbnNlEiQKA2JvdBgBIAEoCzISLnRva3VseS5kZXYudj'
        'EuQm90UgNib3Q=');

@$core.Deprecated('Use cancelBotTransferRequestDescriptor instead')
const CancelBotTransferRequest$json = {
  '1': 'CancelBotTransferRequest',
  '2': [
    {'1': 'transfer_id', '3': 1, '4': 1, '5': 9, '10': 'transferId'},
  ],
};

/// Descriptor for `CancelBotTransferRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelBotTransferRequestDescriptor =
    $convert.base64Decode(
        'ChhDYW5jZWxCb3RUcmFuc2ZlclJlcXVlc3QSHwoLdHJhbnNmZXJfaWQYASABKAlSCnRyYW5zZm'
        'VySWQ=');

@$core.Deprecated('Use cancelBotTransferResponseDescriptor instead')
const CancelBotTransferResponse$json = {
  '1': 'CancelBotTransferResponse',
};

/// Descriptor for `CancelBotTransferResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelBotTransferResponseDescriptor =
    $convert.base64Decode('ChlDYW5jZWxCb3RUcmFuc2ZlclJlc3BvbnNl');

@$core.Deprecated('Use botDescriptor instead')
const Bot$json = {
  '1': 'Bot',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'bio', '3': 2, '4': 1, '5': 9, '10': 'bio'},
    {'1': 'disabled', '3': 3, '4': 1, '5': 8, '10': 'disabled'},
    {
      '1': 'created_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'token_count', '3': 5, '4': 1, '5': 5, '10': 'tokenCount'},
    {
      '1': 'last_used_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastUsedAt'
    },
    {
      '1': 'owner',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'owner'
    },
    {'1': 'suspended', '3': 8, '4': 1, '5': 8, '10': 'suspended'},
  ],
};

/// Descriptor for `Bot`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List botDescriptor = $convert.base64Decode(
    'CgNCb3QSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBHVzZX'
    'ISEAoDYmlvGAIgASgJUgNiaW8SGgoIZGlzYWJsZWQYAyABKAhSCGRpc2FibGVkEjkKCmNyZWF0'
    'ZWRfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSHwoLdG'
    '9rZW5fY291bnQYBSABKAVSCnRva2VuQ291bnQSPAoMbGFzdF91c2VkX2F0GAYgASgLMhouZ29v'
    'Z2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKbGFzdFVzZWRBdBIzCgVvd25lchgHIAEoCzIdLnRva3'
    'VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBW93bmVyEhwKCXN1c3BlbmRlZBgIIAEoCFIJc3Vz'
    'cGVuZGVk');

@$core.Deprecated('Use createBotRequestDescriptor instead')
const CreateBotRequest$json = {
  '1': 'CreateBotRequest',
  '2': [
    {'1': 'handle', '3': 1, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'display_name', '3': 2, '4': 1, '5': 9, '10': 'displayName'},
    {'1': 'bio', '3': 3, '4': 1, '5': 9, '10': 'bio'},
  ],
};

/// Descriptor for `CreateBotRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createBotRequestDescriptor = $convert.base64Decode(
    'ChBDcmVhdGVCb3RSZXF1ZXN0EhYKBmhhbmRsZRgBIAEoCVIGaGFuZGxlEiEKDGRpc3BsYXlfbm'
    'FtZRgCIAEoCVILZGlzcGxheU5hbWUSEAoDYmlvGAMgASgJUgNiaW8=');

@$core.Deprecated('Use createBotResponseDescriptor instead')
const CreateBotResponse$json = {
  '1': 'CreateBotResponse',
  '2': [
    {
      '1': 'bot',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Bot',
      '10': 'bot'
    },
  ],
};

/// Descriptor for `CreateBotResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createBotResponseDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVCb3RSZXNwb25zZRIkCgNib3QYASABKAsyEi50b2t1bHkuZGV2LnYxLkJvdFIDYm'
    '90');

@$core.Deprecated('Use getBotRequestDescriptor instead')
const GetBotRequest$json = {
  '1': 'GetBotRequest',
  '2': [
    {'1': 'bot_id', '3': 1, '4': 1, '5': 9, '10': 'botId'},
  ],
};

/// Descriptor for `GetBotRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBotRequestDescriptor = $convert
    .base64Decode('Cg1HZXRCb3RSZXF1ZXN0EhUKBmJvdF9pZBgBIAEoCVIFYm90SWQ=');

@$core.Deprecated('Use getBotResponseDescriptor instead')
const GetBotResponse$json = {
  '1': 'GetBotResponse',
  '2': [
    {
      '1': 'bot',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Bot',
      '10': 'bot'
    },
  ],
};

/// Descriptor for `GetBotResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBotResponseDescriptor = $convert.base64Decode(
    'Cg5HZXRCb3RSZXNwb25zZRIkCgNib3QYASABKAsyEi50b2t1bHkuZGV2LnYxLkJvdFIDYm90');

@$core.Deprecated('Use listBotsRequestDescriptor instead')
const ListBotsRequest$json = {
  '1': 'ListBotsRequest',
};

/// Descriptor for `ListBotsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBotsRequestDescriptor =
    $convert.base64Decode('Cg9MaXN0Qm90c1JlcXVlc3Q=');

@$core.Deprecated('Use listBotsResponseDescriptor instead')
const ListBotsResponse$json = {
  '1': 'ListBotsResponse',
  '2': [
    {
      '1': 'bots',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.Bot',
      '10': 'bots'
    },
    {'1': 'max_bots', '3': 2, '4': 1, '5': 5, '10': 'maxBots'},
  ],
};

/// Descriptor for `ListBotsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBotsResponseDescriptor = $convert.base64Decode(
    'ChBMaXN0Qm90c1Jlc3BvbnNlEiYKBGJvdHMYASADKAsyEi50b2t1bHkuZGV2LnYxLkJvdFIEYm'
    '90cxIZCghtYXhfYm90cxgCIAEoBVIHbWF4Qm90cw==');

@$core.Deprecated('Use updateBotRequestDescriptor instead')
const UpdateBotRequest$json = {
  '1': 'UpdateBotRequest',
  '2': [
    {'1': 'bot_id', '3': 1, '4': 1, '5': 9, '10': 'botId'},
    {
      '1': 'display_name',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'displayName',
      '17': true
    },
    {'1': 'handle', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'handle', '17': true},
    {'1': 'bio', '3': 4, '4': 1, '5': 9, '9': 2, '10': 'bio', '17': true},
    {
      '1': 'avatar_asset_id',
      '3': 5,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'avatarAssetId',
      '17': true
    },
  ],
  '8': [
    {'1': '_display_name'},
    {'1': '_handle'},
    {'1': '_bio'},
    {'1': '_avatar_asset_id'},
  ],
};

/// Descriptor for `UpdateBotRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateBotRequestDescriptor = $convert.base64Decode(
    'ChBVcGRhdGVCb3RSZXF1ZXN0EhUKBmJvdF9pZBgBIAEoCVIFYm90SWQSJgoMZGlzcGxheV9uYW'
    '1lGAIgASgJSABSC2Rpc3BsYXlOYW1liAEBEhsKBmhhbmRsZRgDIAEoCUgBUgZoYW5kbGWIAQES'
    'FQoDYmlvGAQgASgJSAJSA2Jpb4gBARIrCg9hdmF0YXJfYXNzZXRfaWQYBSABKAlIA1INYXZhdG'
    'FyQXNzZXRJZIgBAUIPCg1fZGlzcGxheV9uYW1lQgkKB19oYW5kbGVCBgoEX2Jpb0ISChBfYXZh'
    'dGFyX2Fzc2V0X2lk');

@$core.Deprecated('Use updateBotResponseDescriptor instead')
const UpdateBotResponse$json = {
  '1': 'UpdateBotResponse',
  '2': [
    {
      '1': 'bot',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Bot',
      '10': 'bot'
    },
  ],
};

/// Descriptor for `UpdateBotResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateBotResponseDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVCb3RSZXNwb25zZRIkCgNib3QYASABKAsyEi50b2t1bHkuZGV2LnYxLkJvdFIDYm'
    '90');

@$core.Deprecated('Use setBotDisabledRequestDescriptor instead')
const SetBotDisabledRequest$json = {
  '1': 'SetBotDisabledRequest',
  '2': [
    {'1': 'bot_id', '3': 1, '4': 1, '5': 9, '10': 'botId'},
    {'1': 'disabled', '3': 2, '4': 1, '5': 8, '10': 'disabled'},
  ],
};

/// Descriptor for `SetBotDisabledRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBotDisabledRequestDescriptor = $convert.base64Decode(
    'ChVTZXRCb3REaXNhYmxlZFJlcXVlc3QSFQoGYm90X2lkGAEgASgJUgVib3RJZBIaCghkaXNhYm'
    'xlZBgCIAEoCFIIZGlzYWJsZWQ=');

@$core.Deprecated('Use setBotDisabledResponseDescriptor instead')
const SetBotDisabledResponse$json = {
  '1': 'SetBotDisabledResponse',
  '2': [
    {
      '1': 'bot',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Bot',
      '10': 'bot'
    },
  ],
};

/// Descriptor for `SetBotDisabledResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBotDisabledResponseDescriptor =
    $convert.base64Decode(
        'ChZTZXRCb3REaXNhYmxlZFJlc3BvbnNlEiQKA2JvdBgBIAEoCzISLnRva3VseS5kZXYudjEuQm'
        '90UgNib3Q=');

@$core.Deprecated('Use deleteBotRequestDescriptor instead')
const DeleteBotRequest$json = {
  '1': 'DeleteBotRequest',
  '2': [
    {'1': 'bot_id', '3': 1, '4': 1, '5': 9, '10': 'botId'},
  ],
};

/// Descriptor for `DeleteBotRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteBotRequestDescriptor = $convert
    .base64Decode('ChBEZWxldGVCb3RSZXF1ZXN0EhUKBmJvdF9pZBgBIAEoCVIFYm90SWQ=');

@$core.Deprecated('Use deleteBotResponseDescriptor instead')
const DeleteBotResponse$json = {
  '1': 'DeleteBotResponse',
};

/// Descriptor for `DeleteBotResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteBotResponseDescriptor =
    $convert.base64Decode('ChFEZWxldGVCb3RSZXNwb25zZQ==');

@$core.Deprecated('Use createBotTokenRequestDescriptor instead')
const CreateBotTokenRequest$json = {
  '1': 'CreateBotTokenRequest',
  '2': [
    {'1': 'bot_id', '3': 1, '4': 1, '5': 9, '10': 'botId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'scopes', '3': 3, '4': 3, '5': 9, '10': 'scopes'},
    {
      '1': 'expiry',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.TokenExpiry',
      '10': 'expiry'
    },
  ],
};

/// Descriptor for `CreateBotTokenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createBotTokenRequestDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVCb3RUb2tlblJlcXVlc3QSFQoGYm90X2lkGAEgASgJUgVib3RJZBISCgRuYW1lGA'
    'IgASgJUgRuYW1lEhYKBnNjb3BlcxgDIAMoCVIGc2NvcGVzEjIKBmV4cGlyeRgEIAEoDjIaLnRv'
    'a3VseS5kZXYudjEuVG9rZW5FeHBpcnlSBmV4cGlyeQ==');

@$core.Deprecated('Use createBotTokenResponseDescriptor instead')
const CreateBotTokenResponse$json = {
  '1': 'CreateBotTokenResponse',
  '2': [
    {
      '1': 'token',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.AccessToken',
      '10': 'token'
    },
    {'1': 'secret', '3': 2, '4': 1, '5': 9, '10': 'secret'},
  ],
};

/// Descriptor for `CreateBotTokenResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createBotTokenResponseDescriptor =
    $convert.base64Decode(
        'ChZDcmVhdGVCb3RUb2tlblJlc3BvbnNlEjAKBXRva2VuGAEgASgLMhoudG9rdWx5LmRldi52MS'
        '5BY2Nlc3NUb2tlblIFdG9rZW4SFgoGc2VjcmV0GAIgASgJUgZzZWNyZXQ=');

@$core.Deprecated('Use listBotTokensRequestDescriptor instead')
const ListBotTokensRequest$json = {
  '1': 'ListBotTokensRequest',
  '2': [
    {'1': 'bot_id', '3': 1, '4': 1, '5': 9, '10': 'botId'},
  ],
};

/// Descriptor for `ListBotTokensRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBotTokensRequestDescriptor =
    $convert.base64Decode(
        'ChRMaXN0Qm90VG9rZW5zUmVxdWVzdBIVCgZib3RfaWQYASABKAlSBWJvdElk');

@$core.Deprecated('Use listBotTokensResponseDescriptor instead')
const ListBotTokensResponse$json = {
  '1': 'ListBotTokensResponse',
  '2': [
    {
      '1': 'tokens',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.AccessToken',
      '10': 'tokens'
    },
  ],
};

/// Descriptor for `ListBotTokensResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBotTokensResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0Qm90VG9rZW5zUmVzcG9uc2USMgoGdG9rZW5zGAEgAygLMhoudG9rdWx5LmRldi52MS'
    '5BY2Nlc3NUb2tlblIGdG9rZW5z');

@$core.Deprecated('Use revokeBotTokenRequestDescriptor instead')
const RevokeBotTokenRequest$json = {
  '1': 'RevokeBotTokenRequest',
  '2': [
    {'1': 'token_id', '3': 1, '4': 1, '5': 9, '10': 'tokenId'},
  ],
};

/// Descriptor for `RevokeBotTokenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeBotTokenRequestDescriptor =
    $convert.base64Decode(
        'ChVSZXZva2VCb3RUb2tlblJlcXVlc3QSGQoIdG9rZW5faWQYASABKAlSB3Rva2VuSWQ=');

@$core.Deprecated('Use revokeBotTokenResponseDescriptor instead')
const RevokeBotTokenResponse$json = {
  '1': 'RevokeBotTokenResponse',
};

/// Descriptor for `RevokeBotTokenResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeBotTokenResponseDescriptor =
    $convert.base64Decode('ChZSZXZva2VCb3RUb2tlblJlc3BvbnNl');

@$core.Deprecated('Use webhookEventTypeDescriptor instead')
const WebhookEventType$json = {
  '1': 'WebhookEventType',
  '2': [
    {'1': 'type', '3': 1, '4': 1, '5': 9, '10': 'type'},
    {
      '1': 'description',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'description'
    },
    {'1': 'scope', '3': 3, '4': 1, '5': 9, '10': 'scope'},
    {'1': 'payload', '3': 4, '4': 1, '5': 9, '10': 'payload'},
  ],
};

/// Descriptor for `WebhookEventType`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List webhookEventTypeDescriptor = $convert.base64Decode(
    'ChBXZWJob29rRXZlbnRUeXBlEhIKBHR5cGUYASABKAlSBHR5cGUSQQoLZGVzY3JpcHRpb24YAi'
    'ABKAsyHy50b2t1bHkuY29tbW9uLnYxLkxvY2FsaXplZFRleHRSC2Rlc2NyaXB0aW9uEhQKBXNj'
    'b3BlGAMgASgJUgVzY29wZRIYCgdwYXlsb2FkGAQgASgJUgdwYXlsb2Fk');

@$core.Deprecated('Use listEventTypesRequestDescriptor instead')
const ListEventTypesRequest$json = {
  '1': 'ListEventTypesRequest',
};

/// Descriptor for `ListEventTypesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEventTypesRequestDescriptor =
    $convert.base64Decode('ChVMaXN0RXZlbnRUeXBlc1JlcXVlc3Q=');

@$core.Deprecated('Use listEventTypesResponseDescriptor instead')
const ListEventTypesResponse$json = {
  '1': 'ListEventTypesResponse',
  '2': [
    {
      '1': 'event_types',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.WebhookEventType',
      '10': 'eventTypes'
    },
  ],
};

/// Descriptor for `ListEventTypesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEventTypesResponseDescriptor =
    $convert.base64Decode(
        'ChZMaXN0RXZlbnRUeXBlc1Jlc3BvbnNlEkAKC2V2ZW50X3R5cGVzGAEgAygLMh8udG9rdWx5Lm'
        'Rldi52MS5XZWJob29rRXZlbnRUeXBlUgpldmVudFR5cGVz');

@$core.Deprecated('Use webhookDescriptor instead')
const Webhook$json = {
  '1': 'Webhook',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'account_id', '3': 2, '4': 1, '5': 9, '10': 'accountId'},
    {'1': 'url', '3': 3, '4': 1, '5': 9, '10': 'url'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {'1': 'event_types', '3': 5, '4': 3, '5': 9, '10': 'eventTypes'},
    {
      '1': 'status',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.WebhookStatus',
      '10': 'status'
    },
    {'1': 'disabled_reason', '3': 7, '4': 1, '5': 9, '10': 'disabledReason'},
    {'1': 'secret_hint', '3': 8, '4': 1, '5': 9, '10': 'secretHint'},
    {
      '1': 'created_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {
      '1': 'last_success_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastSuccessAt'
    },
    {
      '1': 'last_failure_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastFailureAt'
    },
    {
      '1': 'consecutive_failures',
      '3': 13,
      '4': 1,
      '5': 5,
      '10': 'consecutiveFailures'
    },
    {
      '1': 'previous_secret_expires_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'previousSecretExpiresAt'
    },
  ],
};

/// Descriptor for `Webhook`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List webhookDescriptor = $convert.base64Decode(
    'CgdXZWJob29rEg4KAmlkGAEgASgJUgJpZBIdCgphY2NvdW50X2lkGAIgASgJUglhY2NvdW50SW'
    'QSEAoDdXJsGAMgASgJUgN1cmwSIAoLZGVzY3JpcHRpb24YBCABKAlSC2Rlc2NyaXB0aW9uEh8K'
    'C2V2ZW50X3R5cGVzGAUgAygJUgpldmVudFR5cGVzEjQKBnN0YXR1cxgGIAEoDjIcLnRva3VseS'
    '5kZXYudjEuV2ViaG9va1N0YXR1c1IGc3RhdHVzEicKD2Rpc2FibGVkX3JlYXNvbhgHIAEoCVIO'
    'ZGlzYWJsZWRSZWFzb24SHwoLc2VjcmV0X2hpbnQYCCABKAlSCnNlY3JldEhpbnQSOQoKY3JlYX'
    'RlZF9hdBgJIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBI5Cgp1'
    'cGRhdGVkX2F0GAogASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJdXBkYXRlZEF0Ek'
    'IKD2xhc3Rfc3VjY2Vzc19hdBgLIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSDWxh'
    'c3RTdWNjZXNzQXQSQgoPbGFzdF9mYWlsdXJlX2F0GAwgASgLMhouZ29vZ2xlLnByb3RvYnVmLl'
    'RpbWVzdGFtcFINbGFzdEZhaWx1cmVBdBIxChRjb25zZWN1dGl2ZV9mYWlsdXJlcxgNIAEoBVIT'
    'Y29uc2VjdXRpdmVGYWlsdXJlcxJXChpwcmV2aW91c19zZWNyZXRfZXhwaXJlc19hdBgOIAEoCz'
    'IaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSF3ByZXZpb3VzU2VjcmV0RXhwaXJlc0F0');

@$core.Deprecated('Use createWebhookRequestDescriptor instead')
const CreateWebhookRequest$json = {
  '1': 'CreateWebhookRequest',
  '2': [
    {'1': 'url', '3': 1, '4': 1, '5': 9, '10': 'url'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'event_types', '3': 3, '4': 3, '5': 9, '10': 'eventTypes'},
    {'1': 'bot_id', '3': 4, '4': 1, '5': 9, '10': 'botId'},
  ],
};

/// Descriptor for `CreateWebhookRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createWebhookRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVXZWJob29rUmVxdWVzdBIQCgN1cmwYASABKAlSA3VybBIgCgtkZXNjcmlwdGlvbh'
    'gCIAEoCVILZGVzY3JpcHRpb24SHwoLZXZlbnRfdHlwZXMYAyADKAlSCmV2ZW50VHlwZXMSFQoG'
    'Ym90X2lkGAQgASgJUgVib3RJZA==');

@$core.Deprecated('Use createWebhookResponseDescriptor instead')
const CreateWebhookResponse$json = {
  '1': 'CreateWebhookResponse',
  '2': [
    {
      '1': 'webhook',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Webhook',
      '10': 'webhook'
    },
    {'1': 'secret', '3': 2, '4': 1, '5': 9, '10': 'secret'},
  ],
};

/// Descriptor for `CreateWebhookResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createWebhookResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVXZWJob29rUmVzcG9uc2USMAoHd2ViaG9vaxgBIAEoCzIWLnRva3VseS5kZXYudj'
    'EuV2ViaG9va1IHd2ViaG9vaxIWCgZzZWNyZXQYAiABKAlSBnNlY3JldA==');

@$core.Deprecated('Use updateWebhookRequestDescriptor instead')
const UpdateWebhookRequest$json = {
  '1': 'UpdateWebhookRequest',
  '2': [
    {'1': 'webhook_id', '3': 1, '4': 1, '5': 9, '10': 'webhookId'},
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'event_types', '3': 4, '4': 3, '5': 9, '10': 'eventTypes'},
    {'1': 'paused', '3': 5, '4': 1, '5': 8, '10': 'paused'},
  ],
};

/// Descriptor for `UpdateWebhookRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateWebhookRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVXZWJob29rUmVxdWVzdBIdCgp3ZWJob29rX2lkGAEgASgJUgl3ZWJob29rSWQSEA'
    'oDdXJsGAIgASgJUgN1cmwSIAoLZGVzY3JpcHRpb24YAyABKAlSC2Rlc2NyaXB0aW9uEh8KC2V2'
    'ZW50X3R5cGVzGAQgAygJUgpldmVudFR5cGVzEhYKBnBhdXNlZBgFIAEoCFIGcGF1c2Vk');

@$core.Deprecated('Use updateWebhookResponseDescriptor instead')
const UpdateWebhookResponse$json = {
  '1': 'UpdateWebhookResponse',
  '2': [
    {
      '1': 'webhook',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Webhook',
      '10': 'webhook'
    },
  ],
};

/// Descriptor for `UpdateWebhookResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateWebhookResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVXZWJob29rUmVzcG9uc2USMAoHd2ViaG9vaxgBIAEoCzIWLnRva3VseS5kZXYudj'
    'EuV2ViaG9va1IHd2ViaG9vaw==');

@$core.Deprecated('Use getWebhookRequestDescriptor instead')
const GetWebhookRequest$json = {
  '1': 'GetWebhookRequest',
  '2': [
    {'1': 'webhook_id', '3': 1, '4': 1, '5': 9, '10': 'webhookId'},
  ],
};

/// Descriptor for `GetWebhookRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getWebhookRequestDescriptor = $convert.base64Decode(
    'ChFHZXRXZWJob29rUmVxdWVzdBIdCgp3ZWJob29rX2lkGAEgASgJUgl3ZWJob29rSWQ=');

@$core.Deprecated('Use getWebhookResponseDescriptor instead')
const GetWebhookResponse$json = {
  '1': 'GetWebhookResponse',
  '2': [
    {
      '1': 'webhook',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Webhook',
      '10': 'webhook'
    },
  ],
};

/// Descriptor for `GetWebhookResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getWebhookResponseDescriptor = $convert.base64Decode(
    'ChJHZXRXZWJob29rUmVzcG9uc2USMAoHd2ViaG9vaxgBIAEoCzIWLnRva3VseS5kZXYudjEuV2'
    'ViaG9va1IHd2ViaG9vaw==');

@$core.Deprecated('Use listWebhooksRequestDescriptor instead')
const ListWebhooksRequest$json = {
  '1': 'ListWebhooksRequest',
  '2': [
    {'1': 'bot_id', '3': 1, '4': 1, '5': 9, '10': 'botId'},
  ],
};

/// Descriptor for `ListWebhooksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listWebhooksRequestDescriptor =
    $convert.base64Decode(
        'ChNMaXN0V2ViaG9va3NSZXF1ZXN0EhUKBmJvdF9pZBgBIAEoCVIFYm90SWQ=');

@$core.Deprecated('Use listWebhooksResponseDescriptor instead')
const ListWebhooksResponse$json = {
  '1': 'ListWebhooksResponse',
  '2': [
    {
      '1': 'webhooks',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.Webhook',
      '10': 'webhooks'
    },
  ],
};

/// Descriptor for `ListWebhooksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listWebhooksResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0V2ViaG9va3NSZXNwb25zZRIyCgh3ZWJob29rcxgBIAMoCzIWLnRva3VseS5kZXYudj'
    'EuV2ViaG9va1IId2ViaG9va3M=');

@$core.Deprecated('Use deleteWebhookRequestDescriptor instead')
const DeleteWebhookRequest$json = {
  '1': 'DeleteWebhookRequest',
  '2': [
    {'1': 'webhook_id', '3': 1, '4': 1, '5': 9, '10': 'webhookId'},
  ],
};

/// Descriptor for `DeleteWebhookRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteWebhookRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVXZWJob29rUmVxdWVzdBIdCgp3ZWJob29rX2lkGAEgASgJUgl3ZWJob29rSWQ=');

@$core.Deprecated('Use deleteWebhookResponseDescriptor instead')
const DeleteWebhookResponse$json = {
  '1': 'DeleteWebhookResponse',
};

/// Descriptor for `DeleteWebhookResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteWebhookResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVXZWJob29rUmVzcG9uc2U=');

@$core.Deprecated('Use rotateWebhookSecretRequestDescriptor instead')
const RotateWebhookSecretRequest$json = {
  '1': 'RotateWebhookSecretRequest',
  '2': [
    {'1': 'webhook_id', '3': 1, '4': 1, '5': 9, '10': 'webhookId'},
  ],
};

/// Descriptor for `RotateWebhookSecretRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateWebhookSecretRequestDescriptor =
    $convert.base64Decode(
        'ChpSb3RhdGVXZWJob29rU2VjcmV0UmVxdWVzdBIdCgp3ZWJob29rX2lkGAEgASgJUgl3ZWJob2'
        '9rSWQ=');

@$core.Deprecated('Use rotateWebhookSecretResponseDescriptor instead')
const RotateWebhookSecretResponse$json = {
  '1': 'RotateWebhookSecretResponse',
  '2': [
    {
      '1': 'webhook',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Webhook',
      '10': 'webhook'
    },
    {'1': 'secret', '3': 2, '4': 1, '5': 9, '10': 'secret'},
  ],
};

/// Descriptor for `RotateWebhookSecretResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateWebhookSecretResponseDescriptor =
    $convert.base64Decode(
        'ChtSb3RhdGVXZWJob29rU2VjcmV0UmVzcG9uc2USMAoHd2ViaG9vaxgBIAEoCzIWLnRva3VseS'
        '5kZXYudjEuV2ViaG9va1IHd2ViaG9vaxIWCgZzZWNyZXQYAiABKAlSBnNlY3JldA==');

@$core.Deprecated('Use pingWebhookRequestDescriptor instead')
const PingWebhookRequest$json = {
  '1': 'PingWebhookRequest',
  '2': [
    {'1': 'webhook_id', '3': 1, '4': 1, '5': 9, '10': 'webhookId'},
  ],
};

/// Descriptor for `PingWebhookRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pingWebhookRequestDescriptor =
    $convert.base64Decode(
        'ChJQaW5nV2ViaG9va1JlcXVlc3QSHQoKd2ViaG9va19pZBgBIAEoCVIJd2ViaG9va0lk');

@$core.Deprecated('Use pingWebhookResponseDescriptor instead')
const PingWebhookResponse$json = {
  '1': 'PingWebhookResponse',
  '2': [
    {
      '1': 'delivery',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Delivery',
      '10': 'delivery'
    },
  ],
};

/// Descriptor for `PingWebhookResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pingWebhookResponseDescriptor = $convert.base64Decode(
    'ChNQaW5nV2ViaG9va1Jlc3BvbnNlEjMKCGRlbGl2ZXJ5GAEgASgLMhcudG9rdWx5LmRldi52MS'
    '5EZWxpdmVyeVIIZGVsaXZlcnk=');

@$core.Deprecated('Use deliveryAttemptDescriptor instead')
const DeliveryAttempt$json = {
  '1': 'DeliveryAttempt',
  '2': [
    {
      '1': 'at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'at'
    },
    {'1': 'status_code', '3': 2, '4': 1, '5': 5, '10': 'statusCode'},
    {'1': 'latency_ms', '3': 3, '4': 1, '5': 5, '10': 'latencyMs'},
    {'1': 'response_snippet', '3': 4, '4': 1, '5': 9, '10': 'responseSnippet'},
    {'1': 'error', '3': 5, '4': 1, '5': 9, '10': 'error'},
  ],
};

/// Descriptor for `DeliveryAttempt`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deliveryAttemptDescriptor = $convert.base64Decode(
    'Cg9EZWxpdmVyeUF0dGVtcHQSKgoCYXQYASABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW'
    '1wUgJhdBIfCgtzdGF0dXNfY29kZRgCIAEoBVIKc3RhdHVzQ29kZRIdCgpsYXRlbmN5X21zGAMg'
    'ASgFUglsYXRlbmN5TXMSKQoQcmVzcG9uc2Vfc25pcHBldBgEIAEoCVIPcmVzcG9uc2VTbmlwcG'
    'V0EhQKBWVycm9yGAUgASgJUgVlcnJvcg==');

@$core.Deprecated('Use deliveryDescriptor instead')
const Delivery$json = {
  '1': 'Delivery',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'webhook_id', '3': 2, '4': 1, '5': 9, '10': 'webhookId'},
    {'1': 'event_id', '3': 3, '4': 1, '5': 9, '10': 'eventId'},
    {'1': 'event_type', '3': 4, '4': 1, '5': 9, '10': 'eventType'},
    {
      '1': 'status',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.DeliveryStatus',
      '10': 'status'
    },
    {'1': 'attempt_count', '3': 6, '4': 1, '5': 5, '10': 'attemptCount'},
    {
      '1': 'created_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'next_attempt_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'nextAttemptAt'
    },
    {
      '1': 'completed_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'completedAt'
    },
    {'1': 'replay_of', '3': 10, '4': 1, '5': 9, '10': 'replayOf'},
    {
      '1': 'attempts',
      '3': 11,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.DeliveryAttempt',
      '10': 'attempts'
    },
    {'1': 'payload', '3': 12, '4': 1, '5': 9, '10': 'payload'},
  ],
};

/// Descriptor for `Delivery`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deliveryDescriptor = $convert.base64Decode(
    'CghEZWxpdmVyeRIOCgJpZBgBIAEoCVICaWQSHQoKd2ViaG9va19pZBgCIAEoCVIJd2ViaG9va0'
    'lkEhkKCGV2ZW50X2lkGAMgASgJUgdldmVudElkEh0KCmV2ZW50X3R5cGUYBCABKAlSCWV2ZW50'
    'VHlwZRI1CgZzdGF0dXMYBSABKA4yHS50b2t1bHkuZGV2LnYxLkRlbGl2ZXJ5U3RhdHVzUgZzdG'
    'F0dXMSIwoNYXR0ZW1wdF9jb3VudBgGIAEoBVIMYXR0ZW1wdENvdW50EjkKCmNyZWF0ZWRfYXQY'
    'ByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSQgoPbmV4dF9hdH'
    'RlbXB0X2F0GAggASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFINbmV4dEF0dGVtcHRB'
    'dBI9Cgxjb21wbGV0ZWRfYXQYCSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgtjb2'
    '1wbGV0ZWRBdBIbCglyZXBsYXlfb2YYCiABKAlSCHJlcGxheU9mEjoKCGF0dGVtcHRzGAsgAygL'
    'Mh4udG9rdWx5LmRldi52MS5EZWxpdmVyeUF0dGVtcHRSCGF0dGVtcHRzEhgKB3BheWxvYWQYDC'
    'ABKAlSB3BheWxvYWQ=');

@$core.Deprecated('Use listDeliveriesRequestDescriptor instead')
const ListDeliveriesRequest$json = {
  '1': 'ListDeliveriesRequest',
  '2': [
    {'1': 'webhook_id', '3': 1, '4': 1, '5': 9, '10': 'webhookId'},
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {
      '1': 'status',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.DeliveryStatus',
      '10': 'status'
    },
  ],
};

/// Descriptor for `ListDeliveriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDeliveriesRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0RGVsaXZlcmllc1JlcXVlc3QSHQoKd2ViaG9va19pZBgBIAEoCVIJd2ViaG9va0lkEj'
    'EKBHBhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdlEjUKBnN0'
    'YXR1cxgDIAEoDjIdLnRva3VseS5kZXYudjEuRGVsaXZlcnlTdGF0dXNSBnN0YXR1cw==');

@$core.Deprecated('Use listDeliveriesResponseDescriptor instead')
const ListDeliveriesResponse$json = {
  '1': 'ListDeliveriesResponse',
  '2': [
    {
      '1': 'deliveries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.Delivery',
      '10': 'deliveries'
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

/// Descriptor for `ListDeliveriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDeliveriesResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0RGVsaXZlcmllc1Jlc3BvbnNlEjcKCmRlbGl2ZXJpZXMYASADKAsyFy50b2t1bHkuZG'
    'V2LnYxLkRlbGl2ZXJ5UgpkZWxpdmVyaWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9u'
    'LnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use getDeliveryRequestDescriptor instead')
const GetDeliveryRequest$json = {
  '1': 'GetDeliveryRequest',
  '2': [
    {'1': 'delivery_id', '3': 1, '4': 1, '5': 9, '10': 'deliveryId'},
  ],
};

/// Descriptor for `GetDeliveryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDeliveryRequestDescriptor = $convert.base64Decode(
    'ChJHZXREZWxpdmVyeVJlcXVlc3QSHwoLZGVsaXZlcnlfaWQYASABKAlSCmRlbGl2ZXJ5SWQ=');

@$core.Deprecated('Use getDeliveryResponseDescriptor instead')
const GetDeliveryResponse$json = {
  '1': 'GetDeliveryResponse',
  '2': [
    {
      '1': 'delivery',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Delivery',
      '10': 'delivery'
    },
  ],
};

/// Descriptor for `GetDeliveryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDeliveryResponseDescriptor = $convert.base64Decode(
    'ChNHZXREZWxpdmVyeVJlc3BvbnNlEjMKCGRlbGl2ZXJ5GAEgASgLMhcudG9rdWx5LmRldi52MS'
    '5EZWxpdmVyeVIIZGVsaXZlcnk=');

@$core.Deprecated('Use replayDeliveryRequestDescriptor instead')
const ReplayDeliveryRequest$json = {
  '1': 'ReplayDeliveryRequest',
  '2': [
    {'1': 'delivery_id', '3': 1, '4': 1, '5': 9, '10': 'deliveryId'},
  ],
};

/// Descriptor for `ReplayDeliveryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replayDeliveryRequestDescriptor = $convert.base64Decode(
    'ChVSZXBsYXlEZWxpdmVyeVJlcXVlc3QSHwoLZGVsaXZlcnlfaWQYASABKAlSCmRlbGl2ZXJ5SW'
    'Q=');

@$core.Deprecated('Use replayDeliveryResponseDescriptor instead')
const ReplayDeliveryResponse$json = {
  '1': 'ReplayDeliveryResponse',
  '2': [
    {
      '1': 'delivery',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.Delivery',
      '10': 'delivery'
    },
  ],
};

/// Descriptor for `ReplayDeliveryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replayDeliveryResponseDescriptor =
    $convert.base64Decode(
        'ChZSZXBsYXlEZWxpdmVyeVJlc3BvbnNlEjMKCGRlbGl2ZXJ5GAEgASgLMhcudG9rdWx5LmRldi'
        '52MS5EZWxpdmVyeVIIZGVsaXZlcnk=');

@$core.Deprecated('Use apiMethodDescriptor instead')
const ApiMethod$json = {
  '1': 'ApiMethod',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'service', '3': 2, '4': 1, '5': 9, '10': 'service'},
    {'1': 'path', '3': 3, '4': 1, '5': 9, '10': 'path'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {'1': 'request_type', '3': 5, '4': 1, '5': 9, '10': 'requestType'},
    {'1': 'response_type', '3': 6, '4': 1, '5': 9, '10': 'responseType'},
    {'1': 'client_streaming', '3': 7, '4': 1, '5': 8, '10': 'clientStreaming'},
    {'1': 'server_streaming', '3': 8, '4': 1, '5': 8, '10': 'serverStreaming'},
    {
      '1': 'access',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.ApiAccess',
      '10': 'access'
    },
    {'1': 'scope', '3': 10, '4': 1, '5': 9, '10': 'scope'},
    {'1': 'request_schema', '3': 11, '4': 1, '5': 9, '10': 'requestSchema'},
    {'1': 'response_schema', '3': 12, '4': 1, '5': 9, '10': 'responseSchema'},
  ],
};

/// Descriptor for `ApiMethod`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List apiMethodDescriptor = $convert.base64Decode(
    'CglBcGlNZXRob2QSEgoEbmFtZRgBIAEoCVIEbmFtZRIYCgdzZXJ2aWNlGAIgASgJUgdzZXJ2aW'
    'NlEhIKBHBhdGgYAyABKAlSBHBhdGgSIAoLZGVzY3JpcHRpb24YBCABKAlSC2Rlc2NyaXB0aW9u'
    'EiEKDHJlcXVlc3RfdHlwZRgFIAEoCVILcmVxdWVzdFR5cGUSIwoNcmVzcG9uc2VfdHlwZRgGIA'
    'EoCVIMcmVzcG9uc2VUeXBlEikKEGNsaWVudF9zdHJlYW1pbmcYByABKAhSD2NsaWVudFN0cmVh'
    'bWluZxIpChBzZXJ2ZXJfc3RyZWFtaW5nGAggASgIUg9zZXJ2ZXJTdHJlYW1pbmcSMAoGYWNjZX'
    'NzGAkgASgOMhgudG9rdWx5LmRldi52MS5BcGlBY2Nlc3NSBmFjY2VzcxIUCgVzY29wZRgKIAEo'
    'CVIFc2NvcGUSJQoOcmVxdWVzdF9zY2hlbWEYCyABKAlSDXJlcXVlc3RTY2hlbWESJwoPcmVzcG'
    '9uc2Vfc2NoZW1hGAwgASgJUg5yZXNwb25zZVNjaGVtYQ==');

@$core.Deprecated('Use apiServiceDescriptor instead')
const ApiService$json = {
  '1': 'ApiService',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'domain', '3': 2, '4': 1, '5': 9, '10': 'domain'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'methods',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.ApiMethod',
      '10': 'methods'
    },
  ],
};

/// Descriptor for `ApiService`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List apiServiceDescriptor = $convert.base64Decode(
    'CgpBcGlTZXJ2aWNlEhIKBG5hbWUYASABKAlSBG5hbWUSFgoGZG9tYWluGAIgASgJUgZkb21haW'
    '4SIAoLZGVzY3JpcHRpb24YAyABKAlSC2Rlc2NyaXB0aW9uEjIKB21ldGhvZHMYBCADKAsyGC50'
    'b2t1bHkuZGV2LnYxLkFwaU1ldGhvZFIHbWV0aG9kcw==');

@$core.Deprecated('Use listServicesRequestDescriptor instead')
const ListServicesRequest$json = {
  '1': 'ListServicesRequest',
  '2': [
    {'1': 'domain', '3': 1, '4': 1, '5': 9, '10': 'domain'},
  ],
};

/// Descriptor for `ListServicesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listServicesRequestDescriptor =
    $convert.base64Decode(
        'ChNMaXN0U2VydmljZXNSZXF1ZXN0EhYKBmRvbWFpbhgBIAEoCVIGZG9tYWlu');

@$core.Deprecated('Use listServicesResponseDescriptor instead')
const ListServicesResponse$json = {
  '1': 'ListServicesResponse',
  '2': [
    {
      '1': 'services',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.ApiService',
      '10': 'services'
    },
  ],
};

/// Descriptor for `ListServicesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listServicesResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0U2VydmljZXNSZXNwb25zZRI1CghzZXJ2aWNlcxgBIAMoCzIZLnRva3VseS5kZXYudj'
    'EuQXBpU2VydmljZVIIc2VydmljZXM=');

@$core.Deprecated('Use getMethodRequestDescriptor instead')
const GetMethodRequest$json = {
  '1': 'GetMethodRequest',
  '2': [
    {'1': 'path', '3': 1, '4': 1, '5': 9, '10': 'path'},
  ],
};

/// Descriptor for `GetMethodRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMethodRequestDescriptor = $convert
    .base64Decode('ChBHZXRNZXRob2RSZXF1ZXN0EhIKBHBhdGgYASABKAlSBHBhdGg=');

@$core.Deprecated('Use getMethodResponseDescriptor instead')
const GetMethodResponse$json = {
  '1': 'GetMethodResponse',
  '2': [
    {
      '1': 'method',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.ApiMethod',
      '10': 'method'
    },
  ],
};

/// Descriptor for `GetMethodResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMethodResponseDescriptor = $convert.base64Decode(
    'ChFHZXRNZXRob2RSZXNwb25zZRIwCgZtZXRob2QYASABKAsyGC50b2t1bHkuZGV2LnYxLkFwaU'
    '1ldGhvZFIGbWV0aG9k');

@$core.Deprecated('Use getUsageRequestDescriptor instead')
const GetUsageRequest$json = {
  '1': 'GetUsageRequest',
  '2': [
    {'1': 'token_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'tokenId'},
    {'1': 'app_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'appId'},
    {'1': 'bot_id', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'botId'},
    {'1': 'days', '3': 4, '4': 1, '5': 5, '10': 'days'},
  ],
  '8': [
    {'1': 'subject'},
  ],
};

/// Descriptor for `GetUsageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUsageRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRVc2FnZVJlcXVlc3QSGwoIdG9rZW5faWQYASABKAlIAFIHdG9rZW5JZBIXCgZhcHBfaW'
    'QYAiABKAlIAFIFYXBwSWQSFwoGYm90X2lkGAMgASgJSABSBWJvdElkEhIKBGRheXMYBCABKAVS'
    'BGRheXNCCQoHc3ViamVjdA==');

@$core.Deprecated('Use usageDayDescriptor instead')
const UsageDay$json = {
  '1': 'UsageDay',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'requests', '3': 2, '4': 1, '5': 3, '10': 'requests'},
    {'1': 'errors', '3': 3, '4': 1, '5': 3, '10': 'errors'},
  ],
};

/// Descriptor for `UsageDay`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List usageDayDescriptor = $convert.base64Decode(
    'CghVc2FnZURheRISCgRkYXRlGAEgASgJUgRkYXRlEhoKCHJlcXVlc3RzGAIgASgDUghyZXF1ZX'
    'N0cxIWCgZlcnJvcnMYAyABKANSBmVycm9ycw==');

@$core.Deprecated('Use usageMethodDescriptor instead')
const UsageMethod$json = {
  '1': 'UsageMethod',
  '2': [
    {'1': 'procedure', '3': 1, '4': 1, '5': 9, '10': 'procedure'},
    {'1': 'requests', '3': 2, '4': 1, '5': 3, '10': 'requests'},
    {'1': 'errors', '3': 3, '4': 1, '5': 3, '10': 'errors'},
    {'1': 'average_ms', '3': 4, '4': 1, '5': 5, '10': 'averageMs'},
  ],
};

/// Descriptor for `UsageMethod`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List usageMethodDescriptor = $convert.base64Decode(
    'CgtVc2FnZU1ldGhvZBIcCglwcm9jZWR1cmUYASABKAlSCXByb2NlZHVyZRIaCghyZXF1ZXN0cx'
    'gCIAEoA1IIcmVxdWVzdHMSFgoGZXJyb3JzGAMgASgDUgZlcnJvcnMSHQoKYXZlcmFnZV9tcxgE'
    'IAEoBVIJYXZlcmFnZU1z');

@$core.Deprecated('Use getUsageResponseDescriptor instead')
const GetUsageResponse$json = {
  '1': 'GetUsageResponse',
  '2': [
    {'1': 'requests', '3': 1, '4': 1, '5': 3, '10': 'requests'},
    {'1': 'errors', '3': 2, '4': 1, '5': 3, '10': 'errors'},
    {
      '1': 'days',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.UsageDay',
      '10': 'days'
    },
    {
      '1': 'methods',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.UsageMethod',
      '10': 'methods'
    },
  ],
};

/// Descriptor for `GetUsageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUsageResponseDescriptor = $convert.base64Decode(
    'ChBHZXRVc2FnZVJlc3BvbnNlEhoKCHJlcXVlc3RzGAEgASgDUghyZXF1ZXN0cxIWCgZlcnJvcn'
    'MYAiABKANSBmVycm9ycxIrCgRkYXlzGAMgAygLMhcudG9rdWx5LmRldi52MS5Vc2FnZURheVIE'
    'ZGF5cxI0CgdtZXRob2RzGAQgAygLMhoudG9rdWx5LmRldi52MS5Vc2FnZU1ldGhvZFIHbWV0aG'
    '9kcw==');

@$core.Deprecated('Use miniAppManifestDescriptor instead')
const MiniAppManifest$json = {
  '1': 'MiniAppManifest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'icon',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'icon'
    },
    {'1': 'launch_url', '3': 3, '4': 1, '5': 9, '10': 'launchUrl'},
    {'1': 'scopes', '3': 4, '4': 3, '5': 9, '10': 'scopes'},
  ],
};

/// Descriptor for `MiniAppManifest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List miniAppManifestDescriptor = $convert.base64Decode(
    'Cg9NaW5pQXBwTWFuaWZlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZRIrCgRpY29uGAIgASgLMhcudG'
    '9rdWx5LmNvbW1vbi52MS5JbWFnZVIEaWNvbhIdCgpsYXVuY2hfdXJsGAMgASgJUglsYXVuY2hV'
    'cmwSFgoGc2NvcGVzGAQgAygJUgZzY29wZXM=');

@$core.Deprecated('Use miniAppScopeDescriptor instead')
const MiniAppScope$json = {
  '1': 'MiniAppScope',
  '2': [
    {'1': 'scope', '3': 1, '4': 1, '5': 9, '10': 'scope'},
    {
      '1': 'description',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'description'
    },
  ],
};

/// Descriptor for `MiniAppScope`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List miniAppScopeDescriptor = $convert.base64Decode(
    'CgxNaW5pQXBwU2NvcGUSFAoFc2NvcGUYASABKAlSBXNjb3BlEkEKC2Rlc2NyaXB0aW9uGAIgAS'
    'gLMh8udG9rdWx5LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0UgtkZXNjcmlwdGlvbg==');

@$core.Deprecated('Use miniAppReviewDescriptor instead')
const MiniAppReview$json = {
  '1': 'MiniAppReview',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {
      '1': 'app',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.PublicApp',
      '10': 'app'
    },
    {
      '1': 'draft',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppManifest',
      '10': 'draft'
    },
    {
      '1': 'state',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.dev.v1.MiniAppReviewState',
      '10': 'state'
    },
    {'1': 'revision', '3': 5, '4': 1, '5': 5, '10': 'revision'},
    {'1': 'review_note', '3': 6, '4': 1, '5': 9, '10': 'reviewNote'},
    {
      '1': 'submitted_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'submittedAt'
    },
    {
      '1': 'reviewed_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reviewedAt'
    },
    {
      '1': 'live',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppManifest',
      '10': 'live'
    },
    {
      '1': 'approved_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'approvedAt'
    },
  ],
};

/// Descriptor for `MiniAppReview`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List miniAppReviewDescriptor = $convert.base64Decode(
    'Cg1NaW5pQXBwUmV2aWV3EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQSKgoDYXBwGAIgASgLMhgudG'
    '9rdWx5LmRldi52MS5QdWJsaWNBcHBSA2FwcBI0CgVkcmFmdBgDIAEoCzIeLnRva3VseS5kZXYu'
    'djEuTWluaUFwcE1hbmlmZXN0UgVkcmFmdBI3CgVzdGF0ZRgEIAEoDjIhLnRva3VseS5kZXYudj'
    'EuTWluaUFwcFJldmlld1N0YXRlUgVzdGF0ZRIaCghyZXZpc2lvbhgFIAEoBVIIcmV2aXNpb24S'
    'HwoLcmV2aWV3X25vdGUYBiABKAlSCnJldmlld05vdGUSPQoMc3VibWl0dGVkX2F0GAcgASgLMh'
    'ouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILc3VibWl0dGVkQXQSOwoLcmV2aWV3ZWRfYXQY'
    'CCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpyZXZpZXdlZEF0EjIKBGxpdmUYCS'
    'ABKAsyHi50b2t1bHkuZGV2LnYxLk1pbmlBcHBNYW5pZmVzdFIEbGl2ZRI7CgthcHByb3ZlZF9h'
    'dBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCmFwcHJvdmVkQXQ=');

@$core.Deprecated('Use miniAppDescriptor instead')
const MiniApp$json = {
  '1': 'MiniApp',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'icon',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'icon'
    },
    {'1': 'launch_url', '3': 4, '4': 1, '5': 9, '10': 'launchUrl'},
    {'1': 'origin', '3': 5, '4': 1, '5': 9, '10': 'origin'},
    {
      '1': 'scopes',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppScope',
      '10': 'scopes'
    },
    {
      '1': 'developer',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'developer'
    },
  ],
};

/// Descriptor for `MiniApp`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List miniAppDescriptor = $convert.base64Decode(
    'CgdNaW5pQXBwEhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQSEgoEbmFtZRgCIAEoCVIEbmFtZRIrCg'
    'RpY29uGAMgASgLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIEaWNvbhIdCgpsYXVuY2hfdXJs'
    'GAQgASgJUglsYXVuY2hVcmwSFgoGb3JpZ2luGAUgASgJUgZvcmlnaW4SMwoGc2NvcGVzGAYgAy'
    'gLMhsudG9rdWx5LmRldi52MS5NaW5pQXBwU2NvcGVSBnNjb3BlcxI7CglkZXZlbG9wZXIYByAB'
    'KAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UglkZXZlbG9wZXI=');

@$core.Deprecated('Use listMiniAppScopesRequestDescriptor instead')
const ListMiniAppScopesRequest$json = {
  '1': 'ListMiniAppScopesRequest',
};

/// Descriptor for `ListMiniAppScopesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMiniAppScopesRequestDescriptor =
    $convert.base64Decode('ChhMaXN0TWluaUFwcFNjb3Blc1JlcXVlc3Q=');

@$core.Deprecated('Use listMiniAppScopesResponseDescriptor instead')
const ListMiniAppScopesResponse$json = {
  '1': 'ListMiniAppScopesResponse',
  '2': [
    {
      '1': 'scopes',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppScope',
      '10': 'scopes'
    },
  ],
};

/// Descriptor for `ListMiniAppScopesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMiniAppScopesResponseDescriptor =
    $convert.base64Decode(
        'ChlMaXN0TWluaUFwcFNjb3Blc1Jlc3BvbnNlEjMKBnNjb3BlcxgBIAMoCzIbLnRva3VseS5kZX'
        'YudjEuTWluaUFwcFNjb3BlUgZzY29wZXM=');

@$core.Deprecated('Use getMiniAppReviewRequestDescriptor instead')
const GetMiniAppReviewRequest$json = {
  '1': 'GetMiniAppReviewRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `GetMiniAppReviewRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMiniAppReviewRequestDescriptor =
    $convert.base64Decode(
        'ChdHZXRNaW5pQXBwUmV2aWV3UmVxdWVzdBIVCgZhcHBfaWQYASABKAlSBWFwcElk');

@$core.Deprecated('Use getMiniAppReviewResponseDescriptor instead')
const GetMiniAppReviewResponse$json = {
  '1': 'GetMiniAppReviewResponse',
  '2': [
    {
      '1': 'review',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppReview',
      '10': 'review'
    },
  ],
};

/// Descriptor for `GetMiniAppReviewResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMiniAppReviewResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRNaW5pQXBwUmV2aWV3UmVzcG9uc2USNAoGcmV2aWV3GAEgASgLMhwudG9rdWx5LmRldi'
        '52MS5NaW5pQXBwUmV2aWV3UgZyZXZpZXc=');

@$core.Deprecated('Use setMiniAppManifestRequestDescriptor instead')
const SetMiniAppManifestRequest$json = {
  '1': 'SetMiniAppManifestRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'icon_asset_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'iconAssetId',
      '17': true
    },
    {'1': 'launch_url', '3': 4, '4': 1, '5': 9, '10': 'launchUrl'},
    {'1': 'scopes', '3': 5, '4': 3, '5': 9, '10': 'scopes'},
  ],
  '8': [
    {'1': '_icon_asset_id'},
  ],
};

/// Descriptor for `SetMiniAppManifestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setMiniAppManifestRequestDescriptor = $convert.base64Decode(
    'ChlTZXRNaW5pQXBwTWFuaWZlc3RSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQSEgoEbm'
    'FtZRgCIAEoCVIEbmFtZRInCg1pY29uX2Fzc2V0X2lkGAMgASgJSABSC2ljb25Bc3NldElkiAEB'
    'Eh0KCmxhdW5jaF91cmwYBCABKAlSCWxhdW5jaFVybBIWCgZzY29wZXMYBSADKAlSBnNjb3Blc0'
    'IQCg5faWNvbl9hc3NldF9pZA==');

@$core.Deprecated('Use setMiniAppManifestResponseDescriptor instead')
const SetMiniAppManifestResponse$json = {
  '1': 'SetMiniAppManifestResponse',
  '2': [
    {
      '1': 'review',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppReview',
      '10': 'review'
    },
  ],
};

/// Descriptor for `SetMiniAppManifestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setMiniAppManifestResponseDescriptor =
    $convert.base64Decode(
        'ChpTZXRNaW5pQXBwTWFuaWZlc3RSZXNwb25zZRI0CgZyZXZpZXcYASABKAsyHC50b2t1bHkuZG'
        'V2LnYxLk1pbmlBcHBSZXZpZXdSBnJldmlldw==');

@$core.Deprecated('Use submitMiniAppRequestDescriptor instead')
const SubmitMiniAppRequest$json = {
  '1': 'SubmitMiniAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `SubmitMiniAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List submitMiniAppRequestDescriptor =
    $convert.base64Decode(
        'ChRTdWJtaXRNaW5pQXBwUmVxdWVzdBIVCgZhcHBfaWQYASABKAlSBWFwcElk');

@$core.Deprecated('Use submitMiniAppResponseDescriptor instead')
const SubmitMiniAppResponse$json = {
  '1': 'SubmitMiniAppResponse',
  '2': [
    {
      '1': 'review',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppReview',
      '10': 'review'
    },
  ],
};

/// Descriptor for `SubmitMiniAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List submitMiniAppResponseDescriptor = $convert.base64Decode(
    'ChVTdWJtaXRNaW5pQXBwUmVzcG9uc2USNAoGcmV2aWV3GAEgASgLMhwudG9rdWx5LmRldi52MS'
    '5NaW5pQXBwUmV2aWV3UgZyZXZpZXc=');

@$core.Deprecated('Use deleteMiniAppRequestDescriptor instead')
const DeleteMiniAppRequest$json = {
  '1': 'DeleteMiniAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `DeleteMiniAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteMiniAppRequestDescriptor =
    $convert.base64Decode(
        'ChREZWxldGVNaW5pQXBwUmVxdWVzdBIVCgZhcHBfaWQYASABKAlSBWFwcElk');

@$core.Deprecated('Use deleteMiniAppResponseDescriptor instead')
const DeleteMiniAppResponse$json = {
  '1': 'DeleteMiniAppResponse',
};

/// Descriptor for `DeleteMiniAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteMiniAppResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVNaW5pQXBwUmVzcG9uc2U=');

@$core.Deprecated('Use getMiniAppRequestDescriptor instead')
const GetMiniAppRequest$json = {
  '1': 'GetMiniAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `GetMiniAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMiniAppRequestDescriptor = $convert
    .base64Decode('ChFHZXRNaW5pQXBwUmVxdWVzdBIVCgZhcHBfaWQYASABKAlSBWFwcElk');

@$core.Deprecated('Use getMiniAppResponseDescriptor instead')
const GetMiniAppResponse$json = {
  '1': 'GetMiniAppResponse',
  '2': [
    {
      '1': 'mini_app',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniApp',
      '10': 'miniApp'
    },
    {'1': 'granted_scopes', '3': 2, '4': 3, '5': 9, '10': 'grantedScopes'},
  ],
};

/// Descriptor for `GetMiniAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMiniAppResponseDescriptor = $convert.base64Decode(
    'ChJHZXRNaW5pQXBwUmVzcG9uc2USMQoIbWluaV9hcHAYASABKAsyFi50b2t1bHkuZGV2LnYxLk'
    '1pbmlBcHBSB21pbmlBcHASJQoOZ3JhbnRlZF9zY29wZXMYAiADKAlSDWdyYW50ZWRTY29wZXM=');

@$core.Deprecated('Use startMiniAppSignInRequestDescriptor instead')
const StartMiniAppSignInRequest$json = {
  '1': 'StartMiniAppSignInRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {'1': 'code_challenge', '3': 2, '4': 1, '5': 9, '10': 'codeChallenge'},
  ],
};

/// Descriptor for `StartMiniAppSignInRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startMiniAppSignInRequestDescriptor =
    $convert.base64Decode(
        'ChlTdGFydE1pbmlBcHBTaWduSW5SZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQSJQoOY2'
        '9kZV9jaGFsbGVuZ2UYAiABKAlSDWNvZGVDaGFsbGVuZ2U=');

@$core.Deprecated('Use startMiniAppSignInResponseDescriptor instead')
const StartMiniAppSignInResponse$json = {
  '1': 'StartMiniAppSignInResponse',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
  ],
};

/// Descriptor for `StartMiniAppSignInResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startMiniAppSignInResponseDescriptor =
    $convert.base64Decode(
        'ChpTdGFydE1pbmlBcHBTaWduSW5SZXNwb25zZRISCgRjb2RlGAEgASgJUgRjb2Rl');

@$core.Deprecated('Use listMiniAppsRequestDescriptor instead')
const ListMiniAppsRequest$json = {
  '1': 'ListMiniAppsRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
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

/// Descriptor for `ListMiniAppsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMiniAppsRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0TWluaUFwcHNSZXF1ZXN0EhQKBXF1ZXJ5GAEgASgJUgVxdWVyeRIxCgRwYWdlGAIgAS'
    'gLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listMiniAppsResponseDescriptor instead')
const ListMiniAppsResponse$json = {
  '1': 'ListMiniAppsResponse',
  '2': [
    {
      '1': 'mini_apps',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniApp',
      '10': 'miniApps'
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

/// Descriptor for `ListMiniAppsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMiniAppsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0TWluaUFwcHNSZXNwb25zZRIzCgltaW5pX2FwcHMYASADKAsyFi50b2t1bHkuZGV2Ln'
    'YxLk1pbmlBcHBSCG1pbmlBcHBzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBh'
    'Z2VJbmZvUgRwYWdl');

@$core.Deprecated('Use grantMiniAppRequestDescriptor instead')
const GrantMiniAppRequest$json = {
  '1': 'GrantMiniAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {'1': 'scopes', '3': 2, '4': 3, '5': 9, '10': 'scopes'},
  ],
};

/// Descriptor for `GrantMiniAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List grantMiniAppRequestDescriptor = $convert.base64Decode(
    'ChNHcmFudE1pbmlBcHBSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQSFgoGc2NvcGVzGA'
    'IgAygJUgZzY29wZXM=');

@$core.Deprecated('Use grantMiniAppResponseDescriptor instead')
const GrantMiniAppResponse$json = {
  '1': 'GrantMiniAppResponse',
  '2': [
    {'1': 'granted_scopes', '3': 1, '4': 3, '5': 9, '10': 'grantedScopes'},
  ],
};

/// Descriptor for `GrantMiniAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List grantMiniAppResponseDescriptor = $convert.base64Decode(
    'ChRHcmFudE1pbmlBcHBSZXNwb25zZRIlCg5ncmFudGVkX3Njb3BlcxgBIAMoCVINZ3JhbnRlZF'
    'Njb3Blcw==');

@$core.Deprecated('Use revokeMiniAppGrantRequestDescriptor instead')
const RevokeMiniAppGrantRequest$json = {
  '1': 'RevokeMiniAppGrantRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
  ],
};

/// Descriptor for `RevokeMiniAppGrantRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeMiniAppGrantRequestDescriptor =
    $convert.base64Decode(
        'ChlSZXZva2VNaW5pQXBwR3JhbnRSZXF1ZXN0EhUKBmFwcF9pZBgBIAEoCVIFYXBwSWQ=');

@$core.Deprecated('Use revokeMiniAppGrantResponseDescriptor instead')
const RevokeMiniAppGrantResponse$json = {
  '1': 'RevokeMiniAppGrantResponse',
};

/// Descriptor for `RevokeMiniAppGrantResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeMiniAppGrantResponseDescriptor =
    $convert.base64Decode('ChpSZXZva2VNaW5pQXBwR3JhbnRSZXNwb25zZQ==');

@$core.Deprecated('Use miniAppPersonDescriptor instead')
const MiniAppPerson$json = {
  '1': 'MiniAppPerson',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'app_user_id', '3': 2, '4': 1, '5': 9, '10': 'appUserId'},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'avatar_url', '3': 4, '4': 1, '5': 9, '10': 'avatarUrl'},
  ],
};

/// Descriptor for `MiniAppPerson`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List miniAppPersonDescriptor = $convert.base64Decode(
    'Cg1NaW5pQXBwUGVyc29uEhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIeCgthcHBfdXNlcl9pZB'
    'gCIAEoCVIJYXBwVXNlcklkEhIKBG5hbWUYAyABKAlSBG5hbWUSHQoKYXZhdGFyX3VybBgEIAEo'
    'CVIJYXZhdGFyVXJs');

@$core.Deprecated('Use getMiniAppPeopleRequestDescriptor instead')
const GetMiniAppPeopleRequest$json = {
  '1': 'GetMiniAppPeopleRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `GetMiniAppPeopleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMiniAppPeopleRequestDescriptor = $convert.base64Decode(
    'ChdHZXRNaW5pQXBwUGVvcGxlUmVxdWVzdBIVCgZhcHBfaWQYASABKAlSBWFwcElkEjgKCHVzZX'
    'JfaWRzGAIgAygJQh26SAeSAQQIARAVgrUYD1RPT19NQU5ZX1BFT1BMRVIHdXNlcklkcw==');

@$core.Deprecated('Use getMiniAppPeopleResponseDescriptor instead')
const GetMiniAppPeopleResponse$json = {
  '1': 'GetMiniAppPeopleResponse',
  '2': [
    {
      '1': 'people',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppPerson',
      '10': 'people'
    },
  ],
};

/// Descriptor for `GetMiniAppPeopleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMiniAppPeopleResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRNaW5pQXBwUGVvcGxlUmVzcG9uc2USNAoGcGVvcGxlGAEgAygLMhwudG9rdWx5LmRldi'
        '52MS5NaW5pQXBwUGVyc29uUgZwZW9wbGU=');

@$core.Deprecated('Use checkMiniAppFriendsRequestDescriptor instead')
const CheckMiniAppFriendsRequest$json = {
  '1': 'CheckMiniAppFriendsRequest',
  '2': [
    {'1': 'user_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `CheckMiniAppFriendsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkMiniAppFriendsRequestDescriptor =
    $convert.base64Decode(
        'ChpDaGVja01pbmlBcHBGcmllbmRzUmVxdWVzdBI3Cgh1c2VyX2lkcxgBIAMoCUIcukgGkgEDEM'
        'gBgrUYD1RPT19NQU5ZX1BFT1BMRVIHdXNlcklkcw==');

@$core.Deprecated('Use checkMiniAppFriendsResponseDescriptor instead')
const CheckMiniAppFriendsResponse$json = {
  '1': 'CheckMiniAppFriendsResponse',
  '2': [
    {
      '1': 'unshareable_user_ids',
      '3': 1,
      '4': 3,
      '5': 9,
      '10': 'unshareableUserIds'
    },
  ],
};

/// Descriptor for `CheckMiniAppFriendsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkMiniAppFriendsResponseDescriptor =
    $convert.base64Decode(
        'ChtDaGVja01pbmlBcHBGcmllbmRzUmVzcG9uc2USMAoUdW5zaGFyZWFibGVfdXNlcl9pZHMYAS'
        'ADKAlSEnVuc2hhcmVhYmxlVXNlcklkcw==');

@$core.Deprecated('Use listMiniAppReviewsRequestDescriptor instead')
const ListMiniAppReviewsRequest$json = {
  '1': 'ListMiniAppReviewsRequest',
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

/// Descriptor for `ListMiniAppReviewsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMiniAppReviewsRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0TWluaUFwcFJldmlld3NSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listMiniAppReviewsResponseDescriptor instead')
const ListMiniAppReviewsResponse$json = {
  '1': 'ListMiniAppReviewsResponse',
  '2': [
    {
      '1': 'reviews',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppReview',
      '10': 'reviews'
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

/// Descriptor for `ListMiniAppReviewsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMiniAppReviewsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0TWluaUFwcFJldmlld3NSZXNwb25zZRI2CgdyZXZpZXdzGAEgAygLMhwudG9rdWx5Lm'
        'Rldi52MS5NaW5pQXBwUmV2aWV3UgdyZXZpZXdzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29t'
        'bW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use reviewMiniAppRequestDescriptor instead')
const ReviewMiniAppRequest$json = {
  '1': 'ReviewMiniAppRequest',
  '2': [
    {'1': 'app_id', '3': 1, '4': 1, '5': 9, '10': 'appId'},
    {'1': 'revision', '3': 2, '4': 1, '5': 5, '10': 'revision'},
    {'1': 'approve', '3': 3, '4': 1, '5': 8, '10': 'approve'},
    {'1': 'note', '3': 4, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `ReviewMiniAppRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewMiniAppRequestDescriptor = $convert.base64Decode(
    'ChRSZXZpZXdNaW5pQXBwUmVxdWVzdBIVCgZhcHBfaWQYASABKAlSBWFwcElkEhoKCHJldmlzaW'
    '9uGAIgASgFUghyZXZpc2lvbhIYCgdhcHByb3ZlGAMgASgIUgdhcHByb3ZlEhIKBG5vdGUYBCAB'
    'KAlSBG5vdGU=');

@$core.Deprecated('Use reviewMiniAppResponseDescriptor instead')
const ReviewMiniAppResponse$json = {
  '1': 'ReviewMiniAppResponse',
  '2': [
    {
      '1': 'review',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.dev.v1.MiniAppReview',
      '10': 'review'
    },
  ],
};

/// Descriptor for `ReviewMiniAppResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewMiniAppResponseDescriptor = $convert.base64Decode(
    'ChVSZXZpZXdNaW5pQXBwUmVzcG9uc2USNAoGcmV2aWV3GAEgASgLMhwudG9rdWx5LmRldi52MS'
    '5NaW5pQXBwUmV2aWV3UgZyZXZpZXc=');

const $core.Map<$core.String, $core.dynamic> TokenServiceBase$json = {
  '1': 'TokenService',
  '2': [
    {
      '1': 'ListScopes',
      '2': '.tokuly.dev.v1.ListScopesRequest',
      '3': '.tokuly.dev.v1.ListScopesResponse'
    },
    {
      '1': 'CreateToken',
      '2': '.tokuly.dev.v1.CreateTokenRequest',
      '3': '.tokuly.dev.v1.CreateTokenResponse'
    },
    {
      '1': 'ListTokens',
      '2': '.tokuly.dev.v1.ListTokensRequest',
      '3': '.tokuly.dev.v1.ListTokensResponse'
    },
    {
      '1': 'RevokeToken',
      '2': '.tokuly.dev.v1.RevokeTokenRequest',
      '3': '.tokuly.dev.v1.RevokeTokenResponse'
    },
    {
      '1': 'GetCurrentToken',
      '2': '.tokuly.dev.v1.GetCurrentTokenRequest',
      '3': '.tokuly.dev.v1.GetCurrentTokenResponse'
    },
  ],
};

@$core.Deprecated('Use tokenServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    TokenServiceBase$messageJson = {
  '.tokuly.dev.v1.ListScopesRequest': ListScopesRequest$json,
  '.tokuly.dev.v1.ListScopesResponse': ListScopesResponse$json,
  '.tokuly.dev.v1.ScopeInfo': ScopeInfo$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.dev.v1.CreateTokenRequest': CreateTokenRequest$json,
  '.tokuly.dev.v1.CreateTokenResponse': CreateTokenResponse$json,
  '.tokuly.dev.v1.AccessToken': AccessToken$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.dev.v1.ListTokensRequest': ListTokensRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.dev.v1.ListTokensResponse': ListTokensResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.dev.v1.RevokeTokenRequest': RevokeTokenRequest$json,
  '.tokuly.dev.v1.RevokeTokenResponse': RevokeTokenResponse$json,
  '.tokuly.dev.v1.GetCurrentTokenRequest': GetCurrentTokenRequest$json,
  '.tokuly.dev.v1.GetCurrentTokenResponse': GetCurrentTokenResponse$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.dev.v1.PublicApp': PublicApp$json,
};

/// Descriptor for `TokenService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List tokenServiceDescriptor = $convert.base64Decode(
    'CgxUb2tlblNlcnZpY2USUQoKTGlzdFNjb3BlcxIgLnRva3VseS5kZXYudjEuTGlzdFNjb3Blc1'
    'JlcXVlc3QaIS50b2t1bHkuZGV2LnYxLkxpc3RTY29wZXNSZXNwb25zZRJUCgtDcmVhdGVUb2tl'
    'bhIhLnRva3VseS5kZXYudjEuQ3JlYXRlVG9rZW5SZXF1ZXN0GiIudG9rdWx5LmRldi52MS5Dcm'
    'VhdGVUb2tlblJlc3BvbnNlElEKCkxpc3RUb2tlbnMSIC50b2t1bHkuZGV2LnYxLkxpc3RUb2tl'
    'bnNSZXF1ZXN0GiEudG9rdWx5LmRldi52MS5MaXN0VG9rZW5zUmVzcG9uc2USVAoLUmV2b2tlVG'
    '9rZW4SIS50b2t1bHkuZGV2LnYxLlJldm9rZVRva2VuUmVxdWVzdBoiLnRva3VseS5kZXYudjEu'
    'UmV2b2tlVG9rZW5SZXNwb25zZRJgCg9HZXRDdXJyZW50VG9rZW4SJS50b2t1bHkuZGV2LnYxLk'
    'dldEN1cnJlbnRUb2tlblJlcXVlc3QaJi50b2t1bHkuZGV2LnYxLkdldEN1cnJlbnRUb2tlblJl'
    'c3BvbnNl');

const $core.Map<$core.String, $core.dynamic> AppServiceBase$json = {
  '1': 'AppService',
  '2': [
    {
      '1': 'CreateApp',
      '2': '.tokuly.dev.v1.CreateAppRequest',
      '3': '.tokuly.dev.v1.CreateAppResponse'
    },
    {
      '1': 'UpdateApp',
      '2': '.tokuly.dev.v1.UpdateAppRequest',
      '3': '.tokuly.dev.v1.UpdateAppResponse'
    },
    {
      '1': 'GetApp',
      '2': '.tokuly.dev.v1.GetAppRequest',
      '3': '.tokuly.dev.v1.GetAppResponse'
    },
    {
      '1': 'ListApps',
      '2': '.tokuly.dev.v1.ListAppsRequest',
      '3': '.tokuly.dev.v1.ListAppsResponse'
    },
    {
      '1': 'DeleteApp',
      '2': '.tokuly.dev.v1.DeleteAppRequest',
      '3': '.tokuly.dev.v1.DeleteAppResponse'
    },
    {
      '1': 'RotateClientSecret',
      '2': '.tokuly.dev.v1.RotateClientSecretRequest',
      '3': '.tokuly.dev.v1.RotateClientSecretResponse'
    },
    {
      '1': 'ListAppUsers',
      '2': '.tokuly.dev.v1.ListAppUsersRequest',
      '3': '.tokuly.dev.v1.ListAppUsersResponse'
    },
  ],
};

@$core.Deprecated('Use appServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AppServiceBase$messageJson = {
  '.tokuly.dev.v1.CreateAppRequest': CreateAppRequest$json,
  '.tokuly.dev.v1.CreateAppResponse': CreateAppResponse$json,
  '.tokuly.dev.v1.App': App$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.dev.v1.UpdateAppRequest': UpdateAppRequest$json,
  '.tokuly.dev.v1.UpdateAppResponse': UpdateAppResponse$json,
  '.tokuly.dev.v1.GetAppRequest': GetAppRequest$json,
  '.tokuly.dev.v1.GetAppResponse': GetAppResponse$json,
  '.tokuly.dev.v1.ListAppsRequest': ListAppsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.dev.v1.ListAppsResponse': ListAppsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.dev.v1.DeleteAppRequest': DeleteAppRequest$json,
  '.tokuly.dev.v1.DeleteAppResponse': DeleteAppResponse$json,
  '.tokuly.dev.v1.RotateClientSecretRequest': RotateClientSecretRequest$json,
  '.tokuly.dev.v1.RotateClientSecretResponse': RotateClientSecretResponse$json,
  '.tokuly.dev.v1.ListAppUsersRequest': ListAppUsersRequest$json,
  '.tokuly.dev.v1.ListAppUsersResponse': ListAppUsersResponse$json,
  '.tokuly.dev.v1.AppUser': AppUser$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
};

/// Descriptor for `AppService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List appServiceDescriptor = $convert.base64Decode(
    'CgpBcHBTZXJ2aWNlEk4KCUNyZWF0ZUFwcBIfLnRva3VseS5kZXYudjEuQ3JlYXRlQXBwUmVxdW'
    'VzdBogLnRva3VseS5kZXYudjEuQ3JlYXRlQXBwUmVzcG9uc2USTgoJVXBkYXRlQXBwEh8udG9r'
    'dWx5LmRldi52MS5VcGRhdGVBcHBSZXF1ZXN0GiAudG9rdWx5LmRldi52MS5VcGRhdGVBcHBSZX'
    'Nwb25zZRJFCgZHZXRBcHASHC50b2t1bHkuZGV2LnYxLkdldEFwcFJlcXVlc3QaHS50b2t1bHku'
    'ZGV2LnYxLkdldEFwcFJlc3BvbnNlEksKCExpc3RBcHBzEh4udG9rdWx5LmRldi52MS5MaXN0QX'
    'Bwc1JlcXVlc3QaHy50b2t1bHkuZGV2LnYxLkxpc3RBcHBzUmVzcG9uc2USTgoJRGVsZXRlQXBw'
    'Eh8udG9rdWx5LmRldi52MS5EZWxldGVBcHBSZXF1ZXN0GiAudG9rdWx5LmRldi52MS5EZWxldG'
    'VBcHBSZXNwb25zZRJpChJSb3RhdGVDbGllbnRTZWNyZXQSKC50b2t1bHkuZGV2LnYxLlJvdGF0'
    'ZUNsaWVudFNlY3JldFJlcXVlc3QaKS50b2t1bHkuZGV2LnYxLlJvdGF0ZUNsaWVudFNlY3JldF'
    'Jlc3BvbnNlElcKDExpc3RBcHBVc2VycxIiLnRva3VseS5kZXYudjEuTGlzdEFwcFVzZXJzUmVx'
    'dWVzdBojLnRva3VseS5kZXYudjEuTGlzdEFwcFVzZXJzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> AuthorizationServiceBase$json = {
  '1': 'AuthorizationService',
  '2': [
    {
      '1': 'GetPublicApp',
      '2': '.tokuly.dev.v1.GetPublicAppRequest',
      '3': '.tokuly.dev.v1.GetPublicAppResponse'
    },
    {
      '1': 'GetConsent',
      '2': '.tokuly.dev.v1.GetConsentRequest',
      '3': '.tokuly.dev.v1.GetConsentResponse'
    },
    {
      '1': 'ApproveAuthorization',
      '2': '.tokuly.dev.v1.ApproveAuthorizationRequest',
      '3': '.tokuly.dev.v1.ApproveAuthorizationResponse'
    },
    {
      '1': 'DenyAuthorization',
      '2': '.tokuly.dev.v1.DenyAuthorizationRequest',
      '3': '.tokuly.dev.v1.DenyAuthorizationResponse'
    },
    {
      '1': 'GetDeviceConsent',
      '2': '.tokuly.dev.v1.GetDeviceConsentRequest',
      '3': '.tokuly.dev.v1.GetDeviceConsentResponse'
    },
    {
      '1': 'ApproveDevice',
      '2': '.tokuly.dev.v1.ApproveDeviceRequest',
      '3': '.tokuly.dev.v1.ApproveDeviceResponse'
    },
    {
      '1': 'DenyDevice',
      '2': '.tokuly.dev.v1.DenyDeviceRequest',
      '3': '.tokuly.dev.v1.DenyDeviceResponse'
    },
    {
      '1': 'ListAuthorizedApps',
      '2': '.tokuly.dev.v1.ListAuthorizedAppsRequest',
      '3': '.tokuly.dev.v1.ListAuthorizedAppsResponse'
    },
    {
      '1': 'RevokeAuthorizedApp',
      '2': '.tokuly.dev.v1.RevokeAuthorizedAppRequest',
      '3': '.tokuly.dev.v1.RevokeAuthorizedAppResponse'
    },
  ],
};

@$core.Deprecated('Use authorizationServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AuthorizationServiceBase$messageJson = {
  '.tokuly.dev.v1.GetPublicAppRequest': GetPublicAppRequest$json,
  '.tokuly.dev.v1.GetPublicAppResponse': GetPublicAppResponse$json,
  '.tokuly.dev.v1.PublicApp': PublicApp$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.dev.v1.GetConsentRequest': GetConsentRequest$json,
  '.tokuly.dev.v1.AuthorizationRequest': AuthorizationRequest$json,
  '.tokuly.dev.v1.GetConsentResponse': GetConsentResponse$json,
  '.tokuly.dev.v1.Consent': Consent$json,
  '.tokuly.dev.v1.ScopeInfo': ScopeInfo$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.dev.v1.ApproveAuthorizationRequest':
      ApproveAuthorizationRequest$json,
  '.tokuly.dev.v1.ApproveAuthorizationResponse':
      ApproveAuthorizationResponse$json,
  '.tokuly.dev.v1.DenyAuthorizationRequest': DenyAuthorizationRequest$json,
  '.tokuly.dev.v1.DenyAuthorizationResponse': DenyAuthorizationResponse$json,
  '.tokuly.dev.v1.GetDeviceConsentRequest': GetDeviceConsentRequest$json,
  '.tokuly.dev.v1.GetDeviceConsentResponse': GetDeviceConsentResponse$json,
  '.tokuly.dev.v1.ApproveDeviceRequest': ApproveDeviceRequest$json,
  '.tokuly.dev.v1.ApproveDeviceResponse': ApproveDeviceResponse$json,
  '.tokuly.dev.v1.DenyDeviceRequest': DenyDeviceRequest$json,
  '.tokuly.dev.v1.DenyDeviceResponse': DenyDeviceResponse$json,
  '.tokuly.dev.v1.ListAuthorizedAppsRequest': ListAuthorizedAppsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.dev.v1.ListAuthorizedAppsResponse': ListAuthorizedAppsResponse$json,
  '.tokuly.dev.v1.AuthorizedApp': AuthorizedApp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.dev.v1.RevokeAuthorizedAppRequest': RevokeAuthorizedAppRequest$json,
  '.tokuly.dev.v1.RevokeAuthorizedAppResponse':
      RevokeAuthorizedAppResponse$json,
};

/// Descriptor for `AuthorizationService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List authorizationServiceDescriptor = $convert.base64Decode(
    'ChRBdXRob3JpemF0aW9uU2VydmljZRJXCgxHZXRQdWJsaWNBcHASIi50b2t1bHkuZGV2LnYxLk'
    'dldFB1YmxpY0FwcFJlcXVlc3QaIy50b2t1bHkuZGV2LnYxLkdldFB1YmxpY0FwcFJlc3BvbnNl'
    'ElEKCkdldENvbnNlbnQSIC50b2t1bHkuZGV2LnYxLkdldENvbnNlbnRSZXF1ZXN0GiEudG9rdW'
    'x5LmRldi52MS5HZXRDb25zZW50UmVzcG9uc2USbwoUQXBwcm92ZUF1dGhvcml6YXRpb24SKi50'
    'b2t1bHkuZGV2LnYxLkFwcHJvdmVBdXRob3JpemF0aW9uUmVxdWVzdBorLnRva3VseS5kZXYudj'
    'EuQXBwcm92ZUF1dGhvcml6YXRpb25SZXNwb25zZRJmChFEZW55QXV0aG9yaXphdGlvbhInLnRv'
    'a3VseS5kZXYudjEuRGVueUF1dGhvcml6YXRpb25SZXF1ZXN0GigudG9rdWx5LmRldi52MS5EZW'
    '55QXV0aG9yaXphdGlvblJlc3BvbnNlEmMKEEdldERldmljZUNvbnNlbnQSJi50b2t1bHkuZGV2'
    'LnYxLkdldERldmljZUNvbnNlbnRSZXF1ZXN0GicudG9rdWx5LmRldi52MS5HZXREZXZpY2VDb2'
    '5zZW50UmVzcG9uc2USWgoNQXBwcm92ZURldmljZRIjLnRva3VseS5kZXYudjEuQXBwcm92ZURl'
    'dmljZVJlcXVlc3QaJC50b2t1bHkuZGV2LnYxLkFwcHJvdmVEZXZpY2VSZXNwb25zZRJRCgpEZW'
    '55RGV2aWNlEiAudG9rdWx5LmRldi52MS5EZW55RGV2aWNlUmVxdWVzdBohLnRva3VseS5kZXYu'
    'djEuRGVueURldmljZVJlc3BvbnNlEmkKEkxpc3RBdXRob3JpemVkQXBwcxIoLnRva3VseS5kZX'
    'YudjEuTGlzdEF1dGhvcml6ZWRBcHBzUmVxdWVzdBopLnRva3VseS5kZXYudjEuTGlzdEF1dGhv'
    'cml6ZWRBcHBzUmVzcG9uc2USbAoTUmV2b2tlQXV0aG9yaXplZEFwcBIpLnRva3VseS5kZXYudj'
    'EuUmV2b2tlQXV0aG9yaXplZEFwcFJlcXVlc3QaKi50b2t1bHkuZGV2LnYxLlJldm9rZUF1dGhv'
    'cml6ZWRBcHBSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> BotServiceBase$json = {
  '1': 'BotService',
  '2': [
    {
      '1': 'CreateBot',
      '2': '.tokuly.dev.v1.CreateBotRequest',
      '3': '.tokuly.dev.v1.CreateBotResponse'
    },
    {
      '1': 'GetBot',
      '2': '.tokuly.dev.v1.GetBotRequest',
      '3': '.tokuly.dev.v1.GetBotResponse'
    },
    {
      '1': 'ListBots',
      '2': '.tokuly.dev.v1.ListBotsRequest',
      '3': '.tokuly.dev.v1.ListBotsResponse'
    },
    {
      '1': 'UpdateBot',
      '2': '.tokuly.dev.v1.UpdateBotRequest',
      '3': '.tokuly.dev.v1.UpdateBotResponse'
    },
    {
      '1': 'SetBotDisabled',
      '2': '.tokuly.dev.v1.SetBotDisabledRequest',
      '3': '.tokuly.dev.v1.SetBotDisabledResponse'
    },
    {
      '1': 'DeleteBot',
      '2': '.tokuly.dev.v1.DeleteBotRequest',
      '3': '.tokuly.dev.v1.DeleteBotResponse'
    },
    {
      '1': 'CreateBotToken',
      '2': '.tokuly.dev.v1.CreateBotTokenRequest',
      '3': '.tokuly.dev.v1.CreateBotTokenResponse'
    },
    {
      '1': 'ListBotTokens',
      '2': '.tokuly.dev.v1.ListBotTokensRequest',
      '3': '.tokuly.dev.v1.ListBotTokensResponse'
    },
    {
      '1': 'RevokeBotToken',
      '2': '.tokuly.dev.v1.RevokeBotTokenRequest',
      '3': '.tokuly.dev.v1.RevokeBotTokenResponse'
    },
    {
      '1': 'OfferBotTransfer',
      '2': '.tokuly.dev.v1.OfferBotTransferRequest',
      '3': '.tokuly.dev.v1.OfferBotTransferResponse'
    },
    {
      '1': 'ListBotTransfers',
      '2': '.tokuly.dev.v1.ListBotTransfersRequest',
      '3': '.tokuly.dev.v1.ListBotTransfersResponse'
    },
    {
      '1': 'AcceptBotTransfer',
      '2': '.tokuly.dev.v1.AcceptBotTransferRequest',
      '3': '.tokuly.dev.v1.AcceptBotTransferResponse'
    },
    {
      '1': 'CancelBotTransfer',
      '2': '.tokuly.dev.v1.CancelBotTransferRequest',
      '3': '.tokuly.dev.v1.CancelBotTransferResponse'
    },
  ],
};

@$core.Deprecated('Use botServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    BotServiceBase$messageJson = {
  '.tokuly.dev.v1.CreateBotRequest': CreateBotRequest$json,
  '.tokuly.dev.v1.CreateBotResponse': CreateBotResponse$json,
  '.tokuly.dev.v1.Bot': Bot$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.dev.v1.GetBotRequest': GetBotRequest$json,
  '.tokuly.dev.v1.GetBotResponse': GetBotResponse$json,
  '.tokuly.dev.v1.ListBotsRequest': ListBotsRequest$json,
  '.tokuly.dev.v1.ListBotsResponse': ListBotsResponse$json,
  '.tokuly.dev.v1.UpdateBotRequest': UpdateBotRequest$json,
  '.tokuly.dev.v1.UpdateBotResponse': UpdateBotResponse$json,
  '.tokuly.dev.v1.SetBotDisabledRequest': SetBotDisabledRequest$json,
  '.tokuly.dev.v1.SetBotDisabledResponse': SetBotDisabledResponse$json,
  '.tokuly.dev.v1.DeleteBotRequest': DeleteBotRequest$json,
  '.tokuly.dev.v1.DeleteBotResponse': DeleteBotResponse$json,
  '.tokuly.dev.v1.CreateBotTokenRequest': CreateBotTokenRequest$json,
  '.tokuly.dev.v1.CreateBotTokenResponse': CreateBotTokenResponse$json,
  '.tokuly.dev.v1.AccessToken': AccessToken$json,
  '.tokuly.dev.v1.ListBotTokensRequest': ListBotTokensRequest$json,
  '.tokuly.dev.v1.ListBotTokensResponse': ListBotTokensResponse$json,
  '.tokuly.dev.v1.RevokeBotTokenRequest': RevokeBotTokenRequest$json,
  '.tokuly.dev.v1.RevokeBotTokenResponse': RevokeBotTokenResponse$json,
  '.tokuly.dev.v1.OfferBotTransferRequest': OfferBotTransferRequest$json,
  '.tokuly.dev.v1.OfferBotTransferResponse': OfferBotTransferResponse$json,
  '.tokuly.dev.v1.BotTransfer': BotTransfer$json,
  '.tokuly.dev.v1.ListBotTransfersRequest': ListBotTransfersRequest$json,
  '.tokuly.dev.v1.ListBotTransfersResponse': ListBotTransfersResponse$json,
  '.tokuly.dev.v1.AcceptBotTransferRequest': AcceptBotTransferRequest$json,
  '.tokuly.dev.v1.AcceptBotTransferResponse': AcceptBotTransferResponse$json,
  '.tokuly.dev.v1.CancelBotTransferRequest': CancelBotTransferRequest$json,
  '.tokuly.dev.v1.CancelBotTransferResponse': CancelBotTransferResponse$json,
};

/// Descriptor for `BotService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List botServiceDescriptor = $convert.base64Decode(
    'CgpCb3RTZXJ2aWNlEk4KCUNyZWF0ZUJvdBIfLnRva3VseS5kZXYudjEuQ3JlYXRlQm90UmVxdW'
    'VzdBogLnRva3VseS5kZXYudjEuQ3JlYXRlQm90UmVzcG9uc2USRQoGR2V0Qm90EhwudG9rdWx5'
    'LmRldi52MS5HZXRCb3RSZXF1ZXN0Gh0udG9rdWx5LmRldi52MS5HZXRCb3RSZXNwb25zZRJLCg'
    'hMaXN0Qm90cxIeLnRva3VseS5kZXYudjEuTGlzdEJvdHNSZXF1ZXN0Gh8udG9rdWx5LmRldi52'
    'MS5MaXN0Qm90c1Jlc3BvbnNlEk4KCVVwZGF0ZUJvdBIfLnRva3VseS5kZXYudjEuVXBkYXRlQm'
    '90UmVxdWVzdBogLnRva3VseS5kZXYudjEuVXBkYXRlQm90UmVzcG9uc2USXQoOU2V0Qm90RGlz'
    'YWJsZWQSJC50b2t1bHkuZGV2LnYxLlNldEJvdERpc2FibGVkUmVxdWVzdBolLnRva3VseS5kZX'
    'YudjEuU2V0Qm90RGlzYWJsZWRSZXNwb25zZRJOCglEZWxldGVCb3QSHy50b2t1bHkuZGV2LnYx'
    'LkRlbGV0ZUJvdFJlcXVlc3QaIC50b2t1bHkuZGV2LnYxLkRlbGV0ZUJvdFJlc3BvbnNlEl0KDk'
    'NyZWF0ZUJvdFRva2VuEiQudG9rdWx5LmRldi52MS5DcmVhdGVCb3RUb2tlblJlcXVlc3QaJS50'
    'b2t1bHkuZGV2LnYxLkNyZWF0ZUJvdFRva2VuUmVzcG9uc2USWgoNTGlzdEJvdFRva2VucxIjLn'
    'Rva3VseS5kZXYudjEuTGlzdEJvdFRva2Vuc1JlcXVlc3QaJC50b2t1bHkuZGV2LnYxLkxpc3RC'
    'b3RUb2tlbnNSZXNwb25zZRJdCg5SZXZva2VCb3RUb2tlbhIkLnRva3VseS5kZXYudjEuUmV2b2'
    'tlQm90VG9rZW5SZXF1ZXN0GiUudG9rdWx5LmRldi52MS5SZXZva2VCb3RUb2tlblJlc3BvbnNl'
    'EmMKEE9mZmVyQm90VHJhbnNmZXISJi50b2t1bHkuZGV2LnYxLk9mZmVyQm90VHJhbnNmZXJSZX'
    'F1ZXN0GicudG9rdWx5LmRldi52MS5PZmZlckJvdFRyYW5zZmVyUmVzcG9uc2USYwoQTGlzdEJv'
    'dFRyYW5zZmVycxImLnRva3VseS5kZXYudjEuTGlzdEJvdFRyYW5zZmVyc1JlcXVlc3QaJy50b2'
    't1bHkuZGV2LnYxLkxpc3RCb3RUcmFuc2ZlcnNSZXNwb25zZRJmChFBY2NlcHRCb3RUcmFuc2Zl'
    'chInLnRva3VseS5kZXYudjEuQWNjZXB0Qm90VHJhbnNmZXJSZXF1ZXN0GigudG9rdWx5LmRldi'
    '52MS5BY2NlcHRCb3RUcmFuc2ZlclJlc3BvbnNlEmYKEUNhbmNlbEJvdFRyYW5zZmVyEicudG9r'
    'dWx5LmRldi52MS5DYW5jZWxCb3RUcmFuc2ZlclJlcXVlc3QaKC50b2t1bHkuZGV2LnYxLkNhbm'
    'NlbEJvdFRyYW5zZmVyUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> WebhookServiceBase$json = {
  '1': 'WebhookService',
  '2': [
    {
      '1': 'ListEventTypes',
      '2': '.tokuly.dev.v1.ListEventTypesRequest',
      '3': '.tokuly.dev.v1.ListEventTypesResponse'
    },
    {
      '1': 'CreateWebhook',
      '2': '.tokuly.dev.v1.CreateWebhookRequest',
      '3': '.tokuly.dev.v1.CreateWebhookResponse'
    },
    {
      '1': 'UpdateWebhook',
      '2': '.tokuly.dev.v1.UpdateWebhookRequest',
      '3': '.tokuly.dev.v1.UpdateWebhookResponse'
    },
    {
      '1': 'GetWebhook',
      '2': '.tokuly.dev.v1.GetWebhookRequest',
      '3': '.tokuly.dev.v1.GetWebhookResponse'
    },
    {
      '1': 'ListWebhooks',
      '2': '.tokuly.dev.v1.ListWebhooksRequest',
      '3': '.tokuly.dev.v1.ListWebhooksResponse'
    },
    {
      '1': 'DeleteWebhook',
      '2': '.tokuly.dev.v1.DeleteWebhookRequest',
      '3': '.tokuly.dev.v1.DeleteWebhookResponse'
    },
    {
      '1': 'RotateWebhookSecret',
      '2': '.tokuly.dev.v1.RotateWebhookSecretRequest',
      '3': '.tokuly.dev.v1.RotateWebhookSecretResponse'
    },
    {
      '1': 'PingWebhook',
      '2': '.tokuly.dev.v1.PingWebhookRequest',
      '3': '.tokuly.dev.v1.PingWebhookResponse'
    },
    {
      '1': 'ListDeliveries',
      '2': '.tokuly.dev.v1.ListDeliveriesRequest',
      '3': '.tokuly.dev.v1.ListDeliveriesResponse'
    },
    {
      '1': 'GetDelivery',
      '2': '.tokuly.dev.v1.GetDeliveryRequest',
      '3': '.tokuly.dev.v1.GetDeliveryResponse'
    },
    {
      '1': 'ReplayDelivery',
      '2': '.tokuly.dev.v1.ReplayDeliveryRequest',
      '3': '.tokuly.dev.v1.ReplayDeliveryResponse'
    },
  ],
};

@$core.Deprecated('Use webhookServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    WebhookServiceBase$messageJson = {
  '.tokuly.dev.v1.ListEventTypesRequest': ListEventTypesRequest$json,
  '.tokuly.dev.v1.ListEventTypesResponse': ListEventTypesResponse$json,
  '.tokuly.dev.v1.WebhookEventType': WebhookEventType$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.dev.v1.CreateWebhookRequest': CreateWebhookRequest$json,
  '.tokuly.dev.v1.CreateWebhookResponse': CreateWebhookResponse$json,
  '.tokuly.dev.v1.Webhook': Webhook$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.dev.v1.UpdateWebhookRequest': UpdateWebhookRequest$json,
  '.tokuly.dev.v1.UpdateWebhookResponse': UpdateWebhookResponse$json,
  '.tokuly.dev.v1.GetWebhookRequest': GetWebhookRequest$json,
  '.tokuly.dev.v1.GetWebhookResponse': GetWebhookResponse$json,
  '.tokuly.dev.v1.ListWebhooksRequest': ListWebhooksRequest$json,
  '.tokuly.dev.v1.ListWebhooksResponse': ListWebhooksResponse$json,
  '.tokuly.dev.v1.DeleteWebhookRequest': DeleteWebhookRequest$json,
  '.tokuly.dev.v1.DeleteWebhookResponse': DeleteWebhookResponse$json,
  '.tokuly.dev.v1.RotateWebhookSecretRequest': RotateWebhookSecretRequest$json,
  '.tokuly.dev.v1.RotateWebhookSecretResponse':
      RotateWebhookSecretResponse$json,
  '.tokuly.dev.v1.PingWebhookRequest': PingWebhookRequest$json,
  '.tokuly.dev.v1.PingWebhookResponse': PingWebhookResponse$json,
  '.tokuly.dev.v1.Delivery': Delivery$json,
  '.tokuly.dev.v1.DeliveryAttempt': DeliveryAttempt$json,
  '.tokuly.dev.v1.ListDeliveriesRequest': ListDeliveriesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.dev.v1.ListDeliveriesResponse': ListDeliveriesResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.dev.v1.GetDeliveryRequest': GetDeliveryRequest$json,
  '.tokuly.dev.v1.GetDeliveryResponse': GetDeliveryResponse$json,
  '.tokuly.dev.v1.ReplayDeliveryRequest': ReplayDeliveryRequest$json,
  '.tokuly.dev.v1.ReplayDeliveryResponse': ReplayDeliveryResponse$json,
};

/// Descriptor for `WebhookService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List webhookServiceDescriptor = $convert.base64Decode(
    'Cg5XZWJob29rU2VydmljZRJdCg5MaXN0RXZlbnRUeXBlcxIkLnRva3VseS5kZXYudjEuTGlzdE'
    'V2ZW50VHlwZXNSZXF1ZXN0GiUudG9rdWx5LmRldi52MS5MaXN0RXZlbnRUeXBlc1Jlc3BvbnNl'
    'EloKDUNyZWF0ZVdlYmhvb2sSIy50b2t1bHkuZGV2LnYxLkNyZWF0ZVdlYmhvb2tSZXF1ZXN0Gi'
    'QudG9rdWx5LmRldi52MS5DcmVhdGVXZWJob29rUmVzcG9uc2USWgoNVXBkYXRlV2ViaG9vaxIj'
    'LnRva3VseS5kZXYudjEuVXBkYXRlV2ViaG9va1JlcXVlc3QaJC50b2t1bHkuZGV2LnYxLlVwZG'
    'F0ZVdlYmhvb2tSZXNwb25zZRJRCgpHZXRXZWJob29rEiAudG9rdWx5LmRldi52MS5HZXRXZWJo'
    'b29rUmVxdWVzdBohLnRva3VseS5kZXYudjEuR2V0V2ViaG9va1Jlc3BvbnNlElcKDExpc3RXZW'
    'Job29rcxIiLnRva3VseS5kZXYudjEuTGlzdFdlYmhvb2tzUmVxdWVzdBojLnRva3VseS5kZXYu'
    'djEuTGlzdFdlYmhvb2tzUmVzcG9uc2USWgoNRGVsZXRlV2ViaG9vaxIjLnRva3VseS5kZXYudj'
    'EuRGVsZXRlV2ViaG9va1JlcXVlc3QaJC50b2t1bHkuZGV2LnYxLkRlbGV0ZVdlYmhvb2tSZXNw'
    'b25zZRJsChNSb3RhdGVXZWJob29rU2VjcmV0EikudG9rdWx5LmRldi52MS5Sb3RhdGVXZWJob2'
    '9rU2VjcmV0UmVxdWVzdBoqLnRva3VseS5kZXYudjEuUm90YXRlV2ViaG9va1NlY3JldFJlc3Bv'
    'bnNlElQKC1BpbmdXZWJob29rEiEudG9rdWx5LmRldi52MS5QaW5nV2ViaG9va1JlcXVlc3QaIi'
    '50b2t1bHkuZGV2LnYxLlBpbmdXZWJob29rUmVzcG9uc2USXQoOTGlzdERlbGl2ZXJpZXMSJC50'
    'b2t1bHkuZGV2LnYxLkxpc3REZWxpdmVyaWVzUmVxdWVzdBolLnRva3VseS5kZXYudjEuTGlzdE'
    'RlbGl2ZXJpZXNSZXNwb25zZRJUCgtHZXREZWxpdmVyeRIhLnRva3VseS5kZXYudjEuR2V0RGVs'
    'aXZlcnlSZXF1ZXN0GiIudG9rdWx5LmRldi52MS5HZXREZWxpdmVyeVJlc3BvbnNlEl0KDlJlcG'
    'xheURlbGl2ZXJ5EiQudG9rdWx5LmRldi52MS5SZXBsYXlEZWxpdmVyeVJlcXVlc3QaJS50b2t1'
    'bHkuZGV2LnYxLlJlcGxheURlbGl2ZXJ5UmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> ReferenceServiceBase$json = {
  '1': 'ReferenceService',
  '2': [
    {
      '1': 'ListServices',
      '2': '.tokuly.dev.v1.ListServicesRequest',
      '3': '.tokuly.dev.v1.ListServicesResponse'
    },
    {
      '1': 'GetMethod',
      '2': '.tokuly.dev.v1.GetMethodRequest',
      '3': '.tokuly.dev.v1.GetMethodResponse'
    },
  ],
};

@$core.Deprecated('Use referenceServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ReferenceServiceBase$messageJson = {
  '.tokuly.dev.v1.ListServicesRequest': ListServicesRequest$json,
  '.tokuly.dev.v1.ListServicesResponse': ListServicesResponse$json,
  '.tokuly.dev.v1.ApiService': ApiService$json,
  '.tokuly.dev.v1.ApiMethod': ApiMethod$json,
  '.tokuly.dev.v1.GetMethodRequest': GetMethodRequest$json,
  '.tokuly.dev.v1.GetMethodResponse': GetMethodResponse$json,
};

/// Descriptor for `ReferenceService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List referenceServiceDescriptor = $convert.base64Decode(
    'ChBSZWZlcmVuY2VTZXJ2aWNlElcKDExpc3RTZXJ2aWNlcxIiLnRva3VseS5kZXYudjEuTGlzdF'
    'NlcnZpY2VzUmVxdWVzdBojLnRva3VseS5kZXYudjEuTGlzdFNlcnZpY2VzUmVzcG9uc2USTgoJ'
    'R2V0TWV0aG9kEh8udG9rdWx5LmRldi52MS5HZXRNZXRob2RSZXF1ZXN0GiAudG9rdWx5LmRldi'
    '52MS5HZXRNZXRob2RSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> UsageServiceBase$json = {
  '1': 'UsageService',
  '2': [
    {
      '1': 'GetUsage',
      '2': '.tokuly.dev.v1.GetUsageRequest',
      '3': '.tokuly.dev.v1.GetUsageResponse'
    },
  ],
};

@$core.Deprecated('Use usageServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    UsageServiceBase$messageJson = {
  '.tokuly.dev.v1.GetUsageRequest': GetUsageRequest$json,
  '.tokuly.dev.v1.GetUsageResponse': GetUsageResponse$json,
  '.tokuly.dev.v1.UsageDay': UsageDay$json,
  '.tokuly.dev.v1.UsageMethod': UsageMethod$json,
};

/// Descriptor for `UsageService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List usageServiceDescriptor = $convert.base64Decode(
    'CgxVc2FnZVNlcnZpY2USSwoIR2V0VXNhZ2USHi50b2t1bHkuZGV2LnYxLkdldFVzYWdlUmVxdW'
    'VzdBofLnRva3VseS5kZXYudjEuR2V0VXNhZ2VSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> MiniAppServiceBase$json = {
  '1': 'MiniAppService',
  '2': [
    {
      '1': 'ListMiniAppScopes',
      '2': '.tokuly.dev.v1.ListMiniAppScopesRequest',
      '3': '.tokuly.dev.v1.ListMiniAppScopesResponse'
    },
    {
      '1': 'GetMiniAppReview',
      '2': '.tokuly.dev.v1.GetMiniAppReviewRequest',
      '3': '.tokuly.dev.v1.GetMiniAppReviewResponse'
    },
    {
      '1': 'SetMiniAppManifest',
      '2': '.tokuly.dev.v1.SetMiniAppManifestRequest',
      '3': '.tokuly.dev.v1.SetMiniAppManifestResponse'
    },
    {
      '1': 'SubmitMiniApp',
      '2': '.tokuly.dev.v1.SubmitMiniAppRequest',
      '3': '.tokuly.dev.v1.SubmitMiniAppResponse'
    },
    {
      '1': 'DeleteMiniApp',
      '2': '.tokuly.dev.v1.DeleteMiniAppRequest',
      '3': '.tokuly.dev.v1.DeleteMiniAppResponse'
    },
    {
      '1': 'GetMiniApp',
      '2': '.tokuly.dev.v1.GetMiniAppRequest',
      '3': '.tokuly.dev.v1.GetMiniAppResponse'
    },
    {
      '1': 'ListMiniApps',
      '2': '.tokuly.dev.v1.ListMiniAppsRequest',
      '3': '.tokuly.dev.v1.ListMiniAppsResponse'
    },
    {
      '1': 'GrantMiniApp',
      '2': '.tokuly.dev.v1.GrantMiniAppRequest',
      '3': '.tokuly.dev.v1.GrantMiniAppResponse'
    },
    {
      '1': 'RevokeMiniAppGrant',
      '2': '.tokuly.dev.v1.RevokeMiniAppGrantRequest',
      '3': '.tokuly.dev.v1.RevokeMiniAppGrantResponse'
    },
    {
      '1': 'GetMiniAppPeople',
      '2': '.tokuly.dev.v1.GetMiniAppPeopleRequest',
      '3': '.tokuly.dev.v1.GetMiniAppPeopleResponse'
    },
    {
      '1': 'CheckMiniAppFriends',
      '2': '.tokuly.dev.v1.CheckMiniAppFriendsRequest',
      '3': '.tokuly.dev.v1.CheckMiniAppFriendsResponse'
    },
    {
      '1': 'StartMiniAppSignIn',
      '2': '.tokuly.dev.v1.StartMiniAppSignInRequest',
      '3': '.tokuly.dev.v1.StartMiniAppSignInResponse'
    },
  ],
};

@$core.Deprecated('Use miniAppServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MiniAppServiceBase$messageJson = {
  '.tokuly.dev.v1.ListMiniAppScopesRequest': ListMiniAppScopesRequest$json,
  '.tokuly.dev.v1.ListMiniAppScopesResponse': ListMiniAppScopesResponse$json,
  '.tokuly.dev.v1.MiniAppScope': MiniAppScope$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.dev.v1.GetMiniAppReviewRequest': GetMiniAppReviewRequest$json,
  '.tokuly.dev.v1.GetMiniAppReviewResponse': GetMiniAppReviewResponse$json,
  '.tokuly.dev.v1.MiniAppReview': MiniAppReview$json,
  '.tokuly.dev.v1.PublicApp': PublicApp$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.dev.v1.MiniAppManifest': MiniAppManifest$json,
  '.tokuly.dev.v1.SetMiniAppManifestRequest': SetMiniAppManifestRequest$json,
  '.tokuly.dev.v1.SetMiniAppManifestResponse': SetMiniAppManifestResponse$json,
  '.tokuly.dev.v1.SubmitMiniAppRequest': SubmitMiniAppRequest$json,
  '.tokuly.dev.v1.SubmitMiniAppResponse': SubmitMiniAppResponse$json,
  '.tokuly.dev.v1.DeleteMiniAppRequest': DeleteMiniAppRequest$json,
  '.tokuly.dev.v1.DeleteMiniAppResponse': DeleteMiniAppResponse$json,
  '.tokuly.dev.v1.GetMiniAppRequest': GetMiniAppRequest$json,
  '.tokuly.dev.v1.GetMiniAppResponse': GetMiniAppResponse$json,
  '.tokuly.dev.v1.MiniApp': MiniApp$json,
  '.tokuly.dev.v1.ListMiniAppsRequest': ListMiniAppsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.dev.v1.ListMiniAppsResponse': ListMiniAppsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.dev.v1.GrantMiniAppRequest': GrantMiniAppRequest$json,
  '.tokuly.dev.v1.GrantMiniAppResponse': GrantMiniAppResponse$json,
  '.tokuly.dev.v1.RevokeMiniAppGrantRequest': RevokeMiniAppGrantRequest$json,
  '.tokuly.dev.v1.RevokeMiniAppGrantResponse': RevokeMiniAppGrantResponse$json,
  '.tokuly.dev.v1.GetMiniAppPeopleRequest': GetMiniAppPeopleRequest$json,
  '.tokuly.dev.v1.GetMiniAppPeopleResponse': GetMiniAppPeopleResponse$json,
  '.tokuly.dev.v1.MiniAppPerson': MiniAppPerson$json,
  '.tokuly.dev.v1.CheckMiniAppFriendsRequest': CheckMiniAppFriendsRequest$json,
  '.tokuly.dev.v1.CheckMiniAppFriendsResponse':
      CheckMiniAppFriendsResponse$json,
  '.tokuly.dev.v1.StartMiniAppSignInRequest': StartMiniAppSignInRequest$json,
  '.tokuly.dev.v1.StartMiniAppSignInResponse': StartMiniAppSignInResponse$json,
};

/// Descriptor for `MiniAppService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List miniAppServiceDescriptor = $convert.base64Decode(
    'Cg5NaW5pQXBwU2VydmljZRJmChFMaXN0TWluaUFwcFNjb3BlcxInLnRva3VseS5kZXYudjEuTG'
    'lzdE1pbmlBcHBTY29wZXNSZXF1ZXN0GigudG9rdWx5LmRldi52MS5MaXN0TWluaUFwcFNjb3Bl'
    'c1Jlc3BvbnNlEmMKEEdldE1pbmlBcHBSZXZpZXcSJi50b2t1bHkuZGV2LnYxLkdldE1pbmlBcH'
    'BSZXZpZXdSZXF1ZXN0GicudG9rdWx5LmRldi52MS5HZXRNaW5pQXBwUmV2aWV3UmVzcG9uc2US'
    'aQoSU2V0TWluaUFwcE1hbmlmZXN0EigudG9rdWx5LmRldi52MS5TZXRNaW5pQXBwTWFuaWZlc3'
    'RSZXF1ZXN0GikudG9rdWx5LmRldi52MS5TZXRNaW5pQXBwTWFuaWZlc3RSZXNwb25zZRJaCg1T'
    'dWJtaXRNaW5pQXBwEiMudG9rdWx5LmRldi52MS5TdWJtaXRNaW5pQXBwUmVxdWVzdBokLnRva3'
    'VseS5kZXYudjEuU3VibWl0TWluaUFwcFJlc3BvbnNlEloKDURlbGV0ZU1pbmlBcHASIy50b2t1'
    'bHkuZGV2LnYxLkRlbGV0ZU1pbmlBcHBSZXF1ZXN0GiQudG9rdWx5LmRldi52MS5EZWxldGVNaW'
    '5pQXBwUmVzcG9uc2USUQoKR2V0TWluaUFwcBIgLnRva3VseS5kZXYudjEuR2V0TWluaUFwcFJl'
    'cXVlc3QaIS50b2t1bHkuZGV2LnYxLkdldE1pbmlBcHBSZXNwb25zZRJXCgxMaXN0TWluaUFwcH'
    'MSIi50b2t1bHkuZGV2LnYxLkxpc3RNaW5pQXBwc1JlcXVlc3QaIy50b2t1bHkuZGV2LnYxLkxp'
    'c3RNaW5pQXBwc1Jlc3BvbnNlElcKDEdyYW50TWluaUFwcBIiLnRva3VseS5kZXYudjEuR3Jhbn'
    'RNaW5pQXBwUmVxdWVzdBojLnRva3VseS5kZXYudjEuR3JhbnRNaW5pQXBwUmVzcG9uc2USaQoS'
    'UmV2b2tlTWluaUFwcEdyYW50EigudG9rdWx5LmRldi52MS5SZXZva2VNaW5pQXBwR3JhbnRSZX'
    'F1ZXN0GikudG9rdWx5LmRldi52MS5SZXZva2VNaW5pQXBwR3JhbnRSZXNwb25zZRJjChBHZXRN'
    'aW5pQXBwUGVvcGxlEiYudG9rdWx5LmRldi52MS5HZXRNaW5pQXBwUGVvcGxlUmVxdWVzdBonLn'
    'Rva3VseS5kZXYudjEuR2V0TWluaUFwcFBlb3BsZVJlc3BvbnNlEmwKE0NoZWNrTWluaUFwcEZy'
    'aWVuZHMSKS50b2t1bHkuZGV2LnYxLkNoZWNrTWluaUFwcEZyaWVuZHNSZXF1ZXN0GioudG9rdW'
    'x5LmRldi52MS5DaGVja01pbmlBcHBGcmllbmRzUmVzcG9uc2USaQoSU3RhcnRNaW5pQXBwU2ln'
    'bkluEigudG9rdWx5LmRldi52MS5TdGFydE1pbmlBcHBTaWduSW5SZXF1ZXN0GikudG9rdWx5Lm'
    'Rldi52MS5TdGFydE1pbmlBcHBTaWduSW5SZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> MiniAppReviewServiceBase$json = {
  '1': 'MiniAppReviewService',
  '2': [
    {
      '1': 'ListMiniAppReviews',
      '2': '.tokuly.dev.v1.ListMiniAppReviewsRequest',
      '3': '.tokuly.dev.v1.ListMiniAppReviewsResponse'
    },
    {
      '1': 'ReviewMiniApp',
      '2': '.tokuly.dev.v1.ReviewMiniAppRequest',
      '3': '.tokuly.dev.v1.ReviewMiniAppResponse'
    },
  ],
};

@$core.Deprecated('Use miniAppReviewServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MiniAppReviewServiceBase$messageJson = {
  '.tokuly.dev.v1.ListMiniAppReviewsRequest': ListMiniAppReviewsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.dev.v1.ListMiniAppReviewsResponse': ListMiniAppReviewsResponse$json,
  '.tokuly.dev.v1.MiniAppReview': MiniAppReview$json,
  '.tokuly.dev.v1.PublicApp': PublicApp$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.dev.v1.MiniAppManifest': MiniAppManifest$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.dev.v1.ReviewMiniAppRequest': ReviewMiniAppRequest$json,
  '.tokuly.dev.v1.ReviewMiniAppResponse': ReviewMiniAppResponse$json,
};

/// Descriptor for `MiniAppReviewService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List miniAppReviewServiceDescriptor = $convert.base64Decode(
    'ChRNaW5pQXBwUmV2aWV3U2VydmljZRJpChJMaXN0TWluaUFwcFJldmlld3MSKC50b2t1bHkuZG'
    'V2LnYxLkxpc3RNaW5pQXBwUmV2aWV3c1JlcXVlc3QaKS50b2t1bHkuZGV2LnYxLkxpc3RNaW5p'
    'QXBwUmV2aWV3c1Jlc3BvbnNlEloKDVJldmlld01pbmlBcHASIy50b2t1bHkuZGV2LnYxLlJldm'
    'lld01pbmlBcHBSZXF1ZXN0GiQudG9rdWx5LmRldi52MS5SZXZpZXdNaW5pQXBwUmVzcG9uc2U=');
