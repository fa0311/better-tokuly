// This is a generated file - do not edit.
//
// Generated from tokuly/video/v1/video.proto.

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
import '../../media/v1/media.pbjson.dart' as $2;

@$core.Deprecated('Use notificationLevelDescriptor instead')
const NotificationLevel$json = {
  '1': 'NotificationLevel',
  '2': [
    {'1': 'NOTIFICATION_LEVEL_UNSPECIFIED', '2': 0},
    {'1': 'NOTIFICATION_LEVEL_NONE', '2': 1},
    {'1': 'NOTIFICATION_LEVEL_PERSONALIZED', '2': 2},
    {'1': 'NOTIFICATION_LEVEL_ALL', '2': 3},
  ],
};

/// Descriptor for `NotificationLevel`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List notificationLevelDescriptor = $convert.base64Decode(
    'ChFOb3RpZmljYXRpb25MZXZlbBIiCh5OT1RJRklDQVRJT05fTEVWRUxfVU5TUEVDSUZJRUQQAB'
    'IbChdOT1RJRklDQVRJT05fTEVWRUxfTk9ORRABEiMKH05PVElGSUNBVElPTl9MRVZFTF9QRVJT'
    'T05BTElaRUQQAhIaChZOT1RJRklDQVRJT05fTEVWRUxfQUxMEAM=');

@$core.Deprecated('Use channelSectionKindDescriptor instead')
const ChannelSectionKind$json = {
  '1': 'ChannelSectionKind',
  '2': [
    {'1': 'CHANNEL_SECTION_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CHANNEL_SECTION_KIND_TRAILER', '2': 1},
    {'1': 'CHANNEL_SECTION_KIND_LATEST', '2': 2},
    {'1': 'CHANNEL_SECTION_KIND_POPULAR', '2': 3},
    {'1': 'CHANNEL_SECTION_KIND_LIVE_ARCHIVES', '2': 4},
    {'1': 'CHANNEL_SECTION_KIND_PLAYLISTS', '2': 5},
  ],
};

/// Descriptor for `ChannelSectionKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List channelSectionKindDescriptor = $convert.base64Decode(
    'ChJDaGFubmVsU2VjdGlvbktpbmQSJAogQ0hBTk5FTF9TRUNUSU9OX0tJTkRfVU5TUEVDSUZJRU'
    'QQABIgChxDSEFOTkVMX1NFQ1RJT05fS0lORF9UUkFJTEVSEAESHwobQ0hBTk5FTF9TRUNUSU9O'
    'X0tJTkRfTEFURVNUEAISIAocQ0hBTk5FTF9TRUNUSU9OX0tJTkRfUE9QVUxBUhADEiYKIkNIQU'
    '5ORUxfU0VDVElPTl9LSU5EX0xJVkVfQVJDSElWRVMQBBIiCh5DSEFOTkVMX1NFQ1RJT05fS0lO'
    'RF9QTEFZTElTVFMQBQ==');

@$core.Deprecated('Use channelVideoSortDescriptor instead')
const ChannelVideoSort$json = {
  '1': 'ChannelVideoSort',
  '2': [
    {'1': 'CHANNEL_VIDEO_SORT_UNSPECIFIED', '2': 0},
    {'1': 'CHANNEL_VIDEO_SORT_NEWEST', '2': 1},
    {'1': 'CHANNEL_VIDEO_SORT_POPULAR', '2': 2},
    {'1': 'CHANNEL_VIDEO_SORT_OLDEST', '2': 3},
  ],
};

/// Descriptor for `ChannelVideoSort`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List channelVideoSortDescriptor = $convert.base64Decode(
    'ChBDaGFubmVsVmlkZW9Tb3J0EiIKHkNIQU5ORUxfVklERU9fU09SVF9VTlNQRUNJRklFRBAAEh'
    '0KGUNIQU5ORUxfVklERU9fU09SVF9ORVdFU1QQARIeChpDSEFOTkVMX1ZJREVPX1NPUlRfUE9Q'
    'VUxBUhACEh0KGUNIQU5ORUxfVklERU9fU09SVF9PTERFU1QQAw==');

@$core.Deprecated('Use videoStatusDescriptor instead')
const VideoStatus$json = {
  '1': 'VideoStatus',
  '2': [
    {'1': 'VIDEO_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'VIDEO_STATUS_DRAFT', '2': 1},
    {'1': 'VIDEO_STATUS_SCHEDULED', '2': 2},
    {'1': 'VIDEO_STATUS_PUBLISHED', '2': 3},
  ],
};

/// Descriptor for `VideoStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List videoStatusDescriptor = $convert.base64Decode(
    'CgtWaWRlb1N0YXR1cxIcChhWSURFT19TVEFUVVNfVU5TUEVDSUZJRUQQABIWChJWSURFT19TVE'
    'FUVVNfRFJBRlQQARIaChZWSURFT19TVEFUVVNfU0NIRURVTEVEEAISGgoWVklERU9fU1RBVFVT'
    'X1BVQkxJU0hFRBAD');

@$core.Deprecated('Use processingStateDescriptor instead')
const ProcessingState$json = {
  '1': 'ProcessingState',
  '2': [
    {'1': 'PROCESSING_STATE_UNSPECIFIED', '2': 0},
    {'1': 'PROCESSING_STATE_PROCESSING', '2': 1},
    {'1': 'PROCESSING_STATE_READY', '2': 2},
    {'1': 'PROCESSING_STATE_FAILED', '2': 3},
  ],
};

/// Descriptor for `ProcessingState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List processingStateDescriptor = $convert.base64Decode(
    'Cg9Qcm9jZXNzaW5nU3RhdGUSIAocUFJPQ0VTU0lOR19TVEFURV9VTlNQRUNJRklFRBAAEh8KG1'
    'BST0NFU1NJTkdfU1RBVEVfUFJPQ0VTU0lORxABEhoKFlBST0NFU1NJTkdfU1RBVEVfUkVBRFkQ'
    'AhIbChdQUk9DRVNTSU5HX1NUQVRFX0ZBSUxFRBAD');

@$core.Deprecated('Use videoOriginDescriptor instead')
const VideoOrigin$json = {
  '1': 'VideoOrigin',
  '2': [
    {'1': 'VIDEO_ORIGIN_UNSPECIFIED', '2': 0},
    {'1': 'VIDEO_ORIGIN_UPLOAD', '2': 1},
    {'1': 'VIDEO_ORIGIN_LIVE_ARCHIVE', '2': 2},
  ],
};

/// Descriptor for `VideoOrigin`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List videoOriginDescriptor = $convert.base64Decode(
    'CgtWaWRlb09yaWdpbhIcChhWSURFT19PUklHSU5fVU5TUEVDSUZJRUQQABIXChNWSURFT19PUk'
    'lHSU5fVVBMT0FEEAESHQoZVklERU9fT1JJR0lOX0xJVkVfQVJDSElWRRAC');

@$core.Deprecated('Use videoCategoryDescriptor instead')
const VideoCategory$json = {
  '1': 'VideoCategory',
  '2': [
    {'1': 'VIDEO_CATEGORY_UNSPECIFIED', '2': 0},
    {'1': 'VIDEO_CATEGORY_GAMING', '2': 1},
    {'1': 'VIDEO_CATEGORY_TALK', '2': 2},
    {'1': 'VIDEO_CATEGORY_MUSIC', '2': 3},
    {'1': 'VIDEO_CATEGORY_ENTERTAINMENT', '2': 4},
    {'1': 'VIDEO_CATEGORY_DAILY_LIFE', '2': 5},
    {'1': 'VIDEO_CATEGORY_TRAVEL', '2': 6},
    {'1': 'VIDEO_CATEGORY_FOOD', '2': 7},
    {'1': 'VIDEO_CATEGORY_SPORTS', '2': 8},
    {'1': 'VIDEO_CATEGORY_EDUCATION', '2': 9},
    {'1': 'VIDEO_CATEGORY_TECH', '2': 10},
    {'1': 'VIDEO_CATEGORY_ART', '2': 11},
    {'1': 'VIDEO_CATEGORY_PETS', '2': 12},
    {'1': 'VIDEO_CATEGORY_NEWS', '2': 13},
    {'1': 'VIDEO_CATEGORY_OTHER', '2': 14},
  ],
};

/// Descriptor for `VideoCategory`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List videoCategoryDescriptor = $convert.base64Decode(
    'Cg1WaWRlb0NhdGVnb3J5Eh4KGlZJREVPX0NBVEVHT1JZX1VOU1BFQ0lGSUVEEAASGQoVVklERU'
    '9fQ0FURUdPUllfR0FNSU5HEAESFwoTVklERU9fQ0FURUdPUllfVEFMSxACEhgKFFZJREVPX0NB'
    'VEVHT1JZX01VU0lDEAMSIAocVklERU9fQ0FURUdPUllfRU5URVJUQUlOTUVOVBAEEh0KGVZJRE'
    'VPX0NBVEVHT1JZX0RBSUxZX0xJRkUQBRIZChVWSURFT19DQVRFR09SWV9UUkFWRUwQBhIXChNW'
    'SURFT19DQVRFR09SWV9GT09EEAcSGQoVVklERU9fQ0FURUdPUllfU1BPUlRTEAgSHAoYVklERU'
    '9fQ0FURUdPUllfRURVQ0FUSU9OEAkSFwoTVklERU9fQ0FURUdPUllfVEVDSBAKEhYKElZJREVP'
    'X0NBVEVHT1JZX0FSVBALEhcKE1ZJREVPX0NBVEVHT1JZX1BFVFMQDBIXChNWSURFT19DQVRFR0'
    '9SWV9ORVdTEA0SGAoUVklERU9fQ0FURUdPUllfT1RIRVIQDg==');

@$core.Deprecated('Use ratingDescriptor instead')
const Rating$json = {
  '1': 'Rating',
  '2': [
    {'1': 'RATING_UNSPECIFIED', '2': 0},
    {'1': 'RATING_NONE', '2': 1},
    {'1': 'RATING_LIKE', '2': 2},
    {'1': 'RATING_DISLIKE', '2': 3},
  ],
};

/// Descriptor for `Rating`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List ratingDescriptor = $convert.base64Decode(
    'CgZSYXRpbmcSFgoSUkFUSU5HX1VOU1BFQ0lGSUVEEAASDwoLUkFUSU5HX05PTkUQARIPCgtSQV'
    'RJTkdfTElLRRACEhIKDlJBVElOR19ESVNMSUtFEAM=');

@$core.Deprecated('Use playbackBlockDescriptor instead')
const PlaybackBlock$json = {
  '1': 'PlaybackBlock',
  '2': [
    {'1': 'PLAYBACK_BLOCK_UNSPECIFIED', '2': 0},
    {'1': 'PLAYBACK_BLOCK_SIGN_IN_REQUIRED', '2': 1},
    {'1': 'PLAYBACK_BLOCK_AGE_RESTRICTED', '2': 2},
    {'1': 'PLAYBACK_BLOCK_NOT_READY', '2': 3},
  ],
};

/// Descriptor for `PlaybackBlock`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List playbackBlockDescriptor = $convert.base64Decode(
    'Cg1QbGF5YmFja0Jsb2NrEh4KGlBMQVlCQUNLX0JMT0NLX1VOU1BFQ0lGSUVEEAASIwofUExBWU'
    'JBQ0tfQkxPQ0tfU0lHTl9JTl9SRVFVSVJFRBABEiEKHVBMQVlCQUNLX0JMT0NLX0FHRV9SRVNU'
    'UklDVEVEEAISHAoYUExBWUJBQ0tfQkxPQ0tfTk9UX1JFQURZEAM=');

@$core.Deprecated('Use subtitleFormatDescriptor instead')
const SubtitleFormat$json = {
  '1': 'SubtitleFormat',
  '2': [
    {'1': 'SUBTITLE_FORMAT_UNSPECIFIED', '2': 0},
    {'1': 'SUBTITLE_FORMAT_VTT', '2': 1},
    {'1': 'SUBTITLE_FORMAT_SRT', '2': 2},
  ],
};

/// Descriptor for `SubtitleFormat`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List subtitleFormatDescriptor = $convert.base64Decode(
    'Cg5TdWJ0aXRsZUZvcm1hdBIfChtTVUJUSVRMRV9GT1JNQVRfVU5TUEVDSUZJRUQQABIXChNTVU'
    'JUSVRMRV9GT1JNQVRfVlRUEAESFwoTU1VCVElUTEVfRk9STUFUX1NSVBAC');

@$core.Deprecated('Use trafficSourceDescriptor instead')
const TrafficSource$json = {
  '1': 'TrafficSource',
  '2': [
    {'1': 'TRAFFIC_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'TRAFFIC_SOURCE_DIRECT', '2': 1},
    {'1': 'TRAFFIC_SOURCE_HOME', '2': 2},
    {'1': 'TRAFFIC_SOURCE_SUBSCRIPTIONS', '2': 3},
    {'1': 'TRAFFIC_SOURCE_TRENDING', '2': 4},
    {'1': 'TRAFFIC_SOURCE_RELATED', '2': 5},
    {'1': 'TRAFFIC_SOURCE_SEARCH', '2': 6},
    {'1': 'TRAFFIC_SOURCE_CHANNEL', '2': 7},
    {'1': 'TRAFFIC_SOURCE_PLAYLIST', '2': 8},
    {'1': 'TRAFFIC_SOURCE_NOTIFICATION', '2': 9},
    {'1': 'TRAFFIC_SOURCE_FRIENDS', '2': 10},
    {'1': 'TRAFFIC_SOURCE_WATCH_PARTY', '2': 11},
    {'1': 'TRAFFIC_SOURCE_EXTERNAL', '2': 12},
    {'1': 'TRAFFIC_SOURCE_HISTORY', '2': 13},
  ],
};

/// Descriptor for `TrafficSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List trafficSourceDescriptor = $convert.base64Decode(
    'Cg1UcmFmZmljU291cmNlEh4KGlRSQUZGSUNfU09VUkNFX1VOU1BFQ0lGSUVEEAASGQoVVFJBRk'
    'ZJQ19TT1VSQ0VfRElSRUNUEAESFwoTVFJBRkZJQ19TT1VSQ0VfSE9NRRACEiAKHFRSQUZGSUNf'
    'U09VUkNFX1NVQlNDUklQVElPTlMQAxIbChdUUkFGRklDX1NPVVJDRV9UUkVORElORxAEEhoKFl'
    'RSQUZGSUNfU09VUkNFX1JFTEFURUQQBRIZChVUUkFGRklDX1NPVVJDRV9TRUFSQ0gQBhIaChZU'
    'UkFGRklDX1NPVVJDRV9DSEFOTkVMEAcSGwoXVFJBRkZJQ19TT1VSQ0VfUExBWUxJU1QQCBIfCh'
    'tUUkFGRklDX1NPVVJDRV9OT1RJRklDQVRJT04QCRIaChZUUkFGRklDX1NPVVJDRV9GUklFTkRT'
    'EAoSHgoaVFJBRkZJQ19TT1VSQ0VfV0FUQ0hfUEFSVFkQCxIbChdUUkFGRklDX1NPVVJDRV9FWF'
    'RFUk5BTBAMEhoKFlRSQUZGSUNfU09VUkNFX0hJU1RPUlkQDQ==');

@$core.Deprecated('Use playlistKindDescriptor instead')
const PlaylistKind$json = {
  '1': 'PlaylistKind',
  '2': [
    {'1': 'PLAYLIST_KIND_UNSPECIFIED', '2': 0},
    {'1': 'PLAYLIST_KIND_CUSTOM', '2': 1},
    {'1': 'PLAYLIST_KIND_WATCH_LATER', '2': 2},
    {'1': 'PLAYLIST_KIND_LIKED', '2': 3},
  ],
};

/// Descriptor for `PlaylistKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List playlistKindDescriptor = $convert.base64Decode(
    'CgxQbGF5bGlzdEtpbmQSHQoZUExBWUxJU1RfS0lORF9VTlNQRUNJRklFRBAAEhgKFFBMQVlMSV'
    'NUX0tJTkRfQ1VTVE9NEAESHQoZUExBWUxJU1RfS0lORF9XQVRDSF9MQVRFUhACEhcKE1BMQVlM'
    'SVNUX0tJTkRfTElLRUQQAw==');

@$core.Deprecated('Use partyRoleDescriptor instead')
const PartyRole$json = {
  '1': 'PartyRole',
  '2': [
    {'1': 'PARTY_ROLE_UNSPECIFIED', '2': 0},
    {'1': 'PARTY_ROLE_HOST', '2': 1},
    {'1': 'PARTY_ROLE_COHOST', '2': 2},
    {'1': 'PARTY_ROLE_MEMBER', '2': 3},
  ],
};

/// Descriptor for `PartyRole`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List partyRoleDescriptor = $convert.base64Decode(
    'CglQYXJ0eVJvbGUSGgoWUEFSVFlfUk9MRV9VTlNQRUNJRklFRBAAEhMKD1BBUlRZX1JPTEVfSE'
    '9TVBABEhUKEVBBUlRZX1JPTEVfQ09IT1NUEAISFQoRUEFSVFlfUk9MRV9NRU1CRVIQAw==');

@$core.Deprecated('Use partyLeaveReasonDescriptor instead')
const PartyLeaveReason$json = {
  '1': 'PartyLeaveReason',
  '2': [
    {'1': 'PARTY_LEAVE_REASON_UNSPECIFIED', '2': 0},
    {'1': 'PARTY_LEAVE_REASON_LEFT', '2': 1},
    {'1': 'PARTY_LEAVE_REASON_REMOVED', '2': 2},
    {'1': 'PARTY_LEAVE_REASON_TIMED_OUT', '2': 3},
  ],
};

/// Descriptor for `PartyLeaveReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List partyLeaveReasonDescriptor = $convert.base64Decode(
    'ChBQYXJ0eUxlYXZlUmVhc29uEiIKHlBBUlRZX0xFQVZFX1JFQVNPTl9VTlNQRUNJRklFRBAAEh'
    'sKF1BBUlRZX0xFQVZFX1JFQVNPTl9MRUZUEAESHgoaUEFSVFlfTEVBVkVfUkVBU09OX1JFTU9W'
    'RUQQAhIgChxQQVJUWV9MRUFWRV9SRUFTT05fVElNRURfT1VUEAM=');

@$core.Deprecated('Use partyEndReasonDescriptor instead')
const PartyEndReason$json = {
  '1': 'PartyEndReason',
  '2': [
    {'1': 'PARTY_END_REASON_UNSPECIFIED', '2': 0},
    {'1': 'PARTY_END_REASON_ENDED_BY_HOST', '2': 1},
    {'1': 'PARTY_END_REASON_EMPTY', '2': 2},
    {'1': 'PARTY_END_REASON_EXPIRED', '2': 3},
    {'1': 'PARTY_END_REASON_VIDEO_UNAVAILABLE', '2': 4},
  ],
};

/// Descriptor for `PartyEndReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List partyEndReasonDescriptor = $convert.base64Decode(
    'Cg5QYXJ0eUVuZFJlYXNvbhIgChxQQVJUWV9FTkRfUkVBU09OX1VOU1BFQ0lGSUVEEAASIgoeUE'
    'FSVFlfRU5EX1JFQVNPTl9FTkRFRF9CWV9IT1NUEAESGgoWUEFSVFlfRU5EX1JFQVNPTl9FTVBU'
    'WRACEhwKGFBBUlRZX0VORF9SRUFTT05fRVhQSVJFRBADEiYKIlBBUlRZX0VORF9SRUFTT05fVk'
    'lERU9fVU5BVkFJTEFCTEUQBA==');

@$core.Deprecated('Use channelLinkDescriptor instead')
const ChannelLink$json = {
  '1': 'ChannelLink',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
  ],
};

/// Descriptor for `ChannelLink`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelLinkDescriptor = $convert.base64Decode(
    'CgtDaGFubmVsTGluaxIUCgV0aXRsZRgBIAEoCVIFdGl0bGUSEAoDdXJsGAIgASgJUgN1cmw=');

@$core.Deprecated('Use channelViewerStateDescriptor instead')
const ChannelViewerState$json = {
  '1': 'ChannelViewerState',
  '2': [
    {'1': 'is_owner', '3': 1, '4': 1, '5': 8, '10': 'isOwner'},
    {'1': 'subscribed', '3': 2, '4': 1, '5': 8, '10': 'subscribed'},
    {
      '1': 'notification_level',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.NotificationLevel',
      '10': 'notificationLevel'
    },
    {
      '1': 'subscribed_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'subscribedAt'
    },
    {'1': 'is_default', '3': 5, '4': 1, '5': 8, '10': 'isDefault'},
  ],
};

/// Descriptor for `ChannelViewerState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelViewerStateDescriptor = $convert.base64Decode(
    'ChJDaGFubmVsVmlld2VyU3RhdGUSGQoIaXNfb3duZXIYASABKAhSB2lzT3duZXISHgoKc3Vic2'
    'NyaWJlZBgCIAEoCFIKc3Vic2NyaWJlZBJRChJub3RpZmljYXRpb25fbGV2ZWwYAyABKA4yIi50'
    'b2t1bHkudmlkZW8udjEuTm90aWZpY2F0aW9uTGV2ZWxSEW5vdGlmaWNhdGlvbkxldmVsEj8KDX'
    'N1YnNjcmliZWRfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgxzdWJzY3Jp'
    'YmVkQXQSHQoKaXNfZGVmYXVsdBgFIAEoCFIJaXNEZWZhdWx0');

@$core.Deprecated('Use channelDescriptor instead')
const Channel$json = {
  '1': 'Channel',
  '2': [
    {
      '1': 'summary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'summary'
    },
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'banner',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'banner'
    },
    {
      '1': 'links',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.ChannelLink',
      '10': 'links'
    },
    {'1': 'video_count', '3': 5, '4': 1, '5': 3, '10': 'videoCount'},
    {'1': 'view_count', '3': 6, '4': 1, '5': 3, '10': 'viewCount'},
    {
      '1': 'created_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'trailer_video_id', '3': 8, '4': 1, '5': 9, '10': 'trailerVideoId'},
    {
      '1': 'viewer',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.ChannelViewerState',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `Channel`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelDescriptor = $convert.base64Decode(
    'CgdDaGFubmVsEjoKB3N1bW1hcnkYASABKAsyIC50b2t1bHkuY29tbW9uLnYxLkNoYW5uZWxTdW'
    '1tYXJ5UgdzdW1tYXJ5EiAKC2Rlc2NyaXB0aW9uGAIgASgJUgtkZXNjcmlwdGlvbhIvCgZiYW5u'
    'ZXIYAyABKAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUgZiYW5uZXISMgoFbGlua3MYBCADKA'
    'syHC50b2t1bHkudmlkZW8udjEuQ2hhbm5lbExpbmtSBWxpbmtzEh8KC3ZpZGVvX2NvdW50GAUg'
    'ASgDUgp2aWRlb0NvdW50Eh0KCnZpZXdfY291bnQYBiABKANSCXZpZXdDb3VudBI5CgpjcmVhdG'
    'VkX2F0GAcgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EigKEHRy'
    'YWlsZXJfdmlkZW9faWQYCCABKAlSDnRyYWlsZXJWaWRlb0lkEjsKBnZpZXdlchgJIAEoCzIjLn'
    'Rva3VseS52aWRlby52MS5DaGFubmVsVmlld2VyU3RhdGVSBnZpZXdlcg==');

@$core.Deprecated('Use createChannelRequestDescriptor instead')
const CreateChannelRequest$json = {
  '1': 'CreateChannelRequest',
  '2': [
    {'1': 'handle', '3': 1, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'icon_asset_id', '3': 4, '4': 1, '5': 9, '10': 'iconAssetId'},
    {'1': 'banner_asset_id', '3': 5, '4': 1, '5': 9, '10': 'bannerAssetId'},
    {
      '1': 'links',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.ChannelLink',
      '10': 'links'
    },
  ],
};

/// Descriptor for `CreateChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createChannelRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVDaGFubmVsUmVxdWVzdBIWCgZoYW5kbGUYASABKAlSBmhhbmRsZRISCgRuYW1lGA'
    'IgASgJUgRuYW1lEiAKC2Rlc2NyaXB0aW9uGAMgASgJUgtkZXNjcmlwdGlvbhIiCg1pY29uX2Fz'
    'c2V0X2lkGAQgASgJUgtpY29uQXNzZXRJZBImCg9iYW5uZXJfYXNzZXRfaWQYBSABKAlSDWJhbm'
    '5lckFzc2V0SWQSMgoFbGlua3MYBiADKAsyHC50b2t1bHkudmlkZW8udjEuQ2hhbm5lbExpbmtS'
    'BWxpbmtz');

@$core.Deprecated('Use createChannelResponseDescriptor instead')
const CreateChannelResponse$json = {
  '1': 'CreateChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `CreateChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createChannelResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVDaGFubmVsUmVzcG9uc2USMgoHY2hhbm5lbBgBIAEoCzIYLnRva3VseS52aWRlby'
    '52MS5DaGFubmVsUgdjaGFubmVs');

@$core.Deprecated('Use channelLinkListDescriptor instead')
const ChannelLinkList$json = {
  '1': 'ChannelLinkList',
  '2': [
    {
      '1': 'links',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.ChannelLink',
      '10': 'links'
    },
  ],
};

/// Descriptor for `ChannelLinkList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelLinkListDescriptor = $convert.base64Decode(
    'Cg9DaGFubmVsTGlua0xpc3QSMgoFbGlua3MYASADKAsyHC50b2t1bHkudmlkZW8udjEuQ2hhbm'
    '5lbExpbmtSBWxpbmtz');

@$core.Deprecated('Use updateChannelRequestDescriptor instead')
const UpdateChannelRequest$json = {
  '1': 'UpdateChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'handle', '17': true},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'name', '17': true},
    {
      '1': 'description',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'description',
      '17': true
    },
    {
      '1': 'icon_asset_id',
      '3': 5,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'iconAssetId',
      '17': true
    },
    {
      '1': 'banner_asset_id',
      '3': 6,
      '4': 1,
      '5': 9,
      '9': 4,
      '10': 'bannerAssetId',
      '17': true
    },
    {
      '1': 'links',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.ChannelLinkList',
      '10': 'links'
    },
    {
      '1': 'trailer_video_id',
      '3': 8,
      '4': 1,
      '5': 9,
      '9': 5,
      '10': 'trailerVideoId',
      '17': true
    },
  ],
  '8': [
    {'1': '_handle'},
    {'1': '_name'},
    {'1': '_description'},
    {'1': '_icon_asset_id'},
    {'1': '_banner_asset_id'},
    {'1': '_trailer_video_id'},
  ],
};

/// Descriptor for `UpdateChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChannelRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVDaGFubmVsUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQSGw'
    'oGaGFuZGxlGAIgASgJSABSBmhhbmRsZYgBARIXCgRuYW1lGAMgASgJSAFSBG5hbWWIAQESJQoL'
    'ZGVzY3JpcHRpb24YBCABKAlIAlILZGVzY3JpcHRpb26IAQESJwoNaWNvbl9hc3NldF9pZBgFIA'
    'EoCUgDUgtpY29uQXNzZXRJZIgBARIrCg9iYW5uZXJfYXNzZXRfaWQYBiABKAlIBFINYmFubmVy'
    'QXNzZXRJZIgBARI2CgVsaW5rcxgHIAEoCzIgLnRva3VseS52aWRlby52MS5DaGFubmVsTGlua0'
    'xpc3RSBWxpbmtzEi0KEHRyYWlsZXJfdmlkZW9faWQYCCABKAlIBVIOdHJhaWxlclZpZGVvSWSI'
    'AQFCCQoHX2hhbmRsZUIHCgVfbmFtZUIOCgxfZGVzY3JpcHRpb25CEAoOX2ljb25fYXNzZXRfaW'
    'RCEgoQX2Jhbm5lcl9hc3NldF9pZEITChFfdHJhaWxlcl92aWRlb19pZA==');

@$core.Deprecated('Use updateChannelResponseDescriptor instead')
const UpdateChannelResponse$json = {
  '1': 'UpdateChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `UpdateChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChannelResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVDaGFubmVsUmVzcG9uc2USMgoHY2hhbm5lbBgBIAEoCzIYLnRva3VseS52aWRlby'
    '52MS5DaGFubmVsUgdjaGFubmVs');

@$core.Deprecated('Use deleteChannelRequestDescriptor instead')
const DeleteChannelRequest$json = {
  '1': 'DeleteChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `DeleteChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteChannelRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVDaGFubmVsUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQ=');

@$core.Deprecated('Use deleteChannelResponseDescriptor instead')
const DeleteChannelResponse$json = {
  '1': 'DeleteChannelResponse',
};

/// Descriptor for `DeleteChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteChannelResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVDaGFubmVsUmVzcG9uc2U=');

@$core.Deprecated('Use listMyChannelsRequestDescriptor instead')
const ListMyChannelsRequest$json = {
  '1': 'ListMyChannelsRequest',
};

/// Descriptor for `ListMyChannelsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyChannelsRequestDescriptor =
    $convert.base64Decode('ChVMaXN0TXlDaGFubmVsc1JlcXVlc3Q=');

@$core.Deprecated('Use listMyChannelsResponseDescriptor instead')
const ListMyChannelsResponse$json = {
  '1': 'ListMyChannelsResponse',
  '2': [
    {
      '1': 'channels',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Channel',
      '10': 'channels'
    },
    {'1': 'max_channels', '3': 2, '4': 1, '5': 5, '10': 'maxChannels'},
  ],
};

/// Descriptor for `ListMyChannelsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyChannelsResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0TXlDaGFubmVsc1Jlc3BvbnNlEjQKCGNoYW5uZWxzGAEgAygLMhgudG9rdWx5LnZpZG'
    'VvLnYxLkNoYW5uZWxSCGNoYW5uZWxzEiEKDG1heF9jaGFubmVscxgCIAEoBVILbWF4Q2hhbm5l'
    'bHM=');

@$core.Deprecated('Use setDefaultChannelRequestDescriptor instead')
const SetDefaultChannelRequest$json = {
  '1': 'SetDefaultChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `SetDefaultChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setDefaultChannelRequestDescriptor =
    $convert.base64Decode(
        'ChhTZXREZWZhdWx0Q2hhbm5lbFJlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbE'
        'lk');

@$core.Deprecated('Use setDefaultChannelResponseDescriptor instead')
const SetDefaultChannelResponse$json = {
  '1': 'SetDefaultChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `SetDefaultChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setDefaultChannelResponseDescriptor =
    $convert.base64Decode(
        'ChlTZXREZWZhdWx0Q2hhbm5lbFJlc3BvbnNlEjIKB2NoYW5uZWwYASABKAsyGC50b2t1bHkudm'
        'lkZW8udjEuQ2hhbm5lbFIHY2hhbm5lbA==');

@$core.Deprecated('Use checkChannelHandleRequestDescriptor instead')
const CheckChannelHandleRequest$json = {
  '1': 'CheckChannelHandleRequest',
  '2': [
    {'1': 'handle', '3': 1, '4': 1, '5': 9, '10': 'handle'},
  ],
};

/// Descriptor for `CheckChannelHandleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkChannelHandleRequestDescriptor =
    $convert.base64Decode(
        'ChlDaGVja0NoYW5uZWxIYW5kbGVSZXF1ZXN0EhYKBmhhbmRsZRgBIAEoCVIGaGFuZGxl');

@$core.Deprecated('Use checkChannelHandleResponseDescriptor instead')
const CheckChannelHandleResponse$json = {
  '1': 'CheckChannelHandleResponse',
  '2': [
    {'1': 'available', '3': 1, '4': 1, '5': 8, '10': 'available'},
    {'1': 'normalized', '3': 2, '4': 1, '5': 9, '10': 'normalized'},
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `CheckChannelHandleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkChannelHandleResponseDescriptor =
    $convert.base64Decode(
        'ChpDaGVja0NoYW5uZWxIYW5kbGVSZXNwb25zZRIcCglhdmFpbGFibGUYASABKAhSCWF2YWlsYW'
        'JsZRIeCgpub3JtYWxpemVkGAIgASgJUgpub3JtYWxpemVkEhYKBnJlYXNvbhgDIAEoCVIGcmVh'
        'c29u');

@$core.Deprecated('Use getChannelRequestDescriptor instead')
const GetChannelRequest$json = {
  '1': 'GetChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `GetChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelRequestDescriptor = $convert.base64Decode(
    'ChFHZXRDaGFubmVsUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQ=');

@$core.Deprecated('Use getChannelResponseDescriptor instead')
const GetChannelResponse$json = {
  '1': 'GetChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `GetChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelResponseDescriptor = $convert.base64Decode(
    'ChJHZXRDaGFubmVsUmVzcG9uc2USMgoHY2hhbm5lbBgBIAEoCzIYLnRva3VseS52aWRlby52MS'
    '5DaGFubmVsUgdjaGFubmVs');

@$core.Deprecated('Use channelSectionDescriptor instead')
const ChannelSection$json = {
  '1': 'ChannelSection',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.ChannelSectionKind',
      '10': 'kind'
    },
    {
      '1': 'videos',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'videos'
    },
    {
      '1': 'playlists',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Playlist',
      '10': 'playlists'
    },
  ],
};

/// Descriptor for `ChannelSection`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelSectionDescriptor = $convert.base64Decode(
    'Cg5DaGFubmVsU2VjdGlvbhI3CgRraW5kGAEgASgOMiMudG9rdWx5LnZpZGVvLnYxLkNoYW5uZW'
    'xTZWN0aW9uS2luZFIEa2luZBI1CgZ2aWRlb3MYAiADKAsyHS50b2t1bHkudmlkZW8udjEuVmlk'
    'ZW9TdW1tYXJ5UgZ2aWRlb3MSNwoJcGxheWxpc3RzGAMgAygLMhkudG9rdWx5LnZpZGVvLnYxLl'
    'BsYXlsaXN0UglwbGF5bGlzdHM=');

@$core.Deprecated('Use getChannelPageRequestDescriptor instead')
const GetChannelPageRequest$json = {
  '1': 'GetChannelPageRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `GetChannelPageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelPageRequestDescriptor = $convert.base64Decode(
    'ChVHZXRDaGFubmVsUGFnZVJlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElk');

@$core.Deprecated('Use getChannelPageResponseDescriptor instead')
const GetChannelPageResponse$json = {
  '1': 'GetChannelPageResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Channel',
      '10': 'channel'
    },
    {
      '1': 'sections',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.ChannelSection',
      '10': 'sections'
    },
  ],
};

/// Descriptor for `GetChannelPageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelPageResponseDescriptor = $convert.base64Decode(
    'ChZHZXRDaGFubmVsUGFnZVJlc3BvbnNlEjIKB2NoYW5uZWwYASABKAsyGC50b2t1bHkudmlkZW'
    '8udjEuQ2hhbm5lbFIHY2hhbm5lbBI7CghzZWN0aW9ucxgCIAMoCzIfLnRva3VseS52aWRlby52'
    'MS5DaGFubmVsU2VjdGlvblIIc2VjdGlvbnM=');

@$core.Deprecated('Use listChannelVideosRequestDescriptor instead')
const ListChannelVideosRequest$json = {
  '1': 'ListChannelVideosRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'sort',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.ChannelVideoSort',
      '10': 'sort'
    },
    {
      '1': 'origin',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoOrigin',
      '8': {},
      '10': 'origin'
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

/// Descriptor for `ListChannelVideosRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelVideosRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0Q2hhbm5lbFZpZGVvc1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbE'
    'lkEjUKBHNvcnQYAiABKA4yIS50b2t1bHkudmlkZW8udjEuQ2hhbm5lbFZpZGVvU29ydFIEc29y'
    'dBJQCgZvcmlnaW4YAyABKA4yHC50b2t1bHkudmlkZW8udjEuVmlkZW9PcmlnaW5CGrpIBYIBAh'
    'ABgrUYDk9SSUdJTl9JTlZBTElEUgZvcmlnaW4SMQoEcGFnZRgEIAEoCzIdLnRva3VseS5jb21t'
    'b24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listChannelVideosResponseDescriptor instead')
const ListChannelVideosResponse$json = {
  '1': 'ListChannelVideosResponse',
  '2': [
    {
      '1': 'videos',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'videos'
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

/// Descriptor for `ListChannelVideosResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelVideosResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0Q2hhbm5lbFZpZGVvc1Jlc3BvbnNlEjUKBnZpZGVvcxgBIAMoCzIdLnRva3VseS52aW'
    'Rlby52MS5WaWRlb1N1bW1hcnlSBnZpZGVvcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use subscribeRequestDescriptor instead')
const SubscribeRequest$json = {
  '1': 'SubscribeRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'notification_level',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.NotificationLevel',
      '10': 'notificationLevel'
    },
    {'1': 'source_video_id', '3': 3, '4': 1, '5': 9, '10': 'sourceVideoId'},
  ],
};

/// Descriptor for `SubscribeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subscribeRequestDescriptor = $convert.base64Decode(
    'ChBTdWJzY3JpYmVSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZBJRChJub3'
    'RpZmljYXRpb25fbGV2ZWwYAiABKA4yIi50b2t1bHkudmlkZW8udjEuTm90aWZpY2F0aW9uTGV2'
    'ZWxSEW5vdGlmaWNhdGlvbkxldmVsEiYKD3NvdXJjZV92aWRlb19pZBgDIAEoCVINc291cmNlVm'
    'lkZW9JZA==');

@$core.Deprecated('Use subscribeResponseDescriptor instead')
const SubscribeResponse$json = {
  '1': 'SubscribeResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `SubscribeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subscribeResponseDescriptor = $convert.base64Decode(
    'ChFTdWJzY3JpYmVSZXNwb25zZRIyCgdjaGFubmVsGAEgASgLMhgudG9rdWx5LnZpZGVvLnYxLk'
    'NoYW5uZWxSB2NoYW5uZWw=');

@$core.Deprecated('Use unsubscribeRequestDescriptor instead')
const UnsubscribeRequest$json = {
  '1': 'UnsubscribeRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `UnsubscribeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsubscribeRequestDescriptor =
    $convert.base64Decode(
        'ChJVbnN1YnNjcmliZVJlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElk');

@$core.Deprecated('Use unsubscribeResponseDescriptor instead')
const UnsubscribeResponse$json = {
  '1': 'UnsubscribeResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `UnsubscribeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsubscribeResponseDescriptor = $convert.base64Decode(
    'ChNVbnN1YnNjcmliZVJlc3BvbnNlEjIKB2NoYW5uZWwYASABKAsyGC50b2t1bHkudmlkZW8udj'
    'EuQ2hhbm5lbFIHY2hhbm5lbA==');

@$core.Deprecated('Use listSubscriptionsRequestDescriptor instead')
const ListSubscriptionsRequest$json = {
  '1': 'ListSubscriptionsRequest',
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

/// Descriptor for `ListSubscriptionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubscriptionsRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0U3Vic2NyaXB0aW9uc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use subscriptionDescriptor instead')
const Subscription$json = {
  '1': 'Subscription',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {
      '1': 'notification_level',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.NotificationLevel',
      '10': 'notificationLevel'
    },
    {
      '1': 'subscribed_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'subscribedAt'
    },
  ],
};

/// Descriptor for `Subscription`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subscriptionDescriptor = $convert.base64Decode(
    'CgxTdWJzY3JpcHRpb24SOgoHY2hhbm5lbBgBIAEoCzIgLnRva3VseS5jb21tb24udjEuQ2hhbm'
    '5lbFN1bW1hcnlSB2NoYW5uZWwSUQoSbm90aWZpY2F0aW9uX2xldmVsGAIgASgOMiIudG9rdWx5'
    'LnZpZGVvLnYxLk5vdGlmaWNhdGlvbkxldmVsUhFub3RpZmljYXRpb25MZXZlbBI/Cg1zdWJzY3'
    'JpYmVkX2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIMc3Vic2NyaWJlZEF0');

@$core.Deprecated('Use listSubscriptionsResponseDescriptor instead')
const ListSubscriptionsResponse$json = {
  '1': 'ListSubscriptionsResponse',
  '2': [
    {
      '1': 'subscriptions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Subscription',
      '10': 'subscriptions'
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

/// Descriptor for `ListSubscriptionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubscriptionsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0U3Vic2NyaXB0aW9uc1Jlc3BvbnNlEkMKDXN1YnNjcmlwdGlvbnMYASADKAsyHS50b2'
    't1bHkudmlkZW8udjEuU3Vic2NyaXB0aW9uUg1zdWJzY3JpcHRpb25zEi4KBHBhZ2UYAiABKAsy'
    'Gi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use listSubscribersRequestDescriptor instead')
const ListSubscribersRequest$json = {
  '1': 'ListSubscribersRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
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

/// Descriptor for `ListSubscribersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubscribersRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0U3Vic2NyaWJlcnNSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZB'
    'IxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use subscriberDescriptor instead')
const Subscriber$json = {
  '1': 'Subscriber',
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
      '1': 'subscribed_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'subscribedAt'
    },
  ],
};

/// Descriptor for `Subscriber`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subscriberDescriptor = $convert.base64Decode(
    'CgpTdWJzY3JpYmVyEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYX'
    'J5UgR1c2VyEj8KDXN1YnNjcmliZWRfYXQYAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0'
    'YW1wUgxzdWJzY3JpYmVkQXQ=');

@$core.Deprecated('Use listSubscribersResponseDescriptor instead')
const ListSubscribersResponse$json = {
  '1': 'ListSubscribersResponse',
  '2': [
    {
      '1': 'subscribers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Subscriber',
      '10': 'subscribers'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'subscriber_count', '3': 3, '4': 1, '5': 3, '10': 'subscriberCount'},
  ],
};

/// Descriptor for `ListSubscribersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubscribersResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0U3Vic2NyaWJlcnNSZXNwb25zZRI9CgtzdWJzY3JpYmVycxgBIAMoCzIbLnRva3VseS'
    '52aWRlby52MS5TdWJzY3JpYmVyUgtzdWJzY3JpYmVycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5'
    'LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZRIpChBzdWJzY3JpYmVyX2NvdW50GAMgASgDUg9zdW'
    'JzY3JpYmVyQ291bnQ=');

@$core.Deprecated('Use listRecommendedChannelsRequestDescriptor instead')
const ListRecommendedChannelsRequest$json = {
  '1': 'ListRecommendedChannelsRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListRecommendedChannelsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRecommendedChannelsRequestDescriptor =
    $convert.base64Decode(
        'Ch5MaXN0UmVjb21tZW5kZWRDaGFubmVsc1JlcXVlc3QSFAoFbGltaXQYASABKAVSBWxpbWl0');

@$core.Deprecated('Use listRecommendedChannelsResponseDescriptor instead')
const ListRecommendedChannelsResponse$json = {
  '1': 'ListRecommendedChannelsResponse',
  '2': [
    {
      '1': 'channels',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channels'
    },
  ],
};

/// Descriptor for `ListRecommendedChannelsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRecommendedChannelsResponseDescriptor =
    $convert.base64Decode(
        'Ch9MaXN0UmVjb21tZW5kZWRDaGFubmVsc1Jlc3BvbnNlEjwKCGNoYW5uZWxzGAEgAygLMiAudG'
        '9rdWx5LmNvbW1vbi52MS5DaGFubmVsU3VtbWFyeVIIY2hhbm5lbHM=');

@$core.Deprecated('Use chapterDescriptor instead')
const Chapter$json = {
  '1': 'Chapter',
  '2': [
    {'1': 'start_seconds', '3': 1, '4': 1, '5': 1, '10': 'startSeconds'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
  ],
};

/// Descriptor for `Chapter`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chapterDescriptor = $convert.base64Decode(
    'CgdDaGFwdGVyEiMKDXN0YXJ0X3NlY29uZHMYASABKAFSDHN0YXJ0U2Vjb25kcxIUCgV0aXRsZR'
    'gCIAEoCVIFdGl0bGU=');

@$core.Deprecated('Use videoSummaryDescriptor instead')
const VideoSummary$json = {
  '1': 'VideoSummary',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'short_id', '3': 2, '4': 1, '5': 9, '10': 'shortId'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'thumbnail',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'thumbnail'
    },
    {'1': 'duration_seconds', '3': 5, '4': 1, '5': 1, '10': 'durationSeconds'},
    {
      '1': 'channel',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {'1': 'view_count', '3': 7, '4': 1, '5': 3, '10': 'viewCount'},
    {'1': 'like_count', '3': 8, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'comment_count', '3': 9, '4': 1, '5': 3, '10': 'commentCount'},
    {
      '1': 'published_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishedAt'
    },
    {
      '1': 'visibility',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {
      '1': 'status',
      '3': 12,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoStatus',
      '10': 'status'
    },
    {
      '1': 'processing',
      '3': 13,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.ProcessingState',
      '10': 'processing'
    },
    {'1': 'preview_url', '3': 14, '4': 1, '5': 9, '10': 'previewUrl'},
    {'1': 'age_restricted', '3': 15, '4': 1, '5': 8, '10': 'ageRestricted'},
    {
      '1': 'origin',
      '3': 16,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoOrigin',
      '10': 'origin'
    },
    {
      '1': 'category',
      '3': 17,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoCategory',
      '10': 'category'
    },
    {
      '1': 'resume_position_seconds',
      '3': 18,
      '4': 1,
      '5': 1,
      '10': 'resumePositionSeconds'
    },
    {'1': 'watched', '3': 19, '4': 1, '5': 8, '10': 'watched'},
    {
      '1': 'created_at',
      '3': 20,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'scheduled_at',
      '3': 21,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
  ],
};

/// Descriptor for `VideoSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List videoSummaryDescriptor = $convert.base64Decode(
    'CgxWaWRlb1N1bW1hcnkSDgoCaWQYASABKAlSAmlkEhkKCHNob3J0X2lkGAIgASgJUgdzaG9ydE'
    'lkEhQKBXRpdGxlGAMgASgJUgV0aXRsZRI1Cgl0aHVtYm5haWwYBCABKAsyFy50b2t1bHkuY29t'
    'bW9uLnYxLkltYWdlUgl0aHVtYm5haWwSKQoQZHVyYXRpb25fc2Vjb25kcxgFIAEoAVIPZHVyYX'
    'Rpb25TZWNvbmRzEjoKB2NoYW5uZWwYBiABKAsyIC50b2t1bHkuY29tbW9uLnYxLkNoYW5uZWxT'
    'dW1tYXJ5UgdjaGFubmVsEh0KCnZpZXdfY291bnQYByABKANSCXZpZXdDb3VudBIdCgpsaWtlX2'
    'NvdW50GAggASgDUglsaWtlQ291bnQSIwoNY29tbWVudF9jb3VudBgJIAEoA1IMY29tbWVudENv'
    'dW50Ej0KDHB1Ymxpc2hlZF9hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSC3'
    'B1Ymxpc2hlZEF0EjwKCnZpc2liaWxpdHkYCyABKA4yHC50b2t1bHkuY29tbW9uLnYxLlZpc2li'
    'aWxpdHlSCnZpc2liaWxpdHkSNAoGc3RhdHVzGAwgASgOMhwudG9rdWx5LnZpZGVvLnYxLlZpZG'
    'VvU3RhdHVzUgZzdGF0dXMSQAoKcHJvY2Vzc2luZxgNIAEoDjIgLnRva3VseS52aWRlby52MS5Q'
    'cm9jZXNzaW5nU3RhdGVSCnByb2Nlc3NpbmcSHwoLcHJldmlld191cmwYDiABKAlSCnByZXZpZX'
    'dVcmwSJQoOYWdlX3Jlc3RyaWN0ZWQYDyABKAhSDWFnZVJlc3RyaWN0ZWQSNAoGb3JpZ2luGBAg'
    'ASgOMhwudG9rdWx5LnZpZGVvLnYxLlZpZGVvT3JpZ2luUgZvcmlnaW4SOgoIY2F0ZWdvcnkYES'
    'ABKA4yHi50b2t1bHkudmlkZW8udjEuVmlkZW9DYXRlZ29yeVIIY2F0ZWdvcnkSNgoXcmVzdW1l'
    'X3Bvc2l0aW9uX3NlY29uZHMYEiABKAFSFXJlc3VtZVBvc2l0aW9uU2Vjb25kcxIYCgd3YXRjaG'
    'VkGBMgASgIUgd3YXRjaGVkEjkKCmNyZWF0ZWRfYXQYFCABKAsyGi5nb29nbGUucHJvdG9idWYu'
    'VGltZXN0YW1wUgljcmVhdGVkQXQSPQoMc2NoZWR1bGVkX2F0GBUgASgLMhouZ29vZ2xlLnByb3'
    'RvYnVmLlRpbWVzdGFtcFILc2NoZWR1bGVkQXQ=');

@$core.Deprecated('Use videoViewerStateDescriptor instead')
const VideoViewerState$json = {
  '1': 'VideoViewerState',
  '2': [
    {'1': 'is_owner', '3': 1, '4': 1, '5': 8, '10': 'isOwner'},
    {
      '1': 'rating',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.Rating',
      '10': 'rating'
    },
    {'1': 'in_watch_later', '3': 3, '4': 1, '5': 8, '10': 'inWatchLater'},
    {'1': 'subscribed', '3': 4, '4': 1, '5': 8, '10': 'subscribed'},
    {
      '1': 'notification_level',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.NotificationLevel',
      '10': 'notificationLevel'
    },
  ],
};

/// Descriptor for `VideoViewerState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List videoViewerStateDescriptor = $convert.base64Decode(
    'ChBWaWRlb1ZpZXdlclN0YXRlEhkKCGlzX293bmVyGAEgASgIUgdpc093bmVyEi8KBnJhdGluZx'
    'gCIAEoDjIXLnRva3VseS52aWRlby52MS5SYXRpbmdSBnJhdGluZxIkCg5pbl93YXRjaF9sYXRl'
    'chgDIAEoCFIMaW5XYXRjaExhdGVyEh4KCnN1YnNjcmliZWQYBCABKAhSCnN1YnNjcmliZWQSUQ'
    'oSbm90aWZpY2F0aW9uX2xldmVsGAUgASgOMiIudG9rdWx5LnZpZGVvLnYxLk5vdGlmaWNhdGlv'
    'bkxldmVsUhFub3RpZmljYXRpb25MZXZlbA==');

@$core.Deprecated('Use videoStudioInfoDescriptor instead')
const VideoStudioInfo$json = {
  '1': 'VideoStudioInfo',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'processing_error', '3': 2, '4': 1, '5': 9, '10': 'processingError'},
    {
      '1': 'has_custom_thumbnail',
      '3': 3,
      '4': 1,
      '5': 8,
      '10': 'hasCustomThumbnail'
    },
    {
      '1': 'notify_subscribers',
      '3': 4,
      '4': 1,
      '5': 8,
      '10': 'notifySubscribers'
    },
    {'1': 'dislike_count', '3': 5, '4': 1, '5': 3, '10': 'dislikeCount'},
    {'1': 'origin_id', '3': 6, '4': 1, '5': 9, '10': 'originId'},
    {'1': 'circle_id', '3': 7, '4': 1, '5': 9, '10': 'circleId'},
  ],
};

/// Descriptor for `VideoStudioInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List videoStudioInfoDescriptor = $convert.base64Decode(
    'Cg9WaWRlb1N0dWRpb0luZm8SGQoIYXNzZXRfaWQYASABKAlSB2Fzc2V0SWQSKQoQcHJvY2Vzc2'
    'luZ19lcnJvchgCIAEoCVIPcHJvY2Vzc2luZ0Vycm9yEjAKFGhhc19jdXN0b21fdGh1bWJuYWls'
    'GAMgASgIUhJoYXNDdXN0b21UaHVtYm5haWwSLQoSbm90aWZ5X3N1YnNjcmliZXJzGAQgASgIUh'
    'Fub3RpZnlTdWJzY3JpYmVycxIjCg1kaXNsaWtlX2NvdW50GAUgASgDUgxkaXNsaWtlQ291bnQS'
    'GwoJb3JpZ2luX2lkGAYgASgJUghvcmlnaW5JZBIbCgljaXJjbGVfaWQYByABKAlSCGNpcmNsZU'
    'lk');

@$core.Deprecated('Use videoDescriptor instead')
const Video$json = {
  '1': 'Video',
  '2': [
    {
      '1': 'summary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'summary'
    },
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'tags', '3': 3, '4': 3, '5': 9, '10': 'tags'},
    {'1': 'game', '3': 4, '4': 1, '5': 9, '10': 'game'},
    {
      '1': 'chapters',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Chapter',
      '10': 'chapters'
    },
    {'1': 'comments_enabled', '3': 6, '4': 1, '5': 8, '10': 'commentsEnabled'},
    {
      '1': 'playback',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.VideoInfo',
      '10': 'playback'
    },
    {
      '1': 'playback_block',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.PlaybackBlock',
      '10': 'playbackBlock'
    },
    {
      '1': 'subtitles',
      '3': 9,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.SubtitleTrack',
      '10': 'subtitles'
    },
    {
      '1': 'viewer',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.VideoViewerState',
      '10': 'viewer'
    },
    {
      '1': 'studio',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.VideoStudioInfo',
      '10': 'studio'
    },
    {'1': 'allow_link', '3': 12, '4': 1, '5': 8, '10': 'allowLink'},
  ],
};

/// Descriptor for `Video`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List videoDescriptor = $convert.base64Decode(
    'CgVWaWRlbxI3CgdzdW1tYXJ5GAEgASgLMh0udG9rdWx5LnZpZGVvLnYxLlZpZGVvU3VtbWFyeV'
    'IHc3VtbWFyeRIgCgtkZXNjcmlwdGlvbhgCIAEoCVILZGVzY3JpcHRpb24SEgoEdGFncxgDIAMo'
    'CVIEdGFncxISCgRnYW1lGAQgASgJUgRnYW1lEjQKCGNoYXB0ZXJzGAUgAygLMhgudG9rdWx5Ln'
    'ZpZGVvLnYxLkNoYXB0ZXJSCGNoYXB0ZXJzEikKEGNvbW1lbnRzX2VuYWJsZWQYBiABKAhSD2Nv'
    'bW1lbnRzRW5hYmxlZBI2CghwbGF5YmFjaxgHIAEoCzIaLnRva3VseS5tZWRpYS52MS5WaWRlb0'
    'luZm9SCHBsYXliYWNrEkUKDnBsYXliYWNrX2Jsb2NrGAggASgOMh4udG9rdWx5LnZpZGVvLnYx'
    'LlBsYXliYWNrQmxvY2tSDXBsYXliYWNrQmxvY2sSPAoJc3VidGl0bGVzGAkgAygLMh4udG9rdW'
    'x5LnZpZGVvLnYxLlN1YnRpdGxlVHJhY2tSCXN1YnRpdGxlcxI5CgZ2aWV3ZXIYCiABKAsyIS50'
    'b2t1bHkudmlkZW8udjEuVmlkZW9WaWV3ZXJTdGF0ZVIGdmlld2VyEjgKBnN0dWRpbxgLIAEoCz'
    'IgLnRva3VseS52aWRlby52MS5WaWRlb1N0dWRpb0luZm9SBnN0dWRpbxIdCgphbGxvd19saW5r'
    'GAwgASgIUglhbGxvd0xpbms=');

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

@$core.Deprecated('Use chapterListDescriptor instead')
const ChapterList$json = {
  '1': 'ChapterList',
  '2': [
    {
      '1': 'chapters',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Chapter',
      '10': 'chapters'
    },
  ],
};

/// Descriptor for `ChapterList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chapterListDescriptor = $convert.base64Decode(
    'CgtDaGFwdGVyTGlzdBI0CghjaGFwdGVycxgBIAMoCzIYLnRva3VseS52aWRlby52MS5DaGFwdG'
    'VyUghjaGFwdGVycw==');

@$core.Deprecated('Use createVideoRequestDescriptor instead')
const CreateVideoRequest$json = {
  '1': 'CreateVideoRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'asset_id', '3': 2, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {'1': 'tags', '3': 5, '4': 3, '5': 9, '10': 'tags'},
    {
      '1': 'category',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoCategory',
      '10': 'category'
    },
    {'1': 'game', '3': 7, '4': 1, '5': 9, '10': 'game'},
    {
      '1': 'visibility',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'age_restricted', '3': 9, '4': 1, '5': 8, '10': 'ageRestricted'},
    {
      '1': 'comments_enabled',
      '3': 10,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'commentsEnabled',
      '17': true
    },
    {
      '1': 'notify_subscribers',
      '3': 11,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'notifySubscribers',
      '17': true
    },
    {
      '1': 'thumbnail_asset_id',
      '3': 12,
      '4': 1,
      '5': 9,
      '10': 'thumbnailAssetId'
    },
    {
      '1': 'chapters',
      '3': 13,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Chapter',
      '10': 'chapters'
    },
    {'1': 'allow_link', '3': 14, '4': 1, '5': 8, '10': 'allowLink'},
    {'1': 'circle_id', '3': 15, '4': 1, '5': 9, '10': 'circleId'},
  ],
  '8': [
    {'1': '_comments_enabled'},
    {'1': '_notify_subscribers'},
  ],
};

/// Descriptor for `CreateVideoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createVideoRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVWaWRlb1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElkEhkKCG'
    'Fzc2V0X2lkGAIgASgJUgdhc3NldElkEhQKBXRpdGxlGAMgASgJUgV0aXRsZRIgCgtkZXNjcmlw'
    'dGlvbhgEIAEoCVILZGVzY3JpcHRpb24SEgoEdGFncxgFIAMoCVIEdGFncxI6CghjYXRlZ29yeR'
    'gGIAEoDjIeLnRva3VseS52aWRlby52MS5WaWRlb0NhdGVnb3J5UghjYXRlZ29yeRISCgRnYW1l'
    'GAcgASgJUgRnYW1lEjwKCnZpc2liaWxpdHkYCCABKA4yHC50b2t1bHkuY29tbW9uLnYxLlZpc2'
    'liaWxpdHlSCnZpc2liaWxpdHkSJQoOYWdlX3Jlc3RyaWN0ZWQYCSABKAhSDWFnZVJlc3RyaWN0'
    'ZWQSLgoQY29tbWVudHNfZW5hYmxlZBgKIAEoCEgAUg9jb21tZW50c0VuYWJsZWSIAQESMgoSbm'
    '90aWZ5X3N1YnNjcmliZXJzGAsgASgISAFSEW5vdGlmeVN1YnNjcmliZXJziAEBEiwKEnRodW1i'
    'bmFpbF9hc3NldF9pZBgMIAEoCVIQdGh1bWJuYWlsQXNzZXRJZBI0CghjaGFwdGVycxgNIAMoCz'
    'IYLnRva3VseS52aWRlby52MS5DaGFwdGVyUghjaGFwdGVycxIdCgphbGxvd19saW5rGA4gASgI'
    'UglhbGxvd0xpbmsSGwoJY2lyY2xlX2lkGA8gASgJUghjaXJjbGVJZEITChFfY29tbWVudHNfZW'
    '5hYmxlZEIVChNfbm90aWZ5X3N1YnNjcmliZXJz');

@$core.Deprecated('Use createVideoResponseDescriptor instead')
const CreateVideoResponse$json = {
  '1': 'CreateVideoResponse',
  '2': [
    {
      '1': 'video',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Video',
      '10': 'video'
    },
  ],
};

/// Descriptor for `CreateVideoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createVideoResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVWaWRlb1Jlc3BvbnNlEiwKBXZpZGVvGAEgASgLMhYudG9rdWx5LnZpZGVvLnYxLl'
    'ZpZGVvUgV2aWRlbw==');

@$core.Deprecated('Use updateVideoRequestDescriptor instead')
const UpdateVideoRequest$json = {
  '1': 'UpdateVideoRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'title', '17': true},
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
      '6': '.tokuly.video.v1.TagList',
      '10': 'tags'
    },
    {
      '1': 'category',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoCategory',
      '9': 2,
      '10': 'category',
      '17': true
    },
    {'1': 'game', '3': 6, '4': 1, '5': 9, '9': 3, '10': 'game', '17': true},
    {
      '1': 'visibility',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '9': 4,
      '10': 'visibility',
      '17': true
    },
    {
      '1': 'age_restricted',
      '3': 8,
      '4': 1,
      '5': 8,
      '9': 5,
      '10': 'ageRestricted',
      '17': true
    },
    {
      '1': 'comments_enabled',
      '3': 9,
      '4': 1,
      '5': 8,
      '9': 6,
      '10': 'commentsEnabled',
      '17': true
    },
    {
      '1': 'notify_subscribers',
      '3': 10,
      '4': 1,
      '5': 8,
      '9': 7,
      '10': 'notifySubscribers',
      '17': true
    },
    {
      '1': 'thumbnail_asset_id',
      '3': 11,
      '4': 1,
      '5': 9,
      '9': 8,
      '10': 'thumbnailAssetId',
      '17': true
    },
    {
      '1': 'chapters',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.ChapterList',
      '10': 'chapters'
    },
    {
      '1': 'allow_link',
      '3': 13,
      '4': 1,
      '5': 8,
      '9': 9,
      '10': 'allowLink',
      '17': true
    },
    {'1': 'circle_id', '3': 14, '4': 1, '5': 9, '10': 'circleId'},
  ],
  '8': [
    {'1': '_title'},
    {'1': '_description'},
    {'1': '_category'},
    {'1': '_game'},
    {'1': '_visibility'},
    {'1': '_age_restricted'},
    {'1': '_comments_enabled'},
    {'1': '_notify_subscribers'},
    {'1': '_thumbnail_asset_id'},
    {'1': '_allow_link'},
  ],
};

/// Descriptor for `UpdateVideoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateVideoRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVWaWRlb1JlcXVlc3QSGQoIdmlkZW9faWQYASABKAlSB3ZpZGVvSWQSGQoFdGl0bG'
    'UYAiABKAlIAFIFdGl0bGWIAQESJQoLZGVzY3JpcHRpb24YAyABKAlIAVILZGVzY3JpcHRpb26I'
    'AQESLAoEdGFncxgEIAEoCzIYLnRva3VseS52aWRlby52MS5UYWdMaXN0UgR0YWdzEj8KCGNhdG'
    'Vnb3J5GAUgASgOMh4udG9rdWx5LnZpZGVvLnYxLlZpZGVvQ2F0ZWdvcnlIAlIIY2F0ZWdvcnmI'
    'AQESFwoEZ2FtZRgGIAEoCUgDUgRnYW1liAEBEkEKCnZpc2liaWxpdHkYByABKA4yHC50b2t1bH'
    'kuY29tbW9uLnYxLlZpc2liaWxpdHlIBFIKdmlzaWJpbGl0eYgBARIqCg5hZ2VfcmVzdHJpY3Rl'
    'ZBgIIAEoCEgFUg1hZ2VSZXN0cmljdGVkiAEBEi4KEGNvbW1lbnRzX2VuYWJsZWQYCSABKAhIBl'
    'IPY29tbWVudHNFbmFibGVkiAEBEjIKEm5vdGlmeV9zdWJzY3JpYmVycxgKIAEoCEgHUhFub3Rp'
    'ZnlTdWJzY3JpYmVyc4gBARIxChJ0aHVtYm5haWxfYXNzZXRfaWQYCyABKAlICFIQdGh1bWJuYW'
    'lsQXNzZXRJZIgBARI4CghjaGFwdGVycxgMIAEoCzIcLnRva3VseS52aWRlby52MS5DaGFwdGVy'
    'TGlzdFIIY2hhcHRlcnMSIgoKYWxsb3dfbGluaxgNIAEoCEgJUglhbGxvd0xpbmuIAQESGwoJY2'
    'lyY2xlX2lkGA4gASgJUghjaXJjbGVJZEIICgZfdGl0bGVCDgoMX2Rlc2NyaXB0aW9uQgsKCV9j'
    'YXRlZ29yeUIHCgVfZ2FtZUINCgtfdmlzaWJpbGl0eUIRCg9fYWdlX3Jlc3RyaWN0ZWRCEwoRX2'
    'NvbW1lbnRzX2VuYWJsZWRCFQoTX25vdGlmeV9zdWJzY3JpYmVyc0IVChNfdGh1bWJuYWlsX2Fz'
    'c2V0X2lkQg0KC19hbGxvd19saW5r');

@$core.Deprecated('Use updateVideoResponseDescriptor instead')
const UpdateVideoResponse$json = {
  '1': 'UpdateVideoResponse',
  '2': [
    {
      '1': 'video',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Video',
      '10': 'video'
    },
  ],
};

/// Descriptor for `UpdateVideoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateVideoResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVWaWRlb1Jlc3BvbnNlEiwKBXZpZGVvGAEgASgLMhYudG9rdWx5LnZpZGVvLnYxLl'
    'ZpZGVvUgV2aWRlbw==');

@$core.Deprecated('Use publishVideoRequestDescriptor instead')
const PublishVideoRequest$json = {
  '1': 'PublishVideoRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
    {
      '1': 'publish_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishAt'
    },
    {
      '1': 'visibility',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '9': 0,
      '10': 'visibility',
      '17': true
    },
    {'1': 'circle_id', '3': 4, '4': 1, '5': 9, '10': 'circleId'},
  ],
  '8': [
    {'1': '_visibility'},
  ],
};

/// Descriptor for `PublishVideoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List publishVideoRequestDescriptor = $convert.base64Decode(
    'ChNQdWJsaXNoVmlkZW9SZXF1ZXN0EhkKCHZpZGVvX2lkGAEgASgJUgd2aWRlb0lkEjkKCnB1Ym'
    'xpc2hfYXQYAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglwdWJsaXNoQXQSQQoK'
    'dmlzaWJpbGl0eRgDIAEoDjIcLnRva3VseS5jb21tb24udjEuVmlzaWJpbGl0eUgAUgp2aXNpYm'
    'lsaXR5iAEBEhsKCWNpcmNsZV9pZBgEIAEoCVIIY2lyY2xlSWRCDQoLX3Zpc2liaWxpdHk=');

@$core.Deprecated('Use publishVideoResponseDescriptor instead')
const PublishVideoResponse$json = {
  '1': 'PublishVideoResponse',
  '2': [
    {
      '1': 'video',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Video',
      '10': 'video'
    },
  ],
};

/// Descriptor for `PublishVideoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List publishVideoResponseDescriptor = $convert.base64Decode(
    'ChRQdWJsaXNoVmlkZW9SZXNwb25zZRIsCgV2aWRlbxgBIAEoCzIWLnRva3VseS52aWRlby52MS'
    '5WaWRlb1IFdmlkZW8=');

@$core.Deprecated('Use unpublishVideoRequestDescriptor instead')
const UnpublishVideoRequest$json = {
  '1': 'UnpublishVideoRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
  ],
};

/// Descriptor for `UnpublishVideoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpublishVideoRequestDescriptor =
    $convert.base64Decode(
        'ChVVbnB1Ymxpc2hWaWRlb1JlcXVlc3QSGQoIdmlkZW9faWQYASABKAlSB3ZpZGVvSWQ=');

@$core.Deprecated('Use unpublishVideoResponseDescriptor instead')
const UnpublishVideoResponse$json = {
  '1': 'UnpublishVideoResponse',
  '2': [
    {
      '1': 'video',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Video',
      '10': 'video'
    },
  ],
};

/// Descriptor for `UnpublishVideoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpublishVideoResponseDescriptor =
    $convert.base64Decode(
        'ChZVbnB1Ymxpc2hWaWRlb1Jlc3BvbnNlEiwKBXZpZGVvGAEgASgLMhYudG9rdWx5LnZpZGVvLn'
        'YxLlZpZGVvUgV2aWRlbw==');

@$core.Deprecated('Use deleteVideoRequestDescriptor instead')
const DeleteVideoRequest$json = {
  '1': 'DeleteVideoRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
  ],
};

/// Descriptor for `DeleteVideoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteVideoRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVWaWRlb1JlcXVlc3QSGQoIdmlkZW9faWQYASABKAlSB3ZpZGVvSWQ=');

@$core.Deprecated('Use deleteVideoResponseDescriptor instead')
const DeleteVideoResponse$json = {
  '1': 'DeleteVideoResponse',
};

/// Descriptor for `DeleteVideoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteVideoResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVWaWRlb1Jlc3BvbnNl');

@$core.Deprecated('Use getVideoRequestDescriptor instead')
const GetVideoRequest$json = {
  '1': 'GetVideoRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
  ],
};

/// Descriptor for `GetVideoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getVideoRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRWaWRlb1JlcXVlc3QSGQoIdmlkZW9faWQYASABKAlSB3ZpZGVvSWQ=');

@$core.Deprecated('Use getVideoResponseDescriptor instead')
const GetVideoResponse$json = {
  '1': 'GetVideoResponse',
  '2': [
    {
      '1': 'video',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Video',
      '10': 'video'
    },
  ],
};

/// Descriptor for `GetVideoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getVideoResponseDescriptor = $convert.base64Decode(
    'ChBHZXRWaWRlb1Jlc3BvbnNlEiwKBXZpZGVvGAEgASgLMhYudG9rdWx5LnZpZGVvLnYxLlZpZG'
    'VvUgV2aWRlbw==');

@$core.Deprecated('Use batchGetVideosRequestDescriptor instead')
const BatchGetVideosRequest$json = {
  '1': 'BatchGetVideosRequest',
  '2': [
    {'1': 'video_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'videoIds'},
  ],
};

/// Descriptor for `BatchGetVideosRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetVideosRequestDescriptor = $convert.base64Decode(
    'ChVCYXRjaEdldFZpZGVvc1JlcXVlc3QSNQoJdmlkZW9faWRzGAEgAygJQhi6SAWSAQIQZIK1GA'
    'xUT09fTUFOWV9JRFNSCHZpZGVvSWRz');

@$core.Deprecated('Use batchGetVideosResponseDescriptor instead')
const BatchGetVideosResponse$json = {
  '1': 'BatchGetVideosResponse',
  '2': [
    {
      '1': 'videos',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'videos'
    },
  ],
};

/// Descriptor for `BatchGetVideosResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetVideosResponseDescriptor =
    $convert.base64Decode(
        'ChZCYXRjaEdldFZpZGVvc1Jlc3BvbnNlEjUKBnZpZGVvcxgBIAMoCzIdLnRva3VseS52aWRlby'
        '52MS5WaWRlb1N1bW1hcnlSBnZpZGVvcw==');

@$core.Deprecated('Use listStudioVideosRequestDescriptor instead')
const ListStudioVideosRequest$json = {
  '1': 'ListStudioVideosRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoStatus',
      '8': {},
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

/// Descriptor for `ListStudioVideosRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudioVideosRequestDescriptor = $convert.base64Decode(
    'ChdMaXN0U3R1ZGlvVmlkZW9zUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSW'
    'QSUAoGc3RhdHVzGAIgASgOMhwudG9rdWx5LnZpZGVvLnYxLlZpZGVvU3RhdHVzQhq6SAWCAQIQ'
    'AYK1GA5TVEFUVVNfSU5WQUxJRFIGc3RhdHVzEjEKBHBhZ2UYAyABKAsyHS50b2t1bHkuY29tbW'
    '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listStudioVideosResponseDescriptor instead')
const ListStudioVideosResponse$json = {
  '1': 'ListStudioVideosResponse',
  '2': [
    {
      '1': 'videos',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'videos'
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

/// Descriptor for `ListStudioVideosResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStudioVideosResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0U3R1ZGlvVmlkZW9zUmVzcG9uc2USNQoGdmlkZW9zGAEgAygLMh0udG9rdWx5LnZpZG'
    'VvLnYxLlZpZGVvU3VtbWFyeVIGdmlkZW9zEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9u'
    'LnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use rateVideoRequestDescriptor instead')
const RateVideoRequest$json = {
  '1': 'RateVideoRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
    {
      '1': 'rating',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.Rating',
      '10': 'rating'
    },
  ],
};

/// Descriptor for `RateVideoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rateVideoRequestDescriptor = $convert.base64Decode(
    'ChBSYXRlVmlkZW9SZXF1ZXN0EhkKCHZpZGVvX2lkGAEgASgJUgd2aWRlb0lkEi8KBnJhdGluZx'
    'gCIAEoDjIXLnRva3VseS52aWRlby52MS5SYXRpbmdSBnJhdGluZw==');

@$core.Deprecated('Use rateVideoResponseDescriptor instead')
const RateVideoResponse$json = {
  '1': 'RateVideoResponse',
  '2': [
    {
      '1': 'rating',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.Rating',
      '10': 'rating'
    },
    {'1': 'like_count', '3': 2, '4': 1, '5': 3, '10': 'likeCount'},
  ],
};

/// Descriptor for `RateVideoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rateVideoResponseDescriptor = $convert.base64Decode(
    'ChFSYXRlVmlkZW9SZXNwb25zZRIvCgZyYXRpbmcYASABKA4yFy50b2t1bHkudmlkZW8udjEuUm'
    'F0aW5nUgZyYXRpbmcSHQoKbGlrZV9jb3VudBgCIAEoA1IJbGlrZUNvdW50');

@$core.Deprecated('Use suggestGamesRequestDescriptor instead')
const SuggestGamesRequest$json = {
  '1': 'SuggestGamesRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `SuggestGamesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestGamesRequestDescriptor = $convert.base64Decode(
    'ChNTdWdnZXN0R2FtZXNSZXF1ZXN0EhQKBXF1ZXJ5GAEgASgJUgVxdWVyeRIUCgVsaW1pdBgCIA'
    'EoBVIFbGltaXQ=');

@$core.Deprecated('Use suggestGamesResponseDescriptor instead')
const SuggestGamesResponse$json = {
  '1': 'SuggestGamesResponse',
  '2': [
    {'1': 'games', '3': 1, '4': 3, '5': 9, '10': 'games'},
  ],
};

/// Descriptor for `SuggestGamesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestGamesResponseDescriptor =
    $convert.base64Decode(
        'ChRTdWdnZXN0R2FtZXNSZXNwb25zZRIUCgVnYW1lcxgBIAMoCVIFZ2FtZXM=');

@$core.Deprecated('Use subtitleTrackDescriptor instead')
const SubtitleTrack$json = {
  '1': 'SubtitleTrack',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'language', '3': 2, '4': 1, '5': 9, '10': 'language'},
    {'1': 'label', '3': 3, '4': 1, '5': 9, '10': 'label'},
    {'1': 'url', '3': 4, '4': 1, '5': 9, '10': 'url'},
    {'1': 'is_default', '3': 5, '4': 1, '5': 8, '10': 'isDefault'},
    {
      '1': 'original_format',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.SubtitleFormat',
      '10': 'originalFormat'
    },
    {'1': 'cue_count', '3': 7, '4': 1, '5': 5, '10': 'cueCount'},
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

/// Descriptor for `SubtitleTrack`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subtitleTrackDescriptor = $convert.base64Decode(
    'Cg1TdWJ0aXRsZVRyYWNrEg4KAmlkGAEgASgJUgJpZBIaCghsYW5ndWFnZRgCIAEoCVIIbGFuZ3'
    'VhZ2USFAoFbGFiZWwYAyABKAlSBWxhYmVsEhAKA3VybBgEIAEoCVIDdXJsEh0KCmlzX2RlZmF1'
    'bHQYBSABKAhSCWlzRGVmYXVsdBJICg9vcmlnaW5hbF9mb3JtYXQYBiABKA4yHy50b2t1bHkudm'
    'lkZW8udjEuU3VidGl0bGVGb3JtYXRSDm9yaWdpbmFsRm9ybWF0EhsKCWN1ZV9jb3VudBgHIAEo'
    'BVIIY3VlQ291bnQSOQoKY3JlYXRlZF9hdBgIIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3'
    'RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use addSubtitleRequestDescriptor instead')
const AddSubtitleRequest$json = {
  '1': 'AddSubtitleRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
    {'1': 'asset_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'assetId'},
    {'1': 'content', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'content'},
    {'1': 'language', '3': 4, '4': 1, '5': 9, '10': 'language'},
    {'1': 'label', '3': 5, '4': 1, '5': 9, '10': 'label'},
    {'1': 'is_default', '3': 6, '4': 1, '5': 8, '10': 'isDefault'},
  ],
  '8': [
    {'1': 'source'},
  ],
};

/// Descriptor for `AddSubtitleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addSubtitleRequestDescriptor = $convert.base64Decode(
    'ChJBZGRTdWJ0aXRsZVJlcXVlc3QSGQoIdmlkZW9faWQYASABKAlSB3ZpZGVvSWQSGwoIYXNzZX'
    'RfaWQYAiABKAlIAFIHYXNzZXRJZBIaCgdjb250ZW50GAMgASgJSABSB2NvbnRlbnQSGgoIbGFu'
    'Z3VhZ2UYBCABKAlSCGxhbmd1YWdlEhQKBWxhYmVsGAUgASgJUgVsYWJlbBIdCgppc19kZWZhdW'
    'x0GAYgASgIUglpc0RlZmF1bHRCCAoGc291cmNl');

@$core.Deprecated('Use addSubtitleResponseDescriptor instead')
const AddSubtitleResponse$json = {
  '1': 'AddSubtitleResponse',
  '2': [
    {
      '1': 'subtitle',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.SubtitleTrack',
      '10': 'subtitle'
    },
  ],
};

/// Descriptor for `AddSubtitleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addSubtitleResponseDescriptor = $convert.base64Decode(
    'ChNBZGRTdWJ0aXRsZVJlc3BvbnNlEjoKCHN1YnRpdGxlGAEgASgLMh4udG9rdWx5LnZpZGVvLn'
    'YxLlN1YnRpdGxlVHJhY2tSCHN1YnRpdGxl');

@$core.Deprecated('Use updateSubtitleRequestDescriptor instead')
const UpdateSubtitleRequest$json = {
  '1': 'UpdateSubtitleRequest',
  '2': [
    {'1': 'subtitle_id', '3': 1, '4': 1, '5': 9, '10': 'subtitleId'},
    {
      '1': 'language',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'language',
      '17': true
    },
    {'1': 'label', '3': 3, '4': 1, '5': 9, '9': 2, '10': 'label', '17': true},
    {
      '1': 'is_default',
      '3': 4,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'isDefault',
      '17': true
    },
    {'1': 'asset_id', '3': 5, '4': 1, '5': 9, '9': 0, '10': 'assetId'},
    {'1': 'content', '3': 6, '4': 1, '5': 9, '9': 0, '10': 'content'},
  ],
  '8': [
    {'1': 'source'},
    {'1': '_language'},
    {'1': '_label'},
    {'1': '_is_default'},
  ],
};

/// Descriptor for `UpdateSubtitleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSubtitleRequestDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVTdWJ0aXRsZVJlcXVlc3QSHwoLc3VidGl0bGVfaWQYASABKAlSCnN1YnRpdGxlSW'
    'QSHwoIbGFuZ3VhZ2UYAiABKAlIAVIIbGFuZ3VhZ2WIAQESGQoFbGFiZWwYAyABKAlIAlIFbGFi'
    'ZWyIAQESIgoKaXNfZGVmYXVsdBgEIAEoCEgDUglpc0RlZmF1bHSIAQESGwoIYXNzZXRfaWQYBS'
    'ABKAlIAFIHYXNzZXRJZBIaCgdjb250ZW50GAYgASgJSABSB2NvbnRlbnRCCAoGc291cmNlQgsK'
    'CV9sYW5ndWFnZUIICgZfbGFiZWxCDQoLX2lzX2RlZmF1bHQ=');

@$core.Deprecated('Use updateSubtitleResponseDescriptor instead')
const UpdateSubtitleResponse$json = {
  '1': 'UpdateSubtitleResponse',
  '2': [
    {
      '1': 'subtitle',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.SubtitleTrack',
      '10': 'subtitle'
    },
  ],
};

/// Descriptor for `UpdateSubtitleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSubtitleResponseDescriptor =
    $convert.base64Decode(
        'ChZVcGRhdGVTdWJ0aXRsZVJlc3BvbnNlEjoKCHN1YnRpdGxlGAEgASgLMh4udG9rdWx5LnZpZG'
        'VvLnYxLlN1YnRpdGxlVHJhY2tSCHN1YnRpdGxl');

@$core.Deprecated('Use deleteSubtitleRequestDescriptor instead')
const DeleteSubtitleRequest$json = {
  '1': 'DeleteSubtitleRequest',
  '2': [
    {'1': 'subtitle_id', '3': 1, '4': 1, '5': 9, '10': 'subtitleId'},
  ],
};

/// Descriptor for `DeleteSubtitleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteSubtitleRequestDescriptor = $convert.base64Decode(
    'ChVEZWxldGVTdWJ0aXRsZVJlcXVlc3QSHwoLc3VidGl0bGVfaWQYASABKAlSCnN1YnRpdGxlSW'
    'Q=');

@$core.Deprecated('Use deleteSubtitleResponseDescriptor instead')
const DeleteSubtitleResponse$json = {
  '1': 'DeleteSubtitleResponse',
};

/// Descriptor for `DeleteSubtitleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteSubtitleResponseDescriptor =
    $convert.base64Decode('ChZEZWxldGVTdWJ0aXRsZVJlc3BvbnNl');

@$core.Deprecated('Use listSubtitlesRequestDescriptor instead')
const ListSubtitlesRequest$json = {
  '1': 'ListSubtitlesRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
  ],
};

/// Descriptor for `ListSubtitlesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubtitlesRequestDescriptor =
    $convert.base64Decode(
        'ChRMaXN0U3VidGl0bGVzUmVxdWVzdBIZCgh2aWRlb19pZBgBIAEoCVIHdmlkZW9JZA==');

@$core.Deprecated('Use listSubtitlesResponseDescriptor instead')
const ListSubtitlesResponse$json = {
  '1': 'ListSubtitlesResponse',
  '2': [
    {
      '1': 'subtitles',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.SubtitleTrack',
      '10': 'subtitles'
    },
  ],
};

/// Descriptor for `ListSubtitlesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubtitlesResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0U3VidGl0bGVzUmVzcG9uc2USPAoJc3VidGl0bGVzGAEgAygLMh4udG9rdWx5LnZpZG'
    'VvLnYxLlN1YnRpdGxlVHJhY2tSCXN1YnRpdGxlcw==');

@$core.Deprecated('Use startPlaybackRequestDescriptor instead')
const StartPlaybackRequest$json = {
  '1': 'StartPlaybackRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
    {
      '1': 'source',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.TrafficSource',
      '8': {},
      '10': 'source'
    },
    {'1': 'position_seconds', '3': 3, '4': 1, '5': 1, '10': 'positionSeconds'},
  ],
};

/// Descriptor for `StartPlaybackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startPlaybackRequestDescriptor = $convert.base64Decode(
    'ChRTdGFydFBsYXliYWNrUmVxdWVzdBIZCgh2aWRlb19pZBgBIAEoCVIHdmlkZW9JZBJSCgZzb3'
    'VyY2UYAiABKA4yHi50b2t1bHkudmlkZW8udjEuVHJhZmZpY1NvdXJjZUIaukgFggECEAGCtRgO'
    'U09VUkNFX0lOVkFMSURSBnNvdXJjZRIpChBwb3NpdGlvbl9zZWNvbmRzGAMgASgBUg9wb3NpdG'
    'lvblNlY29uZHM=');

@$core.Deprecated('Use startPlaybackResponseDescriptor instead')
const StartPlaybackResponse$json = {
  '1': 'StartPlaybackResponse',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
    {
      '1': 'resume_position_seconds',
      '3': 2,
      '4': 1,
      '5': 1,
      '10': 'resumePositionSeconds'
    },
    {'1': 'min_view_seconds', '3': 3, '4': 1, '5': 1, '10': 'minViewSeconds'},
    {
      '1': 'report_interval_seconds',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'reportIntervalSeconds'
    },
    {'1': 'view_count', '3': 5, '4': 1, '5': 3, '10': 'viewCount'},
  ],
};

/// Descriptor for `StartPlaybackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startPlaybackResponseDescriptor = $convert.base64Decode(
    'ChVTdGFydFBsYXliYWNrUmVzcG9uc2USHQoKc2Vzc2lvbl9pZBgBIAEoCVIJc2Vzc2lvbklkEj'
    'YKF3Jlc3VtZV9wb3NpdGlvbl9zZWNvbmRzGAIgASgBUhVyZXN1bWVQb3NpdGlvblNlY29uZHMS'
    'KAoQbWluX3ZpZXdfc2Vjb25kcxgDIAEoAVIObWluVmlld1NlY29uZHMSNgoXcmVwb3J0X2ludG'
    'VydmFsX3NlY29uZHMYBCABKAVSFXJlcG9ydEludGVydmFsU2Vjb25kcxIdCgp2aWV3X2NvdW50'
    'GAUgASgDUgl2aWV3Q291bnQ=');

@$core.Deprecated('Use reportPlaybackRequestDescriptor instead')
const ReportPlaybackRequest$json = {
  '1': 'ReportPlaybackRequest',
  '2': [
    {'1': 'session_id', '3': 1, '4': 1, '5': 9, '10': 'sessionId'},
    {'1': 'position_seconds', '3': 2, '4': 1, '5': 1, '10': 'positionSeconds'},
    {'1': 'playing', '3': 3, '4': 1, '5': 8, '10': 'playing'},
    {'1': 'ended', '3': 4, '4': 1, '5': 8, '10': 'ended'},
  ],
};

/// Descriptor for `ReportPlaybackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportPlaybackRequestDescriptor = $convert.base64Decode(
    'ChVSZXBvcnRQbGF5YmFja1JlcXVlc3QSHQoKc2Vzc2lvbl9pZBgBIAEoCVIJc2Vzc2lvbklkEi'
    'kKEHBvc2l0aW9uX3NlY29uZHMYAiABKAFSD3Bvc2l0aW9uU2Vjb25kcxIYCgdwbGF5aW5nGAMg'
    'ASgIUgdwbGF5aW5nEhQKBWVuZGVkGAQgASgIUgVlbmRlZA==');

@$core.Deprecated('Use reportPlaybackResponseDescriptor instead')
const ReportPlaybackResponse$json = {
  '1': 'ReportPlaybackResponse',
  '2': [
    {'1': 'view_counted', '3': 1, '4': 1, '5': 8, '10': 'viewCounted'},
    {'1': 'view_count', '3': 2, '4': 1, '5': 3, '10': 'viewCount'},
  ],
};

/// Descriptor for `ReportPlaybackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportPlaybackResponseDescriptor =
    $convert.base64Decode(
        'ChZSZXBvcnRQbGF5YmFja1Jlc3BvbnNlEiEKDHZpZXdfY291bnRlZBgBIAEoCFILdmlld0NvdW'
        '50ZWQSHQoKdmlld19jb3VudBgCIAEoA1IJdmlld0NvdW50');

@$core.Deprecated('Use watchHistoryItemDescriptor instead')
const WatchHistoryItem$json = {
  '1': 'WatchHistoryItem',
  '2': [
    {
      '1': 'video',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'video'
    },
    {
      '1': 'last_watched_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastWatchedAt'
    },
    {'1': 'watched_seconds', '3': 3, '4': 1, '5': 1, '10': 'watchedSeconds'},
  ],
};

/// Descriptor for `WatchHistoryItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchHistoryItemDescriptor = $convert.base64Decode(
    'ChBXYXRjaEhpc3RvcnlJdGVtEjMKBXZpZGVvGAEgASgLMh0udG9rdWx5LnZpZGVvLnYxLlZpZG'
    'VvU3VtbWFyeVIFdmlkZW8SQgoPbGFzdF93YXRjaGVkX2F0GAIgASgLMhouZ29vZ2xlLnByb3Rv'
    'YnVmLlRpbWVzdGFtcFINbGFzdFdhdGNoZWRBdBInCg93YXRjaGVkX3NlY29uZHMYAyABKAFSDn'
    'dhdGNoZWRTZWNvbmRz');

@$core.Deprecated('Use listWatchHistoryRequestDescriptor instead')
const ListWatchHistoryRequest$json = {
  '1': 'ListWatchHistoryRequest',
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

/// Descriptor for `ListWatchHistoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listWatchHistoryRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0V2F0Y2hIaXN0b3J5UmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi'
        '52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listWatchHistoryResponseDescriptor instead')
const ListWatchHistoryResponse$json = {
  '1': 'ListWatchHistoryResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.WatchHistoryItem',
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
    {'1': 'paused', '3': 3, '4': 1, '5': 8, '10': 'paused'},
  ],
};

/// Descriptor for `ListWatchHistoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listWatchHistoryResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0V2F0Y2hIaXN0b3J5UmVzcG9uc2USNwoFaXRlbXMYASADKAsyIS50b2t1bHkudmlkZW'
    '8udjEuV2F0Y2hIaXN0b3J5SXRlbVIFaXRlbXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21t'
    'b24udjEuUGFnZUluZm9SBHBhZ2USFgoGcGF1c2VkGAMgASgIUgZwYXVzZWQ=');

@$core.Deprecated('Use removeWatchHistoryItemRequestDescriptor instead')
const RemoveWatchHistoryItemRequest$json = {
  '1': 'RemoveWatchHistoryItemRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
  ],
};

/// Descriptor for `RemoveWatchHistoryItemRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeWatchHistoryItemRequestDescriptor =
    $convert.base64Decode(
        'Ch1SZW1vdmVXYXRjaEhpc3RvcnlJdGVtUmVxdWVzdBIZCgh2aWRlb19pZBgBIAEoCVIHdmlkZW'
        '9JZA==');

@$core.Deprecated('Use removeWatchHistoryItemResponseDescriptor instead')
const RemoveWatchHistoryItemResponse$json = {
  '1': 'RemoveWatchHistoryItemResponse',
};

/// Descriptor for `RemoveWatchHistoryItemResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeWatchHistoryItemResponseDescriptor =
    $convert.base64Decode('Ch5SZW1vdmVXYXRjaEhpc3RvcnlJdGVtUmVzcG9uc2U=');

@$core.Deprecated('Use clearWatchHistoryRequestDescriptor instead')
const ClearWatchHistoryRequest$json = {
  '1': 'ClearWatchHistoryRequest',
};

/// Descriptor for `ClearWatchHistoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearWatchHistoryRequestDescriptor =
    $convert.base64Decode('ChhDbGVhcldhdGNoSGlzdG9yeVJlcXVlc3Q=');

@$core.Deprecated('Use clearWatchHistoryResponseDescriptor instead')
const ClearWatchHistoryResponse$json = {
  '1': 'ClearWatchHistoryResponse',
};

/// Descriptor for `ClearWatchHistoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearWatchHistoryResponseDescriptor =
    $convert.base64Decode('ChlDbGVhcldhdGNoSGlzdG9yeVJlc3BvbnNl');

@$core.Deprecated('Use getWatchHistorySettingsRequestDescriptor instead')
const GetWatchHistorySettingsRequest$json = {
  '1': 'GetWatchHistorySettingsRequest',
};

/// Descriptor for `GetWatchHistorySettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getWatchHistorySettingsRequestDescriptor =
    $convert.base64Decode('Ch5HZXRXYXRjaEhpc3RvcnlTZXR0aW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use getWatchHistorySettingsResponseDescriptor instead')
const GetWatchHistorySettingsResponse$json = {
  '1': 'GetWatchHistorySettingsResponse',
  '2': [
    {'1': 'paused', '3': 1, '4': 1, '5': 8, '10': 'paused'},
  ],
};

/// Descriptor for `GetWatchHistorySettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getWatchHistorySettingsResponseDescriptor =
    $convert.base64Decode(
        'Ch9HZXRXYXRjaEhpc3RvcnlTZXR0aW5nc1Jlc3BvbnNlEhYKBnBhdXNlZBgBIAEoCFIGcGF1c2'
        'Vk');

@$core.Deprecated('Use setWatchHistoryPausedRequestDescriptor instead')
const SetWatchHistoryPausedRequest$json = {
  '1': 'SetWatchHistoryPausedRequest',
  '2': [
    {'1': 'paused', '3': 1, '4': 1, '5': 8, '10': 'paused'},
  ],
};

/// Descriptor for `SetWatchHistoryPausedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setWatchHistoryPausedRequestDescriptor =
    $convert.base64Decode(
        'ChxTZXRXYXRjaEhpc3RvcnlQYXVzZWRSZXF1ZXN0EhYKBnBhdXNlZBgBIAEoCFIGcGF1c2Vk');

@$core.Deprecated('Use setWatchHistoryPausedResponseDescriptor instead')
const SetWatchHistoryPausedResponse$json = {
  '1': 'SetWatchHistoryPausedResponse',
  '2': [
    {'1': 'paused', '3': 1, '4': 1, '5': 8, '10': 'paused'},
  ],
};

/// Descriptor for `SetWatchHistoryPausedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setWatchHistoryPausedResponseDescriptor =
    $convert.base64Decode(
        'Ch1TZXRXYXRjaEhpc3RvcnlQYXVzZWRSZXNwb25zZRIWCgZwYXVzZWQYASABKAhSBnBhdXNlZA'
        '==');

@$core.Deprecated('Use playlistDescriptor instead')
const Playlist$json = {
  '1': 'Playlist',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'short_id', '3': 2, '4': 1, '5': 9, '10': 'shortId'},
    {
      '1': 'kind',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.PlaylistKind',
      '10': 'kind'
    },
    {'1': 'title', '3': 4, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 5, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'visibility',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'item_count', '3': 7, '4': 1, '5': 5, '10': 'itemCount'},
    {
      '1': 'thumbnail',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'thumbnail'
    },
    {
      '1': 'owner',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'owner'
    },
    {
      '1': 'channel',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {'1': 'like_count', '3': 11, '4': 1, '5': 3, '10': 'likeCount'},
    {
      '1': 'created_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {'1': 'is_owner', '3': 14, '4': 1, '5': 8, '10': 'isOwner'},
    {'1': 'contains_video', '3': 15, '4': 1, '5': 8, '10': 'containsVideo'},
  ],
};

/// Descriptor for `Playlist`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List playlistDescriptor = $convert.base64Decode(
    'CghQbGF5bGlzdBIOCgJpZBgBIAEoCVICaWQSGQoIc2hvcnRfaWQYAiABKAlSB3Nob3J0SWQSMQ'
    'oEa2luZBgDIAEoDjIdLnRva3VseS52aWRlby52MS5QbGF5bGlzdEtpbmRSBGtpbmQSFAoFdGl0'
    'bGUYBCABKAlSBXRpdGxlEiAKC2Rlc2NyaXB0aW9uGAUgASgJUgtkZXNjcmlwdGlvbhI8Cgp2aX'
    'NpYmlsaXR5GAYgASgOMhwudG9rdWx5LmNvbW1vbi52MS5WaXNpYmlsaXR5Ugp2aXNpYmlsaXR5'
    'Eh0KCml0ZW1fY291bnQYByABKAVSCWl0ZW1Db3VudBI1Cgl0aHVtYm5haWwYCCABKAsyFy50b2'
    't1bHkuY29tbW9uLnYxLkltYWdlUgl0aHVtYm5haWwSMwoFb3duZXIYCSABKAsyHS50b2t1bHku'
    'Y29tbW9uLnYxLlVzZXJTdW1tYXJ5UgVvd25lchI6CgdjaGFubmVsGAogASgLMiAudG9rdWx5Lm'
    'NvbW1vbi52MS5DaGFubmVsU3VtbWFyeVIHY2hhbm5lbBIdCgpsaWtlX2NvdW50GAsgASgDUgls'
    'aWtlQ291bnQSOQoKY3JlYXRlZF9hdBgMIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbX'
    'BSCWNyZWF0ZWRBdBI5Cgp1cGRhdGVkX2F0GA0gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVz'
    'dGFtcFIJdXBkYXRlZEF0EhkKCGlzX293bmVyGA4gASgIUgdpc093bmVyEiUKDmNvbnRhaW5zX3'
    'ZpZGVvGA8gASgIUg1jb250YWluc1ZpZGVv');

@$core.Deprecated('Use createPlaylistRequestDescriptor instead')
const CreatePlaylistRequest$json = {
  '1': 'CreatePlaylistRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'visibility',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'channel_id', '3': 4, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'video_id', '3': 5, '4': 1, '5': 9, '10': 'videoId'},
  ],
};

/// Descriptor for `CreatePlaylistRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPlaylistRequestDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVQbGF5bGlzdFJlcXVlc3QSFAoFdGl0bGUYASABKAlSBXRpdGxlEiAKC2Rlc2NyaX'
    'B0aW9uGAIgASgJUgtkZXNjcmlwdGlvbhI8Cgp2aXNpYmlsaXR5GAMgASgOMhwudG9rdWx5LmNv'
    'bW1vbi52MS5WaXNpYmlsaXR5Ugp2aXNpYmlsaXR5Eh0KCmNoYW5uZWxfaWQYBCABKAlSCWNoYW'
    '5uZWxJZBIZCgh2aWRlb19pZBgFIAEoCVIHdmlkZW9JZA==');

@$core.Deprecated('Use createPlaylistResponseDescriptor instead')
const CreatePlaylistResponse$json = {
  '1': 'CreatePlaylistResponse',
  '2': [
    {
      '1': 'playlist',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Playlist',
      '10': 'playlist'
    },
  ],
};

/// Descriptor for `CreatePlaylistResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPlaylistResponseDescriptor =
    $convert.base64Decode(
        'ChZDcmVhdGVQbGF5bGlzdFJlc3BvbnNlEjUKCHBsYXlsaXN0GAEgASgLMhkudG9rdWx5LnZpZG'
        'VvLnYxLlBsYXlsaXN0UghwbGF5bGlzdA==');

@$core.Deprecated('Use updatePlaylistRequestDescriptor instead')
const UpdatePlaylistRequest$json = {
  '1': 'UpdatePlaylistRequest',
  '2': [
    {'1': 'playlist_id', '3': 1, '4': 1, '5': 9, '10': 'playlistId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'title', '17': true},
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
      '1': 'visibility',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '9': 2,
      '10': 'visibility',
      '17': true
    },
    {
      '1': 'channel_id',
      '3': 5,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'channelId',
      '17': true
    },
  ],
  '8': [
    {'1': '_title'},
    {'1': '_description'},
    {'1': '_visibility'},
    {'1': '_channel_id'},
  ],
};

/// Descriptor for `UpdatePlaylistRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePlaylistRequestDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVQbGF5bGlzdFJlcXVlc3QSHwoLcGxheWxpc3RfaWQYASABKAlSCnBsYXlsaXN0SW'
    'QSGQoFdGl0bGUYAiABKAlIAFIFdGl0bGWIAQESJQoLZGVzY3JpcHRpb24YAyABKAlIAVILZGVz'
    'Y3JpcHRpb26IAQESQQoKdmlzaWJpbGl0eRgEIAEoDjIcLnRva3VseS5jb21tb24udjEuVmlzaW'
    'JpbGl0eUgCUgp2aXNpYmlsaXR5iAEBEiIKCmNoYW5uZWxfaWQYBSABKAlIA1IJY2hhbm5lbElk'
    'iAEBQggKBl90aXRsZUIOCgxfZGVzY3JpcHRpb25CDQoLX3Zpc2liaWxpdHlCDQoLX2NoYW5uZW'
    'xfaWQ=');

@$core.Deprecated('Use updatePlaylistResponseDescriptor instead')
const UpdatePlaylistResponse$json = {
  '1': 'UpdatePlaylistResponse',
  '2': [
    {
      '1': 'playlist',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Playlist',
      '10': 'playlist'
    },
  ],
};

/// Descriptor for `UpdatePlaylistResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePlaylistResponseDescriptor =
    $convert.base64Decode(
        'ChZVcGRhdGVQbGF5bGlzdFJlc3BvbnNlEjUKCHBsYXlsaXN0GAEgASgLMhkudG9rdWx5LnZpZG'
        'VvLnYxLlBsYXlsaXN0UghwbGF5bGlzdA==');

@$core.Deprecated('Use deletePlaylistRequestDescriptor instead')
const DeletePlaylistRequest$json = {
  '1': 'DeletePlaylistRequest',
  '2': [
    {'1': 'playlist_id', '3': 1, '4': 1, '5': 9, '10': 'playlistId'},
  ],
};

/// Descriptor for `DeletePlaylistRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePlaylistRequestDescriptor = $convert.base64Decode(
    'ChVEZWxldGVQbGF5bGlzdFJlcXVlc3QSHwoLcGxheWxpc3RfaWQYASABKAlSCnBsYXlsaXN0SW'
    'Q=');

@$core.Deprecated('Use deletePlaylistResponseDescriptor instead')
const DeletePlaylistResponse$json = {
  '1': 'DeletePlaylistResponse',
};

/// Descriptor for `DeletePlaylistResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePlaylistResponseDescriptor =
    $convert.base64Decode('ChZEZWxldGVQbGF5bGlzdFJlc3BvbnNl');

@$core.Deprecated('Use getPlaylistRequestDescriptor instead')
const GetPlaylistRequest$json = {
  '1': 'GetPlaylistRequest',
  '2': [
    {'1': 'playlist_id', '3': 1, '4': 1, '5': 9, '10': 'playlistId'},
  ],
};

/// Descriptor for `GetPlaylistRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPlaylistRequestDescriptor = $convert.base64Decode(
    'ChJHZXRQbGF5bGlzdFJlcXVlc3QSHwoLcGxheWxpc3RfaWQYASABKAlSCnBsYXlsaXN0SWQ=');

@$core.Deprecated('Use getPlaylistResponseDescriptor instead')
const GetPlaylistResponse$json = {
  '1': 'GetPlaylistResponse',
  '2': [
    {
      '1': 'playlist',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Playlist',
      '10': 'playlist'
    },
  ],
};

/// Descriptor for `GetPlaylistResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPlaylistResponseDescriptor = $convert.base64Decode(
    'ChNHZXRQbGF5bGlzdFJlc3BvbnNlEjUKCHBsYXlsaXN0GAEgASgLMhkudG9rdWx5LnZpZGVvLn'
    'YxLlBsYXlsaXN0UghwbGF5bGlzdA==');

@$core.Deprecated('Use listMyPlaylistsRequestDescriptor instead')
const ListMyPlaylistsRequest$json = {
  '1': 'ListMyPlaylistsRequest',
  '2': [
    {'1': 'contains_video_id', '3': 1, '4': 1, '5': 9, '10': 'containsVideoId'},
  ],
};

/// Descriptor for `ListMyPlaylistsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyPlaylistsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0TXlQbGF5bGlzdHNSZXF1ZXN0EioKEWNvbnRhaW5zX3ZpZGVvX2lkGAEgASgJUg9jb2'
        '50YWluc1ZpZGVvSWQ=');

@$core.Deprecated('Use listMyPlaylistsResponseDescriptor instead')
const ListMyPlaylistsResponse$json = {
  '1': 'ListMyPlaylistsResponse',
  '2': [
    {
      '1': 'playlists',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Playlist',
      '10': 'playlists'
    },
  ],
};

/// Descriptor for `ListMyPlaylistsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyPlaylistsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0TXlQbGF5bGlzdHNSZXNwb25zZRI3CglwbGF5bGlzdHMYASADKAsyGS50b2t1bHkudm'
        'lkZW8udjEuUGxheWxpc3RSCXBsYXlsaXN0cw==');

@$core.Deprecated('Use listChannelPlaylistsRequestDescriptor instead')
const ListChannelPlaylistsRequest$json = {
  '1': 'ListChannelPlaylistsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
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

/// Descriptor for `ListChannelPlaylistsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelPlaylistsRequestDescriptor =
    $convert.base64Decode(
        'ChtMaXN0Q2hhbm5lbFBsYXlsaXN0c1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm'
        '5lbElkEjEKBHBhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listChannelPlaylistsResponseDescriptor instead')
const ListChannelPlaylistsResponse$json = {
  '1': 'ListChannelPlaylistsResponse',
  '2': [
    {
      '1': 'playlists',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.Playlist',
      '10': 'playlists'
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

/// Descriptor for `ListChannelPlaylistsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelPlaylistsResponseDescriptor =
    $convert.base64Decode(
        'ChxMaXN0Q2hhbm5lbFBsYXlsaXN0c1Jlc3BvbnNlEjcKCXBsYXlsaXN0cxgBIAMoCzIZLnRva3'
        'VseS52aWRlby52MS5QbGF5bGlzdFIJcGxheWxpc3RzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHku'
        'Y29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use playlistItemDescriptor instead')
const PlaylistItem$json = {
  '1': 'PlaylistItem',
  '2': [
    {
      '1': 'video',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'video'
    },
    {
      '1': 'added_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'addedAt'
    },
  ],
};

/// Descriptor for `PlaylistItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List playlistItemDescriptor = $convert.base64Decode(
    'CgxQbGF5bGlzdEl0ZW0SMwoFdmlkZW8YASABKAsyHS50b2t1bHkudmlkZW8udjEuVmlkZW9TdW'
    '1tYXJ5UgV2aWRlbxI1CghhZGRlZF9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSB2FkZGVkQXQ=');

@$core.Deprecated('Use listPlaylistItemsRequestDescriptor instead')
const ListPlaylistItemsRequest$json = {
  '1': 'ListPlaylistItemsRequest',
  '2': [
    {'1': 'playlist_id', '3': 1, '4': 1, '5': 9, '10': 'playlistId'},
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

/// Descriptor for `ListPlaylistItemsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPlaylistItemsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0UGxheWxpc3RJdGVtc1JlcXVlc3QSHwoLcGxheWxpc3RfaWQYASABKAlSCnBsYXlsaX'
    'N0SWQSMQoEcGFnZRgCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listPlaylistItemsResponseDescriptor instead')
const ListPlaylistItemsResponse$json = {
  '1': 'ListPlaylistItemsResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.PlaylistItem',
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

/// Descriptor for `ListPlaylistItemsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPlaylistItemsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0UGxheWxpc3RJdGVtc1Jlc3BvbnNlEjMKBWl0ZW1zGAEgAygLMh0udG9rdWx5LnZpZG'
    'VvLnYxLlBsYXlsaXN0SXRlbVIFaXRlbXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
    'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use addPlaylistItemRequestDescriptor instead')
const AddPlaylistItemRequest$json = {
  '1': 'AddPlaylistItemRequest',
  '2': [
    {'1': 'playlist_id', '3': 1, '4': 1, '5': 9, '10': 'playlistId'},
    {'1': 'video_id', '3': 2, '4': 1, '5': 9, '10': 'videoId'},
  ],
};

/// Descriptor for `AddPlaylistItemRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addPlaylistItemRequestDescriptor =
    $convert.base64Decode(
        'ChZBZGRQbGF5bGlzdEl0ZW1SZXF1ZXN0Eh8KC3BsYXlsaXN0X2lkGAEgASgJUgpwbGF5bGlzdE'
        'lkEhkKCHZpZGVvX2lkGAIgASgJUgd2aWRlb0lk');

@$core.Deprecated('Use addPlaylistItemResponseDescriptor instead')
const AddPlaylistItemResponse$json = {
  '1': 'AddPlaylistItemResponse',
  '2': [
    {
      '1': 'playlist',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Playlist',
      '10': 'playlist'
    },
  ],
};

/// Descriptor for `AddPlaylistItemResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addPlaylistItemResponseDescriptor =
    $convert.base64Decode(
        'ChdBZGRQbGF5bGlzdEl0ZW1SZXNwb25zZRI1CghwbGF5bGlzdBgBIAEoCzIZLnRva3VseS52aW'
        'Rlby52MS5QbGF5bGlzdFIIcGxheWxpc3Q=');

@$core.Deprecated('Use removePlaylistItemRequestDescriptor instead')
const RemovePlaylistItemRequest$json = {
  '1': 'RemovePlaylistItemRequest',
  '2': [
    {'1': 'playlist_id', '3': 1, '4': 1, '5': 9, '10': 'playlistId'},
    {'1': 'video_id', '3': 2, '4': 1, '5': 9, '10': 'videoId'},
  ],
};

/// Descriptor for `RemovePlaylistItemRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removePlaylistItemRequestDescriptor =
    $convert.base64Decode(
        'ChlSZW1vdmVQbGF5bGlzdEl0ZW1SZXF1ZXN0Eh8KC3BsYXlsaXN0X2lkGAEgASgJUgpwbGF5bG'
        'lzdElkEhkKCHZpZGVvX2lkGAIgASgJUgd2aWRlb0lk');

@$core.Deprecated('Use removePlaylistItemResponseDescriptor instead')
const RemovePlaylistItemResponse$json = {
  '1': 'RemovePlaylistItemResponse',
  '2': [
    {
      '1': 'playlist',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Playlist',
      '10': 'playlist'
    },
  ],
};

/// Descriptor for `RemovePlaylistItemResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removePlaylistItemResponseDescriptor =
    $convert.base64Decode(
        'ChpSZW1vdmVQbGF5bGlzdEl0ZW1SZXNwb25zZRI1CghwbGF5bGlzdBgBIAEoCzIZLnRva3VseS'
        '52aWRlby52MS5QbGF5bGlzdFIIcGxheWxpc3Q=');

@$core.Deprecated('Use movePlaylistItemRequestDescriptor instead')
const MovePlaylistItemRequest$json = {
  '1': 'MovePlaylistItemRequest',
  '2': [
    {'1': 'playlist_id', '3': 1, '4': 1, '5': 9, '10': 'playlistId'},
    {'1': 'video_id', '3': 2, '4': 1, '5': 9, '10': 'videoId'},
    {'1': 'after_video_id', '3': 3, '4': 1, '5': 9, '10': 'afterVideoId'},
  ],
};

/// Descriptor for `MovePlaylistItemRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List movePlaylistItemRequestDescriptor = $convert.base64Decode(
    'ChdNb3ZlUGxheWxpc3RJdGVtUmVxdWVzdBIfCgtwbGF5bGlzdF9pZBgBIAEoCVIKcGxheWxpc3'
    'RJZBIZCgh2aWRlb19pZBgCIAEoCVIHdmlkZW9JZBIkCg5hZnRlcl92aWRlb19pZBgDIAEoCVIM'
    'YWZ0ZXJWaWRlb0lk');

@$core.Deprecated('Use movePlaylistItemResponseDescriptor instead')
const MovePlaylistItemResponse$json = {
  '1': 'MovePlaylistItemResponse',
};

/// Descriptor for `MovePlaylistItemResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List movePlaylistItemResponseDescriptor =
    $convert.base64Decode('ChhNb3ZlUGxheWxpc3RJdGVtUmVzcG9uc2U=');

@$core.Deprecated('Use getHomeFeedRequestDescriptor instead')
const GetHomeFeedRequest$json = {
  '1': 'GetHomeFeedRequest',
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

/// Descriptor for `GetHomeFeedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHomeFeedRequestDescriptor = $convert.base64Decode(
    'ChJHZXRIb21lRmVlZFJlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udjEuUG'
    'FnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use getHomeFeedResponseDescriptor instead')
const GetHomeFeedResponse$json = {
  '1': 'GetHomeFeedResponse',
  '2': [
    {
      '1': 'videos',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'videos'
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

/// Descriptor for `GetHomeFeedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHomeFeedResponseDescriptor = $convert.base64Decode(
    'ChNHZXRIb21lRmVlZFJlc3BvbnNlEjUKBnZpZGVvcxgBIAMoCzIdLnRva3VseS52aWRlby52MS'
    '5WaWRlb1N1bW1hcnlSBnZpZGVvcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getSubscriptionsFeedRequestDescriptor instead')
const GetSubscriptionsFeedRequest$json = {
  '1': 'GetSubscriptionsFeedRequest',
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

/// Descriptor for `GetSubscriptionsFeedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSubscriptionsFeedRequestDescriptor =
    $convert.base64Decode(
        'ChtHZXRTdWJzY3JpcHRpb25zRmVlZFJlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb2'
        '1tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use getSubscriptionsFeedResponseDescriptor instead')
const GetSubscriptionsFeedResponse$json = {
  '1': 'GetSubscriptionsFeedResponse',
  '2': [
    {
      '1': 'videos',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'videos'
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

/// Descriptor for `GetSubscriptionsFeedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSubscriptionsFeedResponseDescriptor =
    $convert.base64Decode(
        'ChxHZXRTdWJzY3JpcHRpb25zRmVlZFJlc3BvbnNlEjUKBnZpZGVvcxgBIAMoCzIdLnRva3VseS'
        '52aWRlby52MS5WaWRlb1N1bW1hcnlSBnZpZGVvcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNv'
        'bW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listTrendingRequestDescriptor instead')
const ListTrendingRequest$json = {
  '1': 'ListTrendingRequest',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoCategory',
      '10': 'category'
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

/// Descriptor for `ListTrendingRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0VHJlbmRpbmdSZXF1ZXN0EjoKCGNhdGVnb3J5GAEgASgOMh4udG9rdWx5LnZpZGVvLn'
    'YxLlZpZGVvQ2F0ZWdvcnlSCGNhdGVnb3J5EjEKBHBhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9u'
    'LnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listTrendingResponseDescriptor instead')
const ListTrendingResponse$json = {
  '1': 'ListTrendingResponse',
  '2': [
    {
      '1': 'videos',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'videos'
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

/// Descriptor for `ListTrendingResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0VHJlbmRpbmdSZXNwb25zZRI1CgZ2aWRlb3MYASADKAsyHS50b2t1bHkudmlkZW8udj'
    'EuVmlkZW9TdW1tYXJ5UgZ2aWRlb3MSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEu'
    'UGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listRelatedVideosRequestDescriptor instead')
const ListRelatedVideosRequest$json = {
  '1': 'ListRelatedVideosRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListRelatedVideosRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRelatedVideosRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0UmVsYXRlZFZpZGVvc1JlcXVlc3QSGQoIdmlkZW9faWQYASABKAlSB3ZpZGVvSWQSFA'
        'oFbGltaXQYAiABKAVSBWxpbWl0');

@$core.Deprecated('Use listRelatedVideosResponseDescriptor instead')
const ListRelatedVideosResponse$json = {
  '1': 'ListRelatedVideosResponse',
  '2': [
    {
      '1': 'videos',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'videos'
    },
  ],
};

/// Descriptor for `ListRelatedVideosResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRelatedVideosResponseDescriptor =
    $convert.base64Decode(
        'ChlMaXN0UmVsYXRlZFZpZGVvc1Jlc3BvbnNlEjUKBnZpZGVvcxgBIAMoCzIdLnRva3VseS52aW'
        'Rlby52MS5WaWRlb1N1bW1hcnlSBnZpZGVvcw==');

@$core.Deprecated('Use markNotInterestedRequestDescriptor instead')
const MarkNotInterestedRequest$json = {
  '1': 'MarkNotInterestedRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'videoId'},
    {'1': 'channel_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'channelId'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `MarkNotInterestedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markNotInterestedRequestDescriptor =
    $convert.base64Decode(
        'ChhNYXJrTm90SW50ZXJlc3RlZFJlcXVlc3QSGwoIdmlkZW9faWQYASABKAlIAFIHdmlkZW9JZB'
        'IfCgpjaGFubmVsX2lkGAIgASgJSABSCWNoYW5uZWxJZEIICgZ0YXJnZXQ=');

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
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'videoId'},
    {'1': 'channel_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'channelId'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `UndoNotInterestedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List undoNotInterestedRequestDescriptor =
    $convert.base64Decode(
        'ChhVbmRvTm90SW50ZXJlc3RlZFJlcXVlc3QSGwoIdmlkZW9faWQYASABKAlIAFIHdmlkZW9JZB'
        'IfCgpjaGFubmVsX2lkGAIgASgJSABSCWNoYW5uZWxJZEIICgZ0YXJnZXQ=');

@$core.Deprecated('Use undoNotInterestedResponseDescriptor instead')
const UndoNotInterestedResponse$json = {
  '1': 'UndoNotInterestedResponse',
};

/// Descriptor for `UndoNotInterestedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List undoNotInterestedResponseDescriptor =
    $convert.base64Decode('ChlVbmRvTm90SW50ZXJlc3RlZFJlc3BvbnNl');

@$core.Deprecated('Use partyPlaybackDescriptor instead')
const PartyPlayback$json = {
  '1': 'PartyPlayback',
  '2': [
    {'1': 'playing', '3': 1, '4': 1, '5': 8, '10': 'playing'},
    {'1': 'position_seconds', '3': 2, '4': 1, '5': 1, '10': 'positionSeconds'},
    {'1': 'rate', '3': 3, '4': 1, '5': 1, '10': 'rate'},
    {
      '1': 'updated_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {'1': 'sequence', '3': 5, '4': 1, '5': 3, '10': 'sequence'},
    {
      '1': 'changed_by_member_id',
      '3': 6,
      '4': 1,
      '5': 9,
      '10': 'changedByMemberId'
    },
  ],
};

/// Descriptor for `PartyPlayback`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List partyPlaybackDescriptor = $convert.base64Decode(
    'Cg1QYXJ0eVBsYXliYWNrEhgKB3BsYXlpbmcYASABKAhSB3BsYXlpbmcSKQoQcG9zaXRpb25fc2'
    'Vjb25kcxgCIAEoAVIPcG9zaXRpb25TZWNvbmRzEhIKBHJhdGUYAyABKAFSBHJhdGUSOQoKdXBk'
    'YXRlZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXVwZGF0ZWRBdBIaCg'
    'hzZXF1ZW5jZRgFIAEoA1IIc2VxdWVuY2USLwoUY2hhbmdlZF9ieV9tZW1iZXJfaWQYBiABKAlS'
    'EWNoYW5nZWRCeU1lbWJlcklk');

@$core.Deprecated('Use partyMemberDescriptor instead')
const PartyMember$json = {
  '1': 'PartyMember',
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
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'role',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.PartyRole',
      '10': 'role'
    },
    {'1': 'is_guest', '3': 5, '4': 1, '5': 8, '10': 'isGuest'},
    {
      '1': 'joined_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
  ],
};

/// Descriptor for `PartyMember`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List partyMemberDescriptor = $convert.base64Decode(
    'CgtQYXJ0eU1lbWJlchIOCgJpZBgBIAEoCVICaWQSMQoEdXNlchgCIAEoCzIdLnRva3VseS5jb2'
    '1tb24udjEuVXNlclN1bW1hcnlSBHVzZXISEgoEbmFtZRgDIAEoCVIEbmFtZRIuCgRyb2xlGAQg'
    'ASgOMhoudG9rdWx5LnZpZGVvLnYxLlBhcnR5Um9sZVIEcm9sZRIZCghpc19ndWVzdBgFIAEoCF'
    'IHaXNHdWVzdBI3Cglqb2luZWRfYXQYBiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'Ughqb2luZWRBdA==');

@$core.Deprecated('Use partyMessageDescriptor instead')
const PartyMessage$json = {
  '1': 'PartyMessage',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'sender',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMember',
      '10': 'sender'
    },
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'stamp',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {
      '1': 'sent_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'sentAt'
    },
  ],
};

/// Descriptor for `PartyMessage`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List partyMessageDescriptor = $convert.base64Decode(
    'CgxQYXJ0eU1lc3NhZ2USDgoCaWQYASABKAlSAmlkEjQKBnNlbmRlchgCIAEoCzIcLnRva3VseS'
    '52aWRlby52MS5QYXJ0eU1lbWJlclIGc2VuZGVyEhIKBHRleHQYAyABKAlSBHRleHQSMAoFc3Rh'
    'bXAYBCABKAsyGi50b2t1bHkuY29tbW9uLnYxLlN0YW1wUmVmUgVzdGFtcBIzCgdzZW50X2F0GA'
    'UgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIGc2VudEF0');

@$core.Deprecated('Use partyDescriptor instead')
const Party$json = {
  '1': 'Party',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'code', '3': 2, '4': 1, '5': 9, '10': 'code'},
    {'1': 'invite_url', '3': 3, '4': 1, '5': 9, '10': 'inviteUrl'},
    {
      '1': 'video',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'video'
    },
    {'1': 'playlist_id', '3': 5, '4': 1, '5': 9, '10': 'playlistId'},
    {
      '1': 'playback',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyPlayback',
      '10': 'playback'
    },
    {'1': 'allow_guests', '3': 7, '4': 1, '5': 8, '10': 'allowGuests'},
    {'1': 'member_count', '3': 8, '4': 1, '5': 5, '10': 'memberCount'},
    {'1': 'max_members', '3': 9, '4': 1, '5': 5, '10': 'maxMembers'},
    {
      '1': 'created_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'ended_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
  ],
};

/// Descriptor for `Party`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List partyDescriptor = $convert.base64Decode(
    'CgVQYXJ0eRIOCgJpZBgBIAEoCVICaWQSEgoEY29kZRgCIAEoCVIEY29kZRIdCgppbnZpdGVfdX'
    'JsGAMgASgJUglpbnZpdGVVcmwSMwoFdmlkZW8YBCABKAsyHS50b2t1bHkudmlkZW8udjEuVmlk'
    'ZW9TdW1tYXJ5UgV2aWRlbxIfCgtwbGF5bGlzdF9pZBgFIAEoCVIKcGxheWxpc3RJZBI6CghwbG'
    'F5YmFjaxgGIAEoCzIeLnRva3VseS52aWRlby52MS5QYXJ0eVBsYXliYWNrUghwbGF5YmFjaxIh'
    'CgxhbGxvd19ndWVzdHMYByABKAhSC2FsbG93R3Vlc3RzEiEKDG1lbWJlcl9jb3VudBgIIAEoBV'
    'ILbWVtYmVyQ291bnQSHwoLbWF4X21lbWJlcnMYCSABKAVSCm1heE1lbWJlcnMSOQoKY3JlYXRl'
    'ZF9hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBI1Cghlbm'
    'RlZF9hdBgLIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSB2VuZGVkQXQ=');

@$core.Deprecated('Use createPartyRequestDescriptor instead')
const CreatePartyRequest$json = {
  '1': 'CreatePartyRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
    {'1': 'playlist_id', '3': 2, '4': 1, '5': 9, '10': 'playlistId'},
    {
      '1': 'allow_guests',
      '3': 3,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'allowGuests',
      '17': true
    },
    {'1': 'position_seconds', '3': 4, '4': 1, '5': 1, '10': 'positionSeconds'},
  ],
  '8': [
    {'1': '_allow_guests'},
  ],
};

/// Descriptor for `CreatePartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPartyRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVQYXJ0eVJlcXVlc3QSGQoIdmlkZW9faWQYASABKAlSB3ZpZGVvSWQSHwoLcGxheW'
    'xpc3RfaWQYAiABKAlSCnBsYXlsaXN0SWQSJgoMYWxsb3dfZ3Vlc3RzGAMgASgISABSC2FsbG93'
    'R3Vlc3RziAEBEikKEHBvc2l0aW9uX3NlY29uZHMYBCABKAFSD3Bvc2l0aW9uU2Vjb25kc0IPCg'
    '1fYWxsb3dfZ3Vlc3Rz');

@$core.Deprecated('Use partySessionDescriptor instead')
const PartySession$json = {
  '1': 'PartySession',
  '2': [
    {
      '1': 'party',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Party',
      '10': 'party'
    },
    {
      '1': 'self',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMember',
      '10': 'self'
    },
    {
      '1': 'members',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMember',
      '10': 'members'
    },
    {
      '1': 'recent_messages',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMessage',
      '10': 'recentMessages'
    },
    {'1': 'realtime_topic', '3': 5, '4': 1, '5': 9, '10': 'realtimeTopic'},
    {
      '1': 'server_time',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'serverTime'
    },
    {'1': 'guest_token', '3': 7, '4': 1, '5': 9, '10': 'guestToken'},
  ],
};

/// Descriptor for `PartySession`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List partySessionDescriptor = $convert.base64Decode(
    'CgxQYXJ0eVNlc3Npb24SLAoFcGFydHkYASABKAsyFi50b2t1bHkudmlkZW8udjEuUGFydHlSBX'
    'BhcnR5EjAKBHNlbGYYAiABKAsyHC50b2t1bHkudmlkZW8udjEuUGFydHlNZW1iZXJSBHNlbGYS'
    'NgoHbWVtYmVycxgDIAMoCzIcLnRva3VseS52aWRlby52MS5QYXJ0eU1lbWJlclIHbWVtYmVycx'
    'JGCg9yZWNlbnRfbWVzc2FnZXMYBCADKAsyHS50b2t1bHkudmlkZW8udjEuUGFydHlNZXNzYWdl'
    'Ug5yZWNlbnRNZXNzYWdlcxIlCg5yZWFsdGltZV90b3BpYxgFIAEoCVINcmVhbHRpbWVUb3BpYx'
    'I7CgtzZXJ2ZXJfdGltZRgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCnNlcnZl'
    'clRpbWUSHwoLZ3Vlc3RfdG9rZW4YByABKAlSCmd1ZXN0VG9rZW4=');

@$core.Deprecated('Use createPartyResponseDescriptor instead')
const CreatePartyResponse$json = {
  '1': 'CreatePartyResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `CreatePartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPartyResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVQYXJ0eVJlc3BvbnNlEjcKB3Nlc3Npb24YASABKAsyHS50b2t1bHkudmlkZW8udj'
    'EuUGFydHlTZXNzaW9uUgdzZXNzaW9u');

@$core.Deprecated('Use previewPartyRequestDescriptor instead')
const PreviewPartyRequest$json = {
  '1': 'PreviewPartyRequest',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
  ],
};

/// Descriptor for `PreviewPartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List previewPartyRequestDescriptor = $convert
    .base64Decode('ChNQcmV2aWV3UGFydHlSZXF1ZXN0EhIKBGNvZGUYASABKAlSBGNvZGU=');

@$core.Deprecated('Use previewPartyResponseDescriptor instead')
const PreviewPartyResponse$json = {
  '1': 'PreviewPartyResponse',
  '2': [
    {
      '1': 'party',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Party',
      '10': 'party'
    },
    {
      '1': 'host',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMember',
      '10': 'host'
    },
  ],
};

/// Descriptor for `PreviewPartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List previewPartyResponseDescriptor = $convert.base64Decode(
    'ChRQcmV2aWV3UGFydHlSZXNwb25zZRIsCgVwYXJ0eRgBIAEoCzIWLnRva3VseS52aWRlby52MS'
    '5QYXJ0eVIFcGFydHkSMAoEaG9zdBgCIAEoCzIcLnRva3VseS52aWRlby52MS5QYXJ0eU1lbWJl'
    'clIEaG9zdA==');

@$core.Deprecated('Use joinPartyRequestDescriptor instead')
const JoinPartyRequest$json = {
  '1': 'JoinPartyRequest',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
    {'1': 'guest_name', '3': 2, '4': 1, '5': 9, '10': 'guestName'},
    {'1': 'guest_token', '3': 3, '4': 1, '5': 9, '10': 'guestToken'},
  ],
};

/// Descriptor for `JoinPartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinPartyRequestDescriptor = $convert.base64Decode(
    'ChBKb2luUGFydHlSZXF1ZXN0EhIKBGNvZGUYASABKAlSBGNvZGUSHQoKZ3Vlc3RfbmFtZRgCIA'
    'EoCVIJZ3Vlc3ROYW1lEh8KC2d1ZXN0X3Rva2VuGAMgASgJUgpndWVzdFRva2Vu');

@$core.Deprecated('Use joinPartyResponseDescriptor instead')
const JoinPartyResponse$json = {
  '1': 'JoinPartyResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `JoinPartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinPartyResponseDescriptor = $convert.base64Decode(
    'ChFKb2luUGFydHlSZXNwb25zZRI3CgdzZXNzaW9uGAEgASgLMh0udG9rdWx5LnZpZGVvLnYxLl'
    'BhcnR5U2Vzc2lvblIHc2Vzc2lvbg==');

@$core.Deprecated('Use getPartyRequestDescriptor instead')
const GetPartyRequest$json = {
  '1': 'GetPartyRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'guest_token', '3': 2, '4': 1, '5': 9, '10': 'guestToken'},
  ],
};

/// Descriptor for `GetPartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPartyRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRQYXJ0eVJlcXVlc3QSGQoIcGFydHlfaWQYASABKAlSB3BhcnR5SWQSHwoLZ3Vlc3RfdG'
    '9rZW4YAiABKAlSCmd1ZXN0VG9rZW4=');

@$core.Deprecated('Use getPartyResponseDescriptor instead')
const GetPartyResponse$json = {
  '1': 'GetPartyResponse',
  '2': [
    {
      '1': 'session',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartySession',
      '10': 'session'
    },
  ],
};

/// Descriptor for `GetPartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPartyResponseDescriptor = $convert.base64Decode(
    'ChBHZXRQYXJ0eVJlc3BvbnNlEjcKB3Nlc3Npb24YASABKAsyHS50b2t1bHkudmlkZW8udjEuUG'
    'FydHlTZXNzaW9uUgdzZXNzaW9u');

@$core.Deprecated('Use heartbeatPartyRequestDescriptor instead')
const HeartbeatPartyRequest$json = {
  '1': 'HeartbeatPartyRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'guest_token', '3': 2, '4': 1, '5': 9, '10': 'guestToken'},
  ],
};

/// Descriptor for `HeartbeatPartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List heartbeatPartyRequestDescriptor = $convert.base64Decode(
    'ChVIZWFydGJlYXRQYXJ0eVJlcXVlc3QSGQoIcGFydHlfaWQYASABKAlSB3BhcnR5SWQSHwoLZ3'
    'Vlc3RfdG9rZW4YAiABKAlSCmd1ZXN0VG9rZW4=');

@$core.Deprecated('Use heartbeatPartyResponseDescriptor instead')
const HeartbeatPartyResponse$json = {
  '1': 'HeartbeatPartyResponse',
  '2': [
    {
      '1': 'playback',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyPlayback',
      '10': 'playback'
    },
    {
      '1': 'server_time',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'serverTime'
    },
    {'1': 'member_count', '3': 3, '4': 1, '5': 5, '10': 'memberCount'},
  ],
};

/// Descriptor for `HeartbeatPartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List heartbeatPartyResponseDescriptor = $convert.base64Decode(
    'ChZIZWFydGJlYXRQYXJ0eVJlc3BvbnNlEjoKCHBsYXliYWNrGAEgASgLMh4udG9rdWx5LnZpZG'
    'VvLnYxLlBhcnR5UGxheWJhY2tSCHBsYXliYWNrEjsKC3NlcnZlcl90aW1lGAIgASgLMhouZ29v'
    'Z2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKc2VydmVyVGltZRIhCgxtZW1iZXJfY291bnQYAyABKA'
    'VSC21lbWJlckNvdW50');

@$core.Deprecated('Use leavePartyRequestDescriptor instead')
const LeavePartyRequest$json = {
  '1': 'LeavePartyRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'guest_token', '3': 2, '4': 1, '5': 9, '10': 'guestToken'},
  ],
};

/// Descriptor for `LeavePartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leavePartyRequestDescriptor = $convert.base64Decode(
    'ChFMZWF2ZVBhcnR5UmVxdWVzdBIZCghwYXJ0eV9pZBgBIAEoCVIHcGFydHlJZBIfCgtndWVzdF'
    '90b2tlbhgCIAEoCVIKZ3Vlc3RUb2tlbg==');

@$core.Deprecated('Use leavePartyResponseDescriptor instead')
const LeavePartyResponse$json = {
  '1': 'LeavePartyResponse',
};

/// Descriptor for `LeavePartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leavePartyResponseDescriptor =
    $convert.base64Decode('ChJMZWF2ZVBhcnR5UmVzcG9uc2U=');

@$core.Deprecated('Use setPartyPlaybackRequestDescriptor instead')
const SetPartyPlaybackRequest$json = {
  '1': 'SetPartyPlaybackRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'playing', '3': 2, '4': 1, '5': 8, '10': 'playing'},
    {'1': 'position_seconds', '3': 3, '4': 1, '5': 1, '10': 'positionSeconds'},
    {'1': 'rate', '3': 4, '4': 1, '5': 1, '10': 'rate'},
  ],
};

/// Descriptor for `SetPartyPlaybackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPartyPlaybackRequestDescriptor = $convert.base64Decode(
    'ChdTZXRQYXJ0eVBsYXliYWNrUmVxdWVzdBIZCghwYXJ0eV9pZBgBIAEoCVIHcGFydHlJZBIYCg'
    'dwbGF5aW5nGAIgASgIUgdwbGF5aW5nEikKEHBvc2l0aW9uX3NlY29uZHMYAyABKAFSD3Bvc2l0'
    'aW9uU2Vjb25kcxISCgRyYXRlGAQgASgBUgRyYXRl');

@$core.Deprecated('Use setPartyPlaybackResponseDescriptor instead')
const SetPartyPlaybackResponse$json = {
  '1': 'SetPartyPlaybackResponse',
  '2': [
    {
      '1': 'playback',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyPlayback',
      '10': 'playback'
    },
    {
      '1': 'server_time',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'serverTime'
    },
  ],
};

/// Descriptor for `SetPartyPlaybackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPartyPlaybackResponseDescriptor = $convert.base64Decode(
    'ChhTZXRQYXJ0eVBsYXliYWNrUmVzcG9uc2USOgoIcGxheWJhY2sYASABKAsyHi50b2t1bHkudm'
    'lkZW8udjEuUGFydHlQbGF5YmFja1IIcGxheWJhY2sSOwoLc2VydmVyX3RpbWUYAiABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpzZXJ2ZXJUaW1l');

@$core.Deprecated('Use setPartyVideoRequestDescriptor instead')
const SetPartyVideoRequest$json = {
  '1': 'SetPartyVideoRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'video_id', '3': 2, '4': 1, '5': 9, '10': 'videoId'},
    {
      '1': 'playlist_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'playlistId',
      '17': true
    },
  ],
  '8': [
    {'1': '_playlist_id'},
  ],
};

/// Descriptor for `SetPartyVideoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPartyVideoRequestDescriptor = $convert.base64Decode(
    'ChRTZXRQYXJ0eVZpZGVvUmVxdWVzdBIZCghwYXJ0eV9pZBgBIAEoCVIHcGFydHlJZBIZCgh2aW'
    'Rlb19pZBgCIAEoCVIHdmlkZW9JZBIkCgtwbGF5bGlzdF9pZBgDIAEoCUgAUgpwbGF5bGlzdElk'
    'iAEBQg4KDF9wbGF5bGlzdF9pZA==');

@$core.Deprecated('Use setPartyVideoResponseDescriptor instead')
const SetPartyVideoResponse$json = {
  '1': 'SetPartyVideoResponse',
  '2': [
    {
      '1': 'party',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Party',
      '10': 'party'
    },
  ],
};

/// Descriptor for `SetPartyVideoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPartyVideoResponseDescriptor = $convert.base64Decode(
    'ChVTZXRQYXJ0eVZpZGVvUmVzcG9uc2USLAoFcGFydHkYASABKAsyFi50b2t1bHkudmlkZW8udj'
    'EuUGFydHlSBXBhcnR5');

@$core.Deprecated('Use setPartyMemberRoleRequestDescriptor instead')
const SetPartyMemberRoleRequest$json = {
  '1': 'SetPartyMemberRoleRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'member_id', '3': 2, '4': 1, '5': 9, '10': 'memberId'},
    {
      '1': 'role',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.PartyRole',
      '10': 'role'
    },
  ],
};

/// Descriptor for `SetPartyMemberRoleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPartyMemberRoleRequestDescriptor = $convert.base64Decode(
    'ChlTZXRQYXJ0eU1lbWJlclJvbGVSZXF1ZXN0EhkKCHBhcnR5X2lkGAEgASgJUgdwYXJ0eUlkEh'
    'sKCW1lbWJlcl9pZBgCIAEoCVIIbWVtYmVySWQSLgoEcm9sZRgDIAEoDjIaLnRva3VseS52aWRl'
    'by52MS5QYXJ0eVJvbGVSBHJvbGU=');

@$core.Deprecated('Use setPartyMemberRoleResponseDescriptor instead')
const SetPartyMemberRoleResponse$json = {
  '1': 'SetPartyMemberRoleResponse',
  '2': [
    {
      '1': 'members',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMember',
      '10': 'members'
    },
  ],
};

/// Descriptor for `SetPartyMemberRoleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPartyMemberRoleResponseDescriptor =
    $convert.base64Decode(
        'ChpTZXRQYXJ0eU1lbWJlclJvbGVSZXNwb25zZRI2CgdtZW1iZXJzGAEgAygLMhwudG9rdWx5Ln'
        'ZpZGVvLnYxLlBhcnR5TWVtYmVyUgdtZW1iZXJz');

@$core.Deprecated('Use removePartyMemberRequestDescriptor instead')
const RemovePartyMemberRequest$json = {
  '1': 'RemovePartyMemberRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'member_id', '3': 2, '4': 1, '5': 9, '10': 'memberId'},
  ],
};

/// Descriptor for `RemovePartyMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removePartyMemberRequestDescriptor =
    $convert.base64Decode(
        'ChhSZW1vdmVQYXJ0eU1lbWJlclJlcXVlc3QSGQoIcGFydHlfaWQYASABKAlSB3BhcnR5SWQSGw'
        'oJbWVtYmVyX2lkGAIgASgJUghtZW1iZXJJZA==');

@$core.Deprecated('Use removePartyMemberResponseDescriptor instead')
const RemovePartyMemberResponse$json = {
  '1': 'RemovePartyMemberResponse',
};

/// Descriptor for `RemovePartyMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removePartyMemberResponseDescriptor =
    $convert.base64Decode('ChlSZW1vdmVQYXJ0eU1lbWJlclJlc3BvbnNl');

@$core.Deprecated('Use updatePartyRequestDescriptor instead')
const UpdatePartyRequest$json = {
  '1': 'UpdatePartyRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {
      '1': 'allow_guests',
      '3': 2,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'allowGuests',
      '17': true
    },
  ],
  '8': [
    {'1': '_allow_guests'},
  ],
};

/// Descriptor for `UpdatePartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePartyRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVQYXJ0eVJlcXVlc3QSGQoIcGFydHlfaWQYASABKAlSB3BhcnR5SWQSJgoMYWxsb3'
    'dfZ3Vlc3RzGAIgASgISABSC2FsbG93R3Vlc3RziAEBQg8KDV9hbGxvd19ndWVzdHM=');

@$core.Deprecated('Use updatePartyResponseDescriptor instead')
const UpdatePartyResponse$json = {
  '1': 'UpdatePartyResponse',
  '2': [
    {
      '1': 'party',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Party',
      '10': 'party'
    },
  ],
};

/// Descriptor for `UpdatePartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePartyResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVQYXJ0eVJlc3BvbnNlEiwKBXBhcnR5GAEgASgLMhYudG9rdWx5LnZpZGVvLnYxLl'
    'BhcnR5UgVwYXJ0eQ==');

@$core.Deprecated('Use sendPartyMessageRequestDescriptor instead')
const SendPartyMessageRequest$json = {
  '1': 'SendPartyMessageRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'guest_token', '3': 2, '4': 1, '5': 9, '10': 'guestToken'},
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {'1': 'stamp_id', '3': 4, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `SendPartyMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendPartyMessageRequestDescriptor = $convert.base64Decode(
    'ChdTZW5kUGFydHlNZXNzYWdlUmVxdWVzdBIZCghwYXJ0eV9pZBgBIAEoCVIHcGFydHlJZBIfCg'
    'tndWVzdF90b2tlbhgCIAEoCVIKZ3Vlc3RUb2tlbhISCgR0ZXh0GAMgASgJUgR0ZXh0EhkKCHN0'
    'YW1wX2lkGAQgASgJUgdzdGFtcElk');

@$core.Deprecated('Use sendPartyMessageResponseDescriptor instead')
const SendPartyMessageResponse$json = {
  '1': 'SendPartyMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMessage',
      '10': 'message'
    },
  ],
};

/// Descriptor for `SendPartyMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendPartyMessageResponseDescriptor =
    $convert.base64Decode(
        'ChhTZW5kUGFydHlNZXNzYWdlUmVzcG9uc2USNwoHbWVzc2FnZRgBIAEoCzIdLnRva3VseS52aW'
        'Rlby52MS5QYXJ0eU1lc3NhZ2VSB21lc3NhZ2U=');

@$core.Deprecated('Use inviteToPartyRequestDescriptor instead')
const InviteToPartyRequest$json = {
  '1': 'InviteToPartyRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `InviteToPartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToPartyRequestDescriptor = $convert.base64Decode(
    'ChRJbnZpdGVUb1BhcnR5UmVxdWVzdBIZCghwYXJ0eV9pZBgBIAEoCVIHcGFydHlJZBI3Cgh1c2'
    'VyX2lkcxgCIAMoCUIcukgFkgECEBSCtRgQVE9PX01BTllfSU5WSVRFU1IHdXNlcklkcw==');

@$core.Deprecated('Use inviteToPartyResponseDescriptor instead')
const InviteToPartyResponse$json = {
  '1': 'InviteToPartyResponse',
};

/// Descriptor for `InviteToPartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToPartyResponseDescriptor =
    $convert.base64Decode('ChVJbnZpdGVUb1BhcnR5UmVzcG9uc2U=');

@$core.Deprecated('Use endPartyRequestDescriptor instead')
const EndPartyRequest$json = {
  '1': 'EndPartyRequest',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
  ],
};

/// Descriptor for `EndPartyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endPartyRequestDescriptor = $convert.base64Decode(
    'Cg9FbmRQYXJ0eVJlcXVlc3QSGQoIcGFydHlfaWQYASABKAlSB3BhcnR5SWQ=');

@$core.Deprecated('Use endPartyResponseDescriptor instead')
const EndPartyResponse$json = {
  '1': 'EndPartyResponse',
};

/// Descriptor for `EndPartyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endPartyResponseDescriptor =
    $convert.base64Decode('ChBFbmRQYXJ0eVJlc3BvbnNl');

@$core.Deprecated('Use dateRangeDescriptor instead')
const DateRange$json = {
  '1': 'DateRange',
  '2': [
    {'1': 'start_date', '3': 1, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 2, '4': 1, '5': 9, '10': 'endDate'},
    {'1': 'time_zone', '3': 3, '4': 1, '5': 9, '10': 'timeZone'},
  ],
};

/// Descriptor for `DateRange`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dateRangeDescriptor = $convert.base64Decode(
    'CglEYXRlUmFuZ2USHQoKc3RhcnRfZGF0ZRgBIAEoCVIJc3RhcnREYXRlEhkKCGVuZF9kYXRlGA'
    'IgASgJUgdlbmREYXRlEhsKCXRpbWVfem9uZRgDIAEoCVIIdGltZVpvbmU=');

@$core.Deprecated('Use analyticsTotalsDescriptor instead')
const AnalyticsTotals$json = {
  '1': 'AnalyticsTotals',
  '2': [
    {'1': 'views', '3': 1, '4': 1, '5': 3, '10': 'views'},
    {'1': 'unique_viewers', '3': 2, '4': 1, '5': 3, '10': 'uniqueViewers'},
    {
      '1': 'watch_time_seconds',
      '3': 3,
      '4': 1,
      '5': 1,
      '10': 'watchTimeSeconds'
    },
    {
      '1': 'average_view_duration_seconds',
      '3': 4,
      '4': 1,
      '5': 1,
      '10': 'averageViewDurationSeconds'
    },
    {
      '1': 'subscribers_gained',
      '3': 5,
      '4': 1,
      '5': 3,
      '10': 'subscribersGained'
    },
    {'1': 'subscribers_lost', '3': 6, '4': 1, '5': 3, '10': 'subscribersLost'},
    {'1': 'likes', '3': 7, '4': 1, '5': 3, '10': 'likes'},
    {'1': 'dislikes', '3': 8, '4': 1, '5': 3, '10': 'dislikes'},
  ],
};

/// Descriptor for `AnalyticsTotals`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List analyticsTotalsDescriptor = $convert.base64Decode(
    'Cg9BbmFseXRpY3NUb3RhbHMSFAoFdmlld3MYASABKANSBXZpZXdzEiUKDnVuaXF1ZV92aWV3ZX'
    'JzGAIgASgDUg11bmlxdWVWaWV3ZXJzEiwKEndhdGNoX3RpbWVfc2Vjb25kcxgDIAEoAVIQd2F0'
    'Y2hUaW1lU2Vjb25kcxJBCh1hdmVyYWdlX3ZpZXdfZHVyYXRpb25fc2Vjb25kcxgEIAEoAVIaYX'
    'ZlcmFnZVZpZXdEdXJhdGlvblNlY29uZHMSLQoSc3Vic2NyaWJlcnNfZ2FpbmVkGAUgASgDUhFz'
    'dWJzY3JpYmVyc0dhaW5lZBIpChBzdWJzY3JpYmVyc19sb3N0GAYgASgDUg9zdWJzY3JpYmVyc0'
    'xvc3QSFAoFbGlrZXMYByABKANSBWxpa2VzEhoKCGRpc2xpa2VzGAggASgDUghkaXNsaWtlcw==');

@$core.Deprecated('Use dailyAnalyticsDescriptor instead')
const DailyAnalytics$json = {
  '1': 'DailyAnalytics',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'views', '3': 2, '4': 1, '5': 3, '10': 'views'},
    {'1': 'unique_viewers', '3': 3, '4': 1, '5': 3, '10': 'uniqueViewers'},
    {
      '1': 'watch_time_seconds',
      '3': 4,
      '4': 1,
      '5': 1,
      '10': 'watchTimeSeconds'
    },
    {
      '1': 'subscribers_gained',
      '3': 5,
      '4': 1,
      '5': 3,
      '10': 'subscribersGained'
    },
    {'1': 'subscribers_lost', '3': 6, '4': 1, '5': 3, '10': 'subscribersLost'},
  ],
};

/// Descriptor for `DailyAnalytics`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dailyAnalyticsDescriptor = $convert.base64Decode(
    'Cg5EYWlseUFuYWx5dGljcxISCgRkYXRlGAEgASgJUgRkYXRlEhQKBXZpZXdzGAIgASgDUgV2aW'
    'V3cxIlCg51bmlxdWVfdmlld2VycxgDIAEoA1INdW5pcXVlVmlld2VycxIsChJ3YXRjaF90aW1l'
    'X3NlY29uZHMYBCABKAFSEHdhdGNoVGltZVNlY29uZHMSLQoSc3Vic2NyaWJlcnNfZ2FpbmVkGA'
    'UgASgDUhFzdWJzY3JpYmVyc0dhaW5lZBIpChBzdWJzY3JpYmVyc19sb3N0GAYgASgDUg9zdWJz'
    'Y3JpYmVyc0xvc3Q=');

@$core.Deprecated('Use trafficSourceStatsDescriptor instead')
const TrafficSourceStats$json = {
  '1': 'TrafficSourceStats',
  '2': [
    {
      '1': 'source',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.TrafficSource',
      '10': 'source'
    },
    {'1': 'views', '3': 2, '4': 1, '5': 3, '10': 'views'},
    {
      '1': 'watch_time_seconds',
      '3': 3,
      '4': 1,
      '5': 1,
      '10': 'watchTimeSeconds'
    },
  ],
};

/// Descriptor for `TrafficSourceStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List trafficSourceStatsDescriptor = $convert.base64Decode(
    'ChJUcmFmZmljU291cmNlU3RhdHMSNgoGc291cmNlGAEgASgOMh4udG9rdWx5LnZpZGVvLnYxLl'
    'RyYWZmaWNTb3VyY2VSBnNvdXJjZRIUCgV2aWV3cxgCIAEoA1IFdmlld3MSLAoSd2F0Y2hfdGlt'
    'ZV9zZWNvbmRzGAMgASgBUhB3YXRjaFRpbWVTZWNvbmRz');

@$core.Deprecated('Use videoStatsDescriptor instead')
const VideoStats$json = {
  '1': 'VideoStats',
  '2': [
    {
      '1': 'video',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '10': 'video'
    },
    {'1': 'views', '3': 2, '4': 1, '5': 3, '10': 'views'},
    {
      '1': 'watch_time_seconds',
      '3': 3,
      '4': 1,
      '5': 1,
      '10': 'watchTimeSeconds'
    },
  ],
};

/// Descriptor for `VideoStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List videoStatsDescriptor = $convert.base64Decode(
    'CgpWaWRlb1N0YXRzEjMKBXZpZGVvGAEgASgLMh0udG9rdWx5LnZpZGVvLnYxLlZpZGVvU3VtbW'
    'FyeVIFdmlkZW8SFAoFdmlld3MYAiABKANSBXZpZXdzEiwKEndhdGNoX3RpbWVfc2Vjb25kcxgD'
    'IAEoAVIQd2F0Y2hUaW1lU2Vjb25kcw==');

@$core.Deprecated('Use getChannelAnalyticsRequestDescriptor instead')
const GetChannelAnalyticsRequest$json = {
  '1': 'GetChannelAnalyticsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'range',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.DateRange',
      '10': 'range'
    },
  ],
};

/// Descriptor for `GetChannelAnalyticsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelAnalyticsRequestDescriptor =
    $convert.base64Decode(
        'ChpHZXRDaGFubmVsQW5hbHl0aWNzUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubm'
        'VsSWQSMAoFcmFuZ2UYAiABKAsyGi50b2t1bHkudmlkZW8udjEuRGF0ZVJhbmdlUgVyYW5nZQ==');

@$core.Deprecated('Use getChannelAnalyticsResponseDescriptor instead')
const GetChannelAnalyticsResponse$json = {
  '1': 'GetChannelAnalyticsResponse',
  '2': [
    {
      '1': 'totals',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.AnalyticsTotals',
      '10': 'totals'
    },
    {
      '1': 'daily',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.DailyAnalytics',
      '10': 'daily'
    },
    {
      '1': 'traffic_sources',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.TrafficSourceStats',
      '10': 'trafficSources'
    },
    {
      '1': 'top_videos',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoStats',
      '10': 'topVideos'
    },
    {'1': 'subscriber_count', '3': 5, '4': 1, '5': 3, '10': 'subscriberCount'},
  ],
};

/// Descriptor for `GetChannelAnalyticsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelAnalyticsResponseDescriptor = $convert.base64Decode(
    'ChtHZXRDaGFubmVsQW5hbHl0aWNzUmVzcG9uc2USOAoGdG90YWxzGAEgASgLMiAudG9rdWx5Ln'
    'ZpZGVvLnYxLkFuYWx5dGljc1RvdGFsc1IGdG90YWxzEjUKBWRhaWx5GAIgAygLMh8udG9rdWx5'
    'LnZpZGVvLnYxLkRhaWx5QW5hbHl0aWNzUgVkYWlseRJMCg90cmFmZmljX3NvdXJjZXMYAyADKA'
    'syIy50b2t1bHkudmlkZW8udjEuVHJhZmZpY1NvdXJjZVN0YXRzUg50cmFmZmljU291cmNlcxI6'
    'Cgp0b3BfdmlkZW9zGAQgAygLMhsudG9rdWx5LnZpZGVvLnYxLlZpZGVvU3RhdHNSCXRvcFZpZG'
    'VvcxIpChBzdWJzY3JpYmVyX2NvdW50GAUgASgDUg9zdWJzY3JpYmVyQ291bnQ=');

@$core.Deprecated('Use getVideoAnalyticsRequestDescriptor instead')
const GetVideoAnalyticsRequest$json = {
  '1': 'GetVideoAnalyticsRequest',
  '2': [
    {'1': 'video_id', '3': 1, '4': 1, '5': 9, '10': 'videoId'},
    {
      '1': 'range',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.DateRange',
      '10': 'range'
    },
  ],
};

/// Descriptor for `GetVideoAnalyticsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getVideoAnalyticsRequestDescriptor =
    $convert.base64Decode(
        'ChhHZXRWaWRlb0FuYWx5dGljc1JlcXVlc3QSGQoIdmlkZW9faWQYASABKAlSB3ZpZGVvSWQSMA'
        'oFcmFuZ2UYAiABKAsyGi50b2t1bHkudmlkZW8udjEuRGF0ZVJhbmdlUgVyYW5nZQ==');

@$core.Deprecated('Use getVideoAnalyticsResponseDescriptor instead')
const GetVideoAnalyticsResponse$json = {
  '1': 'GetVideoAnalyticsResponse',
  '2': [
    {
      '1': 'totals',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.AnalyticsTotals',
      '10': 'totals'
    },
    {
      '1': 'daily',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.DailyAnalytics',
      '10': 'daily'
    },
    {
      '1': 'traffic_sources',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.TrafficSourceStats',
      '10': 'trafficSources'
    },
    {'1': 'retention', '3': 4, '4': 3, '5': 1, '10': 'retention'},
  ],
};

/// Descriptor for `GetVideoAnalyticsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getVideoAnalyticsResponseDescriptor = $convert.base64Decode(
    'ChlHZXRWaWRlb0FuYWx5dGljc1Jlc3BvbnNlEjgKBnRvdGFscxgBIAEoCzIgLnRva3VseS52aW'
    'Rlby52MS5BbmFseXRpY3NUb3RhbHNSBnRvdGFscxI1CgVkYWlseRgCIAMoCzIfLnRva3VseS52'
    'aWRlby52MS5EYWlseUFuYWx5dGljc1IFZGFpbHkSTAoPdHJhZmZpY19zb3VyY2VzGAMgAygLMi'
    'MudG9rdWx5LnZpZGVvLnYxLlRyYWZmaWNTb3VyY2VTdGF0c1IOdHJhZmZpY1NvdXJjZXMSHAoJ'
    'cmV0ZW50aW9uGAQgAygBUglyZXRlbnRpb24=');

@$core.Deprecated('Use getRealtimeAnalyticsRequestDescriptor instead')
const GetRealtimeAnalyticsRequest$json = {
  '1': 'GetRealtimeAnalyticsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'channelId'},
    {'1': 'video_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'videoId'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `GetRealtimeAnalyticsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRealtimeAnalyticsRequestDescriptor =
    $convert.base64Decode(
        'ChtHZXRSZWFsdGltZUFuYWx5dGljc1JlcXVlc3QSHwoKY2hhbm5lbF9pZBgBIAEoCUgAUgljaG'
        'FubmVsSWQSGwoIdmlkZW9faWQYAiABKAlIAFIHdmlkZW9JZEIICgZ0YXJnZXQ=');

@$core.Deprecated('Use getRealtimeAnalyticsResponseDescriptor instead')
const GetRealtimeAnalyticsResponse$json = {
  '1': 'GetRealtimeAnalyticsResponse',
  '2': [
    {'1': 'views_per_hour', '3': 1, '4': 3, '5': 3, '10': 'viewsPerHour'},
    {'1': 'views_per_minute', '3': 2, '4': 3, '5': 3, '10': 'viewsPerMinute'},
    {
      '1': 'views_last_48_hours',
      '3': 3,
      '4': 1,
      '5': 3,
      '10': 'viewsLast48Hours'
    },
    {
      '1': 'views_last_60_minutes',
      '3': 4,
      '4': 1,
      '5': 3,
      '10': 'viewsLast60Minutes'
    },
    {
      '1': 'top_videos',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.video.v1.VideoStats',
      '10': 'topVideos'
    },
  ],
};

/// Descriptor for `GetRealtimeAnalyticsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRealtimeAnalyticsResponseDescriptor = $convert.base64Decode(
    'ChxHZXRSZWFsdGltZUFuYWx5dGljc1Jlc3BvbnNlEiQKDnZpZXdzX3Blcl9ob3VyGAEgAygDUg'
    'x2aWV3c1BlckhvdXISKAoQdmlld3NfcGVyX21pbnV0ZRgCIAMoA1IOdmlld3NQZXJNaW51dGUS'
    'LQoTdmlld3NfbGFzdF80OF9ob3VycxgDIAEoA1IQdmlld3NMYXN0NDhIb3VycxIxChV2aWV3c1'
    '9sYXN0XzYwX21pbnV0ZXMYBCABKANSEnZpZXdzTGFzdDYwTWludXRlcxI6Cgp0b3BfdmlkZW9z'
    'GAUgAygLMhsudG9rdWx5LnZpZGVvLnYxLlZpZGVvU3RhdHNSCXRvcFZpZGVvcw==');

@$core.Deprecated('Use videoEventDescriptor instead')
const VideoEvent$json = {
  '1': 'VideoEvent',
  '2': [
    {
      '1': 'video_updated',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.VideoSummary',
      '9': 0,
      '10': 'videoUpdated'
    },
    {
      '1': 'party_playback',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyPlayback',
      '9': 0,
      '10': 'partyPlayback'
    },
    {
      '1': 'party_member_joined',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMember',
      '9': 0,
      '10': 'partyMemberJoined'
    },
    {
      '1': 'party_member_left',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMemberLeft',
      '9': 0,
      '10': 'partyMemberLeft'
    },
    {
      '1': 'party_member_updated',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMember',
      '9': 0,
      '10': 'partyMemberUpdated'
    },
    {
      '1': 'party_message',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyMessage',
      '9': 0,
      '10': 'partyMessage'
    },
    {
      '1': 'party_updated',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.Party',
      '9': 0,
      '10': 'partyUpdated'
    },
    {
      '1': 'party_ended',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.video.v1.PartyEnded',
      '9': 0,
      '10': 'partyEnded'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `VideoEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List videoEventDescriptor = $convert.base64Decode(
    'CgpWaWRlb0V2ZW50EkQKDXZpZGVvX3VwZGF0ZWQYASABKAsyHS50b2t1bHkudmlkZW8udjEuVm'
    'lkZW9TdW1tYXJ5SABSDHZpZGVvVXBkYXRlZBJHCg5wYXJ0eV9wbGF5YmFjaxgCIAEoCzIeLnRv'
    'a3VseS52aWRlby52MS5QYXJ0eVBsYXliYWNrSABSDXBhcnR5UGxheWJhY2sSTgoTcGFydHlfbW'
    'VtYmVyX2pvaW5lZBgDIAEoCzIcLnRva3VseS52aWRlby52MS5QYXJ0eU1lbWJlckgAUhFwYXJ0'
    'eU1lbWJlckpvaW5lZBJOChFwYXJ0eV9tZW1iZXJfbGVmdBgEIAEoCzIgLnRva3VseS52aWRlby'
    '52MS5QYXJ0eU1lbWJlckxlZnRIAFIPcGFydHlNZW1iZXJMZWZ0ElAKFHBhcnR5X21lbWJlcl91'
    'cGRhdGVkGAUgASgLMhwudG9rdWx5LnZpZGVvLnYxLlBhcnR5TWVtYmVySABSEnBhcnR5TWVtYm'
    'VyVXBkYXRlZBJECg1wYXJ0eV9tZXNzYWdlGAYgASgLMh0udG9rdWx5LnZpZGVvLnYxLlBhcnR5'
    'TWVzc2FnZUgAUgxwYXJ0eU1lc3NhZ2USPQoNcGFydHlfdXBkYXRlZBgHIAEoCzIWLnRva3VseS'
    '52aWRlby52MS5QYXJ0eUgAUgxwYXJ0eVVwZGF0ZWQSPgoLcGFydHlfZW5kZWQYCCABKAsyGy50'
    'b2t1bHkudmlkZW8udjEuUGFydHlFbmRlZEgAUgpwYXJ0eUVuZGVkQgcKBWV2ZW50');

@$core.Deprecated('Use partyMemberLeftDescriptor instead')
const PartyMemberLeft$json = {
  '1': 'PartyMemberLeft',
  '2': [
    {'1': 'member_id', '3': 1, '4': 1, '5': 9, '10': 'memberId'},
    {
      '1': 'reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.PartyLeaveReason',
      '10': 'reason'
    },
    {'1': 'member_count', '3': 3, '4': 1, '5': 5, '10': 'memberCount'},
  ],
};

/// Descriptor for `PartyMemberLeft`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List partyMemberLeftDescriptor = $convert.base64Decode(
    'Cg9QYXJ0eU1lbWJlckxlZnQSGwoJbWVtYmVyX2lkGAEgASgJUghtZW1iZXJJZBI5CgZyZWFzb2'
    '4YAiABKA4yIS50b2t1bHkudmlkZW8udjEuUGFydHlMZWF2ZVJlYXNvblIGcmVhc29uEiEKDG1l'
    'bWJlcl9jb3VudBgDIAEoBVILbWVtYmVyQ291bnQ=');

@$core.Deprecated('Use partyEndedDescriptor instead')
const PartyEnded$json = {
  '1': 'PartyEnded',
  '2': [
    {'1': 'party_id', '3': 1, '4': 1, '5': 9, '10': 'partyId'},
    {
      '1': 'reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.PartyEndReason',
      '10': 'reason'
    },
  ],
};

/// Descriptor for `PartyEnded`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List partyEndedDescriptor = $convert.base64Decode(
    'CgpQYXJ0eUVuZGVkEhkKCHBhcnR5X2lkGAEgASgJUgdwYXJ0eUlkEjcKBnJlYXNvbhgCIAEoDj'
    'IfLnRva3VseS52aWRlby52MS5QYXJ0eUVuZFJlYXNvblIGcmVhc29u');

const $core.Map<$core.String, $core.dynamic> ChannelServiceBase$json = {
  '1': 'ChannelService',
  '2': [
    {
      '1': 'CreateChannel',
      '2': '.tokuly.video.v1.CreateChannelRequest',
      '3': '.tokuly.video.v1.CreateChannelResponse'
    },
    {
      '1': 'UpdateChannel',
      '2': '.tokuly.video.v1.UpdateChannelRequest',
      '3': '.tokuly.video.v1.UpdateChannelResponse'
    },
    {
      '1': 'DeleteChannel',
      '2': '.tokuly.video.v1.DeleteChannelRequest',
      '3': '.tokuly.video.v1.DeleteChannelResponse'
    },
    {
      '1': 'ListMyChannels',
      '2': '.tokuly.video.v1.ListMyChannelsRequest',
      '3': '.tokuly.video.v1.ListMyChannelsResponse'
    },
    {
      '1': 'SetDefaultChannel',
      '2': '.tokuly.video.v1.SetDefaultChannelRequest',
      '3': '.tokuly.video.v1.SetDefaultChannelResponse'
    },
    {
      '1': 'CheckChannelHandle',
      '2': '.tokuly.video.v1.CheckChannelHandleRequest',
      '3': '.tokuly.video.v1.CheckChannelHandleResponse'
    },
    {
      '1': 'GetChannel',
      '2': '.tokuly.video.v1.GetChannelRequest',
      '3': '.tokuly.video.v1.GetChannelResponse'
    },
    {
      '1': 'GetChannelPage',
      '2': '.tokuly.video.v1.GetChannelPageRequest',
      '3': '.tokuly.video.v1.GetChannelPageResponse'
    },
    {
      '1': 'ListChannelVideos',
      '2': '.tokuly.video.v1.ListChannelVideosRequest',
      '3': '.tokuly.video.v1.ListChannelVideosResponse'
    },
    {
      '1': 'Subscribe',
      '2': '.tokuly.video.v1.SubscribeRequest',
      '3': '.tokuly.video.v1.SubscribeResponse'
    },
    {
      '1': 'Unsubscribe',
      '2': '.tokuly.video.v1.UnsubscribeRequest',
      '3': '.tokuly.video.v1.UnsubscribeResponse'
    },
    {
      '1': 'ListSubscriptions',
      '2': '.tokuly.video.v1.ListSubscriptionsRequest',
      '3': '.tokuly.video.v1.ListSubscriptionsResponse'
    },
    {
      '1': 'ListSubscribers',
      '2': '.tokuly.video.v1.ListSubscribersRequest',
      '3': '.tokuly.video.v1.ListSubscribersResponse'
    },
    {
      '1': 'ListRecommendedChannels',
      '2': '.tokuly.video.v1.ListRecommendedChannelsRequest',
      '3': '.tokuly.video.v1.ListRecommendedChannelsResponse'
    },
  ],
};

@$core.Deprecated('Use channelServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ChannelServiceBase$messageJson = {
  '.tokuly.video.v1.CreateChannelRequest': CreateChannelRequest$json,
  '.tokuly.video.v1.ChannelLink': ChannelLink$json,
  '.tokuly.video.v1.CreateChannelResponse': CreateChannelResponse$json,
  '.tokuly.video.v1.Channel': Channel$json,
  '.tokuly.common.v1.ChannelSummary': $1.ChannelSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.video.v1.ChannelViewerState': ChannelViewerState$json,
  '.tokuly.video.v1.UpdateChannelRequest': UpdateChannelRequest$json,
  '.tokuly.video.v1.ChannelLinkList': ChannelLinkList$json,
  '.tokuly.video.v1.UpdateChannelResponse': UpdateChannelResponse$json,
  '.tokuly.video.v1.DeleteChannelRequest': DeleteChannelRequest$json,
  '.tokuly.video.v1.DeleteChannelResponse': DeleteChannelResponse$json,
  '.tokuly.video.v1.ListMyChannelsRequest': ListMyChannelsRequest$json,
  '.tokuly.video.v1.ListMyChannelsResponse': ListMyChannelsResponse$json,
  '.tokuly.video.v1.SetDefaultChannelRequest': SetDefaultChannelRequest$json,
  '.tokuly.video.v1.SetDefaultChannelResponse': SetDefaultChannelResponse$json,
  '.tokuly.video.v1.CheckChannelHandleRequest': CheckChannelHandleRequest$json,
  '.tokuly.video.v1.CheckChannelHandleResponse':
      CheckChannelHandleResponse$json,
  '.tokuly.video.v1.GetChannelRequest': GetChannelRequest$json,
  '.tokuly.video.v1.GetChannelResponse': GetChannelResponse$json,
  '.tokuly.video.v1.GetChannelPageRequest': GetChannelPageRequest$json,
  '.tokuly.video.v1.GetChannelPageResponse': GetChannelPageResponse$json,
  '.tokuly.video.v1.ChannelSection': ChannelSection$json,
  '.tokuly.video.v1.VideoSummary': VideoSummary$json,
  '.tokuly.video.v1.Playlist': Playlist$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.video.v1.ListChannelVideosRequest': ListChannelVideosRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.video.v1.ListChannelVideosResponse': ListChannelVideosResponse$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.video.v1.SubscribeRequest': SubscribeRequest$json,
  '.tokuly.video.v1.SubscribeResponse': SubscribeResponse$json,
  '.tokuly.video.v1.UnsubscribeRequest': UnsubscribeRequest$json,
  '.tokuly.video.v1.UnsubscribeResponse': UnsubscribeResponse$json,
  '.tokuly.video.v1.ListSubscriptionsRequest': ListSubscriptionsRequest$json,
  '.tokuly.video.v1.ListSubscriptionsResponse': ListSubscriptionsResponse$json,
  '.tokuly.video.v1.Subscription': Subscription$json,
  '.tokuly.video.v1.ListSubscribersRequest': ListSubscribersRequest$json,
  '.tokuly.video.v1.ListSubscribersResponse': ListSubscribersResponse$json,
  '.tokuly.video.v1.Subscriber': Subscriber$json,
  '.tokuly.video.v1.ListRecommendedChannelsRequest':
      ListRecommendedChannelsRequest$json,
  '.tokuly.video.v1.ListRecommendedChannelsResponse':
      ListRecommendedChannelsResponse$json,
};

/// Descriptor for `ChannelService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List channelServiceDescriptor = $convert.base64Decode(
    'Cg5DaGFubmVsU2VydmljZRJeCg1DcmVhdGVDaGFubmVsEiUudG9rdWx5LnZpZGVvLnYxLkNyZW'
    'F0ZUNoYW5uZWxSZXF1ZXN0GiYudG9rdWx5LnZpZGVvLnYxLkNyZWF0ZUNoYW5uZWxSZXNwb25z'
    'ZRJeCg1VcGRhdGVDaGFubmVsEiUudG9rdWx5LnZpZGVvLnYxLlVwZGF0ZUNoYW5uZWxSZXF1ZX'
    'N0GiYudG9rdWx5LnZpZGVvLnYxLlVwZGF0ZUNoYW5uZWxSZXNwb25zZRJeCg1EZWxldGVDaGFu'
    'bmVsEiUudG9rdWx5LnZpZGVvLnYxLkRlbGV0ZUNoYW5uZWxSZXF1ZXN0GiYudG9rdWx5LnZpZG'
    'VvLnYxLkRlbGV0ZUNoYW5uZWxSZXNwb25zZRJhCg5MaXN0TXlDaGFubmVscxImLnRva3VseS52'
    'aWRlby52MS5MaXN0TXlDaGFubmVsc1JlcXVlc3QaJy50b2t1bHkudmlkZW8udjEuTGlzdE15Q2'
    'hhbm5lbHNSZXNwb25zZRJqChFTZXREZWZhdWx0Q2hhbm5lbBIpLnRva3VseS52aWRlby52MS5T'
    'ZXREZWZhdWx0Q2hhbm5lbFJlcXVlc3QaKi50b2t1bHkudmlkZW8udjEuU2V0RGVmYXVsdENoYW'
    '5uZWxSZXNwb25zZRJtChJDaGVja0NoYW5uZWxIYW5kbGUSKi50b2t1bHkudmlkZW8udjEuQ2hl'
    'Y2tDaGFubmVsSGFuZGxlUmVxdWVzdBorLnRva3VseS52aWRlby52MS5DaGVja0NoYW5uZWxIYW'
    '5kbGVSZXNwb25zZRJVCgpHZXRDaGFubmVsEiIudG9rdWx5LnZpZGVvLnYxLkdldENoYW5uZWxS'
    'ZXF1ZXN0GiMudG9rdWx5LnZpZGVvLnYxLkdldENoYW5uZWxSZXNwb25zZRJhCg5HZXRDaGFubm'
    'VsUGFnZRImLnRva3VseS52aWRlby52MS5HZXRDaGFubmVsUGFnZVJlcXVlc3QaJy50b2t1bHku'
    'dmlkZW8udjEuR2V0Q2hhbm5lbFBhZ2VSZXNwb25zZRJqChFMaXN0Q2hhbm5lbFZpZGVvcxIpLn'
    'Rva3VseS52aWRlby52MS5MaXN0Q2hhbm5lbFZpZGVvc1JlcXVlc3QaKi50b2t1bHkudmlkZW8u'
    'djEuTGlzdENoYW5uZWxWaWRlb3NSZXNwb25zZRJSCglTdWJzY3JpYmUSIS50b2t1bHkudmlkZW'
    '8udjEuU3Vic2NyaWJlUmVxdWVzdBoiLnRva3VseS52aWRlby52MS5TdWJzY3JpYmVSZXNwb25z'
    'ZRJYCgtVbnN1YnNjcmliZRIjLnRva3VseS52aWRlby52MS5VbnN1YnNjcmliZVJlcXVlc3QaJC'
    '50b2t1bHkudmlkZW8udjEuVW5zdWJzY3JpYmVSZXNwb25zZRJqChFMaXN0U3Vic2NyaXB0aW9u'
    'cxIpLnRva3VseS52aWRlby52MS5MaXN0U3Vic2NyaXB0aW9uc1JlcXVlc3QaKi50b2t1bHkudm'
    'lkZW8udjEuTGlzdFN1YnNjcmlwdGlvbnNSZXNwb25zZRJkCg9MaXN0U3Vic2NyaWJlcnMSJy50'
    'b2t1bHkudmlkZW8udjEuTGlzdFN1YnNjcmliZXJzUmVxdWVzdBooLnRva3VseS52aWRlby52MS'
    '5MaXN0U3Vic2NyaWJlcnNSZXNwb25zZRJ8ChdMaXN0UmVjb21tZW5kZWRDaGFubmVscxIvLnRv'
    'a3VseS52aWRlby52MS5MaXN0UmVjb21tZW5kZWRDaGFubmVsc1JlcXVlc3QaMC50b2t1bHkudm'
    'lkZW8udjEuTGlzdFJlY29tbWVuZGVkQ2hhbm5lbHNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> VideoServiceBase$json = {
  '1': 'VideoService',
  '2': [
    {
      '1': 'CreateVideo',
      '2': '.tokuly.video.v1.CreateVideoRequest',
      '3': '.tokuly.video.v1.CreateVideoResponse'
    },
    {
      '1': 'UpdateVideo',
      '2': '.tokuly.video.v1.UpdateVideoRequest',
      '3': '.tokuly.video.v1.UpdateVideoResponse'
    },
    {
      '1': 'PublishVideo',
      '2': '.tokuly.video.v1.PublishVideoRequest',
      '3': '.tokuly.video.v1.PublishVideoResponse'
    },
    {
      '1': 'UnpublishVideo',
      '2': '.tokuly.video.v1.UnpublishVideoRequest',
      '3': '.tokuly.video.v1.UnpublishVideoResponse'
    },
    {
      '1': 'DeleteVideo',
      '2': '.tokuly.video.v1.DeleteVideoRequest',
      '3': '.tokuly.video.v1.DeleteVideoResponse'
    },
    {
      '1': 'GetVideo',
      '2': '.tokuly.video.v1.GetVideoRequest',
      '3': '.tokuly.video.v1.GetVideoResponse'
    },
    {
      '1': 'BatchGetVideos',
      '2': '.tokuly.video.v1.BatchGetVideosRequest',
      '3': '.tokuly.video.v1.BatchGetVideosResponse'
    },
    {
      '1': 'ListStudioVideos',
      '2': '.tokuly.video.v1.ListStudioVideosRequest',
      '3': '.tokuly.video.v1.ListStudioVideosResponse'
    },
    {
      '1': 'RateVideo',
      '2': '.tokuly.video.v1.RateVideoRequest',
      '3': '.tokuly.video.v1.RateVideoResponse'
    },
    {
      '1': 'SuggestGames',
      '2': '.tokuly.video.v1.SuggestGamesRequest',
      '3': '.tokuly.video.v1.SuggestGamesResponse'
    },
    {
      '1': 'AddSubtitle',
      '2': '.tokuly.video.v1.AddSubtitleRequest',
      '3': '.tokuly.video.v1.AddSubtitleResponse'
    },
    {
      '1': 'UpdateSubtitle',
      '2': '.tokuly.video.v1.UpdateSubtitleRequest',
      '3': '.tokuly.video.v1.UpdateSubtitleResponse'
    },
    {
      '1': 'DeleteSubtitle',
      '2': '.tokuly.video.v1.DeleteSubtitleRequest',
      '3': '.tokuly.video.v1.DeleteSubtitleResponse'
    },
    {
      '1': 'ListSubtitles',
      '2': '.tokuly.video.v1.ListSubtitlesRequest',
      '3': '.tokuly.video.v1.ListSubtitlesResponse'
    },
  ],
};

@$core.Deprecated('Use videoServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    VideoServiceBase$messageJson = {
  '.tokuly.video.v1.CreateVideoRequest': CreateVideoRequest$json,
  '.tokuly.video.v1.Chapter': Chapter$json,
  '.tokuly.video.v1.CreateVideoResponse': CreateVideoResponse$json,
  '.tokuly.video.v1.Video': Video$json,
  '.tokuly.video.v1.VideoSummary': VideoSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $1.ChannelSummary$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.media.v1.VideoInfo': $2.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $2.Rendition$json,
  '.tokuly.video.v1.SubtitleTrack': SubtitleTrack$json,
  '.tokuly.video.v1.VideoViewerState': VideoViewerState$json,
  '.tokuly.video.v1.VideoStudioInfo': VideoStudioInfo$json,
  '.tokuly.video.v1.UpdateVideoRequest': UpdateVideoRequest$json,
  '.tokuly.video.v1.TagList': TagList$json,
  '.tokuly.video.v1.ChapterList': ChapterList$json,
  '.tokuly.video.v1.UpdateVideoResponse': UpdateVideoResponse$json,
  '.tokuly.video.v1.PublishVideoRequest': PublishVideoRequest$json,
  '.tokuly.video.v1.PublishVideoResponse': PublishVideoResponse$json,
  '.tokuly.video.v1.UnpublishVideoRequest': UnpublishVideoRequest$json,
  '.tokuly.video.v1.UnpublishVideoResponse': UnpublishVideoResponse$json,
  '.tokuly.video.v1.DeleteVideoRequest': DeleteVideoRequest$json,
  '.tokuly.video.v1.DeleteVideoResponse': DeleteVideoResponse$json,
  '.tokuly.video.v1.GetVideoRequest': GetVideoRequest$json,
  '.tokuly.video.v1.GetVideoResponse': GetVideoResponse$json,
  '.tokuly.video.v1.BatchGetVideosRequest': BatchGetVideosRequest$json,
  '.tokuly.video.v1.BatchGetVideosResponse': BatchGetVideosResponse$json,
  '.tokuly.video.v1.ListStudioVideosRequest': ListStudioVideosRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.video.v1.ListStudioVideosResponse': ListStudioVideosResponse$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.video.v1.RateVideoRequest': RateVideoRequest$json,
  '.tokuly.video.v1.RateVideoResponse': RateVideoResponse$json,
  '.tokuly.video.v1.SuggestGamesRequest': SuggestGamesRequest$json,
  '.tokuly.video.v1.SuggestGamesResponse': SuggestGamesResponse$json,
  '.tokuly.video.v1.AddSubtitleRequest': AddSubtitleRequest$json,
  '.tokuly.video.v1.AddSubtitleResponse': AddSubtitleResponse$json,
  '.tokuly.video.v1.UpdateSubtitleRequest': UpdateSubtitleRequest$json,
  '.tokuly.video.v1.UpdateSubtitleResponse': UpdateSubtitleResponse$json,
  '.tokuly.video.v1.DeleteSubtitleRequest': DeleteSubtitleRequest$json,
  '.tokuly.video.v1.DeleteSubtitleResponse': DeleteSubtitleResponse$json,
  '.tokuly.video.v1.ListSubtitlesRequest': ListSubtitlesRequest$json,
  '.tokuly.video.v1.ListSubtitlesResponse': ListSubtitlesResponse$json,
};

/// Descriptor for `VideoService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List videoServiceDescriptor = $convert.base64Decode(
    'CgxWaWRlb1NlcnZpY2USWAoLQ3JlYXRlVmlkZW8SIy50b2t1bHkudmlkZW8udjEuQ3JlYXRlVm'
    'lkZW9SZXF1ZXN0GiQudG9rdWx5LnZpZGVvLnYxLkNyZWF0ZVZpZGVvUmVzcG9uc2USWAoLVXBk'
    'YXRlVmlkZW8SIy50b2t1bHkudmlkZW8udjEuVXBkYXRlVmlkZW9SZXF1ZXN0GiQudG9rdWx5Ln'
    'ZpZGVvLnYxLlVwZGF0ZVZpZGVvUmVzcG9uc2USWwoMUHVibGlzaFZpZGVvEiQudG9rdWx5LnZp'
    'ZGVvLnYxLlB1Ymxpc2hWaWRlb1JlcXVlc3QaJS50b2t1bHkudmlkZW8udjEuUHVibGlzaFZpZG'
    'VvUmVzcG9uc2USYQoOVW5wdWJsaXNoVmlkZW8SJi50b2t1bHkudmlkZW8udjEuVW5wdWJsaXNo'
    'VmlkZW9SZXF1ZXN0GicudG9rdWx5LnZpZGVvLnYxLlVucHVibGlzaFZpZGVvUmVzcG9uc2USWA'
    'oLRGVsZXRlVmlkZW8SIy50b2t1bHkudmlkZW8udjEuRGVsZXRlVmlkZW9SZXF1ZXN0GiQudG9r'
    'dWx5LnZpZGVvLnYxLkRlbGV0ZVZpZGVvUmVzcG9uc2USTwoIR2V0VmlkZW8SIC50b2t1bHkudm'
    'lkZW8udjEuR2V0VmlkZW9SZXF1ZXN0GiEudG9rdWx5LnZpZGVvLnYxLkdldFZpZGVvUmVzcG9u'
    'c2USYQoOQmF0Y2hHZXRWaWRlb3MSJi50b2t1bHkudmlkZW8udjEuQmF0Y2hHZXRWaWRlb3NSZX'
    'F1ZXN0GicudG9rdWx5LnZpZGVvLnYxLkJhdGNoR2V0VmlkZW9zUmVzcG9uc2USZwoQTGlzdFN0'
    'dWRpb1ZpZGVvcxIoLnRva3VseS52aWRlby52MS5MaXN0U3R1ZGlvVmlkZW9zUmVxdWVzdBopLn'
    'Rva3VseS52aWRlby52MS5MaXN0U3R1ZGlvVmlkZW9zUmVzcG9uc2USUgoJUmF0ZVZpZGVvEiEu'
    'dG9rdWx5LnZpZGVvLnYxLlJhdGVWaWRlb1JlcXVlc3QaIi50b2t1bHkudmlkZW8udjEuUmF0ZV'
    'ZpZGVvUmVzcG9uc2USWwoMU3VnZ2VzdEdhbWVzEiQudG9rdWx5LnZpZGVvLnYxLlN1Z2dlc3RH'
    'YW1lc1JlcXVlc3QaJS50b2t1bHkudmlkZW8udjEuU3VnZ2VzdEdhbWVzUmVzcG9uc2USWAoLQW'
    'RkU3VidGl0bGUSIy50b2t1bHkudmlkZW8udjEuQWRkU3VidGl0bGVSZXF1ZXN0GiQudG9rdWx5'
    'LnZpZGVvLnYxLkFkZFN1YnRpdGxlUmVzcG9uc2USYQoOVXBkYXRlU3VidGl0bGUSJi50b2t1bH'
    'kudmlkZW8udjEuVXBkYXRlU3VidGl0bGVSZXF1ZXN0GicudG9rdWx5LnZpZGVvLnYxLlVwZGF0'
    'ZVN1YnRpdGxlUmVzcG9uc2USYQoORGVsZXRlU3VidGl0bGUSJi50b2t1bHkudmlkZW8udjEuRG'
    'VsZXRlU3VidGl0bGVSZXF1ZXN0GicudG9rdWx5LnZpZGVvLnYxLkRlbGV0ZVN1YnRpdGxlUmVz'
    'cG9uc2USXgoNTGlzdFN1YnRpdGxlcxIlLnRva3VseS52aWRlby52MS5MaXN0U3VidGl0bGVzUm'
    'VxdWVzdBomLnRva3VseS52aWRlby52MS5MaXN0U3VidGl0bGVzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> PlaybackServiceBase$json = {
  '1': 'PlaybackService',
  '2': [
    {
      '1': 'StartPlayback',
      '2': '.tokuly.video.v1.StartPlaybackRequest',
      '3': '.tokuly.video.v1.StartPlaybackResponse'
    },
    {
      '1': 'ReportPlayback',
      '2': '.tokuly.video.v1.ReportPlaybackRequest',
      '3': '.tokuly.video.v1.ReportPlaybackResponse'
    },
    {
      '1': 'ListWatchHistory',
      '2': '.tokuly.video.v1.ListWatchHistoryRequest',
      '3': '.tokuly.video.v1.ListWatchHistoryResponse'
    },
    {
      '1': 'RemoveWatchHistoryItem',
      '2': '.tokuly.video.v1.RemoveWatchHistoryItemRequest',
      '3': '.tokuly.video.v1.RemoveWatchHistoryItemResponse'
    },
    {
      '1': 'ClearWatchHistory',
      '2': '.tokuly.video.v1.ClearWatchHistoryRequest',
      '3': '.tokuly.video.v1.ClearWatchHistoryResponse'
    },
    {
      '1': 'GetWatchHistorySettings',
      '2': '.tokuly.video.v1.GetWatchHistorySettingsRequest',
      '3': '.tokuly.video.v1.GetWatchHistorySettingsResponse'
    },
    {
      '1': 'SetWatchHistoryPaused',
      '2': '.tokuly.video.v1.SetWatchHistoryPausedRequest',
      '3': '.tokuly.video.v1.SetWatchHistoryPausedResponse'
    },
  ],
};

@$core.Deprecated('Use playbackServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PlaybackServiceBase$messageJson = {
  '.tokuly.video.v1.StartPlaybackRequest': StartPlaybackRequest$json,
  '.tokuly.video.v1.StartPlaybackResponse': StartPlaybackResponse$json,
  '.tokuly.video.v1.ReportPlaybackRequest': ReportPlaybackRequest$json,
  '.tokuly.video.v1.ReportPlaybackResponse': ReportPlaybackResponse$json,
  '.tokuly.video.v1.ListWatchHistoryRequest': ListWatchHistoryRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.video.v1.ListWatchHistoryResponse': ListWatchHistoryResponse$json,
  '.tokuly.video.v1.WatchHistoryItem': WatchHistoryItem$json,
  '.tokuly.video.v1.VideoSummary': VideoSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $1.ChannelSummary$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.video.v1.RemoveWatchHistoryItemRequest':
      RemoveWatchHistoryItemRequest$json,
  '.tokuly.video.v1.RemoveWatchHistoryItemResponse':
      RemoveWatchHistoryItemResponse$json,
  '.tokuly.video.v1.ClearWatchHistoryRequest': ClearWatchHistoryRequest$json,
  '.tokuly.video.v1.ClearWatchHistoryResponse': ClearWatchHistoryResponse$json,
  '.tokuly.video.v1.GetWatchHistorySettingsRequest':
      GetWatchHistorySettingsRequest$json,
  '.tokuly.video.v1.GetWatchHistorySettingsResponse':
      GetWatchHistorySettingsResponse$json,
  '.tokuly.video.v1.SetWatchHistoryPausedRequest':
      SetWatchHistoryPausedRequest$json,
  '.tokuly.video.v1.SetWatchHistoryPausedResponse':
      SetWatchHistoryPausedResponse$json,
};

/// Descriptor for `PlaybackService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List playbackServiceDescriptor = $convert.base64Decode(
    'Cg9QbGF5YmFja1NlcnZpY2USXgoNU3RhcnRQbGF5YmFjaxIlLnRva3VseS52aWRlby52MS5TdG'
    'FydFBsYXliYWNrUmVxdWVzdBomLnRva3VseS52aWRlby52MS5TdGFydFBsYXliYWNrUmVzcG9u'
    'c2USYQoOUmVwb3J0UGxheWJhY2sSJi50b2t1bHkudmlkZW8udjEuUmVwb3J0UGxheWJhY2tSZX'
    'F1ZXN0GicudG9rdWx5LnZpZGVvLnYxLlJlcG9ydFBsYXliYWNrUmVzcG9uc2USZwoQTGlzdFdh'
    'dGNoSGlzdG9yeRIoLnRva3VseS52aWRlby52MS5MaXN0V2F0Y2hIaXN0b3J5UmVxdWVzdBopLn'
    'Rva3VseS52aWRlby52MS5MaXN0V2F0Y2hIaXN0b3J5UmVzcG9uc2USeQoWUmVtb3ZlV2F0Y2hI'
    'aXN0b3J5SXRlbRIuLnRva3VseS52aWRlby52MS5SZW1vdmVXYXRjaEhpc3RvcnlJdGVtUmVxdW'
    'VzdBovLnRva3VseS52aWRlby52MS5SZW1vdmVXYXRjaEhpc3RvcnlJdGVtUmVzcG9uc2USagoR'
    'Q2xlYXJXYXRjaEhpc3RvcnkSKS50b2t1bHkudmlkZW8udjEuQ2xlYXJXYXRjaEhpc3RvcnlSZX'
    'F1ZXN0GioudG9rdWx5LnZpZGVvLnYxLkNsZWFyV2F0Y2hIaXN0b3J5UmVzcG9uc2USfAoXR2V0'
    'V2F0Y2hIaXN0b3J5U2V0dGluZ3MSLy50b2t1bHkudmlkZW8udjEuR2V0V2F0Y2hIaXN0b3J5U2'
    'V0dGluZ3NSZXF1ZXN0GjAudG9rdWx5LnZpZGVvLnYxLkdldFdhdGNoSGlzdG9yeVNldHRpbmdz'
    'UmVzcG9uc2USdgoVU2V0V2F0Y2hIaXN0b3J5UGF1c2VkEi0udG9rdWx5LnZpZGVvLnYxLlNldF'
    'dhdGNoSGlzdG9yeVBhdXNlZFJlcXVlc3QaLi50b2t1bHkudmlkZW8udjEuU2V0V2F0Y2hIaXN0'
    'b3J5UGF1c2VkUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> PlaylistServiceBase$json = {
  '1': 'PlaylistService',
  '2': [
    {
      '1': 'CreatePlaylist',
      '2': '.tokuly.video.v1.CreatePlaylistRequest',
      '3': '.tokuly.video.v1.CreatePlaylistResponse'
    },
    {
      '1': 'UpdatePlaylist',
      '2': '.tokuly.video.v1.UpdatePlaylistRequest',
      '3': '.tokuly.video.v1.UpdatePlaylistResponse'
    },
    {
      '1': 'DeletePlaylist',
      '2': '.tokuly.video.v1.DeletePlaylistRequest',
      '3': '.tokuly.video.v1.DeletePlaylistResponse'
    },
    {
      '1': 'GetPlaylist',
      '2': '.tokuly.video.v1.GetPlaylistRequest',
      '3': '.tokuly.video.v1.GetPlaylistResponse'
    },
    {
      '1': 'ListMyPlaylists',
      '2': '.tokuly.video.v1.ListMyPlaylistsRequest',
      '3': '.tokuly.video.v1.ListMyPlaylistsResponse'
    },
    {
      '1': 'ListChannelPlaylists',
      '2': '.tokuly.video.v1.ListChannelPlaylistsRequest',
      '3': '.tokuly.video.v1.ListChannelPlaylistsResponse'
    },
    {
      '1': 'ListPlaylistItems',
      '2': '.tokuly.video.v1.ListPlaylistItemsRequest',
      '3': '.tokuly.video.v1.ListPlaylistItemsResponse'
    },
    {
      '1': 'AddPlaylistItem',
      '2': '.tokuly.video.v1.AddPlaylistItemRequest',
      '3': '.tokuly.video.v1.AddPlaylistItemResponse'
    },
    {
      '1': 'RemovePlaylistItem',
      '2': '.tokuly.video.v1.RemovePlaylistItemRequest',
      '3': '.tokuly.video.v1.RemovePlaylistItemResponse'
    },
    {
      '1': 'MovePlaylistItem',
      '2': '.tokuly.video.v1.MovePlaylistItemRequest',
      '3': '.tokuly.video.v1.MovePlaylistItemResponse'
    },
  ],
};

@$core.Deprecated('Use playlistServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PlaylistServiceBase$messageJson = {
  '.tokuly.video.v1.CreatePlaylistRequest': CreatePlaylistRequest$json,
  '.tokuly.video.v1.CreatePlaylistResponse': CreatePlaylistResponse$json,
  '.tokuly.video.v1.Playlist': Playlist$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.common.v1.ChannelSummary': $1.ChannelSummary$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.video.v1.UpdatePlaylistRequest': UpdatePlaylistRequest$json,
  '.tokuly.video.v1.UpdatePlaylistResponse': UpdatePlaylistResponse$json,
  '.tokuly.video.v1.DeletePlaylistRequest': DeletePlaylistRequest$json,
  '.tokuly.video.v1.DeletePlaylistResponse': DeletePlaylistResponse$json,
  '.tokuly.video.v1.GetPlaylistRequest': GetPlaylistRequest$json,
  '.tokuly.video.v1.GetPlaylistResponse': GetPlaylistResponse$json,
  '.tokuly.video.v1.ListMyPlaylistsRequest': ListMyPlaylistsRequest$json,
  '.tokuly.video.v1.ListMyPlaylistsResponse': ListMyPlaylistsResponse$json,
  '.tokuly.video.v1.ListChannelPlaylistsRequest':
      ListChannelPlaylistsRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.video.v1.ListChannelPlaylistsResponse':
      ListChannelPlaylistsResponse$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.video.v1.ListPlaylistItemsRequest': ListPlaylistItemsRequest$json,
  '.tokuly.video.v1.ListPlaylistItemsResponse': ListPlaylistItemsResponse$json,
  '.tokuly.video.v1.PlaylistItem': PlaylistItem$json,
  '.tokuly.video.v1.VideoSummary': VideoSummary$json,
  '.tokuly.video.v1.AddPlaylistItemRequest': AddPlaylistItemRequest$json,
  '.tokuly.video.v1.AddPlaylistItemResponse': AddPlaylistItemResponse$json,
  '.tokuly.video.v1.RemovePlaylistItemRequest': RemovePlaylistItemRequest$json,
  '.tokuly.video.v1.RemovePlaylistItemResponse':
      RemovePlaylistItemResponse$json,
  '.tokuly.video.v1.MovePlaylistItemRequest': MovePlaylistItemRequest$json,
  '.tokuly.video.v1.MovePlaylistItemResponse': MovePlaylistItemResponse$json,
};

/// Descriptor for `PlaylistService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List playlistServiceDescriptor = $convert.base64Decode(
    'Cg9QbGF5bGlzdFNlcnZpY2USYQoOQ3JlYXRlUGxheWxpc3QSJi50b2t1bHkudmlkZW8udjEuQ3'
    'JlYXRlUGxheWxpc3RSZXF1ZXN0GicudG9rdWx5LnZpZGVvLnYxLkNyZWF0ZVBsYXlsaXN0UmVz'
    'cG9uc2USYQoOVXBkYXRlUGxheWxpc3QSJi50b2t1bHkudmlkZW8udjEuVXBkYXRlUGxheWxpc3'
    'RSZXF1ZXN0GicudG9rdWx5LnZpZGVvLnYxLlVwZGF0ZVBsYXlsaXN0UmVzcG9uc2USYQoORGVs'
    'ZXRlUGxheWxpc3QSJi50b2t1bHkudmlkZW8udjEuRGVsZXRlUGxheWxpc3RSZXF1ZXN0GicudG'
    '9rdWx5LnZpZGVvLnYxLkRlbGV0ZVBsYXlsaXN0UmVzcG9uc2USWAoLR2V0UGxheWxpc3QSIy50'
    'b2t1bHkudmlkZW8udjEuR2V0UGxheWxpc3RSZXF1ZXN0GiQudG9rdWx5LnZpZGVvLnYxLkdldF'
    'BsYXlsaXN0UmVzcG9uc2USZAoPTGlzdE15UGxheWxpc3RzEicudG9rdWx5LnZpZGVvLnYxLkxp'
    'c3RNeVBsYXlsaXN0c1JlcXVlc3QaKC50b2t1bHkudmlkZW8udjEuTGlzdE15UGxheWxpc3RzUm'
    'VzcG9uc2UScwoUTGlzdENoYW5uZWxQbGF5bGlzdHMSLC50b2t1bHkudmlkZW8udjEuTGlzdENo'
    'YW5uZWxQbGF5bGlzdHNSZXF1ZXN0Gi0udG9rdWx5LnZpZGVvLnYxLkxpc3RDaGFubmVsUGxheW'
    'xpc3RzUmVzcG9uc2USagoRTGlzdFBsYXlsaXN0SXRlbXMSKS50b2t1bHkudmlkZW8udjEuTGlz'
    'dFBsYXlsaXN0SXRlbXNSZXF1ZXN0GioudG9rdWx5LnZpZGVvLnYxLkxpc3RQbGF5bGlzdEl0ZW'
    '1zUmVzcG9uc2USZAoPQWRkUGxheWxpc3RJdGVtEicudG9rdWx5LnZpZGVvLnYxLkFkZFBsYXls'
    'aXN0SXRlbVJlcXVlc3QaKC50b2t1bHkudmlkZW8udjEuQWRkUGxheWxpc3RJdGVtUmVzcG9uc2'
    'USbQoSUmVtb3ZlUGxheWxpc3RJdGVtEioudG9rdWx5LnZpZGVvLnYxLlJlbW92ZVBsYXlsaXN0'
    'SXRlbVJlcXVlc3QaKy50b2t1bHkudmlkZW8udjEuUmVtb3ZlUGxheWxpc3RJdGVtUmVzcG9uc2'
    'USZwoQTW92ZVBsYXlsaXN0SXRlbRIoLnRva3VseS52aWRlby52MS5Nb3ZlUGxheWxpc3RJdGVt'
    'UmVxdWVzdBopLnRva3VseS52aWRlby52MS5Nb3ZlUGxheWxpc3RJdGVtUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> VideoFeedServiceBase$json = {
  '1': 'VideoFeedService',
  '2': [
    {
      '1': 'GetHomeFeed',
      '2': '.tokuly.video.v1.GetHomeFeedRequest',
      '3': '.tokuly.video.v1.GetHomeFeedResponse'
    },
    {
      '1': 'GetSubscriptionsFeed',
      '2': '.tokuly.video.v1.GetSubscriptionsFeedRequest',
      '3': '.tokuly.video.v1.GetSubscriptionsFeedResponse'
    },
    {
      '1': 'ListTrending',
      '2': '.tokuly.video.v1.ListTrendingRequest',
      '3': '.tokuly.video.v1.ListTrendingResponse'
    },
    {
      '1': 'ListRelatedVideos',
      '2': '.tokuly.video.v1.ListRelatedVideosRequest',
      '3': '.tokuly.video.v1.ListRelatedVideosResponse'
    },
    {
      '1': 'MarkNotInterested',
      '2': '.tokuly.video.v1.MarkNotInterestedRequest',
      '3': '.tokuly.video.v1.MarkNotInterestedResponse'
    },
    {
      '1': 'UndoNotInterested',
      '2': '.tokuly.video.v1.UndoNotInterestedRequest',
      '3': '.tokuly.video.v1.UndoNotInterestedResponse'
    },
  ],
};

@$core.Deprecated('Use videoFeedServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    VideoFeedServiceBase$messageJson = {
  '.tokuly.video.v1.GetHomeFeedRequest': GetHomeFeedRequest$json,
  '.tokuly.common.v1.PageRequest': $1.PageRequest$json,
  '.tokuly.video.v1.GetHomeFeedResponse': GetHomeFeedResponse$json,
  '.tokuly.video.v1.VideoSummary': VideoSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $1.ChannelSummary$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $1.PageInfo$json,
  '.tokuly.video.v1.GetSubscriptionsFeedRequest':
      GetSubscriptionsFeedRequest$json,
  '.tokuly.video.v1.GetSubscriptionsFeedResponse':
      GetSubscriptionsFeedResponse$json,
  '.tokuly.video.v1.ListTrendingRequest': ListTrendingRequest$json,
  '.tokuly.video.v1.ListTrendingResponse': ListTrendingResponse$json,
  '.tokuly.video.v1.ListRelatedVideosRequest': ListRelatedVideosRequest$json,
  '.tokuly.video.v1.ListRelatedVideosResponse': ListRelatedVideosResponse$json,
  '.tokuly.video.v1.MarkNotInterestedRequest': MarkNotInterestedRequest$json,
  '.tokuly.video.v1.MarkNotInterestedResponse': MarkNotInterestedResponse$json,
  '.tokuly.video.v1.UndoNotInterestedRequest': UndoNotInterestedRequest$json,
  '.tokuly.video.v1.UndoNotInterestedResponse': UndoNotInterestedResponse$json,
};

/// Descriptor for `VideoFeedService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List videoFeedServiceDescriptor = $convert.base64Decode(
    'ChBWaWRlb0ZlZWRTZXJ2aWNlElgKC0dldEhvbWVGZWVkEiMudG9rdWx5LnZpZGVvLnYxLkdldE'
    'hvbWVGZWVkUmVxdWVzdBokLnRva3VseS52aWRlby52MS5HZXRIb21lRmVlZFJlc3BvbnNlEnMK'
    'FEdldFN1YnNjcmlwdGlvbnNGZWVkEiwudG9rdWx5LnZpZGVvLnYxLkdldFN1YnNjcmlwdGlvbn'
    'NGZWVkUmVxdWVzdBotLnRva3VseS52aWRlby52MS5HZXRTdWJzY3JpcHRpb25zRmVlZFJlc3Bv'
    'bnNlElsKDExpc3RUcmVuZGluZxIkLnRva3VseS52aWRlby52MS5MaXN0VHJlbmRpbmdSZXF1ZX'
    'N0GiUudG9rdWx5LnZpZGVvLnYxLkxpc3RUcmVuZGluZ1Jlc3BvbnNlEmoKEUxpc3RSZWxhdGVk'
    'VmlkZW9zEikudG9rdWx5LnZpZGVvLnYxLkxpc3RSZWxhdGVkVmlkZW9zUmVxdWVzdBoqLnRva3'
    'VseS52aWRlby52MS5MaXN0UmVsYXRlZFZpZGVvc1Jlc3BvbnNlEmoKEU1hcmtOb3RJbnRlcmVz'
    'dGVkEikudG9rdWx5LnZpZGVvLnYxLk1hcmtOb3RJbnRlcmVzdGVkUmVxdWVzdBoqLnRva3VseS'
    '52aWRlby52MS5NYXJrTm90SW50ZXJlc3RlZFJlc3BvbnNlEmoKEVVuZG9Ob3RJbnRlcmVzdGVk'
    'EikudG9rdWx5LnZpZGVvLnYxLlVuZG9Ob3RJbnRlcmVzdGVkUmVxdWVzdBoqLnRva3VseS52aW'
    'Rlby52MS5VbmRvTm90SW50ZXJlc3RlZFJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> WatchPartyServiceBase$json = {
  '1': 'WatchPartyService',
  '2': [
    {
      '1': 'CreateParty',
      '2': '.tokuly.video.v1.CreatePartyRequest',
      '3': '.tokuly.video.v1.CreatePartyResponse'
    },
    {
      '1': 'PreviewParty',
      '2': '.tokuly.video.v1.PreviewPartyRequest',
      '3': '.tokuly.video.v1.PreviewPartyResponse'
    },
    {
      '1': 'JoinParty',
      '2': '.tokuly.video.v1.JoinPartyRequest',
      '3': '.tokuly.video.v1.JoinPartyResponse'
    },
    {
      '1': 'GetParty',
      '2': '.tokuly.video.v1.GetPartyRequest',
      '3': '.tokuly.video.v1.GetPartyResponse'
    },
    {
      '1': 'HeartbeatParty',
      '2': '.tokuly.video.v1.HeartbeatPartyRequest',
      '3': '.tokuly.video.v1.HeartbeatPartyResponse'
    },
    {
      '1': 'LeaveParty',
      '2': '.tokuly.video.v1.LeavePartyRequest',
      '3': '.tokuly.video.v1.LeavePartyResponse'
    },
    {
      '1': 'SetPartyPlayback',
      '2': '.tokuly.video.v1.SetPartyPlaybackRequest',
      '3': '.tokuly.video.v1.SetPartyPlaybackResponse'
    },
    {
      '1': 'SetPartyVideo',
      '2': '.tokuly.video.v1.SetPartyVideoRequest',
      '3': '.tokuly.video.v1.SetPartyVideoResponse'
    },
    {
      '1': 'SetPartyMemberRole',
      '2': '.tokuly.video.v1.SetPartyMemberRoleRequest',
      '3': '.tokuly.video.v1.SetPartyMemberRoleResponse'
    },
    {
      '1': 'RemovePartyMember',
      '2': '.tokuly.video.v1.RemovePartyMemberRequest',
      '3': '.tokuly.video.v1.RemovePartyMemberResponse'
    },
    {
      '1': 'UpdateParty',
      '2': '.tokuly.video.v1.UpdatePartyRequest',
      '3': '.tokuly.video.v1.UpdatePartyResponse'
    },
    {
      '1': 'SendPartyMessage',
      '2': '.tokuly.video.v1.SendPartyMessageRequest',
      '3': '.tokuly.video.v1.SendPartyMessageResponse'
    },
    {
      '1': 'InviteToParty',
      '2': '.tokuly.video.v1.InviteToPartyRequest',
      '3': '.tokuly.video.v1.InviteToPartyResponse'
    },
    {
      '1': 'EndParty',
      '2': '.tokuly.video.v1.EndPartyRequest',
      '3': '.tokuly.video.v1.EndPartyResponse'
    },
  ],
};

@$core.Deprecated('Use watchPartyServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    WatchPartyServiceBase$messageJson = {
  '.tokuly.video.v1.CreatePartyRequest': CreatePartyRequest$json,
  '.tokuly.video.v1.CreatePartyResponse': CreatePartyResponse$json,
  '.tokuly.video.v1.PartySession': PartySession$json,
  '.tokuly.video.v1.Party': Party$json,
  '.tokuly.video.v1.VideoSummary': VideoSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $1.ChannelSummary$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.video.v1.PartyPlayback': PartyPlayback$json,
  '.tokuly.video.v1.PartyMember': PartyMember$json,
  '.tokuly.common.v1.UserSummary': $1.UserSummary$json,
  '.tokuly.video.v1.PartyMessage': PartyMessage$json,
  '.tokuly.common.v1.StampRef': $1.StampRef$json,
  '.tokuly.video.v1.PreviewPartyRequest': PreviewPartyRequest$json,
  '.tokuly.video.v1.PreviewPartyResponse': PreviewPartyResponse$json,
  '.tokuly.video.v1.JoinPartyRequest': JoinPartyRequest$json,
  '.tokuly.video.v1.JoinPartyResponse': JoinPartyResponse$json,
  '.tokuly.video.v1.GetPartyRequest': GetPartyRequest$json,
  '.tokuly.video.v1.GetPartyResponse': GetPartyResponse$json,
  '.tokuly.video.v1.HeartbeatPartyRequest': HeartbeatPartyRequest$json,
  '.tokuly.video.v1.HeartbeatPartyResponse': HeartbeatPartyResponse$json,
  '.tokuly.video.v1.LeavePartyRequest': LeavePartyRequest$json,
  '.tokuly.video.v1.LeavePartyResponse': LeavePartyResponse$json,
  '.tokuly.video.v1.SetPartyPlaybackRequest': SetPartyPlaybackRequest$json,
  '.tokuly.video.v1.SetPartyPlaybackResponse': SetPartyPlaybackResponse$json,
  '.tokuly.video.v1.SetPartyVideoRequest': SetPartyVideoRequest$json,
  '.tokuly.video.v1.SetPartyVideoResponse': SetPartyVideoResponse$json,
  '.tokuly.video.v1.SetPartyMemberRoleRequest': SetPartyMemberRoleRequest$json,
  '.tokuly.video.v1.SetPartyMemberRoleResponse':
      SetPartyMemberRoleResponse$json,
  '.tokuly.video.v1.RemovePartyMemberRequest': RemovePartyMemberRequest$json,
  '.tokuly.video.v1.RemovePartyMemberResponse': RemovePartyMemberResponse$json,
  '.tokuly.video.v1.UpdatePartyRequest': UpdatePartyRequest$json,
  '.tokuly.video.v1.UpdatePartyResponse': UpdatePartyResponse$json,
  '.tokuly.video.v1.SendPartyMessageRequest': SendPartyMessageRequest$json,
  '.tokuly.video.v1.SendPartyMessageResponse': SendPartyMessageResponse$json,
  '.tokuly.video.v1.InviteToPartyRequest': InviteToPartyRequest$json,
  '.tokuly.video.v1.InviteToPartyResponse': InviteToPartyResponse$json,
  '.tokuly.video.v1.EndPartyRequest': EndPartyRequest$json,
  '.tokuly.video.v1.EndPartyResponse': EndPartyResponse$json,
};

/// Descriptor for `WatchPartyService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List watchPartyServiceDescriptor = $convert.base64Decode(
    'ChFXYXRjaFBhcnR5U2VydmljZRJYCgtDcmVhdGVQYXJ0eRIjLnRva3VseS52aWRlby52MS5Dcm'
    'VhdGVQYXJ0eVJlcXVlc3QaJC50b2t1bHkudmlkZW8udjEuQ3JlYXRlUGFydHlSZXNwb25zZRJb'
    'CgxQcmV2aWV3UGFydHkSJC50b2t1bHkudmlkZW8udjEuUHJldmlld1BhcnR5UmVxdWVzdBolLn'
    'Rva3VseS52aWRlby52MS5QcmV2aWV3UGFydHlSZXNwb25zZRJSCglKb2luUGFydHkSIS50b2t1'
    'bHkudmlkZW8udjEuSm9pblBhcnR5UmVxdWVzdBoiLnRva3VseS52aWRlby52MS5Kb2luUGFydH'
    'lSZXNwb25zZRJPCghHZXRQYXJ0eRIgLnRva3VseS52aWRlby52MS5HZXRQYXJ0eVJlcXVlc3Qa'
    'IS50b2t1bHkudmlkZW8udjEuR2V0UGFydHlSZXNwb25zZRJhCg5IZWFydGJlYXRQYXJ0eRImLn'
    'Rva3VseS52aWRlby52MS5IZWFydGJlYXRQYXJ0eVJlcXVlc3QaJy50b2t1bHkudmlkZW8udjEu'
    'SGVhcnRiZWF0UGFydHlSZXNwb25zZRJVCgpMZWF2ZVBhcnR5EiIudG9rdWx5LnZpZGVvLnYxLk'
    'xlYXZlUGFydHlSZXF1ZXN0GiMudG9rdWx5LnZpZGVvLnYxLkxlYXZlUGFydHlSZXNwb25zZRJn'
    'ChBTZXRQYXJ0eVBsYXliYWNrEigudG9rdWx5LnZpZGVvLnYxLlNldFBhcnR5UGxheWJhY2tSZX'
    'F1ZXN0GikudG9rdWx5LnZpZGVvLnYxLlNldFBhcnR5UGxheWJhY2tSZXNwb25zZRJeCg1TZXRQ'
    'YXJ0eVZpZGVvEiUudG9rdWx5LnZpZGVvLnYxLlNldFBhcnR5VmlkZW9SZXF1ZXN0GiYudG9rdW'
    'x5LnZpZGVvLnYxLlNldFBhcnR5VmlkZW9SZXNwb25zZRJtChJTZXRQYXJ0eU1lbWJlclJvbGUS'
    'Ki50b2t1bHkudmlkZW8udjEuU2V0UGFydHlNZW1iZXJSb2xlUmVxdWVzdBorLnRva3VseS52aW'
    'Rlby52MS5TZXRQYXJ0eU1lbWJlclJvbGVSZXNwb25zZRJqChFSZW1vdmVQYXJ0eU1lbWJlchIp'
    'LnRva3VseS52aWRlby52MS5SZW1vdmVQYXJ0eU1lbWJlclJlcXVlc3QaKi50b2t1bHkudmlkZW'
    '8udjEuUmVtb3ZlUGFydHlNZW1iZXJSZXNwb25zZRJYCgtVcGRhdGVQYXJ0eRIjLnRva3VseS52'
    'aWRlby52MS5VcGRhdGVQYXJ0eVJlcXVlc3QaJC50b2t1bHkudmlkZW8udjEuVXBkYXRlUGFydH'
    'lSZXNwb25zZRJnChBTZW5kUGFydHlNZXNzYWdlEigudG9rdWx5LnZpZGVvLnYxLlNlbmRQYXJ0'
    'eU1lc3NhZ2VSZXF1ZXN0GikudG9rdWx5LnZpZGVvLnYxLlNlbmRQYXJ0eU1lc3NhZ2VSZXNwb2'
    '5zZRJeCg1JbnZpdGVUb1BhcnR5EiUudG9rdWx5LnZpZGVvLnYxLkludml0ZVRvUGFydHlSZXF1'
    'ZXN0GiYudG9rdWx5LnZpZGVvLnYxLkludml0ZVRvUGFydHlSZXNwb25zZRJPCghFbmRQYXJ0eR'
    'IgLnRva3VseS52aWRlby52MS5FbmRQYXJ0eVJlcXVlc3QaIS50b2t1bHkudmlkZW8udjEuRW5k'
    'UGFydHlSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> StudioAnalyticsServiceBase$json = {
  '1': 'StudioAnalyticsService',
  '2': [
    {
      '1': 'GetChannelAnalytics',
      '2': '.tokuly.video.v1.GetChannelAnalyticsRequest',
      '3': '.tokuly.video.v1.GetChannelAnalyticsResponse'
    },
    {
      '1': 'GetVideoAnalytics',
      '2': '.tokuly.video.v1.GetVideoAnalyticsRequest',
      '3': '.tokuly.video.v1.GetVideoAnalyticsResponse'
    },
    {
      '1': 'GetRealtimeAnalytics',
      '2': '.tokuly.video.v1.GetRealtimeAnalyticsRequest',
      '3': '.tokuly.video.v1.GetRealtimeAnalyticsResponse'
    },
  ],
};

@$core.Deprecated('Use studioAnalyticsServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StudioAnalyticsServiceBase$messageJson = {
  '.tokuly.video.v1.GetChannelAnalyticsRequest':
      GetChannelAnalyticsRequest$json,
  '.tokuly.video.v1.DateRange': DateRange$json,
  '.tokuly.video.v1.GetChannelAnalyticsResponse':
      GetChannelAnalyticsResponse$json,
  '.tokuly.video.v1.AnalyticsTotals': AnalyticsTotals$json,
  '.tokuly.video.v1.DailyAnalytics': DailyAnalytics$json,
  '.tokuly.video.v1.TrafficSourceStats': TrafficSourceStats$json,
  '.tokuly.video.v1.VideoStats': VideoStats$json,
  '.tokuly.video.v1.VideoSummary': VideoSummary$json,
  '.tokuly.common.v1.Image': $1.Image$json,
  '.tokuly.common.v1.ImageVariant': $1.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $1.ChannelSummary$json,
  '.google.protobuf.Timestamp': $0.Timestamp$json,
  '.tokuly.video.v1.GetVideoAnalyticsRequest': GetVideoAnalyticsRequest$json,
  '.tokuly.video.v1.GetVideoAnalyticsResponse': GetVideoAnalyticsResponse$json,
  '.tokuly.video.v1.GetRealtimeAnalyticsRequest':
      GetRealtimeAnalyticsRequest$json,
  '.tokuly.video.v1.GetRealtimeAnalyticsResponse':
      GetRealtimeAnalyticsResponse$json,
};

/// Descriptor for `StudioAnalyticsService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List studioAnalyticsServiceDescriptor = $convert.base64Decode(
    'ChZTdHVkaW9BbmFseXRpY3NTZXJ2aWNlEnAKE0dldENoYW5uZWxBbmFseXRpY3MSKy50b2t1bH'
    'kudmlkZW8udjEuR2V0Q2hhbm5lbEFuYWx5dGljc1JlcXVlc3QaLC50b2t1bHkudmlkZW8udjEu'
    'R2V0Q2hhbm5lbEFuYWx5dGljc1Jlc3BvbnNlEmoKEUdldFZpZGVvQW5hbHl0aWNzEikudG9rdW'
    'x5LnZpZGVvLnYxLkdldFZpZGVvQW5hbHl0aWNzUmVxdWVzdBoqLnRva3VseS52aWRlby52MS5H'
    'ZXRWaWRlb0FuYWx5dGljc1Jlc3BvbnNlEnMKFEdldFJlYWx0aW1lQW5hbHl0aWNzEiwudG9rdW'
    'x5LnZpZGVvLnYxLkdldFJlYWx0aW1lQW5hbHl0aWNzUmVxdWVzdBotLnRva3VseS52aWRlby52'
    'MS5HZXRSZWFsdGltZUFuYWx5dGljc1Jlc3BvbnNl');
