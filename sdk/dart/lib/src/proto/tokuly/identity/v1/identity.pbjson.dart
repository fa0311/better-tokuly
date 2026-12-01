// This is a generated file - do not edit.
//
// Generated from tokuly/identity/v1/identity.proto.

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

@$core.Deprecated('Use deviceLoginStatusDescriptor instead')
const DeviceLoginStatus$json = {
  '1': 'DeviceLoginStatus',
  '2': [
    {'1': 'DEVICE_LOGIN_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'DEVICE_LOGIN_STATUS_PENDING', '2': 1},
    {'1': 'DEVICE_LOGIN_STATUS_APPROVED', '2': 2},
    {'1': 'DEVICE_LOGIN_STATUS_DENIED', '2': 3},
    {'1': 'DEVICE_LOGIN_STATUS_EXPIRED', '2': 4},
  ],
};

/// Descriptor for `DeviceLoginStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List deviceLoginStatusDescriptor = $convert.base64Decode(
    'ChFEZXZpY2VMb2dpblN0YXR1cxIjCh9ERVZJQ0VfTE9HSU5fU1RBVFVTX1VOU1BFQ0lGSUVEEA'
    'ASHwobREVWSUNFX0xPR0lOX1NUQVRVU19QRU5ESU5HEAESIAocREVWSUNFX0xPR0lOX1NUQVRV'
    'U19BUFBST1ZFRBACEh4KGkRFVklDRV9MT0dJTl9TVEFUVVNfREVOSUVEEAMSHwobREVWSUNFX0'
    'xPR0lOX1NUQVRVU19FWFBJUkVEEAQ=');

@$core.Deprecated('Use audienceDescriptor instead')
const Audience$json = {
  '1': 'Audience',
  '2': [
    {'1': 'AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'AUDIENCE_EVERYONE', '2': 1},
    {'1': 'AUDIENCE_FRIENDS_OF_FRIENDS', '2': 2},
    {'1': 'AUDIENCE_FRIENDS', '2': 3},
    {'1': 'AUDIENCE_NOBODY', '2': 4},
  ],
};

/// Descriptor for `Audience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List audienceDescriptor = $convert.base64Decode(
    'CghBdWRpZW5jZRIYChRBVURJRU5DRV9VTlNQRUNJRklFRBAAEhUKEUFVRElFTkNFX0VWRVJZT0'
    '5FEAESHwobQVVESUVOQ0VfRlJJRU5EU19PRl9GUklFTkRTEAISFAoQQVVESUVOQ0VfRlJJRU5E'
    'UxADEhMKD0FVRElFTkNFX05PQk9EWRAE');

@$core.Deprecated('Use relationshipDescriptor instead')
const Relationship$json = {
  '1': 'Relationship',
  '2': [
    {'1': 'RELATIONSHIP_UNSPECIFIED', '2': 0},
    {'1': 'RELATIONSHIP_NONE', '2': 1},
    {'1': 'RELATIONSHIP_SELF', '2': 2},
    {'1': 'RELATIONSHIP_FRIENDS', '2': 3},
    {'1': 'RELATIONSHIP_REQUEST_SENT', '2': 4},
    {'1': 'RELATIONSHIP_REQUEST_RECEIVED', '2': 5},
    {'1': 'RELATIONSHIP_BLOCKED', '2': 6},
  ],
};

/// Descriptor for `Relationship`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List relationshipDescriptor = $convert.base64Decode(
    'CgxSZWxhdGlvbnNoaXASHAoYUkVMQVRJT05TSElQX1VOU1BFQ0lGSUVEEAASFQoRUkVMQVRJT0'
    '5TSElQX05PTkUQARIVChFSRUxBVElPTlNISVBfU0VMRhACEhgKFFJFTEFUSU9OU0hJUF9GUklF'
    'TkRTEAMSHQoZUkVMQVRJT05TSElQX1JFUVVFU1RfU0VOVBAEEiEKHVJFTEFUSU9OU0hJUF9SRV'
    'FVRVNUX1JFQ0VJVkVEEAUSGAoUUkVMQVRJT05TSElQX0JMT0NLRUQQBg==');

@$core.Deprecated('Use bloodTypeDescriptor instead')
const BloodType$json = {
  '1': 'BloodType',
  '2': [
    {'1': 'BLOOD_TYPE_UNSPECIFIED', '2': 0},
    {'1': 'BLOOD_TYPE_A', '2': 1},
    {'1': 'BLOOD_TYPE_B', '2': 2},
    {'1': 'BLOOD_TYPE_O', '2': 3},
    {'1': 'BLOOD_TYPE_AB', '2': 4},
  ],
};

/// Descriptor for `BloodType`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List bloodTypeDescriptor = $convert.base64Decode(
    'CglCbG9vZFR5cGUSGgoWQkxPT0RfVFlQRV9VTlNQRUNJRklFRBAAEhAKDEJMT09EX1RZUEVfQR'
    'ABEhAKDEJMT09EX1RZUEVfQhACEhAKDEJMT09EX1RZUEVfTxADEhEKDUJMT09EX1RZUEVfQUIQ'
    'BA==');

@$core.Deprecated('Use zodiacDescriptor instead')
const Zodiac$json = {
  '1': 'Zodiac',
  '2': [
    {'1': 'ZODIAC_UNSPECIFIED', '2': 0},
    {'1': 'ZODIAC_ARIES', '2': 1},
    {'1': 'ZODIAC_TAURUS', '2': 2},
    {'1': 'ZODIAC_GEMINI', '2': 3},
    {'1': 'ZODIAC_CANCER', '2': 4},
    {'1': 'ZODIAC_LEO', '2': 5},
    {'1': 'ZODIAC_VIRGO', '2': 6},
    {'1': 'ZODIAC_LIBRA', '2': 7},
    {'1': 'ZODIAC_SCORPIO', '2': 8},
    {'1': 'ZODIAC_SAGITTARIUS', '2': 9},
    {'1': 'ZODIAC_CAPRICORN', '2': 10},
    {'1': 'ZODIAC_AQUARIUS', '2': 11},
    {'1': 'ZODIAC_PISCES', '2': 12},
  ],
};

/// Descriptor for `Zodiac`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List zodiacDescriptor = $convert.base64Decode(
    'CgZab2RpYWMSFgoSWk9ESUFDX1VOU1BFQ0lGSUVEEAASEAoMWk9ESUFDX0FSSUVTEAESEQoNWk'
    '9ESUFDX1RBVVJVUxACEhEKDVpPRElBQ19HRU1JTkkQAxIRCg1aT0RJQUNfQ0FOQ0VSEAQSDgoK'
    'Wk9ESUFDX0xFTxAFEhAKDFpPRElBQ19WSVJHTxAGEhAKDFpPRElBQ19MSUJSQRAHEhIKDlpPRE'
    'lBQ19TQ09SUElPEAgSFgoSWk9ESUFDX1NBR0lUVEFSSVVTEAkSFAoQWk9ESUFDX0NBUFJJQ09S'
    'ThAKEhMKD1pPRElBQ19BUVVBUklVUxALEhEKDVpPRElBQ19QSVNDRVMQDA==');

@$core.Deprecated('Use profileTagCategoryDescriptor instead')
const ProfileTagCategory$json = {
  '1': 'ProfileTagCategory',
  '2': [
    {'1': 'PROFILE_TAG_CATEGORY_UNSPECIFIED', '2': 0},
    {'1': 'PROFILE_TAG_CATEGORY_MUSIC', '2': 1},
    {'1': 'PROFILE_TAG_CATEGORY_GAMES', '2': 2},
    {'1': 'PROFILE_TAG_CATEGORY_FOOD', '2': 3},
    {'1': 'PROFILE_TAG_CATEGORY_ANIME_MANGA', '2': 4},
    {'1': 'PROFILE_TAG_CATEGORY_SPORTS', '2': 5},
    {'1': 'PROFILE_TAG_CATEGORY_MOVIES_TV', '2': 6},
    {'1': 'PROFILE_TAG_CATEGORY_BOOKS', '2': 7},
    {'1': 'PROFILE_TAG_CATEGORY_FASHION', '2': 8},
    {'1': 'PROFILE_TAG_CATEGORY_OTHER', '2': 9},
  ],
};

/// Descriptor for `ProfileTagCategory`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List profileTagCategoryDescriptor = $convert.base64Decode(
    'ChJQcm9maWxlVGFnQ2F0ZWdvcnkSJAogUFJPRklMRV9UQUdfQ0FURUdPUllfVU5TUEVDSUZJRU'
    'QQABIeChpQUk9GSUxFX1RBR19DQVRFR09SWV9NVVNJQxABEh4KGlBST0ZJTEVfVEFHX0NBVEVH'
    'T1JZX0dBTUVTEAISHQoZUFJPRklMRV9UQUdfQ0FURUdPUllfRk9PRBADEiQKIFBST0ZJTEVfVE'
    'FHX0NBVEVHT1JZX0FOSU1FX01BTkdBEAQSHwobUFJPRklMRV9UQUdfQ0FURUdPUllfU1BPUlRT'
    'EAUSIgoeUFJPRklMRV9UQUdfQ0FURUdPUllfTU9WSUVTX1RWEAYSHgoaUFJPRklMRV9UQUdfQ0'
    'FURUdPUllfQk9PS1MQBxIgChxQUk9GSUxFX1RBR19DQVRFR09SWV9GQVNISU9OEAgSHgoaUFJP'
    'RklMRV9UQUdfQ0FURUdPUllfT1RIRVIQCQ==');

@$core.Deprecated('Use profileThemeStyleDescriptor instead')
const ProfileThemeStyle$json = {
  '1': 'ProfileThemeStyle',
  '2': [
    {'1': 'PROFILE_THEME_STYLE_UNSPECIFIED', '2': 0},
    {'1': 'PROFILE_THEME_STYLE_POP', '2': 1},
    {'1': 'PROFILE_THEME_STYLE_PASTEL', '2': 2},
    {'1': 'PROFILE_THEME_STYLE_NEON', '2': 3},
    {'1': 'PROFILE_THEME_STYLE_MONO', '2': 4},
    {'1': 'PROFILE_THEME_STYLE_NIGHT', '2': 5},
  ],
};

/// Descriptor for `ProfileThemeStyle`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List profileThemeStyleDescriptor = $convert.base64Decode(
    'ChFQcm9maWxlVGhlbWVTdHlsZRIjCh9QUk9GSUxFX1RIRU1FX1NUWUxFX1VOU1BFQ0lGSUVEEA'
    'ASGwoXUFJPRklMRV9USEVNRV9TVFlMRV9QT1AQARIeChpQUk9GSUxFX1RIRU1FX1NUWUxFX1BB'
    'U1RFTBACEhwKGFBST0ZJTEVfVEhFTUVfU1RZTEVfTkVPThADEhwKGFBST0ZJTEVfVEhFTUVfU1'
    'RZTEVfTU9OTxAEEh0KGVBST0ZJTEVfVEhFTUVfU1RZTEVfTklHSFQQBQ==');

@$core.Deprecated('Use clientInfoDescriptor instead')
const ClientInfo$json = {
  '1': 'ClientInfo',
  '2': [
    {
      '1': 'platform',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Platform',
      '10': 'platform'
    },
    {'1': 'device_name', '3': 2, '4': 1, '5': 9, '10': 'deviceName'},
    {'1': 'app_version', '3': 3, '4': 1, '5': 9, '10': 'appVersion'},
    {'1': 'device_id', '3': 4, '4': 1, '5': 9, '10': 'deviceId'},
    {'1': 'locale', '3': 5, '4': 1, '5': 9, '10': 'locale'},
    {'1': 'time_zone', '3': 6, '4': 1, '5': 9, '10': 'timeZone'},
  ],
};

/// Descriptor for `ClientInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clientInfoDescriptor = $convert.base64Decode(
    'CgpDbGllbnRJbmZvEjYKCHBsYXRmb3JtGAEgASgOMhoudG9rdWx5LmNvbW1vbi52MS5QbGF0Zm'
    '9ybVIIcGxhdGZvcm0SHwoLZGV2aWNlX25hbWUYAiABKAlSCmRldmljZU5hbWUSHwoLYXBwX3Zl'
    'cnNpb24YAyABKAlSCmFwcFZlcnNpb24SGwoJZGV2aWNlX2lkGAQgASgJUghkZXZpY2VJZBIWCg'
    'Zsb2NhbGUYBSABKAlSBmxvY2FsZRIbCgl0aW1lX3pvbmUYBiABKAlSCHRpbWVab25l');

@$core.Deprecated('Use signUpRequestDescriptor instead')
const SignUpRequest$json = {
  '1': 'SignUpRequest',
  '2': [
    {'1': 'email', '3': 1, '4': 1, '5': 9, '10': 'email'},
    {'1': 'password', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'password'},
    {'1': 'handle', '3': 3, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'display_name', '3': 4, '4': 1, '5': 9, '10': 'displayName'},
    {'1': 'birthdate', '3': 5, '4': 1, '5': 9, '10': 'birthdate'},
    {
      '1': 'client',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ClientInfo',
      '10': 'client'
    },
    {'1': 'invite_code', '3': 7, '4': 1, '5': 9, '10': 'inviteCode'},
    {'1': 'accept_terms', '3': 8, '4': 1, '5': 8, '8': {}, '10': 'acceptTerms'},
    {'1': 'add_account', '3': 9, '4': 1, '5': 8, '10': 'addAccount'},
  ],
};

/// Descriptor for `SignUpRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List signUpRequestDescriptor = $convert.base64Decode(
    'Cg1TaWduVXBSZXF1ZXN0EhQKBWVtYWlsGAEgASgJUgVlbWFpbBJjCghwYXNzd29yZBgCIAEoCU'
    'JHukgHcgUQCBiAAoK1GBJQQVNTV09SRF9UT09fU0hPUlSKtRgjCg5zdHJpbmcubWF4X2xlbhIR'
    'UEFTU1dPUkRfVE9PX0xPTkdSCHBhc3N3b3JkEhYKBmhhbmRsZRgDIAEoCVIGaGFuZGxlEiEKDG'
    'Rpc3BsYXlfbmFtZRgEIAEoCVILZGlzcGxheU5hbWUSHAoJYmlydGhkYXRlGAUgASgJUgliaXJ0'
    'aGRhdGUSNgoGY2xpZW50GAYgASgLMh4udG9rdWx5LmlkZW50aXR5LnYxLkNsaWVudEluZm9SBm'
    'NsaWVudBIfCgtpbnZpdGVfY29kZRgHIAEoCVIKaW52aXRlQ29kZRI8CgxhY2NlcHRfdGVybXMY'
    'CCABKAhCGbpIBGoCCAGCtRgOVEVSTVNfUkVRVUlSRURSC2FjY2VwdFRlcm1zEh8KC2FkZF9hY2'
    'NvdW50GAkgASgIUgphZGRBY2NvdW50');

@$core.Deprecated('Use signInRequestDescriptor instead')
const SignInRequest$json = {
  '1': 'SignInRequest',
  '2': [
    {'1': 'identifier', '3': 1, '4': 1, '5': 9, '10': 'identifier'},
    {'1': 'password', '3': 2, '4': 1, '5': 9, '10': 'password'},
    {'1': 'totp_code', '3': 3, '4': 1, '5': 9, '10': 'totpCode'},
    {
      '1': 'client',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ClientInfo',
      '10': 'client'
    },
    {'1': 'add_account', '3': 5, '4': 1, '5': 8, '10': 'addAccount'},
  ],
};

/// Descriptor for `SignInRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List signInRequestDescriptor = $convert.base64Decode(
    'Cg1TaWduSW5SZXF1ZXN0Eh4KCmlkZW50aWZpZXIYASABKAlSCmlkZW50aWZpZXISGgoIcGFzc3'
    'dvcmQYAiABKAlSCHBhc3N3b3JkEhsKCXRvdHBfY29kZRgDIAEoCVIIdG90cENvZGUSNgoGY2xp'
    'ZW50GAQgASgLMh4udG9rdWx5LmlkZW50aXR5LnYxLkNsaWVudEluZm9SBmNsaWVudBIfCgthZG'
    'RfYWNjb3VudBgFIAEoCFIKYWRkQWNjb3VudA==');

@$core.Deprecated('Use authResponseDescriptor instead')
const AuthResponse$json = {
  '1': 'AuthResponse',
  '2': [
    {'1': 'access_token', '3': 1, '4': 1, '5': 9, '10': 'accessToken'},
    {'1': 'refresh_token', '3': 2, '4': 1, '5': 9, '10': 'refreshToken'},
    {
      '1': 'access_token_expires_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'accessTokenExpiresAt'
    },
    {
      '1': 'me',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Me',
      '10': 'me'
    },
    {'1': 'mfa_required', '3': 5, '4': 1, '5': 8, '10': 'mfaRequired'},
    {'1': 'session_id', '3': 6, '4': 1, '5': 9, '10': 'sessionId'},
  ],
};

/// Descriptor for `AuthResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List authResponseDescriptor = $convert.base64Decode(
    'CgxBdXRoUmVzcG9uc2USIQoMYWNjZXNzX3Rva2VuGAEgASgJUgthY2Nlc3NUb2tlbhIjCg1yZW'
    'ZyZXNoX3Rva2VuGAIgASgJUgxyZWZyZXNoVG9rZW4SUQoXYWNjZXNzX3Rva2VuX2V4cGlyZXNf'
    'YXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUhRhY2Nlc3NUb2tlbkV4cGlyZX'
    'NBdBImCgJtZRgEIAEoCzIWLnRva3VseS5pZGVudGl0eS52MS5NZVICbWUSIQoMbWZhX3JlcXVp'
    'cmVkGAUgASgIUgttZmFSZXF1aXJlZBIdCgpzZXNzaW9uX2lkGAYgASgJUglzZXNzaW9uSWQ=');

@$core.Deprecated('Use refreshTokenRequestDescriptor instead')
const RefreshTokenRequest$json = {
  '1': 'RefreshTokenRequest',
  '2': [
    {'1': 'refresh_token', '3': 1, '4': 1, '5': 9, '10': 'refreshToken'},
  ],
};

/// Descriptor for `RefreshTokenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List refreshTokenRequestDescriptor = $convert.base64Decode(
    'ChNSZWZyZXNoVG9rZW5SZXF1ZXN0EiMKDXJlZnJlc2hfdG9rZW4YASABKAlSDHJlZnJlc2hUb2'
    'tlbg==');

@$core.Deprecated('Use signOutRequestDescriptor instead')
const SignOutRequest$json = {
  '1': 'SignOutRequest',
  '2': [
    {'1': 'all_sessions', '3': 1, '4': 1, '5': 8, '10': 'allSessions'},
    {
      '1': 'all_accounts_on_device',
      '3': 2,
      '4': 1,
      '5': 8,
      '10': 'allAccountsOnDevice'
    },
    {
      '1': 'parked_refresh_tokens',
      '3': 3,
      '4': 3,
      '5': 9,
      '10': 'parkedRefreshTokens'
    },
  ],
};

/// Descriptor for `SignOutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List signOutRequestDescriptor = $convert.base64Decode(
    'Cg5TaWduT3V0UmVxdWVzdBIhCgxhbGxfc2Vzc2lvbnMYASABKAhSC2FsbFNlc3Npb25zEjMKFm'
    'FsbF9hY2NvdW50c19vbl9kZXZpY2UYAiABKAhSE2FsbEFjY291bnRzT25EZXZpY2USMgoVcGFy'
    'a2VkX3JlZnJlc2hfdG9rZW5zGAMgAygJUhNwYXJrZWRSZWZyZXNoVG9rZW5z');

@$core.Deprecated('Use signOutResponseDescriptor instead')
const SignOutResponse$json = {
  '1': 'SignOutResponse',
};

/// Descriptor for `SignOutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List signOutResponseDescriptor =
    $convert.base64Decode('Cg9TaWduT3V0UmVzcG9uc2U=');

@$core.Deprecated('Use checkHandleRequestDescriptor instead')
const CheckHandleRequest$json = {
  '1': 'CheckHandleRequest',
  '2': [
    {'1': 'handle', '3': 1, '4': 1, '5': 9, '10': 'handle'},
  ],
};

/// Descriptor for `CheckHandleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkHandleRequestDescriptor =
    $convert.base64Decode(
        'ChJDaGVja0hhbmRsZVJlcXVlc3QSFgoGaGFuZGxlGAEgASgJUgZoYW5kbGU=');

@$core.Deprecated('Use checkHandleResponseDescriptor instead')
const CheckHandleResponse$json = {
  '1': 'CheckHandleResponse',
  '2': [
    {'1': 'available', '3': 1, '4': 1, '5': 8, '10': 'available'},
    {'1': 'normalized', '3': 2, '4': 1, '5': 9, '10': 'normalized'},
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `CheckHandleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkHandleResponseDescriptor = $convert.base64Decode(
    'ChNDaGVja0hhbmRsZVJlc3BvbnNlEhwKCWF2YWlsYWJsZRgBIAEoCFIJYXZhaWxhYmxlEh4KCm'
    '5vcm1hbGl6ZWQYAiABKAlSCm5vcm1hbGl6ZWQSFgoGcmVhc29uGAMgASgJUgZyZWFzb24=');

@$core.Deprecated('Use authCapabilitiesDescriptor instead')
const AuthCapabilities$json = {
  '1': 'AuthCapabilities',
  '2': [
    {
      '1': 'passkeys_available',
      '3': 1,
      '4': 1,
      '5': 8,
      '10': 'passkeysAvailable'
    },
  ],
};

/// Descriptor for `AuthCapabilities`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List authCapabilitiesDescriptor = $convert.base64Decode(
    'ChBBdXRoQ2FwYWJpbGl0aWVzEi0KEnBhc3NrZXlzX2F2YWlsYWJsZRgBIAEoCFIRcGFzc2tleX'
    'NBdmFpbGFibGU=');

@$core.Deprecated('Use getAuthCapabilitiesRequestDescriptor instead')
const GetAuthCapabilitiesRequest$json = {
  '1': 'GetAuthCapabilitiesRequest',
};

/// Descriptor for `GetAuthCapabilitiesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAuthCapabilitiesRequestDescriptor =
    $convert.base64Decode('ChpHZXRBdXRoQ2FwYWJpbGl0aWVzUmVxdWVzdA==');

@$core.Deprecated('Use getAuthCapabilitiesResponseDescriptor instead')
const GetAuthCapabilitiesResponse$json = {
  '1': 'GetAuthCapabilitiesResponse',
  '2': [
    {
      '1': 'capabilities',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.AuthCapabilities',
      '10': 'capabilities'
    },
  ],
};

/// Descriptor for `GetAuthCapabilitiesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAuthCapabilitiesResponseDescriptor =
    $convert.base64Decode(
        'ChtHZXRBdXRoQ2FwYWJpbGl0aWVzUmVzcG9uc2USSAoMY2FwYWJpbGl0aWVzGAEgASgLMiQudG'
        '9rdWx5LmlkZW50aXR5LnYxLkF1dGhDYXBhYmlsaXRpZXNSDGNhcGFiaWxpdGllcw==');

@$core.Deprecated('Use beginPasskeyRegistrationRequestDescriptor instead')
const BeginPasskeyRegistrationRequest$json = {
  '1': 'BeginPasskeyRegistrationRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'current_password', '3': 2, '4': 1, '5': 9, '10': 'currentPassword'},
  ],
};

/// Descriptor for `BeginPasskeyRegistrationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List beginPasskeyRegistrationRequestDescriptor =
    $convert.base64Decode(
        'Ch9CZWdpblBhc3NrZXlSZWdpc3RyYXRpb25SZXF1ZXN0EhIKBG5hbWUYASABKAlSBG5hbWUSKQ'
        'oQY3VycmVudF9wYXNzd29yZBgCIAEoCVIPY3VycmVudFBhc3N3b3Jk');

@$core.Deprecated('Use beginPasskeyRegistrationResponseDescriptor instead')
const BeginPasskeyRegistrationResponse$json = {
  '1': 'BeginPasskeyRegistrationResponse',
  '2': [
    {'1': 'challenge_id', '3': 1, '4': 1, '5': 9, '10': 'challengeId'},
    {'1': 'options_json', '3': 2, '4': 1, '5': 9, '10': 'optionsJson'},
  ],
};

/// Descriptor for `BeginPasskeyRegistrationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List beginPasskeyRegistrationResponseDescriptor =
    $convert.base64Decode(
        'CiBCZWdpblBhc3NrZXlSZWdpc3RyYXRpb25SZXNwb25zZRIhCgxjaGFsbGVuZ2VfaWQYASABKA'
        'lSC2NoYWxsZW5nZUlkEiEKDG9wdGlvbnNfanNvbhgCIAEoCVILb3B0aW9uc0pzb24=');

@$core.Deprecated('Use finishPasskeyRegistrationRequestDescriptor instead')
const FinishPasskeyRegistrationRequest$json = {
  '1': 'FinishPasskeyRegistrationRequest',
  '2': [
    {'1': 'challenge_id', '3': 1, '4': 1, '5': 9, '10': 'challengeId'},
    {'1': 'credential_json', '3': 2, '4': 1, '5': 9, '10': 'credentialJson'},
  ],
};

/// Descriptor for `FinishPasskeyRegistrationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List finishPasskeyRegistrationRequestDescriptor =
    $convert.base64Decode(
        'CiBGaW5pc2hQYXNza2V5UmVnaXN0cmF0aW9uUmVxdWVzdBIhCgxjaGFsbGVuZ2VfaWQYASABKA'
        'lSC2NoYWxsZW5nZUlkEicKD2NyZWRlbnRpYWxfanNvbhgCIAEoCVIOY3JlZGVudGlhbEpzb24=');

@$core.Deprecated('Use finishPasskeyRegistrationResponseDescriptor instead')
const FinishPasskeyRegistrationResponse$json = {
  '1': 'FinishPasskeyRegistrationResponse',
  '2': [
    {
      '1': 'passkey',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Passkey',
      '10': 'passkey'
    },
  ],
};

/// Descriptor for `FinishPasskeyRegistrationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List finishPasskeyRegistrationResponseDescriptor =
    $convert.base64Decode(
        'CiFGaW5pc2hQYXNza2V5UmVnaXN0cmF0aW9uUmVzcG9uc2USNQoHcGFzc2tleRgBIAEoCzIbLn'
        'Rva3VseS5pZGVudGl0eS52MS5QYXNza2V5UgdwYXNza2V5');

@$core.Deprecated('Use beginPasskeySignInRequestDescriptor instead')
const BeginPasskeySignInRequest$json = {
  '1': 'BeginPasskeySignInRequest',
  '2': [
    {'1': 'identifier', '3': 1, '4': 1, '5': 9, '10': 'identifier'},
  ],
};

/// Descriptor for `BeginPasskeySignInRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List beginPasskeySignInRequestDescriptor =
    $convert.base64Decode(
        'ChlCZWdpblBhc3NrZXlTaWduSW5SZXF1ZXN0Eh4KCmlkZW50aWZpZXIYASABKAlSCmlkZW50aW'
        'ZpZXI=');

@$core.Deprecated('Use beginPasskeySignInResponseDescriptor instead')
const BeginPasskeySignInResponse$json = {
  '1': 'BeginPasskeySignInResponse',
  '2': [
    {'1': 'challenge_id', '3': 1, '4': 1, '5': 9, '10': 'challengeId'},
    {'1': 'options_json', '3': 2, '4': 1, '5': 9, '10': 'optionsJson'},
  ],
};

/// Descriptor for `BeginPasskeySignInResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List beginPasskeySignInResponseDescriptor =
    $convert.base64Decode(
        'ChpCZWdpblBhc3NrZXlTaWduSW5SZXNwb25zZRIhCgxjaGFsbGVuZ2VfaWQYASABKAlSC2NoYW'
        'xsZW5nZUlkEiEKDG9wdGlvbnNfanNvbhgCIAEoCVILb3B0aW9uc0pzb24=');

@$core.Deprecated('Use finishPasskeySignInRequestDescriptor instead')
const FinishPasskeySignInRequest$json = {
  '1': 'FinishPasskeySignInRequest',
  '2': [
    {'1': 'challenge_id', '3': 1, '4': 1, '5': 9, '10': 'challengeId'},
    {'1': 'credential_json', '3': 2, '4': 1, '5': 9, '10': 'credentialJson'},
    {
      '1': 'client',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ClientInfo',
      '10': 'client'
    },
    {'1': 'add_account', '3': 4, '4': 1, '5': 8, '10': 'addAccount'},
  ],
};

/// Descriptor for `FinishPasskeySignInRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List finishPasskeySignInRequestDescriptor = $convert.base64Decode(
    'ChpGaW5pc2hQYXNza2V5U2lnbkluUmVxdWVzdBIhCgxjaGFsbGVuZ2VfaWQYASABKAlSC2NoYW'
    'xsZW5nZUlkEicKD2NyZWRlbnRpYWxfanNvbhgCIAEoCVIOY3JlZGVudGlhbEpzb24SNgoGY2xp'
    'ZW50GAMgASgLMh4udG9rdWx5LmlkZW50aXR5LnYxLkNsaWVudEluZm9SBmNsaWVudBIfCgthZG'
    'RfYWNjb3VudBgEIAEoCFIKYWRkQWNjb3VudA==');

@$core.Deprecated('Use requestEmailVerificationRequestDescriptor instead')
const RequestEmailVerificationRequest$json = {
  '1': 'RequestEmailVerificationRequest',
};

/// Descriptor for `RequestEmailVerificationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestEmailVerificationRequestDescriptor =
    $convert.base64Decode('Ch9SZXF1ZXN0RW1haWxWZXJpZmljYXRpb25SZXF1ZXN0');

@$core.Deprecated('Use requestEmailVerificationResponseDescriptor instead')
const RequestEmailVerificationResponse$json = {
  '1': 'RequestEmailVerificationResponse',
};

/// Descriptor for `RequestEmailVerificationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestEmailVerificationResponseDescriptor =
    $convert.base64Decode('CiBSZXF1ZXN0RW1haWxWZXJpZmljYXRpb25SZXNwb25zZQ==');

@$core.Deprecated('Use verifyEmailRequestDescriptor instead')
const VerifyEmailRequest$json = {
  '1': 'VerifyEmailRequest',
  '2': [
    {'1': 'token', '3': 1, '4': 1, '5': 9, '10': 'token'},
  ],
};

/// Descriptor for `VerifyEmailRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List verifyEmailRequestDescriptor = $convert
    .base64Decode('ChJWZXJpZnlFbWFpbFJlcXVlc3QSFAoFdG9rZW4YASABKAlSBXRva2Vu');

@$core.Deprecated('Use verifyEmailResponseDescriptor instead')
const VerifyEmailResponse$json = {
  '1': 'VerifyEmailResponse',
  '2': [
    {
      '1': 'email_change_reverted',
      '3': 1,
      '4': 1,
      '5': 8,
      '10': 'emailChangeReverted'
    },
  ],
};

/// Descriptor for `VerifyEmailResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List verifyEmailResponseDescriptor = $convert.base64Decode(
    'ChNWZXJpZnlFbWFpbFJlc3BvbnNlEjIKFWVtYWlsX2NoYW5nZV9yZXZlcnRlZBgBIAEoCFITZW'
    '1haWxDaGFuZ2VSZXZlcnRlZA==');

@$core.Deprecated('Use requestPasswordResetRequestDescriptor instead')
const RequestPasswordResetRequest$json = {
  '1': 'RequestPasswordResetRequest',
  '2': [
    {'1': 'email', '3': 1, '4': 1, '5': 9, '10': 'email'},
  ],
};

/// Descriptor for `RequestPasswordResetRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestPasswordResetRequestDescriptor =
    $convert.base64Decode(
        'ChtSZXF1ZXN0UGFzc3dvcmRSZXNldFJlcXVlc3QSFAoFZW1haWwYASABKAlSBWVtYWls');

@$core.Deprecated('Use requestPasswordResetResponseDescriptor instead')
const RequestPasswordResetResponse$json = {
  '1': 'RequestPasswordResetResponse',
};

/// Descriptor for `RequestPasswordResetResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestPasswordResetResponseDescriptor =
    $convert.base64Decode('ChxSZXF1ZXN0UGFzc3dvcmRSZXNldFJlc3BvbnNl');

@$core.Deprecated('Use resetPasswordRequestDescriptor instead')
const ResetPasswordRequest$json = {
  '1': 'ResetPasswordRequest',
  '2': [
    {'1': 'token', '3': 1, '4': 1, '5': 9, '10': 'token'},
    {'1': 'new_password', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'newPassword'},
  ],
};

/// Descriptor for `ResetPasswordRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resetPasswordRequestDescriptor = $convert.base64Decode(
    'ChRSZXNldFBhc3N3b3JkUmVxdWVzdBIUCgV0b2tlbhgBIAEoCVIFdG9rZW4SagoMbmV3X3Bhc3'
    'N3b3JkGAIgASgJQke6SAdyBRAIGIACgrUYElBBU1NXT1JEX1RPT19TSE9SVIq1GCMKDnN0cmlu'
    'Zy5tYXhfbGVuEhFQQVNTV09SRF9UT09fTE9OR1ILbmV3UGFzc3dvcmQ=');

@$core.Deprecated('Use resetPasswordResponseDescriptor instead')
const ResetPasswordResponse$json = {
  '1': 'ResetPasswordResponse',
};

/// Descriptor for `ResetPasswordResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resetPasswordResponseDescriptor =
    $convert.base64Decode('ChVSZXNldFBhc3N3b3JkUmVzcG9uc2U=');

@$core.Deprecated('Use startDeviceLoginRequestDescriptor instead')
const StartDeviceLoginRequest$json = {
  '1': 'StartDeviceLoginRequest',
  '2': [
    {
      '1': 'client',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ClientInfo',
      '10': 'client'
    },
  ],
};

/// Descriptor for `StartDeviceLoginRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startDeviceLoginRequestDescriptor =
    $convert.base64Decode(
        'ChdTdGFydERldmljZUxvZ2luUmVxdWVzdBI2CgZjbGllbnQYASABKAsyHi50b2t1bHkuaWRlbn'
        'RpdHkudjEuQ2xpZW50SW5mb1IGY2xpZW50');

@$core.Deprecated('Use startDeviceLoginResponseDescriptor instead')
const StartDeviceLoginResponse$json = {
  '1': 'StartDeviceLoginResponse',
  '2': [
    {'1': 'device_code', '3': 1, '4': 1, '5': 9, '10': 'deviceCode'},
    {'1': 'user_code', '3': 2, '4': 1, '5': 9, '10': 'userCode'},
    {'1': 'verification_url', '3': 3, '4': 1, '5': 9, '10': 'verificationUrl'},
    {
      '1': 'expires_in_seconds',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'expiresInSeconds'
    },
    {
      '1': 'poll_interval_seconds',
      '3': 5,
      '4': 1,
      '5': 5,
      '10': 'pollIntervalSeconds'
    },
  ],
};

/// Descriptor for `StartDeviceLoginResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startDeviceLoginResponseDescriptor = $convert.base64Decode(
    'ChhTdGFydERldmljZUxvZ2luUmVzcG9uc2USHwoLZGV2aWNlX2NvZGUYASABKAlSCmRldmljZU'
    'NvZGUSGwoJdXNlcl9jb2RlGAIgASgJUgh1c2VyQ29kZRIpChB2ZXJpZmljYXRpb25fdXJsGAMg'
    'ASgJUg92ZXJpZmljYXRpb25VcmwSLAoSZXhwaXJlc19pbl9zZWNvbmRzGAQgASgFUhBleHBpcm'
    'VzSW5TZWNvbmRzEjIKFXBvbGxfaW50ZXJ2YWxfc2Vjb25kcxgFIAEoBVITcG9sbEludGVydmFs'
    'U2Vjb25kcw==');

@$core.Deprecated('Use pollDeviceLoginRequestDescriptor instead')
const PollDeviceLoginRequest$json = {
  '1': 'PollDeviceLoginRequest',
  '2': [
    {'1': 'device_code', '3': 1, '4': 1, '5': 9, '10': 'deviceCode'},
  ],
};

/// Descriptor for `PollDeviceLoginRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollDeviceLoginRequestDescriptor =
    $convert.base64Decode(
        'ChZQb2xsRGV2aWNlTG9naW5SZXF1ZXN0Eh8KC2RldmljZV9jb2RlGAEgASgJUgpkZXZpY2VDb2'
        'Rl');

@$core.Deprecated('Use pollDeviceLoginResponseDescriptor instead')
const PollDeviceLoginResponse$json = {
  '1': 'PollDeviceLoginResponse',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.DeviceLoginStatus',
      '10': 'status'
    },
    {
      '1': 'auth',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.AuthResponse',
      '10': 'auth'
    },
  ],
};

/// Descriptor for `PollDeviceLoginResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollDeviceLoginResponseDescriptor = $convert.base64Decode(
    'ChdQb2xsRGV2aWNlTG9naW5SZXNwb25zZRI9CgZzdGF0dXMYASABKA4yJS50b2t1bHkuaWRlbn'
    'RpdHkudjEuRGV2aWNlTG9naW5TdGF0dXNSBnN0YXR1cxI0CgRhdXRoGAIgASgLMiAudG9rdWx5'
    'LmlkZW50aXR5LnYxLkF1dGhSZXNwb25zZVIEYXV0aA==');

@$core.Deprecated('Use getDeviceLoginRequestDescriptor instead')
const GetDeviceLoginRequest$json = {
  '1': 'GetDeviceLoginRequest',
  '2': [
    {'1': 'user_code', '3': 1, '4': 1, '5': 9, '10': 'userCode'},
  ],
};

/// Descriptor for `GetDeviceLoginRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDeviceLoginRequestDescriptor = $convert.base64Decode(
    'ChVHZXREZXZpY2VMb2dpblJlcXVlc3QSGwoJdXNlcl9jb2RlGAEgASgJUgh1c2VyQ29kZQ==');

@$core.Deprecated('Use getDeviceLoginResponseDescriptor instead')
const GetDeviceLoginResponse$json = {
  '1': 'GetDeviceLoginResponse',
  '2': [
    {
      '1': 'client',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ClientInfo',
      '10': 'client'
    },
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.DeviceLoginStatus',
      '10': 'status'
    },
    {
      '1': 'expires_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `GetDeviceLoginResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDeviceLoginResponseDescriptor = $convert.base64Decode(
    'ChZHZXREZXZpY2VMb2dpblJlc3BvbnNlEjYKBmNsaWVudBgBIAEoCzIeLnRva3VseS5pZGVudG'
    'l0eS52MS5DbGllbnRJbmZvUgZjbGllbnQSPQoGc3RhdHVzGAIgASgOMiUudG9rdWx5LmlkZW50'
    'aXR5LnYxLkRldmljZUxvZ2luU3RhdHVzUgZzdGF0dXMSOQoKZXhwaXJlc19hdBgDIAEoCzIaLm'
    'dvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdA==');

@$core.Deprecated('Use approveDeviceLoginRequestDescriptor instead')
const ApproveDeviceLoginRequest$json = {
  '1': 'ApproveDeviceLoginRequest',
  '2': [
    {'1': 'user_code', '3': 1, '4': 1, '5': 9, '10': 'userCode'},
    {'1': 'approve', '3': 2, '4': 1, '5': 8, '10': 'approve'},
  ],
};

/// Descriptor for `ApproveDeviceLoginRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveDeviceLoginRequestDescriptor =
    $convert.base64Decode(
        'ChlBcHByb3ZlRGV2aWNlTG9naW5SZXF1ZXN0EhsKCXVzZXJfY29kZRgBIAEoCVIIdXNlckNvZG'
        'USGAoHYXBwcm92ZRgCIAEoCFIHYXBwcm92ZQ==');

@$core.Deprecated('Use approveDeviceLoginResponseDescriptor instead')
const ApproveDeviceLoginResponse$json = {
  '1': 'ApproveDeviceLoginResponse',
};

/// Descriptor for `ApproveDeviceLoginResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveDeviceLoginResponseDescriptor =
    $convert.base64Decode('ChpBcHByb3ZlRGV2aWNlTG9naW5SZXNwb25zZQ==');

@$core.Deprecated('Use listDeviceAccountsRequestDescriptor instead')
const ListDeviceAccountsRequest$json = {
  '1': 'ListDeviceAccountsRequest',
  '2': [
    {'1': 'refresh_tokens', '3': 1, '4': 3, '5': 9, '10': 'refreshTokens'},
  ],
};

/// Descriptor for `ListDeviceAccountsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDeviceAccountsRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0RGV2aWNlQWNjb3VudHNSZXF1ZXN0EiUKDnJlZnJlc2hfdG9rZW5zGAEgAygJUg1yZW'
        'ZyZXNoVG9rZW5z');

@$core.Deprecated('Use deviceAccountDescriptor instead')
const DeviceAccount$json = {
  '1': 'DeviceAccount',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'active', '3': 3, '4': 1, '5': 8, '10': 'active'},
    {'1': 'mfa_required', '3': 4, '4': 1, '5': 8, '10': 'mfaRequired'},
  ],
};

/// Descriptor for `DeviceAccount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deviceAccountDescriptor = $convert.base64Decode(
    'Cg1EZXZpY2VBY2NvdW50Eh0KCnNlc3Npb25faWQYASABKAlSCXNlc3Npb25JZBIxCgR1c2VyGA'
    'IgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIEdXNlchIWCgZhY3RpdmUYAyAB'
    'KAhSBmFjdGl2ZRIhCgxtZmFfcmVxdWlyZWQYBCABKAhSC21mYVJlcXVpcmVk');

@$core.Deprecated('Use listDeviceAccountsResponseDescriptor instead')
const ListDeviceAccountsResponse$json = {
  '1': 'ListDeviceAccountsResponse',
  '2': [
    {
      '1': 'accounts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.DeviceAccount',
      '10': 'accounts'
    },
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListDeviceAccountsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDeviceAccountsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0RGV2aWNlQWNjb3VudHNSZXNwb25zZRI9CghhY2NvdW50cxgBIAMoCzIhLnRva3VseS'
        '5pZGVudGl0eS52MS5EZXZpY2VBY2NvdW50UghhY2NvdW50cxIUCgVsaW1pdBgCIAEoBVIFbGlt'
        'aXQ=');

@$core.Deprecated('Use switchAccountRequestDescriptor instead')
const SwitchAccountRequest$json = {
  '1': 'SwitchAccountRequest',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
    {'1': 'refresh_token', '3': 2, '4': 1, '5': 9, '10': 'refreshToken'},
    {'1': 'totp_code', '3': 3, '4': 1, '5': 9, '10': 'totpCode'},
  ],
};

/// Descriptor for `SwitchAccountRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List switchAccountRequestDescriptor = $convert.base64Decode(
    'ChRTd2l0Y2hBY2NvdW50UmVxdWVzdBIdCgpzZXNzaW9uX2lkGAEgASgJUglzZXNzaW9uSWQSIw'
    'oNcmVmcmVzaF90b2tlbhgCIAEoCVIMcmVmcmVzaFRva2VuEhsKCXRvdHBfY29kZRgDIAEoCVII'
    'dG90cENvZGU=');

@$core.Deprecated('Use removeDeviceAccountRequestDescriptor instead')
const RemoveDeviceAccountRequest$json = {
  '1': 'RemoveDeviceAccountRequest',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
    {'1': 'refresh_token', '3': 2, '4': 1, '5': 9, '10': 'refreshToken'},
  ],
};

/// Descriptor for `RemoveDeviceAccountRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeDeviceAccountRequestDescriptor =
    $convert.base64Decode(
        'ChpSZW1vdmVEZXZpY2VBY2NvdW50UmVxdWVzdBIdCgpzZXNzaW9uX2lkGAEgASgJUglzZXNzaW'
        '9uSWQSIwoNcmVmcmVzaF90b2tlbhgCIAEoCVIMcmVmcmVzaFRva2Vu');

@$core.Deprecated('Use removeDeviceAccountResponseDescriptor instead')
const RemoveDeviceAccountResponse$json = {
  '1': 'RemoveDeviceAccountResponse',
};

/// Descriptor for `RemoveDeviceAccountResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeDeviceAccountResponseDescriptor =
    $convert.base64Decode('ChtSZW1vdmVEZXZpY2VBY2NvdW50UmVzcG9uc2U=');

@$core.Deprecated('Use createWebHandoffRequestDescriptor instead')
const CreateWebHandoffRequest$json = {
  '1': 'CreateWebHandoffRequest',
  '2': [
    {'1': 'path', '3': 1, '4': 1, '5': 9, '10': 'path'},
    {'1': 'verifier_hash', '3': 2, '4': 1, '5': 9, '10': 'verifierHash'},
  ],
};

/// Descriptor for `CreateWebHandoffRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createWebHandoffRequestDescriptor =
    $convert.base64Decode(
        'ChdDcmVhdGVXZWJIYW5kb2ZmUmVxdWVzdBISCgRwYXRoGAEgASgJUgRwYXRoEiMKDXZlcmlmaW'
        'VyX2hhc2gYAiABKAlSDHZlcmlmaWVySGFzaA==');

@$core.Deprecated('Use createWebHandoffResponseDescriptor instead')
const CreateWebHandoffResponse$json = {
  '1': 'CreateWebHandoffResponse',
  '2': [
    {'1': 'url', '3': 1, '4': 1, '5': 9, '10': 'url'},
    {
      '1': 'expires_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `CreateWebHandoffResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createWebHandoffResponseDescriptor =
    $convert.base64Decode(
        'ChhDcmVhdGVXZWJIYW5kb2ZmUmVzcG9uc2USEAoDdXJsGAEgASgJUgN1cmwSOQoKZXhwaXJlc1'
        '9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdA==');

@$core.Deprecated('Use meDescriptor instead')
const Me$json = {
  '1': 'Me',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'email', '3': 2, '4': 1, '5': 9, '10': 'email'},
    {'1': 'email_verified', '3': 3, '4': 1, '5': 8, '10': 'emailVerified'},
    {'1': 'bio', '3': 4, '4': 1, '5': 9, '10': 'bio'},
    {
      '1': 'banner',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'banner'
    },
    {
      '1': 'created_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'totp_enabled', '3': 7, '4': 1, '5': 8, '10': 'totpEnabled'},
    {'1': 'passkey_count', '3': 8, '4': 1, '5': 5, '10': 'passkeyCount'},
    {'1': 'has_password', '3': 9, '4': 1, '5': 8, '10': 'hasPassword'},
    {'1': 'roles', '3': 10, '4': 3, '5': 9, '10': 'roles'},
    {
      '1': 'deletion_scheduled_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'deletionScheduledAt'
    },
    {
      '1': 'status',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Status',
      '10': 'status'
    },
    {'1': 'birthdate', '3': 13, '4': 1, '5': 9, '10': 'birthdate'},
    {
      '1': 'features',
      '3': 14,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.Me.FeaturesEntry',
      '10': 'features'
    },
    {'1': 'locale', '3': 15, '4': 1, '5': 9, '10': 'locale'},
    {'1': 'time_zone', '3': 16, '4': 1, '5': 9, '10': 'timeZone'},
    {
      '1': 'extras',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileExtras',
      '10': 'extras'
    },
    {'1': 'bot', '3': 18, '4': 1, '5': 8, '10': 'bot'},
    {
      '1': 'bot_owner',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'botOwner'
    },
    {'1': 'school_name', '3': 20, '4': 1, '5': 9, '10': 'schoolName'},
    {'1': 'minor', '3': 21, '4': 1, '5': 8, '10': 'minor'},
    {'1': 'too_young', '3': 22, '4': 1, '5': 8, '10': 'tooYoung'},
    {
      '1': 'too_young_until',
      '3': 23,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'tooYoungUntil'
    },
  ],
  '3': [Me_FeaturesEntry$json],
};

@$core.Deprecated('Use meDescriptor instead')
const Me_FeaturesEntry$json = {
  '1': 'FeaturesEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 2, '4': 1, '5': 8, '10': 'value'},
  ],
  '7': {'7': true},
};

/// Descriptor for `Me`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List meDescriptor = $convert.base64Decode(
    'CgJNZRIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIEdXNlch'
    'IUCgVlbWFpbBgCIAEoCVIFZW1haWwSJQoOZW1haWxfdmVyaWZpZWQYAyABKAhSDWVtYWlsVmVy'
    'aWZpZWQSEAoDYmlvGAQgASgJUgNiaW8SLwoGYmFubmVyGAUgASgLMhcudG9rdWx5LmNvbW1vbi'
    '52MS5JbWFnZVIGYmFubmVyEjkKCmNyZWF0ZWRfYXQYBiABKAsyGi5nb29nbGUucHJvdG9idWYu'
    'VGltZXN0YW1wUgljcmVhdGVkQXQSIQoMdG90cF9lbmFibGVkGAcgASgIUgt0b3RwRW5hYmxlZB'
    'IjCg1wYXNza2V5X2NvdW50GAggASgFUgxwYXNza2V5Q291bnQSIQoMaGFzX3Bhc3N3b3JkGAkg'
    'ASgIUgtoYXNQYXNzd29yZBIUCgVyb2xlcxgKIAMoCVIFcm9sZXMSTgoVZGVsZXRpb25fc2NoZW'
    'R1bGVkX2F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFITZGVsZXRpb25TY2hl'
    'ZHVsZWRBdBIyCgZzdGF0dXMYDCABKAsyGi50b2t1bHkuaWRlbnRpdHkudjEuU3RhdHVzUgZzdG'
    'F0dXMSHAoJYmlydGhkYXRlGA0gASgJUgliaXJ0aGRhdGUSQAoIZmVhdHVyZXMYDiADKAsyJC50'
    'b2t1bHkuaWRlbnRpdHkudjEuTWUuRmVhdHVyZXNFbnRyeVIIZmVhdHVyZXMSFgoGbG9jYWxlGA'
    '8gASgJUgZsb2NhbGUSGwoJdGltZV96b25lGBAgASgJUgh0aW1lWm9uZRI5CgZleHRyYXMYESAB'
    'KAsyIS50b2t1bHkuaWRlbnRpdHkudjEuUHJvZmlsZUV4dHJhc1IGZXh0cmFzEhAKA2JvdBgSIA'
    'EoCFIDYm90EjoKCWJvdF9vd25lchgTIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1h'
    'cnlSCGJvdE93bmVyEh8KC3NjaG9vbF9uYW1lGBQgASgJUgpzY2hvb2xOYW1lEhQKBW1pbm9yGB'
    'UgASgIUgVtaW5vchIbCgl0b29feW91bmcYFiABKAhSCHRvb1lvdW5nEkIKD3Rvb195b3VuZ191'
    'bnRpbBgXIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSDXRvb1lvdW5nVW50aWwaOw'
    'oNRmVhdHVyZXNFbnRyeRIQCgNrZXkYASABKAlSA2tleRIUCgV2YWx1ZRgCIAEoCFIFdmFsdWU6'
    'AjgB');

@$core.Deprecated('Use statusDescriptor instead')
const Status$json = {
  '1': 'Status',
  '2': [
    {'1': 'emoji', '3': 1, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'expires_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {
      '1': 'set_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'setAt'
    },
  ],
};

/// Descriptor for `Status`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List statusDescriptor = $convert.base64Decode(
    'CgZTdGF0dXMSFAoFZW1vamkYASABKAlSBWVtb2ppEhIKBHRleHQYAiABKAlSBHRleHQSOQoKZX'
    'hwaXJlc19hdBgDIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdBIx'
    'CgZzZXRfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgVzZXRBdA==');

@$core.Deprecated('Use getMeRequestDescriptor instead')
const GetMeRequest$json = {
  '1': 'GetMeRequest',
};

/// Descriptor for `GetMeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMeRequestDescriptor =
    $convert.base64Decode('CgxHZXRNZVJlcXVlc3Q=');

@$core.Deprecated('Use getMeResponseDescriptor instead')
const GetMeResponse$json = {
  '1': 'GetMeResponse',
  '2': [
    {
      '1': 'me',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Me',
      '10': 'me'
    },
  ],
};

/// Descriptor for `GetMeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMeResponseDescriptor = $convert.base64Decode(
    'Cg1HZXRNZVJlc3BvbnNlEiYKAm1lGAEgASgLMhYudG9rdWx5LmlkZW50aXR5LnYxLk1lUgJtZQ'
    '==');

@$core.Deprecated('Use updateProfileRequestDescriptor instead')
const UpdateProfileRequest$json = {
  '1': 'UpdateProfileRequest',
  '2': [
    {
      '1': 'display_name',
      '3': 1,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'displayName',
      '17': true
    },
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '9': 1, '10': 'handle', '17': true},
    {'1': 'bio', '3': 3, '4': 1, '5': 9, '9': 2, '10': 'bio', '17': true},
    {
      '1': 'avatar_asset_id',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'avatarAssetId',
      '17': true
    },
    {
      '1': 'avatar_video_asset_id',
      '3': 5,
      '4': 1,
      '5': 9,
      '9': 4,
      '10': 'avatarVideoAssetId',
      '17': true
    },
    {
      '1': 'banner_asset_id',
      '3': 6,
      '4': 1,
      '5': 9,
      '9': 5,
      '10': 'bannerAssetId',
      '17': true
    },
    {'1': 'locale', '3': 7, '4': 1, '5': 9, '9': 6, '10': 'locale', '17': true},
    {
      '1': 'time_zone',
      '3': 8,
      '4': 1,
      '5': 9,
      '9': 7,
      '10': 'timeZone',
      '17': true
    },
    {
      '1': 'school_name',
      '3': 9,
      '4': 1,
      '5': 9,
      '9': 8,
      '10': 'schoolName',
      '17': true
    },
  ],
  '8': [
    {'1': '_display_name'},
    {'1': '_handle'},
    {'1': '_bio'},
    {'1': '_avatar_asset_id'},
    {'1': '_avatar_video_asset_id'},
    {'1': '_banner_asset_id'},
    {'1': '_locale'},
    {'1': '_time_zone'},
    {'1': '_school_name'},
  ],
};

/// Descriptor for `UpdateProfileRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateProfileRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVQcm9maWxlUmVxdWVzdBImCgxkaXNwbGF5X25hbWUYASABKAlIAFILZGlzcGxheU'
    '5hbWWIAQESGwoGaGFuZGxlGAIgASgJSAFSBmhhbmRsZYgBARIVCgNiaW8YAyABKAlIAlIDYmlv'
    'iAEBEisKD2F2YXRhcl9hc3NldF9pZBgEIAEoCUgDUg1hdmF0YXJBc3NldElkiAEBEjYKFWF2YX'
    'Rhcl92aWRlb19hc3NldF9pZBgFIAEoCUgEUhJhdmF0YXJWaWRlb0Fzc2V0SWSIAQESKwoPYmFu'
    'bmVyX2Fzc2V0X2lkGAYgASgJSAVSDWJhbm5lckFzc2V0SWSIAQESGwoGbG9jYWxlGAcgASgJSA'
    'ZSBmxvY2FsZYgBARIgCgl0aW1lX3pvbmUYCCABKAlIB1IIdGltZVpvbmWIAQESJAoLc2Nob29s'
    'X25hbWUYCSABKAlICFIKc2Nob29sTmFtZYgBAUIPCg1fZGlzcGxheV9uYW1lQgkKB19oYW5kbG'
    'VCBgoEX2Jpb0ISChBfYXZhdGFyX2Fzc2V0X2lkQhgKFl9hdmF0YXJfdmlkZW9fYXNzZXRfaWRC'
    'EgoQX2Jhbm5lcl9hc3NldF9pZEIJCgdfbG9jYWxlQgwKCl90aW1lX3pvbmVCDgoMX3NjaG9vbF'
    '9uYW1l');

@$core.Deprecated('Use updateProfileResponseDescriptor instead')
const UpdateProfileResponse$json = {
  '1': 'UpdateProfileResponse',
  '2': [
    {
      '1': 'me',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Me',
      '10': 'me'
    },
  ],
};

/// Descriptor for `UpdateProfileResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateProfileResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVQcm9maWxlUmVzcG9uc2USJgoCbWUYASABKAsyFi50b2t1bHkuaWRlbnRpdHkudj'
    'EuTWVSAm1l');

@$core.Deprecated('Use setStatusRequestDescriptor instead')
const SetStatusRequest$json = {
  '1': 'SetStatusRequest',
  '2': [
    {'1': 'emoji', '3': 1, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'expires_in_seconds',
      '3': 3,
      '4': 1,
      '5': 5,
      '8': {},
      '10': 'expiresInSeconds'
    },
  ],
};

/// Descriptor for `SetStatusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setStatusRequestDescriptor = $convert.base64Decode(
    'ChBTZXRTdGF0dXNSZXF1ZXN0EhQKBWVtb2ppGAEgASgJUgVlbW9qaRISCgR0ZXh0GAIgASgJUg'
    'R0ZXh0EkwKEmV4cGlyZXNfaW5fc2Vjb25kcxgDIAEoBUIeukgJGgcYgJqeASgAgrUYDlNUQVRV'
    'U19JTlZBTElEUhBleHBpcmVzSW5TZWNvbmRz');

@$core.Deprecated('Use setStatusResponseDescriptor instead')
const SetStatusResponse$json = {
  '1': 'SetStatusResponse',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Status',
      '10': 'status'
    },
  ],
};

/// Descriptor for `SetStatusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setStatusResponseDescriptor = $convert.base64Decode(
    'ChFTZXRTdGF0dXNSZXNwb25zZRIyCgZzdGF0dXMYASABKAsyGi50b2t1bHkuaWRlbnRpdHkudj'
    'EuU3RhdHVzUgZzdGF0dXM=');

@$core.Deprecated('Use privacySettingsDescriptor instead')
const PrivacySettings$json = {
  '1': 'PrivacySettings',
  '2': [
    {
      '1': 'friend_requests_from',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Audience',
      '8': {},
      '10': 'friendRequestsFrom'
    },
    {
      '1': 'friend_list_visible_to',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Audience',
      '8': {},
      '10': 'friendListVisibleTo'
    },
    {
      '1': 'footprints_visible_to',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Audience',
      '8': {},
      '10': 'footprintsVisibleTo'
    },
    {
      '1': 'nearby_discoverable',
      '3': 5,
      '4': 1,
      '5': 8,
      '10': 'nearbyDiscoverable'
    },
    {'1': 'share_battery', '3': 6, '4': 1, '5': 8, '10': 'shareBattery'},
    {'1': 'share_activity', '3': 7, '4': 1, '5': 8, '10': 'shareActivity'},
    {
      '1': 'share_online_status',
      '3': 8,
      '4': 1,
      '5': 8,
      '10': 'shareOnlineStatus'
    },
    {
      '1': 'share_place_labels',
      '3': 9,
      '4': 1,
      '5': 8,
      '10': 'sharePlaceLabels'
    },
    {
      '1': 'share_now_playing',
      '3': 10,
      '4': 1,
      '5': 8,
      '10': 'shareNowPlaying'
    },
    {
      '1': 'location_history_days',
      '3': 11,
      '4': 1,
      '5': 5,
      '8': {},
      '10': 'locationHistoryDays'
    },
    {'1': 'record_history', '3': 12, '4': 1, '5': 8, '10': 'recordHistory'},
    {'1': 'share_views', '3': 13, '4': 1, '5': 8, '10': 'shareViews'},
    {
      '1': 'direct_messages_from',
      '3': 14,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Audience',
      '8': {},
      '10': 'directMessagesFrom'
    },
    {
      '1': 'calls_from',
      '3': 15,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Audience',
      '8': {},
      '10': 'callsFrom'
    },
    {
      '1': 'default_note_visibility',
      '3': 16,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '8': {},
      '10': 'defaultNoteVisibility'
    },
    {
      '1': 'birthday_visible_to',
      '3': 17,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Audience',
      '8': {},
      '10': 'birthdayVisibleTo'
    },
    {
      '1': 'birthday_show_year',
      '3': 18,
      '4': 1,
      '5': 8,
      '10': 'birthdayShowYear'
    },
    {
      '1': 'discoverable_to',
      '3': 19,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Audience',
      '8': {},
      '10': 'discoverableTo'
    },
  ],
  '9': [
    {'1': 4, '2': 5},
  ],
  '10': ['discoverable'],
};

/// Descriptor for `PrivacySettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List privacySettingsDescriptor = $convert.base64Decode(
    'Cg9Qcml2YWN5U2V0dGluZ3MSbgoUZnJpZW5kX3JlcXVlc3RzX2Zyb20YASABKA4yHC50b2t1bH'
    'kuaWRlbnRpdHkudjEuQXVkaWVuY2VCHrpIB4IBBBABIACCtRgQU0VUVElOR1NfSU5WQUxJRFIS'
    'ZnJpZW5kUmVxdWVzdHNGcm9tEnEKFmZyaWVuZF9saXN0X3Zpc2libGVfdG8YAiABKA4yHC50b2'
    't1bHkuaWRlbnRpdHkudjEuQXVkaWVuY2VCHrpIB4IBBBABIACCtRgQU0VUVElOR1NfSU5WQUxJ'
    'RFITZnJpZW5kTGlzdFZpc2libGVUbxJwChVmb290cHJpbnRzX3Zpc2libGVfdG8YAyABKA4yHC'
    '50b2t1bHkuaWRlbnRpdHkudjEuQXVkaWVuY2VCHrpIB4IBBBABIACCtRgQU0VUVElOR1NfSU5W'
    'QUxJRFITZm9vdHByaW50c1Zpc2libGVUbxIvChNuZWFyYnlfZGlzY292ZXJhYmxlGAUgASgIUh'
    'JuZWFyYnlEaXNjb3ZlcmFibGUSIwoNc2hhcmVfYmF0dGVyeRgGIAEoCFIMc2hhcmVCYXR0ZXJ5'
    'EiUKDnNoYXJlX2FjdGl2aXR5GAcgASgIUg1zaGFyZUFjdGl2aXR5Ei4KE3NoYXJlX29ubGluZV'
    '9zdGF0dXMYCCABKAhSEXNoYXJlT25saW5lU3RhdHVzEiwKEnNoYXJlX3BsYWNlX2xhYmVscxgJ'
    'IAEoCFIQc2hhcmVQbGFjZUxhYmVscxIqChFzaGFyZV9ub3dfcGxheWluZxgKIAEoCFIPc2hhcm'
    'VOb3dQbGF5aW5nElIKFWxvY2F0aW9uX2hpc3RvcnlfZGF5cxgLIAEoBUIeukgHGgUYwhwoAIK1'
    'GBBTRVRUSU5HU19JTlZBTElEUhNsb2NhdGlvbkhpc3RvcnlEYXlzEiUKDnJlY29yZF9oaXN0b3'
    'J5GAwgASgIUg1yZWNvcmRIaXN0b3J5Eh8KC3NoYXJlX3ZpZXdzGA0gASgIUgpzaGFyZVZpZXdz'
    'Em4KFGRpcmVjdF9tZXNzYWdlc19mcm9tGA4gASgOMhwudG9rdWx5LmlkZW50aXR5LnYxLkF1ZG'
    'llbmNlQh66SAeCAQQQASAAgrUYEFNFVFRJTkdTX0lOVkFMSURSEmRpcmVjdE1lc3NhZ2VzRnJv'
    'bRJbCgpjYWxsc19mcm9tGA8gASgOMhwudG9rdWx5LmlkZW50aXR5LnYxLkF1ZGllbmNlQh66SA'
    'eCAQQQASAAgrUYEFNFVFRJTkdTX0lOVkFMSURSCWNhbGxzRnJvbRJ4ChdkZWZhdWx0X25vdGVf'
    'dmlzaWJpbGl0eRgQIAEoDjIcLnRva3VseS5jb21tb24udjEuVmlzaWJpbGl0eUIiukgLggEIGA'
    'EYBhgEGAWCtRgQU0VUVElOR1NfSU5WQUxJRFIVZGVmYXVsdE5vdGVWaXNpYmlsaXR5EnAKE2Jp'
    'cnRoZGF5X3Zpc2libGVfdG8YESABKA4yHC50b2t1bHkuaWRlbnRpdHkudjEuQXVkaWVuY2VCIr'
    'pIC4IBCBgAGAEYAxgEgrUYEFNFVFRJTkdTX0lOVkFMSURSEWJpcnRoZGF5VmlzaWJsZVRvEiwK'
    'EmJpcnRoZGF5X3Nob3dfeWVhchgSIAEoCFIQYmlydGhkYXlTaG93WWVhchJpCg9kaXNjb3Zlcm'
    'FibGVfdG8YEyABKA4yHC50b2t1bHkuaWRlbnRpdHkudjEuQXVkaWVuY2VCIrpIC4IBCBgAGAEY'
    'AhgEgrUYEFNFVFRJTkdTX0lOVkFMSURSDmRpc2NvdmVyYWJsZVRvSgQIBBAFUgxkaXNjb3Zlcm'
    'FibGU=');

@$core.Deprecated('Use appearanceSettingsDescriptor instead')
const AppearanceSettings$json = {
  '1': 'AppearanceSettings',
  '2': [
    {'1': 'theme', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'theme'},
    {'1': 'map_style', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'mapStyle'},
    {'1': 'accent_color', '3': 3, '4': 1, '5': 9, '8': {}, '10': 'accentColor'},
    {
      '1': 'dopamine_level',
      '3': 4,
      '4': 1,
      '5': 5,
      '8': {},
      '10': 'dopamineLevel'
    },
    {'1': 'sounds', '3': 5, '4': 1, '5': 8, '10': 'sounds'},
    {'1': 'haptics', '3': 6, '4': 1, '5': 8, '10': 'haptics'},
    {
      '1': 'distance_unit',
      '3': 7,
      '4': 1,
      '5': 9,
      '8': {},
      '10': 'distanceUnit'
    },
    {'1': 'autoplay', '3': 8, '4': 1, '5': 8, '10': 'autoplay'},
    {
      '1': 'custom_colors',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ThemeColors',
      '10': 'customColors'
    },
    {
      '1': 'deck',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.DeckLayout',
      '10': 'deck'
    },
  ],
};

/// Descriptor for `AppearanceSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List appearanceSettingsDescriptor = $convert.base64Decode(
    'ChJBcHBlYXJhbmNlU2V0dGluZ3MSRAoFdGhlbWUYASABKAlCLrpIF3IVUgZzeXN0ZW1SBWxpZ2'
    'h0UgRkYXJrgrUYEFNFVFRJTkdTX0lOVkFMSURSBXRoZW1lEk0KCW1hcF9zdHlsZRgCIAEoCUIw'
    'ukgZchcyFV5bQS1aYS16MC05Xy1dezEsMzJ9JIK1GBBTRVRUSU5HU19JTlZBTElEUghtYXBTdH'
    'lsZRJPCgxhY2NlbnRfY29sb3IYAyABKAlCLLpIFXITMhFeI1swLTlBLUZhLWZdezZ9JIK1GBBT'
    'RVRUSU5HU19JTlZBTElEUgthY2NlbnRDb2xvchJECg5kb3BhbWluZV9sZXZlbBgEIAEoBUIduk'
    'gGGgQYBSgAgrUYEFNFVFRJTkdTX0lOVkFMSURSDWRvcGFtaW5lTGV2ZWwSFgoGc291bmRzGAUg'
    'ASgIUgZzb3VuZHMSGAoHaGFwdGljcxgGIAEoCFIHaGFwdGljcxJGCg1kaXN0YW5jZV91bml0GA'
    'cgASgJQiG6SApyCFICa21SAm1pgrUYEFNFVFRJTkdTX0lOVkFMSURSDGRpc3RhbmNlVW5pdBIa'
    'CghhdXRvcGxheRgIIAEoCFIIYXV0b3BsYXkSRAoNY3VzdG9tX2NvbG9ycxgJIAEoCzIfLnRva3'
    'VseS5pZGVudGl0eS52MS5UaGVtZUNvbG9yc1IMY3VzdG9tQ29sb3JzEjIKBGRlY2sYCiABKAsy'
    'Hi50b2t1bHkuaWRlbnRpdHkudjEuRGVja0xheW91dFIEZGVjaw==');

@$core.Deprecated('Use deckLayoutDescriptor instead')
const DeckLayout$json = {
  '1': 'DeckLayout',
  '2': [
    {'1': 'enabled', '3': 1, '4': 1, '5': 8, '10': 'enabled'},
    {
      '1': 'columns',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.DeckColumn',
      '8': {},
      '10': 'columns'
    },
  ],
  '7': {},
};

/// Descriptor for `DeckLayout`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deckLayoutDescriptor = $convert.base64Decode(
    'CgpEZWNrTGF5b3V0EhgKB2VuYWJsZWQYASABKAhSB2VuYWJsZWQSWQoHY29sdW1ucxgCIAMoCz'
    'IeLnRva3VseS5pZGVudGl0eS52MS5EZWNrQ29sdW1uQh+6SAWSAQIQDIK1GBNERUNLX0xBWU9V'
    'VF9JTlZBTElEUgdjb2x1bW5zOpoBukiWARqTAQoTREVDS19MQVlPVVRfSU5WQUxJRBIZY29sdW'
    '1uIElEcyBtdXN0IGJlIHVuaXF1ZRphdGhpcy5jb2x1bW5zLnNpemUoKSA+IDEyIHx8IHRoaXMu'
    'Y29sdW1ucy5hbGwoYywgdGhpcy5jb2x1bW5zLmZpbHRlcihkLCBkLmlkID09IGMuaWQpLnNpem'
    'UoKSA9PSAxKQ==');

@$core.Deprecated('Use deckColumnDescriptor instead')
const DeckColumn$json = {
  '1': 'DeckColumn',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'id'},
    {'1': 'kind', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'kind'},
    {
      '1': 'params',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.DeckColumn.ParamsEntry',
      '8': {},
      '10': 'params'
    },
    {'1': 'title', '3': 4, '4': 1, '5': 9, '8': {}, '10': 'title'},
    {'1': 'width', '3': 5, '4': 1, '5': 5, '8': {}, '10': 'width'},
  ],
  '3': [DeckColumn_ParamsEntry$json],
};

@$core.Deprecated('Use deckColumnDescriptor instead')
const DeckColumn_ParamsEntry$json = {
  '1': 'ParamsEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 2, '4': 1, '5': 9, '10': 'value'},
  ],
  '7': {'7': true},
};

/// Descriptor for `DeckColumn`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deckColumnDescriptor = $convert.base64Decode(
    'CgpEZWNrQ29sdW1uEjAKAmlkGAEgASgJQiC6SAZyBBABGECCtRgTREVDS19MQVlPVVRfSU5WQU'
    'xJRFICaWQSSAoEa2luZBgCIAEoCUI0ukgachgyFl5bYS16XVthLXowLTktXXswLDYzfSSCtRgT'
    'REVDS19MQVlPVVRfSU5WQUxJRFIEa2luZBKMAQoGcGFyYW1zGAMgAygLMioudG9rdWx5LmlkZW'
    '50aXR5LnYxLkRlY2tDb2x1bW4uUGFyYW1zRW50cnlCSLpILpoBKxAIIiByHjIcXltBLVphLXpd'
    'W0EtWmEtejAtOV9dezAsMzF9JCoFcgMYgAKCtRgTREVDS19MQVlPVVRfSU5WQUxJRFIGcGFyYW'
    '1zEjQKBXRpdGxlGAQgASgJQh66SARyAhhkgrUYE0RFQ0tfTEFZT1VUX0lOVkFMSURSBXRpdGxl'
    'EjgKBXdpZHRoGAUgASgFQiK6SAgaBhiABSiYAoK1GBNERUNLX0xBWU9VVF9JTlZBTElEUgV3aW'
    'R0aBo5CgtQYXJhbXNFbnRyeRIQCgNrZXkYASABKAlSA2tleRIUCgV2YWx1ZRgCIAEoCVIFdmFs'
    'dWU6AjgB');

@$core.Deprecated('Use themeColorsDescriptor instead')
const ThemeColors$json = {
  '1': 'ThemeColors',
  '2': [
    {
      '1': 'light',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ThemeColors.LightEntry',
      '8': {},
      '10': 'light'
    },
    {
      '1': 'dark',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ThemeColors.DarkEntry',
      '8': {},
      '10': 'dark'
    },
  ],
  '3': [ThemeColors_LightEntry$json, ThemeColors_DarkEntry$json],
};

@$core.Deprecated('Use themeColorsDescriptor instead')
const ThemeColors_LightEntry$json = {
  '1': 'LightEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 2, '4': 1, '5': 9, '10': 'value'},
  ],
  '7': {'7': true},
};

@$core.Deprecated('Use themeColorsDescriptor instead')
const ThemeColors_DarkEntry$json = {
  '1': 'DarkEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 2, '4': 1, '5': 9, '10': 'value'},
  ],
  '7': {'7': true},
};

/// Descriptor for `ThemeColors`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List themeColorsDescriptor = $convert.base64Decode(
    'CgtUaGVtZUNvbG9ycxKMAQoFbGlnaHQYASADKAsyKi50b2t1bHkuaWRlbnRpdHkudjEuVGhlbW'
    'VDb2xvcnMuTGlnaHRFbnRyeUJKukgzmgEwEEAiFXITMhFeW2EtejAtOS1dezEsMzJ9JCoVchMy'
    'EV4jWzAtOUEtRmEtZl17Nn0kgrUYEFNFVFRJTkdTX0lOVkFMSURSBWxpZ2h0EokBCgRkYXJrGA'
    'IgAygLMikudG9rdWx5LmlkZW50aXR5LnYxLlRoZW1lQ29sb3JzLkRhcmtFbnRyeUJKukgzmgEw'
    'EEAiFXITMhFeW2EtejAtOS1dezEsMzJ9JCoVchMyEV4jWzAtOUEtRmEtZl17Nn0kgrUYEFNFVF'
    'RJTkdTX0lOVkFMSURSBGRhcmsaOAoKTGlnaHRFbnRyeRIQCgNrZXkYASABKAlSA2tleRIUCgV2'
    'YWx1ZRgCIAEoCVIFdmFsdWU6AjgBGjcKCURhcmtFbnRyeRIQCgNrZXkYASABKAlSA2tleRIUCg'
    'V2YWx1ZRgCIAEoCVIFdmFsdWU6AjgB');

@$core.Deprecated('Use settingsDescriptor instead')
const Settings$json = {
  '1': 'Settings',
  '2': [
    {
      '1': 'privacy',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.PrivacySettings',
      '10': 'privacy'
    },
    {
      '1': 'appearance',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.AppearanceSettings',
      '10': 'appearance'
    },
  ],
};

/// Descriptor for `Settings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List settingsDescriptor = $convert.base64Decode(
    'CghTZXR0aW5ncxI9Cgdwcml2YWN5GAEgASgLMiMudG9rdWx5LmlkZW50aXR5LnYxLlByaXZhY3'
    'lTZXR0aW5nc1IHcHJpdmFjeRJGCgphcHBlYXJhbmNlGAIgASgLMiYudG9rdWx5LmlkZW50aXR5'
    'LnYxLkFwcGVhcmFuY2VTZXR0aW5nc1IKYXBwZWFyYW5jZQ==');

@$core.Deprecated('Use getSettingsRequestDescriptor instead')
const GetSettingsRequest$json = {
  '1': 'GetSettingsRequest',
};

/// Descriptor for `GetSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSettingsRequestDescriptor =
    $convert.base64Decode('ChJHZXRTZXR0aW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use getSettingsResponseDescriptor instead')
const GetSettingsResponse$json = {
  '1': 'GetSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Settings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSettingsResponseDescriptor = $convert.base64Decode(
    'ChNHZXRTZXR0aW5nc1Jlc3BvbnNlEjgKCHNldHRpbmdzGAEgASgLMhwudG9rdWx5LmlkZW50aX'
    'R5LnYxLlNldHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use updateSettingsRequestDescriptor instead')
const UpdateSettingsRequest$json = {
  '1': 'UpdateSettingsRequest',
  '2': [
    {
      '1': 'privacy',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.PrivacySettings',
      '10': 'privacy'
    },
    {
      '1': 'appearance',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.AppearanceSettings',
      '10': 'appearance'
    },
  ],
};

/// Descriptor for `UpdateSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSettingsRequestDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVTZXR0aW5nc1JlcXVlc3QSPQoHcHJpdmFjeRgBIAEoCzIjLnRva3VseS5pZGVudG'
    'l0eS52MS5Qcml2YWN5U2V0dGluZ3NSB3ByaXZhY3kSRgoKYXBwZWFyYW5jZRgCIAEoCzImLnRv'
    'a3VseS5pZGVudGl0eS52MS5BcHBlYXJhbmNlU2V0dGluZ3NSCmFwcGVhcmFuY2U=');

@$core.Deprecated('Use updateSettingsResponseDescriptor instead')
const UpdateSettingsResponse$json = {
  '1': 'UpdateSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Settings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChZVcGRhdGVTZXR0aW5nc1Jlc3BvbnNlEjgKCHNldHRpbmdzGAEgASgLMhwudG9rdWx5LmlkZW'
        '50aXR5LnYxLlNldHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use setBirthdateRequestDescriptor instead')
const SetBirthdateRequest$json = {
  '1': 'SetBirthdateRequest',
  '2': [
    {'1': 'birthdate', '3': 1, '4': 1, '5': 9, '10': 'birthdate'},
  ],
};

/// Descriptor for `SetBirthdateRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBirthdateRequestDescriptor =
    $convert.base64Decode(
        'ChNTZXRCaXJ0aGRhdGVSZXF1ZXN0EhwKCWJpcnRoZGF0ZRgBIAEoCVIJYmlydGhkYXRl');

@$core.Deprecated('Use setBirthdateResponseDescriptor instead')
const SetBirthdateResponse$json = {
  '1': 'SetBirthdateResponse',
  '2': [
    {
      '1': 'me',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Me',
      '10': 'me'
    },
    {
      '1': 'settings',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Settings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `SetBirthdateResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBirthdateResponseDescriptor = $convert.base64Decode(
    'ChRTZXRCaXJ0aGRhdGVSZXNwb25zZRImCgJtZRgBIAEoCzIWLnRva3VseS5pZGVudGl0eS52MS'
    '5NZVICbWUSOAoIc2V0dGluZ3MYAiABKAsyHC50b2t1bHkuaWRlbnRpdHkudjEuU2V0dGluZ3NS'
    'CHNldHRpbmdz');

@$core.Deprecated('Use changePasswordRequestDescriptor instead')
const ChangePasswordRequest$json = {
  '1': 'ChangePasswordRequest',
  '2': [
    {'1': 'current_password', '3': 1, '4': 1, '5': 9, '10': 'currentPassword'},
    {'1': 'new_password', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'newPassword'},
  ],
};

/// Descriptor for `ChangePasswordRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List changePasswordRequestDescriptor = $convert.base64Decode(
    'ChVDaGFuZ2VQYXNzd29yZFJlcXVlc3QSKQoQY3VycmVudF9wYXNzd29yZBgBIAEoCVIPY3Vycm'
    'VudFBhc3N3b3JkEmoKDG5ld19wYXNzd29yZBgCIAEoCUJHukgHcgUQCBiAAoK1GBJQQVNTV09S'
    'RF9UT09fU0hPUlSKtRgjCg5zdHJpbmcubWF4X2xlbhIRUEFTU1dPUkRfVE9PX0xPTkdSC25ld1'
    'Bhc3N3b3Jk');

@$core.Deprecated('Use changePasswordResponseDescriptor instead')
const ChangePasswordResponse$json = {
  '1': 'ChangePasswordResponse',
};

/// Descriptor for `ChangePasswordResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List changePasswordResponseDescriptor =
    $convert.base64Decode('ChZDaGFuZ2VQYXNzd29yZFJlc3BvbnNl');

@$core.Deprecated('Use changeEmailRequestDescriptor instead')
const ChangeEmailRequest$json = {
  '1': 'ChangeEmailRequest',
  '2': [
    {'1': 'new_email', '3': 1, '4': 1, '5': 9, '10': 'newEmail'},
    {'1': 'current_password', '3': 2, '4': 1, '5': 9, '10': 'currentPassword'},
  ],
};

/// Descriptor for `ChangeEmailRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List changeEmailRequestDescriptor = $convert.base64Decode(
    'ChJDaGFuZ2VFbWFpbFJlcXVlc3QSGwoJbmV3X2VtYWlsGAEgASgJUghuZXdFbWFpbBIpChBjdX'
    'JyZW50X3Bhc3N3b3JkGAIgASgJUg9jdXJyZW50UGFzc3dvcmQ=');

@$core.Deprecated('Use changeEmailResponseDescriptor instead')
const ChangeEmailResponse$json = {
  '1': 'ChangeEmailResponse',
};

/// Descriptor for `ChangeEmailResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List changeEmailResponseDescriptor =
    $convert.base64Decode('ChNDaGFuZ2VFbWFpbFJlc3BvbnNl');

@$core.Deprecated('Use sessionDescriptor instead')
const Session$json = {
  '1': 'Session',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'client',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ClientInfo',
      '10': 'client'
    },
    {'1': 'ip', '3': 3, '4': 1, '5': 9, '10': 'ip'},
    {'1': 'location', '3': 4, '4': 1, '5': 9, '10': 'location'},
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'last_active_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastActiveAt'
    },
    {'1': 'current', '3': 7, '4': 1, '5': 8, '10': 'current'},
    {'1': 'added_by_switch', '3': 8, '4': 1, '5': 8, '10': 'addedBySwitch'},
    {'1': 'parked', '3': 9, '4': 1, '5': 8, '10': 'parked'},
    {
      '1': 'last_switched_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastSwitchedAt'
    },
  ],
};

/// Descriptor for `Session`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sessionDescriptor = $convert.base64Decode(
    'CgdTZXNzaW9uEg4KAmlkGAEgASgJUgJpZBI2CgZjbGllbnQYAiABKAsyHi50b2t1bHkuaWRlbn'
    'RpdHkudjEuQ2xpZW50SW5mb1IGY2xpZW50Eg4KAmlwGAMgASgJUgJpcBIaCghsb2NhdGlvbhgE'
    'IAEoCVIIbG9jYXRpb24SOQoKY3JlYXRlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW'
    '1lc3RhbXBSCWNyZWF0ZWRBdBJACg5sYXN0X2FjdGl2ZV9hdBgGIAEoCzIaLmdvb2dsZS5wcm90'
    'b2J1Zi5UaW1lc3RhbXBSDGxhc3RBY3RpdmVBdBIYCgdjdXJyZW50GAcgASgIUgdjdXJyZW50Ei'
    'YKD2FkZGVkX2J5X3N3aXRjaBgIIAEoCFINYWRkZWRCeVN3aXRjaBIWCgZwYXJrZWQYCSABKAhS'
    'BnBhcmtlZBJEChBsYXN0X3N3aXRjaGVkX2F0GAogASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbW'
    'VzdGFtcFIObGFzdFN3aXRjaGVkQXQ=');

@$core.Deprecated('Use listSessionsRequestDescriptor instead')
const ListSessionsRequest$json = {
  '1': 'ListSessionsRequest',
};

/// Descriptor for `ListSessionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSessionsRequestDescriptor =
    $convert.base64Decode('ChNMaXN0U2Vzc2lvbnNSZXF1ZXN0');

@$core.Deprecated('Use listSessionsResponseDescriptor instead')
const ListSessionsResponse$json = {
  '1': 'ListSessionsResponse',
  '2': [
    {
      '1': 'sessions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.Session',
      '10': 'sessions'
    },
  ],
};

/// Descriptor for `ListSessionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSessionsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0U2Vzc2lvbnNSZXNwb25zZRI3CghzZXNzaW9ucxgBIAMoCzIbLnRva3VseS5pZGVudG'
    'l0eS52MS5TZXNzaW9uUghzZXNzaW9ucw==');

@$core.Deprecated('Use revokeSessionRequestDescriptor instead')
const RevokeSessionRequest$json = {
  '1': 'RevokeSessionRequest',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
  ],
};

/// Descriptor for `RevokeSessionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeSessionRequestDescriptor = $convert.base64Decode(
    'ChRSZXZva2VTZXNzaW9uUmVxdWVzdBIdCgpzZXNzaW9uX2lkGAEgASgJUglzZXNzaW9uSWQ=');

@$core.Deprecated('Use revokeSessionResponseDescriptor instead')
const RevokeSessionResponse$json = {
  '1': 'RevokeSessionResponse',
};

/// Descriptor for `RevokeSessionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeSessionResponseDescriptor =
    $convert.base64Decode('ChVSZXZva2VTZXNzaW9uUmVzcG9uc2U=');

@$core.Deprecated('Use passkeyDescriptor instead')
const Passkey$json = {
  '1': 'Passkey',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'created_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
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

/// Descriptor for `Passkey`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List passkeyDescriptor = $convert.base64Decode(
    'CgdQYXNza2V5Eg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEjkKCmNyZWF0ZW'
    'RfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSPAoMbGFz'
    'dF91c2VkX2F0GAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKbGFzdFVzZWRBdA'
    '==');

@$core.Deprecated('Use listPasskeysRequestDescriptor instead')
const ListPasskeysRequest$json = {
  '1': 'ListPasskeysRequest',
};

/// Descriptor for `ListPasskeysRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPasskeysRequestDescriptor =
    $convert.base64Decode('ChNMaXN0UGFzc2tleXNSZXF1ZXN0');

@$core.Deprecated('Use listPasskeysResponseDescriptor instead')
const ListPasskeysResponse$json = {
  '1': 'ListPasskeysResponse',
  '2': [
    {
      '1': 'passkeys',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.Passkey',
      '10': 'passkeys'
    },
  ],
};

/// Descriptor for `ListPasskeysResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPasskeysResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0UGFzc2tleXNSZXNwb25zZRI3CghwYXNza2V5cxgBIAMoCzIbLnRva3VseS5pZGVudG'
    'l0eS52MS5QYXNza2V5UghwYXNza2V5cw==');

@$core.Deprecated('Use deletePasskeyRequestDescriptor instead')
const DeletePasskeyRequest$json = {
  '1': 'DeletePasskeyRequest',
  '2': [
    {'1': 'passkey_id', '3': 1, '4': 1, '5': 9, '10': 'passkeyId'},
  ],
};

/// Descriptor for `DeletePasskeyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePasskeyRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVQYXNza2V5UmVxdWVzdBIdCgpwYXNza2V5X2lkGAEgASgJUglwYXNza2V5SWQ=');

@$core.Deprecated('Use deletePasskeyResponseDescriptor instead')
const DeletePasskeyResponse$json = {
  '1': 'DeletePasskeyResponse',
};

/// Descriptor for `DeletePasskeyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePasskeyResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVQYXNza2V5UmVzcG9uc2U=');

@$core.Deprecated('Use beginTotpSetupRequestDescriptor instead')
const BeginTotpSetupRequest$json = {
  '1': 'BeginTotpSetupRequest',
};

/// Descriptor for `BeginTotpSetupRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List beginTotpSetupRequestDescriptor =
    $convert.base64Decode('ChVCZWdpblRvdHBTZXR1cFJlcXVlc3Q=');

@$core.Deprecated('Use beginTotpSetupResponseDescriptor instead')
const BeginTotpSetupResponse$json = {
  '1': 'BeginTotpSetupResponse',
  '2': [
    {'1': 'secret', '3': 1, '4': 1, '5': 9, '10': 'secret'},
    {'1': 'otpauth_url', '3': 2, '4': 1, '5': 9, '10': 'otpauthUrl'},
  ],
};

/// Descriptor for `BeginTotpSetupResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List beginTotpSetupResponseDescriptor =
    $convert.base64Decode(
        'ChZCZWdpblRvdHBTZXR1cFJlc3BvbnNlEhYKBnNlY3JldBgBIAEoCVIGc2VjcmV0Eh8KC290cG'
        'F1dGhfdXJsGAIgASgJUgpvdHBhdXRoVXJs');

@$core.Deprecated('Use enableTotpRequestDescriptor instead')
const EnableTotpRequest$json = {
  '1': 'EnableTotpRequest',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
    {'1': 'current_password', '3': 2, '4': 1, '5': 9, '10': 'currentPassword'},
  ],
};

/// Descriptor for `EnableTotpRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List enableTotpRequestDescriptor = $convert.base64Decode(
    'ChFFbmFibGVUb3RwUmVxdWVzdBISCgRjb2RlGAEgASgJUgRjb2RlEikKEGN1cnJlbnRfcGFzc3'
    'dvcmQYAiABKAlSD2N1cnJlbnRQYXNzd29yZA==');

@$core.Deprecated('Use enableTotpResponseDescriptor instead')
const EnableTotpResponse$json = {
  '1': 'EnableTotpResponse',
  '2': [
    {'1': 'recovery_codes', '3': 1, '4': 3, '5': 9, '10': 'recoveryCodes'},
  ],
};

/// Descriptor for `EnableTotpResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List enableTotpResponseDescriptor = $convert.base64Decode(
    'ChJFbmFibGVUb3RwUmVzcG9uc2USJQoOcmVjb3ZlcnlfY29kZXMYASADKAlSDXJlY292ZXJ5Q2'
    '9kZXM=');

@$core.Deprecated('Use disableTotpRequestDescriptor instead')
const DisableTotpRequest$json = {
  '1': 'DisableTotpRequest',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
  ],
};

/// Descriptor for `DisableTotpRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List disableTotpRequestDescriptor = $convert
    .base64Decode('ChJEaXNhYmxlVG90cFJlcXVlc3QSEgoEY29kZRgBIAEoCVIEY29kZQ==');

@$core.Deprecated('Use disableTotpResponseDescriptor instead')
const DisableTotpResponse$json = {
  '1': 'DisableTotpResponse',
};

/// Descriptor for `DisableTotpResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List disableTotpResponseDescriptor =
    $convert.base64Decode('ChNEaXNhYmxlVG90cFJlc3BvbnNl');

@$core.Deprecated('Use securityEventDescriptor instead')
const SecurityEvent$json = {
  '1': 'SecurityEvent',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'type', '3': 2, '4': 1, '5': 9, '10': 'type'},
    {'1': 'ip', '3': 3, '4': 1, '5': 9, '10': 'ip'},
    {'1': 'device_name', '3': 4, '4': 1, '5': 9, '10': 'deviceName'},
    {'1': 'location', '3': 5, '4': 1, '5': 9, '10': 'location'},
    {
      '1': 'created_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `SecurityEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List securityEventDescriptor = $convert.base64Decode(
    'Cg1TZWN1cml0eUV2ZW50Eg4KAmlkGAEgASgJUgJpZBISCgR0eXBlGAIgASgJUgR0eXBlEg4KAm'
    'lwGAMgASgJUgJpcBIfCgtkZXZpY2VfbmFtZRgEIAEoCVIKZGV2aWNlTmFtZRIaCghsb2NhdGlv'
    'bhgFIAEoCVIIbG9jYXRpb24SOQoKY3JlYXRlZF9hdBgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi'
    '5UaW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use listSecurityEventsRequestDescriptor instead')
const ListSecurityEventsRequest$json = {
  '1': 'ListSecurityEventsRequest',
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

/// Descriptor for `ListSecurityEventsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSecurityEventsRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0U2VjdXJpdHlFdmVudHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listSecurityEventsResponseDescriptor instead')
const ListSecurityEventsResponse$json = {
  '1': 'ListSecurityEventsResponse',
  '2': [
    {
      '1': 'events',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.SecurityEvent',
      '10': 'events'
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

/// Descriptor for `ListSecurityEventsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSecurityEventsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0U2VjdXJpdHlFdmVudHNSZXNwb25zZRI5CgZldmVudHMYASADKAsyIS50b2t1bHkuaW'
        'RlbnRpdHkudjEuU2VjdXJpdHlFdmVudFIGZXZlbnRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHku'
        'Y29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use requestAccountDeletionRequestDescriptor instead')
const RequestAccountDeletionRequest$json = {
  '1': 'RequestAccountDeletionRequest',
  '2': [
    {'1': 'current_password', '3': 1, '4': 1, '5': 9, '10': 'currentPassword'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `RequestAccountDeletionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestAccountDeletionRequestDescriptor =
    $convert.base64Decode(
        'Ch1SZXF1ZXN0QWNjb3VudERlbGV0aW9uUmVxdWVzdBIpChBjdXJyZW50X3Bhc3N3b3JkGAEgAS'
        'gJUg9jdXJyZW50UGFzc3dvcmQSFgoGcmVhc29uGAIgASgJUgZyZWFzb24=');

@$core.Deprecated('Use requestAccountDeletionResponseDescriptor instead')
const RequestAccountDeletionResponse$json = {
  '1': 'RequestAccountDeletionResponse',
  '2': [
    {
      '1': 'deletion_scheduled_at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'deletionScheduledAt'
    },
  ],
};

/// Descriptor for `RequestAccountDeletionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestAccountDeletionResponseDescriptor =
    $convert.base64Decode(
        'Ch5SZXF1ZXN0QWNjb3VudERlbGV0aW9uUmVzcG9uc2USTgoVZGVsZXRpb25fc2NoZWR1bGVkX2'
        'F0GAEgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFITZGVsZXRpb25TY2hlZHVsZWRB'
        'dA==');

@$core.Deprecated('Use cancelAccountDeletionRequestDescriptor instead')
const CancelAccountDeletionRequest$json = {
  '1': 'CancelAccountDeletionRequest',
};

/// Descriptor for `CancelAccountDeletionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelAccountDeletionRequestDescriptor =
    $convert.base64Decode('ChxDYW5jZWxBY2NvdW50RGVsZXRpb25SZXF1ZXN0');

@$core.Deprecated('Use cancelAccountDeletionResponseDescriptor instead')
const CancelAccountDeletionResponse$json = {
  '1': 'CancelAccountDeletionResponse',
};

/// Descriptor for `CancelAccountDeletionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelAccountDeletionResponseDescriptor =
    $convert.base64Decode('Ch1DYW5jZWxBY2NvdW50RGVsZXRpb25SZXNwb25zZQ==');

@$core.Deprecated('Use requestDataExportRequestDescriptor instead')
const RequestDataExportRequest$json = {
  '1': 'RequestDataExportRequest',
};

/// Descriptor for `RequestDataExportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestDataExportRequestDescriptor =
    $convert.base64Decode('ChhSZXF1ZXN0RGF0YUV4cG9ydFJlcXVlc3Q=');

@$core.Deprecated('Use requestDataExportResponseDescriptor instead')
const RequestDataExportResponse$json = {
  '1': 'RequestDataExportResponse',
  '2': [
    {'1': 'export_id', '3': 1, '4': 1, '5': 9, '10': 'exportId'},
  ],
};

/// Descriptor for `RequestDataExportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestDataExportResponseDescriptor =
    $convert.base64Decode(
        'ChlSZXF1ZXN0RGF0YUV4cG9ydFJlc3BvbnNlEhsKCWV4cG9ydF9pZBgBIAEoCVIIZXhwb3J0SW'
        'Q=');

@$core.Deprecated('Use connectionDescriptor instead')
const Connection$json = {
  '1': 'Connection',
  '2': [
    {'1': 'provider', '3': 1, '4': 1, '5': 9, '10': 'provider'},
    {'1': 'account_name', '3': 2, '4': 1, '5': 9, '10': 'accountName'},
    {
      '1': 'connected_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'connectedAt'
    },
  ],
};

/// Descriptor for `Connection`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List connectionDescriptor = $convert.base64Decode(
    'CgpDb25uZWN0aW9uEhoKCHByb3ZpZGVyGAEgASgJUghwcm92aWRlchIhCgxhY2NvdW50X25hbW'
    'UYAiABKAlSC2FjY291bnROYW1lEj0KDGNvbm5lY3RlZF9hdBgDIAEoCzIaLmdvb2dsZS5wcm90'
    'b2J1Zi5UaW1lc3RhbXBSC2Nvbm5lY3RlZEF0');

@$core.Deprecated('Use listConnectionsRequestDescriptor instead')
const ListConnectionsRequest$json = {
  '1': 'ListConnectionsRequest',
};

/// Descriptor for `ListConnectionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listConnectionsRequestDescriptor =
    $convert.base64Decode('ChZMaXN0Q29ubmVjdGlvbnNSZXF1ZXN0');

@$core.Deprecated('Use listConnectionsResponseDescriptor instead')
const ListConnectionsResponse$json = {
  '1': 'ListConnectionsResponse',
  '2': [
    {
      '1': 'connections',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.Connection',
      '10': 'connections'
    },
    {
      '1': 'available_providers',
      '3': 2,
      '4': 3,
      '5': 9,
      '10': 'availableProviders'
    },
  ],
};

/// Descriptor for `ListConnectionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listConnectionsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0Q29ubmVjdGlvbnNSZXNwb25zZRJACgtjb25uZWN0aW9ucxgBIAMoCzIeLnRva3VseS'
    '5pZGVudGl0eS52MS5Db25uZWN0aW9uUgtjb25uZWN0aW9ucxIvChNhdmFpbGFibGVfcHJvdmlk'
    'ZXJzGAIgAygJUhJhdmFpbGFibGVQcm92aWRlcnM=');

@$core.Deprecated('Use beginConnectionRequestDescriptor instead')
const BeginConnectionRequest$json = {
  '1': 'BeginConnectionRequest',
  '2': [
    {'1': 'provider', '3': 1, '4': 1, '5': 9, '10': 'provider'},
    {'1': 'redirect_uri', '3': 2, '4': 1, '5': 9, '10': 'redirectUri'},
  ],
};

/// Descriptor for `BeginConnectionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List beginConnectionRequestDescriptor =
    $convert.base64Decode(
        'ChZCZWdpbkNvbm5lY3Rpb25SZXF1ZXN0EhoKCHByb3ZpZGVyGAEgASgJUghwcm92aWRlchIhCg'
        'xyZWRpcmVjdF91cmkYAiABKAlSC3JlZGlyZWN0VXJp');

@$core.Deprecated('Use beginConnectionResponseDescriptor instead')
const BeginConnectionResponse$json = {
  '1': 'BeginConnectionResponse',
  '2': [
    {
      '1': 'authorization_url',
      '3': 1,
      '4': 1,
      '5': 9,
      '10': 'authorizationUrl'
    },
    {'1': 'state', '3': 2, '4': 1, '5': 9, '10': 'state'},
  ],
};

/// Descriptor for `BeginConnectionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List beginConnectionResponseDescriptor =
    $convert.base64Decode(
        'ChdCZWdpbkNvbm5lY3Rpb25SZXNwb25zZRIrChFhdXRob3JpemF0aW9uX3VybBgBIAEoCVIQYX'
        'V0aG9yaXphdGlvblVybBIUCgVzdGF0ZRgCIAEoCVIFc3RhdGU=');

@$core.Deprecated('Use finishConnectionRequestDescriptor instead')
const FinishConnectionRequest$json = {
  '1': 'FinishConnectionRequest',
  '2': [
    {'1': 'provider', '3': 1, '4': 1, '5': 9, '10': 'provider'},
    {'1': 'code', '3': 2, '4': 1, '5': 9, '10': 'code'},
    {'1': 'state', '3': 3, '4': 1, '5': 9, '10': 'state'},
  ],
};

/// Descriptor for `FinishConnectionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List finishConnectionRequestDescriptor =
    $convert.base64Decode(
        'ChdGaW5pc2hDb25uZWN0aW9uUmVxdWVzdBIaCghwcm92aWRlchgBIAEoCVIIcHJvdmlkZXISEg'
        'oEY29kZRgCIAEoCVIEY29kZRIUCgVzdGF0ZRgDIAEoCVIFc3RhdGU=');

@$core.Deprecated('Use finishConnectionResponseDescriptor instead')
const FinishConnectionResponse$json = {
  '1': 'FinishConnectionResponse',
  '2': [
    {
      '1': 'connection',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Connection',
      '10': 'connection'
    },
  ],
};

/// Descriptor for `FinishConnectionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List finishConnectionResponseDescriptor =
    $convert.base64Decode(
        'ChhGaW5pc2hDb25uZWN0aW9uUmVzcG9uc2USPgoKY29ubmVjdGlvbhgBIAEoCzIeLnRva3VseS'
        '5pZGVudGl0eS52MS5Db25uZWN0aW9uUgpjb25uZWN0aW9u');

@$core.Deprecated('Use deleteConnectionRequestDescriptor instead')
const DeleteConnectionRequest$json = {
  '1': 'DeleteConnectionRequest',
  '2': [
    {'1': 'provider', '3': 1, '4': 1, '5': 9, '10': 'provider'},
  ],
};

/// Descriptor for `DeleteConnectionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteConnectionRequestDescriptor =
    $convert.base64Decode(
        'ChdEZWxldGVDb25uZWN0aW9uUmVxdWVzdBIaCghwcm92aWRlchgBIAEoCVIIcHJvdmlkZXI=');

@$core.Deprecated('Use deleteConnectionResponseDescriptor instead')
const DeleteConnectionResponse$json = {
  '1': 'DeleteConnectionResponse',
};

/// Descriptor for `DeleteConnectionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteConnectionResponseDescriptor =
    $convert.base64Decode('ChhEZWxldGVDb25uZWN0aW9uUmVzcG9uc2U=');

@$core.Deprecated('Use updateProfileExtrasRequestDescriptor instead')
const UpdateProfileExtrasRequest$json = {
  '1': 'UpdateProfileExtrasRequest',
  '2': [
    {'1': 'mbti', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'mbti', '17': true},
    {
      '1': 'blood_type',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.BloodType',
      '9': 1,
      '10': 'bloodType',
      '17': true
    },
    {
      '1': 'pronouns',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'pronouns',
      '17': true
    },
    {
      '1': 'long_bio',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'longBio',
      '17': true
    },
    {
      '1': 'theme',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileTheme',
      '10': 'theme'
    },
    {
      '1': 'visibility',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileFieldVisibility',
      '10': 'visibility'
    },
    {
      '1': 'oshi',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.OshiList',
      '10': 'oshi'
    },
    {
      '1': 'tags',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileTagList',
      '10': 'tags'
    },
    {
      '1': 'links',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileLinkList',
      '10': 'links'
    },
    {
      '1': 'qa_cards',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileQaCardList',
      '10': 'qaCards'
    },
  ],
  '8': [
    {'1': '_mbti'},
    {'1': '_blood_type'},
    {'1': '_pronouns'},
    {'1': '_long_bio'},
  ],
};

/// Descriptor for `UpdateProfileExtrasRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateProfileExtrasRequestDescriptor = $convert.base64Decode(
    'ChpVcGRhdGVQcm9maWxlRXh0cmFzUmVxdWVzdBIXCgRtYnRpGAEgASgJSABSBG1idGmIAQESQQ'
    'oKYmxvb2RfdHlwZRgCIAEoDjIdLnRva3VseS5pZGVudGl0eS52MS5CbG9vZFR5cGVIAVIJYmxv'
    'b2RUeXBliAEBEh8KCHByb25vdW5zGAMgASgJSAJSCHByb25vdW5ziAEBEh4KCGxvbmdfYmlvGA'
    'QgASgJSANSB2xvbmdCaW+IAQESNgoFdGhlbWUYBSABKAsyIC50b2t1bHkuaWRlbnRpdHkudjEu'
    'UHJvZmlsZVRoZW1lUgV0aGVtZRJKCgp2aXNpYmlsaXR5GAYgASgLMioudG9rdWx5LmlkZW50aX'
    'R5LnYxLlByb2ZpbGVGaWVsZFZpc2liaWxpdHlSCnZpc2liaWxpdHkSMAoEb3NoaRgHIAEoCzIc'
    'LnRva3VseS5pZGVudGl0eS52MS5Pc2hpTGlzdFIEb3NoaRI2CgR0YWdzGAggASgLMiIudG9rdW'
    'x5LmlkZW50aXR5LnYxLlByb2ZpbGVUYWdMaXN0UgR0YWdzEjkKBWxpbmtzGAkgASgLMiMudG9r'
    'dWx5LmlkZW50aXR5LnYxLlByb2ZpbGVMaW5rTGlzdFIFbGlua3MSQAoIcWFfY2FyZHMYCiABKA'
    'syJS50b2t1bHkuaWRlbnRpdHkudjEuUHJvZmlsZVFhQ2FyZExpc3RSB3FhQ2FyZHNCBwoFX21i'
    'dGlCDQoLX2Jsb29kX3R5cGVCCwoJX3Byb25vdW5zQgsKCV9sb25nX2Jpbw==');

@$core.Deprecated('Use oshiListDescriptor instead')
const OshiList$json = {
  '1': 'OshiList',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.OshiInput',
      '8': {},
      '10': 'items'
    },
  ],
};

/// Descriptor for `OshiList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List oshiListDescriptor = $convert.base64Decode(
    'CghPc2hpTGlzdBJOCgVpdGVtcxgBIAMoCzIdLnRva3VseS5pZGVudGl0eS52MS5Pc2hpSW5wdX'
    'RCGbpIBZIBAhAKgrUYDVRPT19NQU5ZX09TSElSBWl0ZW1z');

@$core.Deprecated('Use oshiInputDescriptor instead')
const OshiInput$json = {
  '1': 'OshiInput',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'image_asset_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'imageAssetId',
      '17': true
    },
    {'1': 'url', '3': 4, '4': 1, '5': 9, '10': 'url'},
    {'1': 'emoji', '3': 5, '4': 1, '5': 9, '10': 'emoji'},
  ],
  '8': [
    {'1': '_image_asset_id'},
  ],
};

/// Descriptor for `OshiInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List oshiInputDescriptor = $convert.base64Decode(
    'CglPc2hpSW5wdXQSDgoCaWQYASABKAlSAmlkEhIKBG5hbWUYAiABKAlSBG5hbWUSKQoOaW1hZ2'
    'VfYXNzZXRfaWQYAyABKAlIAFIMaW1hZ2VBc3NldElkiAEBEhAKA3VybBgEIAEoCVIDdXJsEhQK'
    'BWVtb2ppGAUgASgJUgVlbW9qaUIRCg9faW1hZ2VfYXNzZXRfaWQ=');

@$core.Deprecated('Use profileTagListDescriptor instead')
const ProfileTagList$json = {
  '1': 'ProfileTagList',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileTag',
      '8': {},
      '10': 'items'
    },
  ],
};

/// Descriptor for `ProfileTagList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileTagListDescriptor = $convert.base64Decode(
    'Cg5Qcm9maWxlVGFnTGlzdBJPCgVpdGVtcxgBIAMoCzIeLnRva3VseS5pZGVudGl0eS52MS5Qcm'
    '9maWxlVGFnQhm6SAWSAQIQHoK1GA1UT09fTUFOWV9UQUdTUgVpdGVtcw==');

@$core.Deprecated('Use profileLinkListDescriptor instead')
const ProfileLinkList$json = {
  '1': 'ProfileLinkList',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileLinkInput',
      '8': {},
      '10': 'items'
    },
  ],
};

/// Descriptor for `ProfileLinkList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileLinkListDescriptor = $convert.base64Decode(
    'Cg9Qcm9maWxlTGlua0xpc3QSVgoFaXRlbXMYASADKAsyJC50b2t1bHkuaWRlbnRpdHkudjEuUH'
    'JvZmlsZUxpbmtJbnB1dEIaukgFkgECEAiCtRgOVE9PX01BTllfTElOS1NSBWl0ZW1z');

@$core.Deprecated('Use profileLinkInputDescriptor instead')
const ProfileLinkInput$json = {
  '1': 'ProfileLinkInput',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
  ],
};

/// Descriptor for `ProfileLinkInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileLinkInputDescriptor = $convert.base64Decode(
    'ChBQcm9maWxlTGlua0lucHV0EhQKBXRpdGxlGAEgASgJUgV0aXRsZRIQCgN1cmwYAiABKAlSA3'
    'VybA==');

@$core.Deprecated('Use profileQaCardListDescriptor instead')
const ProfileQaCardList$json = {
  '1': 'ProfileQaCardList',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileQaCardInput',
      '8': {},
      '10': 'items'
    },
  ],
};

/// Descriptor for `ProfileQaCardList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileQaCardListDescriptor = $convert.base64Decode(
    'ChFQcm9maWxlUWFDYXJkTGlzdBJYCgVpdGVtcxgBIAMoCzImLnRva3VseS5pZGVudGl0eS52MS'
    '5Qcm9maWxlUWFDYXJkSW5wdXRCGrpIBZIBAhAegrUYDlRPT19NQU5ZX0NBUkRTUgVpdGVtcw==');

@$core.Deprecated('Use profileQaCardInputDescriptor instead')
const ProfileQaCardInput$json = {
  '1': 'ProfileQaCardInput',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'prompt_id', '3': 2, '4': 1, '5': 9, '10': 'promptId'},
    {'1': 'question', '3': 3, '4': 1, '5': 9, '10': 'question'},
    {'1': 'answer', '3': 4, '4': 1, '5': 9, '10': 'answer'},
    {'1': 'hidden', '3': 6, '4': 1, '5': 8, '10': 'hidden'},
    {
      '1': 'audience',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.AudienceRef',
      '10': 'audience'
    },
  ],
  '9': [
    {'1': 5, '2': 6},
  ],
  '10': ['visibility'],
};

/// Descriptor for `ProfileQaCardInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileQaCardInputDescriptor = $convert.base64Decode(
    'ChJQcm9maWxlUWFDYXJkSW5wdXQSDgoCaWQYASABKAlSAmlkEhsKCXByb21wdF9pZBgCIAEoCV'
    'IIcHJvbXB0SWQSGgoIcXVlc3Rpb24YAyABKAlSCHF1ZXN0aW9uEhYKBmFuc3dlchgEIAEoCVIG'
    'YW5zd2VyEhYKBmhpZGRlbhgGIAEoCFIGaGlkZGVuEjkKCGF1ZGllbmNlGAcgASgLMh0udG9rdW'
    'x5LmNvbW1vbi52MS5BdWRpZW5jZVJlZlIIYXVkaWVuY2VKBAgFEAZSCnZpc2liaWxpdHk=');

@$core.Deprecated('Use updateProfileExtrasResponseDescriptor instead')
const UpdateProfileExtrasResponse$json = {
  '1': 'UpdateProfileExtrasResponse',
  '2': [
    {
      '1': 'extras',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileExtras',
      '10': 'extras'
    },
  ],
};

/// Descriptor for `UpdateProfileExtrasResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateProfileExtrasResponseDescriptor =
    $convert.base64Decode(
        'ChtVcGRhdGVQcm9maWxlRXh0cmFzUmVzcG9uc2USOQoGZXh0cmFzGAEgASgLMiEudG9rdWx5Lm'
        'lkZW50aXR5LnYxLlByb2ZpbGVFeHRyYXNSBmV4dHJhcw==');

@$core.Deprecated('Use pinSongRequestDescriptor instead')
const PinSongRequest$json = {
  '1': 'PinSongRequest',
  '2': [
    {'1': 'track', '3': 1, '4': 1, '5': 9, '10': 'track'},
    {'1': 'clear', '3': 2, '4': 1, '5': 8, '10': 'clear'},
  ],
};

/// Descriptor for `PinSongRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinSongRequestDescriptor = $convert.base64Decode(
    'Cg5QaW5Tb25nUmVxdWVzdBIUCgV0cmFjaxgBIAEoCVIFdHJhY2sSFAoFY2xlYXIYAiABKAhSBW'
    'NsZWFy');

@$core.Deprecated('Use pinSongResponseDescriptor instead')
const PinSongResponse$json = {
  '1': 'PinSongResponse',
  '2': [
    {
      '1': 'song',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.PinnedSong',
      '10': 'song'
    },
  ],
};

/// Descriptor for `PinSongResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinSongResponseDescriptor = $convert.base64Decode(
    'Cg9QaW5Tb25nUmVzcG9uc2USMgoEc29uZxgBIAEoCzIeLnRva3VseS5pZGVudGl0eS52MS5QaW'
    '5uZWRTb25nUgRzb25n');

@$core.Deprecated('Use recheckProfileLinksRequestDescriptor instead')
const RecheckProfileLinksRequest$json = {
  '1': 'RecheckProfileLinksRequest',
};

/// Descriptor for `RecheckProfileLinksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recheckProfileLinksRequestDescriptor =
    $convert.base64Decode('ChpSZWNoZWNrUHJvZmlsZUxpbmtzUmVxdWVzdA==');

@$core.Deprecated('Use recheckProfileLinksResponseDescriptor instead')
const RecheckProfileLinksResponse$json = {
  '1': 'RecheckProfileLinksResponse',
};

/// Descriptor for `RecheckProfileLinksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recheckProfileLinksResponseDescriptor =
    $convert.base64Decode('ChtSZWNoZWNrUHJvZmlsZUxpbmtzUmVzcG9uc2U=');

@$core.Deprecated('Use profileDescriptor instead')
const Profile$json = {
  '1': 'Profile',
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
    {
      '1': 'banner',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'banner'
    },
    {
      '1': 'joined_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
    {
      '1': 'status',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Status',
      '10': 'status'
    },
    {
      '1': 'relationship',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Relationship',
      '10': 'relationship'
    },
    {
      '1': 'stats',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileStats',
      '10': 'stats'
    },
    {
      '1': 'now_playing',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.NowPlaying',
      '10': 'nowPlaying'
    },
    {
      '1': 'distance_meters',
      '3': 9,
      '4': 1,
      '5': 1,
      '9': 0,
      '10': 'distanceMeters',
      '17': true
    },
    {
      '1': 'mutual_friends',
      '3': 10,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'mutualFriends'
    },
    {
      '1': 'mutual_friend_count',
      '3': 11,
      '4': 1,
      '5': 5,
      '10': 'mutualFriendCount'
    },
    {
      '1': 'friends_since',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'friendsSince'
    },
    {'1': 'best_friend', '3': 13, '4': 1, '5': 8, '10': 'bestFriend'},
    {'1': 'school_name', '3': 14, '4': 1, '5': 9, '10': 'schoolName'},
    {
      '1': 'cards',
      '3': 15,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileCard',
      '10': 'cards'
    },
    {
      '1': 'extras',
      '3': 16,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileExtras',
      '10': 'extras'
    },
    {'1': 'bot', '3': 17, '4': 1, '5': 8, '10': 'bot'},
    {
      '1': 'bot_owner',
      '3': 18,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'botOwner'
    },
    {
      '1': 'birthday',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.BirthdayView',
      '10': 'birthday'
    },
  ],
  '8': [
    {'1': '_distance_meters'},
  ],
};

/// Descriptor for `Profile`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileDescriptor = $convert.base64Decode(
    'CgdQcm9maWxlEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ug'
    'R1c2VyEhAKA2JpbxgCIAEoCVIDYmlvEi8KBmJhbm5lchgDIAEoCzIXLnRva3VseS5jb21tb24u'
    'djEuSW1hZ2VSBmJhbm5lchI3Cglqb2luZWRfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVG'
    'ltZXN0YW1wUghqb2luZWRBdBIyCgZzdGF0dXMYBSABKAsyGi50b2t1bHkuaWRlbnRpdHkudjEu'
    'U3RhdHVzUgZzdGF0dXMSRAoMcmVsYXRpb25zaGlwGAYgASgOMiAudG9rdWx5LmlkZW50aXR5Ln'
    'YxLlJlbGF0aW9uc2hpcFIMcmVsYXRpb25zaGlwEjYKBXN0YXRzGAcgASgLMiAudG9rdWx5Lmlk'
    'ZW50aXR5LnYxLlByb2ZpbGVTdGF0c1IFc3RhdHMSPwoLbm93X3BsYXlpbmcYCCABKAsyHi50b2'
    't1bHkuaWRlbnRpdHkudjEuTm93UGxheWluZ1IKbm93UGxheWluZxIsCg9kaXN0YW5jZV9tZXRl'
    'cnMYCSABKAFIAFIOZGlzdGFuY2VNZXRlcnOIAQESRAoObXV0dWFsX2ZyaWVuZHMYCiADKAsyHS'
    '50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ug1tdXR1YWxGcmllbmRzEi4KE211dHVhbF9m'
    'cmllbmRfY291bnQYCyABKAVSEW11dHVhbEZyaWVuZENvdW50Ej8KDWZyaWVuZHNfc2luY2UYDC'
    'ABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgxmcmllbmRzU2luY2USHwoLYmVzdF9m'
    'cmllbmQYDSABKAhSCmJlc3RGcmllbmQSHwoLc2Nob29sX25hbWUYDiABKAlSCnNjaG9vbE5hbW'
    'USNQoFY2FyZHMYDyADKAsyHy50b2t1bHkuaWRlbnRpdHkudjEuUHJvZmlsZUNhcmRSBWNhcmRz'
    'EjkKBmV4dHJhcxgQIAEoCzIhLnRva3VseS5pZGVudGl0eS52MS5Qcm9maWxlRXh0cmFzUgZleH'
    'RyYXMSEAoDYm90GBEgASgIUgNib3QSOgoJYm90X293bmVyGBIgASgLMh0udG9rdWx5LmNvbW1v'
    'bi52MS5Vc2VyU3VtbWFyeVIIYm90T3duZXISPAoIYmlydGhkYXkYEyABKAsyIC50b2t1bHkuaW'
    'RlbnRpdHkudjEuQmlydGhkYXlWaWV3UghiaXJ0aGRheUISChBfZGlzdGFuY2VfbWV0ZXJz');

@$core.Deprecated('Use birthdayViewDescriptor instead')
const BirthdayView$json = {
  '1': 'BirthdayView',
  '2': [
    {'1': 'month', '3': 1, '4': 1, '5': 5, '10': 'month'},
    {'1': 'day', '3': 2, '4': 1, '5': 5, '10': 'day'},
    {'1': 'year', '3': 3, '4': 1, '5': 5, '10': 'year'},
  ],
};

/// Descriptor for `BirthdayView`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List birthdayViewDescriptor = $convert.base64Decode(
    'CgxCaXJ0aGRheVZpZXcSFAoFbW9udGgYASABKAVSBW1vbnRoEhAKA2RheRgCIAEoBVIDZGF5Eh'
    'IKBHllYXIYAyABKAVSBHllYXI=');

@$core.Deprecated('Use profileExtrasDescriptor instead')
const ProfileExtras$json = {
  '1': 'ProfileExtras',
  '2': [
    {'1': 'mbti', '3': 1, '4': 1, '5': 9, '10': 'mbti'},
    {
      '1': 'blood_type',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.BloodType',
      '10': 'bloodType'
    },
    {'1': 'pronouns', '3': 3, '4': 1, '5': 9, '10': 'pronouns'},
    {
      '1': 'zodiac',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Zodiac',
      '10': 'zodiac'
    },
    {
      '1': 'oshi',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.Oshi',
      '10': 'oshi'
    },
    {
      '1': 'tags',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileTag',
      '10': 'tags'
    },
    {
      '1': 'links',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileLink',
      '10': 'links'
    },
    {'1': 'long_bio', '3': 8, '4': 1, '5': 9, '10': 'longBio'},
    {
      '1': 'theme',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileTheme',
      '10': 'theme'
    },
    {
      '1': 'pinned_song',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.PinnedSong',
      '10': 'pinnedSong'
    },
    {
      '1': 'qa_cards',
      '3': 11,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileQaCard',
      '10': 'qaCards'
    },
    {
      '1': 'visibility',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileFieldVisibility',
      '10': 'visibility'
    },
  ],
};

/// Descriptor for `ProfileExtras`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileExtrasDescriptor = $convert.base64Decode(
    'Cg1Qcm9maWxlRXh0cmFzEhIKBG1idGkYASABKAlSBG1idGkSPAoKYmxvb2RfdHlwZRgCIAEoDj'
    'IdLnRva3VseS5pZGVudGl0eS52MS5CbG9vZFR5cGVSCWJsb29kVHlwZRIaCghwcm9ub3VucxgD'
    'IAEoCVIIcHJvbm91bnMSMgoGem9kaWFjGAQgASgOMhoudG9rdWx5LmlkZW50aXR5LnYxLlpvZG'
    'lhY1IGem9kaWFjEiwKBG9zaGkYBSADKAsyGC50b2t1bHkuaWRlbnRpdHkudjEuT3NoaVIEb3No'
    'aRIyCgR0YWdzGAYgAygLMh4udG9rdWx5LmlkZW50aXR5LnYxLlByb2ZpbGVUYWdSBHRhZ3MSNQ'
    'oFbGlua3MYByADKAsyHy50b2t1bHkuaWRlbnRpdHkudjEuUHJvZmlsZUxpbmtSBWxpbmtzEhkK'
    'CGxvbmdfYmlvGAggASgJUgdsb25nQmlvEjYKBXRoZW1lGAkgASgLMiAudG9rdWx5LmlkZW50aX'
    'R5LnYxLlByb2ZpbGVUaGVtZVIFdGhlbWUSPwoLcGlubmVkX3NvbmcYCiABKAsyHi50b2t1bHku'
    'aWRlbnRpdHkudjEuUGlubmVkU29uZ1IKcGlubmVkU29uZxI8CghxYV9jYXJkcxgLIAMoCzIhLn'
    'Rva3VseS5pZGVudGl0eS52MS5Qcm9maWxlUWFDYXJkUgdxYUNhcmRzEkoKCnZpc2liaWxpdHkY'
    'DCABKAsyKi50b2t1bHkuaWRlbnRpdHkudjEuUHJvZmlsZUZpZWxkVmlzaWJpbGl0eVIKdmlzaW'
    'JpbGl0eQ==');

@$core.Deprecated('Use profileFieldVisibilityDescriptor instead')
const ProfileFieldVisibility$json = {
  '1': 'ProfileFieldVisibility',
  '2': [
    {
      '1': 'mbti',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'mbti'
    },
    {
      '1': 'blood_type',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'bloodType'
    },
    {
      '1': 'pronouns',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'pronouns'
    },
    {
      '1': 'zodiac',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'zodiac'
    },
    {
      '1': 'oshi',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'oshi'
    },
    {
      '1': 'tags',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'tags'
    },
    {
      '1': 'links',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'links'
    },
    {
      '1': 'long_bio',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'longBio'
    },
    {
      '1': 'pinned_song',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'pinnedSong'
    },
  ],
};

/// Descriptor for `ProfileFieldVisibility`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileFieldVisibilityDescriptor = $convert.base64Decode(
    'ChZQcm9maWxlRmllbGRWaXNpYmlsaXR5EjAKBG1idGkYASABKA4yHC50b2t1bHkuY29tbW9uLn'
    'YxLlZpc2liaWxpdHlSBG1idGkSOwoKYmxvb2RfdHlwZRgCIAEoDjIcLnRva3VseS5jb21tb24u'
    'djEuVmlzaWJpbGl0eVIJYmxvb2RUeXBlEjgKCHByb25vdW5zGAMgASgOMhwudG9rdWx5LmNvbW'
    '1vbi52MS5WaXNpYmlsaXR5Ughwcm9ub3VucxI0CgZ6b2RpYWMYBCABKA4yHC50b2t1bHkuY29t'
    'bW9uLnYxLlZpc2liaWxpdHlSBnpvZGlhYxIwCgRvc2hpGAUgASgOMhwudG9rdWx5LmNvbW1vbi'
    '52MS5WaXNpYmlsaXR5UgRvc2hpEjAKBHRhZ3MYBiABKA4yHC50b2t1bHkuY29tbW9uLnYxLlZp'
    'c2liaWxpdHlSBHRhZ3MSMgoFbGlua3MYByABKA4yHC50b2t1bHkuY29tbW9uLnYxLlZpc2liaW'
    'xpdHlSBWxpbmtzEjcKCGxvbmdfYmlvGAggASgOMhwudG9rdWx5LmNvbW1vbi52MS5WaXNpYmls'
    'aXR5Ugdsb25nQmlvEj0KC3Bpbm5lZF9zb25nGAkgASgOMhwudG9rdWx5LmNvbW1vbi52MS5WaX'
    'NpYmlsaXR5UgpwaW5uZWRTb25n');

@$core.Deprecated('Use oshiDescriptor instead')
const Oshi$json = {
  '1': 'Oshi',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'image',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'url', '3': 4, '4': 1, '5': 9, '10': 'url'},
    {'1': 'emoji', '3': 5, '4': 1, '5': 9, '10': 'emoji'},
  ],
};

/// Descriptor for `Oshi`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List oshiDescriptor = $convert.base64Decode(
    'CgRPc2hpEg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEi0KBWltYWdlGAMgAS'
    'gLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIFaW1hZ2USEAoDdXJsGAQgASgJUgN1cmwSFAoF'
    'ZW1vamkYBSABKAlSBWVtb2pp');

@$core.Deprecated('Use profileTagDescriptor instead')
const ProfileTag$json = {
  '1': 'ProfileTag',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.ProfileTagCategory',
      '10': 'category'
    },
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
  ],
};

/// Descriptor for `ProfileTag`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileTagDescriptor = $convert.base64Decode(
    'CgpQcm9maWxlVGFnEkIKCGNhdGVnb3J5GAEgASgOMiYudG9rdWx5LmlkZW50aXR5LnYxLlByb2'
    'ZpbGVUYWdDYXRlZ29yeVIIY2F0ZWdvcnkSEgoEbmFtZRgCIAEoCVIEbmFtZQ==');

@$core.Deprecated('Use profileLinkDescriptor instead')
const ProfileLink$json = {
  '1': 'ProfileLink',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'url', '3': 3, '4': 1, '5': 9, '10': 'url'},
    {'1': 'verified', '3': 4, '4': 1, '5': 8, '10': 'verified'},
    {
      '1': 'verified_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'verifiedAt'
    },
  ],
};

/// Descriptor for `ProfileLink`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileLinkDescriptor = $convert.base64Decode(
    'CgtQcm9maWxlTGluaxIOCgJpZBgBIAEoCVICaWQSFAoFdGl0bGUYAiABKAlSBXRpdGxlEhAKA3'
    'VybBgDIAEoCVIDdXJsEhoKCHZlcmlmaWVkGAQgASgIUgh2ZXJpZmllZBI7Cgt2ZXJpZmllZF9h'
    'dBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCnZlcmlmaWVkQXQ=');

@$core.Deprecated('Use profileThemeDescriptor instead')
const ProfileTheme$json = {
  '1': 'ProfileTheme',
  '2': [
    {'1': 'color', '3': 1, '4': 1, '5': 9, '10': 'color'},
    {
      '1': 'style',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.ProfileThemeStyle',
      '8': {},
      '10': 'style'
    },
  ],
};

/// Descriptor for `ProfileTheme`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileThemeDescriptor = $convert.base64Decode(
    'CgxQcm9maWxlVGhlbWUSFAoFY29sb3IYASABKAlSBWNvbG9yElYKBXN0eWxlGAIgASgOMiUudG'
    '9rdWx5LmlkZW50aXR5LnYxLlByb2ZpbGVUaGVtZVN0eWxlQhm6SAWCAQIQAYK1GA1USEVNRV9J'
    'TlZBTElEUgVzdHlsZQ==');

@$core.Deprecated('Use pinnedSongDescriptor instead')
const PinnedSong$json = {
  '1': 'PinnedSong',
  '2': [
    {'1': 'provider', '3': 1, '4': 1, '5': 9, '10': 'provider'},
    {'1': 'track_id', '3': 2, '4': 1, '5': 9, '10': 'trackId'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'artist', '3': 4, '4': 1, '5': 9, '10': 'artist'},
    {'1': 'album', '3': 5, '4': 1, '5': 9, '10': 'album'},
    {'1': 'artwork_url', '3': 6, '4': 1, '5': 9, '10': 'artworkUrl'},
    {'1': 'track_url', '3': 7, '4': 1, '5': 9, '10': 'trackUrl'},
    {
      '1': 'pinned_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'pinnedAt'
    },
  ],
};

/// Descriptor for `PinnedSong`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinnedSongDescriptor = $convert.base64Decode(
    'CgpQaW5uZWRTb25nEhoKCHByb3ZpZGVyGAEgASgJUghwcm92aWRlchIZCgh0cmFja19pZBgCIA'
    'EoCVIHdHJhY2tJZBIUCgV0aXRsZRgDIAEoCVIFdGl0bGUSFgoGYXJ0aXN0GAQgASgJUgZhcnRp'
    'c3QSFAoFYWxidW0YBSABKAlSBWFsYnVtEh8KC2FydHdvcmtfdXJsGAYgASgJUgphcnR3b3JrVX'
    'JsEhsKCXRyYWNrX3VybBgHIAEoCVIIdHJhY2tVcmwSNwoJcGlubmVkX2F0GAggASgLMhouZ29v'
    'Z2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIcGlubmVkQXQ=');

@$core.Deprecated('Use profileQaCardDescriptor instead')
const ProfileQaCard$json = {
  '1': 'ProfileQaCard',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'prompt_id', '3': 2, '4': 1, '5': 9, '10': 'promptId'},
    {
      '1': 'question',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'question'
    },
    {'1': 'answer', '3': 4, '4': 1, '5': 9, '10': 'answer'},
    {'1': 'hidden', '3': 6, '4': 1, '5': 8, '10': 'hidden'},
    {
      '1': 'audience',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.AudienceRef',
      '10': 'audience'
    },
  ],
  '9': [
    {'1': 5, '2': 6},
  ],
  '10': ['visibility'],
};

/// Descriptor for `ProfileQaCard`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileQaCardDescriptor = $convert.base64Decode(
    'Cg1Qcm9maWxlUWFDYXJkEg4KAmlkGAEgASgJUgJpZBIbCglwcm9tcHRfaWQYAiABKAlSCHByb2'
    '1wdElkEjsKCHF1ZXN0aW9uGAMgASgLMh8udG9rdWx5LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0'
    'UghxdWVzdGlvbhIWCgZhbnN3ZXIYBCABKAlSBmFuc3dlchIWCgZoaWRkZW4YBiABKAhSBmhpZG'
    'RlbhI5CghhdWRpZW5jZRgHIAEoCzIdLnRva3VseS5jb21tb24udjEuQXVkaWVuY2VSZWZSCGF1'
    'ZGllbmNlSgQIBRAGUgp2aXNpYmlsaXR5');

@$core.Deprecated('Use profilePromptDescriptor instead')
const ProfilePrompt$json = {
  '1': 'ProfilePrompt',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'question',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'question'
    },
    {'1': 'group', '3': 3, '4': 1, '5': 9, '10': 'group'},
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
  ],
};

/// Descriptor for `ProfilePrompt`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profilePromptDescriptor = $convert.base64Decode(
    'Cg1Qcm9maWxlUHJvbXB0Eg4KAmlkGAEgASgJUgJpZBI7CghxdWVzdGlvbhgCIAEoCzIfLnRva3'
    'VseS5jb21tb24udjEuTG9jYWxpemVkVGV4dFIIcXVlc3Rpb24SFAoFZ3JvdXAYAyABKAlSBWdy'
    'b3VwEhQKBWVtb2ppGAQgASgJUgVlbW9qaQ==');

@$core.Deprecated('Use profileCardDescriptor instead')
const ProfileCard$json = {
  '1': 'ProfileCard',
  '2': [
    {'1': 'kind', '3': 1, '4': 1, '5': 9, '10': 'kind'},
    {
      '1': 'title',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'title'
    },
    {
      '1': 'text',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'text'
    },
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'image',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'path', '3': 6, '4': 1, '5': 9, '10': 'path'},
    {
      '1': 'data',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileCard.DataEntry',
      '10': 'data'
    },
    {'1': 'order', '3': 8, '4': 1, '5': 5, '10': 'order'},
  ],
  '3': [ProfileCard_DataEntry$json],
};

@$core.Deprecated('Use profileCardDescriptor instead')
const ProfileCard_DataEntry$json = {
  '1': 'DataEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 2, '4': 1, '5': 9, '10': 'value'},
  ],
  '7': {'7': true},
};

/// Descriptor for `ProfileCard`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileCardDescriptor = $convert.base64Decode(
    'CgtQcm9maWxlQ2FyZBISCgRraW5kGAEgASgJUgRraW5kEjUKBXRpdGxlGAIgASgLMh8udG9rdW'
    'x5LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0UgV0aXRsZRIzCgR0ZXh0GAMgASgLMh8udG9rdWx5'
    'LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0UgR0ZXh0EhQKBWVtb2ppGAQgASgJUgVlbW9qaRItCg'
    'VpbWFnZRgFIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBWltYWdlEhIKBHBhdGgYBiAB'
    'KAlSBHBhdGgSPQoEZGF0YRgHIAMoCzIpLnRva3VseS5pZGVudGl0eS52MS5Qcm9maWxlQ2FyZC'
    '5EYXRhRW50cnlSBGRhdGESFAoFb3JkZXIYCCABKAVSBW9yZGVyGjcKCURhdGFFbnRyeRIQCgNr'
    'ZXkYASABKAlSA2tleRIUCgV2YWx1ZRgCIAEoCVIFdmFsdWU6AjgB');

@$core.Deprecated('Use profileStatsDescriptor instead')
const ProfileStats$json = {
  '1': 'ProfileStats',
  '2': [
    {'1': 'friend_count', '3': 1, '4': 1, '5': 5, '10': 'friendCount'},
    {'1': 'intro_count', '3': 2, '4': 1, '5': 5, '10': 'introCount'},
    {
      '1': 'profile_view_count',
      '3': 3,
      '4': 1,
      '5': 3,
      '10': 'profileViewCount'
    },
    {'1': 'note_count', '3': 4, '4': 1, '5': 5, '10': 'noteCount'},
    {'1': 'bump_count', '3': 5, '4': 1, '5': 5, '10': 'bumpCount'},
    {'1': 'explored_percent', '3': 6, '4': 1, '5': 1, '10': 'exploredPercent'},
    {
      '1': 'visited_country_count',
      '3': 7,
      '4': 1,
      '5': 5,
      '10': 'visitedCountryCount'
    },
    {'1': 'stamp_pack_count', '3': 8, '4': 1, '5': 5, '10': 'stampPackCount'},
    {'1': 'days_since_joined', '3': 9, '4': 1, '5': 5, '10': 'daysSinceJoined'},
    {'1': 'follower_count', '3': 10, '4': 1, '5': 5, '10': 'followerCount'},
    {'1': 'following_count', '3': 11, '4': 1, '5': 5, '10': 'followingCount'},
  ],
};

/// Descriptor for `ProfileStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileStatsDescriptor = $convert.base64Decode(
    'CgxQcm9maWxlU3RhdHMSIQoMZnJpZW5kX2NvdW50GAEgASgFUgtmcmllbmRDb3VudBIfCgtpbn'
    'Ryb19jb3VudBgCIAEoBVIKaW50cm9Db3VudBIsChJwcm9maWxlX3ZpZXdfY291bnQYAyABKANS'
    'EHByb2ZpbGVWaWV3Q291bnQSHQoKbm90ZV9jb3VudBgEIAEoBVIJbm90ZUNvdW50Eh0KCmJ1bX'
    'BfY291bnQYBSABKAVSCWJ1bXBDb3VudBIpChBleHBsb3JlZF9wZXJjZW50GAYgASgBUg9leHBs'
    'b3JlZFBlcmNlbnQSMgoVdmlzaXRlZF9jb3VudHJ5X2NvdW50GAcgASgFUhN2aXNpdGVkQ291bn'
    'RyeUNvdW50EigKEHN0YW1wX3BhY2tfY291bnQYCCABKAVSDnN0YW1wUGFja0NvdW50EioKEWRh'
    'eXNfc2luY2Vfam9pbmVkGAkgASgFUg9kYXlzU2luY2VKb2luZWQSJQoOZm9sbG93ZXJfY291bn'
    'QYCiABKAVSDWZvbGxvd2VyQ291bnQSJwoPZm9sbG93aW5nX2NvdW50GAsgASgFUg5mb2xsb3dp'
    'bmdDb3VudA==');

@$core.Deprecated('Use nowPlayingDescriptor instead')
const NowPlaying$json = {
  '1': 'NowPlaying',
  '2': [
    {'1': 'provider', '3': 1, '4': 1, '5': 9, '10': 'provider'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'artist', '3': 3, '4': 1, '5': 9, '10': 'artist'},
    {'1': 'album', '3': 4, '4': 1, '5': 9, '10': 'album'},
    {'1': 'artwork_url', '3': 5, '4': 1, '5': 9, '10': 'artworkUrl'},
    {'1': 'track_url', '3': 6, '4': 1, '5': 9, '10': 'trackUrl'},
    {'1': 'duration_ms', '3': 7, '4': 1, '5': 5, '10': 'durationMs'},
    {'1': 'progress_ms', '3': 8, '4': 1, '5': 5, '10': 'progressMs'},
    {'1': 'playing', '3': 9, '4': 1, '5': 8, '10': 'playing'},
    {
      '1': 'updated_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `NowPlaying`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List nowPlayingDescriptor = $convert.base64Decode(
    'CgpOb3dQbGF5aW5nEhoKCHByb3ZpZGVyGAEgASgJUghwcm92aWRlchIUCgV0aXRsZRgCIAEoCV'
    'IFdGl0bGUSFgoGYXJ0aXN0GAMgASgJUgZhcnRpc3QSFAoFYWxidW0YBCABKAlSBWFsYnVtEh8K'
    'C2FydHdvcmtfdXJsGAUgASgJUgphcnR3b3JrVXJsEhsKCXRyYWNrX3VybBgGIAEoCVIIdHJhY2'
    'tVcmwSHwoLZHVyYXRpb25fbXMYByABKAVSCmR1cmF0aW9uTXMSHwoLcHJvZ3Jlc3NfbXMYCCAB'
    'KAVSCnByb2dyZXNzTXMSGAoHcGxheWluZxgJIAEoCFIHcGxheWluZxI5Cgp1cGRhdGVkX2F0GA'
    'ogASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJdXBkYXRlZEF0');

@$core.Deprecated('Use getProfileRequestDescriptor instead')
const GetProfileRequest$json = {
  '1': 'GetProfileRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'userId'},
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'handle'},
  ],
  '8': [
    {'1': 'by'},
  ],
  '9': [
    {'1': 3, '2': 4},
  ],
  '10': ['as_moderator'],
};

/// Descriptor for `GetProfileRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProfileRequestDescriptor = $convert.base64Decode(
    'ChFHZXRQcm9maWxlUmVxdWVzdBIZCgd1c2VyX2lkGAEgASgJSABSBnVzZXJJZBIYCgZoYW5kbG'
    'UYAiABKAlIAFIGaGFuZGxlQgQKAmJ5SgQIAxAEUgxhc19tb2RlcmF0b3I=');

@$core.Deprecated('Use getProfileResponseDescriptor instead')
const GetProfileResponse$json = {
  '1': 'GetProfileResponse',
  '2': [
    {
      '1': 'profile',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Profile',
      '10': 'profile'
    },
  ],
};

/// Descriptor for `GetProfileResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProfileResponseDescriptor = $convert.base64Decode(
    'ChJHZXRQcm9maWxlUmVzcG9uc2USNQoHcHJvZmlsZRgBIAEoCzIbLnRva3VseS5pZGVudGl0eS'
    '52MS5Qcm9maWxlUgdwcm9maWxl');

@$core.Deprecated('Use batchGetUsersRequestDescriptor instead')
const BatchGetUsersRequest$json = {
  '1': 'BatchGetUsersRequest',
  '2': [
    {'1': 'user_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `BatchGetUsersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetUsersRequestDescriptor = $convert.base64Decode(
    'ChRCYXRjaEdldFVzZXJzUmVxdWVzdBJYCgh1c2VyX2lkcxgBIAMoCUI9ukgNkgEKEMgBIgVyA7'
    'ABAYK1GAxUT09fTUFOWV9JRFOKtRgZCgtzdHJpbmcudXVpZBIKSU5WQUxJRF9JRFIHdXNlcklk'
    'cw==');

@$core.Deprecated('Use batchGetUsersResponseDescriptor instead')
const BatchGetUsersResponse$json = {
  '1': 'BatchGetUsersResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'users'
    },
  ],
};

/// Descriptor for `BatchGetUsersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetUsersResponseDescriptor = $convert.base64Decode(
    'ChVCYXRjaEdldFVzZXJzUmVzcG9uc2USMwoFdXNlcnMYASADKAsyHS50b2t1bHkuY29tbW9uLn'
    'YxLlVzZXJTdW1tYXJ5UgV1c2Vycw==');

@$core.Deprecated('Use searchUsersRequestDescriptor instead')
const SearchUsersRequest$json = {
  '1': 'SearchUsersRequest',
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

/// Descriptor for `SearchUsersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchUsersRequestDescriptor = $convert.base64Decode(
    'ChJTZWFyY2hVc2Vyc1JlcXVlc3QSFAoFcXVlcnkYASABKAlSBXF1ZXJ5EjEKBHBhZ2UYAiABKA'
    'syHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use searchUsersResponseDescriptor instead')
const SearchUsersResponse$json = {
  '1': 'SearchUsersResponse',
  '2': [
    {
      '1': 'results',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.UserSearchResult',
      '10': 'results'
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

/// Descriptor for `SearchUsersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchUsersResponseDescriptor = $convert.base64Decode(
    'ChNTZWFyY2hVc2Vyc1Jlc3BvbnNlEj4KB3Jlc3VsdHMYASADKAsyJC50b2t1bHkuaWRlbnRpdH'
    'kudjEuVXNlclNlYXJjaFJlc3VsdFIHcmVzdWx0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNv'
    'bW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use userSearchResultDescriptor instead')
const UserSearchResult$json = {
  '1': 'UserSearchResult',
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
      '1': 'relationship',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.Relationship',
      '10': 'relationship'
    },
    {
      '1': 'mutual_friend_count',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'mutualFriendCount'
    },
    {'1': 'bot', '3': 4, '4': 1, '5': 8, '10': 'bot'},
  ],
};

/// Descriptor for `UserSearchResult`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List userSearchResultDescriptor = $convert.base64Decode(
    'ChBVc2VyU2VhcmNoUmVzdWx0EjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZX'
    'JTdW1tYXJ5UgR1c2VyEkQKDHJlbGF0aW9uc2hpcBgCIAEoDjIgLnRva3VseS5pZGVudGl0eS52'
    'MS5SZWxhdGlvbnNoaXBSDHJlbGF0aW9uc2hpcBIuChNtdXR1YWxfZnJpZW5kX2NvdW50GAMgAS'
    'gFUhFtdXR1YWxGcmllbmRDb3VudBIQCgNib3QYBCABKAhSA2JvdA==');

@$core.Deprecated('Use recordProfileViewRequestDescriptor instead')
const RecordProfileViewRequest$json = {
  '1': 'RecordProfileViewRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RecordProfileViewRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordProfileViewRequestDescriptor =
    $convert.base64Decode(
        'ChhSZWNvcmRQcm9maWxlVmlld1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklk');

@$core.Deprecated('Use recordProfileViewResponseDescriptor instead')
const RecordProfileViewResponse$json = {
  '1': 'RecordProfileViewResponse',
};

/// Descriptor for `RecordProfileViewResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordProfileViewResponseDescriptor =
    $convert.base64Decode('ChlSZWNvcmRQcm9maWxlVmlld1Jlc3BvbnNl');

@$core.Deprecated('Use getProfileViewsRequestDescriptor instead')
const GetProfileViewsRequest$json = {
  '1': 'GetProfileViewsRequest',
};

/// Descriptor for `GetProfileViewsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProfileViewsRequestDescriptor =
    $convert.base64Decode('ChZHZXRQcm9maWxlVmlld3NSZXF1ZXN0');

@$core.Deprecated('Use getProfileViewsResponseDescriptor instead')
const GetProfileViewsResponse$json = {
  '1': 'GetProfileViewsResponse',
  '2': [
    {'1': 'total', '3': 1, '4': 1, '5': 3, '10': 'total'},
    {'1': 'last_24h', '3': 2, '4': 1, '5': 5, '10': 'last24h'},
    {
      '1': 'viewers',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileViewer',
      '10': 'viewers'
    },
  ],
};

/// Descriptor for `GetProfileViewsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getProfileViewsResponseDescriptor = $convert.base64Decode(
    'ChdHZXRQcm9maWxlVmlld3NSZXNwb25zZRIUCgV0b3RhbBgBIAEoA1IFdG90YWwSGQoIbGFzdF'
    '8yNGgYAiABKAVSB2xhc3QyNGgSOwoHdmlld2VycxgDIAMoCzIhLnRva3VseS5pZGVudGl0eS52'
    'MS5Qcm9maWxlVmlld2VyUgd2aWV3ZXJz');

@$core.Deprecated('Use profileViewerDescriptor instead')
const ProfileViewer$json = {
  '1': 'ProfileViewer',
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
      '1': 'viewed_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'viewedAt'
    },
  ],
};

/// Descriptor for `ProfileViewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List profileViewerDescriptor = $convert.base64Decode(
    'Cg1Qcm9maWxlVmlld2VyEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW'
    '1tYXJ5UgR1c2VyEjcKCXZpZXdlZF9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCHZpZXdlZEF0');

@$core.Deprecated('Use listProfilePromptsRequestDescriptor instead')
const ListProfilePromptsRequest$json = {
  '1': 'ListProfilePromptsRequest',
};

/// Descriptor for `ListProfilePromptsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listProfilePromptsRequestDescriptor =
    $convert.base64Decode('ChlMaXN0UHJvZmlsZVByb21wdHNSZXF1ZXN0');

@$core.Deprecated('Use listProfilePromptsResponseDescriptor instead')
const ListProfilePromptsResponse$json = {
  '1': 'ListProfilePromptsResponse',
  '2': [
    {
      '1': 'prompts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfilePrompt',
      '10': 'prompts'
    },
  ],
};

/// Descriptor for `ListProfilePromptsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listProfilePromptsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0UHJvZmlsZVByb21wdHNSZXNwb25zZRI7Cgdwcm9tcHRzGAEgAygLMiEudG9rdWx5Lm'
        'lkZW50aXR5LnYxLlByb2ZpbGVQcm9tcHRSB3Byb21wdHM=');

@$core.Deprecated('Use suggestProfileTagsRequestDescriptor instead')
const SuggestProfileTagsRequest$json = {
  '1': 'SuggestProfileTagsRequest',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.identity.v1.ProfileTagCategory',
      '10': 'category'
    },
    {'1': 'query', '3': 2, '4': 1, '5': 9, '10': 'query'},
  ],
};

/// Descriptor for `SuggestProfileTagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestProfileTagsRequestDescriptor = $convert.base64Decode(
    'ChlTdWdnZXN0UHJvZmlsZVRhZ3NSZXF1ZXN0EkIKCGNhdGVnb3J5GAEgASgOMiYudG9rdWx5Lm'
    'lkZW50aXR5LnYxLlByb2ZpbGVUYWdDYXRlZ29yeVIIY2F0ZWdvcnkSFAoFcXVlcnkYAiABKAlS'
    'BXF1ZXJ5');

@$core.Deprecated('Use suggestProfileTagsResponseDescriptor instead')
const SuggestProfileTagsResponse$json = {
  '1': 'SuggestProfileTagsResponse',
  '2': [
    {
      '1': 'suggestions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.identity.v1.TagSuggestion',
      '10': 'suggestions'
    },
  ],
};

/// Descriptor for `SuggestProfileTagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestProfileTagsResponseDescriptor =
    $convert.base64Decode(
        'ChpTdWdnZXN0UHJvZmlsZVRhZ3NSZXNwb25zZRJDCgtzdWdnZXN0aW9ucxgBIAMoCzIhLnRva3'
        'VseS5pZGVudGl0eS52MS5UYWdTdWdnZXN0aW9uUgtzdWdnZXN0aW9ucw==');

@$core.Deprecated('Use tagSuggestionDescriptor instead')
const TagSuggestion$json = {
  '1': 'TagSuggestion',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'count', '3': 2, '4': 1, '5': 5, '10': 'count'},
  ],
};

/// Descriptor for `TagSuggestion`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List tagSuggestionDescriptor = $convert.base64Decode(
    'Cg1UYWdTdWdnZXN0aW9uEhIKBG5hbWUYASABKAlSBG5hbWUSFAoFY291bnQYAiABKAVSBWNvdW'
    '50');

const $core.Map<$core.String, $core.dynamic> AuthServiceBase$json = {
  '1': 'AuthService',
  '2': [
    {
      '1': 'SignUp',
      '2': '.tokuly.identity.v1.SignUpRequest',
      '3': '.tokuly.identity.v1.AuthResponse'
    },
    {
      '1': 'SignIn',
      '2': '.tokuly.identity.v1.SignInRequest',
      '3': '.tokuly.identity.v1.AuthResponse'
    },
    {
      '1': 'RefreshToken',
      '2': '.tokuly.identity.v1.RefreshTokenRequest',
      '3': '.tokuly.identity.v1.AuthResponse'
    },
    {
      '1': 'SignOut',
      '2': '.tokuly.identity.v1.SignOutRequest',
      '3': '.tokuly.identity.v1.SignOutResponse'
    },
    {
      '1': 'CheckHandle',
      '2': '.tokuly.identity.v1.CheckHandleRequest',
      '3': '.tokuly.identity.v1.CheckHandleResponse'
    },
    {
      '1': 'GetAuthCapabilities',
      '2': '.tokuly.identity.v1.GetAuthCapabilitiesRequest',
      '3': '.tokuly.identity.v1.GetAuthCapabilitiesResponse'
    },
    {
      '1': 'BeginPasskeyRegistration',
      '2': '.tokuly.identity.v1.BeginPasskeyRegistrationRequest',
      '3': '.tokuly.identity.v1.BeginPasskeyRegistrationResponse'
    },
    {
      '1': 'FinishPasskeyRegistration',
      '2': '.tokuly.identity.v1.FinishPasskeyRegistrationRequest',
      '3': '.tokuly.identity.v1.FinishPasskeyRegistrationResponse'
    },
    {
      '1': 'BeginPasskeySignIn',
      '2': '.tokuly.identity.v1.BeginPasskeySignInRequest',
      '3': '.tokuly.identity.v1.BeginPasskeySignInResponse'
    },
    {
      '1': 'FinishPasskeySignIn',
      '2': '.tokuly.identity.v1.FinishPasskeySignInRequest',
      '3': '.tokuly.identity.v1.AuthResponse'
    },
    {
      '1': 'RequestEmailVerification',
      '2': '.tokuly.identity.v1.RequestEmailVerificationRequest',
      '3': '.tokuly.identity.v1.RequestEmailVerificationResponse'
    },
    {
      '1': 'VerifyEmail',
      '2': '.tokuly.identity.v1.VerifyEmailRequest',
      '3': '.tokuly.identity.v1.VerifyEmailResponse'
    },
    {
      '1': 'RequestPasswordReset',
      '2': '.tokuly.identity.v1.RequestPasswordResetRequest',
      '3': '.tokuly.identity.v1.RequestPasswordResetResponse'
    },
    {
      '1': 'ResetPassword',
      '2': '.tokuly.identity.v1.ResetPasswordRequest',
      '3': '.tokuly.identity.v1.ResetPasswordResponse'
    },
    {
      '1': 'StartDeviceLogin',
      '2': '.tokuly.identity.v1.StartDeviceLoginRequest',
      '3': '.tokuly.identity.v1.StartDeviceLoginResponse'
    },
    {
      '1': 'PollDeviceLogin',
      '2': '.tokuly.identity.v1.PollDeviceLoginRequest',
      '3': '.tokuly.identity.v1.PollDeviceLoginResponse'
    },
    {
      '1': 'GetDeviceLogin',
      '2': '.tokuly.identity.v1.GetDeviceLoginRequest',
      '3': '.tokuly.identity.v1.GetDeviceLoginResponse'
    },
    {
      '1': 'ApproveDeviceLogin',
      '2': '.tokuly.identity.v1.ApproveDeviceLoginRequest',
      '3': '.tokuly.identity.v1.ApproveDeviceLoginResponse'
    },
    {
      '1': 'ListDeviceAccounts',
      '2': '.tokuly.identity.v1.ListDeviceAccountsRequest',
      '3': '.tokuly.identity.v1.ListDeviceAccountsResponse'
    },
    {
      '1': 'SwitchAccount',
      '2': '.tokuly.identity.v1.SwitchAccountRequest',
      '3': '.tokuly.identity.v1.AuthResponse'
    },
    {
      '1': 'RemoveDeviceAccount',
      '2': '.tokuly.identity.v1.RemoveDeviceAccountRequest',
      '3': '.tokuly.identity.v1.RemoveDeviceAccountResponse'
    },
    {
      '1': 'CreateWebHandoff',
      '2': '.tokuly.identity.v1.CreateWebHandoffRequest',
      '3': '.tokuly.identity.v1.CreateWebHandoffResponse'
    },
  ],
};

@$core.Deprecated('Use authServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AuthServiceBase$messageJson = {
  '.tokuly.identity.v1.SignUpRequest': SignUpRequest$json,
  '.tokuly.identity.v1.ClientInfo': ClientInfo$json,
  '.tokuly.identity.v1.AuthResponse': AuthResponse$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.identity.v1.Me': Me$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.identity.v1.Status': Status$json,
  '.tokuly.identity.v1.Me.FeaturesEntry': Me_FeaturesEntry$json,
  '.tokuly.identity.v1.ProfileExtras': ProfileExtras$json,
  '.tokuly.identity.v1.Oshi': Oshi$json,
  '.tokuly.identity.v1.ProfileTag': ProfileTag$json,
  '.tokuly.identity.v1.ProfileLink': ProfileLink$json,
  '.tokuly.identity.v1.ProfileTheme': ProfileTheme$json,
  '.tokuly.identity.v1.PinnedSong': PinnedSong$json,
  '.tokuly.identity.v1.ProfileQaCard': ProfileQaCard$json,
  '.tokuly.common.v1.LocalizedText': $1.LocalizedText$json,
  '.tokuly.common.v1.AudienceRef': $1.AudienceRef$json,
  '.tokuly.identity.v1.ProfileFieldVisibility': ProfileFieldVisibility$json,
  '.tokuly.identity.v1.SignInRequest': SignInRequest$json,
  '.tokuly.identity.v1.RefreshTokenRequest': RefreshTokenRequest$json,
  '.tokuly.identity.v1.SignOutRequest': SignOutRequest$json,
  '.tokuly.identity.v1.SignOutResponse': SignOutResponse$json,
  '.tokuly.identity.v1.CheckHandleRequest': CheckHandleRequest$json,
  '.tokuly.identity.v1.CheckHandleResponse': CheckHandleResponse$json,
  '.tokuly.identity.v1.GetAuthCapabilitiesRequest':
      GetAuthCapabilitiesRequest$json,
  '.tokuly.identity.v1.GetAuthCapabilitiesResponse':
      GetAuthCapabilitiesResponse$json,
  '.tokuly.identity.v1.AuthCapabilities': AuthCapabilities$json,
  '.tokuly.identity.v1.BeginPasskeyRegistrationRequest':
      BeginPasskeyRegistrationRequest$json,
  '.tokuly.identity.v1.BeginPasskeyRegistrationResponse':
      BeginPasskeyRegistrationResponse$json,
  '.tokuly.identity.v1.FinishPasskeyRegistrationRequest':
      FinishPasskeyRegistrationRequest$json,
  '.tokuly.identity.v1.FinishPasskeyRegistrationResponse':
      FinishPasskeyRegistrationResponse$json,
  '.tokuly.identity.v1.Passkey': Passkey$json,
  '.tokuly.identity.v1.BeginPasskeySignInRequest':
      BeginPasskeySignInRequest$json,
  '.tokuly.identity.v1.BeginPasskeySignInResponse':
      BeginPasskeySignInResponse$json,
  '.tokuly.identity.v1.FinishPasskeySignInRequest':
      FinishPasskeySignInRequest$json,
  '.tokuly.identity.v1.RequestEmailVerificationRequest':
      RequestEmailVerificationRequest$json,
  '.tokuly.identity.v1.RequestEmailVerificationResponse':
      RequestEmailVerificationResponse$json,
  '.tokuly.identity.v1.VerifyEmailRequest': VerifyEmailRequest$json,
  '.tokuly.identity.v1.VerifyEmailResponse': VerifyEmailResponse$json,
  '.tokuly.identity.v1.RequestPasswordResetRequest':
      RequestPasswordResetRequest$json,
  '.tokuly.identity.v1.RequestPasswordResetResponse':
      RequestPasswordResetResponse$json,
  '.tokuly.identity.v1.ResetPasswordRequest': ResetPasswordRequest$json,
  '.tokuly.identity.v1.ResetPasswordResponse': ResetPasswordResponse$json,
  '.tokuly.identity.v1.StartDeviceLoginRequest': StartDeviceLoginRequest$json,
  '.tokuly.identity.v1.StartDeviceLoginResponse': StartDeviceLoginResponse$json,
  '.tokuly.identity.v1.PollDeviceLoginRequest': PollDeviceLoginRequest$json,
  '.tokuly.identity.v1.PollDeviceLoginResponse': PollDeviceLoginResponse$json,
  '.tokuly.identity.v1.GetDeviceLoginRequest': GetDeviceLoginRequest$json,
  '.tokuly.identity.v1.GetDeviceLoginResponse': GetDeviceLoginResponse$json,
  '.tokuly.identity.v1.ApproveDeviceLoginRequest':
      ApproveDeviceLoginRequest$json,
  '.tokuly.identity.v1.ApproveDeviceLoginResponse':
      ApproveDeviceLoginResponse$json,
  '.tokuly.identity.v1.ListDeviceAccountsRequest':
      ListDeviceAccountsRequest$json,
  '.tokuly.identity.v1.ListDeviceAccountsResponse':
      ListDeviceAccountsResponse$json,
  '.tokuly.identity.v1.DeviceAccount': DeviceAccount$json,
  '.tokuly.identity.v1.SwitchAccountRequest': SwitchAccountRequest$json,
  '.tokuly.identity.v1.RemoveDeviceAccountRequest':
      RemoveDeviceAccountRequest$json,
  '.tokuly.identity.v1.RemoveDeviceAccountResponse':
      RemoveDeviceAccountResponse$json,
  '.tokuly.identity.v1.CreateWebHandoffRequest': CreateWebHandoffRequest$json,
  '.tokuly.identity.v1.CreateWebHandoffResponse': CreateWebHandoffResponse$json,
};

/// Descriptor for `AuthService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List authServiceDescriptor = $convert.base64Decode(
    'CgtBdXRoU2VydmljZRJNCgZTaWduVXASIS50b2t1bHkuaWRlbnRpdHkudjEuU2lnblVwUmVxdW'
    'VzdBogLnRva3VseS5pZGVudGl0eS52MS5BdXRoUmVzcG9uc2USTQoGU2lnbkluEiEudG9rdWx5'
    'LmlkZW50aXR5LnYxLlNpZ25JblJlcXVlc3QaIC50b2t1bHkuaWRlbnRpdHkudjEuQXV0aFJlc3'
    'BvbnNlElkKDFJlZnJlc2hUb2tlbhInLnRva3VseS5pZGVudGl0eS52MS5SZWZyZXNoVG9rZW5S'
    'ZXF1ZXN0GiAudG9rdWx5LmlkZW50aXR5LnYxLkF1dGhSZXNwb25zZRJSCgdTaWduT3V0EiIudG'
    '9rdWx5LmlkZW50aXR5LnYxLlNpZ25PdXRSZXF1ZXN0GiMudG9rdWx5LmlkZW50aXR5LnYxLlNp'
    'Z25PdXRSZXNwb25zZRJeCgtDaGVja0hhbmRsZRImLnRva3VseS5pZGVudGl0eS52MS5DaGVja0'
    'hhbmRsZVJlcXVlc3QaJy50b2t1bHkuaWRlbnRpdHkudjEuQ2hlY2tIYW5kbGVSZXNwb25zZRJ2'
    'ChNHZXRBdXRoQ2FwYWJpbGl0aWVzEi4udG9rdWx5LmlkZW50aXR5LnYxLkdldEF1dGhDYXBhYm'
    'lsaXRpZXNSZXF1ZXN0Gi8udG9rdWx5LmlkZW50aXR5LnYxLkdldEF1dGhDYXBhYmlsaXRpZXNS'
    'ZXNwb25zZRKFAQoYQmVnaW5QYXNza2V5UmVnaXN0cmF0aW9uEjMudG9rdWx5LmlkZW50aXR5Ln'
    'YxLkJlZ2luUGFzc2tleVJlZ2lzdHJhdGlvblJlcXVlc3QaNC50b2t1bHkuaWRlbnRpdHkudjEu'
    'QmVnaW5QYXNza2V5UmVnaXN0cmF0aW9uUmVzcG9uc2USiAEKGUZpbmlzaFBhc3NrZXlSZWdpc3'
    'RyYXRpb24SNC50b2t1bHkuaWRlbnRpdHkudjEuRmluaXNoUGFzc2tleVJlZ2lzdHJhdGlvblJl'
    'cXVlc3QaNS50b2t1bHkuaWRlbnRpdHkudjEuRmluaXNoUGFzc2tleVJlZ2lzdHJhdGlvblJlc3'
    'BvbnNlEnMKEkJlZ2luUGFzc2tleVNpZ25JbhItLnRva3VseS5pZGVudGl0eS52MS5CZWdpblBh'
    'c3NrZXlTaWduSW5SZXF1ZXN0Gi4udG9rdWx5LmlkZW50aXR5LnYxLkJlZ2luUGFzc2tleVNpZ2'
    '5JblJlc3BvbnNlEmcKE0ZpbmlzaFBhc3NrZXlTaWduSW4SLi50b2t1bHkuaWRlbnRpdHkudjEu'
    'RmluaXNoUGFzc2tleVNpZ25JblJlcXVlc3QaIC50b2t1bHkuaWRlbnRpdHkudjEuQXV0aFJlc3'
    'BvbnNlEoUBChhSZXF1ZXN0RW1haWxWZXJpZmljYXRpb24SMy50b2t1bHkuaWRlbnRpdHkudjEu'
    'UmVxdWVzdEVtYWlsVmVyaWZpY2F0aW9uUmVxdWVzdBo0LnRva3VseS5pZGVudGl0eS52MS5SZX'
    'F1ZXN0RW1haWxWZXJpZmljYXRpb25SZXNwb25zZRJeCgtWZXJpZnlFbWFpbBImLnRva3VseS5p'
    'ZGVudGl0eS52MS5WZXJpZnlFbWFpbFJlcXVlc3QaJy50b2t1bHkuaWRlbnRpdHkudjEuVmVyaW'
    'Z5RW1haWxSZXNwb25zZRJ5ChRSZXF1ZXN0UGFzc3dvcmRSZXNldBIvLnRva3VseS5pZGVudGl0'
    'eS52MS5SZXF1ZXN0UGFzc3dvcmRSZXNldFJlcXVlc3QaMC50b2t1bHkuaWRlbnRpdHkudjEuUm'
    'VxdWVzdFBhc3N3b3JkUmVzZXRSZXNwb25zZRJkCg1SZXNldFBhc3N3b3JkEigudG9rdWx5Lmlk'
    'ZW50aXR5LnYxLlJlc2V0UGFzc3dvcmRSZXF1ZXN0GikudG9rdWx5LmlkZW50aXR5LnYxLlJlc2'
    'V0UGFzc3dvcmRSZXNwb25zZRJtChBTdGFydERldmljZUxvZ2luEisudG9rdWx5LmlkZW50aXR5'
    'LnYxLlN0YXJ0RGV2aWNlTG9naW5SZXF1ZXN0GiwudG9rdWx5LmlkZW50aXR5LnYxLlN0YXJ0RG'
    'V2aWNlTG9naW5SZXNwb25zZRJqCg9Qb2xsRGV2aWNlTG9naW4SKi50b2t1bHkuaWRlbnRpdHku'
    'djEuUG9sbERldmljZUxvZ2luUmVxdWVzdBorLnRva3VseS5pZGVudGl0eS52MS5Qb2xsRGV2aW'
    'NlTG9naW5SZXNwb25zZRJnCg5HZXREZXZpY2VMb2dpbhIpLnRva3VseS5pZGVudGl0eS52MS5H'
    'ZXREZXZpY2VMb2dpblJlcXVlc3QaKi50b2t1bHkuaWRlbnRpdHkudjEuR2V0RGV2aWNlTG9naW'
    '5SZXNwb25zZRJzChJBcHByb3ZlRGV2aWNlTG9naW4SLS50b2t1bHkuaWRlbnRpdHkudjEuQXBw'
    'cm92ZURldmljZUxvZ2luUmVxdWVzdBouLnRva3VseS5pZGVudGl0eS52MS5BcHByb3ZlRGV2aW'
    'NlTG9naW5SZXNwb25zZRJzChJMaXN0RGV2aWNlQWNjb3VudHMSLS50b2t1bHkuaWRlbnRpdHku'
    'djEuTGlzdERldmljZUFjY291bnRzUmVxdWVzdBouLnRva3VseS5pZGVudGl0eS52MS5MaXN0RG'
    'V2aWNlQWNjb3VudHNSZXNwb25zZRJbCg1Td2l0Y2hBY2NvdW50EigudG9rdWx5LmlkZW50aXR5'
    'LnYxLlN3aXRjaEFjY291bnRSZXF1ZXN0GiAudG9rdWx5LmlkZW50aXR5LnYxLkF1dGhSZXNwb2'
    '5zZRJ2ChNSZW1vdmVEZXZpY2VBY2NvdW50Ei4udG9rdWx5LmlkZW50aXR5LnYxLlJlbW92ZURl'
    'dmljZUFjY291bnRSZXF1ZXN0Gi8udG9rdWx5LmlkZW50aXR5LnYxLlJlbW92ZURldmljZUFjY2'
    '91bnRSZXNwb25zZRJtChBDcmVhdGVXZWJIYW5kb2ZmEisudG9rdWx5LmlkZW50aXR5LnYxLkNy'
    'ZWF0ZVdlYkhhbmRvZmZSZXF1ZXN0GiwudG9rdWx5LmlkZW50aXR5LnYxLkNyZWF0ZVdlYkhhbm'
    'RvZmZSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> AccountServiceBase$json = {
  '1': 'AccountService',
  '2': [
    {
      '1': 'GetMe',
      '2': '.tokuly.identity.v1.GetMeRequest',
      '3': '.tokuly.identity.v1.GetMeResponse'
    },
    {
      '1': 'UpdateProfile',
      '2': '.tokuly.identity.v1.UpdateProfileRequest',
      '3': '.tokuly.identity.v1.UpdateProfileResponse'
    },
    {
      '1': 'SetStatus',
      '2': '.tokuly.identity.v1.SetStatusRequest',
      '3': '.tokuly.identity.v1.SetStatusResponse'
    },
    {
      '1': 'GetSettings',
      '2': '.tokuly.identity.v1.GetSettingsRequest',
      '3': '.tokuly.identity.v1.GetSettingsResponse'
    },
    {
      '1': 'UpdateSettings',
      '2': '.tokuly.identity.v1.UpdateSettingsRequest',
      '3': '.tokuly.identity.v1.UpdateSettingsResponse'
    },
    {
      '1': 'SetBirthdate',
      '2': '.tokuly.identity.v1.SetBirthdateRequest',
      '3': '.tokuly.identity.v1.SetBirthdateResponse'
    },
    {
      '1': 'ChangePassword',
      '2': '.tokuly.identity.v1.ChangePasswordRequest',
      '3': '.tokuly.identity.v1.ChangePasswordResponse'
    },
    {
      '1': 'ChangeEmail',
      '2': '.tokuly.identity.v1.ChangeEmailRequest',
      '3': '.tokuly.identity.v1.ChangeEmailResponse'
    },
    {
      '1': 'ListSessions',
      '2': '.tokuly.identity.v1.ListSessionsRequest',
      '3': '.tokuly.identity.v1.ListSessionsResponse'
    },
    {
      '1': 'RevokeSession',
      '2': '.tokuly.identity.v1.RevokeSessionRequest',
      '3': '.tokuly.identity.v1.RevokeSessionResponse'
    },
    {
      '1': 'ListPasskeys',
      '2': '.tokuly.identity.v1.ListPasskeysRequest',
      '3': '.tokuly.identity.v1.ListPasskeysResponse'
    },
    {
      '1': 'DeletePasskey',
      '2': '.tokuly.identity.v1.DeletePasskeyRequest',
      '3': '.tokuly.identity.v1.DeletePasskeyResponse'
    },
    {
      '1': 'BeginTotpSetup',
      '2': '.tokuly.identity.v1.BeginTotpSetupRequest',
      '3': '.tokuly.identity.v1.BeginTotpSetupResponse'
    },
    {
      '1': 'EnableTotp',
      '2': '.tokuly.identity.v1.EnableTotpRequest',
      '3': '.tokuly.identity.v1.EnableTotpResponse'
    },
    {
      '1': 'DisableTotp',
      '2': '.tokuly.identity.v1.DisableTotpRequest',
      '3': '.tokuly.identity.v1.DisableTotpResponse'
    },
    {
      '1': 'ListSecurityEvents',
      '2': '.tokuly.identity.v1.ListSecurityEventsRequest',
      '3': '.tokuly.identity.v1.ListSecurityEventsResponse'
    },
    {
      '1': 'RequestAccountDeletion',
      '2': '.tokuly.identity.v1.RequestAccountDeletionRequest',
      '3': '.tokuly.identity.v1.RequestAccountDeletionResponse'
    },
    {
      '1': 'CancelAccountDeletion',
      '2': '.tokuly.identity.v1.CancelAccountDeletionRequest',
      '3': '.tokuly.identity.v1.CancelAccountDeletionResponse'
    },
    {
      '1': 'RequestDataExport',
      '2': '.tokuly.identity.v1.RequestDataExportRequest',
      '3': '.tokuly.identity.v1.RequestDataExportResponse'
    },
    {
      '1': 'ListConnections',
      '2': '.tokuly.identity.v1.ListConnectionsRequest',
      '3': '.tokuly.identity.v1.ListConnectionsResponse'
    },
    {
      '1': 'BeginConnection',
      '2': '.tokuly.identity.v1.BeginConnectionRequest',
      '3': '.tokuly.identity.v1.BeginConnectionResponse'
    },
    {
      '1': 'FinishConnection',
      '2': '.tokuly.identity.v1.FinishConnectionRequest',
      '3': '.tokuly.identity.v1.FinishConnectionResponse'
    },
    {
      '1': 'DeleteConnection',
      '2': '.tokuly.identity.v1.DeleteConnectionRequest',
      '3': '.tokuly.identity.v1.DeleteConnectionResponse'
    },
    {
      '1': 'UpdateProfileExtras',
      '2': '.tokuly.identity.v1.UpdateProfileExtrasRequest',
      '3': '.tokuly.identity.v1.UpdateProfileExtrasResponse'
    },
    {
      '1': 'PinSong',
      '2': '.tokuly.identity.v1.PinSongRequest',
      '3': '.tokuly.identity.v1.PinSongResponse'
    },
    {
      '1': 'RecheckProfileLinks',
      '2': '.tokuly.identity.v1.RecheckProfileLinksRequest',
      '3': '.tokuly.identity.v1.RecheckProfileLinksResponse'
    },
  ],
};

@$core.Deprecated('Use accountServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AccountServiceBase$messageJson = {
  '.tokuly.identity.v1.GetMeRequest': GetMeRequest$json,
  '.tokuly.identity.v1.GetMeResponse': GetMeResponse$json,
  '.tokuly.identity.v1.Me': Me$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.identity.v1.Status': Status$json,
  '.tokuly.identity.v1.Me.FeaturesEntry': Me_FeaturesEntry$json,
  '.tokuly.identity.v1.ProfileExtras': ProfileExtras$json,
  '.tokuly.identity.v1.Oshi': Oshi$json,
  '.tokuly.identity.v1.ProfileTag': ProfileTag$json,
  '.tokuly.identity.v1.ProfileLink': ProfileLink$json,
  '.tokuly.identity.v1.ProfileTheme': ProfileTheme$json,
  '.tokuly.identity.v1.PinnedSong': PinnedSong$json,
  '.tokuly.identity.v1.ProfileQaCard': ProfileQaCard$json,
  '.tokuly.common.v1.LocalizedText': $1.LocalizedText$json,
  '.tokuly.common.v1.AudienceRef': $1.AudienceRef$json,
  '.tokuly.identity.v1.ProfileFieldVisibility': ProfileFieldVisibility$json,
  '.tokuly.identity.v1.UpdateProfileRequest': UpdateProfileRequest$json,
  '.tokuly.identity.v1.UpdateProfileResponse': UpdateProfileResponse$json,
  '.tokuly.identity.v1.SetStatusRequest': SetStatusRequest$json,
  '.tokuly.identity.v1.SetStatusResponse': SetStatusResponse$json,
  '.tokuly.identity.v1.GetSettingsRequest': GetSettingsRequest$json,
  '.tokuly.identity.v1.GetSettingsResponse': GetSettingsResponse$json,
  '.tokuly.identity.v1.Settings': Settings$json,
  '.tokuly.identity.v1.PrivacySettings': PrivacySettings$json,
  '.tokuly.identity.v1.AppearanceSettings': AppearanceSettings$json,
  '.tokuly.identity.v1.ThemeColors': ThemeColors$json,
  '.tokuly.identity.v1.ThemeColors.LightEntry': ThemeColors_LightEntry$json,
  '.tokuly.identity.v1.ThemeColors.DarkEntry': ThemeColors_DarkEntry$json,
  '.tokuly.identity.v1.DeckLayout': DeckLayout$json,
  '.tokuly.identity.v1.DeckColumn': DeckColumn$json,
  '.tokuly.identity.v1.DeckColumn.ParamsEntry': DeckColumn_ParamsEntry$json,
  '.tokuly.identity.v1.UpdateSettingsRequest': UpdateSettingsRequest$json,
  '.tokuly.identity.v1.UpdateSettingsResponse': UpdateSettingsResponse$json,
  '.tokuly.identity.v1.SetBirthdateRequest': SetBirthdateRequest$json,
  '.tokuly.identity.v1.SetBirthdateResponse': SetBirthdateResponse$json,
  '.tokuly.identity.v1.ChangePasswordRequest': ChangePasswordRequest$json,
  '.tokuly.identity.v1.ChangePasswordResponse': ChangePasswordResponse$json,
  '.tokuly.identity.v1.ChangeEmailRequest': ChangeEmailRequest$json,
  '.tokuly.identity.v1.ChangeEmailResponse': ChangeEmailResponse$json,
  '.tokuly.identity.v1.ListSessionsRequest': ListSessionsRequest$json,
  '.tokuly.identity.v1.ListSessionsResponse': ListSessionsResponse$json,
  '.tokuly.identity.v1.Session': Session$json,
  '.tokuly.identity.v1.ClientInfo': ClientInfo$json,
  '.tokuly.identity.v1.RevokeSessionRequest': RevokeSessionRequest$json,
  '.tokuly.identity.v1.RevokeSessionResponse': RevokeSessionResponse$json,
  '.tokuly.identity.v1.ListPasskeysRequest': ListPasskeysRequest$json,
  '.tokuly.identity.v1.ListPasskeysResponse': ListPasskeysResponse$json,
  '.tokuly.identity.v1.Passkey': Passkey$json,
  '.tokuly.identity.v1.DeletePasskeyRequest': DeletePasskeyRequest$json,
  '.tokuly.identity.v1.DeletePasskeyResponse': DeletePasskeyResponse$json,
  '.tokuly.identity.v1.BeginTotpSetupRequest': BeginTotpSetupRequest$json,
  '.tokuly.identity.v1.BeginTotpSetupResponse': BeginTotpSetupResponse$json,
  '.tokuly.identity.v1.EnableTotpRequest': EnableTotpRequest$json,
  '.tokuly.identity.v1.EnableTotpResponse': EnableTotpResponse$json,
  '.tokuly.identity.v1.DisableTotpRequest': DisableTotpRequest$json,
  '.tokuly.identity.v1.DisableTotpResponse': DisableTotpResponse$json,
  '.tokuly.identity.v1.ListSecurityEventsRequest':
      ListSecurityEventsRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.identity.v1.ListSecurityEventsResponse':
      ListSecurityEventsResponse$json,
  '.tokuly.identity.v1.SecurityEvent': SecurityEvent$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.identity.v1.RequestAccountDeletionRequest':
      RequestAccountDeletionRequest$json,
  '.tokuly.identity.v1.RequestAccountDeletionResponse':
      RequestAccountDeletionResponse$json,
  '.tokuly.identity.v1.CancelAccountDeletionRequest':
      CancelAccountDeletionRequest$json,
  '.tokuly.identity.v1.CancelAccountDeletionResponse':
      CancelAccountDeletionResponse$json,
  '.tokuly.identity.v1.RequestDataExportRequest': RequestDataExportRequest$json,
  '.tokuly.identity.v1.RequestDataExportResponse':
      RequestDataExportResponse$json,
  '.tokuly.identity.v1.ListConnectionsRequest': ListConnectionsRequest$json,
  '.tokuly.identity.v1.ListConnectionsResponse': ListConnectionsResponse$json,
  '.tokuly.identity.v1.Connection': Connection$json,
  '.tokuly.identity.v1.BeginConnectionRequest': BeginConnectionRequest$json,
  '.tokuly.identity.v1.BeginConnectionResponse': BeginConnectionResponse$json,
  '.tokuly.identity.v1.FinishConnectionRequest': FinishConnectionRequest$json,
  '.tokuly.identity.v1.FinishConnectionResponse': FinishConnectionResponse$json,
  '.tokuly.identity.v1.DeleteConnectionRequest': DeleteConnectionRequest$json,
  '.tokuly.identity.v1.DeleteConnectionResponse': DeleteConnectionResponse$json,
  '.tokuly.identity.v1.UpdateProfileExtrasRequest':
      UpdateProfileExtrasRequest$json,
  '.tokuly.identity.v1.OshiList': OshiList$json,
  '.tokuly.identity.v1.OshiInput': OshiInput$json,
  '.tokuly.identity.v1.ProfileTagList': ProfileTagList$json,
  '.tokuly.identity.v1.ProfileLinkList': ProfileLinkList$json,
  '.tokuly.identity.v1.ProfileLinkInput': ProfileLinkInput$json,
  '.tokuly.identity.v1.ProfileQaCardList': ProfileQaCardList$json,
  '.tokuly.identity.v1.ProfileQaCardInput': ProfileQaCardInput$json,
  '.tokuly.identity.v1.UpdateProfileExtrasResponse':
      UpdateProfileExtrasResponse$json,
  '.tokuly.identity.v1.PinSongRequest': PinSongRequest$json,
  '.tokuly.identity.v1.PinSongResponse': PinSongResponse$json,
  '.tokuly.identity.v1.RecheckProfileLinksRequest':
      RecheckProfileLinksRequest$json,
  '.tokuly.identity.v1.RecheckProfileLinksResponse':
      RecheckProfileLinksResponse$json,
};

/// Descriptor for `AccountService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List accountServiceDescriptor = $convert.base64Decode(
    'Cg5BY2NvdW50U2VydmljZRJMCgVHZXRNZRIgLnRva3VseS5pZGVudGl0eS52MS5HZXRNZVJlcX'
    'Vlc3QaIS50b2t1bHkuaWRlbnRpdHkudjEuR2V0TWVSZXNwb25zZRJkCg1VcGRhdGVQcm9maWxl'
    'EigudG9rdWx5LmlkZW50aXR5LnYxLlVwZGF0ZVByb2ZpbGVSZXF1ZXN0GikudG9rdWx5LmlkZW'
    '50aXR5LnYxLlVwZGF0ZVByb2ZpbGVSZXNwb25zZRJYCglTZXRTdGF0dXMSJC50b2t1bHkuaWRl'
    'bnRpdHkudjEuU2V0U3RhdHVzUmVxdWVzdBolLnRva3VseS5pZGVudGl0eS52MS5TZXRTdGF0dX'
    'NSZXNwb25zZRJeCgtHZXRTZXR0aW5ncxImLnRva3VseS5pZGVudGl0eS52MS5HZXRTZXR0aW5n'
    'c1JlcXVlc3QaJy50b2t1bHkuaWRlbnRpdHkudjEuR2V0U2V0dGluZ3NSZXNwb25zZRJnCg5VcG'
    'RhdGVTZXR0aW5ncxIpLnRva3VseS5pZGVudGl0eS52MS5VcGRhdGVTZXR0aW5nc1JlcXVlc3Qa'
    'Ki50b2t1bHkuaWRlbnRpdHkudjEuVXBkYXRlU2V0dGluZ3NSZXNwb25zZRJhCgxTZXRCaXJ0aG'
    'RhdGUSJy50b2t1bHkuaWRlbnRpdHkudjEuU2V0QmlydGhkYXRlUmVxdWVzdBooLnRva3VseS5p'
    'ZGVudGl0eS52MS5TZXRCaXJ0aGRhdGVSZXNwb25zZRJnCg5DaGFuZ2VQYXNzd29yZBIpLnRva3'
    'VseS5pZGVudGl0eS52MS5DaGFuZ2VQYXNzd29yZFJlcXVlc3QaKi50b2t1bHkuaWRlbnRpdHku'
    'djEuQ2hhbmdlUGFzc3dvcmRSZXNwb25zZRJeCgtDaGFuZ2VFbWFpbBImLnRva3VseS5pZGVudG'
    'l0eS52MS5DaGFuZ2VFbWFpbFJlcXVlc3QaJy50b2t1bHkuaWRlbnRpdHkudjEuQ2hhbmdlRW1h'
    'aWxSZXNwb25zZRJhCgxMaXN0U2Vzc2lvbnMSJy50b2t1bHkuaWRlbnRpdHkudjEuTGlzdFNlc3'
    'Npb25zUmVxdWVzdBooLnRva3VseS5pZGVudGl0eS52MS5MaXN0U2Vzc2lvbnNSZXNwb25zZRJk'
    'Cg1SZXZva2VTZXNzaW9uEigudG9rdWx5LmlkZW50aXR5LnYxLlJldm9rZVNlc3Npb25SZXF1ZX'
    'N0GikudG9rdWx5LmlkZW50aXR5LnYxLlJldm9rZVNlc3Npb25SZXNwb25zZRJhCgxMaXN0UGFz'
    'c2tleXMSJy50b2t1bHkuaWRlbnRpdHkudjEuTGlzdFBhc3NrZXlzUmVxdWVzdBooLnRva3VseS'
    '5pZGVudGl0eS52MS5MaXN0UGFzc2tleXNSZXNwb25zZRJkCg1EZWxldGVQYXNza2V5EigudG9r'
    'dWx5LmlkZW50aXR5LnYxLkRlbGV0ZVBhc3NrZXlSZXF1ZXN0GikudG9rdWx5LmlkZW50aXR5Ln'
    'YxLkRlbGV0ZVBhc3NrZXlSZXNwb25zZRJnCg5CZWdpblRvdHBTZXR1cBIpLnRva3VseS5pZGVu'
    'dGl0eS52MS5CZWdpblRvdHBTZXR1cFJlcXVlc3QaKi50b2t1bHkuaWRlbnRpdHkudjEuQmVnaW'
    '5Ub3RwU2V0dXBSZXNwb25zZRJbCgpFbmFibGVUb3RwEiUudG9rdWx5LmlkZW50aXR5LnYxLkVu'
    'YWJsZVRvdHBSZXF1ZXN0GiYudG9rdWx5LmlkZW50aXR5LnYxLkVuYWJsZVRvdHBSZXNwb25zZR'
    'JeCgtEaXNhYmxlVG90cBImLnRva3VseS5pZGVudGl0eS52MS5EaXNhYmxlVG90cFJlcXVlc3Qa'
    'Jy50b2t1bHkuaWRlbnRpdHkudjEuRGlzYWJsZVRvdHBSZXNwb25zZRJzChJMaXN0U2VjdXJpdH'
    'lFdmVudHMSLS50b2t1bHkuaWRlbnRpdHkudjEuTGlzdFNlY3VyaXR5RXZlbnRzUmVxdWVzdBou'
    'LnRva3VseS5pZGVudGl0eS52MS5MaXN0U2VjdXJpdHlFdmVudHNSZXNwb25zZRJ/ChZSZXF1ZX'
    'N0QWNjb3VudERlbGV0aW9uEjEudG9rdWx5LmlkZW50aXR5LnYxLlJlcXVlc3RBY2NvdW50RGVs'
    'ZXRpb25SZXF1ZXN0GjIudG9rdWx5LmlkZW50aXR5LnYxLlJlcXVlc3RBY2NvdW50RGVsZXRpb2'
    '5SZXNwb25zZRJ8ChVDYW5jZWxBY2NvdW50RGVsZXRpb24SMC50b2t1bHkuaWRlbnRpdHkudjEu'
    'Q2FuY2VsQWNjb3VudERlbGV0aW9uUmVxdWVzdBoxLnRva3VseS5pZGVudGl0eS52MS5DYW5jZW'
    'xBY2NvdW50RGVsZXRpb25SZXNwb25zZRJwChFSZXF1ZXN0RGF0YUV4cG9ydBIsLnRva3VseS5p'
    'ZGVudGl0eS52MS5SZXF1ZXN0RGF0YUV4cG9ydFJlcXVlc3QaLS50b2t1bHkuaWRlbnRpdHkudj'
    'EuUmVxdWVzdERhdGFFeHBvcnRSZXNwb25zZRJqCg9MaXN0Q29ubmVjdGlvbnMSKi50b2t1bHku'
    'aWRlbnRpdHkudjEuTGlzdENvbm5lY3Rpb25zUmVxdWVzdBorLnRva3VseS5pZGVudGl0eS52MS'
    '5MaXN0Q29ubmVjdGlvbnNSZXNwb25zZRJqCg9CZWdpbkNvbm5lY3Rpb24SKi50b2t1bHkuaWRl'
    'bnRpdHkudjEuQmVnaW5Db25uZWN0aW9uUmVxdWVzdBorLnRva3VseS5pZGVudGl0eS52MS5CZW'
    'dpbkNvbm5lY3Rpb25SZXNwb25zZRJtChBGaW5pc2hDb25uZWN0aW9uEisudG9rdWx5LmlkZW50'
    'aXR5LnYxLkZpbmlzaENvbm5lY3Rpb25SZXF1ZXN0GiwudG9rdWx5LmlkZW50aXR5LnYxLkZpbm'
    'lzaENvbm5lY3Rpb25SZXNwb25zZRJtChBEZWxldGVDb25uZWN0aW9uEisudG9rdWx5LmlkZW50'
    'aXR5LnYxLkRlbGV0ZUNvbm5lY3Rpb25SZXF1ZXN0GiwudG9rdWx5LmlkZW50aXR5LnYxLkRlbG'
    'V0ZUNvbm5lY3Rpb25SZXNwb25zZRJ2ChNVcGRhdGVQcm9maWxlRXh0cmFzEi4udG9rdWx5Lmlk'
    'ZW50aXR5LnYxLlVwZGF0ZVByb2ZpbGVFeHRyYXNSZXF1ZXN0Gi8udG9rdWx5LmlkZW50aXR5Ln'
    'YxLlVwZGF0ZVByb2ZpbGVFeHRyYXNSZXNwb25zZRJSCgdQaW5Tb25nEiIudG9rdWx5LmlkZW50'
    'aXR5LnYxLlBpblNvbmdSZXF1ZXN0GiMudG9rdWx5LmlkZW50aXR5LnYxLlBpblNvbmdSZXNwb2'
    '5zZRJ2ChNSZWNoZWNrUHJvZmlsZUxpbmtzEi4udG9rdWx5LmlkZW50aXR5LnYxLlJlY2hlY2tQ'
    'cm9maWxlTGlua3NSZXF1ZXN0Gi8udG9rdWx5LmlkZW50aXR5LnYxLlJlY2hlY2tQcm9maWxlTG'
    'lua3NSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> ProfileServiceBase$json = {
  '1': 'ProfileService',
  '2': [
    {
      '1': 'GetProfile',
      '2': '.tokuly.identity.v1.GetProfileRequest',
      '3': '.tokuly.identity.v1.GetProfileResponse'
    },
    {
      '1': 'BatchGetUsers',
      '2': '.tokuly.identity.v1.BatchGetUsersRequest',
      '3': '.tokuly.identity.v1.BatchGetUsersResponse'
    },
    {
      '1': 'SearchUsers',
      '2': '.tokuly.identity.v1.SearchUsersRequest',
      '3': '.tokuly.identity.v1.SearchUsersResponse'
    },
    {
      '1': 'RecordProfileView',
      '2': '.tokuly.identity.v1.RecordProfileViewRequest',
      '3': '.tokuly.identity.v1.RecordProfileViewResponse'
    },
    {
      '1': 'GetProfileViews',
      '2': '.tokuly.identity.v1.GetProfileViewsRequest',
      '3': '.tokuly.identity.v1.GetProfileViewsResponse'
    },
    {
      '1': 'ListProfilePrompts',
      '2': '.tokuly.identity.v1.ListProfilePromptsRequest',
      '3': '.tokuly.identity.v1.ListProfilePromptsResponse'
    },
    {
      '1': 'SuggestProfileTags',
      '2': '.tokuly.identity.v1.SuggestProfileTagsRequest',
      '3': '.tokuly.identity.v1.SuggestProfileTagsResponse'
    },
  ],
};

@$core.Deprecated('Use profileServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ProfileServiceBase$messageJson = {
  '.tokuly.identity.v1.GetProfileRequest': GetProfileRequest$json,
  '.tokuly.identity.v1.GetProfileResponse': GetProfileResponse$json,
  '.tokuly.identity.v1.Profile': Profile$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.identity.v1.Status': Status$json,
  '.tokuly.identity.v1.ProfileStats': ProfileStats$json,
  '.tokuly.identity.v1.NowPlaying': NowPlaying$json,
  '.tokuly.identity.v1.ProfileCard': ProfileCard$json,
  '.tokuly.common.v1.LocalizedText': $1.LocalizedText$json,
  '.tokuly.identity.v1.ProfileCard.DataEntry': ProfileCard_DataEntry$json,
  '.tokuly.identity.v1.ProfileExtras': ProfileExtras$json,
  '.tokuly.identity.v1.Oshi': Oshi$json,
  '.tokuly.identity.v1.ProfileTag': ProfileTag$json,
  '.tokuly.identity.v1.ProfileLink': ProfileLink$json,
  '.tokuly.identity.v1.ProfileTheme': ProfileTheme$json,
  '.tokuly.identity.v1.PinnedSong': PinnedSong$json,
  '.tokuly.identity.v1.ProfileQaCard': ProfileQaCard$json,
  '.tokuly.common.v1.AudienceRef': $1.AudienceRef$json,
  '.tokuly.identity.v1.ProfileFieldVisibility': ProfileFieldVisibility$json,
  '.tokuly.identity.v1.BirthdayView': BirthdayView$json,
  '.tokuly.identity.v1.BatchGetUsersRequest': BatchGetUsersRequest$json,
  '.tokuly.identity.v1.BatchGetUsersResponse': BatchGetUsersResponse$json,
  '.tokuly.identity.v1.SearchUsersRequest': SearchUsersRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.identity.v1.SearchUsersResponse': SearchUsersResponse$json,
  '.tokuly.identity.v1.UserSearchResult': UserSearchResult$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.identity.v1.RecordProfileViewRequest': RecordProfileViewRequest$json,
  '.tokuly.identity.v1.RecordProfileViewResponse':
      RecordProfileViewResponse$json,
  '.tokuly.identity.v1.GetProfileViewsRequest': GetProfileViewsRequest$json,
  '.tokuly.identity.v1.GetProfileViewsResponse': GetProfileViewsResponse$json,
  '.tokuly.identity.v1.ProfileViewer': ProfileViewer$json,
  '.tokuly.identity.v1.ListProfilePromptsRequest':
      ListProfilePromptsRequest$json,
  '.tokuly.identity.v1.ListProfilePromptsResponse':
      ListProfilePromptsResponse$json,
  '.tokuly.identity.v1.ProfilePrompt': ProfilePrompt$json,
  '.tokuly.identity.v1.SuggestProfileTagsRequest':
      SuggestProfileTagsRequest$json,
  '.tokuly.identity.v1.SuggestProfileTagsResponse':
      SuggestProfileTagsResponse$json,
  '.tokuly.identity.v1.TagSuggestion': TagSuggestion$json,
};

/// Descriptor for `ProfileService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List profileServiceDescriptor = $convert.base64Decode(
    'Cg5Qcm9maWxlU2VydmljZRJbCgpHZXRQcm9maWxlEiUudG9rdWx5LmlkZW50aXR5LnYxLkdldF'
    'Byb2ZpbGVSZXF1ZXN0GiYudG9rdWx5LmlkZW50aXR5LnYxLkdldFByb2ZpbGVSZXNwb25zZRJk'
    'Cg1CYXRjaEdldFVzZXJzEigudG9rdWx5LmlkZW50aXR5LnYxLkJhdGNoR2V0VXNlcnNSZXF1ZX'
    'N0GikudG9rdWx5LmlkZW50aXR5LnYxLkJhdGNoR2V0VXNlcnNSZXNwb25zZRJeCgtTZWFyY2hV'
    'c2VycxImLnRva3VseS5pZGVudGl0eS52MS5TZWFyY2hVc2Vyc1JlcXVlc3QaJy50b2t1bHkuaW'
    'RlbnRpdHkudjEuU2VhcmNoVXNlcnNSZXNwb25zZRJwChFSZWNvcmRQcm9maWxlVmlldxIsLnRv'
    'a3VseS5pZGVudGl0eS52MS5SZWNvcmRQcm9maWxlVmlld1JlcXVlc3QaLS50b2t1bHkuaWRlbn'
    'RpdHkudjEuUmVjb3JkUHJvZmlsZVZpZXdSZXNwb25zZRJqCg9HZXRQcm9maWxlVmlld3MSKi50'
    'b2t1bHkuaWRlbnRpdHkudjEuR2V0UHJvZmlsZVZpZXdzUmVxdWVzdBorLnRva3VseS5pZGVudG'
    'l0eS52MS5HZXRQcm9maWxlVmlld3NSZXNwb25zZRJzChJMaXN0UHJvZmlsZVByb21wdHMSLS50'
    'b2t1bHkuaWRlbnRpdHkudjEuTGlzdFByb2ZpbGVQcm9tcHRzUmVxdWVzdBouLnRva3VseS5pZG'
    'VudGl0eS52MS5MaXN0UHJvZmlsZVByb21wdHNSZXNwb25zZRJzChJTdWdnZXN0UHJvZmlsZVRh'
    'Z3MSLS50b2t1bHkuaWRlbnRpdHkudjEuU3VnZ2VzdFByb2ZpbGVUYWdzUmVxdWVzdBouLnRva3'
    'VseS5pZGVudGl0eS52MS5TdWdnZXN0UHJvZmlsZVRhZ3NSZXNwb25zZQ==');
