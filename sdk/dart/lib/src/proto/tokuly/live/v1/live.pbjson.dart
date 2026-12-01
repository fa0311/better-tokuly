// This is a generated file - do not edit.
//
// Generated from tokuly/live/v1/live.proto.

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
import '../../media/v1/media.pbjson.dart' as $2;

@$core.Deprecated('Use streamStatusDescriptor instead')
const StreamStatus$json = {
  '1': 'StreamStatus',
  '2': [
    {'1': 'STREAM_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'STREAM_STATUS_UPCOMING', '2': 1},
    {'1': 'STREAM_STATUS_LIVE', '2': 2},
    {'1': 'STREAM_STATUS_ENDED', '2': 3},
  ],
};

/// Descriptor for `StreamStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List streamStatusDescriptor = $convert.base64Decode(
    'CgxTdHJlYW1TdGF0dXMSHQoZU1RSRUFNX1NUQVRVU19VTlNQRUNJRklFRBAAEhoKFlNUUkVBTV'
    '9TVEFUVVNfVVBDT01JTkcQARIWChJTVFJFQU1fU1RBVFVTX0xJVkUQAhIXChNTVFJFQU1fU1RB'
    'VFVTX0VOREVEEAM=');

@$core.Deprecated('Use archiveStatusDescriptor instead')
const ArchiveStatus$json = {
  '1': 'ArchiveStatus',
  '2': [
    {'1': 'ARCHIVE_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'ARCHIVE_STATUS_NONE', '2': 1},
    {'1': 'ARCHIVE_STATUS_PENDING', '2': 2},
    {'1': 'ARCHIVE_STATUS_PROCESSING', '2': 3},
    {'1': 'ARCHIVE_STATUS_READY', '2': 4},
    {'1': 'ARCHIVE_STATUS_FAILED', '2': 5},
  ],
};

/// Descriptor for `ArchiveStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List archiveStatusDescriptor = $convert.base64Decode(
    'Cg1BcmNoaXZlU3RhdHVzEh4KGkFSQ0hJVkVfU1RBVFVTX1VOU1BFQ0lGSUVEEAASFwoTQVJDSE'
    'lWRV9TVEFUVVNfTk9ORRABEhoKFkFSQ0hJVkVfU1RBVFVTX1BFTkRJTkcQAhIdChlBUkNISVZF'
    'X1NUQVRVU19QUk9DRVNTSU5HEAMSGAoUQVJDSElWRV9TVEFUVVNfUkVBRFkQBBIZChVBUkNISV'
    'ZFX1NUQVRVU19GQUlMRUQQBQ==');

@$core.Deprecated('Use endReasonDescriptor instead')
const EndReason$json = {
  '1': 'EndReason',
  '2': [
    {'1': 'END_REASON_UNSPECIFIED', '2': 0},
    {'1': 'END_REASON_STREAMER', '2': 1},
    {'1': 'END_REASON_ENCODER_GONE', '2': 2},
    {'1': 'END_REASON_TOO_LONG', '2': 3},
    {'1': 'END_REASON_RAID', '2': 4},
    {'1': 'END_REASON_REMOVED', '2': 5},
  ],
};

/// Descriptor for `EndReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List endReasonDescriptor = $convert.base64Decode(
    'CglFbmRSZWFzb24SGgoWRU5EX1JFQVNPTl9VTlNQRUNJRklFRBAAEhcKE0VORF9SRUFTT05fU1'
    'RSRUFNRVIQARIbChdFTkRfUkVBU09OX0VOQ09ERVJfR09ORRACEhcKE0VORF9SRUFTT05fVE9P'
    'X0xPTkcQAxITCg9FTkRfUkVBU09OX1JBSUQQBBIWChJFTkRfUkVBU09OX1JFTU9WRUQQBQ==');

@$core.Deprecated('Use chatAudienceDescriptor instead')
const ChatAudience$json = {
  '1': 'ChatAudience',
  '2': [
    {'1': 'CHAT_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'CHAT_AUDIENCE_EVERYONE', '2': 1},
    {'1': 'CHAT_AUDIENCE_MEMBERS', '2': 2},
    {'1': 'CHAT_AUDIENCE_SUBSCRIBERS', '2': 3},
  ],
};

/// Descriptor for `ChatAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List chatAudienceDescriptor = $convert.base64Decode(
    'CgxDaGF0QXVkaWVuY2USHQoZQ0hBVF9BVURJRU5DRV9VTlNQRUNJRklFRBAAEhoKFkNIQVRfQV'
    'VESUVOQ0VfRVZFUllPTkUQARIZChVDSEFUX0FVRElFTkNFX01FTUJFUlMQAhIdChlDSEFUX0FV'
    'RElFTkNFX1NVQlNDUklCRVJTEAM=');

@$core.Deprecated('Use linkPolicyDescriptor instead')
const LinkPolicy$json = {
  '1': 'LinkPolicy',
  '2': [
    {'1': 'LINK_POLICY_UNSPECIFIED', '2': 0},
    {'1': 'LINK_POLICY_ALLOW', '2': 1},
    {'1': 'LINK_POLICY_BLOCK', '2': 2},
  ],
};

/// Descriptor for `LinkPolicy`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List linkPolicyDescriptor = $convert.base64Decode(
    'CgpMaW5rUG9saWN5EhsKF0xJTktfUE9MSUNZX1VOU1BFQ0lGSUVEEAASFQoRTElOS19QT0xJQ1'
    'lfQUxMT1cQARIVChFMSU5LX1BPTElDWV9CTE9DSxAC');

@$core.Deprecated('Use raidPolicyDescriptor instead')
const RaidPolicy$json = {
  '1': 'RaidPolicy',
  '2': [
    {'1': 'RAID_POLICY_UNSPECIFIED', '2': 0},
    {'1': 'RAID_POLICY_EVERYONE', '2': 1},
    {'1': 'RAID_POLICY_FRIENDS', '2': 2},
    {'1': 'RAID_POLICY_NOBODY', '2': 3},
  ],
};

/// Descriptor for `RaidPolicy`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List raidPolicyDescriptor = $convert.base64Decode(
    'CgpSYWlkUG9saWN5EhsKF1JBSURfUE9MSUNZX1VOU1BFQ0lGSUVEEAASGAoUUkFJRF9QT0xJQ1'
    'lfRVZFUllPTkUQARIXChNSQUlEX1BPTElDWV9GUklFTkRTEAISFgoSUkFJRF9QT0xJQ1lfTk9C'
    'T0RZEAM=');

@$core.Deprecated('Use chatMessageKindDescriptor instead')
const ChatMessageKind$json = {
  '1': 'ChatMessageKind',
  '2': [
    {'1': 'CHAT_MESSAGE_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CHAT_MESSAGE_KIND_TEXT', '2': 1},
    {'1': 'CHAT_MESSAGE_KIND_STAMP', '2': 2},
    {'1': 'CHAT_MESSAGE_KIND_GIFT', '2': 3},
    {'1': 'CHAT_MESSAGE_KIND_NOTICE', '2': 4},
  ],
};

/// Descriptor for `ChatMessageKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List chatMessageKindDescriptor = $convert.base64Decode(
    'Cg9DaGF0TWVzc2FnZUtpbmQSIQodQ0hBVF9NRVNTQUdFX0tJTkRfVU5TUEVDSUZJRUQQABIaCh'
    'ZDSEFUX01FU1NBR0VfS0lORF9URVhUEAESGwoXQ0hBVF9NRVNTQUdFX0tJTkRfU1RBTVAQAhIa'
    'ChZDSEFUX01FU1NBR0VfS0lORF9HSUZUEAMSHAoYQ0hBVF9NRVNTQUdFX0tJTkRfTk9USUNFEA'
    'Q=');

@$core.Deprecated('Use chatRoleDescriptor instead')
const ChatRole$json = {
  '1': 'ChatRole',
  '2': [
    {'1': 'CHAT_ROLE_UNSPECIFIED', '2': 0},
    {'1': 'CHAT_ROLE_VIEWER', '2': 1},
    {'1': 'CHAT_ROLE_SUBSCRIBER', '2': 2},
    {'1': 'CHAT_ROLE_MODERATOR', '2': 3},
    {'1': 'CHAT_ROLE_OWNER', '2': 4},
  ],
};

/// Descriptor for `ChatRole`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List chatRoleDescriptor = $convert.base64Decode(
    'CghDaGF0Um9sZRIZChVDSEFUX1JPTEVfVU5TUEVDSUZJRUQQABIUChBDSEFUX1JPTEVfVklFV0'
    'VSEAESGAoUQ0hBVF9ST0xFX1NVQlNDUklCRVIQAhIXChNDSEFUX1JPTEVfTU9ERVJBVE9SEAMS'
    'EwoPQ0hBVF9ST0xFX09XTkVSEAQ=');

@$core.Deprecated('Use chatNoticeKindDescriptor instead')
const ChatNoticeKind$json = {
  '1': 'ChatNoticeKind',
  '2': [
    {'1': 'CHAT_NOTICE_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CHAT_NOTICE_KIND_RAID', '2': 1},
  ],
};

/// Descriptor for `ChatNoticeKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List chatNoticeKindDescriptor = $convert.base64Decode(
    'Cg5DaGF0Tm90aWNlS2luZBIgChxDSEFUX05PVElDRV9LSU5EX1VOU1BFQ0lGSUVEEAASGQoVQ0'
    'hBVF9OT1RJQ0VfS0lORF9SQUlEEAE=');

@$core.Deprecated('Use clipStatusDescriptor instead')
const ClipStatus$json = {
  '1': 'ClipStatus',
  '2': [
    {'1': 'CLIP_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'CLIP_STATUS_PROCESSING', '2': 1},
    {'1': 'CLIP_STATUS_READY', '2': 2},
    {'1': 'CLIP_STATUS_FAILED', '2': 3},
  ],
};

/// Descriptor for `ClipStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List clipStatusDescriptor = $convert.base64Decode(
    'CgpDbGlwU3RhdHVzEhsKF0NMSVBfU1RBVFVTX1VOU1BFQ0lGSUVEEAASGgoWQ0xJUF9TVEFUVV'
    'NfUFJPQ0VTU0lORxABEhUKEUNMSVBfU1RBVFVTX1JFQURZEAISFgoSQ0xJUF9TVEFUVVNfRkFJ'
    'TEVEEAM=');

@$core.Deprecated('Use overlayKindDescriptor instead')
const OverlayKind$json = {
  '1': 'OverlayKind',
  '2': [
    {'1': 'OVERLAY_KIND_UNSPECIFIED', '2': 0},
    {'1': 'OVERLAY_KIND_CHAT_BOX', '2': 1},
    {'1': 'OVERLAY_KIND_ALERT_BOX', '2': 2},
    {'1': 'OVERLAY_KIND_GOAL', '2': 3},
    {'1': 'OVERLAY_KIND_POLL', '2': 4},
  ],
};

/// Descriptor for `OverlayKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List overlayKindDescriptor = $convert.base64Decode(
    'CgtPdmVybGF5S2luZBIcChhPVkVSTEFZX0tJTkRfVU5TUEVDSUZJRUQQABIZChVPVkVSTEFZX0'
    'tJTkRfQ0hBVF9CT1gQARIaChZPVkVSTEFZX0tJTkRfQUxFUlRfQk9YEAISFQoRT1ZFUkxBWV9L'
    'SU5EX0dPQUwQAxIVChFPVkVSTEFZX0tJTkRfUE9MTBAE');

@$core.Deprecated('Use goalKindDescriptor instead')
const GoalKind$json = {
  '1': 'GoalKind',
  '2': [
    {'1': 'GOAL_KIND_UNSPECIFIED', '2': 0},
    {'1': 'GOAL_KIND_COINS', '2': 1},
    {'1': 'GOAL_KIND_SUBSCRIBERS', '2': 2},
  ],
};

/// Descriptor for `GoalKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List goalKindDescriptor = $convert.base64Decode(
    'CghHb2FsS2luZBIZChVHT0FMX0tJTkRfVU5TUEVDSUZJRUQQABITCg9HT0FMX0tJTkRfQ09JTl'
    'MQARIZChVHT0FMX0tJTkRfU1VCU0NSSUJFUlMQAg==');

@$core.Deprecated('Use alertKindDescriptor instead')
const AlertKind$json = {
  '1': 'AlertKind',
  '2': [
    {'1': 'ALERT_KIND_UNSPECIFIED', '2': 0},
    {'1': 'ALERT_KIND_GIFT', '2': 1},
    {'1': 'ALERT_KIND_SUBSCRIBER', '2': 2},
    {'1': 'ALERT_KIND_RAID', '2': 3},
  ],
};

/// Descriptor for `AlertKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List alertKindDescriptor = $convert.base64Decode(
    'CglBbGVydEtpbmQSGgoWQUxFUlRfS0lORF9VTlNQRUNJRklFRBAAEhMKD0FMRVJUX0tJTkRfR0'
    'lGVBABEhkKFUFMRVJUX0tJTkRfU1VCU0NSSUJFUhACEhMKD0FMRVJUX0tJTkRfUkFJRBAD');

@$core.Deprecated('Use chatSettingsDescriptor instead')
const ChatSettings$json = {
  '1': 'ChatSettings',
  '2': [
    {'1': 'enabled', '3': 1, '4': 1, '5': 8, '10': 'enabled'},
    {'1': 'slow_mode_seconds', '3': 2, '4': 1, '5': 5, '10': 'slowModeSeconds'},
    {
      '1': 'audience',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.ChatAudience',
      '10': 'audience'
    },
    {
      '1': 'min_account_age_minutes',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'minAccountAgeMinutes'
    },
    {
      '1': 'link_policy',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.LinkPolicy',
      '10': 'linkPolicy'
    },
    {'1': 'stamps_enabled', '3': 6, '4': 1, '5': 8, '10': 'stampsEnabled'},
  ],
};

/// Descriptor for `ChatSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatSettingsDescriptor = $convert.base64Decode(
    'CgxDaGF0U2V0dGluZ3MSGAoHZW5hYmxlZBgBIAEoCFIHZW5hYmxlZBIqChFzbG93X21vZGVfc2'
    'Vjb25kcxgCIAEoBVIPc2xvd01vZGVTZWNvbmRzEjgKCGF1ZGllbmNlGAMgASgOMhwudG9rdWx5'
    'LmxpdmUudjEuQ2hhdEF1ZGllbmNlUghhdWRpZW5jZRI1ChdtaW5fYWNjb3VudF9hZ2VfbWludX'
    'RlcxgEIAEoBVIUbWluQWNjb3VudEFnZU1pbnV0ZXMSOwoLbGlua19wb2xpY3kYBSABKA4yGi50'
    'b2t1bHkubGl2ZS52MS5MaW5rUG9saWN5UgpsaW5rUG9saWN5EiUKDnN0YW1wc19lbmFibGVkGA'
    'YgASgIUg1zdGFtcHNFbmFibGVk');

@$core.Deprecated('Use streamSummaryDescriptor instead')
const StreamSummary$json = {
  '1': 'StreamSummary',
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
    {
      '1': 'channel',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {
      '1': 'status',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.StreamStatus',
      '10': 'status'
    },
    {
      '1': 'visibility',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {
      '1': 'category',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoCategory',
      '10': 'category'
    },
    {'1': 'game', '3': 9, '4': 1, '5': 9, '10': 'game'},
    {'1': 'viewer_count', '3': 10, '4': 1, '5': 3, '10': 'viewerCount'},
    {
      '1': 'peak_viewer_count',
      '3': 11,
      '4': 1,
      '5': 3,
      '10': 'peakViewerCount'
    },
    {'1': 'like_count', '3': 12, '4': 1, '5': 3, '10': 'likeCount'},
    {
      '1': 'scheduled_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
    {
      '1': 'started_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'ended_at',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
    {'1': 'low_latency', '3': 16, '4': 1, '5': 8, '10': 'lowLatency'},
    {
      '1': 'created_at',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `StreamSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streamSummaryDescriptor = $convert.base64Decode(
    'Cg1TdHJlYW1TdW1tYXJ5Eg4KAmlkGAEgASgJUgJpZBIZCghzaG9ydF9pZBgCIAEoCVIHc2hvcn'
    'RJZBIUCgV0aXRsZRgDIAEoCVIFdGl0bGUSNQoJdGh1bWJuYWlsGAQgASgLMhcudG9rdWx5LmNv'
    'bW1vbi52MS5JbWFnZVIJdGh1bWJuYWlsEjoKB2NoYW5uZWwYBSABKAsyIC50b2t1bHkuY29tbW'
    '9uLnYxLkNoYW5uZWxTdW1tYXJ5UgdjaGFubmVsEjQKBnN0YXR1cxgGIAEoDjIcLnRva3VseS5s'
    'aXZlLnYxLlN0cmVhbVN0YXR1c1IGc3RhdHVzEjwKCnZpc2liaWxpdHkYByABKA4yHC50b2t1bH'
    'kuY29tbW9uLnYxLlZpc2liaWxpdHlSCnZpc2liaWxpdHkSOgoIY2F0ZWdvcnkYCCABKA4yHi50'
    'b2t1bHkudmlkZW8udjEuVmlkZW9DYXRlZ29yeVIIY2F0ZWdvcnkSEgoEZ2FtZRgJIAEoCVIEZ2'
    'FtZRIhCgx2aWV3ZXJfY291bnQYCiABKANSC3ZpZXdlckNvdW50EioKEXBlYWtfdmlld2VyX2Nv'
    'dW50GAsgASgDUg9wZWFrVmlld2VyQ291bnQSHQoKbGlrZV9jb3VudBgMIAEoA1IJbGlrZUNvdW'
    '50Ej0KDHNjaGVkdWxlZF9hdBgNIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSC3Nj'
    'aGVkdWxlZEF0EjkKCnN0YXJ0ZWRfYXQYDiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW'
    '1wUglzdGFydGVkQXQSNQoIZW5kZWRfYXQYDyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0'
    'YW1wUgdlbmRlZEF0Eh8KC2xvd19sYXRlbmN5GBAgASgIUgpsb3dMYXRlbmN5EjkKCmNyZWF0ZW'
    'RfYXQYESABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQ=');

@$core.Deprecated('Use playbackDescriptor instead')
const Playback$json = {
  '1': 'Playback',
  '2': [
    {'1': 'hls_url', '3': 1, '4': 1, '5': 9, '10': 'hlsUrl'},
    {'1': 'whep_url', '3': 2, '4': 1, '5': 9, '10': 'whepUrl'},
    {'1': 'dvr_list_url', '3': 3, '4': 1, '5': 9, '10': 'dvrListUrl'},
    {'1': 'dvr_get_url', '3': 4, '4': 1, '5': 9, '10': 'dvrGetUrl'},
    {
      '1': 'dvr_window_seconds',
      '3': 5,
      '4': 1,
      '5': 5,
      '10': 'dvrWindowSeconds'
    },
    {'1': 'token', '3': 6, '4': 1, '5': 9, '10': 'token'},
    {
      '1': 'expires_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `Playback`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List playbackDescriptor = $convert.base64Decode(
    'CghQbGF5YmFjaxIXCgdobHNfdXJsGAEgASgJUgZobHNVcmwSGQoId2hlcF91cmwYAiABKAlSB3'
    'doZXBVcmwSIAoMZHZyX2xpc3RfdXJsGAMgASgJUgpkdnJMaXN0VXJsEh4KC2R2cl9nZXRfdXJs'
    'GAQgASgJUglkdnJHZXRVcmwSLAoSZHZyX3dpbmRvd19zZWNvbmRzGAUgASgFUhBkdnJXaW5kb3'
    'dTZWNvbmRzEhQKBXRva2VuGAYgASgJUgV0b2tlbhI5CgpleHBpcmVzX2F0GAcgASgLMhouZ29v'
    'Z2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJZXhwaXJlc0F0');

@$core.Deprecated('Use streamViewerStateDescriptor instead')
const StreamViewerState$json = {
  '1': 'StreamViewerState',
  '2': [
    {'1': 'is_owner', '3': 1, '4': 1, '5': 8, '10': 'isOwner'},
    {'1': 'is_moderator', '3': 2, '4': 1, '5': 8, '10': 'isModerator'},
    {'1': 'reminder_set', '3': 3, '4': 1, '5': 8, '10': 'reminderSet'},
    {'1': 'subscribed', '3': 4, '4': 1, '5': 8, '10': 'subscribed'},
    {'1': 'can_chat', '3': 5, '4': 1, '5': 8, '10': 'canChat'},
    {'1': 'chat_block_reason', '3': 6, '4': 1, '5': 9, '10': 'chatBlockReason'},
    {
      '1': 'chat_blocked_until',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'chatBlockedUntil'
    },
  ],
};

/// Descriptor for `StreamViewerState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streamViewerStateDescriptor = $convert.base64Decode(
    'ChFTdHJlYW1WaWV3ZXJTdGF0ZRIZCghpc19vd25lchgBIAEoCFIHaXNPd25lchIhCgxpc19tb2'
    'RlcmF0b3IYAiABKAhSC2lzTW9kZXJhdG9yEiEKDHJlbWluZGVyX3NldBgDIAEoCFILcmVtaW5k'
    'ZXJTZXQSHgoKc3Vic2NyaWJlZBgEIAEoCFIKc3Vic2NyaWJlZBIZCghjYW5fY2hhdBgFIAEoCF'
    'IHY2FuQ2hhdBIqChFjaGF0X2Jsb2NrX3JlYXNvbhgGIAEoCVIPY2hhdEJsb2NrUmVhc29uEkgK'
    'EmNoYXRfYmxvY2tlZF91bnRpbBgHIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSEG'
    'NoYXRCbG9ja2VkVW50aWw=');

@$core.Deprecated('Use streamStudioInfoDescriptor instead')
const StreamStudioInfo$json = {
  '1': 'StreamStudioInfo',
  '2': [
    {
      '1': 'encoder_connected',
      '3': 1,
      '4': 1,
      '5': 8,
      '10': 'encoderConnected'
    },
    {'1': 'encoder_protocol', '3': 2, '4': 1, '5': 9, '10': 'encoderProtocol'},
    {'1': 'auto_start', '3': 3, '4': 1, '5': 8, '10': 'autoStart'},
    {'1': 'gift_coins', '3': 4, '4': 1, '5': 3, '10': 'giftCoins'},
    {'1': 'gift_count', '3': 5, '4': 1, '5': 3, '10': 'giftCount'},
    {
      '1': 'chat_message_count',
      '3': 6,
      '4': 1,
      '5': 3,
      '10': 'chatMessageCount'
    },
    {'1': 'new_subscribers', '3': 7, '4': 1, '5': 3, '10': 'newSubscribers'},
    {'1': 'archive_error', '3': 8, '4': 1, '5': 9, '10': 'archiveError'},
    {
      '1': 'end_reason',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.EndReason',
      '10': 'endReason'
    },
    {'1': 'circle_id', '3': 10, '4': 1, '5': 9, '10': 'circleId'},
    {
      '1': 'gifts_age_restricted',
      '3': 11,
      '4': 1,
      '5': 8,
      '10': 'giftsAgeRestricted'
    },
  ],
};

/// Descriptor for `StreamStudioInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streamStudioInfoDescriptor = $convert.base64Decode(
    'ChBTdHJlYW1TdHVkaW9JbmZvEisKEWVuY29kZXJfY29ubmVjdGVkGAEgASgIUhBlbmNvZGVyQ2'
    '9ubmVjdGVkEikKEGVuY29kZXJfcHJvdG9jb2wYAiABKAlSD2VuY29kZXJQcm90b2NvbBIdCgph'
    'dXRvX3N0YXJ0GAMgASgIUglhdXRvU3RhcnQSHQoKZ2lmdF9jb2lucxgEIAEoA1IJZ2lmdENvaW'
    '5zEh0KCmdpZnRfY291bnQYBSABKANSCWdpZnRDb3VudBIsChJjaGF0X21lc3NhZ2VfY291bnQY'
    'BiABKANSEGNoYXRNZXNzYWdlQ291bnQSJwoPbmV3X3N1YnNjcmliZXJzGAcgASgDUg5uZXdTdW'
    'JzY3JpYmVycxIjCg1hcmNoaXZlX2Vycm9yGAggASgJUgxhcmNoaXZlRXJyb3ISOAoKZW5kX3Jl'
    'YXNvbhgJIAEoDjIZLnRva3VseS5saXZlLnYxLkVuZFJlYXNvblIJZW5kUmVhc29uEhsKCWNpcm'
    'NsZV9pZBgKIAEoCVIIY2lyY2xlSWQSMAoUZ2lmdHNfYWdlX3Jlc3RyaWN0ZWQYCyABKAhSEmdp'
    'ZnRzQWdlUmVzdHJpY3RlZA==');

@$core.Deprecated('Use streamDescriptor instead')
const Stream$json = {
  '1': 'Stream',
  '2': [
    {
      '1': 'summary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'summary'
    },
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'tags', '3': 3, '4': 3, '5': 9, '10': 'tags'},
    {'1': 'dvr_enabled', '3': 4, '4': 1, '5': 8, '10': 'dvrEnabled'},
    {'1': 'auto_archive', '3': 5, '4': 1, '5': 8, '10': 'autoArchive'},
    {'1': 'gifts_enabled', '3': 6, '4': 1, '5': 8, '10': 'giftsEnabled'},
    {
      '1': 'chat',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatSettings',
      '10': 'chat'
    },
    {
      '1': 'playback',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Playback',
      '10': 'playback'
    },
    {
      '1': 'pinned_message',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'pinnedMessage'
    },
    {
      '1': 'highlighted_gifts',
      '3': 10,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'highlightedGifts'
    },
    {
      '1': 'active_poll',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Poll',
      '10': 'activePoll'
    },
    {
      '1': 'archive_status',
      '3': 12,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.ArchiveStatus',
      '10': 'archiveStatus'
    },
    {'1': 'archive_video_id', '3': 13, '4': 1, '5': 9, '10': 'archiveVideoId'},
    {
      '1': 'raid_target_stream_id',
      '3': 14,
      '4': 1,
      '5': 9,
      '10': 'raidTargetStreamId'
    },
    {
      '1': 'viewer',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamViewerState',
      '10': 'viewer'
    },
    {
      '1': 'studio',
      '3': 16,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamStudioInfo',
      '10': 'studio'
    },
    {'1': 'realtime_topic', '3': 17, '4': 1, '5': 9, '10': 'realtimeTopic'},
    {
      '1': 'report_interval_seconds',
      '3': 18,
      '4': 1,
      '5': 5,
      '10': 'reportIntervalSeconds'
    },
  ],
};

/// Descriptor for `Stream`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streamDescriptor = $convert.base64Decode(
    'CgZTdHJlYW0SNwoHc3VtbWFyeRgBIAEoCzIdLnRva3VseS5saXZlLnYxLlN0cmVhbVN1bW1hcn'
    'lSB3N1bW1hcnkSIAoLZGVzY3JpcHRpb24YAiABKAlSC2Rlc2NyaXB0aW9uEhIKBHRhZ3MYAyAD'
    'KAlSBHRhZ3MSHwoLZHZyX2VuYWJsZWQYBCABKAhSCmR2ckVuYWJsZWQSIQoMYXV0b19hcmNoaX'
    'ZlGAUgASgIUgthdXRvQXJjaGl2ZRIjCg1naWZ0c19lbmFibGVkGAYgASgIUgxnaWZ0c0VuYWJs'
    'ZWQSMAoEY2hhdBgHIAEoCzIcLnRva3VseS5saXZlLnYxLkNoYXRTZXR0aW5nc1IEY2hhdBI0Cg'
    'hwbGF5YmFjaxgIIAEoCzIYLnRva3VseS5saXZlLnYxLlBsYXliYWNrUghwbGF5YmFjaxJCCg5w'
    'aW5uZWRfbWVzc2FnZRgJIAEoCzIbLnRva3VseS5saXZlLnYxLkNoYXRNZXNzYWdlUg1waW5uZW'
    'RNZXNzYWdlEkgKEWhpZ2hsaWdodGVkX2dpZnRzGAogAygLMhsudG9rdWx5LmxpdmUudjEuQ2hh'
    'dE1lc3NhZ2VSEGhpZ2hsaWdodGVkR2lmdHMSNQoLYWN0aXZlX3BvbGwYCyABKAsyFC50b2t1bH'
    'kubGl2ZS52MS5Qb2xsUgphY3RpdmVQb2xsEkQKDmFyY2hpdmVfc3RhdHVzGAwgASgOMh0udG9r'
    'dWx5LmxpdmUudjEuQXJjaGl2ZVN0YXR1c1INYXJjaGl2ZVN0YXR1cxIoChBhcmNoaXZlX3ZpZG'
    'VvX2lkGA0gASgJUg5hcmNoaXZlVmlkZW9JZBIxChVyYWlkX3RhcmdldF9zdHJlYW1faWQYDiAB'
    'KAlSEnJhaWRUYXJnZXRTdHJlYW1JZBI5CgZ2aWV3ZXIYDyABKAsyIS50b2t1bHkubGl2ZS52MS'
    '5TdHJlYW1WaWV3ZXJTdGF0ZVIGdmlld2VyEjgKBnN0dWRpbxgQIAEoCzIgLnRva3VseS5saXZl'
    'LnYxLlN0cmVhbVN0dWRpb0luZm9SBnN0dWRpbxIlCg5yZWFsdGltZV90b3BpYxgRIAEoCVINcm'
    'VhbHRpbWVUb3BpYxI2ChdyZXBvcnRfaW50ZXJ2YWxfc2Vjb25kcxgSIAEoBVIVcmVwb3J0SW50'
    'ZXJ2YWxTZWNvbmRz');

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

@$core.Deprecated('Use createStreamRequestDescriptor instead')
const CreateStreamRequest$json = {
  '1': 'CreateStreamRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'tags', '3': 4, '4': 3, '5': 9, '10': 'tags'},
    {
      '1': 'category',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoCategory',
      '10': 'category'
    },
    {'1': 'game', '3': 6, '4': 1, '5': 9, '10': 'game'},
    {
      '1': 'thumbnail_asset_id',
      '3': 7,
      '4': 1,
      '5': 9,
      '10': 'thumbnailAssetId'
    },
    {
      '1': 'visibility',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {
      '1': 'scheduled_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
    {
      '1': 'low_latency',
      '3': 10,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'lowLatency',
      '17': true
    },
    {
      '1': 'dvr_enabled',
      '3': 11,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'dvrEnabled',
      '17': true
    },
    {
      '1': 'auto_archive',
      '3': 12,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'autoArchive',
      '17': true
    },
    {
      '1': 'auto_start',
      '3': 13,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'autoStart',
      '17': true
    },
    {
      '1': 'gifts_enabled',
      '3': 14,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'giftsEnabled',
      '17': true
    },
    {
      '1': 'chat',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatSettings',
      '10': 'chat'
    },
    {'1': 'circle_id', '3': 16, '4': 1, '5': 9, '10': 'circleId'},
  ],
  '8': [
    {'1': '_low_latency'},
    {'1': '_dvr_enabled'},
    {'1': '_auto_archive'},
    {'1': '_auto_start'},
    {'1': '_gifts_enabled'},
  ],
};

/// Descriptor for `CreateStreamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createStreamRequestDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVTdHJlYW1SZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZBIUCg'
    'V0aXRsZRgCIAEoCVIFdGl0bGUSIAoLZGVzY3JpcHRpb24YAyABKAlSC2Rlc2NyaXB0aW9uEhIK'
    'BHRhZ3MYBCADKAlSBHRhZ3MSOgoIY2F0ZWdvcnkYBSABKA4yHi50b2t1bHkudmlkZW8udjEuVm'
    'lkZW9DYXRlZ29yeVIIY2F0ZWdvcnkSEgoEZ2FtZRgGIAEoCVIEZ2FtZRIsChJ0aHVtYm5haWxf'
    'YXNzZXRfaWQYByABKAlSEHRodW1ibmFpbEFzc2V0SWQSPAoKdmlzaWJpbGl0eRgIIAEoDjIcLn'
    'Rva3VseS5jb21tb24udjEuVmlzaWJpbGl0eVIKdmlzaWJpbGl0eRI9CgxzY2hlZHVsZWRfYXQY'
    'CSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgtzY2hlZHVsZWRBdBIkCgtsb3dfbG'
    'F0ZW5jeRgKIAEoCEgAUgpsb3dMYXRlbmN5iAEBEiQKC2R2cl9lbmFibGVkGAsgASgISAFSCmR2'
    'ckVuYWJsZWSIAQESJgoMYXV0b19hcmNoaXZlGAwgASgISAJSC2F1dG9BcmNoaXZliAEBEiIKCm'
    'F1dG9fc3RhcnQYDSABKAhIA1IJYXV0b1N0YXJ0iAEBEigKDWdpZnRzX2VuYWJsZWQYDiABKAhI'
    'BFIMZ2lmdHNFbmFibGVkiAEBEjAKBGNoYXQYDyABKAsyHC50b2t1bHkubGl2ZS52MS5DaGF0U2'
    'V0dGluZ3NSBGNoYXQSGwoJY2lyY2xlX2lkGBAgASgJUghjaXJjbGVJZEIOCgxfbG93X2xhdGVu'
    'Y3lCDgoMX2R2cl9lbmFibGVkQg8KDV9hdXRvX2FyY2hpdmVCDQoLX2F1dG9fc3RhcnRCEAoOX2'
    'dpZnRzX2VuYWJsZWQ=');

@$core.Deprecated('Use createStreamResponseDescriptor instead')
const CreateStreamResponse$json = {
  '1': 'CreateStreamResponse',
  '2': [
    {
      '1': 'stream',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Stream',
      '10': 'stream'
    },
  ],
};

/// Descriptor for `CreateStreamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createStreamResponseDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVTdHJlYW1SZXNwb25zZRIuCgZzdHJlYW0YASABKAsyFi50b2t1bHkubGl2ZS52MS'
    '5TdHJlYW1SBnN0cmVhbQ==');

@$core.Deprecated('Use updateStreamRequestDescriptor instead')
const UpdateStreamRequest$json = {
  '1': 'UpdateStreamRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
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
      '6': '.tokuly.live.v1.TagList',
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
      '1': 'thumbnail_asset_id',
      '3': 7,
      '4': 1,
      '5': 9,
      '9': 4,
      '10': 'thumbnailAssetId',
      '17': true
    },
    {
      '1': 'visibility',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '9': 5,
      '10': 'visibility',
      '17': true
    },
    {
      '1': 'scheduled_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
    {'1': 'clear_schedule', '3': 10, '4': 1, '5': 8, '10': 'clearSchedule'},
    {
      '1': 'low_latency',
      '3': 11,
      '4': 1,
      '5': 8,
      '9': 6,
      '10': 'lowLatency',
      '17': true
    },
    {
      '1': 'dvr_enabled',
      '3': 12,
      '4': 1,
      '5': 8,
      '9': 7,
      '10': 'dvrEnabled',
      '17': true
    },
    {
      '1': 'auto_archive',
      '3': 13,
      '4': 1,
      '5': 8,
      '9': 8,
      '10': 'autoArchive',
      '17': true
    },
    {
      '1': 'auto_start',
      '3': 14,
      '4': 1,
      '5': 8,
      '9': 9,
      '10': 'autoStart',
      '17': true
    },
    {
      '1': 'gifts_enabled',
      '3': 15,
      '4': 1,
      '5': 8,
      '9': 10,
      '10': 'giftsEnabled',
      '17': true
    },
    {'1': 'circle_id', '3': 16, '4': 1, '5': 9, '10': 'circleId'},
  ],
  '8': [
    {'1': '_title'},
    {'1': '_description'},
    {'1': '_category'},
    {'1': '_game'},
    {'1': '_thumbnail_asset_id'},
    {'1': '_visibility'},
    {'1': '_low_latency'},
    {'1': '_dvr_enabled'},
    {'1': '_auto_archive'},
    {'1': '_auto_start'},
    {'1': '_gifts_enabled'},
  ],
};

/// Descriptor for `UpdateStreamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateStreamRequestDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVTdHJlYW1SZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQSGQoFdG'
    'l0bGUYAiABKAlIAFIFdGl0bGWIAQESJQoLZGVzY3JpcHRpb24YAyABKAlIAVILZGVzY3JpcHRp'
    'b26IAQESKwoEdGFncxgEIAEoCzIXLnRva3VseS5saXZlLnYxLlRhZ0xpc3RSBHRhZ3MSPwoIY2'
    'F0ZWdvcnkYBSABKA4yHi50b2t1bHkudmlkZW8udjEuVmlkZW9DYXRlZ29yeUgCUghjYXRlZ29y'
    'eYgBARIXCgRnYW1lGAYgASgJSANSBGdhbWWIAQESMQoSdGh1bWJuYWlsX2Fzc2V0X2lkGAcgAS'
    'gJSARSEHRodW1ibmFpbEFzc2V0SWSIAQESQQoKdmlzaWJpbGl0eRgIIAEoDjIcLnRva3VseS5j'
    'b21tb24udjEuVmlzaWJpbGl0eUgFUgp2aXNpYmlsaXR5iAEBEj0KDHNjaGVkdWxlZF9hdBgJIA'
    'EoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSC3NjaGVkdWxlZEF0EiUKDmNsZWFyX3Nj'
    'aGVkdWxlGAogASgIUg1jbGVhclNjaGVkdWxlEiQKC2xvd19sYXRlbmN5GAsgASgISAZSCmxvd0'
    'xhdGVuY3mIAQESJAoLZHZyX2VuYWJsZWQYDCABKAhIB1IKZHZyRW5hYmxlZIgBARImCgxhdXRv'
    'X2FyY2hpdmUYDSABKAhICFILYXV0b0FyY2hpdmWIAQESIgoKYXV0b19zdGFydBgOIAEoCEgJUg'
    'lhdXRvU3RhcnSIAQESKAoNZ2lmdHNfZW5hYmxlZBgPIAEoCEgKUgxnaWZ0c0VuYWJsZWSIAQES'
    'GwoJY2lyY2xlX2lkGBAgASgJUghjaXJjbGVJZEIICgZfdGl0bGVCDgoMX2Rlc2NyaXB0aW9uQg'
    'sKCV9jYXRlZ29yeUIHCgVfZ2FtZUIVChNfdGh1bWJuYWlsX2Fzc2V0X2lkQg0KC192aXNpYmls'
    'aXR5Qg4KDF9sb3dfbGF0ZW5jeUIOCgxfZHZyX2VuYWJsZWRCDwoNX2F1dG9fYXJjaGl2ZUINCg'
    'tfYXV0b19zdGFydEIQCg5fZ2lmdHNfZW5hYmxlZA==');

@$core.Deprecated('Use updateStreamResponseDescriptor instead')
const UpdateStreamResponse$json = {
  '1': 'UpdateStreamResponse',
  '2': [
    {
      '1': 'stream',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Stream',
      '10': 'stream'
    },
  ],
};

/// Descriptor for `UpdateStreamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateStreamResponseDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVTdHJlYW1SZXNwb25zZRIuCgZzdHJlYW0YASABKAsyFi50b2t1bHkubGl2ZS52MS'
    '5TdHJlYW1SBnN0cmVhbQ==');

@$core.Deprecated('Use deleteStreamRequestDescriptor instead')
const DeleteStreamRequest$json = {
  '1': 'DeleteStreamRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `DeleteStreamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteStreamRequestDescriptor =
    $convert.base64Decode(
        'ChNEZWxldGVTdHJlYW1SZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQ=');

@$core.Deprecated('Use deleteStreamResponseDescriptor instead')
const DeleteStreamResponse$json = {
  '1': 'DeleteStreamResponse',
};

/// Descriptor for `DeleteStreamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteStreamResponseDescriptor =
    $convert.base64Decode('ChREZWxldGVTdHJlYW1SZXNwb25zZQ==');

@$core.Deprecated('Use getStreamRequestDescriptor instead')
const GetStreamRequest$json = {
  '1': 'GetStreamRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `GetStreamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStreamRequestDescriptor = $convert.base64Decode(
    'ChBHZXRTdHJlYW1SZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQ=');

@$core.Deprecated('Use getStreamResponseDescriptor instead')
const GetStreamResponse$json = {
  '1': 'GetStreamResponse',
  '2': [
    {
      '1': 'stream',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Stream',
      '10': 'stream'
    },
  ],
};

/// Descriptor for `GetStreamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStreamResponseDescriptor = $convert.base64Decode(
    'ChFHZXRTdHJlYW1SZXNwb25zZRIuCgZzdHJlYW0YASABKAsyFi50b2t1bHkubGl2ZS52MS5TdH'
    'JlYW1SBnN0cmVhbQ==');

@$core.Deprecated('Use listChannelStreamsRequestDescriptor instead')
const ListChannelStreamsRequest$json = {
  '1': 'ListChannelStreamsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.StreamStatus',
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

/// Descriptor for `ListChannelStreamsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelStreamsRequestDescriptor = $convert.base64Decode(
    'ChlMaXN0Q2hhbm5lbFN0cmVhbXNSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZW'
    'xJZBJQCgZzdGF0dXMYAiABKA4yHC50b2t1bHkubGl2ZS52MS5TdHJlYW1TdGF0dXNCGrpIBYIB'
    'AhABgrUYDlNUQVRVU19JTlZBTElEUgZzdGF0dXMSMQoEcGFnZRgDIAEoCzIdLnRva3VseS5jb2'
    '1tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listChannelStreamsResponseDescriptor instead')
const ListChannelStreamsResponse$json = {
  '1': 'ListChannelStreamsResponse',
  '2': [
    {
      '1': 'streams',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'streams'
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

/// Descriptor for `ListChannelStreamsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelStreamsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0Q2hhbm5lbFN0cmVhbXNSZXNwb25zZRI3CgdzdHJlYW1zGAEgAygLMh0udG9rdWx5Lm'
        'xpdmUudjEuU3RyZWFtU3VtbWFyeVIHc3RyZWFtcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNv'
        'bW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listLiveStreamsRequestDescriptor instead')
const ListLiveStreamsRequest$json = {
  '1': 'ListLiveStreamsRequest',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.video.v1.VideoCategory',
      '10': 'category'
    },
    {'1': 'game', '3': 2, '4': 1, '5': 9, '10': 'game'},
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

/// Descriptor for `ListLiveStreamsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLiveStreamsRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0TGl2ZVN0cmVhbXNSZXF1ZXN0EjoKCGNhdGVnb3J5GAEgASgOMh4udG9rdWx5LnZpZG'
    'VvLnYxLlZpZGVvQ2F0ZWdvcnlSCGNhdGVnb3J5EhIKBGdhbWUYAiABKAlSBGdhbWUSMQoEcGFn'
    'ZRgDIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listLiveStreamsResponseDescriptor instead')
const ListLiveStreamsResponse$json = {
  '1': 'ListLiveStreamsResponse',
  '2': [
    {
      '1': 'streams',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'streams'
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

/// Descriptor for `ListLiveStreamsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLiveStreamsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0TGl2ZVN0cmVhbXNSZXNwb25zZRI3CgdzdHJlYW1zGAEgAygLMh0udG9rdWx5Lmxpdm'
    'UudjEuU3RyZWFtU3VtbWFyeVIHc3RyZWFtcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listUpcomingStreamsRequestDescriptor instead')
const ListUpcomingStreamsRequest$json = {
  '1': 'ListUpcomingStreamsRequest',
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

/// Descriptor for `ListUpcomingStreamsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUpcomingStreamsRequestDescriptor =
    $convert.base64Decode(
        'ChpMaXN0VXBjb21pbmdTdHJlYW1zUmVxdWVzdBI6CghjYXRlZ29yeRgBIAEoDjIeLnRva3VseS'
        '52aWRlby52MS5WaWRlb0NhdGVnb3J5UghjYXRlZ29yeRIxCgRwYWdlGAIgASgLMh0udG9rdWx5'
        'LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listUpcomingStreamsResponseDescriptor instead')
const ListUpcomingStreamsResponse$json = {
  '1': 'ListUpcomingStreamsResponse',
  '2': [
    {
      '1': 'streams',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'streams'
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

/// Descriptor for `ListUpcomingStreamsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUpcomingStreamsResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0VXBjb21pbmdTdHJlYW1zUmVzcG9uc2USNwoHc3RyZWFtcxgBIAMoCzIdLnRva3VseS'
        '5saXZlLnYxLlN0cmVhbVN1bW1hcnlSB3N0cmVhbXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5j'
        'b21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listSubscribedStreamsRequestDescriptor instead')
const ListSubscribedStreamsRequest$json = {
  '1': 'ListSubscribedStreamsRequest',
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

/// Descriptor for `ListSubscribedStreamsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubscribedStreamsRequestDescriptor =
    $convert.base64Decode(
        'ChxMaXN0U3Vic2NyaWJlZFN0cmVhbXNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY2'
        '9tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listSubscribedStreamsResponseDescriptor instead')
const ListSubscribedStreamsResponse$json = {
  '1': 'ListSubscribedStreamsResponse',
  '2': [
    {
      '1': 'streams',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'streams'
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

/// Descriptor for `ListSubscribedStreamsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSubscribedStreamsResponseDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0U3Vic2NyaWJlZFN0cmVhbXNSZXNwb25zZRI3CgdzdHJlYW1zGAEgAygLMh0udG9rdW'
        'x5LmxpdmUudjEuU3RyZWFtU3VtbWFyeVIHc3RyZWFtcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5'
        'LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listFriendStreamsRequestDescriptor instead')
const ListFriendStreamsRequest$json = {
  '1': 'ListFriendStreamsRequest',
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

/// Descriptor for `ListFriendStreamsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendStreamsRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0RnJpZW5kU3RyZWFtc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listFriendStreamsResponseDescriptor instead')
const ListFriendStreamsResponse$json = {
  '1': 'ListFriendStreamsResponse',
  '2': [
    {
      '1': 'streams',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'streams'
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

/// Descriptor for `ListFriendStreamsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendStreamsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0RnJpZW5kU3RyZWFtc1Jlc3BvbnNlEjcKB3N0cmVhbXMYASADKAsyHS50b2t1bHkubG'
    'l2ZS52MS5TdHJlYW1TdW1tYXJ5UgdzdHJlYW1zEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29t'
    'bW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use ingestInfoDescriptor instead')
const IngestInfo$json = {
  '1': 'IngestInfo',
  '2': [
    {'1': 'stream_name', '3': 1, '4': 1, '5': 9, '10': 'streamName'},
    {'1': 'stream_key', '3': 2, '4': 1, '5': 9, '10': 'streamKey'},
    {'1': 'rtmp_server_url', '3': 3, '4': 1, '5': 9, '10': 'rtmpServerUrl'},
    {'1': 'rtmp_stream_key', '3': 4, '4': 1, '5': 9, '10': 'rtmpStreamKey'},
    {'1': 'rtmp_url', '3': 5, '4': 1, '5': 9, '10': 'rtmpUrl'},
    {'1': 'srt_url', '3': 6, '4': 1, '5': 9, '10': 'srtUrl'},
    {'1': 'whip_url', '3': 7, '4': 1, '5': 9, '10': 'whipUrl'},
    {'1': 'whip_bearer_token', '3': 8, '4': 1, '5': 9, '10': 'whipBearerToken'},
    {
      '1': 'key_rotated_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'keyRotatedAt'
    },
  ],
};

/// Descriptor for `IngestInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ingestInfoDescriptor = $convert.base64Decode(
    'CgpJbmdlc3RJbmZvEh8KC3N0cmVhbV9uYW1lGAEgASgJUgpzdHJlYW1OYW1lEh0KCnN0cmVhbV'
    '9rZXkYAiABKAlSCXN0cmVhbUtleRImCg9ydG1wX3NlcnZlcl91cmwYAyABKAlSDXJ0bXBTZXJ2'
    'ZXJVcmwSJgoPcnRtcF9zdHJlYW1fa2V5GAQgASgJUg1ydG1wU3RyZWFtS2V5EhkKCHJ0bXBfdX'
    'JsGAUgASgJUgdydG1wVXJsEhcKB3NydF91cmwYBiABKAlSBnNydFVybBIZCgh3aGlwX3VybBgH'
    'IAEoCVIHd2hpcFVybBIqChF3aGlwX2JlYXJlcl90b2tlbhgIIAEoCVIPd2hpcEJlYXJlclRva2'
    'VuEkAKDmtleV9yb3RhdGVkX2F0GAkgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIM'
    'a2V5Um90YXRlZEF0');

@$core.Deprecated('Use getIngestInfoRequestDescriptor instead')
const GetIngestInfoRequest$json = {
  '1': 'GetIngestInfoRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `GetIngestInfoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getIngestInfoRequestDescriptor =
    $convert.base64Decode(
        'ChRHZXRJbmdlc3RJbmZvUmVxdWVzdBIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlk');

@$core.Deprecated('Use getIngestInfoResponseDescriptor instead')
const GetIngestInfoResponse$json = {
  '1': 'GetIngestInfoResponse',
  '2': [
    {
      '1': 'ingest',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.IngestInfo',
      '10': 'ingest'
    },
  ],
};

/// Descriptor for `GetIngestInfoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getIngestInfoResponseDescriptor = $convert.base64Decode(
    'ChVHZXRJbmdlc3RJbmZvUmVzcG9uc2USMgoGaW5nZXN0GAEgASgLMhoudG9rdWx5LmxpdmUudj'
    'EuSW5nZXN0SW5mb1IGaW5nZXN0');

@$core.Deprecated('Use rotateStreamKeyRequestDescriptor instead')
const RotateStreamKeyRequest$json = {
  '1': 'RotateStreamKeyRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `RotateStreamKeyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateStreamKeyRequestDescriptor =
    $convert.base64Decode(
        'ChZSb3RhdGVTdHJlYW1LZXlSZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQ=');

@$core.Deprecated('Use rotateStreamKeyResponseDescriptor instead')
const RotateStreamKeyResponse$json = {
  '1': 'RotateStreamKeyResponse',
  '2': [
    {
      '1': 'ingest',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.IngestInfo',
      '10': 'ingest'
    },
  ],
};

/// Descriptor for `RotateStreamKeyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateStreamKeyResponseDescriptor =
    $convert.base64Decode(
        'ChdSb3RhdGVTdHJlYW1LZXlSZXNwb25zZRIyCgZpbmdlc3QYASABKAsyGi50b2t1bHkubGl2ZS'
        '52MS5Jbmdlc3RJbmZvUgZpbmdlc3Q=');

@$core.Deprecated('Use startStreamRequestDescriptor instead')
const StartStreamRequest$json = {
  '1': 'StartStreamRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `StartStreamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startStreamRequestDescriptor =
    $convert.base64Decode(
        'ChJTdGFydFN0cmVhbVJlcXVlc3QSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZA==');

@$core.Deprecated('Use startStreamResponseDescriptor instead')
const StartStreamResponse$json = {
  '1': 'StartStreamResponse',
  '2': [
    {
      '1': 'stream',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Stream',
      '10': 'stream'
    },
  ],
};

/// Descriptor for `StartStreamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startStreamResponseDescriptor = $convert.base64Decode(
    'ChNTdGFydFN0cmVhbVJlc3BvbnNlEi4KBnN0cmVhbRgBIAEoCzIWLnRva3VseS5saXZlLnYxLl'
    'N0cmVhbVIGc3RyZWFt');

@$core.Deprecated('Use endStreamRequestDescriptor instead')
const EndStreamRequest$json = {
  '1': 'EndStreamRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `EndStreamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endStreamRequestDescriptor = $convert.base64Decode(
    'ChBFbmRTdHJlYW1SZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQ=');

@$core.Deprecated('Use endStreamResponseDescriptor instead')
const EndStreamResponse$json = {
  '1': 'EndStreamResponse',
  '2': [
    {
      '1': 'stream',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Stream',
      '10': 'stream'
    },
  ],
};

/// Descriptor for `EndStreamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endStreamResponseDescriptor = $convert.base64Decode(
    'ChFFbmRTdHJlYW1SZXNwb25zZRIuCgZzdHJlYW0YASABKAsyFi50b2t1bHkubGl2ZS52MS5TdH'
    'JlYW1SBnN0cmVhbQ==');

@$core.Deprecated('Use setReminderRequestDescriptor instead')
const SetReminderRequest$json = {
  '1': 'SetReminderRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'enabled', '3': 2, '4': 1, '5': 8, '10': 'enabled'},
  ],
};

/// Descriptor for `SetReminderRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setReminderRequestDescriptor = $convert.base64Decode(
    'ChJTZXRSZW1pbmRlclJlcXVlc3QSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZBIYCgdlbm'
    'FibGVkGAIgASgIUgdlbmFibGVk');

@$core.Deprecated('Use setReminderResponseDescriptor instead')
const SetReminderResponse$json = {
  '1': 'SetReminderResponse',
  '2': [
    {'1': 'enabled', '3': 1, '4': 1, '5': 8, '10': 'enabled'},
  ],
};

/// Descriptor for `SetReminderResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setReminderResponseDescriptor =
    $convert.base64Decode(
        'ChNTZXRSZW1pbmRlclJlc3BvbnNlEhgKB2VuYWJsZWQYASABKAhSB2VuYWJsZWQ=');

@$core.Deprecated('Use reportWatchingRequestDescriptor instead')
const ReportWatchingRequest$json = {
  '1': 'ReportWatchingRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'client_id', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'clientId'},
  ],
};

/// Descriptor for `ReportWatchingRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportWatchingRequestDescriptor = $convert.base64Decode(
    'ChVSZXBvcnRXYXRjaGluZ1JlcXVlc3QSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZBI5Cg'
    'ljbGllbnRfaWQYAiABKAlCHLpIBHICKECCtRgRQ0xJRU5UX0lEX0lOVkFMSURSCGNsaWVudElk');

@$core.Deprecated('Use reportWatchingResponseDescriptor instead')
const ReportWatchingResponse$json = {
  '1': 'ReportWatchingResponse',
  '2': [
    {'1': 'viewer_count', '3': 1, '4': 1, '5': 3, '10': 'viewerCount'},
    {'1': 'like_count', '3': 2, '4': 1, '5': 3, '10': 'likeCount'},
    {
      '1': 'status',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.StreamStatus',
      '10': 'status'
    },
    {
      '1': 'report_interval_seconds',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'reportIntervalSeconds'
    },
    {
      '1': 'playback',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Playback',
      '10': 'playback'
    },
  ],
};

/// Descriptor for `ReportWatchingResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportWatchingResponseDescriptor = $convert.base64Decode(
    'ChZSZXBvcnRXYXRjaGluZ1Jlc3BvbnNlEiEKDHZpZXdlcl9jb3VudBgBIAEoA1ILdmlld2VyQ2'
    '91bnQSHQoKbGlrZV9jb3VudBgCIAEoA1IJbGlrZUNvdW50EjQKBnN0YXR1cxgDIAEoDjIcLnRv'
    'a3VseS5saXZlLnYxLlN0cmVhbVN0YXR1c1IGc3RhdHVzEjYKF3JlcG9ydF9pbnRlcnZhbF9zZW'
    'NvbmRzGAQgASgFUhVyZXBvcnRJbnRlcnZhbFNlY29uZHMSNAoIcGxheWJhY2sYBSABKAsyGC50'
    'b2t1bHkubGl2ZS52MS5QbGF5YmFja1IIcGxheWJhY2s=');

@$core.Deprecated('Use viewerDescriptor instead')
const Viewer$json = {
  '1': 'Viewer',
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
      '1': 'role',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.ChatRole',
      '10': 'role'
    },
    {
      '1': 'last_seen_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastSeenAt'
    },
  ],
};

/// Descriptor for `Viewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List viewerDescriptor = $convert.base64Decode(
    'CgZWaWV3ZXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBH'
    'VzZXISLAoEcm9sZRgCIAEoDjIYLnRva3VseS5saXZlLnYxLkNoYXRSb2xlUgRyb2xlEjwKDGxh'
    'c3Rfc2Vlbl9hdBgDIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCmxhc3RTZWVuQX'
    'Q=');

@$core.Deprecated('Use listViewersRequestDescriptor instead')
const ListViewersRequest$json = {
  '1': 'ListViewersRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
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

/// Descriptor for `ListViewersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listViewersRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0Vmlld2Vyc1JlcXVlc3QSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZBIxCgRwYW'
    'dlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listViewersResponseDescriptor instead')
const ListViewersResponse$json = {
  '1': 'ListViewersResponse',
  '2': [
    {
      '1': 'viewers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Viewer',
      '10': 'viewers'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'viewer_count', '3': 3, '4': 1, '5': 3, '10': 'viewerCount'},
    {'1': 'signed_in_count', '3': 4, '4': 1, '5': 3, '10': 'signedInCount'},
  ],
};

/// Descriptor for `ListViewersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listViewersResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0Vmlld2Vyc1Jlc3BvbnNlEjAKB3ZpZXdlcnMYASADKAsyFi50b2t1bHkubGl2ZS52MS'
    '5WaWV3ZXJSB3ZpZXdlcnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUlu'
    'Zm9SBHBhZ2USIQoMdmlld2VyX2NvdW50GAMgASgDUgt2aWV3ZXJDb3VudBImCg9zaWduZWRfaW'
    '5fY291bnQYBCABKANSDXNpZ25lZEluQ291bnQ=');

@$core.Deprecated('Use raidStreamRequestDescriptor instead')
const RaidStreamRequest$json = {
  '1': 'RaidStreamRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'target_stream_id', '3': 2, '4': 1, '5': 9, '10': 'targetStreamId'},
  ],
};

/// Descriptor for `RaidStreamRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List raidStreamRequestDescriptor = $convert.base64Decode(
    'ChFSYWlkU3RyZWFtUmVxdWVzdBIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlkEigKEHRhcm'
    'dldF9zdHJlYW1faWQYAiABKAlSDnRhcmdldFN0cmVhbUlk');

@$core.Deprecated('Use raidStreamResponseDescriptor instead')
const RaidStreamResponse$json = {
  '1': 'RaidStreamResponse',
  '2': [
    {
      '1': 'stream',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Stream',
      '10': 'stream'
    },
    {
      '1': 'target',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'target'
    },
    {'1': 'viewer_count', '3': 3, '4': 1, '5': 3, '10': 'viewerCount'},
  ],
};

/// Descriptor for `RaidStreamResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List raidStreamResponseDescriptor = $convert.base64Decode(
    'ChJSYWlkU3RyZWFtUmVzcG9uc2USLgoGc3RyZWFtGAEgASgLMhYudG9rdWx5LmxpdmUudjEuU3'
    'RyZWFtUgZzdHJlYW0SNQoGdGFyZ2V0GAIgASgLMh0udG9rdWx5LmxpdmUudjEuU3RyZWFtU3Vt'
    'bWFyeVIGdGFyZ2V0EiEKDHZpZXdlcl9jb3VudBgDIAEoA1ILdmlld2VyQ291bnQ=');

@$core.Deprecated('Use raidSettingsDescriptor instead')
const RaidSettings$json = {
  '1': 'RaidSettings',
  '2': [
    {
      '1': 'accept_from',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.RaidPolicy',
      '10': 'acceptFrom'
    },
    {'1': 'max_per_hour', '3': 2, '4': 1, '5': 5, '10': 'maxPerHour'},
  ],
};

/// Descriptor for `RaidSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List raidSettingsDescriptor = $convert.base64Decode(
    'CgxSYWlkU2V0dGluZ3MSOwoLYWNjZXB0X2Zyb20YASABKA4yGi50b2t1bHkubGl2ZS52MS5SYW'
    'lkUG9saWN5UgphY2NlcHRGcm9tEiAKDG1heF9wZXJfaG91chgCIAEoBVIKbWF4UGVySG91cg==');

@$core.Deprecated('Use getRaidSettingsRequestDescriptor instead')
const GetRaidSettingsRequest$json = {
  '1': 'GetRaidSettingsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `GetRaidSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRaidSettingsRequestDescriptor =
    $convert.base64Decode(
        'ChZHZXRSYWlkU2V0dGluZ3NSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZA'
        '==');

@$core.Deprecated('Use getRaidSettingsResponseDescriptor instead')
const GetRaidSettingsResponse$json = {
  '1': 'GetRaidSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.RaidSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetRaidSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRaidSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChdHZXRSYWlkU2V0dGluZ3NSZXNwb25zZRI4CghzZXR0aW5ncxgBIAEoCzIcLnRva3VseS5saX'
        'ZlLnYxLlJhaWRTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use setRaidSettingsRequestDescriptor instead')
const SetRaidSettingsRequest$json = {
  '1': 'SetRaidSettingsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'accept_from',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.RaidPolicy',
      '8': {},
      '10': 'acceptFrom'
    },
  ],
};

/// Descriptor for `SetRaidSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setRaidSettingsRequestDescriptor = $convert.base64Decode(
    'ChZTZXRSYWlkU2V0dGluZ3NSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZB'
    'JeCgthY2NlcHRfZnJvbRgCIAEoDjIaLnRva3VseS5saXZlLnYxLlJhaWRQb2xpY3lCIbpIB4IB'
    'BBABIACCtRgTUkFJRF9QT0xJQ1lfSU5WQUxJRFIKYWNjZXB0RnJvbQ==');

@$core.Deprecated('Use setRaidSettingsResponseDescriptor instead')
const SetRaidSettingsResponse$json = {
  '1': 'SetRaidSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.RaidSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `SetRaidSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setRaidSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChdTZXRSYWlkU2V0dGluZ3NSZXNwb25zZRI4CghzZXR0aW5ncxgBIAEoCzIcLnRva3VseS5saX'
        'ZlLnYxLlJhaWRTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use chatGiftDescriptor instead')
const ChatGift$json = {
  '1': 'ChatGift',
  '2': [
    {'1': 'gift_id', '3': 1, '4': 1, '5': 9, '10': 'giftId'},
    {'1': 'coins', '3': 2, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'tier', '3': 3, '4': 1, '5': 5, '10': 'tier'},
    {
      '1': 'highlighted_until',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'highlightedUntil'
    },
  ],
};

/// Descriptor for `ChatGift`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatGiftDescriptor = $convert.base64Decode(
    'CghDaGF0R2lmdBIXCgdnaWZ0X2lkGAEgASgJUgZnaWZ0SWQSFAoFY29pbnMYAiABKANSBWNvaW'
    '5zEhIKBHRpZXIYAyABKAVSBHRpZXISRwoRaGlnaGxpZ2h0ZWRfdW50aWwYBCABKAsyGi5nb29n'
    'bGUucHJvdG9idWYuVGltZXN0YW1wUhBoaWdobGlnaHRlZFVudGls');

@$core.Deprecated('Use chatNoticeDescriptor instead')
const ChatNotice$json = {
  '1': 'ChatNotice',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.ChatNoticeKind',
      '10': 'kind'
    },
    {
      '1': 'channel',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {'1': 'viewer_count', '3': 3, '4': 1, '5': 3, '10': 'viewerCount'},
  ],
};

/// Descriptor for `ChatNotice`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatNoticeDescriptor = $convert.base64Decode(
    'CgpDaGF0Tm90aWNlEjIKBGtpbmQYASABKA4yHi50b2t1bHkubGl2ZS52MS5DaGF0Tm90aWNlS2'
    'luZFIEa2luZBI6CgdjaGFubmVsGAIgASgLMiAudG9rdWx5LmNvbW1vbi52MS5DaGFubmVsU3Vt'
    'bWFyeVIHY2hhbm5lbBIhCgx2aWV3ZXJfY291bnQYAyABKANSC3ZpZXdlckNvdW50');

@$core.Deprecated('Use chatMessageDescriptor instead')
const ChatMessage$json = {
  '1': 'ChatMessage',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'stream_id', '3': 2, '4': 1, '5': 9, '10': 'streamId'},
    {
      '1': 'kind',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.ChatMessageKind',
      '10': 'kind'
    },
    {
      '1': 'author',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Author',
      '10': 'author'
    },
    {
      '1': 'role',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.ChatRole',
      '10': 'role'
    },
    {'1': 'text', '3': 6, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'stamp',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {
      '1': 'gift',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatGift',
      '10': 'gift'
    },
    {
      '1': 'notice',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatNotice',
      '10': 'notice'
    },
    {'1': 'offset_ms', '3': 10, '4': 1, '5': 3, '10': 'offsetMs'},
    {
      '1': 'created_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `ChatMessage`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatMessageDescriptor = $convert.base64Decode(
    'CgtDaGF0TWVzc2FnZRIOCgJpZBgBIAEoCVICaWQSGwoJc3RyZWFtX2lkGAIgASgJUghzdHJlYW'
    '1JZBIzCgRraW5kGAMgASgOMh8udG9rdWx5LmxpdmUudjEuQ2hhdE1lc3NhZ2VLaW5kUgRraW5k'
    'EjAKBmF1dGhvchgEIAEoCzIYLnRva3VseS5jb21tb24udjEuQXV0aG9yUgZhdXRob3ISLAoEcm'
    '9sZRgFIAEoDjIYLnRva3VseS5saXZlLnYxLkNoYXRSb2xlUgRyb2xlEhIKBHRleHQYBiABKAlS'
    'BHRleHQSMAoFc3RhbXAYByABKAsyGi50b2t1bHkuY29tbW9uLnYxLlN0YW1wUmVmUgVzdGFtcB'
    'IsCgRnaWZ0GAggASgLMhgudG9rdWx5LmxpdmUudjEuQ2hhdEdpZnRSBGdpZnQSMgoGbm90aWNl'
    'GAkgASgLMhoudG9rdWx5LmxpdmUudjEuQ2hhdE5vdGljZVIGbm90aWNlEhsKCW9mZnNldF9tcx'
    'gKIAEoA1IIb2Zmc2V0TXMSOQoKY3JlYXRlZF9hdBgLIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5U'
    'aW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use sendChatMessageRequestDescriptor instead')
const SendChatMessageRequest$json = {
  '1': 'SendChatMessageRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'stamp_id', '3': 3, '4': 1, '5': 9, '10': 'stampId'},
  ],
};

/// Descriptor for `SendChatMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendChatMessageRequestDescriptor =
    $convert.base64Decode(
        'ChZTZW5kQ2hhdE1lc3NhZ2VSZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQSEg'
        'oEdGV4dBgCIAEoCVIEdGV4dBIZCghzdGFtcF9pZBgDIAEoCVIHc3RhbXBJZA==');

@$core.Deprecated('Use sendChatMessageResponseDescriptor instead')
const SendChatMessageResponse$json = {
  '1': 'SendChatMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'message'
    },
  ],
};

/// Descriptor for `SendChatMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendChatMessageResponseDescriptor =
    $convert.base64Decode(
        'ChdTZW5kQ2hhdE1lc3NhZ2VSZXNwb25zZRI1CgdtZXNzYWdlGAEgASgLMhsudG9rdWx5Lmxpdm'
        'UudjEuQ2hhdE1lc3NhZ2VSB21lc3NhZ2U=');

@$core.Deprecated('Use listChatMessagesRequestDescriptor instead')
const ListChatMessagesRequest$json = {
  '1': 'ListChatMessagesRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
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

/// Descriptor for `ListChatMessagesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChatMessagesRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0Q2hhdE1lc3NhZ2VzUmVxdWVzdBIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlkEj'
        'EKBHBhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listChatMessagesResponseDescriptor instead')
const ListChatMessagesResponse$json = {
  '1': 'ListChatMessagesResponse',
  '2': [
    {
      '1': 'messages',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'messages'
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

/// Descriptor for `ListChatMessagesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChatMessagesResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0Q2hhdE1lc3NhZ2VzUmVzcG9uc2USNwoIbWVzc2FnZXMYASADKAsyGy50b2t1bHkubG'
    'l2ZS52MS5DaGF0TWVzc2FnZVIIbWVzc2FnZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21t'
    'b24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listChatReplayRequestDescriptor instead')
const ListChatReplayRequest$json = {
  '1': 'ListChatReplayRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'video_id', '3': 2, '4': 1, '5': 9, '10': 'videoId'},
    {'1': 'from_offset_ms', '3': 3, '4': 1, '5': 3, '10': 'fromOffsetMs'},
    {'1': 'to_offset_ms', '3': 4, '4': 1, '5': 3, '10': 'toOffsetMs'},
  ],
  '7': {},
};

/// Descriptor for `ListChatReplayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChatReplayRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0Q2hhdFJlcGxheVJlcXVlc3QSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZBIZCg'
    'h2aWRlb19pZBgCIAEoCVIHdmlkZW9JZBIkCg5mcm9tX29mZnNldF9tcxgDIAEoA1IMZnJvbU9m'
    'ZnNldE1zEiAKDHRvX29mZnNldF9tcxgEIAEoA1IKdG9PZmZzZXRNczrCAbpIvgEauwEKFFJFUE'
    'xBWV9SQU5HRV9JTlZBTElEEilhdCBtb3N0IDEwIG1pbnV0ZXMgb2YgYSByZXBsYXksIGZyb20g'
    'MCBvbhp4dGhpcy5mcm9tX29mZnNldF9tcyA+PSAwICYmIHRoaXMudG9fb2Zmc2V0X21zID4gdG'
    'hpcy5mcm9tX29mZnNldF9tcyAmJiB0aGlzLnRvX29mZnNldF9tcyAtIHRoaXMuZnJvbV9vZmZz'
    'ZXRfbXMgPD0gNjAwMDAw');

@$core.Deprecated('Use listChatReplayResponseDescriptor instead')
const ListChatReplayResponse$json = {
  '1': 'ListChatReplayResponse',
  '2': [
    {
      '1': 'messages',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'messages'
    },
    {'1': 'truncated', '3': 2, '4': 1, '5': 8, '10': 'truncated'},
  ],
};

/// Descriptor for `ListChatReplayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChatReplayResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0Q2hhdFJlcGxheVJlc3BvbnNlEjcKCG1lc3NhZ2VzGAEgAygLMhsudG9rdWx5Lmxpdm'
    'UudjEuQ2hhdE1lc3NhZ2VSCG1lc3NhZ2VzEhwKCXRydW5jYXRlZBgCIAEoCFIJdHJ1bmNhdGVk');

@$core.Deprecated('Use deleteChatMessageRequestDescriptor instead')
const DeleteChatMessageRequest$json = {
  '1': 'DeleteChatMessageRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `DeleteChatMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteChatMessageRequestDescriptor =
    $convert.base64Decode(
        'ChhEZWxldGVDaGF0TWVzc2FnZVJlcXVlc3QSHQoKbWVzc2FnZV9pZBgBIAEoCVIJbWVzc2FnZU'
        'lk');

@$core.Deprecated('Use deleteChatMessageResponseDescriptor instead')
const DeleteChatMessageResponse$json = {
  '1': 'DeleteChatMessageResponse',
};

/// Descriptor for `DeleteChatMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteChatMessageResponseDescriptor =
    $convert.base64Decode('ChlEZWxldGVDaGF0TWVzc2FnZVJlc3BvbnNl');

@$core.Deprecated('Use pinChatMessageRequestDescriptor instead')
const PinChatMessageRequest$json = {
  '1': 'PinChatMessageRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `PinChatMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinChatMessageRequestDescriptor = $convert.base64Decode(
    'ChVQaW5DaGF0TWVzc2FnZVJlcXVlc3QSHQoKbWVzc2FnZV9pZBgBIAEoCVIJbWVzc2FnZUlk');

@$core.Deprecated('Use pinChatMessageResponseDescriptor instead')
const PinChatMessageResponse$json = {
  '1': 'PinChatMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'message'
    },
  ],
};

/// Descriptor for `PinChatMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinChatMessageResponseDescriptor =
    $convert.base64Decode(
        'ChZQaW5DaGF0TWVzc2FnZVJlc3BvbnNlEjUKB21lc3NhZ2UYASABKAsyGy50b2t1bHkubGl2ZS'
        '52MS5DaGF0TWVzc2FnZVIHbWVzc2FnZQ==');

@$core.Deprecated('Use unpinChatMessageRequestDescriptor instead')
const UnpinChatMessageRequest$json = {
  '1': 'UnpinChatMessageRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `UnpinChatMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinChatMessageRequestDescriptor =
    $convert.base64Decode(
        'ChdVbnBpbkNoYXRNZXNzYWdlUmVxdWVzdBIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlk');

@$core.Deprecated('Use unpinChatMessageResponseDescriptor instead')
const UnpinChatMessageResponse$json = {
  '1': 'UnpinChatMessageResponse',
};

/// Descriptor for `UnpinChatMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinChatMessageResponseDescriptor =
    $convert.base64Decode('ChhVbnBpbkNoYXRNZXNzYWdlUmVzcG9uc2U=');

@$core.Deprecated('Use updateChatSettingsRequestDescriptor instead')
const UpdateChatSettingsRequest$json = {
  '1': 'UpdateChatSettingsRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {
      '1': 'chat',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatSettings',
      '10': 'chat'
    },
  ],
};

/// Descriptor for `UpdateChatSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChatSettingsRequestDescriptor =
    $convert.base64Decode(
        'ChlVcGRhdGVDaGF0U2V0dGluZ3NSZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSW'
        'QSMAoEY2hhdBgCIAEoCzIcLnRva3VseS5saXZlLnYxLkNoYXRTZXR0aW5nc1IEY2hhdA==');

@$core.Deprecated('Use updateChatSettingsResponseDescriptor instead')
const UpdateChatSettingsResponse$json = {
  '1': 'UpdateChatSettingsResponse',
  '2': [
    {
      '1': 'chat',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatSettings',
      '10': 'chat'
    },
  ],
};

/// Descriptor for `UpdateChatSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChatSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChpVcGRhdGVDaGF0U2V0dGluZ3NSZXNwb25zZRIwCgRjaGF0GAEgASgLMhwudG9rdWx5Lmxpdm'
        'UudjEuQ2hhdFNldHRpbmdzUgRjaGF0');

@$core.Deprecated('Use getBannedWordsRequestDescriptor instead')
const GetBannedWordsRequest$json = {
  '1': 'GetBannedWordsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `GetBannedWordsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBannedWordsRequestDescriptor = $convert.base64Decode(
    'ChVHZXRCYW5uZWRXb3Jkc1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElk');

@$core.Deprecated('Use getBannedWordsResponseDescriptor instead')
const GetBannedWordsResponse$json = {
  '1': 'GetBannedWordsResponse',
  '2': [
    {'1': 'words', '3': 1, '4': 3, '5': 9, '10': 'words'},
  ],
};

/// Descriptor for `GetBannedWordsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBannedWordsResponseDescriptor =
    $convert.base64Decode(
        'ChZHZXRCYW5uZWRXb3Jkc1Jlc3BvbnNlEhQKBXdvcmRzGAEgAygJUgV3b3Jkcw==');

@$core.Deprecated('Use setBannedWordsRequestDescriptor instead')
const SetBannedWordsRequest$json = {
  '1': 'SetBannedWordsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'words', '3': 2, '4': 3, '5': 9, '10': 'words'},
  ],
};

/// Descriptor for `SetBannedWordsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBannedWordsRequestDescriptor = $convert.base64Decode(
    'ChVTZXRCYW5uZWRXb3Jkc1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElkEh'
    'QKBXdvcmRzGAIgAygJUgV3b3Jkcw==');

@$core.Deprecated('Use setBannedWordsResponseDescriptor instead')
const SetBannedWordsResponse$json = {
  '1': 'SetBannedWordsResponse',
  '2': [
    {'1': 'words', '3': 1, '4': 3, '5': 9, '10': 'words'},
  ],
};

/// Descriptor for `SetBannedWordsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBannedWordsResponseDescriptor =
    $convert.base64Decode(
        'ChZTZXRCYW5uZWRXb3Jkc1Jlc3BvbnNlEhQKBXdvcmRzGAEgAygJUgV3b3Jkcw==');

@$core.Deprecated('Use chatRestrictionDescriptor instead')
const ChatRestriction$json = {
  '1': 'ChatRestriction',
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
      '1': 'expires_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
    {
      '1': 'moderator',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'moderator'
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
};

/// Descriptor for `ChatRestriction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatRestrictionDescriptor = $convert.base64Decode(
    'Cg9DaGF0UmVzdHJpY3Rpb24SMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlcl'
    'N1bW1hcnlSBHVzZXISOQoKZXhwaXJlc19hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1l'
    'c3RhbXBSCWV4cGlyZXNBdBIWCgZyZWFzb24YAyABKAlSBnJlYXNvbhI7Cgltb2RlcmF0b3IYBC'
    'ABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ugltb2RlcmF0b3ISOQoKY3JlYXRl'
    'ZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use restrictChatUserRequestDescriptor instead')
const RestrictChatUserRequest$json = {
  '1': 'RestrictChatUserRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'duration_seconds', '3': 3, '4': 1, '5': 5, '10': 'durationSeconds'},
    {'1': 'reason', '3': 4, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'delete_messages', '3': 5, '4': 1, '5': 8, '10': 'deleteMessages'},
  ],
};

/// Descriptor for `RestrictChatUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List restrictChatUserRequestDescriptor = $convert.base64Decode(
    'ChdSZXN0cmljdENoYXRVc2VyUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSW'
    'QSFwoHdXNlcl9pZBgCIAEoCVIGdXNlcklkEikKEGR1cmF0aW9uX3NlY29uZHMYAyABKAVSD2R1'
    'cmF0aW9uU2Vjb25kcxIWCgZyZWFzb24YBCABKAlSBnJlYXNvbhInCg9kZWxldGVfbWVzc2FnZX'
    'MYBSABKAhSDmRlbGV0ZU1lc3NhZ2Vz');

@$core.Deprecated('Use restrictChatUserResponseDescriptor instead')
const RestrictChatUserResponse$json = {
  '1': 'RestrictChatUserResponse',
  '2': [
    {
      '1': 'restriction',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatRestriction',
      '10': 'restriction'
    },
  ],
};

/// Descriptor for `RestrictChatUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List restrictChatUserResponseDescriptor =
    $convert.base64Decode(
        'ChhSZXN0cmljdENoYXRVc2VyUmVzcG9uc2USQQoLcmVzdHJpY3Rpb24YASABKAsyHy50b2t1bH'
        'kubGl2ZS52MS5DaGF0UmVzdHJpY3Rpb25SC3Jlc3RyaWN0aW9u');

@$core.Deprecated('Use unrestrictChatUserRequestDescriptor instead')
const UnrestrictChatUserRequest$json = {
  '1': 'UnrestrictChatUserRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `UnrestrictChatUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unrestrictChatUserRequestDescriptor =
    $convert.base64Decode(
        'ChlVbnJlc3RyaWN0Q2hhdFVzZXJSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZW'
        'xJZBIXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use unrestrictChatUserResponseDescriptor instead')
const UnrestrictChatUserResponse$json = {
  '1': 'UnrestrictChatUserResponse',
};

/// Descriptor for `UnrestrictChatUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unrestrictChatUserResponseDescriptor =
    $convert.base64Decode('ChpVbnJlc3RyaWN0Q2hhdFVzZXJSZXNwb25zZQ==');

@$core.Deprecated('Use listChatRestrictionsRequestDescriptor instead')
const ListChatRestrictionsRequest$json = {
  '1': 'ListChatRestrictionsRequest',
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

/// Descriptor for `ListChatRestrictionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChatRestrictionsRequestDescriptor =
    $convert.base64Decode(
        'ChtMaXN0Q2hhdFJlc3RyaWN0aW9uc1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm'
        '5lbElkEjEKBHBhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listChatRestrictionsResponseDescriptor instead')
const ListChatRestrictionsResponse$json = {
  '1': 'ListChatRestrictionsResponse',
  '2': [
    {
      '1': 'restrictions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.ChatRestriction',
      '10': 'restrictions'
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

/// Descriptor for `ListChatRestrictionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChatRestrictionsResponseDescriptor =
    $convert.base64Decode(
        'ChxMaXN0Q2hhdFJlc3RyaWN0aW9uc1Jlc3BvbnNlEkMKDHJlc3RyaWN0aW9ucxgBIAMoCzIfLn'
        'Rva3VseS5saXZlLnYxLkNoYXRSZXN0cmljdGlvblIMcmVzdHJpY3Rpb25zEi4KBHBhZ2UYAiAB'
        'KAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use addModeratorRequestDescriptor instead')
const AddModeratorRequest$json = {
  '1': 'AddModeratorRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `AddModeratorRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addModeratorRequestDescriptor = $convert.base64Decode(
    'ChNBZGRNb2RlcmF0b3JSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZBIXCg'
    'd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use addModeratorResponseDescriptor instead')
const AddModeratorResponse$json = {
  '1': 'AddModeratorResponse',
  '2': [
    {
      '1': 'moderator',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Moderator',
      '10': 'moderator'
    },
  ],
};

/// Descriptor for `AddModeratorResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addModeratorResponseDescriptor = $convert.base64Decode(
    'ChRBZGRNb2RlcmF0b3JSZXNwb25zZRI3Cgltb2RlcmF0b3IYASABKAsyGS50b2t1bHkubGl2ZS'
    '52MS5Nb2RlcmF0b3JSCW1vZGVyYXRvcg==');

@$core.Deprecated('Use removeModeratorRequestDescriptor instead')
const RemoveModeratorRequest$json = {
  '1': 'RemoveModeratorRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemoveModeratorRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeModeratorRequestDescriptor =
    $convert.base64Decode(
        'ChZSZW1vdmVNb2RlcmF0b3JSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZB'
        'IXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use removeModeratorResponseDescriptor instead')
const RemoveModeratorResponse$json = {
  '1': 'RemoveModeratorResponse',
};

/// Descriptor for `RemoveModeratorResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeModeratorResponseDescriptor =
    $convert.base64Decode('ChdSZW1vdmVNb2RlcmF0b3JSZXNwb25zZQ==');

@$core.Deprecated('Use moderatorDescriptor instead')
const Moderator$json = {
  '1': 'Moderator',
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
      '1': 'appointed_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'appointedAt'
    },
  ],
};

/// Descriptor for `Moderator`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moderatorDescriptor = $convert.base64Decode(
    'CglNb2RlcmF0b3ISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcn'
    'lSBHVzZXISPQoMYXBwb2ludGVkX2F0GAIgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFt'
    'cFILYXBwb2ludGVkQXQ=');

@$core.Deprecated('Use listModeratorsRequestDescriptor instead')
const ListModeratorsRequest$json = {
  '1': 'ListModeratorsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `ListModeratorsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listModeratorsRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0TW9kZXJhdG9yc1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElk');

@$core.Deprecated('Use listModeratorsResponseDescriptor instead')
const ListModeratorsResponse$json = {
  '1': 'ListModeratorsResponse',
  '2': [
    {
      '1': 'moderators',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Moderator',
      '10': 'moderators'
    },
  ],
};

/// Descriptor for `ListModeratorsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listModeratorsResponseDescriptor =
    $convert.base64Decode(
        'ChZMaXN0TW9kZXJhdG9yc1Jlc3BvbnNlEjkKCm1vZGVyYXRvcnMYASADKAsyGS50b2t1bHkubG'
        'l2ZS52MS5Nb2RlcmF0b3JSCm1vZGVyYXRvcnM=');

@$core.Deprecated('Use pollOptionDescriptor instead')
const PollOption$json = {
  '1': 'PollOption',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'vote_count', '3': 2, '4': 1, '5': 3, '10': 'voteCount'},
  ],
};

/// Descriptor for `PollOption`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollOptionDescriptor = $convert.base64Decode(
    'CgpQb2xsT3B0aW9uEhIKBHRleHQYASABKAlSBHRleHQSHQoKdm90ZV9jb3VudBgCIAEoA1IJdm'
    '90ZUNvdW50');

@$core.Deprecated('Use pollDescriptor instead')
const Poll$json = {
  '1': 'Poll',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'stream_id', '3': 2, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'question', '3': 3, '4': 1, '5': 9, '10': 'question'},
    {
      '1': 'options',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.PollOption',
      '10': 'options'
    },
    {'1': 'total_votes', '3': 5, '4': 1, '5': 3, '10': 'totalVotes'},
    {
      '1': 'started_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'ends_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
    {
      '1': 'ended_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
    {'1': 'viewer_choice', '3': 9, '4': 1, '5': 5, '10': 'viewerChoice'},
  ],
};

/// Descriptor for `Poll`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollDescriptor = $convert.base64Decode(
    'CgRQb2xsEg4KAmlkGAEgASgJUgJpZBIbCglzdHJlYW1faWQYAiABKAlSCHN0cmVhbUlkEhoKCH'
    'F1ZXN0aW9uGAMgASgJUghxdWVzdGlvbhI0CgdvcHRpb25zGAQgAygLMhoudG9rdWx5LmxpdmUu'
    'djEuUG9sbE9wdGlvblIHb3B0aW9ucxIfCgt0b3RhbF92b3RlcxgFIAEoA1IKdG90YWxWb3Rlcx'
    'I5CgpzdGFydGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJc3RhcnRl'
    'ZEF0EjMKB2VuZHNfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgZlbmRzQX'
    'QSNQoIZW5kZWRfYXQYCCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgdlbmRlZEF0'
    'EiMKDXZpZXdlcl9jaG9pY2UYCSABKAVSDHZpZXdlckNob2ljZQ==');

@$core.Deprecated('Use createPollRequestDescriptor instead')
const CreatePollRequest$json = {
  '1': 'CreatePollRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'question', '3': 2, '4': 1, '5': 9, '10': 'question'},
    {'1': 'options', '3': 3, '4': 3, '5': 9, '10': 'options'},
    {'1': 'duration_seconds', '3': 4, '4': 1, '5': 5, '10': 'durationSeconds'},
  ],
};

/// Descriptor for `CreatePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPollRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVQb2xsUmVxdWVzdBIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlkEhoKCHF1ZX'
    'N0aW9uGAIgASgJUghxdWVzdGlvbhIYCgdvcHRpb25zGAMgAygJUgdvcHRpb25zEikKEGR1cmF0'
    'aW9uX3NlY29uZHMYBCABKAVSD2R1cmF0aW9uU2Vjb25kcw==');

@$core.Deprecated('Use createPollResponseDescriptor instead')
const CreatePollResponse$json = {
  '1': 'CreatePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `CreatePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPollResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVQb2xsUmVzcG9uc2USKAoEcG9sbBgBIAEoCzIULnRva3VseS5saXZlLnYxLlBvbG'
    'xSBHBvbGw=');

@$core.Deprecated('Use votePollRequestDescriptor instead')
const VotePollRequest$json = {
  '1': 'VotePollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
    {'1': 'option', '3': 2, '4': 1, '5': 5, '10': 'option'},
  ],
};

/// Descriptor for `VotePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List votePollRequestDescriptor = $convert.base64Decode(
    'Cg9Wb3RlUG9sbFJlcXVlc3QSFwoHcG9sbF9pZBgBIAEoCVIGcG9sbElkEhYKBm9wdGlvbhgCIA'
    'EoBVIGb3B0aW9u');

@$core.Deprecated('Use votePollResponseDescriptor instead')
const VotePollResponse$json = {
  '1': 'VotePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `VotePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List votePollResponseDescriptor = $convert.base64Decode(
    'ChBWb3RlUG9sbFJlc3BvbnNlEigKBHBvbGwYASABKAsyFC50b2t1bHkubGl2ZS52MS5Qb2xsUg'
    'Rwb2xs');

@$core.Deprecated('Use endPollRequestDescriptor instead')
const EndPollRequest$json = {
  '1': 'EndPollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `EndPollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endPollRequestDescriptor = $convert
    .base64Decode('Cg5FbmRQb2xsUmVxdWVzdBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSWQ=');

@$core.Deprecated('Use endPollResponseDescriptor instead')
const EndPollResponse$json = {
  '1': 'EndPollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `EndPollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endPollResponseDescriptor = $convert.base64Decode(
    'Cg9FbmRQb2xsUmVzcG9uc2USKAoEcG9sbBgBIAEoCzIULnRva3VseS5saXZlLnYxLlBvbGxSBH'
    'BvbGw=');

@$core.Deprecated('Use listPollsRequestDescriptor instead')
const ListPollsRequest$json = {
  '1': 'ListPollsRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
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

/// Descriptor for `ListPollsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPollsRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0UG9sbHNSZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQSMQoEcGFnZR'
    'gCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listPollsResponseDescriptor instead')
const ListPollsResponse$json = {
  '1': 'ListPollsResponse',
  '2': [
    {
      '1': 'polls',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Poll',
      '10': 'polls'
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

/// Descriptor for `ListPollsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPollsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0UG9sbHNSZXNwb25zZRIqCgVwb2xscxgBIAMoCzIULnRva3VseS5saXZlLnYxLlBvbG'
    'xSBXBvbGxzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use giftTierDescriptor instead')
const GiftTier$json = {
  '1': 'GiftTier',
  '2': [
    {'1': 'level', '3': 1, '4': 1, '5': 5, '10': 'level'},
    {'1': 'min_coins', '3': 2, '4': 1, '5': 3, '10': 'minCoins'},
    {'1': 'color', '3': 3, '4': 1, '5': 9, '10': 'color'},
    {'1': 'background_color', '3': 4, '4': 1, '5': 9, '10': 'backgroundColor'},
    {'1': 'text_color', '3': 5, '4': 1, '5': 9, '10': 'textColor'},
    {'1': 'gradient_colors', '3': 6, '4': 3, '5': 9, '10': 'gradientColors'},
    {
      '1': 'max_message_length',
      '3': 7,
      '4': 1,
      '5': 5,
      '10': 'maxMessageLength'
    },
    {
      '1': 'highlight_seconds',
      '3': 8,
      '4': 1,
      '5': 5,
      '10': 'highlightSeconds'
    },
  ],
};

/// Descriptor for `GiftTier`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List giftTierDescriptor = $convert.base64Decode(
    'CghHaWZ0VGllchIUCgVsZXZlbBgBIAEoBVIFbGV2ZWwSGwoJbWluX2NvaW5zGAIgASgDUghtaW'
    '5Db2lucxIUCgVjb2xvchgDIAEoCVIFY29sb3ISKQoQYmFja2dyb3VuZF9jb2xvchgEIAEoCVIP'
    'YmFja2dyb3VuZENvbG9yEh0KCnRleHRfY29sb3IYBSABKAlSCXRleHRDb2xvchInCg9ncmFkaW'
    'VudF9jb2xvcnMYBiADKAlSDmdyYWRpZW50Q29sb3JzEiwKEm1heF9tZXNzYWdlX2xlbmd0aBgH'
    'IAEoBVIQbWF4TWVzc2FnZUxlbmd0aBIrChFoaWdobGlnaHRfc2Vjb25kcxgIIAEoBVIQaGlnaG'
    'xpZ2h0U2Vjb25kcw==');

@$core.Deprecated('Use getGiftTiersRequestDescriptor instead')
const GetGiftTiersRequest$json = {
  '1': 'GetGiftTiersRequest',
};

/// Descriptor for `GetGiftTiersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getGiftTiersRequestDescriptor =
    $convert.base64Decode('ChNHZXRHaWZ0VGllcnNSZXF1ZXN0');

@$core.Deprecated('Use getGiftTiersResponseDescriptor instead')
const GetGiftTiersResponse$json = {
  '1': 'GetGiftTiersResponse',
  '2': [
    {
      '1': 'tiers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.GiftTier',
      '10': 'tiers'
    },
    {'1': 'min_coins', '3': 2, '4': 1, '5': 3, '10': 'minCoins'},
    {'1': 'max_coins', '3': 3, '4': 1, '5': 3, '10': 'maxCoins'},
    {
      '1': 'platform_fee_percent',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'platformFeePercent'
    },
  ],
};

/// Descriptor for `GetGiftTiersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getGiftTiersResponseDescriptor = $convert.base64Decode(
    'ChRHZXRHaWZ0VGllcnNSZXNwb25zZRIuCgV0aWVycxgBIAMoCzIYLnRva3VseS5saXZlLnYxLk'
    'dpZnRUaWVyUgV0aWVycxIbCgltaW5fY29pbnMYAiABKANSCG1pbkNvaW5zEhsKCW1heF9jb2lu'
    'cxgDIAEoA1IIbWF4Q29pbnMSMAoUcGxhdGZvcm1fZmVlX3BlcmNlbnQYBCABKAVSEnBsYXRmb3'
    'JtRmVlUGVyY2VudA==');

@$core.Deprecated('Use giftDescriptor instead')
const Gift$json = {
  '1': 'Gift',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'stream_id', '3': 2, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'stream_title', '3': 3, '4': 1, '5': 9, '10': 'streamTitle'},
    {
      '1': 'channel',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {
      '1': 'sender',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'sender'
    },
    {'1': 'coins', '3': 6, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'tier', '3': 7, '4': 1, '5': 5, '10': 'tier'},
    {'1': 'message', '3': 8, '4': 1, '5': 9, '10': 'message'},
    {
      '1': 'created_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'offset_ms', '3': 10, '4': 1, '5': 3, '10': 'offsetMs'},
    {'1': 'net_coins', '3': 11, '4': 1, '5': 3, '10': 'netCoins'},
  ],
};

/// Descriptor for `Gift`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List giftDescriptor = $convert.base64Decode(
    'CgRHaWZ0Eg4KAmlkGAEgASgJUgJpZBIbCglzdHJlYW1faWQYAiABKAlSCHN0cmVhbUlkEiEKDH'
    'N0cmVhbV90aXRsZRgDIAEoCVILc3RyZWFtVGl0bGUSOgoHY2hhbm5lbBgEIAEoCzIgLnRva3Vs'
    'eS5jb21tb24udjEuQ2hhbm5lbFN1bW1hcnlSB2NoYW5uZWwSNQoGc2VuZGVyGAUgASgLMh0udG'
    '9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIGc2VuZGVyEhQKBWNvaW5zGAYgASgDUgVjb2lu'
    'cxISCgR0aWVyGAcgASgFUgR0aWVyEhgKB21lc3NhZ2UYCCABKAlSB21lc3NhZ2USOQoKY3JlYX'
    'RlZF9hdBgJIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBIbCglv'
    'ZmZzZXRfbXMYCiABKANSCG9mZnNldE1zEhsKCW5ldF9jb2lucxgLIAEoA1IIbmV0Q29pbnM=');

@$core.Deprecated('Use sendGiftRequestDescriptor instead')
const SendGiftRequest$json = {
  '1': 'SendGiftRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'coins', '3': 2, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'message', '3': 3, '4': 1, '5': 9, '10': 'message'},
    {'1': 'idempotency_key', '3': 4, '4': 1, '5': 9, '10': 'idempotencyKey'},
  ],
};

/// Descriptor for `SendGiftRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendGiftRequestDescriptor = $convert.base64Decode(
    'Cg9TZW5kR2lmdFJlcXVlc3QSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZBIUCgVjb2lucx'
    'gCIAEoA1IFY29pbnMSGAoHbWVzc2FnZRgDIAEoCVIHbWVzc2FnZRInCg9pZGVtcG90ZW5jeV9r'
    'ZXkYBCABKAlSDmlkZW1wb3RlbmN5S2V5');

@$core.Deprecated('Use sendGiftResponseDescriptor instead')
const SendGiftResponse$json = {
  '1': 'SendGiftResponse',
  '2': [
    {
      '1': 'gift',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Gift',
      '10': 'gift'
    },
    {
      '1': 'message',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'message'
    },
    {'1': 'balance', '3': 3, '4': 1, '5': 3, '10': 'balance'},
  ],
};

/// Descriptor for `SendGiftResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendGiftResponseDescriptor = $convert.base64Decode(
    'ChBTZW5kR2lmdFJlc3BvbnNlEigKBGdpZnQYASABKAsyFC50b2t1bHkubGl2ZS52MS5HaWZ0Ug'
    'RnaWZ0EjUKB21lc3NhZ2UYAiABKAsyGy50b2t1bHkubGl2ZS52MS5DaGF0TWVzc2FnZVIHbWVz'
    'c2FnZRIYCgdiYWxhbmNlGAMgASgDUgdiYWxhbmNl');

@$core.Deprecated('Use listSentGiftsRequestDescriptor instead')
const ListSentGiftsRequest$json = {
  '1': 'ListSentGiftsRequest',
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

/// Descriptor for `ListSentGiftsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSentGiftsRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0U2VudEdpZnRzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS'
    '5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listSentGiftsResponseDescriptor instead')
const ListSentGiftsResponse$json = {
  '1': 'ListSentGiftsResponse',
  '2': [
    {
      '1': 'gifts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Gift',
      '10': 'gifts'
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

/// Descriptor for `ListSentGiftsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSentGiftsResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0U2VudEdpZnRzUmVzcG9uc2USKgoFZ2lmdHMYASADKAsyFC50b2t1bHkubGl2ZS52MS'
    '5HaWZ0UgVnaWZ0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IE'
    'cGFnZQ==');

@$core.Deprecated('Use listReceivedGiftsRequestDescriptor instead')
const ListReceivedGiftsRequest$json = {
  '1': 'ListReceivedGiftsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'stream_id', '3': 2, '4': 1, '5': 9, '10': 'streamId'},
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

/// Descriptor for `ListReceivedGiftsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReceivedGiftsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0UmVjZWl2ZWRHaWZ0c1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbE'
    'lkEhsKCXN0cmVhbV9pZBgCIAEoCVIIc3RyZWFtSWQSMQoEcGFnZRgDIAEoCzIdLnRva3VseS5j'
    'b21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listReceivedGiftsResponseDescriptor instead')
const ListReceivedGiftsResponse$json = {
  '1': 'ListReceivedGiftsResponse',
  '2': [
    {
      '1': 'gifts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Gift',
      '10': 'gifts'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'total_coins', '3': 3, '4': 1, '5': 3, '10': 'totalCoins'},
    {'1': 'total_net_coins', '3': 4, '4': 1, '5': 3, '10': 'totalNetCoins'},
  ],
};

/// Descriptor for `ListReceivedGiftsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReceivedGiftsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0UmVjZWl2ZWRHaWZ0c1Jlc3BvbnNlEioKBWdpZnRzGAEgAygLMhQudG9rdWx5Lmxpdm'
    'UudjEuR2lmdFIFZ2lmdHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUlu'
    'Zm9SBHBhZ2USHwoLdG90YWxfY29pbnMYAyABKANSCnRvdGFsQ29pbnMSJgoPdG90YWxfbmV0X2'
    'NvaW5zGAQgASgDUg10b3RhbE5ldENvaW5z');

@$core.Deprecated('Use supporterDescriptor instead')
const Supporter$json = {
  '1': 'Supporter',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'coins', '3': 2, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'gift_count', '3': 3, '4': 1, '5': 3, '10': 'giftCount'},
  ],
};

/// Descriptor for `Supporter`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List supporterDescriptor = $convert.base64Decode(
    'CglTdXBwb3J0ZXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcn'
    'lSBHVzZXISFAoFY29pbnMYAiABKANSBWNvaW5zEh0KCmdpZnRfY291bnQYAyABKANSCWdpZnRD'
    'b3VudA==');

@$core.Deprecated('Use listTopSupportersRequestDescriptor instead')
const ListTopSupportersRequest$json = {
  '1': 'ListTopSupportersRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListTopSupportersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTopSupportersRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0VG9wU3VwcG9ydGVyc1JlcXVlc3QSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZB'
        'IUCgVsaW1pdBgCIAEoBVIFbGltaXQ=');

@$core.Deprecated('Use listTopSupportersResponseDescriptor instead')
const ListTopSupportersResponse$json = {
  '1': 'ListTopSupportersResponse',
  '2': [
    {
      '1': 'supporters',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Supporter',
      '10': 'supporters'
    },
  ],
};

/// Descriptor for `ListTopSupportersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTopSupportersResponseDescriptor =
    $convert.base64Decode(
        'ChlMaXN0VG9wU3VwcG9ydGVyc1Jlc3BvbnNlEjkKCnN1cHBvcnRlcnMYASADKAsyGS50b2t1bH'
        'kubGl2ZS52MS5TdXBwb3J0ZXJSCnN1cHBvcnRlcnM=');

@$core.Deprecated('Use clipDescriptor instead')
const Clip$json = {
  '1': 'Clip',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'short_id', '3': 2, '4': 1, '5': 9, '10': 'shortId'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'creator',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'creator'
    },
    {
      '1': 'channel',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {'1': 'stream_id', '3': 6, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'video_id', '3': 7, '4': 1, '5': 9, '10': 'videoId'},
    {'1': 'source_title', '3': 8, '4': 1, '5': 9, '10': 'sourceTitle'},
    {'1': 'start_seconds', '3': 9, '4': 1, '5': 1, '10': 'startSeconds'},
    {'1': 'duration_seconds', '3': 10, '4': 1, '5': 1, '10': 'durationSeconds'},
    {
      '1': 'status',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.ClipStatus',
      '10': 'status'
    },
    {
      '1': 'playback',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.VideoInfo',
      '10': 'playback'
    },
    {
      '1': 'thumbnail',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'thumbnail'
    },
    {
      '1': 'visibility',
      '3': 14,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'like_count', '3': 15, '4': 1, '5': 3, '10': 'likeCount'},
    {
      '1': 'created_at',
      '3': 16,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'can_delete', '3': 17, '4': 1, '5': 8, '10': 'canDelete'},
    {'1': 'asset_id', '3': 18, '4': 1, '5': 9, '10': 'assetId'},
  ],
};

/// Descriptor for `Clip`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clipDescriptor = $convert.base64Decode(
    'CgRDbGlwEg4KAmlkGAEgASgJUgJpZBIZCghzaG9ydF9pZBgCIAEoCVIHc2hvcnRJZBIUCgV0aX'
    'RsZRgDIAEoCVIFdGl0bGUSNwoHY3JlYXRvchgEIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNl'
    'clN1bW1hcnlSB2NyZWF0b3ISOgoHY2hhbm5lbBgFIAEoCzIgLnRva3VseS5jb21tb24udjEuQ2'
    'hhbm5lbFN1bW1hcnlSB2NoYW5uZWwSGwoJc3RyZWFtX2lkGAYgASgJUghzdHJlYW1JZBIZCgh2'
    'aWRlb19pZBgHIAEoCVIHdmlkZW9JZBIhCgxzb3VyY2VfdGl0bGUYCCABKAlSC3NvdXJjZVRpdG'
    'xlEiMKDXN0YXJ0X3NlY29uZHMYCSABKAFSDHN0YXJ0U2Vjb25kcxIpChBkdXJhdGlvbl9zZWNv'
    'bmRzGAogASgBUg9kdXJhdGlvblNlY29uZHMSMgoGc3RhdHVzGAsgASgOMhoudG9rdWx5Lmxpdm'
    'UudjEuQ2xpcFN0YXR1c1IGc3RhdHVzEjYKCHBsYXliYWNrGAwgASgLMhoudG9rdWx5Lm1lZGlh'
    'LnYxLlZpZGVvSW5mb1IIcGxheWJhY2sSNQoJdGh1bWJuYWlsGA0gASgLMhcudG9rdWx5LmNvbW'
    '1vbi52MS5JbWFnZVIJdGh1bWJuYWlsEjwKCnZpc2liaWxpdHkYDiABKA4yHC50b2t1bHkuY29t'
    'bW9uLnYxLlZpc2liaWxpdHlSCnZpc2liaWxpdHkSHQoKbGlrZV9jb3VudBgPIAEoA1IJbGlrZU'
    'NvdW50EjkKCmNyZWF0ZWRfYXQYECABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglj'
    'cmVhdGVkQXQSHQoKY2FuX2RlbGV0ZRgRIAEoCFIJY2FuRGVsZXRlEhkKCGFzc2V0X2lkGBIgAS'
    'gJUgdhc3NldElk');

@$core.Deprecated('Use createClipRequestDescriptor instead')
const CreateClipRequest$json = {
  '1': 'CreateClipRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'video_id', '3': 2, '4': 1, '5': 9, '10': 'videoId'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'start_seconds', '3': 4, '4': 1, '5': 1, '10': 'startSeconds'},
    {'1': 'duration_seconds', '3': 5, '4': 1, '5': 1, '10': 'durationSeconds'},
  ],
};

/// Descriptor for `CreateClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createClipRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVDbGlwUmVxdWVzdBIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlkEhkKCHZpZG'
    'VvX2lkGAIgASgJUgd2aWRlb0lkEhQKBXRpdGxlGAMgASgJUgV0aXRsZRIjCg1zdGFydF9zZWNv'
    'bmRzGAQgASgBUgxzdGFydFNlY29uZHMSKQoQZHVyYXRpb25fc2Vjb25kcxgFIAEoAVIPZHVyYX'
    'Rpb25TZWNvbmRz');

@$core.Deprecated('Use createClipResponseDescriptor instead')
const CreateClipResponse$json = {
  '1': 'CreateClipResponse',
  '2': [
    {
      '1': 'clip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Clip',
      '10': 'clip'
    },
  ],
};

/// Descriptor for `CreateClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createClipResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVDbGlwUmVzcG9uc2USKAoEY2xpcBgBIAEoCzIULnRva3VseS5saXZlLnYxLkNsaX'
    'BSBGNsaXA=');

@$core.Deprecated('Use getClipRequestDescriptor instead')
const GetClipRequest$json = {
  '1': 'GetClipRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
  ],
};

/// Descriptor for `GetClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getClipRequestDescriptor = $convert
    .base64Decode('Cg5HZXRDbGlwUmVxdWVzdBIXCgdjbGlwX2lkGAEgASgJUgZjbGlwSWQ=');

@$core.Deprecated('Use getClipResponseDescriptor instead')
const GetClipResponse$json = {
  '1': 'GetClipResponse',
  '2': [
    {
      '1': 'clip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Clip',
      '10': 'clip'
    },
  ],
};

/// Descriptor for `GetClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getClipResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRDbGlwUmVzcG9uc2USKAoEY2xpcBgBIAEoCzIULnRva3VseS5saXZlLnYxLkNsaXBSBG'
    'NsaXA=');

@$core.Deprecated('Use updateClipRequestDescriptor instead')
const UpdateClipRequest$json = {
  '1': 'UpdateClipRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
  ],
};

/// Descriptor for `UpdateClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateClipRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVDbGlwUmVxdWVzdBIXCgdjbGlwX2lkGAEgASgJUgZjbGlwSWQSFAoFdGl0bGUYAi'
    'ABKAlSBXRpdGxl');

@$core.Deprecated('Use updateClipResponseDescriptor instead')
const UpdateClipResponse$json = {
  '1': 'UpdateClipResponse',
  '2': [
    {
      '1': 'clip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Clip',
      '10': 'clip'
    },
  ],
};

/// Descriptor for `UpdateClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateClipResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVDbGlwUmVzcG9uc2USKAoEY2xpcBgBIAEoCzIULnRva3VseS5saXZlLnYxLkNsaX'
    'BSBGNsaXA=');

@$core.Deprecated('Use deleteClipRequestDescriptor instead')
const DeleteClipRequest$json = {
  '1': 'DeleteClipRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
  ],
};

/// Descriptor for `DeleteClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteClipRequestDescriptor = $convert.base64Decode(
    'ChFEZWxldGVDbGlwUmVxdWVzdBIXCgdjbGlwX2lkGAEgASgJUgZjbGlwSWQ=');

@$core.Deprecated('Use deleteClipResponseDescriptor instead')
const DeleteClipResponse$json = {
  '1': 'DeleteClipResponse',
};

/// Descriptor for `DeleteClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteClipResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVDbGlwUmVzcG9uc2U=');

@$core.Deprecated('Use listClipsRequestDescriptor instead')
const ListClipsRequest$json = {
  '1': 'ListClipsRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'streamId'},
    {'1': 'video_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'videoId'},
    {'1': 'channel_id', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'channelId'},
    {'1': 'creator_id', '3': 4, '4': 1, '5': 9, '9': 0, '10': 'creatorId'},
    {
      '1': 'page',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
  '8': [
    {'1': 'filter'},
  ],
};

/// Descriptor for `ListClipsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listClipsRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0Q2xpcHNSZXF1ZXN0Eh0KCXN0cmVhbV9pZBgBIAEoCUgAUghzdHJlYW1JZBIbCgh2aW'
    'Rlb19pZBgCIAEoCUgAUgd2aWRlb0lkEh8KCmNoYW5uZWxfaWQYAyABKAlIAFIJY2hhbm5lbElk'
    'Eh8KCmNyZWF0b3JfaWQYBCABKAlIAFIJY3JlYXRvcklkEjEKBHBhZ2UYBSABKAsyHS50b2t1bH'
    'kuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdlQggKBmZpbHRlcg==');

@$core.Deprecated('Use listClipsResponseDescriptor instead')
const ListClipsResponse$json = {
  '1': 'ListClipsResponse',
  '2': [
    {
      '1': 'clips',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Clip',
      '10': 'clips'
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

/// Descriptor for `ListClipsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listClipsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0Q2xpcHNSZXNwb25zZRIqCgVjbGlwcxgBIAMoCzIULnRva3VseS5saXZlLnYxLkNsaX'
    'BSBWNsaXBzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use chatBoxSettingsDescriptor instead')
const ChatBoxSettings$json = {
  '1': 'ChatBoxSettings',
  '2': [
    {'1': 'max_messages', '3': 1, '4': 1, '5': 5, '10': 'maxMessages'},
    {'1': 'fade_seconds', '3': 2, '4': 1, '5': 5, '10': 'fadeSeconds'},
    {'1': 'hide_avatars', '3': 3, '4': 1, '5': 8, '10': 'hideAvatars'},
    {'1': 'hide_badges', '3': 4, '4': 1, '5': 8, '10': 'hideBadges'},
    {'1': 'hide_stamps', '3': 5, '4': 1, '5': 8, '10': 'hideStamps'},
    {'1': 'hide_gifts', '3': 6, '4': 1, '5': 8, '10': 'hideGifts'},
  ],
};

/// Descriptor for `ChatBoxSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatBoxSettingsDescriptor = $convert.base64Decode(
    'Cg9DaGF0Qm94U2V0dGluZ3MSIQoMbWF4X21lc3NhZ2VzGAEgASgFUgttYXhNZXNzYWdlcxIhCg'
    'xmYWRlX3NlY29uZHMYAiABKAVSC2ZhZGVTZWNvbmRzEiEKDGhpZGVfYXZhdGFycxgDIAEoCFIL'
    'aGlkZUF2YXRhcnMSHwoLaGlkZV9iYWRnZXMYBCABKAhSCmhpZGVCYWRnZXMSHwoLaGlkZV9zdG'
    'FtcHMYBSABKAhSCmhpZGVTdGFtcHMSHQoKaGlkZV9naWZ0cxgGIAEoCFIJaGlkZUdpZnRz');

@$core.Deprecated('Use alertBoxSettingsDescriptor instead')
const AlertBoxSettings$json = {
  '1': 'AlertBoxSettings',
  '2': [
    {'1': 'hide_gifts', '3': 1, '4': 1, '5': 8, '10': 'hideGifts'},
    {'1': 'min_gift_coins', '3': 2, '4': 1, '5': 3, '10': 'minGiftCoins'},
    {'1': 'hide_subscribers', '3': 3, '4': 1, '5': 8, '10': 'hideSubscribers'},
    {'1': 'hide_raids', '3': 4, '4': 1, '5': 8, '10': 'hideRaids'},
    {'1': 'duration_seconds', '3': 5, '4': 1, '5': 5, '10': 'durationSeconds'},
    {'1': 'gift_template', '3': 6, '4': 1, '5': 9, '10': 'giftTemplate'},
    {
      '1': 'subscriber_template',
      '3': 7,
      '4': 1,
      '5': 9,
      '10': 'subscriberTemplate'
    },
    {'1': 'raid_template', '3': 8, '4': 1, '5': 9, '10': 'raidTemplate'},
  ],
};

/// Descriptor for `AlertBoxSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List alertBoxSettingsDescriptor = $convert.base64Decode(
    'ChBBbGVydEJveFNldHRpbmdzEh0KCmhpZGVfZ2lmdHMYASABKAhSCWhpZGVHaWZ0cxIkCg5taW'
    '5fZ2lmdF9jb2lucxgCIAEoA1IMbWluR2lmdENvaW5zEikKEGhpZGVfc3Vic2NyaWJlcnMYAyAB'
    'KAhSD2hpZGVTdWJzY3JpYmVycxIdCgpoaWRlX3JhaWRzGAQgASgIUgloaWRlUmFpZHMSKQoQZH'
    'VyYXRpb25fc2Vjb25kcxgFIAEoBVIPZHVyYXRpb25TZWNvbmRzEiMKDWdpZnRfdGVtcGxhdGUY'
    'BiABKAlSDGdpZnRUZW1wbGF0ZRIvChNzdWJzY3JpYmVyX3RlbXBsYXRlGAcgASgJUhJzdWJzY3'
    'JpYmVyVGVtcGxhdGUSIwoNcmFpZF90ZW1wbGF0ZRgIIAEoCVIMcmFpZFRlbXBsYXRl');

@$core.Deprecated('Use goalSettingsDescriptor instead')
const GoalSettings$json = {
  '1': 'GoalSettings',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.GoalKind',
      '10': 'kind'
    },
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'target', '3': 3, '4': 1, '5': 3, '10': 'target'},
    {
      '1': 'started_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {'1': 'hide_numbers', '3': 5, '4': 1, '5': 8, '10': 'hideNumbers'},
  ],
};

/// Descriptor for `GoalSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List goalSettingsDescriptor = $convert.base64Decode(
    'CgxHb2FsU2V0dGluZ3MSLAoEa2luZBgBIAEoDjIYLnRva3VseS5saXZlLnYxLkdvYWxLaW5kUg'
    'RraW5kEhQKBXRpdGxlGAIgASgJUgV0aXRsZRIWCgZ0YXJnZXQYAyABKANSBnRhcmdldBI5Cgpz'
    'dGFydGVkX2F0GAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJc3RhcnRlZEF0Ei'
    'EKDGhpZGVfbnVtYmVycxgFIAEoCFILaGlkZU51bWJlcnM=');

@$core.Deprecated('Use pollWidgetSettingsDescriptor instead')
const PollWidgetSettings$json = {
  '1': 'PollWidgetSettings',
  '2': [
    {'1': 'hide_when_idle', '3': 1, '4': 1, '5': 8, '10': 'hideWhenIdle'},
    {'1': 'hide_vote_counts', '3': 2, '4': 1, '5': 8, '10': 'hideVoteCounts'},
  ],
};

/// Descriptor for `PollWidgetSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollWidgetSettingsDescriptor = $convert.base64Decode(
    'ChJQb2xsV2lkZ2V0U2V0dGluZ3MSJAoOaGlkZV93aGVuX2lkbGUYASABKAhSDGhpZGVXaGVuSW'
    'RsZRIoChBoaWRlX3ZvdGVfY291bnRzGAIgASgIUg5oaWRlVm90ZUNvdW50cw==');

@$core.Deprecated('Use overlaySettingsDescriptor instead')
const OverlaySettings$json = {
  '1': 'OverlaySettings',
  '2': [
    {
      '1': 'chat_box',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatBoxSettings',
      '9': 0,
      '10': 'chatBox'
    },
    {
      '1': 'alert_box',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.AlertBoxSettings',
      '9': 0,
      '10': 'alertBox'
    },
    {
      '1': 'goal',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.GoalSettings',
      '9': 0,
      '10': 'goal'
    },
    {
      '1': 'poll',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.PollWidgetSettings',
      '9': 0,
      '10': 'poll'
    },
  ],
  '8': [
    {'1': 'widget'},
  ],
};

/// Descriptor for `OverlaySettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List overlaySettingsDescriptor = $convert.base64Decode(
    'Cg9PdmVybGF5U2V0dGluZ3MSPAoIY2hhdF9ib3gYASABKAsyHy50b2t1bHkubGl2ZS52MS5DaG'
    'F0Qm94U2V0dGluZ3NIAFIHY2hhdEJveBI/CglhbGVydF9ib3gYAiABKAsyIC50b2t1bHkubGl2'
    'ZS52MS5BbGVydEJveFNldHRpbmdzSABSCGFsZXJ0Qm94EjIKBGdvYWwYAyABKAsyHC50b2t1bH'
    'kubGl2ZS52MS5Hb2FsU2V0dGluZ3NIAFIEZ29hbBI4CgRwb2xsGAQgASgLMiIudG9rdWx5Lmxp'
    'dmUudjEuUG9sbFdpZGdldFNldHRpbmdzSABSBHBvbGxCCAoGd2lkZ2V0');

@$core.Deprecated('Use overlayDescriptor instead')
const Overlay$json = {
  '1': 'Overlay',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'channel_id', '3': 2, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'kind',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.OverlayKind',
      '10': 'kind'
    },
    {'1': 'name', '3': 4, '4': 1, '5': 9, '10': 'name'},
    {'1': 'preset', '3': 5, '4': 1, '5': 9, '10': 'preset'},
    {'1': 'custom_css', '3': 6, '4': 1, '5': 9, '10': 'customCss'},
    {
      '1': 'settings',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.OverlaySettings',
      '10': 'settings'
    },
    {'1': 'token', '3': 8, '4': 1, '5': 9, '10': 'token'},
    {'1': 'url', '3': 9, '4': 1, '5': 9, '10': 'url'},
    {
      '1': 'created_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `Overlay`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List overlayDescriptor = $convert.base64Decode(
    'CgdPdmVybGF5Eg4KAmlkGAEgASgJUgJpZBIdCgpjaGFubmVsX2lkGAIgASgJUgljaGFubmVsSW'
    'QSLwoEa2luZBgDIAEoDjIbLnRva3VseS5saXZlLnYxLk92ZXJsYXlLaW5kUgRraW5kEhIKBG5h'
    'bWUYBCABKAlSBG5hbWUSFgoGcHJlc2V0GAUgASgJUgZwcmVzZXQSHQoKY3VzdG9tX2NzcxgGIA'
    'EoCVIJY3VzdG9tQ3NzEjsKCHNldHRpbmdzGAcgASgLMh8udG9rdWx5LmxpdmUudjEuT3Zlcmxh'
    'eVNldHRpbmdzUghzZXR0aW5ncxIUCgV0b2tlbhgIIAEoCVIFdG9rZW4SEAoDdXJsGAkgASgJUg'
    'N1cmwSOQoKY3JlYXRlZF9hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNy'
    'ZWF0ZWRBdBI5Cgp1cGRhdGVkX2F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcF'
    'IJdXBkYXRlZEF0');

@$core.Deprecated('Use overlayPresetDescriptor instead')
const OverlayPreset$json = {
  '1': 'OverlayPreset',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.OverlayKind',
      '10': 'kind'
    },
    {
      '1': 'name',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'name'
    },
    {'1': 'css', '3': 4, '4': 1, '5': 9, '10': 'css'},
  ],
};

/// Descriptor for `OverlayPreset`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List overlayPresetDescriptor = $convert.base64Decode(
    'Cg1PdmVybGF5UHJlc2V0Eg4KAmlkGAEgASgJUgJpZBIvCgRraW5kGAIgASgOMhsudG9rdWx5Lm'
    'xpdmUudjEuT3ZlcmxheUtpbmRSBGtpbmQSMwoEbmFtZRgDIAEoCzIfLnRva3VseS5jb21tb24u'
    'djEuTG9jYWxpemVkVGV4dFIEbmFtZRIQCgNjc3MYBCABKAlSA2Nzcw==');

@$core.Deprecated('Use listOverlayPresetsRequestDescriptor instead')
const ListOverlayPresetsRequest$json = {
  '1': 'ListOverlayPresetsRequest',
};

/// Descriptor for `ListOverlayPresetsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listOverlayPresetsRequestDescriptor =
    $convert.base64Decode('ChlMaXN0T3ZlcmxheVByZXNldHNSZXF1ZXN0');

@$core.Deprecated('Use listOverlayPresetsResponseDescriptor instead')
const ListOverlayPresetsResponse$json = {
  '1': 'ListOverlayPresetsResponse',
  '2': [
    {
      '1': 'presets',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.OverlayPreset',
      '10': 'presets'
    },
  ],
};

/// Descriptor for `ListOverlayPresetsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listOverlayPresetsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0T3ZlcmxheVByZXNldHNSZXNwb25zZRI3CgdwcmVzZXRzGAEgAygLMh0udG9rdWx5Lm'
        'xpdmUudjEuT3ZlcmxheVByZXNldFIHcHJlc2V0cw==');

@$core.Deprecated('Use listOverlaysRequestDescriptor instead')
const ListOverlaysRequest$json = {
  '1': 'ListOverlaysRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `ListOverlaysRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listOverlaysRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0T3ZlcmxheXNSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZA==');

@$core.Deprecated('Use listOverlaysResponseDescriptor instead')
const ListOverlaysResponse$json = {
  '1': 'ListOverlaysResponse',
  '2': [
    {
      '1': 'overlays',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Overlay',
      '10': 'overlays'
    },
  ],
};

/// Descriptor for `ListOverlaysResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listOverlaysResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0T3ZlcmxheXNSZXNwb25zZRIzCghvdmVybGF5cxgBIAMoCzIXLnRva3VseS5saXZlLn'
    'YxLk92ZXJsYXlSCG92ZXJsYXlz');

@$core.Deprecated('Use createOverlayRequestDescriptor instead')
const CreateOverlayRequest$json = {
  '1': 'CreateOverlayRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.OverlayKind',
      '10': 'kind'
    },
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'preset', '3': 4, '4': 1, '5': 9, '10': 'preset'},
    {'1': 'custom_css', '3': 5, '4': 1, '5': 9, '10': 'customCss'},
    {
      '1': 'settings',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.OverlaySettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `CreateOverlayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createOverlayRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVPdmVybGF5UmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQSLw'
    'oEa2luZBgCIAEoDjIbLnRva3VseS5saXZlLnYxLk92ZXJsYXlLaW5kUgRraW5kEhIKBG5hbWUY'
    'AyABKAlSBG5hbWUSFgoGcHJlc2V0GAQgASgJUgZwcmVzZXQSHQoKY3VzdG9tX2NzcxgFIAEoCV'
    'IJY3VzdG9tQ3NzEjsKCHNldHRpbmdzGAYgASgLMh8udG9rdWx5LmxpdmUudjEuT3ZlcmxheVNl'
    'dHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use createOverlayResponseDescriptor instead')
const CreateOverlayResponse$json = {
  '1': 'CreateOverlayResponse',
  '2': [
    {
      '1': 'overlay',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Overlay',
      '10': 'overlay'
    },
  ],
};

/// Descriptor for `CreateOverlayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createOverlayResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVPdmVybGF5UmVzcG9uc2USMQoHb3ZlcmxheRgBIAEoCzIXLnRva3VseS5saXZlLn'
    'YxLk92ZXJsYXlSB292ZXJsYXk=');

@$core.Deprecated('Use updateOverlayRequestDescriptor instead')
const UpdateOverlayRequest$json = {
  '1': 'UpdateOverlayRequest',
  '2': [
    {'1': 'overlay_id', '3': 1, '4': 1, '5': 9, '10': 'overlayId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {'1': 'preset', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'preset', '17': true},
    {
      '1': 'custom_css',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'customCss',
      '17': true
    },
    {
      '1': 'settings',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.OverlaySettings',
      '10': 'settings'
    },
    {'1': 'reset_goal', '3': 6, '4': 1, '5': 8, '10': 'resetGoal'},
  ],
  '8': [
    {'1': '_name'},
    {'1': '_preset'},
    {'1': '_custom_css'},
  ],
};

/// Descriptor for `UpdateOverlayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateOverlayRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVPdmVybGF5UmVxdWVzdBIdCgpvdmVybGF5X2lkGAEgASgJUglvdmVybGF5SWQSFw'
    'oEbmFtZRgCIAEoCUgAUgRuYW1liAEBEhsKBnByZXNldBgDIAEoCUgBUgZwcmVzZXSIAQESIgoK'
    'Y3VzdG9tX2NzcxgEIAEoCUgCUgljdXN0b21Dc3OIAQESOwoIc2V0dGluZ3MYBSABKAsyHy50b2'
    't1bHkubGl2ZS52MS5PdmVybGF5U2V0dGluZ3NSCHNldHRpbmdzEh0KCnJlc2V0X2dvYWwYBiAB'
    'KAhSCXJlc2V0R29hbEIHCgVfbmFtZUIJCgdfcHJlc2V0Qg0KC19jdXN0b21fY3Nz');

@$core.Deprecated('Use updateOverlayResponseDescriptor instead')
const UpdateOverlayResponse$json = {
  '1': 'UpdateOverlayResponse',
  '2': [
    {
      '1': 'overlay',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Overlay',
      '10': 'overlay'
    },
  ],
};

/// Descriptor for `UpdateOverlayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateOverlayResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVPdmVybGF5UmVzcG9uc2USMQoHb3ZlcmxheRgBIAEoCzIXLnRva3VseS5saXZlLn'
    'YxLk92ZXJsYXlSB292ZXJsYXk=');

@$core.Deprecated('Use deleteOverlayRequestDescriptor instead')
const DeleteOverlayRequest$json = {
  '1': 'DeleteOverlayRequest',
  '2': [
    {'1': 'overlay_id', '3': 1, '4': 1, '5': 9, '10': 'overlayId'},
  ],
};

/// Descriptor for `DeleteOverlayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteOverlayRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVPdmVybGF5UmVxdWVzdBIdCgpvdmVybGF5X2lkGAEgASgJUglvdmVybGF5SWQ=');

@$core.Deprecated('Use deleteOverlayResponseDescriptor instead')
const DeleteOverlayResponse$json = {
  '1': 'DeleteOverlayResponse',
};

/// Descriptor for `DeleteOverlayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteOverlayResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVPdmVybGF5UmVzcG9uc2U=');

@$core.Deprecated('Use rotateOverlayTokenRequestDescriptor instead')
const RotateOverlayTokenRequest$json = {
  '1': 'RotateOverlayTokenRequest',
  '2': [
    {'1': 'overlay_id', '3': 1, '4': 1, '5': 9, '10': 'overlayId'},
  ],
};

/// Descriptor for `RotateOverlayTokenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateOverlayTokenRequestDescriptor =
    $convert.base64Decode(
        'ChlSb3RhdGVPdmVybGF5VG9rZW5SZXF1ZXN0Eh0KCm92ZXJsYXlfaWQYASABKAlSCW92ZXJsYX'
        'lJZA==');

@$core.Deprecated('Use rotateOverlayTokenResponseDescriptor instead')
const RotateOverlayTokenResponse$json = {
  '1': 'RotateOverlayTokenResponse',
  '2': [
    {
      '1': 'overlay',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Overlay',
      '10': 'overlay'
    },
  ],
};

/// Descriptor for `RotateOverlayTokenResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rotateOverlayTokenResponseDescriptor =
    $convert.base64Decode(
        'ChpSb3RhdGVPdmVybGF5VG9rZW5SZXNwb25zZRIxCgdvdmVybGF5GAEgASgLMhcudG9rdWx5Lm'
        'xpdmUudjEuT3ZlcmxheVIHb3ZlcmxheQ==');

@$core.Deprecated('Use goalProgressDescriptor instead')
const GoalProgress$json = {
  '1': 'GoalProgress',
  '2': [
    {'1': 'overlay_id', '3': 1, '4': 1, '5': 9, '10': 'overlayId'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.GoalKind',
      '10': 'kind'
    },
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'current', '3': 4, '4': 1, '5': 3, '10': 'current'},
    {'1': 'target', '3': 5, '4': 1, '5': 3, '10': 'target'},
  ],
};

/// Descriptor for `GoalProgress`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List goalProgressDescriptor = $convert.base64Decode(
    'CgxHb2FsUHJvZ3Jlc3MSHQoKb3ZlcmxheV9pZBgBIAEoCVIJb3ZlcmxheUlkEiwKBGtpbmQYAi'
    'ABKA4yGC50b2t1bHkubGl2ZS52MS5Hb2FsS2luZFIEa2luZBIUCgV0aXRsZRgDIAEoCVIFdGl0'
    'bGUSGAoHY3VycmVudBgEIAEoA1IHY3VycmVudBIWCgZ0YXJnZXQYBSABKANSBnRhcmdldA==');

@$core.Deprecated('Use getOverlayRequestDescriptor instead')
const GetOverlayRequest$json = {
  '1': 'GetOverlayRequest',
  '2': [
    {'1': 'token', '3': 1, '4': 1, '5': 9, '10': 'token'},
  ],
};

/// Descriptor for `GetOverlayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getOverlayRequestDescriptor = $convert
    .base64Decode('ChFHZXRPdmVybGF5UmVxdWVzdBIUCgV0b2tlbhgBIAEoCVIFdG9rZW4=');

@$core.Deprecated('Use getOverlayResponseDescriptor instead')
const GetOverlayResponse$json = {
  '1': 'GetOverlayResponse',
  '2': [
    {
      '1': 'overlay',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Overlay',
      '10': 'overlay'
    },
    {'1': 'css', '3': 2, '4': 1, '5': 9, '10': 'css'},
    {
      '1': 'channel',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.ChannelSummary',
      '10': 'channel'
    },
    {
      '1': 'stream',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'stream'
    },
    {'1': 'realtime_topic', '3': 5, '4': 1, '5': 9, '10': 'realtimeTopic'},
    {
      '1': 'recent_messages',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'recentMessages'
    },
    {
      '1': 'goal',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.GoalProgress',
      '10': 'goal'
    },
    {
      '1': 'poll',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `GetOverlayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getOverlayResponseDescriptor = $convert.base64Decode(
    'ChJHZXRPdmVybGF5UmVzcG9uc2USMQoHb3ZlcmxheRgBIAEoCzIXLnRva3VseS5saXZlLnYxLk'
    '92ZXJsYXlSB292ZXJsYXkSEAoDY3NzGAIgASgJUgNjc3MSOgoHY2hhbm5lbBgDIAEoCzIgLnRv'
    'a3VseS5jb21tb24udjEuQ2hhbm5lbFN1bW1hcnlSB2NoYW5uZWwSNQoGc3RyZWFtGAQgASgLMh'
    '0udG9rdWx5LmxpdmUudjEuU3RyZWFtU3VtbWFyeVIGc3RyZWFtEiUKDnJlYWx0aW1lX3RvcGlj'
    'GAUgASgJUg1yZWFsdGltZVRvcGljEkQKD3JlY2VudF9tZXNzYWdlcxgGIAMoCzIbLnRva3VseS'
    '5saXZlLnYxLkNoYXRNZXNzYWdlUg5yZWNlbnRNZXNzYWdlcxIwCgRnb2FsGAcgASgLMhwudG9r'
    'dWx5LmxpdmUudjEuR29hbFByb2dyZXNzUgRnb2FsEigKBHBvbGwYCCABKAsyFC50b2t1bHkubG'
    'l2ZS52MS5Qb2xsUgRwb2xs');

@$core.Deprecated('Use sendTestAlertRequestDescriptor instead')
const SendTestAlertRequest$json = {
  '1': 'SendTestAlertRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.AlertKind',
      '10': 'kind'
    },
  ],
};

/// Descriptor for `SendTestAlertRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendTestAlertRequestDescriptor = $convert.base64Decode(
    'ChRTZW5kVGVzdEFsZXJ0UmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQSLQ'
    'oEa2luZBgCIAEoDjIZLnRva3VseS5saXZlLnYxLkFsZXJ0S2luZFIEa2luZA==');

@$core.Deprecated('Use sendTestAlertResponseDescriptor instead')
const SendTestAlertResponse$json = {
  '1': 'SendTestAlertResponse',
  '2': [
    {'1': 'overlay_count', '3': 1, '4': 1, '5': 5, '10': 'overlayCount'},
  ],
};

/// Descriptor for `SendTestAlertResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendTestAlertResponseDescriptor = $convert.base64Decode(
    'ChVTZW5kVGVzdEFsZXJ0UmVzcG9uc2USIwoNb3ZlcmxheV9jb3VudBgBIAEoBVIMb3ZlcmxheU'
    'NvdW50');

@$core.Deprecated('Use alertDescriptor instead')
const Alert$json = {
  '1': 'Alert',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.AlertKind',
      '10': 'kind'
    },
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'avatar',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'avatar'
    },
    {'1': 'coins', '3': 4, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'tier', '3': 5, '4': 1, '5': 5, '10': 'tier'},
    {'1': 'message', '3': 6, '4': 1, '5': 9, '10': 'message'},
    {'1': 'viewer_count', '3': 7, '4': 1, '5': 3, '10': 'viewerCount'},
    {'1': 'test', '3': 8, '4': 1, '5': 8, '10': 'test'},
  ],
};

/// Descriptor for `Alert`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List alertDescriptor = $convert.base64Decode(
    'CgVBbGVydBItCgRraW5kGAEgASgOMhkudG9rdWx5LmxpdmUudjEuQWxlcnRLaW5kUgRraW5kEh'
    'IKBG5hbWUYAiABKAlSBG5hbWUSLwoGYXZhdGFyGAMgASgLMhcudG9rdWx5LmNvbW1vbi52MS5J'
    'bWFnZVIGYXZhdGFyEhQKBWNvaW5zGAQgASgDUgVjb2lucxISCgR0aWVyGAUgASgFUgR0aWVyEh'
    'gKB21lc3NhZ2UYBiABKAlSB21lc3NhZ2USIQoMdmlld2VyX2NvdW50GAcgASgDUgt2aWV3ZXJD'
    'b3VudBISCgR0ZXN0GAggASgIUgR0ZXN0');

@$core.Deprecated('Use viewerSampleDescriptor instead')
const ViewerSample$json = {
  '1': 'ViewerSample',
  '2': [
    {
      '1': 'at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'at'
    },
    {'1': 'viewers', '3': 2, '4': 1, '5': 3, '10': 'viewers'},
  ],
};

/// Descriptor for `ViewerSample`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List viewerSampleDescriptor = $convert.base64Decode(
    'CgxWaWV3ZXJTYW1wbGUSKgoCYXQYASABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUg'
    'JhdBIYCgd2aWV3ZXJzGAIgASgDUgd2aWV3ZXJz');

@$core.Deprecated('Use realtimeStatsDescriptor instead')
const RealtimeStats$json = {
  '1': 'RealtimeStats',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.live.v1.StreamStatus',
      '10': 'status'
    },
    {
      '1': 'encoder_connected',
      '3': 2,
      '4': 1,
      '5': 8,
      '10': 'encoderConnected'
    },
    {'1': 'viewers', '3': 3, '4': 1, '5': 3, '10': 'viewers'},
    {'1': 'peak_viewers', '3': 4, '4': 1, '5': 3, '10': 'peakViewers'},
    {'1': 'uptime_seconds', '3': 5, '4': 1, '5': 3, '10': 'uptimeSeconds'},
    {'1': 'like_count', '3': 6, '4': 1, '5': 3, '10': 'likeCount'},
    {
      '1': 'chat_message_count',
      '3': 7,
      '4': 1,
      '5': 3,
      '10': 'chatMessageCount'
    },
    {
      '1': 'chat_messages_per_minute',
      '3': 8,
      '4': 1,
      '5': 3,
      '10': 'chatMessagesPerMinute'
    },
    {'1': 'gift_coins', '3': 9, '4': 1, '5': 3, '10': 'giftCoins'},
    {'1': 'gift_count', '3': 10, '4': 1, '5': 3, '10': 'giftCount'},
    {'1': 'new_subscribers', '3': 11, '4': 1, '5': 3, '10': 'newSubscribers'},
    {
      '1': 'viewer_samples',
      '3': 12,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.ViewerSample',
      '10': 'viewerSamples'
    },
  ],
};

/// Descriptor for `RealtimeStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List realtimeStatsDescriptor = $convert.base64Decode(
    'Cg1SZWFsdGltZVN0YXRzEjQKBnN0YXR1cxgBIAEoDjIcLnRva3VseS5saXZlLnYxLlN0cmVhbV'
    'N0YXR1c1IGc3RhdHVzEisKEWVuY29kZXJfY29ubmVjdGVkGAIgASgIUhBlbmNvZGVyQ29ubmVj'
    'dGVkEhgKB3ZpZXdlcnMYAyABKANSB3ZpZXdlcnMSIQoMcGVha192aWV3ZXJzGAQgASgDUgtwZW'
    'FrVmlld2VycxIlCg51cHRpbWVfc2Vjb25kcxgFIAEoA1INdXB0aW1lU2Vjb25kcxIdCgpsaWtl'
    'X2NvdW50GAYgASgDUglsaWtlQ291bnQSLAoSY2hhdF9tZXNzYWdlX2NvdW50GAcgASgDUhBjaG'
    'F0TWVzc2FnZUNvdW50EjcKGGNoYXRfbWVzc2FnZXNfcGVyX21pbnV0ZRgIIAEoA1IVY2hhdE1l'
    'c3NhZ2VzUGVyTWludXRlEh0KCmdpZnRfY29pbnMYCSABKANSCWdpZnRDb2lucxIdCgpnaWZ0X2'
    'NvdW50GAogASgDUglnaWZ0Q291bnQSJwoPbmV3X3N1YnNjcmliZXJzGAsgASgDUg5uZXdTdWJz'
    'Y3JpYmVycxJDCg52aWV3ZXJfc2FtcGxlcxgMIAMoCzIcLnRva3VseS5saXZlLnYxLlZpZXdlcl'
    'NhbXBsZVINdmlld2VyU2FtcGxlcw==');

@$core.Deprecated('Use getRealtimeStatsRequestDescriptor instead')
const GetRealtimeStatsRequest$json = {
  '1': 'GetRealtimeStatsRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `GetRealtimeStatsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRealtimeStatsRequestDescriptor =
    $convert.base64Decode(
        'ChdHZXRSZWFsdGltZVN0YXRzUmVxdWVzdBIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlk');

@$core.Deprecated('Use getRealtimeStatsResponseDescriptor instead')
const GetRealtimeStatsResponse$json = {
  '1': 'GetRealtimeStatsResponse',
  '2': [
    {
      '1': 'stats',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.RealtimeStats',
      '10': 'stats'
    },
  ],
};

/// Descriptor for `GetRealtimeStatsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRealtimeStatsResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRSZWFsdGltZVN0YXRzUmVzcG9uc2USMwoFc3RhdHMYASABKAsyHS50b2t1bHkubGl2ZS'
        '52MS5SZWFsdGltZVN0YXRzUgVzdGF0cw==');

@$core.Deprecated('Use streamReportDescriptor instead')
const StreamReport$json = {
  '1': 'StreamReport',
  '2': [
    {
      '1': 'stream',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'stream'
    },
    {'1': 'duration_seconds', '3': 2, '4': 1, '5': 3, '10': 'durationSeconds'},
    {'1': 'peak_viewers', '3': 3, '4': 1, '5': 3, '10': 'peakViewers'},
    {'1': 'average_viewers', '3': 4, '4': 1, '5': 1, '10': 'averageViewers'},
    {
      '1': 'chat_message_count',
      '3': 5,
      '4': 1,
      '5': 3,
      '10': 'chatMessageCount'
    },
    {'1': 'new_subscribers', '3': 6, '4': 1, '5': 3, '10': 'newSubscribers'},
    {'1': 'gift_coins', '3': 7, '4': 1, '5': 3, '10': 'giftCoins'},
    {'1': 'gift_net_coins', '3': 8, '4': 1, '5': 3, '10': 'giftNetCoins'},
    {'1': 'gift_count', '3': 9, '4': 1, '5': 3, '10': 'giftCount'},
    {'1': 'like_count', '3': 10, '4': 1, '5': 3, '10': 'likeCount'},
  ],
};

/// Descriptor for `StreamReport`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streamReportDescriptor = $convert.base64Decode(
    'CgxTdHJlYW1SZXBvcnQSNQoGc3RyZWFtGAEgASgLMh0udG9rdWx5LmxpdmUudjEuU3RyZWFtU3'
    'VtbWFyeVIGc3RyZWFtEikKEGR1cmF0aW9uX3NlY29uZHMYAiABKANSD2R1cmF0aW9uU2Vjb25k'
    'cxIhCgxwZWFrX3ZpZXdlcnMYAyABKANSC3BlYWtWaWV3ZXJzEicKD2F2ZXJhZ2Vfdmlld2Vycx'
    'gEIAEoAVIOYXZlcmFnZVZpZXdlcnMSLAoSY2hhdF9tZXNzYWdlX2NvdW50GAUgASgDUhBjaGF0'
    'TWVzc2FnZUNvdW50EicKD25ld19zdWJzY3JpYmVycxgGIAEoA1IObmV3U3Vic2NyaWJlcnMSHQ'
    'oKZ2lmdF9jb2lucxgHIAEoA1IJZ2lmdENvaW5zEiQKDmdpZnRfbmV0X2NvaW5zGAggASgDUgxn'
    'aWZ0TmV0Q29pbnMSHQoKZ2lmdF9jb3VudBgJIAEoA1IJZ2lmdENvdW50Eh0KCmxpa2VfY291bn'
    'QYCiABKANSCWxpa2VDb3VudA==');

@$core.Deprecated('Use streamAnalyticsDescriptor instead')
const StreamAnalytics$json = {
  '1': 'StreamAnalytics',
  '2': [
    {
      '1': 'report',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamReport',
      '10': 'report'
    },
    {'1': 'unique_viewers', '3': 2, '4': 1, '5': 3, '10': 'uniqueViewers'},
    {'1': 'watch_seconds', '3': 3, '4': 1, '5': 3, '10': 'watchSeconds'},
    {
      '1': 'average_watch_seconds',
      '3': 4,
      '4': 1,
      '5': 1,
      '10': 'averageWatchSeconds'
    },
    {'1': 'unique_chatters', '3': 5, '4': 1, '5': 3, '10': 'uniqueChatters'},
    {
      '1': 'viewer_samples',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.ViewerSample',
      '10': 'viewerSamples'
    },
    {
      '1': 'top_supporters',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.Supporter',
      '10': 'topSupporters'
    },
  ],
};

/// Descriptor for `StreamAnalytics`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streamAnalyticsDescriptor = $convert.base64Decode(
    'Cg9TdHJlYW1BbmFseXRpY3MSNAoGcmVwb3J0GAEgASgLMhwudG9rdWx5LmxpdmUudjEuU3RyZW'
    'FtUmVwb3J0UgZyZXBvcnQSJQoOdW5pcXVlX3ZpZXdlcnMYAiABKANSDXVuaXF1ZVZpZXdlcnMS'
    'IwoNd2F0Y2hfc2Vjb25kcxgDIAEoA1IMd2F0Y2hTZWNvbmRzEjIKFWF2ZXJhZ2Vfd2F0Y2hfc2'
    'Vjb25kcxgEIAEoAVITYXZlcmFnZVdhdGNoU2Vjb25kcxInCg91bmlxdWVfY2hhdHRlcnMYBSAB'
    'KANSDnVuaXF1ZUNoYXR0ZXJzEkMKDnZpZXdlcl9zYW1wbGVzGAYgAygLMhwudG9rdWx5Lmxpdm'
    'UudjEuVmlld2VyU2FtcGxlUg12aWV3ZXJTYW1wbGVzEkAKDnRvcF9zdXBwb3J0ZXJzGAcgAygL'
    'MhkudG9rdWx5LmxpdmUudjEuU3VwcG9ydGVyUg10b3BTdXBwb3J0ZXJz');

@$core.Deprecated('Use getStreamAnalyticsRequestDescriptor instead')
const GetStreamAnalyticsRequest$json = {
  '1': 'GetStreamAnalyticsRequest',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
  ],
};

/// Descriptor for `GetStreamAnalyticsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStreamAnalyticsRequestDescriptor =
    $convert.base64Decode(
        'ChlHZXRTdHJlYW1BbmFseXRpY3NSZXF1ZXN0EhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSW'
        'Q=');

@$core.Deprecated('Use getStreamAnalyticsResponseDescriptor instead')
const GetStreamAnalyticsResponse$json = {
  '1': 'GetStreamAnalyticsResponse',
  '2': [
    {
      '1': 'analytics',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamAnalytics',
      '10': 'analytics'
    },
  ],
};

/// Descriptor for `GetStreamAnalyticsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStreamAnalyticsResponseDescriptor =
    $convert.base64Decode(
        'ChpHZXRTdHJlYW1BbmFseXRpY3NSZXNwb25zZRI9CglhbmFseXRpY3MYASABKAsyHy50b2t1bH'
        'kubGl2ZS52MS5TdHJlYW1BbmFseXRpY3NSCWFuYWx5dGljcw==');

@$core.Deprecated('Use listStreamReportsRequestDescriptor instead')
const ListStreamReportsRequest$json = {
  '1': 'ListStreamReportsRequest',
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

/// Descriptor for `ListStreamReportsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStreamReportsRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0U3RyZWFtUmVwb3J0c1JlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbE'
        'lkEjEKBHBhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listStreamReportsResponseDescriptor instead')
const ListStreamReportsResponse$json = {
  '1': 'ListStreamReportsResponse',
  '2': [
    {
      '1': 'reports',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.live.v1.StreamReport',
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

/// Descriptor for `ListStreamReportsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStreamReportsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0U3RyZWFtUmVwb3J0c1Jlc3BvbnNlEjYKB3JlcG9ydHMYASADKAsyHC50b2t1bHkubG'
    'l2ZS52MS5TdHJlYW1SZXBvcnRSB3JlcG9ydHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21t'
    'b24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use streamStatsDescriptor instead')
const StreamStats$json = {
  '1': 'StreamStats',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'viewer_count', '3': 2, '4': 1, '5': 3, '10': 'viewerCount'},
    {'1': 'peak_viewer_count', '3': 3, '4': 1, '5': 3, '10': 'peakViewerCount'},
    {'1': 'like_count', '3': 4, '4': 1, '5': 3, '10': 'likeCount'},
  ],
};

/// Descriptor for `StreamStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streamStatsDescriptor = $convert.base64Decode(
    'CgtTdHJlYW1TdGF0cxIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlkEiEKDHZpZXdlcl9jb3'
    'VudBgCIAEoA1ILdmlld2VyQ291bnQSKgoRcGVha192aWV3ZXJfY291bnQYAyABKANSD3BlYWtW'
    'aWV3ZXJDb3VudBIdCgpsaWtlX2NvdW50GAQgASgDUglsaWtlQ291bnQ=');

@$core.Deprecated('Use chatMessageDeletedDescriptor instead')
const ChatMessageDeleted$json = {
  '1': 'ChatMessageDeleted',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'message_id', '3': 2, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `ChatMessageDeleted`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatMessageDeletedDescriptor = $convert.base64Decode(
    'ChJDaGF0TWVzc2FnZURlbGV0ZWQSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZBIdCgptZX'
    'NzYWdlX2lkGAIgASgJUgltZXNzYWdlSWQ=');

@$core.Deprecated('Use chatUserClearedDescriptor instead')
const ChatUserCleared$json = {
  '1': 'ChatUserCleared',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ChatUserCleared`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatUserClearedDescriptor = $convert.base64Decode(
    'Cg9DaGF0VXNlckNsZWFyZWQSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZBIXCgd1c2VyX2'
    'lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use chatPinChangedDescriptor instead')
const ChatPinChanged$json = {
  '1': 'ChatPinChanged',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {
      '1': 'message',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '10': 'message'
    },
  ],
};

/// Descriptor for `ChatPinChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatPinChangedDescriptor = $convert.base64Decode(
    'Cg5DaGF0UGluQ2hhbmdlZBIbCglzdHJlYW1faWQYASABKAlSCHN0cmVhbUlkEjUKB21lc3NhZ2'
    'UYAiABKAsyGy50b2t1bHkubGl2ZS52MS5DaGF0TWVzc2FnZVIHbWVzc2FnZQ==');

@$core.Deprecated('Use chatSettingsChangedDescriptor instead')
const ChatSettingsChanged$json = {
  '1': 'ChatSettingsChanged',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {
      '1': 'chat',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatSettings',
      '10': 'chat'
    },
  ],
};

/// Descriptor for `ChatSettingsChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatSettingsChangedDescriptor = $convert.base64Decode(
    'ChNDaGF0U2V0dGluZ3NDaGFuZ2VkEhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQSMAoEY2'
    'hhdBgCIAEoCzIcLnRva3VseS5saXZlLnYxLkNoYXRTZXR0aW5nc1IEY2hhdA==');

@$core.Deprecated('Use chatRestrictionChangedDescriptor instead')
const ChatRestrictionChanged$json = {
  '1': 'ChatRestrictionChanged',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'restricted', '3': 2, '4': 1, '5': 8, '10': 'restricted'},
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

/// Descriptor for `ChatRestrictionChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatRestrictionChangedDescriptor = $convert.base64Decode(
    'ChZDaGF0UmVzdHJpY3Rpb25DaGFuZ2VkEh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZB'
    'IeCgpyZXN0cmljdGVkGAIgASgIUgpyZXN0cmljdGVkEjkKCmV4cGlyZXNfYXQYAyABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUglleHBpcmVzQXQ=');

@$core.Deprecated('Use raidDescriptor instead')
const Raid$json = {
  '1': 'Raid',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {
      '1': 'target',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '10': 'target'
    },
    {'1': 'viewer_count', '3': 3, '4': 1, '5': 3, '10': 'viewerCount'},
  ],
};

/// Descriptor for `Raid`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List raidDescriptor = $convert.base64Decode(
    'CgRSYWlkEhsKCXN0cmVhbV9pZBgBIAEoCVIIc3RyZWFtSWQSNQoGdGFyZ2V0GAIgASgLMh0udG'
    '9rdWx5LmxpdmUudjEuU3RyZWFtU3VtbWFyeVIGdGFyZ2V0EiEKDHZpZXdlcl9jb3VudBgDIAEo'
    'A1ILdmlld2VyQ291bnQ=');

@$core.Deprecated('Use encoderStateDescriptor instead')
const EncoderState$json = {
  '1': 'EncoderState',
  '2': [
    {'1': 'stream_id', '3': 1, '4': 1, '5': 9, '10': 'streamId'},
    {'1': 'connected', '3': 2, '4': 1, '5': 8, '10': 'connected'},
    {'1': 'protocol', '3': 3, '4': 1, '5': 9, '10': 'protocol'},
  ],
};

/// Descriptor for `EncoderState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List encoderStateDescriptor = $convert.base64Decode(
    'CgxFbmNvZGVyU3RhdGUSGwoJc3RyZWFtX2lkGAEgASgJUghzdHJlYW1JZBIcCgljb25uZWN0ZW'
    'QYAiABKAhSCWNvbm5lY3RlZBIaCghwcm90b2NvbBgDIAEoCVIIcHJvdG9jb2w=');

@$core.Deprecated('Use overlayChangedDescriptor instead')
const OverlayChanged$json = {
  '1': 'OverlayChanged',
  '2': [
    {'1': 'overlay_id', '3': 1, '4': 1, '5': 9, '10': 'overlayId'},
    {'1': 'revoked', '3': 2, '4': 1, '5': 8, '10': 'revoked'},
  ],
};

/// Descriptor for `OverlayChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List overlayChangedDescriptor = $convert.base64Decode(
    'Cg5PdmVybGF5Q2hhbmdlZBIdCgpvdmVybGF5X2lkGAEgASgJUglvdmVybGF5SWQSGAoHcmV2b2'
    'tlZBgCIAEoCFIHcmV2b2tlZA==');

@$core.Deprecated('Use liveEventDescriptor instead')
const LiveEvent$json = {
  '1': 'LiveEvent',
  '2': [
    {
      '1': 'stream_updated',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamSummary',
      '9': 0,
      '10': 'streamUpdated'
    },
    {
      '1': 'stats',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.StreamStats',
      '9': 0,
      '10': 'stats'
    },
    {
      '1': 'chat_message',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessage',
      '9': 0,
      '10': 'chatMessage'
    },
    {
      '1': 'chat_message_deleted',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatMessageDeleted',
      '9': 0,
      '10': 'chatMessageDeleted'
    },
    {
      '1': 'chat_user_cleared',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatUserCleared',
      '9': 0,
      '10': 'chatUserCleared'
    },
    {
      '1': 'chat_pin_changed',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatPinChanged',
      '9': 0,
      '10': 'chatPinChanged'
    },
    {
      '1': 'chat_settings_changed',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatSettingsChanged',
      '9': 0,
      '10': 'chatSettingsChanged'
    },
    {
      '1': 'chat_restriction_changed',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.ChatRestrictionChanged',
      '9': 0,
      '10': 'chatRestrictionChanged'
    },
    {
      '1': 'poll_updated',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Poll',
      '9': 0,
      '10': 'pollUpdated'
    },
    {
      '1': 'raid',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Raid',
      '9': 0,
      '10': 'raid'
    },
    {
      '1': 'encoder_state',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.EncoderState',
      '9': 0,
      '10': 'encoderState'
    },
    {
      '1': 'clip_updated',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Clip',
      '9': 0,
      '10': 'clipUpdated'
    },
    {
      '1': 'alert',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.Alert',
      '9': 0,
      '10': 'alert'
    },
    {
      '1': 'goal_progress',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.GoalProgress',
      '9': 0,
      '10': 'goalProgress'
    },
    {
      '1': 'overlay_changed',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.live.v1.OverlayChanged',
      '9': 0,
      '10': 'overlayChanged'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `LiveEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List liveEventDescriptor = $convert.base64Decode(
    'CglMaXZlRXZlbnQSRgoOc3RyZWFtX3VwZGF0ZWQYASABKAsyHS50b2t1bHkubGl2ZS52MS5TdH'
    'JlYW1TdW1tYXJ5SABSDXN0cmVhbVVwZGF0ZWQSMwoFc3RhdHMYAiABKAsyGy50b2t1bHkubGl2'
    'ZS52MS5TdHJlYW1TdGF0c0gAUgVzdGF0cxJACgxjaGF0X21lc3NhZ2UYAyABKAsyGy50b2t1bH'
    'kubGl2ZS52MS5DaGF0TWVzc2FnZUgAUgtjaGF0TWVzc2FnZRJWChRjaGF0X21lc3NhZ2VfZGVs'
    'ZXRlZBgEIAEoCzIiLnRva3VseS5saXZlLnYxLkNoYXRNZXNzYWdlRGVsZXRlZEgAUhJjaGF0TW'
    'Vzc2FnZURlbGV0ZWQSTQoRY2hhdF91c2VyX2NsZWFyZWQYBSABKAsyHy50b2t1bHkubGl2ZS52'
    'MS5DaGF0VXNlckNsZWFyZWRIAFIPY2hhdFVzZXJDbGVhcmVkEkoKEGNoYXRfcGluX2NoYW5nZW'
    'QYBiABKAsyHi50b2t1bHkubGl2ZS52MS5DaGF0UGluQ2hhbmdlZEgAUg5jaGF0UGluQ2hhbmdl'
    'ZBJZChVjaGF0X3NldHRpbmdzX2NoYW5nZWQYByABKAsyIy50b2t1bHkubGl2ZS52MS5DaGF0U2'
    'V0dGluZ3NDaGFuZ2VkSABSE2NoYXRTZXR0aW5nc0NoYW5nZWQSYgoYY2hhdF9yZXN0cmljdGlv'
    'bl9jaGFuZ2VkGAggASgLMiYudG9rdWx5LmxpdmUudjEuQ2hhdFJlc3RyaWN0aW9uQ2hhbmdlZE'
    'gAUhZjaGF0UmVzdHJpY3Rpb25DaGFuZ2VkEjkKDHBvbGxfdXBkYXRlZBgJIAEoCzIULnRva3Vs'
    'eS5saXZlLnYxLlBvbGxIAFILcG9sbFVwZGF0ZWQSKgoEcmFpZBgKIAEoCzIULnRva3VseS5saX'
    'ZlLnYxLlJhaWRIAFIEcmFpZBJDCg1lbmNvZGVyX3N0YXRlGAsgASgLMhwudG9rdWx5LmxpdmUu'
    'djEuRW5jb2RlclN0YXRlSABSDGVuY29kZXJTdGF0ZRI5CgxjbGlwX3VwZGF0ZWQYDCABKAsyFC'
    '50b2t1bHkubGl2ZS52MS5DbGlwSABSC2NsaXBVcGRhdGVkEi0KBWFsZXJ0GA0gASgLMhUudG9r'
    'dWx5LmxpdmUudjEuQWxlcnRIAFIFYWxlcnQSQwoNZ29hbF9wcm9ncmVzcxgOIAEoCzIcLnRva3'
    'VseS5saXZlLnYxLkdvYWxQcm9ncmVzc0gAUgxnb2FsUHJvZ3Jlc3MSSQoPb3ZlcmxheV9jaGFu'
    'Z2VkGA8gASgLMh4udG9rdWx5LmxpdmUudjEuT3ZlcmxheUNoYW5nZWRIAFIOb3ZlcmxheUNoYW'
    '5nZWRCBwoFZXZlbnQ=');

const $core.Map<$core.String, $core.dynamic> LiveStreamServiceBase$json = {
  '1': 'LiveStreamService',
  '2': [
    {
      '1': 'CreateStream',
      '2': '.tokuly.live.v1.CreateStreamRequest',
      '3': '.tokuly.live.v1.CreateStreamResponse'
    },
    {
      '1': 'UpdateStream',
      '2': '.tokuly.live.v1.UpdateStreamRequest',
      '3': '.tokuly.live.v1.UpdateStreamResponse'
    },
    {
      '1': 'DeleteStream',
      '2': '.tokuly.live.v1.DeleteStreamRequest',
      '3': '.tokuly.live.v1.DeleteStreamResponse'
    },
    {
      '1': 'GetStream',
      '2': '.tokuly.live.v1.GetStreamRequest',
      '3': '.tokuly.live.v1.GetStreamResponse'
    },
    {
      '1': 'ListChannelStreams',
      '2': '.tokuly.live.v1.ListChannelStreamsRequest',
      '3': '.tokuly.live.v1.ListChannelStreamsResponse'
    },
    {
      '1': 'ListLiveStreams',
      '2': '.tokuly.live.v1.ListLiveStreamsRequest',
      '3': '.tokuly.live.v1.ListLiveStreamsResponse'
    },
    {
      '1': 'ListUpcomingStreams',
      '2': '.tokuly.live.v1.ListUpcomingStreamsRequest',
      '3': '.tokuly.live.v1.ListUpcomingStreamsResponse'
    },
    {
      '1': 'ListSubscribedStreams',
      '2': '.tokuly.live.v1.ListSubscribedStreamsRequest',
      '3': '.tokuly.live.v1.ListSubscribedStreamsResponse'
    },
    {
      '1': 'ListFriendStreams',
      '2': '.tokuly.live.v1.ListFriendStreamsRequest',
      '3': '.tokuly.live.v1.ListFriendStreamsResponse'
    },
    {
      '1': 'GetIngestInfo',
      '2': '.tokuly.live.v1.GetIngestInfoRequest',
      '3': '.tokuly.live.v1.GetIngestInfoResponse'
    },
    {
      '1': 'RotateStreamKey',
      '2': '.tokuly.live.v1.RotateStreamKeyRequest',
      '3': '.tokuly.live.v1.RotateStreamKeyResponse'
    },
    {
      '1': 'StartStream',
      '2': '.tokuly.live.v1.StartStreamRequest',
      '3': '.tokuly.live.v1.StartStreamResponse'
    },
    {
      '1': 'EndStream',
      '2': '.tokuly.live.v1.EndStreamRequest',
      '3': '.tokuly.live.v1.EndStreamResponse'
    },
    {
      '1': 'SetReminder',
      '2': '.tokuly.live.v1.SetReminderRequest',
      '3': '.tokuly.live.v1.SetReminderResponse'
    },
    {
      '1': 'ReportWatching',
      '2': '.tokuly.live.v1.ReportWatchingRequest',
      '3': '.tokuly.live.v1.ReportWatchingResponse'
    },
    {
      '1': 'ListViewers',
      '2': '.tokuly.live.v1.ListViewersRequest',
      '3': '.tokuly.live.v1.ListViewersResponse'
    },
    {
      '1': 'RaidStream',
      '2': '.tokuly.live.v1.RaidStreamRequest',
      '3': '.tokuly.live.v1.RaidStreamResponse'
    },
    {
      '1': 'GetRaidSettings',
      '2': '.tokuly.live.v1.GetRaidSettingsRequest',
      '3': '.tokuly.live.v1.GetRaidSettingsResponse'
    },
    {
      '1': 'SetRaidSettings',
      '2': '.tokuly.live.v1.SetRaidSettingsRequest',
      '3': '.tokuly.live.v1.SetRaidSettingsResponse'
    },
  ],
};

@$core.Deprecated('Use liveStreamServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    LiveStreamServiceBase$messageJson = {
  '.tokuly.live.v1.CreateStreamRequest': CreateStreamRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.live.v1.ChatSettings': ChatSettings$json,
  '.tokuly.live.v1.CreateStreamResponse': CreateStreamResponse$json,
  '.tokuly.live.v1.Stream': Stream$json,
  '.tokuly.live.v1.StreamSummary': StreamSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.live.v1.Playback': Playback$json,
  '.tokuly.live.v1.ChatMessage': ChatMessage$json,
  '.tokuly.common.v1.Author': $0.Author$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.live.v1.ChatGift': ChatGift$json,
  '.tokuly.live.v1.ChatNotice': ChatNotice$json,
  '.tokuly.live.v1.Poll': Poll$json,
  '.tokuly.live.v1.PollOption': PollOption$json,
  '.tokuly.live.v1.StreamViewerState': StreamViewerState$json,
  '.tokuly.live.v1.StreamStudioInfo': StreamStudioInfo$json,
  '.tokuly.live.v1.UpdateStreamRequest': UpdateStreamRequest$json,
  '.tokuly.live.v1.TagList': TagList$json,
  '.tokuly.live.v1.UpdateStreamResponse': UpdateStreamResponse$json,
  '.tokuly.live.v1.DeleteStreamRequest': DeleteStreamRequest$json,
  '.tokuly.live.v1.DeleteStreamResponse': DeleteStreamResponse$json,
  '.tokuly.live.v1.GetStreamRequest': GetStreamRequest$json,
  '.tokuly.live.v1.GetStreamResponse': GetStreamResponse$json,
  '.tokuly.live.v1.ListChannelStreamsRequest': ListChannelStreamsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.live.v1.ListChannelStreamsResponse': ListChannelStreamsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.live.v1.ListLiveStreamsRequest': ListLiveStreamsRequest$json,
  '.tokuly.live.v1.ListLiveStreamsResponse': ListLiveStreamsResponse$json,
  '.tokuly.live.v1.ListUpcomingStreamsRequest': ListUpcomingStreamsRequest$json,
  '.tokuly.live.v1.ListUpcomingStreamsResponse':
      ListUpcomingStreamsResponse$json,
  '.tokuly.live.v1.ListSubscribedStreamsRequest':
      ListSubscribedStreamsRequest$json,
  '.tokuly.live.v1.ListSubscribedStreamsResponse':
      ListSubscribedStreamsResponse$json,
  '.tokuly.live.v1.ListFriendStreamsRequest': ListFriendStreamsRequest$json,
  '.tokuly.live.v1.ListFriendStreamsResponse': ListFriendStreamsResponse$json,
  '.tokuly.live.v1.GetIngestInfoRequest': GetIngestInfoRequest$json,
  '.tokuly.live.v1.GetIngestInfoResponse': GetIngestInfoResponse$json,
  '.tokuly.live.v1.IngestInfo': IngestInfo$json,
  '.tokuly.live.v1.RotateStreamKeyRequest': RotateStreamKeyRequest$json,
  '.tokuly.live.v1.RotateStreamKeyResponse': RotateStreamKeyResponse$json,
  '.tokuly.live.v1.StartStreamRequest': StartStreamRequest$json,
  '.tokuly.live.v1.StartStreamResponse': StartStreamResponse$json,
  '.tokuly.live.v1.EndStreamRequest': EndStreamRequest$json,
  '.tokuly.live.v1.EndStreamResponse': EndStreamResponse$json,
  '.tokuly.live.v1.SetReminderRequest': SetReminderRequest$json,
  '.tokuly.live.v1.SetReminderResponse': SetReminderResponse$json,
  '.tokuly.live.v1.ReportWatchingRequest': ReportWatchingRequest$json,
  '.tokuly.live.v1.ReportWatchingResponse': ReportWatchingResponse$json,
  '.tokuly.live.v1.ListViewersRequest': ListViewersRequest$json,
  '.tokuly.live.v1.ListViewersResponse': ListViewersResponse$json,
  '.tokuly.live.v1.Viewer': Viewer$json,
  '.tokuly.live.v1.RaidStreamRequest': RaidStreamRequest$json,
  '.tokuly.live.v1.RaidStreamResponse': RaidStreamResponse$json,
  '.tokuly.live.v1.GetRaidSettingsRequest': GetRaidSettingsRequest$json,
  '.tokuly.live.v1.GetRaidSettingsResponse': GetRaidSettingsResponse$json,
  '.tokuly.live.v1.RaidSettings': RaidSettings$json,
  '.tokuly.live.v1.SetRaidSettingsRequest': SetRaidSettingsRequest$json,
  '.tokuly.live.v1.SetRaidSettingsResponse': SetRaidSettingsResponse$json,
};

/// Descriptor for `LiveStreamService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List liveStreamServiceDescriptor = $convert.base64Decode(
    'ChFMaXZlU3RyZWFtU2VydmljZRJZCgxDcmVhdGVTdHJlYW0SIy50b2t1bHkubGl2ZS52MS5Dcm'
    'VhdGVTdHJlYW1SZXF1ZXN0GiQudG9rdWx5LmxpdmUudjEuQ3JlYXRlU3RyZWFtUmVzcG9uc2US'
    'WQoMVXBkYXRlU3RyZWFtEiMudG9rdWx5LmxpdmUudjEuVXBkYXRlU3RyZWFtUmVxdWVzdBokLn'
    'Rva3VseS5saXZlLnYxLlVwZGF0ZVN0cmVhbVJlc3BvbnNlElkKDERlbGV0ZVN0cmVhbRIjLnRv'
    'a3VseS5saXZlLnYxLkRlbGV0ZVN0cmVhbVJlcXVlc3QaJC50b2t1bHkubGl2ZS52MS5EZWxldG'
    'VTdHJlYW1SZXNwb25zZRJQCglHZXRTdHJlYW0SIC50b2t1bHkubGl2ZS52MS5HZXRTdHJlYW1S'
    'ZXF1ZXN0GiEudG9rdWx5LmxpdmUudjEuR2V0U3RyZWFtUmVzcG9uc2USawoSTGlzdENoYW5uZW'
    'xTdHJlYW1zEikudG9rdWx5LmxpdmUudjEuTGlzdENoYW5uZWxTdHJlYW1zUmVxdWVzdBoqLnRv'
    'a3VseS5saXZlLnYxLkxpc3RDaGFubmVsU3RyZWFtc1Jlc3BvbnNlEmIKD0xpc3RMaXZlU3RyZW'
    'FtcxImLnRva3VseS5saXZlLnYxLkxpc3RMaXZlU3RyZWFtc1JlcXVlc3QaJy50b2t1bHkubGl2'
    'ZS52MS5MaXN0TGl2ZVN0cmVhbXNSZXNwb25zZRJuChNMaXN0VXBjb21pbmdTdHJlYW1zEioudG'
    '9rdWx5LmxpdmUudjEuTGlzdFVwY29taW5nU3RyZWFtc1JlcXVlc3QaKy50b2t1bHkubGl2ZS52'
    'MS5MaXN0VXBjb21pbmdTdHJlYW1zUmVzcG9uc2USdAoVTGlzdFN1YnNjcmliZWRTdHJlYW1zEi'
    'wudG9rdWx5LmxpdmUudjEuTGlzdFN1YnNjcmliZWRTdHJlYW1zUmVxdWVzdBotLnRva3VseS5s'
    'aXZlLnYxLkxpc3RTdWJzY3JpYmVkU3RyZWFtc1Jlc3BvbnNlEmgKEUxpc3RGcmllbmRTdHJlYW'
    '1zEigudG9rdWx5LmxpdmUudjEuTGlzdEZyaWVuZFN0cmVhbXNSZXF1ZXN0GikudG9rdWx5Lmxp'
    'dmUudjEuTGlzdEZyaWVuZFN0cmVhbXNSZXNwb25zZRJcCg1HZXRJbmdlc3RJbmZvEiQudG9rdW'
    'x5LmxpdmUudjEuR2V0SW5nZXN0SW5mb1JlcXVlc3QaJS50b2t1bHkubGl2ZS52MS5HZXRJbmdl'
    'c3RJbmZvUmVzcG9uc2USYgoPUm90YXRlU3RyZWFtS2V5EiYudG9rdWx5LmxpdmUudjEuUm90YX'
    'RlU3RyZWFtS2V5UmVxdWVzdBonLnRva3VseS5saXZlLnYxLlJvdGF0ZVN0cmVhbUtleVJlc3Bv'
    'bnNlElYKC1N0YXJ0U3RyZWFtEiIudG9rdWx5LmxpdmUudjEuU3RhcnRTdHJlYW1SZXF1ZXN0Gi'
    'MudG9rdWx5LmxpdmUudjEuU3RhcnRTdHJlYW1SZXNwb25zZRJQCglFbmRTdHJlYW0SIC50b2t1'
    'bHkubGl2ZS52MS5FbmRTdHJlYW1SZXF1ZXN0GiEudG9rdWx5LmxpdmUudjEuRW5kU3RyZWFtUm'
    'VzcG9uc2USVgoLU2V0UmVtaW5kZXISIi50b2t1bHkubGl2ZS52MS5TZXRSZW1pbmRlclJlcXVl'
    'c3QaIy50b2t1bHkubGl2ZS52MS5TZXRSZW1pbmRlclJlc3BvbnNlEl8KDlJlcG9ydFdhdGNoaW'
    '5nEiUudG9rdWx5LmxpdmUudjEuUmVwb3J0V2F0Y2hpbmdSZXF1ZXN0GiYudG9rdWx5LmxpdmUu'
    'djEuUmVwb3J0V2F0Y2hpbmdSZXNwb25zZRJWCgtMaXN0Vmlld2VycxIiLnRva3VseS5saXZlLn'
    'YxLkxpc3RWaWV3ZXJzUmVxdWVzdBojLnRva3VseS5saXZlLnYxLkxpc3RWaWV3ZXJzUmVzcG9u'
    'c2USUwoKUmFpZFN0cmVhbRIhLnRva3VseS5saXZlLnYxLlJhaWRTdHJlYW1SZXF1ZXN0GiIudG'
    '9rdWx5LmxpdmUudjEuUmFpZFN0cmVhbVJlc3BvbnNlEmIKD0dldFJhaWRTZXR0aW5ncxImLnRv'
    'a3VseS5saXZlLnYxLkdldFJhaWRTZXR0aW5nc1JlcXVlc3QaJy50b2t1bHkubGl2ZS52MS5HZX'
    'RSYWlkU2V0dGluZ3NSZXNwb25zZRJiCg9TZXRSYWlkU2V0dGluZ3MSJi50b2t1bHkubGl2ZS52'
    'MS5TZXRSYWlkU2V0dGluZ3NSZXF1ZXN0GicudG9rdWx5LmxpdmUudjEuU2V0UmFpZFNldHRpbm'
    'dzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> LiveChatServiceBase$json = {
  '1': 'LiveChatService',
  '2': [
    {
      '1': 'SendChatMessage',
      '2': '.tokuly.live.v1.SendChatMessageRequest',
      '3': '.tokuly.live.v1.SendChatMessageResponse'
    },
    {
      '1': 'ListChatMessages',
      '2': '.tokuly.live.v1.ListChatMessagesRequest',
      '3': '.tokuly.live.v1.ListChatMessagesResponse'
    },
    {
      '1': 'ListChatReplay',
      '2': '.tokuly.live.v1.ListChatReplayRequest',
      '3': '.tokuly.live.v1.ListChatReplayResponse'
    },
    {
      '1': 'DeleteChatMessage',
      '2': '.tokuly.live.v1.DeleteChatMessageRequest',
      '3': '.tokuly.live.v1.DeleteChatMessageResponse'
    },
    {
      '1': 'PinChatMessage',
      '2': '.tokuly.live.v1.PinChatMessageRequest',
      '3': '.tokuly.live.v1.PinChatMessageResponse'
    },
    {
      '1': 'UnpinChatMessage',
      '2': '.tokuly.live.v1.UnpinChatMessageRequest',
      '3': '.tokuly.live.v1.UnpinChatMessageResponse'
    },
    {
      '1': 'UpdateChatSettings',
      '2': '.tokuly.live.v1.UpdateChatSettingsRequest',
      '3': '.tokuly.live.v1.UpdateChatSettingsResponse'
    },
    {
      '1': 'GetBannedWords',
      '2': '.tokuly.live.v1.GetBannedWordsRequest',
      '3': '.tokuly.live.v1.GetBannedWordsResponse'
    },
    {
      '1': 'SetBannedWords',
      '2': '.tokuly.live.v1.SetBannedWordsRequest',
      '3': '.tokuly.live.v1.SetBannedWordsResponse'
    },
    {
      '1': 'RestrictChatUser',
      '2': '.tokuly.live.v1.RestrictChatUserRequest',
      '3': '.tokuly.live.v1.RestrictChatUserResponse'
    },
    {
      '1': 'UnrestrictChatUser',
      '2': '.tokuly.live.v1.UnrestrictChatUserRequest',
      '3': '.tokuly.live.v1.UnrestrictChatUserResponse'
    },
    {
      '1': 'ListChatRestrictions',
      '2': '.tokuly.live.v1.ListChatRestrictionsRequest',
      '3': '.tokuly.live.v1.ListChatRestrictionsResponse'
    },
    {
      '1': 'AddModerator',
      '2': '.tokuly.live.v1.AddModeratorRequest',
      '3': '.tokuly.live.v1.AddModeratorResponse'
    },
    {
      '1': 'RemoveModerator',
      '2': '.tokuly.live.v1.RemoveModeratorRequest',
      '3': '.tokuly.live.v1.RemoveModeratorResponse'
    },
    {
      '1': 'ListModerators',
      '2': '.tokuly.live.v1.ListModeratorsRequest',
      '3': '.tokuly.live.v1.ListModeratorsResponse'
    },
  ],
};

@$core.Deprecated('Use liveChatServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    LiveChatServiceBase$messageJson = {
  '.tokuly.live.v1.SendChatMessageRequest': SendChatMessageRequest$json,
  '.tokuly.live.v1.SendChatMessageResponse': SendChatMessageResponse$json,
  '.tokuly.live.v1.ChatMessage': ChatMessage$json,
  '.tokuly.common.v1.Author': $0.Author$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.live.v1.ChatGift': ChatGift$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.live.v1.ChatNotice': ChatNotice$json,
  '.tokuly.live.v1.ListChatMessagesRequest': ListChatMessagesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.live.v1.ListChatMessagesResponse': ListChatMessagesResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.live.v1.ListChatReplayRequest': ListChatReplayRequest$json,
  '.tokuly.live.v1.ListChatReplayResponse': ListChatReplayResponse$json,
  '.tokuly.live.v1.DeleteChatMessageRequest': DeleteChatMessageRequest$json,
  '.tokuly.live.v1.DeleteChatMessageResponse': DeleteChatMessageResponse$json,
  '.tokuly.live.v1.PinChatMessageRequest': PinChatMessageRequest$json,
  '.tokuly.live.v1.PinChatMessageResponse': PinChatMessageResponse$json,
  '.tokuly.live.v1.UnpinChatMessageRequest': UnpinChatMessageRequest$json,
  '.tokuly.live.v1.UnpinChatMessageResponse': UnpinChatMessageResponse$json,
  '.tokuly.live.v1.UpdateChatSettingsRequest': UpdateChatSettingsRequest$json,
  '.tokuly.live.v1.ChatSettings': ChatSettings$json,
  '.tokuly.live.v1.UpdateChatSettingsResponse': UpdateChatSettingsResponse$json,
  '.tokuly.live.v1.GetBannedWordsRequest': GetBannedWordsRequest$json,
  '.tokuly.live.v1.GetBannedWordsResponse': GetBannedWordsResponse$json,
  '.tokuly.live.v1.SetBannedWordsRequest': SetBannedWordsRequest$json,
  '.tokuly.live.v1.SetBannedWordsResponse': SetBannedWordsResponse$json,
  '.tokuly.live.v1.RestrictChatUserRequest': RestrictChatUserRequest$json,
  '.tokuly.live.v1.RestrictChatUserResponse': RestrictChatUserResponse$json,
  '.tokuly.live.v1.ChatRestriction': ChatRestriction$json,
  '.tokuly.live.v1.UnrestrictChatUserRequest': UnrestrictChatUserRequest$json,
  '.tokuly.live.v1.UnrestrictChatUserResponse': UnrestrictChatUserResponse$json,
  '.tokuly.live.v1.ListChatRestrictionsRequest':
      ListChatRestrictionsRequest$json,
  '.tokuly.live.v1.ListChatRestrictionsResponse':
      ListChatRestrictionsResponse$json,
  '.tokuly.live.v1.AddModeratorRequest': AddModeratorRequest$json,
  '.tokuly.live.v1.AddModeratorResponse': AddModeratorResponse$json,
  '.tokuly.live.v1.Moderator': Moderator$json,
  '.tokuly.live.v1.RemoveModeratorRequest': RemoveModeratorRequest$json,
  '.tokuly.live.v1.RemoveModeratorResponse': RemoveModeratorResponse$json,
  '.tokuly.live.v1.ListModeratorsRequest': ListModeratorsRequest$json,
  '.tokuly.live.v1.ListModeratorsResponse': ListModeratorsResponse$json,
};

/// Descriptor for `LiveChatService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List liveChatServiceDescriptor = $convert.base64Decode(
    'Cg9MaXZlQ2hhdFNlcnZpY2USYgoPU2VuZENoYXRNZXNzYWdlEiYudG9rdWx5LmxpdmUudjEuU2'
    'VuZENoYXRNZXNzYWdlUmVxdWVzdBonLnRva3VseS5saXZlLnYxLlNlbmRDaGF0TWVzc2FnZVJl'
    'c3BvbnNlEmUKEExpc3RDaGF0TWVzc2FnZXMSJy50b2t1bHkubGl2ZS52MS5MaXN0Q2hhdE1lc3'
    'NhZ2VzUmVxdWVzdBooLnRva3VseS5saXZlLnYxLkxpc3RDaGF0TWVzc2FnZXNSZXNwb25zZRJf'
    'Cg5MaXN0Q2hhdFJlcGxheRIlLnRva3VseS5saXZlLnYxLkxpc3RDaGF0UmVwbGF5UmVxdWVzdB'
    'omLnRva3VseS5saXZlLnYxLkxpc3RDaGF0UmVwbGF5UmVzcG9uc2USaAoRRGVsZXRlQ2hhdE1l'
    'c3NhZ2USKC50b2t1bHkubGl2ZS52MS5EZWxldGVDaGF0TWVzc2FnZVJlcXVlc3QaKS50b2t1bH'
    'kubGl2ZS52MS5EZWxldGVDaGF0TWVzc2FnZVJlc3BvbnNlEl8KDlBpbkNoYXRNZXNzYWdlEiUu'
    'dG9rdWx5LmxpdmUudjEuUGluQ2hhdE1lc3NhZ2VSZXF1ZXN0GiYudG9rdWx5LmxpdmUudjEuUG'
    'luQ2hhdE1lc3NhZ2VSZXNwb25zZRJlChBVbnBpbkNoYXRNZXNzYWdlEicudG9rdWx5LmxpdmUu'
    'djEuVW5waW5DaGF0TWVzc2FnZVJlcXVlc3QaKC50b2t1bHkubGl2ZS52MS5VbnBpbkNoYXRNZX'
    'NzYWdlUmVzcG9uc2USawoSVXBkYXRlQ2hhdFNldHRpbmdzEikudG9rdWx5LmxpdmUudjEuVXBk'
    'YXRlQ2hhdFNldHRpbmdzUmVxdWVzdBoqLnRva3VseS5saXZlLnYxLlVwZGF0ZUNoYXRTZXR0aW'
    '5nc1Jlc3BvbnNlEl8KDkdldEJhbm5lZFdvcmRzEiUudG9rdWx5LmxpdmUudjEuR2V0QmFubmVk'
    'V29yZHNSZXF1ZXN0GiYudG9rdWx5LmxpdmUudjEuR2V0QmFubmVkV29yZHNSZXNwb25zZRJfCg'
    '5TZXRCYW5uZWRXb3JkcxIlLnRva3VseS5saXZlLnYxLlNldEJhbm5lZFdvcmRzUmVxdWVzdBom'
    'LnRva3VseS5saXZlLnYxLlNldEJhbm5lZFdvcmRzUmVzcG9uc2USZQoQUmVzdHJpY3RDaGF0VX'
    'NlchInLnRva3VseS5saXZlLnYxLlJlc3RyaWN0Q2hhdFVzZXJSZXF1ZXN0GigudG9rdWx5Lmxp'
    'dmUudjEuUmVzdHJpY3RDaGF0VXNlclJlc3BvbnNlEmsKElVucmVzdHJpY3RDaGF0VXNlchIpLn'
    'Rva3VseS5saXZlLnYxLlVucmVzdHJpY3RDaGF0VXNlclJlcXVlc3QaKi50b2t1bHkubGl2ZS52'
    'MS5VbnJlc3RyaWN0Q2hhdFVzZXJSZXNwb25zZRJxChRMaXN0Q2hhdFJlc3RyaWN0aW9ucxIrLn'
    'Rva3VseS5saXZlLnYxLkxpc3RDaGF0UmVzdHJpY3Rpb25zUmVxdWVzdBosLnRva3VseS5saXZl'
    'LnYxLkxpc3RDaGF0UmVzdHJpY3Rpb25zUmVzcG9uc2USWQoMQWRkTW9kZXJhdG9yEiMudG9rdW'
    'x5LmxpdmUudjEuQWRkTW9kZXJhdG9yUmVxdWVzdBokLnRva3VseS5saXZlLnYxLkFkZE1vZGVy'
    'YXRvclJlc3BvbnNlEmIKD1JlbW92ZU1vZGVyYXRvchImLnRva3VseS5saXZlLnYxLlJlbW92ZU'
    '1vZGVyYXRvclJlcXVlc3QaJy50b2t1bHkubGl2ZS52MS5SZW1vdmVNb2RlcmF0b3JSZXNwb25z'
    'ZRJfCg5MaXN0TW9kZXJhdG9ycxIlLnRva3VseS5saXZlLnYxLkxpc3RNb2RlcmF0b3JzUmVxdW'
    'VzdBomLnRva3VseS5saXZlLnYxLkxpc3RNb2RlcmF0b3JzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> LivePollServiceBase$json = {
  '1': 'LivePollService',
  '2': [
    {
      '1': 'CreatePoll',
      '2': '.tokuly.live.v1.CreatePollRequest',
      '3': '.tokuly.live.v1.CreatePollResponse'
    },
    {
      '1': 'VotePoll',
      '2': '.tokuly.live.v1.VotePollRequest',
      '3': '.tokuly.live.v1.VotePollResponse'
    },
    {
      '1': 'EndPoll',
      '2': '.tokuly.live.v1.EndPollRequest',
      '3': '.tokuly.live.v1.EndPollResponse'
    },
    {
      '1': 'ListPolls',
      '2': '.tokuly.live.v1.ListPollsRequest',
      '3': '.tokuly.live.v1.ListPollsResponse'
    },
  ],
};

@$core.Deprecated('Use livePollServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    LivePollServiceBase$messageJson = {
  '.tokuly.live.v1.CreatePollRequest': CreatePollRequest$json,
  '.tokuly.live.v1.CreatePollResponse': CreatePollResponse$json,
  '.tokuly.live.v1.Poll': Poll$json,
  '.tokuly.live.v1.PollOption': PollOption$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.live.v1.VotePollRequest': VotePollRequest$json,
  '.tokuly.live.v1.VotePollResponse': VotePollResponse$json,
  '.tokuly.live.v1.EndPollRequest': EndPollRequest$json,
  '.tokuly.live.v1.EndPollResponse': EndPollResponse$json,
  '.tokuly.live.v1.ListPollsRequest': ListPollsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.live.v1.ListPollsResponse': ListPollsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `LivePollService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List livePollServiceDescriptor = $convert.base64Decode(
    'Cg9MaXZlUG9sbFNlcnZpY2USUwoKQ3JlYXRlUG9sbBIhLnRva3VseS5saXZlLnYxLkNyZWF0ZV'
    'BvbGxSZXF1ZXN0GiIudG9rdWx5LmxpdmUudjEuQ3JlYXRlUG9sbFJlc3BvbnNlEk0KCFZvdGVQ'
    'b2xsEh8udG9rdWx5LmxpdmUudjEuVm90ZVBvbGxSZXF1ZXN0GiAudG9rdWx5LmxpdmUudjEuVm'
    '90ZVBvbGxSZXNwb25zZRJKCgdFbmRQb2xsEh4udG9rdWx5LmxpdmUudjEuRW5kUG9sbFJlcXVl'
    'c3QaHy50b2t1bHkubGl2ZS52MS5FbmRQb2xsUmVzcG9uc2USUAoJTGlzdFBvbGxzEiAudG9rdW'
    'x5LmxpdmUudjEuTGlzdFBvbGxzUmVxdWVzdBohLnRva3VseS5saXZlLnYxLkxpc3RQb2xsc1Jl'
    'c3BvbnNl');

const $core.Map<$core.String, $core.dynamic> LiveGiftServiceBase$json = {
  '1': 'LiveGiftService',
  '2': [
    {
      '1': 'GetGiftTiers',
      '2': '.tokuly.live.v1.GetGiftTiersRequest',
      '3': '.tokuly.live.v1.GetGiftTiersResponse'
    },
    {
      '1': 'SendGift',
      '2': '.tokuly.live.v1.SendGiftRequest',
      '3': '.tokuly.live.v1.SendGiftResponse'
    },
    {
      '1': 'ListSentGifts',
      '2': '.tokuly.live.v1.ListSentGiftsRequest',
      '3': '.tokuly.live.v1.ListSentGiftsResponse'
    },
    {
      '1': 'ListReceivedGifts',
      '2': '.tokuly.live.v1.ListReceivedGiftsRequest',
      '3': '.tokuly.live.v1.ListReceivedGiftsResponse'
    },
    {
      '1': 'ListTopSupporters',
      '2': '.tokuly.live.v1.ListTopSupportersRequest',
      '3': '.tokuly.live.v1.ListTopSupportersResponse'
    },
  ],
};

@$core.Deprecated('Use liveGiftServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    LiveGiftServiceBase$messageJson = {
  '.tokuly.live.v1.GetGiftTiersRequest': GetGiftTiersRequest$json,
  '.tokuly.live.v1.GetGiftTiersResponse': GetGiftTiersResponse$json,
  '.tokuly.live.v1.GiftTier': GiftTier$json,
  '.tokuly.live.v1.SendGiftRequest': SendGiftRequest$json,
  '.tokuly.live.v1.SendGiftResponse': SendGiftResponse$json,
  '.tokuly.live.v1.Gift': Gift$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.live.v1.ChatMessage': ChatMessage$json,
  '.tokuly.common.v1.Author': $0.Author$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.live.v1.ChatGift': ChatGift$json,
  '.tokuly.live.v1.ChatNotice': ChatNotice$json,
  '.tokuly.live.v1.ListSentGiftsRequest': ListSentGiftsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.live.v1.ListSentGiftsResponse': ListSentGiftsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.live.v1.ListReceivedGiftsRequest': ListReceivedGiftsRequest$json,
  '.tokuly.live.v1.ListReceivedGiftsResponse': ListReceivedGiftsResponse$json,
  '.tokuly.live.v1.ListTopSupportersRequest': ListTopSupportersRequest$json,
  '.tokuly.live.v1.ListTopSupportersResponse': ListTopSupportersResponse$json,
  '.tokuly.live.v1.Supporter': Supporter$json,
};

/// Descriptor for `LiveGiftService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List liveGiftServiceDescriptor = $convert.base64Decode(
    'Cg9MaXZlR2lmdFNlcnZpY2USWQoMR2V0R2lmdFRpZXJzEiMudG9rdWx5LmxpdmUudjEuR2V0R2'
    'lmdFRpZXJzUmVxdWVzdBokLnRva3VseS5saXZlLnYxLkdldEdpZnRUaWVyc1Jlc3BvbnNlEk0K'
    'CFNlbmRHaWZ0Eh8udG9rdWx5LmxpdmUudjEuU2VuZEdpZnRSZXF1ZXN0GiAudG9rdWx5Lmxpdm'
    'UudjEuU2VuZEdpZnRSZXNwb25zZRJcCg1MaXN0U2VudEdpZnRzEiQudG9rdWx5LmxpdmUudjEu'
    'TGlzdFNlbnRHaWZ0c1JlcXVlc3QaJS50b2t1bHkubGl2ZS52MS5MaXN0U2VudEdpZnRzUmVzcG'
    '9uc2USaAoRTGlzdFJlY2VpdmVkR2lmdHMSKC50b2t1bHkubGl2ZS52MS5MaXN0UmVjZWl2ZWRH'
    'aWZ0c1JlcXVlc3QaKS50b2t1bHkubGl2ZS52MS5MaXN0UmVjZWl2ZWRHaWZ0c1Jlc3BvbnNlEm'
    'gKEUxpc3RUb3BTdXBwb3J0ZXJzEigudG9rdWx5LmxpdmUudjEuTGlzdFRvcFN1cHBvcnRlcnNS'
    'ZXF1ZXN0GikudG9rdWx5LmxpdmUudjEuTGlzdFRvcFN1cHBvcnRlcnNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> ClipServiceBase$json = {
  '1': 'ClipService',
  '2': [
    {
      '1': 'CreateClip',
      '2': '.tokuly.live.v1.CreateClipRequest',
      '3': '.tokuly.live.v1.CreateClipResponse'
    },
    {
      '1': 'GetClip',
      '2': '.tokuly.live.v1.GetClipRequest',
      '3': '.tokuly.live.v1.GetClipResponse'
    },
    {
      '1': 'UpdateClip',
      '2': '.tokuly.live.v1.UpdateClipRequest',
      '3': '.tokuly.live.v1.UpdateClipResponse'
    },
    {
      '1': 'DeleteClip',
      '2': '.tokuly.live.v1.DeleteClipRequest',
      '3': '.tokuly.live.v1.DeleteClipResponse'
    },
    {
      '1': 'ListClips',
      '2': '.tokuly.live.v1.ListClipsRequest',
      '3': '.tokuly.live.v1.ListClipsResponse'
    },
  ],
};

@$core.Deprecated('Use clipServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ClipServiceBase$messageJson = {
  '.tokuly.live.v1.CreateClipRequest': CreateClipRequest$json,
  '.tokuly.live.v1.CreateClipResponse': CreateClipResponse$json,
  '.tokuly.live.v1.Clip': Clip$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.media.v1.VideoInfo': $2.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $2.Rendition$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.live.v1.GetClipRequest': GetClipRequest$json,
  '.tokuly.live.v1.GetClipResponse': GetClipResponse$json,
  '.tokuly.live.v1.UpdateClipRequest': UpdateClipRequest$json,
  '.tokuly.live.v1.UpdateClipResponse': UpdateClipResponse$json,
  '.tokuly.live.v1.DeleteClipRequest': DeleteClipRequest$json,
  '.tokuly.live.v1.DeleteClipResponse': DeleteClipResponse$json,
  '.tokuly.live.v1.ListClipsRequest': ListClipsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.live.v1.ListClipsResponse': ListClipsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `ClipService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List clipServiceDescriptor = $convert.base64Decode(
    'CgtDbGlwU2VydmljZRJTCgpDcmVhdGVDbGlwEiEudG9rdWx5LmxpdmUudjEuQ3JlYXRlQ2xpcF'
    'JlcXVlc3QaIi50b2t1bHkubGl2ZS52MS5DcmVhdGVDbGlwUmVzcG9uc2USSgoHR2V0Q2xpcBIe'
    'LnRva3VseS5saXZlLnYxLkdldENsaXBSZXF1ZXN0Gh8udG9rdWx5LmxpdmUudjEuR2V0Q2xpcF'
    'Jlc3BvbnNlElMKClVwZGF0ZUNsaXASIS50b2t1bHkubGl2ZS52MS5VcGRhdGVDbGlwUmVxdWVz'
    'dBoiLnRva3VseS5saXZlLnYxLlVwZGF0ZUNsaXBSZXNwb25zZRJTCgpEZWxldGVDbGlwEiEudG'
    '9rdWx5LmxpdmUudjEuRGVsZXRlQ2xpcFJlcXVlc3QaIi50b2t1bHkubGl2ZS52MS5EZWxldGVD'
    'bGlwUmVzcG9uc2USUAoJTGlzdENsaXBzEiAudG9rdWx5LmxpdmUudjEuTGlzdENsaXBzUmVxdW'
    'VzdBohLnRva3VseS5saXZlLnYxLkxpc3RDbGlwc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> OverlayServiceBase$json = {
  '1': 'OverlayService',
  '2': [
    {
      '1': 'ListOverlayPresets',
      '2': '.tokuly.live.v1.ListOverlayPresetsRequest',
      '3': '.tokuly.live.v1.ListOverlayPresetsResponse'
    },
    {
      '1': 'ListOverlays',
      '2': '.tokuly.live.v1.ListOverlaysRequest',
      '3': '.tokuly.live.v1.ListOverlaysResponse'
    },
    {
      '1': 'CreateOverlay',
      '2': '.tokuly.live.v1.CreateOverlayRequest',
      '3': '.tokuly.live.v1.CreateOverlayResponse'
    },
    {
      '1': 'UpdateOverlay',
      '2': '.tokuly.live.v1.UpdateOverlayRequest',
      '3': '.tokuly.live.v1.UpdateOverlayResponse'
    },
    {
      '1': 'DeleteOverlay',
      '2': '.tokuly.live.v1.DeleteOverlayRequest',
      '3': '.tokuly.live.v1.DeleteOverlayResponse'
    },
    {
      '1': 'RotateOverlayToken',
      '2': '.tokuly.live.v1.RotateOverlayTokenRequest',
      '3': '.tokuly.live.v1.RotateOverlayTokenResponse'
    },
    {
      '1': 'GetOverlay',
      '2': '.tokuly.live.v1.GetOverlayRequest',
      '3': '.tokuly.live.v1.GetOverlayResponse'
    },
    {
      '1': 'SendTestAlert',
      '2': '.tokuly.live.v1.SendTestAlertRequest',
      '3': '.tokuly.live.v1.SendTestAlertResponse'
    },
  ],
};

@$core.Deprecated('Use overlayServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    OverlayServiceBase$messageJson = {
  '.tokuly.live.v1.ListOverlayPresetsRequest': ListOverlayPresetsRequest$json,
  '.tokuly.live.v1.ListOverlayPresetsResponse': ListOverlayPresetsResponse$json,
  '.tokuly.live.v1.OverlayPreset': OverlayPreset$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.live.v1.ListOverlaysRequest': ListOverlaysRequest$json,
  '.tokuly.live.v1.ListOverlaysResponse': ListOverlaysResponse$json,
  '.tokuly.live.v1.Overlay': Overlay$json,
  '.tokuly.live.v1.OverlaySettings': OverlaySettings$json,
  '.tokuly.live.v1.ChatBoxSettings': ChatBoxSettings$json,
  '.tokuly.live.v1.AlertBoxSettings': AlertBoxSettings$json,
  '.tokuly.live.v1.GoalSettings': GoalSettings$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.live.v1.PollWidgetSettings': PollWidgetSettings$json,
  '.tokuly.live.v1.CreateOverlayRequest': CreateOverlayRequest$json,
  '.tokuly.live.v1.CreateOverlayResponse': CreateOverlayResponse$json,
  '.tokuly.live.v1.UpdateOverlayRequest': UpdateOverlayRequest$json,
  '.tokuly.live.v1.UpdateOverlayResponse': UpdateOverlayResponse$json,
  '.tokuly.live.v1.DeleteOverlayRequest': DeleteOverlayRequest$json,
  '.tokuly.live.v1.DeleteOverlayResponse': DeleteOverlayResponse$json,
  '.tokuly.live.v1.RotateOverlayTokenRequest': RotateOverlayTokenRequest$json,
  '.tokuly.live.v1.RotateOverlayTokenResponse': RotateOverlayTokenResponse$json,
  '.tokuly.live.v1.GetOverlayRequest': GetOverlayRequest$json,
  '.tokuly.live.v1.GetOverlayResponse': GetOverlayResponse$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.live.v1.StreamSummary': StreamSummary$json,
  '.tokuly.live.v1.ChatMessage': ChatMessage$json,
  '.tokuly.common.v1.Author': $0.Author$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.live.v1.ChatGift': ChatGift$json,
  '.tokuly.live.v1.ChatNotice': ChatNotice$json,
  '.tokuly.live.v1.GoalProgress': GoalProgress$json,
  '.tokuly.live.v1.Poll': Poll$json,
  '.tokuly.live.v1.PollOption': PollOption$json,
  '.tokuly.live.v1.SendTestAlertRequest': SendTestAlertRequest$json,
  '.tokuly.live.v1.SendTestAlertResponse': SendTestAlertResponse$json,
};

/// Descriptor for `OverlayService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List overlayServiceDescriptor = $convert.base64Decode(
    'Cg5PdmVybGF5U2VydmljZRJrChJMaXN0T3ZlcmxheVByZXNldHMSKS50b2t1bHkubGl2ZS52MS'
    '5MaXN0T3ZlcmxheVByZXNldHNSZXF1ZXN0GioudG9rdWx5LmxpdmUudjEuTGlzdE92ZXJsYXlQ'
    'cmVzZXRzUmVzcG9uc2USWQoMTGlzdE92ZXJsYXlzEiMudG9rdWx5LmxpdmUudjEuTGlzdE92ZX'
    'JsYXlzUmVxdWVzdBokLnRva3VseS5saXZlLnYxLkxpc3RPdmVybGF5c1Jlc3BvbnNlElwKDUNy'
    'ZWF0ZU92ZXJsYXkSJC50b2t1bHkubGl2ZS52MS5DcmVhdGVPdmVybGF5UmVxdWVzdBolLnRva3'
    'VseS5saXZlLnYxLkNyZWF0ZU92ZXJsYXlSZXNwb25zZRJcCg1VcGRhdGVPdmVybGF5EiQudG9r'
    'dWx5LmxpdmUudjEuVXBkYXRlT3ZlcmxheVJlcXVlc3QaJS50b2t1bHkubGl2ZS52MS5VcGRhdG'
    'VPdmVybGF5UmVzcG9uc2USXAoNRGVsZXRlT3ZlcmxheRIkLnRva3VseS5saXZlLnYxLkRlbGV0'
    'ZU92ZXJsYXlSZXF1ZXN0GiUudG9rdWx5LmxpdmUudjEuRGVsZXRlT3ZlcmxheVJlc3BvbnNlEm'
    'sKElJvdGF0ZU92ZXJsYXlUb2tlbhIpLnRva3VseS5saXZlLnYxLlJvdGF0ZU92ZXJsYXlUb2tl'
    'blJlcXVlc3QaKi50b2t1bHkubGl2ZS52MS5Sb3RhdGVPdmVybGF5VG9rZW5SZXNwb25zZRJTCg'
    'pHZXRPdmVybGF5EiEudG9rdWx5LmxpdmUudjEuR2V0T3ZlcmxheVJlcXVlc3QaIi50b2t1bHku'
    'bGl2ZS52MS5HZXRPdmVybGF5UmVzcG9uc2USXAoNU2VuZFRlc3RBbGVydBIkLnRva3VseS5saX'
    'ZlLnYxLlNlbmRUZXN0QWxlcnRSZXF1ZXN0GiUudG9rdWx5LmxpdmUudjEuU2VuZFRlc3RBbGVy'
    'dFJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> LiveAnalyticsServiceBase$json = {
  '1': 'LiveAnalyticsService',
  '2': [
    {
      '1': 'GetRealtimeStats',
      '2': '.tokuly.live.v1.GetRealtimeStatsRequest',
      '3': '.tokuly.live.v1.GetRealtimeStatsResponse'
    },
    {
      '1': 'GetStreamAnalytics',
      '2': '.tokuly.live.v1.GetStreamAnalyticsRequest',
      '3': '.tokuly.live.v1.GetStreamAnalyticsResponse'
    },
    {
      '1': 'ListStreamReports',
      '2': '.tokuly.live.v1.ListStreamReportsRequest',
      '3': '.tokuly.live.v1.ListStreamReportsResponse'
    },
  ],
};

@$core.Deprecated('Use liveAnalyticsServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    LiveAnalyticsServiceBase$messageJson = {
  '.tokuly.live.v1.GetRealtimeStatsRequest': GetRealtimeStatsRequest$json,
  '.tokuly.live.v1.GetRealtimeStatsResponse': GetRealtimeStatsResponse$json,
  '.tokuly.live.v1.RealtimeStats': RealtimeStats$json,
  '.tokuly.live.v1.ViewerSample': ViewerSample$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.live.v1.GetStreamAnalyticsRequest': GetStreamAnalyticsRequest$json,
  '.tokuly.live.v1.GetStreamAnalyticsResponse': GetStreamAnalyticsResponse$json,
  '.tokuly.live.v1.StreamAnalytics': StreamAnalytics$json,
  '.tokuly.live.v1.StreamReport': StreamReport$json,
  '.tokuly.live.v1.StreamSummary': StreamSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.ChannelSummary': $0.ChannelSummary$json,
  '.tokuly.live.v1.Supporter': Supporter$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.live.v1.ListStreamReportsRequest': ListStreamReportsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.live.v1.ListStreamReportsResponse': ListStreamReportsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `LiveAnalyticsService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List liveAnalyticsServiceDescriptor = $convert.base64Decode(
    'ChRMaXZlQW5hbHl0aWNzU2VydmljZRJlChBHZXRSZWFsdGltZVN0YXRzEicudG9rdWx5Lmxpdm'
    'UudjEuR2V0UmVhbHRpbWVTdGF0c1JlcXVlc3QaKC50b2t1bHkubGl2ZS52MS5HZXRSZWFsdGlt'
    'ZVN0YXRzUmVzcG9uc2USawoSR2V0U3RyZWFtQW5hbHl0aWNzEikudG9rdWx5LmxpdmUudjEuR2'
    'V0U3RyZWFtQW5hbHl0aWNzUmVxdWVzdBoqLnRva3VseS5saXZlLnYxLkdldFN0cmVhbUFuYWx5'
    'dGljc1Jlc3BvbnNlEmgKEUxpc3RTdHJlYW1SZXBvcnRzEigudG9rdWx5LmxpdmUudjEuTGlzdF'
    'N0cmVhbVJlcG9ydHNSZXF1ZXN0GikudG9rdWx5LmxpdmUudjEuTGlzdFN0cmVhbVJlcG9ydHNS'
    'ZXNwb25zZQ==');
