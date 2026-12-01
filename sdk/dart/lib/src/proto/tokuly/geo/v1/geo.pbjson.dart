// This is a generated file - do not edit.
//
// Generated from tokuly/geo/v1/geo.proto.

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
import '../../identity/v1/identity.pbjson.dart' as $2;

@$core.Deprecated('Use activityDescriptor instead')
const Activity$json = {
  '1': 'Activity',
  '2': [
    {'1': 'ACTIVITY_UNSPECIFIED', '2': 0},
    {'1': 'ACTIVITY_STILL', '2': 1},
    {'1': 'ACTIVITY_WALKING', '2': 2},
    {'1': 'ACTIVITY_RUNNING', '2': 3},
    {'1': 'ACTIVITY_CYCLING', '2': 4},
    {'1': 'ACTIVITY_DRIVING', '2': 5},
    {'1': 'ACTIVITY_TRAIN', '2': 6},
    {'1': 'ACTIVITY_FLYING', '2': 7},
    {'1': 'ACTIVITY_BOAT', '2': 8},
  ],
};

/// Descriptor for `Activity`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List activityDescriptor = $convert.base64Decode(
    'CghBY3Rpdml0eRIYChRBQ1RJVklUWV9VTlNQRUNJRklFRBAAEhIKDkFDVElWSVRZX1NUSUxMEA'
    'ESFAoQQUNUSVZJVFlfV0FMS0lORxACEhQKEEFDVElWSVRZX1JVTk5JTkcQAxIUChBBQ1RJVklU'
    'WV9DWUNMSU5HEAQSFAoQQUNUSVZJVFlfRFJJVklORxAFEhIKDkFDVElWSVRZX1RSQUlOEAYSEw'
    'oPQUNUSVZJVFlfRkxZSU5HEAcSEQoNQUNUSVZJVFlfQk9BVBAI');

@$core.Deprecated('Use ghostModeDescriptor instead')
const GhostMode$json = {
  '1': 'GhostMode',
  '2': [
    {'1': 'GHOST_MODE_UNSPECIFIED', '2': 0},
    {'1': 'GHOST_MODE_PRECISE', '2': 1},
    {'1': 'GHOST_MODE_BLURRED', '2': 2},
    {'1': 'GHOST_MODE_FROZEN', '2': 3},
  ],
};

/// Descriptor for `GhostMode`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List ghostModeDescriptor = $convert.base64Decode(
    'CglHaG9zdE1vZGUSGgoWR0hPU1RfTU9ERV9VTlNQRUNJRklFRBAAEhYKEkdIT1NUX01PREVfUF'
    'JFQ0lTRRABEhYKEkdIT1NUX01PREVfQkxVUlJFRBACEhUKEUdIT1NUX01PREVfRlJPWkVOEAM=');

@$core.Deprecated('Use placeLabelDescriptor instead')
const PlaceLabel$json = {
  '1': 'PlaceLabel',
  '2': [
    {'1': 'PLACE_LABEL_UNSPECIFIED', '2': 0},
    {'1': 'PLACE_LABEL_HOME', '2': 1},
    {'1': 'PLACE_LABEL_WORK', '2': 2},
    {'1': 'PLACE_LABEL_SCHOOL', '2': 3},
    {'1': 'PLACE_LABEL_CUSTOM', '2': 4},
  ],
};

/// Descriptor for `PlaceLabel`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List placeLabelDescriptor = $convert.base64Decode(
    'CgpQbGFjZUxhYmVsEhsKF1BMQUNFX0xBQkVMX1VOU1BFQ0lGSUVEEAASFAoQUExBQ0VfTEFCRU'
    'xfSE9NRRABEhQKEFBMQUNFX0xBQkVMX1dPUksQAhIWChJQTEFDRV9MQUJFTF9TQ0hPT0wQAxIW'
    'ChJQTEFDRV9MQUJFTF9DVVNUT00QBA==');

@$core.Deprecated('Use placeSuggestionSourceDescriptor instead')
const PlaceSuggestionSource$json = {
  '1': 'PlaceSuggestionSource',
  '2': [
    {'1': 'PLACE_SUGGESTION_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'PLACE_SUGGESTION_SOURCE_STAYS', '2': 1},
    {'1': 'PLACE_SUGGESTION_SOURCE_IMPORT', '2': 2},
  ],
};

/// Descriptor for `PlaceSuggestionSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List placeSuggestionSourceDescriptor = $convert.base64Decode(
    'ChVQbGFjZVN1Z2dlc3Rpb25Tb3VyY2USJwojUExBQ0VfU1VHR0VTVElPTl9TT1VSQ0VfVU5TUE'
    'VDSUZJRUQQABIhCh1QTEFDRV9TVUdHRVNUSU9OX1NPVVJDRV9TVEFZUxABEiIKHlBMQUNFX1NV'
    'R0dFU1RJT05fU09VUkNFX0lNUE9SVBAC');

@$core.Deprecated('Use regionKindDescriptor instead')
const RegionKind$json = {
  '1': 'RegionKind',
  '2': [
    {'1': 'REGION_KIND_UNSPECIFIED', '2': 0},
    {'1': 'REGION_KIND_WORLD', '2': 1},
    {'1': 'REGION_KIND_COUNTRY', '2': 2},
    {'1': 'REGION_KIND_ADMIN1', '2': 3},
    {'1': 'REGION_KIND_CITY', '2': 4},
  ],
};

/// Descriptor for `RegionKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List regionKindDescriptor = $convert.base64Decode(
    'CgpSZWdpb25LaW5kEhsKF1JFR0lPTl9LSU5EX1VOU1BFQ0lGSUVEEAASFQoRUkVHSU9OX0tJTk'
    'RfV09STEQQARIXChNSRUdJT05fS0lORF9DT1VOVFJZEAISFgoSUkVHSU9OX0tJTkRfQURNSU4x'
    'EAMSFAoQUkVHSU9OX0tJTkRfQ0lUWRAE');

@$core.Deprecated('Use leaderboardScopeDescriptor instead')
const LeaderboardScope$json = {
  '1': 'LeaderboardScope',
  '2': [
    {'1': 'LEADERBOARD_SCOPE_UNSPECIFIED', '2': 0},
    {'1': 'LEADERBOARD_SCOPE_FRIENDS', '2': 1},
    {'1': 'LEADERBOARD_SCOPE_GLOBAL', '2': 2},
  ],
};

/// Descriptor for `LeaderboardScope`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List leaderboardScopeDescriptor = $convert.base64Decode(
    'ChBMZWFkZXJib2FyZFNjb3BlEiEKHUxFQURFUkJPQVJEX1NDT1BFX1VOU1BFQ0lGSUVEEAASHQ'
    'oZTEVBREVSQk9BUkRfU0NPUEVfRlJJRU5EUxABEhwKGExFQURFUkJPQVJEX1NDT1BFX0dMT0JB'
    'TBAC');

@$core.Deprecated('Use importStatusDescriptor instead')
const ImportStatus$json = {
  '1': 'ImportStatus',
  '2': [
    {'1': 'IMPORT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'IMPORT_STATUS_QUEUED', '2': 1},
    {'1': 'IMPORT_STATUS_READING', '2': 2},
    {'1': 'IMPORT_STATUS_COMPLETED', '2': 3},
    {'1': 'IMPORT_STATUS_FAILED', '2': 4},
    {'1': 'IMPORT_STATUS_CANCELLED', '2': 5},
    {'1': 'IMPORT_STATUS_UNDONE', '2': 6},
  ],
};

/// Descriptor for `ImportStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List importStatusDescriptor = $convert.base64Decode(
    'CgxJbXBvcnRTdGF0dXMSHQoZSU1QT1JUX1NUQVRVU19VTlNQRUNJRklFRBAAEhgKFElNUE9SVF'
    '9TVEFUVVNfUVVFVUVEEAESGQoVSU1QT1JUX1NUQVRVU19SRUFESU5HEAISGwoXSU1QT1JUX1NU'
    'QVRVU19DT01QTEVURUQQAxIYChRJTVBPUlRfU1RBVFVTX0ZBSUxFRBAEEhsKF0lNUE9SVF9TVE'
    'FUVVNfQ0FOQ0VMTEVEEAUSGAoUSU1QT1JUX1NUQVRVU19VTkRPTkUQBg==');

@$core.Deprecated('Use importFormatDescriptor instead')
const ImportFormat$json = {
  '1': 'ImportFormat',
  '2': [
    {'1': 'IMPORT_FORMAT_UNSPECIFIED', '2': 0},
    {'1': 'IMPORT_FORMAT_TAKEOUT_RECORDS', '2': 1},
    {'1': 'IMPORT_FORMAT_TAKEOUT_SEMANTIC', '2': 2},
    {'1': 'IMPORT_FORMAT_TIMELINE_ANDROID', '2': 3},
    {'1': 'IMPORT_FORMAT_TIMELINE_IOS', '2': 4},
    {'1': 'IMPORT_FORMAT_GPX', '2': 5},
  ],
};

/// Descriptor for `ImportFormat`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List importFormatDescriptor = $convert.base64Decode(
    'CgxJbXBvcnRGb3JtYXQSHQoZSU1QT1JUX0ZPUk1BVF9VTlNQRUNJRklFRBAAEiEKHUlNUE9SVF'
    '9GT1JNQVRfVEFLRU9VVF9SRUNPUkRTEAESIgoeSU1QT1JUX0ZPUk1BVF9UQUtFT1VUX1NFTUFO'
    'VElDEAISIgoeSU1QT1JUX0ZPUk1BVF9USU1FTElORV9BTkRST0lEEAMSHgoaSU1QT1JUX0ZPUk'
    '1BVF9USU1FTElORV9JT1MQBBIVChFJTVBPUlRfRk9STUFUX0dQWBAF');

@$core.Deprecated('Use travelModeDescriptor instead')
const TravelMode$json = {
  '1': 'TravelMode',
  '2': [
    {'1': 'TRAVEL_MODE_UNSPECIFIED', '2': 0},
    {'1': 'TRAVEL_MODE_WALK', '2': 1},
    {'1': 'TRAVEL_MODE_BICYCLE', '2': 2},
    {'1': 'TRAVEL_MODE_DRIVE', '2': 3},
    {'1': 'TRAVEL_MODE_TRANSIT', '2': 4},
  ],
};

/// Descriptor for `TravelMode`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List travelModeDescriptor = $convert.base64Decode(
    'CgpUcmF2ZWxNb2RlEhsKF1RSQVZFTF9NT0RFX1VOU1BFQ0lGSUVEEAASFAoQVFJBVkVMX01PRE'
    'VfV0FMSxABEhcKE1RSQVZFTF9NT0RFX0JJQ1lDTEUQAhIVChFUUkFWRUxfTU9ERV9EUklWRRAD'
    'EhcKE1RSQVZFTF9NT0RFX1RSQU5TSVQQBA==');

@$core.Deprecated('Use tripStatusDescriptor instead')
const TripStatus$json = {
  '1': 'TripStatus',
  '2': [
    {'1': 'TRIP_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'TRIP_STATUS_ACTIVE', '2': 1},
    {'1': 'TRIP_STATUS_ARRIVED', '2': 2},
    {'1': 'TRIP_STATUS_CANCELLED', '2': 3},
  ],
};

/// Descriptor for `TripStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List tripStatusDescriptor = $convert.base64Decode(
    'CgpUcmlwU3RhdHVzEhsKF1RSSVBfU1RBVFVTX1VOU1BFQ0lGSUVEEAASFgoSVFJJUF9TVEFUVV'
    'NfQUNUSVZFEAESFwoTVFJJUF9TVEFUVVNfQVJSSVZFRBACEhkKFVRSSVBfU1RBVFVTX0NBTkNF'
    'TExFRBAD');

@$core.Deprecated('Use alertTriggerDescriptor instead')
const AlertTrigger$json = {
  '1': 'AlertTrigger',
  '2': [
    {'1': 'ALERT_TRIGGER_UNSPECIFIED', '2': 0},
    {'1': 'ALERT_TRIGGER_ARRIVE', '2': 1},
    {'1': 'ALERT_TRIGGER_LEAVE', '2': 2},
  ],
};

/// Descriptor for `AlertTrigger`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List alertTriggerDescriptor = $convert.base64Decode(
    'CgxBbGVydFRyaWdnZXISHQoZQUxFUlRfVFJJR0dFUl9VTlNQRUNJRklFRBAAEhgKFEFMRVJUX1'
    'RSSUdHRVJfQVJSSVZFEAESFwoTQUxFUlRfVFJJR0dFUl9MRUFWRRAC');

@$core.Deprecated('Use alertStatusDescriptor instead')
const AlertStatus$json = {
  '1': 'AlertStatus',
  '2': [
    {'1': 'ALERT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'ALERT_STATUS_PENDING_APPROVAL', '2': 1},
    {'1': 'ALERT_STATUS_ACTIVE', '2': 2},
    {'1': 'ALERT_STATUS_DECLINED', '2': 3},
    {'1': 'ALERT_STATUS_FIRED', '2': 4},
    {'1': 'ALERT_STATUS_EXPIRED', '2': 5},
  ],
};

/// Descriptor for `AlertStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List alertStatusDescriptor = $convert.base64Decode(
    'CgtBbGVydFN0YXR1cxIcChhBTEVSVF9TVEFUVVNfVU5TUEVDSUZJRUQQABIhCh1BTEVSVF9TVE'
    'FUVVNfUEVORElOR19BUFBST1ZBTBABEhcKE0FMRVJUX1NUQVRVU19BQ1RJVkUQAhIZChVBTEVS'
    'VF9TVEFUVVNfREVDTElORUQQAxIWChJBTEVSVF9TVEFUVVNfRklSRUQQBBIYChRBTEVSVF9TVE'
    'FUVVNfRVhQSVJFRBAF');

@$core.Deprecated('Use locationSampleDescriptor instead')
const LocationSample$json = {
  '1': 'LocationSample',
  '2': [
    {
      '1': 'position',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'position'
    },
    {'1': 'accuracy_meters', '3': 2, '4': 1, '5': 1, '10': 'accuracyMeters'},
    {
      '1': 'altitude_meters',
      '3': 3,
      '4': 1,
      '5': 1,
      '9': 0,
      '10': 'altitudeMeters',
      '17': true
    },
    {
      '1': 'speed_mps',
      '3': 4,
      '4': 1,
      '5': 1,
      '9': 1,
      '10': 'speedMps',
      '17': true
    },
    {
      '1': 'heading_degrees',
      '3': 5,
      '4': 1,
      '5': 1,
      '9': 2,
      '10': 'headingDegrees',
      '17': true
    },
    {
      '1': 'recorded_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'recordedAt'
    },
    {
      '1': 'battery_percent',
      '3': 7,
      '4': 1,
      '5': 5,
      '9': 3,
      '10': 'batteryPercent',
      '17': true
    },
    {
      '1': 'charging',
      '3': 8,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'charging',
      '17': true
    },
    {
      '1': 'activity',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.Activity',
      '10': 'activity'
    },
    {'1': 'mocked', '3': 10, '4': 1, '5': 8, '10': 'mocked'},
    {'1': 'foreground', '3': 11, '4': 1, '5': 8, '10': 'foreground'},
    {'1': 'sequence', '3': 12, '4': 1, '5': 4, '10': 'sequence'},
  ],
  '8': [
    {'1': '_altitude_meters'},
    {'1': '_speed_mps'},
    {'1': '_heading_degrees'},
    {'1': '_battery_percent'},
    {'1': '_charging'},
  ],
};

/// Descriptor for `LocationSample`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List locationSampleDescriptor = $convert.base64Decode(
    'Cg5Mb2NhdGlvblNhbXBsZRI0Cghwb3NpdGlvbhgBIAEoCzIYLnRva3VseS5jb21tb24udjEuTG'
    'F0TG5nUghwb3NpdGlvbhInCg9hY2N1cmFjeV9tZXRlcnMYAiABKAFSDmFjY3VyYWN5TWV0ZXJz'
    'EiwKD2FsdGl0dWRlX21ldGVycxgDIAEoAUgAUg5hbHRpdHVkZU1ldGVyc4gBARIgCglzcGVlZF'
    '9tcHMYBCABKAFIAVIIc3BlZWRNcHOIAQESLAoPaGVhZGluZ19kZWdyZWVzGAUgASgBSAJSDmhl'
    'YWRpbmdEZWdyZWVziAEBEjsKC3JlY29yZGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLl'
    'RpbWVzdGFtcFIKcmVjb3JkZWRBdBIsCg9iYXR0ZXJ5X3BlcmNlbnQYByABKAVIA1IOYmF0dGVy'
    'eVBlcmNlbnSIAQESHwoIY2hhcmdpbmcYCCABKAhIBFIIY2hhcmdpbmeIAQESMwoIYWN0aXZpdH'
    'kYCSABKA4yFy50b2t1bHkuZ2VvLnYxLkFjdGl2aXR5UghhY3Rpdml0eRIWCgZtb2NrZWQYCiAB'
    'KAhSBm1vY2tlZBIeCgpmb3JlZ3JvdW5kGAsgASgIUgpmb3JlZ3JvdW5kEhoKCHNlcXVlbmNlGA'
    'wgASgEUghzZXF1ZW5jZUISChBfYWx0aXR1ZGVfbWV0ZXJzQgwKCl9zcGVlZF9tcHNCEgoQX2hl'
    'YWRpbmdfZGVncmVlc0ISChBfYmF0dGVyeV9wZXJjZW50QgsKCV9jaGFyZ2luZw==');

@$core.Deprecated('Use reportLocationsRequestDescriptor instead')
const ReportLocationsRequest$json = {
  '1': 'ReportLocationsRequest',
  '2': [
    {
      '1': 'samples',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.LocationSample',
      '8': {},
      '10': 'samples'
    },
  ],
};

/// Descriptor for `ReportLocationsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportLocationsRequestDescriptor = $convert.base64Decode(
    'ChZSZXBvcnRMb2NhdGlvbnNSZXF1ZXN0ElYKB3NhbXBsZXMYASADKAsyHS50b2t1bHkuZ2VvLn'
    'YxLkxvY2F0aW9uU2FtcGxlQh26SAaSAQMQ9AOCtRgQVE9PX01BTllfU0FNUExFU1IHc2FtcGxl'
    'cw==');

@$core.Deprecated('Use reportLocationsResponseDescriptor instead')
const ReportLocationsResponse$json = {
  '1': 'ReportLocationsResponse',
  '2': [
    {
      '1': 'moving_interval_seconds',
      '3': 1,
      '4': 1,
      '5': 5,
      '10': 'movingIntervalSeconds'
    },
    {
      '1': 'stationary_interval_seconds',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'stationaryIntervalSeconds'
    },
    {'1': 'accepted_count', '3': 3, '4': 1, '5': 5, '10': 'acceptedCount'},
  ],
};

/// Descriptor for `ReportLocationsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reportLocationsResponseDescriptor = $convert.base64Decode(
    'ChdSZXBvcnRMb2NhdGlvbnNSZXNwb25zZRI2Chdtb3ZpbmdfaW50ZXJ2YWxfc2Vjb25kcxgBIA'
    'EoBVIVbW92aW5nSW50ZXJ2YWxTZWNvbmRzEj4KG3N0YXRpb25hcnlfaW50ZXJ2YWxfc2Vjb25k'
    'cxgCIAEoBVIZc3RhdGlvbmFyeUludGVydmFsU2Vjb25kcxIlCg5hY2NlcHRlZF9jb3VudBgDIA'
    'EoBVINYWNjZXB0ZWRDb3VudA==');

@$core.Deprecated('Use stopSharingRequestDescriptor instead')
const StopSharingRequest$json = {
  '1': 'StopSharingRequest',
  '2': [
    {
      '1': 'stopped_at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'stoppedAt'
    },
    {'1': 'sequence', '3': 2, '4': 1, '5': 4, '10': 'sequence'},
  ],
};

/// Descriptor for `StopSharingRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stopSharingRequestDescriptor = $convert.base64Decode(
    'ChJTdG9wU2hhcmluZ1JlcXVlc3QSOQoKc3RvcHBlZF9hdBgBIAEoCzIaLmdvb2dsZS5wcm90b2'
    'J1Zi5UaW1lc3RhbXBSCXN0b3BwZWRBdBIaCghzZXF1ZW5jZRgCIAEoBFIIc2VxdWVuY2U=');

@$core.Deprecated('Use stopSharingResponseDescriptor instead')
const StopSharingResponse$json = {
  '1': 'StopSharingResponse',
};

/// Descriptor for `StopSharingResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stopSharingResponseDescriptor =
    $convert.base64Decode('ChNTdG9wU2hhcmluZ1Jlc3BvbnNl');

@$core.Deprecated('Use friendLocationDescriptor instead')
const FriendLocation$json = {
  '1': 'FriendLocation',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'position',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'position'
    },
    {'1': 'accuracy_meters', '3': 3, '4': 1, '5': 1, '10': 'accuracyMeters'},
    {'1': 'speed_mps', '3': 4, '4': 1, '5': 1, '10': 'speedMps'},
    {'1': 'heading_degrees', '3': 5, '4': 1, '5': 1, '10': 'headingDegrees'},
    {
      '1': 'recorded_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'recordedAt'
    },
    {
      '1': 'battery_percent',
      '3': 7,
      '4': 1,
      '5': 5,
      '9': 0,
      '10': 'batteryPercent',
      '17': true
    },
    {'1': 'charging', '3': 8, '4': 1, '5': 8, '10': 'charging'},
    {
      '1': 'activity',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.Activity',
      '10': 'activity'
    },
    {
      '1': 'precision',
      '3': 10,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.GhostMode',
      '10': 'precision'
    },
    {
      '1': 'stationary_since',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'stationarySince'
    },
    {
      '1': 'place_label',
      '3': 12,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceLabel',
      '10': 'placeLabel'
    },
    {'1': 'place_name', '3': 13, '4': 1, '5': 9, '10': 'placeName'},
    {'1': 'place_emoji', '3': 14, '4': 1, '5': 9, '10': 'placeEmoji'},
    {'1': 'locality', '3': 15, '4': 1, '5': 9, '10': 'locality'},
    {'1': 'country_code', '3': 16, '4': 1, '5': 9, '10': 'countryCode'},
    {'1': 'online', '3': 17, '4': 1, '5': 8, '10': 'online'},
    {'1': 'sleeping', '3': 18, '4': 1, '5': 8, '10': 'sleeping'},
    {
      '1': 'sleeping_since',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'sleepingSince'
    },
    {'1': 'time_zone', '3': 20, '4': 1, '5': 9, '10': 'timeZone'},
    {
      '1': 'temperature_celsius',
      '3': 21,
      '4': 1,
      '5': 1,
      '9': 1,
      '10': 'temperatureCelsius',
      '17': true
    },
    {'1': 'weather_icon', '3': 22, '4': 1, '5': 9, '10': 'weatherIcon'},
    {
      '1': 'status',
      '3': 23,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.Status',
      '10': 'status'
    },
    {'1': 'trip_id', '3': 24, '4': 1, '5': 9, '10': 'tripId'},
    {'1': 'sharing_paused', '3': 25, '4': 1, '5': 8, '10': 'sharingPaused'},
  ],
  '8': [
    {'1': '_battery_percent'},
    {'1': '_temperature_celsius'},
  ],
};

/// Descriptor for `FriendLocation`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List friendLocationDescriptor = $convert.base64Decode(
    'Cg5GcmllbmRMb2NhdGlvbhIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSNAoIcG9zaXRpb24YAi'
    'ABKAsyGC50b2t1bHkuY29tbW9uLnYxLkxhdExuZ1IIcG9zaXRpb24SJwoPYWNjdXJhY3lfbWV0'
    'ZXJzGAMgASgBUg5hY2N1cmFjeU1ldGVycxIbCglzcGVlZF9tcHMYBCABKAFSCHNwZWVkTXBzEi'
    'cKD2hlYWRpbmdfZGVncmVlcxgFIAEoAVIOaGVhZGluZ0RlZ3JlZXMSOwoLcmVjb3JkZWRfYXQY'
    'BiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpyZWNvcmRlZEF0EiwKD2JhdHRlcn'
    'lfcGVyY2VudBgHIAEoBUgAUg5iYXR0ZXJ5UGVyY2VudIgBARIaCghjaGFyZ2luZxgIIAEoCFII'
    'Y2hhcmdpbmcSMwoIYWN0aXZpdHkYCSABKA4yFy50b2t1bHkuZ2VvLnYxLkFjdGl2aXR5UghhY3'
    'Rpdml0eRI2CglwcmVjaXNpb24YCiABKA4yGC50b2t1bHkuZ2VvLnYxLkdob3N0TW9kZVIJcHJl'
    'Y2lzaW9uEkUKEHN0YXRpb25hcnlfc2luY2UYCyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZX'
    'N0YW1wUg9zdGF0aW9uYXJ5U2luY2USOgoLcGxhY2VfbGFiZWwYDCABKA4yGS50b2t1bHkuZ2Vv'
    'LnYxLlBsYWNlTGFiZWxSCnBsYWNlTGFiZWwSHQoKcGxhY2VfbmFtZRgNIAEoCVIJcGxhY2VOYW'
    '1lEh8KC3BsYWNlX2Vtb2ppGA4gASgJUgpwbGFjZUVtb2ppEhoKCGxvY2FsaXR5GA8gASgJUghs'
    'b2NhbGl0eRIhCgxjb3VudHJ5X2NvZGUYECABKAlSC2NvdW50cnlDb2RlEhYKBm9ubGluZRgRIA'
    'EoCFIGb25saW5lEhoKCHNsZWVwaW5nGBIgASgIUghzbGVlcGluZxJBCg5zbGVlcGluZ19zaW5j'
    'ZRgTIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSDXNsZWVwaW5nU2luY2USGwoJdG'
    'ltZV96b25lGBQgASgJUgh0aW1lWm9uZRI0ChN0ZW1wZXJhdHVyZV9jZWxzaXVzGBUgASgBSAFS'
    'EnRlbXBlcmF0dXJlQ2Vsc2l1c4gBARIhCgx3ZWF0aGVyX2ljb24YFiABKAlSC3dlYXRoZXJJY2'
    '9uEjIKBnN0YXR1cxgXIAEoCzIaLnRva3VseS5pZGVudGl0eS52MS5TdGF0dXNSBnN0YXR1cxIX'
    'Cgd0cmlwX2lkGBggASgJUgZ0cmlwSWQSJQoOc2hhcmluZ19wYXVzZWQYGSABKAhSDXNoYXJpbm'
    'dQYXVzZWRCEgoQX2JhdHRlcnlfcGVyY2VudEIWChRfdGVtcGVyYXR1cmVfY2Vsc2l1cw==');

@$core.Deprecated('Use listFriendLocationsRequestDescriptor instead')
const ListFriendLocationsRequest$json = {
  '1': 'ListFriendLocationsRequest',
};

/// Descriptor for `ListFriendLocationsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendLocationsRequestDescriptor =
    $convert.base64Decode('ChpMaXN0RnJpZW5kTG9jYXRpb25zUmVxdWVzdA==');

@$core.Deprecated('Use listFriendLocationsResponseDescriptor instead')
const ListFriendLocationsResponse$json = {
  '1': 'ListFriendLocationsResponse',
  '2': [
    {
      '1': 'locations',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.FriendLocation',
      '10': 'locations'
    },
    {
      '1': 'server_time',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'serverTime'
    },
    {'1': 'removal_sequence', '3': 3, '4': 1, '5': 3, '10': 'removalSequence'},
  ],
};

/// Descriptor for `ListFriendLocationsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendLocationsResponseDescriptor = $convert.base64Decode(
    'ChtMaXN0RnJpZW5kTG9jYXRpb25zUmVzcG9uc2USOwoJbG9jYXRpb25zGAEgAygLMh0udG9rdW'
    'x5Lmdlby52MS5GcmllbmRMb2NhdGlvblIJbG9jYXRpb25zEjsKC3NlcnZlcl90aW1lGAIgASgL'
    'MhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKc2VydmVyVGltZRIpChByZW1vdmFsX3NlcX'
    'VlbmNlGAMgASgDUg9yZW1vdmFsU2VxdWVuY2U=');

@$core.Deprecated('Use watchFriendLocationsRequestDescriptor instead')
const WatchFriendLocationsRequest$json = {
  '1': 'WatchFriendLocationsRequest',
};

/// Descriptor for `WatchFriendLocationsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchFriendLocationsRequestDescriptor =
    $convert.base64Decode('ChtXYXRjaEZyaWVuZExvY2F0aW9uc1JlcXVlc3Q=');

@$core.Deprecated('Use watchFriendLocationsResponseDescriptor instead')
const WatchFriendLocationsResponse$json = {
  '1': 'WatchFriendLocationsResponse',
  '2': [
    {
      '1': 'snapshot',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.ListFriendLocationsResponse',
      '9': 0,
      '10': 'snapshot'
    },
    {
      '1': 'location',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.FriendLocation',
      '9': 0,
      '10': 'location'
    },
    {
      '1': 'removed_user_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'removedUserId'
    },
  ],
  '8': [
    {'1': 'update'},
  ],
};

/// Descriptor for `WatchFriendLocationsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchFriendLocationsResponseDescriptor = $convert.base64Decode(
    'ChxXYXRjaEZyaWVuZExvY2F0aW9uc1Jlc3BvbnNlEkgKCHNuYXBzaG90GAEgASgLMioudG9rdW'
    'x5Lmdlby52MS5MaXN0RnJpZW5kTG9jYXRpb25zUmVzcG9uc2VIAFIIc25hcHNob3QSOwoIbG9j'
    'YXRpb24YAiABKAsyHS50b2t1bHkuZ2VvLnYxLkZyaWVuZExvY2F0aW9uSABSCGxvY2F0aW9uEi'
    'gKD3JlbW92ZWRfdXNlcl9pZBgDIAEoCUgAUg1yZW1vdmVkVXNlcklkQggKBnVwZGF0ZQ==');

@$core.Deprecated('Use getMyLocationRequestDescriptor instead')
const GetMyLocationRequest$json = {
  '1': 'GetMyLocationRequest',
};

/// Descriptor for `GetMyLocationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMyLocationRequestDescriptor =
    $convert.base64Decode('ChRHZXRNeUxvY2F0aW9uUmVxdWVzdA==');

@$core.Deprecated('Use getMyLocationResponseDescriptor instead')
const GetMyLocationResponse$json = {
  '1': 'GetMyLocationResponse',
  '2': [
    {
      '1': 'location',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.FriendLocation',
      '10': 'location'
    },
    {'1': 'sharing', '3': 2, '4': 1, '5': 8, '10': 'sharing'},
  ],
};

/// Descriptor for `GetMyLocationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMyLocationResponseDescriptor = $convert.base64Decode(
    'ChVHZXRNeUxvY2F0aW9uUmVzcG9uc2USOQoIbG9jYXRpb24YASABKAsyHS50b2t1bHkuZ2VvLn'
    'YxLkZyaWVuZExvY2F0aW9uUghsb2NhdGlvbhIYCgdzaGFyaW5nGAIgASgIUgdzaGFyaW5n');

@$core.Deprecated('Use ghostSettingDescriptor instead')
const GhostSetting$json = {
  '1': 'GhostSetting',
  '2': [
    {
      '1': 'mode',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.GhostMode',
      '10': 'mode'
    },
    {
      '1': 'since',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'since'
    },
    {
      '1': 'until',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'until'
    },
  ],
};

/// Descriptor for `GhostSetting`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ghostSettingDescriptor = $convert.base64Decode(
    'CgxHaG9zdFNldHRpbmcSLAoEbW9kZRgBIAEoDjIYLnRva3VseS5nZW8udjEuR2hvc3RNb2RlUg'
    'Rtb2RlEjAKBXNpbmNlGAIgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIFc2luY2US'
    'MAoFdW50aWwYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgV1bnRpbA==');

@$core.Deprecated('Use getGhostSettingsRequestDescriptor instead')
const GetGhostSettingsRequest$json = {
  '1': 'GetGhostSettingsRequest',
};

/// Descriptor for `GetGhostSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getGhostSettingsRequestDescriptor =
    $convert.base64Decode('ChdHZXRHaG9zdFNldHRpbmdzUmVxdWVzdA==');

@$core.Deprecated('Use getGhostSettingsResponseDescriptor instead')
const GetGhostSettingsResponse$json = {
  '1': 'GetGhostSettingsResponse',
  '2': [
    {
      '1': 'everyone',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.GhostSetting',
      '10': 'everyone'
    },
    {
      '1': 'overrides',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.GetGhostSettingsResponse.OverridesEntry',
      '10': 'overrides'
    },
  ],
  '3': [GetGhostSettingsResponse_OverridesEntry$json],
};

@$core.Deprecated('Use getGhostSettingsResponseDescriptor instead')
const GetGhostSettingsResponse_OverridesEntry$json = {
  '1': 'OverridesEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {
      '1': 'value',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.GhostSetting',
      '10': 'value'
    },
  ],
  '7': {'7': true},
};

/// Descriptor for `GetGhostSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getGhostSettingsResponseDescriptor = $convert.base64Decode(
    'ChhHZXRHaG9zdFNldHRpbmdzUmVzcG9uc2USNwoIZXZlcnlvbmUYASABKAsyGy50b2t1bHkuZ2'
    'VvLnYxLkdob3N0U2V0dGluZ1IIZXZlcnlvbmUSVAoJb3ZlcnJpZGVzGAIgAygLMjYudG9rdWx5'
    'Lmdlby52MS5HZXRHaG9zdFNldHRpbmdzUmVzcG9uc2UuT3ZlcnJpZGVzRW50cnlSCW92ZXJyaW'
    'RlcxpZCg5PdmVycmlkZXNFbnRyeRIQCgNrZXkYASABKAlSA2tleRIxCgV2YWx1ZRgCIAEoCzIb'
    'LnRva3VseS5nZW8udjEuR2hvc3RTZXR0aW5nUgV2YWx1ZToCOAE=');

@$core.Deprecated('Use setGhostModeRequestDescriptor instead')
const SetGhostModeRequest$json = {
  '1': 'SetGhostModeRequest',
  '2': [
    {'1': 'user_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
    {
      '1': 'mode',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.GhostMode',
      '10': 'mode'
    },
    {
      '1': 'duration_seconds',
      '3': 3,
      '4': 1,
      '5': 5,
      '8': {},
      '10': 'durationSeconds'
    },
  ],
};

/// Descriptor for `SetGhostModeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setGhostModeRequestDescriptor = $convert.base64Decode(
    'ChNTZXRHaG9zdE1vZGVSZXF1ZXN0EloKCHVzZXJfaWRzGAEgAygJQj+6SA2SAQoQyAEiBXIDsA'
    'EBgrUYDlRPT19NQU5ZX1VTRVJTirUYGQoLc3RyaW5nLnV1aWQSCklOVkFMSURfSURSB3VzZXJJ'
    'ZHMSLAoEbW9kZRgCIAEoDjIYLnRva3VseS5nZW8udjEuR2hvc3RNb2RlUgRtb2RlEksKEGR1cm'
    'F0aW9uX3NlY29uZHMYAyABKAVCILpICRoHGICangEoAIK1GBBJTlZBTElEX0RVUkFUSU9OUg9k'
    'dXJhdGlvblNlY29uZHM=');

@$core.Deprecated('Use setGhostModeResponseDescriptor instead')
const SetGhostModeResponse$json = {
  '1': 'SetGhostModeResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.GetGhostSettingsResponse',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `SetGhostModeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setGhostModeResponseDescriptor = $convert.base64Decode(
    'ChRTZXRHaG9zdE1vZGVSZXNwb25zZRJDCghzZXR0aW5ncxgBIAEoCzInLnRva3VseS5nZW8udj'
    'EuR2V0R2hvc3RTZXR0aW5nc1Jlc3BvbnNlUghzZXR0aW5ncw==');

@$core.Deprecated('Use gatheringDescriptor instead')
const Gathering$json = {
  '1': 'Gathering',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'center',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
    {
      '1': 'members',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.GatheringMember',
      '10': 'members'
    },
    {'1': 'place_name', '3': 4, '4': 1, '5': 9, '10': 'placeName'},
    {
      '1': 'started_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {'1': 'at_private_place', '3': 6, '4': 1, '5': 8, '10': 'atPrivatePlace'},
  ],
};

/// Descriptor for `Gathering`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List gatheringDescriptor = $convert.base64Decode(
    'CglHYXRoZXJpbmcSDgoCaWQYASABKAlSAmlkEjAKBmNlbnRlchgCIAEoCzIYLnRva3VseS5jb2'
    '1tb24udjEuTGF0TG5nUgZjZW50ZXISOAoHbWVtYmVycxgDIAMoCzIeLnRva3VseS5nZW8udjEu'
    'R2F0aGVyaW5nTWVtYmVyUgdtZW1iZXJzEh0KCnBsYWNlX25hbWUYBCABKAlSCXBsYWNlTmFtZR'
    'I5CgpzdGFydGVkX2F0GAUgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJc3RhcnRl'
    'ZEF0EigKEGF0X3ByaXZhdGVfcGxhY2UYBiABKAhSDmF0UHJpdmF0ZVBsYWNl');

@$core.Deprecated('Use gatheringMemberDescriptor instead')
const GatheringMember$json = {
  '1': 'GatheringMember',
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
      '1': 'arrived_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'arrivedAt'
    },
  ],
};

/// Descriptor for `GatheringMember`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List gatheringMemberDescriptor = $convert.base64Decode(
    'Cg9HYXRoZXJpbmdNZW1iZXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlcl'
    'N1bW1hcnlSBHVzZXISOQoKYXJyaXZlZF9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1l'
    'c3RhbXBSCWFycml2ZWRBdA==');

@$core.Deprecated('Use listGatheringsRequestDescriptor instead')
const ListGatheringsRequest$json = {
  '1': 'ListGatheringsRequest',
};

/// Descriptor for `ListGatheringsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listGatheringsRequestDescriptor =
    $convert.base64Decode('ChVMaXN0R2F0aGVyaW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use listGatheringsResponseDescriptor instead')
const ListGatheringsResponse$json = {
  '1': 'ListGatheringsResponse',
  '2': [
    {
      '1': 'gatherings',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Gathering',
      '10': 'gatherings'
    },
  ],
};

/// Descriptor for `ListGatheringsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listGatheringsResponseDescriptor =
    $convert.base64Decode(
        'ChZMaXN0R2F0aGVyaW5nc1Jlc3BvbnNlEjgKCmdhdGhlcmluZ3MYASADKAsyGC50b2t1bHkuZ2'
        'VvLnYxLkdhdGhlcmluZ1IKZ2F0aGVyaW5ncw==');

@$core.Deprecated('Use liveShareDescriptor instead')
const LiveShare$json = {
  '1': 'LiveShare',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'label', '3': 2, '4': 1, '5': 9, '10': 'label'},
    {'1': 'url', '3': 3, '4': 1, '5': 9, '10': 'url'},
    {
      '1': 'created_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'expires_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {'1': 'view_count', '3': 6, '4': 1, '5': 5, '10': 'viewCount'},
  ],
};

/// Descriptor for `LiveShare`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List liveShareDescriptor = $convert.base64Decode(
    'CglMaXZlU2hhcmUSDgoCaWQYASABKAlSAmlkEhQKBWxhYmVsGAIgASgJUgVsYWJlbBIQCgN1cm'
    'wYAyABKAlSA3VybBI5CgpjcmVhdGVkX2F0GAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVz'
    'dGFtcFIJY3JlYXRlZEF0EjkKCmV4cGlyZXNfYXQYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVG'
    'ltZXN0YW1wUglleHBpcmVzQXQSHQoKdmlld19jb3VudBgGIAEoBVIJdmlld0NvdW50');

@$core.Deprecated('Use createLiveShareRequestDescriptor instead')
const CreateLiveShareRequest$json = {
  '1': 'CreateLiveShareRequest',
  '2': [
    {
      '1': 'duration_seconds',
      '3': 1,
      '4': 1,
      '5': 5,
      '8': {},
      '10': 'durationSeconds'
    },
    {'1': 'label', '3': 2, '4': 1, '5': 9, '10': 'label'},
  ],
};

/// Descriptor for `CreateLiveShareRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createLiveShareRequestDescriptor = $convert.base64Decode(
    'ChZDcmVhdGVMaXZlU2hhcmVSZXF1ZXN0EksKEGR1cmF0aW9uX3NlY29uZHMYASABKAVCILpICR'
    'oHGICjBSisAoK1GBBJTlZBTElEX0RVUkFUSU9OUg9kdXJhdGlvblNlY29uZHMSFAoFbGFiZWwY'
    'AiABKAlSBWxhYmVs');

@$core.Deprecated('Use createLiveShareResponseDescriptor instead')
const CreateLiveShareResponse$json = {
  '1': 'CreateLiveShareResponse',
  '2': [
    {
      '1': 'share',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.LiveShare',
      '10': 'share'
    },
  ],
};

/// Descriptor for `CreateLiveShareResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createLiveShareResponseDescriptor =
    $convert.base64Decode(
        'ChdDcmVhdGVMaXZlU2hhcmVSZXNwb25zZRIuCgVzaGFyZRgBIAEoCzIYLnRva3VseS5nZW8udj'
        'EuTGl2ZVNoYXJlUgVzaGFyZQ==');

@$core.Deprecated('Use listLiveSharesRequestDescriptor instead')
const ListLiveSharesRequest$json = {
  '1': 'ListLiveSharesRequest',
};

/// Descriptor for `ListLiveSharesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLiveSharesRequestDescriptor =
    $convert.base64Decode('ChVMaXN0TGl2ZVNoYXJlc1JlcXVlc3Q=');

@$core.Deprecated('Use listLiveSharesResponseDescriptor instead')
const ListLiveSharesResponse$json = {
  '1': 'ListLiveSharesResponse',
  '2': [
    {
      '1': 'shares',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.LiveShare',
      '10': 'shares'
    },
  ],
};

/// Descriptor for `ListLiveSharesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLiveSharesResponseDescriptor =
    $convert.base64Decode(
        'ChZMaXN0TGl2ZVNoYXJlc1Jlc3BvbnNlEjAKBnNoYXJlcxgBIAMoCzIYLnRva3VseS5nZW8udj'
        'EuTGl2ZVNoYXJlUgZzaGFyZXM=');

@$core.Deprecated('Use revokeLiveShareRequestDescriptor instead')
const RevokeLiveShareRequest$json = {
  '1': 'RevokeLiveShareRequest',
  '2': [
    {'1': 'share_id', '3': 1, '4': 1, '5': 9, '10': 'shareId'},
  ],
};

/// Descriptor for `RevokeLiveShareRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeLiveShareRequestDescriptor =
    $convert.base64Decode(
        'ChZSZXZva2VMaXZlU2hhcmVSZXF1ZXN0EhkKCHNoYXJlX2lkGAEgASgJUgdzaGFyZUlk');

@$core.Deprecated('Use revokeLiveShareResponseDescriptor instead')
const RevokeLiveShareResponse$json = {
  '1': 'RevokeLiveShareResponse',
};

/// Descriptor for `RevokeLiveShareResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeLiveShareResponseDescriptor =
    $convert.base64Decode('ChdSZXZva2VMaXZlU2hhcmVSZXNwb25zZQ==');

@$core.Deprecated('Use getLiveShareRequestDescriptor instead')
const GetLiveShareRequest$json = {
  '1': 'GetLiveShareRequest',
  '2': [
    {'1': 'token', '3': 1, '4': 1, '5': 9, '10': 'token'},
  ],
};

/// Descriptor for `GetLiveShareRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLiveShareRequestDescriptor =
    $convert.base64Decode(
        'ChNHZXRMaXZlU2hhcmVSZXF1ZXN0EhQKBXRva2VuGAEgASgJUgV0b2tlbg==');

@$core.Deprecated('Use getLiveShareResponseDescriptor instead')
const GetLiveShareResponse$json = {
  '1': 'GetLiveShareResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'label', '3': 2, '4': 1, '5': 9, '10': 'label'},
    {
      '1': 'expires_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {
      '1': 'location',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.FriendLocation',
      '10': 'location'
    },
  ],
};

/// Descriptor for `GetLiveShareResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLiveShareResponseDescriptor = $convert.base64Decode(
    'ChRHZXRMaXZlU2hhcmVSZXNwb25zZRIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS'
    '5Vc2VyU3VtbWFyeVIEdXNlchIUCgVsYWJlbBgCIAEoCVIFbGFiZWwSOQoKZXhwaXJlc19hdBgD'
    'IAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdBI5Cghsb2NhdGlvbh'
    'gEIAEoCzIdLnRva3VseS5nZW8udjEuRnJpZW5kTG9jYXRpb25SCGxvY2F0aW9u');

@$core.Deprecated('Use watchLiveShareRequestDescriptor instead')
const WatchLiveShareRequest$json = {
  '1': 'WatchLiveShareRequest',
  '2': [
    {'1': 'token', '3': 1, '4': 1, '5': 9, '10': 'token'},
  ],
};

/// Descriptor for `WatchLiveShareRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchLiveShareRequestDescriptor =
    $convert.base64Decode(
        'ChVXYXRjaExpdmVTaGFyZVJlcXVlc3QSFAoFdG9rZW4YASABKAlSBXRva2Vu');

@$core.Deprecated('Use watchLiveShareResponseDescriptor instead')
const WatchLiveShareResponse$json = {
  '1': 'WatchLiveShareResponse',
  '2': [
    {
      '1': 'location',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.FriendLocation',
      '10': 'location'
    },
    {'1': 'ended', '3': 2, '4': 1, '5': 8, '10': 'ended'},
  ],
};

/// Descriptor for `WatchLiveShareResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List watchLiveShareResponseDescriptor =
    $convert.base64Decode(
        'ChZXYXRjaExpdmVTaGFyZVJlc3BvbnNlEjkKCGxvY2F0aW9uGAEgASgLMh0udG9rdWx5Lmdlby'
        '52MS5GcmllbmRMb2NhdGlvblIIbG9jYXRpb24SFAoFZW5kZWQYAiABKAhSBWVuZGVk');

@$core.Deprecated('Use placeDescriptor instead')
const Place$json = {
  '1': 'Place',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'owner_id', '3': 2, '4': 1, '5': 9, '10': 'ownerId'},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'label',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceLabel',
      '10': 'label'
    },
    {
      '1': 'center',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
    {'1': 'radius_meters', '3': 7, '4': 1, '5': 1, '10': 'radiusMeters'},
    {
      '1': 'visibility',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'address', '3': 9, '4': 1, '5': 9, '10': 'address'},
    {'1': 'category', '3': 10, '4': 1, '5': 9, '10': 'category'},
    {'1': 'auto_detected', '3': 11, '4': 1, '5': 8, '10': 'autoDetected'},
    {
      '1': 'created_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'my_visit_count', '3': 13, '4': 1, '5': 5, '10': 'myVisitCount'},
    {
      '1': 'my_last_visit_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'myLastVisitAt'
    },
    {'1': 'saved', '3': 15, '4': 1, '5': 8, '10': 'saved'},
    {
      '1': 'photo',
      '3': 16,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'photo'
    },
  ],
};

/// Descriptor for `Place`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List placeDescriptor = $convert.base64Decode(
    'CgVQbGFjZRIOCgJpZBgBIAEoCVICaWQSGQoIb3duZXJfaWQYAiABKAlSB293bmVySWQSEgoEbm'
    'FtZRgDIAEoCVIEbmFtZRIUCgVlbW9qaRgEIAEoCVIFZW1vamkSLwoFbGFiZWwYBSABKA4yGS50'
    'b2t1bHkuZ2VvLnYxLlBsYWNlTGFiZWxSBWxhYmVsEjAKBmNlbnRlchgGIAEoCzIYLnRva3VseS'
    '5jb21tb24udjEuTGF0TG5nUgZjZW50ZXISIwoNcmFkaXVzX21ldGVycxgHIAEoAVIMcmFkaXVz'
    'TWV0ZXJzEjwKCnZpc2liaWxpdHkYCCABKA4yHC50b2t1bHkuY29tbW9uLnYxLlZpc2liaWxpdH'
    'lSCnZpc2liaWxpdHkSGAoHYWRkcmVzcxgJIAEoCVIHYWRkcmVzcxIaCghjYXRlZ29yeRgKIAEo'
    'CVIIY2F0ZWdvcnkSIwoNYXV0b19kZXRlY3RlZBgLIAEoCFIMYXV0b0RldGVjdGVkEjkKCmNyZW'
    'F0ZWRfYXQYDCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSJAoO'
    'bXlfdmlzaXRfY291bnQYDSABKAVSDG15VmlzaXRDb3VudBJDChBteV9sYXN0X3Zpc2l0X2F0GA'
    '4gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFINbXlMYXN0VmlzaXRBdBIUCgVzYXZl'
    'ZBgPIAEoCFIFc2F2ZWQSLQoFcGhvdG8YECABKAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUg'
    'VwaG90bw==');

@$core.Deprecated('Use listMyPlacesRequestDescriptor instead')
const ListMyPlacesRequest$json = {
  '1': 'ListMyPlacesRequest',
};

/// Descriptor for `ListMyPlacesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyPlacesRequestDescriptor =
    $convert.base64Decode('ChNMaXN0TXlQbGFjZXNSZXF1ZXN0');

@$core.Deprecated('Use listMyPlacesResponseDescriptor instead')
const ListMyPlacesResponse$json = {
  '1': 'ListMyPlacesResponse',
  '2': [
    {
      '1': 'places',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Place',
      '10': 'places'
    },
  ],
};

/// Descriptor for `ListMyPlacesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyPlacesResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0TXlQbGFjZXNSZXNwb25zZRIsCgZwbGFjZXMYASADKAsyFC50b2t1bHkuZ2VvLnYxLl'
    'BsYWNlUgZwbGFjZXM=');

@$core.Deprecated('Use createPlaceRequestDescriptor instead')
const CreatePlaceRequest$json = {
  '1': 'CreatePlaceRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'label',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceLabel',
      '10': 'label'
    },
    {
      '1': 'center',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
    {
      '1': 'radius_meters',
      '3': 5,
      '4': 1,
      '5': 1,
      '8': {},
      '10': 'radiusMeters'
    },
    {
      '1': 'visibility',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'category', '3': 7, '4': 1, '5': 9, '10': 'category'},
    {'1': 'photo_asset_id', '3': 8, '4': 1, '5': 9, '10': 'photoAssetId'},
    {
      '1': 'suggestion_id',
      '3': 9,
      '4': 1,
      '5': 9,
      '8': {},
      '10': 'suggestionId'
    },
  ],
};

/// Descriptor for `CreatePlaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPlaceRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVQbGFjZVJlcXVlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZRIUCgVlbW9qaRgCIAEoCV'
    'IFZW1vamkSLwoFbGFiZWwYAyABKA4yGS50b2t1bHkuZ2VvLnYxLlBsYWNlTGFiZWxSBWxhYmVs'
    'EjAKBmNlbnRlchgEIAEoCzIYLnRva3VseS5jb21tb24udjEuTGF0TG5nUgZjZW50ZXISUQoNcm'
    'FkaXVzX21ldGVycxgFIAEoAUIsukgX2AEBEhIZAAAAAABAj0ApAAAAAAAAOUCCtRgOSU5WQUxJ'
    'RF9SQURJVVNSDHJhZGl1c01ldGVycxI8Cgp2aXNpYmlsaXR5GAYgASgOMhwudG9rdWx5LmNvbW'
    '1vbi52MS5WaXNpYmlsaXR5Ugp2aXNpYmlsaXR5EhoKCGNhdGVnb3J5GAcgASgJUghjYXRlZ29y'
    'eRIkCg5waG90b19hc3NldF9pZBgIIAEoCVIMcGhvdG9Bc3NldElkEkgKDXN1Z2dlc3Rpb25faW'
    'QYCSABKAlCI7pICNgBAXIDsAEBgrUYFFNVR0dFU1RJT05fTk9UX0ZPVU5EUgxzdWdnZXN0aW9u'
    'SWQ=');

@$core.Deprecated('Use createPlaceResponseDescriptor instead')
const CreatePlaceResponse$json = {
  '1': 'CreatePlaceResponse',
  '2': [
    {
      '1': 'place',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Place',
      '10': 'place'
    },
  ],
};

/// Descriptor for `CreatePlaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPlaceResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVQbGFjZVJlc3BvbnNlEioKBXBsYWNlGAEgASgLMhQudG9rdWx5Lmdlby52MS5QbG'
    'FjZVIFcGxhY2U=');

@$core.Deprecated('Use updatePlaceRequestDescriptor instead')
const UpdatePlaceRequest$json = {
  '1': 'UpdatePlaceRequest',
  '2': [
    {'1': 'place_id', '3': 1, '4': 1, '5': 9, '10': 'placeId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'emoji', '17': true},
    {
      '1': 'label',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceLabel',
      '9': 2,
      '10': 'label',
      '17': true
    },
    {
      '1': 'center',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
    {
      '1': 'radius_meters',
      '3': 6,
      '4': 1,
      '5': 1,
      '8': {},
      '9': 3,
      '10': 'radiusMeters',
      '17': true
    },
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
      '1': 'category',
      '3': 8,
      '4': 1,
      '5': 9,
      '9': 5,
      '10': 'category',
      '17': true
    },
    {
      '1': 'photo_asset_id',
      '3': 9,
      '4': 1,
      '5': 9,
      '9': 6,
      '10': 'photoAssetId',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_emoji'},
    {'1': '_label'},
    {'1': '_radius_meters'},
    {'1': '_visibility'},
    {'1': '_category'},
    {'1': '_photo_asset_id'},
  ],
};

/// Descriptor for `UpdatePlaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePlaceRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVQbGFjZVJlcXVlc3QSGQoIcGxhY2VfaWQYASABKAlSB3BsYWNlSWQSFwoEbmFtZR'
    'gCIAEoCUgAUgRuYW1liAEBEhkKBWVtb2ppGAMgASgJSAFSBWVtb2ppiAEBEjQKBWxhYmVsGAQg'
    'ASgOMhkudG9rdWx5Lmdlby52MS5QbGFjZUxhYmVsSAJSBWxhYmVsiAEBEjAKBmNlbnRlchgFIA'
    'EoCzIYLnRva3VseS5jb21tb24udjEuTGF0TG5nUgZjZW50ZXISqQEKDXJhZGl1c19tZXRlcnMY'
    'BiABKAFCf7pIaroBZwoOSU5WQUxJRF9SQURJVVMSJDAgKHRoZSBkZWZhdWx0KSBvciAyNSB0by'
    'AxMDAwIG1ldGVycxovdGhpcyA9PSAwLjAgfHwgKHRoaXMgPj0gMjUuMCAmJiB0aGlzIDw9IDEw'
    'MDAuMCmCtRgOSU5WQUxJRF9SQURJVVNIA1IMcmFkaXVzTWV0ZXJziAEBEkEKCnZpc2liaWxpdH'
    'kYByABKA4yHC50b2t1bHkuY29tbW9uLnYxLlZpc2liaWxpdHlIBFIKdmlzaWJpbGl0eYgBARIf'
    'CghjYXRlZ29yeRgIIAEoCUgFUghjYXRlZ29yeYgBARIpCg5waG90b19hc3NldF9pZBgJIAEoCU'
    'gGUgxwaG90b0Fzc2V0SWSIAQFCBwoFX25hbWVCCAoGX2Vtb2ppQggKBl9sYWJlbEIQCg5fcmFk'
    'aXVzX21ldGVyc0INCgtfdmlzaWJpbGl0eUILCglfY2F0ZWdvcnlCEQoPX3Bob3RvX2Fzc2V0X2'
    'lk');

@$core.Deprecated('Use updatePlaceResponseDescriptor instead')
const UpdatePlaceResponse$json = {
  '1': 'UpdatePlaceResponse',
  '2': [
    {
      '1': 'place',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Place',
      '10': 'place'
    },
  ],
};

/// Descriptor for `UpdatePlaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePlaceResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVQbGFjZVJlc3BvbnNlEioKBXBsYWNlGAEgASgLMhQudG9rdWx5Lmdlby52MS5QbG'
    'FjZVIFcGxhY2U=');

@$core.Deprecated('Use deletePlaceRequestDescriptor instead')
const DeletePlaceRequest$json = {
  '1': 'DeletePlaceRequest',
  '2': [
    {'1': 'place_id', '3': 1, '4': 1, '5': 9, '10': 'placeId'},
  ],
};

/// Descriptor for `DeletePlaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePlaceRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVQbGFjZVJlcXVlc3QSGQoIcGxhY2VfaWQYASABKAlSB3BsYWNlSWQ=');

@$core.Deprecated('Use deletePlaceResponseDescriptor instead')
const DeletePlaceResponse$json = {
  '1': 'DeletePlaceResponse',
};

/// Descriptor for `DeletePlaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePlaceResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVQbGFjZVJlc3BvbnNl');

@$core.Deprecated('Use getPlaceRequestDescriptor instead')
const GetPlaceRequest$json = {
  '1': 'GetPlaceRequest',
  '2': [
    {'1': 'place_id', '3': 1, '4': 1, '5': 9, '10': 'placeId'},
  ],
};

/// Descriptor for `GetPlaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPlaceRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRQbGFjZVJlcXVlc3QSGQoIcGxhY2VfaWQYASABKAlSB3BsYWNlSWQ=');

@$core.Deprecated('Use getPlaceResponseDescriptor instead')
const GetPlaceResponse$json = {
  '1': 'GetPlaceResponse',
  '2': [
    {
      '1': 'place',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Place',
      '10': 'place'
    },
    {
      '1': 'regulars',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceRegular',
      '10': 'regulars'
    },
    {
      '1': 'friends_visited',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'friendsVisited'
    },
    {'1': 'total_visit_count', '3': 4, '4': 1, '5': 5, '10': 'totalVisitCount'},
    {'1': 'badges', '3': 5, '4': 3, '5': 9, '10': 'badges'},
  ],
};

/// Descriptor for `GetPlaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPlaceResponseDescriptor = $convert.base64Decode(
    'ChBHZXRQbGFjZVJlc3BvbnNlEioKBXBsYWNlGAEgASgLMhQudG9rdWx5Lmdlby52MS5QbGFjZV'
    'IFcGxhY2USNwoIcmVndWxhcnMYAiADKAsyGy50b2t1bHkuZ2VvLnYxLlBsYWNlUmVndWxhclII'
    'cmVndWxhcnMSRgoPZnJpZW5kc192aXNpdGVkGAMgAygLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2'
    'VyU3VtbWFyeVIOZnJpZW5kc1Zpc2l0ZWQSKgoRdG90YWxfdmlzaXRfY291bnQYBCABKAVSD3Rv'
    'dGFsVmlzaXRDb3VudBIWCgZiYWRnZXMYBSADKAlSBmJhZGdlcw==');

@$core.Deprecated('Use placeRegularDescriptor instead')
const PlaceRegular$json = {
  '1': 'PlaceRegular',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'visit_count', '3': 2, '4': 1, '5': 5, '10': 'visitCount'},
    {'1': 'rank', '3': 3, '4': 1, '5': 5, '10': 'rank'},
  ],
};

/// Descriptor for `PlaceRegular`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List placeRegularDescriptor = $convert.base64Decode(
    'CgxQbGFjZVJlZ3VsYXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW'
    '1hcnlSBHVzZXISHwoLdmlzaXRfY291bnQYAiABKAVSCnZpc2l0Q291bnQSEgoEcmFuaxgDIAEo'
    'BVIEcmFuaw==');

@$core.Deprecated('Use searchPlacesRequestDescriptor instead')
const SearchPlacesRequest$json = {
  '1': 'SearchPlacesRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'near',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'near'
    },
    {'1': 'limit', '3': 3, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `SearchPlacesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchPlacesRequestDescriptor = $convert.base64Decode(
    'ChNTZWFyY2hQbGFjZXNSZXF1ZXN0EhQKBXF1ZXJ5GAEgASgJUgVxdWVyeRIsCgRuZWFyGAIgAS'
    'gLMhgudG9rdWx5LmNvbW1vbi52MS5MYXRMbmdSBG5lYXISFAoFbGltaXQYAyABKAVSBWxpbWl0');

@$core.Deprecated('Use searchPlacesResponseDescriptor instead')
const SearchPlacesResponse$json = {
  '1': 'SearchPlacesResponse',
  '2': [
    {
      '1': 'results',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceSearchResult',
      '10': 'results'
    },
  ],
};

/// Descriptor for `SearchPlacesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchPlacesResponseDescriptor = $convert.base64Decode(
    'ChRTZWFyY2hQbGFjZXNSZXNwb25zZRI6CgdyZXN1bHRzGAEgAygLMiAudG9rdWx5Lmdlby52MS'
    '5QbGFjZVNlYXJjaFJlc3VsdFIHcmVzdWx0cw==');

@$core.Deprecated('Use placeSearchResultDescriptor instead')
const PlaceSearchResult$json = {
  '1': 'PlaceSearchResult',
  '2': [
    {
      '1': 'place',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Place',
      '10': 'place'
    },
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'address', '3': 3, '4': 1, '5': 9, '10': 'address'},
    {
      '1': 'position',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'position'
    },
    {
      '1': 'distance_meters',
      '3': 5,
      '4': 1,
      '5': 1,
      '9': 0,
      '10': 'distanceMeters',
      '17': true
    },
    {
      '1': 'friends_visited',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'friendsVisited'
    },
  ],
  '8': [
    {'1': '_distance_meters'},
  ],
};

/// Descriptor for `PlaceSearchResult`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List placeSearchResultDescriptor = $convert.base64Decode(
    'ChFQbGFjZVNlYXJjaFJlc3VsdBIqCgVwbGFjZRgBIAEoCzIULnRva3VseS5nZW8udjEuUGxhY2'
    'VSBXBsYWNlEhIKBG5hbWUYAiABKAlSBG5hbWUSGAoHYWRkcmVzcxgDIAEoCVIHYWRkcmVzcxI0'
    'Cghwb3NpdGlvbhgEIAEoCzIYLnRva3VseS5jb21tb24udjEuTGF0TG5nUghwb3NpdGlvbhIsCg'
    '9kaXN0YW5jZV9tZXRlcnMYBSABKAFIAFIOZGlzdGFuY2VNZXRlcnOIAQESRgoPZnJpZW5kc192'
    'aXNpdGVkGAYgAygLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIOZnJpZW5kc1Zpc2'
    'l0ZWRCEgoQX2Rpc3RhbmNlX21ldGVycw==');

@$core.Deprecated('Use listPlaceSuggestionsRequestDescriptor instead')
const ListPlaceSuggestionsRequest$json = {
  '1': 'ListPlaceSuggestionsRequest',
};

/// Descriptor for `ListPlaceSuggestionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPlaceSuggestionsRequestDescriptor =
    $convert.base64Decode('ChtMaXN0UGxhY2VTdWdnZXN0aW9uc1JlcXVlc3Q=');

@$core.Deprecated('Use listPlaceSuggestionsResponseDescriptor instead')
const ListPlaceSuggestionsResponse$json = {
  '1': 'ListPlaceSuggestionsResponse',
  '2': [
    {
      '1': 'suggestions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceSuggestion',
      '10': 'suggestions'
    },
  ],
};

/// Descriptor for `ListPlaceSuggestionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPlaceSuggestionsResponseDescriptor =
    $convert.base64Decode(
        'ChxMaXN0UGxhY2VTdWdnZXN0aW9uc1Jlc3BvbnNlEkAKC3N1Z2dlc3Rpb25zGAEgAygLMh4udG'
        '9rdWx5Lmdlby52MS5QbGFjZVN1Z2dlc3Rpb25SC3N1Z2dlc3Rpb25z');

@$core.Deprecated('Use placeSuggestionDescriptor instead')
const PlaceSuggestion$json = {
  '1': 'PlaceSuggestion',
  '2': [
    {
      '1': 'center',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
    {'1': 'suggested_name', '3': 2, '4': 1, '5': 9, '10': 'suggestedName'},
    {
      '1': 'suggested_label',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceLabel',
      '10': 'suggestedLabel'
    },
    {'1': 'visit_count', '3': 4, '4': 1, '5': 5, '10': 'visitCount'},
    {'1': 'total_seconds', '3': 5, '4': 1, '5': 3, '10': 'totalSeconds'},
    {
      '1': 'source',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceSuggestionSource',
      '10': 'source'
    },
    {'1': 'id', '3': 7, '4': 1, '5': 9, '10': 'id'},
    {'1': 'import_id', '3': 8, '4': 1, '5': 9, '10': 'importId'},
    {'1': 'address', '3': 9, '4': 1, '5': 9, '10': 'address'},
  ],
};

/// Descriptor for `PlaceSuggestion`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List placeSuggestionDescriptor = $convert.base64Decode(
    'Cg9QbGFjZVN1Z2dlc3Rpb24SMAoGY2VudGVyGAEgASgLMhgudG9rdWx5LmNvbW1vbi52MS5MYX'
    'RMbmdSBmNlbnRlchIlCg5zdWdnZXN0ZWRfbmFtZRgCIAEoCVINc3VnZ2VzdGVkTmFtZRJCCg9z'
    'dWdnZXN0ZWRfbGFiZWwYAyABKA4yGS50b2t1bHkuZ2VvLnYxLlBsYWNlTGFiZWxSDnN1Z2dlc3'
    'RlZExhYmVsEh8KC3Zpc2l0X2NvdW50GAQgASgFUgp2aXNpdENvdW50EiMKDXRvdGFsX3NlY29u'
    'ZHMYBSABKANSDHRvdGFsU2Vjb25kcxI8CgZzb3VyY2UYBiABKA4yJC50b2t1bHkuZ2VvLnYxLl'
    'BsYWNlU3VnZ2VzdGlvblNvdXJjZVIGc291cmNlEg4KAmlkGAcgASgJUgJpZBIbCglpbXBvcnRf'
    'aWQYCCABKAlSCGltcG9ydElkEhgKB2FkZHJlc3MYCSABKAlSB2FkZHJlc3M=');

@$core.Deprecated('Use dismissPlaceSuggestionRequestDescriptor instead')
const DismissPlaceSuggestionRequest$json = {
  '1': 'DismissPlaceSuggestionRequest',
  '2': [
    {
      '1': 'suggestion_id',
      '3': 1,
      '4': 1,
      '5': 9,
      '8': {},
      '10': 'suggestionId'
    },
  ],
};

/// Descriptor for `DismissPlaceSuggestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dismissPlaceSuggestionRequestDescriptor =
    $convert.base64Decode(
        'Ch1EaXNtaXNzUGxhY2VTdWdnZXN0aW9uUmVxdWVzdBJFCg1zdWdnZXN0aW9uX2lkGAEgASgJQi'
        'C6SAVyA7ABAYK1GBRTVUdHRVNUSU9OX05PVF9GT1VORFIMc3VnZ2VzdGlvbklk');

@$core.Deprecated('Use dismissPlaceSuggestionResponseDescriptor instead')
const DismissPlaceSuggestionResponse$json = {
  '1': 'DismissPlaceSuggestionResponse',
};

/// Descriptor for `DismissPlaceSuggestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dismissPlaceSuggestionResponseDescriptor =
    $convert.base64Decode('Ch5EaXNtaXNzUGxhY2VTdWdnZXN0aW9uUmVzcG9uc2U=');

@$core.Deprecated('Use savePlaceRequestDescriptor instead')
const SavePlaceRequest$json = {
  '1': 'SavePlaceRequest',
  '2': [
    {'1': 'place_id', '3': 1, '4': 1, '5': 9, '10': 'placeId'},
  ],
};

/// Descriptor for `SavePlaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List savePlaceRequestDescriptor = $convert.base64Decode(
    'ChBTYXZlUGxhY2VSZXF1ZXN0EhkKCHBsYWNlX2lkGAEgASgJUgdwbGFjZUlk');

@$core.Deprecated('Use savePlaceResponseDescriptor instead')
const SavePlaceResponse$json = {
  '1': 'SavePlaceResponse',
};

/// Descriptor for `SavePlaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List savePlaceResponseDescriptor =
    $convert.base64Decode('ChFTYXZlUGxhY2VSZXNwb25zZQ==');

@$core.Deprecated('Use unsavePlaceRequestDescriptor instead')
const UnsavePlaceRequest$json = {
  '1': 'UnsavePlaceRequest',
  '2': [
    {'1': 'place_id', '3': 1, '4': 1, '5': 9, '10': 'placeId'},
  ],
};

/// Descriptor for `UnsavePlaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsavePlaceRequestDescriptor =
    $convert.base64Decode(
        'ChJVbnNhdmVQbGFjZVJlcXVlc3QSGQoIcGxhY2VfaWQYASABKAlSB3BsYWNlSWQ=');

@$core.Deprecated('Use unsavePlaceResponseDescriptor instead')
const UnsavePlaceResponse$json = {
  '1': 'UnsavePlaceResponse',
};

/// Descriptor for `UnsavePlaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsavePlaceResponseDescriptor =
    $convert.base64Decode('ChNVbnNhdmVQbGFjZVJlc3BvbnNl');

@$core.Deprecated('Use listSavedPlacesRequestDescriptor instead')
const ListSavedPlacesRequest$json = {
  '1': 'ListSavedPlacesRequest',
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

/// Descriptor for `ListSavedPlacesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSavedPlacesRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0U2F2ZWRQbGFjZXNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listSavedPlacesResponseDescriptor instead')
const ListSavedPlacesResponse$json = {
  '1': 'ListSavedPlacesResponse',
  '2': [
    {
      '1': 'places',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Place',
      '10': 'places'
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

/// Descriptor for `ListSavedPlacesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSavedPlacesResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0U2F2ZWRQbGFjZXNSZXNwb25zZRIsCgZwbGFjZXMYASADKAsyFC50b2t1bHkuZ2VvLn'
    'YxLlBsYWNlUgZwbGFjZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUlu'
    'Zm9SBHBhZ2U=');

@$core.Deprecated('Use reverseGeocodeRequestDescriptor instead')
const ReverseGeocodeRequest$json = {
  '1': 'ReverseGeocodeRequest',
  '2': [
    {
      '1': 'position',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'position'
    },
    {'1': 'language', '3': 2, '4': 1, '5': 9, '10': 'language'},
  ],
};

/// Descriptor for `ReverseGeocodeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reverseGeocodeRequestDescriptor = $convert.base64Decode(
    'ChVSZXZlcnNlR2VvY29kZVJlcXVlc3QSNAoIcG9zaXRpb24YASABKAsyGC50b2t1bHkuY29tbW'
    '9uLnYxLkxhdExuZ1IIcG9zaXRpb24SGgoIbGFuZ3VhZ2UYAiABKAlSCGxhbmd1YWdl');

@$core.Deprecated('Use reverseGeocodeResponseDescriptor instead')
const ReverseGeocodeResponse$json = {
  '1': 'ReverseGeocodeResponse',
  '2': [
    {
      '1': 'result',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.GeocodeResult',
      '10': 'result'
    },
  ],
};

/// Descriptor for `ReverseGeocodeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reverseGeocodeResponseDescriptor =
    $convert.base64Decode(
        'ChZSZXZlcnNlR2VvY29kZVJlc3BvbnNlEjQKBnJlc3VsdBgBIAEoCzIcLnRva3VseS5nZW8udj'
        'EuR2VvY29kZVJlc3VsdFIGcmVzdWx0');

@$core.Deprecated('Use geocodeResultDescriptor instead')
const GeocodeResult$json = {
  '1': 'GeocodeResult',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'locality', '3': 2, '4': 1, '5': 9, '10': 'locality'},
    {'1': 'region', '3': 3, '4': 1, '5': 9, '10': 'region'},
    {'1': 'country', '3': 4, '4': 1, '5': 9, '10': 'country'},
    {'1': 'country_code', '3': 5, '4': 1, '5': 9, '10': 'countryCode'},
    {'1': 'time_zone', '3': 6, '4': 1, '5': 9, '10': 'timeZone'},
  ],
};

/// Descriptor for `GeocodeResult`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List geocodeResultDescriptor = $convert.base64Decode(
    'Cg1HZW9jb2RlUmVzdWx0EhIKBG5hbWUYASABKAlSBG5hbWUSGgoIbG9jYWxpdHkYAiABKAlSCG'
    'xvY2FsaXR5EhYKBnJlZ2lvbhgDIAEoCVIGcmVnaW9uEhgKB2NvdW50cnkYBCABKAlSB2NvdW50'
    'cnkSIQoMY291bnRyeV9jb2RlGAUgASgJUgtjb3VudHJ5Q29kZRIbCgl0aW1lX3pvbmUYBiABKA'
    'lSCHRpbWVab25l');

@$core.Deprecated('Use checkInRequestDescriptor instead')
const CheckInRequest$json = {
  '1': 'CheckInRequest',
  '2': [
    {'1': 'place_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'placeId'},
    {
      '1': 'position',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '9': 0,
      '10': 'position'
    },
    {'1': 'message', '3': 3, '4': 1, '5': 9, '10': 'message'},
    {
      '1': 'with_user_ids',
      '3': 4,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'withUserIds'
    },
  ],
  '8': [
    {'1': 'where'},
  ],
};

/// Descriptor for `CheckInRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkInRequestDescriptor = $convert.base64Decode(
    'Cg5DaGVja0luUmVxdWVzdBIbCghwbGFjZV9pZBgBIAEoCUgAUgdwbGFjZUlkEjYKCHBvc2l0aW'
    '9uGAIgASgLMhgudG9rdWx5LmNvbW1vbi52MS5MYXRMbmdIAFIIcG9zaXRpb24SGAoHbWVzc2Fn'
    'ZRgDIAEoCVIHbWVzc2FnZRJiCg13aXRoX3VzZXJfaWRzGAQgAygJQj66SAySAQkQFCIFcgOwAQ'
    'GCtRgOVE9PX01BTllfVVNFUlOKtRgZCgtzdHJpbmcudXVpZBIKSU5WQUxJRF9JRFILd2l0aFVz'
    'ZXJJZHNCBwoFd2hlcmU=');

@$core.Deprecated('Use checkInResponseDescriptor instead')
const CheckInResponse$json = {
  '1': 'CheckInResponse',
  '2': [
    {
      '1': 'visit',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Visit',
      '10': 'visit'
    },
  ],
};

/// Descriptor for `CheckInResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkInResponseDescriptor = $convert.base64Decode(
    'Cg9DaGVja0luUmVzcG9uc2USKgoFdmlzaXQYASABKAsyFC50b2t1bHkuZ2VvLnYxLlZpc2l0Ug'
    'V2aXNpdA==');

@$core.Deprecated('Use visitDescriptor instead')
const Visit$json = {
  '1': 'Visit',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'place',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Place',
      '10': 'place'
    },
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'center',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
    {
      '1': 'arrived_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'arrivedAt'
    },
    {
      '1': 'departed_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'departedAt'
    },
    {'1': 'duration_seconds', '3': 7, '4': 1, '5': 3, '10': 'durationSeconds'},
    {
      '1': 'with_friends',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'withFriends'
    },
    {'1': 'check_in', '3': 9, '4': 1, '5': 8, '10': 'checkIn'},
    {'1': 'message', '3': 10, '4': 1, '5': 9, '10': 'message'},
    {'1': 'locality', '3': 11, '4': 1, '5': 9, '10': 'locality'},
  ],
};

/// Descriptor for `Visit`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List visitDescriptor = $convert.base64Decode(
    'CgVWaXNpdBIOCgJpZBgBIAEoCVICaWQSKgoFcGxhY2UYAiABKAsyFC50b2t1bHkuZ2VvLnYxLl'
    'BsYWNlUgVwbGFjZRISCgRuYW1lGAMgASgJUgRuYW1lEjAKBmNlbnRlchgEIAEoCzIYLnRva3Vs'
    'eS5jb21tb24udjEuTGF0TG5nUgZjZW50ZXISOQoKYXJyaXZlZF9hdBgFIAEoCzIaLmdvb2dsZS'
    '5wcm90b2J1Zi5UaW1lc3RhbXBSCWFycml2ZWRBdBI7CgtkZXBhcnRlZF9hdBgGIAEoCzIaLmdv'
    'b2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCmRlcGFydGVkQXQSKQoQZHVyYXRpb25fc2Vjb25kcx'
    'gHIAEoA1IPZHVyYXRpb25TZWNvbmRzEkAKDHdpdGhfZnJpZW5kcxgIIAMoCzIdLnRva3VseS5j'
    'b21tb24udjEuVXNlclN1bW1hcnlSC3dpdGhGcmllbmRzEhkKCGNoZWNrX2luGAkgASgIUgdjaG'
    'Vja0luEhgKB21lc3NhZ2UYCiABKAlSB21lc3NhZ2USGgoIbG9jYWxpdHkYCyABKAlSCGxvY2Fs'
    'aXR5');

@$core.Deprecated('Use listVisitsRequestDescriptor instead')
const ListVisitsRequest$json = {
  '1': 'ListVisitsRequest',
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
    {'1': 'place_id', '3': 3, '4': 1, '5': 9, '10': 'placeId'},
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

/// Descriptor for `ListVisitsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listVisitsRequestDescriptor = $convert.base64Decode(
    'ChFMaXN0VmlzaXRzUmVxdWVzdBIuCgRmcm9tGAEgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbW'
    'VzdGFtcFIEZnJvbRIqCgJ0bxgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSAnRv'
    'EhkKCHBsYWNlX2lkGAMgASgJUgdwbGFjZUlkEjEKBHBhZ2UYBCABKAsyHS50b2t1bHkuY29tbW'
    '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listVisitsResponseDescriptor instead')
const ListVisitsResponse$json = {
  '1': 'ListVisitsResponse',
  '2': [
    {
      '1': 'visits',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Visit',
      '10': 'visits'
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

/// Descriptor for `ListVisitsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listVisitsResponseDescriptor = $convert.base64Decode(
    'ChJMaXN0VmlzaXRzUmVzcG9uc2USLAoGdmlzaXRzGAEgAygLMhQudG9rdWx5Lmdlby52MS5WaX'
    'NpdFIGdmlzaXRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRw'
    'YWdl');

@$core.Deprecated('Use listActiveDaysRequestDescriptor instead')
const ListActiveDaysRequest$json = {
  '1': 'ListActiveDaysRequest',
  '2': [
    {'1': 'year', '3': 1, '4': 1, '5': 5, '10': 'year'},
    {'1': 'month', '3': 2, '4': 1, '5': 5, '10': 'month'},
    {'1': 'time_zone', '3': 3, '4': 1, '5': 9, '10': 'timeZone'},
  ],
};

/// Descriptor for `ListActiveDaysRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listActiveDaysRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0QWN0aXZlRGF5c1JlcXVlc3QSEgoEeWVhchgBIAEoBVIEeWVhchIUCgVtb250aBgCIA'
    'EoBVIFbW9udGgSGwoJdGltZV96b25lGAMgASgJUgh0aW1lWm9uZQ==');

@$core.Deprecated('Use listActiveDaysResponseDescriptor instead')
const ListActiveDaysResponse$json = {
  '1': 'ListActiveDaysResponse',
  '2': [
    {
      '1': 'days',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.DaySummary',
      '10': 'days'
    },
  ],
};

/// Descriptor for `ListActiveDaysResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listActiveDaysResponseDescriptor =
    $convert.base64Decode(
        'ChZMaXN0QWN0aXZlRGF5c1Jlc3BvbnNlEi0KBGRheXMYASADKAsyGS50b2t1bHkuZ2VvLnYxLk'
        'RheVN1bW1hcnlSBGRheXM=');

@$core.Deprecated('Use daySummaryDescriptor instead')
const DaySummary$json = {
  '1': 'DaySummary',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'distance_meters', '3': 2, '4': 1, '5': 1, '10': 'distanceMeters'},
    {'1': 'visit_count', '3': 3, '4': 1, '5': 5, '10': 'visitCount'},
    {'1': 'new_cell_count', '3': 4, '4': 1, '5': 5, '10': 'newCellCount'},
    {'1': 'has_memo', '3': 5, '4': 1, '5': 8, '10': 'hasMemo'},
    {
      '1': 'thumbnail',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'thumbnail'
    },
    {'1': 'top_locality', '3': 7, '4': 1, '5': 9, '10': 'topLocality'},
  ],
};

/// Descriptor for `DaySummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List daySummaryDescriptor = $convert.base64Decode(
    'CgpEYXlTdW1tYXJ5EhIKBGRhdGUYASABKAlSBGRhdGUSJwoPZGlzdGFuY2VfbWV0ZXJzGAIgAS'
    'gBUg5kaXN0YW5jZU1ldGVycxIfCgt2aXNpdF9jb3VudBgDIAEoBVIKdmlzaXRDb3VudBIkCg5u'
    'ZXdfY2VsbF9jb3VudBgEIAEoBVIMbmV3Q2VsbENvdW50EhkKCGhhc19tZW1vGAUgASgIUgdoYX'
    'NNZW1vEjUKCXRodW1ibmFpbBgGIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSCXRodW1i'
    'bmFpbBIhCgx0b3BfbG9jYWxpdHkYByABKAlSC3RvcExvY2FsaXR5');

@$core.Deprecated('Use getDayRequestDescriptor instead')
const GetDayRequest$json = {
  '1': 'GetDayRequest',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'time_zone', '3': 2, '4': 1, '5': 9, '10': 'timeZone'},
  ],
};

/// Descriptor for `GetDayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDayRequestDescriptor = $convert.base64Decode(
    'Cg1HZXREYXlSZXF1ZXN0EhIKBGRhdGUYASABKAlSBGRhdGUSGwoJdGltZV96b25lGAIgASgJUg'
    'h0aW1lWm9uZQ==');

@$core.Deprecated('Use getDayResponseDescriptor instead')
const GetDayResponse$json = {
  '1': 'GetDayResponse',
  '2': [
    {
      '1': 'summary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.DaySummary',
      '10': 'summary'
    },
    {'1': 'path_polyline', '3': 2, '4': 1, '5': 9, '10': 'pathPolyline'},
    {
      '1': 'visits',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Visit',
      '10': 'visits'
    },
    {
      '1': 'friends_met',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'friendsMet'
    },
    {
      '1': 'memo',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.DayMemo',
      '10': 'memo'
    },
    {
      '1': 'bounds',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.BoundingBox',
      '10': 'bounds'
    },
    {'1': 'max_speed_mps', '3': 7, '4': 1, '5': 1, '10': 'maxSpeedMps'},
  ],
};

/// Descriptor for `GetDayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDayResponseDescriptor = $convert.base64Decode(
    'Cg5HZXREYXlSZXNwb25zZRIzCgdzdW1tYXJ5GAEgASgLMhkudG9rdWx5Lmdlby52MS5EYXlTdW'
    '1tYXJ5UgdzdW1tYXJ5EiMKDXBhdGhfcG9seWxpbmUYAiABKAlSDHBhdGhQb2x5bGluZRIsCgZ2'
    'aXNpdHMYAyADKAsyFC50b2t1bHkuZ2VvLnYxLlZpc2l0UgZ2aXNpdHMSPgoLZnJpZW5kc19tZX'
    'QYBCADKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgpmcmllbmRzTWV0EioKBG1l'
    'bW8YBSABKAsyFi50b2t1bHkuZ2VvLnYxLkRheU1lbW9SBG1lbW8SNQoGYm91bmRzGAYgASgLMh'
    '0udG9rdWx5LmNvbW1vbi52MS5Cb3VuZGluZ0JveFIGYm91bmRzEiIKDW1heF9zcGVlZF9tcHMY'
    'ByABKAFSC21heFNwZWVkTXBz');

@$core.Deprecated('Use dayMemoDescriptor instead')
const DayMemo$json = {
  '1': 'DayMemo',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'photos',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'photos'
    },
    {
      '1': 'updated_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `DayMemo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dayMemoDescriptor = $convert.base64Decode(
    'CgdEYXlNZW1vEhIKBHRleHQYASABKAlSBHRleHQSLwoGcGhvdG9zGAIgAygLMhcudG9rdWx5Lm'
    'NvbW1vbi52MS5JbWFnZVIGcGhvdG9zEjkKCnVwZGF0ZWRfYXQYAyABKAsyGi5nb29nbGUucHJv'
    'dG9idWYuVGltZXN0YW1wUgl1cGRhdGVkQXQ=');

@$core.Deprecated('Use getRouteRequestDescriptor instead')
const GetRouteRequest$json = {
  '1': 'GetRouteRequest',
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
    {'1': 'max_points', '3': 3, '4': 1, '5': 5, '10': 'maxPoints'},
  ],
};

/// Descriptor for `GetRouteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRouteRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRSb3V0ZVJlcXVlc3QSLgoEZnJvbRgBIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3'
    'RhbXBSBGZyb20SKgoCdG8YAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgJ0bxId'
    'CgptYXhfcG9pbnRzGAMgASgFUgltYXhQb2ludHM=');

@$core.Deprecated('Use getRouteResponseDescriptor instead')
const GetRouteResponse$json = {
  '1': 'GetRouteResponse',
  '2': [
    {
      '1': 'points',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.RoutePoint',
      '10': 'points'
    },
  ],
};

/// Descriptor for `GetRouteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRouteResponseDescriptor = $convert.base64Decode(
    'ChBHZXRSb3V0ZVJlc3BvbnNlEjEKBnBvaW50cxgBIAMoCzIZLnRva3VseS5nZW8udjEuUm91dG'
    'VQb2ludFIGcG9pbnRz');

@$core.Deprecated('Use routePointDescriptor instead')
const RoutePoint$json = {
  '1': 'RoutePoint',
  '2': [
    {
      '1': 'position',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'position'
    },
    {
      '1': 'recorded_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'recordedAt'
    },
    {'1': 'speed_mps', '3': 3, '4': 1, '5': 1, '10': 'speedMps'},
    {
      '1': 'activity',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.Activity',
      '10': 'activity'
    },
  ],
};

/// Descriptor for `RoutePoint`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List routePointDescriptor = $convert.base64Decode(
    'CgpSb3V0ZVBvaW50EjQKCHBvc2l0aW9uGAEgASgLMhgudG9rdWx5LmNvbW1vbi52MS5MYXRMbm'
    'dSCHBvc2l0aW9uEjsKC3JlY29yZGVkX2F0GAIgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVz'
    'dGFtcFIKcmVjb3JkZWRBdBIbCglzcGVlZF9tcHMYAyABKAFSCHNwZWVkTXBzEjMKCGFjdGl2aX'
    'R5GAQgASgOMhcudG9rdWx5Lmdlby52MS5BY3Rpdml0eVIIYWN0aXZpdHk=');

@$core.Deprecated('Use setDayMemoRequestDescriptor instead')
const SetDayMemoRequest$json = {
  '1': 'SetDayMemoRequest',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'photo_asset_ids',
      '3': 3,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'photoAssetIds'
    },
  ],
};

/// Descriptor for `SetDayMemoRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setDayMemoRequestDescriptor = $convert.base64Decode(
    'ChFTZXREYXlNZW1vUmVxdWVzdBISCgRkYXRlGAEgASgJUgRkYXRlEhIKBHRleHQYAiABKAlSBH'
    'RleHQSZwoPcGhvdG9fYXNzZXRfaWRzGAMgAygJQj+6SAySAQkQCiIFcgOwAQGCtRgPVE9PX01B'
    'TllfUEhPVE9TirUYGQoLc3RyaW5nLnV1aWQSCklOVkFMSURfSURSDXBob3RvQXNzZXRJZHM=');

@$core.Deprecated('Use setDayMemoResponseDescriptor instead')
const SetDayMemoResponse$json = {
  '1': 'SetDayMemoResponse',
  '2': [
    {
      '1': 'memo',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.DayMemo',
      '10': 'memo'
    },
  ],
};

/// Descriptor for `SetDayMemoResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setDayMemoResponseDescriptor = $convert.base64Decode(
    'ChJTZXREYXlNZW1vUmVzcG9uc2USKgoEbWVtbxgBIAEoCzIWLnRva3VseS5nZW8udjEuRGF5TW'
    'Vtb1IEbWVtbw==');

@$core.Deprecated('Use nightDescriptor instead')
const Night$json = {
  '1': 'Night',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {
      '1': 'place',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Place',
      '10': 'place'
    },
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'center',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
    {
      '1': 'from',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'from'
    },
    {
      '1': 'to',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'to'
    },
    {
      '1': 'with_friends',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'withFriends'
    },
    {'1': 'at_home', '3': 8, '4': 1, '5': 8, '10': 'atHome'},
  ],
};

/// Descriptor for `Night`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List nightDescriptor = $convert.base64Decode(
    'CgVOaWdodBISCgRkYXRlGAEgASgJUgRkYXRlEioKBXBsYWNlGAIgASgLMhQudG9rdWx5Lmdlby'
    '52MS5QbGFjZVIFcGxhY2USEgoEbmFtZRgDIAEoCVIEbmFtZRIwCgZjZW50ZXIYBCABKAsyGC50'
    'b2t1bHkuY29tbW9uLnYxLkxhdExuZ1IGY2VudGVyEi4KBGZyb20YBSABKAsyGi5nb29nbGUucH'
    'JvdG9idWYuVGltZXN0YW1wUgRmcm9tEioKAnRvGAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRp'
    'bWVzdGFtcFICdG8SQAoMd2l0aF9mcmllbmRzGAcgAygLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2'
    'VyU3VtbWFyeVILd2l0aEZyaWVuZHMSFwoHYXRfaG9tZRgIIAEoCFIGYXRIb21l');

@$core.Deprecated('Use listNightsRequestDescriptor instead')
const ListNightsRequest$json = {
  '1': 'ListNightsRequest',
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

/// Descriptor for `ListNightsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNightsRequestDescriptor = $convert.base64Decode(
    'ChFMaXN0TmlnaHRzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYW'
    'dlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listNightsResponseDescriptor instead')
const ListNightsResponse$json = {
  '1': 'ListNightsResponse',
  '2': [
    {
      '1': 'nights',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Night',
      '10': 'nights'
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

/// Descriptor for `ListNightsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNightsResponseDescriptor = $convert.base64Decode(
    'ChJMaXN0TmlnaHRzUmVzcG9uc2USLAoGbmlnaHRzGAEgAygLMhQudG9rdWx5Lmdlby52MS5OaW'
    'dodFIGbmlnaHRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRw'
    'YWdl');

@$core.Deprecated('Use getStatsRequestDescriptor instead')
const GetStatsRequest$json = {
  '1': 'GetStatsRequest',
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
  ],
};

/// Descriptor for `GetStatsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStatsRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRTdGF0c1JlcXVlc3QSLgoEZnJvbRgBIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3'
    'RhbXBSBGZyb20SKgoCdG8YAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgJ0bw==');

@$core.Deprecated('Use getStatsResponseDescriptor instead')
const GetStatsResponse$json = {
  '1': 'GetStatsResponse',
  '2': [
    {'1': 'distance_meters', '3': 1, '4': 1, '5': 1, '10': 'distanceMeters'},
    {'1': 'visit_count', '3': 2, '4': 1, '5': 5, '10': 'visitCount'},
    {'1': 'place_count', '3': 3, '4': 1, '5': 5, '10': 'placeCount'},
    {'1': 'country_count', '3': 4, '4': 1, '5': 5, '10': 'countryCount'},
    {'1': 'region_count', '3': 5, '4': 1, '5': 5, '10': 'regionCount'},
    {'1': 'cell_count', '3': 6, '4': 1, '5': 3, '10': 'cellCount'},
    {'1': 'bump_count', '3': 7, '4': 1, '5': 5, '10': 'bumpCount'},
    {'1': 'nights_away', '3': 8, '4': 1, '5': 5, '10': 'nightsAway'},
    {'1': 'max_speed_mps', '3': 9, '4': 1, '5': 1, '10': 'maxSpeedMps'},
    {
      '1': 'by_activity',
      '3': 10,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.ActivityDistance',
      '10': 'byActivity'
    },
    {'1': 'country_codes', '3': 11, '4': 3, '5': 9, '10': 'countryCodes'},
  ],
};

/// Descriptor for `GetStatsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStatsResponseDescriptor = $convert.base64Decode(
    'ChBHZXRTdGF0c1Jlc3BvbnNlEicKD2Rpc3RhbmNlX21ldGVycxgBIAEoAVIOZGlzdGFuY2VNZX'
    'RlcnMSHwoLdmlzaXRfY291bnQYAiABKAVSCnZpc2l0Q291bnQSHwoLcGxhY2VfY291bnQYAyAB'
    'KAVSCnBsYWNlQ291bnQSIwoNY291bnRyeV9jb3VudBgEIAEoBVIMY291bnRyeUNvdW50EiEKDH'
    'JlZ2lvbl9jb3VudBgFIAEoBVILcmVnaW9uQ291bnQSHQoKY2VsbF9jb3VudBgGIAEoA1IJY2Vs'
    'bENvdW50Eh0KCmJ1bXBfY291bnQYByABKAVSCWJ1bXBDb3VudBIfCgtuaWdodHNfYXdheRgIIA'
    'EoBVIKbmlnaHRzQXdheRIiCg1tYXhfc3BlZWRfbXBzGAkgASgBUgttYXhTcGVlZE1wcxJACgti'
    'eV9hY3Rpdml0eRgKIAMoCzIfLnRva3VseS5nZW8udjEuQWN0aXZpdHlEaXN0YW5jZVIKYnlBY3'
    'Rpdml0eRIjCg1jb3VudHJ5X2NvZGVzGAsgAygJUgxjb3VudHJ5Q29kZXM=');

@$core.Deprecated('Use activityDistanceDescriptor instead')
const ActivityDistance$json = {
  '1': 'ActivityDistance',
  '2': [
    {
      '1': 'activity',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.Activity',
      '10': 'activity'
    },
    {'1': 'distance_meters', '3': 2, '4': 1, '5': 1, '10': 'distanceMeters'},
    {'1': 'duration_seconds', '3': 3, '4': 1, '5': 3, '10': 'durationSeconds'},
  ],
};

/// Descriptor for `ActivityDistance`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List activityDistanceDescriptor = $convert.base64Decode(
    'ChBBY3Rpdml0eURpc3RhbmNlEjMKCGFjdGl2aXR5GAEgASgOMhcudG9rdWx5Lmdlby52MS5BY3'
    'Rpdml0eVIIYWN0aXZpdHkSJwoPZGlzdGFuY2VfbWV0ZXJzGAIgASgBUg5kaXN0YW5jZU1ldGVy'
    'cxIpChBkdXJhdGlvbl9zZWNvbmRzGAMgASgDUg9kdXJhdGlvblNlY29uZHM=');

@$core.Deprecated('Use deleteHistoryRequestDescriptor instead')
const DeleteHistoryRequest$json = {
  '1': 'DeleteHistoryRequest',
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
    {
      '1': 'include_footprints',
      '3': 3,
      '4': 1,
      '5': 8,
      '10': 'includeFootprints'
    },
  ],
};

/// Descriptor for `DeleteHistoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteHistoryRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVIaXN0b3J5UmVxdWVzdBIuCgRmcm9tGAEgASgLMhouZ29vZ2xlLnByb3RvYnVmLl'
    'RpbWVzdGFtcFIEZnJvbRIqCgJ0bxgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBS'
    'AnRvEi0KEmluY2x1ZGVfZm9vdHByaW50cxgDIAEoCFIRaW5jbHVkZUZvb3RwcmludHM=');

@$core.Deprecated('Use deleteHistoryResponseDescriptor instead')
const DeleteHistoryResponse$json = {
  '1': 'DeleteHistoryResponse',
};

/// Descriptor for `DeleteHistoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteHistoryResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVIaXN0b3J5UmVzcG9uc2U=');

@$core.Deprecated('Use getCellsRequestDescriptor instead')
const GetCellsRequest$json = {
  '1': 'GetCellsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'bounds',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.BoundingBox',
      '10': 'bounds'
    },
    {'1': 'zoom', '3': 3, '4': 1, '5': 1, '10': 'zoom'},
  ],
};

/// Descriptor for `GetCellsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCellsRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRDZWxsc1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEjUKBmJvdW5kcxgCIA'
    'EoCzIdLnRva3VseS5jb21tb24udjEuQm91bmRpbmdCb3hSBmJvdW5kcxISCgR6b29tGAMgASgB'
    'UgR6b29t');

@$core.Deprecated('Use getCellsResponseDescriptor instead')
const GetCellsResponse$json = {
  '1': 'GetCellsResponse',
  '2': [
    {'1': 'cells', '3': 1, '4': 3, '5': 9, '10': 'cells'},
    {'1': 'resolution', '3': 2, '4': 1, '5': 5, '10': 'resolution'},
    {'1': 'truncated', '3': 3, '4': 1, '5': 8, '10': 'truncated'},
  ],
};

/// Descriptor for `GetCellsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCellsResponseDescriptor = $convert.base64Decode(
    'ChBHZXRDZWxsc1Jlc3BvbnNlEhQKBWNlbGxzGAEgAygJUgVjZWxscxIeCgpyZXNvbHV0aW9uGA'
    'IgASgFUgpyZXNvbHV0aW9uEhwKCXRydW5jYXRlZBgDIAEoCFIJdHJ1bmNhdGVk');

@$core.Deprecated('Use regionDescriptor instead')
const Region$json = {
  '1': 'Region',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.RegionKind',
      '10': 'kind'
    },
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'local_name', '3': 4, '4': 1, '5': 9, '10': 'localName'},
    {'1': 'country_code', '3': 5, '4': 1, '5': 9, '10': 'countryCode'},
    {'1': 'area_km2', '3': 6, '4': 1, '5': 1, '10': 'areaKm2'},
    {
      '1': 'center',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
  ],
};

/// Descriptor for `Region`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List regionDescriptor = $convert.base64Decode(
    'CgZSZWdpb24SDgoCaWQYASABKAlSAmlkEi0KBGtpbmQYAiABKA4yGS50b2t1bHkuZ2VvLnYxLl'
    'JlZ2lvbktpbmRSBGtpbmQSEgoEbmFtZRgDIAEoCVIEbmFtZRIdCgpsb2NhbF9uYW1lGAQgASgJ'
    'Uglsb2NhbE5hbWUSIQoMY291bnRyeV9jb2RlGAUgASgJUgtjb3VudHJ5Q29kZRIZCghhcmVhX2'
    'ttMhgGIAEoAVIHYXJlYUttMhIwCgZjZW50ZXIYByABKAsyGC50b2t1bHkuY29tbW9uLnYxLkxh'
    'dExuZ1IGY2VudGVy');

@$core.Deprecated('Use regionStatDescriptor instead')
const RegionStat$json = {
  '1': 'RegionStat',
  '2': [
    {
      '1': 'region',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Region',
      '10': 'region'
    },
    {'1': 'percent', '3': 2, '4': 1, '5': 1, '10': 'percent'},
    {'1': 'cell_count', '3': 3, '4': 1, '5': 3, '10': 'cellCount'},
    {'1': 'explored_km2', '3': 4, '4': 1, '5': 1, '10': 'exploredKm2'},
    {'1': 'friend_rank', '3': 5, '4': 1, '5': 5, '10': 'friendRank'},
  ],
};

/// Descriptor for `RegionStat`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List regionStatDescriptor = $convert.base64Decode(
    'CgpSZWdpb25TdGF0Ei0KBnJlZ2lvbhgBIAEoCzIVLnRva3VseS5nZW8udjEuUmVnaW9uUgZyZW'
    'dpb24SGAoHcGVyY2VudBgCIAEoAVIHcGVyY2VudBIdCgpjZWxsX2NvdW50GAMgASgDUgljZWxs'
    'Q291bnQSIQoMZXhwbG9yZWRfa20yGAQgASgBUgtleHBsb3JlZEttMhIfCgtmcmllbmRfcmFuax'
    'gFIAEoBVIKZnJpZW5kUmFuaw==');

@$core.Deprecated('Use getFootprintStatsRequestDescriptor instead')
const GetFootprintStatsRequest$json = {
  '1': 'GetFootprintStatsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.RegionKind',
      '10': 'kind'
    },
    {
      '1': 'at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'at'
    },
  ],
};

/// Descriptor for `GetFootprintStatsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFootprintStatsRequestDescriptor = $convert.base64Decode(
    'ChhHZXRGb290cHJpbnRTdGF0c1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEi0KBG'
    'tpbmQYAiABKA4yGS50b2t1bHkuZ2VvLnYxLlJlZ2lvbktpbmRSBGtpbmQSKAoCYXQYAyABKAsy'
    'GC50b2t1bHkuY29tbW9uLnYxLkxhdExuZ1ICYXQ=');

@$core.Deprecated('Use getFootprintStatsResponseDescriptor instead')
const GetFootprintStatsResponse$json = {
  '1': 'GetFootprintStatsResponse',
  '2': [
    {
      '1': 'world',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.RegionStat',
      '10': 'world'
    },
    {
      '1': 'regions',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.RegionStat',
      '10': 'regions'
    },
    {'1': 'total_cell_count', '3': 3, '4': 1, '5': 3, '10': 'totalCellCount'},
    {'1': 'country_count', '3': 4, '4': 1, '5': 5, '10': 'countryCount'},
  ],
};

/// Descriptor for `GetFootprintStatsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFootprintStatsResponseDescriptor = $convert.base64Decode(
    'ChlHZXRGb290cHJpbnRTdGF0c1Jlc3BvbnNlEi8KBXdvcmxkGAEgASgLMhkudG9rdWx5Lmdlby'
    '52MS5SZWdpb25TdGF0UgV3b3JsZBIzCgdyZWdpb25zGAIgAygLMhkudG9rdWx5Lmdlby52MS5S'
    'ZWdpb25TdGF0UgdyZWdpb25zEigKEHRvdGFsX2NlbGxfY291bnQYAyABKANSDnRvdGFsQ2VsbE'
    'NvdW50EiMKDWNvdW50cnlfY291bnQYBCABKAVSDGNvdW50cnlDb3VudA==');

@$core.Deprecated('Use getLeaderboardRequestDescriptor instead')
const GetLeaderboardRequest$json = {
  '1': 'GetLeaderboardRequest',
  '2': [
    {'1': 'region_id', '3': 1, '4': 1, '5': 9, '10': 'regionId'},
    {
      '1': 'scope',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.LeaderboardScope',
      '10': 'scope'
    },
    {'1': 'limit', '3': 3, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `GetLeaderboardRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLeaderboardRequestDescriptor = $convert.base64Decode(
    'ChVHZXRMZWFkZXJib2FyZFJlcXVlc3QSGwoJcmVnaW9uX2lkGAEgASgJUghyZWdpb25JZBI1Cg'
    'VzY29wZRgCIAEoDjIfLnRva3VseS5nZW8udjEuTGVhZGVyYm9hcmRTY29wZVIFc2NvcGUSFAoF'
    'bGltaXQYAyABKAVSBWxpbWl0');

@$core.Deprecated('Use getLeaderboardResponseDescriptor instead')
const GetLeaderboardResponse$json = {
  '1': 'GetLeaderboardResponse',
  '2': [
    {
      '1': 'region',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Region',
      '10': 'region'
    },
    {
      '1': 'entries',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.LeaderboardEntry',
      '10': 'entries'
    },
    {
      '1': 'me',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.LeaderboardEntry',
      '10': 'me'
    },
  ],
};

/// Descriptor for `GetLeaderboardResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getLeaderboardResponseDescriptor = $convert.base64Decode(
    'ChZHZXRMZWFkZXJib2FyZFJlc3BvbnNlEi0KBnJlZ2lvbhgBIAEoCzIVLnRva3VseS5nZW8udj'
    'EuUmVnaW9uUgZyZWdpb24SOQoHZW50cmllcxgCIAMoCzIfLnRva3VseS5nZW8udjEuTGVhZGVy'
    'Ym9hcmRFbnRyeVIHZW50cmllcxIvCgJtZRgDIAEoCzIfLnRva3VseS5nZW8udjEuTGVhZGVyYm'
    '9hcmRFbnRyeVICbWU=');

@$core.Deprecated('Use leaderboardEntryDescriptor instead')
const LeaderboardEntry$json = {
  '1': 'LeaderboardEntry',
  '2': [
    {'1': 'rank', '3': 1, '4': 1, '5': 5, '10': 'rank'},
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'percent', '3': 3, '4': 1, '5': 1, '10': 'percent'},
    {'1': 'cell_count', '3': 4, '4': 1, '5': 3, '10': 'cellCount'},
  ],
};

/// Descriptor for `LeaderboardEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaderboardEntryDescriptor = $convert.base64Decode(
    'ChBMZWFkZXJib2FyZEVudHJ5EhIKBHJhbmsYASABKAVSBHJhbmsSMQoEdXNlchgCIAEoCzIdLn'
    'Rva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBHVzZXISGAoHcGVyY2VudBgDIAEoAVIHcGVy'
    'Y2VudBIdCgpjZWxsX2NvdW50GAQgASgDUgljZWxsQ291bnQ=');

@$core.Deprecated('Use getRecapRequestDescriptor instead')
const GetRecapRequest$json = {
  '1': 'GetRecapRequest',
  '2': [
    {'1': 'mark_seen', '3': 1, '4': 1, '5': 8, '10': 'markSeen'},
  ],
};

/// Descriptor for `GetRecapRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRecapRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRSZWNhcFJlcXVlc3QSGwoJbWFya19zZWVuGAEgASgIUghtYXJrU2Vlbg==');

@$core.Deprecated('Use getRecapResponseDescriptor instead')
const GetRecapResponse$json = {
  '1': 'GetRecapResponse',
  '2': [
    {
      '1': 'since',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'since'
    },
    {'1': 'new_cells', '3': 2, '4': 3, '5': 9, '10': 'newCells'},
    {'1': 'new_cell_count', '3': 3, '4': 1, '5': 3, '10': 'newCellCount'},
    {
      '1': 'regions',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.RegionStat',
      '10': 'regions'
    },
    {
      '1': 'new_regions',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Region',
      '10': 'newRegions'
    },
    {'1': 'distance_meters', '3': 6, '4': 1, '5': 1, '10': 'distanceMeters'},
    {
      '1': 'bounds',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.BoundingBox',
      '10': 'bounds'
    },
  ],
};

/// Descriptor for `GetRecapResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRecapResponseDescriptor = $convert.base64Decode(
    'ChBHZXRSZWNhcFJlc3BvbnNlEjAKBXNpbmNlGAEgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbW'
    'VzdGFtcFIFc2luY2USGwoJbmV3X2NlbGxzGAIgAygJUghuZXdDZWxscxIkCg5uZXdfY2VsbF9j'
    'b3VudBgDIAEoA1IMbmV3Q2VsbENvdW50EjMKB3JlZ2lvbnMYBCADKAsyGS50b2t1bHkuZ2VvLn'
    'YxLlJlZ2lvblN0YXRSB3JlZ2lvbnMSNgoLbmV3X3JlZ2lvbnMYBSADKAsyFS50b2t1bHkuZ2Vv'
    'LnYxLlJlZ2lvblIKbmV3UmVnaW9ucxInCg9kaXN0YW5jZV9tZXRlcnMYBiABKAFSDmRpc3Rhbm'
    'NlTWV0ZXJzEjUKBmJvdW5kcxgHIAEoCzIdLnRva3VseS5jb21tb24udjEuQm91bmRpbmdCb3hS'
    'BmJvdW5kcw==');

@$core.Deprecated('Use importDescriptor instead')
const Import$json = {
  '1': 'Import',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.ImportStatus',
      '10': 'status'
    },
    {
      '1': 'formats',
      '3': 3,
      '4': 3,
      '5': 14,
      '6': '.tokuly.geo.v1.ImportFormat',
      '10': 'formats'
    },
    {'1': 'shared', '3': 4, '4': 1, '5': 8, '10': 'shared'},
    {'1': 'file_name', '3': 5, '4': 1, '5': 9, '10': 'fileName'},
    {'1': 'bytes_read', '3': 6, '4': 1, '5': 3, '10': 'bytesRead'},
    {'1': 'bytes_total', '3': 7, '4': 1, '5': 3, '10': 'bytesTotal'},
    {'1': 'points_read', '3': 8, '4': 1, '5': 3, '10': 'pointsRead'},
    {'1': 'points_used', '3': 9, '4': 1, '5': 3, '10': 'pointsUsed'},
    {'1': 'new_cell_count', '3': 10, '4': 1, '5': 3, '10': 'newCellCount'},
    {
      '1': 'new_country_count',
      '3': 11,
      '4': 1,
      '5': 5,
      '10': 'newCountryCount'
    },
    {'1': 'new_admin1_count', '3': 12, '4': 1, '5': 5, '10': 'newAdmin1Count'},
    {'1': 'suggestion_count', '3': 13, '4': 1, '5': 5, '10': 'suggestionCount'},
    {
      '1': 'oldest_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'oldestAt'
    },
    {
      '1': 'newest_at',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'newestAt'
    },
    {'1': 'error', '3': 16, '4': 1, '5': 9, '10': 'error'},
    {
      '1': 'created_at',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'finished_at',
      '3': 18,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'finishedAt'
    },
  ],
};

/// Descriptor for `Import`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List importDescriptor = $convert.base64Decode(
    'CgZJbXBvcnQSDgoCaWQYASABKAlSAmlkEjMKBnN0YXR1cxgCIAEoDjIbLnRva3VseS5nZW8udj'
    'EuSW1wb3J0U3RhdHVzUgZzdGF0dXMSNQoHZm9ybWF0cxgDIAMoDjIbLnRva3VseS5nZW8udjEu'
    'SW1wb3J0Rm9ybWF0Ugdmb3JtYXRzEhYKBnNoYXJlZBgEIAEoCFIGc2hhcmVkEhsKCWZpbGVfbm'
    'FtZRgFIAEoCVIIZmlsZU5hbWUSHQoKYnl0ZXNfcmVhZBgGIAEoA1IJYnl0ZXNSZWFkEh8KC2J5'
    'dGVzX3RvdGFsGAcgASgDUgpieXRlc1RvdGFsEh8KC3BvaW50c19yZWFkGAggASgDUgpwb2ludH'
    'NSZWFkEh8KC3BvaW50c191c2VkGAkgASgDUgpwb2ludHNVc2VkEiQKDm5ld19jZWxsX2NvdW50'
    'GAogASgDUgxuZXdDZWxsQ291bnQSKgoRbmV3X2NvdW50cnlfY291bnQYCyABKAVSD25ld0NvdW'
    '50cnlDb3VudBIoChBuZXdfYWRtaW4xX2NvdW50GAwgASgFUg5uZXdBZG1pbjFDb3VudBIpChBz'
    'dWdnZXN0aW9uX2NvdW50GA0gASgFUg9zdWdnZXN0aW9uQ291bnQSNwoJb2xkZXN0X2F0GA4gAS'
    'gLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIb2xkZXN0QXQSNwoJbmV3ZXN0X2F0GA8g'
    'ASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIbmV3ZXN0QXQSFAoFZXJyb3IYECABKA'
    'lSBWVycm9yEjkKCmNyZWF0ZWRfYXQYESABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'UgljcmVhdGVkQXQSOwoLZmluaXNoZWRfYXQYEiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZX'
    'N0YW1wUgpmaW5pc2hlZEF0');

@$core.Deprecated('Use startImportRequestDescriptor instead')
const StartImportRequest$json = {
  '1': 'StartImportRequest',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'assetId'},
    {'1': 'shared', '3': 2, '4': 1, '5': 8, '10': 'shared'},
  ],
};

/// Descriptor for `StartImportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startImportRequestDescriptor = $convert.base64Decode(
    'ChJTdGFydEltcG9ydFJlcXVlc3QSNgoIYXNzZXRfaWQYASABKAlCG7pIBXIDsAEBgrUYD0FTU0'
    'VUX05PVF9GT1VORFIHYXNzZXRJZBIWCgZzaGFyZWQYAiABKAhSBnNoYXJlZA==');

@$core.Deprecated('Use startImportResponseDescriptor instead')
const StartImportResponse$json = {
  '1': 'StartImportResponse',
  '2': [
    {
      '1': 'import',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Import',
      '10': 'import'
    },
  ],
};

/// Descriptor for `StartImportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startImportResponseDescriptor = $convert.base64Decode(
    'ChNTdGFydEltcG9ydFJlc3BvbnNlEi0KBmltcG9ydBgBIAEoCzIVLnRva3VseS5nZW8udjEuSW'
    '1wb3J0UgZpbXBvcnQ=');

@$core.Deprecated('Use getImportRequestDescriptor instead')
const GetImportRequest$json = {
  '1': 'GetImportRequest',
  '2': [
    {'1': 'import_id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'importId'},
  ],
};

/// Descriptor for `GetImportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getImportRequestDescriptor = $convert.base64Decode(
    'ChBHZXRJbXBvcnRSZXF1ZXN0EjkKCWltcG9ydF9pZBgBIAEoCUIcukgFcgOwAQGCtRgQSU1QT1'
    'JUX05PVF9GT1VORFIIaW1wb3J0SWQ=');

@$core.Deprecated('Use getImportResponseDescriptor instead')
const GetImportResponse$json = {
  '1': 'GetImportResponse',
  '2': [
    {
      '1': 'import',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Import',
      '10': 'import'
    },
  ],
};

/// Descriptor for `GetImportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getImportResponseDescriptor = $convert.base64Decode(
    'ChFHZXRJbXBvcnRSZXNwb25zZRItCgZpbXBvcnQYASABKAsyFS50b2t1bHkuZ2VvLnYxLkltcG'
    '9ydFIGaW1wb3J0');

@$core.Deprecated('Use listImportsRequestDescriptor instead')
const ListImportsRequest$json = {
  '1': 'ListImportsRequest',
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

/// Descriptor for `ListImportsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listImportsRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0SW1wb3J0c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udjEuUG'
    'FnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listImportsResponseDescriptor instead')
const ListImportsResponse$json = {
  '1': 'ListImportsResponse',
  '2': [
    {
      '1': 'imports',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Import',
      '10': 'imports'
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

/// Descriptor for `ListImportsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listImportsResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0SW1wb3J0c1Jlc3BvbnNlEi8KB2ltcG9ydHMYASADKAsyFS50b2t1bHkuZ2VvLnYxLk'
    'ltcG9ydFIHaW1wb3J0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5m'
    'b1IEcGFnZQ==');

@$core.Deprecated('Use setImportSharedRequestDescriptor instead')
const SetImportSharedRequest$json = {
  '1': 'SetImportSharedRequest',
  '2': [
    {'1': 'import_id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'importId'},
    {'1': 'shared', '3': 2, '4': 1, '5': 8, '10': 'shared'},
  ],
};

/// Descriptor for `SetImportSharedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setImportSharedRequestDescriptor = $convert.base64Decode(
    'ChZTZXRJbXBvcnRTaGFyZWRSZXF1ZXN0EjkKCWltcG9ydF9pZBgBIAEoCUIcukgFcgOwAQGCtR'
    'gQSU1QT1JUX05PVF9GT1VORFIIaW1wb3J0SWQSFgoGc2hhcmVkGAIgASgIUgZzaGFyZWQ=');

@$core.Deprecated('Use setImportSharedResponseDescriptor instead')
const SetImportSharedResponse$json = {
  '1': 'SetImportSharedResponse',
  '2': [
    {
      '1': 'import',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Import',
      '10': 'import'
    },
  ],
};

/// Descriptor for `SetImportSharedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setImportSharedResponseDescriptor =
    $convert.base64Decode(
        'ChdTZXRJbXBvcnRTaGFyZWRSZXNwb25zZRItCgZpbXBvcnQYASABKAsyFS50b2t1bHkuZ2VvLn'
        'YxLkltcG9ydFIGaW1wb3J0');

@$core.Deprecated('Use cancelImportRequestDescriptor instead')
const CancelImportRequest$json = {
  '1': 'CancelImportRequest',
  '2': [
    {'1': 'import_id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'importId'},
  ],
};

/// Descriptor for `CancelImportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelImportRequestDescriptor = $convert.base64Decode(
    'ChNDYW5jZWxJbXBvcnRSZXF1ZXN0EjkKCWltcG9ydF9pZBgBIAEoCUIcukgFcgOwAQGCtRgQSU'
    '1QT1JUX05PVF9GT1VORFIIaW1wb3J0SWQ=');

@$core.Deprecated('Use cancelImportResponseDescriptor instead')
const CancelImportResponse$json = {
  '1': 'CancelImportResponse',
  '2': [
    {
      '1': 'import',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Import',
      '10': 'import'
    },
  ],
};

/// Descriptor for `CancelImportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelImportResponseDescriptor = $convert.base64Decode(
    'ChRDYW5jZWxJbXBvcnRSZXNwb25zZRItCgZpbXBvcnQYASABKAsyFS50b2t1bHkuZ2VvLnYxLk'
    'ltcG9ydFIGaW1wb3J0');

@$core.Deprecated('Use undoImportRequestDescriptor instead')
const UndoImportRequest$json = {
  '1': 'UndoImportRequest',
  '2': [
    {'1': 'import_id', '3': 1, '4': 1, '5': 9, '8': {}, '10': 'importId'},
  ],
};

/// Descriptor for `UndoImportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List undoImportRequestDescriptor = $convert.base64Decode(
    'ChFVbmRvSW1wb3J0UmVxdWVzdBI5CglpbXBvcnRfaWQYASABKAlCHLpIBXIDsAEBgrUYEElNUE'
    '9SVF9OT1RfRk9VTkRSCGltcG9ydElk');

@$core.Deprecated('Use undoImportResponseDescriptor instead')
const UndoImportResponse$json = {
  '1': 'UndoImportResponse',
  '2': [
    {
      '1': 'import',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Import',
      '10': 'import'
    },
  ],
};

/// Descriptor for `UndoImportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List undoImportResponseDescriptor = $convert.base64Decode(
    'ChJVbmRvSW1wb3J0UmVzcG9uc2USLQoGaW1wb3J0GAEgASgLMhUudG9rdWx5Lmdlby52MS5JbX'
    'BvcnRSBmltcG9ydA==');

@$core.Deprecated('Use destinationDescriptor instead')
const Destination$json = {
  '1': 'Destination',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'userId'},
    {'1': 'place_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'placeId'},
    {
      '1': 'position',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '9': 0,
      '10': 'position'
    },
    {'1': 'name', '3': 4, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'resolved',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'resolved'
    },
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `Destination`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List destinationDescriptor = $convert.base64Decode(
    'CgtEZXN0aW5hdGlvbhIZCgd1c2VyX2lkGAEgASgJSABSBnVzZXJJZBIbCghwbGFjZV9pZBgCIA'
    'EoCUgAUgdwbGFjZUlkEjYKCHBvc2l0aW9uGAMgASgLMhgudG9rdWx5LmNvbW1vbi52MS5MYXRM'
    'bmdIAFIIcG9zaXRpb24SEgoEbmFtZRgEIAEoCVIEbmFtZRI0CghyZXNvbHZlZBgFIAEoCzIYLn'
    'Rva3VseS5jb21tb24udjEuTGF0TG5nUghyZXNvbHZlZEIICgZ0YXJnZXQ=');

@$core.Deprecated('Use tripDescriptor instead')
const Trip$json = {
  '1': 'Trip',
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
      '1': 'destination',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Destination',
      '10': 'destination'
    },
    {
      '1': 'mode',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.TravelMode',
      '10': 'mode'
    },
    {
      '1': 'status',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.TripStatus',
      '10': 'status'
    },
    {
      '1': 'started_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'eta',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'eta'
    },
    {
      '1': 'distance_remaining_meters',
      '3': 8,
      '4': 1,
      '5': 1,
      '10': 'distanceRemainingMeters'
    },
    {'1': 'route_polyline', '3': 9, '4': 1, '5': 9, '10': 'routePolyline'},
    {
      '1': 'ended_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
    {
      '1': 'shared_with_user_ids',
      '3': 11,
      '4': 3,
      '5': 9,
      '10': 'sharedWithUserIds'
    },
    {
      '1': 'notify_on_arrival',
      '3': 12,
      '4': 1,
      '5': 8,
      '10': 'notifyOnArrival'
    },
  ],
};

/// Descriptor for `Trip`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List tripDescriptor = $convert.base64Decode(
    'CgRUcmlwEg4KAmlkGAEgASgJUgJpZBIxCgR1c2VyGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS'
    '5Vc2VyU3VtbWFyeVIEdXNlchI8CgtkZXN0aW5hdGlvbhgDIAEoCzIaLnRva3VseS5nZW8udjEu'
    'RGVzdGluYXRpb25SC2Rlc3RpbmF0aW9uEi0KBG1vZGUYBCABKA4yGS50b2t1bHkuZ2VvLnYxLl'
    'RyYXZlbE1vZGVSBG1vZGUSMQoGc3RhdHVzGAUgASgOMhkudG9rdWx5Lmdlby52MS5UcmlwU3Rh'
    'dHVzUgZzdGF0dXMSOQoKc3RhcnRlZF9hdBgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3'
    'RhbXBSCXN0YXJ0ZWRBdBIsCgNldGEYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'UgNldGESOgoZZGlzdGFuY2VfcmVtYWluaW5nX21ldGVycxgIIAEoAVIXZGlzdGFuY2VSZW1haW'
    '5pbmdNZXRlcnMSJQoOcm91dGVfcG9seWxpbmUYCSABKAlSDXJvdXRlUG9seWxpbmUSNQoIZW5k'
    'ZWRfYXQYCiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgdlbmRlZEF0Ei8KFHNoYX'
    'JlZF93aXRoX3VzZXJfaWRzGAsgAygJUhFzaGFyZWRXaXRoVXNlcklkcxIqChFub3RpZnlfb25f'
    'YXJyaXZhbBgMIAEoCFIPbm90aWZ5T25BcnJpdmFs');

@$core.Deprecated('Use startTripRequestDescriptor instead')
const StartTripRequest$json = {
  '1': 'StartTripRequest',
  '2': [
    {
      '1': 'destination',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Destination',
      '10': 'destination'
    },
    {
      '1': 'mode',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.TravelMode',
      '10': 'mode'
    },
    {
      '1': 'share_with_user_ids',
      '3': 3,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'shareWithUserIds'
    },
    {'1': 'notify_on_arrival', '3': 4, '4': 1, '5': 8, '10': 'notifyOnArrival'},
  ],
};

/// Descriptor for `StartTripRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startTripRequestDescriptor = $convert.base64Decode(
    'ChBTdGFydFRyaXBSZXF1ZXN0EjwKC2Rlc3RpbmF0aW9uGAEgASgLMhoudG9rdWx5Lmdlby52MS'
    '5EZXN0aW5hdGlvblILZGVzdGluYXRpb24SLQoEbW9kZRgCIAEoDjIZLnRva3VseS5nZW8udjEu'
    'VHJhdmVsTW9kZVIEbW9kZRJtChNzaGFyZV93aXRoX3VzZXJfaWRzGAMgAygJQj66SAySAQkQZC'
    'IFcgOwAQGCtRgOVE9PX01BTllfVVNFUlOKtRgZCgtzdHJpbmcudXVpZBIKSU5WQUxJRF9JRFIQ'
    'c2hhcmVXaXRoVXNlcklkcxIqChFub3RpZnlfb25fYXJyaXZhbBgEIAEoCFIPbm90aWZ5T25Bcn'
    'JpdmFs');

@$core.Deprecated('Use startTripResponseDescriptor instead')
const StartTripResponse$json = {
  '1': 'StartTripResponse',
  '2': [
    {
      '1': 'trip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Trip',
      '10': 'trip'
    },
  ],
};

/// Descriptor for `StartTripResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startTripResponseDescriptor = $convert.base64Decode(
    'ChFTdGFydFRyaXBSZXNwb25zZRInCgR0cmlwGAEgASgLMhMudG9rdWx5Lmdlby52MS5UcmlwUg'
    'R0cmlw');

@$core.Deprecated('Use endTripRequestDescriptor instead')
const EndTripRequest$json = {
  '1': 'EndTripRequest',
  '2': [
    {'1': 'trip_id', '3': 1, '4': 1, '5': 9, '10': 'tripId'},
  ],
};

/// Descriptor for `EndTripRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endTripRequestDescriptor = $convert
    .base64Decode('Cg5FbmRUcmlwUmVxdWVzdBIXCgd0cmlwX2lkGAEgASgJUgZ0cmlwSWQ=');

@$core.Deprecated('Use endTripResponseDescriptor instead')
const EndTripResponse$json = {
  '1': 'EndTripResponse',
  '2': [
    {
      '1': 'trip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Trip',
      '10': 'trip'
    },
  ],
};

/// Descriptor for `EndTripResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endTripResponseDescriptor = $convert.base64Decode(
    'Cg9FbmRUcmlwUmVzcG9uc2USJwoEdHJpcBgBIAEoCzITLnRva3VseS5nZW8udjEuVHJpcFIEdH'
    'JpcA==');

@$core.Deprecated('Use getTripRequestDescriptor instead')
const GetTripRequest$json = {
  '1': 'GetTripRequest',
  '2': [
    {'1': 'trip_id', '3': 1, '4': 1, '5': 9, '10': 'tripId'},
  ],
};

/// Descriptor for `GetTripRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTripRequestDescriptor = $convert
    .base64Decode('Cg5HZXRUcmlwUmVxdWVzdBIXCgd0cmlwX2lkGAEgASgJUgZ0cmlwSWQ=');

@$core.Deprecated('Use getTripResponseDescriptor instead')
const GetTripResponse$json = {
  '1': 'GetTripResponse',
  '2': [
    {
      '1': 'trip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Trip',
      '10': 'trip'
    },
  ],
};

/// Descriptor for `GetTripResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTripResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRUcmlwUmVzcG9uc2USJwoEdHJpcBgBIAEoCzITLnRva3VseS5nZW8udjEuVHJpcFIEdH'
    'JpcA==');

@$core.Deprecated('Use listActiveTripsRequestDescriptor instead')
const ListActiveTripsRequest$json = {
  '1': 'ListActiveTripsRequest',
};

/// Descriptor for `ListActiveTripsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listActiveTripsRequestDescriptor =
    $convert.base64Decode('ChZMaXN0QWN0aXZlVHJpcHNSZXF1ZXN0');

@$core.Deprecated('Use listActiveTripsResponseDescriptor instead')
const ListActiveTripsResponse$json = {
  '1': 'ListActiveTripsResponse',
  '2': [
    {
      '1': 'trips',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Trip',
      '10': 'trips'
    },
  ],
};

/// Descriptor for `ListActiveTripsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listActiveTripsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0QWN0aXZlVHJpcHNSZXNwb25zZRIpCgV0cmlwcxgBIAMoCzITLnRva3VseS5nZW8udj'
        'EuVHJpcFIFdHJpcHM=');

@$core.Deprecated('Use getDirectionsRequestDescriptor instead')
const GetDirectionsRequest$json = {
  '1': 'GetDirectionsRequest',
  '2': [
    {
      '1': 'origin',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'origin'
    },
    {
      '1': 'destination',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Destination',
      '10': 'destination'
    },
    {
      '1': 'mode',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.TravelMode',
      '10': 'mode'
    },
  ],
};

/// Descriptor for `GetDirectionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDirectionsRequestDescriptor = $convert.base64Decode(
    'ChRHZXREaXJlY3Rpb25zUmVxdWVzdBIwCgZvcmlnaW4YASABKAsyGC50b2t1bHkuY29tbW9uLn'
    'YxLkxhdExuZ1IGb3JpZ2luEjwKC2Rlc3RpbmF0aW9uGAIgASgLMhoudG9rdWx5Lmdlby52MS5E'
    'ZXN0aW5hdGlvblILZGVzdGluYXRpb24SLQoEbW9kZRgDIAEoDjIZLnRva3VseS5nZW8udjEuVH'
    'JhdmVsTW9kZVIEbW9kZQ==');

@$core.Deprecated('Use getDirectionsResponseDescriptor instead')
const GetDirectionsResponse$json = {
  '1': 'GetDirectionsResponse',
  '2': [
    {'1': 'distance_meters', '3': 1, '4': 1, '5': 1, '10': 'distanceMeters'},
    {'1': 'duration_seconds', '3': 2, '4': 1, '5': 5, '10': 'durationSeconds'},
    {'1': 'polyline', '3': 3, '4': 1, '5': 9, '10': 'polyline'},
    {'1': 'provider', '3': 4, '4': 1, '5': 9, '10': 'provider'},
    {
      '1': 'steps',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.DirectionStep',
      '10': 'steps'
    },
  ],
};

/// Descriptor for `GetDirectionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDirectionsResponseDescriptor = $convert.base64Decode(
    'ChVHZXREaXJlY3Rpb25zUmVzcG9uc2USJwoPZGlzdGFuY2VfbWV0ZXJzGAEgASgBUg5kaXN0YW'
    '5jZU1ldGVycxIpChBkdXJhdGlvbl9zZWNvbmRzGAIgASgFUg9kdXJhdGlvblNlY29uZHMSGgoI'
    'cG9seWxpbmUYAyABKAlSCHBvbHlsaW5lEhoKCHByb3ZpZGVyGAQgASgJUghwcm92aWRlchIyCg'
    'VzdGVwcxgFIAMoCzIcLnRva3VseS5nZW8udjEuRGlyZWN0aW9uU3RlcFIFc3RlcHM=');

@$core.Deprecated('Use directionStepDescriptor instead')
const DirectionStep$json = {
  '1': 'DirectionStep',
  '2': [
    {'1': 'instruction', '3': 1, '4': 1, '5': 9, '10': 'instruction'},
    {'1': 'distance_meters', '3': 2, '4': 1, '5': 1, '10': 'distanceMeters'},
    {'1': 'duration_seconds', '3': 3, '4': 1, '5': 5, '10': 'durationSeconds'},
  ],
};

/// Descriptor for `DirectionStep`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List directionStepDescriptor = $convert.base64Decode(
    'Cg1EaXJlY3Rpb25TdGVwEiAKC2luc3RydWN0aW9uGAEgASgJUgtpbnN0cnVjdGlvbhInCg9kaX'
    'N0YW5jZV9tZXRlcnMYAiABKAFSDmRpc3RhbmNlTWV0ZXJzEikKEGR1cmF0aW9uX3NlY29uZHMY'
    'AyABKAVSD2R1cmF0aW9uU2Vjb25kcw==');

@$core.Deprecated('Use placeAlertDescriptor instead')
const PlaceAlert$json = {
  '1': 'PlaceAlert',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'owner',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'owner'
    },
    {
      '1': 'subject',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'subject'
    },
    {'1': 'place_name', '3': 4, '4': 1, '5': 9, '10': 'placeName'},
    {
      '1': 'center',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'center'
    },
    {'1': 'radius_meters', '3': 6, '4': 1, '5': 1, '10': 'radiusMeters'},
    {
      '1': 'trigger',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.AlertTrigger',
      '10': 'trigger'
    },
    {'1': 'recurring', '3': 8, '4': 1, '5': 8, '10': 'recurring'},
    {
      '1': 'status',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.AlertStatus',
      '10': 'status'
    },
    {
      '1': 'created_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'last_fired_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastFiredAt'
    },
    {
      '1': 'subject_place_label',
      '3': 12,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceLabel',
      '10': 'subjectPlaceLabel'
    },
    {
      '1': 'expires_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `PlaceAlert`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List placeAlertDescriptor = $convert.base64Decode(
    'CgpQbGFjZUFsZXJ0Eg4KAmlkGAEgASgJUgJpZBIzCgVvd25lchgCIAEoCzIdLnRva3VseS5jb2'
    '1tb24udjEuVXNlclN1bW1hcnlSBW93bmVyEjcKB3N1YmplY3QYAyABKAsyHS50b2t1bHkuY29t'
    'bW9uLnYxLlVzZXJTdW1tYXJ5UgdzdWJqZWN0Eh0KCnBsYWNlX25hbWUYBCABKAlSCXBsYWNlTm'
    'FtZRIwCgZjZW50ZXIYBSABKAsyGC50b2t1bHkuY29tbW9uLnYxLkxhdExuZ1IGY2VudGVyEiMK'
    'DXJhZGl1c19tZXRlcnMYBiABKAFSDHJhZGl1c01ldGVycxI1Cgd0cmlnZ2VyGAcgASgOMhsudG'
    '9rdWx5Lmdlby52MS5BbGVydFRyaWdnZXJSB3RyaWdnZXISHAoJcmVjdXJyaW5nGAggASgIUgly'
    'ZWN1cnJpbmcSMgoGc3RhdHVzGAkgASgOMhoudG9rdWx5Lmdlby52MS5BbGVydFN0YXR1c1IGc3'
    'RhdHVzEjkKCmNyZWF0ZWRfYXQYCiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglj'
    'cmVhdGVkQXQSPgoNbGFzdF9maXJlZF9hdBgLIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3'
    'RhbXBSC2xhc3RGaXJlZEF0EkkKE3N1YmplY3RfcGxhY2VfbGFiZWwYDCABKA4yGS50b2t1bHku'
    'Z2VvLnYxLlBsYWNlTGFiZWxSEXN1YmplY3RQbGFjZUxhYmVsEjkKCmV4cGlyZXNfYXQYDSABKA'
    'syGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglleHBpcmVzQXQ=');

@$core.Deprecated('Use createPlaceAlertRequestDescriptor instead')
const CreatePlaceAlertRequest$json = {
  '1': 'CreatePlaceAlertRequest',
  '2': [
    {'1': 'subject_user_id', '3': 1, '4': 1, '5': 9, '10': 'subjectUserId'},
    {'1': 'place_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'placeId'},
    {
      '1': 'center',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '9': 0,
      '10': 'center'
    },
    {
      '1': 'subject_place_label',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceLabel',
      '9': 0,
      '10': 'subjectPlaceLabel'
    },
    {
      '1': 'radius_meters',
      '3': 5,
      '4': 1,
      '5': 1,
      '8': {},
      '10': 'radiusMeters'
    },
    {'1': 'place_name', '3': 6, '4': 1, '5': 9, '10': 'placeName'},
    {
      '1': 'trigger',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.AlertTrigger',
      '10': 'trigger'
    },
    {'1': 'recurring', '3': 8, '4': 1, '5': 8, '10': 'recurring'},
  ],
  '8': [
    {'1': 'where'},
  ],
};

/// Descriptor for `CreatePlaceAlertRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPlaceAlertRequestDescriptor = $convert.base64Decode(
    'ChdDcmVhdGVQbGFjZUFsZXJ0UmVxdWVzdBImCg9zdWJqZWN0X3VzZXJfaWQYASABKAlSDXN1Ym'
    'plY3RVc2VySWQSGwoIcGxhY2VfaWQYAiABKAlIAFIHcGxhY2VJZBIyCgZjZW50ZXIYAyABKAsy'
    'GC50b2t1bHkuY29tbW9uLnYxLkxhdExuZ0gAUgZjZW50ZXISSwoTc3ViamVjdF9wbGFjZV9sYW'
    'JlbBgEIAEoDjIZLnRva3VseS5nZW8udjEuUGxhY2VMYWJlbEgAUhFzdWJqZWN0UGxhY2VMYWJl'
    'bBJRCg1yYWRpdXNfbWV0ZXJzGAUgASgBQiy6SBfYAQESEhkAAAAAAECPQCkAAAAAAAA5QIK1GA'
    '5JTlZBTElEX1JBRElVU1IMcmFkaXVzTWV0ZXJzEh0KCnBsYWNlX25hbWUYBiABKAlSCXBsYWNl'
    'TmFtZRI1Cgd0cmlnZ2VyGAcgASgOMhsudG9rdWx5Lmdlby52MS5BbGVydFRyaWdnZXJSB3RyaW'
    'dnZXISHAoJcmVjdXJyaW5nGAggASgIUglyZWN1cnJpbmdCBwoFd2hlcmU=');

@$core.Deprecated('Use createPlaceAlertResponseDescriptor instead')
const CreatePlaceAlertResponse$json = {
  '1': 'CreatePlaceAlertResponse',
  '2': [
    {
      '1': 'alert',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceAlert',
      '10': 'alert'
    },
  ],
};

/// Descriptor for `CreatePlaceAlertResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPlaceAlertResponseDescriptor =
    $convert.base64Decode(
        'ChhDcmVhdGVQbGFjZUFsZXJ0UmVzcG9uc2USLwoFYWxlcnQYASABKAsyGS50b2t1bHkuZ2VvLn'
        'YxLlBsYWNlQWxlcnRSBWFsZXJ0');

@$core.Deprecated('Use respondPlaceAlertRequestDescriptor instead')
const RespondPlaceAlertRequest$json = {
  '1': 'RespondPlaceAlertRequest',
  '2': [
    {'1': 'alert_id', '3': 1, '4': 1, '5': 9, '10': 'alertId'},
    {'1': 'approve', '3': 2, '4': 1, '5': 8, '10': 'approve'},
  ],
};

/// Descriptor for `RespondPlaceAlertRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondPlaceAlertRequestDescriptor =
    $convert.base64Decode(
        'ChhSZXNwb25kUGxhY2VBbGVydFJlcXVlc3QSGQoIYWxlcnRfaWQYASABKAlSB2FsZXJ0SWQSGA'
        'oHYXBwcm92ZRgCIAEoCFIHYXBwcm92ZQ==');

@$core.Deprecated('Use respondPlaceAlertResponseDescriptor instead')
const RespondPlaceAlertResponse$json = {
  '1': 'RespondPlaceAlertResponse',
  '2': [
    {
      '1': 'alert',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceAlert',
      '10': 'alert'
    },
  ],
};

/// Descriptor for `RespondPlaceAlertResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondPlaceAlertResponseDescriptor =
    $convert.base64Decode(
        'ChlSZXNwb25kUGxhY2VBbGVydFJlc3BvbnNlEi8KBWFsZXJ0GAEgASgLMhkudG9rdWx5Lmdlby'
        '52MS5QbGFjZUFsZXJ0UgVhbGVydA==');

@$core.Deprecated('Use listPlaceAlertsRequestDescriptor instead')
const ListPlaceAlertsRequest$json = {
  '1': 'ListPlaceAlertsRequest',
};

/// Descriptor for `ListPlaceAlertsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPlaceAlertsRequestDescriptor =
    $convert.base64Decode('ChZMaXN0UGxhY2VBbGVydHNSZXF1ZXN0');

@$core.Deprecated('Use listPlaceAlertsResponseDescriptor instead')
const ListPlaceAlertsResponse$json = {
  '1': 'ListPlaceAlertsResponse',
  '2': [
    {
      '1': 'mine',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceAlert',
      '10': 'mine'
    },
    {
      '1': 'about_me',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceAlert',
      '10': 'aboutMe'
    },
  ],
};

/// Descriptor for `ListPlaceAlertsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPlaceAlertsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0UGxhY2VBbGVydHNSZXNwb25zZRItCgRtaW5lGAEgAygLMhkudG9rdWx5Lmdlby52MS'
    '5QbGFjZUFsZXJ0UgRtaW5lEjQKCGFib3V0X21lGAIgAygLMhkudG9rdWx5Lmdlby52MS5QbGFj'
    'ZUFsZXJ0UgdhYm91dE1l');

@$core.Deprecated('Use deletePlaceAlertRequestDescriptor instead')
const DeletePlaceAlertRequest$json = {
  '1': 'DeletePlaceAlertRequest',
  '2': [
    {'1': 'alert_id', '3': 1, '4': 1, '5': 9, '10': 'alertId'},
  ],
};

/// Descriptor for `DeletePlaceAlertRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePlaceAlertRequestDescriptor =
    $convert.base64Decode(
        'ChdEZWxldGVQbGFjZUFsZXJ0UmVxdWVzdBIZCghhbGVydF9pZBgBIAEoCVIHYWxlcnRJZA==');

@$core.Deprecated('Use deletePlaceAlertResponseDescriptor instead')
const DeletePlaceAlertResponse$json = {
  '1': 'DeletePlaceAlertResponse',
};

/// Descriptor for `DeletePlaceAlertResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePlaceAlertResponseDescriptor =
    $convert.base64Decode('ChhEZWxldGVQbGFjZUFsZXJ0UmVzcG9uc2U=');

@$core.Deprecated('Use sosDescriptor instead')
const Sos$json = {
  '1': 'Sos',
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
    {'1': 'message', '3': 3, '4': 1, '5': 9, '10': 'message'},
    {
      '1': 'started_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'resolved_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'resolvedAt'
    },
    {
      '1': 'location',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.FriendLocation',
      '10': 'location'
    },
    {'1': 'notified_user_ids', '3': 7, '4': 3, '5': 9, '10': 'notifiedUserIds'},
  ],
};

/// Descriptor for `Sos`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sosDescriptor = $convert.base64Decode(
    'CgNTb3MSDgoCaWQYASABKAlSAmlkEjEKBHVzZXIYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLl'
    'VzZXJTdW1tYXJ5UgR1c2VyEhgKB21lc3NhZ2UYAyABKAlSB21lc3NhZ2USOQoKc3RhcnRlZF9h'
    'dBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXN0YXJ0ZWRBdBI7CgtyZXNvbH'
    'ZlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCnJlc29sdmVkQXQSOQoI'
    'bG9jYXRpb24YBiABKAsyHS50b2t1bHkuZ2VvLnYxLkZyaWVuZExvY2F0aW9uUghsb2NhdGlvbh'
    'IqChFub3RpZmllZF91c2VyX2lkcxgHIAMoCVIPbm90aWZpZWRVc2VySWRz');

@$core.Deprecated('Use triggerSosRequestDescriptor instead')
const TriggerSosRequest$json = {
  '1': 'TriggerSosRequest',
  '2': [
    {'1': 'message', '3': 1, '4': 1, '5': 9, '10': 'message'},
    {
      '1': 'notify_user_ids',
      '3': 2,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'notifyUserIds'
    },
  ],
};

/// Descriptor for `TriggerSosRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List triggerSosRequestDescriptor = $convert.base64Decode(
    'ChFUcmlnZ2VyU29zUmVxdWVzdBIYCgdtZXNzYWdlGAEgASgJUgdtZXNzYWdlEkIKD25vdGlmeV'
    '91c2VyX2lkcxgCIAMoCUIaukgFkgECEGSCtRgOVE9PX01BTllfVVNFUlNSDW5vdGlmeVVzZXJJ'
    'ZHM=');

@$core.Deprecated('Use triggerSosResponseDescriptor instead')
const TriggerSosResponse$json = {
  '1': 'TriggerSosResponse',
  '2': [
    {
      '1': 'sos',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Sos',
      '10': 'sos'
    },
  ],
};

/// Descriptor for `TriggerSosResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List triggerSosResponseDescriptor = $convert.base64Decode(
    'ChJUcmlnZ2VyU29zUmVzcG9uc2USJAoDc29zGAEgASgLMhIudG9rdWx5Lmdlby52MS5Tb3NSA3'
    'Nvcw==');

@$core.Deprecated('Use resolveSosRequestDescriptor instead')
const ResolveSosRequest$json = {
  '1': 'ResolveSosRequest',
  '2': [
    {'1': 'sos_id', '3': 1, '4': 1, '5': 9, '10': 'sosId'},
  ],
};

/// Descriptor for `ResolveSosRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resolveSosRequestDescriptor = $convert
    .base64Decode('ChFSZXNvbHZlU29zUmVxdWVzdBIVCgZzb3NfaWQYASABKAlSBXNvc0lk');

@$core.Deprecated('Use resolveSosResponseDescriptor instead')
const ResolveSosResponse$json = {
  '1': 'ResolveSosResponse',
};

/// Descriptor for `ResolveSosResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resolveSosResponseDescriptor =
    $convert.base64Decode('ChJSZXNvbHZlU29zUmVzcG9uc2U=');

@$core.Deprecated('Use getActiveSosRequestDescriptor instead')
const GetActiveSosRequest$json = {
  '1': 'GetActiveSosRequest',
};

/// Descriptor for `GetActiveSosRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getActiveSosRequestDescriptor =
    $convert.base64Decode('ChNHZXRBY3RpdmVTb3NSZXF1ZXN0');

@$core.Deprecated('Use getActiveSosResponseDescriptor instead')
const GetActiveSosResponse$json = {
  '1': 'GetActiveSosResponse',
  '2': [
    {
      '1': 'mine',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Sos',
      '10': 'mine'
    },
    {
      '1': 'friends',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.geo.v1.Sos',
      '10': 'friends'
    },
  ],
};

/// Descriptor for `GetActiveSosResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getActiveSosResponseDescriptor = $convert.base64Decode(
    'ChRHZXRBY3RpdmVTb3NSZXNwb25zZRImCgRtaW5lGAEgASgLMhIudG9rdWx5Lmdlby52MS5Tb3'
    'NSBG1pbmUSLAoHZnJpZW5kcxgCIAMoCzISLnRva3VseS5nZW8udjEuU29zUgdmcmllbmRz');

@$core.Deprecated('Use geoEventDescriptor instead')
const GeoEvent$json = {
  '1': 'GeoEvent',
  '2': [
    {
      '1': 'location',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.FriendLocation',
      '9': 0,
      '10': 'location'
    },
    {
      '1': 'location_removed_user_id',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'locationRemovedUserId'
    },
    {
      '1': 'gathering_updated',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Gathering',
      '9': 0,
      '10': 'gatheringUpdated'
    },
    {
      '1': 'gathering_ended_id',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'gatheringEndedId'
    },
    {
      '1': 'trip_updated',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Trip',
      '9': 0,
      '10': 'tripUpdated'
    },
    {
      '1': 'place_alert_updated',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceAlert',
      '9': 0,
      '10': 'placeAlertUpdated'
    },
    {
      '1': 'place_alert_fired',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceAlertFired',
      '9': 0,
      '10': 'placeAlertFired'
    },
    {
      '1': 'sos_updated',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Sos',
      '9': 0,
      '10': 'sosUpdated'
    },
    {
      '1': 'visit',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.VisitEvent',
      '9': 0,
      '10': 'visit'
    },
    {
      '1': 'footprint_progress',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.FootprintProgress',
      '9': 0,
      '10': 'footprintProgress'
    },
    {'1': 'removal_sequence', '3': 11, '4': 1, '5': 3, '10': 'removalSequence'},
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `GeoEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List geoEventDescriptor = $convert.base64Decode(
    'CghHZW9FdmVudBI7Cghsb2NhdGlvbhgBIAEoCzIdLnRva3VseS5nZW8udjEuRnJpZW5kTG9jYX'
    'Rpb25IAFIIbG9jYXRpb24SOQoYbG9jYXRpb25fcmVtb3ZlZF91c2VyX2lkGAIgASgJSABSFWxv'
    'Y2F0aW9uUmVtb3ZlZFVzZXJJZBJHChFnYXRoZXJpbmdfdXBkYXRlZBgDIAEoCzIYLnRva3VseS'
    '5nZW8udjEuR2F0aGVyaW5nSABSEGdhdGhlcmluZ1VwZGF0ZWQSLgoSZ2F0aGVyaW5nX2VuZGVk'
    'X2lkGAQgASgJSABSEGdhdGhlcmluZ0VuZGVkSWQSOAoMdHJpcF91cGRhdGVkGAUgASgLMhMudG'
    '9rdWx5Lmdlby52MS5UcmlwSABSC3RyaXBVcGRhdGVkEksKE3BsYWNlX2FsZXJ0X3VwZGF0ZWQY'
    'BiABKAsyGS50b2t1bHkuZ2VvLnYxLlBsYWNlQWxlcnRIAFIRcGxhY2VBbGVydFVwZGF0ZWQSTA'
    'oRcGxhY2VfYWxlcnRfZmlyZWQYByABKAsyHi50b2t1bHkuZ2VvLnYxLlBsYWNlQWxlcnRGaXJl'
    'ZEgAUg9wbGFjZUFsZXJ0RmlyZWQSNQoLc29zX3VwZGF0ZWQYCCABKAsyEi50b2t1bHkuZ2VvLn'
    'YxLlNvc0gAUgpzb3NVcGRhdGVkEjEKBXZpc2l0GAkgASgLMhkudG9rdWx5Lmdlby52MS5WaXNp'
    'dEV2ZW50SABSBXZpc2l0ElEKEmZvb3RwcmludF9wcm9ncmVzcxgKIAEoCzIgLnRva3VseS5nZW'
    '8udjEuRm9vdHByaW50UHJvZ3Jlc3NIAFIRZm9vdHByaW50UHJvZ3Jlc3MSKQoQcmVtb3ZhbF9z'
    'ZXF1ZW5jZRgLIAEoA1IPcmVtb3ZhbFNlcXVlbmNlQgcKBWV2ZW50');

@$core.Deprecated('Use placeAlertFiredDescriptor instead')
const PlaceAlertFired$json = {
  '1': 'PlaceAlertFired',
  '2': [
    {
      '1': 'alert',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.PlaceAlert',
      '10': 'alert'
    },
    {
      '1': 'fired_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'firedAt'
    },
  ],
};

/// Descriptor for `PlaceAlertFired`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List placeAlertFiredDescriptor = $convert.base64Decode(
    'Cg9QbGFjZUFsZXJ0RmlyZWQSLwoFYWxlcnQYASABKAsyGS50b2t1bHkuZ2VvLnYxLlBsYWNlQW'
    'xlcnRSBWFsZXJ0EjUKCGZpcmVkX2F0GAIgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFt'
    'cFIHZmlyZWRBdA==');

@$core.Deprecated('Use visitEventDescriptor instead')
const VisitEvent$json = {
  '1': 'VisitEvent',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'arrived', '3': 2, '4': 1, '5': 8, '10': 'arrived'},
    {
      '1': 'place_label',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.geo.v1.PlaceLabel',
      '10': 'placeLabel'
    },
    {'1': 'place_name', '3': 4, '4': 1, '5': 9, '10': 'placeName'},
    {
      '1': 'at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'at'
    },
  ],
};

/// Descriptor for `VisitEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List visitEventDescriptor = $convert.base64Decode(
    'CgpWaXNpdEV2ZW50EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIYCgdhcnJpdmVkGAIgASgIUg'
    'dhcnJpdmVkEjoKC3BsYWNlX2xhYmVsGAMgASgOMhkudG9rdWx5Lmdlby52MS5QbGFjZUxhYmVs'
    'UgpwbGFjZUxhYmVsEh0KCnBsYWNlX25hbWUYBCABKAlSCXBsYWNlTmFtZRIqCgJhdBgFIAEoCz'
    'IaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSAmF0');

@$core.Deprecated('Use footprintProgressDescriptor instead')
const FootprintProgress$json = {
  '1': 'FootprintProgress',
  '2': [
    {'1': 'new_cells', '3': 1, '4': 3, '5': 9, '10': 'newCells'},
    {'1': 'total_cell_count', '3': 2, '4': 1, '5': 3, '10': 'totalCellCount'},
    {
      '1': 'new_region',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.geo.v1.Region',
      '10': 'newRegion'
    },
  ],
};

/// Descriptor for `FootprintProgress`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List footprintProgressDescriptor = $convert.base64Decode(
    'ChFGb290cHJpbnRQcm9ncmVzcxIbCgluZXdfY2VsbHMYASADKAlSCG5ld0NlbGxzEigKEHRvdG'
    'FsX2NlbGxfY291bnQYAiABKANSDnRvdGFsQ2VsbENvdW50EjQKCm5ld19yZWdpb24YAyABKAsy'
    'FS50b2t1bHkuZ2VvLnYxLlJlZ2lvblIJbmV3UmVnaW9u');

const $core.Map<$core.String, $core.dynamic> LocationServiceBase$json = {
  '1': 'LocationService',
  '2': [
    {
      '1': 'ReportLocations',
      '2': '.tokuly.geo.v1.ReportLocationsRequest',
      '3': '.tokuly.geo.v1.ReportLocationsResponse'
    },
    {
      '1': 'StopSharing',
      '2': '.tokuly.geo.v1.StopSharingRequest',
      '3': '.tokuly.geo.v1.StopSharingResponse'
    },
    {
      '1': 'ListFriendLocations',
      '2': '.tokuly.geo.v1.ListFriendLocationsRequest',
      '3': '.tokuly.geo.v1.ListFriendLocationsResponse'
    },
    {
      '1': 'WatchFriendLocations',
      '2': '.tokuly.geo.v1.WatchFriendLocationsRequest',
      '3': '.tokuly.geo.v1.WatchFriendLocationsResponse',
      '6': true
    },
    {
      '1': 'GetMyLocation',
      '2': '.tokuly.geo.v1.GetMyLocationRequest',
      '3': '.tokuly.geo.v1.GetMyLocationResponse'
    },
    {
      '1': 'GetGhostSettings',
      '2': '.tokuly.geo.v1.GetGhostSettingsRequest',
      '3': '.tokuly.geo.v1.GetGhostSettingsResponse'
    },
    {
      '1': 'SetGhostMode',
      '2': '.tokuly.geo.v1.SetGhostModeRequest',
      '3': '.tokuly.geo.v1.SetGhostModeResponse'
    },
    {
      '1': 'ListGatherings',
      '2': '.tokuly.geo.v1.ListGatheringsRequest',
      '3': '.tokuly.geo.v1.ListGatheringsResponse'
    },
    {
      '1': 'CreateLiveShare',
      '2': '.tokuly.geo.v1.CreateLiveShareRequest',
      '3': '.tokuly.geo.v1.CreateLiveShareResponse'
    },
    {
      '1': 'ListLiveShares',
      '2': '.tokuly.geo.v1.ListLiveSharesRequest',
      '3': '.tokuly.geo.v1.ListLiveSharesResponse'
    },
    {
      '1': 'RevokeLiveShare',
      '2': '.tokuly.geo.v1.RevokeLiveShareRequest',
      '3': '.tokuly.geo.v1.RevokeLiveShareResponse'
    },
    {
      '1': 'GetLiveShare',
      '2': '.tokuly.geo.v1.GetLiveShareRequest',
      '3': '.tokuly.geo.v1.GetLiveShareResponse'
    },
    {
      '1': 'WatchLiveShare',
      '2': '.tokuly.geo.v1.WatchLiveShareRequest',
      '3': '.tokuly.geo.v1.WatchLiveShareResponse',
      '6': true
    },
  ],
};

@$core.Deprecated('Use locationServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    LocationServiceBase$messageJson = {
  '.tokuly.geo.v1.ReportLocationsRequest': ReportLocationsRequest$json,
  '.tokuly.geo.v1.LocationSample': LocationSample$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.geo.v1.ReportLocationsResponse': ReportLocationsResponse$json,
  '.tokuly.geo.v1.StopSharingRequest': StopSharingRequest$json,
  '.tokuly.geo.v1.StopSharingResponse': StopSharingResponse$json,
  '.tokuly.geo.v1.ListFriendLocationsRequest': ListFriendLocationsRequest$json,
  '.tokuly.geo.v1.ListFriendLocationsResponse':
      ListFriendLocationsResponse$json,
  '.tokuly.geo.v1.FriendLocation': FriendLocation$json,
  '.tokuly.identity.v1.Status': $2.Status$json,
  '.tokuly.geo.v1.WatchFriendLocationsRequest':
      WatchFriendLocationsRequest$json,
  '.tokuly.geo.v1.WatchFriendLocationsResponse':
      WatchFriendLocationsResponse$json,
  '.tokuly.geo.v1.GetMyLocationRequest': GetMyLocationRequest$json,
  '.tokuly.geo.v1.GetMyLocationResponse': GetMyLocationResponse$json,
  '.tokuly.geo.v1.GetGhostSettingsRequest': GetGhostSettingsRequest$json,
  '.tokuly.geo.v1.GetGhostSettingsResponse': GetGhostSettingsResponse$json,
  '.tokuly.geo.v1.GhostSetting': GhostSetting$json,
  '.tokuly.geo.v1.GetGhostSettingsResponse.OverridesEntry':
      GetGhostSettingsResponse_OverridesEntry$json,
  '.tokuly.geo.v1.SetGhostModeRequest': SetGhostModeRequest$json,
  '.tokuly.geo.v1.SetGhostModeResponse': SetGhostModeResponse$json,
  '.tokuly.geo.v1.ListGatheringsRequest': ListGatheringsRequest$json,
  '.tokuly.geo.v1.ListGatheringsResponse': ListGatheringsResponse$json,
  '.tokuly.geo.v1.Gathering': Gathering$json,
  '.tokuly.geo.v1.GatheringMember': GatheringMember$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.geo.v1.CreateLiveShareRequest': CreateLiveShareRequest$json,
  '.tokuly.geo.v1.CreateLiveShareResponse': CreateLiveShareResponse$json,
  '.tokuly.geo.v1.LiveShare': LiveShare$json,
  '.tokuly.geo.v1.ListLiveSharesRequest': ListLiveSharesRequest$json,
  '.tokuly.geo.v1.ListLiveSharesResponse': ListLiveSharesResponse$json,
  '.tokuly.geo.v1.RevokeLiveShareRequest': RevokeLiveShareRequest$json,
  '.tokuly.geo.v1.RevokeLiveShareResponse': RevokeLiveShareResponse$json,
  '.tokuly.geo.v1.GetLiveShareRequest': GetLiveShareRequest$json,
  '.tokuly.geo.v1.GetLiveShareResponse': GetLiveShareResponse$json,
  '.tokuly.geo.v1.WatchLiveShareRequest': WatchLiveShareRequest$json,
  '.tokuly.geo.v1.WatchLiveShareResponse': WatchLiveShareResponse$json,
};

/// Descriptor for `LocationService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List locationServiceDescriptor = $convert.base64Decode(
    'Cg9Mb2NhdGlvblNlcnZpY2USYAoPUmVwb3J0TG9jYXRpb25zEiUudG9rdWx5Lmdlby52MS5SZX'
    'BvcnRMb2NhdGlvbnNSZXF1ZXN0GiYudG9rdWx5Lmdlby52MS5SZXBvcnRMb2NhdGlvbnNSZXNw'
    'b25zZRJUCgtTdG9wU2hhcmluZxIhLnRva3VseS5nZW8udjEuU3RvcFNoYXJpbmdSZXF1ZXN0Gi'
    'IudG9rdWx5Lmdlby52MS5TdG9wU2hhcmluZ1Jlc3BvbnNlEmwKE0xpc3RGcmllbmRMb2NhdGlv'
    'bnMSKS50b2t1bHkuZ2VvLnYxLkxpc3RGcmllbmRMb2NhdGlvbnNSZXF1ZXN0GioudG9rdWx5Lm'
    'dlby52MS5MaXN0RnJpZW5kTG9jYXRpb25zUmVzcG9uc2UScQoUV2F0Y2hGcmllbmRMb2NhdGlv'
    'bnMSKi50b2t1bHkuZ2VvLnYxLldhdGNoRnJpZW5kTG9jYXRpb25zUmVxdWVzdBorLnRva3VseS'
    '5nZW8udjEuV2F0Y2hGcmllbmRMb2NhdGlvbnNSZXNwb25zZTABEloKDUdldE15TG9jYXRpb24S'
    'Iy50b2t1bHkuZ2VvLnYxLkdldE15TG9jYXRpb25SZXF1ZXN0GiQudG9rdWx5Lmdlby52MS5HZX'
    'RNeUxvY2F0aW9uUmVzcG9uc2USYwoQR2V0R2hvc3RTZXR0aW5ncxImLnRva3VseS5nZW8udjEu'
    'R2V0R2hvc3RTZXR0aW5nc1JlcXVlc3QaJy50b2t1bHkuZ2VvLnYxLkdldEdob3N0U2V0dGluZ3'
    'NSZXNwb25zZRJXCgxTZXRHaG9zdE1vZGUSIi50b2t1bHkuZ2VvLnYxLlNldEdob3N0TW9kZVJl'
    'cXVlc3QaIy50b2t1bHkuZ2VvLnYxLlNldEdob3N0TW9kZVJlc3BvbnNlEl0KDkxpc3RHYXRoZX'
    'JpbmdzEiQudG9rdWx5Lmdlby52MS5MaXN0R2F0aGVyaW5nc1JlcXVlc3QaJS50b2t1bHkuZ2Vv'
    'LnYxLkxpc3RHYXRoZXJpbmdzUmVzcG9uc2USYAoPQ3JlYXRlTGl2ZVNoYXJlEiUudG9rdWx5Lm'
    'dlby52MS5DcmVhdGVMaXZlU2hhcmVSZXF1ZXN0GiYudG9rdWx5Lmdlby52MS5DcmVhdGVMaXZl'
    'U2hhcmVSZXNwb25zZRJdCg5MaXN0TGl2ZVNoYXJlcxIkLnRva3VseS5nZW8udjEuTGlzdExpdm'
    'VTaGFyZXNSZXF1ZXN0GiUudG9rdWx5Lmdlby52MS5MaXN0TGl2ZVNoYXJlc1Jlc3BvbnNlEmAK'
    'D1Jldm9rZUxpdmVTaGFyZRIlLnRva3VseS5nZW8udjEuUmV2b2tlTGl2ZVNoYXJlUmVxdWVzdB'
    'omLnRva3VseS5nZW8udjEuUmV2b2tlTGl2ZVNoYXJlUmVzcG9uc2USVwoMR2V0TGl2ZVNoYXJl'
    'EiIudG9rdWx5Lmdlby52MS5HZXRMaXZlU2hhcmVSZXF1ZXN0GiMudG9rdWx5Lmdlby52MS5HZX'
    'RMaXZlU2hhcmVSZXNwb25zZRJfCg5XYXRjaExpdmVTaGFyZRIkLnRva3VseS5nZW8udjEuV2F0'
    'Y2hMaXZlU2hhcmVSZXF1ZXN0GiUudG9rdWx5Lmdlby52MS5XYXRjaExpdmVTaGFyZVJlc3Bvbn'
    'NlMAE=');

const $core.Map<$core.String, $core.dynamic> PlaceServiceBase$json = {
  '1': 'PlaceService',
  '2': [
    {
      '1': 'ListMyPlaces',
      '2': '.tokuly.geo.v1.ListMyPlacesRequest',
      '3': '.tokuly.geo.v1.ListMyPlacesResponse'
    },
    {
      '1': 'CreatePlace',
      '2': '.tokuly.geo.v1.CreatePlaceRequest',
      '3': '.tokuly.geo.v1.CreatePlaceResponse'
    },
    {
      '1': 'UpdatePlace',
      '2': '.tokuly.geo.v1.UpdatePlaceRequest',
      '3': '.tokuly.geo.v1.UpdatePlaceResponse'
    },
    {
      '1': 'DeletePlace',
      '2': '.tokuly.geo.v1.DeletePlaceRequest',
      '3': '.tokuly.geo.v1.DeletePlaceResponse'
    },
    {
      '1': 'GetPlace',
      '2': '.tokuly.geo.v1.GetPlaceRequest',
      '3': '.tokuly.geo.v1.GetPlaceResponse'
    },
    {
      '1': 'SearchPlaces',
      '2': '.tokuly.geo.v1.SearchPlacesRequest',
      '3': '.tokuly.geo.v1.SearchPlacesResponse'
    },
    {
      '1': 'ListPlaceSuggestions',
      '2': '.tokuly.geo.v1.ListPlaceSuggestionsRequest',
      '3': '.tokuly.geo.v1.ListPlaceSuggestionsResponse'
    },
    {
      '1': 'DismissPlaceSuggestion',
      '2': '.tokuly.geo.v1.DismissPlaceSuggestionRequest',
      '3': '.tokuly.geo.v1.DismissPlaceSuggestionResponse'
    },
    {
      '1': 'SavePlace',
      '2': '.tokuly.geo.v1.SavePlaceRequest',
      '3': '.tokuly.geo.v1.SavePlaceResponse'
    },
    {
      '1': 'UnsavePlace',
      '2': '.tokuly.geo.v1.UnsavePlaceRequest',
      '3': '.tokuly.geo.v1.UnsavePlaceResponse'
    },
    {
      '1': 'ListSavedPlaces',
      '2': '.tokuly.geo.v1.ListSavedPlacesRequest',
      '3': '.tokuly.geo.v1.ListSavedPlacesResponse'
    },
    {
      '1': 'ReverseGeocode',
      '2': '.tokuly.geo.v1.ReverseGeocodeRequest',
      '3': '.tokuly.geo.v1.ReverseGeocodeResponse'
    },
    {
      '1': 'CheckIn',
      '2': '.tokuly.geo.v1.CheckInRequest',
      '3': '.tokuly.geo.v1.CheckInResponse'
    },
  ],
};

@$core.Deprecated('Use placeServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PlaceServiceBase$messageJson = {
  '.tokuly.geo.v1.ListMyPlacesRequest': ListMyPlacesRequest$json,
  '.tokuly.geo.v1.ListMyPlacesResponse': ListMyPlacesResponse$json,
  '.tokuly.geo.v1.Place': Place$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.geo.v1.CreatePlaceRequest': CreatePlaceRequest$json,
  '.tokuly.geo.v1.CreatePlaceResponse': CreatePlaceResponse$json,
  '.tokuly.geo.v1.UpdatePlaceRequest': UpdatePlaceRequest$json,
  '.tokuly.geo.v1.UpdatePlaceResponse': UpdatePlaceResponse$json,
  '.tokuly.geo.v1.DeletePlaceRequest': DeletePlaceRequest$json,
  '.tokuly.geo.v1.DeletePlaceResponse': DeletePlaceResponse$json,
  '.tokuly.geo.v1.GetPlaceRequest': GetPlaceRequest$json,
  '.tokuly.geo.v1.GetPlaceResponse': GetPlaceResponse$json,
  '.tokuly.geo.v1.PlaceRegular': PlaceRegular$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.geo.v1.SearchPlacesRequest': SearchPlacesRequest$json,
  '.tokuly.geo.v1.SearchPlacesResponse': SearchPlacesResponse$json,
  '.tokuly.geo.v1.PlaceSearchResult': PlaceSearchResult$json,
  '.tokuly.geo.v1.ListPlaceSuggestionsRequest':
      ListPlaceSuggestionsRequest$json,
  '.tokuly.geo.v1.ListPlaceSuggestionsResponse':
      ListPlaceSuggestionsResponse$json,
  '.tokuly.geo.v1.PlaceSuggestion': PlaceSuggestion$json,
  '.tokuly.geo.v1.DismissPlaceSuggestionRequest':
      DismissPlaceSuggestionRequest$json,
  '.tokuly.geo.v1.DismissPlaceSuggestionResponse':
      DismissPlaceSuggestionResponse$json,
  '.tokuly.geo.v1.SavePlaceRequest': SavePlaceRequest$json,
  '.tokuly.geo.v1.SavePlaceResponse': SavePlaceResponse$json,
  '.tokuly.geo.v1.UnsavePlaceRequest': UnsavePlaceRequest$json,
  '.tokuly.geo.v1.UnsavePlaceResponse': UnsavePlaceResponse$json,
  '.tokuly.geo.v1.ListSavedPlacesRequest': ListSavedPlacesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.geo.v1.ListSavedPlacesResponse': ListSavedPlacesResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.geo.v1.ReverseGeocodeRequest': ReverseGeocodeRequest$json,
  '.tokuly.geo.v1.ReverseGeocodeResponse': ReverseGeocodeResponse$json,
  '.tokuly.geo.v1.GeocodeResult': GeocodeResult$json,
  '.tokuly.geo.v1.CheckInRequest': CheckInRequest$json,
  '.tokuly.geo.v1.CheckInResponse': CheckInResponse$json,
  '.tokuly.geo.v1.Visit': Visit$json,
};

/// Descriptor for `PlaceService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List placeServiceDescriptor = $convert.base64Decode(
    'CgxQbGFjZVNlcnZpY2USVwoMTGlzdE15UGxhY2VzEiIudG9rdWx5Lmdlby52MS5MaXN0TXlQbG'
    'FjZXNSZXF1ZXN0GiMudG9rdWx5Lmdlby52MS5MaXN0TXlQbGFjZXNSZXNwb25zZRJUCgtDcmVh'
    'dGVQbGFjZRIhLnRva3VseS5nZW8udjEuQ3JlYXRlUGxhY2VSZXF1ZXN0GiIudG9rdWx5Lmdlby'
    '52MS5DcmVhdGVQbGFjZVJlc3BvbnNlElQKC1VwZGF0ZVBsYWNlEiEudG9rdWx5Lmdlby52MS5V'
    'cGRhdGVQbGFjZVJlcXVlc3QaIi50b2t1bHkuZ2VvLnYxLlVwZGF0ZVBsYWNlUmVzcG9uc2USVA'
    'oLRGVsZXRlUGxhY2USIS50b2t1bHkuZ2VvLnYxLkRlbGV0ZVBsYWNlUmVxdWVzdBoiLnRva3Vs'
    'eS5nZW8udjEuRGVsZXRlUGxhY2VSZXNwb25zZRJLCghHZXRQbGFjZRIeLnRva3VseS5nZW8udj'
    'EuR2V0UGxhY2VSZXF1ZXN0Gh8udG9rdWx5Lmdlby52MS5HZXRQbGFjZVJlc3BvbnNlElcKDFNl'
    'YXJjaFBsYWNlcxIiLnRva3VseS5nZW8udjEuU2VhcmNoUGxhY2VzUmVxdWVzdBojLnRva3VseS'
    '5nZW8udjEuU2VhcmNoUGxhY2VzUmVzcG9uc2USbwoUTGlzdFBsYWNlU3VnZ2VzdGlvbnMSKi50'
    'b2t1bHkuZ2VvLnYxLkxpc3RQbGFjZVN1Z2dlc3Rpb25zUmVxdWVzdBorLnRva3VseS5nZW8udj'
    'EuTGlzdFBsYWNlU3VnZ2VzdGlvbnNSZXNwb25zZRJ1ChZEaXNtaXNzUGxhY2VTdWdnZXN0aW9u'
    'EiwudG9rdWx5Lmdlby52MS5EaXNtaXNzUGxhY2VTdWdnZXN0aW9uUmVxdWVzdBotLnRva3VseS'
    '5nZW8udjEuRGlzbWlzc1BsYWNlU3VnZ2VzdGlvblJlc3BvbnNlEk4KCVNhdmVQbGFjZRIfLnRv'
    'a3VseS5nZW8udjEuU2F2ZVBsYWNlUmVxdWVzdBogLnRva3VseS5nZW8udjEuU2F2ZVBsYWNlUm'
    'VzcG9uc2USVAoLVW5zYXZlUGxhY2USIS50b2t1bHkuZ2VvLnYxLlVuc2F2ZVBsYWNlUmVxdWVz'
    'dBoiLnRva3VseS5nZW8udjEuVW5zYXZlUGxhY2VSZXNwb25zZRJgCg9MaXN0U2F2ZWRQbGFjZX'
    'MSJS50b2t1bHkuZ2VvLnYxLkxpc3RTYXZlZFBsYWNlc1JlcXVlc3QaJi50b2t1bHkuZ2VvLnYx'
    'Lkxpc3RTYXZlZFBsYWNlc1Jlc3BvbnNlEl0KDlJldmVyc2VHZW9jb2RlEiQudG9rdWx5Lmdlby'
    '52MS5SZXZlcnNlR2VvY29kZVJlcXVlc3QaJS50b2t1bHkuZ2VvLnYxLlJldmVyc2VHZW9jb2Rl'
    'UmVzcG9uc2USSAoHQ2hlY2tJbhIdLnRva3VseS5nZW8udjEuQ2hlY2tJblJlcXVlc3QaHi50b2'
    't1bHkuZ2VvLnYxLkNoZWNrSW5SZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> HistoryServiceBase$json = {
  '1': 'HistoryService',
  '2': [
    {
      '1': 'ListVisits',
      '2': '.tokuly.geo.v1.ListVisitsRequest',
      '3': '.tokuly.geo.v1.ListVisitsResponse'
    },
    {
      '1': 'ListActiveDays',
      '2': '.tokuly.geo.v1.ListActiveDaysRequest',
      '3': '.tokuly.geo.v1.ListActiveDaysResponse'
    },
    {
      '1': 'GetDay',
      '2': '.tokuly.geo.v1.GetDayRequest',
      '3': '.tokuly.geo.v1.GetDayResponse'
    },
    {
      '1': 'GetRoute',
      '2': '.tokuly.geo.v1.GetRouteRequest',
      '3': '.tokuly.geo.v1.GetRouteResponse'
    },
    {
      '1': 'SetDayMemo',
      '2': '.tokuly.geo.v1.SetDayMemoRequest',
      '3': '.tokuly.geo.v1.SetDayMemoResponse'
    },
    {
      '1': 'ListNights',
      '2': '.tokuly.geo.v1.ListNightsRequest',
      '3': '.tokuly.geo.v1.ListNightsResponse'
    },
    {
      '1': 'GetStats',
      '2': '.tokuly.geo.v1.GetStatsRequest',
      '3': '.tokuly.geo.v1.GetStatsResponse'
    },
    {
      '1': 'DeleteHistory',
      '2': '.tokuly.geo.v1.DeleteHistoryRequest',
      '3': '.tokuly.geo.v1.DeleteHistoryResponse'
    },
  ],
};

@$core.Deprecated('Use historyServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    HistoryServiceBase$messageJson = {
  '.tokuly.geo.v1.ListVisitsRequest': ListVisitsRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.geo.v1.ListVisitsResponse': ListVisitsResponse$json,
  '.tokuly.geo.v1.Visit': Visit$json,
  '.tokuly.geo.v1.Place': Place$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.geo.v1.ListActiveDaysRequest': ListActiveDaysRequest$json,
  '.tokuly.geo.v1.ListActiveDaysResponse': ListActiveDaysResponse$json,
  '.tokuly.geo.v1.DaySummary': DaySummary$json,
  '.tokuly.geo.v1.GetDayRequest': GetDayRequest$json,
  '.tokuly.geo.v1.GetDayResponse': GetDayResponse$json,
  '.tokuly.geo.v1.DayMemo': DayMemo$json,
  '.tokuly.common.v1.BoundingBox': $0.BoundingBox$json,
  '.tokuly.geo.v1.GetRouteRequest': GetRouteRequest$json,
  '.tokuly.geo.v1.GetRouteResponse': GetRouteResponse$json,
  '.tokuly.geo.v1.RoutePoint': RoutePoint$json,
  '.tokuly.geo.v1.SetDayMemoRequest': SetDayMemoRequest$json,
  '.tokuly.geo.v1.SetDayMemoResponse': SetDayMemoResponse$json,
  '.tokuly.geo.v1.ListNightsRequest': ListNightsRequest$json,
  '.tokuly.geo.v1.ListNightsResponse': ListNightsResponse$json,
  '.tokuly.geo.v1.Night': Night$json,
  '.tokuly.geo.v1.GetStatsRequest': GetStatsRequest$json,
  '.tokuly.geo.v1.GetStatsResponse': GetStatsResponse$json,
  '.tokuly.geo.v1.ActivityDistance': ActivityDistance$json,
  '.tokuly.geo.v1.DeleteHistoryRequest': DeleteHistoryRequest$json,
  '.tokuly.geo.v1.DeleteHistoryResponse': DeleteHistoryResponse$json,
};

/// Descriptor for `HistoryService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List historyServiceDescriptor = $convert.base64Decode(
    'Cg5IaXN0b3J5U2VydmljZRJRCgpMaXN0VmlzaXRzEiAudG9rdWx5Lmdlby52MS5MaXN0VmlzaX'
    'RzUmVxdWVzdBohLnRva3VseS5nZW8udjEuTGlzdFZpc2l0c1Jlc3BvbnNlEl0KDkxpc3RBY3Rp'
    'dmVEYXlzEiQudG9rdWx5Lmdlby52MS5MaXN0QWN0aXZlRGF5c1JlcXVlc3QaJS50b2t1bHkuZ2'
    'VvLnYxLkxpc3RBY3RpdmVEYXlzUmVzcG9uc2USRQoGR2V0RGF5EhwudG9rdWx5Lmdlby52MS5H'
    'ZXREYXlSZXF1ZXN0Gh0udG9rdWx5Lmdlby52MS5HZXREYXlSZXNwb25zZRJLCghHZXRSb3V0ZR'
    'IeLnRva3VseS5nZW8udjEuR2V0Um91dGVSZXF1ZXN0Gh8udG9rdWx5Lmdlby52MS5HZXRSb3V0'
    'ZVJlc3BvbnNlElEKClNldERheU1lbW8SIC50b2t1bHkuZ2VvLnYxLlNldERheU1lbW9SZXF1ZX'
    'N0GiEudG9rdWx5Lmdlby52MS5TZXREYXlNZW1vUmVzcG9uc2USUQoKTGlzdE5pZ2h0cxIgLnRv'
    'a3VseS5nZW8udjEuTGlzdE5pZ2h0c1JlcXVlc3QaIS50b2t1bHkuZ2VvLnYxLkxpc3ROaWdodH'
    'NSZXNwb25zZRJLCghHZXRTdGF0cxIeLnRva3VseS5nZW8udjEuR2V0U3RhdHNSZXF1ZXN0Gh8u'
    'dG9rdWx5Lmdlby52MS5HZXRTdGF0c1Jlc3BvbnNlEloKDURlbGV0ZUhpc3RvcnkSIy50b2t1bH'
    'kuZ2VvLnYxLkRlbGV0ZUhpc3RvcnlSZXF1ZXN0GiQudG9rdWx5Lmdlby52MS5EZWxldGVIaXN0'
    'b3J5UmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> FootprintServiceBase$json = {
  '1': 'FootprintService',
  '2': [
    {
      '1': 'GetCells',
      '2': '.tokuly.geo.v1.GetCellsRequest',
      '3': '.tokuly.geo.v1.GetCellsResponse'
    },
    {
      '1': 'GetStats',
      '2': '.tokuly.geo.v1.GetFootprintStatsRequest',
      '3': '.tokuly.geo.v1.GetFootprintStatsResponse'
    },
    {
      '1': 'GetLeaderboard',
      '2': '.tokuly.geo.v1.GetLeaderboardRequest',
      '3': '.tokuly.geo.v1.GetLeaderboardResponse'
    },
    {
      '1': 'GetRecap',
      '2': '.tokuly.geo.v1.GetRecapRequest',
      '3': '.tokuly.geo.v1.GetRecapResponse'
    },
  ],
};

@$core.Deprecated('Use footprintServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    FootprintServiceBase$messageJson = {
  '.tokuly.geo.v1.GetCellsRequest': GetCellsRequest$json,
  '.tokuly.common.v1.BoundingBox': $0.BoundingBox$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.geo.v1.GetCellsResponse': GetCellsResponse$json,
  '.tokuly.geo.v1.GetFootprintStatsRequest': GetFootprintStatsRequest$json,
  '.tokuly.geo.v1.GetFootprintStatsResponse': GetFootprintStatsResponse$json,
  '.tokuly.geo.v1.RegionStat': RegionStat$json,
  '.tokuly.geo.v1.Region': Region$json,
  '.tokuly.geo.v1.GetLeaderboardRequest': GetLeaderboardRequest$json,
  '.tokuly.geo.v1.GetLeaderboardResponse': GetLeaderboardResponse$json,
  '.tokuly.geo.v1.LeaderboardEntry': LeaderboardEntry$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.geo.v1.GetRecapRequest': GetRecapRequest$json,
  '.tokuly.geo.v1.GetRecapResponse': GetRecapResponse$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
};

/// Descriptor for `FootprintService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List footprintServiceDescriptor = $convert.base64Decode(
    'ChBGb290cHJpbnRTZXJ2aWNlEksKCEdldENlbGxzEh4udG9rdWx5Lmdlby52MS5HZXRDZWxsc1'
    'JlcXVlc3QaHy50b2t1bHkuZ2VvLnYxLkdldENlbGxzUmVzcG9uc2USXQoIR2V0U3RhdHMSJy50'
    'b2t1bHkuZ2VvLnYxLkdldEZvb3RwcmludFN0YXRzUmVxdWVzdBooLnRva3VseS5nZW8udjEuR2'
    'V0Rm9vdHByaW50U3RhdHNSZXNwb25zZRJdCg5HZXRMZWFkZXJib2FyZBIkLnRva3VseS5nZW8u'
    'djEuR2V0TGVhZGVyYm9hcmRSZXF1ZXN0GiUudG9rdWx5Lmdlby52MS5HZXRMZWFkZXJib2FyZF'
    'Jlc3BvbnNlEksKCEdldFJlY2FwEh4udG9rdWx5Lmdlby52MS5HZXRSZWNhcFJlcXVlc3QaHy50'
    'b2t1bHkuZ2VvLnYxLkdldFJlY2FwUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> ImportServiceBase$json = {
  '1': 'ImportService',
  '2': [
    {
      '1': 'StartImport',
      '2': '.tokuly.geo.v1.StartImportRequest',
      '3': '.tokuly.geo.v1.StartImportResponse'
    },
    {
      '1': 'GetImport',
      '2': '.tokuly.geo.v1.GetImportRequest',
      '3': '.tokuly.geo.v1.GetImportResponse'
    },
    {
      '1': 'ListImports',
      '2': '.tokuly.geo.v1.ListImportsRequest',
      '3': '.tokuly.geo.v1.ListImportsResponse'
    },
    {
      '1': 'SetImportShared',
      '2': '.tokuly.geo.v1.SetImportSharedRequest',
      '3': '.tokuly.geo.v1.SetImportSharedResponse'
    },
    {
      '1': 'CancelImport',
      '2': '.tokuly.geo.v1.CancelImportRequest',
      '3': '.tokuly.geo.v1.CancelImportResponse'
    },
    {
      '1': 'UndoImport',
      '2': '.tokuly.geo.v1.UndoImportRequest',
      '3': '.tokuly.geo.v1.UndoImportResponse'
    },
  ],
};

@$core.Deprecated('Use importServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ImportServiceBase$messageJson = {
  '.tokuly.geo.v1.StartImportRequest': StartImportRequest$json,
  '.tokuly.geo.v1.StartImportResponse': StartImportResponse$json,
  '.tokuly.geo.v1.Import': Import$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.geo.v1.GetImportRequest': GetImportRequest$json,
  '.tokuly.geo.v1.GetImportResponse': GetImportResponse$json,
  '.tokuly.geo.v1.ListImportsRequest': ListImportsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.geo.v1.ListImportsResponse': ListImportsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.geo.v1.SetImportSharedRequest': SetImportSharedRequest$json,
  '.tokuly.geo.v1.SetImportSharedResponse': SetImportSharedResponse$json,
  '.tokuly.geo.v1.CancelImportRequest': CancelImportRequest$json,
  '.tokuly.geo.v1.CancelImportResponse': CancelImportResponse$json,
  '.tokuly.geo.v1.UndoImportRequest': UndoImportRequest$json,
  '.tokuly.geo.v1.UndoImportResponse': UndoImportResponse$json,
};

/// Descriptor for `ImportService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List importServiceDescriptor = $convert.base64Decode(
    'Cg1JbXBvcnRTZXJ2aWNlElQKC1N0YXJ0SW1wb3J0EiEudG9rdWx5Lmdlby52MS5TdGFydEltcG'
    '9ydFJlcXVlc3QaIi50b2t1bHkuZ2VvLnYxLlN0YXJ0SW1wb3J0UmVzcG9uc2USTgoJR2V0SW1w'
    'b3J0Eh8udG9rdWx5Lmdlby52MS5HZXRJbXBvcnRSZXF1ZXN0GiAudG9rdWx5Lmdlby52MS5HZX'
    'RJbXBvcnRSZXNwb25zZRJUCgtMaXN0SW1wb3J0cxIhLnRva3VseS5nZW8udjEuTGlzdEltcG9y'
    'dHNSZXF1ZXN0GiIudG9rdWx5Lmdlby52MS5MaXN0SW1wb3J0c1Jlc3BvbnNlEmAKD1NldEltcG'
    '9ydFNoYXJlZBIlLnRva3VseS5nZW8udjEuU2V0SW1wb3J0U2hhcmVkUmVxdWVzdBomLnRva3Vs'
    'eS5nZW8udjEuU2V0SW1wb3J0U2hhcmVkUmVzcG9uc2USVwoMQ2FuY2VsSW1wb3J0EiIudG9rdW'
    'x5Lmdlby52MS5DYW5jZWxJbXBvcnRSZXF1ZXN0GiMudG9rdWx5Lmdlby52MS5DYW5jZWxJbXBv'
    'cnRSZXNwb25zZRJRCgpVbmRvSW1wb3J0EiAudG9rdWx5Lmdlby52MS5VbmRvSW1wb3J0UmVxdW'
    'VzdBohLnRva3VseS5nZW8udjEuVW5kb0ltcG9ydFJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> TripServiceBase$json = {
  '1': 'TripService',
  '2': [
    {
      '1': 'StartTrip',
      '2': '.tokuly.geo.v1.StartTripRequest',
      '3': '.tokuly.geo.v1.StartTripResponse'
    },
    {
      '1': 'EndTrip',
      '2': '.tokuly.geo.v1.EndTripRequest',
      '3': '.tokuly.geo.v1.EndTripResponse'
    },
    {
      '1': 'GetTrip',
      '2': '.tokuly.geo.v1.GetTripRequest',
      '3': '.tokuly.geo.v1.GetTripResponse'
    },
    {
      '1': 'ListActiveTrips',
      '2': '.tokuly.geo.v1.ListActiveTripsRequest',
      '3': '.tokuly.geo.v1.ListActiveTripsResponse'
    },
    {
      '1': 'GetDirections',
      '2': '.tokuly.geo.v1.GetDirectionsRequest',
      '3': '.tokuly.geo.v1.GetDirectionsResponse'
    },
  ],
};

@$core.Deprecated('Use tripServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    TripServiceBase$messageJson = {
  '.tokuly.geo.v1.StartTripRequest': StartTripRequest$json,
  '.tokuly.geo.v1.Destination': Destination$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.geo.v1.StartTripResponse': StartTripResponse$json,
  '.tokuly.geo.v1.Trip': Trip$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.geo.v1.EndTripRequest': EndTripRequest$json,
  '.tokuly.geo.v1.EndTripResponse': EndTripResponse$json,
  '.tokuly.geo.v1.GetTripRequest': GetTripRequest$json,
  '.tokuly.geo.v1.GetTripResponse': GetTripResponse$json,
  '.tokuly.geo.v1.ListActiveTripsRequest': ListActiveTripsRequest$json,
  '.tokuly.geo.v1.ListActiveTripsResponse': ListActiveTripsResponse$json,
  '.tokuly.geo.v1.GetDirectionsRequest': GetDirectionsRequest$json,
  '.tokuly.geo.v1.GetDirectionsResponse': GetDirectionsResponse$json,
  '.tokuly.geo.v1.DirectionStep': DirectionStep$json,
};

/// Descriptor for `TripService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List tripServiceDescriptor = $convert.base64Decode(
    'CgtUcmlwU2VydmljZRJOCglTdGFydFRyaXASHy50b2t1bHkuZ2VvLnYxLlN0YXJ0VHJpcFJlcX'
    'Vlc3QaIC50b2t1bHkuZ2VvLnYxLlN0YXJ0VHJpcFJlc3BvbnNlEkgKB0VuZFRyaXASHS50b2t1'
    'bHkuZ2VvLnYxLkVuZFRyaXBSZXF1ZXN0Gh4udG9rdWx5Lmdlby52MS5FbmRUcmlwUmVzcG9uc2'
    'USSAoHR2V0VHJpcBIdLnRva3VseS5nZW8udjEuR2V0VHJpcFJlcXVlc3QaHi50b2t1bHkuZ2Vv'
    'LnYxLkdldFRyaXBSZXNwb25zZRJgCg9MaXN0QWN0aXZlVHJpcHMSJS50b2t1bHkuZ2VvLnYxLk'
    'xpc3RBY3RpdmVUcmlwc1JlcXVlc3QaJi50b2t1bHkuZ2VvLnYxLkxpc3RBY3RpdmVUcmlwc1Jl'
    'c3BvbnNlEloKDUdldERpcmVjdGlvbnMSIy50b2t1bHkuZ2VvLnYxLkdldERpcmVjdGlvbnNSZX'
    'F1ZXN0GiQudG9rdWx5Lmdlby52MS5HZXREaXJlY3Rpb25zUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> SafetyServiceBase$json = {
  '1': 'SafetyService',
  '2': [
    {
      '1': 'CreatePlaceAlert',
      '2': '.tokuly.geo.v1.CreatePlaceAlertRequest',
      '3': '.tokuly.geo.v1.CreatePlaceAlertResponse'
    },
    {
      '1': 'RespondPlaceAlert',
      '2': '.tokuly.geo.v1.RespondPlaceAlertRequest',
      '3': '.tokuly.geo.v1.RespondPlaceAlertResponse'
    },
    {
      '1': 'ListPlaceAlerts',
      '2': '.tokuly.geo.v1.ListPlaceAlertsRequest',
      '3': '.tokuly.geo.v1.ListPlaceAlertsResponse'
    },
    {
      '1': 'DeletePlaceAlert',
      '2': '.tokuly.geo.v1.DeletePlaceAlertRequest',
      '3': '.tokuly.geo.v1.DeletePlaceAlertResponse'
    },
    {
      '1': 'TriggerSos',
      '2': '.tokuly.geo.v1.TriggerSosRequest',
      '3': '.tokuly.geo.v1.TriggerSosResponse'
    },
    {
      '1': 'ResolveSos',
      '2': '.tokuly.geo.v1.ResolveSosRequest',
      '3': '.tokuly.geo.v1.ResolveSosResponse'
    },
    {
      '1': 'GetActiveSos',
      '2': '.tokuly.geo.v1.GetActiveSosRequest',
      '3': '.tokuly.geo.v1.GetActiveSosResponse'
    },
  ],
};

@$core.Deprecated('Use safetyServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    SafetyServiceBase$messageJson = {
  '.tokuly.geo.v1.CreatePlaceAlertRequest': CreatePlaceAlertRequest$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.geo.v1.CreatePlaceAlertResponse': CreatePlaceAlertResponse$json,
  '.tokuly.geo.v1.PlaceAlert': PlaceAlert$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.geo.v1.RespondPlaceAlertRequest': RespondPlaceAlertRequest$json,
  '.tokuly.geo.v1.RespondPlaceAlertResponse': RespondPlaceAlertResponse$json,
  '.tokuly.geo.v1.ListPlaceAlertsRequest': ListPlaceAlertsRequest$json,
  '.tokuly.geo.v1.ListPlaceAlertsResponse': ListPlaceAlertsResponse$json,
  '.tokuly.geo.v1.DeletePlaceAlertRequest': DeletePlaceAlertRequest$json,
  '.tokuly.geo.v1.DeletePlaceAlertResponse': DeletePlaceAlertResponse$json,
  '.tokuly.geo.v1.TriggerSosRequest': TriggerSosRequest$json,
  '.tokuly.geo.v1.TriggerSosResponse': TriggerSosResponse$json,
  '.tokuly.geo.v1.Sos': Sos$json,
  '.tokuly.geo.v1.FriendLocation': FriendLocation$json,
  '.tokuly.identity.v1.Status': $2.Status$json,
  '.tokuly.geo.v1.ResolveSosRequest': ResolveSosRequest$json,
  '.tokuly.geo.v1.ResolveSosResponse': ResolveSosResponse$json,
  '.tokuly.geo.v1.GetActiveSosRequest': GetActiveSosRequest$json,
  '.tokuly.geo.v1.GetActiveSosResponse': GetActiveSosResponse$json,
};

/// Descriptor for `SafetyService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List safetyServiceDescriptor = $convert.base64Decode(
    'Cg1TYWZldHlTZXJ2aWNlEmMKEENyZWF0ZVBsYWNlQWxlcnQSJi50b2t1bHkuZ2VvLnYxLkNyZW'
    'F0ZVBsYWNlQWxlcnRSZXF1ZXN0GicudG9rdWx5Lmdlby52MS5DcmVhdGVQbGFjZUFsZXJ0UmVz'
    'cG9uc2USZgoRUmVzcG9uZFBsYWNlQWxlcnQSJy50b2t1bHkuZ2VvLnYxLlJlc3BvbmRQbGFjZU'
    'FsZXJ0UmVxdWVzdBooLnRva3VseS5nZW8udjEuUmVzcG9uZFBsYWNlQWxlcnRSZXNwb25zZRJg'
    'Cg9MaXN0UGxhY2VBbGVydHMSJS50b2t1bHkuZ2VvLnYxLkxpc3RQbGFjZUFsZXJ0c1JlcXVlc3'
    'QaJi50b2t1bHkuZ2VvLnYxLkxpc3RQbGFjZUFsZXJ0c1Jlc3BvbnNlEmMKEERlbGV0ZVBsYWNl'
    'QWxlcnQSJi50b2t1bHkuZ2VvLnYxLkRlbGV0ZVBsYWNlQWxlcnRSZXF1ZXN0GicudG9rdWx5Lm'
    'dlby52MS5EZWxldGVQbGFjZUFsZXJ0UmVzcG9uc2USUQoKVHJpZ2dlclNvcxIgLnRva3VseS5n'
    'ZW8udjEuVHJpZ2dlclNvc1JlcXVlc3QaIS50b2t1bHkuZ2VvLnYxLlRyaWdnZXJTb3NSZXNwb2'
    '5zZRJRCgpSZXNvbHZlU29zEiAudG9rdWx5Lmdlby52MS5SZXNvbHZlU29zUmVxdWVzdBohLnRv'
    'a3VseS5nZW8udjEuUmVzb2x2ZVNvc1Jlc3BvbnNlElcKDEdldEFjdGl2ZVNvcxIiLnRva3VseS'
    '5nZW8udjEuR2V0QWN0aXZlU29zUmVxdWVzdBojLnRva3VseS5nZW8udjEuR2V0QWN0aXZlU29z'
    'UmVzcG9uc2U=');
