// This is a generated file - do not edit.
//
// Generated from tokuly/realtime/v1/realtime.proto.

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

@$core.Deprecated('Use getEndpointsRequestDescriptor instead')
const GetEndpointsRequest$json = {
  '1': 'GetEndpointsRequest',
};

/// Descriptor for `GetEndpointsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEndpointsRequestDescriptor =
    $convert.base64Decode('ChNHZXRFbmRwb2ludHNSZXF1ZXN0');

@$core.Deprecated('Use getEndpointsResponseDescriptor instead')
const GetEndpointsResponse$json = {
  '1': 'GetEndpointsResponse',
  '2': [
    {'1': 'webtransport_url', '3': 1, '4': 1, '5': 9, '10': 'webtransportUrl'},
    {
      '1': 'webtransport_cert_hashes',
      '3': 2,
      '4': 3,
      '5': 12,
      '10': 'webtransportCertHashes'
    },
    {'1': 'websocket_url', '3': 3, '4': 1, '5': 9, '10': 'websocketUrl'},
  ],
};

/// Descriptor for `GetEndpointsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEndpointsResponseDescriptor = $convert.base64Decode(
    'ChRHZXRFbmRwb2ludHNSZXNwb25zZRIpChB3ZWJ0cmFuc3BvcnRfdXJsGAEgASgJUg93ZWJ0cm'
    'Fuc3BvcnRVcmwSOAoYd2VidHJhbnNwb3J0X2NlcnRfaGFzaGVzGAIgAygMUhZ3ZWJ0cmFuc3Bv'
    'cnRDZXJ0SGFzaGVzEiMKDXdlYnNvY2tldF91cmwYAyABKAlSDHdlYnNvY2tldFVybA==');

@$core.Deprecated('Use clientFrameDescriptor instead')
const ClientFrame$json = {
  '1': 'ClientFrame',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 4, '10': 'id'},
    {
      '1': 'hello',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Hello',
      '9': 0,
      '10': 'hello'
    },
    {
      '1': 'ping',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Ping',
      '9': 0,
      '10': 'ping'
    },
    {'1': 'location', '3': 4, '4': 1, '5': 12, '9': 0, '10': 'location'},
    {
      '1': 'subscribe',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Subscribe',
      '9': 0,
      '10': 'subscribe'
    },
    {
      '1': 'unsubscribe',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Unsubscribe',
      '9': 0,
      '10': 'unsubscribe'
    },
    {
      '1': 'app_state',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.AppState',
      '9': 0,
      '10': 'appState'
    },
    {
      '1': 'typing',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Typing',
      '9': 0,
      '10': 'typing'
    },
    {
      '1': 'conversation_presence',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.ConversationPresence',
      '9': 0,
      '10': 'conversationPresence'
    },
  ],
  '8': [
    {'1': 'body'},
  ],
};

/// Descriptor for `ClientFrame`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clientFrameDescriptor = $convert.base64Decode(
    'CgtDbGllbnRGcmFtZRIOCgJpZBgBIAEoBFICaWQSMQoFaGVsbG8YAiABKAsyGS50b2t1bHkucm'
    'VhbHRpbWUudjEuSGVsbG9IAFIFaGVsbG8SLgoEcGluZxgDIAEoCzIYLnRva3VseS5yZWFsdGlt'
    'ZS52MS5QaW5nSABSBHBpbmcSHAoIbG9jYXRpb24YBCABKAxIAFIIbG9jYXRpb24SPQoJc3Vic2'
    'NyaWJlGAUgASgLMh0udG9rdWx5LnJlYWx0aW1lLnYxLlN1YnNjcmliZUgAUglzdWJzY3JpYmUS'
    'QwoLdW5zdWJzY3JpYmUYBiABKAsyHy50b2t1bHkucmVhbHRpbWUudjEuVW5zdWJzY3JpYmVIAF'
    'ILdW5zdWJzY3JpYmUSOwoJYXBwX3N0YXRlGAcgASgLMhwudG9rdWx5LnJlYWx0aW1lLnYxLkFw'
    'cFN0YXRlSABSCGFwcFN0YXRlEjQKBnR5cGluZxgIIAEoCzIaLnRva3VseS5yZWFsdGltZS52MS'
    '5UeXBpbmdIAFIGdHlwaW5nEl8KFWNvbnZlcnNhdGlvbl9wcmVzZW5jZRgJIAEoCzIoLnRva3Vs'
    'eS5yZWFsdGltZS52MS5Db252ZXJzYXRpb25QcmVzZW5jZUgAUhRjb252ZXJzYXRpb25QcmVzZW'
    '5jZUIGCgRib2R5');

@$core.Deprecated('Use helloDescriptor instead')
const Hello$json = {
  '1': 'Hello',
  '2': [
    {'1': 'access_token', '3': 1, '4': 1, '5': 9, '10': 'accessToken'},
    {
      '1': 'platform',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Platform',
      '10': 'platform'
    },
    {'1': 'app_version', '3': 3, '4': 1, '5': 9, '10': 'appVersion'},
    {'1': 'device_id', '3': 4, '4': 1, '5': 9, '10': 'deviceId'},
    {'1': 'foreground', '3': 5, '4': 1, '5': 8, '10': 'foreground'},
    {'1': 'topics', '3': 6, '4': 3, '5': 9, '10': 'topics'},
  ],
};

/// Descriptor for `Hello`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List helloDescriptor = $convert.base64Decode(
    'CgVIZWxsbxIhCgxhY2Nlc3NfdG9rZW4YASABKAlSC2FjY2Vzc1Rva2VuEjYKCHBsYXRmb3JtGA'
    'IgASgOMhoudG9rdWx5LmNvbW1vbi52MS5QbGF0Zm9ybVIIcGxhdGZvcm0SHwoLYXBwX3ZlcnNp'
    'b24YAyABKAlSCmFwcFZlcnNpb24SGwoJZGV2aWNlX2lkGAQgASgJUghkZXZpY2VJZBIeCgpmb3'
    'JlZ3JvdW5kGAUgASgIUgpmb3JlZ3JvdW5kEhYKBnRvcGljcxgGIAMoCVIGdG9waWNz');

@$core.Deprecated('Use pingDescriptor instead')
const Ping$json = {
  '1': 'Ping',
  '2': [
    {'1': 'nonce', '3': 1, '4': 1, '5': 4, '10': 'nonce'},
  ],
};

/// Descriptor for `Ping`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pingDescriptor =
    $convert.base64Decode('CgRQaW5nEhQKBW5vbmNlGAEgASgEUgVub25jZQ==');

@$core.Deprecated('Use subscribeDescriptor instead')
const Subscribe$json = {
  '1': 'Subscribe',
  '2': [
    {'1': 'topics', '3': 1, '4': 3, '5': 9, '10': 'topics'},
  ],
};

/// Descriptor for `Subscribe`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List subscribeDescriptor =
    $convert.base64Decode('CglTdWJzY3JpYmUSFgoGdG9waWNzGAEgAygJUgZ0b3BpY3M=');

@$core.Deprecated('Use unsubscribeDescriptor instead')
const Unsubscribe$json = {
  '1': 'Unsubscribe',
  '2': [
    {'1': 'topics', '3': 1, '4': 3, '5': 9, '10': 'topics'},
  ],
};

/// Descriptor for `Unsubscribe`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsubscribeDescriptor = $convert
    .base64Decode('CgtVbnN1YnNjcmliZRIWCgZ0b3BpY3MYASADKAlSBnRvcGljcw==');

@$core.Deprecated('Use appStateDescriptor instead')
const AppState$json = {
  '1': 'AppState',
  '2': [
    {'1': 'foreground', '3': 1, '4': 1, '5': 8, '10': 'foreground'},
  ],
};

/// Descriptor for `AppState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List appStateDescriptor = $convert
    .base64Decode('CghBcHBTdGF0ZRIeCgpmb3JlZ3JvdW5kGAEgASgIUgpmb3JlZ3JvdW5k');

@$core.Deprecated('Use typingDescriptor instead')
const Typing$json = {
  '1': 'Typing',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'typing', '3': 2, '4': 1, '5': 8, '10': 'typing'},
  ],
};

/// Descriptor for `Typing`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List typingDescriptor = $convert.base64Decode(
    'CgZUeXBpbmcSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZXJzYXRpb25JZBIWCgZ0eX'
    'BpbmcYAiABKAhSBnR5cGluZw==');

@$core.Deprecated('Use conversationPresenceDescriptor instead')
const ConversationPresence$json = {
  '1': 'ConversationPresence',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'present', '3': 2, '4': 1, '5': 8, '10': 'present'},
  ],
};

/// Descriptor for `ConversationPresence`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List conversationPresenceDescriptor = $convert.base64Decode(
    'ChRDb252ZXJzYXRpb25QcmVzZW5jZRInCg9jb252ZXJzYXRpb25faWQYASABKAlSDmNvbnZlcn'
    'NhdGlvbklkEhgKB3ByZXNlbnQYAiABKAhSB3ByZXNlbnQ=');

@$core.Deprecated('Use serverFrameDescriptor instead')
const ServerFrame$json = {
  '1': 'ServerFrame',
  '2': [
    {'1': 'reply_to', '3': 1, '4': 1, '5': 4, '10': 'replyTo'},
    {'1': 'topic', '3': 2, '4': 1, '5': 9, '10': 'topic'},
    {
      '1': 'welcome',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Welcome',
      '9': 0,
      '10': 'welcome'
    },
    {
      '1': 'pong',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Pong',
      '9': 0,
      '10': 'pong'
    },
    {
      '1': 'ack',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Ack',
      '9': 0,
      '10': 'ack'
    },
    {
      '1': 'error',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Error',
      '9': 0,
      '10': 'error'
    },
    {
      '1': 'presence',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.PresenceEvent',
      '9': 0,
      '10': 'presence'
    },
    {
      '1': 'topic_stats',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.TopicStats',
      '9': 0,
      '10': 'topicStats'
    },
    {
      '1': 'event',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Event',
      '9': 0,
      '10': 'event'
    },
    {
      '1': 'unsubscribed',
      '3': 27,
      '4': 1,
      '5': 11,
      '6': '.tokuly.realtime.v1.Unsubscribed',
      '9': 0,
      '10': 'unsubscribed'
    },
  ],
  '8': [
    {'1': 'body'},
  ],
  '9': [
    {'1': 10, '2': 27},
  ],
};

/// Descriptor for `ServerFrame`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List serverFrameDescriptor = $convert.base64Decode(
    'CgtTZXJ2ZXJGcmFtZRIZCghyZXBseV90bxgBIAEoBFIHcmVwbHlUbxIUCgV0b3BpYxgCIAEoCV'
    'IFdG9waWMSNwoHd2VsY29tZRgDIAEoCzIbLnRva3VseS5yZWFsdGltZS52MS5XZWxjb21lSABS'
    'B3dlbGNvbWUSLgoEcG9uZxgEIAEoCzIYLnRva3VseS5yZWFsdGltZS52MS5Qb25nSABSBHBvbm'
    'cSKwoDYWNrGAUgASgLMhcudG9rdWx5LnJlYWx0aW1lLnYxLkFja0gAUgNhY2sSMQoFZXJyb3IY'
    'BiABKAsyGS50b2t1bHkucmVhbHRpbWUudjEuRXJyb3JIAFIFZXJyb3ISPwoIcHJlc2VuY2UYBy'
    'ABKAsyIS50b2t1bHkucmVhbHRpbWUudjEuUHJlc2VuY2VFdmVudEgAUghwcmVzZW5jZRJBCgt0'
    'b3BpY19zdGF0cxgIIAEoCzIeLnRva3VseS5yZWFsdGltZS52MS5Ub3BpY1N0YXRzSABSCnRvcG'
    'ljU3RhdHMSMQoFZXZlbnQYCSABKAsyGS50b2t1bHkucmVhbHRpbWUudjEuRXZlbnRIAFIFZXZl'
    'bnQSRgoMdW5zdWJzY3JpYmVkGBsgASgLMiAudG9rdWx5LnJlYWx0aW1lLnYxLlVuc3Vic2NyaW'
    'JlZEgAUgx1bnN1YnNjcmliZWRCBgoEYm9keUoECAoQGw==');

@$core.Deprecated('Use eventDescriptor instead')
const Event$json = {
  '1': 'Event',
  '2': [
    {'1': 'type', '3': 1, '4': 1, '5': 9, '10': 'type'},
    {'1': 'payload', '3': 2, '4': 1, '5': 12, '10': 'payload'},
  ],
};

/// Descriptor for `Event`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List eventDescriptor = $convert.base64Decode(
    'CgVFdmVudBISCgR0eXBlGAEgASgJUgR0eXBlEhgKB3BheWxvYWQYAiABKAxSB3BheWxvYWQ=');

@$core.Deprecated('Use welcomeDescriptor instead')
const Welcome$json = {
  '1': 'Welcome',
  '2': [
    {'1': 'connection_id', '3': 1, '4': 1, '5': 9, '10': 'connectionId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'server_time',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'serverTime'
    },
    {
      '1': 'ping_interval_seconds',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'pingIntervalSeconds'
    },
    {'1': 'transport', '3': 5, '4': 1, '5': 9, '10': 'transport'},
    {
      '1': 'moving_interval_seconds',
      '3': 6,
      '4': 1,
      '5': 5,
      '10': 'movingIntervalSeconds'
    },
    {
      '1': 'stationary_interval_seconds',
      '3': 7,
      '4': 1,
      '5': 5,
      '10': 'stationaryIntervalSeconds'
    },
    {'1': 'protocol_version', '3': 8, '4': 1, '5': 13, '10': 'protocolVersion'},
  ],
};

/// Descriptor for `Welcome`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List welcomeDescriptor = $convert.base64Decode(
    'CgdXZWxjb21lEiMKDWNvbm5lY3Rpb25faWQYASABKAlSDGNvbm5lY3Rpb25JZBIXCgd1c2VyX2'
    'lkGAIgASgJUgZ1c2VySWQSOwoLc2VydmVyX3RpbWUYAyABKAsyGi5nb29nbGUucHJvdG9idWYu'
    'VGltZXN0YW1wUgpzZXJ2ZXJUaW1lEjIKFXBpbmdfaW50ZXJ2YWxfc2Vjb25kcxgEIAEoBVITcG'
    'luZ0ludGVydmFsU2Vjb25kcxIcCgl0cmFuc3BvcnQYBSABKAlSCXRyYW5zcG9ydBI2Chdtb3Zp'
    'bmdfaW50ZXJ2YWxfc2Vjb25kcxgGIAEoBVIVbW92aW5nSW50ZXJ2YWxTZWNvbmRzEj4KG3N0YX'
    'Rpb25hcnlfaW50ZXJ2YWxfc2Vjb25kcxgHIAEoBVIZc3RhdGlvbmFyeUludGVydmFsU2Vjb25k'
    'cxIpChBwcm90b2NvbF92ZXJzaW9uGAggASgNUg9wcm90b2NvbFZlcnNpb24=');

@$core.Deprecated('Use pongDescriptor instead')
const Pong$json = {
  '1': 'Pong',
  '2': [
    {'1': 'nonce', '3': 1, '4': 1, '5': 4, '10': 'nonce'},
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

/// Descriptor for `Pong`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pongDescriptor = $convert.base64Decode(
    'CgRQb25nEhQKBW5vbmNlGAEgASgEUgVub25jZRI7CgtzZXJ2ZXJfdGltZRgCIAEoCzIaLmdvb2'
    'dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCnNlcnZlclRpbWU=');

@$core.Deprecated('Use ackDescriptor instead')
const Ack$json = {
  '1': 'Ack',
};

/// Descriptor for `Ack`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ackDescriptor = $convert.base64Decode('CgNBY2s=');

@$core.Deprecated('Use errorDescriptor instead')
const Error$json = {
  '1': 'Error',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
    {'1': 'message', '3': 2, '4': 1, '5': 9, '10': 'message'},
    {'1': 'fatal', '3': 3, '4': 1, '5': 8, '10': 'fatal'},
  ],
};

/// Descriptor for `Error`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List errorDescriptor = $convert.base64Decode(
    'CgVFcnJvchISCgRjb2RlGAEgASgJUgRjb2RlEhgKB21lc3NhZ2UYAiABKAlSB21lc3NhZ2USFA'
    'oFZmF0YWwYAyABKAhSBWZhdGFs');

@$core.Deprecated('Use presenceEventDescriptor instead')
const PresenceEvent$json = {
  '1': 'PresenceEvent',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'online', '3': 2, '4': 1, '5': 8, '10': 'online'},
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

/// Descriptor for `PresenceEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List presenceEventDescriptor = $convert.base64Decode(
    'Cg1QcmVzZW5jZUV2ZW50EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIWCgZvbmxpbmUYAiABKA'
    'hSBm9ubGluZRI8CgxsYXN0X3NlZW5fYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0'
    'YW1wUgpsYXN0U2VlbkF0');

@$core.Deprecated('Use unsubscribedDescriptor instead')
const Unsubscribed$json = {
  '1': 'Unsubscribed',
  '2': [
    {'1': 'topic', '3': 1, '4': 1, '5': 9, '10': 'topic'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `Unsubscribed`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsubscribedDescriptor = $convert.base64Decode(
    'CgxVbnN1YnNjcmliZWQSFAoFdG9waWMYASABKAlSBXRvcGljEhYKBnJlYXNvbhgCIAEoCVIGcm'
    'Vhc29u');

@$core.Deprecated('Use topicStatsDescriptor instead')
const TopicStats$json = {
  '1': 'TopicStats',
  '2': [
    {'1': 'subscriber_count', '3': 1, '4': 1, '5': 3, '10': 'subscriberCount'},
  ],
};

/// Descriptor for `TopicStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List topicStatsDescriptor = $convert.base64Decode(
    'CgpUb3BpY1N0YXRzEikKEHN1YnNjcmliZXJfY291bnQYASABKANSD3N1YnNjcmliZXJDb3VudA'
    '==');

const $core.Map<$core.String, $core.dynamic> RealtimeServiceBase$json = {
  '1': 'RealtimeService',
  '2': [
    {
      '1': 'GetEndpoints',
      '2': '.tokuly.realtime.v1.GetEndpointsRequest',
      '3': '.tokuly.realtime.v1.GetEndpointsResponse'
    },
  ],
};

@$core.Deprecated('Use realtimeServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    RealtimeServiceBase$messageJson = {
  '.tokuly.realtime.v1.GetEndpointsRequest': GetEndpointsRequest$json,
  '.tokuly.realtime.v1.GetEndpointsResponse': GetEndpointsResponse$json,
};

/// Descriptor for `RealtimeService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List realtimeServiceDescriptor = $convert.base64Decode(
    'Cg9SZWFsdGltZVNlcnZpY2USYQoMR2V0RW5kcG9pbnRzEicudG9rdWx5LnJlYWx0aW1lLnYxLk'
    'dldEVuZHBvaW50c1JlcXVlc3QaKC50b2t1bHkucmVhbHRpbWUudjEuR2V0RW5kcG9pbnRzUmVz'
    'cG9uc2U=');
