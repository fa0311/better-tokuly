// This is a generated file - do not edit.
//
// Generated from tokuly/media/v1/media.proto.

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

@$core.Deprecated('Use assetPurposeDescriptor instead')
const AssetPurpose$json = {
  '1': 'AssetPurpose',
  '2': [
    {'1': 'ASSET_PURPOSE_UNSPECIFIED', '2': 0},
    {'1': 'ASSET_PURPOSE_AVATAR', '2': 1},
    {'1': 'ASSET_PURPOSE_AVATAR_VIDEO', '2': 2},
    {'1': 'ASSET_PURPOSE_BANNER', '2': 3},
    {'1': 'ASSET_PURPOSE_CHAT_IMAGE', '2': 4},
    {'1': 'ASSET_PURPOSE_CHAT_VIDEO', '2': 5},
    {'1': 'ASSET_PURPOSE_CHAT_AUDIO', '2': 6},
    {'1': 'ASSET_PURPOSE_CHAT_FILE', '2': 7},
    {'1': 'ASSET_PURPOSE_NOTE_IMAGE', '2': 8},
    {'1': 'ASSET_PURPOSE_NOTE_VIDEO', '2': 9},
    {'1': 'ASSET_PURPOSE_STORY', '2': 10},
    {'1': 'ASSET_PURPOSE_STAMP', '2': 11},
    {'1': 'ASSET_PURPOSE_VIDEO', '2': 12},
    {'1': 'ASSET_PURPOSE_SHORT', '2': 13},
    {'1': 'ASSET_PURPOSE_THUMBNAIL', '2': 14},
    {'1': 'ASSET_PURPOSE_SUBTITLE', '2': 15},
    {'1': 'ASSET_PURPOSE_PLACE_PHOTO', '2': 16},
    {'1': 'ASSET_PURPOSE_DAY_MEMO', '2': 17},
    {'1': 'ASSET_PURPOSE_CHANNEL_ICON', '2': 18},
    {'1': 'ASSET_PURPOSE_CHANNEL_BANNER', '2': 19},
    {'1': 'ASSET_PURPOSE_LIVE_ARCHIVE', '2': 20},
    {'1': 'ASSET_PURPOSE_COMMENT_IMAGE', '2': 21},
    {'1': 'ASSET_PURPOSE_CUSTOM_EMOJI', '2': 22},
    {'1': 'ASSET_PURPOSE_COMMUNITY_ICON', '2': 23},
    {'1': 'ASSET_PURPOSE_COMMUNITY_BANNER', '2': 24},
    {'1': 'ASSET_PURPOSE_MOMENT', '2': 25},
    {'1': 'ASSET_PURPOSE_REALMOJI', '2': 26},
    {'1': 'ASSET_PURPOSE_LOCATION_IMPORT', '2': 27},
  ],
};

/// Descriptor for `AssetPurpose`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List assetPurposeDescriptor = $convert.base64Decode(
    'CgxBc3NldFB1cnBvc2USHQoZQVNTRVRfUFVSUE9TRV9VTlNQRUNJRklFRBAAEhgKFEFTU0VUX1'
    'BVUlBPU0VfQVZBVEFSEAESHgoaQVNTRVRfUFVSUE9TRV9BVkFUQVJfVklERU8QAhIYChRBU1NF'
    'VF9QVVJQT1NFX0JBTk5FUhADEhwKGEFTU0VUX1BVUlBPU0VfQ0hBVF9JTUFHRRAEEhwKGEFTU0'
    'VUX1BVUlBPU0VfQ0hBVF9WSURFTxAFEhwKGEFTU0VUX1BVUlBPU0VfQ0hBVF9BVURJTxAGEhsK'
    'F0FTU0VUX1BVUlBPU0VfQ0hBVF9GSUxFEAcSHAoYQVNTRVRfUFVSUE9TRV9OT1RFX0lNQUdFEA'
    'gSHAoYQVNTRVRfUFVSUE9TRV9OT1RFX1ZJREVPEAkSFwoTQVNTRVRfUFVSUE9TRV9TVE9SWRAK'
    'EhcKE0FTU0VUX1BVUlBPU0VfU1RBTVAQCxIXChNBU1NFVF9QVVJQT1NFX1ZJREVPEAwSFwoTQV'
    'NTRVRfUFVSUE9TRV9TSE9SVBANEhsKF0FTU0VUX1BVUlBPU0VfVEhVTUJOQUlMEA4SGgoWQVNT'
    'RVRfUFVSUE9TRV9TVUJUSVRMRRAPEh0KGUFTU0VUX1BVUlBPU0VfUExBQ0VfUEhPVE8QEBIaCh'
    'ZBU1NFVF9QVVJQT1NFX0RBWV9NRU1PEBESHgoaQVNTRVRfUFVSUE9TRV9DSEFOTkVMX0lDT04Q'
    'EhIgChxBU1NFVF9QVVJQT1NFX0NIQU5ORUxfQkFOTkVSEBMSHgoaQVNTRVRfUFVSUE9TRV9MSV'
    'ZFX0FSQ0hJVkUQFBIfChtBU1NFVF9QVVJQT1NFX0NPTU1FTlRfSU1BR0UQFRIeChpBU1NFVF9Q'
    'VVJQT1NFX0NVU1RPTV9FTU9KSRAWEiAKHEFTU0VUX1BVUlBPU0VfQ09NTVVOSVRZX0lDT04QFx'
    'IiCh5BU1NFVF9QVVJQT1NFX0NPTU1VTklUWV9CQU5ORVIQGBIYChRBU1NFVF9QVVJQT1NFX01P'
    'TUVOVBAZEhoKFkFTU0VUX1BVUlBPU0VfUkVBTE1PSkkQGhIhCh1BU1NFVF9QVVJQT1NFX0xPQ0'
    'FUSU9OX0lNUE9SVBAb');

@$core.Deprecated('Use assetKindDescriptor instead')
const AssetKind$json = {
  '1': 'AssetKind',
  '2': [
    {'1': 'ASSET_KIND_UNSPECIFIED', '2': 0},
    {'1': 'ASSET_KIND_IMAGE', '2': 1},
    {'1': 'ASSET_KIND_VIDEO', '2': 2},
    {'1': 'ASSET_KIND_AUDIO', '2': 3},
    {'1': 'ASSET_KIND_FILE', '2': 4},
    {'1': 'ASSET_KIND_ANIMATION', '2': 5},
  ],
};

/// Descriptor for `AssetKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List assetKindDescriptor = $convert.base64Decode(
    'CglBc3NldEtpbmQSGgoWQVNTRVRfS0lORF9VTlNQRUNJRklFRBAAEhQKEEFTU0VUX0tJTkRfSU'
    '1BR0UQARIUChBBU1NFVF9LSU5EX1ZJREVPEAISFAoQQVNTRVRfS0lORF9BVURJTxADEhMKD0FT'
    'U0VUX0tJTkRfRklMRRAEEhgKFEFTU0VUX0tJTkRfQU5JTUFUSU9OEAU=');

@$core.Deprecated('Use assetStatusDescriptor instead')
const AssetStatus$json = {
  '1': 'AssetStatus',
  '2': [
    {'1': 'ASSET_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'ASSET_STATUS_UPLOADING', '2': 1},
    {'1': 'ASSET_STATUS_PROCESSING', '2': 2},
    {'1': 'ASSET_STATUS_READY', '2': 3},
    {'1': 'ASSET_STATUS_FAILED', '2': 4},
  ],
};

/// Descriptor for `AssetStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List assetStatusDescriptor = $convert.base64Decode(
    'CgtBc3NldFN0YXR1cxIcChhBU1NFVF9TVEFUVVNfVU5TUEVDSUZJRUQQABIaChZBU1NFVF9TVE'
    'FUVVNfVVBMT0FESU5HEAESGwoXQVNTRVRfU1RBVFVTX1BST0NFU1NJTkcQAhIWChJBU1NFVF9T'
    'VEFUVVNfUkVBRFkQAxIXChNBU1NFVF9TVEFUVVNfRkFJTEVEEAQ=');

@$core.Deprecated('Use assetDescriptor instead')
const Asset$json = {
  '1': 'Asset',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'owner_id', '3': 2, '4': 1, '5': 9, '10': 'ownerId'},
    {
      '1': 'purpose',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.media.v1.AssetPurpose',
      '10': 'purpose'
    },
    {
      '1': 'kind',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.media.v1.AssetKind',
      '10': 'kind'
    },
    {
      '1': 'status',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.media.v1.AssetStatus',
      '10': 'status'
    },
    {'1': 'content_type', '3': 6, '4': 1, '5': 9, '10': 'contentType'},
    {'1': 'size_bytes', '3': 7, '4': 1, '5': 3, '10': 'sizeBytes'},
    {'1': 'file_name', '3': 8, '4': 1, '5': 9, '10': 'fileName'},
    {
      '1': 'created_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'progress', '3': 10, '4': 1, '5': 5, '10': 'progress'},
    {'1': 'error', '3': 11, '4': 1, '5': 9, '10': 'error'},
    {'1': 'url', '3': 12, '4': 1, '5': 9, '10': 'url'},
    {
      '1': 'image',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {
      '1': 'video',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.VideoInfo',
      '10': 'video'
    },
    {'1': 'waveform', '3': 15, '4': 1, '5': 12, '10': 'waveform'},
    {
      '1': 'max_duration_seconds',
      '3': 16,
      '4': 1,
      '5': 5,
      '10': 'maxDurationSeconds'
    },
  ],
};

/// Descriptor for `Asset`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assetDescriptor = $convert.base64Decode(
    'CgVBc3NldBIOCgJpZBgBIAEoCVICaWQSGQoIb3duZXJfaWQYAiABKAlSB293bmVySWQSNwoHcH'
    'VycG9zZRgDIAEoDjIdLnRva3VseS5tZWRpYS52MS5Bc3NldFB1cnBvc2VSB3B1cnBvc2USLgoE'
    'a2luZBgEIAEoDjIaLnRva3VseS5tZWRpYS52MS5Bc3NldEtpbmRSBGtpbmQSNAoGc3RhdHVzGA'
    'UgASgOMhwudG9rdWx5Lm1lZGlhLnYxLkFzc2V0U3RhdHVzUgZzdGF0dXMSIQoMY29udGVudF90'
    'eXBlGAYgASgJUgtjb250ZW50VHlwZRIdCgpzaXplX2J5dGVzGAcgASgDUglzaXplQnl0ZXMSGw'
    'oJZmlsZV9uYW1lGAggASgJUghmaWxlTmFtZRI5CgpjcmVhdGVkX2F0GAkgASgLMhouZ29vZ2xl'
    'LnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EhoKCHByb2dyZXNzGAogASgFUghwcm9ncm'
    'VzcxIUCgVlcnJvchgLIAEoCVIFZXJyb3ISEAoDdXJsGAwgASgJUgN1cmwSLQoFaW1hZ2UYDSAB'
    'KAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUgVpbWFnZRIwCgV2aWRlbxgOIAEoCzIaLnRva3'
    'VseS5tZWRpYS52MS5WaWRlb0luZm9SBXZpZGVvEhoKCHdhdmVmb3JtGA8gASgMUgh3YXZlZm9y'
    'bRIwChRtYXhfZHVyYXRpb25fc2Vjb25kcxgQIAEoBVISbWF4RHVyYXRpb25TZWNvbmRz');

@$core.Deprecated('Use videoInfoDescriptor instead')
const VideoInfo$json = {
  '1': 'VideoInfo',
  '2': [
    {'1': 'duration_seconds', '3': 1, '4': 1, '5': 1, '10': 'durationSeconds'},
    {'1': 'width', '3': 2, '4': 1, '5': 5, '10': 'width'},
    {'1': 'height', '3': 3, '4': 1, '5': 5, '10': 'height'},
    {'1': 'frame_rate', '3': 4, '4': 1, '5': 1, '10': 'frameRate'},
    {'1': 'hls_url', '3': 5, '4': 1, '5': 9, '10': 'hlsUrl'},
    {'1': 'mp4_url', '3': 6, '4': 1, '5': 9, '10': 'mp4Url'},
    {
      '1': 'poster',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'poster'
    },
    {'1': 'storyboard_url', '3': 8, '4': 1, '5': 9, '10': 'storyboardUrl'},
    {
      '1': 'renditions',
      '3': 9,
      '4': 3,
      '5': 11,
      '6': '.tokuly.media.v1.Rendition',
      '10': 'renditions'
    },
    {'1': 'has_audio', '3': 10, '4': 1, '5': 8, '10': 'hasAudio'},
    {'1': 'preview_url', '3': 11, '4': 1, '5': 9, '10': 'previewUrl'},
    {'1': 'loudness_lufs', '3': 12, '4': 1, '5': 1, '10': 'loudnessLufs'},
  ],
};

/// Descriptor for `VideoInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List videoInfoDescriptor = $convert.base64Decode(
    'CglWaWRlb0luZm8SKQoQZHVyYXRpb25fc2Vjb25kcxgBIAEoAVIPZHVyYXRpb25TZWNvbmRzEh'
    'QKBXdpZHRoGAIgASgFUgV3aWR0aBIWCgZoZWlnaHQYAyABKAVSBmhlaWdodBIdCgpmcmFtZV9y'
    'YXRlGAQgASgBUglmcmFtZVJhdGUSFwoHaGxzX3VybBgFIAEoCVIGaGxzVXJsEhcKB21wNF91cm'
    'wYBiABKAlSBm1wNFVybBIvCgZwb3N0ZXIYByABKAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdl'
    'UgZwb3N0ZXISJQoOc3Rvcnlib2FyZF91cmwYCCABKAlSDXN0b3J5Ym9hcmRVcmwSOgoKcmVuZG'
    'l0aW9ucxgJIAMoCzIaLnRva3VseS5tZWRpYS52MS5SZW5kaXRpb25SCnJlbmRpdGlvbnMSGwoJ'
    'aGFzX2F1ZGlvGAogASgIUghoYXNBdWRpbxIfCgtwcmV2aWV3X3VybBgLIAEoCVIKcHJldmlld1'
    'VybBIjCg1sb3VkbmVzc19sdWZzGAwgASgBUgxsb3VkbmVzc0x1ZnM=');

@$core.Deprecated('Use renditionDescriptor instead')
const Rendition$json = {
  '1': 'Rendition',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'width', '3': 2, '4': 1, '5': 5, '10': 'width'},
    {'1': 'height', '3': 3, '4': 1, '5': 5, '10': 'height'},
    {'1': 'bitrate_kbps', '3': 4, '4': 1, '5': 5, '10': 'bitrateKbps'},
    {'1': 'codec', '3': 5, '4': 1, '5': 9, '10': 'codec'},
    {'1': 'url', '3': 6, '4': 1, '5': 9, '10': 'url'},
  ],
};

/// Descriptor for `Rendition`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List renditionDescriptor = $convert.base64Decode(
    'CglSZW5kaXRpb24SEgoEbmFtZRgBIAEoCVIEbmFtZRIUCgV3aWR0aBgCIAEoBVIFd2lkdGgSFg'
    'oGaGVpZ2h0GAMgASgFUgZoZWlnaHQSIQoMYml0cmF0ZV9rYnBzGAQgASgFUgtiaXRyYXRlS2Jw'
    'cxIUCgVjb2RlYxgFIAEoCVIFY29kZWMSEAoDdXJsGAYgASgJUgN1cmw=');

@$core.Deprecated('Use createUploadRequestDescriptor instead')
const CreateUploadRequest$json = {
  '1': 'CreateUploadRequest',
  '2': [
    {
      '1': 'purpose',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.media.v1.AssetPurpose',
      '10': 'purpose'
    },
    {'1': 'file_name', '3': 2, '4': 1, '5': 9, '10': 'fileName'},
    {'1': 'content_type', '3': 3, '4': 1, '5': 9, '10': 'contentType'},
    {'1': 'size_bytes', '3': 4, '4': 1, '5': 3, '10': 'sizeBytes'},
    {'1': 'sha256', '3': 5, '4': 1, '5': 9, '10': 'sha256'},
  ],
};

/// Descriptor for `CreateUploadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createUploadRequestDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVVcGxvYWRSZXF1ZXN0EjcKB3B1cnBvc2UYASABKA4yHS50b2t1bHkubWVkaWEudj'
    'EuQXNzZXRQdXJwb3NlUgdwdXJwb3NlEhsKCWZpbGVfbmFtZRgCIAEoCVIIZmlsZU5hbWUSIQoM'
    'Y29udGVudF90eXBlGAMgASgJUgtjb250ZW50VHlwZRIdCgpzaXplX2J5dGVzGAQgASgDUglzaX'
    'plQnl0ZXMSFgoGc2hhMjU2GAUgASgJUgZzaGEyNTY=');

@$core.Deprecated('Use createUploadResponseDescriptor instead')
const CreateUploadResponse$json = {
  '1': 'CreateUploadResponse',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'upload_id', '3': 2, '4': 1, '5': 9, '10': 'uploadId'},
    {'1': 'put_url', '3': 3, '4': 1, '5': 9, '10': 'putUrl'},
    {
      '1': 'put_headers',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.media.v1.CreateUploadResponse.PutHeadersEntry',
      '10': 'putHeaders'
    },
    {'1': 'part_size_bytes', '3': 5, '4': 1, '5': 3, '10': 'partSizeBytes'},
    {'1': 'part_count', '3': 6, '4': 1, '5': 5, '10': 'partCount'},
    {
      '1': 'expires_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {
      '1': 'max_duration_seconds',
      '3': 8,
      '4': 1,
      '5': 5,
      '10': 'maxDurationSeconds'
    },
  ],
  '3': [CreateUploadResponse_PutHeadersEntry$json],
};

@$core.Deprecated('Use createUploadResponseDescriptor instead')
const CreateUploadResponse_PutHeadersEntry$json = {
  '1': 'PutHeadersEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 2, '4': 1, '5': 9, '10': 'value'},
  ],
  '7': {'7': true},
};

/// Descriptor for `CreateUploadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createUploadResponseDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVVcGxvYWRSZXNwb25zZRIZCghhc3NldF9pZBgBIAEoCVIHYXNzZXRJZBIbCgl1cG'
    'xvYWRfaWQYAiABKAlSCHVwbG9hZElkEhcKB3B1dF91cmwYAyABKAlSBnB1dFVybBJWCgtwdXRf'
    'aGVhZGVycxgEIAMoCzI1LnRva3VseS5tZWRpYS52MS5DcmVhdGVVcGxvYWRSZXNwb25zZS5QdX'
    'RIZWFkZXJzRW50cnlSCnB1dEhlYWRlcnMSJgoPcGFydF9zaXplX2J5dGVzGAUgASgDUg1wYXJ0'
    'U2l6ZUJ5dGVzEh0KCnBhcnRfY291bnQYBiABKAVSCXBhcnRDb3VudBI5CgpleHBpcmVzX2F0GA'
    'cgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJZXhwaXJlc0F0EjAKFG1heF9kdXJh'
    'dGlvbl9zZWNvbmRzGAggASgFUhJtYXhEdXJhdGlvblNlY29uZHMaPQoPUHV0SGVhZGVyc0VudH'
    'J5EhAKA2tleRgBIAEoCVIDa2V5EhQKBXZhbHVlGAIgASgJUgV2YWx1ZToCOAE=');

@$core.Deprecated('Use getUploadPartsRequestDescriptor instead')
const GetUploadPartsRequest$json = {
  '1': 'GetUploadPartsRequest',
  '2': [
    {'1': 'upload_id', '3': 1, '4': 1, '5': 9, '10': 'uploadId'},
    {'1': 'part_numbers', '3': 2, '4': 3, '5': 5, '10': 'partNumbers'},
  ],
};

/// Descriptor for `GetUploadPartsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUploadPartsRequestDescriptor = $convert.base64Decode(
    'ChVHZXRVcGxvYWRQYXJ0c1JlcXVlc3QSGwoJdXBsb2FkX2lkGAEgASgJUgh1cGxvYWRJZBIhCg'
    'xwYXJ0X251bWJlcnMYAiADKAVSC3BhcnROdW1iZXJz');

@$core.Deprecated('Use getUploadPartsResponseDescriptor instead')
const GetUploadPartsResponse$json = {
  '1': 'GetUploadPartsResponse',
  '2': [
    {
      '1': 'parts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.media.v1.UploadPart',
      '10': 'parts'
    },
    {
      '1': 'completed_part_numbers',
      '3': 2,
      '4': 3,
      '5': 5,
      '10': 'completedPartNumbers'
    },
  ],
};

/// Descriptor for `GetUploadPartsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUploadPartsResponseDescriptor = $convert.base64Decode(
    'ChZHZXRVcGxvYWRQYXJ0c1Jlc3BvbnNlEjEKBXBhcnRzGAEgAygLMhsudG9rdWx5Lm1lZGlhLn'
    'YxLlVwbG9hZFBhcnRSBXBhcnRzEjQKFmNvbXBsZXRlZF9wYXJ0X251bWJlcnMYAiADKAVSFGNv'
    'bXBsZXRlZFBhcnROdW1iZXJz');

@$core.Deprecated('Use uploadPartDescriptor instead')
const UploadPart$json = {
  '1': 'UploadPart',
  '2': [
    {'1': 'part_number', '3': 1, '4': 1, '5': 5, '10': 'partNumber'},
    {'1': 'put_url', '3': 2, '4': 1, '5': 9, '10': 'putUrl'},
  ],
};

/// Descriptor for `UploadPart`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List uploadPartDescriptor = $convert.base64Decode(
    'CgpVcGxvYWRQYXJ0Eh8KC3BhcnRfbnVtYmVyGAEgASgFUgpwYXJ0TnVtYmVyEhcKB3B1dF91cm'
    'wYAiABKAlSBnB1dFVybA==');

@$core.Deprecated('Use completedPartDescriptor instead')
const CompletedPart$json = {
  '1': 'CompletedPart',
  '2': [
    {'1': 'part_number', '3': 1, '4': 1, '5': 5, '10': 'partNumber'},
    {'1': 'etag', '3': 2, '4': 1, '5': 9, '10': 'etag'},
  ],
};

/// Descriptor for `CompletedPart`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List completedPartDescriptor = $convert.base64Decode(
    'Cg1Db21wbGV0ZWRQYXJ0Eh8KC3BhcnRfbnVtYmVyGAEgASgFUgpwYXJ0TnVtYmVyEhIKBGV0YW'
    'cYAiABKAlSBGV0YWc=');

@$core.Deprecated('Use completeUploadRequestDescriptor instead')
const CompleteUploadRequest$json = {
  '1': 'CompleteUploadRequest',
  '2': [
    {'1': 'upload_id', '3': 1, '4': 1, '5': 9, '10': 'uploadId'},
    {
      '1': 'parts',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.media.v1.CompletedPart',
      '10': 'parts'
    },
  ],
};

/// Descriptor for `CompleteUploadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List completeUploadRequestDescriptor = $convert.base64Decode(
    'ChVDb21wbGV0ZVVwbG9hZFJlcXVlc3QSGwoJdXBsb2FkX2lkGAEgASgJUgh1cGxvYWRJZBI0Cg'
    'VwYXJ0cxgCIAMoCzIeLnRva3VseS5tZWRpYS52MS5Db21wbGV0ZWRQYXJ0UgVwYXJ0cw==');

@$core.Deprecated('Use completeUploadResponseDescriptor instead')
const CompleteUploadResponse$json = {
  '1': 'CompleteUploadResponse',
  '2': [
    {
      '1': 'asset',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.Asset',
      '10': 'asset'
    },
  ],
};

/// Descriptor for `CompleteUploadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List completeUploadResponseDescriptor =
    $convert.base64Decode(
        'ChZDb21wbGV0ZVVwbG9hZFJlc3BvbnNlEiwKBWFzc2V0GAEgASgLMhYudG9rdWx5Lm1lZGlhLn'
        'YxLkFzc2V0UgVhc3NldA==');

@$core.Deprecated('Use abortUploadRequestDescriptor instead')
const AbortUploadRequest$json = {
  '1': 'AbortUploadRequest',
  '2': [
    {'1': 'upload_id', '3': 1, '4': 1, '5': 9, '10': 'uploadId'},
  ],
};

/// Descriptor for `AbortUploadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List abortUploadRequestDescriptor =
    $convert.base64Decode(
        'ChJBYm9ydFVwbG9hZFJlcXVlc3QSGwoJdXBsb2FkX2lkGAEgASgJUgh1cGxvYWRJZA==');

@$core.Deprecated('Use abortUploadResponseDescriptor instead')
const AbortUploadResponse$json = {
  '1': 'AbortUploadResponse',
};

/// Descriptor for `AbortUploadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List abortUploadResponseDescriptor =
    $convert.base64Decode('ChNBYm9ydFVwbG9hZFJlc3BvbnNl');

@$core.Deprecated('Use getAssetRequestDescriptor instead')
const GetAssetRequest$json = {
  '1': 'GetAssetRequest',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
  ],
};

/// Descriptor for `GetAssetRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAssetRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRBc3NldFJlcXVlc3QSGQoIYXNzZXRfaWQYASABKAlSB2Fzc2V0SWQ=');

@$core.Deprecated('Use getAssetResponseDescriptor instead')
const GetAssetResponse$json = {
  '1': 'GetAssetResponse',
  '2': [
    {
      '1': 'asset',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.Asset',
      '10': 'asset'
    },
  ],
};

/// Descriptor for `GetAssetResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAssetResponseDescriptor = $convert.base64Decode(
    'ChBHZXRBc3NldFJlc3BvbnNlEiwKBWFzc2V0GAEgASgLMhYudG9rdWx5Lm1lZGlhLnYxLkFzc2'
    'V0UgVhc3NldA==');

@$core.Deprecated('Use batchGetAssetsRequestDescriptor instead')
const BatchGetAssetsRequest$json = {
  '1': 'BatchGetAssetsRequest',
  '2': [
    {'1': 'asset_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'assetIds'},
  ],
};

/// Descriptor for `BatchGetAssetsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetAssetsRequestDescriptor = $convert.base64Decode(
    'ChVCYXRjaEdldEFzc2V0c1JlcXVlc3QSOAoJYXNzZXRfaWRzGAEgAygJQhu6SAWSAQIQZIK1GA'
    '9UT09fTUFOWV9BU1NFVFNSCGFzc2V0SWRz');

@$core.Deprecated('Use batchGetAssetsResponseDescriptor instead')
const BatchGetAssetsResponse$json = {
  '1': 'BatchGetAssetsResponse',
  '2': [
    {
      '1': 'assets',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.media.v1.Asset',
      '10': 'assets'
    },
  ],
};

/// Descriptor for `BatchGetAssetsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetAssetsResponseDescriptor =
    $convert.base64Decode(
        'ChZCYXRjaEdldEFzc2V0c1Jlc3BvbnNlEi4KBmFzc2V0cxgBIAMoCzIWLnRva3VseS5tZWRpYS'
        '52MS5Bc3NldFIGYXNzZXRz');

@$core.Deprecated('Use watchAssetRequestDescriptor instead')
const WatchAssetRequest$json = {
  '1': 'WatchAssetRequest',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
  ],
};

/// Descriptor for `WatchAssetRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchAssetRequestDescriptor = $convert.base64Decode(
    'ChFXYXRjaEFzc2V0UmVxdWVzdBIZCghhc3NldF9pZBgBIAEoCVIHYXNzZXRJZA==');

@$core.Deprecated('Use watchAssetResponseDescriptor instead')
const WatchAssetResponse$json = {
  '1': 'WatchAssetResponse',
  '2': [
    {
      '1': 'asset',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.Asset',
      '10': 'asset'
    },
  ],
};

/// Descriptor for `WatchAssetResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchAssetResponseDescriptor = $convert.base64Decode(
    'ChJXYXRjaEFzc2V0UmVzcG9uc2USLAoFYXNzZXQYASABKAsyFi50b2t1bHkubWVkaWEudjEuQX'
    'NzZXRSBWFzc2V0');

@$core.Deprecated('Use deleteAssetRequestDescriptor instead')
const DeleteAssetRequest$json = {
  '1': 'DeleteAssetRequest',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
  ],
};

/// Descriptor for `DeleteAssetRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAssetRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVBc3NldFJlcXVlc3QSGQoIYXNzZXRfaWQYASABKAlSB2Fzc2V0SWQ=');

@$core.Deprecated('Use deleteAssetResponseDescriptor instead')
const DeleteAssetResponse$json = {
  '1': 'DeleteAssetResponse',
};

/// Descriptor for `DeleteAssetResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAssetResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVBc3NldFJlc3BvbnNl');

@$core.Deprecated('Use getLinkPreviewRequestDescriptor instead')
const GetLinkPreviewRequest$json = {
  '1': 'GetLinkPreviewRequest',
  '2': [
    {'1': 'url', '3': 1, '4': 1, '5': 9, '10': 'url'},
  ],
};

/// Descriptor for `GetLinkPreviewRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLinkPreviewRequestDescriptor = $convert
    .base64Decode('ChVHZXRMaW5rUHJldmlld1JlcXVlc3QSEAoDdXJsGAEgASgJUgN1cmw=');

@$core.Deprecated('Use getLinkPreviewResponseDescriptor instead')
const GetLinkPreviewResponse$json = {
  '1': 'GetLinkPreviewResponse',
  '2': [
    {
      '1': 'preview',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.LinkPreview',
      '10': 'preview'
    },
  ],
};

/// Descriptor for `GetLinkPreviewResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLinkPreviewResponseDescriptor =
    $convert.base64Decode(
        'ChZHZXRMaW5rUHJldmlld1Jlc3BvbnNlEjYKB3ByZXZpZXcYASABKAsyHC50b2t1bHkubWVkaW'
        'EudjEuTGlua1ByZXZpZXdSB3ByZXZpZXc=');

@$core.Deprecated('Use linkPreviewDescriptor instead')
const LinkPreview$json = {
  '1': 'LinkPreview',
  '2': [
    {'1': 'url', '3': 1, '4': 1, '5': 9, '10': 'url'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'site_name', '3': 4, '4': 1, '5': 9, '10': 'siteName'},
    {'1': 'image_url', '3': 5, '4': 1, '5': 9, '10': 'imageUrl'},
    {'1': 'favicon_url', '3': 6, '4': 1, '5': 9, '10': 'faviconUrl'},
    {'1': 'embed_provider', '3': 7, '4': 1, '5': 9, '10': 'embedProvider'},
    {'1': 'embed_id', '3': 8, '4': 1, '5': 9, '10': 'embedId'},
    {'1': 'image_width', '3': 9, '4': 1, '5': 5, '10': 'imageWidth'},
    {'1': 'image_height', '3': 10, '4': 1, '5': 5, '10': 'imageHeight'},
  ],
};

/// Descriptor for `LinkPreview`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List linkPreviewDescriptor = $convert.base64Decode(
    'CgtMaW5rUHJldmlldxIQCgN1cmwYASABKAlSA3VybBIUCgV0aXRsZRgCIAEoCVIFdGl0bGUSIA'
    'oLZGVzY3JpcHRpb24YAyABKAlSC2Rlc2NyaXB0aW9uEhsKCXNpdGVfbmFtZRgEIAEoCVIIc2l0'
    'ZU5hbWUSGwoJaW1hZ2VfdXJsGAUgASgJUghpbWFnZVVybBIfCgtmYXZpY29uX3VybBgGIAEoCV'
    'IKZmF2aWNvblVybBIlCg5lbWJlZF9wcm92aWRlchgHIAEoCVINZW1iZWRQcm92aWRlchIZCghl'
    'bWJlZF9pZBgIIAEoCVIHZW1iZWRJZBIfCgtpbWFnZV93aWR0aBgJIAEoBVIKaW1hZ2VXaWR0aB'
    'IhCgxpbWFnZV9oZWlnaHQYCiABKAVSC2ltYWdlSGVpZ2h0');

@$core.Deprecated('Use attachmentDescriptor instead')
const Attachment$json = {
  '1': 'Attachment',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.media.v1.AssetKind',
      '10': 'kind'
    },
    {'1': 'url', '3': 3, '4': 1, '5': 9, '10': 'url'},
    {'1': 'content_type', '3': 4, '4': 1, '5': 9, '10': 'contentType'},
    {'1': 'size_bytes', '3': 5, '4': 1, '5': 3, '10': 'sizeBytes'},
    {'1': 'file_name', '3': 6, '4': 1, '5': 9, '10': 'fileName'},
    {
      '1': 'image',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {
      '1': 'video',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.VideoInfo',
      '10': 'video'
    },
    {'1': 'waveform', '3': 9, '4': 1, '5': 12, '10': 'waveform'},
    {
      '1': 'status',
      '3': 10,
      '4': 1,
      '5': 14,
      '6': '.tokuly.media.v1.AssetStatus',
      '10': 'status'
    },
  ],
};

/// Descriptor for `Attachment`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List attachmentDescriptor = $convert.base64Decode(
    'CgpBdHRhY2htZW50EhkKCGFzc2V0X2lkGAEgASgJUgdhc3NldElkEi4KBGtpbmQYAiABKA4yGi'
    '50b2t1bHkubWVkaWEudjEuQXNzZXRLaW5kUgRraW5kEhAKA3VybBgDIAEoCVIDdXJsEiEKDGNv'
    'bnRlbnRfdHlwZRgEIAEoCVILY29udGVudFR5cGUSHQoKc2l6ZV9ieXRlcxgFIAEoA1IJc2l6ZU'
    'J5dGVzEhsKCWZpbGVfbmFtZRgGIAEoCVIIZmlsZU5hbWUSLQoFaW1hZ2UYByABKAsyFy50b2t1'
    'bHkuY29tbW9uLnYxLkltYWdlUgVpbWFnZRIwCgV2aWRlbxgIIAEoCzIaLnRva3VseS5tZWRpYS'
    '52MS5WaWRlb0luZm9SBXZpZGVvEhoKCHdhdmVmb3JtGAkgASgMUgh3YXZlZm9ybRI0CgZzdGF0'
    'dXMYCiABKA4yHC50b2t1bHkubWVkaWEudjEuQXNzZXRTdGF0dXNSBnN0YXR1cw==');

@$core.Deprecated('Use mediaEventDescriptor instead')
const MediaEvent$json = {
  '1': 'MediaEvent',
  '2': [
    {
      '1': 'asset_updated',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.Asset',
      '9': 0,
      '10': 'assetUpdated'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `MediaEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mediaEventDescriptor = $convert.base64Decode(
    'CgpNZWRpYUV2ZW50Ej0KDWFzc2V0X3VwZGF0ZWQYASABKAsyFi50b2t1bHkubWVkaWEudjEuQX'
    'NzZXRIAFIMYXNzZXRVcGRhdGVkQgcKBWV2ZW50');

const $core.Map<$core.String, $core.dynamic> MediaServiceBase$json = {
  '1': 'MediaService',
  '2': [
    {
      '1': 'CreateUpload',
      '2': '.tokuly.media.v1.CreateUploadRequest',
      '3': '.tokuly.media.v1.CreateUploadResponse'
    },
    {
      '1': 'GetUploadParts',
      '2': '.tokuly.media.v1.GetUploadPartsRequest',
      '3': '.tokuly.media.v1.GetUploadPartsResponse'
    },
    {
      '1': 'CompleteUpload',
      '2': '.tokuly.media.v1.CompleteUploadRequest',
      '3': '.tokuly.media.v1.CompleteUploadResponse'
    },
    {
      '1': 'AbortUpload',
      '2': '.tokuly.media.v1.AbortUploadRequest',
      '3': '.tokuly.media.v1.AbortUploadResponse'
    },
    {
      '1': 'GetAsset',
      '2': '.tokuly.media.v1.GetAssetRequest',
      '3': '.tokuly.media.v1.GetAssetResponse'
    },
    {
      '1': 'BatchGetAssets',
      '2': '.tokuly.media.v1.BatchGetAssetsRequest',
      '3': '.tokuly.media.v1.BatchGetAssetsResponse'
    },
    {
      '1': 'WatchAsset',
      '2': '.tokuly.media.v1.WatchAssetRequest',
      '3': '.tokuly.media.v1.WatchAssetResponse',
      '6': true
    },
    {
      '1': 'DeleteAsset',
      '2': '.tokuly.media.v1.DeleteAssetRequest',
      '3': '.tokuly.media.v1.DeleteAssetResponse'
    },
    {
      '1': 'GetLinkPreview',
      '2': '.tokuly.media.v1.GetLinkPreviewRequest',
      '3': '.tokuly.media.v1.GetLinkPreviewResponse'
    },
  ],
};

@$core.Deprecated('Use mediaServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MediaServiceBase$messageJson = {
  '.tokuly.media.v1.CreateUploadRequest': CreateUploadRequest$json,
  '.tokuly.media.v1.CreateUploadResponse': CreateUploadResponse$json,
  '.tokuly.media.v1.CreateUploadResponse.PutHeadersEntry':
      CreateUploadResponse_PutHeadersEntry$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.media.v1.GetUploadPartsRequest': GetUploadPartsRequest$json,
  '.tokuly.media.v1.GetUploadPartsResponse': GetUploadPartsResponse$json,
  '.tokuly.media.v1.UploadPart': UploadPart$json,
  '.tokuly.media.v1.CompleteUploadRequest': CompleteUploadRequest$json,
  '.tokuly.media.v1.CompletedPart': CompletedPart$json,
  '.tokuly.media.v1.CompleteUploadResponse': CompleteUploadResponse$json,
  '.tokuly.media.v1.Asset': Asset$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.media.v1.VideoInfo': VideoInfo$json,
  '.tokuly.media.v1.Rendition': Rendition$json,
  '.tokuly.media.v1.AbortUploadRequest': AbortUploadRequest$json,
  '.tokuly.media.v1.AbortUploadResponse': AbortUploadResponse$json,
  '.tokuly.media.v1.GetAssetRequest': GetAssetRequest$json,
  '.tokuly.media.v1.GetAssetResponse': GetAssetResponse$json,
  '.tokuly.media.v1.BatchGetAssetsRequest': BatchGetAssetsRequest$json,
  '.tokuly.media.v1.BatchGetAssetsResponse': BatchGetAssetsResponse$json,
  '.tokuly.media.v1.WatchAssetRequest': WatchAssetRequest$json,
  '.tokuly.media.v1.WatchAssetResponse': WatchAssetResponse$json,
  '.tokuly.media.v1.DeleteAssetRequest': DeleteAssetRequest$json,
  '.tokuly.media.v1.DeleteAssetResponse': DeleteAssetResponse$json,
  '.tokuly.media.v1.GetLinkPreviewRequest': GetLinkPreviewRequest$json,
  '.tokuly.media.v1.GetLinkPreviewResponse': GetLinkPreviewResponse$json,
  '.tokuly.media.v1.LinkPreview': LinkPreview$json,
};

/// Descriptor for `MediaService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List mediaServiceDescriptor = $convert.base64Decode(
    'CgxNZWRpYVNlcnZpY2USWwoMQ3JlYXRlVXBsb2FkEiQudG9rdWx5Lm1lZGlhLnYxLkNyZWF0ZV'
    'VwbG9hZFJlcXVlc3QaJS50b2t1bHkubWVkaWEudjEuQ3JlYXRlVXBsb2FkUmVzcG9uc2USYQoO'
    'R2V0VXBsb2FkUGFydHMSJi50b2t1bHkubWVkaWEudjEuR2V0VXBsb2FkUGFydHNSZXF1ZXN0Gi'
    'cudG9rdWx5Lm1lZGlhLnYxLkdldFVwbG9hZFBhcnRzUmVzcG9uc2USYQoOQ29tcGxldGVVcGxv'
    'YWQSJi50b2t1bHkubWVkaWEudjEuQ29tcGxldGVVcGxvYWRSZXF1ZXN0GicudG9rdWx5Lm1lZG'
    'lhLnYxLkNvbXBsZXRlVXBsb2FkUmVzcG9uc2USWAoLQWJvcnRVcGxvYWQSIy50b2t1bHkubWVk'
    'aWEudjEuQWJvcnRVcGxvYWRSZXF1ZXN0GiQudG9rdWx5Lm1lZGlhLnYxLkFib3J0VXBsb2FkUm'
    'VzcG9uc2USTwoIR2V0QXNzZXQSIC50b2t1bHkubWVkaWEudjEuR2V0QXNzZXRSZXF1ZXN0GiEu'
    'dG9rdWx5Lm1lZGlhLnYxLkdldEFzc2V0UmVzcG9uc2USYQoOQmF0Y2hHZXRBc3NldHMSJi50b2'
    't1bHkubWVkaWEudjEuQmF0Y2hHZXRBc3NldHNSZXF1ZXN0GicudG9rdWx5Lm1lZGlhLnYxLkJh'
    'dGNoR2V0QXNzZXRzUmVzcG9uc2USVwoKV2F0Y2hBc3NldBIiLnRva3VseS5tZWRpYS52MS5XYX'
    'RjaEFzc2V0UmVxdWVzdBojLnRva3VseS5tZWRpYS52MS5XYXRjaEFzc2V0UmVzcG9uc2UwARJY'
    'CgtEZWxldGVBc3NldBIjLnRva3VseS5tZWRpYS52MS5EZWxldGVBc3NldFJlcXVlc3QaJC50b2'
    't1bHkubWVkaWEudjEuRGVsZXRlQXNzZXRSZXNwb25zZRJhCg5HZXRMaW5rUHJldmlldxImLnRv'
    'a3VseS5tZWRpYS52MS5HZXRMaW5rUHJldmlld1JlcXVlc3QaJy50b2t1bHkubWVkaWEudjEuR2'
    'V0TGlua1ByZXZpZXdSZXNwb25zZQ==');
