// This is a generated file - do not edit.
//
// Generated from tokuly/feed/v1/feed.proto.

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

@$core.Deprecated('Use activityAudienceDescriptor instead')
const ActivityAudience$json = {
  '1': 'ActivityAudience',
  '2': [
    {'1': 'ACTIVITY_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'ACTIVITY_AUDIENCE_PRIVATE', '2': 1},
    {'1': 'ACTIVITY_AUDIENCE_FRIENDS', '2': 2},
    {'1': 'ACTIVITY_AUDIENCE_PUBLIC', '2': 3},
  ],
};

/// Descriptor for `ActivityAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List activityAudienceDescriptor = $convert.base64Decode(
    'ChBBY3Rpdml0eUF1ZGllbmNlEiEKHUFDVElWSVRZX0FVRElFTkNFX1VOU1BFQ0lGSUVEEAASHQ'
    'oZQUNUSVZJVFlfQVVESUVOQ0VfUFJJVkFURRABEh0KGUFDVElWSVRZX0FVRElFTkNFX0ZSSUVO'
    'RFMQAhIcChhBQ1RJVklUWV9BVURJRU5DRV9QVUJMSUMQAw==');

@$core.Deprecated('Use activityCardTypeDescriptor instead')
const ActivityCardType$json = {
  '1': 'ActivityCardType',
  '2': [
    {'1': 'ACTIVITY_CARD_TYPE_UNSPECIFIED', '2': 0},
    {'1': 'ACTIVITY_CARD_TYPE_NOTE', '2': 1},
    {'1': 'ACTIVITY_CARD_TYPE_STORY', '2': 2},
    {'1': 'ACTIVITY_CARD_TYPE_VIDEO', '2': 3},
    {'1': 'ACTIVITY_CARD_TYPE_SHORT', '2': 4},
    {'1': 'ACTIVITY_CARD_TYPE_LIVE', '2': 5},
    {'1': 'ACTIVITY_CARD_TYPE_CLIP', '2': 6},
    {'1': 'ACTIVITY_CARD_TYPE_PLAYLIST', '2': 7},
    {'1': 'ACTIVITY_CARD_TYPE_BUMP', '2': 8},
    {'1': 'ACTIVITY_CARD_TYPE_FRIENDSHIP', '2': 9},
    {'1': 'ACTIVITY_CARD_TYPE_PLACE', '2': 10},
    {'1': 'ACTIVITY_CARD_TYPE_REGION', '2': 11},
    {'1': 'ACTIVITY_CARD_TYPE_STAMP_PACK', '2': 12},
    {'1': 'ACTIVITY_CARD_TYPE_CHANNEL', '2': 13},
    {'1': 'ACTIVITY_CARD_TYPE_JOINED', '2': 14},
  ],
};

/// Descriptor for `ActivityCardType`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List activityCardTypeDescriptor = $convert.base64Decode(
    'ChBBY3Rpdml0eUNhcmRUeXBlEiIKHkFDVElWSVRZX0NBUkRfVFlQRV9VTlNQRUNJRklFRBAAEh'
    'sKF0FDVElWSVRZX0NBUkRfVFlQRV9OT1RFEAESHAoYQUNUSVZJVFlfQ0FSRF9UWVBFX1NUT1JZ'
    'EAISHAoYQUNUSVZJVFlfQ0FSRF9UWVBFX1ZJREVPEAMSHAoYQUNUSVZJVFlfQ0FSRF9UWVBFX1'
    'NIT1JUEAQSGwoXQUNUSVZJVFlfQ0FSRF9UWVBFX0xJVkUQBRIbChdBQ1RJVklUWV9DQVJEX1RZ'
    'UEVfQ0xJUBAGEh8KG0FDVElWSVRZX0NBUkRfVFlQRV9QTEFZTElTVBAHEhsKF0FDVElWSVRZX0'
    'NBUkRfVFlQRV9CVU1QEAgSIQodQUNUSVZJVFlfQ0FSRF9UWVBFX0ZSSUVORFNISVAQCRIcChhB'
    'Q1RJVklUWV9DQVJEX1RZUEVfUExBQ0UQChIdChlBQ1RJVklUWV9DQVJEX1RZUEVfUkVHSU9OEA'
    'sSIQodQUNUSVZJVFlfQ0FSRF9UWVBFX1NUQU1QX1BBQ0sQDBIeChpBQ1RJVklUWV9DQVJEX1RZ'
    'UEVfQ0hBTk5FTBANEh0KGUFDVElWSVRZX0NBUkRfVFlQRV9KT0lORUQQDg==');

@$core.Deprecated('Use newsFeedbackDescriptor instead')
const NewsFeedback$json = {
  '1': 'NewsFeedback',
  '2': [
    {'1': 'NEWS_FEEDBACK_UNSPECIFIED', '2': 0},
    {'1': 'NEWS_FEEDBACK_MORE', '2': 1},
    {'1': 'NEWS_FEEDBACK_LESS', '2': 2},
  ],
};

/// Descriptor for `NewsFeedback`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List newsFeedbackDescriptor = $convert.base64Decode(
    'CgxOZXdzRmVlZGJhY2sSHQoZTkVXU19GRUVEQkFDS19VTlNQRUNJRklFRBAAEhYKEk5FV1NfRk'
    'VFREJBQ0tfTU9SRRABEhYKEk5FV1NfRkVFREJBQ0tfTEVTUxAC');

@$core.Deprecated('Use newsOrderDescriptor instead')
const NewsOrder$json = {
  '1': 'NewsOrder',
  '2': [
    {'1': 'NEWS_ORDER_UNSPECIFIED', '2': 0},
    {'1': 'NEWS_ORDER_RECOMMENDED', '2': 1},
    {'1': 'NEWS_ORDER_LATEST', '2': 2},
  ],
};

/// Descriptor for `NewsOrder`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List newsOrderDescriptor = $convert.base64Decode(
    'CglOZXdzT3JkZXISGgoWTkVXU19PUkRFUl9VTlNQRUNJRklFRBAAEhoKFk5FV1NfT1JERVJfUk'
    'VDT01NRU5ERUQQARIVChFORVdTX09SREVSX0xBVEVTVBAC');

@$core.Deprecated('Use recapPeriodDescriptor instead')
const RecapPeriod$json = {
  '1': 'RecapPeriod',
  '2': [
    {'1': 'RECAP_PERIOD_UNSPECIFIED', '2': 0},
    {'1': 'RECAP_PERIOD_MONTH', '2': 1},
    {'1': 'RECAP_PERIOD_YEAR', '2': 2},
  ],
};

/// Descriptor for `RecapPeriod`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List recapPeriodDescriptor = $convert.base64Decode(
    'CgtSZWNhcFBlcmlvZBIcChhSRUNBUF9QRVJJT0RfVU5TUEVDSUZJRUQQABIWChJSRUNBUF9QRV'
    'JJT0RfTU9OVEgQARIVChFSRUNBUF9QRVJJT0RfWUVBUhAC');

@$core.Deprecated('Use recapHighlightTypeDescriptor instead')
const RecapHighlightType$json = {
  '1': 'RecapHighlightType',
  '2': [
    {'1': 'RECAP_HIGHLIGHT_TYPE_UNSPECIFIED', '2': 0},
    {'1': 'RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY', '2': 1},
    {'1': 'RECAP_HIGHLIGHT_TYPE_TOP_KIND', '2': 2},
    {'1': 'RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND', '2': 3},
    {'1': 'RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS', '2': 4},
    {'1': 'RECAP_HIGHLIGHT_TYPE_PLACES', '2': 5},
    {'1': 'RECAP_HIGHLIGHT_TYPE_REGIONS', '2': 6},
    {'1': 'RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY', '2': 7},
  ],
};

/// Descriptor for `RecapHighlightType`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List recapHighlightTypeDescriptor = $convert.base64Decode(
    'ChJSZWNhcEhpZ2hsaWdodFR5cGUSJAogUkVDQVBfSElHSExJR0hUX1RZUEVfVU5TUEVDSUZJRU'
    'QQABInCiNSRUNBUF9ISUdITElHSFRfVFlQRV9UT1RBTF9BQ1RJVklUWRABEiEKHVJFQ0FQX0hJ'
    'R0hMSUdIVF9UWVBFX1RPUF9LSU5EEAISKwonUkVDQVBfSElHSExJR0hUX1RZUEVfTU9TVF9CVU'
    '1QRURfRlJJRU5EEAMSJAogUkVDQVBfSElHSExJR0hUX1RZUEVfTkVXX0ZSSUVORFMQBBIfChtS'
    'RUNBUF9ISUdITElHSFRfVFlQRV9QTEFDRVMQBRIgChxSRUNBUF9ISUdITElHSFRfVFlQRV9SRU'
    'dJT05TEAYSJAogUkVDQVBfSElHSExJR0hUX1RZUEVfQlVTSUVTVF9EQVkQBw==');

@$core.Deprecated('Use activityDescriptor instead')
const Activity$json = {
  '1': 'Activity',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'actor',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'actor'
    },
    {'1': 'kind', '3': 3, '4': 1, '5': 9, '10': 'kind'},
    {'1': 'kind_label', '3': 4, '4': 1, '5': 9, '10': 'kindLabel'},
    {
      '1': 'audience',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.feed.v1.ActivityAudience',
      '10': 'audience'
    },
    {
      '1': 'subject',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {
      '1': 'with_users',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'withUsers'
    },
    {'1': 'summary', '3': 8, '4': 1, '5': 9, '10': 'summary'},
    {'1': 'path', '3': 9, '4': 1, '5': 9, '10': 'path'},
    {'1': 'image_url', '3': 10, '4': 1, '5': 9, '10': 'imageUrl'},
    {
      '1': 'location',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'location'
    },
    {'1': 'data_json', '3': 12, '4': 1, '5': 9, '10': 'dataJson'},
    {
      '1': 'occurred_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'occurredAt'
    },
    {
      '1': 'hidden_from_others',
      '3': 14,
      '4': 1,
      '5': 8,
      '10': 'hiddenFromOthers'
    },
  ],
};

/// Descriptor for `Activity`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List activityDescriptor = $convert.base64Decode(
    'CghBY3Rpdml0eRIOCgJpZBgBIAEoCVICaWQSMwoFYWN0b3IYAiABKAsyHS50b2t1bHkuY29tbW'
    '9uLnYxLlVzZXJTdW1tYXJ5UgVhY3RvchISCgRraW5kGAMgASgJUgRraW5kEh0KCmtpbmRfbGFi'
    'ZWwYBCABKAlSCWtpbmRMYWJlbBI8CghhdWRpZW5jZRgFIAEoDjIgLnRva3VseS5mZWVkLnYxLk'
    'FjdGl2aXR5QXVkaWVuY2VSCGF1ZGllbmNlEjYKB3N1YmplY3QYBiABKAsyHC50b2t1bHkuY29t'
    'bW9uLnYxLlN1YmplY3RSZWZSB3N1YmplY3QSPAoKd2l0aF91c2VycxgHIAMoCzIdLnRva3VseS'
    '5jb21tb24udjEuVXNlclN1bW1hcnlSCXdpdGhVc2VycxIYCgdzdW1tYXJ5GAggASgJUgdzdW1t'
    'YXJ5EhIKBHBhdGgYCSABKAlSBHBhdGgSGwoJaW1hZ2VfdXJsGAogASgJUghpbWFnZVVybBI0Cg'
    'hsb2NhdGlvbhgLIAEoCzIYLnRva3VseS5jb21tb24udjEuTGF0TG5nUghsb2NhdGlvbhIbCglk'
    'YXRhX2pzb24YDCABKAlSCGRhdGFKc29uEjsKC29jY3VycmVkX2F0GA0gASgLMhouZ29vZ2xlLn'
    'Byb3RvYnVmLlRpbWVzdGFtcFIKb2NjdXJyZWRBdBIsChJoaWRkZW5fZnJvbV9vdGhlcnMYDiAB'
    'KAhSEGhpZGRlbkZyb21PdGhlcnM=');

@$core.Deprecated('Use activityCardDescriptor instead')
const ActivityCard$json = {
  '1': 'ActivityCard',
  '2': [
    {
      '1': 'type',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.feed.v1.ActivityCardType',
      '10': 'type'
    },
    {
      '1': 'activity',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.Activity',
      '10': 'activity'
    },
    {'1': 'count', '3': 3, '4': 1, '5': 5, '10': 'count'},
    {
      '1': 'more',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.Activity',
      '10': 'more'
    },
  ],
};

/// Descriptor for `ActivityCard`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List activityCardDescriptor = $convert.base64Decode(
    'CgxBY3Rpdml0eUNhcmQSNAoEdHlwZRgBIAEoDjIgLnRva3VseS5mZWVkLnYxLkFjdGl2aXR5Q2'
    'FyZFR5cGVSBHR5cGUSNAoIYWN0aXZpdHkYAiABKAsyGC50b2t1bHkuZmVlZC52MS5BY3Rpdml0'
    'eVIIYWN0aXZpdHkSFAoFY291bnQYAyABKAVSBWNvdW50EiwKBG1vcmUYBCADKAsyGC50b2t1bH'
    'kuZmVlZC52MS5BY3Rpdml0eVIEbW9yZQ==');

@$core.Deprecated('Use listMyActivityRequestDescriptor instead')
const ListMyActivityRequest$json = {
  '1': 'ListMyActivityRequest',
  '2': [
    {'1': 'kind_prefix', '3': 1, '4': 1, '5': 9, '10': 'kindPrefix'},
    {
      '1': 'from',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'from'
    },
    {
      '1': 'to',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'to'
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

/// Descriptor for `ListMyActivityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyActivityRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0TXlBY3Rpdml0eVJlcXVlc3QSHwoLa2luZF9wcmVmaXgYASABKAlSCmtpbmRQcmVmaX'
    'gSLgoEZnJvbRgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBGZyb20SKgoCdG8Y'
    'AyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgJ0bxIxCgRwYWdlGAQgASgLMh0udG'
    '9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listMyActivityResponseDescriptor instead')
const ListMyActivityResponse$json = {
  '1': 'ListMyActivityResponse',
  '2': [
    {
      '1': 'activities',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.Activity',
      '10': 'activities'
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

/// Descriptor for `ListMyActivityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyActivityResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0TXlBY3Rpdml0eVJlc3BvbnNlEjgKCmFjdGl2aXRpZXMYASADKAsyGC50b2t1bHkuZm'
    'VlZC52MS5BY3Rpdml0eVIKYWN0aXZpdGllcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use deleteActivityRequestDescriptor instead')
const DeleteActivityRequest$json = {
  '1': 'DeleteActivityRequest',
  '2': [
    {'1': 'activity_id', '3': 1, '4': 1, '5': 9, '10': 'activityId'},
  ],
};

/// Descriptor for `DeleteActivityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteActivityRequestDescriptor = $convert.base64Decode(
    'ChVEZWxldGVBY3Rpdml0eVJlcXVlc3QSHwoLYWN0aXZpdHlfaWQYASABKAlSCmFjdGl2aXR5SW'
    'Q=');

@$core.Deprecated('Use deleteActivityResponseDescriptor instead')
const DeleteActivityResponse$json = {
  '1': 'DeleteActivityResponse',
};

/// Descriptor for `DeleteActivityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteActivityResponseDescriptor =
    $convert.base64Decode('ChZEZWxldGVBY3Rpdml0eVJlc3BvbnNl');

@$core.Deprecated('Use clearActivityRequestDescriptor instead')
const ClearActivityRequest$json = {
  '1': 'ClearActivityRequest',
  '2': [
    {
      '1': 'from',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'from'
    },
    {
      '1': 'to',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'to'
    },
    {'1': 'kind_prefix', '3': 3, '4': 1, '5': 9, '10': 'kindPrefix'},
    {'1': 'everything', '3': 4, '4': 1, '5': 8, '10': 'everything'},
  ],
};

/// Descriptor for `ClearActivityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearActivityRequestDescriptor = $convert.base64Decode(
    'ChRDbGVhckFjdGl2aXR5UmVxdWVzdBIuCgRmcm9tGAEgASgLMhouZ29vZ2xlLnByb3RvYnVmLl'
    'RpbWVzdGFtcFIEZnJvbRIqCgJ0bxgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBS'
    'AnRvEh8KC2tpbmRfcHJlZml4GAMgASgJUgpraW5kUHJlZml4Eh4KCmV2ZXJ5dGhpbmcYBCABKA'
    'hSCmV2ZXJ5dGhpbmc=');

@$core.Deprecated('Use clearActivityResponseDescriptor instead')
const ClearActivityResponse$json = {
  '1': 'ClearActivityResponse',
  '2': [
    {'1': 'deleted_count', '3': 1, '4': 1, '5': 5, '10': 'deletedCount'},
  ],
};

/// Descriptor for `ClearActivityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearActivityResponseDescriptor = $convert.base64Decode(
    'ChVDbGVhckFjdGl2aXR5UmVzcG9uc2USIwoNZGVsZXRlZF9jb3VudBgBIAEoBVIMZGVsZXRlZE'
    'NvdW50');

@$core.Deprecated('Use listUserActivityRequestDescriptor instead')
const ListUserActivityRequest$json = {
  '1': 'ListUserActivityRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'kind_prefix', '3': 2, '4': 1, '5': 9, '10': 'kindPrefix'},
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

/// Descriptor for `ListUserActivityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserActivityRequestDescriptor = $convert.base64Decode(
    'ChdMaXN0VXNlckFjdGl2aXR5UmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSHwoLa2'
    'luZF9wcmVmaXgYAiABKAlSCmtpbmRQcmVmaXgSMQoEcGFnZRgDIAEoCzIdLnRva3VseS5jb21t'
    'b24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listUserActivityResponseDescriptor instead')
const ListUserActivityResponse$json = {
  '1': 'ListUserActivityResponse',
  '2': [
    {
      '1': 'activities',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.Activity',
      '10': 'activities'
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

/// Descriptor for `ListUserActivityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserActivityResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0VXNlckFjdGl2aXR5UmVzcG9uc2USOAoKYWN0aXZpdGllcxgBIAMoCzIYLnRva3VseS'
    '5mZWVkLnYxLkFjdGl2aXR5UgphY3Rpdml0aWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29t'
    'bW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use listFriendsActivityRequestDescriptor instead')
const ListFriendsActivityRequest$json = {
  '1': 'ListFriendsActivityRequest',
  '2': [
    {'1': 'kind_prefix', '3': 1, '4': 1, '5': 9, '10': 'kindPrefix'},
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

/// Descriptor for `ListFriendsActivityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendsActivityRequestDescriptor =
    $convert.base64Decode(
        'ChpMaXN0RnJpZW5kc0FjdGl2aXR5UmVxdWVzdBIfCgtraW5kX3ByZWZpeBgBIAEoCVIKa2luZF'
        'ByZWZpeBIxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFn'
        'ZQ==');

@$core.Deprecated('Use listFriendsActivityResponseDescriptor instead')
const ListFriendsActivityResponse$json = {
  '1': 'ListFriendsActivityResponse',
  '2': [
    {
      '1': 'cards',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.ActivityCard',
      '10': 'cards'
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

/// Descriptor for `ListFriendsActivityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendsActivityResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0RnJpZW5kc0FjdGl2aXR5UmVzcG9uc2USMgoFY2FyZHMYASADKAsyHC50b2t1bHkuZm'
        'VlZC52MS5BY3Rpdml0eUNhcmRSBWNhcmRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9u'
        'LnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use activityKindPreferenceDescriptor instead')
const ActivityKindPreference$json = {
  '1': 'ActivityKindPreference',
  '2': [
    {'1': 'kind', '3': 1, '4': 1, '5': 9, '10': 'kind'},
    {'1': 'label', '3': 2, '4': 1, '5': 9, '10': 'label'},
    {'1': 'visible_to_others', '3': 3, '4': 1, '5': 8, '10': 'visibleToOthers'},
    {'1': 'entry_count', '3': 4, '4': 1, '5': 5, '10': 'entryCount'},
  ],
};

/// Descriptor for `ActivityKindPreference`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List activityKindPreferenceDescriptor = $convert.base64Decode(
    'ChZBY3Rpdml0eUtpbmRQcmVmZXJlbmNlEhIKBGtpbmQYASABKAlSBGtpbmQSFAoFbGFiZWwYAi'
    'ABKAlSBWxhYmVsEioKEXZpc2libGVfdG9fb3RoZXJzGAMgASgIUg92aXNpYmxlVG9PdGhlcnMS'
    'HwoLZW50cnlfY291bnQYBCABKAVSCmVudHJ5Q291bnQ=');

@$core.Deprecated('Use getActivityPreferencesRequestDescriptor instead')
const GetActivityPreferencesRequest$json = {
  '1': 'GetActivityPreferencesRequest',
};

/// Descriptor for `GetActivityPreferencesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getActivityPreferencesRequestDescriptor =
    $convert.base64Decode('Ch1HZXRBY3Rpdml0eVByZWZlcmVuY2VzUmVxdWVzdA==');

@$core.Deprecated('Use getActivityPreferencesResponseDescriptor instead')
const GetActivityPreferencesResponse$json = {
  '1': 'GetActivityPreferencesResponse',
  '2': [
    {
      '1': 'kinds',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.ActivityKindPreference',
      '10': 'kinds'
    },
  ],
};

/// Descriptor for `GetActivityPreferencesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getActivityPreferencesResponseDescriptor =
    $convert.base64Decode(
        'Ch5HZXRBY3Rpdml0eVByZWZlcmVuY2VzUmVzcG9uc2USPAoFa2luZHMYASADKAsyJi50b2t1bH'
        'kuZmVlZC52MS5BY3Rpdml0eUtpbmRQcmVmZXJlbmNlUgVraW5kcw==');

@$core.Deprecated('Use setActivityKindVisibilityRequestDescriptor instead')
const SetActivityKindVisibilityRequest$json = {
  '1': 'SetActivityKindVisibilityRequest',
  '2': [
    {'1': 'kind', '3': 1, '4': 1, '5': 9, '10': 'kind'},
    {'1': 'visible_to_others', '3': 2, '4': 1, '5': 8, '10': 'visibleToOthers'},
  ],
};

/// Descriptor for `SetActivityKindVisibilityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setActivityKindVisibilityRequestDescriptor =
    $convert.base64Decode(
        'CiBTZXRBY3Rpdml0eUtpbmRWaXNpYmlsaXR5UmVxdWVzdBISCgRraW5kGAEgASgJUgRraW5kEi'
        'oKEXZpc2libGVfdG9fb3RoZXJzGAIgASgIUg92aXNpYmxlVG9PdGhlcnM=');

@$core.Deprecated('Use setActivityKindVisibilityResponseDescriptor instead')
const SetActivityKindVisibilityResponse$json = {
  '1': 'SetActivityKindVisibilityResponse',
  '2': [
    {
      '1': 'kinds',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.ActivityKindPreference',
      '10': 'kinds'
    },
  ],
};

/// Descriptor for `SetActivityKindVisibilityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setActivityKindVisibilityResponseDescriptor =
    $convert.base64Decode(
        'CiFTZXRBY3Rpdml0eUtpbmRWaXNpYmlsaXR5UmVzcG9uc2USPAoFa2luZHMYASADKAsyJi50b2'
        't1bHkuZmVlZC52MS5BY3Rpdml0eUtpbmRQcmVmZXJlbmNlUgVraW5kcw==');

@$core.Deprecated('Use mapStoryItemDescriptor instead')
const MapStoryItem$json = {
  '1': 'MapStoryItem',
  '2': [
    {
      '1': 'activity',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.Activity',
      '10': 'activity'
    },
    {'1': 'seen', '3': 2, '4': 1, '5': 8, '10': 'seen'},
  ],
};

/// Descriptor for `MapStoryItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mapStoryItemDescriptor = $convert.base64Decode(
    'CgxNYXBTdG9yeUl0ZW0SNAoIYWN0aXZpdHkYASABKAsyGC50b2t1bHkuZmVlZC52MS5BY3Rpdm'
    'l0eVIIYWN0aXZpdHkSEgoEc2VlbhgCIAEoCFIEc2Vlbg==');

@$core.Deprecated('Use mapStoryReelDescriptor instead')
const MapStoryReel$json = {
  '1': 'MapStoryReel',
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
      '1': 'items',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.MapStoryItem',
      '10': 'items'
    },
    {'1': 'unseen_count', '3': 3, '4': 1, '5': 5, '10': 'unseenCount'},
    {
      '1': 'latest_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'latestAt'
    },
    {
      '1': 'latest_location',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'latestLocation'
    },
  ],
};

/// Descriptor for `MapStoryReel`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mapStoryReelDescriptor = $convert.base64Decode(
    'CgxNYXBTdG9yeVJlZWwSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW'
    '1hcnlSBHVzZXISMgoFaXRlbXMYAiADKAsyHC50b2t1bHkuZmVlZC52MS5NYXBTdG9yeUl0ZW1S'
    'BWl0ZW1zEiEKDHVuc2Vlbl9jb3VudBgDIAEoBVILdW5zZWVuQ291bnQSNwoJbGF0ZXN0X2F0GA'
    'QgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIbGF0ZXN0QXQSQQoPbGF0ZXN0X2xv'
    'Y2F0aW9uGAUgASgLMhgudG9rdWx5LmNvbW1vbi52MS5MYXRMbmdSDmxhdGVzdExvY2F0aW9u');

@$core.Deprecated('Use listMapStoriesRequestDescriptor instead')
const ListMapStoriesRequest$json = {
  '1': 'ListMapStoriesRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ListMapStoriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMapStoriesRequestDescriptor =
    $convert.base64Decode(
        'ChVMaXN0TWFwU3Rvcmllc1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklk');

@$core.Deprecated('Use listMapStoriesResponseDescriptor instead')
const ListMapStoriesResponse$json = {
  '1': 'ListMapStoriesResponse',
  '2': [
    {
      '1': 'reels',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.MapStoryReel',
      '10': 'reels'
    },
    {
      '1': 'my_reel',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.MapStoryReel',
      '10': 'myReel'
    },
    {'1': 'window_hours', '3': 3, '4': 1, '5': 5, '10': 'windowHours'},
  ],
};

/// Descriptor for `ListMapStoriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMapStoriesResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0TWFwU3Rvcmllc1Jlc3BvbnNlEjIKBXJlZWxzGAEgAygLMhwudG9rdWx5LmZlZWQudj'
    'EuTWFwU3RvcnlSZWVsUgVyZWVscxI1CgdteV9yZWVsGAIgASgLMhwudG9rdWx5LmZlZWQudjEu'
    'TWFwU3RvcnlSZWVsUgZteVJlZWwSIQoMd2luZG93X2hvdXJzGAMgASgFUgt3aW5kb3dIb3Vycw'
    '==');

@$core.Deprecated('Use mapStoryTrayEntryDescriptor instead')
const MapStoryTrayEntry$json = {
  '1': 'MapStoryTrayEntry',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'item_count', '3': 2, '4': 1, '5': 5, '10': 'itemCount'},
    {'1': 'unseen_count', '3': 3, '4': 1, '5': 5, '10': 'unseenCount'},
    {
      '1': 'latest_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'latestAt'
    },
    {
      '1': 'latest_location',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'latestLocation'
    },
    {'1': 'preview_image_url', '3': 6, '4': 1, '5': 9, '10': 'previewImageUrl'},
  ],
};

/// Descriptor for `MapStoryTrayEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mapStoryTrayEntryDescriptor = $convert.base64Decode(
    'ChFNYXBTdG9yeVRyYXlFbnRyeRIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2'
    'VyU3VtbWFyeVIEdXNlchIdCgppdGVtX2NvdW50GAIgASgFUglpdGVtQ291bnQSIQoMdW5zZWVu'
    'X2NvdW50GAMgASgFUgt1bnNlZW5Db3VudBI3CglsYXRlc3RfYXQYBCABKAsyGi5nb29nbGUucH'
    'JvdG9idWYuVGltZXN0YW1wUghsYXRlc3RBdBJBCg9sYXRlc3RfbG9jYXRpb24YBSABKAsyGC50'
    'b2t1bHkuY29tbW9uLnYxLkxhdExuZ1IObGF0ZXN0TG9jYXRpb24SKgoRcHJldmlld19pbWFnZV'
    '91cmwYBiABKAlSD3ByZXZpZXdJbWFnZVVybA==');

@$core.Deprecated('Use getMapStoryTrayRequestDescriptor instead')
const GetMapStoryTrayRequest$json = {
  '1': 'GetMapStoryTrayRequest',
};

/// Descriptor for `GetMapStoryTrayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMapStoryTrayRequestDescriptor =
    $convert.base64Decode('ChZHZXRNYXBTdG9yeVRyYXlSZXF1ZXN0');

@$core.Deprecated('Use getMapStoryTrayResponseDescriptor instead')
const GetMapStoryTrayResponse$json = {
  '1': 'GetMapStoryTrayResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.MapStoryTrayEntry',
      '10': 'entries'
    },
    {'1': 'unseen_reel_count', '3': 2, '4': 1, '5': 5, '10': 'unseenReelCount'},
  ],
};

/// Descriptor for `GetMapStoryTrayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMapStoryTrayResponseDescriptor = $convert.base64Decode(
    'ChdHZXRNYXBTdG9yeVRyYXlSZXNwb25zZRI7CgdlbnRyaWVzGAEgAygLMiEudG9rdWx5LmZlZW'
    'QudjEuTWFwU3RvcnlUcmF5RW50cnlSB2VudHJpZXMSKgoRdW5zZWVuX3JlZWxfY291bnQYAiAB'
    'KAVSD3Vuc2VlblJlZWxDb3VudA==');

@$core.Deprecated('Use markMapStorySeenRequestDescriptor instead')
const MarkMapStorySeenRequest$json = {
  '1': 'MarkMapStorySeenRequest',
  '2': [
    {'1': 'activity_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'activityIds'},
  ],
};

/// Descriptor for `MarkMapStorySeenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markMapStorySeenRequestDescriptor = $convert.base64Decode(
    'ChdNYXJrTWFwU3RvcnlTZWVuUmVxdWVzdBJkCgxhY3Rpdml0eV9pZHMYASADKAlCQbpICJIBBQ'
    'gBEMgBgrUYDElEU19SRVFVSVJFRIq1GCIKEnJlcGVhdGVkLm1heF9pdGVtcxIMVE9PX01BTllf'
    'SURTUgthY3Rpdml0eUlkcw==');

@$core.Deprecated('Use markMapStorySeenResponseDescriptor instead')
const MarkMapStorySeenResponse$json = {
  '1': 'MarkMapStorySeenResponse',
  '2': [
    {'1': 'marked_count', '3': 1, '4': 1, '5': 5, '10': 'markedCount'},
  ],
};

/// Descriptor for `MarkMapStorySeenResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markMapStorySeenResponseDescriptor =
    $convert.base64Decode(
        'ChhNYXJrTWFwU3RvcnlTZWVuUmVzcG9uc2USIQoMbWFya2VkX2NvdW50GAEgASgFUgttYXJrZW'
        'RDb3VudA==');

@$core.Deprecated('Use listHomeFeedRequestDescriptor instead')
const ListHomeFeedRequest$json = {
  '1': 'ListHomeFeedRequest',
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

/// Descriptor for `ListHomeFeedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHomeFeedRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0SG9tZUZlZWRSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLl'
    'BhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listHomeFeedResponseDescriptor instead')
const ListHomeFeedResponse$json = {
  '1': 'ListHomeFeedResponse',
  '2': [
    {
      '1': 'cards',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.ActivityCard',
      '10': 'cards'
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

/// Descriptor for `ListHomeFeedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHomeFeedResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0SG9tZUZlZWRSZXNwb25zZRIyCgVjYXJkcxgBIAMoCzIcLnRva3VseS5mZWVkLnYxLk'
    'FjdGl2aXR5Q2FyZFIFY2FyZHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFn'
    'ZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use newsSourceDescriptor instead')
const NewsSource$json = {
  '1': 'NewsSource',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'site_url', '3': 3, '4': 1, '5': 9, '10': 'siteUrl'},
    {'1': 'favicon_url', '3': 4, '4': 1, '5': 9, '10': 'faviconUrl'},
    {'1': 'language', '3': 5, '4': 1, '5': 9, '10': 'language'},
  ],
};

/// Descriptor for `NewsSource`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List newsSourceDescriptor = $convert.base64Decode(
    'CgpOZXdzU291cmNlEg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEhkKCHNpdG'
    'VfdXJsGAMgASgJUgdzaXRlVXJsEh8KC2Zhdmljb25fdXJsGAQgASgJUgpmYXZpY29uVXJsEhoK'
    'CGxhbmd1YWdlGAUgASgJUghsYW5ndWFnZQ==');

@$core.Deprecated('Use newsArticleDescriptor instead')
const NewsArticle$json = {
  '1': 'NewsArticle',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'url', '3': 3, '4': 1, '5': 9, '10': 'url'},
    {'1': 'summary', '3': 4, '4': 1, '5': 9, '10': 'summary'},
    {'1': 'image_url', '3': 5, '4': 1, '5': 9, '10': 'imageUrl'},
    {
      '1': 'source',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsSource',
      '10': 'source'
    },
    {'1': 'tags', '3': 7, '4': 3, '5': 9, '10': 'tags'},
    {
      '1': 'published_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishedAt'
    },
    {'1': 'random_pick', '3': 9, '4': 1, '5': 8, '10': 'randomPick'},
    {'1': 'clicked', '3': 10, '4': 1, '5': 8, '10': 'clicked'},
    {
      '1': 'feedback',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.feed.v1.NewsFeedback',
      '10': 'feedback'
    },
    {'1': 'path', '3': 12, '4': 1, '5': 9, '10': 'path'},
    {'1': 'click_count', '3': 13, '4': 1, '5': 3, '10': 'clickCount'},
    {'1': 'like_count', '3': 14, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'comment_count', '3': 15, '4': 1, '5': 3, '10': 'commentCount'},
  ],
};

/// Descriptor for `NewsArticle`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List newsArticleDescriptor = $convert.base64Decode(
    'CgtOZXdzQXJ0aWNsZRIOCgJpZBgBIAEoCVICaWQSFAoFdGl0bGUYAiABKAlSBXRpdGxlEhAKA3'
    'VybBgDIAEoCVIDdXJsEhgKB3N1bW1hcnkYBCABKAlSB3N1bW1hcnkSGwoJaW1hZ2VfdXJsGAUg'
    'ASgJUghpbWFnZVVybBIyCgZzb3VyY2UYBiABKAsyGi50b2t1bHkuZmVlZC52MS5OZXdzU291cm'
    'NlUgZzb3VyY2USEgoEdGFncxgHIAMoCVIEdGFncxI9CgxwdWJsaXNoZWRfYXQYCCABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUgtwdWJsaXNoZWRBdBIfCgtyYW5kb21fcGljaxgJIA'
    'EoCFIKcmFuZG9tUGljaxIYCgdjbGlja2VkGAogASgIUgdjbGlja2VkEjgKCGZlZWRiYWNrGAsg'
    'ASgOMhwudG9rdWx5LmZlZWQudjEuTmV3c0ZlZWRiYWNrUghmZWVkYmFjaxISCgRwYXRoGAwgAS'
    'gJUgRwYXRoEh8KC2NsaWNrX2NvdW50GA0gASgDUgpjbGlja0NvdW50Eh0KCmxpa2VfY291bnQY'
    'DiABKANSCWxpa2VDb3VudBIjCg1jb21tZW50X2NvdW50GA8gASgDUgxjb21tZW50Q291bnQ=');

@$core.Deprecated('Use listNewsRequestDescriptor instead')
const ListNewsRequest$json = {
  '1': 'ListNewsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {
      '1': 'order',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.feed.v1.NewsOrder',
      '10': 'order'
    },
    {'1': 'tag', '3': 3, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'source_id', '3': 4, '4': 1, '5': 9, '10': 'sourceId'},
    {'1': 'language', '3': 5, '4': 1, '5': 9, '10': 'language'},
  ],
};

/// Descriptor for `ListNewsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNewsRequestDescriptor = $convert.base64Decode(
    'Cg9MaXN0TmV3c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZV'
    'JlcXVlc3RSBHBhZ2USLwoFb3JkZXIYAiABKA4yGS50b2t1bHkuZmVlZC52MS5OZXdzT3JkZXJS'
    'BW9yZGVyEhAKA3RhZxgDIAEoCVIDdGFnEhsKCXNvdXJjZV9pZBgEIAEoCVIIc291cmNlSWQSGg'
    'oIbGFuZ3VhZ2UYBSABKAlSCGxhbmd1YWdl');

@$core.Deprecated('Use listNewsResponseDescriptor instead')
const ListNewsResponse$json = {
  '1': 'ListNewsResponse',
  '2': [
    {
      '1': 'articles',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsArticle',
      '10': 'articles'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'recommended', '3': 3, '4': 1, '5': 8, '10': 'recommended'},
  ],
};

/// Descriptor for `ListNewsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNewsResponseDescriptor = $convert.base64Decode(
    'ChBMaXN0TmV3c1Jlc3BvbnNlEjcKCGFydGljbGVzGAEgAygLMhsudG9rdWx5LmZlZWQudjEuTm'
    'V3c0FydGljbGVSCGFydGljbGVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBh'
    'Z2VJbmZvUgRwYWdlEiAKC3JlY29tbWVuZGVkGAMgASgIUgtyZWNvbW1lbmRlZA==');

@$core.Deprecated('Use getNewsArticleRequestDescriptor instead')
const GetNewsArticleRequest$json = {
  '1': 'GetNewsArticleRequest',
  '2': [
    {'1': 'article_id', '3': 1, '4': 1, '5': 9, '10': 'articleId'},
  ],
};

/// Descriptor for `GetNewsArticleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNewsArticleRequestDescriptor = $convert.base64Decode(
    'ChVHZXROZXdzQXJ0aWNsZVJlcXVlc3QSHQoKYXJ0aWNsZV9pZBgBIAEoCVIJYXJ0aWNsZUlk');

@$core.Deprecated('Use getNewsArticleResponseDescriptor instead')
const GetNewsArticleResponse$json = {
  '1': 'GetNewsArticleResponse',
  '2': [
    {
      '1': 'article',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsArticle',
      '10': 'article'
    },
  ],
};

/// Descriptor for `GetNewsArticleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNewsArticleResponseDescriptor =
    $convert.base64Decode(
        'ChZHZXROZXdzQXJ0aWNsZVJlc3BvbnNlEjUKB2FydGljbGUYASABKAsyGy50b2t1bHkuZmVlZC'
        '52MS5OZXdzQXJ0aWNsZVIHYXJ0aWNsZQ==');

@$core.Deprecated('Use recordNewsClickRequestDescriptor instead')
const RecordNewsClickRequest$json = {
  '1': 'RecordNewsClickRequest',
  '2': [
    {'1': 'article_id', '3': 1, '4': 1, '5': 9, '10': 'articleId'},
  ],
};

/// Descriptor for `RecordNewsClickRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordNewsClickRequestDescriptor =
    $convert.base64Decode(
        'ChZSZWNvcmROZXdzQ2xpY2tSZXF1ZXN0Eh0KCmFydGljbGVfaWQYASABKAlSCWFydGljbGVJZA'
        '==');

@$core.Deprecated('Use recordNewsClickResponseDescriptor instead')
const RecordNewsClickResponse$json = {
  '1': 'RecordNewsClickResponse',
};

/// Descriptor for `RecordNewsClickResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordNewsClickResponseDescriptor =
    $convert.base64Decode('ChdSZWNvcmROZXdzQ2xpY2tSZXNwb25zZQ==');

@$core.Deprecated('Use sendNewsFeedbackRequestDescriptor instead')
const SendNewsFeedbackRequest$json = {
  '1': 'SendNewsFeedbackRequest',
  '2': [
    {'1': 'article_id', '3': 1, '4': 1, '5': 9, '10': 'articleId'},
    {
      '1': 'feedback',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.feed.v1.NewsFeedback',
      '10': 'feedback'
    },
  ],
};

/// Descriptor for `SendNewsFeedbackRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendNewsFeedbackRequestDescriptor = $convert.base64Decode(
    'ChdTZW5kTmV3c0ZlZWRiYWNrUmVxdWVzdBIdCgphcnRpY2xlX2lkGAEgASgJUglhcnRpY2xlSW'
    'QSOAoIZmVlZGJhY2sYAiABKA4yHC50b2t1bHkuZmVlZC52MS5OZXdzRmVlZGJhY2tSCGZlZWRi'
    'YWNr');

@$core.Deprecated('Use sendNewsFeedbackResponseDescriptor instead')
const SendNewsFeedbackResponse$json = {
  '1': 'SendNewsFeedbackResponse',
};

/// Descriptor for `SendNewsFeedbackResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendNewsFeedbackResponseDescriptor =
    $convert.base64Decode('ChhTZW5kTmV3c0ZlZWRiYWNrUmVzcG9uc2U=');

@$core.Deprecated('Use newsInterestDescriptor instead')
const NewsInterest$json = {
  '1': 'NewsInterest',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'score', '3': 2, '4': 1, '5': 1, '10': 'score'},
  ],
};

/// Descriptor for `NewsInterest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List newsInterestDescriptor = $convert.base64Decode(
    'CgxOZXdzSW50ZXJlc3QSEAoDdGFnGAEgASgJUgN0YWcSFAoFc2NvcmUYAiABKAFSBXNjb3Jl');

@$core.Deprecated('Use newsTagCountDescriptor instead')
const NewsTagCount$json = {
  '1': 'NewsTagCount',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'article_count', '3': 2, '4': 1, '5': 5, '10': 'articleCount'},
  ],
};

/// Descriptor for `NewsTagCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List newsTagCountDescriptor = $convert.base64Decode(
    'CgxOZXdzVGFnQ291bnQSEAoDdGFnGAEgASgJUgN0YWcSIwoNYXJ0aWNsZV9jb3VudBgCIAEoBV'
    'IMYXJ0aWNsZUNvdW50');

@$core.Deprecated('Use listNewsTagsRequestDescriptor instead')
const ListNewsTagsRequest$json = {
  '1': 'ListNewsTagsRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListNewsTagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNewsTagsRequestDescriptor =
    $convert.base64Decode(
        'ChNMaXN0TmV3c1RhZ3NSZXF1ZXN0EhQKBWxpbWl0GAEgASgFUgVsaW1pdA==');

@$core.Deprecated('Use listNewsTagsResponseDescriptor instead')
const ListNewsTagsResponse$json = {
  '1': 'ListNewsTagsResponse',
  '2': [
    {
      '1': 'interests',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsInterest',
      '10': 'interests'
    },
    {
      '1': 'avoided',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsInterest',
      '10': 'avoided'
    },
    {
      '1': 'popular',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsTagCount',
      '10': 'popular'
    },
  ],
};

/// Descriptor for `ListNewsTagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNewsTagsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0TmV3c1RhZ3NSZXNwb25zZRI6CglpbnRlcmVzdHMYASADKAsyHC50b2t1bHkuZmVlZC'
    '52MS5OZXdzSW50ZXJlc3RSCWludGVyZXN0cxI2Cgdhdm9pZGVkGAIgAygLMhwudG9rdWx5LmZl'
    'ZWQudjEuTmV3c0ludGVyZXN0Ugdhdm9pZGVkEjYKB3BvcHVsYXIYAyADKAsyHC50b2t1bHkuZm'
    'VlZC52MS5OZXdzVGFnQ291bnRSB3BvcHVsYXI=');

@$core.Deprecated('Use resetNewsInterestsRequestDescriptor instead')
const ResetNewsInterestsRequest$json = {
  '1': 'ResetNewsInterestsRequest',
  '2': [
    {'1': 'clear_history', '3': 1, '4': 1, '5': 8, '10': 'clearHistory'},
  ],
};

/// Descriptor for `ResetNewsInterestsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resetNewsInterestsRequestDescriptor =
    $convert.base64Decode(
        'ChlSZXNldE5ld3NJbnRlcmVzdHNSZXF1ZXN0EiMKDWNsZWFyX2hpc3RvcnkYASABKAhSDGNsZW'
        'FySGlzdG9yeQ==');

@$core.Deprecated('Use resetNewsInterestsResponseDescriptor instead')
const ResetNewsInterestsResponse$json = {
  '1': 'ResetNewsInterestsResponse',
};

/// Descriptor for `ResetNewsInterestsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resetNewsInterestsResponseDescriptor =
    $convert.base64Decode('ChpSZXNldE5ld3NJbnRlcmVzdHNSZXNwb25zZQ==');

@$core.Deprecated('Use listNewsSourcesRequestDescriptor instead')
const ListNewsSourcesRequest$json = {
  '1': 'ListNewsSourcesRequest',
};

/// Descriptor for `ListNewsSourcesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNewsSourcesRequestDescriptor =
    $convert.base64Decode('ChZMaXN0TmV3c1NvdXJjZXNSZXF1ZXN0');

@$core.Deprecated('Use listNewsSourcesResponseDescriptor instead')
const ListNewsSourcesResponse$json = {
  '1': 'ListNewsSourcesResponse',
  '2': [
    {
      '1': 'sources',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsSource',
      '10': 'sources'
    },
  ],
};

/// Descriptor for `ListNewsSourcesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNewsSourcesResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0TmV3c1NvdXJjZXNSZXNwb25zZRI0Cgdzb3VyY2VzGAEgAygLMhoudG9rdWx5LmZlZW'
        'QudjEuTmV3c1NvdXJjZVIHc291cmNlcw==');

@$core.Deprecated('Use newsTrainingConsentDescriptor instead')
const NewsTrainingConsent$json = {
  '1': 'NewsTrainingConsent',
  '2': [
    {'1': 'enabled', '3': 1, '4': 1, '5': 8, '10': 'enabled'},
    {'1': 'available', '3': 2, '4': 1, '5': 8, '10': 'available'},
  ],
};

/// Descriptor for `NewsTrainingConsent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List newsTrainingConsentDescriptor = $convert.base64Decode(
    'ChNOZXdzVHJhaW5pbmdDb25zZW50EhgKB2VuYWJsZWQYASABKAhSB2VuYWJsZWQSHAoJYXZhaW'
    'xhYmxlGAIgASgIUglhdmFpbGFibGU=');

@$core.Deprecated('Use getNewsTrainingConsentRequestDescriptor instead')
const GetNewsTrainingConsentRequest$json = {
  '1': 'GetNewsTrainingConsentRequest',
};

/// Descriptor for `GetNewsTrainingConsentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNewsTrainingConsentRequestDescriptor =
    $convert.base64Decode('Ch1HZXROZXdzVHJhaW5pbmdDb25zZW50UmVxdWVzdA==');

@$core.Deprecated('Use getNewsTrainingConsentResponseDescriptor instead')
const GetNewsTrainingConsentResponse$json = {
  '1': 'GetNewsTrainingConsentResponse',
  '2': [
    {
      '1': 'consent',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsTrainingConsent',
      '10': 'consent'
    },
  ],
};

/// Descriptor for `GetNewsTrainingConsentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNewsTrainingConsentResponseDescriptor =
    $convert.base64Decode(
        'Ch5HZXROZXdzVHJhaW5pbmdDb25zZW50UmVzcG9uc2USPQoHY29uc2VudBgBIAEoCzIjLnRva3'
        'VseS5mZWVkLnYxLk5ld3NUcmFpbmluZ0NvbnNlbnRSB2NvbnNlbnQ=');

@$core.Deprecated('Use setNewsTrainingConsentRequestDescriptor instead')
const SetNewsTrainingConsentRequest$json = {
  '1': 'SetNewsTrainingConsentRequest',
  '2': [
    {
      '1': 'enabled',
      '3': 1,
      '4': 1,
      '5': 8,
      '8': {},
      '9': 0,
      '10': 'enabled',
      '17': true
    },
  ],
  '8': [
    {'1': '_enabled'},
  ],
};

/// Descriptor for `SetNewsTrainingConsentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setNewsTrainingConsentRequestDescriptor =
    $convert.base64Decode(
        'Ch1TZXROZXdzVHJhaW5pbmdDb25zZW50UmVxdWVzdBJGCgdlbmFibGVkGAEgASgIQie6SAPIAQ'
        'GCtRgdTkVXU19UUkFJTklOR19DSE9JQ0VfUkVRVUlSRURIAFIHZW5hYmxlZIgBAUIKCghfZW5h'
        'YmxlZA==');

@$core.Deprecated('Use setNewsTrainingConsentResponseDescriptor instead')
const SetNewsTrainingConsentResponse$json = {
  '1': 'SetNewsTrainingConsentResponse',
  '2': [
    {
      '1': 'consent',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsTrainingConsent',
      '10': 'consent'
    },
  ],
};

/// Descriptor for `SetNewsTrainingConsentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setNewsTrainingConsentResponseDescriptor =
    $convert.base64Decode(
        'Ch5TZXROZXdzVHJhaW5pbmdDb25zZW50UmVzcG9uc2USPQoHY29uc2VudBgBIAEoCzIjLnRva3'
        'VseS5mZWVkLnYxLk5ld3NUcmFpbmluZ0NvbnNlbnRSB2NvbnNlbnQ=');

@$core.Deprecated('Use managedNewsSourceDescriptor instead')
const ManagedNewsSource$json = {
  '1': 'ManagedNewsSource',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'feed_url', '3': 3, '4': 1, '5': 9, '10': 'feedUrl'},
    {'1': 'site_url', '3': 4, '4': 1, '5': 9, '10': 'siteUrl'},
    {'1': 'favicon_url', '3': 5, '4': 1, '5': 9, '10': 'faviconUrl'},
    {'1': 'language', '3': 6, '4': 1, '5': 9, '10': 'language'},
    {'1': 'default_tags', '3': 7, '4': 3, '5': 9, '10': 'defaultTags'},
    {'1': 'enabled', '3': 8, '4': 1, '5': 8, '10': 'enabled'},
    {'1': 'from_config', '3': 9, '4': 1, '5': 8, '10': 'fromConfig'},
    {
      '1': 'last_fetched_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastFetchedAt'
    },
    {
      '1': 'last_success_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastSuccessAt'
    },
    {'1': 'last_error', '3': 12, '4': 1, '5': 9, '10': 'lastError'},
    {
      '1': 'consecutive_failures',
      '3': 13,
      '4': 1,
      '5': 5,
      '10': 'consecutiveFailures'
    },
    {
      '1': 'next_fetch_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'nextFetchAt'
    },
    {'1': 'article_count', '3': 15, '4': 1, '5': 5, '10': 'articleCount'},
    {
      '1': 'created_at',
      '3': 16,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {'1': 'configured', '3': 18, '4': 1, '5': 8, '10': 'configured'},
  ],
};

/// Descriptor for `ManagedNewsSource`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List managedNewsSourceDescriptor = $convert.base64Decode(
    'ChFNYW5hZ2VkTmV3c1NvdXJjZRIOCgJpZBgBIAEoCVICaWQSEgoEbmFtZRgCIAEoCVIEbmFtZR'
    'IZCghmZWVkX3VybBgDIAEoCVIHZmVlZFVybBIZCghzaXRlX3VybBgEIAEoCVIHc2l0ZVVybBIf'
    'CgtmYXZpY29uX3VybBgFIAEoCVIKZmF2aWNvblVybBIaCghsYW5ndWFnZRgGIAEoCVIIbGFuZ3'
    'VhZ2USIQoMZGVmYXVsdF90YWdzGAcgAygJUgtkZWZhdWx0VGFncxIYCgdlbmFibGVkGAggASgI'
    'UgdlbmFibGVkEh8KC2Zyb21fY29uZmlnGAkgASgIUgpmcm9tQ29uZmlnEkIKD2xhc3RfZmV0Y2'
    'hlZF9hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSDWxhc3RGZXRjaGVkQXQS'
    'QgoPbGFzdF9zdWNjZXNzX2F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFINbG'
    'FzdFN1Y2Nlc3NBdBIdCgpsYXN0X2Vycm9yGAwgASgJUglsYXN0RXJyb3ISMQoUY29uc2VjdXRp'
    'dmVfZmFpbHVyZXMYDSABKAVSE2NvbnNlY3V0aXZlRmFpbHVyZXMSPgoNbmV4dF9mZXRjaF9hdB'
    'gOIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSC25leHRGZXRjaEF0EiMKDWFydGlj'
    'bGVfY291bnQYDyABKAVSDGFydGljbGVDb3VudBI5CgpjcmVhdGVkX2F0GBAgASgLMhouZ29vZ2'
    'xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjkKCnVwZGF0ZWRfYXQYESABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUgl1cGRhdGVkQXQSHgoKY29uZmlndXJlZBgSIAEoCF'
    'IKY29uZmlndXJlZA==');

@$core.Deprecated('Use listManagedNewsSourcesRequestDescriptor instead')
const ListManagedNewsSourcesRequest$json = {
  '1': 'ListManagedNewsSourcesRequest',
};

/// Descriptor for `ListManagedNewsSourcesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listManagedNewsSourcesRequestDescriptor =
    $convert.base64Decode('Ch1MaXN0TWFuYWdlZE5ld3NTb3VyY2VzUmVxdWVzdA==');

@$core.Deprecated('Use listManagedNewsSourcesResponseDescriptor instead')
const ListManagedNewsSourcesResponse$json = {
  '1': 'ListManagedNewsSourcesResponse',
  '2': [
    {
      '1': 'sources',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.ManagedNewsSource',
      '10': 'sources'
    },
  ],
};

/// Descriptor for `ListManagedNewsSourcesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listManagedNewsSourcesResponseDescriptor =
    $convert.base64Decode(
        'Ch5MaXN0TWFuYWdlZE5ld3NTb3VyY2VzUmVzcG9uc2USOwoHc291cmNlcxgBIAMoCzIhLnRva3'
        'VseS5mZWVkLnYxLk1hbmFnZWROZXdzU291cmNlUgdzb3VyY2Vz');

@$core.Deprecated('Use createNewsSourceRequestDescriptor instead')
const CreateNewsSourceRequest$json = {
  '1': 'CreateNewsSourceRequest',
  '2': [
    {'1': 'feed_url', '3': 1, '4': 1, '5': 9, '10': 'feedUrl'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'site_url', '3': 3, '4': 1, '5': 9, '10': 'siteUrl'},
    {'1': 'language', '3': 4, '4': 1, '5': 9, '10': 'language'},
    {'1': 'default_tags', '3': 5, '4': 3, '5': 9, '10': 'defaultTags'},
    {'1': 'disabled', '3': 6, '4': 1, '5': 8, '10': 'disabled'},
  ],
};

/// Descriptor for `CreateNewsSourceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createNewsSourceRequestDescriptor = $convert.base64Decode(
    'ChdDcmVhdGVOZXdzU291cmNlUmVxdWVzdBIZCghmZWVkX3VybBgBIAEoCVIHZmVlZFVybBISCg'
    'RuYW1lGAIgASgJUgRuYW1lEhkKCHNpdGVfdXJsGAMgASgJUgdzaXRlVXJsEhoKCGxhbmd1YWdl'
    'GAQgASgJUghsYW5ndWFnZRIhCgxkZWZhdWx0X3RhZ3MYBSADKAlSC2RlZmF1bHRUYWdzEhoKCG'
    'Rpc2FibGVkGAYgASgIUghkaXNhYmxlZA==');

@$core.Deprecated('Use createNewsSourceResponseDescriptor instead')
const CreateNewsSourceResponse$json = {
  '1': 'CreateNewsSourceResponse',
  '2': [
    {
      '1': 'source',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.ManagedNewsSource',
      '10': 'source'
    },
  ],
};

/// Descriptor for `CreateNewsSourceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createNewsSourceResponseDescriptor =
    $convert.base64Decode(
        'ChhDcmVhdGVOZXdzU291cmNlUmVzcG9uc2USOQoGc291cmNlGAEgASgLMiEudG9rdWx5LmZlZW'
        'QudjEuTWFuYWdlZE5ld3NTb3VyY2VSBnNvdXJjZQ==');

@$core.Deprecated('Use newsTagListDescriptor instead')
const NewsTagList$json = {
  '1': 'NewsTagList',
  '2': [
    {'1': 'tags', '3': 1, '4': 3, '5': 9, '10': 'tags'},
  ],
};

/// Descriptor for `NewsTagList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List newsTagListDescriptor =
    $convert.base64Decode('CgtOZXdzVGFnTGlzdBISCgR0YWdzGAEgAygJUgR0YWdz');

@$core.Deprecated('Use updateNewsSourceRequestDescriptor instead')
const UpdateNewsSourceRequest$json = {
  '1': 'UpdateNewsSourceRequest',
  '2': [
    {'1': 'source_id', '3': 1, '4': 1, '5': 9, '10': 'sourceId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'feed_url',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'feedUrl',
      '17': true
    },
    {
      '1': 'site_url',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'siteUrl',
      '17': true
    },
    {
      '1': 'language',
      '3': 5,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'language',
      '17': true
    },
    {
      '1': 'default_tags',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.NewsTagList',
      '10': 'defaultTags'
    },
    {
      '1': 'enabled',
      '3': 7,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'enabled',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_feed_url'},
    {'1': '_site_url'},
    {'1': '_language'},
    {'1': '_enabled'},
  ],
};

/// Descriptor for `UpdateNewsSourceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateNewsSourceRequestDescriptor = $convert.base64Decode(
    'ChdVcGRhdGVOZXdzU291cmNlUmVxdWVzdBIbCglzb3VyY2VfaWQYASABKAlSCHNvdXJjZUlkEh'
    'cKBG5hbWUYAiABKAlIAFIEbmFtZYgBARIeCghmZWVkX3VybBgDIAEoCUgBUgdmZWVkVXJsiAEB'
    'Eh4KCHNpdGVfdXJsGAQgASgJSAJSB3NpdGVVcmyIAQESHwoIbGFuZ3VhZ2UYBSABKAlIA1IIbG'
    'FuZ3VhZ2WIAQESPgoMZGVmYXVsdF90YWdzGAYgASgLMhsudG9rdWx5LmZlZWQudjEuTmV3c1Rh'
    'Z0xpc3RSC2RlZmF1bHRUYWdzEh0KB2VuYWJsZWQYByABKAhIBFIHZW5hYmxlZIgBAUIHCgVfbm'
    'FtZUILCglfZmVlZF91cmxCCwoJX3NpdGVfdXJsQgsKCV9sYW5ndWFnZUIKCghfZW5hYmxlZA==');

@$core.Deprecated('Use updateNewsSourceResponseDescriptor instead')
const UpdateNewsSourceResponse$json = {
  '1': 'UpdateNewsSourceResponse',
  '2': [
    {
      '1': 'source',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.ManagedNewsSource',
      '10': 'source'
    },
  ],
};

/// Descriptor for `UpdateNewsSourceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateNewsSourceResponseDescriptor =
    $convert.base64Decode(
        'ChhVcGRhdGVOZXdzU291cmNlUmVzcG9uc2USOQoGc291cmNlGAEgASgLMiEudG9rdWx5LmZlZW'
        'QudjEuTWFuYWdlZE5ld3NTb3VyY2VSBnNvdXJjZQ==');

@$core.Deprecated('Use deleteNewsSourceRequestDescriptor instead')
const DeleteNewsSourceRequest$json = {
  '1': 'DeleteNewsSourceRequest',
  '2': [
    {'1': 'source_id', '3': 1, '4': 1, '5': 9, '10': 'sourceId'},
  ],
};

/// Descriptor for `DeleteNewsSourceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteNewsSourceRequestDescriptor =
    $convert.base64Decode(
        'ChdEZWxldGVOZXdzU291cmNlUmVxdWVzdBIbCglzb3VyY2VfaWQYASABKAlSCHNvdXJjZUlk');

@$core.Deprecated('Use deleteNewsSourceResponseDescriptor instead')
const DeleteNewsSourceResponse$json = {
  '1': 'DeleteNewsSourceResponse',
};

/// Descriptor for `DeleteNewsSourceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteNewsSourceResponseDescriptor =
    $convert.base64Decode('ChhEZWxldGVOZXdzU291cmNlUmVzcG9uc2U=');

@$core.Deprecated('Use refreshNewsSourcesRequestDescriptor instead')
const RefreshNewsSourcesRequest$json = {
  '1': 'RefreshNewsSourcesRequest',
  '2': [
    {'1': 'source_id', '3': 1, '4': 1, '5': 9, '10': 'sourceId'},
  ],
};

/// Descriptor for `RefreshNewsSourcesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List refreshNewsSourcesRequestDescriptor =
    $convert.base64Decode(
        'ChlSZWZyZXNoTmV3c1NvdXJjZXNSZXF1ZXN0EhsKCXNvdXJjZV9pZBgBIAEoCVIIc291cmNlSW'
        'Q=');

@$core.Deprecated('Use refreshNewsSourcesResponseDescriptor instead')
const RefreshNewsSourcesResponse$json = {
  '1': 'RefreshNewsSourcesResponse',
  '2': [
    {'1': 'queued_count', '3': 1, '4': 1, '5': 5, '10': 'queuedCount'},
  ],
};

/// Descriptor for `RefreshNewsSourcesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List refreshNewsSourcesResponseDescriptor =
    $convert.base64Decode(
        'ChpSZWZyZXNoTmV3c1NvdXJjZXNSZXNwb25zZRIhCgxxdWV1ZWRfY291bnQYASABKAVSC3F1ZX'
        'VlZENvdW50');

@$core.Deprecated('Use removeNewsArticleRequestDescriptor instead')
const RemoveNewsArticleRequest$json = {
  '1': 'RemoveNewsArticleRequest',
  '2': [
    {'1': 'article_id', '3': 1, '4': 1, '5': 9, '10': 'articleId'},
  ],
};

/// Descriptor for `RemoveNewsArticleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeNewsArticleRequestDescriptor =
    $convert.base64Decode(
        'ChhSZW1vdmVOZXdzQXJ0aWNsZVJlcXVlc3QSHQoKYXJ0aWNsZV9pZBgBIAEoCVIJYXJ0aWNsZU'
        'lk');

@$core.Deprecated('Use removeNewsArticleResponseDescriptor instead')
const RemoveNewsArticleResponse$json = {
  '1': 'RemoveNewsArticleResponse',
};

/// Descriptor for `RemoveNewsArticleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeNewsArticleResponseDescriptor =
    $convert.base64Decode('ChlSZW1vdmVOZXdzQXJ0aWNsZVJlc3BvbnNl');

@$core.Deprecated('Use getRecapRequestDescriptor instead')
const GetRecapRequest$json = {
  '1': 'GetRecapRequest',
  '2': [
    {
      '1': 'period',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.feed.v1.RecapPeriod',
      '10': 'period'
    },
    {'1': 'anchor_date', '3': 2, '4': 1, '5': 9, '10': 'anchorDate'},
  ],
};

/// Descriptor for `GetRecapRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRecapRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRSZWNhcFJlcXVlc3QSMwoGcGVyaW9kGAEgASgOMhsudG9rdWx5LmZlZWQudjEuUmVjYX'
    'BQZXJpb2RSBnBlcmlvZBIfCgthbmNob3JfZGF0ZRgCIAEoCVIKYW5jaG9yRGF0ZQ==');

@$core.Deprecated('Use getRecapResponseDescriptor instead')
const GetRecapResponse$json = {
  '1': 'GetRecapResponse',
  '2': [
    {
      '1': 'recap',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.Recap',
      '10': 'recap'
    },
  ],
};

/// Descriptor for `GetRecapResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRecapResponseDescriptor = $convert.base64Decode(
    'ChBHZXRSZWNhcFJlc3BvbnNlEisKBXJlY2FwGAEgASgLMhUudG9rdWx5LmZlZWQudjEuUmVjYX'
    'BSBXJlY2Fw');

@$core.Deprecated('Use recapDescriptor instead')
const Recap$json = {
  '1': 'Recap',
  '2': [
    {
      '1': 'period',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.feed.v1.RecapPeriod',
      '10': 'period'
    },
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'start_date', '3': 3, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'end_date', '3': 4, '4': 1, '5': 9, '10': 'endDate'},
    {'1': 'time_zone', '3': 5, '4': 1, '5': 9, '10': 'timeZone'},
    {'1': 'complete', '3': 6, '4': 1, '5': 8, '10': 'complete'},
    {'1': 'activity_count', '3': 7, '4': 1, '5': 5, '10': 'activityCount'},
    {'1': 'active_day_count', '3': 8, '4': 1, '5': 5, '10': 'activeDayCount'},
    {
      '1': 'kinds',
      '3': 9,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.RecapKindCount',
      '10': 'kinds'
    },
    {'1': 'bump_count', '3': 10, '4': 1, '5': 5, '10': 'bumpCount'},
    {
      '1': 'most_bumped_friend',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.RecapFriend',
      '10': 'mostBumpedFriend'
    },
    {
      '1': 'top_bump_friends',
      '3': 12,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.RecapFriend',
      '10': 'topBumpFriends'
    },
    {'1': 'new_friend_count', '3': 13, '4': 1, '5': 5, '10': 'newFriendCount'},
    {
      '1': 'new_friends',
      '3': 14,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'newFriends'
    },
    {'1': 'place_count', '3': 15, '4': 1, '5': 5, '10': 'placeCount'},
    {'1': 'place_names', '3': 16, '4': 3, '5': 9, '10': 'placeNames'},
    {'1': 'region_count', '3': 17, '4': 1, '5': 5, '10': 'regionCount'},
    {'1': 'region_names', '3': 18, '4': 3, '5': 9, '10': 'regionNames'},
    {'1': 'area_count', '3': 19, '4': 1, '5': 5, '10': 'areaCount'},
    {
      '1': 'busiest_day',
      '3': 20,
      '4': 1,
      '5': 11,
      '6': '.tokuly.feed.v1.RecapDay',
      '10': 'busiestDay'
    },
    {
      '1': 'days',
      '3': 21,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.RecapDay',
      '10': 'days'
    },
    {
      '1': 'highlights',
      '3': 22,
      '4': 3,
      '5': 11,
      '6': '.tokuly.feed.v1.RecapHighlight',
      '10': 'highlights'
    },
    {
      '1': 'generated_at',
      '3': 23,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'generatedAt'
    },
  ],
};

/// Descriptor for `Recap`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recapDescriptor = $convert.base64Decode(
    'CgVSZWNhcBIzCgZwZXJpb2QYASABKA4yGy50b2t1bHkuZmVlZC52MS5SZWNhcFBlcmlvZFIGcG'
    'VyaW9kEhQKBXRpdGxlGAIgASgJUgV0aXRsZRIdCgpzdGFydF9kYXRlGAMgASgJUglzdGFydERh'
    'dGUSGQoIZW5kX2RhdGUYBCABKAlSB2VuZERhdGUSGwoJdGltZV96b25lGAUgASgJUgh0aW1lWm'
    '9uZRIaCghjb21wbGV0ZRgGIAEoCFIIY29tcGxldGUSJQoOYWN0aXZpdHlfY291bnQYByABKAVS'
    'DWFjdGl2aXR5Q291bnQSKAoQYWN0aXZlX2RheV9jb3VudBgIIAEoBVIOYWN0aXZlRGF5Q291bn'
    'QSNAoFa2luZHMYCSADKAsyHi50b2t1bHkuZmVlZC52MS5SZWNhcEtpbmRDb3VudFIFa2luZHMS'
    'HQoKYnVtcF9jb3VudBgKIAEoBVIJYnVtcENvdW50EkkKEm1vc3RfYnVtcGVkX2ZyaWVuZBgLIA'
    'EoCzIbLnRva3VseS5mZWVkLnYxLlJlY2FwRnJpZW5kUhBtb3N0QnVtcGVkRnJpZW5kEkUKEHRv'
    'cF9idW1wX2ZyaWVuZHMYDCADKAsyGy50b2t1bHkuZmVlZC52MS5SZWNhcEZyaWVuZFIOdG9wQn'
    'VtcEZyaWVuZHMSKAoQbmV3X2ZyaWVuZF9jb3VudBgNIAEoBVIObmV3RnJpZW5kQ291bnQSPgoL'
    'bmV3X2ZyaWVuZHMYDiADKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgpuZXdGcm'
    'llbmRzEh8KC3BsYWNlX2NvdW50GA8gASgFUgpwbGFjZUNvdW50Eh8KC3BsYWNlX25hbWVzGBAg'
    'AygJUgpwbGFjZU5hbWVzEiEKDHJlZ2lvbl9jb3VudBgRIAEoBVILcmVnaW9uQ291bnQSIQoMcm'
    'VnaW9uX25hbWVzGBIgAygJUgtyZWdpb25OYW1lcxIdCgphcmVhX2NvdW50GBMgASgFUglhcmVh'
    'Q291bnQSOQoLYnVzaWVzdF9kYXkYFCABKAsyGC50b2t1bHkuZmVlZC52MS5SZWNhcERheVIKYn'
    'VzaWVzdERheRIsCgRkYXlzGBUgAygLMhgudG9rdWx5LmZlZWQudjEuUmVjYXBEYXlSBGRheXMS'
    'PgoKaGlnaGxpZ2h0cxgWIAMoCzIeLnRva3VseS5mZWVkLnYxLlJlY2FwSGlnaGxpZ2h0UgpoaW'
    'dobGlnaHRzEj0KDGdlbmVyYXRlZF9hdBgXIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSC2dlbmVyYXRlZEF0');

@$core.Deprecated('Use recapKindCountDescriptor instead')
const RecapKindCount$json = {
  '1': 'RecapKindCount',
  '2': [
    {'1': 'kind', '3': 1, '4': 1, '5': 9, '10': 'kind'},
    {'1': 'label', '3': 2, '4': 1, '5': 9, '10': 'label'},
    {'1': 'count', '3': 3, '4': 1, '5': 5, '10': 'count'},
  ],
};

/// Descriptor for `RecapKindCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recapKindCountDescriptor = $convert.base64Decode(
    'Cg5SZWNhcEtpbmRDb3VudBISCgRraW5kGAEgASgJUgRraW5kEhQKBWxhYmVsGAIgASgJUgVsYW'
    'JlbBIUCgVjb3VudBgDIAEoBVIFY291bnQ=');

@$core.Deprecated('Use recapFriendDescriptor instead')
const RecapFriend$json = {
  '1': 'RecapFriend',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'count', '3': 2, '4': 1, '5': 5, '10': 'count'},
  ],
};

/// Descriptor for `RecapFriend`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recapFriendDescriptor = $convert.base64Decode(
    'CgtSZWNhcEZyaWVuZBIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbW'
    'FyeVIEdXNlchIUCgVjb3VudBgCIAEoBVIFY291bnQ=');

@$core.Deprecated('Use recapDayDescriptor instead')
const RecapDay$json = {
  '1': 'RecapDay',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'count', '3': 2, '4': 1, '5': 5, '10': 'count'},
  ],
};

/// Descriptor for `RecapDay`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recapDayDescriptor = $convert.base64Decode(
    'CghSZWNhcERheRISCgRkYXRlGAEgASgJUgRkYXRlEhQKBWNvdW50GAIgASgFUgVjb3VudA==');

@$core.Deprecated('Use recapHighlightDescriptor instead')
const RecapHighlight$json = {
  '1': 'RecapHighlight',
  '2': [
    {
      '1': 'type',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.feed.v1.RecapHighlightType',
      '10': 'type'
    },
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'value', '3': 3, '4': 1, '5': 5, '10': 'value'},
  ],
};

/// Descriptor for `RecapHighlight`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recapHighlightDescriptor = $convert.base64Decode(
    'Cg5SZWNhcEhpZ2hsaWdodBI2CgR0eXBlGAEgASgOMiIudG9rdWx5LmZlZWQudjEuUmVjYXBIaW'
    'dobGlnaHRUeXBlUgR0eXBlEhIKBHRleHQYAiABKAlSBHRleHQSFAoFdmFsdWUYAyABKAVSBXZh'
    'bHVl');

const $core.Map<$core.String, $core.dynamic> ActivityServiceBase$json = {
  '1': 'ActivityService',
  '2': [
    {
      '1': 'ListMyActivity',
      '2': '.tokuly.feed.v1.ListMyActivityRequest',
      '3': '.tokuly.feed.v1.ListMyActivityResponse'
    },
    {
      '1': 'DeleteActivity',
      '2': '.tokuly.feed.v1.DeleteActivityRequest',
      '3': '.tokuly.feed.v1.DeleteActivityResponse'
    },
    {
      '1': 'ClearActivity',
      '2': '.tokuly.feed.v1.ClearActivityRequest',
      '3': '.tokuly.feed.v1.ClearActivityResponse'
    },
    {
      '1': 'ListUserActivity',
      '2': '.tokuly.feed.v1.ListUserActivityRequest',
      '3': '.tokuly.feed.v1.ListUserActivityResponse'
    },
    {
      '1': 'ListFriendsActivity',
      '2': '.tokuly.feed.v1.ListFriendsActivityRequest',
      '3': '.tokuly.feed.v1.ListFriendsActivityResponse'
    },
    {
      '1': 'GetActivityPreferences',
      '2': '.tokuly.feed.v1.GetActivityPreferencesRequest',
      '3': '.tokuly.feed.v1.GetActivityPreferencesResponse'
    },
    {
      '1': 'SetActivityKindVisibility',
      '2': '.tokuly.feed.v1.SetActivityKindVisibilityRequest',
      '3': '.tokuly.feed.v1.SetActivityKindVisibilityResponse'
    },
  ],
};

@$core.Deprecated('Use activityServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ActivityServiceBase$messageJson = {
  '.tokuly.feed.v1.ListMyActivityRequest': ListMyActivityRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.feed.v1.ListMyActivityResponse': ListMyActivityResponse$json,
  '.tokuly.feed.v1.Activity': Activity$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.feed.v1.DeleteActivityRequest': DeleteActivityRequest$json,
  '.tokuly.feed.v1.DeleteActivityResponse': DeleteActivityResponse$json,
  '.tokuly.feed.v1.ClearActivityRequest': ClearActivityRequest$json,
  '.tokuly.feed.v1.ClearActivityResponse': ClearActivityResponse$json,
  '.tokuly.feed.v1.ListUserActivityRequest': ListUserActivityRequest$json,
  '.tokuly.feed.v1.ListUserActivityResponse': ListUserActivityResponse$json,
  '.tokuly.feed.v1.ListFriendsActivityRequest': ListFriendsActivityRequest$json,
  '.tokuly.feed.v1.ListFriendsActivityResponse':
      ListFriendsActivityResponse$json,
  '.tokuly.feed.v1.ActivityCard': ActivityCard$json,
  '.tokuly.feed.v1.GetActivityPreferencesRequest':
      GetActivityPreferencesRequest$json,
  '.tokuly.feed.v1.GetActivityPreferencesResponse':
      GetActivityPreferencesResponse$json,
  '.tokuly.feed.v1.ActivityKindPreference': ActivityKindPreference$json,
  '.tokuly.feed.v1.SetActivityKindVisibilityRequest':
      SetActivityKindVisibilityRequest$json,
  '.tokuly.feed.v1.SetActivityKindVisibilityResponse':
      SetActivityKindVisibilityResponse$json,
};

/// Descriptor for `ActivityService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List activityServiceDescriptor = $convert.base64Decode(
    'Cg9BY3Rpdml0eVNlcnZpY2USXwoOTGlzdE15QWN0aXZpdHkSJS50b2t1bHkuZmVlZC52MS5MaX'
    'N0TXlBY3Rpdml0eVJlcXVlc3QaJi50b2t1bHkuZmVlZC52MS5MaXN0TXlBY3Rpdml0eVJlc3Bv'
    'bnNlEl8KDkRlbGV0ZUFjdGl2aXR5EiUudG9rdWx5LmZlZWQudjEuRGVsZXRlQWN0aXZpdHlSZX'
    'F1ZXN0GiYudG9rdWx5LmZlZWQudjEuRGVsZXRlQWN0aXZpdHlSZXNwb25zZRJcCg1DbGVhckFj'
    'dGl2aXR5EiQudG9rdWx5LmZlZWQudjEuQ2xlYXJBY3Rpdml0eVJlcXVlc3QaJS50b2t1bHkuZm'
    'VlZC52MS5DbGVhckFjdGl2aXR5UmVzcG9uc2USZQoQTGlzdFVzZXJBY3Rpdml0eRInLnRva3Vs'
    'eS5mZWVkLnYxLkxpc3RVc2VyQWN0aXZpdHlSZXF1ZXN0GigudG9rdWx5LmZlZWQudjEuTGlzdF'
    'VzZXJBY3Rpdml0eVJlc3BvbnNlEm4KE0xpc3RGcmllbmRzQWN0aXZpdHkSKi50b2t1bHkuZmVl'
    'ZC52MS5MaXN0RnJpZW5kc0FjdGl2aXR5UmVxdWVzdBorLnRva3VseS5mZWVkLnYxLkxpc3RGcm'
    'llbmRzQWN0aXZpdHlSZXNwb25zZRJ3ChZHZXRBY3Rpdml0eVByZWZlcmVuY2VzEi0udG9rdWx5'
    'LmZlZWQudjEuR2V0QWN0aXZpdHlQcmVmZXJlbmNlc1JlcXVlc3QaLi50b2t1bHkuZmVlZC52MS'
    '5HZXRBY3Rpdml0eVByZWZlcmVuY2VzUmVzcG9uc2USgAEKGVNldEFjdGl2aXR5S2luZFZpc2li'
    'aWxpdHkSMC50b2t1bHkuZmVlZC52MS5TZXRBY3Rpdml0eUtpbmRWaXNpYmlsaXR5UmVxdWVzdB'
    'oxLnRva3VseS5mZWVkLnYxLlNldEFjdGl2aXR5S2luZFZpc2liaWxpdHlSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> MapStoryServiceBase$json = {
  '1': 'MapStoryService',
  '2': [
    {
      '1': 'ListMapStories',
      '2': '.tokuly.feed.v1.ListMapStoriesRequest',
      '3': '.tokuly.feed.v1.ListMapStoriesResponse'
    },
    {
      '1': 'GetMapStoryTray',
      '2': '.tokuly.feed.v1.GetMapStoryTrayRequest',
      '3': '.tokuly.feed.v1.GetMapStoryTrayResponse'
    },
    {
      '1': 'MarkMapStorySeen',
      '2': '.tokuly.feed.v1.MarkMapStorySeenRequest',
      '3': '.tokuly.feed.v1.MarkMapStorySeenResponse'
    },
  ],
};

@$core.Deprecated('Use mapStoryServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MapStoryServiceBase$messageJson = {
  '.tokuly.feed.v1.ListMapStoriesRequest': ListMapStoriesRequest$json,
  '.tokuly.feed.v1.ListMapStoriesResponse': ListMapStoriesResponse$json,
  '.tokuly.feed.v1.MapStoryReel': MapStoryReel$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.feed.v1.MapStoryItem': MapStoryItem$json,
  '.tokuly.feed.v1.Activity': Activity$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.feed.v1.GetMapStoryTrayRequest': GetMapStoryTrayRequest$json,
  '.tokuly.feed.v1.GetMapStoryTrayResponse': GetMapStoryTrayResponse$json,
  '.tokuly.feed.v1.MapStoryTrayEntry': MapStoryTrayEntry$json,
  '.tokuly.feed.v1.MarkMapStorySeenRequest': MarkMapStorySeenRequest$json,
  '.tokuly.feed.v1.MarkMapStorySeenResponse': MarkMapStorySeenResponse$json,
};

/// Descriptor for `MapStoryService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List mapStoryServiceDescriptor = $convert.base64Decode(
    'Cg9NYXBTdG9yeVNlcnZpY2USXwoOTGlzdE1hcFN0b3JpZXMSJS50b2t1bHkuZmVlZC52MS5MaX'
    'N0TWFwU3Rvcmllc1JlcXVlc3QaJi50b2t1bHkuZmVlZC52MS5MaXN0TWFwU3Rvcmllc1Jlc3Bv'
    'bnNlEmIKD0dldE1hcFN0b3J5VHJheRImLnRva3VseS5mZWVkLnYxLkdldE1hcFN0b3J5VHJheV'
    'JlcXVlc3QaJy50b2t1bHkuZmVlZC52MS5HZXRNYXBTdG9yeVRyYXlSZXNwb25zZRJlChBNYXJr'
    'TWFwU3RvcnlTZWVuEicudG9rdWx5LmZlZWQudjEuTWFya01hcFN0b3J5U2VlblJlcXVlc3QaKC'
    '50b2t1bHkuZmVlZC52MS5NYXJrTWFwU3RvcnlTZWVuUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> HomeFeedServiceBase$json = {
  '1': 'HomeFeedService',
  '2': [
    {
      '1': 'ListHomeFeed',
      '2': '.tokuly.feed.v1.ListHomeFeedRequest',
      '3': '.tokuly.feed.v1.ListHomeFeedResponse'
    },
  ],
};

@$core.Deprecated('Use homeFeedServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    HomeFeedServiceBase$messageJson = {
  '.tokuly.feed.v1.ListHomeFeedRequest': ListHomeFeedRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.feed.v1.ListHomeFeedResponse': ListHomeFeedResponse$json,
  '.tokuly.feed.v1.ActivityCard': ActivityCard$json,
  '.tokuly.feed.v1.Activity': Activity$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `HomeFeedService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List homeFeedServiceDescriptor = $convert.base64Decode(
    'Cg9Ib21lRmVlZFNlcnZpY2USWQoMTGlzdEhvbWVGZWVkEiMudG9rdWx5LmZlZWQudjEuTGlzdE'
    'hvbWVGZWVkUmVxdWVzdBokLnRva3VseS5mZWVkLnYxLkxpc3RIb21lRmVlZFJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> NewsServiceBase$json = {
  '1': 'NewsService',
  '2': [
    {
      '1': 'ListNews',
      '2': '.tokuly.feed.v1.ListNewsRequest',
      '3': '.tokuly.feed.v1.ListNewsResponse'
    },
    {
      '1': 'GetNewsArticle',
      '2': '.tokuly.feed.v1.GetNewsArticleRequest',
      '3': '.tokuly.feed.v1.GetNewsArticleResponse'
    },
    {
      '1': 'RecordNewsClick',
      '2': '.tokuly.feed.v1.RecordNewsClickRequest',
      '3': '.tokuly.feed.v1.RecordNewsClickResponse'
    },
    {
      '1': 'SendNewsFeedback',
      '2': '.tokuly.feed.v1.SendNewsFeedbackRequest',
      '3': '.tokuly.feed.v1.SendNewsFeedbackResponse'
    },
    {
      '1': 'ListNewsTags',
      '2': '.tokuly.feed.v1.ListNewsTagsRequest',
      '3': '.tokuly.feed.v1.ListNewsTagsResponse'
    },
    {
      '1': 'ResetNewsInterests',
      '2': '.tokuly.feed.v1.ResetNewsInterestsRequest',
      '3': '.tokuly.feed.v1.ResetNewsInterestsResponse'
    },
    {
      '1': 'ListNewsSources',
      '2': '.tokuly.feed.v1.ListNewsSourcesRequest',
      '3': '.tokuly.feed.v1.ListNewsSourcesResponse'
    },
    {
      '1': 'GetNewsTrainingConsent',
      '2': '.tokuly.feed.v1.GetNewsTrainingConsentRequest',
      '3': '.tokuly.feed.v1.GetNewsTrainingConsentResponse'
    },
    {
      '1': 'SetNewsTrainingConsent',
      '2': '.tokuly.feed.v1.SetNewsTrainingConsentRequest',
      '3': '.tokuly.feed.v1.SetNewsTrainingConsentResponse'
    },
  ],
};

@$core.Deprecated('Use newsServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    NewsServiceBase$messageJson = {
  '.tokuly.feed.v1.ListNewsRequest': ListNewsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.feed.v1.ListNewsResponse': ListNewsResponse$json,
  '.tokuly.feed.v1.NewsArticle': NewsArticle$json,
  '.tokuly.feed.v1.NewsSource': NewsSource$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.feed.v1.GetNewsArticleRequest': GetNewsArticleRequest$json,
  '.tokuly.feed.v1.GetNewsArticleResponse': GetNewsArticleResponse$json,
  '.tokuly.feed.v1.RecordNewsClickRequest': RecordNewsClickRequest$json,
  '.tokuly.feed.v1.RecordNewsClickResponse': RecordNewsClickResponse$json,
  '.tokuly.feed.v1.SendNewsFeedbackRequest': SendNewsFeedbackRequest$json,
  '.tokuly.feed.v1.SendNewsFeedbackResponse': SendNewsFeedbackResponse$json,
  '.tokuly.feed.v1.ListNewsTagsRequest': ListNewsTagsRequest$json,
  '.tokuly.feed.v1.ListNewsTagsResponse': ListNewsTagsResponse$json,
  '.tokuly.feed.v1.NewsInterest': NewsInterest$json,
  '.tokuly.feed.v1.NewsTagCount': NewsTagCount$json,
  '.tokuly.feed.v1.ResetNewsInterestsRequest': ResetNewsInterestsRequest$json,
  '.tokuly.feed.v1.ResetNewsInterestsResponse': ResetNewsInterestsResponse$json,
  '.tokuly.feed.v1.ListNewsSourcesRequest': ListNewsSourcesRequest$json,
  '.tokuly.feed.v1.ListNewsSourcesResponse': ListNewsSourcesResponse$json,
  '.tokuly.feed.v1.GetNewsTrainingConsentRequest':
      GetNewsTrainingConsentRequest$json,
  '.tokuly.feed.v1.GetNewsTrainingConsentResponse':
      GetNewsTrainingConsentResponse$json,
  '.tokuly.feed.v1.NewsTrainingConsent': NewsTrainingConsent$json,
  '.tokuly.feed.v1.SetNewsTrainingConsentRequest':
      SetNewsTrainingConsentRequest$json,
  '.tokuly.feed.v1.SetNewsTrainingConsentResponse':
      SetNewsTrainingConsentResponse$json,
};

/// Descriptor for `NewsService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List newsServiceDescriptor = $convert.base64Decode(
    'CgtOZXdzU2VydmljZRJNCghMaXN0TmV3cxIfLnRva3VseS5mZWVkLnYxLkxpc3ROZXdzUmVxdW'
    'VzdBogLnRva3VseS5mZWVkLnYxLkxpc3ROZXdzUmVzcG9uc2USXwoOR2V0TmV3c0FydGljbGUS'
    'JS50b2t1bHkuZmVlZC52MS5HZXROZXdzQXJ0aWNsZVJlcXVlc3QaJi50b2t1bHkuZmVlZC52MS'
    '5HZXROZXdzQXJ0aWNsZVJlc3BvbnNlEmIKD1JlY29yZE5ld3NDbGljaxImLnRva3VseS5mZWVk'
    'LnYxLlJlY29yZE5ld3NDbGlja1JlcXVlc3QaJy50b2t1bHkuZmVlZC52MS5SZWNvcmROZXdzQ2'
    'xpY2tSZXNwb25zZRJlChBTZW5kTmV3c0ZlZWRiYWNrEicudG9rdWx5LmZlZWQudjEuU2VuZE5l'
    'd3NGZWVkYmFja1JlcXVlc3QaKC50b2t1bHkuZmVlZC52MS5TZW5kTmV3c0ZlZWRiYWNrUmVzcG'
    '9uc2USWQoMTGlzdE5ld3NUYWdzEiMudG9rdWx5LmZlZWQudjEuTGlzdE5ld3NUYWdzUmVxdWVz'
    'dBokLnRva3VseS5mZWVkLnYxLkxpc3ROZXdzVGFnc1Jlc3BvbnNlEmsKElJlc2V0TmV3c0ludG'
    'VyZXN0cxIpLnRva3VseS5mZWVkLnYxLlJlc2V0TmV3c0ludGVyZXN0c1JlcXVlc3QaKi50b2t1'
    'bHkuZmVlZC52MS5SZXNldE5ld3NJbnRlcmVzdHNSZXNwb25zZRJiCg9MaXN0TmV3c1NvdXJjZX'
    'MSJi50b2t1bHkuZmVlZC52MS5MaXN0TmV3c1NvdXJjZXNSZXF1ZXN0GicudG9rdWx5LmZlZWQu'
    'djEuTGlzdE5ld3NTb3VyY2VzUmVzcG9uc2USdwoWR2V0TmV3c1RyYWluaW5nQ29uc2VudBItLn'
    'Rva3VseS5mZWVkLnYxLkdldE5ld3NUcmFpbmluZ0NvbnNlbnRSZXF1ZXN0Gi4udG9rdWx5LmZl'
    'ZWQudjEuR2V0TmV3c1RyYWluaW5nQ29uc2VudFJlc3BvbnNlEncKFlNldE5ld3NUcmFpbmluZ0'
    'NvbnNlbnQSLS50b2t1bHkuZmVlZC52MS5TZXROZXdzVHJhaW5pbmdDb25zZW50UmVxdWVzdBou'
    'LnRva3VseS5mZWVkLnYxLlNldE5ld3NUcmFpbmluZ0NvbnNlbnRSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> NewsAdminServiceBase$json = {
  '1': 'NewsAdminService',
  '2': [
    {
      '1': 'ListManagedNewsSources',
      '2': '.tokuly.feed.v1.ListManagedNewsSourcesRequest',
      '3': '.tokuly.feed.v1.ListManagedNewsSourcesResponse'
    },
    {
      '1': 'CreateNewsSource',
      '2': '.tokuly.feed.v1.CreateNewsSourceRequest',
      '3': '.tokuly.feed.v1.CreateNewsSourceResponse'
    },
    {
      '1': 'UpdateNewsSource',
      '2': '.tokuly.feed.v1.UpdateNewsSourceRequest',
      '3': '.tokuly.feed.v1.UpdateNewsSourceResponse'
    },
    {
      '1': 'DeleteNewsSource',
      '2': '.tokuly.feed.v1.DeleteNewsSourceRequest',
      '3': '.tokuly.feed.v1.DeleteNewsSourceResponse'
    },
    {
      '1': 'RefreshNewsSources',
      '2': '.tokuly.feed.v1.RefreshNewsSourcesRequest',
      '3': '.tokuly.feed.v1.RefreshNewsSourcesResponse'
    },
    {
      '1': 'RemoveNewsArticle',
      '2': '.tokuly.feed.v1.RemoveNewsArticleRequest',
      '3': '.tokuly.feed.v1.RemoveNewsArticleResponse'
    },
  ],
};

@$core.Deprecated('Use newsAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    NewsAdminServiceBase$messageJson = {
  '.tokuly.feed.v1.ListManagedNewsSourcesRequest':
      ListManagedNewsSourcesRequest$json,
  '.tokuly.feed.v1.ListManagedNewsSourcesResponse':
      ListManagedNewsSourcesResponse$json,
  '.tokuly.feed.v1.ManagedNewsSource': ManagedNewsSource$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.feed.v1.CreateNewsSourceRequest': CreateNewsSourceRequest$json,
  '.tokuly.feed.v1.CreateNewsSourceResponse': CreateNewsSourceResponse$json,
  '.tokuly.feed.v1.UpdateNewsSourceRequest': UpdateNewsSourceRequest$json,
  '.tokuly.feed.v1.NewsTagList': NewsTagList$json,
  '.tokuly.feed.v1.UpdateNewsSourceResponse': UpdateNewsSourceResponse$json,
  '.tokuly.feed.v1.DeleteNewsSourceRequest': DeleteNewsSourceRequest$json,
  '.tokuly.feed.v1.DeleteNewsSourceResponse': DeleteNewsSourceResponse$json,
  '.tokuly.feed.v1.RefreshNewsSourcesRequest': RefreshNewsSourcesRequest$json,
  '.tokuly.feed.v1.RefreshNewsSourcesResponse': RefreshNewsSourcesResponse$json,
  '.tokuly.feed.v1.RemoveNewsArticleRequest': RemoveNewsArticleRequest$json,
  '.tokuly.feed.v1.RemoveNewsArticleResponse': RemoveNewsArticleResponse$json,
};

/// Descriptor for `NewsAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List newsAdminServiceDescriptor = $convert.base64Decode(
    'ChBOZXdzQWRtaW5TZXJ2aWNlEncKFkxpc3RNYW5hZ2VkTmV3c1NvdXJjZXMSLS50b2t1bHkuZm'
    'VlZC52MS5MaXN0TWFuYWdlZE5ld3NTb3VyY2VzUmVxdWVzdBouLnRva3VseS5mZWVkLnYxLkxp'
    'c3RNYW5hZ2VkTmV3c1NvdXJjZXNSZXNwb25zZRJlChBDcmVhdGVOZXdzU291cmNlEicudG9rdW'
    'x5LmZlZWQudjEuQ3JlYXRlTmV3c1NvdXJjZVJlcXVlc3QaKC50b2t1bHkuZmVlZC52MS5DcmVh'
    'dGVOZXdzU291cmNlUmVzcG9uc2USZQoQVXBkYXRlTmV3c1NvdXJjZRInLnRva3VseS5mZWVkLn'
    'YxLlVwZGF0ZU5ld3NTb3VyY2VSZXF1ZXN0GigudG9rdWx5LmZlZWQudjEuVXBkYXRlTmV3c1Nv'
    'dXJjZVJlc3BvbnNlEmUKEERlbGV0ZU5ld3NTb3VyY2USJy50b2t1bHkuZmVlZC52MS5EZWxldG'
    'VOZXdzU291cmNlUmVxdWVzdBooLnRva3VseS5mZWVkLnYxLkRlbGV0ZU5ld3NTb3VyY2VSZXNw'
    'b25zZRJrChJSZWZyZXNoTmV3c1NvdXJjZXMSKS50b2t1bHkuZmVlZC52MS5SZWZyZXNoTmV3c1'
    'NvdXJjZXNSZXF1ZXN0GioudG9rdWx5LmZlZWQudjEuUmVmcmVzaE5ld3NTb3VyY2VzUmVzcG9u'
    'c2USaAoRUmVtb3ZlTmV3c0FydGljbGUSKC50b2t1bHkuZmVlZC52MS5SZW1vdmVOZXdzQXJ0aW'
    'NsZVJlcXVlc3QaKS50b2t1bHkuZmVlZC52MS5SZW1vdmVOZXdzQXJ0aWNsZVJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> RecapServiceBase$json = {
  '1': 'RecapService',
  '2': [
    {
      '1': 'GetRecap',
      '2': '.tokuly.feed.v1.GetRecapRequest',
      '3': '.tokuly.feed.v1.GetRecapResponse'
    },
  ],
};

@$core.Deprecated('Use recapServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    RecapServiceBase$messageJson = {
  '.tokuly.feed.v1.GetRecapRequest': GetRecapRequest$json,
  '.tokuly.feed.v1.GetRecapResponse': GetRecapResponse$json,
  '.tokuly.feed.v1.Recap': Recap$json,
  '.tokuly.feed.v1.RecapKindCount': RecapKindCount$json,
  '.tokuly.feed.v1.RecapFriend': RecapFriend$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.feed.v1.RecapDay': RecapDay$json,
  '.tokuly.feed.v1.RecapHighlight': RecapHighlight$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
};

/// Descriptor for `RecapService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List recapServiceDescriptor = $convert.base64Decode(
    'CgxSZWNhcFNlcnZpY2USTQoIR2V0UmVjYXASHy50b2t1bHkuZmVlZC52MS5HZXRSZWNhcFJlcX'
    'Vlc3QaIC50b2t1bHkuZmVlZC52MS5HZXRSZWNhcFJlc3BvbnNl');
