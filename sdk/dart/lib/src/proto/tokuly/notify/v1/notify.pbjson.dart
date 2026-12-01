// This is a generated file - do not edit.
//
// Generated from tokuly/notify/v1/notify.proto.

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

@$core.Deprecated('Use pushPreviewDescriptor instead')
const PushPreview$json = {
  '1': 'PushPreview',
  '2': [
    {'1': 'PUSH_PREVIEW_UNSPECIFIED', '2': 0},
    {'1': 'PUSH_PREVIEW_FULL', '2': 1},
    {'1': 'PUSH_PREVIEW_SENDER_ONLY', '2': 2},
    {'1': 'PUSH_PREVIEW_HIDDEN', '2': 3},
  ],
};

/// Descriptor for `PushPreview`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List pushPreviewDescriptor = $convert.base64Decode(
    'CgtQdXNoUHJldmlldxIcChhQVVNIX1BSRVZJRVdfVU5TUEVDSUZJRUQQABIVChFQVVNIX1BSRV'
    'ZJRVdfRlVMTBABEhwKGFBVU0hfUFJFVklFV19TRU5ERVJfT05MWRACEhcKE1BVU0hfUFJFVklF'
    'V19ISURERU4QAw==');

@$core.Deprecated('Use pushChannelKindDescriptor instead')
const PushChannelKind$json = {
  '1': 'PushChannelKind',
  '2': [
    {'1': 'PUSH_CHANNEL_KIND_UNSPECIFIED', '2': 0},
    {'1': 'PUSH_CHANNEL_KIND_WEB_PUSH', '2': 1},
    {'1': 'PUSH_CHANNEL_KIND_FCM', '2': 2},
    {'1': 'PUSH_CHANNEL_KIND_APNS', '2': 3},
    {'1': 'PUSH_CHANNEL_KIND_APNS_VOIP', '2': 4},
  ],
};

/// Descriptor for `PushChannelKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List pushChannelKindDescriptor = $convert.base64Decode(
    'Cg9QdXNoQ2hhbm5lbEtpbmQSIQodUFVTSF9DSEFOTkVMX0tJTkRfVU5TUEVDSUZJRUQQABIeCh'
    'pQVVNIX0NIQU5ORUxfS0lORF9XRUJfUFVTSBABEhkKFVBVU0hfQ0hBTk5FTF9LSU5EX0ZDTRAC'
    'EhoKFlBVU0hfQ0hBTk5FTF9LSU5EX0FQTlMQAxIfChtQVVNIX0NIQU5ORUxfS0lORF9BUE5TX1'
    'ZPSVAQBA==');

@$core.Deprecated('Use notificationDescriptor instead')
const Notification$json = {
  '1': 'Notification',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'kind', '3': 2, '4': 1, '5': 9, '10': 'kind'},
    {'1': 'category', '3': 3, '4': 1, '5': 9, '10': 'category'},
    {
      '1': 'actor',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'actor'
    },
    {'1': 'title', '3': 5, '4': 1, '5': 9, '10': 'title'},
    {'1': 'body', '3': 6, '4': 1, '5': 9, '10': 'body'},
    {'1': 'image_url', '3': 7, '4': 1, '5': 9, '10': 'imageUrl'},
    {'1': 'path', '3': 8, '4': 1, '5': 9, '10': 'path'},
    {
      '1': 'subject',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'collapse_key', '3': 10, '4': 1, '5': 9, '10': 'collapseKey'},
    {'1': 'group_count', '3': 11, '4': 1, '5': 5, '10': 'groupCount'},
    {'1': 'read', '3': 12, '4': 1, '5': 8, '10': 'read'},
    {
      '1': 'read_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'readAt'
    },
    {
      '1': 'occurred_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'occurredAt'
    },
    {'1': 'data_json', '3': 15, '4': 1, '5': 9, '10': 'dataJson'},
    {'1': 'urgent', '3': 16, '4': 1, '5': 8, '10': 'urgent'},
    {'1': 'actor_unnamed', '3': 17, '4': 1, '5': 8, '10': 'actorUnnamed'},
  ],
};

/// Descriptor for `Notification`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List notificationDescriptor = $convert.base64Decode(
    'CgxOb3RpZmljYXRpb24SDgoCaWQYASABKAlSAmlkEhIKBGtpbmQYAiABKAlSBGtpbmQSGgoIY2'
    'F0ZWdvcnkYAyABKAlSCGNhdGVnb3J5EjMKBWFjdG9yGAQgASgLMh0udG9rdWx5LmNvbW1vbi52'
    'MS5Vc2VyU3VtbWFyeVIFYWN0b3ISFAoFdGl0bGUYBSABKAlSBXRpdGxlEhIKBGJvZHkYBiABKA'
    'lSBGJvZHkSGwoJaW1hZ2VfdXJsGAcgASgJUghpbWFnZVVybBISCgRwYXRoGAggASgJUgRwYXRo'
    'EjYKB3N1YmplY3QYCSABKAsyHC50b2t1bHkuY29tbW9uLnYxLlN1YmplY3RSZWZSB3N1YmplY3'
    'QSIQoMY29sbGFwc2Vfa2V5GAogASgJUgtjb2xsYXBzZUtleRIfCgtncm91cF9jb3VudBgLIAEo'
    'BVIKZ3JvdXBDb3VudBISCgRyZWFkGAwgASgIUgRyZWFkEjMKB3JlYWRfYXQYDSABKAsyGi5nb2'
    '9nbGUucHJvdG9idWYuVGltZXN0YW1wUgZyZWFkQXQSOwoLb2NjdXJyZWRfYXQYDiABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpvY2N1cnJlZEF0EhsKCWRhdGFfanNvbhgPIAEoCV'
    'IIZGF0YUpzb24SFgoGdXJnZW50GBAgASgIUgZ1cmdlbnQSIwoNYWN0b3JfdW5uYW1lZBgRIAEo'
    'CFIMYWN0b3JVbm5hbWVk');

@$core.Deprecated('Use unreadCountDescriptor instead')
const UnreadCount$json = {
  '1': 'UnreadCount',
  '2': [
    {'1': 'total', '3': 1, '4': 1, '5': 5, '10': 'total'},
    {
      '1': 'by_category',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount.ByCategoryEntry',
      '10': 'byCategory'
    },
  ],
  '3': [UnreadCount_ByCategoryEntry$json],
};

@$core.Deprecated('Use unreadCountDescriptor instead')
const UnreadCount_ByCategoryEntry$json = {
  '1': 'ByCategoryEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 2, '4': 1, '5': 5, '10': 'value'},
  ],
  '7': {'7': true},
};

/// Descriptor for `UnreadCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unreadCountDescriptor = $convert.base64Decode(
    'CgtVbnJlYWRDb3VudBIUCgV0b3RhbBgBIAEoBVIFdG90YWwSTgoLYnlfY2F0ZWdvcnkYAiADKA'
    'syLS50b2t1bHkubm90aWZ5LnYxLlVucmVhZENvdW50LkJ5Q2F0ZWdvcnlFbnRyeVIKYnlDYXRl'
    'Z29yeRo9Cg9CeUNhdGVnb3J5RW50cnkSEAoDa2V5GAEgASgJUgNrZXkSFAoFdmFsdWUYAiABKA'
    'VSBXZhbHVlOgI4AQ==');

@$core.Deprecated('Use listNotificationsRequestDescriptor instead')
const ListNotificationsRequest$json = {
  '1': 'ListNotificationsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'category', '3': 2, '4': 1, '5': 9, '10': 'category'},
    {'1': 'unread_only', '3': 3, '4': 1, '5': 8, '10': 'unreadOnly'},
  ],
};

/// Descriptor for `ListNotificationsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNotificationsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0Tm90aWZpY2F0aW9uc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
    '4udjEuUGFnZVJlcXVlc3RSBHBhZ2USGgoIY2F0ZWdvcnkYAiABKAlSCGNhdGVnb3J5Eh8KC3Vu'
    'cmVhZF9vbmx5GAMgASgIUgp1bnJlYWRPbmx5');

@$core.Deprecated('Use listNotificationsResponseDescriptor instead')
const ListNotificationsResponse$json = {
  '1': 'ListNotificationsResponse',
  '2': [
    {
      '1': 'notifications',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notify.v1.Notification',
      '10': 'notifications'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {
      '1': 'unread',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `ListNotificationsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNotificationsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0Tm90aWZpY2F0aW9uc1Jlc3BvbnNlEkQKDW5vdGlmaWNhdGlvbnMYASADKAsyHi50b2'
    't1bHkubm90aWZ5LnYxLk5vdGlmaWNhdGlvblINbm90aWZpY2F0aW9ucxIuCgRwYWdlGAIgASgL'
    'MhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZRI1CgZ1bnJlYWQYAyABKAsyHS50b2'
    't1bHkubm90aWZ5LnYxLlVucmVhZENvdW50UgZ1bnJlYWQ=');

@$core.Deprecated('Use getUnreadCountRequestDescriptor instead')
const GetUnreadCountRequest$json = {
  '1': 'GetUnreadCountRequest',
};

/// Descriptor for `GetUnreadCountRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUnreadCountRequestDescriptor =
    $convert.base64Decode('ChVHZXRVbnJlYWRDb3VudFJlcXVlc3Q=');

@$core.Deprecated('Use getUnreadCountResponseDescriptor instead')
const GetUnreadCountResponse$json = {
  '1': 'GetUnreadCountResponse',
  '2': [
    {
      '1': 'unread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `GetUnreadCountResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUnreadCountResponseDescriptor =
    $convert.base64Decode(
        'ChZHZXRVbnJlYWRDb3VudFJlc3BvbnNlEjUKBnVucmVhZBgBIAEoCzIdLnRva3VseS5ub3RpZn'
        'kudjEuVW5yZWFkQ291bnRSBnVucmVhZA==');

@$core.Deprecated('Use notificationIdsDescriptor instead')
const NotificationIds$json = {
  '1': 'NotificationIds',
  '2': [
    {'1': 'ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'ids'},
  ],
};

/// Descriptor for `NotificationIds`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List notificationIdsDescriptor = $convert.base64Decode(
    'Cg9Ob3RpZmljYXRpb25JZHMSegoDaWRzGAEgAygJQmi6SA+SAQwIARDIASIFcgOwAQGCtRgPVE'
    'FSR0VUX1JFUVVJUkVEirUYIgoScmVwZWF0ZWQubWF4X2l0ZW1zEgxUT09fTUFOWV9JRFOKtRgZ'
    'CgtzdHJpbmcudXVpZBIKSU5WQUxJRF9JRFIDaWRz');

@$core.Deprecated('Use markReadRequestDescriptor instead')
const MarkReadRequest$json = {
  '1': 'MarkReadRequest',
  '2': [
    {
      '1': 'ids',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.NotificationIds',
      '9': 0,
      '10': 'ids'
    },
    {'1': 'up_to_id', '3': 2, '4': 1, '5': 9, '8': {}, '9': 0, '10': 'upToId'},
    {'1': 'all', '3': 3, '4': 1, '5': 8, '9': 0, '10': 'all'},
    {'1': 'category', '3': 4, '4': 1, '5': 9, '10': 'category'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `MarkReadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markReadRequestDescriptor = $convert.base64Decode(
    'Cg9NYXJrUmVhZFJlcXVlc3QSNQoDaWRzGAEgASgLMiEudG9rdWx5Lm5vdGlmeS52MS5Ob3RpZm'
    'ljYXRpb25JZHNIAFIDaWRzEjIKCHVwX3RvX2lkGAIgASgJQha6SAVyA7ABAYK1GApJTlZBTElE'
    'X0lESABSBnVwVG9JZBISCgNhbGwYAyABKAhIAFIDYWxsEhoKCGNhdGVnb3J5GAQgASgJUghjYX'
    'RlZ29yeUIICgZ0YXJnZXQ=');

@$core.Deprecated('Use markReadResponseDescriptor instead')
const MarkReadResponse$json = {
  '1': 'MarkReadResponse',
  '2': [
    {'1': 'marked_count', '3': 1, '4': 1, '5': 5, '10': 'markedCount'},
    {
      '1': 'unread',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `MarkReadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markReadResponseDescriptor = $convert.base64Decode(
    'ChBNYXJrUmVhZFJlc3BvbnNlEiEKDG1hcmtlZF9jb3VudBgBIAEoBVILbWFya2VkQ291bnQSNQ'
    'oGdW5yZWFkGAIgASgLMh0udG9rdWx5Lm5vdGlmeS52MS5VbnJlYWRDb3VudFIGdW5yZWFk');

@$core.Deprecated('Use deleteNotificationsRequestDescriptor instead')
const DeleteNotificationsRequest$json = {
  '1': 'DeleteNotificationsRequest',
  '2': [
    {
      '1': 'notification_ids',
      '3': 1,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'notificationIds'
    },
  ],
};

/// Descriptor for `DeleteNotificationsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteNotificationsRequestDescriptor = $convert.base64Decode(
    'ChpEZWxldGVOb3RpZmljYXRpb25zUmVxdWVzdBKQAQoQbm90aWZpY2F0aW9uX2lkcxgBIAMoCU'
    'JlukgPkgEMCAEQyAEiBXIDsAEBgrUYDElEU19SRVFVSVJFRIq1GCIKEnJlcGVhdGVkLm1heF9p'
    'dGVtcxIMVE9PX01BTllfSURTirUYGQoLc3RyaW5nLnV1aWQSCklOVkFMSURfSURSD25vdGlmaW'
    'NhdGlvbklkcw==');

@$core.Deprecated('Use deleteNotificationsResponseDescriptor instead')
const DeleteNotificationsResponse$json = {
  '1': 'DeleteNotificationsResponse',
  '2': [
    {'1': 'deleted_count', '3': 1, '4': 1, '5': 5, '10': 'deletedCount'},
    {
      '1': 'unread',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `DeleteNotificationsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteNotificationsResponseDescriptor =
    $convert.base64Decode(
        'ChtEZWxldGVOb3RpZmljYXRpb25zUmVzcG9uc2USIwoNZGVsZXRlZF9jb3VudBgBIAEoBVIMZG'
        'VsZXRlZENvdW50EjUKBnVucmVhZBgCIAEoCzIdLnRva3VseS5ub3RpZnkudjEuVW5yZWFkQ291'
        'bnRSBnVucmVhZA==');

@$core.Deprecated('Use clearNotificationsRequestDescriptor instead')
const ClearNotificationsRequest$json = {
  '1': 'ClearNotificationsRequest',
  '2': [
    {'1': 'category', '3': 1, '4': 1, '5': 9, '10': 'category'},
    {'1': 'read_only', '3': 2, '4': 1, '5': 8, '10': 'readOnly'},
  ],
};

/// Descriptor for `ClearNotificationsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearNotificationsRequestDescriptor =
    $convert.base64Decode(
        'ChlDbGVhck5vdGlmaWNhdGlvbnNSZXF1ZXN0EhoKCGNhdGVnb3J5GAEgASgJUghjYXRlZ29yeR'
        'IbCglyZWFkX29ubHkYAiABKAhSCHJlYWRPbmx5');

@$core.Deprecated('Use clearNotificationsResponseDescriptor instead')
const ClearNotificationsResponse$json = {
  '1': 'ClearNotificationsResponse',
  '2': [
    {'1': 'deleted_count', '3': 1, '4': 1, '5': 5, '10': 'deletedCount'},
    {
      '1': 'unread',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `ClearNotificationsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearNotificationsResponseDescriptor =
    $convert.base64Decode(
        'ChpDbGVhck5vdGlmaWNhdGlvbnNSZXNwb25zZRIjCg1kZWxldGVkX2NvdW50GAEgASgFUgxkZW'
        'xldGVkQ291bnQSNQoGdW5yZWFkGAIgASgLMh0udG9rdWx5Lm5vdGlmeS52MS5VbnJlYWRDb3Vu'
        'dFIGdW5yZWFk');

@$core.Deprecated('Use preferencesDescriptor instead')
const Preferences$json = {
  '1': 'Preferences',
  '2': [
    {
      '1': 'categories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notify.v1.CategoryPreference',
      '10': 'categories'
    },
    {
      '1': 'quiet_hours',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.QuietHours',
      '10': 'quietHours'
    },
    {
      '1': 'push_pause',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.PushPause',
      '10': 'pushPause'
    },
    {'1': 'time_zone', '3': 4, '4': 1, '5': 9, '10': 'timeZone'},
    {'1': 'quiet_now', '3': 5, '4': 1, '5': 8, '10': 'quietNow'},
    {
      '1': 'push_preview',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notify.v1.PushPreview',
      '10': 'pushPreview'
    },
  ],
};

/// Descriptor for `Preferences`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List preferencesDescriptor = $convert.base64Decode(
    'CgtQcmVmZXJlbmNlcxJECgpjYXRlZ29yaWVzGAEgAygLMiQudG9rdWx5Lm5vdGlmeS52MS5DYX'
    'RlZ29yeVByZWZlcmVuY2VSCmNhdGVnb3JpZXMSPQoLcXVpZXRfaG91cnMYAiABKAsyHC50b2t1'
    'bHkubm90aWZ5LnYxLlF1aWV0SG91cnNSCnF1aWV0SG91cnMSOgoKcHVzaF9wYXVzZRgDIAEoCz'
    'IbLnRva3VseS5ub3RpZnkudjEuUHVzaFBhdXNlUglwdXNoUGF1c2USGwoJdGltZV96b25lGAQg'
    'ASgJUgh0aW1lWm9uZRIbCglxdWlldF9ub3cYBSABKAhSCHF1aWV0Tm93EkAKDHB1c2hfcHJldm'
    'lldxgGIAEoDjIdLnRva3VseS5ub3RpZnkudjEuUHVzaFByZXZpZXdSC3B1c2hQcmV2aWV3');

@$core.Deprecated('Use categoryPreferenceDescriptor instead')
const CategoryPreference$json = {
  '1': 'CategoryPreference',
  '2': [
    {'1': 'category', '3': 1, '4': 1, '5': 9, '10': 'category'},
    {'1': 'label', '3': 2, '4': 1, '5': 9, '10': 'label'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'inbox', '3': 4, '4': 1, '5': 8, '10': 'inbox'},
    {'1': 'push', '3': 5, '4': 1, '5': 8, '10': 'push'},
    {'1': 'inbox_locked', '3': 6, '4': 1, '5': 8, '10': 'inboxLocked'},
  ],
};

/// Descriptor for `CategoryPreference`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List categoryPreferenceDescriptor = $convert.base64Decode(
    'ChJDYXRlZ29yeVByZWZlcmVuY2USGgoIY2F0ZWdvcnkYASABKAlSCGNhdGVnb3J5EhQKBWxhYm'
    'VsGAIgASgJUgVsYWJlbBIgCgtkZXNjcmlwdGlvbhgDIAEoCVILZGVzY3JpcHRpb24SFAoFaW5i'
    'b3gYBCABKAhSBWluYm94EhIKBHB1c2gYBSABKAhSBHB1c2gSIQoMaW5ib3hfbG9ja2VkGAYgAS'
    'gIUgtpbmJveExvY2tlZA==');

@$core.Deprecated('Use quietHoursDescriptor instead')
const QuietHours$json = {
  '1': 'QuietHours',
  '2': [
    {'1': 'enabled', '3': 1, '4': 1, '5': 8, '10': 'enabled'},
    {'1': 'start_minute', '3': 2, '4': 1, '5': 5, '8': {}, '10': 'startMinute'},
    {'1': 'end_minute', '3': 3, '4': 1, '5': 5, '8': {}, '10': 'endMinute'},
  ],
  '7': {},
};

/// Descriptor for `QuietHours`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List quietHoursDescriptor = $convert.base64Decode(
    'CgpRdWlldEhvdXJzEhgKB2VuYWJsZWQYASABKAhSB2VuYWJsZWQSRAoMc3RhcnRfbWludXRlGA'
    'IgASgFQiG6SAcaBRCgCygAgrUYE1FVSUVUX0hPVVJTX0lOVkFMSURSC3N0YXJ0TWludXRlEkAK'
    'CmVuZF9taW51dGUYAyABKAVCIbpIBxoFEKALKACCtRgTUVVJRVRfSE9VUlNfSU5WQUxJRFIJZW'
    '5kTWludXRlOnO6SHAabgoTUVVJRVRfSE9VUlNfSU5WQUxJRBIxcXVpZXQgaG91cnMgbXVzdCBz'
    'dGFydCBhbmQgZW5kIGF0IGRpZmZlcmVudCB0aW1lcxokdGhpcy5zdGFydF9taW51dGUgIT0gdG'
    'hpcy5lbmRfbWludXRl');

@$core.Deprecated('Use pushPauseDescriptor instead')
const PushPause$json = {
  '1': 'PushPause',
  '2': [
    {'1': 'paused', '3': 1, '4': 1, '5': 8, '10': 'paused'},
    {
      '1': 'until',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'until'
    },
  ],
};

/// Descriptor for `PushPause`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pushPauseDescriptor = $convert.base64Decode(
    'CglQdXNoUGF1c2USFgoGcGF1c2VkGAEgASgIUgZwYXVzZWQSMAoFdW50aWwYAiABKAsyGi5nb2'
    '9nbGUucHJvdG9idWYuVGltZXN0YW1wUgV1bnRpbA==');

@$core.Deprecated('Use getPreferencesRequestDescriptor instead')
const GetPreferencesRequest$json = {
  '1': 'GetPreferencesRequest',
};

/// Descriptor for `GetPreferencesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPreferencesRequestDescriptor =
    $convert.base64Decode('ChVHZXRQcmVmZXJlbmNlc1JlcXVlc3Q=');

@$core.Deprecated('Use getPreferencesResponseDescriptor instead')
const GetPreferencesResponse$json = {
  '1': 'GetPreferencesResponse',
  '2': [
    {
      '1': 'preferences',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.Preferences',
      '10': 'preferences'
    },
  ],
};

/// Descriptor for `GetPreferencesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPreferencesResponseDescriptor =
    $convert.base64Decode(
        'ChZHZXRQcmVmZXJlbmNlc1Jlc3BvbnNlEj8KC3ByZWZlcmVuY2VzGAEgASgLMh0udG9rdWx5Lm'
        '5vdGlmeS52MS5QcmVmZXJlbmNlc1ILcHJlZmVyZW5jZXM=');

@$core.Deprecated('Use categoryChangeDescriptor instead')
const CategoryChange$json = {
  '1': 'CategoryChange',
  '2': [
    {'1': 'category', '3': 1, '4': 1, '5': 9, '10': 'category'},
    {'1': 'inbox', '3': 2, '4': 1, '5': 8, '9': 0, '10': 'inbox', '17': true},
    {'1': 'push', '3': 3, '4': 1, '5': 8, '9': 1, '10': 'push', '17': true},
  ],
  '8': [
    {'1': '_inbox'},
    {'1': '_push'},
  ],
};

/// Descriptor for `CategoryChange`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List categoryChangeDescriptor = $convert.base64Decode(
    'Cg5DYXRlZ29yeUNoYW5nZRIaCghjYXRlZ29yeRgBIAEoCVIIY2F0ZWdvcnkSGQoFaW5ib3gYAi'
    'ABKAhIAFIFaW5ib3iIAQESFwoEcHVzaBgDIAEoCEgBUgRwdXNoiAEBQggKBl9pbmJveEIHCgVf'
    'cHVzaA==');

@$core.Deprecated('Use updatePreferencesRequestDescriptor instead')
const UpdatePreferencesRequest$json = {
  '1': 'UpdatePreferencesRequest',
  '2': [
    {
      '1': 'categories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notify.v1.CategoryChange',
      '10': 'categories'
    },
    {
      '1': 'quiet_hours',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.QuietHours',
      '10': 'quietHours'
    },
    {
      '1': 'push_preview',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notify.v1.PushPreview',
      '8': {},
      '10': 'pushPreview'
    },
  ],
};

/// Descriptor for `UpdatePreferencesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePreferencesRequestDescriptor = $convert.base64Decode(
    'ChhVcGRhdGVQcmVmZXJlbmNlc1JlcXVlc3QSQAoKY2F0ZWdvcmllcxgBIAMoCzIgLnRva3VseS'
    '5ub3RpZnkudjEuQ2F0ZWdvcnlDaGFuZ2VSCmNhdGVnb3JpZXMSPQoLcXVpZXRfaG91cnMYAiAB'
    'KAsyHC50b2t1bHkubm90aWZ5LnYxLlF1aWV0SG91cnNSCnF1aWV0SG91cnMSYgoMcHVzaF9wcm'
    'V2aWV3GAMgASgOMh0udG9rdWx5Lm5vdGlmeS52MS5QdXNoUHJldmlld0IgukgFggECEAGCtRgU'
    'UFVTSF9QUkVWSUVXX0lOVkFMSURSC3B1c2hQcmV2aWV3');

@$core.Deprecated('Use updatePreferencesResponseDescriptor instead')
const UpdatePreferencesResponse$json = {
  '1': 'UpdatePreferencesResponse',
  '2': [
    {
      '1': 'preferences',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.Preferences',
      '10': 'preferences'
    },
  ],
};

/// Descriptor for `UpdatePreferencesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePreferencesResponseDescriptor =
    $convert.base64Decode(
        'ChlVcGRhdGVQcmVmZXJlbmNlc1Jlc3BvbnNlEj8KC3ByZWZlcmVuY2VzGAEgASgLMh0udG9rdW'
        'x5Lm5vdGlmeS52MS5QcmVmZXJlbmNlc1ILcHJlZmVyZW5jZXM=');

@$core.Deprecated('Use pausePushRequestDescriptor instead')
const PausePushRequest$json = {
  '1': 'PausePushRequest',
  '2': [
    {
      '1': 'duration_seconds',
      '3': 1,
      '4': 1,
      '5': 5,
      '8': {},
      '10': 'durationSeconds'
    },
  ],
};

/// Descriptor for `PausePushRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pausePushRequestDescriptor = $convert.base64Decode(
    'ChBQYXVzZVB1c2hSZXF1ZXN0ElEKEGR1cmF0aW9uX3NlY29uZHMYASABKAVCJrpICRoHGICang'
    'EoAIK1GBZQQVVTRV9EVVJBVElPTl9JTlZBTElEUg9kdXJhdGlvblNlY29uZHM=');

@$core.Deprecated('Use pausePushResponseDescriptor instead')
const PausePushResponse$json = {
  '1': 'PausePushResponse',
  '2': [
    {
      '1': 'preferences',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.Preferences',
      '10': 'preferences'
    },
  ],
};

/// Descriptor for `PausePushResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pausePushResponseDescriptor = $convert.base64Decode(
    'ChFQYXVzZVB1c2hSZXNwb25zZRI/CgtwcmVmZXJlbmNlcxgBIAEoCzIdLnRva3VseS5ub3RpZn'
    'kudjEuUHJlZmVyZW5jZXNSC3ByZWZlcmVuY2Vz');

@$core.Deprecated('Use resumePushRequestDescriptor instead')
const ResumePushRequest$json = {
  '1': 'ResumePushRequest',
};

/// Descriptor for `ResumePushRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resumePushRequestDescriptor =
    $convert.base64Decode('ChFSZXN1bWVQdXNoUmVxdWVzdA==');

@$core.Deprecated('Use resumePushResponseDescriptor instead')
const ResumePushResponse$json = {
  '1': 'ResumePushResponse',
  '2': [
    {
      '1': 'preferences',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.Preferences',
      '10': 'preferences'
    },
  ],
};

/// Descriptor for `ResumePushResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resumePushResponseDescriptor = $convert.base64Decode(
    'ChJSZXN1bWVQdXNoUmVzcG9uc2USPwoLcHJlZmVyZW5jZXMYASABKAsyHS50b2t1bHkubm90aW'
    'Z5LnYxLlByZWZlcmVuY2VzUgtwcmVmZXJlbmNlcw==');

@$core.Deprecated('Use muteUserRequestDescriptor instead')
const MuteUserRequest$json = {
  '1': 'MuteUserRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'userId'},
  ],
};

/// Descriptor for `MuteUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List muteUserRequestDescriptor = $convert.base64Decode(
    'Cg9NdXRlVXNlclJlcXVlc3QSLwoHdXNlcl9pZBgBIAEoCUIWukgFcgOwAQGCtRgKSU5WQUxJRF'
    '9JRFIGdXNlcklk');

@$core.Deprecated('Use muteUserResponseDescriptor instead')
const MuteUserResponse$json = {
  '1': 'MuteUserResponse',
};

/// Descriptor for `MuteUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List muteUserResponseDescriptor =
    $convert.base64Decode('ChBNdXRlVXNlclJlc3BvbnNl');

@$core.Deprecated('Use unmuteUserRequestDescriptor instead')
const UnmuteUserRequest$json = {
  '1': 'UnmuteUserRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'userId'},
  ],
};

/// Descriptor for `UnmuteUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unmuteUserRequestDescriptor = $convert.base64Decode(
    'ChFVbm11dGVVc2VyUmVxdWVzdBIvCgd1c2VyX2lkGAEgASgJQha6SAVyA7ABAYK1GApJTlZBTE'
    'lEX0lEUgZ1c2VySWQ=');

@$core.Deprecated('Use unmuteUserResponseDescriptor instead')
const UnmuteUserResponse$json = {
  '1': 'UnmuteUserResponse',
};

/// Descriptor for `UnmuteUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unmuteUserResponseDescriptor =
    $convert.base64Decode('ChJVbm11dGVVc2VyUmVzcG9uc2U=');

@$core.Deprecated('Use mutedUserDescriptor instead')
const MutedUser$json = {
  '1': 'MutedUser',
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
      '1': 'muted_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'mutedAt'
    },
  ],
};

/// Descriptor for `MutedUser`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mutedUserDescriptor = $convert.base64Decode(
    'CglNdXRlZFVzZXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcn'
    'lSBHVzZXISNQoIbXV0ZWRfYXQYAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgdt'
    'dXRlZEF0');

@$core.Deprecated('Use listMutedUsersRequestDescriptor instead')
const ListMutedUsersRequest$json = {
  '1': 'ListMutedUsersRequest',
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

/// Descriptor for `ListMutedUsersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMutedUsersRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0TXV0ZWRVc2Vyc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udj'
    'EuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listMutedUsersResponseDescriptor instead')
const ListMutedUsersResponse$json = {
  '1': 'ListMutedUsersResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notify.v1.MutedUser',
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

/// Descriptor for `ListMutedUsersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMutedUsersResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0TXV0ZWRVc2Vyc1Jlc3BvbnNlEjEKBXVzZXJzGAEgAygLMhsudG9rdWx5Lm5vdGlmeS'
    '52MS5NdXRlZFVzZXJSBXVzZXJzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBh'
    'Z2VJbmZvUgRwYWdl');

@$core.Deprecated('Use getPushConfigRequestDescriptor instead')
const GetPushConfigRequest$json = {
  '1': 'GetPushConfigRequest',
};

/// Descriptor for `GetPushConfigRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPushConfigRequestDescriptor =
    $convert.base64Decode('ChRHZXRQdXNoQ29uZmlnUmVxdWVzdA==');

@$core.Deprecated('Use getPushConfigResponseDescriptor instead')
const GetPushConfigResponse$json = {
  '1': 'GetPushConfigResponse',
  '2': [
    {'1': 'vapid_public_key', '3': 1, '4': 1, '5': 9, '10': 'vapidPublicKey'},
    {
      '1': 'channels',
      '3': 2,
      '4': 3,
      '5': 14,
      '6': '.tokuly.notify.v1.PushChannelKind',
      '10': 'channels'
    },
  ],
};

/// Descriptor for `GetPushConfigResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPushConfigResponseDescriptor = $convert.base64Decode(
    'ChVHZXRQdXNoQ29uZmlnUmVzcG9uc2USKAoQdmFwaWRfcHVibGljX2tleRgBIAEoCVIOdmFwaW'
    'RQdWJsaWNLZXkSPQoIY2hhbm5lbHMYAiADKA4yIS50b2t1bHkubm90aWZ5LnYxLlB1c2hDaGFu'
    'bmVsS2luZFIIY2hhbm5lbHM=');

@$core.Deprecated('Use webPushSubscriptionDescriptor instead')
const WebPushSubscription$json = {
  '1': 'WebPushSubscription',
  '2': [
    {'1': 'endpoint', '3': 1, '4': 1, '5': 9, '10': 'endpoint'},
    {'1': 'p256dh', '3': 2, '4': 1, '5': 9, '10': 'p256dh'},
    {'1': 'auth', '3': 3, '4': 1, '5': 9, '10': 'auth'},
  ],
};

/// Descriptor for `WebPushSubscription`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List webPushSubscriptionDescriptor = $convert.base64Decode(
    'ChNXZWJQdXNoU3Vic2NyaXB0aW9uEhoKCGVuZHBvaW50GAEgASgJUghlbmRwb2ludBIWCgZwMj'
    'U2ZGgYAiABKAlSBnAyNTZkaBISCgRhdXRoGAMgASgJUgRhdXRo');

@$core.Deprecated('Use apnsTokenDescriptor instead')
const ApnsToken$json = {
  '1': 'ApnsToken',
  '2': [
    {'1': 'token', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'token'},
    {'1': 'sandbox', '3': 2, '4': 1, '5': 8, '10': 'sandbox'},
  ],
};

/// Descriptor for `ApnsToken`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List apnsTokenDescriptor = $convert.base64Decode(
    'CglBcG5zVG9rZW4SUAoFdG9rZW4YASABKAlCOrpIJnIkMiJeXHMqKD86WzAtOWEtZkEtRl17Mn'
    '0pezMyLDIwMH1ccyokgrUYDVRPS0VOX0lOVkFMSURSBXRva2VuEhgKB3NhbmRib3gYAiABKAhS'
    'B3NhbmRib3g=');

@$core.Deprecated('Use registerDeviceRequestDescriptor instead')
const RegisterDeviceRequest$json = {
  '1': 'RegisterDeviceRequest',
  '2': [
    {
      '1': 'web_push',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.WebPushSubscription',
      '9': 0,
      '10': 'webPush'
    },
    {
      '1': 'fcm_token',
      '3': 2,
      '4': 1,
      '5': 9,
      '8': {},
      '9': 0,
      '10': 'fcmToken'
    },
    {
      '1': 'apns',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.ApnsToken',
      '9': 0,
      '10': 'apns'
    },
    {
      '1': 'apns_voip',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.ApnsToken',
      '9': 0,
      '10': 'apnsVoip'
    },
    {
      '1': 'platform',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Platform',
      '10': 'platform'
    },
    {'1': 'locale', '3': 5, '4': 1, '5': 9, '10': 'locale'},
    {'1': 'device_name', '3': 6, '4': 1, '5': 9, '8': {}, '10': 'deviceName'},
  ],
  '8': [
    {'1': 'token'},
  ],
};

/// Descriptor for `RegisterDeviceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List registerDeviceRequestDescriptor = $convert.base64Decode(
    'ChVSZWdpc3RlckRldmljZVJlcXVlc3QSQgoId2ViX3B1c2gYASABKAsyJS50b2t1bHkubm90aW'
    'Z5LnYxLldlYlB1c2hTdWJzY3JpcHRpb25IAFIHd2ViUHVzaBJICglmY21fdG9rZW4YAiABKAlC'
    'KbpIFXITGIAgMg5eXHMqWyEtfl0rXHMqJIK1GA1UT0tFTl9JTlZBTElESABSCGZjbVRva2VuEj'
    'EKBGFwbnMYAyABKAsyGy50b2t1bHkubm90aWZ5LnYxLkFwbnNUb2tlbkgAUgRhcG5zEjoKCWFw'
    'bnNfdm9pcBgHIAEoCzIbLnRva3VseS5ub3RpZnkudjEuQXBuc1Rva2VuSABSCGFwbnNWb2lwEj'
    'YKCHBsYXRmb3JtGAQgASgOMhoudG9rdWx5LmNvbW1vbi52MS5QbGF0Zm9ybVIIcGxhdGZvcm0S'
    'FgoGbG9jYWxlGAUgASgJUgZsb2NhbGUSQAoLZGV2aWNlX25hbWUYBiABKAlCH7pIBHICGGSCtR'
    'gUREVWSUNFX05BTUVfVE9PX0xPTkdSCmRldmljZU5hbWVCBwoFdG9rZW4=');

@$core.Deprecated('Use registerDeviceResponseDescriptor instead')
const RegisterDeviceResponse$json = {
  '1': 'RegisterDeviceResponse',
  '2': [
    {
      '1': 'device',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.PushDevice',
      '10': 'device'
    },
  ],
};

/// Descriptor for `RegisterDeviceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List registerDeviceResponseDescriptor =
    $convert.base64Decode(
        'ChZSZWdpc3RlckRldmljZVJlc3BvbnNlEjQKBmRldmljZRgBIAEoCzIcLnRva3VseS5ub3RpZn'
        'kudjEuUHVzaERldmljZVIGZGV2aWNl');

@$core.Deprecated('Use pushDeviceDescriptor instead')
const PushDevice$json = {
  '1': 'PushDevice',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'channel',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notify.v1.PushChannelKind',
      '10': 'channel'
    },
    {
      '1': 'platform',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Platform',
      '10': 'platform'
    },
    {'1': 'locale', '3': 4, '4': 1, '5': 9, '10': 'locale'},
    {'1': 'device_name', '3': 5, '4': 1, '5': 9, '10': 'deviceName'},
    {'1': 'current', '3': 6, '4': 1, '5': 8, '10': 'current'},
    {
      '1': 'created_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'last_delivered_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastDeliveredAt'
    },
  ],
};

/// Descriptor for `PushDevice`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pushDeviceDescriptor = $convert.base64Decode(
    'CgpQdXNoRGV2aWNlEg4KAmlkGAEgASgJUgJpZBI7CgdjaGFubmVsGAIgASgOMiEudG9rdWx5Lm'
    '5vdGlmeS52MS5QdXNoQ2hhbm5lbEtpbmRSB2NoYW5uZWwSNgoIcGxhdGZvcm0YAyABKA4yGi50'
    'b2t1bHkuY29tbW9uLnYxLlBsYXRmb3JtUghwbGF0Zm9ybRIWCgZsb2NhbGUYBCABKAlSBmxvY2'
    'FsZRIfCgtkZXZpY2VfbmFtZRgFIAEoCVIKZGV2aWNlTmFtZRIYCgdjdXJyZW50GAYgASgIUgdj'
    'dXJyZW50EjkKCmNyZWF0ZWRfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUg'
    'ljcmVhdGVkQXQSRgoRbGFzdF9kZWxpdmVyZWRfYXQYCCABKAsyGi5nb29nbGUucHJvdG9idWYu'
    'VGltZXN0YW1wUg9sYXN0RGVsaXZlcmVkQXQ=');

@$core.Deprecated('Use unregisterDeviceRequestDescriptor instead')
const UnregisterDeviceRequest$json = {
  '1': 'UnregisterDeviceRequest',
  '2': [
    {'1': 'device_id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'deviceId'},
  ],
};

/// Descriptor for `UnregisterDeviceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unregisterDeviceRequestDescriptor =
    $convert.base64Decode(
        'ChdVbnJlZ2lzdGVyRGV2aWNlUmVxdWVzdBI2CglkZXZpY2VfaWQYASABKAlCGbpICNgBAXIDsA'
        'EBgrUYCklOVkFMSURfSURSCGRldmljZUlk');

@$core.Deprecated('Use unregisterDeviceResponseDescriptor instead')
const UnregisterDeviceResponse$json = {
  '1': 'UnregisterDeviceResponse',
};

/// Descriptor for `UnregisterDeviceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unregisterDeviceResponseDescriptor =
    $convert.base64Decode('ChhVbnJlZ2lzdGVyRGV2aWNlUmVzcG9uc2U=');

@$core.Deprecated('Use listDevicesRequestDescriptor instead')
const ListDevicesRequest$json = {
  '1': 'ListDevicesRequest',
};

/// Descriptor for `ListDevicesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDevicesRequestDescriptor =
    $convert.base64Decode('ChJMaXN0RGV2aWNlc1JlcXVlc3Q=');

@$core.Deprecated('Use listDevicesResponseDescriptor instead')
const ListDevicesResponse$json = {
  '1': 'ListDevicesResponse',
  '2': [
    {
      '1': 'devices',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notify.v1.PushDevice',
      '10': 'devices'
    },
  ],
};

/// Descriptor for `ListDevicesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDevicesResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0RGV2aWNlc1Jlc3BvbnNlEjYKB2RldmljZXMYASADKAsyHC50b2t1bHkubm90aWZ5Ln'
    'YxLlB1c2hEZXZpY2VSB2RldmljZXM=');

@$core.Deprecated('Use sendTestPushRequestDescriptor instead')
const SendTestPushRequest$json = {
  '1': 'SendTestPushRequest',
};

/// Descriptor for `SendTestPushRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendTestPushRequestDescriptor =
    $convert.base64Decode('ChNTZW5kVGVzdFB1c2hSZXF1ZXN0');

@$core.Deprecated('Use sendTestPushResponseDescriptor instead')
const SendTestPushResponse$json = {
  '1': 'SendTestPushResponse',
  '2': [
    {'1': 'device_count', '3': 1, '4': 1, '5': 5, '10': 'deviceCount'},
  ],
};

/// Descriptor for `SendTestPushResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendTestPushResponseDescriptor = $convert.base64Decode(
    'ChRTZW5kVGVzdFB1c2hSZXNwb25zZRIhCgxkZXZpY2VfY291bnQYASABKAVSC2RldmljZUNvdW'
    '50');

@$core.Deprecated('Use notifyEventDescriptor instead')
const NotifyEvent$json = {
  '1': 'NotifyEvent',
  '2': [
    {
      '1': 'received',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.NotificationReceived',
      '9': 0,
      '10': 'received'
    },
    {
      '1': 'read',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.NotificationsRead',
      '9': 0,
      '10': 'read'
    },
    {
      '1': 'removed',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.NotificationsRemoved',
      '9': 0,
      '10': 'removed'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `NotifyEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List notifyEventDescriptor = $convert.base64Decode(
    'CgtOb3RpZnlFdmVudBJECghyZWNlaXZlZBgBIAEoCzImLnRva3VseS5ub3RpZnkudjEuTm90aW'
    'ZpY2F0aW9uUmVjZWl2ZWRIAFIIcmVjZWl2ZWQSOQoEcmVhZBgCIAEoCzIjLnRva3VseS5ub3Rp'
    'ZnkudjEuTm90aWZpY2F0aW9uc1JlYWRIAFIEcmVhZBJCCgdyZW1vdmVkGAMgASgLMiYudG9rdW'
    'x5Lm5vdGlmeS52MS5Ob3RpZmljYXRpb25zUmVtb3ZlZEgAUgdyZW1vdmVkQgcKBWV2ZW50');

@$core.Deprecated('Use notificationReceivedDescriptor instead')
const NotificationReceived$json = {
  '1': 'NotificationReceived',
  '2': [
    {
      '1': 'notification',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.Notification',
      '10': 'notification'
    },
    {
      '1': 'unread',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `NotificationReceived`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List notificationReceivedDescriptor = $convert.base64Decode(
    'ChROb3RpZmljYXRpb25SZWNlaXZlZBJCCgxub3RpZmljYXRpb24YASABKAsyHi50b2t1bHkubm'
    '90aWZ5LnYxLk5vdGlmaWNhdGlvblIMbm90aWZpY2F0aW9uEjUKBnVucmVhZBgCIAEoCzIdLnRv'
    'a3VseS5ub3RpZnkudjEuVW5yZWFkQ291bnRSBnVucmVhZA==');

@$core.Deprecated('Use notificationsReadDescriptor instead')
const NotificationsRead$json = {
  '1': 'NotificationsRead',
  '2': [
    {'1': 'notification_ids', '3': 1, '4': 3, '5': 9, '10': 'notificationIds'},
    {'1': 'bulk', '3': 2, '4': 1, '5': 8, '10': 'bulk'},
    {
      '1': 'unread',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `NotificationsRead`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List notificationsReadDescriptor = $convert.base64Decode(
    'ChFOb3RpZmljYXRpb25zUmVhZBIpChBub3RpZmljYXRpb25faWRzGAEgAygJUg9ub3RpZmljYX'
    'Rpb25JZHMSEgoEYnVsaxgCIAEoCFIEYnVsaxI1CgZ1bnJlYWQYAyABKAsyHS50b2t1bHkubm90'
    'aWZ5LnYxLlVucmVhZENvdW50UgZ1bnJlYWQ=');

@$core.Deprecated('Use notificationsRemovedDescriptor instead')
const NotificationsRemoved$json = {
  '1': 'NotificationsRemoved',
  '2': [
    {'1': 'notification_ids', '3': 1, '4': 3, '5': 9, '10': 'notificationIds'},
    {'1': 'bulk', '3': 2, '4': 1, '5': 8, '10': 'bulk'},
    {
      '1': 'unread',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notify.v1.UnreadCount',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `NotificationsRemoved`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List notificationsRemovedDescriptor = $convert.base64Decode(
    'ChROb3RpZmljYXRpb25zUmVtb3ZlZBIpChBub3RpZmljYXRpb25faWRzGAEgAygJUg9ub3RpZm'
    'ljYXRpb25JZHMSEgoEYnVsaxgCIAEoCFIEYnVsaxI1CgZ1bnJlYWQYAyABKAsyHS50b2t1bHku'
    'bm90aWZ5LnYxLlVucmVhZENvdW50UgZ1bnJlYWQ=');

const $core.Map<$core.String, $core.dynamic> InboxServiceBase$json = {
  '1': 'InboxService',
  '2': [
    {
      '1': 'ListNotifications',
      '2': '.tokuly.notify.v1.ListNotificationsRequest',
      '3': '.tokuly.notify.v1.ListNotificationsResponse'
    },
    {
      '1': 'GetUnreadCount',
      '2': '.tokuly.notify.v1.GetUnreadCountRequest',
      '3': '.tokuly.notify.v1.GetUnreadCountResponse'
    },
    {
      '1': 'MarkRead',
      '2': '.tokuly.notify.v1.MarkReadRequest',
      '3': '.tokuly.notify.v1.MarkReadResponse'
    },
    {
      '1': 'DeleteNotifications',
      '2': '.tokuly.notify.v1.DeleteNotificationsRequest',
      '3': '.tokuly.notify.v1.DeleteNotificationsResponse'
    },
    {
      '1': 'ClearNotifications',
      '2': '.tokuly.notify.v1.ClearNotificationsRequest',
      '3': '.tokuly.notify.v1.ClearNotificationsResponse'
    },
  ],
};

@$core.Deprecated('Use inboxServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    InboxServiceBase$messageJson = {
  '.tokuly.notify.v1.ListNotificationsRequest': ListNotificationsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notify.v1.ListNotificationsResponse': ListNotificationsResponse$json,
  '.tokuly.notify.v1.Notification': Notification$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.notify.v1.UnreadCount': UnreadCount$json,
  '.tokuly.notify.v1.UnreadCount.ByCategoryEntry':
      UnreadCount_ByCategoryEntry$json,
  '.tokuly.notify.v1.GetUnreadCountRequest': GetUnreadCountRequest$json,
  '.tokuly.notify.v1.GetUnreadCountResponse': GetUnreadCountResponse$json,
  '.tokuly.notify.v1.MarkReadRequest': MarkReadRequest$json,
  '.tokuly.notify.v1.NotificationIds': NotificationIds$json,
  '.tokuly.notify.v1.MarkReadResponse': MarkReadResponse$json,
  '.tokuly.notify.v1.DeleteNotificationsRequest':
      DeleteNotificationsRequest$json,
  '.tokuly.notify.v1.DeleteNotificationsResponse':
      DeleteNotificationsResponse$json,
  '.tokuly.notify.v1.ClearNotificationsRequest': ClearNotificationsRequest$json,
  '.tokuly.notify.v1.ClearNotificationsResponse':
      ClearNotificationsResponse$json,
};

/// Descriptor for `InboxService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List inboxServiceDescriptor = $convert.base64Decode(
    'CgxJbmJveFNlcnZpY2USbAoRTGlzdE5vdGlmaWNhdGlvbnMSKi50b2t1bHkubm90aWZ5LnYxLk'
    'xpc3ROb3RpZmljYXRpb25zUmVxdWVzdBorLnRva3VseS5ub3RpZnkudjEuTGlzdE5vdGlmaWNh'
    'dGlvbnNSZXNwb25zZRJjCg5HZXRVbnJlYWRDb3VudBInLnRva3VseS5ub3RpZnkudjEuR2V0VW'
    '5yZWFkQ291bnRSZXF1ZXN0GigudG9rdWx5Lm5vdGlmeS52MS5HZXRVbnJlYWRDb3VudFJlc3Bv'
    'bnNlElEKCE1hcmtSZWFkEiEudG9rdWx5Lm5vdGlmeS52MS5NYXJrUmVhZFJlcXVlc3QaIi50b2'
    't1bHkubm90aWZ5LnYxLk1hcmtSZWFkUmVzcG9uc2UScgoTRGVsZXRlTm90aWZpY2F0aW9ucxIs'
    'LnRva3VseS5ub3RpZnkudjEuRGVsZXRlTm90aWZpY2F0aW9uc1JlcXVlc3QaLS50b2t1bHkubm'
    '90aWZ5LnYxLkRlbGV0ZU5vdGlmaWNhdGlvbnNSZXNwb25zZRJvChJDbGVhck5vdGlmaWNhdGlv'
    'bnMSKy50b2t1bHkubm90aWZ5LnYxLkNsZWFyTm90aWZpY2F0aW9uc1JlcXVlc3QaLC50b2t1bH'
    'kubm90aWZ5LnYxLkNsZWFyTm90aWZpY2F0aW9uc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> PreferencesServiceBase$json = {
  '1': 'PreferencesService',
  '2': [
    {
      '1': 'GetPreferences',
      '2': '.tokuly.notify.v1.GetPreferencesRequest',
      '3': '.tokuly.notify.v1.GetPreferencesResponse'
    },
    {
      '1': 'UpdatePreferences',
      '2': '.tokuly.notify.v1.UpdatePreferencesRequest',
      '3': '.tokuly.notify.v1.UpdatePreferencesResponse'
    },
    {
      '1': 'PausePush',
      '2': '.tokuly.notify.v1.PausePushRequest',
      '3': '.tokuly.notify.v1.PausePushResponse'
    },
    {
      '1': 'ResumePush',
      '2': '.tokuly.notify.v1.ResumePushRequest',
      '3': '.tokuly.notify.v1.ResumePushResponse'
    },
    {
      '1': 'MuteUser',
      '2': '.tokuly.notify.v1.MuteUserRequest',
      '3': '.tokuly.notify.v1.MuteUserResponse'
    },
    {
      '1': 'UnmuteUser',
      '2': '.tokuly.notify.v1.UnmuteUserRequest',
      '3': '.tokuly.notify.v1.UnmuteUserResponse'
    },
    {
      '1': 'ListMutedUsers',
      '2': '.tokuly.notify.v1.ListMutedUsersRequest',
      '3': '.tokuly.notify.v1.ListMutedUsersResponse'
    },
  ],
};

@$core.Deprecated('Use preferencesServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PreferencesServiceBase$messageJson = {
  '.tokuly.notify.v1.GetPreferencesRequest': GetPreferencesRequest$json,
  '.tokuly.notify.v1.GetPreferencesResponse': GetPreferencesResponse$json,
  '.tokuly.notify.v1.Preferences': Preferences$json,
  '.tokuly.notify.v1.CategoryPreference': CategoryPreference$json,
  '.tokuly.notify.v1.QuietHours': QuietHours$json,
  '.tokuly.notify.v1.PushPause': PushPause$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.notify.v1.UpdatePreferencesRequest': UpdatePreferencesRequest$json,
  '.tokuly.notify.v1.CategoryChange': CategoryChange$json,
  '.tokuly.notify.v1.UpdatePreferencesResponse': UpdatePreferencesResponse$json,
  '.tokuly.notify.v1.PausePushRequest': PausePushRequest$json,
  '.tokuly.notify.v1.PausePushResponse': PausePushResponse$json,
  '.tokuly.notify.v1.ResumePushRequest': ResumePushRequest$json,
  '.tokuly.notify.v1.ResumePushResponse': ResumePushResponse$json,
  '.tokuly.notify.v1.MuteUserRequest': MuteUserRequest$json,
  '.tokuly.notify.v1.MuteUserResponse': MuteUserResponse$json,
  '.tokuly.notify.v1.UnmuteUserRequest': UnmuteUserRequest$json,
  '.tokuly.notify.v1.UnmuteUserResponse': UnmuteUserResponse$json,
  '.tokuly.notify.v1.ListMutedUsersRequest': ListMutedUsersRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notify.v1.ListMutedUsersResponse': ListMutedUsersResponse$json,
  '.tokuly.notify.v1.MutedUser': MutedUser$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `PreferencesService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List preferencesServiceDescriptor = $convert.base64Decode(
    'ChJQcmVmZXJlbmNlc1NlcnZpY2USYwoOR2V0UHJlZmVyZW5jZXMSJy50b2t1bHkubm90aWZ5Ln'
    'YxLkdldFByZWZlcmVuY2VzUmVxdWVzdBooLnRva3VseS5ub3RpZnkudjEuR2V0UHJlZmVyZW5j'
    'ZXNSZXNwb25zZRJsChFVcGRhdGVQcmVmZXJlbmNlcxIqLnRva3VseS5ub3RpZnkudjEuVXBkYX'
    'RlUHJlZmVyZW5jZXNSZXF1ZXN0GisudG9rdWx5Lm5vdGlmeS52MS5VcGRhdGVQcmVmZXJlbmNl'
    'c1Jlc3BvbnNlElQKCVBhdXNlUHVzaBIiLnRva3VseS5ub3RpZnkudjEuUGF1c2VQdXNoUmVxdW'
    'VzdBojLnRva3VseS5ub3RpZnkudjEuUGF1c2VQdXNoUmVzcG9uc2USVwoKUmVzdW1lUHVzaBIj'
    'LnRva3VseS5ub3RpZnkudjEuUmVzdW1lUHVzaFJlcXVlc3QaJC50b2t1bHkubm90aWZ5LnYxLl'
    'Jlc3VtZVB1c2hSZXNwb25zZRJRCghNdXRlVXNlchIhLnRva3VseS5ub3RpZnkudjEuTXV0ZVVz'
    'ZXJSZXF1ZXN0GiIudG9rdWx5Lm5vdGlmeS52MS5NdXRlVXNlclJlc3BvbnNlElcKClVubXV0ZV'
    'VzZXISIy50b2t1bHkubm90aWZ5LnYxLlVubXV0ZVVzZXJSZXF1ZXN0GiQudG9rdWx5Lm5vdGlm'
    'eS52MS5Vbm11dGVVc2VyUmVzcG9uc2USYwoOTGlzdE11dGVkVXNlcnMSJy50b2t1bHkubm90aW'
    'Z5LnYxLkxpc3RNdXRlZFVzZXJzUmVxdWVzdBooLnRva3VseS5ub3RpZnkudjEuTGlzdE11dGVk'
    'VXNlcnNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> PushServiceBase$json = {
  '1': 'PushService',
  '2': [
    {
      '1': 'GetPushConfig',
      '2': '.tokuly.notify.v1.GetPushConfigRequest',
      '3': '.tokuly.notify.v1.GetPushConfigResponse'
    },
    {
      '1': 'RegisterDevice',
      '2': '.tokuly.notify.v1.RegisterDeviceRequest',
      '3': '.tokuly.notify.v1.RegisterDeviceResponse'
    },
    {
      '1': 'UnregisterDevice',
      '2': '.tokuly.notify.v1.UnregisterDeviceRequest',
      '3': '.tokuly.notify.v1.UnregisterDeviceResponse'
    },
    {
      '1': 'ListDevices',
      '2': '.tokuly.notify.v1.ListDevicesRequest',
      '3': '.tokuly.notify.v1.ListDevicesResponse'
    },
    {
      '1': 'SendTestPush',
      '2': '.tokuly.notify.v1.SendTestPushRequest',
      '3': '.tokuly.notify.v1.SendTestPushResponse'
    },
  ],
};

@$core.Deprecated('Use pushServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PushServiceBase$messageJson = {
  '.tokuly.notify.v1.GetPushConfigRequest': GetPushConfigRequest$json,
  '.tokuly.notify.v1.GetPushConfigResponse': GetPushConfigResponse$json,
  '.tokuly.notify.v1.RegisterDeviceRequest': RegisterDeviceRequest$json,
  '.tokuly.notify.v1.WebPushSubscription': WebPushSubscription$json,
  '.tokuly.notify.v1.ApnsToken': ApnsToken$json,
  '.tokuly.notify.v1.RegisterDeviceResponse': RegisterDeviceResponse$json,
  '.tokuly.notify.v1.PushDevice': PushDevice$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.notify.v1.UnregisterDeviceRequest': UnregisterDeviceRequest$json,
  '.tokuly.notify.v1.UnregisterDeviceResponse': UnregisterDeviceResponse$json,
  '.tokuly.notify.v1.ListDevicesRequest': ListDevicesRequest$json,
  '.tokuly.notify.v1.ListDevicesResponse': ListDevicesResponse$json,
  '.tokuly.notify.v1.SendTestPushRequest': SendTestPushRequest$json,
  '.tokuly.notify.v1.SendTestPushResponse': SendTestPushResponse$json,
};

/// Descriptor for `PushService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List pushServiceDescriptor = $convert.base64Decode(
    'CgtQdXNoU2VydmljZRJgCg1HZXRQdXNoQ29uZmlnEiYudG9rdWx5Lm5vdGlmeS52MS5HZXRQdX'
    'NoQ29uZmlnUmVxdWVzdBonLnRva3VseS5ub3RpZnkudjEuR2V0UHVzaENvbmZpZ1Jlc3BvbnNl'
    'EmMKDlJlZ2lzdGVyRGV2aWNlEicudG9rdWx5Lm5vdGlmeS52MS5SZWdpc3RlckRldmljZVJlcX'
    'Vlc3QaKC50b2t1bHkubm90aWZ5LnYxLlJlZ2lzdGVyRGV2aWNlUmVzcG9uc2USaQoQVW5yZWdp'
    'c3RlckRldmljZRIpLnRva3VseS5ub3RpZnkudjEuVW5yZWdpc3RlckRldmljZVJlcXVlc3QaKi'
    '50b2t1bHkubm90aWZ5LnYxLlVucmVnaXN0ZXJEZXZpY2VSZXNwb25zZRJaCgtMaXN0RGV2aWNl'
    'cxIkLnRva3VseS5ub3RpZnkudjEuTGlzdERldmljZXNSZXF1ZXN0GiUudG9rdWx5Lm5vdGlmeS'
    '52MS5MaXN0RGV2aWNlc1Jlc3BvbnNlEl0KDFNlbmRUZXN0UHVzaBIlLnRva3VseS5ub3RpZnku'
    'djEuU2VuZFRlc3RQdXNoUmVxdWVzdBomLnRva3VseS5ub3RpZnkudjEuU2VuZFRlc3RQdXNoUm'
    'VzcG9uc2U=');
