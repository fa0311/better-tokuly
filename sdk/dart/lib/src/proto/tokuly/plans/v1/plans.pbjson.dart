// This is a generated file - do not edit.
//
// Generated from tokuly/plans/v1/plans.proto.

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

@$core.Deprecated('Use freeWindowDescriptor instead')
const FreeWindow$json = {
  '1': 'FreeWindow',
  '2': [
    {'1': 'FREE_WINDOW_UNSPECIFIED', '2': 0},
    {'1': 'FREE_WINDOW_NOW', '2': 1},
    {'1': 'FREE_WINDOW_TODAY', '2': 2},
    {'1': 'FREE_WINDOW_TONIGHT', '2': 3},
    {'1': 'FREE_WINDOW_WEEKEND', '2': 4},
    {'1': 'FREE_WINDOW_CUSTOM', '2': 5},
  ],
};

/// Descriptor for `FreeWindow`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List freeWindowDescriptor = $convert.base64Decode(
    'CgpGcmVlV2luZG93EhsKF0ZSRUVfV0lORE9XX1VOU1BFQ0lGSUVEEAASEwoPRlJFRV9XSU5ET1'
    'dfTk9XEAESFQoRRlJFRV9XSU5ET1dfVE9EQVkQAhIXChNGUkVFX1dJTkRPV19UT05JR0hUEAMS'
    'FwoTRlJFRV9XSU5ET1dfV0VFS0VORBAEEhYKEkZSRUVfV0lORE9XX0NVU1RPTRAF');

@$core.Deprecated('Use freeAudienceDescriptor instead')
const FreeAudience$json = {
  '1': 'FreeAudience',
  '2': [
    {'1': 'FREE_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'FREE_AUDIENCE_FRIENDS', '2': 1},
    {'1': 'FREE_AUDIENCE_BEST_FRIENDS', '2': 2},
    {'1': 'FREE_AUDIENCE_CHOSEN', '2': 3},
  ],
};

/// Descriptor for `FreeAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List freeAudienceDescriptor = $convert.base64Decode(
    'CgxGcmVlQXVkaWVuY2USHQoZRlJFRV9BVURJRU5DRV9VTlNQRUNJRklFRBAAEhkKFUZSRUVfQV'
    'VESUVOQ0VfRlJJRU5EUxABEh4KGkZSRUVfQVVESUVOQ0VfQkVTVF9GUklFTkRTEAISGAoURlJF'
    'RV9BVURJRU5DRV9DSE9TRU4QAw==');

@$core.Deprecated('Use planStatusDescriptor instead')
const PlanStatus$json = {
  '1': 'PlanStatus',
  '2': [
    {'1': 'PLAN_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'PLAN_STATUS_ACTIVE', '2': 1},
    {'1': 'PLAN_STATUS_CANCELLED', '2': 2},
  ],
};

/// Descriptor for `PlanStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List planStatusDescriptor = $convert.base64Decode(
    'CgpQbGFuU3RhdHVzEhsKF1BMQU5fU1RBVFVTX1VOU1BFQ0lGSUVEEAASFgoSUExBTl9TVEFUVV'
    'NfQUNUSVZFEAESGQoVUExBTl9TVEFUVVNfQ0FOQ0VMTEVEEAI=');

@$core.Deprecated('Use planRoleDescriptor instead')
const PlanRole$json = {
  '1': 'PlanRole',
  '2': [
    {'1': 'PLAN_ROLE_UNSPECIFIED', '2': 0},
    {'1': 'PLAN_ROLE_HOST', '2': 1},
    {'1': 'PLAN_ROLE_CO_HOST', '2': 2},
    {'1': 'PLAN_ROLE_GUEST', '2': 3},
  ],
};

/// Descriptor for `PlanRole`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List planRoleDescriptor = $convert.base64Decode(
    'CghQbGFuUm9sZRIZChVQTEFOX1JPTEVfVU5TUEVDSUZJRUQQABISCg5QTEFOX1JPTEVfSE9TVB'
    'ABEhUKEVBMQU5fUk9MRV9DT19IT1NUEAISEwoPUExBTl9ST0xFX0dVRVNUEAM=');

@$core.Deprecated('Use rsvpDescriptor instead')
const Rsvp$json = {
  '1': 'Rsvp',
  '2': [
    {'1': 'RSVP_UNSPECIFIED', '2': 0},
    {'1': 'RSVP_INVITED', '2': 1},
    {'1': 'RSVP_GOING', '2': 2},
    {'1': 'RSVP_MAYBE', '2': 3},
    {'1': 'RSVP_DECLINED', '2': 4},
    {'1': 'RSVP_WAITLISTED', '2': 5},
  ],
};

/// Descriptor for `Rsvp`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List rsvpDescriptor = $convert.base64Decode(
    'CgRSc3ZwEhQKEFJTVlBfVU5TUEVDSUZJRUQQABIQCgxSU1ZQX0lOVklURUQQARIOCgpSU1ZQX0'
    'dPSU5HEAISDgoKUlNWUF9NQVlCRRADEhEKDVJTVlBfREVDTElORUQQBBITCg9SU1ZQX1dBSVRM'
    'SVNURUQQBQ==');

@$core.Deprecated('Use planListFilterDescriptor instead')
const PlanListFilter$json = {
  '1': 'PlanListFilter',
  '2': [
    {'1': 'PLAN_LIST_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'PLAN_LIST_FILTER_UPCOMING', '2': 1},
    {'1': 'PLAN_LIST_FILTER_INVITED', '2': 2},
    {'1': 'PLAN_LIST_FILTER_PAST', '2': 3},
  ],
};

/// Descriptor for `PlanListFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List planListFilterDescriptor = $convert.base64Decode(
    'Cg5QbGFuTGlzdEZpbHRlchIgChxQTEFOX0xJU1RfRklMVEVSX1VOU1BFQ0lGSUVEEAASHQoZUE'
    'xBTl9MSVNUX0ZJTFRFUl9VUENPTUlORxABEhwKGFBMQU5fTElTVF9GSUxURVJfSU5WSVRFRBAC'
    'EhkKFVBMQU5fTElTVF9GSUxURVJfUEFTVBAD');

@$core.Deprecated('Use checklistKindDescriptor instead')
const ChecklistKind$json = {
  '1': 'ChecklistKind',
  '2': [
    {'1': 'CHECKLIST_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CHECKLIST_KIND_BRING', '2': 1},
    {'1': 'CHECKLIST_KIND_TODO', '2': 2},
  ],
};

/// Descriptor for `ChecklistKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List checklistKindDescriptor = $convert.base64Decode(
    'Cg1DaGVja2xpc3RLaW5kEh4KGkNIRUNLTElTVF9LSU5EX1VOU1BFQ0lGSUVEEAASGAoUQ0hFQ0'
    'tMSVNUX0tJTkRfQlJJTkcQARIXChNDSEVDS0xJU1RfS0lORF9UT0RPEAI=');

@$core.Deprecated('Use splitMethodDescriptor instead')
const SplitMethod$json = {
  '1': 'SplitMethod',
  '2': [
    {'1': 'SPLIT_METHOD_UNSPECIFIED', '2': 0},
    {'1': 'SPLIT_METHOD_EQUAL', '2': 1},
    {'1': 'SPLIT_METHOD_EXACT', '2': 2},
    {'1': 'SPLIT_METHOD_SHARES', '2': 3},
  ],
};

/// Descriptor for `SplitMethod`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List splitMethodDescriptor = $convert.base64Decode(
    'CgtTcGxpdE1ldGhvZBIcChhTUExJVF9NRVRIT0RfVU5TUEVDSUZJRUQQABIWChJTUExJVF9NRV'
    'RIT0RfRVFVQUwQARIWChJTUExJVF9NRVRIT0RfRVhBQ1QQAhIXChNTUExJVF9NRVRIT0RfU0hB'
    'UkVTEAM=');

@$core.Deprecated('Use pollStatusDescriptor instead')
const PollStatus$json = {
  '1': 'PollStatus',
  '2': [
    {'1': 'POLL_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'POLL_STATUS_OPEN', '2': 1},
    {'1': 'POLL_STATUS_CLOSED', '2': 2},
    {'1': 'POLL_STATUS_FINALIZED', '2': 3},
  ],
};

/// Descriptor for `PollStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List pollStatusDescriptor = $convert.base64Decode(
    'CgpQb2xsU3RhdHVzEhsKF1BPTExfU1RBVFVTX1VOU1BFQ0lGSUVEEAASFAoQUE9MTF9TVEFUVV'
    'NfT1BFThABEhYKElBPTExfU1RBVFVTX0NMT1NFRBACEhkKFVBPTExfU1RBVFVTX0ZJTkFMSVpF'
    'RBAD');

@$core.Deprecated('Use pollAnswerDescriptor instead')
const PollAnswer$json = {
  '1': 'PollAnswer',
  '2': [
    {'1': 'POLL_ANSWER_UNSPECIFIED', '2': 0},
    {'1': 'POLL_ANSWER_YES', '2': 1},
    {'1': 'POLL_ANSWER_MAYBE', '2': 2},
    {'1': 'POLL_ANSWER_NO', '2': 3},
  ],
};

/// Descriptor for `PollAnswer`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List pollAnswerDescriptor = $convert.base64Decode(
    'CgpQb2xsQW5zd2VyEhsKF1BPTExfQU5TV0VSX1VOU1BFQ0lGSUVEEAASEwoPUE9MTF9BTlNXRV'
    'JfWUVTEAESFQoRUE9MTF9BTlNXRVJfTUFZQkUQAhISCg5QT0xMX0FOU1dFUl9OTxAD');

@$core.Deprecated('Use countdownSharingDescriptor instead')
const CountdownSharing$json = {
  '1': 'CountdownSharing',
  '2': [
    {'1': 'COUNTDOWN_SHARING_UNSPECIFIED', '2': 0},
    {'1': 'COUNTDOWN_SHARING_PRIVATE', '2': 1},
    {'1': 'COUNTDOWN_SHARING_CHOSEN', '2': 2},
    {'1': 'COUNTDOWN_SHARING_PROFILE', '2': 3},
  ],
};

/// Descriptor for `CountdownSharing`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List countdownSharingDescriptor = $convert.base64Decode(
    'ChBDb3VudGRvd25TaGFyaW5nEiEKHUNPVU5URE9XTl9TSEFSSU5HX1VOU1BFQ0lGSUVEEAASHQ'
    'oZQ09VTlRET1dOX1NIQVJJTkdfUFJJVkFURRABEhwKGENPVU5URE9XTl9TSEFSSU5HX0NIT1NF'
    'ThACEh0KGUNPVU5URE9XTl9TSEFSSU5HX1BST0ZJTEUQAw==');

@$core.Deprecated('Use anniversaryKindDescriptor instead')
const AnniversaryKind$json = {
  '1': 'AnniversaryKind',
  '2': [
    {'1': 'ANNIVERSARY_KIND_UNSPECIFIED', '2': 0},
    {'1': 'ANNIVERSARY_KIND_FRIENDSHIP', '2': 1},
    {'1': 'ANNIVERSARY_KIND_COUPLE', '2': 2},
  ],
};

/// Descriptor for `AnniversaryKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List anniversaryKindDescriptor = $convert.base64Decode(
    'Cg9Bbm5pdmVyc2FyeUtpbmQSIAocQU5OSVZFUlNBUllfS0lORF9VTlNQRUNJRklFRBAAEh8KG0'
    'FOTklWRVJTQVJZX0tJTkRfRlJJRU5EU0hJUBABEhsKF0FOTklWRVJTQVJZX0tJTkRfQ09VUExF'
    'EAI=');

@$core.Deprecated('Use anniversaryStatusDescriptor instead')
const AnniversaryStatus$json = {
  '1': 'AnniversaryStatus',
  '2': [
    {'1': 'ANNIVERSARY_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'ANNIVERSARY_STATUS_PENDING', '2': 1},
    {'1': 'ANNIVERSARY_STATUS_ACTIVE', '2': 2},
  ],
};

/// Descriptor for `AnniversaryStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List anniversaryStatusDescriptor = $convert.base64Decode(
    'ChFBbm5pdmVyc2FyeVN0YXR1cxIiCh5BTk5JVkVSU0FSWV9TVEFUVVNfVU5TUEVDSUZJRUQQAB'
    'IeChpBTk5JVkVSU0FSWV9TVEFUVVNfUEVORElORxABEh0KGUFOTklWRVJTQVJZX1NUQVRVU19B'
    'Q1RJVkUQAg==');

@$core.Deprecated('Use milestoneKindDescriptor instead')
const MilestoneKind$json = {
  '1': 'MilestoneKind',
  '2': [
    {'1': 'MILESTONE_KIND_UNSPECIFIED', '2': 0},
    {'1': 'MILESTONE_KIND_DAYS', '2': 1},
    {'1': 'MILESTONE_KIND_HALF_YEAR', '2': 2},
    {'1': 'MILESTONE_KIND_YEARS', '2': 3},
  ],
};

/// Descriptor for `MilestoneKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List milestoneKindDescriptor = $convert.base64Decode(
    'Cg1NaWxlc3RvbmVLaW5kEh4KGk1JTEVTVE9ORV9LSU5EX1VOU1BFQ0lGSUVEEAASFwoTTUlMRV'
    'NUT05FX0tJTkRfREFZUxABEhwKGE1JTEVTVE9ORV9LSU5EX0hBTEZfWUVBUhACEhgKFE1JTEVT'
    'VE9ORV9LSU5EX1lFQVJTEAM=');

@$core.Deprecated('Use calendarEntryKindDescriptor instead')
const CalendarEntryKind$json = {
  '1': 'CalendarEntryKind',
  '2': [
    {'1': 'CALENDAR_ENTRY_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CALENDAR_ENTRY_KIND_PLAN', '2': 1},
    {'1': 'CALENDAR_ENTRY_KIND_POLL_DEADLINE', '2': 2},
    {'1': 'CALENDAR_ENTRY_KIND_COUNTDOWN', '2': 3},
    {'1': 'CALENDAR_ENTRY_KIND_ANNIVERSARY', '2': 4},
    {'1': 'CALENDAR_ENTRY_KIND_BIRTHDAY', '2': 5},
  ],
};

/// Descriptor for `CalendarEntryKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List calendarEntryKindDescriptor = $convert.base64Decode(
    'ChFDYWxlbmRhckVudHJ5S2luZBIjCh9DQUxFTkRBUl9FTlRSWV9LSU5EX1VOU1BFQ0lGSUVEEA'
    'ASHAoYQ0FMRU5EQVJfRU5UUllfS0lORF9QTEFOEAESJQohQ0FMRU5EQVJfRU5UUllfS0lORF9Q'
    'T0xMX0RFQURMSU5FEAISIQodQ0FMRU5EQVJfRU5UUllfS0lORF9DT1VOVERPV04QAxIjCh9DQU'
    'xFTkRBUl9FTlRSWV9LSU5EX0FOTklWRVJTQVJZEAQSIAocQ0FMRU5EQVJfRU5UUllfS0lORF9C'
    'SVJUSERBWRAF');

@$core.Deprecated('Use planChangeDescriptor instead')
const PlanChange$json = {
  '1': 'PlanChange',
  '2': [
    {'1': 'PLAN_CHANGE_UNSPECIFIED', '2': 0},
    {'1': 'PLAN_CHANGE_INVITED', '2': 1},
    {'1': 'PLAN_CHANGE_UPDATED', '2': 2},
    {'1': 'PLAN_CHANGE_CANCELLED', '2': 3},
    {'1': 'PLAN_CHANGE_PARTICIPANTS', '2': 4},
    {'1': 'PLAN_CHANGE_REMOVED', '2': 5},
  ],
};

/// Descriptor for `PlanChange`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List planChangeDescriptor = $convert.base64Decode(
    'CgpQbGFuQ2hhbmdlEhsKF1BMQU5fQ0hBTkdFX1VOU1BFQ0lGSUVEEAASFwoTUExBTl9DSEFOR0'
    'VfSU5WSVRFRBABEhcKE1BMQU5fQ0hBTkdFX1VQREFURUQQAhIZChVQTEFOX0NIQU5HRV9DQU5D'
    'RUxMRUQQAxIcChhQTEFOX0NIQU5HRV9QQVJUSUNJUEFOVFMQBBIXChNQTEFOX0NIQU5HRV9SRU'
    '1PVkVEEAU=');

@$core.Deprecated('Use freeStatusDescriptor instead')
const FreeStatus$json = {
  '1': 'FreeStatus',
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
      '1': 'window',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.FreeWindow',
      '10': 'window'
    },
    {
      '1': 'starts_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startsAt'
    },
    {
      '1': 'ends_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
    {'1': 'note', '3': 6, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'area',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'area'
    },
    {'1': 'area_name', '3': 8, '4': 1, '5': 9, '10': 'areaName'},
    {'1': 'free_now', '3': 9, '4': 1, '5': 8, '10': 'freeNow'},
    {
      '1': 'created_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'answered_by_me', '3': 11, '4': 1, '5': 8, '10': 'answeredByMe'},
    {
      '1': 'audience',
      '3': 12,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.FreeAudience',
      '10': 'audience'
    },
    {
      '1': 'chosen',
      '3': 13,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'chosen'
    },
    {'1': 'answer_count', '3': 14, '4': 1, '5': 5, '10': 'answerCount'},
  ],
};

/// Descriptor for `FreeStatus`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List freeStatusDescriptor = $convert.base64Decode(
    'CgpGcmVlU3RhdHVzEg4KAmlkGAEgASgJUgJpZBIxCgR1c2VyGAIgASgLMh0udG9rdWx5LmNvbW'
    '1vbi52MS5Vc2VyU3VtbWFyeVIEdXNlchIzCgZ3aW5kb3cYAyABKA4yGy50b2t1bHkucGxhbnMu'
    'djEuRnJlZVdpbmRvd1IGd2luZG93EjcKCXN0YXJ0c19hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2'
    'J1Zi5UaW1lc3RhbXBSCHN0YXJ0c0F0EjMKB2VuZHNfYXQYBSABKAsyGi5nb29nbGUucHJvdG9i'
    'dWYuVGltZXN0YW1wUgZlbmRzQXQSEgoEbm90ZRgGIAEoCVIEbm90ZRIsCgRhcmVhGAcgASgLMh'
    'gudG9rdWx5LmNvbW1vbi52MS5MYXRMbmdSBGFyZWESGwoJYXJlYV9uYW1lGAggASgJUghhcmVh'
    'TmFtZRIZCghmcmVlX25vdxgJIAEoCFIHZnJlZU5vdxI5CgpjcmVhdGVkX2F0GAogASgLMhouZ2'
    '9vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EiQKDmFuc3dlcmVkX2J5X21lGAsg'
    'ASgIUgxhbnN3ZXJlZEJ5TWUSOQoIYXVkaWVuY2UYDCABKA4yHS50b2t1bHkucGxhbnMudjEuRn'
    'JlZUF1ZGllbmNlUghhdWRpZW5jZRI1CgZjaG9zZW4YDSADKAsyHS50b2t1bHkuY29tbW9uLnYx'
    'LlVzZXJTdW1tYXJ5UgZjaG9zZW4SIQoMYW5zd2VyX2NvdW50GA4gASgFUgthbnN3ZXJDb3VudA'
    '==');

@$core.Deprecated('Use setFreeStatusRequestDescriptor instead')
const SetFreeStatusRequest$json = {
  '1': 'SetFreeStatusRequest',
  '2': [
    {
      '1': 'window',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.FreeWindow',
      '10': 'window'
    },
    {
      '1': 'starts_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startsAt'
    },
    {
      '1': 'ends_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
    {'1': 'note', '3': 4, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'area',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'area'
    },
    {'1': 'area_name', '3': 6, '4': 1, '5': 9, '10': 'areaName'},
    {
      '1': 'audience',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.FreeAudience',
      '10': 'audience'
    },
    {'1': 'chosen_user_ids', '3': 8, '4': 3, '5': 9, '10': 'chosenUserIds'},
  ],
};

/// Descriptor for `SetFreeStatusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setFreeStatusRequestDescriptor = $convert.base64Decode(
    'ChRTZXRGcmVlU3RhdHVzUmVxdWVzdBIzCgZ3aW5kb3cYASABKA4yGy50b2t1bHkucGxhbnMudj'
    'EuRnJlZVdpbmRvd1IGd2luZG93EjcKCXN0YXJ0c19hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1'
    'Zi5UaW1lc3RhbXBSCHN0YXJ0c0F0EjMKB2VuZHNfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idW'
    'YuVGltZXN0YW1wUgZlbmRzQXQSEgoEbm90ZRgEIAEoCVIEbm90ZRIsCgRhcmVhGAUgASgLMhgu'
    'dG9rdWx5LmNvbW1vbi52MS5MYXRMbmdSBGFyZWESGwoJYXJlYV9uYW1lGAYgASgJUghhcmVhTm'
    'FtZRI5CghhdWRpZW5jZRgHIAEoDjIdLnRva3VseS5wbGFucy52MS5GcmVlQXVkaWVuY2VSCGF1'
    'ZGllbmNlEiYKD2Nob3Nlbl91c2VyX2lkcxgIIAMoCVINY2hvc2VuVXNlcklkcw==');

@$core.Deprecated('Use setFreeStatusResponseDescriptor instead')
const SetFreeStatusResponse$json = {
  '1': 'SetFreeStatusResponse',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeStatus',
      '10': 'status'
    },
  ],
};

/// Descriptor for `SetFreeStatusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setFreeStatusResponseDescriptor = $convert.base64Decode(
    'ChVTZXRGcmVlU3RhdHVzUmVzcG9uc2USMwoGc3RhdHVzGAEgASgLMhsudG9rdWx5LnBsYW5zLn'
    'YxLkZyZWVTdGF0dXNSBnN0YXR1cw==');

@$core.Deprecated('Use clearFreeStatusRequestDescriptor instead')
const ClearFreeStatusRequest$json = {
  '1': 'ClearFreeStatusRequest',
};

/// Descriptor for `ClearFreeStatusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearFreeStatusRequestDescriptor =
    $convert.base64Decode('ChZDbGVhckZyZWVTdGF0dXNSZXF1ZXN0');

@$core.Deprecated('Use clearFreeStatusResponseDescriptor instead')
const ClearFreeStatusResponse$json = {
  '1': 'ClearFreeStatusResponse',
};

/// Descriptor for `ClearFreeStatusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearFreeStatusResponseDescriptor =
    $convert.base64Decode('ChdDbGVhckZyZWVTdGF0dXNSZXNwb25zZQ==');

@$core.Deprecated('Use getFreeStatusRequestDescriptor instead')
const GetFreeStatusRequest$json = {
  '1': 'GetFreeStatusRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetFreeStatusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFreeStatusRequestDescriptor =
    $convert.base64Decode(
        'ChRHZXRGcmVlU3RhdHVzUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use getFreeStatusResponseDescriptor instead')
const GetFreeStatusResponse$json = {
  '1': 'GetFreeStatusResponse',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeStatus',
      '10': 'status'
    },
  ],
};

/// Descriptor for `GetFreeStatusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFreeStatusResponseDescriptor = $convert.base64Decode(
    'ChVHZXRGcmVlU3RhdHVzUmVzcG9uc2USMwoGc3RhdHVzGAEgASgLMhsudG9rdWx5LnBsYW5zLn'
    'YxLkZyZWVTdGF0dXNSBnN0YXR1cw==');

@$core.Deprecated('Use listFreeFriendsRequestDescriptor instead')
const ListFreeFriendsRequest$json = {
  '1': 'ListFreeFriendsRequest',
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

/// Descriptor for `ListFreeFriendsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFreeFriendsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0RnJlZUZyaWVuZHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listFreeFriendsResponseDescriptor instead')
const ListFreeFriendsResponse$json = {
  '1': 'ListFreeFriendsResponse',
  '2': [
    {
      '1': 'statuses',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeStatus',
      '10': 'statuses'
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
      '1': 'mine',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeStatus',
      '10': 'mine'
    },
  ],
};

/// Descriptor for `ListFreeFriendsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFreeFriendsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0RnJlZUZyaWVuZHNSZXNwb25zZRI3CghzdGF0dXNlcxgBIAMoCzIbLnRva3VseS5wbG'
    'Fucy52MS5GcmVlU3RhdHVzUghzdGF0dXNlcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZRIvCgRtaW5lGAMgASgLMhsudG9rdWx5LnBsYW5zLnYxLkZyZW'
    'VTdGF0dXNSBG1pbmU=');

@$core.Deprecated('Use freeAnswerDescriptor instead')
const FreeAnswer$json = {
  '1': 'FreeAnswer',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'message', '3': 2, '4': 1, '5': 9, '10': 'message'},
    {
      '1': 'created_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `FreeAnswer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List freeAnswerDescriptor = $convert.base64Decode(
    'CgpGcmVlQW5zd2VyEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYX'
    'J5UgR1c2VyEhgKB21lc3NhZ2UYAiABKAlSB21lc3NhZ2USOQoKY3JlYXRlZF9hdBgDIAEoCzIa'
    'Lmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use answerFreeStatusRequestDescriptor instead')
const AnswerFreeStatusRequest$json = {
  '1': 'AnswerFreeStatusRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'message', '3': 2, '4': 1, '5': 9, '10': 'message'},
  ],
};

/// Descriptor for `AnswerFreeStatusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerFreeStatusRequestDescriptor =
    $convert.base64Decode(
        'ChdBbnN3ZXJGcmVlU3RhdHVzUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSGAoHbW'
        'Vzc2FnZRgCIAEoCVIHbWVzc2FnZQ==');

@$core.Deprecated('Use answerFreeStatusResponseDescriptor instead')
const AnswerFreeStatusResponse$json = {
  '1': 'AnswerFreeStatusResponse',
  '2': [
    {
      '1': 'answer',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeAnswer',
      '10': 'answer'
    },
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeStatus',
      '10': 'status'
    },
    {
      '1': 'plan_draft',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.CreatePlanRequest',
      '10': 'planDraft'
    },
  ],
};

/// Descriptor for `AnswerFreeStatusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerFreeStatusResponseDescriptor = $convert.base64Decode(
    'ChhBbnN3ZXJGcmVlU3RhdHVzUmVzcG9uc2USMwoGYW5zd2VyGAEgASgLMhsudG9rdWx5LnBsYW'
    '5zLnYxLkZyZWVBbnN3ZXJSBmFuc3dlchIzCgZzdGF0dXMYAiABKAsyGy50b2t1bHkucGxhbnMu'
    'djEuRnJlZVN0YXR1c1IGc3RhdHVzEkEKCnBsYW5fZHJhZnQYAyABKAsyIi50b2t1bHkucGxhbn'
    'MudjEuQ3JlYXRlUGxhblJlcXVlc3RSCXBsYW5EcmFmdA==');

@$core.Deprecated('Use listFreeAnswersRequestDescriptor instead')
const ListFreeAnswersRequest$json = {
  '1': 'ListFreeAnswersRequest',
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

/// Descriptor for `ListFreeAnswersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFreeAnswersRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0RnJlZUFuc3dlcnNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listFreeAnswersResponseDescriptor instead')
const ListFreeAnswersResponse$json = {
  '1': 'ListFreeAnswersResponse',
  '2': [
    {
      '1': 'answers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeAnswer',
      '10': 'answers'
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

/// Descriptor for `ListFreeAnswersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFreeAnswersResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0RnJlZUFuc3dlcnNSZXNwb25zZRI1CgdhbnN3ZXJzGAEgAygLMhsudG9rdWx5LnBsYW'
    '5zLnYxLkZyZWVBbnN3ZXJSB2Fuc3dlcnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
    'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use setFreeAlertRequestDescriptor instead')
const SetFreeAlertRequest$json = {
  '1': 'SetFreeAlertRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'enabled', '3': 2, '4': 1, '5': 8, '10': 'enabled'},
  ],
};

/// Descriptor for `SetFreeAlertRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setFreeAlertRequestDescriptor = $convert.base64Decode(
    'ChNTZXRGcmVlQWxlcnRSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIYCgdlbmFibG'
    'VkGAIgASgIUgdlbmFibGVk');

@$core.Deprecated('Use setFreeAlertResponseDescriptor instead')
const SetFreeAlertResponse$json = {
  '1': 'SetFreeAlertResponse',
};

/// Descriptor for `SetFreeAlertResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setFreeAlertResponseDescriptor =
    $convert.base64Decode('ChRTZXRGcmVlQWxlcnRSZXNwb25zZQ==');

@$core.Deprecated('Use listFreeAlertsRequestDescriptor instead')
const ListFreeAlertsRequest$json = {
  '1': 'ListFreeAlertsRequest',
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

/// Descriptor for `ListFreeAlertsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFreeAlertsRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0RnJlZUFsZXJ0c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udj'
    'EuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listFreeAlertsResponseDescriptor instead')
const ListFreeAlertsResponse$json = {
  '1': 'ListFreeAlertsResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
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

/// Descriptor for `ListFreeAlertsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFreeAlertsResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0RnJlZUFsZXJ0c1Jlc3BvbnNlEjMKBXVzZXJzGAEgAygLMh0udG9rdWx5LmNvbW1vbi'
    '52MS5Vc2VyU3VtbWFyeVIFdXNlcnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEu'
    'UGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use planTimeDescriptor instead')
const PlanTime$json = {
  '1': 'PlanTime',
  '2': [
    {
      '1': 'start_at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '9': 0,
      '10': 'startAt'
    },
    {'1': 'start_date', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'startDate'},
    {
      '1': 'end_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '9': 1,
      '10': 'endAt'
    },
    {'1': 'end_date', '3': 4, '4': 1, '5': 9, '9': 1, '10': 'endDate'},
    {'1': 'time_zone', '3': 5, '4': 1, '5': 9, '10': 'timeZone'},
  ],
  '8': [
    {'1': 'start'},
    {'1': 'end'},
  ],
};

/// Descriptor for `PlanTime`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List planTimeDescriptor = $convert.base64Decode(
    'CghQbGFuVGltZRI3CghzdGFydF9hdBgBIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbX'
    'BIAFIHc3RhcnRBdBIfCgpzdGFydF9kYXRlGAIgASgJSABSCXN0YXJ0RGF0ZRIzCgZlbmRfYXQY'
    'AyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wSAFSBWVuZEF0EhsKCGVuZF9kYXRlGA'
    'QgASgJSAFSB2VuZERhdGUSGwoJdGltZV96b25lGAUgASgJUgh0aW1lWm9uZUIHCgVzdGFydEIF'
    'CgNlbmQ=');

@$core.Deprecated('Use planPlaceDescriptor instead')
const PlanPlace$json = {
  '1': 'PlanPlace',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'location',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'location'
    },
    {'1': 'place_id', '3': 3, '4': 1, '5': 9, '10': 'placeId'},
    {'1': 'address', '3': 4, '4': 1, '5': 9, '10': 'address'},
  ],
};

/// Descriptor for `PlanPlace`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List planPlaceDescriptor = $convert.base64Decode(
    'CglQbGFuUGxhY2USEgoEbmFtZRgBIAEoCVIEbmFtZRI0Cghsb2NhdGlvbhgCIAEoCzIYLnRva3'
    'VseS5jb21tb24udjEuTGF0TG5nUghsb2NhdGlvbhIZCghwbGFjZV9pZBgDIAEoCVIHcGxhY2VJ'
    'ZBIYCgdhZGRyZXNzGAQgASgJUgdhZGRyZXNz');

@$core.Deprecated('Use planCountsDescriptor instead')
const PlanCounts$json = {
  '1': 'PlanCounts',
  '2': [
    {'1': 'going', '3': 1, '4': 1, '5': 5, '10': 'going'},
    {'1': 'maybe', '3': 2, '4': 1, '5': 5, '10': 'maybe'},
    {'1': 'declined', '3': 3, '4': 1, '5': 5, '10': 'declined'},
    {'1': 'invited', '3': 4, '4': 1, '5': 5, '10': 'invited'},
    {'1': 'waitlisted', '3': 5, '4': 1, '5': 5, '10': 'waitlisted'},
  ],
};

/// Descriptor for `PlanCounts`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List planCountsDescriptor = $convert.base64Decode(
    'CgpQbGFuQ291bnRzEhQKBWdvaW5nGAEgASgFUgVnb2luZxIUCgVtYXliZRgCIAEoBVIFbWF5Ym'
    'USGgoIZGVjbGluZWQYAyABKAVSCGRlY2xpbmVkEhgKB2ludml0ZWQYBCABKAVSB2ludml0ZWQS'
    'HgoKd2FpdGxpc3RlZBgFIAEoBVIKd2FpdGxpc3RlZA==');

@$core.Deprecated('Use planParticipantDescriptor instead')
const PlanParticipant$json = {
  '1': 'PlanParticipant',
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
      '6': '.tokuly.plans.v1.PlanRole',
      '10': 'role'
    },
    {
      '1': 'rsvp',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.Rsvp',
      '10': 'rsvp'
    },
    {'1': 'comment', '3': 4, '4': 1, '5': 9, '10': 'comment'},
    {
      '1': 'responded_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'respondedAt'
    },
    {
      '1': 'invited_by_user_id',
      '3': 6,
      '4': 1,
      '5': 9,
      '10': 'invitedByUserId'
    },
    {
      '1': 'waitlist_position',
      '3': 7,
      '4': 1,
      '5': 5,
      '10': 'waitlistPosition'
    },
  ],
  '9': [
    {'1': 8, '2': 9},
  ],
  '10': ['hidden'],
};

/// Descriptor for `PlanParticipant`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List planParticipantDescriptor = $convert.base64Decode(
    'Cg9QbGFuUGFydGljaXBhbnQSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlcl'
    'N1bW1hcnlSBHVzZXISLQoEcm9sZRgCIAEoDjIZLnRva3VseS5wbGFucy52MS5QbGFuUm9sZVIE'
    'cm9sZRIpCgRyc3ZwGAMgASgOMhUudG9rdWx5LnBsYW5zLnYxLlJzdnBSBHJzdnASGAoHY29tbW'
    'VudBgEIAEoCVIHY29tbWVudBI9CgxyZXNwb25kZWRfYXQYBSABKAsyGi5nb29nbGUucHJvdG9i'
    'dWYuVGltZXN0YW1wUgtyZXNwb25kZWRBdBIrChJpbnZpdGVkX2J5X3VzZXJfaWQYBiABKAlSD2'
    'ludml0ZWRCeVVzZXJJZBIrChF3YWl0bGlzdF9wb3NpdGlvbhgHIAEoBVIQd2FpdGxpc3RQb3Np'
    'dGlvbkoECAgQCVIGaGlkZGVu');

@$core.Deprecated('Use planDescriptor instead')
const Plan$json = {
  '1': 'Plan',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'time',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanTime',
      '10': 'time'
    },
    {
      '1': 'place',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanPlace',
      '10': 'place'
    },
    {
      '1': 'status',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PlanStatus',
      '10': 'status'
    },
    {'1': 'host_user_id', '3': 8, '4': 1, '5': 9, '10': 'hostUserId'},
    {'1': 'guests_can_invite', '3': 9, '4': 1, '5': 8, '10': 'guestsCanInvite'},
    {'1': 'capacity', '3': 10, '4': 1, '5': 5, '10': 'capacity'},
    {
      '1': 'remind_day_before',
      '3': 11,
      '4': 1,
      '5': 8,
      '10': 'remindDayBefore'
    },
    {
      '1': 'remind_minutes_before',
      '3': 12,
      '4': 1,
      '5': 5,
      '10': 'remindMinutesBefore'
    },
    {'1': 'currency', '3': 13, '4': 1, '5': 9, '10': 'currency'},
    {
      '1': 'counts',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanCounts',
      '10': 'counts'
    },
    {
      '1': 'participants',
      '3': 15,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanParticipant',
      '10': 'participants'
    },
    {
      '1': 'my_role',
      '3': 16,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PlanRole',
      '10': 'myRole'
    },
    {
      '1': 'my_rsvp',
      '3': 17,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.Rsvp',
      '10': 'myRsvp'
    },
    {
      '1': 'checklist',
      '3': 18,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.ChecklistItem',
      '10': 'checklist'
    },
    {'1': 'checklist_count', '3': 19, '4': 1, '5': 5, '10': 'checklistCount'},
    {
      '1': 'checklist_done_count',
      '3': 20,
      '4': 1,
      '5': 5,
      '10': 'checklistDoneCount'
    },
    {'1': 'expense_count', '3': 21, '4': 1, '5': 5, '10': 'expenseCount'},
    {'1': 'comment_count', '3': 22, '4': 1, '5': 5, '10': 'commentCount'},
    {'1': 'poll_id', '3': 23, '4': 1, '5': 9, '10': 'pollId'},
    {'1': 'cancel_reason', '3': 24, '4': 1, '5': 9, '10': 'cancelReason'},
    {
      '1': 'cancelled_at',
      '3': 25,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'cancelledAt'
    },
    {'1': 'over', '3': 26, '4': 1, '5': 8, '10': 'over'},
    {
      '1': 'created_at',
      '3': 27,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 28,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `Plan`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List planDescriptor = $convert.base64Decode(
    'CgRQbGFuEg4KAmlkGAEgASgJUgJpZBIUCgV0aXRsZRgCIAEoCVIFdGl0bGUSFAoFZW1vamkYAy'
    'ABKAlSBWVtb2ppEiAKC2Rlc2NyaXB0aW9uGAQgASgJUgtkZXNjcmlwdGlvbhItCgR0aW1lGAUg'
    'ASgLMhkudG9rdWx5LnBsYW5zLnYxLlBsYW5UaW1lUgR0aW1lEjAKBXBsYWNlGAYgASgLMhoudG'
    '9rdWx5LnBsYW5zLnYxLlBsYW5QbGFjZVIFcGxhY2USMwoGc3RhdHVzGAcgASgOMhsudG9rdWx5'
    'LnBsYW5zLnYxLlBsYW5TdGF0dXNSBnN0YXR1cxIgCgxob3N0X3VzZXJfaWQYCCABKAlSCmhvc3'
    'RVc2VySWQSKgoRZ3Vlc3RzX2Nhbl9pbnZpdGUYCSABKAhSD2d1ZXN0c0Nhbkludml0ZRIaCghj'
    'YXBhY2l0eRgKIAEoBVIIY2FwYWNpdHkSKgoRcmVtaW5kX2RheV9iZWZvcmUYCyABKAhSD3JlbW'
    'luZERheUJlZm9yZRIyChVyZW1pbmRfbWludXRlc19iZWZvcmUYDCABKAVSE3JlbWluZE1pbnV0'
    'ZXNCZWZvcmUSGgoIY3VycmVuY3kYDSABKAlSCGN1cnJlbmN5EjMKBmNvdW50cxgOIAEoCzIbLn'
    'Rva3VseS5wbGFucy52MS5QbGFuQ291bnRzUgZjb3VudHMSRAoMcGFydGljaXBhbnRzGA8gAygL'
    'MiAudG9rdWx5LnBsYW5zLnYxLlBsYW5QYXJ0aWNpcGFudFIMcGFydGljaXBhbnRzEjIKB215X3'
    'JvbGUYECABKA4yGS50b2t1bHkucGxhbnMudjEuUGxhblJvbGVSBm15Um9sZRIuCgdteV9yc3Zw'
    'GBEgASgOMhUudG9rdWx5LnBsYW5zLnYxLlJzdnBSBm15UnN2cBI8CgljaGVja2xpc3QYEiADKA'
    'syHi50b2t1bHkucGxhbnMudjEuQ2hlY2tsaXN0SXRlbVIJY2hlY2tsaXN0EicKD2NoZWNrbGlz'
    'dF9jb3VudBgTIAEoBVIOY2hlY2tsaXN0Q291bnQSMAoUY2hlY2tsaXN0X2RvbmVfY291bnQYFC'
    'ABKAVSEmNoZWNrbGlzdERvbmVDb3VudBIjCg1leHBlbnNlX2NvdW50GBUgASgFUgxleHBlbnNl'
    'Q291bnQSIwoNY29tbWVudF9jb3VudBgWIAEoBVIMY29tbWVudENvdW50EhcKB3BvbGxfaWQYFy'
    'ABKAlSBnBvbGxJZBIjCg1jYW5jZWxfcmVhc29uGBggASgJUgxjYW5jZWxSZWFzb24SPQoMY2Fu'
    'Y2VsbGVkX2F0GBkgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILY2FuY2VsbGVkQX'
    'QSEgoEb3ZlchgaIAEoCFIEb3ZlchI5CgpjcmVhdGVkX2F0GBsgASgLMhouZ29vZ2xlLnByb3Rv'
    'YnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjkKCnVwZGF0ZWRfYXQYHCABKAsyGi5nb29nbGUucH'
    'JvdG9idWYuVGltZXN0YW1wUgl1cGRhdGVkQXQ=');

@$core.Deprecated('Use createPlanRequestDescriptor instead')
const CreatePlanRequest$json = {
  '1': 'CreatePlanRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'time',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanTime',
      '10': 'time'
    },
    {
      '1': 'place',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanPlace',
      '10': 'place'
    },
    {'1': 'invitee_ids', '3': 6, '4': 3, '5': 9, '10': 'inviteeIds'},
    {'1': 'guests_can_invite', '3': 7, '4': 1, '5': 8, '10': 'guestsCanInvite'},
    {'1': 'capacity', '3': 8, '4': 1, '5': 5, '10': 'capacity'},
    {
      '1': 'remind_day_before',
      '3': 9,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'remindDayBefore',
      '17': true
    },
    {
      '1': 'remind_minutes_before',
      '3': 10,
      '4': 1,
      '5': 5,
      '9': 1,
      '10': 'remindMinutesBefore',
      '17': true
    },
    {'1': 'currency', '3': 11, '4': 1, '5': 9, '10': 'currency'},
  ],
  '8': [
    {'1': '_remind_day_before'},
    {'1': '_remind_minutes_before'},
  ],
};

/// Descriptor for `CreatePlanRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPlanRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVQbGFuUmVxdWVzdBIUCgV0aXRsZRgBIAEoCVIFdGl0bGUSFAoFZW1vamkYAiABKA'
    'lSBWVtb2ppEiAKC2Rlc2NyaXB0aW9uGAMgASgJUgtkZXNjcmlwdGlvbhItCgR0aW1lGAQgASgL'
    'MhkudG9rdWx5LnBsYW5zLnYxLlBsYW5UaW1lUgR0aW1lEjAKBXBsYWNlGAUgASgLMhoudG9rdW'
    'x5LnBsYW5zLnYxLlBsYW5QbGFjZVIFcGxhY2USHwoLaW52aXRlZV9pZHMYBiADKAlSCmludml0'
    'ZWVJZHMSKgoRZ3Vlc3RzX2Nhbl9pbnZpdGUYByABKAhSD2d1ZXN0c0Nhbkludml0ZRIaCghjYX'
    'BhY2l0eRgIIAEoBVIIY2FwYWNpdHkSLwoRcmVtaW5kX2RheV9iZWZvcmUYCSABKAhIAFIPcmVt'
    'aW5kRGF5QmVmb3JliAEBEjcKFXJlbWluZF9taW51dGVzX2JlZm9yZRgKIAEoBUgBUhNyZW1pbm'
    'RNaW51dGVzQmVmb3JliAEBEhoKCGN1cnJlbmN5GAsgASgJUghjdXJyZW5jeUIUChJfcmVtaW5k'
    'X2RheV9iZWZvcmVCGAoWX3JlbWluZF9taW51dGVzX2JlZm9yZQ==');

@$core.Deprecated('Use createPlanResponseDescriptor instead')
const CreatePlanResponse$json = {
  '1': 'CreatePlanResponse',
  '2': [
    {
      '1': 'plan',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
  ],
};

/// Descriptor for `CreatePlanResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPlanResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVQbGFuUmVzcG9uc2USKQoEcGxhbhgBIAEoCzIVLnRva3VseS5wbGFucy52MS5QbG'
    'FuUgRwbGFu');

@$core.Deprecated('Use getPlanRequestDescriptor instead')
const GetPlanRequest$json = {
  '1': 'GetPlanRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
  ],
};

/// Descriptor for `GetPlanRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPlanRequestDescriptor = $convert
    .base64Decode('Cg5HZXRQbGFuUmVxdWVzdBIXCgdwbGFuX2lkGAEgASgJUgZwbGFuSWQ=');

@$core.Deprecated('Use getPlanResponseDescriptor instead')
const GetPlanResponse$json = {
  '1': 'GetPlanResponse',
  '2': [
    {
      '1': 'plan',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
  ],
};

/// Descriptor for `GetPlanResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPlanResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRQbGFuUmVzcG9uc2USKQoEcGxhbhgBIAEoCzIVLnRva3VseS5wbGFucy52MS5QbGFuUg'
    'RwbGFu');

@$core.Deprecated('Use updatePlanRequestDescriptor instead')
const UpdatePlanRequest$json = {
  '1': 'UpdatePlanRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'title', '17': true},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'emoji', '17': true},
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
      '1': 'time',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanTime',
      '10': 'time'
    },
    {
      '1': 'place',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanPlace',
      '10': 'place'
    },
    {
      '1': 'guests_can_invite',
      '3': 7,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'guestsCanInvite',
      '17': true
    },
    {
      '1': 'capacity',
      '3': 8,
      '4': 1,
      '5': 5,
      '9': 4,
      '10': 'capacity',
      '17': true
    },
    {
      '1': 'remind_day_before',
      '3': 9,
      '4': 1,
      '5': 8,
      '9': 5,
      '10': 'remindDayBefore',
      '17': true
    },
    {
      '1': 'remind_minutes_before',
      '3': 10,
      '4': 1,
      '5': 5,
      '9': 6,
      '10': 'remindMinutesBefore',
      '17': true
    },
    {
      '1': 'currency',
      '3': 11,
      '4': 1,
      '5': 9,
      '9': 7,
      '10': 'currency',
      '17': true
    },
  ],
  '8': [
    {'1': '_title'},
    {'1': '_emoji'},
    {'1': '_description'},
    {'1': '_guests_can_invite'},
    {'1': '_capacity'},
    {'1': '_remind_day_before'},
    {'1': '_remind_minutes_before'},
    {'1': '_currency'},
  ],
};

/// Descriptor for `UpdatePlanRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePlanRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVQbGFuUmVxdWVzdBIXCgdwbGFuX2lkGAEgASgJUgZwbGFuSWQSGQoFdGl0bGUYAi'
    'ABKAlIAFIFdGl0bGWIAQESGQoFZW1vamkYAyABKAlIAVIFZW1vammIAQESJQoLZGVzY3JpcHRp'
    'b24YBCABKAlIAlILZGVzY3JpcHRpb26IAQESLQoEdGltZRgFIAEoCzIZLnRva3VseS5wbGFucy'
    '52MS5QbGFuVGltZVIEdGltZRIwCgVwbGFjZRgGIAEoCzIaLnRva3VseS5wbGFucy52MS5QbGFu'
    'UGxhY2VSBXBsYWNlEi8KEWd1ZXN0c19jYW5faW52aXRlGAcgASgISANSD2d1ZXN0c0Nhbkludm'
    'l0ZYgBARIfCghjYXBhY2l0eRgIIAEoBUgEUghjYXBhY2l0eYgBARIvChFyZW1pbmRfZGF5X2Jl'
    'Zm9yZRgJIAEoCEgFUg9yZW1pbmREYXlCZWZvcmWIAQESNwoVcmVtaW5kX21pbnV0ZXNfYmVmb3'
    'JlGAogASgFSAZSE3JlbWluZE1pbnV0ZXNCZWZvcmWIAQESHwoIY3VycmVuY3kYCyABKAlIB1II'
    'Y3VycmVuY3mIAQFCCAoGX3RpdGxlQggKBl9lbW9qaUIOCgxfZGVzY3JpcHRpb25CFAoSX2d1ZX'
    'N0c19jYW5faW52aXRlQgsKCV9jYXBhY2l0eUIUChJfcmVtaW5kX2RheV9iZWZvcmVCGAoWX3Jl'
    'bWluZF9taW51dGVzX2JlZm9yZUILCglfY3VycmVuY3k=');

@$core.Deprecated('Use updatePlanResponseDescriptor instead')
const UpdatePlanResponse$json = {
  '1': 'UpdatePlanResponse',
  '2': [
    {
      '1': 'plan',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
  ],
};

/// Descriptor for `UpdatePlanResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePlanResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVQbGFuUmVzcG9uc2USKQoEcGxhbhgBIAEoCzIVLnRva3VseS5wbGFucy52MS5QbG'
    'FuUgRwbGFu');

@$core.Deprecated('Use cancelPlanRequestDescriptor instead')
const CancelPlanRequest$json = {
  '1': 'CancelPlanRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `CancelPlanRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelPlanRequestDescriptor = $convert.base64Decode(
    'ChFDYW5jZWxQbGFuUmVxdWVzdBIXCgdwbGFuX2lkGAEgASgJUgZwbGFuSWQSFgoGcmVhc29uGA'
    'IgASgJUgZyZWFzb24=');

@$core.Deprecated('Use cancelPlanResponseDescriptor instead')
const CancelPlanResponse$json = {
  '1': 'CancelPlanResponse',
  '2': [
    {
      '1': 'plan',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
  ],
};

/// Descriptor for `CancelPlanResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelPlanResponseDescriptor = $convert.base64Decode(
    'ChJDYW5jZWxQbGFuUmVzcG9uc2USKQoEcGxhbhgBIAEoCzIVLnRva3VseS5wbGFucy52MS5QbG'
    'FuUgRwbGFu');

@$core.Deprecated('Use listPlansRequestDescriptor instead')
const ListPlansRequest$json = {
  '1': 'ListPlansRequest',
  '2': [
    {
      '1': 'filter',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PlanListFilter',
      '10': 'filter'
    },
    {'1': 'include_declined', '3': 2, '4': 1, '5': 8, '10': 'includeDeclined'},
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

/// Descriptor for `ListPlansRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPlansRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0UGxhbnNSZXF1ZXN0EjcKBmZpbHRlchgBIAEoDjIfLnRva3VseS5wbGFucy52MS5QbG'
    'FuTGlzdEZpbHRlclIGZmlsdGVyEikKEGluY2x1ZGVfZGVjbGluZWQYAiABKAhSD2luY2x1ZGVE'
    'ZWNsaW5lZBIxCgRwYWdlGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcG'
    'FnZQ==');

@$core.Deprecated('Use listPlansResponseDescriptor instead')
const ListPlansResponse$json = {
  '1': 'ListPlansResponse',
  '2': [
    {
      '1': 'plans',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plans'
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

/// Descriptor for `ListPlansResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPlansResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0UGxhbnNSZXNwb25zZRIrCgVwbGFucxgBIAMoCzIVLnRva3VseS5wbGFucy52MS5QbG'
    'FuUgVwbGFucxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFn'
    'ZQ==');

@$core.Deprecated('Use inviteToPlanRequestDescriptor instead')
const InviteToPlanRequest$json = {
  '1': 'InviteToPlanRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '10': 'userIds'},
  ],
};

/// Descriptor for `InviteToPlanRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToPlanRequestDescriptor = $convert.base64Decode(
    'ChNJbnZpdGVUb1BsYW5SZXF1ZXN0EhcKB3BsYW5faWQYASABKAlSBnBsYW5JZBIZCgh1c2VyX2'
    'lkcxgCIAMoCVIHdXNlcklkcw==');

@$core.Deprecated('Use inviteToPlanResponseDescriptor instead')
const InviteToPlanResponse$json = {
  '1': 'InviteToPlanResponse',
  '2': [
    {
      '1': 'plan',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
    {'1': 'invited_count', '3': 2, '4': 1, '5': 5, '10': 'invitedCount'},
  ],
};

/// Descriptor for `InviteToPlanResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToPlanResponseDescriptor = $convert.base64Decode(
    'ChRJbnZpdGVUb1BsYW5SZXNwb25zZRIpCgRwbGFuGAEgASgLMhUudG9rdWx5LnBsYW5zLnYxLl'
    'BsYW5SBHBsYW4SIwoNaW52aXRlZF9jb3VudBgCIAEoBVIMaW52aXRlZENvdW50');

@$core.Deprecated('Use removePlanParticipantRequestDescriptor instead')
const RemovePlanParticipantRequest$json = {
  '1': 'RemovePlanParticipantRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemovePlanParticipantRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removePlanParticipantRequestDescriptor =
    $convert.base64Decode(
        'ChxSZW1vdmVQbGFuUGFydGljaXBhbnRSZXF1ZXN0EhcKB3BsYW5faWQYASABKAlSBnBsYW5JZB'
        'IXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use removePlanParticipantResponseDescriptor instead')
const RemovePlanParticipantResponse$json = {
  '1': 'RemovePlanParticipantResponse',
  '2': [
    {
      '1': 'plan',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
  ],
};

/// Descriptor for `RemovePlanParticipantResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removePlanParticipantResponseDescriptor =
    $convert.base64Decode(
        'Ch1SZW1vdmVQbGFuUGFydGljaXBhbnRSZXNwb25zZRIpCgRwbGFuGAEgASgLMhUudG9rdWx5Ln'
        'BsYW5zLnYxLlBsYW5SBHBsYW4=');

@$core.Deprecated('Use leavePlanRequestDescriptor instead')
const LeavePlanRequest$json = {
  '1': 'LeavePlanRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
  ],
};

/// Descriptor for `LeavePlanRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leavePlanRequestDescriptor = $convert.base64Decode(
    'ChBMZWF2ZVBsYW5SZXF1ZXN0EhcKB3BsYW5faWQYASABKAlSBnBsYW5JZA==');

@$core.Deprecated('Use leavePlanResponseDescriptor instead')
const LeavePlanResponse$json = {
  '1': 'LeavePlanResponse',
};

/// Descriptor for `LeavePlanResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leavePlanResponseDescriptor =
    $convert.base64Decode('ChFMZWF2ZVBsYW5SZXNwb25zZQ==');

@$core.Deprecated('Use setPlanRoleRequestDescriptor instead')
const SetPlanRoleRequest$json = {
  '1': 'SetPlanRoleRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'role',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PlanRole',
      '8': {},
      '10': 'role'
    },
  ],
};

/// Descriptor for `SetPlanRoleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPlanRoleRequestDescriptor = $convert.base64Decode(
    'ChJTZXRQbGFuUm9sZVJlcXVlc3QSFwoHcGxhbl9pZBgBIAEoCVIGcGxhbklkEhcKB3VzZXJfaW'
    'QYAiABKAlSBnVzZXJJZBJJCgRyb2xlGAMgASgOMhkudG9rdWx5LnBsYW5zLnYxLlBsYW5Sb2xl'
    'Qhq6SAeCAQQQASAAgrUYDFJPTEVfSU5WQUxJRFIEcm9sZQ==');

@$core.Deprecated('Use setPlanRoleResponseDescriptor instead')
const SetPlanRoleResponse$json = {
  '1': 'SetPlanRoleResponse',
  '2': [
    {
      '1': 'plan',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
  ],
};

/// Descriptor for `SetPlanRoleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPlanRoleResponseDescriptor = $convert.base64Decode(
    'ChNTZXRQbGFuUm9sZVJlc3BvbnNlEikKBHBsYW4YASABKAsyFS50b2t1bHkucGxhbnMudjEuUG'
    'xhblIEcGxhbg==');

@$core.Deprecated('Use respondToPlanRequestDescriptor instead')
const RespondToPlanRequest$json = {
  '1': 'RespondToPlanRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {
      '1': 'rsvp',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.Rsvp',
      '8': {},
      '10': 'rsvp'
    },
    {'1': 'comment', '3': 3, '4': 1, '5': 9, '10': 'comment'},
  ],
};

/// Descriptor for `RespondToPlanRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToPlanRequestDescriptor = $convert.base64Decode(
    'ChRSZXNwb25kVG9QbGFuUmVxdWVzdBIXCgdwbGFuX2lkGAEgASgJUgZwbGFuSWQSRwoEcnN2cB'
    'gCIAEoDjIVLnRva3VseS5wbGFucy52MS5Sc3ZwQhy6SAmCAQYYAhgDGASCtRgMUlNWUF9JTlZB'
    'TElEUgRyc3ZwEhgKB2NvbW1lbnQYAyABKAlSB2NvbW1lbnQ=');

@$core.Deprecated('Use respondToPlanResponseDescriptor instead')
const RespondToPlanResponse$json = {
  '1': 'RespondToPlanResponse',
  '2': [
    {
      '1': 'plan',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
    {
      '1': 'rsvp',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.Rsvp',
      '10': 'rsvp'
    },
  ],
};

/// Descriptor for `RespondToPlanResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToPlanResponseDescriptor = $convert.base64Decode(
    'ChVSZXNwb25kVG9QbGFuUmVzcG9uc2USKQoEcGxhbhgBIAEoCzIVLnRva3VseS5wbGFucy52MS'
    '5QbGFuUgRwbGFuEikKBHJzdnAYAiABKA4yFS50b2t1bHkucGxhbnMudjEuUnN2cFIEcnN2cA==');

@$core.Deprecated('Use checklistItemDescriptor instead')
const ChecklistItem$json = {
  '1': 'ChecklistItem',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'plan_id', '3': 2, '4': 1, '5': 9, '10': 'planId'},
    {
      '1': 'kind',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.ChecklistKind',
      '10': 'kind'
    },
    {'1': 'text', '3': 4, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'created_by_user_id',
      '3': 5,
      '4': 1,
      '5': 9,
      '10': 'createdByUserId'
    },
    {
      '1': 'claimed_by_user_id',
      '3': 6,
      '4': 1,
      '5': 9,
      '10': 'claimedByUserId'
    },
    {'1': 'done', '3': 7, '4': 1, '5': 8, '10': 'done'},
    {'1': 'done_by_user_id', '3': 8, '4': 1, '5': 9, '10': 'doneByUserId'},
    {
      '1': 'done_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'doneAt'
    },
    {
      '1': 'created_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `ChecklistItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checklistItemDescriptor = $convert.base64Decode(
    'Cg1DaGVja2xpc3RJdGVtEg4KAmlkGAEgASgJUgJpZBIXCgdwbGFuX2lkGAIgASgJUgZwbGFuSW'
    'QSMgoEa2luZBgDIAEoDjIeLnRva3VseS5wbGFucy52MS5DaGVja2xpc3RLaW5kUgRraW5kEhIK'
    'BHRleHQYBCABKAlSBHRleHQSKwoSY3JlYXRlZF9ieV91c2VyX2lkGAUgASgJUg9jcmVhdGVkQn'
    'lVc2VySWQSKwoSY2xhaW1lZF9ieV91c2VyX2lkGAYgASgJUg9jbGFpbWVkQnlVc2VySWQSEgoE'
    'ZG9uZRgHIAEoCFIEZG9uZRIlCg9kb25lX2J5X3VzZXJfaWQYCCABKAlSDGRvbmVCeVVzZXJJZB'
    'IzCgdkb25lX2F0GAkgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIGZG9uZUF0EjkK'
    'CmNyZWF0ZWRfYXQYCiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQX'
    'Q=');

@$core.Deprecated('Use addChecklistItemRequestDescriptor instead')
const AddChecklistItemRequest$json = {
  '1': 'AddChecklistItemRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.ChecklistKind',
      '10': 'kind'
    },
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
  ],
};

/// Descriptor for `AddChecklistItemRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addChecklistItemRequestDescriptor = $convert.base64Decode(
    'ChdBZGRDaGVja2xpc3RJdGVtUmVxdWVzdBIXCgdwbGFuX2lkGAEgASgJUgZwbGFuSWQSMgoEa2'
    'luZBgCIAEoDjIeLnRva3VseS5wbGFucy52MS5DaGVja2xpc3RLaW5kUgRraW5kEhIKBHRleHQY'
    'AyABKAlSBHRleHQ=');

@$core.Deprecated('Use addChecklistItemResponseDescriptor instead')
const AddChecklistItemResponse$json = {
  '1': 'AddChecklistItemResponse',
  '2': [
    {
      '1': 'item',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.ChecklistItem',
      '10': 'item'
    },
  ],
};

/// Descriptor for `AddChecklistItemResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addChecklistItemResponseDescriptor =
    $convert.base64Decode(
        'ChhBZGRDaGVja2xpc3RJdGVtUmVzcG9uc2USMgoEaXRlbRgBIAEoCzIeLnRva3VseS5wbGFucy'
        '52MS5DaGVja2xpc3RJdGVtUgRpdGVt');

@$core.Deprecated('Use updateChecklistItemRequestDescriptor instead')
const UpdateChecklistItemRequest$json = {
  '1': 'UpdateChecklistItemRequest',
  '2': [
    {'1': 'item_id', '3': 1, '4': 1, '5': 9, '10': 'itemId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'text', '17': true},
    {
      '1': 'kind',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.ChecklistKind',
      '9': 1,
      '10': 'kind',
      '17': true
    },
    {
      '1': 'claimed',
      '3': 4,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'claimed',
      '17': true
    },
    {'1': 'done', '3': 5, '4': 1, '5': 8, '9': 3, '10': 'done', '17': true},
  ],
  '8': [
    {'1': '_text'},
    {'1': '_kind'},
    {'1': '_claimed'},
    {'1': '_done'},
  ],
};

/// Descriptor for `UpdateChecklistItemRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChecklistItemRequestDescriptor = $convert.base64Decode(
    'ChpVcGRhdGVDaGVja2xpc3RJdGVtUmVxdWVzdBIXCgdpdGVtX2lkGAEgASgJUgZpdGVtSWQSFw'
    'oEdGV4dBgCIAEoCUgAUgR0ZXh0iAEBEjcKBGtpbmQYAyABKA4yHi50b2t1bHkucGxhbnMudjEu'
    'Q2hlY2tsaXN0S2luZEgBUgRraW5kiAEBEh0KB2NsYWltZWQYBCABKAhIAlIHY2xhaW1lZIgBAR'
    'IXCgRkb25lGAUgASgISANSBGRvbmWIAQFCBwoFX3RleHRCBwoFX2tpbmRCCgoIX2NsYWltZWRC'
    'BwoFX2RvbmU=');

@$core.Deprecated('Use updateChecklistItemResponseDescriptor instead')
const UpdateChecklistItemResponse$json = {
  '1': 'UpdateChecklistItemResponse',
  '2': [
    {
      '1': 'item',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.ChecklistItem',
      '10': 'item'
    },
  ],
};

/// Descriptor for `UpdateChecklistItemResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChecklistItemResponseDescriptor =
    $convert.base64Decode(
        'ChtVcGRhdGVDaGVja2xpc3RJdGVtUmVzcG9uc2USMgoEaXRlbRgBIAEoCzIeLnRva3VseS5wbG'
        'Fucy52MS5DaGVja2xpc3RJdGVtUgRpdGVt');

@$core.Deprecated('Use removeChecklistItemRequestDescriptor instead')
const RemoveChecklistItemRequest$json = {
  '1': 'RemoveChecklistItemRequest',
  '2': [
    {'1': 'item_id', '3': 1, '4': 1, '5': 9, '10': 'itemId'},
  ],
};

/// Descriptor for `RemoveChecklistItemRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeChecklistItemRequestDescriptor =
    $convert.base64Decode(
        'ChpSZW1vdmVDaGVja2xpc3RJdGVtUmVxdWVzdBIXCgdpdGVtX2lkGAEgASgJUgZpdGVtSWQ=');

@$core.Deprecated('Use removeChecklistItemResponseDescriptor instead')
const RemoveChecklistItemResponse$json = {
  '1': 'RemoveChecklistItemResponse',
};

/// Descriptor for `RemoveChecklistItemResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeChecklistItemResponseDescriptor =
    $convert.base64Decode('ChtSZW1vdmVDaGVja2xpc3RJdGVtUmVzcG9uc2U=');

@$core.Deprecated('Use expenseShareDescriptor instead')
const ExpenseShare$json = {
  '1': 'ExpenseShare',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'amount', '3': 2, '4': 1, '5': 3, '10': 'amount'},
    {'1': 'weight', '3': 3, '4': 1, '5': 5, '10': 'weight'},
  ],
};

/// Descriptor for `ExpenseShare`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List expenseShareDescriptor = $convert.base64Decode(
    'CgxFeHBlbnNlU2hhcmUSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEhYKBmFtb3VudBgCIAEoA1'
    'IGYW1vdW50EhYKBndlaWdodBgDIAEoBVIGd2VpZ2h0');

@$core.Deprecated('Use expenseDescriptor instead')
const Expense$json = {
  '1': 'Expense',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'plan_id', '3': 2, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'amount', '3': 4, '4': 1, '5': 3, '10': 'amount'},
    {'1': 'currency', '3': 5, '4': 1, '5': 9, '10': 'currency'},
    {'1': 'paid_by_user_id', '3': 6, '4': 1, '5': 9, '10': 'paidByUserId'},
    {
      '1': 'method',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.SplitMethod',
      '10': 'method'
    },
    {
      '1': 'shares',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.ExpenseShare',
      '10': 'shares'
    },
    {
      '1': 'created_by_user_id',
      '3': 9,
      '4': 1,
      '5': 9,
      '10': 'createdByUserId'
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
      '1': 'updated_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `Expense`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List expenseDescriptor = $convert.base64Decode(
    'CgdFeHBlbnNlEg4KAmlkGAEgASgJUgJpZBIXCgdwbGFuX2lkGAIgASgJUgZwbGFuSWQSFAoFdG'
    'l0bGUYAyABKAlSBXRpdGxlEhYKBmFtb3VudBgEIAEoA1IGYW1vdW50EhoKCGN1cnJlbmN5GAUg'
    'ASgJUghjdXJyZW5jeRIlCg9wYWlkX2J5X3VzZXJfaWQYBiABKAlSDHBhaWRCeVVzZXJJZBI0Cg'
    'ZtZXRob2QYByABKA4yHC50b2t1bHkucGxhbnMudjEuU3BsaXRNZXRob2RSBm1ldGhvZBI1CgZz'
    'aGFyZXMYCCADKAsyHS50b2t1bHkucGxhbnMudjEuRXhwZW5zZVNoYXJlUgZzaGFyZXMSKwoSY3'
    'JlYXRlZF9ieV91c2VyX2lkGAkgASgJUg9jcmVhdGVkQnlVc2VySWQSOQoKY3JlYXRlZF9hdBgK'
    'IAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBI5Cgp1cGRhdGVkX2'
    'F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJdXBkYXRlZEF0');

@$core.Deprecated('Use expenseInputDescriptor instead')
const ExpenseInput$json = {
  '1': 'ExpenseInput',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'amount', '3': 2, '4': 1, '5': 3, '10': 'amount'},
    {'1': 'currency', '3': 3, '4': 1, '5': 9, '10': 'currency'},
    {'1': 'paid_by_user_id', '3': 4, '4': 1, '5': 9, '10': 'paidByUserId'},
    {
      '1': 'method',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.SplitMethod',
      '10': 'method'
    },
    {
      '1': 'shares',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.ExpenseShare',
      '10': 'shares'
    },
  ],
};

/// Descriptor for `ExpenseInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List expenseInputDescriptor = $convert.base64Decode(
    'CgxFeHBlbnNlSW5wdXQSFAoFdGl0bGUYASABKAlSBXRpdGxlEhYKBmFtb3VudBgCIAEoA1IGYW'
    '1vdW50EhoKCGN1cnJlbmN5GAMgASgJUghjdXJyZW5jeRIlCg9wYWlkX2J5X3VzZXJfaWQYBCAB'
    'KAlSDHBhaWRCeVVzZXJJZBI0CgZtZXRob2QYBSABKA4yHC50b2t1bHkucGxhbnMudjEuU3BsaX'
    'RNZXRob2RSBm1ldGhvZBI1CgZzaGFyZXMYBiADKAsyHS50b2t1bHkucGxhbnMudjEuRXhwZW5z'
    'ZVNoYXJlUgZzaGFyZXM=');

@$core.Deprecated('Use addExpenseRequestDescriptor instead')
const AddExpenseRequest$json = {
  '1': 'AddExpenseRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {
      '1': 'expense',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.ExpenseInput',
      '10': 'expense'
    },
  ],
};

/// Descriptor for `AddExpenseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addExpenseRequestDescriptor = $convert.base64Decode(
    'ChFBZGRFeHBlbnNlUmVxdWVzdBIXCgdwbGFuX2lkGAEgASgJUgZwbGFuSWQSNwoHZXhwZW5zZR'
    'gCIAEoCzIdLnRva3VseS5wbGFucy52MS5FeHBlbnNlSW5wdXRSB2V4cGVuc2U=');

@$core.Deprecated('Use addExpenseResponseDescriptor instead')
const AddExpenseResponse$json = {
  '1': 'AddExpenseResponse',
  '2': [
    {
      '1': 'expense',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Expense',
      '10': 'expense'
    },
  ],
};

/// Descriptor for `AddExpenseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addExpenseResponseDescriptor = $convert.base64Decode(
    'ChJBZGRFeHBlbnNlUmVzcG9uc2USMgoHZXhwZW5zZRgBIAEoCzIYLnRva3VseS5wbGFucy52MS'
    '5FeHBlbnNlUgdleHBlbnNl');

@$core.Deprecated('Use updateExpenseRequestDescriptor instead')
const UpdateExpenseRequest$json = {
  '1': 'UpdateExpenseRequest',
  '2': [
    {'1': 'expense_id', '3': 1, '4': 1, '5': 9, '10': 'expenseId'},
    {
      '1': 'expense',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.ExpenseInput',
      '10': 'expense'
    },
  ],
};

/// Descriptor for `UpdateExpenseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateExpenseRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVFeHBlbnNlUmVxdWVzdBIdCgpleHBlbnNlX2lkGAEgASgJUglleHBlbnNlSWQSNw'
    'oHZXhwZW5zZRgCIAEoCzIdLnRva3VseS5wbGFucy52MS5FeHBlbnNlSW5wdXRSB2V4cGVuc2U=');

@$core.Deprecated('Use updateExpenseResponseDescriptor instead')
const UpdateExpenseResponse$json = {
  '1': 'UpdateExpenseResponse',
  '2': [
    {
      '1': 'expense',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Expense',
      '10': 'expense'
    },
  ],
};

/// Descriptor for `UpdateExpenseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateExpenseResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVFeHBlbnNlUmVzcG9uc2USMgoHZXhwZW5zZRgBIAEoCzIYLnRva3VseS5wbGFucy'
    '52MS5FeHBlbnNlUgdleHBlbnNl');

@$core.Deprecated('Use removeExpenseRequestDescriptor instead')
const RemoveExpenseRequest$json = {
  '1': 'RemoveExpenseRequest',
  '2': [
    {'1': 'expense_id', '3': 1, '4': 1, '5': 9, '10': 'expenseId'},
  ],
};

/// Descriptor for `RemoveExpenseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeExpenseRequestDescriptor = $convert.base64Decode(
    'ChRSZW1vdmVFeHBlbnNlUmVxdWVzdBIdCgpleHBlbnNlX2lkGAEgASgJUglleHBlbnNlSWQ=');

@$core.Deprecated('Use removeExpenseResponseDescriptor instead')
const RemoveExpenseResponse$json = {
  '1': 'RemoveExpenseResponse',
};

/// Descriptor for `RemoveExpenseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeExpenseResponseDescriptor =
    $convert.base64Decode('ChVSZW1vdmVFeHBlbnNlUmVzcG9uc2U=');

@$core.Deprecated('Use listExpensesRequestDescriptor instead')
const ListExpensesRequest$json = {
  '1': 'ListExpensesRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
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

/// Descriptor for `ListExpensesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listExpensesRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0RXhwZW5zZXNSZXF1ZXN0EhcKB3BsYW5faWQYASABKAlSBnBsYW5JZBIxCgRwYWdlGA'
    'IgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listExpensesResponseDescriptor instead')
const ListExpensesResponse$json = {
  '1': 'ListExpensesResponse',
  '2': [
    {
      '1': 'expenses',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Expense',
      '10': 'expenses'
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

/// Descriptor for `ListExpensesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listExpensesResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0RXhwZW5zZXNSZXNwb25zZRI0CghleHBlbnNlcxgBIAMoCzIYLnRva3VseS5wbGFucy'
    '52MS5FeHBlbnNlUghleHBlbnNlcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use balanceDescriptor instead')
const Balance$json = {
  '1': 'Balance',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'paid', '3': 2, '4': 1, '5': 3, '10': 'paid'},
    {'1': 'owed', '3': 3, '4': 1, '5': 3, '10': 'owed'},
    {'1': 'sent', '3': 4, '4': 1, '5': 3, '10': 'sent'},
    {'1': 'received', '3': 5, '4': 1, '5': 3, '10': 'received'},
    {'1': 'net', '3': 6, '4': 1, '5': 3, '10': 'net'},
  ],
};

/// Descriptor for `Balance`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List balanceDescriptor = $convert.base64Decode(
    'CgdCYWxhbmNlEhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBISCgRwYWlkGAIgASgDUgRwYWlkEh'
    'IKBG93ZWQYAyABKANSBG93ZWQSEgoEc2VudBgEIAEoA1IEc2VudBIaCghyZWNlaXZlZBgFIAEo'
    'A1IIcmVjZWl2ZWQSEAoDbmV0GAYgASgDUgNuZXQ=');

@$core.Deprecated('Use transferDescriptor instead')
const Transfer$json = {
  '1': 'Transfer',
  '2': [
    {'1': 'from_user_id', '3': 1, '4': 1, '5': 9, '10': 'fromUserId'},
    {'1': 'to_user_id', '3': 2, '4': 1, '5': 9, '10': 'toUserId'},
    {'1': 'amount', '3': 3, '4': 1, '5': 3, '10': 'amount'},
  ],
};

/// Descriptor for `Transfer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List transferDescriptor = $convert.base64Decode(
    'CghUcmFuc2ZlchIgCgxmcm9tX3VzZXJfaWQYASABKAlSCmZyb21Vc2VySWQSHAoKdG9fdXNlcl'
    '9pZBgCIAEoCVIIdG9Vc2VySWQSFgoGYW1vdW50GAMgASgDUgZhbW91bnQ=');

@$core.Deprecated('Use settlementDescriptor instead')
const Settlement$json = {
  '1': 'Settlement',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'plan_id', '3': 2, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'from_user_id', '3': 3, '4': 1, '5': 9, '10': 'fromUserId'},
    {'1': 'to_user_id', '3': 4, '4': 1, '5': 9, '10': 'toUserId'},
    {'1': 'amount', '3': 5, '4': 1, '5': 3, '10': 'amount'},
    {'1': 'currency', '3': 6, '4': 1, '5': 9, '10': 'currency'},
    {
      '1': 'recorded_by_user_id',
      '3': 7,
      '4': 1,
      '5': 9,
      '10': 'recordedByUserId'
    },
    {
      '1': 'created_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'removed_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'removedAt'
    },
    {
      '1': 'removed_by_user_id',
      '3': 10,
      '4': 1,
      '5': 9,
      '10': 'removedByUserId'
    },
  ],
};

/// Descriptor for `Settlement`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List settlementDescriptor = $convert.base64Decode(
    'CgpTZXR0bGVtZW50Eg4KAmlkGAEgASgJUgJpZBIXCgdwbGFuX2lkGAIgASgJUgZwbGFuSWQSIA'
    'oMZnJvbV91c2VyX2lkGAMgASgJUgpmcm9tVXNlcklkEhwKCnRvX3VzZXJfaWQYBCABKAlSCHRv'
    'VXNlcklkEhYKBmFtb3VudBgFIAEoA1IGYW1vdW50EhoKCGN1cnJlbmN5GAYgASgJUghjdXJyZW'
    '5jeRItChNyZWNvcmRlZF9ieV91c2VyX2lkGAcgASgJUhByZWNvcmRlZEJ5VXNlcklkEjkKCmNy'
    'ZWF0ZWRfYXQYCCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSOQ'
    'oKcmVtb3ZlZF9hdBgJIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXJlbW92ZWRB'
    'dBIrChJyZW1vdmVkX2J5X3VzZXJfaWQYCiABKAlSD3JlbW92ZWRCeVVzZXJJZA==');

@$core.Deprecated('Use currencySplitDescriptor instead')
const CurrencySplit$json = {
  '1': 'CurrencySplit',
  '2': [
    {'1': 'currency', '3': 1, '4': 1, '5': 9, '10': 'currency'},
    {'1': 'total', '3': 2, '4': 1, '5': 3, '10': 'total'},
    {
      '1': 'balances',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Balance',
      '10': 'balances'
    },
    {
      '1': 'transfers',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Transfer',
      '10': 'transfers'
    },
  ],
};

/// Descriptor for `CurrencySplit`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List currencySplitDescriptor = $convert.base64Decode(
    'Cg1DdXJyZW5jeVNwbGl0EhoKCGN1cnJlbmN5GAEgASgJUghjdXJyZW5jeRIUCgV0b3RhbBgCIA'
    'EoA1IFdG90YWwSNAoIYmFsYW5jZXMYAyADKAsyGC50b2t1bHkucGxhbnMudjEuQmFsYW5jZVII'
    'YmFsYW5jZXMSNwoJdHJhbnNmZXJzGAQgAygLMhkudG9rdWx5LnBsYW5zLnYxLlRyYW5zZmVyUg'
    'l0cmFuc2ZlcnM=');

@$core.Deprecated('Use getSplitRequestDescriptor instead')
const GetSplitRequest$json = {
  '1': 'GetSplitRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
  ],
};

/// Descriptor for `GetSplitRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSplitRequestDescriptor = $convert
    .base64Decode('Cg9HZXRTcGxpdFJlcXVlc3QSFwoHcGxhbl9pZBgBIAEoCVIGcGxhbklk');

@$core.Deprecated('Use getSplitResponseDescriptor instead')
const GetSplitResponse$json = {
  '1': 'GetSplitResponse',
  '2': [
    {
      '1': 'splits',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.CurrencySplit',
      '10': 'splits'
    },
    {
      '1': 'settlements',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Settlement',
      '10': 'settlements'
    },
    {
      '1': 'removed_settlements',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Settlement',
      '10': 'removedSettlements'
    },
  ],
};

/// Descriptor for `GetSplitResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSplitResponseDescriptor = $convert.base64Decode(
    'ChBHZXRTcGxpdFJlc3BvbnNlEjYKBnNwbGl0cxgBIAMoCzIeLnRva3VseS5wbGFucy52MS5DdX'
    'JyZW5jeVNwbGl0UgZzcGxpdHMSPQoLc2V0dGxlbWVudHMYAiADKAsyGy50b2t1bHkucGxhbnMu'
    'djEuU2V0dGxlbWVudFILc2V0dGxlbWVudHMSTAoTcmVtb3ZlZF9zZXR0bGVtZW50cxgDIAMoCz'
    'IbLnRva3VseS5wbGFucy52MS5TZXR0bGVtZW50UhJyZW1vdmVkU2V0dGxlbWVudHM=');

@$core.Deprecated('Use settleTransferRequestDescriptor instead')
const SettleTransferRequest$json = {
  '1': 'SettleTransferRequest',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'from_user_id', '3': 2, '4': 1, '5': 9, '10': 'fromUserId'},
    {'1': 'to_user_id', '3': 3, '4': 1, '5': 9, '10': 'toUserId'},
    {'1': 'amount', '3': 4, '4': 1, '5': 3, '10': 'amount'},
    {'1': 'currency', '3': 5, '4': 1, '5': 9, '10': 'currency'},
  ],
};

/// Descriptor for `SettleTransferRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List settleTransferRequestDescriptor = $convert.base64Decode(
    'ChVTZXR0bGVUcmFuc2ZlclJlcXVlc3QSFwoHcGxhbl9pZBgBIAEoCVIGcGxhbklkEiAKDGZyb2'
    '1fdXNlcl9pZBgCIAEoCVIKZnJvbVVzZXJJZBIcCgp0b191c2VyX2lkGAMgASgJUgh0b1VzZXJJ'
    'ZBIWCgZhbW91bnQYBCABKANSBmFtb3VudBIaCghjdXJyZW5jeRgFIAEoCVIIY3VycmVuY3k=');

@$core.Deprecated('Use settleTransferResponseDescriptor instead')
const SettleTransferResponse$json = {
  '1': 'SettleTransferResponse',
  '2': [
    {
      '1': 'settlement',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Settlement',
      '10': 'settlement'
    },
  ],
};

/// Descriptor for `SettleTransferResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List settleTransferResponseDescriptor =
    $convert.base64Decode(
        'ChZTZXR0bGVUcmFuc2ZlclJlc3BvbnNlEjsKCnNldHRsZW1lbnQYASABKAsyGy50b2t1bHkucG'
        'xhbnMudjEuU2V0dGxlbWVudFIKc2V0dGxlbWVudA==');

@$core.Deprecated('Use removeSettlementRequestDescriptor instead')
const RemoveSettlementRequest$json = {
  '1': 'RemoveSettlementRequest',
  '2': [
    {'1': 'settlement_id', '3': 1, '4': 1, '5': 9, '10': 'settlementId'},
  ],
};

/// Descriptor for `RemoveSettlementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeSettlementRequestDescriptor =
    $convert.base64Decode(
        'ChdSZW1vdmVTZXR0bGVtZW50UmVxdWVzdBIjCg1zZXR0bGVtZW50X2lkGAEgASgJUgxzZXR0bG'
        'VtZW50SWQ=');

@$core.Deprecated('Use removeSettlementResponseDescriptor instead')
const RemoveSettlementResponse$json = {
  '1': 'RemoveSettlementResponse',
};

/// Descriptor for `RemoveSettlementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeSettlementResponseDescriptor =
    $convert.base64Decode('ChhSZW1vdmVTZXR0bGVtZW50UmVzcG9uc2U=');

@$core.Deprecated('Use pollSlotInputDescriptor instead')
const PollSlotInput$json = {
  '1': 'PollSlotInput',
  '2': [
    {
      '1': 'start_at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '9': 0,
      '10': 'startAt'
    },
    {'1': 'date', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'date'},
    {
      '1': 'end_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endAt'
    },
  ],
  '8': [
    {'1': 'start'},
  ],
};

/// Descriptor for `PollSlotInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollSlotInputDescriptor = $convert.base64Decode(
    'Cg1Qb2xsU2xvdElucHV0EjcKCHN0YXJ0X2F0GAEgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbW'
    'VzdGFtcEgAUgdzdGFydEF0EhQKBGRhdGUYAiABKAlIAFIEZGF0ZRIxCgZlbmRfYXQYAyABKAsy'
    'Gi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgVlbmRBdEIHCgVzdGFydA==');

@$core.Deprecated('Use pollSlotDescriptor instead')
const PollSlot$json = {
  '1': 'PollSlot',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'start_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '9': 0,
      '10': 'startAt'
    },
    {'1': 'date', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'date'},
    {
      '1': 'end_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endAt'
    },
    {'1': 'yes_count', '3': 5, '4': 1, '5': 5, '10': 'yesCount'},
    {'1': 'maybe_count', '3': 6, '4': 1, '5': 5, '10': 'maybeCount'},
    {'1': 'no_count', '3': 7, '4': 1, '5': 5, '10': 'noCount'},
    {
      '1': 'my_answer',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PollAnswer',
      '10': 'myAnswer'
    },
  ],
  '8': [
    {'1': 'start'},
  ],
};

/// Descriptor for `PollSlot`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollSlotDescriptor = $convert.base64Decode(
    'CghQb2xsU2xvdBIOCgJpZBgBIAEoCVICaWQSNwoIc3RhcnRfYXQYAiABKAsyGi5nb29nbGUucH'
    'JvdG9idWYuVGltZXN0YW1wSABSB3N0YXJ0QXQSFAoEZGF0ZRgDIAEoCUgAUgRkYXRlEjEKBmVu'
    'ZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBWVuZEF0EhsKCXllc19jb3'
    'VudBgFIAEoBVIIeWVzQ291bnQSHwoLbWF5YmVfY291bnQYBiABKAVSCm1heWJlQ291bnQSGQoI'
    'bm9fY291bnQYByABKAVSB25vQ291bnQSOAoJbXlfYW5zd2VyGAggASgOMhsudG9rdWx5LnBsYW'
    '5zLnYxLlBvbGxBbnN3ZXJSCG15QW5zd2VyQgcKBXN0YXJ0');

@$core.Deprecated('Use slotAnswerDescriptor instead')
const SlotAnswer$json = {
  '1': 'SlotAnswer',
  '2': [
    {'1': 'slot_id', '3': 1, '4': 1, '5': 9, '10': 'slotId'},
    {
      '1': 'answer',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PollAnswer',
      '10': 'answer'
    },
  ],
};

/// Descriptor for `SlotAnswer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List slotAnswerDescriptor = $convert.base64Decode(
    'CgpTbG90QW5zd2VyEhcKB3Nsb3RfaWQYASABKAlSBnNsb3RJZBIzCgZhbnN3ZXIYAiABKA4yGy'
    '50b2t1bHkucGxhbnMudjEuUG9sbEFuc3dlclIGYW5zd2Vy');

@$core.Deprecated('Use pollParticipantDescriptor instead')
const PollParticipant$json = {
  '1': 'PollParticipant',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'invited', '3': 2, '4': 1, '5': 8, '10': 'invited'},
    {
      '1': 'answers',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.SlotAnswer',
      '10': 'answers'
    },
    {'1': 'comment', '3': 4, '4': 1, '5': 9, '10': 'comment'},
    {
      '1': 'answered_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'answeredAt'
    },
  ],
  '9': [
    {'1': 6, '2': 7},
  ],
  '10': ['hidden'],
};

/// Descriptor for `PollParticipant`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollParticipantDescriptor = $convert.base64Decode(
    'Cg9Qb2xsUGFydGljaXBhbnQSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlcl'
    'N1bW1hcnlSBHVzZXISGAoHaW52aXRlZBgCIAEoCFIHaW52aXRlZBI1CgdhbnN3ZXJzGAMgAygL'
    'MhsudG9rdWx5LnBsYW5zLnYxLlNsb3RBbnN3ZXJSB2Fuc3dlcnMSGAoHY29tbWVudBgEIAEoCV'
    'IHY29tbWVudBI7CgthbnN3ZXJlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCmFuc3dlcmVkQXRKBAgGEAdSBmhpZGRlbg==');

@$core.Deprecated('Use pollDescriptor instead')
const Poll$json = {
  '1': 'Poll',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'short_id', '3': 2, '4': 1, '5': 9, '10': 'shortId'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'creator',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'creator'
    },
    {'1': 'time_zone', '3': 6, '4': 1, '5': 9, '10': 'timeZone'},
    {
      '1': 'slots',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.PollSlot',
      '10': 'slots'
    },
    {
      '1': 'status',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PollStatus',
      '10': 'status'
    },
    {'1': 'open_to_friends', '3': 9, '4': 1, '5': 8, '10': 'openToFriends'},
    {
      '1': 'deadline',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'deadline'
    },
    {
      '1': 'participants',
      '3': 11,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.PollParticipant',
      '10': 'participants'
    },
    {
      '1': 'participant_count',
      '3': 12,
      '4': 1,
      '5': 5,
      '10': 'participantCount'
    },
    {'1': 'answered_count', '3': 13, '4': 1, '5': 5, '10': 'answeredCount'},
    {'1': 'best_slot_id', '3': 14, '4': 1, '5': 9, '10': 'bestSlotId'},
    {'1': 'final_slot_id', '3': 15, '4': 1, '5': 9, '10': 'finalSlotId'},
    {'1': 'plan_id', '3': 16, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'mine', '3': 17, '4': 1, '5': 8, '10': 'mine'},
    {'1': 'answered_by_me', '3': 18, '4': 1, '5': 8, '10': 'answeredByMe'},
    {
      '1': 'created_at',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 20,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `Poll`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollDescriptor = $convert.base64Decode(
    'CgRQb2xsEg4KAmlkGAEgASgJUgJpZBIZCghzaG9ydF9pZBgCIAEoCVIHc2hvcnRJZBIUCgV0aX'
    'RsZRgDIAEoCVIFdGl0bGUSIAoLZGVzY3JpcHRpb24YBCABKAlSC2Rlc2NyaXB0aW9uEjcKB2Ny'
    'ZWF0b3IYBSABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgdjcmVhdG9yEhsKCX'
    'RpbWVfem9uZRgGIAEoCVIIdGltZVpvbmUSLwoFc2xvdHMYByADKAsyGS50b2t1bHkucGxhbnMu'
    'djEuUG9sbFNsb3RSBXNsb3RzEjMKBnN0YXR1cxgIIAEoDjIbLnRva3VseS5wbGFucy52MS5Qb2'
    'xsU3RhdHVzUgZzdGF0dXMSJgoPb3Blbl90b19mcmllbmRzGAkgASgIUg1vcGVuVG9GcmllbmRz'
    'EjYKCGRlYWRsaW5lGAogASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIZGVhZGxpbm'
    'USRAoMcGFydGljaXBhbnRzGAsgAygLMiAudG9rdWx5LnBsYW5zLnYxLlBvbGxQYXJ0aWNpcGFu'
    'dFIMcGFydGljaXBhbnRzEisKEXBhcnRpY2lwYW50X2NvdW50GAwgASgFUhBwYXJ0aWNpcGFudE'
    'NvdW50EiUKDmFuc3dlcmVkX2NvdW50GA0gASgFUg1hbnN3ZXJlZENvdW50EiAKDGJlc3Rfc2xv'
    'dF9pZBgOIAEoCVIKYmVzdFNsb3RJZBIiCg1maW5hbF9zbG90X2lkGA8gASgJUgtmaW5hbFNsb3'
    'RJZBIXCgdwbGFuX2lkGBAgASgJUgZwbGFuSWQSEgoEbWluZRgRIAEoCFIEbWluZRIkCg5hbnN3'
    'ZXJlZF9ieV9tZRgSIAEoCFIMYW5zd2VyZWRCeU1lEjkKCmNyZWF0ZWRfYXQYEyABKAsyGi5nb2'
    '9nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSOQoKdXBkYXRlZF9hdBgUIAEoCzIa'
    'Lmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXVwZGF0ZWRBdA==');

@$core.Deprecated('Use createPollRequestDescriptor instead')
const CreatePollRequest$json = {
  '1': 'CreatePollRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'slots',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.PollSlotInput',
      '8': {},
      '10': 'slots'
    },
    {'1': 'invitee_ids', '3': 4, '4': 3, '5': 9, '10': 'inviteeIds'},
    {'1': 'open_to_friends', '3': 5, '4': 1, '5': 8, '10': 'openToFriends'},
    {
      '1': 'deadline',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'deadline'
    },
    {'1': 'time_zone', '3': 7, '4': 1, '5': 9, '10': 'timeZone'},
  ],
};

/// Descriptor for `CreatePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPollRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVQb2xsUmVxdWVzdBIUCgV0aXRsZRgBIAEoCVIFdGl0bGUSIAoLZGVzY3JpcHRpb2'
    '4YAiABKAlSC2Rlc2NyaXB0aW9uEnoKBXNsb3RzGAMgAygLMh4udG9rdWx5LnBsYW5zLnYxLlBv'
    'bGxTbG90SW5wdXRCRLpIB5IBBAgBEB6CtRgOU0xPVFNfUkVRVUlSRUSKtRgkChJyZXBlYXRlZC'
    '5tYXhfaXRlbXMSDlRPT19NQU5ZX1NMT1RTUgVzbG90cxIfCgtpbnZpdGVlX2lkcxgEIAMoCVIK'
    'aW52aXRlZUlkcxImCg9vcGVuX3RvX2ZyaWVuZHMYBSABKAhSDW9wZW5Ub0ZyaWVuZHMSNgoIZG'
    'VhZGxpbmUYBiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUghkZWFkbGluZRIbCgl0'
    'aW1lX3pvbmUYByABKAlSCHRpbWVab25l');

@$core.Deprecated('Use createPollResponseDescriptor instead')
const CreatePollResponse$json = {
  '1': 'CreatePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `CreatePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPollResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVQb2xsUmVzcG9uc2USKQoEcG9sbBgBIAEoCzIVLnRva3VseS5wbGFucy52MS5Qb2'
    'xsUgRwb2xs');

@$core.Deprecated('Use getPollRequestDescriptor instead')
const GetPollRequest$json = {
  '1': 'GetPollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `GetPollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPollRequestDescriptor = $convert
    .base64Decode('Cg5HZXRQb2xsUmVxdWVzdBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSWQ=');

@$core.Deprecated('Use getPollResponseDescriptor instead')
const GetPollResponse$json = {
  '1': 'GetPollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `GetPollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPollResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRQb2xsUmVzcG9uc2USKQoEcG9sbBgBIAEoCzIVLnRva3VseS5wbGFucy52MS5Qb2xsUg'
    'Rwb2xs');

@$core.Deprecated('Use updatePollRequestDescriptor instead')
const UpdatePollRequest$json = {
  '1': 'UpdatePollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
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
      '1': 'open_to_friends',
      '3': 4,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'openToFriends',
      '17': true
    },
    {
      '1': 'deadline',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'deadline'
    },
    {'1': 'clear_deadline', '3': 6, '4': 1, '5': 8, '10': 'clearDeadline'},
    {
      '1': 'add_slots',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.PollSlotInput',
      '10': 'addSlots'
    },
    {'1': 'remove_slot_ids', '3': 8, '4': 3, '5': 9, '10': 'removeSlotIds'},
  ],
  '8': [
    {'1': '_title'},
    {'1': '_description'},
    {'1': '_open_to_friends'},
  ],
};

/// Descriptor for `UpdatePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePollRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVQb2xsUmVxdWVzdBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSWQSGQoFdGl0bGUYAi'
    'ABKAlIAFIFdGl0bGWIAQESJQoLZGVzY3JpcHRpb24YAyABKAlIAVILZGVzY3JpcHRpb26IAQES'
    'KwoPb3Blbl90b19mcmllbmRzGAQgASgISAJSDW9wZW5Ub0ZyaWVuZHOIAQESNgoIZGVhZGxpbm'
    'UYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUghkZWFkbGluZRIlCg5jbGVhcl9k'
    'ZWFkbGluZRgGIAEoCFINY2xlYXJEZWFkbGluZRI7CglhZGRfc2xvdHMYByADKAsyHi50b2t1bH'
    'kucGxhbnMudjEuUG9sbFNsb3RJbnB1dFIIYWRkU2xvdHMSJgoPcmVtb3ZlX3Nsb3RfaWRzGAgg'
    'AygJUg1yZW1vdmVTbG90SWRzQggKBl90aXRsZUIOCgxfZGVzY3JpcHRpb25CEgoQX29wZW5fdG'
    '9fZnJpZW5kcw==');

@$core.Deprecated('Use updatePollResponseDescriptor instead')
const UpdatePollResponse$json = {
  '1': 'UpdatePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `UpdatePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePollResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVQb2xsUmVzcG9uc2USKQoEcG9sbBgBIAEoCzIVLnRva3VseS5wbGFucy52MS5Qb2'
    'xsUgRwb2xs');

@$core.Deprecated('Use listPollsRequestDescriptor instead')
const ListPollsRequest$json = {
  '1': 'ListPollsRequest',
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

/// Descriptor for `ListPollsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPollsRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0UG9sbHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2'
    'VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listPollsResponseDescriptor instead')
const ListPollsResponse$json = {
  '1': 'ListPollsResponse',
  '2': [
    {
      '1': 'polls',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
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
    'ChFMaXN0UG9sbHNSZXNwb25zZRIrCgVwb2xscxgBIAMoCzIVLnRva3VseS5wbGFucy52MS5Qb2'
    'xsUgVwb2xscxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFn'
    'ZQ==');

@$core.Deprecated('Use inviteToPollRequestDescriptor instead')
const InviteToPollRequest$json = {
  '1': 'InviteToPollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '10': 'userIds'},
  ],
};

/// Descriptor for `InviteToPollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToPollRequestDescriptor = $convert.base64Decode(
    'ChNJbnZpdGVUb1BvbGxSZXF1ZXN0EhcKB3BvbGxfaWQYASABKAlSBnBvbGxJZBIZCgh1c2VyX2'
    'lkcxgCIAMoCVIHdXNlcklkcw==');

@$core.Deprecated('Use inviteToPollResponseDescriptor instead')
const InviteToPollResponse$json = {
  '1': 'InviteToPollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
    {'1': 'invited_count', '3': 2, '4': 1, '5': 5, '10': 'invitedCount'},
  ],
};

/// Descriptor for `InviteToPollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteToPollResponseDescriptor = $convert.base64Decode(
    'ChRJbnZpdGVUb1BvbGxSZXNwb25zZRIpCgRwb2xsGAEgASgLMhUudG9rdWx5LnBsYW5zLnYxLl'
    'BvbGxSBHBvbGwSIwoNaW52aXRlZF9jb3VudBgCIAEoBVIMaW52aXRlZENvdW50');

@$core.Deprecated('Use answerPollRequestDescriptor instead')
const AnswerPollRequest$json = {
  '1': 'AnswerPollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
    {
      '1': 'answers',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.SlotAnswer',
      '10': 'answers'
    },
    {'1': 'comment', '3': 3, '4': 1, '5': 9, '10': 'comment'},
  ],
};

/// Descriptor for `AnswerPollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerPollRequestDescriptor = $convert.base64Decode(
    'ChFBbnN3ZXJQb2xsUmVxdWVzdBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSWQSNQoHYW5zd2Vycx'
    'gCIAMoCzIbLnRva3VseS5wbGFucy52MS5TbG90QW5zd2VyUgdhbnN3ZXJzEhgKB2NvbW1lbnQY'
    'AyABKAlSB2NvbW1lbnQ=');

@$core.Deprecated('Use answerPollResponseDescriptor instead')
const AnswerPollResponse$json = {
  '1': 'AnswerPollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `AnswerPollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerPollResponseDescriptor = $convert.base64Decode(
    'ChJBbnN3ZXJQb2xsUmVzcG9uc2USKQoEcG9sbBgBIAEoCzIVLnRva3VseS5wbGFucy52MS5Qb2'
    'xsUgRwb2xs');

@$core.Deprecated('Use closePollRequestDescriptor instead')
const ClosePollRequest$json = {
  '1': 'ClosePollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `ClosePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List closePollRequestDescriptor = $convert.base64Decode(
    'ChBDbG9zZVBvbGxSZXF1ZXN0EhcKB3BvbGxfaWQYASABKAlSBnBvbGxJZA==');

@$core.Deprecated('Use closePollResponseDescriptor instead')
const ClosePollResponse$json = {
  '1': 'ClosePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `ClosePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List closePollResponseDescriptor = $convert.base64Decode(
    'ChFDbG9zZVBvbGxSZXNwb25zZRIpCgRwb2xsGAEgASgLMhUudG9rdWx5LnBsYW5zLnYxLlBvbG'
    'xSBHBvbGw=');

@$core.Deprecated('Use reopenPollRequestDescriptor instead')
const ReopenPollRequest$json = {
  '1': 'ReopenPollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `ReopenPollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reopenPollRequestDescriptor = $convert.base64Decode(
    'ChFSZW9wZW5Qb2xsUmVxdWVzdBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSWQ=');

@$core.Deprecated('Use reopenPollResponseDescriptor instead')
const ReopenPollResponse$json = {
  '1': 'ReopenPollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `ReopenPollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reopenPollResponseDescriptor = $convert.base64Decode(
    'ChJSZW9wZW5Qb2xsUmVzcG9uc2USKQoEcG9sbBgBIAEoCzIVLnRva3VseS5wbGFucy52MS5Qb2'
    'xsUgRwb2xs');

@$core.Deprecated('Use finalizePollRequestDescriptor instead')
const FinalizePollRequest$json = {
  '1': 'FinalizePollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
    {'1': 'slot_id', '3': 2, '4': 1, '5': 9, '10': 'slotId'},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'place',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanPlace',
      '10': 'place'
    },
    {'1': 'description', '3': 5, '4': 1, '5': 9, '10': 'description'},
  ],
};

/// Descriptor for `FinalizePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List finalizePollRequestDescriptor = $convert.base64Decode(
    'ChNGaW5hbGl6ZVBvbGxSZXF1ZXN0EhcKB3BvbGxfaWQYASABKAlSBnBvbGxJZBIXCgdzbG90X2'
    'lkGAIgASgJUgZzbG90SWQSFAoFZW1vamkYAyABKAlSBWVtb2ppEjAKBXBsYWNlGAQgASgLMhou'
    'dG9rdWx5LnBsYW5zLnYxLlBsYW5QbGFjZVIFcGxhY2USIAoLZGVzY3JpcHRpb24YBSABKAlSC2'
    'Rlc2NyaXB0aW9u');

@$core.Deprecated('Use finalizePollResponseDescriptor instead')
const FinalizePollResponse$json = {
  '1': 'FinalizePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
    {
      '1': 'plan',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Plan',
      '10': 'plan'
    },
  ],
};

/// Descriptor for `FinalizePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List finalizePollResponseDescriptor = $convert.base64Decode(
    'ChRGaW5hbGl6ZVBvbGxSZXNwb25zZRIpCgRwb2xsGAEgASgLMhUudG9rdWx5LnBsYW5zLnYxLl'
    'BvbGxSBHBvbGwSKQoEcGxhbhgCIAEoCzIVLnRva3VseS5wbGFucy52MS5QbGFuUgRwbGFu');

@$core.Deprecated('Use deletePollRequestDescriptor instead')
const DeletePollRequest$json = {
  '1': 'DeletePollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `DeletePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePollRequestDescriptor = $convert.base64Decode(
    'ChFEZWxldGVQb2xsUmVxdWVzdBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSWQ=');

@$core.Deprecated('Use deletePollResponseDescriptor instead')
const DeletePollResponse$json = {
  '1': 'DeletePollResponse',
};

/// Descriptor for `DeletePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePollResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVQb2xsUmVzcG9uc2U=');

@$core.Deprecated('Use leavePollRequestDescriptor instead')
const LeavePollRequest$json = {
  '1': 'LeavePollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `LeavePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leavePollRequestDescriptor = $convert.base64Decode(
    'ChBMZWF2ZVBvbGxSZXF1ZXN0EhcKB3BvbGxfaWQYASABKAlSBnBvbGxJZA==');

@$core.Deprecated('Use leavePollResponseDescriptor instead')
const LeavePollResponse$json = {
  '1': 'LeavePollResponse',
};

/// Descriptor for `LeavePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leavePollResponseDescriptor =
    $convert.base64Decode('ChFMZWF2ZVBvbGxSZXNwb25zZQ==');

@$core.Deprecated('Use removePollParticipantRequestDescriptor instead')
const RemovePollParticipantRequest$json = {
  '1': 'RemovePollParticipantRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemovePollParticipantRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removePollParticipantRequestDescriptor =
    $convert.base64Decode(
        'ChxSZW1vdmVQb2xsUGFydGljaXBhbnRSZXF1ZXN0EhcKB3BvbGxfaWQYASABKAlSBnBvbGxJZB'
        'IXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use removePollParticipantResponseDescriptor instead')
const RemovePollParticipantResponse$json = {
  '1': 'RemovePollParticipantResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `RemovePollParticipantResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removePollParticipantResponseDescriptor =
    $convert.base64Decode(
        'Ch1SZW1vdmVQb2xsUGFydGljaXBhbnRSZXNwb25zZRIpCgRwb2xsGAEgASgLMhUudG9rdWx5Ln'
        'BsYW5zLnYxLlBvbGxSBHBvbGw=');

@$core.Deprecated('Use remindPollParticipantsRequestDescriptor instead')
const RemindPollParticipantsRequest$json = {
  '1': 'RemindPollParticipantsRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `RemindPollParticipantsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remindPollParticipantsRequestDescriptor =
    $convert.base64Decode(
        'Ch1SZW1pbmRQb2xsUGFydGljaXBhbnRzUmVxdWVzdBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSW'
        'Q=');

@$core.Deprecated('Use remindPollParticipantsResponseDescriptor instead')
const RemindPollParticipantsResponse$json = {
  '1': 'RemindPollParticipantsResponse',
  '2': [
    {'1': 'reminded_count', '3': 1, '4': 1, '5': 5, '10': 'remindedCount'},
  ],
};

/// Descriptor for `RemindPollParticipantsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remindPollParticipantsResponseDescriptor =
    $convert.base64Decode(
        'Ch5SZW1pbmRQb2xsUGFydGljaXBhbnRzUmVzcG9uc2USJQoOcmVtaW5kZWRfY291bnQYASABKA'
        'VSDXJlbWluZGVkQ291bnQ=');

@$core.Deprecated('Use countdownDescriptor instead')
const Countdown$json = {
  '1': 'Countdown',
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
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'date', '3': 5, '4': 1, '5': 9, '10': 'date'},
    {'1': 'repeats_yearly', '3': 6, '4': 1, '5': 8, '10': 'repeatsYearly'},
    {'1': 'next_date', '3': 7, '4': 1, '5': 9, '10': 'nextDate'},
    {'1': 'days_left', '3': 8, '4': 1, '5': 5, '10': 'daysLeft'},
    {
      '1': 'created_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'sharing',
      '3': 10,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.CountdownSharing',
      '10': 'sharing'
    },
    {
      '1': 'shared_with',
      '3': 11,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'sharedWith'
    },
  ],
};

/// Descriptor for `Countdown`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List countdownDescriptor = $convert.base64Decode(
    'CglDb3VudGRvd24SDgoCaWQYASABKAlSAmlkEjMKBW93bmVyGAIgASgLMh0udG9rdWx5LmNvbW'
    '1vbi52MS5Vc2VyU3VtbWFyeVIFb3duZXISFAoFdGl0bGUYAyABKAlSBXRpdGxlEhQKBWVtb2pp'
    'GAQgASgJUgVlbW9qaRISCgRkYXRlGAUgASgJUgRkYXRlEiUKDnJlcGVhdHNfeWVhcmx5GAYgAS'
    'gIUg1yZXBlYXRzWWVhcmx5EhsKCW5leHRfZGF0ZRgHIAEoCVIIbmV4dERhdGUSGwoJZGF5c19s'
    'ZWZ0GAggASgFUghkYXlzTGVmdBI5CgpjcmVhdGVkX2F0GAkgASgLMhouZ29vZ2xlLnByb3RvYn'
    'VmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjsKB3NoYXJpbmcYCiABKA4yIS50b2t1bHkucGxhbnMu'
    'djEuQ291bnRkb3duU2hhcmluZ1IHc2hhcmluZxI+CgtzaGFyZWRfd2l0aBgLIAMoCzIdLnRva3'
    'VseS5jb21tb24udjEuVXNlclN1bW1hcnlSCnNoYXJlZFdpdGg=');

@$core.Deprecated('Use createCountdownRequestDescriptor instead')
const CreateCountdownRequest$json = {
  '1': 'CreateCountdownRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'date', '3': 3, '4': 1, '5': 9, '10': 'date'},
    {'1': 'repeats_yearly', '3': 4, '4': 1, '5': 8, '10': 'repeatsYearly'},
    {
      '1': 'sharing',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.CountdownSharing',
      '10': 'sharing'
    },
    {'1': 'shared_with_ids', '3': 6, '4': 3, '5': 9, '10': 'sharedWithIds'},
  ],
};

/// Descriptor for `CreateCountdownRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCountdownRequestDescriptor = $convert.base64Decode(
    'ChZDcmVhdGVDb3VudGRvd25SZXF1ZXN0EhQKBXRpdGxlGAEgASgJUgV0aXRsZRIUCgVlbW9qaR'
    'gCIAEoCVIFZW1vamkSEgoEZGF0ZRgDIAEoCVIEZGF0ZRIlCg5yZXBlYXRzX3llYXJseRgEIAEo'
    'CFINcmVwZWF0c1llYXJseRI7CgdzaGFyaW5nGAUgASgOMiEudG9rdWx5LnBsYW5zLnYxLkNvdW'
    '50ZG93blNoYXJpbmdSB3NoYXJpbmcSJgoPc2hhcmVkX3dpdGhfaWRzGAYgAygJUg1zaGFyZWRX'
    'aXRoSWRz');

@$core.Deprecated('Use createCountdownResponseDescriptor instead')
const CreateCountdownResponse$json = {
  '1': 'CreateCountdownResponse',
  '2': [
    {
      '1': 'countdown',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Countdown',
      '10': 'countdown'
    },
  ],
};

/// Descriptor for `CreateCountdownResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCountdownResponseDescriptor =
    $convert.base64Decode(
        'ChdDcmVhdGVDb3VudGRvd25SZXNwb25zZRI4Cgljb3VudGRvd24YASABKAsyGi50b2t1bHkucG'
        'xhbnMudjEuQ291bnRkb3duUgljb3VudGRvd24=');

@$core.Deprecated('Use updateCountdownRequestDescriptor instead')
const UpdateCountdownRequest$json = {
  '1': 'UpdateCountdownRequest',
  '2': [
    {'1': 'countdown_id', '3': 1, '4': 1, '5': 9, '10': 'countdownId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'title', '17': true},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'emoji', '17': true},
    {'1': 'date', '3': 4, '4': 1, '5': 9, '9': 2, '10': 'date', '17': true},
    {
      '1': 'repeats_yearly',
      '3': 5,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'repeatsYearly',
      '17': true
    },
    {
      '1': 'sharing',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.CountdownSharing',
      '10': 'sharing'
    },
    {'1': 'shared_with_ids', '3': 7, '4': 3, '5': 9, '10': 'sharedWithIds'},
  ],
  '8': [
    {'1': '_title'},
    {'1': '_emoji'},
    {'1': '_date'},
    {'1': '_repeats_yearly'},
  ],
};

/// Descriptor for `UpdateCountdownRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCountdownRequestDescriptor = $convert.base64Decode(
    'ChZVcGRhdGVDb3VudGRvd25SZXF1ZXN0EiEKDGNvdW50ZG93bl9pZBgBIAEoCVILY291bnRkb3'
    'duSWQSGQoFdGl0bGUYAiABKAlIAFIFdGl0bGWIAQESGQoFZW1vamkYAyABKAlIAVIFZW1vammI'
    'AQESFwoEZGF0ZRgEIAEoCUgCUgRkYXRliAEBEioKDnJlcGVhdHNfeWVhcmx5GAUgASgISANSDX'
    'JlcGVhdHNZZWFybHmIAQESOwoHc2hhcmluZxgGIAEoDjIhLnRva3VseS5wbGFucy52MS5Db3Vu'
    'dGRvd25TaGFyaW5nUgdzaGFyaW5nEiYKD3NoYXJlZF93aXRoX2lkcxgHIAMoCVINc2hhcmVkV2'
    'l0aElkc0IICgZfdGl0bGVCCAoGX2Vtb2ppQgcKBV9kYXRlQhEKD19yZXBlYXRzX3llYXJseQ==');

@$core.Deprecated('Use updateCountdownResponseDescriptor instead')
const UpdateCountdownResponse$json = {
  '1': 'UpdateCountdownResponse',
  '2': [
    {
      '1': 'countdown',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Countdown',
      '10': 'countdown'
    },
  ],
};

/// Descriptor for `UpdateCountdownResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCountdownResponseDescriptor =
    $convert.base64Decode(
        'ChdVcGRhdGVDb3VudGRvd25SZXNwb25zZRI4Cgljb3VudGRvd24YASABKAsyGi50b2t1bHkucG'
        'xhbnMudjEuQ291bnRkb3duUgljb3VudGRvd24=');

@$core.Deprecated('Use deleteCountdownRequestDescriptor instead')
const DeleteCountdownRequest$json = {
  '1': 'DeleteCountdownRequest',
  '2': [
    {'1': 'countdown_id', '3': 1, '4': 1, '5': 9, '10': 'countdownId'},
  ],
};

/// Descriptor for `DeleteCountdownRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCountdownRequestDescriptor =
    $convert.base64Decode(
        'ChZEZWxldGVDb3VudGRvd25SZXF1ZXN0EiEKDGNvdW50ZG93bl9pZBgBIAEoCVILY291bnRkb3'
        'duSWQ=');

@$core.Deprecated('Use deleteCountdownResponseDescriptor instead')
const DeleteCountdownResponse$json = {
  '1': 'DeleteCountdownResponse',
};

/// Descriptor for `DeleteCountdownResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCountdownResponseDescriptor =
    $convert.base64Decode('ChdEZWxldGVDb3VudGRvd25SZXNwb25zZQ==');

@$core.Deprecated('Use getCountdownRequestDescriptor instead')
const GetCountdownRequest$json = {
  '1': 'GetCountdownRequest',
  '2': [
    {'1': 'countdown_id', '3': 1, '4': 1, '5': 9, '10': 'countdownId'},
  ],
};

/// Descriptor for `GetCountdownRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCountdownRequestDescriptor = $convert.base64Decode(
    'ChNHZXRDb3VudGRvd25SZXF1ZXN0EiEKDGNvdW50ZG93bl9pZBgBIAEoCVILY291bnRkb3duSW'
    'Q=');

@$core.Deprecated('Use getCountdownResponseDescriptor instead')
const GetCountdownResponse$json = {
  '1': 'GetCountdownResponse',
  '2': [
    {
      '1': 'countdown',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Countdown',
      '10': 'countdown'
    },
  ],
};

/// Descriptor for `GetCountdownResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCountdownResponseDescriptor = $convert.base64Decode(
    'ChRHZXRDb3VudGRvd25SZXNwb25zZRI4Cgljb3VudGRvd24YASABKAsyGi50b2t1bHkucGxhbn'
    'MudjEuQ291bnRkb3duUgljb3VudGRvd24=');

@$core.Deprecated('Use listCountdownsRequestDescriptor instead')
const ListCountdownsRequest$json = {
  '1': 'ListCountdownsRequest',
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

/// Descriptor for `ListCountdownsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCountdownsRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0Q291bnRkb3duc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udj'
    'EuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listCountdownsResponseDescriptor instead')
const ListCountdownsResponse$json = {
  '1': 'ListCountdownsResponse',
  '2': [
    {
      '1': 'countdowns',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Countdown',
      '10': 'countdowns'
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

/// Descriptor for `ListCountdownsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCountdownsResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0Q291bnRkb3duc1Jlc3BvbnNlEjoKCmNvdW50ZG93bnMYASADKAsyGi50b2t1bHkucG'
    'xhbnMudjEuQ291bnRkb3duUgpjb3VudGRvd25zEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29t'
    'bW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use milestoneDescriptor instead')
const Milestone$json = {
  '1': 'Milestone',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.MilestoneKind',
      '10': 'kind'
    },
    {'1': 'number', '3': 2, '4': 1, '5': 5, '10': 'number'},
    {'1': 'date', '3': 3, '4': 1, '5': 9, '10': 'date'},
    {'1': 'days_left', '3': 4, '4': 1, '5': 5, '10': 'daysLeft'},
    {
      '1': 'label',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'label'
    },
  ],
};

/// Descriptor for `Milestone`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List milestoneDescriptor = $convert.base64Decode(
    'CglNaWxlc3RvbmUSMgoEa2luZBgBIAEoDjIeLnRva3VseS5wbGFucy52MS5NaWxlc3RvbmVLaW'
    '5kUgRraW5kEhYKBm51bWJlchgCIAEoBVIGbnVtYmVyEhIKBGRhdGUYAyABKAlSBGRhdGUSGwoJ'
    'ZGF5c19sZWZ0GAQgASgFUghkYXlzTGVmdBI1CgVsYWJlbBgFIAEoCzIfLnRva3VseS5jb21tb2'
    '4udjEuTG9jYWxpemVkVGV4dFIFbGFiZWw=');

@$core.Deprecated('Use anniversaryDescriptor instead')
const Anniversary$json = {
  '1': 'Anniversary',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.AnniversaryKind',
      '10': 'kind'
    },
    {
      '1': 'status',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.AnniversaryStatus',
      '10': 'status'
    },
    {
      '1': 'partner',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'partner'
    },
    {'1': 'start_date', '3': 5, '4': 1, '5': 9, '10': 'startDate'},
    {'1': 'count_start_day', '3': 6, '4': 1, '5': 8, '10': 'countStartDay'},
    {'1': 'days', '3': 7, '4': 1, '5': 5, '10': 'days'},
    {'1': 'title', '3': 8, '4': 1, '5': 9, '10': 'title'},
    {'1': 'emoji', '3': 9, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'invited_by_me', '3': 10, '4': 1, '5': 8, '10': 'invitedByMe'},
    {'1': 'show_on_profile', '3': 11, '4': 1, '5': 8, '10': 'showOnProfile'},
    {
      '1': 'partner_shows_on_profile',
      '3': 12,
      '4': 1,
      '5': 8,
      '10': 'partnerShowsOnProfile'
    },
    {
      '1': 'upcoming',
      '3': 13,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Milestone',
      '10': 'upcoming'
    },
    {
      '1': 'created_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `Anniversary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List anniversaryDescriptor = $convert.base64Decode(
    'CgtBbm5pdmVyc2FyeRIOCgJpZBgBIAEoCVICaWQSNAoEa2luZBgCIAEoDjIgLnRva3VseS5wbG'
    'Fucy52MS5Bbm5pdmVyc2FyeUtpbmRSBGtpbmQSOgoGc3RhdHVzGAMgASgOMiIudG9rdWx5LnBs'
    'YW5zLnYxLkFubml2ZXJzYXJ5U3RhdHVzUgZzdGF0dXMSNwoHcGFydG5lchgEIAEoCzIdLnRva3'
    'VseS5jb21tb24udjEuVXNlclN1bW1hcnlSB3BhcnRuZXISHQoKc3RhcnRfZGF0ZRgFIAEoCVIJ'
    'c3RhcnREYXRlEiYKD2NvdW50X3N0YXJ0X2RheRgGIAEoCFINY291bnRTdGFydERheRISCgRkYX'
    'lzGAcgASgFUgRkYXlzEhQKBXRpdGxlGAggASgJUgV0aXRsZRIUCgVlbW9qaRgJIAEoCVIFZW1v'
    'amkSIgoNaW52aXRlZF9ieV9tZRgKIAEoCFILaW52aXRlZEJ5TWUSJgoPc2hvd19vbl9wcm9maW'
    'xlGAsgASgIUg1zaG93T25Qcm9maWxlEjcKGHBhcnRuZXJfc2hvd3Nfb25fcHJvZmlsZRgMIAEo'
    'CFIVcGFydG5lclNob3dzT25Qcm9maWxlEjYKCHVwY29taW5nGA0gAygLMhoudG9rdWx5LnBsYW'
    '5zLnYxLk1pbGVzdG9uZVIIdXBjb21pbmcSOQoKY3JlYXRlZF9hdBgOIAEoCzIaLmdvb2dsZS5w'
    'cm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use startFriendshipCounterRequestDescriptor instead')
const StartFriendshipCounterRequest$json = {
  '1': 'StartFriendshipCounterRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'start_date', '3': 2, '4': 1, '5': 9, '10': 'startDate'},
  ],
};

/// Descriptor for `StartFriendshipCounterRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startFriendshipCounterRequestDescriptor =
    $convert.base64Decode(
        'Ch1TdGFydEZyaWVuZHNoaXBDb3VudGVyUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySW'
        'QSHQoKc3RhcnRfZGF0ZRgCIAEoCVIJc3RhcnREYXRl');

@$core.Deprecated('Use startFriendshipCounterResponseDescriptor instead')
const StartFriendshipCounterResponse$json = {
  '1': 'StartFriendshipCounterResponse',
  '2': [
    {
      '1': 'anniversary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Anniversary',
      '10': 'anniversary'
    },
  ],
};

/// Descriptor for `StartFriendshipCounterResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startFriendshipCounterResponseDescriptor =
    $convert.base64Decode(
        'Ch5TdGFydEZyaWVuZHNoaXBDb3VudGVyUmVzcG9uc2USPgoLYW5uaXZlcnNhcnkYASABKAsyHC'
        '50b2t1bHkucGxhbnMudjEuQW5uaXZlcnNhcnlSC2Fubml2ZXJzYXJ5');

@$core.Deprecated('Use inviteCoupleRequestDescriptor instead')
const InviteCoupleRequest$json = {
  '1': 'InviteCoupleRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'start_date', '3': 2, '4': 1, '5': 9, '10': 'startDate'},
  ],
};

/// Descriptor for `InviteCoupleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteCoupleRequestDescriptor = $convert.base64Decode(
    'ChNJbnZpdGVDb3VwbGVSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIdCgpzdGFydF'
    '9kYXRlGAIgASgJUglzdGFydERhdGU=');

@$core.Deprecated('Use inviteCoupleResponseDescriptor instead')
const InviteCoupleResponse$json = {
  '1': 'InviteCoupleResponse',
  '2': [
    {
      '1': 'anniversary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Anniversary',
      '10': 'anniversary'
    },
  ],
};

/// Descriptor for `InviteCoupleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteCoupleResponseDescriptor = $convert.base64Decode(
    'ChRJbnZpdGVDb3VwbGVSZXNwb25zZRI+Cgthbm5pdmVyc2FyeRgBIAEoCzIcLnRva3VseS5wbG'
    'Fucy52MS5Bbm5pdmVyc2FyeVILYW5uaXZlcnNhcnk=');

@$core.Deprecated('Use respondCoupleInviteRequestDescriptor instead')
const RespondCoupleInviteRequest$json = {
  '1': 'RespondCoupleInviteRequest',
  '2': [
    {'1': 'anniversary_id', '3': 1, '4': 1, '5': 9, '10': 'anniversaryId'},
    {'1': 'accept', '3': 2, '4': 1, '5': 8, '10': 'accept'},
  ],
};

/// Descriptor for `RespondCoupleInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondCoupleInviteRequestDescriptor =
    $convert.base64Decode(
        'ChpSZXNwb25kQ291cGxlSW52aXRlUmVxdWVzdBIlCg5hbm5pdmVyc2FyeV9pZBgBIAEoCVINYW'
        '5uaXZlcnNhcnlJZBIWCgZhY2NlcHQYAiABKAhSBmFjY2VwdA==');

@$core.Deprecated('Use respondCoupleInviteResponseDescriptor instead')
const RespondCoupleInviteResponse$json = {
  '1': 'RespondCoupleInviteResponse',
  '2': [
    {
      '1': 'anniversary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Anniversary',
      '10': 'anniversary'
    },
  ],
};

/// Descriptor for `RespondCoupleInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondCoupleInviteResponseDescriptor =
    $convert.base64Decode(
        'ChtSZXNwb25kQ291cGxlSW52aXRlUmVzcG9uc2USPgoLYW5uaXZlcnNhcnkYASABKAsyHC50b2'
        't1bHkucGxhbnMudjEuQW5uaXZlcnNhcnlSC2Fubml2ZXJzYXJ5');

@$core.Deprecated('Use updateAnniversaryRequestDescriptor instead')
const UpdateAnniversaryRequest$json = {
  '1': 'UpdateAnniversaryRequest',
  '2': [
    {'1': 'anniversary_id', '3': 1, '4': 1, '5': 9, '10': 'anniversaryId'},
    {
      '1': 'start_date',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'startDate',
      '17': true
    },
    {
      '1': 'count_start_day',
      '3': 3,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'countStartDay',
      '17': true
    },
    {'1': 'title', '3': 4, '4': 1, '5': 9, '9': 2, '10': 'title', '17': true},
    {'1': 'emoji', '3': 5, '4': 1, '5': 9, '9': 3, '10': 'emoji', '17': true},
    {
      '1': 'show_on_profile',
      '3': 6,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'showOnProfile',
      '17': true
    },
  ],
  '8': [
    {'1': '_start_date'},
    {'1': '_count_start_day'},
    {'1': '_title'},
    {'1': '_emoji'},
    {'1': '_show_on_profile'},
  ],
};

/// Descriptor for `UpdateAnniversaryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAnniversaryRequestDescriptor = $convert.base64Decode(
    'ChhVcGRhdGVBbm5pdmVyc2FyeVJlcXVlc3QSJQoOYW5uaXZlcnNhcnlfaWQYASABKAlSDWFubm'
    'l2ZXJzYXJ5SWQSIgoKc3RhcnRfZGF0ZRgCIAEoCUgAUglzdGFydERhdGWIAQESKwoPY291bnRf'
    'c3RhcnRfZGF5GAMgASgISAFSDWNvdW50U3RhcnREYXmIAQESGQoFdGl0bGUYBCABKAlIAlIFdG'
    'l0bGWIAQESGQoFZW1vamkYBSABKAlIA1IFZW1vammIAQESKwoPc2hvd19vbl9wcm9maWxlGAYg'
    'ASgISARSDXNob3dPblByb2ZpbGWIAQFCDQoLX3N0YXJ0X2RhdGVCEgoQX2NvdW50X3N0YXJ0X2'
    'RheUIICgZfdGl0bGVCCAoGX2Vtb2ppQhIKEF9zaG93X29uX3Byb2ZpbGU=');

@$core.Deprecated('Use updateAnniversaryResponseDescriptor instead')
const UpdateAnniversaryResponse$json = {
  '1': 'UpdateAnniversaryResponse',
  '2': [
    {
      '1': 'anniversary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Anniversary',
      '10': 'anniversary'
    },
  ],
};

/// Descriptor for `UpdateAnniversaryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAnniversaryResponseDescriptor =
    $convert.base64Decode(
        'ChlVcGRhdGVBbm5pdmVyc2FyeVJlc3BvbnNlEj4KC2Fubml2ZXJzYXJ5GAEgASgLMhwudG9rdW'
        'x5LnBsYW5zLnYxLkFubml2ZXJzYXJ5Ugthbm5pdmVyc2FyeQ==');

@$core.Deprecated('Use endAnniversaryRequestDescriptor instead')
const EndAnniversaryRequest$json = {
  '1': 'EndAnniversaryRequest',
  '2': [
    {'1': 'anniversary_id', '3': 1, '4': 1, '5': 9, '10': 'anniversaryId'},
  ],
};

/// Descriptor for `EndAnniversaryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endAnniversaryRequestDescriptor = $convert.base64Decode(
    'ChVFbmRBbm5pdmVyc2FyeVJlcXVlc3QSJQoOYW5uaXZlcnNhcnlfaWQYASABKAlSDWFubml2ZX'
    'JzYXJ5SWQ=');

@$core.Deprecated('Use endAnniversaryResponseDescriptor instead')
const EndAnniversaryResponse$json = {
  '1': 'EndAnniversaryResponse',
};

/// Descriptor for `EndAnniversaryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List endAnniversaryResponseDescriptor =
    $convert.base64Decode('ChZFbmRBbm5pdmVyc2FyeVJlc3BvbnNl');

@$core.Deprecated('Use listAnniversariesRequestDescriptor instead')
const ListAnniversariesRequest$json = {
  '1': 'ListAnniversariesRequest',
};

/// Descriptor for `ListAnniversariesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAnniversariesRequestDescriptor =
    $convert.base64Decode('ChhMaXN0QW5uaXZlcnNhcmllc1JlcXVlc3Q=');

@$core.Deprecated('Use listAnniversariesResponseDescriptor instead')
const ListAnniversariesResponse$json = {
  '1': 'ListAnniversariesResponse',
  '2': [
    {
      '1': 'anniversaries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Anniversary',
      '10': 'anniversaries'
    },
  ],
};

/// Descriptor for `ListAnniversariesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAnniversariesResponseDescriptor =
    $convert.base64Decode(
        'ChlMaXN0QW5uaXZlcnNhcmllc1Jlc3BvbnNlEkIKDWFubml2ZXJzYXJpZXMYASADKAsyHC50b2'
        't1bHkucGxhbnMudjEuQW5uaXZlcnNhcnlSDWFubml2ZXJzYXJpZXM=');

@$core.Deprecated('Use birthdayDescriptor instead')
const Birthday$json = {
  '1': 'Birthday',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'month', '3': 2, '4': 1, '5': 5, '10': 'month'},
    {'1': 'day', '3': 3, '4': 1, '5': 5, '10': 'day'},
    {'1': 'next_date', '3': 4, '4': 1, '5': 9, '10': 'nextDate'},
    {'1': 'days_left', '3': 5, '4': 1, '5': 5, '10': 'daysLeft'},
  ],
};

/// Descriptor for `Birthday`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List birthdayDescriptor = $convert.base64Decode(
    'CghCaXJ0aGRheRIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeV'
    'IEdXNlchIUCgVtb250aBgCIAEoBVIFbW9udGgSEAoDZGF5GAMgASgFUgNkYXkSGwoJbmV4dF9k'
    'YXRlGAQgASgJUghuZXh0RGF0ZRIbCglkYXlzX2xlZnQYBSABKAVSCGRheXNMZWZ0');

@$core.Deprecated('Use listBirthdaysRequestDescriptor instead')
const ListBirthdaysRequest$json = {
  '1': 'ListBirthdaysRequest',
};

/// Descriptor for `ListBirthdaysRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBirthdaysRequestDescriptor =
    $convert.base64Decode('ChRMaXN0QmlydGhkYXlzUmVxdWVzdA==');

@$core.Deprecated('Use listBirthdaysResponseDescriptor instead')
const ListBirthdaysResponse$json = {
  '1': 'ListBirthdaysResponse',
  '2': [
    {
      '1': 'birthdays',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.Birthday',
      '10': 'birthdays'
    },
  ],
};

/// Descriptor for `ListBirthdaysResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listBirthdaysResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0QmlydGhkYXlzUmVzcG9uc2USNwoJYmlydGhkYXlzGAEgAygLMhkudG9rdWx5LnBsYW'
    '5zLnYxLkJpcnRoZGF5UgliaXJ0aGRheXM=');

@$core.Deprecated('Use plansSettingsDescriptor instead')
const PlansSettings$json = {
  '1': 'PlansSettings',
  '2': [
    {'1': 'share_birthday', '3': 1, '4': 1, '5': 8, '10': 'shareBirthday'},
  ],
};

/// Descriptor for `PlansSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List plansSettingsDescriptor = $convert.base64Decode(
    'Cg1QbGFuc1NldHRpbmdzEiUKDnNoYXJlX2JpcnRoZGF5GAEgASgIUg1zaGFyZUJpcnRoZGF5');

@$core.Deprecated('Use getPlansSettingsRequestDescriptor instead')
const GetPlansSettingsRequest$json = {
  '1': 'GetPlansSettingsRequest',
};

/// Descriptor for `GetPlansSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPlansSettingsRequestDescriptor =
    $convert.base64Decode('ChdHZXRQbGFuc1NldHRpbmdzUmVxdWVzdA==');

@$core.Deprecated('Use getPlansSettingsResponseDescriptor instead')
const GetPlansSettingsResponse$json = {
  '1': 'GetPlansSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlansSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetPlansSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPlansSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRQbGFuc1NldHRpbmdzUmVzcG9uc2USOgoIc2V0dGluZ3MYASABKAsyHi50b2t1bHkucG'
        'xhbnMudjEuUGxhbnNTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use updatePlansSettingsRequestDescriptor instead')
const UpdatePlansSettingsRequest$json = {
  '1': 'UpdatePlansSettingsRequest',
  '2': [
    {
      '1': 'share_birthday',
      '3': 1,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'shareBirthday',
      '17': true
    },
  ],
  '8': [
    {'1': '_share_birthday'},
  ],
};

/// Descriptor for `UpdatePlansSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePlansSettingsRequestDescriptor =
    $convert.base64Decode(
        'ChpVcGRhdGVQbGFuc1NldHRpbmdzUmVxdWVzdBIqCg5zaGFyZV9iaXJ0aGRheRgBIAEoCEgAUg'
        '1zaGFyZUJpcnRoZGF5iAEBQhEKD19zaGFyZV9iaXJ0aGRheQ==');

@$core.Deprecated('Use updatePlansSettingsResponseDescriptor instead')
const UpdatePlansSettingsResponse$json = {
  '1': 'UpdatePlansSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlansSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdatePlansSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePlansSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChtVcGRhdGVQbGFuc1NldHRpbmdzUmVzcG9uc2USOgoIc2V0dGluZ3MYASABKAsyHi50b2t1bH'
        'kucGxhbnMudjEuUGxhbnNTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use calendarEntryDescriptor instead')
const CalendarEntry$json = {
  '1': 'CalendarEntry',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.CalendarEntryKind',
      '10': 'kind'
    },
    {'1': 'date', '3': 2, '4': 1, '5': 9, '10': 'date'},
    {
      '1': 'start_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startAt'
    },
    {'1': 'title', '3': 4, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'label',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'label'
    },
    {'1': 'emoji', '3': 6, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'ref_id', '3': 7, '4': 1, '5': 9, '10': 'refId'},
    {
      '1': 'user',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'path', '3': 9, '4': 1, '5': 9, '10': 'path'},
    {
      '1': 'rsvp',
      '3': 10,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.Rsvp',
      '10': 'rsvp'
    },
  ],
};

/// Descriptor for `CalendarEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List calendarEntryDescriptor = $convert.base64Decode(
    'Cg1DYWxlbmRhckVudHJ5EjYKBGtpbmQYASABKA4yIi50b2t1bHkucGxhbnMudjEuQ2FsZW5kYX'
    'JFbnRyeUtpbmRSBGtpbmQSEgoEZGF0ZRgCIAEoCVIEZGF0ZRI1CghzdGFydF9hdBgDIAEoCzIa'
    'Lmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSB3N0YXJ0QXQSFAoFdGl0bGUYBCABKAlSBXRpdG'
    'xlEjUKBWxhYmVsGAUgASgLMh8udG9rdWx5LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0UgVsYWJl'
    'bBIUCgVlbW9qaRgGIAEoCVIFZW1vamkSFQoGcmVmX2lkGAcgASgJUgVyZWZJZBIxCgR1c2VyGA'
    'ggASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIEdXNlchISCgRwYXRoGAkgASgJ'
    'UgRwYXRoEikKBHJzdnAYCiABKA4yFS50b2t1bHkucGxhbnMudjEuUnN2cFIEcnN2cA==');

@$core.Deprecated('Use getCalendarRequestDescriptor instead')
const GetCalendarRequest$json = {
  '1': 'GetCalendarRequest',
  '2': [
    {'1': 'month', '3': 1, '4': 1, '5': 9, '10': 'month'},
    {'1': 'time_zone', '3': 2, '4': 1, '5': 9, '10': 'timeZone'},
  ],
};

/// Descriptor for `GetCalendarRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCalendarRequestDescriptor = $convert.base64Decode(
    'ChJHZXRDYWxlbmRhclJlcXVlc3QSFAoFbW9udGgYASABKAlSBW1vbnRoEhsKCXRpbWVfem9uZR'
    'gCIAEoCVIIdGltZVpvbmU=');

@$core.Deprecated('Use getCalendarResponseDescriptor instead')
const GetCalendarResponse$json = {
  '1': 'GetCalendarResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.CalendarEntry',
      '10': 'entries'
    },
  ],
};

/// Descriptor for `GetCalendarResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCalendarResponseDescriptor = $convert.base64Decode(
    'ChNHZXRDYWxlbmRhclJlc3BvbnNlEjgKB2VudHJpZXMYASADKAsyHi50b2t1bHkucGxhbnMudj'
    'EuQ2FsZW5kYXJFbnRyeVIHZW50cmllcw==');

@$core.Deprecated('Use plansEventDescriptor instead')
const PlansEvent$json = {
  '1': 'PlansEvent',
  '2': [
    {
      '1': 'free_status_changed',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeStatusChanged',
      '9': 0,
      '10': 'freeStatusChanged'
    },
    {
      '1': 'free_answer',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeAnswer',
      '9': 0,
      '10': 'freeAnswer'
    },
    {
      '1': 'plan_changed',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanChanged',
      '9': 0,
      '10': 'planChanged'
    },
    {
      '1': 'plan_rsvp_changed',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanRsvpChanged',
      '9': 0,
      '10': 'planRsvpChanged'
    },
    {
      '1': 'checklist_changed',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.ChecklistChanged',
      '9': 0,
      '10': 'checklistChanged'
    },
    {
      '1': 'expenses_changed',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.ExpensesChanged',
      '9': 0,
      '10': 'expensesChanged'
    },
    {
      '1': 'poll_changed',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PollChanged',
      '9': 0,
      '10': 'pollChanged'
    },
    {
      '1': 'anniversary_changed',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.AnniversaryChanged',
      '9': 0,
      '10': 'anniversaryChanged'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `PlansEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List plansEventDescriptor = $convert.base64Decode(
    'CgpQbGFuc0V2ZW50ElQKE2ZyZWVfc3RhdHVzX2NoYW5nZWQYASABKAsyIi50b2t1bHkucGxhbn'
    'MudjEuRnJlZVN0YXR1c0NoYW5nZWRIAFIRZnJlZVN0YXR1c0NoYW5nZWQSPgoLZnJlZV9hbnN3'
    'ZXIYAiABKAsyGy50b2t1bHkucGxhbnMudjEuRnJlZUFuc3dlckgAUgpmcmVlQW5zd2VyEkEKDH'
    'BsYW5fY2hhbmdlZBgDIAEoCzIcLnRva3VseS5wbGFucy52MS5QbGFuQ2hhbmdlZEgAUgtwbGFu'
    'Q2hhbmdlZBJOChFwbGFuX3JzdnBfY2hhbmdlZBgEIAEoCzIgLnRva3VseS5wbGFucy52MS5QbG'
    'FuUnN2cENoYW5nZWRIAFIPcGxhblJzdnBDaGFuZ2VkElAKEWNoZWNrbGlzdF9jaGFuZ2VkGAUg'
    'ASgLMiEudG9rdWx5LnBsYW5zLnYxLkNoZWNrbGlzdENoYW5nZWRIAFIQY2hlY2tsaXN0Q2hhbm'
    'dlZBJNChBleHBlbnNlc19jaGFuZ2VkGAYgASgLMiAudG9rdWx5LnBsYW5zLnYxLkV4cGVuc2Vz'
    'Q2hhbmdlZEgAUg9leHBlbnNlc0NoYW5nZWQSQQoMcG9sbF9jaGFuZ2VkGAcgASgLMhwudG9rdW'
    'x5LnBsYW5zLnYxLlBvbGxDaGFuZ2VkSABSC3BvbGxDaGFuZ2VkElYKE2Fubml2ZXJzYXJ5X2No'
    'YW5nZWQYCCABKAsyIy50b2t1bHkucGxhbnMudjEuQW5uaXZlcnNhcnlDaGFuZ2VkSABSEmFubm'
    'l2ZXJzYXJ5Q2hhbmdlZEIHCgVldmVudA==');

@$core.Deprecated('Use freeStatusChangedDescriptor instead')
const FreeStatusChanged$json = {
  '1': 'FreeStatusChanged',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.FreeStatus',
      '10': 'status'
    },
  ],
};

/// Descriptor for `FreeStatusChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List freeStatusChangedDescriptor = $convert.base64Decode(
    'ChFGcmVlU3RhdHVzQ2hhbmdlZBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSMwoGc3RhdHVzGA'
    'IgASgLMhsudG9rdWx5LnBsYW5zLnYxLkZyZWVTdGF0dXNSBnN0YXR1cw==');

@$core.Deprecated('Use planChangedDescriptor instead')
const PlanChanged$json = {
  '1': 'PlanChanged',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {
      '1': 'change',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PlanChange',
      '10': 'change'
    },
  ],
};

/// Descriptor for `PlanChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List planChangedDescriptor = $convert.base64Decode(
    'CgtQbGFuQ2hhbmdlZBIXCgdwbGFuX2lkGAEgASgJUgZwbGFuSWQSMwoGY2hhbmdlGAIgASgOMh'
    'sudG9rdWx5LnBsYW5zLnYxLlBsYW5DaGFuZ2VSBmNoYW5nZQ==');

@$core.Deprecated('Use planRsvpChangedDescriptor instead')
const PlanRsvpChanged$json = {
  '1': 'PlanRsvpChanged',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'rsvp',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.Rsvp',
      '10': 'rsvp'
    },
    {
      '1': 'counts',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.PlanCounts',
      '10': 'counts'
    },
  ],
};

/// Descriptor for `PlanRsvpChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List planRsvpChangedDescriptor = $convert.base64Decode(
    'Cg9QbGFuUnN2cENoYW5nZWQSFwoHcGxhbl9pZBgBIAEoCVIGcGxhbklkEhcKB3VzZXJfaWQYAi'
    'ABKAlSBnVzZXJJZBIpCgRyc3ZwGAMgASgOMhUudG9rdWx5LnBsYW5zLnYxLlJzdnBSBHJzdnAS'
    'MwoGY291bnRzGAQgASgLMhsudG9rdWx5LnBsYW5zLnYxLlBsYW5Db3VudHNSBmNvdW50cw==');

@$core.Deprecated('Use checklistChangedDescriptor instead')
const ChecklistChanged$json = {
  '1': 'ChecklistChanged',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {
      '1': 'item',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.ChecklistItem',
      '10': 'item'
    },
    {'1': 'removed_item_id', '3': 3, '4': 1, '5': 9, '10': 'removedItemId'},
  ],
};

/// Descriptor for `ChecklistChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checklistChangedDescriptor = $convert.base64Decode(
    'ChBDaGVja2xpc3RDaGFuZ2VkEhcKB3BsYW5faWQYASABKAlSBnBsYW5JZBIyCgRpdGVtGAIgAS'
    'gLMh4udG9rdWx5LnBsYW5zLnYxLkNoZWNrbGlzdEl0ZW1SBGl0ZW0SJgoPcmVtb3ZlZF9pdGVt'
    'X2lkGAMgASgJUg1yZW1vdmVkSXRlbUlk');

@$core.Deprecated('Use expensesChangedDescriptor instead')
const ExpensesChanged$json = {
  '1': 'ExpensesChanged',
  '2': [
    {'1': 'plan_id', '3': 1, '4': 1, '5': 9, '10': 'planId'},
    {
      '1': 'expense',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Expense',
      '10': 'expense'
    },
    {
      '1': 'removed_expense_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '10': 'removedExpenseId'
    },
    {
      '1': 'settlements_changed',
      '3': 4,
      '4': 1,
      '5': 8,
      '10': 'settlementsChanged'
    },
  ],
};

/// Descriptor for `ExpensesChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List expensesChangedDescriptor = $convert.base64Decode(
    'Cg9FeHBlbnNlc0NoYW5nZWQSFwoHcGxhbl9pZBgBIAEoCVIGcGxhbklkEjIKB2V4cGVuc2UYAi'
    'ABKAsyGC50b2t1bHkucGxhbnMudjEuRXhwZW5zZVIHZXhwZW5zZRIsChJyZW1vdmVkX2V4cGVu'
    'c2VfaWQYAyABKAlSEHJlbW92ZWRFeHBlbnNlSWQSLwoTc2V0dGxlbWVudHNfY2hhbmdlZBgEIA'
    'EoCFISc2V0dGxlbWVudHNDaGFuZ2Vk');

@$core.Deprecated('Use pollSlotTallyDescriptor instead')
const PollSlotTally$json = {
  '1': 'PollSlotTally',
  '2': [
    {'1': 'slot_id', '3': 1, '4': 1, '5': 9, '10': 'slotId'},
    {'1': 'yes_count', '3': 2, '4': 1, '5': 5, '10': 'yesCount'},
    {'1': 'maybe_count', '3': 3, '4': 1, '5': 5, '10': 'maybeCount'},
    {'1': 'no_count', '3': 4, '4': 1, '5': 5, '10': 'noCount'},
  ],
};

/// Descriptor for `PollSlotTally`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollSlotTallyDescriptor = $convert.base64Decode(
    'Cg1Qb2xsU2xvdFRhbGx5EhcKB3Nsb3RfaWQYASABKAlSBnNsb3RJZBIbCgl5ZXNfY291bnQYAi'
    'ABKAVSCHllc0NvdW50Eh8KC21heWJlX2NvdW50GAMgASgFUgptYXliZUNvdW50EhkKCG5vX2Nv'
    'dW50GAQgASgFUgdub0NvdW50');

@$core.Deprecated('Use pollChangedDescriptor instead')
const PollChanged$json = {
  '1': 'PollChanged',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.plans.v1.PollStatus',
      '10': 'status'
    },
    {
      '1': 'tallies',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.plans.v1.PollSlotTally',
      '10': 'tallies'
    },
    {'1': 'answered_count', '3': 4, '4': 1, '5': 5, '10': 'answeredCount'},
    {'1': 'best_slot_id', '3': 5, '4': 1, '5': 9, '10': 'bestSlotId'},
    {'1': 'plan_id', '3': 6, '4': 1, '5': 9, '10': 'planId'},
    {'1': 'deleted', '3': 7, '4': 1, '5': 8, '10': 'deleted'},
    {'1': 'details_changed', '3': 8, '4': 1, '5': 8, '10': 'detailsChanged'},
  ],
};

/// Descriptor for `PollChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollChangedDescriptor = $convert.base64Decode(
    'CgtQb2xsQ2hhbmdlZBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSWQSMwoGc3RhdHVzGAIgASgOMh'
    'sudG9rdWx5LnBsYW5zLnYxLlBvbGxTdGF0dXNSBnN0YXR1cxI4Cgd0YWxsaWVzGAMgAygLMh4u'
    'dG9rdWx5LnBsYW5zLnYxLlBvbGxTbG90VGFsbHlSB3RhbGxpZXMSJQoOYW5zd2VyZWRfY291bn'
    'QYBCABKAVSDWFuc3dlcmVkQ291bnQSIAoMYmVzdF9zbG90X2lkGAUgASgJUgpiZXN0U2xvdElk'
    'EhcKB3BsYW5faWQYBiABKAlSBnBsYW5JZBIYCgdkZWxldGVkGAcgASgIUgdkZWxldGVkEicKD2'
    'RldGFpbHNfY2hhbmdlZBgIIAEoCFIOZGV0YWlsc0NoYW5nZWQ=');

@$core.Deprecated('Use anniversaryChangedDescriptor instead')
const AnniversaryChanged$json = {
  '1': 'AnniversaryChanged',
  '2': [
    {
      '1': 'anniversary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.plans.v1.Anniversary',
      '10': 'anniversary'
    },
    {
      '1': 'ended_anniversary_id',
      '3': 2,
      '4': 1,
      '5': 9,
      '10': 'endedAnniversaryId'
    },
  ],
};

/// Descriptor for `AnniversaryChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List anniversaryChangedDescriptor = $convert.base64Decode(
    'ChJBbm5pdmVyc2FyeUNoYW5nZWQSPgoLYW5uaXZlcnNhcnkYASABKAsyHC50b2t1bHkucGxhbn'
    'MudjEuQW5uaXZlcnNhcnlSC2Fubml2ZXJzYXJ5EjAKFGVuZGVkX2Fubml2ZXJzYXJ5X2lkGAIg'
    'ASgJUhJlbmRlZEFubml2ZXJzYXJ5SWQ=');

const $core.Map<$core.String, $core.dynamic> FreeServiceBase$json = {
  '1': 'FreeService',
  '2': [
    {
      '1': 'SetFreeStatus',
      '2': '.tokuly.plans.v1.SetFreeStatusRequest',
      '3': '.tokuly.plans.v1.SetFreeStatusResponse'
    },
    {
      '1': 'ClearFreeStatus',
      '2': '.tokuly.plans.v1.ClearFreeStatusRequest',
      '3': '.tokuly.plans.v1.ClearFreeStatusResponse'
    },
    {
      '1': 'GetFreeStatus',
      '2': '.tokuly.plans.v1.GetFreeStatusRequest',
      '3': '.tokuly.plans.v1.GetFreeStatusResponse'
    },
    {
      '1': 'ListFreeFriends',
      '2': '.tokuly.plans.v1.ListFreeFriendsRequest',
      '3': '.tokuly.plans.v1.ListFreeFriendsResponse'
    },
    {
      '1': 'AnswerFreeStatus',
      '2': '.tokuly.plans.v1.AnswerFreeStatusRequest',
      '3': '.tokuly.plans.v1.AnswerFreeStatusResponse'
    },
    {
      '1': 'ListFreeAnswers',
      '2': '.tokuly.plans.v1.ListFreeAnswersRequest',
      '3': '.tokuly.plans.v1.ListFreeAnswersResponse'
    },
    {
      '1': 'SetFreeAlert',
      '2': '.tokuly.plans.v1.SetFreeAlertRequest',
      '3': '.tokuly.plans.v1.SetFreeAlertResponse'
    },
    {
      '1': 'ListFreeAlerts',
      '2': '.tokuly.plans.v1.ListFreeAlertsRequest',
      '3': '.tokuly.plans.v1.ListFreeAlertsResponse'
    },
  ],
};

@$core.Deprecated('Use freeServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    FreeServiceBase$messageJson = {
  '.tokuly.plans.v1.SetFreeStatusRequest': SetFreeStatusRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.plans.v1.SetFreeStatusResponse': SetFreeStatusResponse$json,
  '.tokuly.plans.v1.FreeStatus': FreeStatus$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.plans.v1.ClearFreeStatusRequest': ClearFreeStatusRequest$json,
  '.tokuly.plans.v1.ClearFreeStatusResponse': ClearFreeStatusResponse$json,
  '.tokuly.plans.v1.GetFreeStatusRequest': GetFreeStatusRequest$json,
  '.tokuly.plans.v1.GetFreeStatusResponse': GetFreeStatusResponse$json,
  '.tokuly.plans.v1.ListFreeFriendsRequest': ListFreeFriendsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.plans.v1.ListFreeFriendsResponse': ListFreeFriendsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.plans.v1.AnswerFreeStatusRequest': AnswerFreeStatusRequest$json,
  '.tokuly.plans.v1.AnswerFreeStatusResponse': AnswerFreeStatusResponse$json,
  '.tokuly.plans.v1.FreeAnswer': FreeAnswer$json,
  '.tokuly.plans.v1.CreatePlanRequest': CreatePlanRequest$json,
  '.tokuly.plans.v1.PlanTime': PlanTime$json,
  '.tokuly.plans.v1.PlanPlace': PlanPlace$json,
  '.tokuly.plans.v1.ListFreeAnswersRequest': ListFreeAnswersRequest$json,
  '.tokuly.plans.v1.ListFreeAnswersResponse': ListFreeAnswersResponse$json,
  '.tokuly.plans.v1.SetFreeAlertRequest': SetFreeAlertRequest$json,
  '.tokuly.plans.v1.SetFreeAlertResponse': SetFreeAlertResponse$json,
  '.tokuly.plans.v1.ListFreeAlertsRequest': ListFreeAlertsRequest$json,
  '.tokuly.plans.v1.ListFreeAlertsResponse': ListFreeAlertsResponse$json,
};

/// Descriptor for `FreeService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List freeServiceDescriptor = $convert.base64Decode(
    'CgtGcmVlU2VydmljZRJeCg1TZXRGcmVlU3RhdHVzEiUudG9rdWx5LnBsYW5zLnYxLlNldEZyZW'
    'VTdGF0dXNSZXF1ZXN0GiYudG9rdWx5LnBsYW5zLnYxLlNldEZyZWVTdGF0dXNSZXNwb25zZRJk'
    'Cg9DbGVhckZyZWVTdGF0dXMSJy50b2t1bHkucGxhbnMudjEuQ2xlYXJGcmVlU3RhdHVzUmVxdW'
    'VzdBooLnRva3VseS5wbGFucy52MS5DbGVhckZyZWVTdGF0dXNSZXNwb25zZRJeCg1HZXRGcmVl'
    'U3RhdHVzEiUudG9rdWx5LnBsYW5zLnYxLkdldEZyZWVTdGF0dXNSZXF1ZXN0GiYudG9rdWx5Ln'
    'BsYW5zLnYxLkdldEZyZWVTdGF0dXNSZXNwb25zZRJkCg9MaXN0RnJlZUZyaWVuZHMSJy50b2t1'
    'bHkucGxhbnMudjEuTGlzdEZyZWVGcmllbmRzUmVxdWVzdBooLnRva3VseS5wbGFucy52MS5MaX'
    'N0RnJlZUZyaWVuZHNSZXNwb25zZRJnChBBbnN3ZXJGcmVlU3RhdHVzEigudG9rdWx5LnBsYW5z'
    'LnYxLkFuc3dlckZyZWVTdGF0dXNSZXF1ZXN0GikudG9rdWx5LnBsYW5zLnYxLkFuc3dlckZyZW'
    'VTdGF0dXNSZXNwb25zZRJkCg9MaXN0RnJlZUFuc3dlcnMSJy50b2t1bHkucGxhbnMudjEuTGlz'
    'dEZyZWVBbnN3ZXJzUmVxdWVzdBooLnRva3VseS5wbGFucy52MS5MaXN0RnJlZUFuc3dlcnNSZX'
    'Nwb25zZRJbCgxTZXRGcmVlQWxlcnQSJC50b2t1bHkucGxhbnMudjEuU2V0RnJlZUFsZXJ0UmVx'
    'dWVzdBolLnRva3VseS5wbGFucy52MS5TZXRGcmVlQWxlcnRSZXNwb25zZRJhCg5MaXN0RnJlZU'
    'FsZXJ0cxImLnRva3VseS5wbGFucy52MS5MaXN0RnJlZUFsZXJ0c1JlcXVlc3QaJy50b2t1bHku'
    'cGxhbnMudjEuTGlzdEZyZWVBbGVydHNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> PlanServiceBase$json = {
  '1': 'PlanService',
  '2': [
    {
      '1': 'CreatePlan',
      '2': '.tokuly.plans.v1.CreatePlanRequest',
      '3': '.tokuly.plans.v1.CreatePlanResponse'
    },
    {
      '1': 'GetPlan',
      '2': '.tokuly.plans.v1.GetPlanRequest',
      '3': '.tokuly.plans.v1.GetPlanResponse'
    },
    {
      '1': 'UpdatePlan',
      '2': '.tokuly.plans.v1.UpdatePlanRequest',
      '3': '.tokuly.plans.v1.UpdatePlanResponse'
    },
    {
      '1': 'CancelPlan',
      '2': '.tokuly.plans.v1.CancelPlanRequest',
      '3': '.tokuly.plans.v1.CancelPlanResponse'
    },
    {
      '1': 'ListPlans',
      '2': '.tokuly.plans.v1.ListPlansRequest',
      '3': '.tokuly.plans.v1.ListPlansResponse'
    },
    {
      '1': 'InviteToPlan',
      '2': '.tokuly.plans.v1.InviteToPlanRequest',
      '3': '.tokuly.plans.v1.InviteToPlanResponse'
    },
    {
      '1': 'RemovePlanParticipant',
      '2': '.tokuly.plans.v1.RemovePlanParticipantRequest',
      '3': '.tokuly.plans.v1.RemovePlanParticipantResponse'
    },
    {
      '1': 'LeavePlan',
      '2': '.tokuly.plans.v1.LeavePlanRequest',
      '3': '.tokuly.plans.v1.LeavePlanResponse'
    },
    {
      '1': 'SetPlanRole',
      '2': '.tokuly.plans.v1.SetPlanRoleRequest',
      '3': '.tokuly.plans.v1.SetPlanRoleResponse'
    },
    {
      '1': 'RespondToPlan',
      '2': '.tokuly.plans.v1.RespondToPlanRequest',
      '3': '.tokuly.plans.v1.RespondToPlanResponse'
    },
    {
      '1': 'AddChecklistItem',
      '2': '.tokuly.plans.v1.AddChecklistItemRequest',
      '3': '.tokuly.plans.v1.AddChecklistItemResponse'
    },
    {
      '1': 'UpdateChecklistItem',
      '2': '.tokuly.plans.v1.UpdateChecklistItemRequest',
      '3': '.tokuly.plans.v1.UpdateChecklistItemResponse'
    },
    {
      '1': 'RemoveChecklistItem',
      '2': '.tokuly.plans.v1.RemoveChecklistItemRequest',
      '3': '.tokuly.plans.v1.RemoveChecklistItemResponse'
    },
    {
      '1': 'AddExpense',
      '2': '.tokuly.plans.v1.AddExpenseRequest',
      '3': '.tokuly.plans.v1.AddExpenseResponse'
    },
    {
      '1': 'UpdateExpense',
      '2': '.tokuly.plans.v1.UpdateExpenseRequest',
      '3': '.tokuly.plans.v1.UpdateExpenseResponse'
    },
    {
      '1': 'RemoveExpense',
      '2': '.tokuly.plans.v1.RemoveExpenseRequest',
      '3': '.tokuly.plans.v1.RemoveExpenseResponse'
    },
    {
      '1': 'ListExpenses',
      '2': '.tokuly.plans.v1.ListExpensesRequest',
      '3': '.tokuly.plans.v1.ListExpensesResponse'
    },
    {
      '1': 'GetSplit',
      '2': '.tokuly.plans.v1.GetSplitRequest',
      '3': '.tokuly.plans.v1.GetSplitResponse'
    },
    {
      '1': 'SettleTransfer',
      '2': '.tokuly.plans.v1.SettleTransferRequest',
      '3': '.tokuly.plans.v1.SettleTransferResponse'
    },
    {
      '1': 'RemoveSettlement',
      '2': '.tokuly.plans.v1.RemoveSettlementRequest',
      '3': '.tokuly.plans.v1.RemoveSettlementResponse'
    },
  ],
};

@$core.Deprecated('Use planServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PlanServiceBase$messageJson = {
  '.tokuly.plans.v1.CreatePlanRequest': CreatePlanRequest$json,
  '.tokuly.plans.v1.PlanTime': PlanTime$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.plans.v1.PlanPlace': PlanPlace$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.plans.v1.CreatePlanResponse': CreatePlanResponse$json,
  '.tokuly.plans.v1.Plan': Plan$json,
  '.tokuly.plans.v1.PlanCounts': PlanCounts$json,
  '.tokuly.plans.v1.PlanParticipant': PlanParticipant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.plans.v1.ChecklistItem': ChecklistItem$json,
  '.tokuly.plans.v1.GetPlanRequest': GetPlanRequest$json,
  '.tokuly.plans.v1.GetPlanResponse': GetPlanResponse$json,
  '.tokuly.plans.v1.UpdatePlanRequest': UpdatePlanRequest$json,
  '.tokuly.plans.v1.UpdatePlanResponse': UpdatePlanResponse$json,
  '.tokuly.plans.v1.CancelPlanRequest': CancelPlanRequest$json,
  '.tokuly.plans.v1.CancelPlanResponse': CancelPlanResponse$json,
  '.tokuly.plans.v1.ListPlansRequest': ListPlansRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.plans.v1.ListPlansResponse': ListPlansResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.plans.v1.InviteToPlanRequest': InviteToPlanRequest$json,
  '.tokuly.plans.v1.InviteToPlanResponse': InviteToPlanResponse$json,
  '.tokuly.plans.v1.RemovePlanParticipantRequest':
      RemovePlanParticipantRequest$json,
  '.tokuly.plans.v1.RemovePlanParticipantResponse':
      RemovePlanParticipantResponse$json,
  '.tokuly.plans.v1.LeavePlanRequest': LeavePlanRequest$json,
  '.tokuly.plans.v1.LeavePlanResponse': LeavePlanResponse$json,
  '.tokuly.plans.v1.SetPlanRoleRequest': SetPlanRoleRequest$json,
  '.tokuly.plans.v1.SetPlanRoleResponse': SetPlanRoleResponse$json,
  '.tokuly.plans.v1.RespondToPlanRequest': RespondToPlanRequest$json,
  '.tokuly.plans.v1.RespondToPlanResponse': RespondToPlanResponse$json,
  '.tokuly.plans.v1.AddChecklistItemRequest': AddChecklistItemRequest$json,
  '.tokuly.plans.v1.AddChecklistItemResponse': AddChecklistItemResponse$json,
  '.tokuly.plans.v1.UpdateChecklistItemRequest':
      UpdateChecklistItemRequest$json,
  '.tokuly.plans.v1.UpdateChecklistItemResponse':
      UpdateChecklistItemResponse$json,
  '.tokuly.plans.v1.RemoveChecklistItemRequest':
      RemoveChecklistItemRequest$json,
  '.tokuly.plans.v1.RemoveChecklistItemResponse':
      RemoveChecklistItemResponse$json,
  '.tokuly.plans.v1.AddExpenseRequest': AddExpenseRequest$json,
  '.tokuly.plans.v1.ExpenseInput': ExpenseInput$json,
  '.tokuly.plans.v1.ExpenseShare': ExpenseShare$json,
  '.tokuly.plans.v1.AddExpenseResponse': AddExpenseResponse$json,
  '.tokuly.plans.v1.Expense': Expense$json,
  '.tokuly.plans.v1.UpdateExpenseRequest': UpdateExpenseRequest$json,
  '.tokuly.plans.v1.UpdateExpenseResponse': UpdateExpenseResponse$json,
  '.tokuly.plans.v1.RemoveExpenseRequest': RemoveExpenseRequest$json,
  '.tokuly.plans.v1.RemoveExpenseResponse': RemoveExpenseResponse$json,
  '.tokuly.plans.v1.ListExpensesRequest': ListExpensesRequest$json,
  '.tokuly.plans.v1.ListExpensesResponse': ListExpensesResponse$json,
  '.tokuly.plans.v1.GetSplitRequest': GetSplitRequest$json,
  '.tokuly.plans.v1.GetSplitResponse': GetSplitResponse$json,
  '.tokuly.plans.v1.CurrencySplit': CurrencySplit$json,
  '.tokuly.plans.v1.Balance': Balance$json,
  '.tokuly.plans.v1.Transfer': Transfer$json,
  '.tokuly.plans.v1.Settlement': Settlement$json,
  '.tokuly.plans.v1.SettleTransferRequest': SettleTransferRequest$json,
  '.tokuly.plans.v1.SettleTransferResponse': SettleTransferResponse$json,
  '.tokuly.plans.v1.RemoveSettlementRequest': RemoveSettlementRequest$json,
  '.tokuly.plans.v1.RemoveSettlementResponse': RemoveSettlementResponse$json,
};

/// Descriptor for `PlanService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List planServiceDescriptor = $convert.base64Decode(
    'CgtQbGFuU2VydmljZRJVCgpDcmVhdGVQbGFuEiIudG9rdWx5LnBsYW5zLnYxLkNyZWF0ZVBsYW'
    '5SZXF1ZXN0GiMudG9rdWx5LnBsYW5zLnYxLkNyZWF0ZVBsYW5SZXNwb25zZRJMCgdHZXRQbGFu'
    'Eh8udG9rdWx5LnBsYW5zLnYxLkdldFBsYW5SZXF1ZXN0GiAudG9rdWx5LnBsYW5zLnYxLkdldF'
    'BsYW5SZXNwb25zZRJVCgpVcGRhdGVQbGFuEiIudG9rdWx5LnBsYW5zLnYxLlVwZGF0ZVBsYW5S'
    'ZXF1ZXN0GiMudG9rdWx5LnBsYW5zLnYxLlVwZGF0ZVBsYW5SZXNwb25zZRJVCgpDYW5jZWxQbG'
    'FuEiIudG9rdWx5LnBsYW5zLnYxLkNhbmNlbFBsYW5SZXF1ZXN0GiMudG9rdWx5LnBsYW5zLnYx'
    'LkNhbmNlbFBsYW5SZXNwb25zZRJSCglMaXN0UGxhbnMSIS50b2t1bHkucGxhbnMudjEuTGlzdF'
    'BsYW5zUmVxdWVzdBoiLnRva3VseS5wbGFucy52MS5MaXN0UGxhbnNSZXNwb25zZRJbCgxJbnZp'
    'dGVUb1BsYW4SJC50b2t1bHkucGxhbnMudjEuSW52aXRlVG9QbGFuUmVxdWVzdBolLnRva3VseS'
    '5wbGFucy52MS5JbnZpdGVUb1BsYW5SZXNwb25zZRJ2ChVSZW1vdmVQbGFuUGFydGljaXBhbnQS'
    'LS50b2t1bHkucGxhbnMudjEuUmVtb3ZlUGxhblBhcnRpY2lwYW50UmVxdWVzdBouLnRva3VseS'
    '5wbGFucy52MS5SZW1vdmVQbGFuUGFydGljaXBhbnRSZXNwb25zZRJSCglMZWF2ZVBsYW4SIS50'
    'b2t1bHkucGxhbnMudjEuTGVhdmVQbGFuUmVxdWVzdBoiLnRva3VseS5wbGFucy52MS5MZWF2ZV'
    'BsYW5SZXNwb25zZRJYCgtTZXRQbGFuUm9sZRIjLnRva3VseS5wbGFucy52MS5TZXRQbGFuUm9s'
    'ZVJlcXVlc3QaJC50b2t1bHkucGxhbnMudjEuU2V0UGxhblJvbGVSZXNwb25zZRJeCg1SZXNwb2'
    '5kVG9QbGFuEiUudG9rdWx5LnBsYW5zLnYxLlJlc3BvbmRUb1BsYW5SZXF1ZXN0GiYudG9rdWx5'
    'LnBsYW5zLnYxLlJlc3BvbmRUb1BsYW5SZXNwb25zZRJnChBBZGRDaGVja2xpc3RJdGVtEigudG'
    '9rdWx5LnBsYW5zLnYxLkFkZENoZWNrbGlzdEl0ZW1SZXF1ZXN0GikudG9rdWx5LnBsYW5zLnYx'
    'LkFkZENoZWNrbGlzdEl0ZW1SZXNwb25zZRJwChNVcGRhdGVDaGVja2xpc3RJdGVtEisudG9rdW'
    'x5LnBsYW5zLnYxLlVwZGF0ZUNoZWNrbGlzdEl0ZW1SZXF1ZXN0GiwudG9rdWx5LnBsYW5zLnYx'
    'LlVwZGF0ZUNoZWNrbGlzdEl0ZW1SZXNwb25zZRJwChNSZW1vdmVDaGVja2xpc3RJdGVtEisudG'
    '9rdWx5LnBsYW5zLnYxLlJlbW92ZUNoZWNrbGlzdEl0ZW1SZXF1ZXN0GiwudG9rdWx5LnBsYW5z'
    'LnYxLlJlbW92ZUNoZWNrbGlzdEl0ZW1SZXNwb25zZRJVCgpBZGRFeHBlbnNlEiIudG9rdWx5Ln'
    'BsYW5zLnYxLkFkZEV4cGVuc2VSZXF1ZXN0GiMudG9rdWx5LnBsYW5zLnYxLkFkZEV4cGVuc2VS'
    'ZXNwb25zZRJeCg1VcGRhdGVFeHBlbnNlEiUudG9rdWx5LnBsYW5zLnYxLlVwZGF0ZUV4cGVuc2'
    'VSZXF1ZXN0GiYudG9rdWx5LnBsYW5zLnYxLlVwZGF0ZUV4cGVuc2VSZXNwb25zZRJeCg1SZW1v'
    'dmVFeHBlbnNlEiUudG9rdWx5LnBsYW5zLnYxLlJlbW92ZUV4cGVuc2VSZXF1ZXN0GiYudG9rdW'
    'x5LnBsYW5zLnYxLlJlbW92ZUV4cGVuc2VSZXNwb25zZRJbCgxMaXN0RXhwZW5zZXMSJC50b2t1'
    'bHkucGxhbnMudjEuTGlzdEV4cGVuc2VzUmVxdWVzdBolLnRva3VseS5wbGFucy52MS5MaXN0RX'
    'hwZW5zZXNSZXNwb25zZRJPCghHZXRTcGxpdBIgLnRva3VseS5wbGFucy52MS5HZXRTcGxpdFJl'
    'cXVlc3QaIS50b2t1bHkucGxhbnMudjEuR2V0U3BsaXRSZXNwb25zZRJhCg5TZXR0bGVUcmFuc2'
    'ZlchImLnRva3VseS5wbGFucy52MS5TZXR0bGVUcmFuc2ZlclJlcXVlc3QaJy50b2t1bHkucGxh'
    'bnMudjEuU2V0dGxlVHJhbnNmZXJSZXNwb25zZRJnChBSZW1vdmVTZXR0bGVtZW50EigudG9rdW'
    'x5LnBsYW5zLnYxLlJlbW92ZVNldHRsZW1lbnRSZXF1ZXN0GikudG9rdWx5LnBsYW5zLnYxLlJl'
    'bW92ZVNldHRsZW1lbnRSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> PollServiceBase$json = {
  '1': 'PollService',
  '2': [
    {
      '1': 'CreatePoll',
      '2': '.tokuly.plans.v1.CreatePollRequest',
      '3': '.tokuly.plans.v1.CreatePollResponse'
    },
    {
      '1': 'GetPoll',
      '2': '.tokuly.plans.v1.GetPollRequest',
      '3': '.tokuly.plans.v1.GetPollResponse'
    },
    {
      '1': 'UpdatePoll',
      '2': '.tokuly.plans.v1.UpdatePollRequest',
      '3': '.tokuly.plans.v1.UpdatePollResponse'
    },
    {
      '1': 'ListPolls',
      '2': '.tokuly.plans.v1.ListPollsRequest',
      '3': '.tokuly.plans.v1.ListPollsResponse'
    },
    {
      '1': 'InviteToPoll',
      '2': '.tokuly.plans.v1.InviteToPollRequest',
      '3': '.tokuly.plans.v1.InviteToPollResponse'
    },
    {
      '1': 'AnswerPoll',
      '2': '.tokuly.plans.v1.AnswerPollRequest',
      '3': '.tokuly.plans.v1.AnswerPollResponse'
    },
    {
      '1': 'ClosePoll',
      '2': '.tokuly.plans.v1.ClosePollRequest',
      '3': '.tokuly.plans.v1.ClosePollResponse'
    },
    {
      '1': 'ReopenPoll',
      '2': '.tokuly.plans.v1.ReopenPollRequest',
      '3': '.tokuly.plans.v1.ReopenPollResponse'
    },
    {
      '1': 'FinalizePoll',
      '2': '.tokuly.plans.v1.FinalizePollRequest',
      '3': '.tokuly.plans.v1.FinalizePollResponse'
    },
    {
      '1': 'DeletePoll',
      '2': '.tokuly.plans.v1.DeletePollRequest',
      '3': '.tokuly.plans.v1.DeletePollResponse'
    },
    {
      '1': 'LeavePoll',
      '2': '.tokuly.plans.v1.LeavePollRequest',
      '3': '.tokuly.plans.v1.LeavePollResponse'
    },
    {
      '1': 'RemovePollParticipant',
      '2': '.tokuly.plans.v1.RemovePollParticipantRequest',
      '3': '.tokuly.plans.v1.RemovePollParticipantResponse'
    },
    {
      '1': 'RemindPollParticipants',
      '2': '.tokuly.plans.v1.RemindPollParticipantsRequest',
      '3': '.tokuly.plans.v1.RemindPollParticipantsResponse'
    },
  ],
};

@$core.Deprecated('Use pollServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PollServiceBase$messageJson = {
  '.tokuly.plans.v1.CreatePollRequest': CreatePollRequest$json,
  '.tokuly.plans.v1.PollSlotInput': PollSlotInput$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.plans.v1.CreatePollResponse': CreatePollResponse$json,
  '.tokuly.plans.v1.Poll': Poll$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.plans.v1.PollSlot': PollSlot$json,
  '.tokuly.plans.v1.PollParticipant': PollParticipant$json,
  '.tokuly.plans.v1.SlotAnswer': SlotAnswer$json,
  '.tokuly.plans.v1.GetPollRequest': GetPollRequest$json,
  '.tokuly.plans.v1.GetPollResponse': GetPollResponse$json,
  '.tokuly.plans.v1.UpdatePollRequest': UpdatePollRequest$json,
  '.tokuly.plans.v1.UpdatePollResponse': UpdatePollResponse$json,
  '.tokuly.plans.v1.ListPollsRequest': ListPollsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.plans.v1.ListPollsResponse': ListPollsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.plans.v1.InviteToPollRequest': InviteToPollRequest$json,
  '.tokuly.plans.v1.InviteToPollResponse': InviteToPollResponse$json,
  '.tokuly.plans.v1.AnswerPollRequest': AnswerPollRequest$json,
  '.tokuly.plans.v1.AnswerPollResponse': AnswerPollResponse$json,
  '.tokuly.plans.v1.ClosePollRequest': ClosePollRequest$json,
  '.tokuly.plans.v1.ClosePollResponse': ClosePollResponse$json,
  '.tokuly.plans.v1.ReopenPollRequest': ReopenPollRequest$json,
  '.tokuly.plans.v1.ReopenPollResponse': ReopenPollResponse$json,
  '.tokuly.plans.v1.FinalizePollRequest': FinalizePollRequest$json,
  '.tokuly.plans.v1.PlanPlace': PlanPlace$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.plans.v1.FinalizePollResponse': FinalizePollResponse$json,
  '.tokuly.plans.v1.Plan': Plan$json,
  '.tokuly.plans.v1.PlanTime': PlanTime$json,
  '.tokuly.plans.v1.PlanCounts': PlanCounts$json,
  '.tokuly.plans.v1.PlanParticipant': PlanParticipant$json,
  '.tokuly.plans.v1.ChecklistItem': ChecklistItem$json,
  '.tokuly.plans.v1.DeletePollRequest': DeletePollRequest$json,
  '.tokuly.plans.v1.DeletePollResponse': DeletePollResponse$json,
  '.tokuly.plans.v1.LeavePollRequest': LeavePollRequest$json,
  '.tokuly.plans.v1.LeavePollResponse': LeavePollResponse$json,
  '.tokuly.plans.v1.RemovePollParticipantRequest':
      RemovePollParticipantRequest$json,
  '.tokuly.plans.v1.RemovePollParticipantResponse':
      RemovePollParticipantResponse$json,
  '.tokuly.plans.v1.RemindPollParticipantsRequest':
      RemindPollParticipantsRequest$json,
  '.tokuly.plans.v1.RemindPollParticipantsResponse':
      RemindPollParticipantsResponse$json,
};

/// Descriptor for `PollService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List pollServiceDescriptor = $convert.base64Decode(
    'CgtQb2xsU2VydmljZRJVCgpDcmVhdGVQb2xsEiIudG9rdWx5LnBsYW5zLnYxLkNyZWF0ZVBvbG'
    'xSZXF1ZXN0GiMudG9rdWx5LnBsYW5zLnYxLkNyZWF0ZVBvbGxSZXNwb25zZRJMCgdHZXRQb2xs'
    'Eh8udG9rdWx5LnBsYW5zLnYxLkdldFBvbGxSZXF1ZXN0GiAudG9rdWx5LnBsYW5zLnYxLkdldF'
    'BvbGxSZXNwb25zZRJVCgpVcGRhdGVQb2xsEiIudG9rdWx5LnBsYW5zLnYxLlVwZGF0ZVBvbGxS'
    'ZXF1ZXN0GiMudG9rdWx5LnBsYW5zLnYxLlVwZGF0ZVBvbGxSZXNwb25zZRJSCglMaXN0UG9sbH'
    'MSIS50b2t1bHkucGxhbnMudjEuTGlzdFBvbGxzUmVxdWVzdBoiLnRva3VseS5wbGFucy52MS5M'
    'aXN0UG9sbHNSZXNwb25zZRJbCgxJbnZpdGVUb1BvbGwSJC50b2t1bHkucGxhbnMudjEuSW52aX'
    'RlVG9Qb2xsUmVxdWVzdBolLnRva3VseS5wbGFucy52MS5JbnZpdGVUb1BvbGxSZXNwb25zZRJV'
    'CgpBbnN3ZXJQb2xsEiIudG9rdWx5LnBsYW5zLnYxLkFuc3dlclBvbGxSZXF1ZXN0GiMudG9rdW'
    'x5LnBsYW5zLnYxLkFuc3dlclBvbGxSZXNwb25zZRJSCglDbG9zZVBvbGwSIS50b2t1bHkucGxh'
    'bnMudjEuQ2xvc2VQb2xsUmVxdWVzdBoiLnRva3VseS5wbGFucy52MS5DbG9zZVBvbGxSZXNwb2'
    '5zZRJVCgpSZW9wZW5Qb2xsEiIudG9rdWx5LnBsYW5zLnYxLlJlb3BlblBvbGxSZXF1ZXN0GiMu'
    'dG9rdWx5LnBsYW5zLnYxLlJlb3BlblBvbGxSZXNwb25zZRJbCgxGaW5hbGl6ZVBvbGwSJC50b2'
    't1bHkucGxhbnMudjEuRmluYWxpemVQb2xsUmVxdWVzdBolLnRva3VseS5wbGFucy52MS5GaW5h'
    'bGl6ZVBvbGxSZXNwb25zZRJVCgpEZWxldGVQb2xsEiIudG9rdWx5LnBsYW5zLnYxLkRlbGV0ZV'
    'BvbGxSZXF1ZXN0GiMudG9rdWx5LnBsYW5zLnYxLkRlbGV0ZVBvbGxSZXNwb25zZRJSCglMZWF2'
    'ZVBvbGwSIS50b2t1bHkucGxhbnMudjEuTGVhdmVQb2xsUmVxdWVzdBoiLnRva3VseS5wbGFucy'
    '52MS5MZWF2ZVBvbGxSZXNwb25zZRJ2ChVSZW1vdmVQb2xsUGFydGljaXBhbnQSLS50b2t1bHku'
    'cGxhbnMudjEuUmVtb3ZlUG9sbFBhcnRpY2lwYW50UmVxdWVzdBouLnRva3VseS5wbGFucy52MS'
    '5SZW1vdmVQb2xsUGFydGljaXBhbnRSZXNwb25zZRJ5ChZSZW1pbmRQb2xsUGFydGljaXBhbnRz'
    'Ei4udG9rdWx5LnBsYW5zLnYxLlJlbWluZFBvbGxQYXJ0aWNpcGFudHNSZXF1ZXN0Gi8udG9rdW'
    'x5LnBsYW5zLnYxLlJlbWluZFBvbGxQYXJ0aWNpcGFudHNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> AnniversaryServiceBase$json = {
  '1': 'AnniversaryService',
  '2': [
    {
      '1': 'CreateCountdown',
      '2': '.tokuly.plans.v1.CreateCountdownRequest',
      '3': '.tokuly.plans.v1.CreateCountdownResponse'
    },
    {
      '1': 'UpdateCountdown',
      '2': '.tokuly.plans.v1.UpdateCountdownRequest',
      '3': '.tokuly.plans.v1.UpdateCountdownResponse'
    },
    {
      '1': 'DeleteCountdown',
      '2': '.tokuly.plans.v1.DeleteCountdownRequest',
      '3': '.tokuly.plans.v1.DeleteCountdownResponse'
    },
    {
      '1': 'GetCountdown',
      '2': '.tokuly.plans.v1.GetCountdownRequest',
      '3': '.tokuly.plans.v1.GetCountdownResponse'
    },
    {
      '1': 'ListCountdowns',
      '2': '.tokuly.plans.v1.ListCountdownsRequest',
      '3': '.tokuly.plans.v1.ListCountdownsResponse'
    },
    {
      '1': 'StartFriendshipCounter',
      '2': '.tokuly.plans.v1.StartFriendshipCounterRequest',
      '3': '.tokuly.plans.v1.StartFriendshipCounterResponse'
    },
    {
      '1': 'InviteCouple',
      '2': '.tokuly.plans.v1.InviteCoupleRequest',
      '3': '.tokuly.plans.v1.InviteCoupleResponse'
    },
    {
      '1': 'RespondCoupleInvite',
      '2': '.tokuly.plans.v1.RespondCoupleInviteRequest',
      '3': '.tokuly.plans.v1.RespondCoupleInviteResponse'
    },
    {
      '1': 'UpdateAnniversary',
      '2': '.tokuly.plans.v1.UpdateAnniversaryRequest',
      '3': '.tokuly.plans.v1.UpdateAnniversaryResponse'
    },
    {
      '1': 'EndAnniversary',
      '2': '.tokuly.plans.v1.EndAnniversaryRequest',
      '3': '.tokuly.plans.v1.EndAnniversaryResponse'
    },
    {
      '1': 'ListAnniversaries',
      '2': '.tokuly.plans.v1.ListAnniversariesRequest',
      '3': '.tokuly.plans.v1.ListAnniversariesResponse'
    },
    {
      '1': 'ListBirthdays',
      '2': '.tokuly.plans.v1.ListBirthdaysRequest',
      '3': '.tokuly.plans.v1.ListBirthdaysResponse'
    },
    {
      '1': 'GetPlansSettings',
      '2': '.tokuly.plans.v1.GetPlansSettingsRequest',
      '3': '.tokuly.plans.v1.GetPlansSettingsResponse'
    },
    {
      '1': 'UpdatePlansSettings',
      '2': '.tokuly.plans.v1.UpdatePlansSettingsRequest',
      '3': '.tokuly.plans.v1.UpdatePlansSettingsResponse'
    },
  ],
};

@$core.Deprecated('Use anniversaryServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AnniversaryServiceBase$messageJson = {
  '.tokuly.plans.v1.CreateCountdownRequest': CreateCountdownRequest$json,
  '.tokuly.plans.v1.CreateCountdownResponse': CreateCountdownResponse$json,
  '.tokuly.plans.v1.Countdown': Countdown$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.plans.v1.UpdateCountdownRequest': UpdateCountdownRequest$json,
  '.tokuly.plans.v1.UpdateCountdownResponse': UpdateCountdownResponse$json,
  '.tokuly.plans.v1.DeleteCountdownRequest': DeleteCountdownRequest$json,
  '.tokuly.plans.v1.DeleteCountdownResponse': DeleteCountdownResponse$json,
  '.tokuly.plans.v1.GetCountdownRequest': GetCountdownRequest$json,
  '.tokuly.plans.v1.GetCountdownResponse': GetCountdownResponse$json,
  '.tokuly.plans.v1.ListCountdownsRequest': ListCountdownsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.plans.v1.ListCountdownsResponse': ListCountdownsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.plans.v1.StartFriendshipCounterRequest':
      StartFriendshipCounterRequest$json,
  '.tokuly.plans.v1.StartFriendshipCounterResponse':
      StartFriendshipCounterResponse$json,
  '.tokuly.plans.v1.Anniversary': Anniversary$json,
  '.tokuly.plans.v1.Milestone': Milestone$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.plans.v1.InviteCoupleRequest': InviteCoupleRequest$json,
  '.tokuly.plans.v1.InviteCoupleResponse': InviteCoupleResponse$json,
  '.tokuly.plans.v1.RespondCoupleInviteRequest':
      RespondCoupleInviteRequest$json,
  '.tokuly.plans.v1.RespondCoupleInviteResponse':
      RespondCoupleInviteResponse$json,
  '.tokuly.plans.v1.UpdateAnniversaryRequest': UpdateAnniversaryRequest$json,
  '.tokuly.plans.v1.UpdateAnniversaryResponse': UpdateAnniversaryResponse$json,
  '.tokuly.plans.v1.EndAnniversaryRequest': EndAnniversaryRequest$json,
  '.tokuly.plans.v1.EndAnniversaryResponse': EndAnniversaryResponse$json,
  '.tokuly.plans.v1.ListAnniversariesRequest': ListAnniversariesRequest$json,
  '.tokuly.plans.v1.ListAnniversariesResponse': ListAnniversariesResponse$json,
  '.tokuly.plans.v1.ListBirthdaysRequest': ListBirthdaysRequest$json,
  '.tokuly.plans.v1.ListBirthdaysResponse': ListBirthdaysResponse$json,
  '.tokuly.plans.v1.Birthday': Birthday$json,
  '.tokuly.plans.v1.GetPlansSettingsRequest': GetPlansSettingsRequest$json,
  '.tokuly.plans.v1.GetPlansSettingsResponse': GetPlansSettingsResponse$json,
  '.tokuly.plans.v1.PlansSettings': PlansSettings$json,
  '.tokuly.plans.v1.UpdatePlansSettingsRequest':
      UpdatePlansSettingsRequest$json,
  '.tokuly.plans.v1.UpdatePlansSettingsResponse':
      UpdatePlansSettingsResponse$json,
};

/// Descriptor for `AnniversaryService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List anniversaryServiceDescriptor = $convert.base64Decode(
    'ChJBbm5pdmVyc2FyeVNlcnZpY2USZAoPQ3JlYXRlQ291bnRkb3duEicudG9rdWx5LnBsYW5zLn'
    'YxLkNyZWF0ZUNvdW50ZG93blJlcXVlc3QaKC50b2t1bHkucGxhbnMudjEuQ3JlYXRlQ291bnRk'
    'b3duUmVzcG9uc2USZAoPVXBkYXRlQ291bnRkb3duEicudG9rdWx5LnBsYW5zLnYxLlVwZGF0ZU'
    'NvdW50ZG93blJlcXVlc3QaKC50b2t1bHkucGxhbnMudjEuVXBkYXRlQ291bnRkb3duUmVzcG9u'
    'c2USZAoPRGVsZXRlQ291bnRkb3duEicudG9rdWx5LnBsYW5zLnYxLkRlbGV0ZUNvdW50ZG93bl'
    'JlcXVlc3QaKC50b2t1bHkucGxhbnMudjEuRGVsZXRlQ291bnRkb3duUmVzcG9uc2USWwoMR2V0'
    'Q291bnRkb3duEiQudG9rdWx5LnBsYW5zLnYxLkdldENvdW50ZG93blJlcXVlc3QaJS50b2t1bH'
    'kucGxhbnMudjEuR2V0Q291bnRkb3duUmVzcG9uc2USYQoOTGlzdENvdW50ZG93bnMSJi50b2t1'
    'bHkucGxhbnMudjEuTGlzdENvdW50ZG93bnNSZXF1ZXN0GicudG9rdWx5LnBsYW5zLnYxLkxpc3'
    'RDb3VudGRvd25zUmVzcG9uc2USeQoWU3RhcnRGcmllbmRzaGlwQ291bnRlchIuLnRva3VseS5w'
    'bGFucy52MS5TdGFydEZyaWVuZHNoaXBDb3VudGVyUmVxdWVzdBovLnRva3VseS5wbGFucy52MS'
    '5TdGFydEZyaWVuZHNoaXBDb3VudGVyUmVzcG9uc2USWwoMSW52aXRlQ291cGxlEiQudG9rdWx5'
    'LnBsYW5zLnYxLkludml0ZUNvdXBsZVJlcXVlc3QaJS50b2t1bHkucGxhbnMudjEuSW52aXRlQ2'
    '91cGxlUmVzcG9uc2UScAoTUmVzcG9uZENvdXBsZUludml0ZRIrLnRva3VseS5wbGFucy52MS5S'
    'ZXNwb25kQ291cGxlSW52aXRlUmVxdWVzdBosLnRva3VseS5wbGFucy52MS5SZXNwb25kQ291cG'
    'xlSW52aXRlUmVzcG9uc2USagoRVXBkYXRlQW5uaXZlcnNhcnkSKS50b2t1bHkucGxhbnMudjEu'
    'VXBkYXRlQW5uaXZlcnNhcnlSZXF1ZXN0GioudG9rdWx5LnBsYW5zLnYxLlVwZGF0ZUFubml2ZX'
    'JzYXJ5UmVzcG9uc2USYQoORW5kQW5uaXZlcnNhcnkSJi50b2t1bHkucGxhbnMudjEuRW5kQW5u'
    'aXZlcnNhcnlSZXF1ZXN0GicudG9rdWx5LnBsYW5zLnYxLkVuZEFubml2ZXJzYXJ5UmVzcG9uc2'
    'USagoRTGlzdEFubml2ZXJzYXJpZXMSKS50b2t1bHkucGxhbnMudjEuTGlzdEFubml2ZXJzYXJp'
    'ZXNSZXF1ZXN0GioudG9rdWx5LnBsYW5zLnYxLkxpc3RBbm5pdmVyc2FyaWVzUmVzcG9uc2USXg'
    'oNTGlzdEJpcnRoZGF5cxIlLnRva3VseS5wbGFucy52MS5MaXN0QmlydGhkYXlzUmVxdWVzdBom'
    'LnRva3VseS5wbGFucy52MS5MaXN0QmlydGhkYXlzUmVzcG9uc2USZwoQR2V0UGxhbnNTZXR0aW'
    '5ncxIoLnRva3VseS5wbGFucy52MS5HZXRQbGFuc1NldHRpbmdzUmVxdWVzdBopLnRva3VseS5w'
    'bGFucy52MS5HZXRQbGFuc1NldHRpbmdzUmVzcG9uc2UScAoTVXBkYXRlUGxhbnNTZXR0aW5ncx'
    'IrLnRva3VseS5wbGFucy52MS5VcGRhdGVQbGFuc1NldHRpbmdzUmVxdWVzdBosLnRva3VseS5w'
    'bGFucy52MS5VcGRhdGVQbGFuc1NldHRpbmdzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> CalendarServiceBase$json = {
  '1': 'CalendarService',
  '2': [
    {
      '1': 'GetCalendar',
      '2': '.tokuly.plans.v1.GetCalendarRequest',
      '3': '.tokuly.plans.v1.GetCalendarResponse'
    },
  ],
};

@$core.Deprecated('Use calendarServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CalendarServiceBase$messageJson = {
  '.tokuly.plans.v1.GetCalendarRequest': GetCalendarRequest$json,
  '.tokuly.plans.v1.GetCalendarResponse': GetCalendarResponse$json,
  '.tokuly.plans.v1.CalendarEntry': CalendarEntry$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
};

/// Descriptor for `CalendarService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List calendarServiceDescriptor = $convert.base64Decode(
    'Cg9DYWxlbmRhclNlcnZpY2USWAoLR2V0Q2FsZW5kYXISIy50b2t1bHkucGxhbnMudjEuR2V0Q2'
    'FsZW5kYXJSZXF1ZXN0GiQudG9rdWx5LnBsYW5zLnYxLkdldENhbGVuZGFyUmVzcG9uc2U=');
