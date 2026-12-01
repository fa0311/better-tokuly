// This is a generated file - do not edit.
//
// Generated from tokuly/moments/v1/moments.proto.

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

@$core.Deprecated('Use momentAudienceDescriptor instead')
const MomentAudience$json = {
  '1': 'MomentAudience',
  '2': [
    {'1': 'MOMENT_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'MOMENT_AUDIENCE_FRIENDS', '2': 1},
    {'1': 'MOMENT_AUDIENCE_CLOSE_FRIENDS', '2': 2},
  ],
};

/// Descriptor for `MomentAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List momentAudienceDescriptor = $convert.base64Decode(
    'Cg5Nb21lbnRBdWRpZW5jZRIfChtNT01FTlRfQVVESUVOQ0VfVU5TUEVDSUZJRUQQABIbChdNT0'
    '1FTlRfQVVESUVOQ0VfRlJJRU5EUxABEiEKHU1PTUVOVF9BVURJRU5DRV9DTE9TRV9GUklFTkRT'
    'EAI=');

@$core.Deprecated('Use realmojiEmojiDescriptor instead')
const RealmojiEmoji$json = {
  '1': 'RealmojiEmoji',
  '2': [
    {'1': 'REALMOJI_EMOJI_UNSPECIFIED', '2': 0},
    {'1': 'REALMOJI_EMOJI_THUMBS_UP', '2': 1},
    {'1': 'REALMOJI_EMOJI_SMILE', '2': 2},
    {'1': 'REALMOJI_EMOJI_SURPRISED', '2': 3},
    {'1': 'REALMOJI_EMOJI_HEART_EYES', '2': 4},
    {'1': 'REALMOJI_EMOJI_LAUGHING', '2': 5},
    {'1': 'REALMOJI_EMOJI_INSTANT', '2': 6},
  ],
};

/// Descriptor for `RealmojiEmoji`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List realmojiEmojiDescriptor = $convert.base64Decode(
    'Cg1SZWFsbW9qaUVtb2ppEh4KGlJFQUxNT0pJX0VNT0pJX1VOU1BFQ0lGSUVEEAASHAoYUkVBTE'
    '1PSklfRU1PSklfVEhVTUJTX1VQEAESGAoUUkVBTE1PSklfRU1PSklfU01JTEUQAhIcChhSRUFM'
    'TU9KSV9FTU9KSV9TVVJQUklTRUQQAxIdChlSRUFMTU9KSV9FTU9KSV9IRUFSVF9FWUVTEAQSGw'
    'oXUkVBTE1PSklfRU1PSklfTEFVR0hJTkcQBRIaChZSRUFMTU9KSV9FTU9KSV9JTlNUQU5UEAY=');

@$core.Deprecated('Use momentDayDescriptor instead')
const MomentDay$json = {
  '1': 'MomentDay',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'region', '3': 2, '4': 1, '5': 9, '10': 'region'},
    {
      '1': 'prompt_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'promptAt'
    },
    {
      '1': 'on_time_until',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'onTimeUntil'
    },
  ],
};

/// Descriptor for `MomentDay`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List momentDayDescriptor = $convert.base64Decode(
    'CglNb21lbnREYXkSEgoEZGF0ZRgBIAEoCVIEZGF0ZRIWCgZyZWdpb24YAiABKAlSBnJlZ2lvbh'
    'I3Cglwcm9tcHRfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUghwcm9tcHRB'
    'dBI+Cg1vbl90aW1lX3VudGlsGAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILb2'
    '5UaW1lVW50aWw=');

@$core.Deprecated('Use momentDescriptor instead')
const Moment$json = {
  '1': 'Moment',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'author',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {
      '1': 'day',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentDay',
      '10': 'day'
    },
    {
      '1': 'posted_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'postedAt'
    },
    {'1': 'late_seconds', '3': 5, '4': 1, '5': 3, '10': 'lateSeconds'},
    {'1': 'retakes', '3': 6, '4': 1, '5': 5, '10': 'retakes'},
    {
      '1': 'back',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'back'
    },
    {
      '1': 'front',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'front'
    },
    {'1': 'caption', '3': 9, '4': 1, '5': 9, '10': 'caption'},
    {
      '1': 'location',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'location'
    },
    {'1': 'locked', '3': 11, '4': 1, '5': 8, '10': 'locked'},
    {'1': 'reaction_count', '3': 12, '4': 1, '5': 5, '10': 'reactionCount'},
    {
      '1': 'reactions',
      '3': 13,
      '4': 3,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentReaction',
      '10': 'reactions'
    },
    {
      '1': 'my_reaction',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentReaction',
      '10': 'myReaction'
    },
    {'1': 'mine', '3': 15, '4': 1, '5': 8, '10': 'mine'},
    {
      '1': 'audience',
      '3': 16,
      '4': 1,
      '5': 14,
      '6': '.tokuly.moments.v1.MomentAudience',
      '10': 'audience'
    },
  ],
};

/// Descriptor for `Moment`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List momentDescriptor = $convert.base64Decode(
    'CgZNb21lbnQSDgoCaWQYASABKAlSAmlkEjUKBmF1dGhvchgCIAEoCzIdLnRva3VseS5jb21tb2'
    '4udjEuVXNlclN1bW1hcnlSBmF1dGhvchIuCgNkYXkYAyABKAsyHC50b2t1bHkubW9tZW50cy52'
    'MS5Nb21lbnREYXlSA2RheRI3Cglwb3N0ZWRfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVG'
    'ltZXN0YW1wUghwb3N0ZWRBdBIhCgxsYXRlX3NlY29uZHMYBSABKANSC2xhdGVTZWNvbmRzEhgK'
    'B3JldGFrZXMYBiABKAVSB3JldGFrZXMSKwoEYmFjaxgHIAEoCzIXLnRva3VseS5jb21tb24udj'
    'EuSW1hZ2VSBGJhY2sSLQoFZnJvbnQYCCABKAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUgVm'
    'cm9udBIYCgdjYXB0aW9uGAkgASgJUgdjYXB0aW9uEjQKCGxvY2F0aW9uGAogASgLMhgudG9rdW'
    'x5LmNvbW1vbi52MS5MYXRMbmdSCGxvY2F0aW9uEhYKBmxvY2tlZBgLIAEoCFIGbG9ja2VkEiUK'
    'DnJlYWN0aW9uX2NvdW50GAwgASgFUg1yZWFjdGlvbkNvdW50Ej8KCXJlYWN0aW9ucxgNIAMoCz'
    'IhLnRva3VseS5tb21lbnRzLnYxLk1vbWVudFJlYWN0aW9uUglyZWFjdGlvbnMSQgoLbXlfcmVh'
    'Y3Rpb24YDiABKAsyIS50b2t1bHkubW9tZW50cy52MS5Nb21lbnRSZWFjdGlvblIKbXlSZWFjdG'
    'lvbhISCgRtaW5lGA8gASgIUgRtaW5lEj0KCGF1ZGllbmNlGBAgASgOMiEudG9rdWx5Lm1vbWVu'
    'dHMudjEuTW9tZW50QXVkaWVuY2VSCGF1ZGllbmNl');

@$core.Deprecated('Use momentReactionDescriptor instead')
const MomentReaction$json = {
  '1': 'MomentReaction',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'realmoji',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.Realmoji',
      '9': 0,
      '10': 'realmoji'
    },
    {
      '1': 'stamp',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '9': 0,
      '10': 'stamp'
    },
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
  '8': [
    {'1': 'reaction'},
  ],
};

/// Descriptor for `MomentReaction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List momentReactionDescriptor = $convert.base64Decode(
    'Cg5Nb21lbnRSZWFjdGlvbhIOCgJpZBgBIAEoCVICaWQSMQoEdXNlchgCIAEoCzIdLnRva3VseS'
    '5jb21tb24udjEuVXNlclN1bW1hcnlSBHVzZXISOQoIcmVhbG1vamkYAyABKAsyGy50b2t1bHku'
    'bW9tZW50cy52MS5SZWFsbW9qaUgAUghyZWFsbW9qaRIyCgVzdGFtcBgEIAEoCzIaLnRva3VseS'
    '5jb21tb24udjEuU3RhbXBSZWZIAFIFc3RhbXASOQoKY3JlYXRlZF9hdBgFIAEoCzIaLmdvb2ds'
    'ZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdEIKCghyZWFjdGlvbg==');

@$core.Deprecated('Use realmojiDescriptor instead')
const Realmoji$json = {
  '1': 'Realmoji',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.moments.v1.RealmojiEmoji',
      '10': 'emoji'
    },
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

/// Descriptor for `Realmoji`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List realmojiDescriptor = $convert.base64Decode(
    'CghSZWFsbW9qaRI2CgVlbW9qaRgBIAEoDjIgLnRva3VseS5tb21lbnRzLnYxLlJlYWxtb2ppRW'
    '1vamlSBWVtb2ppEi0KBWltYWdlGAIgASgLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIFaW1h'
    'Z2U=');

@$core.Deprecated('Use momentSettingsDescriptor instead')
const MomentSettings$json = {
  '1': 'MomentSettings',
  '2': [
    {'1': 'share_location', '3': 1, '4': 1, '5': 8, '10': 'shareLocation'},
    {
      '1': 'audience',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.moments.v1.MomentAudience',
      '10': 'audience'
    },
    {'1': 'prompts', '3': 3, '4': 1, '5': 8, '10': 'prompts'},
  ],
};

/// Descriptor for `MomentSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List momentSettingsDescriptor = $convert.base64Decode(
    'Cg5Nb21lbnRTZXR0aW5ncxIlCg5zaGFyZV9sb2NhdGlvbhgBIAEoCFINc2hhcmVMb2NhdGlvbh'
    'I9CghhdWRpZW5jZRgCIAEoDjIhLnRva3VseS5tb21lbnRzLnYxLk1vbWVudEF1ZGllbmNlUghh'
    'dWRpZW5jZRIYCgdwcm9tcHRzGAMgASgIUgdwcm9tcHRz');

@$core.Deprecated('Use getTodayRequestDescriptor instead')
const GetTodayRequest$json = {
  '1': 'GetTodayRequest',
};

/// Descriptor for `GetTodayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTodayRequestDescriptor =
    $convert.base64Decode('Cg9HZXRUb2RheVJlcXVlc3Q=');

@$core.Deprecated('Use getTodayResponseDescriptor instead')
const GetTodayResponse$json = {
  '1': 'GetTodayResponse',
  '2': [
    {
      '1': 'day',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentDay',
      '10': 'day'
    },
    {
      '1': 'mine',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.Moment',
      '10': 'mine'
    },
    {'1': 'posted', '3': 3, '4': 1, '5': 8, '10': 'posted'},
    {'1': 'unlocked', '3': 4, '4': 1, '5': 8, '10': 'unlocked'},
    {
      '1': 'settings',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetTodayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTodayResponseDescriptor = $convert.base64Decode(
    'ChBHZXRUb2RheVJlc3BvbnNlEi4KA2RheRgBIAEoCzIcLnRva3VseS5tb21lbnRzLnYxLk1vbW'
    'VudERheVIDZGF5Ei0KBG1pbmUYAiABKAsyGS50b2t1bHkubW9tZW50cy52MS5Nb21lbnRSBG1p'
    'bmUSFgoGcG9zdGVkGAMgASgIUgZwb3N0ZWQSGgoIdW5sb2NrZWQYBCABKAhSCHVubG9ja2VkEj'
    '0KCHNldHRpbmdzGAUgASgLMiEudG9rdWx5Lm1vbWVudHMudjEuTW9tZW50U2V0dGluZ3NSCHNl'
    'dHRpbmdz');

@$core.Deprecated('Use postMomentRequestDescriptor instead')
const PostMomentRequest$json = {
  '1': 'PostMomentRequest',
  '2': [
    {'1': 'back_asset_id', '3': 1, '4': 1, '5': 9, '10': 'backAssetId'},
    {'1': 'front_asset_id', '3': 2, '4': 1, '5': 9, '10': 'frontAssetId'},
    {'1': 'caption', '3': 3, '4': 1, '5': 9, '10': 'caption'},
    {
      '1': 'location',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'location'
    },
    {'1': 'retakes', '3': 5, '4': 1, '5': 5, '10': 'retakes'},
    {
      '1': 'audience',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.moments.v1.MomentAudience',
      '10': 'audience'
    },
  ],
};

/// Descriptor for `PostMomentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List postMomentRequestDescriptor = $convert.base64Decode(
    'ChFQb3N0TW9tZW50UmVxdWVzdBIiCg1iYWNrX2Fzc2V0X2lkGAEgASgJUgtiYWNrQXNzZXRJZB'
    'IkCg5mcm9udF9hc3NldF9pZBgCIAEoCVIMZnJvbnRBc3NldElkEhgKB2NhcHRpb24YAyABKAlS'
    'B2NhcHRpb24SNAoIbG9jYXRpb24YBCABKAsyGC50b2t1bHkuY29tbW9uLnYxLkxhdExuZ1IIbG'
    '9jYXRpb24SGAoHcmV0YWtlcxgFIAEoBVIHcmV0YWtlcxI9CghhdWRpZW5jZRgGIAEoDjIhLnRv'
    'a3VseS5tb21lbnRzLnYxLk1vbWVudEF1ZGllbmNlUghhdWRpZW5jZQ==');

@$core.Deprecated('Use postMomentResponseDescriptor instead')
const PostMomentResponse$json = {
  '1': 'PostMomentResponse',
  '2': [
    {
      '1': 'moment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.Moment',
      '10': 'moment'
    },
  ],
};

/// Descriptor for `PostMomentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List postMomentResponseDescriptor = $convert.base64Decode(
    'ChJQb3N0TW9tZW50UmVzcG9uc2USMQoGbW9tZW50GAEgASgLMhkudG9rdWx5Lm1vbWVudHMudj'
    'EuTW9tZW50UgZtb21lbnQ=');

@$core.Deprecated('Use deleteMomentRequestDescriptor instead')
const DeleteMomentRequest$json = {
  '1': 'DeleteMomentRequest',
  '2': [
    {'1': 'moment_id', '3': 1, '4': 1, '5': 9, '10': 'momentId'},
  ],
};

/// Descriptor for `DeleteMomentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteMomentRequestDescriptor =
    $convert.base64Decode(
        'ChNEZWxldGVNb21lbnRSZXF1ZXN0EhsKCW1vbWVudF9pZBgBIAEoCVIIbW9tZW50SWQ=');

@$core.Deprecated('Use deleteMomentResponseDescriptor instead')
const DeleteMomentResponse$json = {
  '1': 'DeleteMomentResponse',
};

/// Descriptor for `DeleteMomentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteMomentResponseDescriptor =
    $convert.base64Decode('ChREZWxldGVNb21lbnRSZXNwb25zZQ==');

@$core.Deprecated('Use getMomentRequestDescriptor instead')
const GetMomentRequest$json = {
  '1': 'GetMomentRequest',
  '2': [
    {'1': 'moment_id', '3': 1, '4': 1, '5': 9, '10': 'momentId'},
  ],
};

/// Descriptor for `GetMomentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMomentRequestDescriptor = $convert.base64Decode(
    'ChBHZXRNb21lbnRSZXF1ZXN0EhsKCW1vbWVudF9pZBgBIAEoCVIIbW9tZW50SWQ=');

@$core.Deprecated('Use getMomentResponseDescriptor instead')
const GetMomentResponse$json = {
  '1': 'GetMomentResponse',
  '2': [
    {
      '1': 'moment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.Moment',
      '10': 'moment'
    },
  ],
};

/// Descriptor for `GetMomentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMomentResponseDescriptor = $convert.base64Decode(
    'ChFHZXRNb21lbnRSZXNwb25zZRIxCgZtb21lbnQYASABKAsyGS50b2t1bHkubW9tZW50cy52MS'
    '5Nb21lbnRSBm1vbWVudA==');

@$core.Deprecated('Use listFriendMomentsRequestDescriptor instead')
const ListFriendMomentsRequest$json = {
  '1': 'ListFriendMomentsRequest',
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

/// Descriptor for `ListFriendMomentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendMomentsRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0RnJpZW5kTW9tZW50c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listFriendMomentsResponseDescriptor instead')
const ListFriendMomentsResponse$json = {
  '1': 'ListFriendMomentsResponse',
  '2': [
    {
      '1': 'moments',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.moments.v1.Moment',
      '10': 'moments'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'unlocked', '3': 3, '4': 1, '5': 8, '10': 'unlocked'},
  ],
};

/// Descriptor for `ListFriendMomentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendMomentsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0RnJpZW5kTW9tZW50c1Jlc3BvbnNlEjMKB21vbWVudHMYASADKAsyGS50b2t1bHkubW'
    '9tZW50cy52MS5Nb21lbnRSB21vbWVudHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
    'djEuUGFnZUluZm9SBHBhZ2USGgoIdW5sb2NrZWQYAyABKAhSCHVubG9ja2Vk');

@$core.Deprecated('Use listMapMomentsRequestDescriptor instead')
const ListMapMomentsRequest$json = {
  '1': 'ListMapMomentsRequest',
};

/// Descriptor for `ListMapMomentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMapMomentsRequestDescriptor =
    $convert.base64Decode('ChVMaXN0TWFwTW9tZW50c1JlcXVlc3Q=');

@$core.Deprecated('Use listMapMomentsResponseDescriptor instead')
const ListMapMomentsResponse$json = {
  '1': 'ListMapMomentsResponse',
  '2': [
    {
      '1': 'moments',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.moments.v1.Moment',
      '10': 'moments'
    },
    {'1': 'unlocked', '3': 2, '4': 1, '5': 8, '10': 'unlocked'},
  ],
};

/// Descriptor for `ListMapMomentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMapMomentsResponseDescriptor =
    $convert.base64Decode(
        'ChZMaXN0TWFwTW9tZW50c1Jlc3BvbnNlEjMKB21vbWVudHMYASADKAsyGS50b2t1bHkubW9tZW'
        '50cy52MS5Nb21lbnRSB21vbWVudHMSGgoIdW5sb2NrZWQYAiABKAhSCHVubG9ja2Vk');

@$core.Deprecated('Use getCalendarRequestDescriptor instead')
const GetCalendarRequest$json = {
  '1': 'GetCalendarRequest',
  '2': [
    {'1': 'year', '3': 1, '4': 1, '5': 5, '10': 'year'},
    {'1': 'month', '3': 2, '4': 1, '5': 5, '10': 'month'},
  ],
};

/// Descriptor for `GetCalendarRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCalendarRequestDescriptor = $convert.base64Decode(
    'ChJHZXRDYWxlbmRhclJlcXVlc3QSEgoEeWVhchgBIAEoBVIEeWVhchIUCgVtb250aBgCIAEoBV'
    'IFbW9udGg=');

@$core.Deprecated('Use calendarDayDescriptor instead')
const CalendarDay$json = {
  '1': 'CalendarDay',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'moment_id', '3': 2, '4': 1, '5': 9, '10': 'momentId'},
    {
      '1': 'back',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'back'
    },
    {'1': 'late_seconds', '3': 4, '4': 1, '5': 3, '10': 'lateSeconds'},
  ],
};

/// Descriptor for `CalendarDay`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List calendarDayDescriptor = $convert.base64Decode(
    'CgtDYWxlbmRhckRheRISCgRkYXRlGAEgASgJUgRkYXRlEhsKCW1vbWVudF9pZBgCIAEoCVIIbW'
    '9tZW50SWQSKwoEYmFjaxgDIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBGJhY2sSIQoM'
    'bGF0ZV9zZWNvbmRzGAQgASgDUgtsYXRlU2Vjb25kcw==');

@$core.Deprecated('Use getCalendarResponseDescriptor instead')
const GetCalendarResponse$json = {
  '1': 'GetCalendarResponse',
  '2': [
    {
      '1': 'days',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.moments.v1.CalendarDay',
      '10': 'days'
    },
    {'1': 'posted_count', '3': 2, '4': 1, '5': 5, '10': 'postedCount'},
    {'1': 'on_time_count', '3': 3, '4': 1, '5': 5, '10': 'onTimeCount'},
  ],
};

/// Descriptor for `GetCalendarResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCalendarResponseDescriptor = $convert.base64Decode(
    'ChNHZXRDYWxlbmRhclJlc3BvbnNlEjIKBGRheXMYASADKAsyHi50b2t1bHkubW9tZW50cy52MS'
    '5DYWxlbmRhckRheVIEZGF5cxIhCgxwb3N0ZWRfY291bnQYAiABKAVSC3Bvc3RlZENvdW50EiIK'
    'DW9uX3RpbWVfY291bnQYAyABKAVSC29uVGltZUNvdW50');

@$core.Deprecated('Use getMomentSettingsRequestDescriptor instead')
const GetMomentSettingsRequest$json = {
  '1': 'GetMomentSettingsRequest',
};

/// Descriptor for `GetMomentSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMomentSettingsRequestDescriptor =
    $convert.base64Decode('ChhHZXRNb21lbnRTZXR0aW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use getMomentSettingsResponseDescriptor instead')
const GetMomentSettingsResponse$json = {
  '1': 'GetMomentSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetMomentSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMomentSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChlHZXRNb21lbnRTZXR0aW5nc1Jlc3BvbnNlEj0KCHNldHRpbmdzGAEgASgLMiEudG9rdWx5Lm'
        '1vbWVudHMudjEuTW9tZW50U2V0dGluZ3NSCHNldHRpbmdz');

@$core.Deprecated('Use updateMomentSettingsRequestDescriptor instead')
const UpdateMomentSettingsRequest$json = {
  '1': 'UpdateMomentSettingsRequest',
  '2': [
    {
      '1': 'share_location',
      '3': 1,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'shareLocation',
      '17': true
    },
    {
      '1': 'audience',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.moments.v1.MomentAudience',
      '10': 'audience'
    },
    {
      '1': 'prompts',
      '3': 3,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'prompts',
      '17': true
    },
  ],
  '8': [
    {'1': '_share_location'},
    {'1': '_prompts'},
  ],
};

/// Descriptor for `UpdateMomentSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateMomentSettingsRequestDescriptor = $convert.base64Decode(
    'ChtVcGRhdGVNb21lbnRTZXR0aW5nc1JlcXVlc3QSKgoOc2hhcmVfbG9jYXRpb24YASABKAhIAF'
    'INc2hhcmVMb2NhdGlvbogBARI9CghhdWRpZW5jZRgCIAEoDjIhLnRva3VseS5tb21lbnRzLnYx'
    'Lk1vbWVudEF1ZGllbmNlUghhdWRpZW5jZRIdCgdwcm9tcHRzGAMgASgISAFSB3Byb21wdHOIAQ'
    'FCEQoPX3NoYXJlX2xvY2F0aW9uQgoKCF9wcm9tcHRz');

@$core.Deprecated('Use updateMomentSettingsResponseDescriptor instead')
const UpdateMomentSettingsResponse$json = {
  '1': 'UpdateMomentSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateMomentSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateMomentSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChxVcGRhdGVNb21lbnRTZXR0aW5nc1Jlc3BvbnNlEj0KCHNldHRpbmdzGAEgASgLMiEudG9rdW'
        'x5Lm1vbWVudHMudjEuTW9tZW50U2V0dGluZ3NSCHNldHRpbmdz');

@$core.Deprecated('Use reactRequestDescriptor instead')
const ReactRequest$json = {
  '1': 'ReactRequest',
  '2': [
    {'1': 'moment_id', '3': 1, '4': 1, '5': 9, '10': 'momentId'},
    {
      '1': 'realmoji',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.moments.v1.RealmojiEmoji',
      '9': 0,
      '10': 'realmoji'
    },
    {'1': 'stamp_id', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'stampId'},
    {'1': 'asset_id', '3': 4, '4': 1, '5': 9, '10': 'assetId'},
  ],
  '8': [
    {'1': 'reaction'},
  ],
};

/// Descriptor for `ReactRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactRequestDescriptor = $convert.base64Decode(
    'CgxSZWFjdFJlcXVlc3QSGwoJbW9tZW50X2lkGAEgASgJUghtb21lbnRJZBI+CghyZWFsbW9qaR'
    'gCIAEoDjIgLnRva3VseS5tb21lbnRzLnYxLlJlYWxtb2ppRW1vamlIAFIIcmVhbG1vamkSGwoI'
    'c3RhbXBfaWQYAyABKAlIAFIHc3RhbXBJZBIZCghhc3NldF9pZBgEIAEoCVIHYXNzZXRJZEIKCg'
    'hyZWFjdGlvbg==');

@$core.Deprecated('Use reactResponseDescriptor instead')
const ReactResponse$json = {
  '1': 'ReactResponse',
  '2': [
    {
      '1': 'reaction',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentReaction',
      '10': 'reaction'
    },
  ],
};

/// Descriptor for `ReactResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactResponseDescriptor = $convert.base64Decode(
    'Cg1SZWFjdFJlc3BvbnNlEj0KCHJlYWN0aW9uGAEgASgLMiEudG9rdWx5Lm1vbWVudHMudjEuTW'
    '9tZW50UmVhY3Rpb25SCHJlYWN0aW9u');

@$core.Deprecated('Use removeReactionRequestDescriptor instead')
const RemoveReactionRequest$json = {
  '1': 'RemoveReactionRequest',
  '2': [
    {'1': 'moment_id', '3': 1, '4': 1, '5': 9, '10': 'momentId'},
  ],
};

/// Descriptor for `RemoveReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeReactionRequestDescriptor = $convert.base64Decode(
    'ChVSZW1vdmVSZWFjdGlvblJlcXVlc3QSGwoJbW9tZW50X2lkGAEgASgJUghtb21lbnRJZA==');

@$core.Deprecated('Use removeReactionResponseDescriptor instead')
const RemoveReactionResponse$json = {
  '1': 'RemoveReactionResponse',
};

/// Descriptor for `RemoveReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeReactionResponseDescriptor =
    $convert.base64Decode('ChZSZW1vdmVSZWFjdGlvblJlc3BvbnNl');

@$core.Deprecated('Use listReactionsRequestDescriptor instead')
const ListReactionsRequest$json = {
  '1': 'ListReactionsRequest',
  '2': [
    {'1': 'moment_id', '3': 1, '4': 1, '5': 9, '10': 'momentId'},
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

/// Descriptor for `ListReactionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReactionsRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0UmVhY3Rpb25zUmVxdWVzdBIbCgltb21lbnRfaWQYASABKAlSCG1vbWVudElkEjEKBH'
    'BhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listReactionsResponseDescriptor instead')
const ListReactionsResponse$json = {
  '1': 'ListReactionsResponse',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentReaction',
      '10': 'reactions'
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
    'ChVMaXN0UmVhY3Rpb25zUmVzcG9uc2USPwoJcmVhY3Rpb25zGAEgAygLMiEudG9rdWx5Lm1vbW'
    'VudHMudjEuTW9tZW50UmVhY3Rpb25SCXJlYWN0aW9ucxIuCgRwYWdlGAIgASgLMhoudG9rdWx5'
    'LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listRealmojisRequestDescriptor instead')
const ListRealmojisRequest$json = {
  '1': 'ListRealmojisRequest',
};

/// Descriptor for `ListRealmojisRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRealmojisRequestDescriptor =
    $convert.base64Decode('ChRMaXN0UmVhbG1vamlzUmVxdWVzdA==');

@$core.Deprecated('Use listRealmojisResponseDescriptor instead')
const ListRealmojisResponse$json = {
  '1': 'ListRealmojisResponse',
  '2': [
    {
      '1': 'realmojis',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.moments.v1.Realmoji',
      '10': 'realmojis'
    },
  ],
};

/// Descriptor for `ListRealmojisResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRealmojisResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0UmVhbG1vamlzUmVzcG9uc2USOQoJcmVhbG1vamlzGAEgAygLMhsudG9rdWx5Lm1vbW'
    'VudHMudjEuUmVhbG1vamlSCXJlYWxtb2ppcw==');

@$core.Deprecated('Use setRealmojiRequestDescriptor instead')
const SetRealmojiRequest$json = {
  '1': 'SetRealmojiRequest',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.moments.v1.RealmojiEmoji',
      '10': 'emoji'
    },
    {'1': 'asset_id', '3': 2, '4': 1, '5': 9, '10': 'assetId'},
  ],
};

/// Descriptor for `SetRealmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setRealmojiRequestDescriptor = $convert.base64Decode(
    'ChJTZXRSZWFsbW9qaVJlcXVlc3QSNgoFZW1vamkYASABKA4yIC50b2t1bHkubW9tZW50cy52MS'
    '5SZWFsbW9qaUVtb2ppUgVlbW9qaRIZCghhc3NldF9pZBgCIAEoCVIHYXNzZXRJZA==');

@$core.Deprecated('Use setRealmojiResponseDescriptor instead')
const SetRealmojiResponse$json = {
  '1': 'SetRealmojiResponse',
  '2': [
    {
      '1': 'realmoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.Realmoji',
      '10': 'realmoji'
    },
  ],
};

/// Descriptor for `SetRealmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setRealmojiResponseDescriptor = $convert.base64Decode(
    'ChNTZXRSZWFsbW9qaVJlc3BvbnNlEjcKCHJlYWxtb2ppGAEgASgLMhsudG9rdWx5Lm1vbWVudH'
    'MudjEuUmVhbG1vamlSCHJlYWxtb2pp');

@$core.Deprecated('Use deleteRealmojiRequestDescriptor instead')
const DeleteRealmojiRequest$json = {
  '1': 'DeleteRealmojiRequest',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.moments.v1.RealmojiEmoji',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `DeleteRealmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteRealmojiRequestDescriptor = $convert.base64Decode(
    'ChVEZWxldGVSZWFsbW9qaVJlcXVlc3QSNgoFZW1vamkYASABKA4yIC50b2t1bHkubW9tZW50cy'
    '52MS5SZWFsbW9qaUVtb2ppUgVlbW9qaQ==');

@$core.Deprecated('Use deleteRealmojiResponseDescriptor instead')
const DeleteRealmojiResponse$json = {
  '1': 'DeleteRealmojiResponse',
};

/// Descriptor for `DeleteRealmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteRealmojiResponseDescriptor =
    $convert.base64Decode('ChZEZWxldGVSZWFsbW9qaVJlc3BvbnNl');

@$core.Deprecated('Use promptRegionDescriptor instead')
const PromptRegion$json = {
  '1': 'PromptRegion',
  '2': [
    {'1': 'region', '3': 1, '4': 1, '5': 9, '10': 'region'},
    {'1': 'date', '3': 2, '4': 1, '5': 9, '10': 'date'},
    {
      '1': 'sent_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'sentAt'
    },
    {'1': 'sent_by', '3': 4, '4': 1, '5': 9, '10': 'sentBy'},
  ],
};

/// Descriptor for `PromptRegion`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List promptRegionDescriptor = $convert.base64Decode(
    'CgxQcm9tcHRSZWdpb24SFgoGcmVnaW9uGAEgASgJUgZyZWdpb24SEgoEZGF0ZRgCIAEoCVIEZG'
    'F0ZRIzCgdzZW50X2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIGc2VudEF0'
    'EhcKB3NlbnRfYnkYBCABKAlSBnNlbnRCeQ==');

@$core.Deprecated('Use listPromptRegionsRequestDescriptor instead')
const ListPromptRegionsRequest$json = {
  '1': 'ListPromptRegionsRequest',
};

/// Descriptor for `ListPromptRegionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPromptRegionsRequestDescriptor =
    $convert.base64Decode('ChhMaXN0UHJvbXB0UmVnaW9uc1JlcXVlc3Q=');

@$core.Deprecated('Use listPromptRegionsResponseDescriptor instead')
const ListPromptRegionsResponse$json = {
  '1': 'ListPromptRegionsResponse',
  '2': [
    {
      '1': 'regions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.moments.v1.PromptRegion',
      '10': 'regions'
    },
  ],
};

/// Descriptor for `ListPromptRegionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPromptRegionsResponseDescriptor =
    $convert.base64Decode(
        'ChlMaXN0UHJvbXB0UmVnaW9uc1Jlc3BvbnNlEjkKB3JlZ2lvbnMYASADKAsyHy50b2t1bHkubW'
        '9tZW50cy52MS5Qcm9tcHRSZWdpb25SB3JlZ2lvbnM=');

@$core.Deprecated('Use sendPromptNowRequestDescriptor instead')
const SendPromptNowRequest$json = {
  '1': 'SendPromptNowRequest',
  '2': [
    {'1': 'region', '3': 1, '4': 1, '5': 9, '10': 'region'},
  ],
};

/// Descriptor for `SendPromptNowRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendPromptNowRequestDescriptor =
    $convert.base64Decode(
        'ChRTZW5kUHJvbXB0Tm93UmVxdWVzdBIWCgZyZWdpb24YASABKAlSBnJlZ2lvbg==');

@$core.Deprecated('Use sendPromptNowResponseDescriptor instead')
const SendPromptNowResponse$json = {
  '1': 'SendPromptNowResponse',
  '2': [
    {
      '1': 'region',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.PromptRegion',
      '10': 'region'
    },
  ],
};

/// Descriptor for `SendPromptNowResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendPromptNowResponseDescriptor = $convert.base64Decode(
    'ChVTZW5kUHJvbXB0Tm93UmVzcG9uc2USNwoGcmVnaW9uGAEgASgLMh8udG9rdWx5Lm1vbWVudH'
    'MudjEuUHJvbXB0UmVnaW9uUgZyZWdpb24=');

@$core.Deprecated('Use momentsEventDescriptor instead')
const MomentsEvent$json = {
  '1': 'MomentsEvent',
  '2': [
    {
      '1': 'prompt',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentDay',
      '9': 0,
      '10': 'prompt'
    },
    {
      '1': 'friend_posted',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentRef',
      '9': 0,
      '10': 'friendPosted'
    },
    {
      '1': 'deleted',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.MomentRef',
      '9': 0,
      '10': 'deleted'
    },
    {
      '1': 'reactions_changed',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.moments.v1.ReactionsChanged',
      '9': 0,
      '10': 'reactionsChanged'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `MomentsEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List momentsEventDescriptor = $convert.base64Decode(
    'CgxNb21lbnRzRXZlbnQSNgoGcHJvbXB0GAEgASgLMhwudG9rdWx5Lm1vbWVudHMudjEuTW9tZW'
    '50RGF5SABSBnByb21wdBJDCg1mcmllbmRfcG9zdGVkGAIgASgLMhwudG9rdWx5Lm1vbWVudHMu'
    'djEuTW9tZW50UmVmSABSDGZyaWVuZFBvc3RlZBI4CgdkZWxldGVkGAMgASgLMhwudG9rdWx5Lm'
    '1vbWVudHMudjEuTW9tZW50UmVmSABSB2RlbGV0ZWQSUgoRcmVhY3Rpb25zX2NoYW5nZWQYBCAB'
    'KAsyIy50b2t1bHkubW9tZW50cy52MS5SZWFjdGlvbnNDaGFuZ2VkSABSEHJlYWN0aW9uc0NoYW'
    '5nZWRCBwoFZXZlbnQ=');

@$core.Deprecated('Use momentRefDescriptor instead')
const MomentRef$json = {
  '1': 'MomentRef',
  '2': [
    {'1': 'moment_id', '3': 1, '4': 1, '5': 9, '10': 'momentId'},
    {'1': 'author_id', '3': 2, '4': 1, '5': 9, '10': 'authorId'},
  ],
};

/// Descriptor for `MomentRef`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List momentRefDescriptor = $convert.base64Decode(
    'CglNb21lbnRSZWYSGwoJbW9tZW50X2lkGAEgASgJUghtb21lbnRJZBIbCglhdXRob3JfaWQYAi'
    'ABKAlSCGF1dGhvcklk');

@$core.Deprecated('Use reactionsChangedDescriptor instead')
const ReactionsChanged$json = {
  '1': 'ReactionsChanged',
  '2': [
    {'1': 'moment_id', '3': 1, '4': 1, '5': 9, '10': 'momentId'},
    {'1': 'reaction_count', '3': 2, '4': 1, '5': 5, '10': 'reactionCount'},
  ],
};

/// Descriptor for `ReactionsChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionsChangedDescriptor = $convert.base64Decode(
    'ChBSZWFjdGlvbnNDaGFuZ2VkEhsKCW1vbWVudF9pZBgBIAEoCVIIbW9tZW50SWQSJQoOcmVhY3'
    'Rpb25fY291bnQYAiABKAVSDXJlYWN0aW9uQ291bnQ=');

const $core.Map<$core.String, $core.dynamic> MomentServiceBase$json = {
  '1': 'MomentService',
  '2': [
    {
      '1': 'GetToday',
      '2': '.tokuly.moments.v1.GetTodayRequest',
      '3': '.tokuly.moments.v1.GetTodayResponse'
    },
    {
      '1': 'PostMoment',
      '2': '.tokuly.moments.v1.PostMomentRequest',
      '3': '.tokuly.moments.v1.PostMomentResponse'
    },
    {
      '1': 'DeleteMoment',
      '2': '.tokuly.moments.v1.DeleteMomentRequest',
      '3': '.tokuly.moments.v1.DeleteMomentResponse'
    },
    {
      '1': 'GetMoment',
      '2': '.tokuly.moments.v1.GetMomentRequest',
      '3': '.tokuly.moments.v1.GetMomentResponse'
    },
    {
      '1': 'ListFriendMoments',
      '2': '.tokuly.moments.v1.ListFriendMomentsRequest',
      '3': '.tokuly.moments.v1.ListFriendMomentsResponse'
    },
    {
      '1': 'ListMapMoments',
      '2': '.tokuly.moments.v1.ListMapMomentsRequest',
      '3': '.tokuly.moments.v1.ListMapMomentsResponse'
    },
    {
      '1': 'GetCalendar',
      '2': '.tokuly.moments.v1.GetCalendarRequest',
      '3': '.tokuly.moments.v1.GetCalendarResponse'
    },
    {
      '1': 'GetMomentSettings',
      '2': '.tokuly.moments.v1.GetMomentSettingsRequest',
      '3': '.tokuly.moments.v1.GetMomentSettingsResponse'
    },
    {
      '1': 'UpdateMomentSettings',
      '2': '.tokuly.moments.v1.UpdateMomentSettingsRequest',
      '3': '.tokuly.moments.v1.UpdateMomentSettingsResponse'
    },
  ],
};

@$core.Deprecated('Use momentServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MomentServiceBase$messageJson = {
  '.tokuly.moments.v1.GetTodayRequest': GetTodayRequest$json,
  '.tokuly.moments.v1.GetTodayResponse': GetTodayResponse$json,
  '.tokuly.moments.v1.MomentDay': MomentDay$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.moments.v1.Moment': Moment$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.common.v1.LatLng': $1.LatLng$json,
  '.tokuly.moments.v1.MomentReaction': MomentReaction$json,
  '.tokuly.moments.v1.Realmoji': Realmoji$json,
  '.tokuly.common.v1.StampRef': $1.StampRef$json,
  '.tokuly.moments.v1.MomentSettings': MomentSettings$json,
  '.tokuly.moments.v1.PostMomentRequest': PostMomentRequest$json,
  '.tokuly.moments.v1.PostMomentResponse': PostMomentResponse$json,
  '.tokuly.moments.v1.DeleteMomentRequest': DeleteMomentRequest$json,
  '.tokuly.moments.v1.DeleteMomentResponse': DeleteMomentResponse$json,
  '.tokuly.moments.v1.GetMomentRequest': GetMomentRequest$json,
  '.tokuly.moments.v1.GetMomentResponse': GetMomentResponse$json,
  '.tokuly.moments.v1.ListFriendMomentsRequest': ListFriendMomentsRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.moments.v1.ListFriendMomentsResponse':
      ListFriendMomentsResponse$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.moments.v1.ListMapMomentsRequest': ListMapMomentsRequest$json,
  '.tokuly.moments.v1.ListMapMomentsResponse': ListMapMomentsResponse$json,
  '.tokuly.moments.v1.GetCalendarRequest': GetCalendarRequest$json,
  '.tokuly.moments.v1.GetCalendarResponse': GetCalendarResponse$json,
  '.tokuly.moments.v1.CalendarDay': CalendarDay$json,
  '.tokuly.moments.v1.GetMomentSettingsRequest': GetMomentSettingsRequest$json,
  '.tokuly.moments.v1.GetMomentSettingsResponse':
      GetMomentSettingsResponse$json,
  '.tokuly.moments.v1.UpdateMomentSettingsRequest':
      UpdateMomentSettingsRequest$json,
  '.tokuly.moments.v1.UpdateMomentSettingsResponse':
      UpdateMomentSettingsResponse$json,
};

/// Descriptor for `MomentService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List momentServiceDescriptor = $convert.base64Decode(
    'Cg1Nb21lbnRTZXJ2aWNlElMKCEdldFRvZGF5EiIudG9rdWx5Lm1vbWVudHMudjEuR2V0VG9kYX'
    'lSZXF1ZXN0GiMudG9rdWx5Lm1vbWVudHMudjEuR2V0VG9kYXlSZXNwb25zZRJZCgpQb3N0TW9t'
    'ZW50EiQudG9rdWx5Lm1vbWVudHMudjEuUG9zdE1vbWVudFJlcXVlc3QaJS50b2t1bHkubW9tZW'
    '50cy52MS5Qb3N0TW9tZW50UmVzcG9uc2USXwoMRGVsZXRlTW9tZW50EiYudG9rdWx5Lm1vbWVu'
    'dHMudjEuRGVsZXRlTW9tZW50UmVxdWVzdBonLnRva3VseS5tb21lbnRzLnYxLkRlbGV0ZU1vbW'
    'VudFJlc3BvbnNlElYKCUdldE1vbWVudBIjLnRva3VseS5tb21lbnRzLnYxLkdldE1vbWVudFJl'
    'cXVlc3QaJC50b2t1bHkubW9tZW50cy52MS5HZXRNb21lbnRSZXNwb25zZRJuChFMaXN0RnJpZW'
    '5kTW9tZW50cxIrLnRva3VseS5tb21lbnRzLnYxLkxpc3RGcmllbmRNb21lbnRzUmVxdWVzdBos'
    'LnRva3VseS5tb21lbnRzLnYxLkxpc3RGcmllbmRNb21lbnRzUmVzcG9uc2USZQoOTGlzdE1hcE'
    '1vbWVudHMSKC50b2t1bHkubW9tZW50cy52MS5MaXN0TWFwTW9tZW50c1JlcXVlc3QaKS50b2t1'
    'bHkubW9tZW50cy52MS5MaXN0TWFwTW9tZW50c1Jlc3BvbnNlElwKC0dldENhbGVuZGFyEiUudG'
    '9rdWx5Lm1vbWVudHMudjEuR2V0Q2FsZW5kYXJSZXF1ZXN0GiYudG9rdWx5Lm1vbWVudHMudjEu'
    'R2V0Q2FsZW5kYXJSZXNwb25zZRJuChFHZXRNb21lbnRTZXR0aW5ncxIrLnRva3VseS5tb21lbn'
    'RzLnYxLkdldE1vbWVudFNldHRpbmdzUmVxdWVzdBosLnRva3VseS5tb21lbnRzLnYxLkdldE1v'
    'bWVudFNldHRpbmdzUmVzcG9uc2USdwoUVXBkYXRlTW9tZW50U2V0dGluZ3MSLi50b2t1bHkubW'
    '9tZW50cy52MS5VcGRhdGVNb21lbnRTZXR0aW5nc1JlcXVlc3QaLy50b2t1bHkubW9tZW50cy52'
    'MS5VcGRhdGVNb21lbnRTZXR0aW5nc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> MomentReactionServiceBase$json = {
  '1': 'MomentReactionService',
  '2': [
    {
      '1': 'React',
      '2': '.tokuly.moments.v1.ReactRequest',
      '3': '.tokuly.moments.v1.ReactResponse'
    },
    {
      '1': 'RemoveReaction',
      '2': '.tokuly.moments.v1.RemoveReactionRequest',
      '3': '.tokuly.moments.v1.RemoveReactionResponse'
    },
    {
      '1': 'ListReactions',
      '2': '.tokuly.moments.v1.ListReactionsRequest',
      '3': '.tokuly.moments.v1.ListReactionsResponse'
    },
    {
      '1': 'ListRealmojis',
      '2': '.tokuly.moments.v1.ListRealmojisRequest',
      '3': '.tokuly.moments.v1.ListRealmojisResponse'
    },
    {
      '1': 'SetRealmoji',
      '2': '.tokuly.moments.v1.SetRealmojiRequest',
      '3': '.tokuly.moments.v1.SetRealmojiResponse'
    },
    {
      '1': 'DeleteRealmoji',
      '2': '.tokuly.moments.v1.DeleteRealmojiRequest',
      '3': '.tokuly.moments.v1.DeleteRealmojiResponse'
    },
  ],
};

@$core.Deprecated('Use momentReactionServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MomentReactionServiceBase$messageJson = {
  '.tokuly.moments.v1.ReactRequest': ReactRequest$json,
  '.tokuly.moments.v1.ReactResponse': ReactResponse$json,
  '.tokuly.moments.v1.MomentReaction': MomentReaction$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.moments.v1.Realmoji': Realmoji$json,
  '.tokuly.common.v1.StampRef': $1.StampRef$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.moments.v1.RemoveReactionRequest': RemoveReactionRequest$json,
  '.tokuly.moments.v1.RemoveReactionResponse': RemoveReactionResponse$json,
  '.tokuly.moments.v1.ListReactionsRequest': ListReactionsRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.moments.v1.ListReactionsResponse': ListReactionsResponse$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.moments.v1.ListRealmojisRequest': ListRealmojisRequest$json,
  '.tokuly.moments.v1.ListRealmojisResponse': ListRealmojisResponse$json,
  '.tokuly.moments.v1.SetRealmojiRequest': SetRealmojiRequest$json,
  '.tokuly.moments.v1.SetRealmojiResponse': SetRealmojiResponse$json,
  '.tokuly.moments.v1.DeleteRealmojiRequest': DeleteRealmojiRequest$json,
  '.tokuly.moments.v1.DeleteRealmojiResponse': DeleteRealmojiResponse$json,
};

/// Descriptor for `MomentReactionService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List momentReactionServiceDescriptor = $convert.base64Decode(
    'ChVNb21lbnRSZWFjdGlvblNlcnZpY2USSgoFUmVhY3QSHy50b2t1bHkubW9tZW50cy52MS5SZW'
    'FjdFJlcXVlc3QaIC50b2t1bHkubW9tZW50cy52MS5SZWFjdFJlc3BvbnNlEmUKDlJlbW92ZVJl'
    'YWN0aW9uEigudG9rdWx5Lm1vbWVudHMudjEuUmVtb3ZlUmVhY3Rpb25SZXF1ZXN0GikudG9rdW'
    'x5Lm1vbWVudHMudjEuUmVtb3ZlUmVhY3Rpb25SZXNwb25zZRJiCg1MaXN0UmVhY3Rpb25zEicu'
    'dG9rdWx5Lm1vbWVudHMudjEuTGlzdFJlYWN0aW9uc1JlcXVlc3QaKC50b2t1bHkubW9tZW50cy'
    '52MS5MaXN0UmVhY3Rpb25zUmVzcG9uc2USYgoNTGlzdFJlYWxtb2ppcxInLnRva3VseS5tb21l'
    'bnRzLnYxLkxpc3RSZWFsbW9qaXNSZXF1ZXN0GigudG9rdWx5Lm1vbWVudHMudjEuTGlzdFJlYW'
    'xtb2ppc1Jlc3BvbnNlElwKC1NldFJlYWxtb2ppEiUudG9rdWx5Lm1vbWVudHMudjEuU2V0UmVh'
    'bG1vamlSZXF1ZXN0GiYudG9rdWx5Lm1vbWVudHMudjEuU2V0UmVhbG1vamlSZXNwb25zZRJlCg'
    '5EZWxldGVSZWFsbW9qaRIoLnRva3VseS5tb21lbnRzLnYxLkRlbGV0ZVJlYWxtb2ppUmVxdWVz'
    'dBopLnRva3VseS5tb21lbnRzLnYxLkRlbGV0ZVJlYWxtb2ppUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> MomentAdminServiceBase$json = {
  '1': 'MomentAdminService',
  '2': [
    {
      '1': 'ListPromptRegions',
      '2': '.tokuly.moments.v1.ListPromptRegionsRequest',
      '3': '.tokuly.moments.v1.ListPromptRegionsResponse'
    },
    {
      '1': 'SendPromptNow',
      '2': '.tokuly.moments.v1.SendPromptNowRequest',
      '3': '.tokuly.moments.v1.SendPromptNowResponse'
    },
  ],
};

@$core.Deprecated('Use momentAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MomentAdminServiceBase$messageJson = {
  '.tokuly.moments.v1.ListPromptRegionsRequest': ListPromptRegionsRequest$json,
  '.tokuly.moments.v1.ListPromptRegionsResponse':
      ListPromptRegionsResponse$json,
  '.tokuly.moments.v1.PromptRegion': PromptRegion$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.moments.v1.SendPromptNowRequest': SendPromptNowRequest$json,
  '.tokuly.moments.v1.SendPromptNowResponse': SendPromptNowResponse$json,
};

/// Descriptor for `MomentAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List momentAdminServiceDescriptor = $convert.base64Decode(
    'ChJNb21lbnRBZG1pblNlcnZpY2USbgoRTGlzdFByb21wdFJlZ2lvbnMSKy50b2t1bHkubW9tZW'
    '50cy52MS5MaXN0UHJvbXB0UmVnaW9uc1JlcXVlc3QaLC50b2t1bHkubW9tZW50cy52MS5MaXN0'
    'UHJvbXB0UmVnaW9uc1Jlc3BvbnNlEmIKDVNlbmRQcm9tcHROb3cSJy50b2t1bHkubW9tZW50cy'
    '52MS5TZW5kUHJvbXB0Tm93UmVxdWVzdBooLnRva3VseS5tb21lbnRzLnYxLlNlbmRQcm9tcHRO'
    'b3dSZXNwb25zZQ==');
