// This is a generated file - do not edit.
//
// Generated from tokuly/spaces/v1/spaces.proto.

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

@$core.Deprecated('Use spaceAudienceDescriptor instead')
const SpaceAudience$json = {
  '1': 'SpaceAudience',
  '2': [
    {'1': 'SPACE_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'SPACE_AUDIENCE_PUBLIC', '2': 1},
    {'1': 'SPACE_AUDIENCE_FRIENDS', '2': 2},
    {'1': 'SPACE_AUDIENCE_INVITED', '2': 3},
  ],
};

/// Descriptor for `SpaceAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List spaceAudienceDescriptor = $convert.base64Decode(
    'Cg1TcGFjZUF1ZGllbmNlEh4KGlNQQUNFX0FVRElFTkNFX1VOU1BFQ0lGSUVEEAASGQoVU1BBQ0'
    'VfQVVESUVOQ0VfUFVCTElDEAESGgoWU1BBQ0VfQVVESUVOQ0VfRlJJRU5EUxACEhoKFlNQQUNF'
    'X0FVRElFTkNFX0lOVklURUQQAw==');

@$core.Deprecated('Use spaceStateDescriptor instead')
const SpaceState$json = {
  '1': 'SpaceState',
  '2': [
    {'1': 'SPACE_STATE_UNSPECIFIED', '2': 0},
    {'1': 'SPACE_STATE_SCHEDULED', '2': 1},
    {'1': 'SPACE_STATE_LIVE', '2': 2},
    {'1': 'SPACE_STATE_ENDED', '2': 3},
    {'1': 'SPACE_STATE_CANCELLED', '2': 4},
  ],
};

/// Descriptor for `SpaceState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List spaceStateDescriptor = $convert.base64Decode(
    'CgpTcGFjZVN0YXRlEhsKF1NQQUNFX1NUQVRFX1VOU1BFQ0lGSUVEEAASGQoVU1BBQ0VfU1RBVE'
    'VfU0NIRURVTEVEEAESFAoQU1BBQ0VfU1RBVEVfTElWRRACEhUKEVNQQUNFX1NUQVRFX0VOREVE'
    'EAMSGQoVU1BBQ0VfU1RBVEVfQ0FOQ0VMTEVEEAQ=');

@$core.Deprecated('Use spaceEndReasonDescriptor instead')
const SpaceEndReason$json = {
  '1': 'SpaceEndReason',
  '2': [
    {'1': 'SPACE_END_REASON_UNSPECIFIED', '2': 0},
    {'1': 'SPACE_END_REASON_HOST_ENDED', '2': 1},
    {'1': 'SPACE_END_REASON_HOST_LEFT', '2': 2},
    {'1': 'SPACE_END_REASON_EMPTY', '2': 3},
    {'1': 'SPACE_END_REASON_MODERATION', '2': 4},
    {'1': 'SPACE_END_REASON_ACCOUNT_CLOSED', '2': 5},
    {'1': 'SPACE_END_REASON_NEVER_STARTED', '2': 6},
  ],
};

/// Descriptor for `SpaceEndReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List spaceEndReasonDescriptor = $convert.base64Decode(
    'Cg5TcGFjZUVuZFJlYXNvbhIgChxTUEFDRV9FTkRfUkVBU09OX1VOU1BFQ0lGSUVEEAASHwobU1'
    'BBQ0VfRU5EX1JFQVNPTl9IT1NUX0VOREVEEAESHgoaU1BBQ0VfRU5EX1JFQVNPTl9IT1NUX0xF'
    'RlQQAhIaChZTUEFDRV9FTkRfUkVBU09OX0VNUFRZEAMSHwobU1BBQ0VfRU5EX1JFQVNPTl9NT0'
    'RFUkFUSU9OEAQSIwofU1BBQ0VfRU5EX1JFQVNPTl9BQ0NPVU5UX0NMT1NFRBAFEiIKHlNQQUNF'
    'X0VORF9SRUFTT05fTkVWRVJfU1RBUlRFRBAG');

@$core.Deprecated('Use spaceRoleDescriptor instead')
const SpaceRole$json = {
  '1': 'SpaceRole',
  '2': [
    {'1': 'SPACE_ROLE_UNSPECIFIED', '2': 0},
    {'1': 'SPACE_ROLE_LISTENER', '2': 1},
    {'1': 'SPACE_ROLE_SPEAKER', '2': 2},
    {'1': 'SPACE_ROLE_COHOST', '2': 3},
    {'1': 'SPACE_ROLE_HOST', '2': 4},
  ],
};

/// Descriptor for `SpaceRole`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List spaceRoleDescriptor = $convert.base64Decode(
    'CglTcGFjZVJvbGUSGgoWU1BBQ0VfUk9MRV9VTlNQRUNJRklFRBAAEhcKE1NQQUNFX1JPTEVfTE'
    'lTVEVORVIQARIWChJTUEFDRV9ST0xFX1NQRUFLRVIQAhIVChFTUEFDRV9ST0xFX0NPSE9TVBAD'
    'EhMKD1NQQUNFX1JPTEVfSE9TVBAE');

@$core.Deprecated('Use spaceLeaveReasonDescriptor instead')
const SpaceLeaveReason$json = {
  '1': 'SpaceLeaveReason',
  '2': [
    {'1': 'SPACE_LEAVE_REASON_UNSPECIFIED', '2': 0},
    {'1': 'SPACE_LEAVE_REASON_LEFT', '2': 1},
    {'1': 'SPACE_LEAVE_REASON_REMOVED', '2': 2},
    {'1': 'SPACE_LEAVE_REASON_BANNED', '2': 3},
    {'1': 'SPACE_LEAVE_REASON_DISCONNECTED', '2': 4},
    {'1': 'SPACE_LEAVE_REASON_ENDED', '2': 5},
  ],
};

/// Descriptor for `SpaceLeaveReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List spaceLeaveReasonDescriptor = $convert.base64Decode(
    'ChBTcGFjZUxlYXZlUmVhc29uEiIKHlNQQUNFX0xFQVZFX1JFQVNPTl9VTlNQRUNJRklFRBAAEh'
    'sKF1NQQUNFX0xFQVZFX1JFQVNPTl9MRUZUEAESHgoaU1BBQ0VfTEVBVkVfUkVBU09OX1JFTU9W'
    'RUQQAhIdChlTUEFDRV9MRUFWRV9SRUFTT05fQkFOTkVEEAMSIwofU1BBQ0VfTEVBVkVfUkVBU0'
    '9OX0RJU0NPTk5FQ1RFRBAEEhwKGFNQQUNFX0xFQVZFX1JFQVNPTl9FTkRFRBAF');

@$core.Deprecated('Use participantFilterDescriptor instead')
const ParticipantFilter$json = {
  '1': 'ParticipantFilter',
  '2': [
    {'1': 'PARTICIPANT_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'PARTICIPANT_FILTER_STAGE', '2': 1},
    {'1': 'PARTICIPANT_FILTER_HANDS', '2': 2},
    {'1': 'PARTICIPANT_FILTER_AUDIENCE', '2': 3},
    {'1': 'PARTICIPANT_FILTER_PAST', '2': 4},
  ],
};

/// Descriptor for `ParticipantFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List participantFilterDescriptor = $convert.base64Decode(
    'ChFQYXJ0aWNpcGFudEZpbHRlchIiCh5QQVJUSUNJUEFOVF9GSUxURVJfVU5TUEVDSUZJRUQQAB'
    'IcChhQQVJUSUNJUEFOVF9GSUxURVJfU1RBR0UQARIcChhQQVJUSUNJUEFOVF9GSUxURVJfSEFO'
    'RFMQAhIfChtQQVJUSUNJUEFOVF9GSUxURVJfQVVESUVOQ0UQAxIbChdQQVJUSUNJUEFOVF9GSU'
    'xURVJfUEFTVBAE');

@$core.Deprecated('Use liveScopeDescriptor instead')
const LiveScope$json = {
  '1': 'LiveScope',
  '2': [
    {'1': 'LIVE_SCOPE_UNSPECIFIED', '2': 0},
    {'1': 'LIVE_SCOPE_FRIENDS', '2': 1},
    {'1': 'LIVE_SCOPE_PUBLIC', '2': 2},
  ],
};

/// Descriptor for `LiveScope`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List liveScopeDescriptor = $convert.base64Decode(
    'CglMaXZlU2NvcGUSGgoWTElWRV9TQ09QRV9VTlNQRUNJRklFRBAAEhYKEkxJVkVfU0NPUEVfRl'
    'JJRU5EUxABEhUKEUxJVkVfU0NPUEVfUFVCTElDEAI=');

@$core.Deprecated('Use hangoutMemberStateDescriptor instead')
const HangoutMemberState$json = {
  '1': 'HangoutMemberState',
  '2': [
    {'1': 'HANGOUT_MEMBER_STATE_UNSPECIFIED', '2': 0},
    {'1': 'HANGOUT_MEMBER_STATE_INVITED', '2': 1},
    {'1': 'HANGOUT_MEMBER_STATE_MEMBER', '2': 2},
  ],
};

/// Descriptor for `HangoutMemberState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List hangoutMemberStateDescriptor = $convert.base64Decode(
    'ChJIYW5nb3V0TWVtYmVyU3RhdGUSJAogSEFOR09VVF9NRU1CRVJfU1RBVEVfVU5TUEVDSUZJRU'
    'QQABIgChxIQU5HT1VUX01FTUJFUl9TVEFURV9JTlZJVEVEEAESHwobSEFOR09VVF9NRU1CRVJf'
    'U1RBVEVfTUVNQkVSEAI=');

@$core.Deprecated('Use spaceDescriptor instead')
const Space$json = {
  '1': 'Space',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'tags', '3': 3, '4': 3, '5': 9, '10': 'tags'},
    {'1': 'language', '3': 4, '4': 1, '5': 9, '10': 'language'},
    {
      '1': 'audience',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceAudience',
      '10': 'audience'
    },
    {
      '1': 'state',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceState',
      '10': 'state'
    },
    {
      '1': 'host',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'host'
    },
    {
      '1': 'scheduled_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
    {
      '1': 'started_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'ended_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
    {
      '1': 'end_reason',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceEndReason',
      '10': 'endReason'
    },
    {'1': 'listener_count', '3': 12, '4': 1, '5': 5, '10': 'listenerCount'},
    {'1': 'speaker_count', '3': 13, '4': 1, '5': 5, '10': 'speakerCount'},
    {'1': 'hand_count', '3': 14, '4': 1, '5': 5, '10': 'handCount'},
    {'1': 'peak_listeners', '3': 15, '4': 1, '5': 5, '10': 'peakListeners'},
    {'1': 'total_listeners', '3': 16, '4': 1, '5': 5, '10': 'totalListeners'},
    {'1': 'max_speakers', '3': 17, '4': 1, '5': 5, '10': 'maxSpeakers'},
    {
      '1': 'pin',
      '3': 18,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpacePin',
      '10': 'pin'
    },
    {
      '1': 'stage',
      '3': 19,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'stage'
    },
    {'1': 'reminder_count', '3': 20, '4': 1, '5': 5, '10': 'reminderCount'},
    {
      '1': 'created_at',
      '3': 21,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'viewer',
      '3': 22,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceViewer',
      '10': 'viewer'
    },
    {
      '1': 'friends_inside',
      '3': 23,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'friendsInside'
    },
  ],
};

/// Descriptor for `Space`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceDescriptor = $convert.base64Decode(
    'CgVTcGFjZRIOCgJpZBgBIAEoCVICaWQSFAoFdGl0bGUYAiABKAlSBXRpdGxlEhIKBHRhZ3MYAy'
    'ADKAlSBHRhZ3MSGgoIbGFuZ3VhZ2UYBCABKAlSCGxhbmd1YWdlEjsKCGF1ZGllbmNlGAUgASgO'
    'Mh8udG9rdWx5LnNwYWNlcy52MS5TcGFjZUF1ZGllbmNlUghhdWRpZW5jZRIyCgVzdGF0ZRgGIA'
    'EoDjIcLnRva3VseS5zcGFjZXMudjEuU3BhY2VTdGF0ZVIFc3RhdGUSMQoEaG9zdBgHIAEoCzId'
    'LnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBGhvc3QSPQoMc2NoZWR1bGVkX2F0GAggAS'
    'gLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILc2NoZWR1bGVkQXQSOQoKc3RhcnRlZF9h'
    'dBgJIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXN0YXJ0ZWRBdBI1CghlbmRlZF'
    '9hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSB2VuZGVkQXQSPwoKZW5kX3Jl'
    'YXNvbhgLIAEoDjIgLnRva3VseS5zcGFjZXMudjEuU3BhY2VFbmRSZWFzb25SCWVuZFJlYXNvbh'
    'IlCg5saXN0ZW5lcl9jb3VudBgMIAEoBVINbGlzdGVuZXJDb3VudBIjCg1zcGVha2VyX2NvdW50'
    'GA0gASgFUgxzcGVha2VyQ291bnQSHQoKaGFuZF9jb3VudBgOIAEoBVIJaGFuZENvdW50EiUKDn'
    'BlYWtfbGlzdGVuZXJzGA8gASgFUg1wZWFrTGlzdGVuZXJzEicKD3RvdGFsX2xpc3RlbmVycxgQ'
    'IAEoBVIOdG90YWxMaXN0ZW5lcnMSIQoMbWF4X3NwZWFrZXJzGBEgASgFUgttYXhTcGVha2Vycx'
    'IsCgNwaW4YEiABKAsyGi50b2t1bHkuc3BhY2VzLnYxLlNwYWNlUGluUgNwaW4SOAoFc3RhZ2UY'
    'EyADKAsyIi50b2t1bHkuc3BhY2VzLnYxLlNwYWNlUGFydGljaXBhbnRSBXN0YWdlEiUKDnJlbW'
    'luZGVyX2NvdW50GBQgASgFUg1yZW1pbmRlckNvdW50EjkKCmNyZWF0ZWRfYXQYFSABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSNQoGdmlld2VyGBYgASgLMh0udG'
    '9rdWx5LnNwYWNlcy52MS5TcGFjZVZpZXdlclIGdmlld2VyEkQKDmZyaWVuZHNfaW5zaWRlGBcg'
    'AygLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVINZnJpZW5kc0luc2lkZQ==');

@$core.Deprecated('Use spacePinDescriptor instead')
const SpacePin$json = {
  '1': 'SpacePin',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
    {
      '1': 'pinned_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'pinnedAt'
    },
    {'1': 'pinned_by_id', '3': 4, '4': 1, '5': 9, '10': 'pinnedById'},
  ],
};

/// Descriptor for `SpacePin`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spacePinDescriptor = $convert.base64Decode(
    'CghTcGFjZVBpbhISCgR0ZXh0GAEgASgJUgR0ZXh0EhAKA3VybBgCIAEoCVIDdXJsEjcKCXBpbm'
    '5lZF9hdBgDIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCHBpbm5lZEF0EiAKDHBp'
    'bm5lZF9ieV9pZBgEIAEoCVIKcGlubmVkQnlJZA==');

@$core.Deprecated('Use spaceViewerDescriptor instead')
const SpaceViewer$json = {
  '1': 'SpaceViewer',
  '2': [
    {'1': 'inside', '3': 1, '4': 1, '5': 8, '10': 'inside'},
    {
      '1': 'role',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceRole',
      '10': 'role'
    },
    {'1': 'hand_raised', '3': 3, '4': 1, '5': 8, '10': 'handRaised'},
    {'1': 'stage_invited', '3': 4, '4': 1, '5': 8, '10': 'stageInvited'},
    {'1': 'reminder_set', '3': 5, '4': 1, '5': 8, '10': 'reminderSet'},
    {'1': 'invited', '3': 6, '4': 1, '5': 8, '10': 'invited'},
  ],
};

/// Descriptor for `SpaceViewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceViewerDescriptor = $convert.base64Decode(
    'CgtTcGFjZVZpZXdlchIWCgZpbnNpZGUYASABKAhSBmluc2lkZRIvCgRyb2xlGAIgASgOMhsudG'
    '9rdWx5LnNwYWNlcy52MS5TcGFjZVJvbGVSBHJvbGUSHwoLaGFuZF9yYWlzZWQYAyABKAhSCmhh'
    'bmRSYWlzZWQSIwoNc3RhZ2VfaW52aXRlZBgEIAEoCFIMc3RhZ2VJbnZpdGVkEiEKDHJlbWluZG'
    'VyX3NldBgFIAEoCFILcmVtaW5kZXJTZXQSGAoHaW52aXRlZBgGIAEoCFIHaW52aXRlZA==');

@$core.Deprecated('Use spaceParticipantDescriptor instead')
const SpaceParticipant$json = {
  '1': 'SpaceParticipant',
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
      '6': '.tokuly.spaces.v1.SpaceRole',
      '10': 'role'
    },
    {
      '1': 'hand_raised_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'handRaisedAt'
    },
    {'1': 'stage_invited', '3': 4, '4': 1, '5': 8, '10': 'stageInvited'},
    {
      '1': 'joined_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
    {
      '1': 'left_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'leftAt'
    },
    {
      '1': 'leave_reason',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceLeaveReason',
      '10': 'leaveReason'
    },
  ],
};

/// Descriptor for `SpaceParticipant`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceParticipantDescriptor = $convert.base64Decode(
    'ChBTcGFjZVBhcnRpY2lwYW50EjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZX'
    'JTdW1tYXJ5UgR1c2VyEi8KBHJvbGUYAiABKA4yGy50b2t1bHkuc3BhY2VzLnYxLlNwYWNlUm9s'
    'ZVIEcm9sZRJACg5oYW5kX3JhaXNlZF9hdBgDIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3'
    'RhbXBSDGhhbmRSYWlzZWRBdBIjCg1zdGFnZV9pbnZpdGVkGAQgASgIUgxzdGFnZUludml0ZWQS'
    'NwoJam9pbmVkX2F0GAUgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIam9pbmVkQX'
    'QSMwoHbGVmdF9hdBgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBmxlZnRBdBJF'
    'CgxsZWF2ZV9yZWFzb24YByABKA4yIi50b2t1bHkuc3BhY2VzLnYxLlNwYWNlTGVhdmVSZWFzb2'
    '5SC2xlYXZlUmVhc29u');

@$core.Deprecated('Use audioCredentialsDescriptor instead')
const AudioCredentials$json = {
  '1': 'AudioCredentials',
  '2': [
    {'1': 'url', '3': 1, '4': 1, '5': 9, '10': 'url'},
    {'1': 'room', '3': 2, '4': 1, '5': 9, '10': 'room'},
    {'1': 'token', '3': 3, '4': 1, '5': 9, '10': 'token'},
    {
      '1': 'expires_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {'1': 'can_publish', '3': 5, '4': 1, '5': 8, '10': 'canPublish'},
  ],
};

/// Descriptor for `AudioCredentials`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List audioCredentialsDescriptor = $convert.base64Decode(
    'ChBBdWRpb0NyZWRlbnRpYWxzEhAKA3VybBgBIAEoCVIDdXJsEhIKBHJvb20YAiABKAlSBHJvb2'
    '0SFAoFdG9rZW4YAyABKAlSBXRva2VuEjkKCmV4cGlyZXNfYXQYBCABKAsyGi5nb29nbGUucHJv'
    'dG9idWYuVGltZXN0YW1wUglleHBpcmVzQXQSHwoLY2FuX3B1Ymxpc2gYBSABKAhSCmNhblB1Ym'
    'xpc2g=');

@$core.Deprecated('Use getSpacesConfigRequestDescriptor instead')
const GetSpacesConfigRequest$json = {
  '1': 'GetSpacesConfigRequest',
};

/// Descriptor for `GetSpacesConfigRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSpacesConfigRequestDescriptor =
    $convert.base64Decode('ChZHZXRTcGFjZXNDb25maWdSZXF1ZXN0');

@$core.Deprecated('Use spacesConfigDescriptor instead')
const SpacesConfig$json = {
  '1': 'SpacesConfig',
  '2': [
    {'1': 'audio_enabled', '3': 1, '4': 1, '5': 8, '10': 'audioEnabled'},
    {'1': 'max_speakers', '3': 2, '4': 1, '5': 5, '10': 'maxSpeakers'},
    {'1': 'max_cohosts', '3': 3, '4': 1, '5': 5, '10': 'maxCohosts'},
    {'1': 'max_listeners', '3': 4, '4': 1, '5': 5, '10': 'maxListeners'},
    {'1': 'max_title_length', '3': 5, '4': 1, '5': 5, '10': 'maxTitleLength'},
    {'1': 'max_tags', '3': 6, '4': 1, '5': 5, '10': 'maxTags'},
    {'1': 'max_schedule_days', '3': 7, '4': 1, '5': 5, '10': 'maxScheduleDays'},
    {
      '1': 'host_grace_seconds',
      '3': 8,
      '4': 1,
      '5': 5,
      '10': 'hostGraceSeconds'
    },
    {'1': 'max_hangouts', '3': 9, '4': 1, '5': 5, '10': 'maxHangouts'},
    {
      '1': 'max_hangout_members',
      '3': 10,
      '4': 1,
      '5': 5,
      '10': 'maxHangoutMembers'
    },
  ],
};

/// Descriptor for `SpacesConfig`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spacesConfigDescriptor = $convert.base64Decode(
    'CgxTcGFjZXNDb25maWcSIwoNYXVkaW9fZW5hYmxlZBgBIAEoCFIMYXVkaW9FbmFibGVkEiEKDG'
    '1heF9zcGVha2VycxgCIAEoBVILbWF4U3BlYWtlcnMSHwoLbWF4X2NvaG9zdHMYAyABKAVSCm1h'
    'eENvaG9zdHMSIwoNbWF4X2xpc3RlbmVycxgEIAEoBVIMbWF4TGlzdGVuZXJzEigKEG1heF90aX'
    'RsZV9sZW5ndGgYBSABKAVSDm1heFRpdGxlTGVuZ3RoEhkKCG1heF90YWdzGAYgASgFUgdtYXhU'
    'YWdzEioKEW1heF9zY2hlZHVsZV9kYXlzGAcgASgFUg9tYXhTY2hlZHVsZURheXMSLAoSaG9zdF'
    '9ncmFjZV9zZWNvbmRzGAggASgFUhBob3N0R3JhY2VTZWNvbmRzEiEKDG1heF9oYW5nb3V0cxgJ'
    'IAEoBVILbWF4SGFuZ291dHMSLgoTbWF4X2hhbmdvdXRfbWVtYmVycxgKIAEoBVIRbWF4SGFuZ2'
    '91dE1lbWJlcnM=');

@$core.Deprecated('Use getSpacesConfigResponseDescriptor instead')
const GetSpacesConfigResponse$json = {
  '1': 'GetSpacesConfigResponse',
  '2': [
    {
      '1': 'config',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpacesConfig',
      '10': 'config'
    },
  ],
};

/// Descriptor for `GetSpacesConfigResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSpacesConfigResponseDescriptor =
    $convert.base64Decode(
        'ChdHZXRTcGFjZXNDb25maWdSZXNwb25zZRI2CgZjb25maWcYASABKAsyHi50b2t1bHkuc3BhY2'
        'VzLnYxLlNwYWNlc0NvbmZpZ1IGY29uZmln');

@$core.Deprecated('Use createSpaceRequestDescriptor instead')
const CreateSpaceRequest$json = {
  '1': 'CreateSpaceRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'tags', '3': 2, '4': 3, '5': 9, '10': 'tags'},
    {'1': 'language', '3': 3, '4': 1, '5': 9, '10': 'language'},
    {
      '1': 'audience',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceAudience',
      '10': 'audience'
    },
    {
      '1': 'scheduled_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
    {'1': 'invitee_ids', '3': 6, '4': 3, '5': 9, '10': 'inviteeIds'},
  ],
};

/// Descriptor for `CreateSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createSpaceRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVTcGFjZVJlcXVlc3QSFAoFdGl0bGUYASABKAlSBXRpdGxlEhIKBHRhZ3MYAiADKA'
    'lSBHRhZ3MSGgoIbGFuZ3VhZ2UYAyABKAlSCGxhbmd1YWdlEjsKCGF1ZGllbmNlGAQgASgOMh8u'
    'dG9rdWx5LnNwYWNlcy52MS5TcGFjZUF1ZGllbmNlUghhdWRpZW5jZRI9CgxzY2hlZHVsZWRfYX'
    'QYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgtzY2hlZHVsZWRBdBIfCgtpbnZp'
    'dGVlX2lkcxgGIAMoCVIKaW52aXRlZUlkcw==');

@$core.Deprecated('Use createSpaceResponseDescriptor instead')
const CreateSpaceResponse$json = {
  '1': 'CreateSpaceResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
    {
      '1': 'credentials',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.AudioCredentials',
      '10': 'credentials'
    },
  ],
};

/// Descriptor for `CreateSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createSpaceResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVTcGFjZVJlc3BvbnNlEi0KBXNwYWNlGAEgASgLMhcudG9rdWx5LnNwYWNlcy52MS'
    '5TcGFjZVIFc3BhY2USRAoLY3JlZGVudGlhbHMYAiABKAsyIi50b2t1bHkuc3BhY2VzLnYxLkF1'
    'ZGlvQ3JlZGVudGlhbHNSC2NyZWRlbnRpYWxz');

@$core.Deprecated('Use updateSpaceRequestDescriptor instead')
const UpdateSpaceRequest$json = {
  '1': 'UpdateSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'title', '17': true},
    {'1': 'tags', '3': 3, '4': 3, '5': 9, '10': 'tags'},
    {'1': 'set_tags', '3': 4, '4': 1, '5': 8, '10': 'setTags'},
    {
      '1': 'language',
      '3': 5,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'language',
      '17': true
    },
    {
      '1': 'audience',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceAudience',
      '9': 2,
      '10': 'audience',
      '17': true
    },
    {
      '1': 'scheduled_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
  ],
  '8': [
    {'1': '_title'},
    {'1': '_language'},
    {'1': '_audience'},
  ],
};

/// Descriptor for `UpdateSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSpaceRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVTcGFjZVJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSGQoFdGl0bG'
    'UYAiABKAlIAFIFdGl0bGWIAQESEgoEdGFncxgDIAMoCVIEdGFncxIZCghzZXRfdGFncxgEIAEo'
    'CFIHc2V0VGFncxIfCghsYW5ndWFnZRgFIAEoCUgBUghsYW5ndWFnZYgBARJACghhdWRpZW5jZR'
    'gGIAEoDjIfLnRva3VseS5zcGFjZXMudjEuU3BhY2VBdWRpZW5jZUgCUghhdWRpZW5jZYgBARI9'
    'CgxzY2hlZHVsZWRfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgtzY2hlZH'
    'VsZWRBdEIICgZfdGl0bGVCCwoJX2xhbmd1YWdlQgsKCV9hdWRpZW5jZQ==');

@$core.Deprecated('Use updateSpaceResponseDescriptor instead')
const UpdateSpaceResponse$json = {
  '1': 'UpdateSpaceResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
  ],
};

/// Descriptor for `UpdateSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSpaceResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVTcGFjZVJlc3BvbnNlEi0KBXNwYWNlGAEgASgLMhcudG9rdWx5LnNwYWNlcy52MS'
    '5TcGFjZVIFc3BhY2U=');

@$core.Deprecated('Use startSpaceRequestDescriptor instead')
const StartSpaceRequest$json = {
  '1': 'StartSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
  ],
};

/// Descriptor for `StartSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startSpaceRequestDescriptor = $convert.base64Decode(
    'ChFTdGFydFNwYWNlUmVxdWVzdBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZA==');

@$core.Deprecated('Use startSpaceResponseDescriptor instead')
const StartSpaceResponse$json = {
  '1': 'StartSpaceResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
    {
      '1': 'credentials',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.AudioCredentials',
      '10': 'credentials'
    },
  ],
};

/// Descriptor for `StartSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startSpaceResponseDescriptor = $convert.base64Decode(
    'ChJTdGFydFNwYWNlUmVzcG9uc2USLQoFc3BhY2UYASABKAsyFy50b2t1bHkuc3BhY2VzLnYxLl'
    'NwYWNlUgVzcGFjZRJECgtjcmVkZW50aWFscxgCIAEoCzIiLnRva3VseS5zcGFjZXMudjEuQXVk'
    'aW9DcmVkZW50aWFsc1ILY3JlZGVudGlhbHM=');

@$core.Deprecated('Use cancelSpaceRequestDescriptor instead')
const CancelSpaceRequest$json = {
  '1': 'CancelSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
  ],
};

/// Descriptor for `CancelSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelSpaceRequestDescriptor =
    $convert.base64Decode(
        'ChJDYW5jZWxTcGFjZVJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQ=');

@$core.Deprecated('Use cancelSpaceResponseDescriptor instead')
const CancelSpaceResponse$json = {
  '1': 'CancelSpaceResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
  ],
};

/// Descriptor for `CancelSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelSpaceResponseDescriptor = $convert.base64Decode(
    'ChNDYW5jZWxTcGFjZVJlc3BvbnNlEi0KBXNwYWNlGAEgASgLMhcudG9rdWx5LnNwYWNlcy52MS'
    '5TcGFjZVIFc3BhY2U=');

@$core.Deprecated('Use endSpaceRequestDescriptor instead')
const EndSpaceRequest$json = {
  '1': 'EndSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
  ],
};

/// Descriptor for `EndSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endSpaceRequestDescriptor = $convert.base64Decode(
    'Cg9FbmRTcGFjZVJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQ=');

@$core.Deprecated('Use endSpaceResponseDescriptor instead')
const EndSpaceResponse$json = {
  '1': 'EndSpaceResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
  ],
};

/// Descriptor for `EndSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endSpaceResponseDescriptor = $convert.base64Decode(
    'ChBFbmRTcGFjZVJlc3BvbnNlEi0KBXNwYWNlGAEgASgLMhcudG9rdWx5LnNwYWNlcy52MS5TcG'
    'FjZVIFc3BhY2U=');

@$core.Deprecated('Use deleteSpaceRequestDescriptor instead')
const DeleteSpaceRequest$json = {
  '1': 'DeleteSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
  ],
};

/// Descriptor for `DeleteSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteSpaceRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVTcGFjZVJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQ=');

@$core.Deprecated('Use deleteSpaceResponseDescriptor instead')
const DeleteSpaceResponse$json = {
  '1': 'DeleteSpaceResponse',
};

/// Descriptor for `DeleteSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteSpaceResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVTcGFjZVJlc3BvbnNl');

@$core.Deprecated('Use getSpaceRequestDescriptor instead')
const GetSpaceRequest$json = {
  '1': 'GetSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
  ],
};

/// Descriptor for `GetSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSpaceRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRTcGFjZVJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQ=');

@$core.Deprecated('Use getSpaceResponseDescriptor instead')
const GetSpaceResponse$json = {
  '1': 'GetSpaceResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
  ],
};

/// Descriptor for `GetSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSpaceResponseDescriptor = $convert.base64Decode(
    'ChBHZXRTcGFjZVJlc3BvbnNlEi0KBXNwYWNlGAEgASgLMhcudG9rdWx5LnNwYWNlcy52MS5TcG'
    'FjZVIFc3BhY2U=');

@$core.Deprecated('Use joinSpaceRequestDescriptor instead')
const JoinSpaceRequest$json = {
  '1': 'JoinSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
  ],
};

/// Descriptor for `JoinSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinSpaceRequestDescriptor = $convert.base64Decode(
    'ChBKb2luU3BhY2VSZXF1ZXN0EhkKCHNwYWNlX2lkGAEgASgJUgdzcGFjZUlk');

@$core.Deprecated('Use joinSpaceResponseDescriptor instead')
const JoinSpaceResponse$json = {
  '1': 'JoinSpaceResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
    {
      '1': 'credentials',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.AudioCredentials',
      '10': 'credentials'
    },
    {
      '1': 'me',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'me'
    },
  ],
};

/// Descriptor for `JoinSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinSpaceResponseDescriptor = $convert.base64Decode(
    'ChFKb2luU3BhY2VSZXNwb25zZRItCgVzcGFjZRgBIAEoCzIXLnRva3VseS5zcGFjZXMudjEuU3'
    'BhY2VSBXNwYWNlEkQKC2NyZWRlbnRpYWxzGAIgASgLMiIudG9rdWx5LnNwYWNlcy52MS5BdWRp'
    'b0NyZWRlbnRpYWxzUgtjcmVkZW50aWFscxIyCgJtZRgDIAEoCzIiLnRva3VseS5zcGFjZXMudj'
    'EuU3BhY2VQYXJ0aWNpcGFudFICbWU=');

@$core.Deprecated('Use leaveSpaceRequestDescriptor instead')
const LeaveSpaceRequest$json = {
  '1': 'LeaveSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
  ],
};

/// Descriptor for `LeaveSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveSpaceRequestDescriptor = $convert.base64Decode(
    'ChFMZWF2ZVNwYWNlUmVxdWVzdBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZA==');

@$core.Deprecated('Use leaveSpaceResponseDescriptor instead')
const LeaveSpaceResponse$json = {
  '1': 'LeaveSpaceResponse',
};

/// Descriptor for `LeaveSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveSpaceResponseDescriptor =
    $convert.base64Decode('ChJMZWF2ZVNwYWNlUmVzcG9uc2U=');

@$core.Deprecated('Use listParticipantsRequestDescriptor instead')
const ListParticipantsRequest$json = {
  '1': 'ListParticipantsRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {
      '1': 'filter',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.ParticipantFilter',
      '10': 'filter'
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

/// Descriptor for `ListParticipantsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listParticipantsRequestDescriptor = $convert.base64Decode(
    'ChdMaXN0UGFydGljaXBhbnRzUmVxdWVzdBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZBI7Cg'
    'ZmaWx0ZXIYAiABKA4yIy50b2t1bHkuc3BhY2VzLnYxLlBhcnRpY2lwYW50RmlsdGVyUgZmaWx0'
    'ZXISMQoEcGFnZRgDIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listParticipantsResponseDescriptor instead')
const ListParticipantsResponse$json = {
  '1': 'ListParticipantsResponse',
  '2': [
    {
      '1': 'participants',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'participants'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'hidden_count', '3': 3, '4': 1, '5': 5, '10': 'hiddenCount'},
  ],
};

/// Descriptor for `ListParticipantsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listParticipantsResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0UGFydGljaXBhbnRzUmVzcG9uc2USRgoMcGFydGljaXBhbnRzGAEgAygLMiIudG9rdW'
    'x5LnNwYWNlcy52MS5TcGFjZVBhcnRpY2lwYW50UgxwYXJ0aWNpcGFudHMSLgoEcGFnZRgCIAEo'
    'CzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2USIQoMaGlkZGVuX2NvdW50GAMgAS'
    'gFUgtoaWRkZW5Db3VudA==');

@$core.Deprecated('Use setHandRaisedRequestDescriptor instead')
const SetHandRaisedRequest$json = {
  '1': 'SetHandRaisedRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'raised', '3': 2, '4': 1, '5': 8, '10': 'raised'},
  ],
};

/// Descriptor for `SetHandRaisedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setHandRaisedRequestDescriptor = $convert.base64Decode(
    'ChRTZXRIYW5kUmFpc2VkUmVxdWVzdBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZBIWCgZyYW'
    'lzZWQYAiABKAhSBnJhaXNlZA==');

@$core.Deprecated('Use setHandRaisedResponseDescriptor instead')
const SetHandRaisedResponse$json = {
  '1': 'SetHandRaisedResponse',
  '2': [
    {
      '1': 'me',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'me'
    },
  ],
};

/// Descriptor for `SetHandRaisedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setHandRaisedResponseDescriptor = $convert.base64Decode(
    'ChVTZXRIYW5kUmFpc2VkUmVzcG9uc2USMgoCbWUYASABKAsyIi50b2t1bHkuc3BhY2VzLnYxLl'
    'NwYWNlUGFydGljaXBhbnRSAm1l');

@$core.Deprecated('Use inviteToStageRequestDescriptor instead')
const InviteToStageRequest$json = {
  '1': 'InviteToStageRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `InviteToStageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToStageRequestDescriptor = $convert.base64Decode(
    'ChRJbnZpdGVUb1N0YWdlUmVxdWVzdBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZBIXCgd1c2'
    'VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use inviteToStageResponseDescriptor instead')
const InviteToStageResponse$json = {
  '1': 'InviteToStageResponse',
  '2': [
    {
      '1': 'participant',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'participant'
    },
    {'1': 'on_stage', '3': 2, '4': 1, '5': 8, '10': 'onStage'},
  ],
};

/// Descriptor for `InviteToStageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToStageResponseDescriptor = $convert.base64Decode(
    'ChVJbnZpdGVUb1N0YWdlUmVzcG9uc2USRAoLcGFydGljaXBhbnQYASABKAsyIi50b2t1bHkuc3'
    'BhY2VzLnYxLlNwYWNlUGFydGljaXBhbnRSC3BhcnRpY2lwYW50EhkKCG9uX3N0YWdlGAIgASgI'
    'UgdvblN0YWdl');

@$core.Deprecated('Use respondToStageInviteRequestDescriptor instead')
const RespondToStageInviteRequest$json = {
  '1': 'RespondToStageInviteRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'accept', '3': 2, '4': 1, '5': 8, '10': 'accept'},
  ],
};

/// Descriptor for `RespondToStageInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToStageInviteRequestDescriptor =
    $convert.base64Decode(
        'ChtSZXNwb25kVG9TdGFnZUludml0ZVJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSW'
        'QSFgoGYWNjZXB0GAIgASgIUgZhY2NlcHQ=');

@$core.Deprecated('Use respondToStageInviteResponseDescriptor instead')
const RespondToStageInviteResponse$json = {
  '1': 'RespondToStageInviteResponse',
  '2': [
    {
      '1': 'me',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'me'
    },
    {
      '1': 'credentials',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.AudioCredentials',
      '10': 'credentials'
    },
  ],
};

/// Descriptor for `RespondToStageInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToStageInviteResponseDescriptor =
    $convert.base64Decode(
        'ChxSZXNwb25kVG9TdGFnZUludml0ZVJlc3BvbnNlEjIKAm1lGAEgASgLMiIudG9rdWx5LnNwYW'
        'Nlcy52MS5TcGFjZVBhcnRpY2lwYW50UgJtZRJECgtjcmVkZW50aWFscxgCIAEoCzIiLnRva3Vs'
        'eS5zcGFjZXMudjEuQXVkaW9DcmVkZW50aWFsc1ILY3JlZGVudGlhbHM=');

@$core.Deprecated('Use moveToAudienceRequestDescriptor instead')
const MoveToAudienceRequest$json = {
  '1': 'MoveToAudienceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `MoveToAudienceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moveToAudienceRequestDescriptor = $convert.base64Decode(
    'ChVNb3ZlVG9BdWRpZW5jZVJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSFwoHdX'
    'Nlcl9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use moveToAudienceResponseDescriptor instead')
const MoveToAudienceResponse$json = {
  '1': 'MoveToAudienceResponse',
  '2': [
    {
      '1': 'participant',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'participant'
    },
  ],
};

/// Descriptor for `MoveToAudienceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moveToAudienceResponseDescriptor =
    $convert.base64Decode(
        'ChZNb3ZlVG9BdWRpZW5jZVJlc3BvbnNlEkQKC3BhcnRpY2lwYW50GAEgASgLMiIudG9rdWx5Ln'
        'NwYWNlcy52MS5TcGFjZVBhcnRpY2lwYW50UgtwYXJ0aWNpcGFudA==');

@$core.Deprecated('Use setCohostRequestDescriptor instead')
const SetCohostRequest$json = {
  '1': 'SetCohostRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'cohost', '3': 3, '4': 1, '5': 8, '10': 'cohost'},
  ],
};

/// Descriptor for `SetCohostRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setCohostRequestDescriptor = $convert.base64Decode(
    'ChBTZXRDb2hvc3RSZXF1ZXN0EhkKCHNwYWNlX2lkGAEgASgJUgdzcGFjZUlkEhcKB3VzZXJfaW'
    'QYAiABKAlSBnVzZXJJZBIWCgZjb2hvc3QYAyABKAhSBmNvaG9zdA==');

@$core.Deprecated('Use setCohostResponseDescriptor instead')
const SetCohostResponse$json = {
  '1': 'SetCohostResponse',
  '2': [
    {
      '1': 'participant',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'participant'
    },
  ],
};

/// Descriptor for `SetCohostResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setCohostResponseDescriptor = $convert.base64Decode(
    'ChFTZXRDb2hvc3RSZXNwb25zZRJECgtwYXJ0aWNpcGFudBgBIAEoCzIiLnRva3VseS5zcGFjZX'
    'MudjEuU3BhY2VQYXJ0aWNpcGFudFILcGFydGljaXBhbnQ=');

@$core.Deprecated('Use transferHostRequestDescriptor instead')
const TransferHostRequest$json = {
  '1': 'TransferHostRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `TransferHostRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List transferHostRequestDescriptor = $convert.base64Decode(
    'ChNUcmFuc2Zlckhvc3RSZXF1ZXN0EhkKCHNwYWNlX2lkGAEgASgJUgdzcGFjZUlkEhcKB3VzZX'
    'JfaWQYAiABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use transferHostResponseDescriptor instead')
const TransferHostResponse$json = {
  '1': 'TransferHostResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
  ],
};

/// Descriptor for `TransferHostResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List transferHostResponseDescriptor = $convert.base64Decode(
    'ChRUcmFuc2Zlckhvc3RSZXNwb25zZRItCgVzcGFjZRgBIAEoCzIXLnRva3VseS5zcGFjZXMudj'
    'EuU3BhY2VSBXNwYWNl');

@$core.Deprecated('Use muteSpeakerRequestDescriptor instead')
const MuteSpeakerRequest$json = {
  '1': 'MuteSpeakerRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `MuteSpeakerRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List muteSpeakerRequestDescriptor = $convert.base64Decode(
    'ChJNdXRlU3BlYWtlclJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSFwoHdXNlcl'
    '9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use muteSpeakerResponseDescriptor instead')
const MuteSpeakerResponse$json = {
  '1': 'MuteSpeakerResponse',
  '2': [
    {'1': 'muted_tracks', '3': 1, '4': 1, '5': 5, '10': 'mutedTracks'},
  ],
};

/// Descriptor for `MuteSpeakerResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List muteSpeakerResponseDescriptor = $convert.base64Decode(
    'ChNNdXRlU3BlYWtlclJlc3BvbnNlEiEKDG11dGVkX3RyYWNrcxgBIAEoBVILbXV0ZWRUcmFja3'
    'M=');

@$core.Deprecated('Use removeParticipantRequestDescriptor instead')
const RemoveParticipantRequest$json = {
  '1': 'RemoveParticipantRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'ban', '3': 3, '4': 1, '5': 8, '10': 'ban'},
  ],
};

/// Descriptor for `RemoveParticipantRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeParticipantRequestDescriptor =
    $convert.base64Decode(
        'ChhSZW1vdmVQYXJ0aWNpcGFudFJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSFw'
        'oHdXNlcl9pZBgCIAEoCVIGdXNlcklkEhAKA2JhbhgDIAEoCFIDYmFu');

@$core.Deprecated('Use removeParticipantResponseDescriptor instead')
const RemoveParticipantResponse$json = {
  '1': 'RemoveParticipantResponse',
};

/// Descriptor for `RemoveParticipantResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeParticipantResponseDescriptor =
    $convert.base64Decode('ChlSZW1vdmVQYXJ0aWNpcGFudFJlc3BvbnNl');

@$core.Deprecated('Use unbanUserRequestDescriptor instead')
const UnbanUserRequest$json = {
  '1': 'UnbanUserRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `UnbanUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unbanUserRequestDescriptor = $convert.base64Decode(
    'ChBVbmJhblVzZXJSZXF1ZXN0EhkKCHNwYWNlX2lkGAEgASgJUgdzcGFjZUlkEhcKB3VzZXJfaW'
    'QYAiABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use unbanUserResponseDescriptor instead')
const UnbanUserResponse$json = {
  '1': 'UnbanUserResponse',
};

/// Descriptor for `UnbanUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unbanUserResponseDescriptor =
    $convert.base64Decode('ChFVbmJhblVzZXJSZXNwb25zZQ==');

@$core.Deprecated('Use listBansRequestDescriptor instead')
const ListBansRequest$json = {
  '1': 'ListBansRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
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

/// Descriptor for `ListBansRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBansRequestDescriptor = $convert.base64Decode(
    'Cg9MaXN0QmFuc1JlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSMQoEcGFnZRgCIA'
    'EoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use spaceBanDescriptor instead')
const SpaceBan$json = {
  '1': 'SpaceBan',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'banned_by_id', '3': 2, '4': 1, '5': 9, '10': 'bannedById'},
    {
      '1': 'banned_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'bannedAt'
    },
  ],
};

/// Descriptor for `SpaceBan`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceBanDescriptor = $convert.base64Decode(
    'CghTcGFjZUJhbhIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeV'
    'IEdXNlchIgCgxiYW5uZWRfYnlfaWQYAiABKAlSCmJhbm5lZEJ5SWQSNwoJYmFubmVkX2F0GAMg'
    'ASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIYmFubmVkQXQ=');

@$core.Deprecated('Use listBansResponseDescriptor instead')
const ListBansResponse$json = {
  '1': 'ListBansResponse',
  '2': [
    {
      '1': 'bans',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceBan',
      '10': 'bans'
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

/// Descriptor for `ListBansResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBansResponseDescriptor = $convert.base64Decode(
    'ChBMaXN0QmFuc1Jlc3BvbnNlEi4KBGJhbnMYASADKAsyGi50b2t1bHkuc3BhY2VzLnYxLlNwYW'
    'NlQmFuUgRiYW5zEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRw'
    'YWdl');

@$core.Deprecated('Use sendReactionRequestDescriptor instead')
const SendReactionRequest$json = {
  '1': 'SendReactionRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'nonce', '3': 3, '4': 1, '5': 9, '8': {}, '10': 'nonce'},
  ],
};

/// Descriptor for `SendReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendReactionRequestDescriptor = $convert.base64Decode(
    'ChNTZW5kUmVhY3Rpb25SZXF1ZXN0EhkKCHNwYWNlX2lkGAEgASgJUgdzcGFjZUlkEhQKBWVtb2'
    'ppGAIgASgJUgVlbW9qaRJDCgVub25jZRgDIAEoCUItukgZchcyFV5bQS1aYS16MC05Xy1dezAs'
    'NjR9JIK1GA1JTlZBTElEX05PTkNFUgVub25jZQ==');

@$core.Deprecated('Use sendReactionResponseDescriptor instead')
const SendReactionResponse$json = {
  '1': 'SendReactionResponse',
};

/// Descriptor for `SendReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendReactionResponseDescriptor =
    $convert.base64Decode('ChRTZW5kUmVhY3Rpb25SZXNwb25zZQ==');

@$core.Deprecated('Use setPinRequestDescriptor instead')
const SetPinRequest$json = {
  '1': 'SetPinRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'url', '3': 3, '4': 1, '5': 9, '10': 'url'},
  ],
};

/// Descriptor for `SetPinRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPinRequestDescriptor = $convert.base64Decode(
    'Cg1TZXRQaW5SZXF1ZXN0EhkKCHNwYWNlX2lkGAEgASgJUgdzcGFjZUlkEhIKBHRleHQYAiABKA'
    'lSBHRleHQSEAoDdXJsGAMgASgJUgN1cmw=');

@$core.Deprecated('Use setPinResponseDescriptor instead')
const SetPinResponse$json = {
  '1': 'SetPinResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
  ],
};

/// Descriptor for `SetPinResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPinResponseDescriptor = $convert.base64Decode(
    'Cg5TZXRQaW5SZXNwb25zZRItCgVzcGFjZRgBIAEoCzIXLnRva3VseS5zcGFjZXMudjEuU3BhY2'
    'VSBXNwYWNl');

@$core.Deprecated('Use inviteToSpaceRequestDescriptor instead')
const InviteToSpaceRequest$json = {
  '1': 'InviteToSpaceRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '10': 'userIds'},
  ],
};

/// Descriptor for `InviteToSpaceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToSpaceRequestDescriptor = $convert.base64Decode(
    'ChRJbnZpdGVUb1NwYWNlUmVxdWVzdBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZBIZCgh1c2'
    'VyX2lkcxgCIAMoCVIHdXNlcklkcw==');

@$core.Deprecated('Use inviteToSpaceResponseDescriptor instead')
const InviteToSpaceResponse$json = {
  '1': 'InviteToSpaceResponse',
  '2': [
    {'1': 'invited_count', '3': 1, '4': 1, '5': 5, '10': 'invitedCount'},
  ],
};

/// Descriptor for `InviteToSpaceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToSpaceResponseDescriptor = $convert.base64Decode(
    'ChVJbnZpdGVUb1NwYWNlUmVzcG9uc2USIwoNaW52aXRlZF9jb3VudBgBIAEoBVIMaW52aXRlZE'
    'NvdW50');

@$core.Deprecated('Use revokeSpaceInviteRequestDescriptor instead')
const RevokeSpaceInviteRequest$json = {
  '1': 'RevokeSpaceInviteRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RevokeSpaceInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeSpaceInviteRequestDescriptor =
    $convert.base64Decode(
        'ChhSZXZva2VTcGFjZUludml0ZVJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSFw'
        'oHdXNlcl9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use revokeSpaceInviteResponseDescriptor instead')
const RevokeSpaceInviteResponse$json = {
  '1': 'RevokeSpaceInviteResponse',
};

/// Descriptor for `RevokeSpaceInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeSpaceInviteResponseDescriptor =
    $convert.base64Decode('ChlSZXZva2VTcGFjZUludml0ZVJlc3BvbnNl');

@$core.Deprecated('Use listSpaceInvitesRequestDescriptor instead')
const ListSpaceInvitesRequest$json = {
  '1': 'ListSpaceInvitesRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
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

/// Descriptor for `ListSpaceInvitesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSpaceInvitesRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0U3BhY2VJbnZpdGVzUmVxdWVzdBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZBIxCg'
        'RwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use spaceInviteDescriptor instead')
const SpaceInvite$json = {
  '1': 'SpaceInvite',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'invited_by_id', '3': 2, '4': 1, '5': 9, '10': 'invitedById'},
    {
      '1': 'invited_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'invitedAt'
    },
  ],
};

/// Descriptor for `SpaceInvite`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceInviteDescriptor = $convert.base64Decode(
    'CgtTcGFjZUludml0ZRIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbW'
    'FyeVIEdXNlchIiCg1pbnZpdGVkX2J5X2lkGAIgASgJUgtpbnZpdGVkQnlJZBI5CgppbnZpdGVk'
    'X2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJaW52aXRlZEF0');

@$core.Deprecated('Use listSpaceInvitesResponseDescriptor instead')
const ListSpaceInvitesResponse$json = {
  '1': 'ListSpaceInvitesResponse',
  '2': [
    {
      '1': 'invites',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceInvite',
      '10': 'invites'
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

/// Descriptor for `ListSpaceInvitesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSpaceInvitesResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0U3BhY2VJbnZpdGVzUmVzcG9uc2USNwoHaW52aXRlcxgBIAMoCzIdLnRva3VseS5zcG'
    'FjZXMudjEuU3BhY2VJbnZpdGVSB2ludml0ZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21t'
    'b24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use setReminderRequestDescriptor instead')
const SetReminderRequest$json = {
  '1': 'SetReminderRequest',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'remind', '3': 2, '4': 1, '5': 8, '10': 'remind'},
  ],
};

/// Descriptor for `SetReminderRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setReminderRequestDescriptor = $convert.base64Decode(
    'ChJTZXRSZW1pbmRlclJlcXVlc3QSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSFgoGcmVtaW'
    '5kGAIgASgIUgZyZW1pbmQ=');

@$core.Deprecated('Use setReminderResponseDescriptor instead')
const SetReminderResponse$json = {
  '1': 'SetReminderResponse',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
  ],
};

/// Descriptor for `SetReminderResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setReminderResponseDescriptor = $convert.base64Decode(
    'ChNTZXRSZW1pbmRlclJlc3BvbnNlEi0KBXNwYWNlGAEgASgLMhcudG9rdWx5LnNwYWNlcy52MS'
    '5TcGFjZVIFc3BhY2U=');

@$core.Deprecated('Use listLiveSpacesRequestDescriptor instead')
const ListLiveSpacesRequest$json = {
  '1': 'ListLiveSpacesRequest',
  '2': [
    {
      '1': 'scope',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.LiveScope',
      '10': 'scope'
    },
    {'1': 'tag', '3': 2, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'language', '3': 3, '4': 1, '5': 9, '10': 'language'},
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

/// Descriptor for `ListLiveSpacesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLiveSpacesRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0TGl2ZVNwYWNlc1JlcXVlc3QSMQoFc2NvcGUYASABKA4yGy50b2t1bHkuc3BhY2VzLn'
    'YxLkxpdmVTY29wZVIFc2NvcGUSEAoDdGFnGAIgASgJUgN0YWcSGgoIbGFuZ3VhZ2UYAyABKAlS'
    'CGxhbmd1YWdlEjEKBHBhZ2UYBCABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0Ug'
    'RwYWdl');

@$core.Deprecated('Use listLiveSpacesResponseDescriptor instead')
const ListLiveSpacesResponse$json = {
  '1': 'ListLiveSpacesResponse',
  '2': [
    {
      '1': 'spaces',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'spaces'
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

/// Descriptor for `ListLiveSpacesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLiveSpacesResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0TGl2ZVNwYWNlc1Jlc3BvbnNlEi8KBnNwYWNlcxgBIAMoCzIXLnRva3VseS5zcGFjZX'
    'MudjEuU3BhY2VSBnNwYWNlcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'SW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listUpcomingSpacesRequestDescriptor instead')
const ListUpcomingSpacesRequest$json = {
  '1': 'ListUpcomingSpacesRequest',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'language', '3': 2, '4': 1, '5': 9, '10': 'language'},
    {'1': 'reminders_only', '3': 3, '4': 1, '5': 8, '10': 'remindersOnly'},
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

/// Descriptor for `ListUpcomingSpacesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUpcomingSpacesRequestDescriptor = $convert.base64Decode(
    'ChlMaXN0VXBjb21pbmdTcGFjZXNSZXF1ZXN0EhAKA3RhZxgBIAEoCVIDdGFnEhoKCGxhbmd1YW'
    'dlGAIgASgJUghsYW5ndWFnZRIlCg5yZW1pbmRlcnNfb25seRgDIAEoCFINcmVtaW5kZXJzT25s'
    'eRIxCgRwYWdlGAQgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listUpcomingSpacesResponseDescriptor instead')
const ListUpcomingSpacesResponse$json = {
  '1': 'ListUpcomingSpacesResponse',
  '2': [
    {
      '1': 'spaces',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'spaces'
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

/// Descriptor for `ListUpcomingSpacesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUpcomingSpacesResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0VXBjb21pbmdTcGFjZXNSZXNwb25zZRIvCgZzcGFjZXMYASADKAsyFy50b2t1bHkuc3'
        'BhY2VzLnYxLlNwYWNlUgZzcGFjZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEu'
        'UGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listMySpacesRequestDescriptor instead')
const ListMySpacesRequest$json = {
  '1': 'ListMySpacesRequest',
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

/// Descriptor for `ListMySpacesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMySpacesRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0TXlTcGFjZXNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLl'
    'BhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listMySpacesResponseDescriptor instead')
const ListMySpacesResponse$json = {
  '1': 'ListMySpacesResponse',
  '2': [
    {
      '1': 'spaces',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'spaces'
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

/// Descriptor for `ListMySpacesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMySpacesResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0TXlTcGFjZXNSZXNwb25zZRIvCgZzcGFjZXMYASADKAsyFy50b2t1bHkuc3BhY2VzLn'
    'YxLlNwYWNlUgZzcGFjZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUlu'
    'Zm9SBHBhZ2U=');

@$core.Deprecated('Use listPopularTagsRequestDescriptor instead')
const ListPopularTagsRequest$json = {
  '1': 'ListPopularTagsRequest',
  '2': [
    {'1': 'language', '3': 1, '4': 1, '5': 9, '10': 'language'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListPopularTagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPopularTagsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0UG9wdWxhclRhZ3NSZXF1ZXN0EhoKCGxhbmd1YWdlGAEgASgJUghsYW5ndWFnZRIUCg'
        'VsaW1pdBgCIAEoBVIFbGltaXQ=');

@$core.Deprecated('Use popularTagDescriptor instead')
const PopularTag$json = {
  '1': 'PopularTag',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'space_count', '3': 2, '4': 1, '5': 5, '10': 'spaceCount'},
    {'1': 'listener_count', '3': 3, '4': 1, '5': 5, '10': 'listenerCount'},
  ],
};

/// Descriptor for `PopularTag`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List popularTagDescriptor = $convert.base64Decode(
    'CgpQb3B1bGFyVGFnEhAKA3RhZxgBIAEoCVIDdGFnEh8KC3NwYWNlX2NvdW50GAIgASgFUgpzcG'
    'FjZUNvdW50EiUKDmxpc3RlbmVyX2NvdW50GAMgASgFUg1saXN0ZW5lckNvdW50');

@$core.Deprecated('Use listPopularTagsResponseDescriptor instead')
const ListPopularTagsResponse$json = {
  '1': 'ListPopularTagsResponse',
  '2': [
    {
      '1': 'tags',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.PopularTag',
      '10': 'tags'
    },
  ],
};

/// Descriptor for `ListPopularTagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPopularTagsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0UG9wdWxhclRhZ3NSZXNwb25zZRIwCgR0YWdzGAEgAygLMhwudG9rdWx5LnNwYWNlcy'
        '52MS5Qb3B1bGFyVGFnUgR0YWdz');

@$core.Deprecated('Use listFriendsInRoomsRequestDescriptor instead')
const ListFriendsInRoomsRequest$json = {
  '1': 'ListFriendsInRoomsRequest',
};

/// Descriptor for `ListFriendsInRoomsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendsInRoomsRequestDescriptor =
    $convert.base64Decode('ChlMaXN0RnJpZW5kc0luUm9vbXNSZXF1ZXN0');

@$core.Deprecated('Use friendInRoomDescriptor instead')
const FriendInRoom$json = {
  '1': 'FriendInRoom',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'space_id', '3': 2, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'hangout_id', '3': 3, '4': 1, '5': 9, '10': 'hangoutId'},
    {'1': 'title', '3': 4, '4': 1, '5': 9, '10': 'title'},
    {'1': 'emoji', '3': 5, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'role',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceRole',
      '10': 'role'
    },
    {
      '1': 'since',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'since'
    },
  ],
};

/// Descriptor for `FriendInRoom`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List friendInRoomDescriptor = $convert.base64Decode(
    'CgxGcmllbmRJblJvb20SMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW'
    '1hcnlSBHVzZXISGQoIc3BhY2VfaWQYAiABKAlSB3NwYWNlSWQSHQoKaGFuZ291dF9pZBgDIAEo'
    'CVIJaGFuZ291dElkEhQKBXRpdGxlGAQgASgJUgV0aXRsZRIUCgVlbW9qaRgFIAEoCVIFZW1vam'
    'kSLwoEcm9sZRgGIAEoDjIbLnRva3VseS5zcGFjZXMudjEuU3BhY2VSb2xlUgRyb2xlEjAKBXNp'
    'bmNlGAcgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIFc2luY2U=');

@$core.Deprecated('Use listFriendsInRoomsResponseDescriptor instead')
const ListFriendsInRoomsResponse$json = {
  '1': 'ListFriendsInRoomsResponse',
  '2': [
    {
      '1': 'friends',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.FriendInRoom',
      '10': 'friends'
    },
  ],
};

/// Descriptor for `ListFriendsInRoomsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendsInRoomsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0RnJpZW5kc0luUm9vbXNSZXNwb25zZRI4CgdmcmllbmRzGAEgAygLMh4udG9rdWx5Ln'
        'NwYWNlcy52MS5GcmllbmRJblJvb21SB2ZyaWVuZHM=');

@$core.Deprecated('Use hangoutDescriptor instead')
const Hangout$json = {
  '1': 'Hangout',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'owner',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'owner'
    },
    {
      '1': 'members_can_invite',
      '3': 5,
      '4': 1,
      '5': 8,
      '10': 'membersCanInvite'
    },
    {'1': 'member_count', '3': 6, '4': 1, '5': 5, '10': 'memberCount'},
    {'1': 'inside_count', '3': 7, '4': 1, '5': 5, '10': 'insideCount'},
    {
      '1': 'members',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.HangoutMember',
      '10': 'members'
    },
    {
      '1': 'last_active_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastActiveAt'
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
      '1': 'viewer',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.HangoutViewer',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `Hangout`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hangoutDescriptor = $convert.base64Decode(
    'CgdIYW5nb3V0Eg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEhQKBWVtb2ppGA'
    'MgASgJUgVlbW9qaRIzCgVvd25lchgEIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1h'
    'cnlSBW93bmVyEiwKEm1lbWJlcnNfY2FuX2ludml0ZRgFIAEoCFIQbWVtYmVyc0Nhbkludml0ZR'
    'IhCgxtZW1iZXJfY291bnQYBiABKAVSC21lbWJlckNvdW50EiEKDGluc2lkZV9jb3VudBgHIAEo'
    'BVILaW5zaWRlQ291bnQSOQoHbWVtYmVycxgIIAMoCzIfLnRva3VseS5zcGFjZXMudjEuSGFuZ2'
    '91dE1lbWJlclIHbWVtYmVycxJACg5sYXN0X2FjdGl2ZV9hdBgJIAEoCzIaLmdvb2dsZS5wcm90'
    'b2J1Zi5UaW1lc3RhbXBSDGxhc3RBY3RpdmVBdBI5CgpjcmVhdGVkX2F0GAogASgLMhouZ29vZ2'
    'xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjcKBnZpZXdlchgLIAEoCzIfLnRva3Vs'
    'eS5zcGFjZXMudjEuSGFuZ291dFZpZXdlclIGdmlld2Vy');

@$core.Deprecated('Use hangoutMemberDescriptor instead')
const HangoutMember$json = {
  '1': 'HangoutMember',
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
      '1': 'state',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.HangoutMemberState',
      '10': 'state'
    },
    {'1': 'owner', '3': 3, '4': 1, '5': 8, '10': 'owner'},
    {'1': 'inside', '3': 4, '4': 1, '5': 8, '10': 'inside'},
    {
      '1': 'inside_since',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'insideSince'
    },
    {'1': 'invited_by_id', '3': 6, '4': 1, '5': 9, '10': 'invitedById'},
    {
      '1': 'joined_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
  ],
};

/// Descriptor for `HangoutMember`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hangoutMemberDescriptor = $convert.base64Decode(
    'Cg1IYW5nb3V0TWVtYmVyEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW'
    '1tYXJ5UgR1c2VyEjoKBXN0YXRlGAIgASgOMiQudG9rdWx5LnNwYWNlcy52MS5IYW5nb3V0TWVt'
    'YmVyU3RhdGVSBXN0YXRlEhQKBW93bmVyGAMgASgIUgVvd25lchIWCgZpbnNpZGUYBCABKAhSBm'
    'luc2lkZRI9CgxpbnNpZGVfc2luY2UYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'UgtpbnNpZGVTaW5jZRIiCg1pbnZpdGVkX2J5X2lkGAYgASgJUgtpbnZpdGVkQnlJZBI3Cglqb2'
    'luZWRfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUghqb2luZWRBdA==');

@$core.Deprecated('Use hangoutViewerDescriptor instead')
const HangoutViewer$json = {
  '1': 'HangoutViewer',
  '2': [
    {
      '1': 'state',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.HangoutMemberState',
      '10': 'state'
    },
    {'1': 'owner', '3': 2, '4': 1, '5': 8, '10': 'owner'},
    {'1': 'inside', '3': 3, '4': 1, '5': 8, '10': 'inside'},
    {'1': 'muted', '3': 4, '4': 1, '5': 8, '10': 'muted'},
    {'1': 'can_invite', '3': 5, '4': 1, '5': 8, '10': 'canInvite'},
  ],
};

/// Descriptor for `HangoutViewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hangoutViewerDescriptor = $convert.base64Decode(
    'Cg1IYW5nb3V0Vmlld2VyEjoKBXN0YXRlGAEgASgOMiQudG9rdWx5LnNwYWNlcy52MS5IYW5nb3'
    'V0TWVtYmVyU3RhdGVSBXN0YXRlEhQKBW93bmVyGAIgASgIUgVvd25lchIWCgZpbnNpZGUYAyAB'
    'KAhSBmluc2lkZRIUCgVtdXRlZBgEIAEoCFIFbXV0ZWQSHQoKY2FuX2ludml0ZRgFIAEoCFIJY2'
    'FuSW52aXRl');

@$core.Deprecated('Use createHangoutRequestDescriptor instead')
const CreateHangoutRequest$json = {
  '1': 'CreateHangoutRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'members_can_invite',
      '3': 3,
      '4': 1,
      '5': 8,
      '10': 'membersCanInvite'
    },
    {'1': 'invitee_ids', '3': 4, '4': 3, '5': 9, '10': 'inviteeIds'},
  ],
};

/// Descriptor for `CreateHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createHangoutRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVIYW5nb3V0UmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEhQKBWVtb2ppGAIgAS'
    'gJUgVlbW9qaRIsChJtZW1iZXJzX2Nhbl9pbnZpdGUYAyABKAhSEG1lbWJlcnNDYW5JbnZpdGUS'
    'HwoLaW52aXRlZV9pZHMYBCADKAlSCmludml0ZWVJZHM=');

@$core.Deprecated('Use createHangoutResponseDescriptor instead')
const CreateHangoutResponse$json = {
  '1': 'CreateHangoutResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
  ],
};

/// Descriptor for `CreateHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createHangoutResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVIYW5nb3V0UmVzcG9uc2USMwoHaGFuZ291dBgBIAEoCzIZLnRva3VseS5zcGFjZX'
    'MudjEuSGFuZ291dFIHaGFuZ291dA==');

@$core.Deprecated('Use updateHangoutRequestDescriptor instead')
const UpdateHangoutRequest$json = {
  '1': 'UpdateHangoutRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'emoji', '17': true},
    {
      '1': 'members_can_invite',
      '3': 4,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'membersCanInvite',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_emoji'},
    {'1': '_members_can_invite'},
  ],
};

/// Descriptor for `UpdateHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateHangoutRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVIYW5nb3V0UmVxdWVzdBIdCgpoYW5nb3V0X2lkGAEgASgJUgloYW5nb3V0SWQSFw'
    'oEbmFtZRgCIAEoCUgAUgRuYW1liAEBEhkKBWVtb2ppGAMgASgJSAFSBWVtb2ppiAEBEjEKEm1l'
    'bWJlcnNfY2FuX2ludml0ZRgEIAEoCEgCUhBtZW1iZXJzQ2FuSW52aXRliAEBQgcKBV9uYW1lQg'
    'gKBl9lbW9qaUIVChNfbWVtYmVyc19jYW5faW52aXRl');

@$core.Deprecated('Use updateHangoutResponseDescriptor instead')
const UpdateHangoutResponse$json = {
  '1': 'UpdateHangoutResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
  ],
};

/// Descriptor for `UpdateHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateHangoutResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVIYW5nb3V0UmVzcG9uc2USMwoHaGFuZ291dBgBIAEoCzIZLnRva3VseS5zcGFjZX'
    'MudjEuSGFuZ291dFIHaGFuZ291dA==');

@$core.Deprecated('Use deleteHangoutRequestDescriptor instead')
const DeleteHangoutRequest$json = {
  '1': 'DeleteHangoutRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
  ],
};

/// Descriptor for `DeleteHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteHangoutRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVIYW5nb3V0UmVxdWVzdBIdCgpoYW5nb3V0X2lkGAEgASgJUgloYW5nb3V0SWQ=');

@$core.Deprecated('Use deleteHangoutResponseDescriptor instead')
const DeleteHangoutResponse$json = {
  '1': 'DeleteHangoutResponse',
};

/// Descriptor for `DeleteHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteHangoutResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVIYW5nb3V0UmVzcG9uc2U=');

@$core.Deprecated('Use getHangoutRequestDescriptor instead')
const GetHangoutRequest$json = {
  '1': 'GetHangoutRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
  ],
};

/// Descriptor for `GetHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHangoutRequestDescriptor = $convert.base64Decode(
    'ChFHZXRIYW5nb3V0UmVxdWVzdBIdCgpoYW5nb3V0X2lkGAEgASgJUgloYW5nb3V0SWQ=');

@$core.Deprecated('Use getHangoutResponseDescriptor instead')
const GetHangoutResponse$json = {
  '1': 'GetHangoutResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
  ],
};

/// Descriptor for `GetHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHangoutResponseDescriptor = $convert.base64Decode(
    'ChJHZXRIYW5nb3V0UmVzcG9uc2USMwoHaGFuZ291dBgBIAEoCzIZLnRva3VseS5zcGFjZXMudj'
    'EuSGFuZ291dFIHaGFuZ291dA==');

@$core.Deprecated('Use listHangoutsRequestDescriptor instead')
const ListHangoutsRequest$json = {
  '1': 'ListHangoutsRequest',
};

/// Descriptor for `ListHangoutsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHangoutsRequestDescriptor =
    $convert.base64Decode('ChNMaXN0SGFuZ291dHNSZXF1ZXN0');

@$core.Deprecated('Use listHangoutsResponseDescriptor instead')
const ListHangoutsResponse$json = {
  '1': 'ListHangoutsResponse',
  '2': [
    {
      '1': 'hangouts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangouts'
    },
    {
      '1': 'invitations',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'invitations'
    },
  ],
};

/// Descriptor for `ListHangoutsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHangoutsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0SGFuZ291dHNSZXNwb25zZRI1CghoYW5nb3V0cxgBIAMoCzIZLnRva3VseS5zcGFjZX'
    'MudjEuSGFuZ291dFIIaGFuZ291dHMSOwoLaW52aXRhdGlvbnMYAiADKAsyGS50b2t1bHkuc3Bh'
    'Y2VzLnYxLkhhbmdvdXRSC2ludml0YXRpb25z');

@$core.Deprecated('Use inviteToHangoutRequestDescriptor instead')
const InviteToHangoutRequest$json = {
  '1': 'InviteToHangoutRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '10': 'userIds'},
  ],
};

/// Descriptor for `InviteToHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToHangoutRequestDescriptor =
    $convert.base64Decode(
        'ChZJbnZpdGVUb0hhbmdvdXRSZXF1ZXN0Eh0KCmhhbmdvdXRfaWQYASABKAlSCWhhbmdvdXRJZB'
        'IZCgh1c2VyX2lkcxgCIAMoCVIHdXNlcklkcw==');

@$core.Deprecated('Use inviteToHangoutResponseDescriptor instead')
const InviteToHangoutResponse$json = {
  '1': 'InviteToHangoutResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
    {'1': 'invited_count', '3': 2, '4': 1, '5': 5, '10': 'invitedCount'},
  ],
};

/// Descriptor for `InviteToHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToHangoutResponseDescriptor = $convert.base64Decode(
    'ChdJbnZpdGVUb0hhbmdvdXRSZXNwb25zZRIzCgdoYW5nb3V0GAEgASgLMhkudG9rdWx5LnNwYW'
    'Nlcy52MS5IYW5nb3V0UgdoYW5nb3V0EiMKDWludml0ZWRfY291bnQYAiABKAVSDGludml0ZWRD'
    'b3VudA==');

@$core.Deprecated('Use respondToHangoutInviteRequestDescriptor instead')
const RespondToHangoutInviteRequest$json = {
  '1': 'RespondToHangoutInviteRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
    {'1': 'accept', '3': 2, '4': 1, '5': 8, '10': 'accept'},
  ],
};

/// Descriptor for `RespondToHangoutInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToHangoutInviteRequestDescriptor =
    $convert.base64Decode(
        'Ch1SZXNwb25kVG9IYW5nb3V0SW52aXRlUmVxdWVzdBIdCgpoYW5nb3V0X2lkGAEgASgJUgloYW'
        '5nb3V0SWQSFgoGYWNjZXB0GAIgASgIUgZhY2NlcHQ=');

@$core.Deprecated('Use respondToHangoutInviteResponseDescriptor instead')
const RespondToHangoutInviteResponse$json = {
  '1': 'RespondToHangoutInviteResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
  ],
};

/// Descriptor for `RespondToHangoutInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToHangoutInviteResponseDescriptor =
    $convert.base64Decode(
        'Ch5SZXNwb25kVG9IYW5nb3V0SW52aXRlUmVzcG9uc2USMwoHaGFuZ291dBgBIAEoCzIZLnRva3'
        'VseS5zcGFjZXMudjEuSGFuZ291dFIHaGFuZ291dA==');

@$core.Deprecated('Use removeHangoutMemberRequestDescriptor instead')
const RemoveHangoutMemberRequest$json = {
  '1': 'RemoveHangoutMemberRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemoveHangoutMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeHangoutMemberRequestDescriptor =
    $convert.base64Decode(
        'ChpSZW1vdmVIYW5nb3V0TWVtYmVyUmVxdWVzdBIdCgpoYW5nb3V0X2lkGAEgASgJUgloYW5nb3'
        'V0SWQSFwoHdXNlcl9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use removeHangoutMemberResponseDescriptor instead')
const RemoveHangoutMemberResponse$json = {
  '1': 'RemoveHangoutMemberResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
  ],
};

/// Descriptor for `RemoveHangoutMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeHangoutMemberResponseDescriptor =
    $convert.base64Decode(
        'ChtSZW1vdmVIYW5nb3V0TWVtYmVyUmVzcG9uc2USMwoHaGFuZ291dBgBIAEoCzIZLnRva3VseS'
        '5zcGFjZXMudjEuSGFuZ291dFIHaGFuZ291dA==');

@$core.Deprecated('Use quitHangoutRequestDescriptor instead')
const QuitHangoutRequest$json = {
  '1': 'QuitHangoutRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
  ],
};

/// Descriptor for `QuitHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List quitHangoutRequestDescriptor =
    $convert.base64Decode(
        'ChJRdWl0SGFuZ291dFJlcXVlc3QSHQoKaGFuZ291dF9pZBgBIAEoCVIJaGFuZ291dElk');

@$core.Deprecated('Use quitHangoutResponseDescriptor instead')
const QuitHangoutResponse$json = {
  '1': 'QuitHangoutResponse',
};

/// Descriptor for `QuitHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List quitHangoutResponseDescriptor =
    $convert.base64Decode('ChNRdWl0SGFuZ291dFJlc3BvbnNl');

@$core.Deprecated('Use transferHangoutRequestDescriptor instead')
const TransferHangoutRequest$json = {
  '1': 'TransferHangoutRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `TransferHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List transferHangoutRequestDescriptor =
    $convert.base64Decode(
        'ChZUcmFuc2ZlckhhbmdvdXRSZXF1ZXN0Eh0KCmhhbmdvdXRfaWQYASABKAlSCWhhbmdvdXRJZB'
        'IXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use transferHangoutResponseDescriptor instead')
const TransferHangoutResponse$json = {
  '1': 'TransferHangoutResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
  ],
};

/// Descriptor for `TransferHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List transferHangoutResponseDescriptor =
    $convert.base64Decode(
        'ChdUcmFuc2ZlckhhbmdvdXRSZXNwb25zZRIzCgdoYW5nb3V0GAEgASgLMhkudG9rdWx5LnNwYW'
        'Nlcy52MS5IYW5nb3V0UgdoYW5nb3V0');

@$core.Deprecated('Use setHangoutMutedRequestDescriptor instead')
const SetHangoutMutedRequest$json = {
  '1': 'SetHangoutMutedRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
    {'1': 'muted', '3': 2, '4': 1, '5': 8, '10': 'muted'},
  ],
};

/// Descriptor for `SetHangoutMutedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setHangoutMutedRequestDescriptor =
    $convert.base64Decode(
        'ChZTZXRIYW5nb3V0TXV0ZWRSZXF1ZXN0Eh0KCmhhbmdvdXRfaWQYASABKAlSCWhhbmdvdXRJZB'
        'IUCgVtdXRlZBgCIAEoCFIFbXV0ZWQ=');

@$core.Deprecated('Use setHangoutMutedResponseDescriptor instead')
const SetHangoutMutedResponse$json = {
  '1': 'SetHangoutMutedResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
  ],
};

/// Descriptor for `SetHangoutMutedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setHangoutMutedResponseDescriptor =
    $convert.base64Decode(
        'ChdTZXRIYW5nb3V0TXV0ZWRSZXNwb25zZRIzCgdoYW5nb3V0GAEgASgLMhkudG9rdWx5LnNwYW'
        'Nlcy52MS5IYW5nb3V0UgdoYW5nb3V0');

@$core.Deprecated('Use joinHangoutRequestDescriptor instead')
const JoinHangoutRequest$json = {
  '1': 'JoinHangoutRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
  ],
};

/// Descriptor for `JoinHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinHangoutRequestDescriptor =
    $convert.base64Decode(
        'ChJKb2luSGFuZ291dFJlcXVlc3QSHQoKaGFuZ291dF9pZBgBIAEoCVIJaGFuZ291dElk');

@$core.Deprecated('Use joinHangoutResponseDescriptor instead')
const JoinHangoutResponse$json = {
  '1': 'JoinHangoutResponse',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
    {
      '1': 'credentials',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.AudioCredentials',
      '10': 'credentials'
    },
  ],
};

/// Descriptor for `JoinHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinHangoutResponseDescriptor = $convert.base64Decode(
    'ChNKb2luSGFuZ291dFJlc3BvbnNlEjMKB2hhbmdvdXQYASABKAsyGS50b2t1bHkuc3BhY2VzLn'
    'YxLkhhbmdvdXRSB2hhbmdvdXQSRAoLY3JlZGVudGlhbHMYAiABKAsyIi50b2t1bHkuc3BhY2Vz'
    'LnYxLkF1ZGlvQ3JlZGVudGlhbHNSC2NyZWRlbnRpYWxz');

@$core.Deprecated('Use leaveHangoutRequestDescriptor instead')
const LeaveHangoutRequest$json = {
  '1': 'LeaveHangoutRequest',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
  ],
};

/// Descriptor for `LeaveHangoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveHangoutRequestDescriptor = $convert.base64Decode(
    'ChNMZWF2ZUhhbmdvdXRSZXF1ZXN0Eh0KCmhhbmdvdXRfaWQYASABKAlSCWhhbmdvdXRJZA==');

@$core.Deprecated('Use leaveHangoutResponseDescriptor instead')
const LeaveHangoutResponse$json = {
  '1': 'LeaveHangoutResponse',
};

/// Descriptor for `LeaveHangoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveHangoutResponseDescriptor =
    $convert.base64Decode('ChRMZWF2ZUhhbmdvdXRSZXNwb25zZQ==');

@$core.Deprecated('Use spacesEventDescriptor instead')
const SpacesEvent$json = {
  '1': 'SpacesEvent',
  '2': [
    {
      '1': 'space_updated',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceUpdated',
      '9': 0,
      '10': 'spaceUpdated'
    },
    {
      '1': 'participant_updated',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipantUpdated',
      '9': 0,
      '10': 'participantUpdated'
    },
    {
      '1': 'participant_left',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipantLeft',
      '9': 0,
      '10': 'participantLeft'
    },
    {
      '1': 'counts',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceCounts',
      '9': 0,
      '10': 'counts'
    },
    {
      '1': 'reaction',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceReaction',
      '9': 0,
      '10': 'reaction'
    },
    {
      '1': 'speaker_muted',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpeakerMuted',
      '9': 0,
      '10': 'speakerMuted'
    },
    {
      '1': 'stage_invitation',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.StageInvitation',
      '9': 0,
      '10': 'stageInvitation'
    },
    {
      '1': 'space_invitation',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceInvitation',
      '9': 0,
      '10': 'spaceInvitation'
    },
    {
      '1': 'hangout_updated',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.HangoutUpdated',
      '9': 0,
      '10': 'hangoutUpdated'
    },
    {
      '1': 'hangout_removed',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.HangoutRemoved',
      '9': 0,
      '10': 'hangoutRemoved'
    },
    {
      '1': 'hangout_presence',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.HangoutPresence',
      '9': 0,
      '10': 'hangoutPresence'
    },
    {
      '1': 'hangout_invitation',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.HangoutInvitation',
      '9': 0,
      '10': 'hangoutInvitation'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `SpacesEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spacesEventDescriptor = $convert.base64Decode(
    'CgtTcGFjZXNFdmVudBJFCg1zcGFjZV91cGRhdGVkGAEgASgLMh4udG9rdWx5LnNwYWNlcy52MS'
    '5TcGFjZVVwZGF0ZWRIAFIMc3BhY2VVcGRhdGVkElwKE3BhcnRpY2lwYW50X3VwZGF0ZWQYAiAB'
    'KAsyKS50b2t1bHkuc3BhY2VzLnYxLlNwYWNlUGFydGljaXBhbnRVcGRhdGVkSABSEnBhcnRpY2'
    'lwYW50VXBkYXRlZBJTChBwYXJ0aWNpcGFudF9sZWZ0GAMgASgLMiYudG9rdWx5LnNwYWNlcy52'
    'MS5TcGFjZVBhcnRpY2lwYW50TGVmdEgAUg9wYXJ0aWNpcGFudExlZnQSNwoGY291bnRzGAQgAS'
    'gLMh0udG9rdWx5LnNwYWNlcy52MS5TcGFjZUNvdW50c0gAUgZjb3VudHMSPQoIcmVhY3Rpb24Y'
    'BSABKAsyHy50b2t1bHkuc3BhY2VzLnYxLlNwYWNlUmVhY3Rpb25IAFIIcmVhY3Rpb24SRQoNc3'
    'BlYWtlcl9tdXRlZBgGIAEoCzIeLnRva3VseS5zcGFjZXMudjEuU3BlYWtlck11dGVkSABSDHNw'
    'ZWFrZXJNdXRlZBJOChBzdGFnZV9pbnZpdGF0aW9uGAcgASgLMiEudG9rdWx5LnNwYWNlcy52MS'
    '5TdGFnZUludml0YXRpb25IAFIPc3RhZ2VJbnZpdGF0aW9uEk4KEHNwYWNlX2ludml0YXRpb24Y'
    'CCABKAsyIS50b2t1bHkuc3BhY2VzLnYxLlNwYWNlSW52aXRhdGlvbkgAUg9zcGFjZUludml0YX'
    'Rpb24SSwoPaGFuZ291dF91cGRhdGVkGAkgASgLMiAudG9rdWx5LnNwYWNlcy52MS5IYW5nb3V0'
    'VXBkYXRlZEgAUg5oYW5nb3V0VXBkYXRlZBJLCg9oYW5nb3V0X3JlbW92ZWQYCiABKAsyIC50b2'
    't1bHkuc3BhY2VzLnYxLkhhbmdvdXRSZW1vdmVkSABSDmhhbmdvdXRSZW1vdmVkEk4KEGhhbmdv'
    'dXRfcHJlc2VuY2UYCyABKAsyIS50b2t1bHkuc3BhY2VzLnYxLkhhbmdvdXRQcmVzZW5jZUgAUg'
    '9oYW5nb3V0UHJlc2VuY2USVAoSaGFuZ291dF9pbnZpdGF0aW9uGAwgASgLMiMudG9rdWx5LnNw'
    'YWNlcy52MS5IYW5nb3V0SW52aXRhdGlvbkgAUhFoYW5nb3V0SW52aXRhdGlvbkIHCgVldmVudA'
    '==');

@$core.Deprecated('Use spaceUpdatedDescriptor instead')
const SpaceUpdated$json = {
  '1': 'SpaceUpdated',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
  ],
};

/// Descriptor for `SpaceUpdated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceUpdatedDescriptor = $convert.base64Decode(
    'CgxTcGFjZVVwZGF0ZWQSLQoFc3BhY2UYASABKAsyFy50b2t1bHkuc3BhY2VzLnYxLlNwYWNlUg'
    'VzcGFjZQ==');

@$core.Deprecated('Use spaceParticipantUpdatedDescriptor instead')
const SpaceParticipantUpdated$json = {
  '1': 'SpaceParticipantUpdated',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {
      '1': 'participant',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.SpaceParticipant',
      '10': 'participant'
    },
  ],
};

/// Descriptor for `SpaceParticipantUpdated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceParticipantUpdatedDescriptor = $convert.base64Decode(
    'ChdTcGFjZVBhcnRpY2lwYW50VXBkYXRlZBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZBJECg'
    'twYXJ0aWNpcGFudBgCIAEoCzIiLnRva3VseS5zcGFjZXMudjEuU3BhY2VQYXJ0aWNpcGFudFIL'
    'cGFydGljaXBhbnQ=');

@$core.Deprecated('Use spaceParticipantLeftDescriptor instead')
const SpaceParticipantLeft$json = {
  '1': 'SpaceParticipantLeft',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'reason',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.spaces.v1.SpaceLeaveReason',
      '10': 'reason'
    },
  ],
};

/// Descriptor for `SpaceParticipantLeft`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceParticipantLeftDescriptor = $convert.base64Decode(
    'ChRTcGFjZVBhcnRpY2lwYW50TGVmdBIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZBIXCgd1c2'
    'VyX2lkGAIgASgJUgZ1c2VySWQSOgoGcmVhc29uGAMgASgOMiIudG9rdWx5LnNwYWNlcy52MS5T'
    'cGFjZUxlYXZlUmVhc29uUgZyZWFzb24=');

@$core.Deprecated('Use spaceCountsDescriptor instead')
const SpaceCounts$json = {
  '1': 'SpaceCounts',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'listener_count', '3': 2, '4': 1, '5': 5, '10': 'listenerCount'},
    {'1': 'speaker_count', '3': 3, '4': 1, '5': 5, '10': 'speakerCount'},
    {'1': 'hand_count', '3': 4, '4': 1, '5': 5, '10': 'handCount'},
    {'1': 'peak_listeners', '3': 5, '4': 1, '5': 5, '10': 'peakListeners'},
  ],
};

/// Descriptor for `SpaceCounts`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceCountsDescriptor = $convert.base64Decode(
    'CgtTcGFjZUNvdW50cxIZCghzcGFjZV9pZBgBIAEoCVIHc3BhY2VJZBIlCg5saXN0ZW5lcl9jb3'
    'VudBgCIAEoBVINbGlzdGVuZXJDb3VudBIjCg1zcGVha2VyX2NvdW50GAMgASgFUgxzcGVha2Vy'
    'Q291bnQSHQoKaGFuZF9jb3VudBgEIAEoBVIJaGFuZENvdW50EiUKDnBlYWtfbGlzdGVuZXJzGA'
    'UgASgFUg1wZWFrTGlzdGVuZXJz');

@$core.Deprecated('Use spaceReactionDescriptor instead')
const SpaceReaction$json = {
  '1': 'SpaceReaction',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'nonce', '3': 4, '4': 1, '5': 9, '10': 'nonce'},
  ],
  '9': [
    {'1': 2, '2': 3},
  ],
  '10': ['user_id'],
};

/// Descriptor for `SpaceReaction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceReactionDescriptor = $convert.base64Decode(
    'Cg1TcGFjZVJlYWN0aW9uEhkKCHNwYWNlX2lkGAEgASgJUgdzcGFjZUlkEhQKBWVtb2ppGAMgAS'
    'gJUgVlbW9qaRIUCgVub25jZRgEIAEoCVIFbm9uY2VKBAgCEANSB3VzZXJfaWQ=');

@$core.Deprecated('Use speakerMutedDescriptor instead')
const SpeakerMuted$json = {
  '1': 'SpeakerMuted',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'muted_by_id', '3': 3, '4': 1, '5': 9, '10': 'mutedById'},
  ],
};

/// Descriptor for `SpeakerMuted`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List speakerMutedDescriptor = $convert.base64Decode(
    'CgxTcGVha2VyTXV0ZWQSGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSFwoHdXNlcl9pZBgCIA'
    'EoCVIGdXNlcklkEh4KC211dGVkX2J5X2lkGAMgASgJUgltdXRlZEJ5SWQ=');

@$core.Deprecated('Use stageInvitationDescriptor instead')
const StageInvitation$json = {
  '1': 'StageInvitation',
  '2': [
    {'1': 'space_id', '3': 1, '4': 1, '5': 9, '10': 'spaceId'},
    {'1': 'invited', '3': 2, '4': 1, '5': 8, '10': 'invited'},
    {
      '1': 'invited_by',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'invitedBy'
    },
  ],
};

/// Descriptor for `StageInvitation`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stageInvitationDescriptor = $convert.base64Decode(
    'Cg9TdGFnZUludml0YXRpb24SGQoIc3BhY2VfaWQYASABKAlSB3NwYWNlSWQSGAoHaW52aXRlZB'
    'gCIAEoCFIHaW52aXRlZBI8CgppbnZpdGVkX2J5GAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5V'
    'c2VyU3VtbWFyeVIJaW52aXRlZEJ5');

@$core.Deprecated('Use spaceInvitationDescriptor instead')
const SpaceInvitation$json = {
  '1': 'SpaceInvitation',
  '2': [
    {
      '1': 'space',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Space',
      '10': 'space'
    },
    {
      '1': 'invited_by',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'invitedBy'
    },
  ],
};

/// Descriptor for `SpaceInvitation`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spaceInvitationDescriptor = $convert.base64Decode(
    'Cg9TcGFjZUludml0YXRpb24SLQoFc3BhY2UYASABKAsyFy50b2t1bHkuc3BhY2VzLnYxLlNwYW'
    'NlUgVzcGFjZRI8CgppbnZpdGVkX2J5GAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3Vt'
    'bWFyeVIJaW52aXRlZEJ5');

@$core.Deprecated('Use hangoutUpdatedDescriptor instead')
const HangoutUpdated$json = {
  '1': 'HangoutUpdated',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
  ],
};

/// Descriptor for `HangoutUpdated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hangoutUpdatedDescriptor = $convert.base64Decode(
    'Cg5IYW5nb3V0VXBkYXRlZBIzCgdoYW5nb3V0GAEgASgLMhkudG9rdWx5LnNwYWNlcy52MS5IYW'
    '5nb3V0UgdoYW5nb3V0');

@$core.Deprecated('Use hangoutRemovedDescriptor instead')
const HangoutRemoved$json = {
  '1': 'HangoutRemoved',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
  ],
};

/// Descriptor for `HangoutRemoved`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hangoutRemovedDescriptor = $convert.base64Decode(
    'Cg5IYW5nb3V0UmVtb3ZlZBIdCgpoYW5nb3V0X2lkGAEgASgJUgloYW5nb3V0SWQ=');

@$core.Deprecated('Use hangoutPresenceDescriptor instead')
const HangoutPresence$json = {
  '1': 'HangoutPresence',
  '2': [
    {'1': 'hangout_id', '3': 1, '4': 1, '5': 9, '10': 'hangoutId'},
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'inside', '3': 3, '4': 1, '5': 8, '10': 'inside'},
    {'1': 'inside_count', '3': 4, '4': 1, '5': 5, '10': 'insideCount'},
  ],
};

/// Descriptor for `HangoutPresence`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hangoutPresenceDescriptor = $convert.base64Decode(
    'Cg9IYW5nb3V0UHJlc2VuY2USHQoKaGFuZ291dF9pZBgBIAEoCVIJaGFuZ291dElkEjEKBHVzZX'
    'IYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgR1c2VyEhYKBmluc2lkZRgD'
    'IAEoCFIGaW5zaWRlEiEKDGluc2lkZV9jb3VudBgEIAEoBVILaW5zaWRlQ291bnQ=');

@$core.Deprecated('Use hangoutInvitationDescriptor instead')
const HangoutInvitation$json = {
  '1': 'HangoutInvitation',
  '2': [
    {
      '1': 'hangout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.spaces.v1.Hangout',
      '10': 'hangout'
    },
    {
      '1': 'invited_by',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'invitedBy'
    },
  ],
};

/// Descriptor for `HangoutInvitation`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hangoutInvitationDescriptor = $convert.base64Decode(
    'ChFIYW5nb3V0SW52aXRhdGlvbhIzCgdoYW5nb3V0GAEgASgLMhkudG9rdWx5LnNwYWNlcy52MS'
    '5IYW5nb3V0UgdoYW5nb3V0EjwKCmludml0ZWRfYnkYAiABKAsyHS50b2t1bHkuY29tbW9uLnYx'
    'LlVzZXJTdW1tYXJ5UglpbnZpdGVkQnk=');

const $core.Map<$core.String, $core.dynamic> SpaceServiceBase$json = {
  '1': 'SpaceService',
  '2': [
    {
      '1': 'GetSpacesConfig',
      '2': '.tokuly.spaces.v1.GetSpacesConfigRequest',
      '3': '.tokuly.spaces.v1.GetSpacesConfigResponse'
    },
    {
      '1': 'CreateSpace',
      '2': '.tokuly.spaces.v1.CreateSpaceRequest',
      '3': '.tokuly.spaces.v1.CreateSpaceResponse'
    },
    {
      '1': 'UpdateSpace',
      '2': '.tokuly.spaces.v1.UpdateSpaceRequest',
      '3': '.tokuly.spaces.v1.UpdateSpaceResponse'
    },
    {
      '1': 'StartSpace',
      '2': '.tokuly.spaces.v1.StartSpaceRequest',
      '3': '.tokuly.spaces.v1.StartSpaceResponse'
    },
    {
      '1': 'CancelSpace',
      '2': '.tokuly.spaces.v1.CancelSpaceRequest',
      '3': '.tokuly.spaces.v1.CancelSpaceResponse'
    },
    {
      '1': 'EndSpace',
      '2': '.tokuly.spaces.v1.EndSpaceRequest',
      '3': '.tokuly.spaces.v1.EndSpaceResponse'
    },
    {
      '1': 'DeleteSpace',
      '2': '.tokuly.spaces.v1.DeleteSpaceRequest',
      '3': '.tokuly.spaces.v1.DeleteSpaceResponse'
    },
    {
      '1': 'GetSpace',
      '2': '.tokuly.spaces.v1.GetSpaceRequest',
      '3': '.tokuly.spaces.v1.GetSpaceResponse'
    },
    {
      '1': 'JoinSpace',
      '2': '.tokuly.spaces.v1.JoinSpaceRequest',
      '3': '.tokuly.spaces.v1.JoinSpaceResponse'
    },
    {
      '1': 'LeaveSpace',
      '2': '.tokuly.spaces.v1.LeaveSpaceRequest',
      '3': '.tokuly.spaces.v1.LeaveSpaceResponse'
    },
    {
      '1': 'ListParticipants',
      '2': '.tokuly.spaces.v1.ListParticipantsRequest',
      '3': '.tokuly.spaces.v1.ListParticipantsResponse'
    },
    {
      '1': 'SetHandRaised',
      '2': '.tokuly.spaces.v1.SetHandRaisedRequest',
      '3': '.tokuly.spaces.v1.SetHandRaisedResponse'
    },
    {
      '1': 'InviteToStage',
      '2': '.tokuly.spaces.v1.InviteToStageRequest',
      '3': '.tokuly.spaces.v1.InviteToStageResponse'
    },
    {
      '1': 'RespondToStageInvite',
      '2': '.tokuly.spaces.v1.RespondToStageInviteRequest',
      '3': '.tokuly.spaces.v1.RespondToStageInviteResponse'
    },
    {
      '1': 'MoveToAudience',
      '2': '.tokuly.spaces.v1.MoveToAudienceRequest',
      '3': '.tokuly.spaces.v1.MoveToAudienceResponse'
    },
    {
      '1': 'SetCohost',
      '2': '.tokuly.spaces.v1.SetCohostRequest',
      '3': '.tokuly.spaces.v1.SetCohostResponse'
    },
    {
      '1': 'TransferHost',
      '2': '.tokuly.spaces.v1.TransferHostRequest',
      '3': '.tokuly.spaces.v1.TransferHostResponse'
    },
    {
      '1': 'MuteSpeaker',
      '2': '.tokuly.spaces.v1.MuteSpeakerRequest',
      '3': '.tokuly.spaces.v1.MuteSpeakerResponse'
    },
    {
      '1': 'RemoveParticipant',
      '2': '.tokuly.spaces.v1.RemoveParticipantRequest',
      '3': '.tokuly.spaces.v1.RemoveParticipantResponse'
    },
    {
      '1': 'UnbanUser',
      '2': '.tokuly.spaces.v1.UnbanUserRequest',
      '3': '.tokuly.spaces.v1.UnbanUserResponse'
    },
    {
      '1': 'ListBans',
      '2': '.tokuly.spaces.v1.ListBansRequest',
      '3': '.tokuly.spaces.v1.ListBansResponse'
    },
    {
      '1': 'SendReaction',
      '2': '.tokuly.spaces.v1.SendReactionRequest',
      '3': '.tokuly.spaces.v1.SendReactionResponse'
    },
    {
      '1': 'SetPin',
      '2': '.tokuly.spaces.v1.SetPinRequest',
      '3': '.tokuly.spaces.v1.SetPinResponse'
    },
    {
      '1': 'InviteToSpace',
      '2': '.tokuly.spaces.v1.InviteToSpaceRequest',
      '3': '.tokuly.spaces.v1.InviteToSpaceResponse'
    },
    {
      '1': 'RevokeSpaceInvite',
      '2': '.tokuly.spaces.v1.RevokeSpaceInviteRequest',
      '3': '.tokuly.spaces.v1.RevokeSpaceInviteResponse'
    },
    {
      '1': 'ListSpaceInvites',
      '2': '.tokuly.spaces.v1.ListSpaceInvitesRequest',
      '3': '.tokuly.spaces.v1.ListSpaceInvitesResponse'
    },
    {
      '1': 'SetReminder',
      '2': '.tokuly.spaces.v1.SetReminderRequest',
      '3': '.tokuly.spaces.v1.SetReminderResponse'
    },
    {
      '1': 'ListLiveSpaces',
      '2': '.tokuly.spaces.v1.ListLiveSpacesRequest',
      '3': '.tokuly.spaces.v1.ListLiveSpacesResponse'
    },
    {
      '1': 'ListUpcomingSpaces',
      '2': '.tokuly.spaces.v1.ListUpcomingSpacesRequest',
      '3': '.tokuly.spaces.v1.ListUpcomingSpacesResponse'
    },
    {
      '1': 'ListMySpaces',
      '2': '.tokuly.spaces.v1.ListMySpacesRequest',
      '3': '.tokuly.spaces.v1.ListMySpacesResponse'
    },
    {
      '1': 'ListPopularTags',
      '2': '.tokuly.spaces.v1.ListPopularTagsRequest',
      '3': '.tokuly.spaces.v1.ListPopularTagsResponse'
    },
    {
      '1': 'ListFriendsInRooms',
      '2': '.tokuly.spaces.v1.ListFriendsInRoomsRequest',
      '3': '.tokuly.spaces.v1.ListFriendsInRoomsResponse'
    },
  ],
};

@$core.Deprecated('Use spaceServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    SpaceServiceBase$messageJson = {
  '.tokuly.spaces.v1.GetSpacesConfigRequest': GetSpacesConfigRequest$json,
  '.tokuly.spaces.v1.GetSpacesConfigResponse': GetSpacesConfigResponse$json,
  '.tokuly.spaces.v1.SpacesConfig': SpacesConfig$json,
  '.tokuly.spaces.v1.CreateSpaceRequest': CreateSpaceRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.spaces.v1.CreateSpaceResponse': CreateSpaceResponse$json,
  '.tokuly.spaces.v1.Space': Space$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.spaces.v1.SpacePin': SpacePin$json,
  '.tokuly.spaces.v1.SpaceParticipant': SpaceParticipant$json,
  '.tokuly.spaces.v1.SpaceViewer': SpaceViewer$json,
  '.tokuly.spaces.v1.AudioCredentials': AudioCredentials$json,
  '.tokuly.spaces.v1.UpdateSpaceRequest': UpdateSpaceRequest$json,
  '.tokuly.spaces.v1.UpdateSpaceResponse': UpdateSpaceResponse$json,
  '.tokuly.spaces.v1.StartSpaceRequest': StartSpaceRequest$json,
  '.tokuly.spaces.v1.StartSpaceResponse': StartSpaceResponse$json,
  '.tokuly.spaces.v1.CancelSpaceRequest': CancelSpaceRequest$json,
  '.tokuly.spaces.v1.CancelSpaceResponse': CancelSpaceResponse$json,
  '.tokuly.spaces.v1.EndSpaceRequest': EndSpaceRequest$json,
  '.tokuly.spaces.v1.EndSpaceResponse': EndSpaceResponse$json,
  '.tokuly.spaces.v1.DeleteSpaceRequest': DeleteSpaceRequest$json,
  '.tokuly.spaces.v1.DeleteSpaceResponse': DeleteSpaceResponse$json,
  '.tokuly.spaces.v1.GetSpaceRequest': GetSpaceRequest$json,
  '.tokuly.spaces.v1.GetSpaceResponse': GetSpaceResponse$json,
  '.tokuly.spaces.v1.JoinSpaceRequest': JoinSpaceRequest$json,
  '.tokuly.spaces.v1.JoinSpaceResponse': JoinSpaceResponse$json,
  '.tokuly.spaces.v1.LeaveSpaceRequest': LeaveSpaceRequest$json,
  '.tokuly.spaces.v1.LeaveSpaceResponse': LeaveSpaceResponse$json,
  '.tokuly.spaces.v1.ListParticipantsRequest': ListParticipantsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.spaces.v1.ListParticipantsResponse': ListParticipantsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.spaces.v1.SetHandRaisedRequest': SetHandRaisedRequest$json,
  '.tokuly.spaces.v1.SetHandRaisedResponse': SetHandRaisedResponse$json,
  '.tokuly.spaces.v1.InviteToStageRequest': InviteToStageRequest$json,
  '.tokuly.spaces.v1.InviteToStageResponse': InviteToStageResponse$json,
  '.tokuly.spaces.v1.RespondToStageInviteRequest':
      RespondToStageInviteRequest$json,
  '.tokuly.spaces.v1.RespondToStageInviteResponse':
      RespondToStageInviteResponse$json,
  '.tokuly.spaces.v1.MoveToAudienceRequest': MoveToAudienceRequest$json,
  '.tokuly.spaces.v1.MoveToAudienceResponse': MoveToAudienceResponse$json,
  '.tokuly.spaces.v1.SetCohostRequest': SetCohostRequest$json,
  '.tokuly.spaces.v1.SetCohostResponse': SetCohostResponse$json,
  '.tokuly.spaces.v1.TransferHostRequest': TransferHostRequest$json,
  '.tokuly.spaces.v1.TransferHostResponse': TransferHostResponse$json,
  '.tokuly.spaces.v1.MuteSpeakerRequest': MuteSpeakerRequest$json,
  '.tokuly.spaces.v1.MuteSpeakerResponse': MuteSpeakerResponse$json,
  '.tokuly.spaces.v1.RemoveParticipantRequest': RemoveParticipantRequest$json,
  '.tokuly.spaces.v1.RemoveParticipantResponse': RemoveParticipantResponse$json,
  '.tokuly.spaces.v1.UnbanUserRequest': UnbanUserRequest$json,
  '.tokuly.spaces.v1.UnbanUserResponse': UnbanUserResponse$json,
  '.tokuly.spaces.v1.ListBansRequest': ListBansRequest$json,
  '.tokuly.spaces.v1.ListBansResponse': ListBansResponse$json,
  '.tokuly.spaces.v1.SpaceBan': SpaceBan$json,
  '.tokuly.spaces.v1.SendReactionRequest': SendReactionRequest$json,
  '.tokuly.spaces.v1.SendReactionResponse': SendReactionResponse$json,
  '.tokuly.spaces.v1.SetPinRequest': SetPinRequest$json,
  '.tokuly.spaces.v1.SetPinResponse': SetPinResponse$json,
  '.tokuly.spaces.v1.InviteToSpaceRequest': InviteToSpaceRequest$json,
  '.tokuly.spaces.v1.InviteToSpaceResponse': InviteToSpaceResponse$json,
  '.tokuly.spaces.v1.RevokeSpaceInviteRequest': RevokeSpaceInviteRequest$json,
  '.tokuly.spaces.v1.RevokeSpaceInviteResponse': RevokeSpaceInviteResponse$json,
  '.tokuly.spaces.v1.ListSpaceInvitesRequest': ListSpaceInvitesRequest$json,
  '.tokuly.spaces.v1.ListSpaceInvitesResponse': ListSpaceInvitesResponse$json,
  '.tokuly.spaces.v1.SpaceInvite': SpaceInvite$json,
  '.tokuly.spaces.v1.SetReminderRequest': SetReminderRequest$json,
  '.tokuly.spaces.v1.SetReminderResponse': SetReminderResponse$json,
  '.tokuly.spaces.v1.ListLiveSpacesRequest': ListLiveSpacesRequest$json,
  '.tokuly.spaces.v1.ListLiveSpacesResponse': ListLiveSpacesResponse$json,
  '.tokuly.spaces.v1.ListUpcomingSpacesRequest': ListUpcomingSpacesRequest$json,
  '.tokuly.spaces.v1.ListUpcomingSpacesResponse':
      ListUpcomingSpacesResponse$json,
  '.tokuly.spaces.v1.ListMySpacesRequest': ListMySpacesRequest$json,
  '.tokuly.spaces.v1.ListMySpacesResponse': ListMySpacesResponse$json,
  '.tokuly.spaces.v1.ListPopularTagsRequest': ListPopularTagsRequest$json,
  '.tokuly.spaces.v1.ListPopularTagsResponse': ListPopularTagsResponse$json,
  '.tokuly.spaces.v1.PopularTag': PopularTag$json,
  '.tokuly.spaces.v1.ListFriendsInRoomsRequest': ListFriendsInRoomsRequest$json,
  '.tokuly.spaces.v1.ListFriendsInRoomsResponse':
      ListFriendsInRoomsResponse$json,
  '.tokuly.spaces.v1.FriendInRoom': FriendInRoom$json,
};

/// Descriptor for `SpaceService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List spaceServiceDescriptor = $convert.base64Decode(
    'CgxTcGFjZVNlcnZpY2USZgoPR2V0U3BhY2VzQ29uZmlnEigudG9rdWx5LnNwYWNlcy52MS5HZX'
    'RTcGFjZXNDb25maWdSZXF1ZXN0GikudG9rdWx5LnNwYWNlcy52MS5HZXRTcGFjZXNDb25maWdS'
    'ZXNwb25zZRJaCgtDcmVhdGVTcGFjZRIkLnRva3VseS5zcGFjZXMudjEuQ3JlYXRlU3BhY2VSZX'
    'F1ZXN0GiUudG9rdWx5LnNwYWNlcy52MS5DcmVhdGVTcGFjZVJlc3BvbnNlEloKC1VwZGF0ZVNw'
    'YWNlEiQudG9rdWx5LnNwYWNlcy52MS5VcGRhdGVTcGFjZVJlcXVlc3QaJS50b2t1bHkuc3BhY2'
    'VzLnYxLlVwZGF0ZVNwYWNlUmVzcG9uc2USVwoKU3RhcnRTcGFjZRIjLnRva3VseS5zcGFjZXMu'
    'djEuU3RhcnRTcGFjZVJlcXVlc3QaJC50b2t1bHkuc3BhY2VzLnYxLlN0YXJ0U3BhY2VSZXNwb2'
    '5zZRJaCgtDYW5jZWxTcGFjZRIkLnRva3VseS5zcGFjZXMudjEuQ2FuY2VsU3BhY2VSZXF1ZXN0'
    'GiUudG9rdWx5LnNwYWNlcy52MS5DYW5jZWxTcGFjZVJlc3BvbnNlElEKCEVuZFNwYWNlEiEudG'
    '9rdWx5LnNwYWNlcy52MS5FbmRTcGFjZVJlcXVlc3QaIi50b2t1bHkuc3BhY2VzLnYxLkVuZFNw'
    'YWNlUmVzcG9uc2USWgoLRGVsZXRlU3BhY2USJC50b2t1bHkuc3BhY2VzLnYxLkRlbGV0ZVNwYW'
    'NlUmVxdWVzdBolLnRva3VseS5zcGFjZXMudjEuRGVsZXRlU3BhY2VSZXNwb25zZRJRCghHZXRT'
    'cGFjZRIhLnRva3VseS5zcGFjZXMudjEuR2V0U3BhY2VSZXF1ZXN0GiIudG9rdWx5LnNwYWNlcy'
    '52MS5HZXRTcGFjZVJlc3BvbnNlElQKCUpvaW5TcGFjZRIiLnRva3VseS5zcGFjZXMudjEuSm9p'
    'blNwYWNlUmVxdWVzdBojLnRva3VseS5zcGFjZXMudjEuSm9pblNwYWNlUmVzcG9uc2USVwoKTG'
    'VhdmVTcGFjZRIjLnRva3VseS5zcGFjZXMudjEuTGVhdmVTcGFjZVJlcXVlc3QaJC50b2t1bHku'
    'c3BhY2VzLnYxLkxlYXZlU3BhY2VSZXNwb25zZRJpChBMaXN0UGFydGljaXBhbnRzEikudG9rdW'
    'x5LnNwYWNlcy52MS5MaXN0UGFydGljaXBhbnRzUmVxdWVzdBoqLnRva3VseS5zcGFjZXMudjEu'
    'TGlzdFBhcnRpY2lwYW50c1Jlc3BvbnNlEmAKDVNldEhhbmRSYWlzZWQSJi50b2t1bHkuc3BhY2'
    'VzLnYxLlNldEhhbmRSYWlzZWRSZXF1ZXN0GicudG9rdWx5LnNwYWNlcy52MS5TZXRIYW5kUmFp'
    'c2VkUmVzcG9uc2USYAoNSW52aXRlVG9TdGFnZRImLnRva3VseS5zcGFjZXMudjEuSW52aXRlVG'
    '9TdGFnZVJlcXVlc3QaJy50b2t1bHkuc3BhY2VzLnYxLkludml0ZVRvU3RhZ2VSZXNwb25zZRJ1'
    'ChRSZXNwb25kVG9TdGFnZUludml0ZRItLnRva3VseS5zcGFjZXMudjEuUmVzcG9uZFRvU3RhZ2'
    'VJbnZpdGVSZXF1ZXN0Gi4udG9rdWx5LnNwYWNlcy52MS5SZXNwb25kVG9TdGFnZUludml0ZVJl'
    'c3BvbnNlEmMKDk1vdmVUb0F1ZGllbmNlEicudG9rdWx5LnNwYWNlcy52MS5Nb3ZlVG9BdWRpZW'
    '5jZVJlcXVlc3QaKC50b2t1bHkuc3BhY2VzLnYxLk1vdmVUb0F1ZGllbmNlUmVzcG9uc2USVAoJ'
    'U2V0Q29ob3N0EiIudG9rdWx5LnNwYWNlcy52MS5TZXRDb2hvc3RSZXF1ZXN0GiMudG9rdWx5Ln'
    'NwYWNlcy52MS5TZXRDb2hvc3RSZXNwb25zZRJdCgxUcmFuc2Zlckhvc3QSJS50b2t1bHkuc3Bh'
    'Y2VzLnYxLlRyYW5zZmVySG9zdFJlcXVlc3QaJi50b2t1bHkuc3BhY2VzLnYxLlRyYW5zZmVySG'
    '9zdFJlc3BvbnNlEloKC011dGVTcGVha2VyEiQudG9rdWx5LnNwYWNlcy52MS5NdXRlU3BlYWtl'
    'clJlcXVlc3QaJS50b2t1bHkuc3BhY2VzLnYxLk11dGVTcGVha2VyUmVzcG9uc2USbAoRUmVtb3'
    'ZlUGFydGljaXBhbnQSKi50b2t1bHkuc3BhY2VzLnYxLlJlbW92ZVBhcnRpY2lwYW50UmVxdWVz'
    'dBorLnRva3VseS5zcGFjZXMudjEuUmVtb3ZlUGFydGljaXBhbnRSZXNwb25zZRJUCglVbmJhbl'
    'VzZXISIi50b2t1bHkuc3BhY2VzLnYxLlVuYmFuVXNlclJlcXVlc3QaIy50b2t1bHkuc3BhY2Vz'
    'LnYxLlVuYmFuVXNlclJlc3BvbnNlElEKCExpc3RCYW5zEiEudG9rdWx5LnNwYWNlcy52MS5MaX'
    'N0QmFuc1JlcXVlc3QaIi50b2t1bHkuc3BhY2VzLnYxLkxpc3RCYW5zUmVzcG9uc2USXQoMU2Vu'
    'ZFJlYWN0aW9uEiUudG9rdWx5LnNwYWNlcy52MS5TZW5kUmVhY3Rpb25SZXF1ZXN0GiYudG9rdW'
    'x5LnNwYWNlcy52MS5TZW5kUmVhY3Rpb25SZXNwb25zZRJLCgZTZXRQaW4SHy50b2t1bHkuc3Bh'
    'Y2VzLnYxLlNldFBpblJlcXVlc3QaIC50b2t1bHkuc3BhY2VzLnYxLlNldFBpblJlc3BvbnNlEm'
    'AKDUludml0ZVRvU3BhY2USJi50b2t1bHkuc3BhY2VzLnYxLkludml0ZVRvU3BhY2VSZXF1ZXN0'
    'GicudG9rdWx5LnNwYWNlcy52MS5JbnZpdGVUb1NwYWNlUmVzcG9uc2USbAoRUmV2b2tlU3BhY2'
    'VJbnZpdGUSKi50b2t1bHkuc3BhY2VzLnYxLlJldm9rZVNwYWNlSW52aXRlUmVxdWVzdBorLnRv'
    'a3VseS5zcGFjZXMudjEuUmV2b2tlU3BhY2VJbnZpdGVSZXNwb25zZRJpChBMaXN0U3BhY2VJbn'
    'ZpdGVzEikudG9rdWx5LnNwYWNlcy52MS5MaXN0U3BhY2VJbnZpdGVzUmVxdWVzdBoqLnRva3Vs'
    'eS5zcGFjZXMudjEuTGlzdFNwYWNlSW52aXRlc1Jlc3BvbnNlEloKC1NldFJlbWluZGVyEiQudG'
    '9rdWx5LnNwYWNlcy52MS5TZXRSZW1pbmRlclJlcXVlc3QaJS50b2t1bHkuc3BhY2VzLnYxLlNl'
    'dFJlbWluZGVyUmVzcG9uc2USYwoOTGlzdExpdmVTcGFjZXMSJy50b2t1bHkuc3BhY2VzLnYxLk'
    'xpc3RMaXZlU3BhY2VzUmVxdWVzdBooLnRva3VseS5zcGFjZXMudjEuTGlzdExpdmVTcGFjZXNS'
    'ZXNwb25zZRJvChJMaXN0VXBjb21pbmdTcGFjZXMSKy50b2t1bHkuc3BhY2VzLnYxLkxpc3RVcG'
    'NvbWluZ1NwYWNlc1JlcXVlc3QaLC50b2t1bHkuc3BhY2VzLnYxLkxpc3RVcGNvbWluZ1NwYWNl'
    'c1Jlc3BvbnNlEl0KDExpc3RNeVNwYWNlcxIlLnRva3VseS5zcGFjZXMudjEuTGlzdE15U3BhY2'
    'VzUmVxdWVzdBomLnRva3VseS5zcGFjZXMudjEuTGlzdE15U3BhY2VzUmVzcG9uc2USZgoPTGlz'
    'dFBvcHVsYXJUYWdzEigudG9rdWx5LnNwYWNlcy52MS5MaXN0UG9wdWxhclRhZ3NSZXF1ZXN0Gi'
    'kudG9rdWx5LnNwYWNlcy52MS5MaXN0UG9wdWxhclRhZ3NSZXNwb25zZRJvChJMaXN0RnJpZW5k'
    'c0luUm9vbXMSKy50b2t1bHkuc3BhY2VzLnYxLkxpc3RGcmllbmRzSW5Sb29tc1JlcXVlc3QaLC'
    '50b2t1bHkuc3BhY2VzLnYxLkxpc3RGcmllbmRzSW5Sb29tc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> HangoutServiceBase$json = {
  '1': 'HangoutService',
  '2': [
    {
      '1': 'CreateHangout',
      '2': '.tokuly.spaces.v1.CreateHangoutRequest',
      '3': '.tokuly.spaces.v1.CreateHangoutResponse'
    },
    {
      '1': 'UpdateHangout',
      '2': '.tokuly.spaces.v1.UpdateHangoutRequest',
      '3': '.tokuly.spaces.v1.UpdateHangoutResponse'
    },
    {
      '1': 'DeleteHangout',
      '2': '.tokuly.spaces.v1.DeleteHangoutRequest',
      '3': '.tokuly.spaces.v1.DeleteHangoutResponse'
    },
    {
      '1': 'GetHangout',
      '2': '.tokuly.spaces.v1.GetHangoutRequest',
      '3': '.tokuly.spaces.v1.GetHangoutResponse'
    },
    {
      '1': 'ListHangouts',
      '2': '.tokuly.spaces.v1.ListHangoutsRequest',
      '3': '.tokuly.spaces.v1.ListHangoutsResponse'
    },
    {
      '1': 'InviteToHangout',
      '2': '.tokuly.spaces.v1.InviteToHangoutRequest',
      '3': '.tokuly.spaces.v1.InviteToHangoutResponse'
    },
    {
      '1': 'RespondToHangoutInvite',
      '2': '.tokuly.spaces.v1.RespondToHangoutInviteRequest',
      '3': '.tokuly.spaces.v1.RespondToHangoutInviteResponse'
    },
    {
      '1': 'RemoveHangoutMember',
      '2': '.tokuly.spaces.v1.RemoveHangoutMemberRequest',
      '3': '.tokuly.spaces.v1.RemoveHangoutMemberResponse'
    },
    {
      '1': 'QuitHangout',
      '2': '.tokuly.spaces.v1.QuitHangoutRequest',
      '3': '.tokuly.spaces.v1.QuitHangoutResponse'
    },
    {
      '1': 'TransferHangout',
      '2': '.tokuly.spaces.v1.TransferHangoutRequest',
      '3': '.tokuly.spaces.v1.TransferHangoutResponse'
    },
    {
      '1': 'SetHangoutMuted',
      '2': '.tokuly.spaces.v1.SetHangoutMutedRequest',
      '3': '.tokuly.spaces.v1.SetHangoutMutedResponse'
    },
    {
      '1': 'JoinHangout',
      '2': '.tokuly.spaces.v1.JoinHangoutRequest',
      '3': '.tokuly.spaces.v1.JoinHangoutResponse'
    },
    {
      '1': 'LeaveHangout',
      '2': '.tokuly.spaces.v1.LeaveHangoutRequest',
      '3': '.tokuly.spaces.v1.LeaveHangoutResponse'
    },
  ],
};

@$core.Deprecated('Use hangoutServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    HangoutServiceBase$messageJson = {
  '.tokuly.spaces.v1.CreateHangoutRequest': CreateHangoutRequest$json,
  '.tokuly.spaces.v1.CreateHangoutResponse': CreateHangoutResponse$json,
  '.tokuly.spaces.v1.Hangout': Hangout$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.spaces.v1.HangoutMember': HangoutMember$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.spaces.v1.HangoutViewer': HangoutViewer$json,
  '.tokuly.spaces.v1.UpdateHangoutRequest': UpdateHangoutRequest$json,
  '.tokuly.spaces.v1.UpdateHangoutResponse': UpdateHangoutResponse$json,
  '.tokuly.spaces.v1.DeleteHangoutRequest': DeleteHangoutRequest$json,
  '.tokuly.spaces.v1.DeleteHangoutResponse': DeleteHangoutResponse$json,
  '.tokuly.spaces.v1.GetHangoutRequest': GetHangoutRequest$json,
  '.tokuly.spaces.v1.GetHangoutResponse': GetHangoutResponse$json,
  '.tokuly.spaces.v1.ListHangoutsRequest': ListHangoutsRequest$json,
  '.tokuly.spaces.v1.ListHangoutsResponse': ListHangoutsResponse$json,
  '.tokuly.spaces.v1.InviteToHangoutRequest': InviteToHangoutRequest$json,
  '.tokuly.spaces.v1.InviteToHangoutResponse': InviteToHangoutResponse$json,
  '.tokuly.spaces.v1.RespondToHangoutInviteRequest':
      RespondToHangoutInviteRequest$json,
  '.tokuly.spaces.v1.RespondToHangoutInviteResponse':
      RespondToHangoutInviteResponse$json,
  '.tokuly.spaces.v1.RemoveHangoutMemberRequest':
      RemoveHangoutMemberRequest$json,
  '.tokuly.spaces.v1.RemoveHangoutMemberResponse':
      RemoveHangoutMemberResponse$json,
  '.tokuly.spaces.v1.QuitHangoutRequest': QuitHangoutRequest$json,
  '.tokuly.spaces.v1.QuitHangoutResponse': QuitHangoutResponse$json,
  '.tokuly.spaces.v1.TransferHangoutRequest': TransferHangoutRequest$json,
  '.tokuly.spaces.v1.TransferHangoutResponse': TransferHangoutResponse$json,
  '.tokuly.spaces.v1.SetHangoutMutedRequest': SetHangoutMutedRequest$json,
  '.tokuly.spaces.v1.SetHangoutMutedResponse': SetHangoutMutedResponse$json,
  '.tokuly.spaces.v1.JoinHangoutRequest': JoinHangoutRequest$json,
  '.tokuly.spaces.v1.JoinHangoutResponse': JoinHangoutResponse$json,
  '.tokuly.spaces.v1.AudioCredentials': AudioCredentials$json,
  '.tokuly.spaces.v1.LeaveHangoutRequest': LeaveHangoutRequest$json,
  '.tokuly.spaces.v1.LeaveHangoutResponse': LeaveHangoutResponse$json,
};

/// Descriptor for `HangoutService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List hangoutServiceDescriptor = $convert.base64Decode(
    'Cg5IYW5nb3V0U2VydmljZRJgCg1DcmVhdGVIYW5nb3V0EiYudG9rdWx5LnNwYWNlcy52MS5Dcm'
    'VhdGVIYW5nb3V0UmVxdWVzdBonLnRva3VseS5zcGFjZXMudjEuQ3JlYXRlSGFuZ291dFJlc3Bv'
    'bnNlEmAKDVVwZGF0ZUhhbmdvdXQSJi50b2t1bHkuc3BhY2VzLnYxLlVwZGF0ZUhhbmdvdXRSZX'
    'F1ZXN0GicudG9rdWx5LnNwYWNlcy52MS5VcGRhdGVIYW5nb3V0UmVzcG9uc2USYAoNRGVsZXRl'
    'SGFuZ291dBImLnRva3VseS5zcGFjZXMudjEuRGVsZXRlSGFuZ291dFJlcXVlc3QaJy50b2t1bH'
    'kuc3BhY2VzLnYxLkRlbGV0ZUhhbmdvdXRSZXNwb25zZRJXCgpHZXRIYW5nb3V0EiMudG9rdWx5'
    'LnNwYWNlcy52MS5HZXRIYW5nb3V0UmVxdWVzdBokLnRva3VseS5zcGFjZXMudjEuR2V0SGFuZ2'
    '91dFJlc3BvbnNlEl0KDExpc3RIYW5nb3V0cxIlLnRva3VseS5zcGFjZXMudjEuTGlzdEhhbmdv'
    'dXRzUmVxdWVzdBomLnRva3VseS5zcGFjZXMudjEuTGlzdEhhbmdvdXRzUmVzcG9uc2USZgoPSW'
    '52aXRlVG9IYW5nb3V0EigudG9rdWx5LnNwYWNlcy52MS5JbnZpdGVUb0hhbmdvdXRSZXF1ZXN0'
    'GikudG9rdWx5LnNwYWNlcy52MS5JbnZpdGVUb0hhbmdvdXRSZXNwb25zZRJ7ChZSZXNwb25kVG'
    '9IYW5nb3V0SW52aXRlEi8udG9rdWx5LnNwYWNlcy52MS5SZXNwb25kVG9IYW5nb3V0SW52aXRl'
    'UmVxdWVzdBowLnRva3VseS5zcGFjZXMudjEuUmVzcG9uZFRvSGFuZ291dEludml0ZVJlc3Bvbn'
    'NlEnIKE1JlbW92ZUhhbmdvdXRNZW1iZXISLC50b2t1bHkuc3BhY2VzLnYxLlJlbW92ZUhhbmdv'
    'dXRNZW1iZXJSZXF1ZXN0Gi0udG9rdWx5LnNwYWNlcy52MS5SZW1vdmVIYW5nb3V0TWVtYmVyUm'
    'VzcG9uc2USWgoLUXVpdEhhbmdvdXQSJC50b2t1bHkuc3BhY2VzLnYxLlF1aXRIYW5nb3V0UmVx'
    'dWVzdBolLnRva3VseS5zcGFjZXMudjEuUXVpdEhhbmdvdXRSZXNwb25zZRJmCg9UcmFuc2Zlck'
    'hhbmdvdXQSKC50b2t1bHkuc3BhY2VzLnYxLlRyYW5zZmVySGFuZ291dFJlcXVlc3QaKS50b2t1'
    'bHkuc3BhY2VzLnYxLlRyYW5zZmVySGFuZ291dFJlc3BvbnNlEmYKD1NldEhhbmdvdXRNdXRlZB'
    'IoLnRva3VseS5zcGFjZXMudjEuU2V0SGFuZ291dE11dGVkUmVxdWVzdBopLnRva3VseS5zcGFj'
    'ZXMudjEuU2V0SGFuZ291dE11dGVkUmVzcG9uc2USWgoLSm9pbkhhbmdvdXQSJC50b2t1bHkuc3'
    'BhY2VzLnYxLkpvaW5IYW5nb3V0UmVxdWVzdBolLnRva3VseS5zcGFjZXMudjEuSm9pbkhhbmdv'
    'dXRSZXNwb25zZRJdCgxMZWF2ZUhhbmdvdXQSJS50b2t1bHkuc3BhY2VzLnYxLkxlYXZlSGFuZ2'
    '91dFJlcXVlc3QaJi50b2t1bHkuc3BhY2VzLnYxLkxlYXZlSGFuZ291dFJlc3BvbnNl');
