// This is a generated file - do not edit.
//
// Generated from tokuly/shorts/v1/shorts.proto.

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
    as $2;

import '../../common/v1/common.pbjson.dart' as $0;
import '../../media/v1/media.pbjson.dart' as $1;

@$core.Deprecated('Use shortStatusDescriptor instead')
const ShortStatus$json = {
  '1': 'ShortStatus',
  '2': [
    {'1': 'SHORT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'SHORT_STATUS_PROCESSING', '2': 1},
    {'1': 'SHORT_STATUS_PUBLISHED', '2': 2},
    {'1': 'SHORT_STATUS_FAILED', '2': 3},
    {'1': 'SHORT_STATUS_WITHDRAWN', '2': 4},
  ],
};

/// Descriptor for `ShortStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List shortStatusDescriptor = $convert.base64Decode(
    'CgtTaG9ydFN0YXR1cxIcChhTSE9SVF9TVEFUVVNfVU5TUEVDSUZJRUQQABIbChdTSE9SVF9TVE'
    'FUVVNfUFJPQ0VTU0lORxABEhoKFlNIT1JUX1NUQVRVU19QVUJMSVNIRUQQAhIXChNTSE9SVF9T'
    'VEFUVVNfRkFJTEVEEAMSGgoWU0hPUlRfU1RBVFVTX1dJVEhEUkFXThAE');

@$core.Deprecated('Use coverKindDescriptor instead')
const CoverKind$json = {
  '1': 'CoverKind',
  '2': [
    {'1': 'COVER_KIND_UNSPECIFIED', '2': 0},
    {'1': 'COVER_KIND_POSTER', '2': 1},
    {'1': 'COVER_KIND_FRAME', '2': 2},
    {'1': 'COVER_KIND_IMAGE', '2': 3},
  ],
};

/// Descriptor for `CoverKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List coverKindDescriptor = $convert.base64Decode(
    'CglDb3ZlcktpbmQSGgoWQ09WRVJfS0lORF9VTlNQRUNJRklFRBAAEhUKEUNPVkVSX0tJTkRfUE'
    '9TVEVSEAESFAoQQ09WRVJfS0lORF9GUkFNRRACEhQKEENPVkVSX0tJTkRfSU1BR0UQAw==');

@$core.Deprecated('Use soundKindDescriptor instead')
const SoundKind$json = {
  '1': 'SoundKind',
  '2': [
    {'1': 'SOUND_KIND_UNSPECIFIED', '2': 0},
    {'1': 'SOUND_KIND_ORIGINAL', '2': 1},
    {'1': 'SOUND_KIND_EXTERNAL', '2': 2},
  ],
};

/// Descriptor for `SoundKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List soundKindDescriptor = $convert.base64Decode(
    'CglTb3VuZEtpbmQSGgoWU09VTkRfS0lORF9VTlNQRUNJRklFRBAAEhcKE1NPVU5EX0tJTkRfT1'
    'JJR0lOQUwQARIXChNTT1VORF9LSU5EX0VYVEVSTkFMEAI=');

@$core.Deprecated('Use remixKindDescriptor instead')
const RemixKind$json = {
  '1': 'RemixKind',
  '2': [
    {'1': 'REMIX_KIND_UNSPECIFIED', '2': 0},
    {'1': 'REMIX_KIND_REMIX', '2': 1},
    {'1': 'REMIX_KIND_DUET', '2': 2},
  ],
};

/// Descriptor for `RemixKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List remixKindDescriptor = $convert.base64Decode(
    'CglSZW1peEtpbmQSGgoWUkVNSVhfS0lORF9VTlNQRUNJRklFRBAAEhQKEFJFTUlYX0tJTkRfUk'
    'VNSVgQARITCg9SRU1JWF9LSU5EX0RVRVQQAg==');

@$core.Deprecated('Use shareTargetDescriptor instead')
const ShareTarget$json = {
  '1': 'ShareTarget',
  '2': [
    {'1': 'SHARE_TARGET_UNSPECIFIED', '2': 0},
    {'1': 'SHARE_TARGET_COPY_LINK', '2': 1},
    {'1': 'SHARE_TARGET_CHAT', '2': 2},
    {'1': 'SHARE_TARGET_NOTE', '2': 3},
    {'1': 'SHARE_TARGET_SYSTEM', '2': 4},
    {'1': 'SHARE_TARGET_QR_CODE', '2': 5},
    {'1': 'SHARE_TARGET_OTHER', '2': 6},
  ],
};

/// Descriptor for `ShareTarget`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List shareTargetDescriptor = $convert.base64Decode(
    'CgtTaGFyZVRhcmdldBIcChhTSEFSRV9UQVJHRVRfVU5TUEVDSUZJRUQQABIaChZTSEFSRV9UQV'
    'JHRVRfQ09QWV9MSU5LEAESFQoRU0hBUkVfVEFSR0VUX0NIQVQQAhIVChFTSEFSRV9UQVJHRVRf'
    'Tk9URRADEhcKE1NIQVJFX1RBUkdFVF9TWVNURU0QBBIYChRTSEFSRV9UQVJHRVRfUVJfQ09ERR'
    'AFEhYKElNIQVJFX1RBUkdFVF9PVEhFUhAG');

@$core.Deprecated('Use feedReasonDescriptor instead')
const FeedReason$json = {
  '1': 'FeedReason',
  '2': [
    {'1': 'FEED_REASON_UNSPECIFIED', '2': 0},
    {'1': 'FEED_REASON_FRIEND', '2': 1},
    {'1': 'FEED_REASON_FOLLOWING', '2': 2},
    {'1': 'FEED_REASON_HASHTAG', '2': 3},
    {'1': 'FEED_REASON_TRENDING', '2': 4},
    {'1': 'FEED_REASON_NEW', '2': 5},
  ],
};

/// Descriptor for `FeedReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List feedReasonDescriptor = $convert.base64Decode(
    'CgpGZWVkUmVhc29uEhsKF0ZFRURfUkVBU09OX1VOU1BFQ0lGSUVEEAASFgoSRkVFRF9SRUFTT0'
    '5fRlJJRU5EEAESGQoVRkVFRF9SRUFTT05fRk9MTE9XSU5HEAISFwoTRkVFRF9SRUFTT05fSEFT'
    'SFRBRxADEhgKFEZFRURfUkVBU09OX1RSRU5ESU5HEAQSEwoPRkVFRF9SRUFTT05fTkVXEAU=');

@$core.Deprecated('Use playbackSourceDescriptor instead')
const PlaybackSource$json = {
  '1': 'PlaybackSource',
  '2': [
    {'1': 'PLAYBACK_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'PLAYBACK_SOURCE_FOR_YOU', '2': 1},
    {'1': 'PLAYBACK_SOURCE_FOLLOWING', '2': 2},
    {'1': 'PLAYBACK_SOURCE_FRIENDS', '2': 3},
    {'1': 'PLAYBACK_SOURCE_PROFILE', '2': 4},
    {'1': 'PLAYBACK_SOURCE_HASHTAG', '2': 5},
    {'1': 'PLAYBACK_SOURCE_SHARE_LINK', '2': 6},
    {'1': 'PLAYBACK_SOURCE_SOUND', '2': 7},
    {'1': 'PLAYBACK_SOURCE_SEARCH', '2': 8},
    {'1': 'PLAYBACK_SOURCE_NOTIFICATION', '2': 9},
    {'1': 'PLAYBACK_SOURCE_OTHER', '2': 10},
  ],
};

/// Descriptor for `PlaybackSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List playbackSourceDescriptor = $convert.base64Decode(
    'Cg5QbGF5YmFja1NvdXJjZRIfChtQTEFZQkFDS19TT1VSQ0VfVU5TUEVDSUZJRUQQABIbChdQTE'
    'FZQkFDS19TT1VSQ0VfRk9SX1lPVRABEh0KGVBMQVlCQUNLX1NPVVJDRV9GT0xMT1dJTkcQAhIb'
    'ChdQTEFZQkFDS19TT1VSQ0VfRlJJRU5EUxADEhsKF1BMQVlCQUNLX1NPVVJDRV9QUk9GSUxFEA'
    'QSGwoXUExBWUJBQ0tfU09VUkNFX0hBU0hUQUcQBRIeChpQTEFZQkFDS19TT1VSQ0VfU0hBUkVf'
    'TElOSxAGEhkKFVBMQVlCQUNLX1NPVVJDRV9TT1VORBAHEhoKFlBMQVlCQUNLX1NPVVJDRV9TRU'
    'FSQ0gQCBIgChxQTEFZQkFDS19TT1VSQ0VfTk9USUZJQ0FUSU9OEAkSGQoVUExBWUJBQ0tfU09V'
    'UkNFX09USEVSEAo=');

@$core.Deprecated('Use channelShortSortDescriptor instead')
const ChannelShortSort$json = {
  '1': 'ChannelShortSort',
  '2': [
    {'1': 'CHANNEL_SHORT_SORT_UNSPECIFIED', '2': 0},
    {'1': 'CHANNEL_SHORT_SORT_LATEST', '2': 1},
    {'1': 'CHANNEL_SHORT_SORT_POPULAR', '2': 2},
  ],
};

/// Descriptor for `ChannelShortSort`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List channelShortSortDescriptor = $convert.base64Decode(
    'ChBDaGFubmVsU2hvcnRTb3J0EiIKHkNIQU5ORUxfU0hPUlRfU09SVF9VTlNQRUNJRklFRBAAEh'
    '0KGUNIQU5ORUxfU0hPUlRfU09SVF9MQVRFU1QQARIeChpDSEFOTkVMX1NIT1JUX1NPUlRfUE9Q'
    'VUxBUhAC');

@$core.Deprecated('Use hashtagSortDescriptor instead')
const HashtagSort$json = {
  '1': 'HashtagSort',
  '2': [
    {'1': 'HASHTAG_SORT_UNSPECIFIED', '2': 0},
    {'1': 'HASHTAG_SORT_TOP', '2': 1},
    {'1': 'HASHTAG_SORT_RECENT', '2': 2},
  ],
};

/// Descriptor for `HashtagSort`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List hashtagSortDescriptor = $convert.base64Decode(
    'CgtIYXNodGFnU29ydBIcChhIQVNIVEFHX1NPUlRfVU5TUEVDSUZJRUQQABIUChBIQVNIVEFHX1'
    'NPUlRfVE9QEAESFwoTSEFTSFRBR19TT1JUX1JFQ0VOVBAC');

@$core.Deprecated('Use mentionDescriptor instead')
const Mention$json = {
  '1': 'Mention',
  '2': [
    {'1': 'handle', '3': 1, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `Mention`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mentionDescriptor = $convert.base64Decode(
    'CgdNZW50aW9uEhYKBmhhbmRsZRgBIAEoCVIGaGFuZGxlEhcKB3VzZXJfaWQYAiABKAlSBnVzZX'
    'JJZA==');

@$core.Deprecated('Use soundDescriptor instead')
const Sound$json = {
  '1': 'Sound',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.SoundKind',
      '10': 'kind'
    },
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'artist', '3': 4, '4': 1, '5': 9, '10': 'artist'},
    {
      '1': 'channel',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {'1': 'origin_short_id', '3': 6, '4': 1, '5': 9, '10': 'originShortId'},
    {'1': 'use_count', '3': 7, '4': 1, '5': 3, '10': 'useCount'},
    {
      '1': 'cover',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'cover'
    },
    {'1': 'reusable', '3': 9, '4': 1, '5': 8, '10': 'reusable'},
  ],
};

/// Descriptor for `Sound`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List soundDescriptor = $convert.base64Decode(
    'CgVTb3VuZBIOCgJpZBgBIAEoCVICaWQSLwoEa2luZBgCIAEoDjIbLnRva3VseS5zaG9ydHMudj'
    'EuU291bmRLaW5kUgRraW5kEhQKBXRpdGxlGAMgASgJUgV0aXRsZRIWCgZhcnRpc3QYBCABKAlS'
    'BmFydGlzdBI6CgdjaGFubmVsGAUgASgLMiAudG9rdWx5LmNvbW1vbi52MS5DaGFubmVsU3VtbW'
    'FyeVIHY2hhbm5lbBImCg9vcmlnaW5fc2hvcnRfaWQYBiABKAlSDW9yaWdpblNob3J0SWQSGwoJ'
    'dXNlX2NvdW50GAcgASgDUgh1c2VDb3VudBItCgVjb3ZlchgIIAEoCzIXLnRva3VseS5jb21tb2'
    '4udjEuSW1hZ2VSBWNvdmVyEhoKCHJldXNhYmxlGAkgASgIUghyZXVzYWJsZQ==');

@$core.Deprecated('Use remixSourceDescriptor instead')
const RemixSource$json = {
  '1': 'RemixSource',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.RemixKind',
      '10': 'kind'
    },
    {'1': 'short_id', '3': 2, '4': 1, '5': 9, '10': 'shortId'},
    {
      '1': 'channel',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {
      '1': 'cover',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'cover'
    },
  ],
};

/// Descriptor for `RemixSource`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remixSourceDescriptor = $convert.base64Decode(
    'CgtSZW1peFNvdXJjZRIvCgRraW5kGAEgASgOMhsudG9rdWx5LnNob3J0cy52MS5SZW1peEtpbm'
    'RSBGtpbmQSGQoIc2hvcnRfaWQYAiABKAlSB3Nob3J0SWQSOgoHY2hhbm5lbBgDIAEoCzIgLnRv'
    'a3VseS5jb21tb24udjEuQ2hhbm5lbFN1bW1hcnlSB2NoYW5uZWwSLQoFY292ZXIYBCABKAsyFy'
    '50b2t1bHkuY29tbW9uLnYxLkltYWdlUgVjb3Zlcg==');

@$core.Deprecated('Use shortViewerStateDescriptor instead')
const ShortViewerState$json = {
  '1': 'ShortViewerState',
  '2': [
    {'1': 'is_owner', '3': 1, '4': 1, '5': 8, '10': 'isOwner'},
    {'1': 'liked', '3': 2, '4': 1, '5': 8, '10': 'liked'},
    {'1': 'saved', '3': 3, '4': 1, '5': 8, '10': 'saved'},
    {'1': 'subscribed', '3': 4, '4': 1, '5': 8, '10': 'subscribed'},
    {'1': 'seen', '3': 5, '4': 1, '5': 8, '10': 'seen'},
    {'1': 'not_interested', '3': 6, '4': 1, '5': 8, '10': 'notInterested'},
  ],
};

/// Descriptor for `ShortViewerState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shortViewerStateDescriptor = $convert.base64Decode(
    'ChBTaG9ydFZpZXdlclN0YXRlEhkKCGlzX293bmVyGAEgASgIUgdpc093bmVyEhQKBWxpa2VkGA'
    'IgASgIUgVsaWtlZBIUCgVzYXZlZBgDIAEoCFIFc2F2ZWQSHgoKc3Vic2NyaWJlZBgEIAEoCFIK'
    'c3Vic2NyaWJlZBISCgRzZWVuGAUgASgIUgRzZWVuEiUKDm5vdF9pbnRlcmVzdGVkGAYgASgIUg'
    '1ub3RJbnRlcmVzdGVk');

@$core.Deprecated('Use shortStudioInfoDescriptor instead')
const ShortStudioInfo$json = {
  '1': 'ShortStudioInfo',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'processing_error', '3': 2, '4': 1, '5': 9, '10': 'processingError'},
    {'1': 'cover_offset_ms', '3': 3, '4': 1, '5': 5, '10': 'coverOffsetMs'},
    {'1': 'cover_pending', '3': 4, '4': 1, '5': 8, '10': 'coverPending'},
    {
      '1': 'notify_subscribers',
      '3': 5,
      '4': 1,
      '5': 8,
      '10': 'notifySubscribers'
    },
    {'1': 'circle_id', '3': 8, '4': 1, '5': 9, '10': 'circleId'},
  ],
  '9': [
    {'1': 6, '2': 7},
    {'1': 7, '2': 8},
  ],
};

/// Descriptor for `ShortStudioInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shortStudioInfoDescriptor = $convert.base64Decode(
    'Cg9TaG9ydFN0dWRpb0luZm8SGQoIYXNzZXRfaWQYASABKAlSB2Fzc2V0SWQSKQoQcHJvY2Vzc2'
    'luZ19lcnJvchgCIAEoCVIPcHJvY2Vzc2luZ0Vycm9yEiYKD2NvdmVyX29mZnNldF9tcxgDIAEo'
    'BVINY292ZXJPZmZzZXRNcxIjCg1jb3Zlcl9wZW5kaW5nGAQgASgIUgxjb3ZlclBlbmRpbmcSLQ'
    'oSbm90aWZ5X3N1YnNjcmliZXJzGAUgASgIUhFub3RpZnlTdWJzY3JpYmVycxIbCgljaXJjbGVf'
    'aWQYCCABKAlSCGNpcmNsZUlkSgQIBhAHSgQIBxAI');

@$core.Deprecated('Use shortDescriptor instead')
const Short$json = {
  '1': 'Short',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'short_id', '3': 2, '4': 1, '5': 9, '10': 'shortId'},
    {
      '1': 'channel',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {'1': 'caption', '3': 4, '4': 1, '5': 9, '10': 'caption'},
    {'1': 'hashtags', '3': 5, '4': 3, '5': 9, '10': 'hashtags'},
    {
      '1': 'mentions',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Mention',
      '10': 'mentions'
    },
    {
      '1': 'cover',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'cover'
    },
    {
      '1': 'cover_kind',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.CoverKind',
      '10': 'coverKind'
    },
    {
      '1': 'playback',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.VideoInfo',
      '10': 'playback'
    },
    {'1': 'duration_seconds', '3': 10, '4': 1, '5': 1, '10': 'durationSeconds'},
    {'1': 'width', '3': 11, '4': 1, '5': 5, '10': 'width'},
    {'1': 'height', '3': 12, '4': 1, '5': 5, '10': 'height'},
    {
      '1': 'visibility',
      '3': 13,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {
      '1': 'status',
      '3': 14,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.ShortStatus',
      '10': 'status'
    },
    {'1': 'comments_enabled', '3': 15, '4': 1, '5': 8, '10': 'commentsEnabled'},
    {'1': 'allow_remix', '3': 16, '4': 1, '5': 8, '10': 'allowRemix'},
    {'1': 'allow_duet', '3': 17, '4': 1, '5': 8, '10': 'allowDuet'},
    {
      '1': 'sound',
      '3': 18,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Sound',
      '10': 'sound'
    },
    {
      '1': 'remix_of',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.RemixSource',
      '10': 'remixOf'
    },
    {
      '1': 'source',
      '3': 20,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'source'
    },
    {'1': 'view_count', '3': 21, '4': 1, '5': 3, '10': 'viewCount'},
    {'1': 'like_count', '3': 22, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'comment_count', '3': 23, '4': 1, '5': 3, '10': 'commentCount'},
    {'1': 'share_count', '3': 24, '4': 1, '5': 3, '10': 'shareCount'},
    {'1': 'save_count', '3': 25, '4': 1, '5': 3, '10': 'saveCount'},
    {'1': 'pinned', '3': 26, '4': 1, '5': 8, '10': 'pinned'},
    {
      '1': 'created_at',
      '3': 27,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'published_at',
      '3': 28,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishedAt'
    },
    {
      '1': 'viewer',
      '3': 29,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.ShortViewerState',
      '10': 'viewer'
    },
    {
      '1': 'studio',
      '3': 30,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.ShortStudioInfo',
      '10': 'studio'
    },
    {'1': 'share_url', '3': 31, '4': 1, '5': 9, '10': 'shareUrl'},
    {'1': 'remix_count', '3': 32, '4': 1, '5': 3, '10': 'remixCount'},
  ],
};

/// Descriptor for `Short`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shortDescriptor = $convert.base64Decode(
    'CgVTaG9ydBIOCgJpZBgBIAEoCVICaWQSGQoIc2hvcnRfaWQYAiABKAlSB3Nob3J0SWQSOgoHY2'
    'hhbm5lbBgDIAEoCzIgLnRva3VseS5jb21tb24udjEuQ2hhbm5lbFN1bW1hcnlSB2NoYW5uZWwS'
    'GAoHY2FwdGlvbhgEIAEoCVIHY2FwdGlvbhIaCghoYXNodGFncxgFIAMoCVIIaGFzaHRhZ3MSNQ'
    'oIbWVudGlvbnMYBiADKAsyGS50b2t1bHkuc2hvcnRzLnYxLk1lbnRpb25SCG1lbnRpb25zEi0K'
    'BWNvdmVyGAcgASgLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIFY292ZXISOgoKY292ZXJfa2'
    'luZBgIIAEoDjIbLnRva3VseS5zaG9ydHMudjEuQ292ZXJLaW5kUgljb3ZlcktpbmQSNgoIcGxh'
    'eWJhY2sYCSABKAsyGi50b2t1bHkubWVkaWEudjEuVmlkZW9JbmZvUghwbGF5YmFjaxIpChBkdX'
    'JhdGlvbl9zZWNvbmRzGAogASgBUg9kdXJhdGlvblNlY29uZHMSFAoFd2lkdGgYCyABKAVSBXdp'
    'ZHRoEhYKBmhlaWdodBgMIAEoBVIGaGVpZ2h0EjwKCnZpc2liaWxpdHkYDSABKA4yHC50b2t1bH'
    'kuY29tbW9uLnYxLlZpc2liaWxpdHlSCnZpc2liaWxpdHkSNQoGc3RhdHVzGA4gASgOMh0udG9r'
    'dWx5LnNob3J0cy52MS5TaG9ydFN0YXR1c1IGc3RhdHVzEikKEGNvbW1lbnRzX2VuYWJsZWQYDy'
    'ABKAhSD2NvbW1lbnRzRW5hYmxlZBIfCgthbGxvd19yZW1peBgQIAEoCFIKYWxsb3dSZW1peBId'
    'CgphbGxvd19kdWV0GBEgASgIUglhbGxvd0R1ZXQSLQoFc291bmQYEiABKAsyFy50b2t1bHkuc2'
    'hvcnRzLnYxLlNvdW5kUgVzb3VuZBI4CghyZW1peF9vZhgTIAEoCzIdLnRva3VseS5zaG9ydHMu'
    'djEuUmVtaXhTb3VyY2VSB3JlbWl4T2YSNAoGc291cmNlGBQgASgLMhwudG9rdWx5LmNvbW1vbi'
    '52MS5TdWJqZWN0UmVmUgZzb3VyY2USHQoKdmlld19jb3VudBgVIAEoA1IJdmlld0NvdW50Eh0K'
    'Cmxpa2VfY291bnQYFiABKANSCWxpa2VDb3VudBIjCg1jb21tZW50X2NvdW50GBcgASgDUgxjb2'
    '1tZW50Q291bnQSHwoLc2hhcmVfY291bnQYGCABKANSCnNoYXJlQ291bnQSHQoKc2F2ZV9jb3Vu'
    'dBgZIAEoA1IJc2F2ZUNvdW50EhYKBnBpbm5lZBgaIAEoCFIGcGlubmVkEjkKCmNyZWF0ZWRfYX'
    'QYGyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSPQoMcHVibGlz'
    'aGVkX2F0GBwgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILcHVibGlzaGVkQXQSOg'
    'oGdmlld2VyGB0gASgLMiIudG9rdWx5LnNob3J0cy52MS5TaG9ydFZpZXdlclN0YXRlUgZ2aWV3'
    'ZXISOQoGc3R1ZGlvGB4gASgLMiEudG9rdWx5LnNob3J0cy52MS5TaG9ydFN0dWRpb0luZm9SBn'
    'N0dWRpbxIbCglzaGFyZV91cmwYHyABKAlSCHNoYXJlVXJsEh8KC3JlbWl4X2NvdW50GCAgASgD'
    'UgpyZW1peENvdW50');

@$core.Deprecated('Use coverInputDescriptor instead')
const CoverInput$json = {
  '1': 'CoverInput',
  '2': [
    {'1': 'offset_ms', '3': 1, '4': 1, '5': 5, '9': 0, '10': 'offsetMs'},
    {'1': 'asset_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'assetId'},
    {'1': 'poster', '3': 3, '4': 1, '5': 8, '9': 0, '10': 'poster'},
  ],
  '8': [
    {'1': 'cover'},
  ],
};

/// Descriptor for `CoverInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List coverInputDescriptor = $convert.base64Decode(
    'CgpDb3ZlcklucHV0Eh0KCW9mZnNldF9tcxgBIAEoBUgAUghvZmZzZXRNcxIbCghhc3NldF9pZB'
    'gCIAEoCUgAUgdhc3NldElkEhgKBnBvc3RlchgDIAEoCEgAUgZwb3N0ZXJCBwoFY292ZXI=');

@$core.Deprecated('Use externalTrackDescriptor instead')
const ExternalTrack$json = {
  '1': 'ExternalTrack',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'artist', '3': 2, '4': 1, '5': 9, '10': 'artist'},
  ],
};

/// Descriptor for `ExternalTrack`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List externalTrackDescriptor = $convert.base64Decode(
    'Cg1FeHRlcm5hbFRyYWNrEhQKBXRpdGxlGAEgASgJUgV0aXRsZRIWCgZhcnRpc3QYAiABKAlSBm'
    'FydGlzdA==');

@$core.Deprecated('Use soundInputDescriptor instead')
const SoundInput$json = {
  '1': 'SoundInput',
  '2': [
    {'1': 'sound_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'soundId'},
    {
      '1': 'external',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.ExternalTrack',
      '9': 0,
      '10': 'external'
    },
    {
      '1': 'original_title',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'originalTitle'
    },
  ],
  '8': [
    {'1': 'sound'},
  ],
};

/// Descriptor for `SoundInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List soundInputDescriptor = $convert.base64Decode(
    'CgpTb3VuZElucHV0EhsKCHNvdW5kX2lkGAEgASgJSABSB3NvdW5kSWQSPQoIZXh0ZXJuYWwYAi'
    'ABKAsyHy50b2t1bHkuc2hvcnRzLnYxLkV4dGVybmFsVHJhY2tIAFIIZXh0ZXJuYWwSJwoOb3Jp'
    'Z2luYWxfdGl0bGUYAyABKAlIAFINb3JpZ2luYWxUaXRsZUIHCgVzb3VuZA==');

@$core.Deprecated('Use remixInputDescriptor instead')
const RemixInput$json = {
  '1': 'RemixInput',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.RemixKind',
      '10': 'kind'
    },
  ],
};

/// Descriptor for `RemixInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remixInputDescriptor = $convert.base64Decode(
    'CgpSZW1peElucHV0EhkKCHNob3J0X2lkGAEgASgJUgdzaG9ydElkEi8KBGtpbmQYAiABKA4yGy'
    '50b2t1bHkuc2hvcnRzLnYxLlJlbWl4S2luZFIEa2luZA==');

@$core.Deprecated('Use createShortRequestDescriptor instead')
const CreateShortRequest$json = {
  '1': 'CreateShortRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'asset_id', '3': 2, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'caption', '3': 3, '4': 1, '5': 9, '10': 'caption'},
    {
      '1': 'visibility',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {
      '1': 'comments_enabled',
      '3': 5,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'commentsEnabled',
      '17': true
    },
    {
      '1': 'allow_remix',
      '3': 6,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'allowRemix',
      '17': true
    },
    {
      '1': 'allow_duet',
      '3': 7,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'allowDuet',
      '17': true
    },
    {
      '1': 'cover',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.CoverInput',
      '10': 'cover'
    },
    {
      '1': 'sound',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.SoundInput',
      '10': 'sound'
    },
    {
      '1': 'source',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'source'
    },
    {
      '1': 'remix',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.RemixInput',
      '10': 'remix'
    },
    {
      '1': 'notify_subscribers',
      '3': 12,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'notifySubscribers',
      '17': true
    },
    {'1': 'circle_id', '3': 13, '4': 1, '5': 9, '10': 'circleId'},
  ],
  '8': [
    {'1': '_comments_enabled'},
    {'1': '_allow_remix'},
    {'1': '_allow_duet'},
    {'1': '_notify_subscribers'},
  ],
};

/// Descriptor for `CreateShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createShortRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVTaG9ydFJlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElkEhkKCG'
    'Fzc2V0X2lkGAIgASgJUgdhc3NldElkEhgKB2NhcHRpb24YAyABKAlSB2NhcHRpb24SPAoKdmlz'
    'aWJpbGl0eRgEIAEoDjIcLnRva3VseS5jb21tb24udjEuVmlzaWJpbGl0eVIKdmlzaWJpbGl0eR'
    'IuChBjb21tZW50c19lbmFibGVkGAUgASgISABSD2NvbW1lbnRzRW5hYmxlZIgBARIkCgthbGxv'
    'd19yZW1peBgGIAEoCEgBUgphbGxvd1JlbWl4iAEBEiIKCmFsbG93X2R1ZXQYByABKAhIAlIJYW'
    'xsb3dEdWV0iAEBEjIKBWNvdmVyGAggASgLMhwudG9rdWx5LnNob3J0cy52MS5Db3ZlcklucHV0'
    'UgVjb3ZlchIyCgVzb3VuZBgJIAEoCzIcLnRva3VseS5zaG9ydHMudjEuU291bmRJbnB1dFIFc2'
    '91bmQSNAoGc291cmNlGAogASgLMhwudG9rdWx5LmNvbW1vbi52MS5TdWJqZWN0UmVmUgZzb3Vy'
    'Y2USMgoFcmVtaXgYCyABKAsyHC50b2t1bHkuc2hvcnRzLnYxLlJlbWl4SW5wdXRSBXJlbWl4Ej'
    'IKEm5vdGlmeV9zdWJzY3JpYmVycxgMIAEoCEgDUhFub3RpZnlTdWJzY3JpYmVyc4gBARIbCglj'
    'aXJjbGVfaWQYDSABKAlSCGNpcmNsZUlkQhMKEV9jb21tZW50c19lbmFibGVkQg4KDF9hbGxvd1'
    '9yZW1peEINCgtfYWxsb3dfZHVldEIVChNfbm90aWZ5X3N1YnNjcmliZXJz');

@$core.Deprecated('Use createShortResponseDescriptor instead')
const CreateShortResponse$json = {
  '1': 'CreateShortResponse',
  '2': [
    {
      '1': 'short',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'short'
    },
  ],
};

/// Descriptor for `CreateShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createShortResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVTaG9ydFJlc3BvbnNlEi0KBXNob3J0GAEgASgLMhcudG9rdWx5LnNob3J0cy52MS'
    '5TaG9ydFIFc2hvcnQ=');

@$core.Deprecated('Use updateShortRequestDescriptor instead')
const UpdateShortRequest$json = {
  '1': 'UpdateShortRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
    {
      '1': 'caption',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'caption',
      '17': true
    },
    {
      '1': 'visibility',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '9': 1,
      '10': 'visibility',
      '17': true
    },
    {
      '1': 'comments_enabled',
      '3': 4,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'commentsEnabled',
      '17': true
    },
    {
      '1': 'allow_remix',
      '3': 5,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'allowRemix',
      '17': true
    },
    {
      '1': 'allow_duet',
      '3': 6,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'allowDuet',
      '17': true
    },
    {
      '1': 'cover',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.CoverInput',
      '10': 'cover'
    },
    {'1': 'circle_id', '3': 8, '4': 1, '5': 9, '10': 'circleId'},
  ],
  '8': [
    {'1': '_caption'},
    {'1': '_visibility'},
    {'1': '_comments_enabled'},
    {'1': '_allow_remix'},
    {'1': '_allow_duet'},
  ],
};

/// Descriptor for `UpdateShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateShortRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVTaG9ydFJlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQSHQoHY2FwdG'
    'lvbhgCIAEoCUgAUgdjYXB0aW9uiAEBEkEKCnZpc2liaWxpdHkYAyABKA4yHC50b2t1bHkuY29t'
    'bW9uLnYxLlZpc2liaWxpdHlIAVIKdmlzaWJpbGl0eYgBARIuChBjb21tZW50c19lbmFibGVkGA'
    'QgASgISAJSD2NvbW1lbnRzRW5hYmxlZIgBARIkCgthbGxvd19yZW1peBgFIAEoCEgDUgphbGxv'
    'd1JlbWl4iAEBEiIKCmFsbG93X2R1ZXQYBiABKAhIBFIJYWxsb3dEdWV0iAEBEjIKBWNvdmVyGA'
    'cgASgLMhwudG9rdWx5LnNob3J0cy52MS5Db3ZlcklucHV0UgVjb3ZlchIbCgljaXJjbGVfaWQY'
    'CCABKAlSCGNpcmNsZUlkQgoKCF9jYXB0aW9uQg0KC192aXNpYmlsaXR5QhMKEV9jb21tZW50c1'
    '9lbmFibGVkQg4KDF9hbGxvd19yZW1peEINCgtfYWxsb3dfZHVldA==');

@$core.Deprecated('Use updateShortResponseDescriptor instead')
const UpdateShortResponse$json = {
  '1': 'UpdateShortResponse',
  '2': [
    {
      '1': 'short',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'short'
    },
  ],
};

/// Descriptor for `UpdateShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateShortResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVTaG9ydFJlc3BvbnNlEi0KBXNob3J0GAEgASgLMhcudG9rdWx5LnNob3J0cy52MS'
    '5TaG9ydFIFc2hvcnQ=');

@$core.Deprecated('Use deleteShortRequestDescriptor instead')
const DeleteShortRequest$json = {
  '1': 'DeleteShortRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
  ],
};

/// Descriptor for `DeleteShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteShortRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVTaG9ydFJlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQ=');

@$core.Deprecated('Use deleteShortResponseDescriptor instead')
const DeleteShortResponse$json = {
  '1': 'DeleteShortResponse',
};

/// Descriptor for `DeleteShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteShortResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVTaG9ydFJlc3BvbnNl');

@$core.Deprecated('Use getShortRequestDescriptor instead')
const GetShortRequest$json = {
  '1': 'GetShortRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
  ],
};

/// Descriptor for `GetShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getShortRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRTaG9ydFJlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQ=');

@$core.Deprecated('Use getShortResponseDescriptor instead')
const GetShortResponse$json = {
  '1': 'GetShortResponse',
  '2': [
    {
      '1': 'short',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'short'
    },
  ],
};

/// Descriptor for `GetShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getShortResponseDescriptor = $convert.base64Decode(
    'ChBHZXRTaG9ydFJlc3BvbnNlEi0KBXNob3J0GAEgASgLMhcudG9rdWx5LnNob3J0cy52MS5TaG'
    '9ydFIFc2hvcnQ=');

@$core.Deprecated('Use batchGetShortsRequestDescriptor instead')
const BatchGetShortsRequest$json = {
  '1': 'BatchGetShortsRequest',
  '2': [
    {'1': 'short_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'shortIds'},
  ],
};

/// Descriptor for `BatchGetShortsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetShortsRequestDescriptor = $convert.base64Decode(
    'ChVCYXRjaEdldFNob3J0c1JlcXVlc3QSOAoJc2hvcnRfaWRzGAEgAygJQhu6SAWSAQIQMoK1GA'
    '9UT09fTUFOWV9TSE9SVFNSCHNob3J0SWRz');

@$core.Deprecated('Use batchGetShortsResponseDescriptor instead')
const BatchGetShortsResponse$json = {
  '1': 'BatchGetShortsResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
    },
  ],
};

/// Descriptor for `BatchGetShortsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetShortsResponseDescriptor =
    $convert.base64Decode(
        'ChZCYXRjaEdldFNob3J0c1Jlc3BvbnNlEi8KBnNob3J0cxgBIAMoCzIXLnRva3VseS5zaG9ydH'
        'MudjEuU2hvcnRSBnNob3J0cw==');

@$core.Deprecated('Use listMyShortsRequestDescriptor instead')
const ListMyShortsRequest$json = {
  '1': 'ListMyShortsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.ShortStatus',
      '10': 'status'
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

/// Descriptor for `ListMyShortsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyShortsRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0TXlTaG9ydHNSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZBI1Cg'
    'ZzdGF0dXMYAiABKA4yHS50b2t1bHkuc2hvcnRzLnYxLlNob3J0U3RhdHVzUgZzdGF0dXMSMQoE'
    'cGFnZRgDIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listMyShortsResponseDescriptor instead')
const ListMyShortsResponse$json = {
  '1': 'ListMyShortsResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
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

/// Descriptor for `ListMyShortsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyShortsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0TXlTaG9ydHNSZXNwb25zZRIvCgZzaG9ydHMYASADKAsyFy50b2t1bHkuc2hvcnRzLn'
    'YxLlNob3J0UgZzaG9ydHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUlu'
    'Zm9SBHBhZ2U=');

@$core.Deprecated('Use pinShortRequestDescriptor instead')
const PinShortRequest$json = {
  '1': 'PinShortRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
  ],
};

/// Descriptor for `PinShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinShortRequestDescriptor = $convert.base64Decode(
    'Cg9QaW5TaG9ydFJlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQ=');

@$core.Deprecated('Use pinShortResponseDescriptor instead')
const PinShortResponse$json = {
  '1': 'PinShortResponse',
  '2': [
    {
      '1': 'short',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'short'
    },
  ],
};

/// Descriptor for `PinShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinShortResponseDescriptor = $convert.base64Decode(
    'ChBQaW5TaG9ydFJlc3BvbnNlEi0KBXNob3J0GAEgASgLMhcudG9rdWx5LnNob3J0cy52MS5TaG'
    '9ydFIFc2hvcnQ=');

@$core.Deprecated('Use unpinShortRequestDescriptor instead')
const UnpinShortRequest$json = {
  '1': 'UnpinShortRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
  ],
};

/// Descriptor for `UnpinShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinShortRequestDescriptor = $convert.base64Decode(
    'ChFVbnBpblNob3J0UmVxdWVzdBIZCghzaG9ydF9pZBgBIAEoCVIHc2hvcnRJZA==');

@$core.Deprecated('Use unpinShortResponseDescriptor instead')
const UnpinShortResponse$json = {
  '1': 'UnpinShortResponse',
  '2': [
    {
      '1': 'short',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'short'
    },
  ],
};

/// Descriptor for `UnpinShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinShortResponseDescriptor = $convert.base64Decode(
    'ChJVbnBpblNob3J0UmVzcG9uc2USLQoFc2hvcnQYASABKAsyFy50b2t1bHkuc2hvcnRzLnYxLl'
    'Nob3J0UgVzaG9ydA==');

@$core.Deprecated('Use saveShortRequestDescriptor instead')
const SaveShortRequest$json = {
  '1': 'SaveShortRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
  ],
};

/// Descriptor for `SaveShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveShortRequestDescriptor = $convert.base64Decode(
    'ChBTYXZlU2hvcnRSZXF1ZXN0EhkKCHNob3J0X2lkGAEgASgJUgdzaG9ydElk');

@$core.Deprecated('Use saveShortResponseDescriptor instead')
const SaveShortResponse$json = {
  '1': 'SaveShortResponse',
  '2': [
    {'1': 'save_count', '3': 1, '4': 1, '5': 3, '10': 'saveCount'},
  ],
};

/// Descriptor for `SaveShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveShortResponseDescriptor = $convert.base64Decode(
    'ChFTYXZlU2hvcnRSZXNwb25zZRIdCgpzYXZlX2NvdW50GAEgASgDUglzYXZlQ291bnQ=');

@$core.Deprecated('Use unsaveShortRequestDescriptor instead')
const UnsaveShortRequest$json = {
  '1': 'UnsaveShortRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
  ],
};

/// Descriptor for `UnsaveShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsaveShortRequestDescriptor =
    $convert.base64Decode(
        'ChJVbnNhdmVTaG9ydFJlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQ=');

@$core.Deprecated('Use unsaveShortResponseDescriptor instead')
const UnsaveShortResponse$json = {
  '1': 'UnsaveShortResponse',
  '2': [
    {'1': 'save_count', '3': 1, '4': 1, '5': 3, '10': 'saveCount'},
  ],
};

/// Descriptor for `UnsaveShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsaveShortResponseDescriptor = $convert.base64Decode(
    'ChNVbnNhdmVTaG9ydFJlc3BvbnNlEh0KCnNhdmVfY291bnQYASABKANSCXNhdmVDb3VudA==');

@$core.Deprecated('Use listSavedShortsRequestDescriptor instead')
const ListSavedShortsRequest$json = {
  '1': 'ListSavedShortsRequest',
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

/// Descriptor for `ListSavedShortsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSavedShortsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0U2F2ZWRTaG9ydHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listSavedShortsResponseDescriptor instead')
const ListSavedShortsResponse$json = {
  '1': 'ListSavedShortsResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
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

/// Descriptor for `ListSavedShortsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSavedShortsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0U2F2ZWRTaG9ydHNSZXNwb25zZRIvCgZzaG9ydHMYASADKAsyFy50b2t1bHkuc2hvcn'
    'RzLnYxLlNob3J0UgZzaG9ydHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFn'
    'ZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listLikedShortsRequestDescriptor instead')
const ListLikedShortsRequest$json = {
  '1': 'ListLikedShortsRequest',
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

/// Descriptor for `ListLikedShortsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLikedShortsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0TGlrZWRTaG9ydHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listLikedShortsResponseDescriptor instead')
const ListLikedShortsResponse$json = {
  '1': 'ListLikedShortsResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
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

/// Descriptor for `ListLikedShortsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLikedShortsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0TGlrZWRTaG9ydHNSZXNwb25zZRIvCgZzaG9ydHMYASADKAsyFy50b2t1bHkuc2hvcn'
    'RzLnYxLlNob3J0UgZzaG9ydHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFn'
    'ZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use shareShortRequestDescriptor instead')
const ShareShortRequest$json = {
  '1': 'ShareShortRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
    {
      '1': 'target',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.ShareTarget',
      '10': 'target'
    },
  ],
};

/// Descriptor for `ShareShortRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shareShortRequestDescriptor = $convert.base64Decode(
    'ChFTaGFyZVNob3J0UmVxdWVzdBIZCghzaG9ydF9pZBgBIAEoCVIHc2hvcnRJZBI1CgZ0YXJnZX'
    'QYAiABKA4yHS50b2t1bHkuc2hvcnRzLnYxLlNoYXJlVGFyZ2V0UgZ0YXJnZXQ=');

@$core.Deprecated('Use shareShortResponseDescriptor instead')
const ShareShortResponse$json = {
  '1': 'ShareShortResponse',
  '2': [
    {'1': 'url', '3': 1, '4': 1, '5': 9, '10': 'url'},
    {'1': 'share_count', '3': 2, '4': 1, '5': 3, '10': 'shareCount'},
  ],
};

/// Descriptor for `ShareShortResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shareShortResponseDescriptor = $convert.base64Decode(
    'ChJTaGFyZVNob3J0UmVzcG9uc2USEAoDdXJsGAEgASgJUgN1cmwSHwoLc2hhcmVfY291bnQYAi'
    'ABKANSCnNoYXJlQ291bnQ=');

@$core.Deprecated('Use listRemixesRequestDescriptor instead')
const ListRemixesRequest$json = {
  '1': 'ListRemixesRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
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

/// Descriptor for `ListRemixesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRemixesRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0UmVtaXhlc1JlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQSMQoEcGFnZR'
    'gCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listRemixesResponseDescriptor instead')
const ListRemixesResponse$json = {
  '1': 'ListRemixesResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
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

/// Descriptor for `ListRemixesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRemixesResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0UmVtaXhlc1Jlc3BvbnNlEi8KBnNob3J0cxgBIAMoCzIXLnRva3VseS5zaG9ydHMudj'
    'EuU2hvcnRSBnNob3J0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5m'
    'b1IEcGFnZQ==');

@$core.Deprecated('Use feedItemDescriptor instead')
const FeedItem$json = {
  '1': 'FeedItem',
  '2': [
    {
      '1': 'short',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'short'
    },
    {
      '1': 'reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.FeedReason',
      '10': 'reason'
    },
    {'1': 'hashtag', '3': 3, '4': 1, '5': 9, '10': 'hashtag'},
    {
      '1': 'friend',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'friend'
    },
    {'1': 'repeat', '3': 5, '4': 1, '5': 8, '10': 'repeat'},
  ],
};

/// Descriptor for `FeedItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List feedItemDescriptor = $convert.base64Decode(
    'CghGZWVkSXRlbRItCgVzaG9ydBgBIAEoCzIXLnRva3VseS5zaG9ydHMudjEuU2hvcnRSBXNob3'
    'J0EjQKBnJlYXNvbhgCIAEoDjIcLnRva3VseS5zaG9ydHMudjEuRmVlZFJlYXNvblIGcmVhc29u'
    'EhgKB2hhc2h0YWcYAyABKAlSB2hhc2h0YWcSNQoGZnJpZW5kGAQgASgLMh0udG9rdWx5LmNvbW'
    '1vbi52MS5Vc2VyU3VtbWFyeVIGZnJpZW5kEhYKBnJlcGVhdBgFIAEoCFIGcmVwZWF0');

@$core.Deprecated('Use getForYouFeedRequestDescriptor instead')
const GetForYouFeedRequest$json = {
  '1': 'GetForYouFeedRequest',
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

/// Descriptor for `GetForYouFeedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getForYouFeedRequestDescriptor = $convert.base64Decode(
    'ChRHZXRGb3JZb3VGZWVkUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS'
    '5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use getForYouFeedResponseDescriptor instead')
const GetForYouFeedResponse$json = {
  '1': 'GetForYouFeedResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.FeedItem',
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
  ],
};

/// Descriptor for `GetForYouFeedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getForYouFeedResponseDescriptor = $convert.base64Decode(
    'ChVHZXRGb3JZb3VGZWVkUmVzcG9uc2USMAoFaXRlbXMYASADKAsyGi50b2t1bHkuc2hvcnRzLn'
    'YxLkZlZWRJdGVtUgVpdGVtcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'SW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getFollowingFeedRequestDescriptor instead')
const GetFollowingFeedRequest$json = {
  '1': 'GetFollowingFeedRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'skip_seen', '3': 2, '4': 1, '5': 8, '10': 'skipSeen'},
  ],
};

/// Descriptor for `GetFollowingFeedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFollowingFeedRequestDescriptor =
    $convert.base64Decode(
        'ChdHZXRGb2xsb3dpbmdGZWVkUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi'
        '52MS5QYWdlUmVxdWVzdFIEcGFnZRIbCglza2lwX3NlZW4YAiABKAhSCHNraXBTZWVu');

@$core.Deprecated('Use getFollowingFeedResponseDescriptor instead')
const GetFollowingFeedResponse$json = {
  '1': 'GetFollowingFeedResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.FeedItem',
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
  ],
};

/// Descriptor for `GetFollowingFeedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFollowingFeedResponseDescriptor = $convert.base64Decode(
    'ChhHZXRGb2xsb3dpbmdGZWVkUmVzcG9uc2USMAoFaXRlbXMYASADKAsyGi50b2t1bHkuc2hvcn'
    'RzLnYxLkZlZWRJdGVtUgVpdGVtcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getFriendsFeedRequestDescriptor instead')
const GetFriendsFeedRequest$json = {
  '1': 'GetFriendsFeedRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'skip_seen', '3': 2, '4': 1, '5': 8, '10': 'skipSeen'},
  ],
};

/// Descriptor for `GetFriendsFeedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFriendsFeedRequestDescriptor = $convert.base64Decode(
    'ChVHZXRGcmllbmRzRmVlZFJlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udj'
    'EuUGFnZVJlcXVlc3RSBHBhZ2USGwoJc2tpcF9zZWVuGAIgASgIUghza2lwU2Vlbg==');

@$core.Deprecated('Use getFriendsFeedResponseDescriptor instead')
const GetFriendsFeedResponse$json = {
  '1': 'GetFriendsFeedResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.FeedItem',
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
  ],
};

/// Descriptor for `GetFriendsFeedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFriendsFeedResponseDescriptor = $convert.base64Decode(
    'ChZHZXRGcmllbmRzRmVlZFJlc3BvbnNlEjAKBWl0ZW1zGAEgAygLMhoudG9rdWx5LnNob3J0cy'
    '52MS5GZWVkSXRlbVIFaXRlbXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFn'
    'ZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use playbackReportDescriptor instead')
const PlaybackReport$json = {
  '1': 'PlaybackReport',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
    {
      '1': 'source',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.PlaybackSource',
      '10': 'source'
    },
    {'1': 'watched_ms', '3': 3, '4': 1, '5': 3, '10': 'watchedMs'},
    {'1': 'completions', '3': 4, '4': 1, '5': 5, '10': 'completions'},
  ],
};

/// Descriptor for `PlaybackReport`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List playbackReportDescriptor = $convert.base64Decode(
    'Cg5QbGF5YmFja1JlcG9ydBIZCghzaG9ydF9pZBgBIAEoCVIHc2hvcnRJZBI4CgZzb3VyY2UYAi'
    'ABKA4yIC50b2t1bHkuc2hvcnRzLnYxLlBsYXliYWNrU291cmNlUgZzb3VyY2USHQoKd2F0Y2hl'
    'ZF9tcxgDIAEoA1IJd2F0Y2hlZE1zEiAKC2NvbXBsZXRpb25zGAQgASgFUgtjb21wbGV0aW9ucw'
    '==');

@$core.Deprecated('Use reportPlaybackRequestDescriptor instead')
const ReportPlaybackRequest$json = {
  '1': 'ReportPlaybackRequest',
  '2': [
    {
      '1': 'reports',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.PlaybackReport',
      '8': {},
      '10': 'reports'
    },
  ],
};

/// Descriptor for `ReportPlaybackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportPlaybackRequestDescriptor = $convert.base64Decode(
    'ChVSZXBvcnRQbGF5YmFja1JlcXVlc3QSWAoHcmVwb3J0cxgBIAMoCzIgLnRva3VseS5zaG9ydH'
    'MudjEuUGxheWJhY2tSZXBvcnRCHLpIBZIBAhAygrUYEFRPT19NQU5ZX1JFUE9SVFNSB3JlcG9y'
    'dHM=');

@$core.Deprecated('Use reportPlaybackResponseDescriptor instead')
const ReportPlaybackResponse$json = {
  '1': 'ReportPlaybackResponse',
  '2': [
    {'1': 'accepted', '3': 1, '4': 1, '5': 5, '10': 'accepted'},
    {'1': 'views_counted', '3': 2, '4': 1, '5': 5, '10': 'viewsCounted'},
  ],
};

/// Descriptor for `ReportPlaybackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportPlaybackResponseDescriptor =
    $convert.base64Decode(
        'ChZSZXBvcnRQbGF5YmFja1Jlc3BvbnNlEhoKCGFjY2VwdGVkGAEgASgFUghhY2NlcHRlZBIjCg'
        '12aWV3c19jb3VudGVkGAIgASgFUgx2aWV3c0NvdW50ZWQ=');

@$core.Deprecated('Use markNotInterestedRequestDescriptor instead')
const MarkNotInterestedRequest$json = {
  '1': 'MarkNotInterestedRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
  ],
};

/// Descriptor for `MarkNotInterestedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markNotInterestedRequestDescriptor =
    $convert.base64Decode(
        'ChhNYXJrTm90SW50ZXJlc3RlZFJlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQ=');

@$core.Deprecated('Use markNotInterestedResponseDescriptor instead')
const MarkNotInterestedResponse$json = {
  '1': 'MarkNotInterestedResponse',
};

/// Descriptor for `MarkNotInterestedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markNotInterestedResponseDescriptor =
    $convert.base64Decode('ChlNYXJrTm90SW50ZXJlc3RlZFJlc3BvbnNl');

@$core.Deprecated('Use undoNotInterestedRequestDescriptor instead')
const UndoNotInterestedRequest$json = {
  '1': 'UndoNotInterestedRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
  ],
};

/// Descriptor for `UndoNotInterestedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List undoNotInterestedRequestDescriptor =
    $convert.base64Decode(
        'ChhVbmRvTm90SW50ZXJlc3RlZFJlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQ=');

@$core.Deprecated('Use undoNotInterestedResponseDescriptor instead')
const UndoNotInterestedResponse$json = {
  '1': 'UndoNotInterestedResponse',
};

/// Descriptor for `UndoNotInterestedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List undoNotInterestedResponseDescriptor =
    $convert.base64Decode('ChlVbmRvTm90SW50ZXJlc3RlZFJlc3BvbnNl');

@$core.Deprecated('Use listChannelShortsRequestDescriptor instead')
const ListChannelShortsRequest$json = {
  '1': 'ListChannelShortsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'sort',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.ChannelShortSort',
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

/// Descriptor for `ListChannelShortsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelShortsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0Q2hhbm5lbFNob3J0c1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbE'
    'lkEjYKBHNvcnQYAiABKA4yIi50b2t1bHkuc2hvcnRzLnYxLkNoYW5uZWxTaG9ydFNvcnRSBHNv'
    'cnQSMQoEcGFnZRgDIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listChannelShortsResponseDescriptor instead')
const ListChannelShortsResponse$json = {
  '1': 'ListChannelShortsResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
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

/// Descriptor for `ListChannelShortsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelShortsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0Q2hhbm5lbFNob3J0c1Jlc3BvbnNlEi8KBnNob3J0cxgBIAMoCzIXLnRva3VseS5zaG'
    '9ydHMudjEuU2hvcnRSBnNob3J0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listUserShortsRequestDescriptor instead')
const ListUserShortsRequest$json = {
  '1': 'ListUserShortsRequest',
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

/// Descriptor for `ListUserShortsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserShortsRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0VXNlclNob3J0c1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEjEKBHBhZ2'
    'UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listUserShortsResponseDescriptor instead')
const ListUserShortsResponse$json = {
  '1': 'ListUserShortsResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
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

/// Descriptor for `ListUserShortsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserShortsResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0VXNlclNob3J0c1Jlc3BvbnNlEi8KBnNob3J0cxgBIAMoCzIXLnRva3VseS5zaG9ydH'
    'MudjEuU2hvcnRSBnNob3J0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'SW5mb1IEcGFnZQ==');

@$core.Deprecated('Use hashtagDescriptor instead')
const Hashtag$json = {
  '1': 'Hashtag',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'short_count', '3': 2, '4': 1, '5': 3, '10': 'shortCount'},
    {'1': 'view_count', '3': 3, '4': 1, '5': 3, '10': 'viewCount'},
    {'1': 'trending_rank', '3': 4, '4': 1, '5': 5, '10': 'trendingRank'},
  ],
};

/// Descriptor for `Hashtag`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hashtagDescriptor = $convert.base64Decode(
    'CgdIYXNodGFnEhAKA3RhZxgBIAEoCVIDdGFnEh8KC3Nob3J0X2NvdW50GAIgASgDUgpzaG9ydE'
    'NvdW50Eh0KCnZpZXdfY291bnQYAyABKANSCXZpZXdDb3VudBIjCg10cmVuZGluZ19yYW5rGAQg'
    'ASgFUgx0cmVuZGluZ1Jhbms=');

@$core.Deprecated('Use getHashtagRequestDescriptor instead')
const GetHashtagRequest$json = {
  '1': 'GetHashtagRequest',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
  ],
};

/// Descriptor for `GetHashtagRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHashtagRequestDescriptor = $convert
    .base64Decode('ChFHZXRIYXNodGFnUmVxdWVzdBIQCgN0YWcYASABKAlSA3RhZw==');

@$core.Deprecated('Use getHashtagResponseDescriptor instead')
const GetHashtagResponse$json = {
  '1': 'GetHashtagResponse',
  '2': [
    {
      '1': 'hashtag',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Hashtag',
      '10': 'hashtag'
    },
  ],
};

/// Descriptor for `GetHashtagResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHashtagResponseDescriptor = $convert.base64Decode(
    'ChJHZXRIYXNodGFnUmVzcG9uc2USMwoHaGFzaHRhZxgBIAEoCzIZLnRva3VseS5zaG9ydHMudj'
    'EuSGFzaHRhZ1IHaGFzaHRhZw==');

@$core.Deprecated('Use listHashtagShortsRequestDescriptor instead')
const ListHashtagShortsRequest$json = {
  '1': 'ListHashtagShortsRequest',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {
      '1': 'sort',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.HashtagSort',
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

/// Descriptor for `ListHashtagShortsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHashtagShortsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0SGFzaHRhZ1Nob3J0c1JlcXVlc3QSEAoDdGFnGAEgASgJUgN0YWcSMQoEc29ydBgCIA'
    'EoDjIdLnRva3VseS5zaG9ydHMudjEuSGFzaHRhZ1NvcnRSBHNvcnQSMQoEcGFnZRgDIAEoCzId'
    'LnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listHashtagShortsResponseDescriptor instead')
const ListHashtagShortsResponse$json = {
  '1': 'ListHashtagShortsResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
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

/// Descriptor for `ListHashtagShortsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHashtagShortsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0SGFzaHRhZ1Nob3J0c1Jlc3BvbnNlEi8KBnNob3J0cxgBIAMoCzIXLnRva3VseS5zaG'
    '9ydHMudjEuU2hvcnRSBnNob3J0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listTrendingHashtagsRequestDescriptor instead')
const ListTrendingHashtagsRequest$json = {
  '1': 'ListTrendingHashtagsRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListTrendingHashtagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingHashtagsRequestDescriptor =
    $convert.base64Decode(
        'ChtMaXN0VHJlbmRpbmdIYXNodGFnc1JlcXVlc3QSFAoFbGltaXQYASABKAVSBWxpbWl0');

@$core.Deprecated('Use listTrendingHashtagsResponseDescriptor instead')
const ListTrendingHashtagsResponse$json = {
  '1': 'ListTrendingHashtagsResponse',
  '2': [
    {
      '1': 'hashtags',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Hashtag',
      '10': 'hashtags'
    },
  ],
};

/// Descriptor for `ListTrendingHashtagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingHashtagsResponseDescriptor =
    $convert.base64Decode(
        'ChxMaXN0VHJlbmRpbmdIYXNodGFnc1Jlc3BvbnNlEjUKCGhhc2h0YWdzGAEgAygLMhkudG9rdW'
        'x5LnNob3J0cy52MS5IYXNodGFnUghoYXNodGFncw==');

@$core.Deprecated('Use suggestHashtagsRequestDescriptor instead')
const SuggestHashtagsRequest$json = {
  '1': 'SuggestHashtagsRequest',
  '2': [
    {'1': 'prefix', '3': 1, '4': 1, '5': 9, '10': 'prefix'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `SuggestHashtagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestHashtagsRequestDescriptor =
    $convert.base64Decode(
        'ChZTdWdnZXN0SGFzaHRhZ3NSZXF1ZXN0EhYKBnByZWZpeBgBIAEoCVIGcHJlZml4EhQKBWxpbW'
        'l0GAIgASgFUgVsaW1pdA==');

@$core.Deprecated('Use suggestHashtagsResponseDescriptor instead')
const SuggestHashtagsResponse$json = {
  '1': 'SuggestHashtagsResponse',
  '2': [
    {
      '1': 'hashtags',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Hashtag',
      '10': 'hashtags'
    },
  ],
};

/// Descriptor for `SuggestHashtagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestHashtagsResponseDescriptor =
    $convert.base64Decode(
        'ChdTdWdnZXN0SGFzaHRhZ3NSZXNwb25zZRI1CghoYXNodGFncxgBIAMoCzIZLnRva3VseS5zaG'
        '9ydHMudjEuSGFzaHRhZ1IIaGFzaHRhZ3M=');

@$core.Deprecated('Use getSoundRequestDescriptor instead')
const GetSoundRequest$json = {
  '1': 'GetSoundRequest',
  '2': [
    {'1': 'sound_id', '3': 1, '4': 1, '5': 9, '10': 'soundId'},
  ],
};

/// Descriptor for `GetSoundRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSoundRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRTb3VuZFJlcXVlc3QSGQoIc291bmRfaWQYASABKAlSB3NvdW5kSWQ=');

@$core.Deprecated('Use getSoundResponseDescriptor instead')
const GetSoundResponse$json = {
  '1': 'GetSoundResponse',
  '2': [
    {
      '1': 'sound',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Sound',
      '10': 'sound'
    },
  ],
};

/// Descriptor for `GetSoundResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSoundResponseDescriptor = $convert.base64Decode(
    'ChBHZXRTb3VuZFJlc3BvbnNlEi0KBXNvdW5kGAEgASgLMhcudG9rdWx5LnNob3J0cy52MS5Tb3'
    'VuZFIFc291bmQ=');

@$core.Deprecated('Use listSoundShortsRequestDescriptor instead')
const ListSoundShortsRequest$json = {
  '1': 'ListSoundShortsRequest',
  '2': [
    {'1': 'sound_id', '3': 1, '4': 1, '5': 9, '10': 'soundId'},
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

/// Descriptor for `ListSoundShortsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSoundShortsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0U291bmRTaG9ydHNSZXF1ZXN0EhkKCHNvdW5kX2lkGAEgASgJUgdzb3VuZElkEjEKBH'
        'BhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listSoundShortsResponseDescriptor instead')
const ListSoundShortsResponse$json = {
  '1': 'ListSoundShortsResponse',
  '2': [
    {
      '1': 'shorts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'shorts'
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

/// Descriptor for `ListSoundShortsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSoundShortsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0U291bmRTaG9ydHNSZXNwb25zZRIvCgZzaG9ydHMYASADKAsyFy50b2t1bHkuc2hvcn'
    'RzLnYxLlNob3J0UgZzaG9ydHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFn'
    'ZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use suggestSoundsRequestDescriptor instead')
const SuggestSoundsRequest$json = {
  '1': 'SuggestSoundsRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `SuggestSoundsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestSoundsRequestDescriptor = $convert.base64Decode(
    'ChRTdWdnZXN0U291bmRzUmVxdWVzdBIUCgVxdWVyeRgBIAEoCVIFcXVlcnkSFAoFbGltaXQYAi'
    'ABKAVSBWxpbWl0');

@$core.Deprecated('Use suggestSoundsResponseDescriptor instead')
const SuggestSoundsResponse$json = {
  '1': 'SuggestSoundsResponse',
  '2': [
    {
      '1': 'sounds',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.Sound',
      '10': 'sounds'
    },
  ],
};

/// Descriptor for `SuggestSoundsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestSoundsResponseDescriptor = $convert.base64Decode(
    'ChVTdWdnZXN0U291bmRzUmVzcG9uc2USLwoGc291bmRzGAEgAygLMhcudG9rdWx5LnNob3J0cy'
    '52MS5Tb3VuZFIGc291bmRz');

@$core.Deprecated('Use dateRangeDescriptor instead')
const DateRange$json = {
  '1': 'DateRange',
  '2': [
    {'1': 'start_date', '3': 1, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 2, '4': 1, '5': 9, '10': 'endDate'},
  ],
  '9': [
    {'1': 3, '2': 4},
  ],
};

/// Descriptor for `DateRange`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dateRangeDescriptor = $convert.base64Decode(
    'CglEYXRlUmFuZ2USHQoKc3RhcnRfZGF0ZRgBIAEoCVIJc3RhcnREYXRlEhkKCGVuZF9kYXRlGA'
    'IgASgJUgdlbmREYXRlSgQIAxAE');

@$core.Deprecated('Use shortAnalyticsTotalsDescriptor instead')
const ShortAnalyticsTotals$json = {
  '1': 'ShortAnalyticsTotals',
  '2': [
    {'1': 'views', '3': 1, '4': 1, '5': 3, '10': 'views'},
    {'1': 'unique_viewers', '3': 2, '4': 1, '5': 3, '10': 'uniqueViewers'},
    {
      '1': 'average_watch_ratio',
      '3': 3,
      '4': 1,
      '5': 1,
      '10': 'averageWatchRatio'
    },
    {'1': 'loops', '3': 4, '4': 1, '5': 3, '10': 'loops'},
    {'1': 'likes', '3': 5, '4': 1, '5': 3, '10': 'likes'},
    {'1': 'comments', '3': 6, '4': 1, '5': 3, '10': 'comments'},
    {'1': 'shares', '3': 7, '4': 1, '5': 3, '10': 'shares'},
    {'1': 'saves', '3': 8, '4': 1, '5': 3, '10': 'saves'},
    {'1': 'followers_gained', '3': 9, '4': 1, '5': 3, '10': 'followersGained'},
    {
      '1': 'watch_time_seconds',
      '3': 10,
      '4': 1,
      '5': 1,
      '10': 'watchTimeSeconds'
    },
    {'1': 'plays', '3': 11, '4': 1, '5': 3, '10': 'plays'},
  ],
};

/// Descriptor for `ShortAnalyticsTotals`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shortAnalyticsTotalsDescriptor = $convert.base64Decode(
    'ChRTaG9ydEFuYWx5dGljc1RvdGFscxIUCgV2aWV3cxgBIAEoA1IFdmlld3MSJQoOdW5pcXVlX3'
    'ZpZXdlcnMYAiABKANSDXVuaXF1ZVZpZXdlcnMSLgoTYXZlcmFnZV93YXRjaF9yYXRpbxgDIAEo'
    'AVIRYXZlcmFnZVdhdGNoUmF0aW8SFAoFbG9vcHMYBCABKANSBWxvb3BzEhQKBWxpa2VzGAUgAS'
    'gDUgVsaWtlcxIaCghjb21tZW50cxgGIAEoA1IIY29tbWVudHMSFgoGc2hhcmVzGAcgASgDUgZz'
    'aGFyZXMSFAoFc2F2ZXMYCCABKANSBXNhdmVzEikKEGZvbGxvd2Vyc19nYWluZWQYCSABKANSD2'
    'ZvbGxvd2Vyc0dhaW5lZBIsChJ3YXRjaF90aW1lX3NlY29uZHMYCiABKAFSEHdhdGNoVGltZVNl'
    'Y29uZHMSFAoFcGxheXMYCyABKANSBXBsYXlz');

@$core.Deprecated('Use dailyShortAnalyticsDescriptor instead')
const DailyShortAnalytics$json = {
  '1': 'DailyShortAnalytics',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'views', '3': 2, '4': 1, '5': 3, '10': 'views'},
    {'1': 'unique_viewers', '3': 3, '4': 1, '5': 3, '10': 'uniqueViewers'},
    {
      '1': 'average_watch_ratio',
      '3': 4,
      '4': 1,
      '5': 1,
      '10': 'averageWatchRatio'
    },
    {'1': 'loops', '3': 5, '4': 1, '5': 3, '10': 'loops'},
    {'1': 'likes', '3': 6, '4': 1, '5': 3, '10': 'likes'},
    {'1': 'comments', '3': 7, '4': 1, '5': 3, '10': 'comments'},
    {'1': 'shares', '3': 8, '4': 1, '5': 3, '10': 'shares'},
    {'1': 'saves', '3': 9, '4': 1, '5': 3, '10': 'saves'},
    {'1': 'followers_gained', '3': 10, '4': 1, '5': 3, '10': 'followersGained'},
    {
      '1': 'watch_time_seconds',
      '3': 11,
      '4': 1,
      '5': 1,
      '10': 'watchTimeSeconds'
    },
    {'1': 'plays', '3': 12, '4': 1, '5': 3, '10': 'plays'},
  ],
};

/// Descriptor for `DailyShortAnalytics`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dailyShortAnalyticsDescriptor = $convert.base64Decode(
    'ChNEYWlseVNob3J0QW5hbHl0aWNzEhIKBGRhdGUYASABKAlSBGRhdGUSFAoFdmlld3MYAiABKA'
    'NSBXZpZXdzEiUKDnVuaXF1ZV92aWV3ZXJzGAMgASgDUg11bmlxdWVWaWV3ZXJzEi4KE2F2ZXJh'
    'Z2Vfd2F0Y2hfcmF0aW8YBCABKAFSEWF2ZXJhZ2VXYXRjaFJhdGlvEhQKBWxvb3BzGAUgASgDUg'
    'Vsb29wcxIUCgVsaWtlcxgGIAEoA1IFbGlrZXMSGgoIY29tbWVudHMYByABKANSCGNvbW1lbnRz'
    'EhYKBnNoYXJlcxgIIAEoA1IGc2hhcmVzEhQKBXNhdmVzGAkgASgDUgVzYXZlcxIpChBmb2xsb3'
    'dlcnNfZ2FpbmVkGAogASgDUg9mb2xsb3dlcnNHYWluZWQSLAoSd2F0Y2hfdGltZV9zZWNvbmRz'
    'GAsgASgBUhB3YXRjaFRpbWVTZWNvbmRzEhQKBXBsYXlzGAwgASgDUgVwbGF5cw==');

@$core.Deprecated('Use playbackSourceStatsDescriptor instead')
const PlaybackSourceStats$json = {
  '1': 'PlaybackSourceStats',
  '2': [
    {
      '1': 'source',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.shorts.v1.PlaybackSource',
      '10': 'source'
    },
    {'1': 'views', '3': 2, '4': 1, '5': 3, '10': 'views'},
  ],
  '9': [
    {'1': 3, '2': 4},
  ],
};

/// Descriptor for `PlaybackSourceStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List playbackSourceStatsDescriptor = $convert.base64Decode(
    'ChNQbGF5YmFja1NvdXJjZVN0YXRzEjgKBnNvdXJjZRgBIAEoDjIgLnRva3VseS5zaG9ydHMudj'
    'EuUGxheWJhY2tTb3VyY2VSBnNvdXJjZRIUCgV2aWV3cxgCIAEoA1IFdmlld3NKBAgDEAQ=');

@$core.Deprecated('Use shortStatsDescriptor instead')
const ShortStats$json = {
  '1': 'ShortStats',
  '2': [
    {
      '1': 'short',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.Short',
      '10': 'short'
    },
    {'1': 'views', '3': 2, '4': 1, '5': 3, '10': 'views'},
  ],
  '9': [
    {'1': 3, '2': 4},
  ],
};

/// Descriptor for `ShortStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shortStatsDescriptor = $convert.base64Decode(
    'CgpTaG9ydFN0YXRzEi0KBXNob3J0GAEgASgLMhcudG9rdWx5LnNob3J0cy52MS5TaG9ydFIFc2'
    'hvcnQSFAoFdmlld3MYAiABKANSBXZpZXdzSgQIAxAE');

@$core.Deprecated('Use getShortAnalyticsRequestDescriptor instead')
const GetShortAnalyticsRequest$json = {
  '1': 'GetShortAnalyticsRequest',
  '2': [
    {'1': 'short_id', '3': 1, '4': 1, '5': 9, '10': 'shortId'},
    {
      '1': 'range',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.DateRange',
      '10': 'range'
    },
  ],
};

/// Descriptor for `GetShortAnalyticsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getShortAnalyticsRequestDescriptor =
    $convert.base64Decode(
        'ChhHZXRTaG9ydEFuYWx5dGljc1JlcXVlc3QSGQoIc2hvcnRfaWQYASABKAlSB3Nob3J0SWQSMQ'
        'oFcmFuZ2UYAiABKAsyGy50b2t1bHkuc2hvcnRzLnYxLkRhdGVSYW5nZVIFcmFuZ2U=');

@$core.Deprecated('Use getShortAnalyticsResponseDescriptor instead')
const GetShortAnalyticsResponse$json = {
  '1': 'GetShortAnalyticsResponse',
  '2': [
    {
      '1': 'totals',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.ShortAnalyticsTotals',
      '10': 'totals'
    },
    {
      '1': 'daily',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.DailyShortAnalytics',
      '10': 'daily'
    },
    {
      '1': 'traffic_sources',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.PlaybackSourceStats',
      '10': 'trafficSources'
    },
  ],
};

/// Descriptor for `GetShortAnalyticsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getShortAnalyticsResponseDescriptor = $convert.base64Decode(
    'ChlHZXRTaG9ydEFuYWx5dGljc1Jlc3BvbnNlEj4KBnRvdGFscxgBIAEoCzImLnRva3VseS5zaG'
    '9ydHMudjEuU2hvcnRBbmFseXRpY3NUb3RhbHNSBnRvdGFscxI7CgVkYWlseRgCIAMoCzIlLnRv'
    'a3VseS5zaG9ydHMudjEuRGFpbHlTaG9ydEFuYWx5dGljc1IFZGFpbHkSTgoPdHJhZmZpY19zb3'
    'VyY2VzGAMgAygLMiUudG9rdWx5LnNob3J0cy52MS5QbGF5YmFja1NvdXJjZVN0YXRzUg50cmFm'
    'ZmljU291cmNlcw==');

@$core.Deprecated('Use getChannelShortsAnalyticsRequestDescriptor instead')
const GetChannelShortsAnalyticsRequest$json = {
  '1': 'GetChannelShortsAnalyticsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'range',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.DateRange',
      '10': 'range'
    },
  ],
};

/// Descriptor for `GetChannelShortsAnalyticsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelShortsAnalyticsRequestDescriptor =
    $convert.base64Decode(
        'CiBHZXRDaGFubmVsU2hvcnRzQW5hbHl0aWNzUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUg'
        'ljaGFubmVsSWQSMQoFcmFuZ2UYAiABKAsyGy50b2t1bHkuc2hvcnRzLnYxLkRhdGVSYW5nZVIF'
        'cmFuZ2U=');

@$core.Deprecated('Use getChannelShortsAnalyticsResponseDescriptor instead')
const GetChannelShortsAnalyticsResponse$json = {
  '1': 'GetChannelShortsAnalyticsResponse',
  '2': [
    {
      '1': 'totals',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.shorts.v1.ShortAnalyticsTotals',
      '10': 'totals'
    },
    {
      '1': 'daily',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.DailyShortAnalytics',
      '10': 'daily'
    },
    {
      '1': 'traffic_sources',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.PlaybackSourceStats',
      '10': 'trafficSources'
    },
    {
      '1': 'top_shorts',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.shorts.v1.ShortStats',
      '10': 'topShorts'
    },
    {'1': 'short_count', '3': 5, '4': 1, '5': 3, '10': 'shortCount'},
  ],
};

/// Descriptor for `GetChannelShortsAnalyticsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelShortsAnalyticsResponseDescriptor = $convert.base64Decode(
    'CiFHZXRDaGFubmVsU2hvcnRzQW5hbHl0aWNzUmVzcG9uc2USPgoGdG90YWxzGAEgASgLMiYudG'
    '9rdWx5LnNob3J0cy52MS5TaG9ydEFuYWx5dGljc1RvdGFsc1IGdG90YWxzEjsKBWRhaWx5GAIg'
    'AygLMiUudG9rdWx5LnNob3J0cy52MS5EYWlseVNob3J0QW5hbHl0aWNzUgVkYWlseRJOCg90cm'
    'FmZmljX3NvdXJjZXMYAyADKAsyJS50b2t1bHkuc2hvcnRzLnYxLlBsYXliYWNrU291cmNlU3Rh'
    'dHNSDnRyYWZmaWNTb3VyY2VzEjsKCnRvcF9zaG9ydHMYBCADKAsyHC50b2t1bHkuc2hvcnRzLn'
    'YxLlNob3J0U3RhdHNSCXRvcFNob3J0cxIfCgtzaG9ydF9jb3VudBgFIAEoA1IKc2hvcnRDb3Vu'
    'dA==');

const $core.Map<$core.String, $core.dynamic> ShortServiceBase$json = {
  '1': 'ShortService',
  '2': [
    {
      '1': 'CreateShort',
      '2': '.tokuly.shorts.v1.CreateShortRequest',
      '3': '.tokuly.shorts.v1.CreateShortResponse'
    },
    {
      '1': 'UpdateShort',
      '2': '.tokuly.shorts.v1.UpdateShortRequest',
      '3': '.tokuly.shorts.v1.UpdateShortResponse'
    },
    {
      '1': 'DeleteShort',
      '2': '.tokuly.shorts.v1.DeleteShortRequest',
      '3': '.tokuly.shorts.v1.DeleteShortResponse'
    },
    {
      '1': 'GetShort',
      '2': '.tokuly.shorts.v1.GetShortRequest',
      '3': '.tokuly.shorts.v1.GetShortResponse'
    },
    {
      '1': 'BatchGetShorts',
      '2': '.tokuly.shorts.v1.BatchGetShortsRequest',
      '3': '.tokuly.shorts.v1.BatchGetShortsResponse'
    },
    {
      '1': 'ListMyShorts',
      '2': '.tokuly.shorts.v1.ListMyShortsRequest',
      '3': '.tokuly.shorts.v1.ListMyShortsResponse'
    },
    {
      '1': 'PinShort',
      '2': '.tokuly.shorts.v1.PinShortRequest',
      '3': '.tokuly.shorts.v1.PinShortResponse'
    },
    {
      '1': 'UnpinShort',
      '2': '.tokuly.shorts.v1.UnpinShortRequest',
      '3': '.tokuly.shorts.v1.UnpinShortResponse'
    },
    {
      '1': 'SaveShort',
      '2': '.tokuly.shorts.v1.SaveShortRequest',
      '3': '.tokuly.shorts.v1.SaveShortResponse'
    },
    {
      '1': 'UnsaveShort',
      '2': '.tokuly.shorts.v1.UnsaveShortRequest',
      '3': '.tokuly.shorts.v1.UnsaveShortResponse'
    },
    {
      '1': 'ListSavedShorts',
      '2': '.tokuly.shorts.v1.ListSavedShortsRequest',
      '3': '.tokuly.shorts.v1.ListSavedShortsResponse'
    },
    {
      '1': 'ListLikedShorts',
      '2': '.tokuly.shorts.v1.ListLikedShortsRequest',
      '3': '.tokuly.shorts.v1.ListLikedShortsResponse'
    },
    {
      '1': 'ShareShort',
      '2': '.tokuly.shorts.v1.ShareShortRequest',
      '3': '.tokuly.shorts.v1.ShareShortResponse'
    },
    {
      '1': 'ListRemixes',
      '2': '.tokuly.shorts.v1.ListRemixesRequest',
      '3': '.tokuly.shorts.v1.ListRemixesResponse'
    },
  ],
};

@$core.Deprecated('Use shortServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ShortServiceBase$messageJson = {
  '.tokuly.shorts.v1.CreateShortRequest': CreateShortRequest$json,
  '.tokuly.shorts.v1.CoverInput': CoverInput$json,
  '.tokuly.shorts.v1.SoundInput': SoundInput$json,
  '.tokuly.shorts.v1.ExternalTrack': ExternalTrack$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.shorts.v1.RemixInput': RemixInput$json,
  '.tokuly.shorts.v1.CreateShortResponse': CreateShortResponse$json,
  '.tokuly.shorts.v1.Short': Short$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.shorts.v1.Mention': Mention$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.shorts.v1.Sound': Sound$json,
  '.tokuly.shorts.v1.RemixSource': RemixSource$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.shorts.v1.ShortViewerState': ShortViewerState$json,
  '.tokuly.shorts.v1.ShortStudioInfo': ShortStudioInfo$json,
  '.tokuly.shorts.v1.UpdateShortRequest': UpdateShortRequest$json,
  '.tokuly.shorts.v1.UpdateShortResponse': UpdateShortResponse$json,
  '.tokuly.shorts.v1.DeleteShortRequest': DeleteShortRequest$json,
  '.tokuly.shorts.v1.DeleteShortResponse': DeleteShortResponse$json,
  '.tokuly.shorts.v1.GetShortRequest': GetShortRequest$json,
  '.tokuly.shorts.v1.GetShortResponse': GetShortResponse$json,
  '.tokuly.shorts.v1.BatchGetShortsRequest': BatchGetShortsRequest$json,
  '.tokuly.shorts.v1.BatchGetShortsResponse': BatchGetShortsResponse$json,
  '.tokuly.shorts.v1.ListMyShortsRequest': ListMyShortsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.shorts.v1.ListMyShortsResponse': ListMyShortsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.shorts.v1.PinShortRequest': PinShortRequest$json,
  '.tokuly.shorts.v1.PinShortResponse': PinShortResponse$json,
  '.tokuly.shorts.v1.UnpinShortRequest': UnpinShortRequest$json,
  '.tokuly.shorts.v1.UnpinShortResponse': UnpinShortResponse$json,
  '.tokuly.shorts.v1.SaveShortRequest': SaveShortRequest$json,
  '.tokuly.shorts.v1.SaveShortResponse': SaveShortResponse$json,
  '.tokuly.shorts.v1.UnsaveShortRequest': UnsaveShortRequest$json,
  '.tokuly.shorts.v1.UnsaveShortResponse': UnsaveShortResponse$json,
  '.tokuly.shorts.v1.ListSavedShortsRequest': ListSavedShortsRequest$json,
  '.tokuly.shorts.v1.ListSavedShortsResponse': ListSavedShortsResponse$json,
  '.tokuly.shorts.v1.ListLikedShortsRequest': ListLikedShortsRequest$json,
  '.tokuly.shorts.v1.ListLikedShortsResponse': ListLikedShortsResponse$json,
  '.tokuly.shorts.v1.ShareShortRequest': ShareShortRequest$json,
  '.tokuly.shorts.v1.ShareShortResponse': ShareShortResponse$json,
  '.tokuly.shorts.v1.ListRemixesRequest': ListRemixesRequest$json,
  '.tokuly.shorts.v1.ListRemixesResponse': ListRemixesResponse$json,
};

/// Descriptor for `ShortService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List shortServiceDescriptor = $convert.base64Decode(
    'CgxTaG9ydFNlcnZpY2USWgoLQ3JlYXRlU2hvcnQSJC50b2t1bHkuc2hvcnRzLnYxLkNyZWF0ZV'
    'Nob3J0UmVxdWVzdBolLnRva3VseS5zaG9ydHMudjEuQ3JlYXRlU2hvcnRSZXNwb25zZRJaCgtV'
    'cGRhdGVTaG9ydBIkLnRva3VseS5zaG9ydHMudjEuVXBkYXRlU2hvcnRSZXF1ZXN0GiUudG9rdW'
    'x5LnNob3J0cy52MS5VcGRhdGVTaG9ydFJlc3BvbnNlEloKC0RlbGV0ZVNob3J0EiQudG9rdWx5'
    'LnNob3J0cy52MS5EZWxldGVTaG9ydFJlcXVlc3QaJS50b2t1bHkuc2hvcnRzLnYxLkRlbGV0ZV'
    'Nob3J0UmVzcG9uc2USUQoIR2V0U2hvcnQSIS50b2t1bHkuc2hvcnRzLnYxLkdldFNob3J0UmVx'
    'dWVzdBoiLnRva3VseS5zaG9ydHMudjEuR2V0U2hvcnRSZXNwb25zZRJjCg5CYXRjaEdldFNob3'
    'J0cxInLnRva3VseS5zaG9ydHMudjEuQmF0Y2hHZXRTaG9ydHNSZXF1ZXN0GigudG9rdWx5LnNo'
    'b3J0cy52MS5CYXRjaEdldFNob3J0c1Jlc3BvbnNlEl0KDExpc3RNeVNob3J0cxIlLnRva3VseS'
    '5zaG9ydHMudjEuTGlzdE15U2hvcnRzUmVxdWVzdBomLnRva3VseS5zaG9ydHMudjEuTGlzdE15'
    'U2hvcnRzUmVzcG9uc2USUQoIUGluU2hvcnQSIS50b2t1bHkuc2hvcnRzLnYxLlBpblNob3J0Um'
    'VxdWVzdBoiLnRva3VseS5zaG9ydHMudjEuUGluU2hvcnRSZXNwb25zZRJXCgpVbnBpblNob3J0'
    'EiMudG9rdWx5LnNob3J0cy52MS5VbnBpblNob3J0UmVxdWVzdBokLnRva3VseS5zaG9ydHMudj'
    'EuVW5waW5TaG9ydFJlc3BvbnNlElQKCVNhdmVTaG9ydBIiLnRva3VseS5zaG9ydHMudjEuU2F2'
    'ZVNob3J0UmVxdWVzdBojLnRva3VseS5zaG9ydHMudjEuU2F2ZVNob3J0UmVzcG9uc2USWgoLVW'
    '5zYXZlU2hvcnQSJC50b2t1bHkuc2hvcnRzLnYxLlVuc2F2ZVNob3J0UmVxdWVzdBolLnRva3Vs'
    'eS5zaG9ydHMudjEuVW5zYXZlU2hvcnRSZXNwb25zZRJmCg9MaXN0U2F2ZWRTaG9ydHMSKC50b2'
    't1bHkuc2hvcnRzLnYxLkxpc3RTYXZlZFNob3J0c1JlcXVlc3QaKS50b2t1bHkuc2hvcnRzLnYx'
    'Lkxpc3RTYXZlZFNob3J0c1Jlc3BvbnNlEmYKD0xpc3RMaWtlZFNob3J0cxIoLnRva3VseS5zaG'
    '9ydHMudjEuTGlzdExpa2VkU2hvcnRzUmVxdWVzdBopLnRva3VseS5zaG9ydHMudjEuTGlzdExp'
    'a2VkU2hvcnRzUmVzcG9uc2USVwoKU2hhcmVTaG9ydBIjLnRva3VseS5zaG9ydHMudjEuU2hhcm'
    'VTaG9ydFJlcXVlc3QaJC50b2t1bHkuc2hvcnRzLnYxLlNoYXJlU2hvcnRSZXNwb25zZRJaCgtM'
    'aXN0UmVtaXhlcxIkLnRva3VseS5zaG9ydHMudjEuTGlzdFJlbWl4ZXNSZXF1ZXN0GiUudG9rdW'
    'x5LnNob3J0cy52MS5MaXN0UmVtaXhlc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> ShortFeedServiceBase$json = {
  '1': 'ShortFeedService',
  '2': [
    {
      '1': 'GetForYouFeed',
      '2': '.tokuly.shorts.v1.GetForYouFeedRequest',
      '3': '.tokuly.shorts.v1.GetForYouFeedResponse'
    },
    {
      '1': 'GetFollowingFeed',
      '2': '.tokuly.shorts.v1.GetFollowingFeedRequest',
      '3': '.tokuly.shorts.v1.GetFollowingFeedResponse'
    },
    {
      '1': 'GetFriendsFeed',
      '2': '.tokuly.shorts.v1.GetFriendsFeedRequest',
      '3': '.tokuly.shorts.v1.GetFriendsFeedResponse'
    },
    {
      '1': 'ReportPlayback',
      '2': '.tokuly.shorts.v1.ReportPlaybackRequest',
      '3': '.tokuly.shorts.v1.ReportPlaybackResponse'
    },
    {
      '1': 'MarkNotInterested',
      '2': '.tokuly.shorts.v1.MarkNotInterestedRequest',
      '3': '.tokuly.shorts.v1.MarkNotInterestedResponse'
    },
    {
      '1': 'UndoNotInterested',
      '2': '.tokuly.shorts.v1.UndoNotInterestedRequest',
      '3': '.tokuly.shorts.v1.UndoNotInterestedResponse'
    },
  ],
};

@$core.Deprecated('Use shortFeedServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ShortFeedServiceBase$messageJson = {
  '.tokuly.shorts.v1.GetForYouFeedRequest': GetForYouFeedRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.shorts.v1.GetForYouFeedResponse': GetForYouFeedResponse$json,
  '.tokuly.shorts.v1.FeedItem': FeedItem$json,
  '.tokuly.shorts.v1.Short': Short$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.shorts.v1.Mention': Mention$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.shorts.v1.Sound': Sound$json,
  '.tokuly.shorts.v1.RemixSource': RemixSource$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.shorts.v1.ShortViewerState': ShortViewerState$json,
  '.tokuly.shorts.v1.ShortStudioInfo': ShortStudioInfo$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.shorts.v1.GetFollowingFeedRequest': GetFollowingFeedRequest$json,
  '.tokuly.shorts.v1.GetFollowingFeedResponse': GetFollowingFeedResponse$json,
  '.tokuly.shorts.v1.GetFriendsFeedRequest': GetFriendsFeedRequest$json,
  '.tokuly.shorts.v1.GetFriendsFeedResponse': GetFriendsFeedResponse$json,
  '.tokuly.shorts.v1.ReportPlaybackRequest': ReportPlaybackRequest$json,
  '.tokuly.shorts.v1.PlaybackReport': PlaybackReport$json,
  '.tokuly.shorts.v1.ReportPlaybackResponse': ReportPlaybackResponse$json,
  '.tokuly.shorts.v1.MarkNotInterestedRequest': MarkNotInterestedRequest$json,
  '.tokuly.shorts.v1.MarkNotInterestedResponse': MarkNotInterestedResponse$json,
  '.tokuly.shorts.v1.UndoNotInterestedRequest': UndoNotInterestedRequest$json,
  '.tokuly.shorts.v1.UndoNotInterestedResponse': UndoNotInterestedResponse$json,
};

/// Descriptor for `ShortFeedService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List shortFeedServiceDescriptor = $convert.base64Decode(
    'ChBTaG9ydEZlZWRTZXJ2aWNlEmAKDUdldEZvcllvdUZlZWQSJi50b2t1bHkuc2hvcnRzLnYxLk'
    'dldEZvcllvdUZlZWRSZXF1ZXN0GicudG9rdWx5LnNob3J0cy52MS5HZXRGb3JZb3VGZWVkUmVz'
    'cG9uc2USaQoQR2V0Rm9sbG93aW5nRmVlZBIpLnRva3VseS5zaG9ydHMudjEuR2V0Rm9sbG93aW'
    '5nRmVlZFJlcXVlc3QaKi50b2t1bHkuc2hvcnRzLnYxLkdldEZvbGxvd2luZ0ZlZWRSZXNwb25z'
    'ZRJjCg5HZXRGcmllbmRzRmVlZBInLnRva3VseS5zaG9ydHMudjEuR2V0RnJpZW5kc0ZlZWRSZX'
    'F1ZXN0GigudG9rdWx5LnNob3J0cy52MS5HZXRGcmllbmRzRmVlZFJlc3BvbnNlEmMKDlJlcG9y'
    'dFBsYXliYWNrEicudG9rdWx5LnNob3J0cy52MS5SZXBvcnRQbGF5YmFja1JlcXVlc3QaKC50b2'
    't1bHkuc2hvcnRzLnYxLlJlcG9ydFBsYXliYWNrUmVzcG9uc2USbAoRTWFya05vdEludGVyZXN0'
    'ZWQSKi50b2t1bHkuc2hvcnRzLnYxLk1hcmtOb3RJbnRlcmVzdGVkUmVxdWVzdBorLnRva3VseS'
    '5zaG9ydHMudjEuTWFya05vdEludGVyZXN0ZWRSZXNwb25zZRJsChFVbmRvTm90SW50ZXJlc3Rl'
    'ZBIqLnRva3VseS5zaG9ydHMudjEuVW5kb05vdEludGVyZXN0ZWRSZXF1ZXN0GisudG9rdWx5Ln'
    'Nob3J0cy52MS5VbmRvTm90SW50ZXJlc3RlZFJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> ShortDiscoveryServiceBase$json = {
  '1': 'ShortDiscoveryService',
  '2': [
    {
      '1': 'ListChannelShorts',
      '2': '.tokuly.shorts.v1.ListChannelShortsRequest',
      '3': '.tokuly.shorts.v1.ListChannelShortsResponse'
    },
    {
      '1': 'ListUserShorts',
      '2': '.tokuly.shorts.v1.ListUserShortsRequest',
      '3': '.tokuly.shorts.v1.ListUserShortsResponse'
    },
    {
      '1': 'GetHashtag',
      '2': '.tokuly.shorts.v1.GetHashtagRequest',
      '3': '.tokuly.shorts.v1.GetHashtagResponse'
    },
    {
      '1': 'ListHashtagShorts',
      '2': '.tokuly.shorts.v1.ListHashtagShortsRequest',
      '3': '.tokuly.shorts.v1.ListHashtagShortsResponse'
    },
    {
      '1': 'ListTrendingHashtags',
      '2': '.tokuly.shorts.v1.ListTrendingHashtagsRequest',
      '3': '.tokuly.shorts.v1.ListTrendingHashtagsResponse'
    },
    {
      '1': 'SuggestHashtags',
      '2': '.tokuly.shorts.v1.SuggestHashtagsRequest',
      '3': '.tokuly.shorts.v1.SuggestHashtagsResponse'
    },
    {
      '1': 'GetSound',
      '2': '.tokuly.shorts.v1.GetSoundRequest',
      '3': '.tokuly.shorts.v1.GetSoundResponse'
    },
    {
      '1': 'ListSoundShorts',
      '2': '.tokuly.shorts.v1.ListSoundShortsRequest',
      '3': '.tokuly.shorts.v1.ListSoundShortsResponse'
    },
    {
      '1': 'SuggestSounds',
      '2': '.tokuly.shorts.v1.SuggestSoundsRequest',
      '3': '.tokuly.shorts.v1.SuggestSoundsResponse'
    },
  ],
};

@$core.Deprecated('Use shortDiscoveryServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ShortDiscoveryServiceBase$messageJson = {
  '.tokuly.shorts.v1.ListChannelShortsRequest': ListChannelShortsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.shorts.v1.ListChannelShortsResponse': ListChannelShortsResponse$json,
  '.tokuly.shorts.v1.Short': Short$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.shorts.v1.Mention': Mention$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.shorts.v1.Sound': Sound$json,
  '.tokuly.shorts.v1.RemixSource': RemixSource$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.shorts.v1.ShortViewerState': ShortViewerState$json,
  '.tokuly.shorts.v1.ShortStudioInfo': ShortStudioInfo$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.shorts.v1.ListUserShortsRequest': ListUserShortsRequest$json,
  '.tokuly.shorts.v1.ListUserShortsResponse': ListUserShortsResponse$json,
  '.tokuly.shorts.v1.GetHashtagRequest': GetHashtagRequest$json,
  '.tokuly.shorts.v1.GetHashtagResponse': GetHashtagResponse$json,
  '.tokuly.shorts.v1.Hashtag': Hashtag$json,
  '.tokuly.shorts.v1.ListHashtagShortsRequest': ListHashtagShortsRequest$json,
  '.tokuly.shorts.v1.ListHashtagShortsResponse': ListHashtagShortsResponse$json,
  '.tokuly.shorts.v1.ListTrendingHashtagsRequest':
      ListTrendingHashtagsRequest$json,
  '.tokuly.shorts.v1.ListTrendingHashtagsResponse':
      ListTrendingHashtagsResponse$json,
  '.tokuly.shorts.v1.SuggestHashtagsRequest': SuggestHashtagsRequest$json,
  '.tokuly.shorts.v1.SuggestHashtagsResponse': SuggestHashtagsResponse$json,
  '.tokuly.shorts.v1.GetSoundRequest': GetSoundRequest$json,
  '.tokuly.shorts.v1.GetSoundResponse': GetSoundResponse$json,
  '.tokuly.shorts.v1.ListSoundShortsRequest': ListSoundShortsRequest$json,
  '.tokuly.shorts.v1.ListSoundShortsResponse': ListSoundShortsResponse$json,
  '.tokuly.shorts.v1.SuggestSoundsRequest': SuggestSoundsRequest$json,
  '.tokuly.shorts.v1.SuggestSoundsResponse': SuggestSoundsResponse$json,
};

/// Descriptor for `ShortDiscoveryService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List shortDiscoveryServiceDescriptor = $convert.base64Decode(
    'ChVTaG9ydERpc2NvdmVyeVNlcnZpY2USbAoRTGlzdENoYW5uZWxTaG9ydHMSKi50b2t1bHkuc2'
    'hvcnRzLnYxLkxpc3RDaGFubmVsU2hvcnRzUmVxdWVzdBorLnRva3VseS5zaG9ydHMudjEuTGlz'
    'dENoYW5uZWxTaG9ydHNSZXNwb25zZRJjCg5MaXN0VXNlclNob3J0cxInLnRva3VseS5zaG9ydH'
    'MudjEuTGlzdFVzZXJTaG9ydHNSZXF1ZXN0GigudG9rdWx5LnNob3J0cy52MS5MaXN0VXNlclNo'
    'b3J0c1Jlc3BvbnNlElcKCkdldEhhc2h0YWcSIy50b2t1bHkuc2hvcnRzLnYxLkdldEhhc2h0YW'
    'dSZXF1ZXN0GiQudG9rdWx5LnNob3J0cy52MS5HZXRIYXNodGFnUmVzcG9uc2USbAoRTGlzdEhh'
    'c2h0YWdTaG9ydHMSKi50b2t1bHkuc2hvcnRzLnYxLkxpc3RIYXNodGFnU2hvcnRzUmVxdWVzdB'
    'orLnRva3VseS5zaG9ydHMudjEuTGlzdEhhc2h0YWdTaG9ydHNSZXNwb25zZRJ1ChRMaXN0VHJl'
    'bmRpbmdIYXNodGFncxItLnRva3VseS5zaG9ydHMudjEuTGlzdFRyZW5kaW5nSGFzaHRhZ3NSZX'
    'F1ZXN0Gi4udG9rdWx5LnNob3J0cy52MS5MaXN0VHJlbmRpbmdIYXNodGFnc1Jlc3BvbnNlEmYK'
    'D1N1Z2dlc3RIYXNodGFncxIoLnRva3VseS5zaG9ydHMudjEuU3VnZ2VzdEhhc2h0YWdzUmVxdW'
    'VzdBopLnRva3VseS5zaG9ydHMudjEuU3VnZ2VzdEhhc2h0YWdzUmVzcG9uc2USUQoIR2V0U291'
    'bmQSIS50b2t1bHkuc2hvcnRzLnYxLkdldFNvdW5kUmVxdWVzdBoiLnRva3VseS5zaG9ydHMudj'
    'EuR2V0U291bmRSZXNwb25zZRJmCg9MaXN0U291bmRTaG9ydHMSKC50b2t1bHkuc2hvcnRzLnYx'
    'Lkxpc3RTb3VuZFNob3J0c1JlcXVlc3QaKS50b2t1bHkuc2hvcnRzLnYxLkxpc3RTb3VuZFNob3'
    'J0c1Jlc3BvbnNlEmAKDVN1Z2dlc3RTb3VuZHMSJi50b2t1bHkuc2hvcnRzLnYxLlN1Z2dlc3RT'
    'b3VuZHNSZXF1ZXN0GicudG9rdWx5LnNob3J0cy52MS5TdWdnZXN0U291bmRzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> ShortAnalyticsServiceBase$json = {
  '1': 'ShortAnalyticsService',
  '2': [
    {
      '1': 'GetShortAnalytics',
      '2': '.tokuly.shorts.v1.GetShortAnalyticsRequest',
      '3': '.tokuly.shorts.v1.GetShortAnalyticsResponse'
    },
    {
      '1': 'GetChannelShortsAnalytics',
      '2': '.tokuly.shorts.v1.GetChannelShortsAnalyticsRequest',
      '3': '.tokuly.shorts.v1.GetChannelShortsAnalyticsResponse'
    },
  ],
};

@$core.Deprecated('Use shortAnalyticsServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ShortAnalyticsServiceBase$messageJson = {
  '.tokuly.shorts.v1.GetShortAnalyticsRequest': GetShortAnalyticsRequest$json,
  '.tokuly.shorts.v1.DateRange': DateRange$json,
  '.tokuly.shorts.v1.GetShortAnalyticsResponse': GetShortAnalyticsResponse$json,
  '.tokuly.shorts.v1.ShortAnalyticsTotals': ShortAnalyticsTotals$json,
  '.tokuly.shorts.v1.DailyShortAnalytics': DailyShortAnalytics$json,
  '.tokuly.shorts.v1.PlaybackSourceStats': PlaybackSourceStats$json,
  '.tokuly.shorts.v1.GetChannelShortsAnalyticsRequest':
      GetChannelShortsAnalyticsRequest$json,
  '.tokuly.shorts.v1.GetChannelShortsAnalyticsResponse':
      GetChannelShortsAnalyticsResponse$json,
  '.tokuly.shorts.v1.ShortStats': ShortStats$json,
  '.tokuly.shorts.v1.Short': Short$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.shorts.v1.Mention': Mention$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.shorts.v1.Sound': Sound$json,
  '.tokuly.shorts.v1.RemixSource': RemixSource$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.shorts.v1.ShortViewerState': ShortViewerState$json,
  '.tokuly.shorts.v1.ShortStudioInfo': ShortStudioInfo$json,
};

/// Descriptor for `ShortAnalyticsService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List shortAnalyticsServiceDescriptor = $convert.base64Decode(
    'ChVTaG9ydEFuYWx5dGljc1NlcnZpY2USbAoRR2V0U2hvcnRBbmFseXRpY3MSKi50b2t1bHkuc2'
    'hvcnRzLnYxLkdldFNob3J0QW5hbHl0aWNzUmVxdWVzdBorLnRva3VseS5zaG9ydHMudjEuR2V0'
    'U2hvcnRBbmFseXRpY3NSZXNwb25zZRKEAQoZR2V0Q2hhbm5lbFNob3J0c0FuYWx5dGljcxIyLn'
    'Rva3VseS5zaG9ydHMudjEuR2V0Q2hhbm5lbFNob3J0c0FuYWx5dGljc1JlcXVlc3QaMy50b2t1'
    'bHkuc2hvcnRzLnYxLkdldENoYW5uZWxTaG9ydHNBbmFseXRpY3NSZXNwb25zZQ==');
