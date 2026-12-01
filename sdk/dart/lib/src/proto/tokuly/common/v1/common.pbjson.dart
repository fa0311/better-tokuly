// This is a generated file - do not edit.
//
// Generated from tokuly/common/v1/common.proto.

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

@$core.Deprecated('Use visibilityDescriptor instead')
const Visibility$json = {
  '1': 'Visibility',
  '2': [
    {'1': 'VISIBILITY_UNSPECIFIED', '2': 0},
    {'1': 'VISIBILITY_PUBLIC', '2': 1},
    {'1': 'VISIBILITY_NO_FEED', '2': 2},
    {'1': 'VISIBILITY_UNLISTED', '2': 3},
    {'1': 'VISIBILITY_FRIENDS', '2': 4},
    {'1': 'VISIBILITY_PRIVATE', '2': 5},
    {'1': 'VISIBILITY_FOLLOWERS', '2': 6},
    {'1': 'VISIBILITY_CLOSE_FRIENDS', '2': 7},
    {'1': 'VISIBILITY_CIRCLE', '2': 8},
  ],
};

/// Descriptor for `Visibility`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List visibilityDescriptor = $convert.base64Decode(
    'CgpWaXNpYmlsaXR5EhoKFlZJU0lCSUxJVFlfVU5TUEVDSUZJRUQQABIVChFWSVNJQklMSVRZX1'
    'BVQkxJQxABEhYKElZJU0lCSUxJVFlfTk9fRkVFRBACEhcKE1ZJU0lCSUxJVFlfVU5MSVNURUQQ'
    'AxIWChJWSVNJQklMSVRZX0ZSSUVORFMQBBIWChJWSVNJQklMSVRZX1BSSVZBVEUQBRIYChRWSV'
    'NJQklMSVRZX0ZPTExPV0VSUxAGEhwKGFZJU0lCSUxJVFlfQ0xPU0VfRlJJRU5EUxAHEhUKEVZJ'
    'U0lCSUxJVFlfQ0lSQ0xFEAg=');

@$core.Deprecated('Use subjectTypeDescriptor instead')
const SubjectType$json = {
  '1': 'SubjectType',
  '2': [
    {'1': 'SUBJECT_TYPE_UNSPECIFIED', '2': 0},
    {'1': 'SUBJECT_TYPE_USER', '2': 1},
    {'1': 'SUBJECT_TYPE_CHANNEL', '2': 2},
    {'1': 'SUBJECT_TYPE_NOTE', '2': 3},
    {'1': 'SUBJECT_TYPE_STORY', '2': 4},
    {'1': 'SUBJECT_TYPE_VIDEO', '2': 5},
    {'1': 'SUBJECT_TYPE_SHORT', '2': 6},
    {'1': 'SUBJECT_TYPE_LIVE_STREAM', '2': 7},
    {'1': 'SUBJECT_TYPE_CLIP', '2': 8},
    {'1': 'SUBJECT_TYPE_PLAYLIST', '2': 9},
    {'1': 'SUBJECT_TYPE_COMMENT', '2': 10},
    {'1': 'SUBJECT_TYPE_CHAT_MESSAGE', '2': 11},
    {'1': 'SUBJECT_TYPE_LIVE_CHAT_MESSAGE', '2': 12},
    {'1': 'SUBJECT_TYPE_STAMP_PACK', '2': 13},
    {'1': 'SUBJECT_TYPE_STAMP', '2': 14},
    {'1': 'SUBJECT_TYPE_PLACE', '2': 15},
    {'1': 'SUBJECT_TYPE_NEWS_ARTICLE', '2': 16},
    {'1': 'SUBJECT_TYPE_CUSTOM_EMOJI', '2': 17},
    {'1': 'SUBJECT_TYPE_QUESTION', '2': 18},
    {'1': 'SUBJECT_TYPE_PLAN', '2': 19},
    {'1': 'SUBJECT_TYPE_SPACE', '2': 20},
    {'1': 'SUBJECT_TYPE_COMMUNITY', '2': 21},
    {'1': 'SUBJECT_TYPE_COMMUNITY_THREAD', '2': 22},
    {'1': 'SUBJECT_TYPE_COMMUNITY_REPLY', '2': 23},
    {'1': 'SUBJECT_TYPE_COMMUNITY_EVENT', '2': 24},
    {'1': 'SUBJECT_TYPE_STUDY_ROOM', '2': 25},
    {'1': 'SUBJECT_TYPE_APP', '2': 26},
    {'1': 'SUBJECT_TYPE_MOMENT', '2': 27},
    {'1': 'SUBJECT_TYPE_MOMENT_REACTION', '2': 28},
    {'1': 'SUBJECT_TYPE_REMOTE_ACCOUNT', '2': 29},
  ],
};

/// Descriptor for `SubjectType`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List subjectTypeDescriptor = $convert.base64Decode(
    'CgtTdWJqZWN0VHlwZRIcChhTVUJKRUNUX1RZUEVfVU5TUEVDSUZJRUQQABIVChFTVUJKRUNUX1'
    'RZUEVfVVNFUhABEhgKFFNVQkpFQ1RfVFlQRV9DSEFOTkVMEAISFQoRU1VCSkVDVF9UWVBFX05P'
    'VEUQAxIWChJTVUJKRUNUX1RZUEVfU1RPUlkQBBIWChJTVUJKRUNUX1RZUEVfVklERU8QBRIWCh'
    'JTVUJKRUNUX1RZUEVfU0hPUlQQBhIcChhTVUJKRUNUX1RZUEVfTElWRV9TVFJFQU0QBxIVChFT'
    'VUJKRUNUX1RZUEVfQ0xJUBAIEhkKFVNVQkpFQ1RfVFlQRV9QTEFZTElTVBAJEhgKFFNVQkpFQ1'
    'RfVFlQRV9DT01NRU5UEAoSHQoZU1VCSkVDVF9UWVBFX0NIQVRfTUVTU0FHRRALEiIKHlNVQkpF'
    'Q1RfVFlQRV9MSVZFX0NIQVRfTUVTU0FHRRAMEhsKF1NVQkpFQ1RfVFlQRV9TVEFNUF9QQUNLEA'
    '0SFgoSU1VCSkVDVF9UWVBFX1NUQU1QEA4SFgoSU1VCSkVDVF9UWVBFX1BMQUNFEA8SHQoZU1VC'
    'SkVDVF9UWVBFX05FV1NfQVJUSUNMRRAQEh0KGVNVQkpFQ1RfVFlQRV9DVVNUT01fRU1PSkkQER'
    'IZChVTVUJKRUNUX1RZUEVfUVVFU1RJT04QEhIVChFTVUJKRUNUX1RZUEVfUExBThATEhYKElNV'
    'QkpFQ1RfVFlQRV9TUEFDRRAUEhoKFlNVQkpFQ1RfVFlQRV9DT01NVU5JVFkQFRIhCh1TVUJKRU'
    'NUX1RZUEVfQ09NTVVOSVRZX1RIUkVBRBAWEiAKHFNVQkpFQ1RfVFlQRV9DT01NVU5JVFlfUkVQ'
    'TFkQFxIgChxTVUJKRUNUX1RZUEVfQ09NTVVOSVRZX0VWRU5UEBgSGwoXU1VCSkVDVF9UWVBFX1'
    'NUVURZX1JPT00QGRIUChBTVUJKRUNUX1RZUEVfQVBQEBoSFwoTU1VCSkVDVF9UWVBFX01PTUVO'
    'VBAbEiAKHFNVQkpFQ1RfVFlQRV9NT01FTlRfUkVBQ1RJT04QHBIfChtTVUJKRUNUX1RZUEVfUk'
    'VNT1RFX0FDQ09VTlQQHQ==');

@$core.Deprecated('Use stampFormatDescriptor instead')
const StampFormat$json = {
  '1': 'StampFormat',
  '2': [
    {'1': 'STAMP_FORMAT_UNSPECIFIED', '2': 0},
    {'1': 'STAMP_FORMAT_STATIC', '2': 1},
    {'1': 'STAMP_FORMAT_ANIMATED', '2': 2},
    {'1': 'STAMP_FORMAT_LOTTIE', '2': 3},
  ],
};

/// Descriptor for `StampFormat`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List stampFormatDescriptor = $convert.base64Decode(
    'CgtTdGFtcEZvcm1hdBIcChhTVEFNUF9GT1JNQVRfVU5TUEVDSUZJRUQQABIXChNTVEFNUF9GT1'
    'JNQVRfU1RBVElDEAESGQoVU1RBTVBfRk9STUFUX0FOSU1BVEVEEAISFwoTU1RBTVBfRk9STUFU'
    'X0xPVFRJRRAD');

@$core.Deprecated('Use platformDescriptor instead')
const Platform$json = {
  '1': 'Platform',
  '2': [
    {'1': 'PLATFORM_UNSPECIFIED', '2': 0},
    {'1': 'PLATFORM_WEB', '2': 1},
    {'1': 'PLATFORM_IOS', '2': 2},
    {'1': 'PLATFORM_ANDROID', '2': 3},
    {'1': 'PLATFORM_DESKTOP', '2': 4},
  ],
};

/// Descriptor for `Platform`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List platformDescriptor = $convert.base64Decode(
    'CghQbGF0Zm9ybRIYChRQTEFURk9STV9VTlNQRUNJRklFRBAAEhAKDFBMQVRGT1JNX1dFQhABEh'
    'AKDFBMQVRGT1JNX0lPUxACEhQKEFBMQVRGT1JNX0FORFJPSUQQAxIUChBQTEFURk9STV9ERVNL'
    'VE9QEAQ=');

@$core.Deprecated('Use pageRequestDescriptor instead')
const PageRequest$json = {
  '1': 'PageRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
    {'1': 'cursor', '3': 2, '4': 1, '5': 9, '10': 'cursor'},
  ],
};

/// Descriptor for `PageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pageRequestDescriptor = $convert.base64Decode(
    'CgtQYWdlUmVxdWVzdBIUCgVsaW1pdBgBIAEoBVIFbGltaXQSFgoGY3Vyc29yGAIgASgJUgZjdX'
    'Jzb3I=');

@$core.Deprecated('Use pageInfoDescriptor instead')
const PageInfo$json = {
  '1': 'PageInfo',
  '2': [
    {'1': 'next_cursor', '3': 1, '4': 1, '5': 9, '10': 'nextCursor'},
    {'1': 'has_more', '3': 2, '4': 1, '5': 8, '10': 'hasMore'},
  ],
};

/// Descriptor for `PageInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pageInfoDescriptor = $convert.base64Decode(
    'CghQYWdlSW5mbxIfCgtuZXh0X2N1cnNvchgBIAEoCVIKbmV4dEN1cnNvchIZCghoYXNfbW9yZR'
    'gCIAEoCFIHaGFzTW9yZQ==');

@$core.Deprecated('Use latLngDescriptor instead')
const LatLng$json = {
  '1': 'LatLng',
  '2': [
    {'1': 'lat', '3': 1, '4': 1, '5': 1, '10': 'lat'},
    {'1': 'lng', '3': 2, '4': 1, '5': 1, '10': 'lng'},
  ],
};

/// Descriptor for `LatLng`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List latLngDescriptor = $convert.base64Decode(
    'CgZMYXRMbmcSEAoDbGF0GAEgASgBUgNsYXQSEAoDbG5nGAIgASgBUgNsbmc=');

@$core.Deprecated('Use boundingBoxDescriptor instead')
const BoundingBox$json = {
  '1': 'BoundingBox',
  '2': [
    {
      '1': 'south_west',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'southWest'
    },
    {
      '1': 'north_east',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'northEast'
    },
  ],
};

/// Descriptor for `BoundingBox`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List boundingBoxDescriptor = $convert.base64Decode(
    'CgtCb3VuZGluZ0JveBI3Cgpzb3V0aF93ZXN0GAEgASgLMhgudG9rdWx5LmNvbW1vbi52MS5MYX'
    'RMbmdSCXNvdXRoV2VzdBI3Cgpub3J0aF9lYXN0GAIgASgLMhgudG9rdWx5LmNvbW1vbi52MS5M'
    'YXRMbmdSCW5vcnRoRWFzdA==');

@$core.Deprecated('Use imageDescriptor instead')
const Image$json = {
  '1': 'Image',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
    {'1': 'width', '3': 3, '4': 1, '5': 5, '10': 'width'},
    {'1': 'height', '3': 4, '4': 1, '5': 5, '10': 'height'},
    {'1': 'thumbhash', '3': 5, '4': 1, '5': 9, '10': 'thumbhash'},
    {'1': 'dominant_color', '3': 6, '4': 1, '5': 9, '10': 'dominantColor'},
    {
      '1': 'variants',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.ImageVariant',
      '10': 'variants'
    },
  ],
};

/// Descriptor for `Image`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List imageDescriptor = $convert.base64Decode(
    'CgVJbWFnZRIZCghhc3NldF9pZBgBIAEoCVIHYXNzZXRJZBIQCgN1cmwYAiABKAlSA3VybBIUCg'
    'V3aWR0aBgDIAEoBVIFd2lkdGgSFgoGaGVpZ2h0GAQgASgFUgZoZWlnaHQSHAoJdGh1bWJoYXNo'
    'GAUgASgJUgl0aHVtYmhhc2gSJQoOZG9taW5hbnRfY29sb3IYBiABKAlSDWRvbWluYW50Q29sb3'
    'ISOgoIdmFyaWFudHMYByADKAsyHi50b2t1bHkuY29tbW9uLnYxLkltYWdlVmFyaWFudFIIdmFy'
    'aWFudHM=');

@$core.Deprecated('Use imageVariantDescriptor instead')
const ImageVariant$json = {
  '1': 'ImageVariant',
  '2': [
    {'1': 'size', '3': 1, '4': 1, '5': 5, '10': 'size'},
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
  ],
};

/// Descriptor for `ImageVariant`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List imageVariantDescriptor = $convert.base64Decode(
    'CgxJbWFnZVZhcmlhbnQSEgoEc2l6ZRgBIAEoBVIEc2l6ZRIQCgN1cmwYAiABKAlSA3VybA==');

@$core.Deprecated('Use userSummaryDescriptor instead')
const UserSummary$json = {
  '1': 'UserSummary',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'display_name', '3': 3, '4': 1, '5': 9, '10': 'displayName'},
    {
      '1': 'avatar',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'avatar'
    },
    {'1': 'avatar_video_url', '3': 5, '4': 1, '5': 9, '10': 'avatarVideoUrl'},
    {'1': 'verified', '3': 6, '4': 1, '5': 8, '10': 'verified'},
    {'1': 'deleted', '3': 7, '4': 1, '5': 8, '10': 'deleted'},
    {'1': 'bot', '3': 8, '4': 1, '5': 8, '10': 'bot'},
  ],
};

/// Descriptor for `UserSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List userSummaryDescriptor = $convert.base64Decode(
    'CgtVc2VyU3VtbWFyeRIOCgJpZBgBIAEoCVICaWQSFgoGaGFuZGxlGAIgASgJUgZoYW5kbGUSIQ'
    'oMZGlzcGxheV9uYW1lGAMgASgJUgtkaXNwbGF5TmFtZRIvCgZhdmF0YXIYBCABKAsyFy50b2t1'
    'bHkuY29tbW9uLnYxLkltYWdlUgZhdmF0YXISKAoQYXZhdGFyX3ZpZGVvX3VybBgFIAEoCVIOYX'
    'ZhdGFyVmlkZW9VcmwSGgoIdmVyaWZpZWQYBiABKAhSCHZlcmlmaWVkEhgKB2RlbGV0ZWQYByAB'
    'KAhSB2RlbGV0ZWQSEAoDYm90GAggASgIUgNib3Q=');

@$core.Deprecated('Use channelSummaryDescriptor instead')
const ChannelSummary$json = {
  '1': 'ChannelSummary',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'icon',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'icon'
    },
    {'1': 'verified', '3': 5, '4': 1, '5': 8, '10': 'verified'},
    {'1': 'subscriber_count', '3': 6, '4': 1, '5': 3, '10': 'subscriberCount'},
  ],
};

/// Descriptor for `ChannelSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelSummaryDescriptor = $convert.base64Decode(
    'Cg5DaGFubmVsU3VtbWFyeRIOCgJpZBgBIAEoCVICaWQSFgoGaGFuZGxlGAIgASgJUgZoYW5kbG'
    'USEgoEbmFtZRgDIAEoCVIEbmFtZRIrCgRpY29uGAQgASgLMhcudG9rdWx5LmNvbW1vbi52MS5J'
    'bWFnZVIEaWNvbhIaCgh2ZXJpZmllZBgFIAEoCFIIdmVyaWZpZWQSKQoQc3Vic2NyaWJlcl9jb3'
    'VudBgGIAEoA1IPc3Vic2NyaWJlckNvdW50');

@$core.Deprecated('Use authorDescriptor instead')
const Author$json = {
  '1': 'Author',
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
      '1': 'channel',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `Author`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List authorDescriptor = $convert.base64Decode(
    'CgZBdXRob3ISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBH'
    'VzZXISOgoHY2hhbm5lbBgCIAEoCzIgLnRva3VseS5jb21tb24udjEuQ2hhbm5lbFN1bW1hcnlS'
    'B2NoYW5uZWw=');

@$core.Deprecated('Use audienceRefDescriptor instead')
const AudienceRef$json = {
  '1': 'AudienceRef',
  '2': [
    {
      '1': 'visibility',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'circle_id', '3': 2, '4': 1, '5': 9, '10': 'circleId'},
  ],
};

/// Descriptor for `AudienceRef`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List audienceRefDescriptor = $convert.base64Decode(
    'CgtBdWRpZW5jZVJlZhI8Cgp2aXNpYmlsaXR5GAEgASgOMhwudG9rdWx5LmNvbW1vbi52MS5WaX'
    'NpYmlsaXR5Ugp2aXNpYmlsaXR5EhsKCWNpcmNsZV9pZBgCIAEoCVIIY2lyY2xlSWQ=');

@$core.Deprecated('Use localizedTextDescriptor instead')
const LocalizedText$json = {
  '1': 'LocalizedText',
  '2': [
    {'1': 'ja', '3': 1, '4': 1, '5': 9, '10': 'ja'},
    {'1': 'en', '3': 2, '4': 1, '5': 9, '10': 'en'},
  ],
};

/// Descriptor for `LocalizedText`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List localizedTextDescriptor = $convert.base64Decode(
    'Cg1Mb2NhbGl6ZWRUZXh0Eg4KAmphGAEgASgJUgJqYRIOCgJlbhgCIAEoCVICZW4=');

@$core.Deprecated('Use subjectRefDescriptor instead')
const SubjectRef$json = {
  '1': 'SubjectRef',
  '2': [
    {
      '1': 'type',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.SubjectType',
      '10': 'type'
    },
    {'1': 'id', '3': 2, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `SubjectRef`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subjectRefDescriptor = $convert.base64Decode(
    'CgpTdWJqZWN0UmVmEjEKBHR5cGUYASABKA4yHS50b2t1bHkuY29tbW9uLnYxLlN1YmplY3RUeX'
    'BlUgR0eXBlEg4KAmlkGAIgASgJUgJpZA==');

@$core.Deprecated('Use stampRefDescriptor instead')
const StampRef$json = {
  '1': 'StampRef',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'pack_id', '3': 2, '4': 1, '5': 9, '10': 'packId'},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'image_url', '3': 4, '4': 1, '5': 9, '10': 'imageUrl'},
    {'1': 'animation_url', '3': 5, '4': 1, '5': 9, '10': 'animationUrl'},
    {
      '1': 'format',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.StampFormat',
      '10': 'format'
    },
    {'1': 'width', '3': 7, '4': 1, '5': 5, '10': 'width'},
    {'1': 'height', '3': 8, '4': 1, '5': 5, '10': 'height'},
  ],
};

/// Descriptor for `StampRef`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stampRefDescriptor = $convert.base64Decode(
    'CghTdGFtcFJlZhIOCgJpZBgBIAEoCVICaWQSFwoHcGFja19pZBgCIAEoCVIGcGFja0lkEhIKBG'
    '5hbWUYAyABKAlSBG5hbWUSGwoJaW1hZ2VfdXJsGAQgASgJUghpbWFnZVVybBIjCg1hbmltYXRp'
    'b25fdXJsGAUgASgJUgxhbmltYXRpb25VcmwSNQoGZm9ybWF0GAYgASgOMh0udG9rdWx5LmNvbW'
    '1vbi52MS5TdGFtcEZvcm1hdFIGZm9ybWF0EhQKBXdpZHRoGAcgASgFUgV3aWR0aBIWCgZoZWln'
    'aHQYCCABKAVSBmhlaWdodA==');

@$core.Deprecated('Use timestampsDescriptor instead')
const Timestamps$json = {
  '1': 'Timestamps',
  '2': [
    {
      '1': 'created_at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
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

/// Descriptor for `Timestamps`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timestampsDescriptor = $convert.base64Decode(
    'CgpUaW1lc3RhbXBzEjkKCmNyZWF0ZWRfYXQYASABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZX'
    'N0YW1wUgljcmVhdGVkQXQSOQoKdXBkYXRlZF9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5U'
    'aW1lc3RhbXBSCXVwZGF0ZWRBdA==');
