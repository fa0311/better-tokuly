// This is a generated file - do not edit.
//
// Generated from tokuly/admin/v1/admin.proto.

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

@$core.Deprecated('Use caseStatusDescriptor instead')
const CaseStatus$json = {
  '1': 'CaseStatus',
  '2': [
    {'1': 'CASE_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'CASE_STATUS_OPEN', '2': 1},
    {'1': 'CASE_STATUS_RESOLVED', '2': 2},
  ],
};

/// Descriptor for `CaseStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List caseStatusDescriptor = $convert.base64Decode(
    'CgpDYXNlU3RhdHVzEhsKF0NBU0VfU1RBVFVTX1VOU1BFQ0lGSUVEEAASFAoQQ0FTRV9TVEFUVV'
    'NfT1BFThABEhgKFENBU0VfU1RBVFVTX1JFU09MVkVEEAI=');

@$core.Deprecated('Use reportCategoryDescriptor instead')
const ReportCategory$json = {
  '1': 'ReportCategory',
  '2': [
    {'1': 'REPORT_CATEGORY_UNSPECIFIED', '2': 0},
    {'1': 'REPORT_CATEGORY_SPAM', '2': 1},
    {'1': 'REPORT_CATEGORY_HARASSMENT', '2': 2},
    {'1': 'REPORT_CATEGORY_HATE', '2': 3},
    {'1': 'REPORT_CATEGORY_SEXUAL', '2': 4},
    {'1': 'REPORT_CATEGORY_VIOLENCE', '2': 5},
    {'1': 'REPORT_CATEGORY_SELF_HARM', '2': 6},
    {'1': 'REPORT_CATEGORY_ILLEGAL', '2': 7},
    {'1': 'REPORT_CATEGORY_IMPERSONATION', '2': 8},
    {'1': 'REPORT_CATEGORY_COPYRIGHT', '2': 9},
    {'1': 'REPORT_CATEGORY_OTHER', '2': 10},
  ],
};

/// Descriptor for `ReportCategory`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List reportCategoryDescriptor = $convert.base64Decode(
    'Cg5SZXBvcnRDYXRlZ29yeRIfChtSRVBPUlRfQ0FURUdPUllfVU5TUEVDSUZJRUQQABIYChRSRV'
    'BPUlRfQ0FURUdPUllfU1BBTRABEh4KGlJFUE9SVF9DQVRFR09SWV9IQVJBU1NNRU5UEAISGAoU'
    'UkVQT1JUX0NBVEVHT1JZX0hBVEUQAxIaChZSRVBPUlRfQ0FURUdPUllfU0VYVUFMEAQSHAoYUk'
    'VQT1JUX0NBVEVHT1JZX1ZJT0xFTkNFEAUSHQoZUkVQT1JUX0NBVEVHT1JZX1NFTEZfSEFSTRAG'
    'EhsKF1JFUE9SVF9DQVRFR09SWV9JTExFR0FMEAcSIQodUkVQT1JUX0NBVEVHT1JZX0lNUEVSU0'
    '9OQVRJT04QCBIdChlSRVBPUlRfQ0FURUdPUllfQ09QWVJJR0hUEAkSGQoVUkVQT1JUX0NBVEVH'
    'T1JZX09USEVSEAo=');

@$core.Deprecated('Use moderationActionKindDescriptor instead')
const ModerationActionKind$json = {
  '1': 'ModerationActionKind',
  '2': [
    {'1': 'MODERATION_ACTION_KIND_UNSPECIFIED', '2': 0},
    {'1': 'MODERATION_ACTION_KIND_DISMISS', '2': 1},
    {'1': 'MODERATION_ACTION_KIND_REMOVE_CONTENT', '2': 2},
    {'1': 'MODERATION_ACTION_KIND_WARN', '2': 3},
    {'1': 'MODERATION_ACTION_KIND_SUSPEND', '2': 4},
    {'1': 'MODERATION_ACTION_KIND_BAN', '2': 5},
    {'1': 'MODERATION_ACTION_KIND_UNSUSPEND', '2': 6},
  ],
};

/// Descriptor for `ModerationActionKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List moderationActionKindDescriptor = $convert.base64Decode(
    'ChRNb2RlcmF0aW9uQWN0aW9uS2luZBImCiJNT0RFUkFUSU9OX0FDVElPTl9LSU5EX1VOU1BFQ0'
    'lGSUVEEAASIgoeTU9ERVJBVElPTl9BQ1RJT05fS0lORF9ESVNNSVNTEAESKQolTU9ERVJBVElP'
    'Tl9BQ1RJT05fS0lORF9SRU1PVkVfQ09OVEVOVBACEh8KG01PREVSQVRJT05fQUNUSU9OX0tJTk'
    'RfV0FSThADEiIKHk1PREVSQVRJT05fQUNUSU9OX0tJTkRfU1VTUEVORBAEEh4KGk1PREVSQVRJ'
    'T05fQUNUSU9OX0tJTkRfQkFOEAUSJAogTU9ERVJBVElPTl9BQ1RJT05fS0lORF9VTlNVU1BFTk'
    'QQBg==');

@$core.Deprecated('Use assigneeFilterDescriptor instead')
const AssigneeFilter$json = {
  '1': 'AssigneeFilter',
  '2': [
    {'1': 'ASSIGNEE_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'ASSIGNEE_FILTER_MINE', '2': 1},
    {'1': 'ASSIGNEE_FILTER_UNASSIGNED', '2': 2},
  ],
};

/// Descriptor for `AssigneeFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List assigneeFilterDescriptor = $convert.base64Decode(
    'Cg5Bc3NpZ25lZUZpbHRlchIfChtBU1NJR05FRV9GSUxURVJfVU5TUEVDSUZJRUQQABIYChRBU1'
    'NJR05FRV9GSUxURVJfTUlORRABEh4KGkFTU0lHTkVFX0ZJTFRFUl9VTkFTU0lHTkVEEAI=');

@$core.Deprecated('Use caseSortDescriptor instead')
const CaseSort$json = {
  '1': 'CaseSort',
  '2': [
    {'1': 'CASE_SORT_UNSPECIFIED', '2': 0},
    {'1': 'CASE_SORT_OLDEST', '2': 1},
    {'1': 'CASE_SORT_MOST_REPORTED', '2': 2},
  ],
};

/// Descriptor for `CaseSort`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List caseSortDescriptor = $convert.base64Decode(
    'CghDYXNlU29ydBIZChVDQVNFX1NPUlRfVU5TUEVDSUZJRUQQABIUChBDQVNFX1NPUlRfT0xERV'
    'NUEAESGwoXQ0FTRV9TT1JUX01PU1RfUkVQT1JURUQQAg==');

@$core.Deprecated('Use accountStateDescriptor instead')
const AccountState$json = {
  '1': 'AccountState',
  '2': [
    {'1': 'ACCOUNT_STATE_UNSPECIFIED', '2': 0},
    {'1': 'ACCOUNT_STATE_ACTIVE', '2': 1},
    {'1': 'ACCOUNT_STATE_SUSPENDED', '2': 2},
    {'1': 'ACCOUNT_STATE_DELETION_SCHEDULED', '2': 3},
    {'1': 'ACCOUNT_STATE_DELETED', '2': 4},
  ],
};

/// Descriptor for `AccountState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List accountStateDescriptor = $convert.base64Decode(
    'CgxBY2NvdW50U3RhdGUSHQoZQUNDT1VOVF9TVEFURV9VTlNQRUNJRklFRBAAEhgKFEFDQ09VTl'
    'RfU1RBVEVfQUNUSVZFEAESGwoXQUNDT1VOVF9TVEFURV9TVVNQRU5ERUQQAhIkCiBBQ0NPVU5U'
    'X1NUQVRFX0RFTEVUSU9OX1NDSEVEVUxFRBADEhkKFUFDQ09VTlRfU1RBVEVfREVMRVRFRBAE');

@$core.Deprecated('Use flagDecisionDescriptor instead')
const FlagDecision$json = {
  '1': 'FlagDecision',
  '2': [
    {'1': 'FLAG_DECISION_UNSPECIFIED', '2': 0},
    {'1': 'FLAG_DECISION_ALLOW_LISTED', '2': 1},
    {'1': 'FLAG_DECISION_DISABLED', '2': 2},
    {'1': 'FLAG_DECISION_EVERYONE', '2': 3},
    {'1': 'FLAG_DECISION_IN_ROLLOUT', '2': 4},
    {'1': 'FLAG_DECISION_OUT_OF_ROLLOUT', '2': 5},
  ],
};

/// Descriptor for `FlagDecision`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List flagDecisionDescriptor = $convert.base64Decode(
    'CgxGbGFnRGVjaXNpb24SHQoZRkxBR19ERUNJU0lPTl9VTlNQRUNJRklFRBAAEh4KGkZMQUdfRE'
    'VDSVNJT05fQUxMT1dfTElTVEVEEAESGgoWRkxBR19ERUNJU0lPTl9ESVNBQkxFRBACEhoKFkZM'
    'QUdfREVDSVNJT05fRVZFUllPTkUQAxIcChhGTEFHX0RFQ0lTSU9OX0lOX1JPTExPVVQQBBIgCh'
    'xGTEFHX0RFQ0lTSU9OX09VVF9PRl9ST0xMT1VUEAU=');

@$core.Deprecated('Use announcementCategoryDescriptor instead')
const AnnouncementCategory$json = {
  '1': 'AnnouncementCategory',
  '2': [
    {'1': 'ANNOUNCEMENT_CATEGORY_UNSPECIFIED', '2': 0},
    {'1': 'ANNOUNCEMENT_CATEGORY_UPDATE', '2': 1},
    {'1': 'ANNOUNCEMENT_CATEGORY_MAINTENANCE', '2': 2},
    {'1': 'ANNOUNCEMENT_CATEGORY_EVENT', '2': 3},
    {'1': 'ANNOUNCEMENT_CATEGORY_IMPORTANT', '2': 4},
  ],
};

/// Descriptor for `AnnouncementCategory`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List announcementCategoryDescriptor = $convert.base64Decode(
    'ChRBbm5vdW5jZW1lbnRDYXRlZ29yeRIlCiFBTk5PVU5DRU1FTlRfQ0FURUdPUllfVU5TUEVDSU'
    'ZJRUQQABIgChxBTk5PVU5DRU1FTlRfQ0FURUdPUllfVVBEQVRFEAESJQohQU5OT1VOQ0VNRU5U'
    'X0NBVEVHT1JZX01BSU5URU5BTkNFEAISHwobQU5OT1VOQ0VNRU5UX0NBVEVHT1JZX0VWRU5UEA'
    'MSIwofQU5OT1VOQ0VNRU5UX0NBVEVHT1JZX0lNUE9SVEFOVBAE');

@$core.Deprecated('Use announcementStatusDescriptor instead')
const AnnouncementStatus$json = {
  '1': 'AnnouncementStatus',
  '2': [
    {'1': 'ANNOUNCEMENT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'ANNOUNCEMENT_STATUS_DRAFT', '2': 1},
    {'1': 'ANNOUNCEMENT_STATUS_SCHEDULED', '2': 2},
    {'1': 'ANNOUNCEMENT_STATUS_PUBLISHED', '2': 3},
  ],
};

/// Descriptor for `AnnouncementStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List announcementStatusDescriptor = $convert.base64Decode(
    'ChJBbm5vdW5jZW1lbnRTdGF0dXMSIwofQU5OT1VOQ0VNRU5UX1NUQVRVU19VTlNQRUNJRklFRB'
    'AAEh0KGUFOTk9VTkNFTUVOVF9TVEFUVVNfRFJBRlQQARIhCh1BTk5PVU5DRU1FTlRfU1RBVFVT'
    'X1NDSEVEVUxFRBACEiEKHUFOTk9VTkNFTUVOVF9TVEFUVVNfUFVCTElTSEVEEAM=');

@$core.Deprecated('Use serverSettingSourceDescriptor instead')
const ServerSettingSource$json = {
  '1': 'ServerSettingSource',
  '2': [
    {'1': 'SERVER_SETTING_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'SERVER_SETTING_SOURCE_DEFAULT', '2': 1},
    {'1': 'SERVER_SETTING_SOURCE_CONSOLE', '2': 2},
    {'1': 'SERVER_SETTING_SOURCE_FILE', '2': 3},
    {'1': 'SERVER_SETTING_SOURCE_ENVIRONMENT', '2': 4},
    {'1': 'SERVER_SETTING_SOURCE_COMMAND_LINE', '2': 5},
  ],
};

/// Descriptor for `ServerSettingSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List serverSettingSourceDescriptor = $convert.base64Decode(
    'ChNTZXJ2ZXJTZXR0aW5nU291cmNlEiUKIVNFUlZFUl9TRVRUSU5HX1NPVVJDRV9VTlNQRUNJRk'
    'lFRBAAEiEKHVNFUlZFUl9TRVRUSU5HX1NPVVJDRV9ERUZBVUxUEAESIQodU0VSVkVSX1NFVFRJ'
    'TkdfU09VUkNFX0NPTlNPTEUQAhIeChpTRVJWRVJfU0VUVElOR19TT1VSQ0VfRklMRRADEiUKIV'
    'NFUlZFUl9TRVRUSU5HX1NPVVJDRV9FTlZJUk9OTUVOVBAEEiYKIlNFUlZFUl9TRVRUSU5HX1NP'
    'VVJDRV9DT01NQU5EX0xJTkUQBQ==');

@$core.Deprecated('Use serverSettingKindDescriptor instead')
const ServerSettingKind$json = {
  '1': 'ServerSettingKind',
  '2': [
    {'1': 'SERVER_SETTING_KIND_UNSPECIFIED', '2': 0},
    {'1': 'SERVER_SETTING_KIND_BOOL', '2': 1},
    {'1': 'SERVER_SETTING_KIND_INTEGER', '2': 2},
    {'1': 'SERVER_SETTING_KIND_NUMBER', '2': 3},
    {'1': 'SERVER_SETTING_KIND_TEXT', '2': 4},
    {'1': 'SERVER_SETTING_KIND_LIST', '2': 5},
  ],
};

/// Descriptor for `ServerSettingKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List serverSettingKindDescriptor = $convert.base64Decode(
    'ChFTZXJ2ZXJTZXR0aW5nS2luZBIjCh9TRVJWRVJfU0VUVElOR19LSU5EX1VOU1BFQ0lGSUVEEA'
    'ASHAoYU0VSVkVSX1NFVFRJTkdfS0lORF9CT09MEAESHwobU0VSVkVSX1NFVFRJTkdfS0lORF9J'
    'TlRFR0VSEAISHgoaU0VSVkVSX1NFVFRJTkdfS0lORF9OVU1CRVIQAxIcChhTRVJWRVJfU0VUVE'
    'lOR19LSU5EX1RFWFQQBBIcChhTRVJWRVJfU0VUVElOR19LSU5EX0xJU1QQBQ==');

@$core.Deprecated('Use serverSettingLockDescriptor instead')
const ServerSettingLock$json = {
  '1': 'ServerSettingLock',
  '2': [
    {'1': 'SERVER_SETTING_LOCK_UNSPECIFIED', '2': 0},
    {'1': 'SERVER_SETTING_LOCK_NONE', '2': 1},
    {'1': 'SERVER_SETTING_LOCK_FILE_ONLY', '2': 2},
    {'1': 'SERVER_SETTING_LOCK_OVERRIDDEN', '2': 3},
    {'1': 'SERVER_SETTING_LOCK_MANAGED_ELSEWHERE', '2': 4},
  ],
};

/// Descriptor for `ServerSettingLock`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List serverSettingLockDescriptor = $convert.base64Decode(
    'ChFTZXJ2ZXJTZXR0aW5nTG9jaxIjCh9TRVJWRVJfU0VUVElOR19MT0NLX1VOU1BFQ0lGSUVEEA'
    'ASHAoYU0VSVkVSX1NFVFRJTkdfTE9DS19OT05FEAESIQodU0VSVkVSX1NFVFRJTkdfTE9DS19G'
    'SUxFX09OTFkQAhIiCh5TRVJWRVJfU0VUVElOR19MT0NLX09WRVJSSURERU4QAxIpCiVTRVJWRV'
    'JfU0VUVElOR19MT0NLX01BTkFHRURfRUxTRVdIRVJFEAQ=');

@$core.Deprecated('Use serverProcessDescriptor instead')
const ServerProcess$json = {
  '1': 'ServerProcess',
  '2': [
    {'1': 'SERVER_PROCESS_UNSPECIFIED', '2': 0},
    {'1': 'SERVER_PROCESS_API', '2': 1},
    {'1': 'SERVER_PROCESS_REALTIME', '2': 2},
    {'1': 'SERVER_PROCESS_WORKER', '2': 3},
  ],
};

/// Descriptor for `ServerProcess`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List serverProcessDescriptor = $convert.base64Decode(
    'Cg1TZXJ2ZXJQcm9jZXNzEh4KGlNFUlZFUl9QUk9DRVNTX1VOU1BFQ0lGSUVEEAASFgoSU0VSVk'
    'VSX1BST0NFU1NfQVBJEAESGwoXU0VSVkVSX1BST0NFU1NfUkVBTFRJTUUQAhIZChVTRVJWRVJf'
    'UFJPQ0VTU19XT1JLRVIQAw==');

@$core.Deprecated('Use moderationCaseDescriptor instead')
const ModerationCase$json = {
  '1': 'ModerationCase',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'subject',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'subject_title', '3': 3, '4': 1, '5': 9, '10': 'subjectTitle'},
    {'1': 'subject_path', '3': 4, '4': 1, '5': 9, '10': 'subjectPath'},
    {
      '1': 'subject_owner',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'subjectOwner'
    },
    {
      '1': 'status',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.CaseStatus',
      '10': 'status'
    },
    {'1': 'report_count', '3': 7, '4': 1, '5': 5, '10': 'reportCount'},
    {
      '1': 'categories',
      '3': 8,
      '4': 3,
      '5': 14,
      '6': '.tokuly.admin.v1.ReportCategory',
      '10': 'categories'
    },
    {
      '1': 'assignee',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'assignee'
    },
    {
      '1': 'assigned_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'assignedAt'
    },
    {
      '1': 'created_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'last_reported_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastReportedAt'
    },
    {
      '1': 'resolution',
      '3': 13,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ModerationActionKind',
      '10': 'resolution'
    },
    {'1': 'content_removed', '3': 14, '4': 1, '5': 8, '10': 'contentRemoved'},
    {
      '1': 'resolution_reason',
      '3': 15,
      '4': 1,
      '5': 9,
      '10': 'resolutionReason'
    },
    {
      '1': 'resolved_by',
      '3': 16,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'resolvedBy'
    },
    {
      '1': 'resolved_at',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'resolvedAt'
    },
    {'1': 'owner_withheld', '3': 18, '4': 1, '5': 8, '10': 'ownerWithheld'},
    {
      '1': 'conflict_of_interest',
      '3': 19,
      '4': 1,
      '5': 8,
      '10': 'conflictOfInterest'
    },
    {'1': 'about_you', '3': 20, '4': 1, '5': 8, '10': 'aboutYou'},
    {'1': 'reported_content', '3': 21, '4': 1, '5': 9, '10': 'reportedContent'},
    {
      '1': 'current_subject',
      '3': 22,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.CaseSubject',
      '10': 'currentSubject'
    },
  ],
};

/// Descriptor for `ModerationCase`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moderationCaseDescriptor = $convert.base64Decode(
    'Cg5Nb2RlcmF0aW9uQ2FzZRIOCgJpZBgBIAEoCVICaWQSNgoHc3ViamVjdBgCIAEoCzIcLnRva3'
    'VseS5jb21tb24udjEuU3ViamVjdFJlZlIHc3ViamVjdBIjCg1zdWJqZWN0X3RpdGxlGAMgASgJ'
    'UgxzdWJqZWN0VGl0bGUSIQoMc3ViamVjdF9wYXRoGAQgASgJUgtzdWJqZWN0UGF0aBJCCg1zdW'
    'JqZWN0X293bmVyGAUgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIMc3ViamVj'
    'dE93bmVyEjMKBnN0YXR1cxgGIAEoDjIbLnRva3VseS5hZG1pbi52MS5DYXNlU3RhdHVzUgZzdG'
    'F0dXMSIQoMcmVwb3J0X2NvdW50GAcgASgFUgtyZXBvcnRDb3VudBI/CgpjYXRlZ29yaWVzGAgg'
    'AygOMh8udG9rdWx5LmFkbWluLnYxLlJlcG9ydENhdGVnb3J5UgpjYXRlZ29yaWVzEjkKCGFzc2'
    'lnbmVlGAkgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIIYXNzaWduZWUSOwoL'
    'YXNzaWduZWRfYXQYCiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgphc3NpZ25lZE'
    'F0EjkKCmNyZWF0ZWRfYXQYCyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVh'
    'dGVkQXQSRAoQbGFzdF9yZXBvcnRlZF9hdBgMIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3'
    'RhbXBSDmxhc3RSZXBvcnRlZEF0EkUKCnJlc29sdXRpb24YDSABKA4yJS50b2t1bHkuYWRtaW4u'
    'djEuTW9kZXJhdGlvbkFjdGlvbktpbmRSCnJlc29sdXRpb24SJwoPY29udGVudF9yZW1vdmVkGA'
    '4gASgIUg5jb250ZW50UmVtb3ZlZBIrChFyZXNvbHV0aW9uX3JlYXNvbhgPIAEoCVIQcmVzb2x1'
    'dGlvblJlYXNvbhI+CgtyZXNvbHZlZF9ieRgQIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlcl'
    'N1bW1hcnlSCnJlc29sdmVkQnkSOwoLcmVzb2x2ZWRfYXQYESABKAsyGi5nb29nbGUucHJvdG9i'
    'dWYuVGltZXN0YW1wUgpyZXNvbHZlZEF0EiUKDm93bmVyX3dpdGhoZWxkGBIgASgIUg1vd25lcl'
    'dpdGhoZWxkEjAKFGNvbmZsaWN0X29mX2ludGVyZXN0GBMgASgIUhJjb25mbGljdE9mSW50ZXJl'
    'c3QSGwoJYWJvdXRfeW91GBQgASgIUghhYm91dFlvdRIpChByZXBvcnRlZF9jb250ZW50GBUgAS'
    'gJUg9yZXBvcnRlZENvbnRlbnQSRQoPY3VycmVudF9zdWJqZWN0GBYgASgLMhwudG9rdWx5LmFk'
    'bWluLnYxLkNhc2VTdWJqZWN0Ug5jdXJyZW50U3ViamVjdA==');

@$core.Deprecated('Use caseSubjectDescriptor instead')
const CaseSubject$json = {
  '1': 'CaseSubject',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'path', '3': 2, '4': 1, '5': 9, '10': 'path'},
  ],
};

/// Descriptor for `CaseSubject`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List caseSubjectDescriptor = $convert.base64Decode(
    'CgtDYXNlU3ViamVjdBIUCgV0aXRsZRgBIAEoCVIFdGl0bGUSEgoEcGF0aBgCIAEoCVIEcGF0aA'
    '==');

@$core.Deprecated('Use caseReportDescriptor instead')
const CaseReport$json = {
  '1': 'CaseReport',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'reporter',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'reporter'
    },
    {
      '1': 'category',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ReportCategory',
      '10': 'category'
    },
    {'1': 'text', '3': 4, '4': 1, '5': 9, '10': 'text'},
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

/// Descriptor for `CaseReport`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List caseReportDescriptor = $convert.base64Decode(
    'CgpDYXNlUmVwb3J0Eg4KAmlkGAEgASgJUgJpZBI5CghyZXBvcnRlchgCIAEoCzIdLnRva3VseS'
    '5jb21tb24udjEuVXNlclN1bW1hcnlSCHJlcG9ydGVyEjsKCGNhdGVnb3J5GAMgASgOMh8udG9r'
    'dWx5LmFkbWluLnYxLlJlcG9ydENhdGVnb3J5UghjYXRlZ29yeRISCgR0ZXh0GAQgASgJUgR0ZX'
    'h0EjkKCmNyZWF0ZWRfYXQYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVh'
    'dGVkQXQ=');

@$core.Deprecated('Use caseNoteDescriptor instead')
const CaseNote$json = {
  '1': 'CaseNote',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'author',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {'1': 'body', '3': 3, '4': 1, '5': 9, '10': 'body'},
    {
      '1': 'created_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `CaseNote`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List caseNoteDescriptor = $convert.base64Decode(
    'CghDYXNlTm90ZRIOCgJpZBgBIAEoCVICaWQSNQoGYXV0aG9yGAIgASgLMh0udG9rdWx5LmNvbW'
    '1vbi52MS5Vc2VyU3VtbWFyeVIGYXV0aG9yEhIKBGJvZHkYAyABKAlSBGJvZHkSOQoKY3JlYXRl'
    'ZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use moderationActionDescriptor instead')
const ModerationAction$json = {
  '1': 'ModerationAction',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ModerationActionKind',
      '10': 'kind'
    },
    {
      '1': 'moderator',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'moderator'
    },
    {
      '1': 'target_user',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'targetUser'
    },
    {
      '1': 'subject',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'subject_title', '3': 6, '4': 1, '5': 9, '10': 'subjectTitle'},
    {'1': 'case_id', '3': 7, '4': 1, '5': 9, '10': 'caseId'},
    {'1': 'reason', '3': 8, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'note', '3': 9, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'expires_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {
      '1': 'created_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'target_withheld', '3': 12, '4': 1, '5': 8, '10': 'targetWithheld'},
  ],
};

/// Descriptor for `ModerationAction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moderationActionDescriptor = $convert.base64Decode(
    'ChBNb2RlcmF0aW9uQWN0aW9uEg4KAmlkGAEgASgJUgJpZBI5CgRraW5kGAIgASgOMiUudG9rdW'
    'x5LmFkbWluLnYxLk1vZGVyYXRpb25BY3Rpb25LaW5kUgRraW5kEjsKCW1vZGVyYXRvchgDIAEo'
    'CzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSCW1vZGVyYXRvchI+Cgt0YXJnZXRfdX'
    'NlchgEIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSCnRhcmdldFVzZXISNgoH'
    'c3ViamVjdBgFIAEoCzIcLnRva3VseS5jb21tb24udjEuU3ViamVjdFJlZlIHc3ViamVjdBIjCg'
    '1zdWJqZWN0X3RpdGxlGAYgASgJUgxzdWJqZWN0VGl0bGUSFwoHY2FzZV9pZBgHIAEoCVIGY2Fz'
    'ZUlkEhYKBnJlYXNvbhgIIAEoCVIGcmVhc29uEhIKBG5vdGUYCSABKAlSBG5vdGUSOQoKZXhwaX'
    'Jlc19hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdBI5Cgpj'
    'cmVhdGVkX2F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0Ei'
    'cKD3RhcmdldF93aXRoaGVsZBgMIAEoCFIOdGFyZ2V0V2l0aGhlbGQ=');

@$core.Deprecated('Use userModerationSummaryDescriptor instead')
const UserModerationSummary$json = {
  '1': 'UserModerationSummary',
  '2': [
    {'1': 'reports_received', '3': 1, '4': 1, '5': 5, '10': 'reportsReceived'},
    {'1': 'reports_filed', '3': 2, '4': 1, '5': 5, '10': 'reportsFiled'},
    {'1': 'open_cases', '3': 3, '4': 1, '5': 5, '10': 'openCases'},
    {'1': 'warnings', '3': 4, '4': 1, '5': 5, '10': 'warnings'},
    {'1': 'content_removals', '3': 5, '4': 1, '5': 5, '10': 'contentRemovals'},
    {'1': 'suspensions', '3': 6, '4': 1, '5': 5, '10': 'suspensions'},
  ],
};

/// Descriptor for `UserModerationSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List userModerationSummaryDescriptor = $convert.base64Decode(
    'ChVVc2VyTW9kZXJhdGlvblN1bW1hcnkSKQoQcmVwb3J0c19yZWNlaXZlZBgBIAEoBVIPcmVwb3'
    'J0c1JlY2VpdmVkEiMKDXJlcG9ydHNfZmlsZWQYAiABKAVSDHJlcG9ydHNGaWxlZBIdCgpvcGVu'
    'X2Nhc2VzGAMgASgFUglvcGVuQ2FzZXMSGgoId2FybmluZ3MYBCABKAVSCHdhcm5pbmdzEikKEG'
    'NvbnRlbnRfcmVtb3ZhbHMYBSABKAVSD2NvbnRlbnRSZW1vdmFscxIgCgtzdXNwZW5zaW9ucxgG'
    'IAEoBVILc3VzcGVuc2lvbnM=');

@$core.Deprecated('Use listCasesRequestDescriptor instead')
const ListCasesRequest$json = {
  '1': 'ListCasesRequest',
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
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.CaseStatus',
      '10': 'status'
    },
    {
      '1': 'assignee',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AssigneeFilter',
      '10': 'assignee'
    },
    {'1': 'assignee_id', '3': 4, '4': 1, '5': 9, '10': 'assigneeId'},
    {
      '1': 'subject_type',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.SubjectType',
      '10': 'subjectType'
    },
    {
      '1': 'category',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ReportCategory',
      '10': 'category'
    },
    {'1': 'owner_id', '3': 7, '4': 1, '5': 9, '10': 'ownerId'},
    {
      '1': 'sort',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.CaseSort',
      '10': 'sort'
    },
  ],
};

/// Descriptor for `ListCasesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCasesRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0Q2FzZXNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2'
    'VSZXF1ZXN0UgRwYWdlEjMKBnN0YXR1cxgCIAEoDjIbLnRva3VseS5hZG1pbi52MS5DYXNlU3Rh'
    'dHVzUgZzdGF0dXMSOwoIYXNzaWduZWUYAyABKA4yHy50b2t1bHkuYWRtaW4udjEuQXNzaWduZW'
    'VGaWx0ZXJSCGFzc2lnbmVlEh8KC2Fzc2lnbmVlX2lkGAQgASgJUgphc3NpZ25lZUlkEkAKDHN1'
    'YmplY3RfdHlwZRgFIAEoDjIdLnRva3VseS5jb21tb24udjEuU3ViamVjdFR5cGVSC3N1YmplY3'
    'RUeXBlEjsKCGNhdGVnb3J5GAYgASgOMh8udG9rdWx5LmFkbWluLnYxLlJlcG9ydENhdGVnb3J5'
    'UghjYXRlZ29yeRIZCghvd25lcl9pZBgHIAEoCVIHb3duZXJJZBItCgRzb3J0GAggASgOMhkudG'
    '9rdWx5LmFkbWluLnYxLkNhc2VTb3J0UgRzb3J0');

@$core.Deprecated('Use listCasesResponseDescriptor instead')
const ListCasesResponse$json = {
  '1': 'ListCasesResponse',
  '2': [
    {
      '1': 'cases',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationCase',
      '10': 'cases'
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

/// Descriptor for `ListCasesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCasesResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0Q2FzZXNSZXNwb25zZRI1CgVjYXNlcxgBIAMoCzIfLnRva3VseS5hZG1pbi52MS5Nb2'
    'RlcmF0aW9uQ2FzZVIFY2FzZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFn'
    'ZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use getCaseRequestDescriptor instead')
const GetCaseRequest$json = {
  '1': 'GetCaseRequest',
  '2': [
    {'1': 'case_id', '3': 1, '4': 1, '5': 9, '10': 'caseId'},
  ],
};

/// Descriptor for `GetCaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCaseRequestDescriptor = $convert
    .base64Decode('Cg5HZXRDYXNlUmVxdWVzdBIXCgdjYXNlX2lkGAEgASgJUgZjYXNlSWQ=');

@$core.Deprecated('Use getCaseResponseDescriptor instead')
const GetCaseResponse$json = {
  '1': 'GetCaseResponse',
  '2': [
    {
      '1': 'moderation_case',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationCase',
      '10': 'moderationCase'
    },
    {
      '1': 'reports',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.CaseReport',
      '10': 'reports'
    },
    {
      '1': 'notes',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.CaseNote',
      '10': 'notes'
    },
    {
      '1': 'actions',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationAction',
      '10': 'actions'
    },
    {
      '1': 'owner_record',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.UserModerationSummary',
      '10': 'ownerRecord'
    },
  ],
};

/// Descriptor for `GetCaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCaseResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRDYXNlUmVzcG9uc2USSAoPbW9kZXJhdGlvbl9jYXNlGAEgASgLMh8udG9rdWx5LmFkbW'
    'luLnYxLk1vZGVyYXRpb25DYXNlUg5tb2RlcmF0aW9uQ2FzZRI1CgdyZXBvcnRzGAIgAygLMhsu'
    'dG9rdWx5LmFkbWluLnYxLkNhc2VSZXBvcnRSB3JlcG9ydHMSLwoFbm90ZXMYAyADKAsyGS50b2'
    't1bHkuYWRtaW4udjEuQ2FzZU5vdGVSBW5vdGVzEjsKB2FjdGlvbnMYBCADKAsyIS50b2t1bHku'
    'YWRtaW4udjEuTW9kZXJhdGlvbkFjdGlvblIHYWN0aW9ucxJJCgxvd25lcl9yZWNvcmQYBSABKA'
    'syJi50b2t1bHkuYWRtaW4udjEuVXNlck1vZGVyYXRpb25TdW1tYXJ5Ugtvd25lclJlY29yZA==');

@$core.Deprecated('Use getReportedProfileRequestDescriptor instead')
const GetReportedProfileRequest$json = {
  '1': 'GetReportedProfileRequest',
  '2': [
    {'1': 'case_id', '3': 1, '4': 1, '5': 9, '10': 'caseId'},
  ],
};

/// Descriptor for `GetReportedProfileRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getReportedProfileRequestDescriptor =
    $convert.base64Decode(
        'ChlHZXRSZXBvcnRlZFByb2ZpbGVSZXF1ZXN0EhcKB2Nhc2VfaWQYASABKAlSBmNhc2VJZA==');

@$core.Deprecated('Use getReportedProfileResponseDescriptor instead')
const GetReportedProfileResponse$json = {
  '1': 'GetReportedProfileResponse',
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
      '1': 'extras',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.identity.v1.ProfileExtras',
      '10': 'extras'
    },
  ],
};

/// Descriptor for `GetReportedProfileResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getReportedProfileResponseDescriptor =
    $convert.base64Decode(
        'ChpHZXRSZXBvcnRlZFByb2ZpbGVSZXNwb25zZRIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW'
        '1vbi52MS5Vc2VyU3VtbWFyeVIEdXNlchI5CgZleHRyYXMYAiABKAsyIS50b2t1bHkuaWRlbnRp'
        'dHkudjEuUHJvZmlsZUV4dHJhc1IGZXh0cmFz');

@$core.Deprecated('Use listCaseReportsRequestDescriptor instead')
const ListCaseReportsRequest$json = {
  '1': 'ListCaseReportsRequest',
  '2': [
    {'1': 'case_id', '3': 1, '4': 1, '5': 9, '10': 'caseId'},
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

/// Descriptor for `ListCaseReportsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCaseReportsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0Q2FzZVJlcG9ydHNSZXF1ZXN0EhcKB2Nhc2VfaWQYASABKAlSBmNhc2VJZBIxCgRwYW'
        'dlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listCaseReportsResponseDescriptor instead')
const ListCaseReportsResponse$json = {
  '1': 'ListCaseReportsResponse',
  '2': [
    {
      '1': 'reports',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.CaseReport',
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

/// Descriptor for `ListCaseReportsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCaseReportsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0Q2FzZVJlcG9ydHNSZXNwb25zZRI1CgdyZXBvcnRzGAEgAygLMhsudG9rdWx5LmFkbW'
    'luLnYxLkNhc2VSZXBvcnRSB3JlcG9ydHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
    'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use assignCaseRequestDescriptor instead')
const AssignCaseRequest$json = {
  '1': 'AssignCaseRequest',
  '2': [
    {'1': 'case_id', '3': 1, '4': 1, '5': 9, '10': 'caseId'},
    {'1': 'assignee_id', '3': 2, '4': 1, '5': 9, '10': 'assigneeId'},
    {'1': 'unassign', '3': 3, '4': 1, '5': 8, '10': 'unassign'},
  ],
};

/// Descriptor for `AssignCaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assignCaseRequestDescriptor = $convert.base64Decode(
    'ChFBc3NpZ25DYXNlUmVxdWVzdBIXCgdjYXNlX2lkGAEgASgJUgZjYXNlSWQSHwoLYXNzaWduZW'
    'VfaWQYAiABKAlSCmFzc2lnbmVlSWQSGgoIdW5hc3NpZ24YAyABKAhSCHVuYXNzaWdu');

@$core.Deprecated('Use assignCaseResponseDescriptor instead')
const AssignCaseResponse$json = {
  '1': 'AssignCaseResponse',
  '2': [
    {
      '1': 'moderation_case',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationCase',
      '10': 'moderationCase'
    },
  ],
};

/// Descriptor for `AssignCaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assignCaseResponseDescriptor = $convert.base64Decode(
    'ChJBc3NpZ25DYXNlUmVzcG9uc2USSAoPbW9kZXJhdGlvbl9jYXNlGAEgASgLMh8udG9rdWx5Lm'
    'FkbWluLnYxLk1vZGVyYXRpb25DYXNlUg5tb2RlcmF0aW9uQ2FzZQ==');

@$core.Deprecated('Use addCaseNoteRequestDescriptor instead')
const AddCaseNoteRequest$json = {
  '1': 'AddCaseNoteRequest',
  '2': [
    {'1': 'case_id', '3': 1, '4': 1, '5': 9, '10': 'caseId'},
    {'1': 'body', '3': 2, '4': 1, '5': 9, '10': 'body'},
  ],
};

/// Descriptor for `AddCaseNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addCaseNoteRequestDescriptor = $convert.base64Decode(
    'ChJBZGRDYXNlTm90ZVJlcXVlc3QSFwoHY2FzZV9pZBgBIAEoCVIGY2FzZUlkEhIKBGJvZHkYAi'
    'ABKAlSBGJvZHk=');

@$core.Deprecated('Use addCaseNoteResponseDescriptor instead')
const AddCaseNoteResponse$json = {
  '1': 'AddCaseNoteResponse',
  '2': [
    {
      '1': 'note',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.CaseNote',
      '10': 'note'
    },
  ],
};

/// Descriptor for `AddCaseNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addCaseNoteResponseDescriptor = $convert.base64Decode(
    'ChNBZGRDYXNlTm90ZVJlc3BvbnNlEi0KBG5vdGUYASABKAsyGS50b2t1bHkuYWRtaW4udjEuQ2'
    'FzZU5vdGVSBG5vdGU=');

@$core.Deprecated('Use resolveCaseRequestDescriptor instead')
const ResolveCaseRequest$json = {
  '1': 'ResolveCaseRequest',
  '2': [
    {'1': 'case_id', '3': 1, '4': 1, '5': 9, '10': 'caseId'},
    {
      '1': 'action',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ModerationActionKind',
      '10': 'action'
    },
    {'1': 'remove_content', '3': 3, '4': 1, '5': 8, '10': 'removeContent'},
    {'1': 'reason', '3': 4, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'note', '3': 5, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'suspension_seconds',
      '3': 6,
      '4': 1,
      '5': 3,
      '10': 'suspensionSeconds'
    },
  ],
};

/// Descriptor for `ResolveCaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resolveCaseRequestDescriptor = $convert.base64Decode(
    'ChJSZXNvbHZlQ2FzZVJlcXVlc3QSFwoHY2FzZV9pZBgBIAEoCVIGY2FzZUlkEj0KBmFjdGlvbh'
    'gCIAEoDjIlLnRva3VseS5hZG1pbi52MS5Nb2RlcmF0aW9uQWN0aW9uS2luZFIGYWN0aW9uEiUK'
    'DnJlbW92ZV9jb250ZW50GAMgASgIUg1yZW1vdmVDb250ZW50EhYKBnJlYXNvbhgEIAEoCVIGcm'
    'Vhc29uEhIKBG5vdGUYBSABKAlSBG5vdGUSLQoSc3VzcGVuc2lvbl9zZWNvbmRzGAYgASgDUhFz'
    'dXNwZW5zaW9uU2Vjb25kcw==');

@$core.Deprecated('Use resolveCaseResponseDescriptor instead')
const ResolveCaseResponse$json = {
  '1': 'ResolveCaseResponse',
  '2': [
    {
      '1': 'moderation_case',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationCase',
      '10': 'moderationCase'
    },
    {
      '1': 'actions',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationAction',
      '10': 'actions'
    },
  ],
};

/// Descriptor for `ResolveCaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resolveCaseResponseDescriptor = $convert.base64Decode(
    'ChNSZXNvbHZlQ2FzZVJlc3BvbnNlEkgKD21vZGVyYXRpb25fY2FzZRgBIAEoCzIfLnRva3VseS'
    '5hZG1pbi52MS5Nb2RlcmF0aW9uQ2FzZVIObW9kZXJhdGlvbkNhc2USOwoHYWN0aW9ucxgCIAMo'
    'CzIhLnRva3VseS5hZG1pbi52MS5Nb2RlcmF0aW9uQWN0aW9uUgdhY3Rpb25z');

@$core.Deprecated('Use reopenCaseRequestDescriptor instead')
const ReopenCaseRequest$json = {
  '1': 'ReopenCaseRequest',
  '2': [
    {'1': 'case_id', '3': 1, '4': 1, '5': 9, '10': 'caseId'},
    {'1': 'note', '3': 2, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `ReopenCaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reopenCaseRequestDescriptor = $convert.base64Decode(
    'ChFSZW9wZW5DYXNlUmVxdWVzdBIXCgdjYXNlX2lkGAEgASgJUgZjYXNlSWQSEgoEbm90ZRgCIA'
    'EoCVIEbm90ZQ==');

@$core.Deprecated('Use reopenCaseResponseDescriptor instead')
const ReopenCaseResponse$json = {
  '1': 'ReopenCaseResponse',
  '2': [
    {
      '1': 'moderation_case',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationCase',
      '10': 'moderationCase'
    },
  ],
};

/// Descriptor for `ReopenCaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reopenCaseResponseDescriptor = $convert.base64Decode(
    'ChJSZW9wZW5DYXNlUmVzcG9uc2USSAoPbW9kZXJhdGlvbl9jYXNlGAEgASgLMh8udG9rdWx5Lm'
    'FkbWluLnYxLk1vZGVyYXRpb25DYXNlUg5tb2RlcmF0aW9uQ2FzZQ==');

@$core.Deprecated('Use takedownContentRequestDescriptor instead')
const TakedownContentRequest$json = {
  '1': 'TakedownContentRequest',
  '2': [
    {
      '1': 'subject',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.SubjectRef',
      '10': 'subject'
    },
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'note', '3': 3, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `TakedownContentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List takedownContentRequestDescriptor = $convert.base64Decode(
    'ChZUYWtlZG93bkNvbnRlbnRSZXF1ZXN0EjYKB3N1YmplY3QYASABKAsyHC50b2t1bHkuY29tbW'
    '9uLnYxLlN1YmplY3RSZWZSB3N1YmplY3QSFgoGcmVhc29uGAIgASgJUgZyZWFzb24SEgoEbm90'
    'ZRgDIAEoCVIEbm90ZQ==');

@$core.Deprecated('Use takedownContentResponseDescriptor instead')
const TakedownContentResponse$json = {
  '1': 'TakedownContentResponse',
  '2': [
    {
      '1': 'action',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationAction',
      '10': 'action'
    },
    {
      '1': 'resolved_case',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationCase',
      '10': 'resolvedCase'
    },
  ],
};

/// Descriptor for `TakedownContentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List takedownContentResponseDescriptor = $convert.base64Decode(
    'ChdUYWtlZG93bkNvbnRlbnRSZXNwb25zZRI5CgZhY3Rpb24YASABKAsyIS50b2t1bHkuYWRtaW'
    '4udjEuTW9kZXJhdGlvbkFjdGlvblIGYWN0aW9uEkQKDXJlc29sdmVkX2Nhc2UYAiABKAsyHy50'
    'b2t1bHkuYWRtaW4udjEuTW9kZXJhdGlvbkNhc2VSDHJlc29sdmVkQ2FzZQ==');

@$core.Deprecated('Use listModerationActionsRequestDescriptor instead')
const ListModerationActionsRequest$json = {
  '1': 'ListModerationActionsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'moderator_id', '3': 3, '4': 1, '5': 9, '10': 'moderatorId'},
    {
      '1': 'kind',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ModerationActionKind',
      '10': 'kind'
    },
    {'1': 'case_id', '3': 5, '4': 1, '5': 9, '10': 'caseId'},
  ],
};

/// Descriptor for `ListModerationActionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listModerationActionsRequestDescriptor = $convert.base64Decode(
    'ChxMaXN0TW9kZXJhdGlvbkFjdGlvbnNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY2'
    '9tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdlEhcKB3VzZXJfaWQYAiABKAlSBnVzZXJJZBIhCgxt'
    'b2RlcmF0b3JfaWQYAyABKAlSC21vZGVyYXRvcklkEjkKBGtpbmQYBCABKA4yJS50b2t1bHkuYW'
    'RtaW4udjEuTW9kZXJhdGlvbkFjdGlvbktpbmRSBGtpbmQSFwoHY2FzZV9pZBgFIAEoCVIGY2Fz'
    'ZUlk');

@$core.Deprecated('Use listModerationActionsResponseDescriptor instead')
const ListModerationActionsResponse$json = {
  '1': 'ListModerationActionsResponse',
  '2': [
    {
      '1': 'actions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationAction',
      '10': 'actions'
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

/// Descriptor for `ListModerationActionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listModerationActionsResponseDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0TW9kZXJhdGlvbkFjdGlvbnNSZXNwb25zZRI7CgdhY3Rpb25zGAEgAygLMiEudG9rdW'
        'x5LmFkbWluLnYxLk1vZGVyYXRpb25BY3Rpb25SB2FjdGlvbnMSLgoEcGFnZRgCIAEoCzIaLnRv'
        'a3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use suspensionDescriptor instead')
const Suspension$json = {
  '1': 'Suspension',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
    {
      '1': 'moderator',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'moderator'
    },
    {
      '1': 'started_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'expires_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {'1': 'permanent', '3': 6, '4': 1, '5': 8, '10': 'permanent'},
    {'1': 'case_id', '3': 7, '4': 1, '5': 9, '10': 'caseId'},
  ],
};

/// Descriptor for `Suspension`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suspensionDescriptor = $convert.base64Decode(
    'CgpTdXNwZW5zaW9uEg4KAmlkGAEgASgJUgJpZBIWCgZyZWFzb24YAiABKAlSBnJlYXNvbhI7Cg'
    'ltb2RlcmF0b3IYAyABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ugltb2RlcmF0'
    'b3ISOQoKc3RhcnRlZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXN0YX'
    'J0ZWRBdBI5CgpleHBpcmVzX2F0GAUgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJ'
    'ZXhwaXJlc0F0EhwKCXBlcm1hbmVudBgGIAEoCFIJcGVybWFuZW50EhcKB2Nhc2VfaWQYByABKA'
    'lSBmNhc2VJZA==');

@$core.Deprecated('Use adminUserDescriptor instead')
const AdminUser$json = {
  '1': 'AdminUser',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'email', '3': 2, '4': 1, '5': 9, '10': 'email'},
    {'1': 'email_verified', '3': 3, '4': 1, '5': 8, '10': 'emailVerified'},
    {'1': 'roles', '3': 4, '4': 3, '5': 9, '10': 'roles'},
    {
      '1': 'state',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AccountState',
      '10': 'state'
    },
    {
      '1': 'suspension',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.Suspension',
      '10': 'suspension'
    },
    {
      '1': 'created_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'deletion_scheduled_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'deletionScheduledAt'
    },
    {
      '1': 'deleted_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'deletedAt'
    },
    {
      '1': 'last_active_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastActiveAt'
    },
    {
      '1': 'active_session_count',
      '3': 11,
      '4': 1,
      '5': 5,
      '10': 'activeSessionCount'
    },
    {'1': 'locale', '3': 12, '4': 1, '5': 9, '10': 'locale'},
  ],
};

/// Descriptor for `AdminUser`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List adminUserDescriptor = $convert.base64Decode(
    'CglBZG1pblVzZXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcn'
    'lSBHVzZXISFAoFZW1haWwYAiABKAlSBWVtYWlsEiUKDmVtYWlsX3ZlcmlmaWVkGAMgASgIUg1l'
    'bWFpbFZlcmlmaWVkEhQKBXJvbGVzGAQgAygJUgVyb2xlcxIzCgVzdGF0ZRgFIAEoDjIdLnRva3'
    'VseS5hZG1pbi52MS5BY2NvdW50U3RhdGVSBXN0YXRlEjsKCnN1c3BlbnNpb24YBiABKAsyGy50'
    'b2t1bHkuYWRtaW4udjEuU3VzcGVuc2lvblIKc3VzcGVuc2lvbhI5CgpjcmVhdGVkX2F0GAcgAS'
    'gLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0Ek4KFWRlbGV0aW9uX3Nj'
    'aGVkdWxlZF9hdBgIIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSE2RlbGV0aW9uU2'
    'NoZWR1bGVkQXQSOQoKZGVsZXRlZF9hdBgJIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCWRlbGV0ZWRBdBJACg5sYXN0X2FjdGl2ZV9hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi'
    '5UaW1lc3RhbXBSDGxhc3RBY3RpdmVBdBIwChRhY3RpdmVfc2Vzc2lvbl9jb3VudBgLIAEoBVIS'
    'YWN0aXZlU2Vzc2lvbkNvdW50EhYKBmxvY2FsZRgMIAEoCVIGbG9jYWxl');

@$core.Deprecated('Use searchUsersRequestDescriptor instead')
const SearchUsersRequest$json = {
  '1': 'SearchUsersRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'query', '3': 2, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'state',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AccountState',
      '10': 'state'
    },
    {'1': 'role', '3': 4, '4': 1, '5': 9, '10': 'role'},
    {'1': 'verified_only', '3': 5, '4': 1, '5': 8, '10': 'verifiedOnly'},
  ],
};

/// Descriptor for `SearchUsersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchUsersRequestDescriptor = $convert.base64Decode(
    'ChJTZWFyY2hVc2Vyc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udjEuUG'
    'FnZVJlcXVlc3RSBHBhZ2USFAoFcXVlcnkYAiABKAlSBXF1ZXJ5EjMKBXN0YXRlGAMgASgOMh0u'
    'dG9rdWx5LmFkbWluLnYxLkFjY291bnRTdGF0ZVIFc3RhdGUSEgoEcm9sZRgEIAEoCVIEcm9sZR'
    'IjCg12ZXJpZmllZF9vbmx5GAUgASgIUgx2ZXJpZmllZE9ubHk=');

@$core.Deprecated('Use searchUsersResponseDescriptor instead')
const SearchUsersResponse$json = {
  '1': 'SearchUsersResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.AdminUser',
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

/// Descriptor for `SearchUsersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchUsersResponseDescriptor = $convert.base64Decode(
    'ChNTZWFyY2hVc2Vyc1Jlc3BvbnNlEjAKBXVzZXJzGAEgAygLMhoudG9rdWx5LmFkbWluLnYxLk'
    'FkbWluVXNlclIFdXNlcnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUlu'
    'Zm9SBHBhZ2U=');

@$core.Deprecated('Use getUserRequestDescriptor instead')
const GetUserRequest$json = {
  '1': 'GetUserRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUserRequestDescriptor = $convert
    .base64Decode('Cg5HZXRVc2VyUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use getUserResponseDescriptor instead')
const GetUserResponse$json = {
  '1': 'GetUserResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.AdminUser',
      '10': 'user'
    },
    {
      '1': 'moderation',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.UserModerationSummary',
      '10': 'moderation'
    },
    {
      '1': 'recent_actions',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationAction',
      '10': 'recentActions'
    },
  ],
};

/// Descriptor for `GetUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUserResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRVc2VyUmVzcG9uc2USLgoEdXNlchgBIAEoCzIaLnRva3VseS5hZG1pbi52MS5BZG1pbl'
    'VzZXJSBHVzZXISRgoKbW9kZXJhdGlvbhgCIAEoCzImLnRva3VseS5hZG1pbi52MS5Vc2VyTW9k'
    'ZXJhdGlvblN1bW1hcnlSCm1vZGVyYXRpb24SSAoOcmVjZW50X2FjdGlvbnMYAyADKAsyIS50b2'
    't1bHkuYWRtaW4udjEuTW9kZXJhdGlvbkFjdGlvblINcmVjZW50QWN0aW9ucw==');

@$core.Deprecated('Use warnUserRequestDescriptor instead')
const WarnUserRequest$json = {
  '1': 'WarnUserRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'note', '3': 3, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `WarnUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List warnUserRequestDescriptor = $convert.base64Decode(
    'Cg9XYXJuVXNlclJlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEhYKBnJlYXNvbhgCIA'
    'EoCVIGcmVhc29uEhIKBG5vdGUYAyABKAlSBG5vdGU=');

@$core.Deprecated('Use warnUserResponseDescriptor instead')
const WarnUserResponse$json = {
  '1': 'WarnUserResponse',
  '2': [
    {
      '1': 'action',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationAction',
      '10': 'action'
    },
  ],
};

/// Descriptor for `WarnUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List warnUserResponseDescriptor = $convert.base64Decode(
    'ChBXYXJuVXNlclJlc3BvbnNlEjkKBmFjdGlvbhgBIAEoCzIhLnRva3VseS5hZG1pbi52MS5Nb2'
    'RlcmF0aW9uQWN0aW9uUgZhY3Rpb24=');

@$core.Deprecated('Use suspendUserRequestDescriptor instead')
const SuspendUserRequest$json = {
  '1': 'SuspendUserRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'note', '3': 3, '4': 1, '5': 9, '10': 'note'},
    {'1': 'permanent', '3': 4, '4': 1, '5': 8, '10': 'permanent'},
    {
      '1': 'suspension_seconds',
      '3': 5,
      '4': 1,
      '5': 3,
      '10': 'suspensionSeconds'
    },
  ],
};

/// Descriptor for `SuspendUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suspendUserRequestDescriptor = $convert.base64Decode(
    'ChJTdXNwZW5kVXNlclJlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklkEhYKBnJlYXNvbh'
    'gCIAEoCVIGcmVhc29uEhIKBG5vdGUYAyABKAlSBG5vdGUSHAoJcGVybWFuZW50GAQgASgIUglw'
    'ZXJtYW5lbnQSLQoSc3VzcGVuc2lvbl9zZWNvbmRzGAUgASgDUhFzdXNwZW5zaW9uU2Vjb25kcw'
    '==');

@$core.Deprecated('Use suspendUserResponseDescriptor instead')
const SuspendUserResponse$json = {
  '1': 'SuspendUserResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.AdminUser',
      '10': 'user'
    },
    {
      '1': 'action',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationAction',
      '10': 'action'
    },
  ],
};

/// Descriptor for `SuspendUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suspendUserResponseDescriptor = $convert.base64Decode(
    'ChNTdXNwZW5kVXNlclJlc3BvbnNlEi4KBHVzZXIYASABKAsyGi50b2t1bHkuYWRtaW4udjEuQW'
    'RtaW5Vc2VyUgR1c2VyEjkKBmFjdGlvbhgCIAEoCzIhLnRva3VseS5hZG1pbi52MS5Nb2RlcmF0'
    'aW9uQWN0aW9uUgZhY3Rpb24=');

@$core.Deprecated('Use unsuspendUserRequestDescriptor instead')
const UnsuspendUserRequest$json = {
  '1': 'UnsuspendUserRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'note', '3': 2, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `UnsuspendUserRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsuspendUserRequestDescriptor = $convert.base64Decode(
    'ChRVbnN1c3BlbmRVc2VyUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSEgoEbm90ZR'
    'gCIAEoCVIEbm90ZQ==');

@$core.Deprecated('Use unsuspendUserResponseDescriptor instead')
const UnsuspendUserResponse$json = {
  '1': 'UnsuspendUserResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.AdminUser',
      '10': 'user'
    },
  ],
};

/// Descriptor for `UnsuspendUserResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unsuspendUserResponseDescriptor = $convert.base64Decode(
    'ChVVbnN1c3BlbmRVc2VyUmVzcG9uc2USLgoEdXNlchgBIAEoCzIaLnRva3VseS5hZG1pbi52MS'
    '5BZG1pblVzZXJSBHVzZXI=');

@$core.Deprecated('Use setUserVerifiedRequestDescriptor instead')
const SetUserVerifiedRequest$json = {
  '1': 'SetUserVerifiedRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'verified', '3': 2, '4': 1, '5': 8, '10': 'verified'},
    {'1': 'note', '3': 3, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `SetUserVerifiedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setUserVerifiedRequestDescriptor =
    $convert.base64Decode(
        'ChZTZXRVc2VyVmVyaWZpZWRSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIaCgh2ZX'
        'JpZmllZBgCIAEoCFIIdmVyaWZpZWQSEgoEbm90ZRgDIAEoCVIEbm90ZQ==');

@$core.Deprecated('Use setUserVerifiedResponseDescriptor instead')
const SetUserVerifiedResponse$json = {
  '1': 'SetUserVerifiedResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.AdminUser',
      '10': 'user'
    },
  ],
};

/// Descriptor for `SetUserVerifiedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setUserVerifiedResponseDescriptor =
    $convert.base64Decode(
        'ChdTZXRVc2VyVmVyaWZpZWRSZXNwb25zZRIuCgR1c2VyGAEgASgLMhoudG9rdWx5LmFkbWluLn'
        'YxLkFkbWluVXNlclIEdXNlcg==');

@$core.Deprecated('Use setUserRolesRequestDescriptor instead')
const SetUserRolesRequest$json = {
  '1': 'SetUserRolesRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'roles', '3': 2, '4': 3, '5': 9, '10': 'roles'},
    {'1': 'note', '3': 3, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `SetUserRolesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setUserRolesRequestDescriptor = $convert.base64Decode(
    'ChNTZXRVc2VyUm9sZXNSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIUCgVyb2xlcx'
    'gCIAMoCVIFcm9sZXMSEgoEbm90ZRgDIAEoCVIEbm90ZQ==');

@$core.Deprecated('Use setUserRolesResponseDescriptor instead')
const SetUserRolesResponse$json = {
  '1': 'SetUserRolesResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.AdminUser',
      '10': 'user'
    },
  ],
};

/// Descriptor for `SetUserRolesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setUserRolesResponseDescriptor = $convert.base64Decode(
    'ChRTZXRVc2VyUm9sZXNSZXNwb25zZRIuCgR1c2VyGAEgASgLMhoudG9rdWx5LmFkbWluLnYxLk'
    'FkbWluVXNlclIEdXNlcg==');

@$core.Deprecated('Use revokeUserSessionsRequestDescriptor instead')
const RevokeUserSessionsRequest$json = {
  '1': 'RevokeUserSessionsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'note', '3': 2, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `RevokeUserSessionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeUserSessionsRequestDescriptor =
    $convert.base64Decode(
        'ChlSZXZva2VVc2VyU2Vzc2lvbnNSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBISCg'
        'Rub3RlGAIgASgJUgRub3Rl');

@$core.Deprecated('Use revokeUserSessionsResponseDescriptor instead')
const RevokeUserSessionsResponse$json = {
  '1': 'RevokeUserSessionsResponse',
  '2': [
    {'1': 'revoked_count', '3': 1, '4': 1, '5': 5, '10': 'revokedCount'},
  ],
};

/// Descriptor for `RevokeUserSessionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeUserSessionsResponseDescriptor =
    $convert.base64Decode(
        'ChpSZXZva2VVc2VyU2Vzc2lvbnNSZXNwb25zZRIjCg1yZXZva2VkX2NvdW50GAEgASgFUgxyZX'
        'Zva2VkQ291bnQ=');

@$core.Deprecated('Use featureFlagDescriptor instead')
const FeatureFlag$json = {
  '1': 'FeatureFlag',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'enabled', '3': 3, '4': 1, '5': 8, '10': 'enabled'},
    {'1': 'rollout_percent', '3': 4, '4': 1, '5': 5, '10': 'rolloutPercent'},
    {
      '1': 'allow_users',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'allowUsers'
    },
    {
      '1': 'updated_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `FeatureFlag`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List featureFlagDescriptor = $convert.base64Decode(
    'CgtGZWF0dXJlRmxhZxISCgRuYW1lGAEgASgJUgRuYW1lEiAKC2Rlc2NyaXB0aW9uGAIgASgJUg'
    'tkZXNjcmlwdGlvbhIYCgdlbmFibGVkGAMgASgIUgdlbmFibGVkEicKD3JvbGxvdXRfcGVyY2Vu'
    'dBgEIAEoBVIOcm9sbG91dFBlcmNlbnQSPgoLYWxsb3dfdXNlcnMYBSADKAsyHS50b2t1bHkuY2'
    '9tbW9uLnYxLlVzZXJTdW1tYXJ5UgphbGxvd1VzZXJzEjkKCnVwZGF0ZWRfYXQYBiABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUgl1cGRhdGVkQXQ=');

@$core.Deprecated('Use listFlagsRequestDescriptor instead')
const ListFlagsRequest$json = {
  '1': 'ListFlagsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'query', '3': 2, '4': 1, '5': 9, '10': 'query'},
  ],
};

/// Descriptor for `ListFlagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFlagsRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0RmxhZ3NSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2'
    'VSZXF1ZXN0UgRwYWdlEhQKBXF1ZXJ5GAIgASgJUgVxdWVyeQ==');

@$core.Deprecated('Use listFlagsResponseDescriptor instead')
const ListFlagsResponse$json = {
  '1': 'ListFlagsResponse',
  '2': [
    {
      '1': 'flags',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.FeatureFlag',
      '10': 'flags'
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

/// Descriptor for `ListFlagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFlagsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0RmxhZ3NSZXNwb25zZRIyCgVmbGFncxgBIAMoCzIcLnRva3VseS5hZG1pbi52MS5GZW'
    'F0dXJlRmxhZ1IFZmxhZ3MSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUlu'
    'Zm9SBHBhZ2U=');

@$core.Deprecated('Use createFlagRequestDescriptor instead')
const CreateFlagRequest$json = {
  '1': 'CreateFlagRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'enabled', '3': 3, '4': 1, '5': 8, '10': 'enabled'},
    {
      '1': 'rollout_percent',
      '3': 4,
      '4': 1,
      '5': 5,
      '9': 0,
      '10': 'rolloutPercent',
      '17': true
    },
    {
      '1': 'allow_user_ids',
      '3': 5,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'allowUserIds'
    },
  ],
  '8': [
    {'1': '_rollout_percent'},
  ],
};

/// Descriptor for `CreateFlagRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createFlagRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVGbGFnUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEiAKC2Rlc2NyaXB0aW9uGA'
    'IgASgJUgtkZXNjcmlwdGlvbhIYCgdlbmFibGVkGAMgASgIUgdlbmFibGVkEiwKD3JvbGxvdXRf'
    'cGVyY2VudBgEIAEoBUgAUg5yb2xsb3V0UGVyY2VudIgBARJGCg5hbGxvd191c2VyX2lkcxgFIA'
    'MoCUIgukgGkgEDEOgHgrUYE0FMTE9XX0xJU1RfVE9PX0xPTkdSDGFsbG93VXNlcklkc0ISChBf'
    'cm9sbG91dF9wZXJjZW50');

@$core.Deprecated('Use createFlagResponseDescriptor instead')
const CreateFlagResponse$json = {
  '1': 'CreateFlagResponse',
  '2': [
    {
      '1': 'flag',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.FeatureFlag',
      '10': 'flag'
    },
  ],
};

/// Descriptor for `CreateFlagResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createFlagResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVGbGFnUmVzcG9uc2USMAoEZmxhZxgBIAEoCzIcLnRva3VseS5hZG1pbi52MS5GZW'
    'F0dXJlRmxhZ1IEZmxhZw==');

@$core.Deprecated('Use updateFlagRequestDescriptor instead')
const UpdateFlagRequest$json = {
  '1': 'UpdateFlagRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'description',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'description',
      '17': true
    },
    {
      '1': 'enabled',
      '3': 3,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'enabled',
      '17': true
    },
    {
      '1': 'rollout_percent',
      '3': 4,
      '4': 1,
      '5': 5,
      '9': 2,
      '10': 'rolloutPercent',
      '17': true
    },
    {
      '1': 'add_allow_user_ids',
      '3': 5,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'addAllowUserIds'
    },
    {
      '1': 'remove_allow_user_ids',
      '3': 6,
      '4': 3,
      '5': 9,
      '10': 'removeAllowUserIds'
    },
  ],
  '8': [
    {'1': '_description'},
    {'1': '_enabled'},
    {'1': '_rollout_percent'},
  ],
};

/// Descriptor for `UpdateFlagRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFlagRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVGbGFnUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEiUKC2Rlc2NyaXB0aW9uGA'
    'IgASgJSABSC2Rlc2NyaXB0aW9uiAEBEh0KB2VuYWJsZWQYAyABKAhIAVIHZW5hYmxlZIgBARIs'
    'Cg9yb2xsb3V0X3BlcmNlbnQYBCABKAVIAlIOcm9sbG91dFBlcmNlbnSIAQESTQoSYWRkX2FsbG'
    '93X3VzZXJfaWRzGAUgAygJQiC6SAaSAQMQ6AeCtRgTQUxMT1dfTElTVF9UT09fTE9OR1IPYWRk'
    'QWxsb3dVc2VySWRzEjEKFXJlbW92ZV9hbGxvd191c2VyX2lkcxgGIAMoCVIScmVtb3ZlQWxsb3'
    'dVc2VySWRzQg4KDF9kZXNjcmlwdGlvbkIKCghfZW5hYmxlZEISChBfcm9sbG91dF9wZXJjZW50');

@$core.Deprecated('Use updateFlagResponseDescriptor instead')
const UpdateFlagResponse$json = {
  '1': 'UpdateFlagResponse',
  '2': [
    {
      '1': 'flag',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.FeatureFlag',
      '10': 'flag'
    },
  ],
};

/// Descriptor for `UpdateFlagResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateFlagResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVGbGFnUmVzcG9uc2USMAoEZmxhZxgBIAEoCzIcLnRva3VseS5hZG1pbi52MS5GZW'
    'F0dXJlRmxhZ1IEZmxhZw==');

@$core.Deprecated('Use deleteFlagRequestDescriptor instead')
const DeleteFlagRequest$json = {
  '1': 'DeleteFlagRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
  ],
};

/// Descriptor for `DeleteFlagRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteFlagRequestDescriptor = $convert
    .base64Decode('ChFEZWxldGVGbGFnUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1l');

@$core.Deprecated('Use deleteFlagResponseDescriptor instead')
const DeleteFlagResponse$json = {
  '1': 'DeleteFlagResponse',
};

/// Descriptor for `DeleteFlagResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteFlagResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVGbGFnUmVzcG9uc2U=');

@$core.Deprecated('Use flagEvaluationDescriptor instead')
const FlagEvaluation$json = {
  '1': 'FlagEvaluation',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'on', '3': 2, '4': 1, '5': 8, '10': 'on'},
    {
      '1': 'decision',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.FlagDecision',
      '10': 'decision'
    },
  ],
};

/// Descriptor for `FlagEvaluation`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List flagEvaluationDescriptor = $convert.base64Decode(
    'Cg5GbGFnRXZhbHVhdGlvbhISCgRuYW1lGAEgASgJUgRuYW1lEg4KAm9uGAIgASgIUgJvbhI5Cg'
    'hkZWNpc2lvbhgDIAEoDjIdLnRva3VseS5hZG1pbi52MS5GbGFnRGVjaXNpb25SCGRlY2lzaW9u');

@$core.Deprecated('Use evaluateFlagsRequestDescriptor instead')
const EvaluateFlagsRequest$json = {
  '1': 'EvaluateFlagsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `EvaluateFlagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List evaluateFlagsRequestDescriptor =
    $convert.base64Decode(
        'ChRFdmFsdWF0ZUZsYWdzUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use evaluateFlagsResponseDescriptor instead')
const EvaluateFlagsResponse$json = {
  '1': 'EvaluateFlagsResponse',
  '2': [
    {
      '1': 'evaluations',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.FlagEvaluation',
      '10': 'evaluations'
    },
  ],
};

/// Descriptor for `EvaluateFlagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List evaluateFlagsResponseDescriptor = $convert.base64Decode(
    'ChVFdmFsdWF0ZUZsYWdzUmVzcG9uc2USQQoLZXZhbHVhdGlvbnMYASADKAsyHy50b2t1bHkuYW'
    'RtaW4udjEuRmxhZ0V2YWx1YXRpb25SC2V2YWx1YXRpb25z');

@$core.Deprecated('Use announcementDescriptor instead')
const Announcement$json = {
  '1': 'Announcement',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'category',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AnnouncementCategory',
      '10': 'category'
    },
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {'1': 'summary', '3': 4, '4': 1, '5': 9, '10': 'summary'},
    {'1': 'body', '3': 5, '4': 1, '5': 9, '10': 'body'},
    {
      '1': 'image',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'pinned', '3': 7, '4': 1, '5': 8, '10': 'pinned'},
    {
      '1': 'published_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishedAt'
    },
    {'1': 'locale', '3': 9, '4': 1, '5': 9, '10': 'locale'},
  ],
};

/// Descriptor for `Announcement`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List announcementDescriptor = $convert.base64Decode(
    'CgxBbm5vdW5jZW1lbnQSDgoCaWQYASABKAlSAmlkEkEKCGNhdGVnb3J5GAIgASgOMiUudG9rdW'
    'x5LmFkbWluLnYxLkFubm91bmNlbWVudENhdGVnb3J5UghjYXRlZ29yeRIUCgV0aXRsZRgDIAEo'
    'CVIFdGl0bGUSGAoHc3VtbWFyeRgEIAEoCVIHc3VtbWFyeRISCgRib2R5GAUgASgJUgRib2R5Ei'
    '0KBWltYWdlGAYgASgLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIFaW1hZ2USFgoGcGlubmVk'
    'GAcgASgIUgZwaW5uZWQSPQoMcHVibGlzaGVkX2F0GAggASgLMhouZ29vZ2xlLnByb3RvYnVmLl'
    'RpbWVzdGFtcFILcHVibGlzaGVkQXQSFgoGbG9jYWxlGAkgASgJUgZsb2NhbGU=');

@$core.Deprecated('Use localizedTextDescriptor instead')
const LocalizedText$json = {
  '1': 'LocalizedText',
  '2': [
    {'1': 'ja', '3': 1, '4': 1, '5': 9, '10': 'ja'},
    {'1': 'en', '3': 2, '4': 1, '5': 9, '10': 'en'},
  ],
};

/// Descriptor for `LocalizedText`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List localizedTextDescriptor = $convert.base64Decode(
    'Cg1Mb2NhbGl6ZWRUZXh0Eg4KAmphGAEgASgJUgJqYRIOCgJlbhgCIAEoCVICZW4=');

@$core.Deprecated('Use managedAnnouncementDescriptor instead')
const ManagedAnnouncement$json = {
  '1': 'ManagedAnnouncement',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'category',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AnnouncementCategory',
      '10': 'category'
    },
    {
      '1': 'title',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'title'
    },
    {
      '1': 'summary',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'summary'
    },
    {
      '1': 'body',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'body'
    },
    {
      '1': 'image',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'pinned', '3': 7, '4': 1, '5': 8, '10': 'pinned'},
    {
      '1': 'status',
      '3': 8,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AnnouncementStatus',
      '10': 'status'
    },
    {
      '1': 'published_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishedAt'
    },
    {'1': 'notify_users', '3': 10, '4': 1, '5': 8, '10': 'notifyUsers'},
    {
      '1': 'notified_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'notifiedAt'
    },
    {'1': 'notified_count', '3': 12, '4': 1, '5': 5, '10': 'notifiedCount'},
    {
      '1': 'author',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {
      '1': 'created_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `ManagedAnnouncement`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List managedAnnouncementDescriptor = $convert.base64Decode(
    'ChNNYW5hZ2VkQW5ub3VuY2VtZW50Eg4KAmlkGAEgASgJUgJpZBJBCghjYXRlZ29yeRgCIAEoDj'
    'IlLnRva3VseS5hZG1pbi52MS5Bbm5vdW5jZW1lbnRDYXRlZ29yeVIIY2F0ZWdvcnkSNAoFdGl0'
    'bGUYAyABKAsyHi50b2t1bHkuYWRtaW4udjEuTG9jYWxpemVkVGV4dFIFdGl0bGUSOAoHc3VtbW'
    'FyeRgEIAEoCzIeLnRva3VseS5hZG1pbi52MS5Mb2NhbGl6ZWRUZXh0UgdzdW1tYXJ5EjIKBGJv'
    'ZHkYBSABKAsyHi50b2t1bHkuYWRtaW4udjEuTG9jYWxpemVkVGV4dFIEYm9keRItCgVpbWFnZR'
    'gGIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBWltYWdlEhYKBnBpbm5lZBgHIAEoCFIG'
    'cGlubmVkEjsKBnN0YXR1cxgIIAEoDjIjLnRva3VseS5hZG1pbi52MS5Bbm5vdW5jZW1lbnRTdG'
    'F0dXNSBnN0YXR1cxI9CgxwdWJsaXNoZWRfYXQYCSABKAsyGi5nb29nbGUucHJvdG9idWYuVGlt'
    'ZXN0YW1wUgtwdWJsaXNoZWRBdBIhCgxub3RpZnlfdXNlcnMYCiABKAhSC25vdGlmeVVzZXJzEj'
    'sKC25vdGlmaWVkX2F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKbm90aWZp'
    'ZWRBdBIlCg5ub3RpZmllZF9jb3VudBgMIAEoBVINbm90aWZpZWRDb3VudBI1CgZhdXRob3IYDS'
    'ABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgZhdXRob3ISOQoKY3JlYXRlZF9h'
    'dBgOIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBI5Cgp1cGRhdG'
    'VkX2F0GA8gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJdXBkYXRlZEF0');

@$core.Deprecated('Use listAnnouncementsRequestDescriptor instead')
const ListAnnouncementsRequest$json = {
  '1': 'ListAnnouncementsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'locale', '3': 2, '4': 1, '5': 9, '10': 'locale'},
    {
      '1': 'category',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AnnouncementCategory',
      '10': 'category'
    },
  ],
};

/// Descriptor for `ListAnnouncementsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAnnouncementsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0QW5ub3VuY2VtZW50c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
    '4udjEuUGFnZVJlcXVlc3RSBHBhZ2USFgoGbG9jYWxlGAIgASgJUgZsb2NhbGUSQQoIY2F0ZWdv'
    'cnkYAyABKA4yJS50b2t1bHkuYWRtaW4udjEuQW5ub3VuY2VtZW50Q2F0ZWdvcnlSCGNhdGVnb3'
    'J5');

@$core.Deprecated('Use listAnnouncementsResponseDescriptor instead')
const ListAnnouncementsResponse$json = {
  '1': 'ListAnnouncementsResponse',
  '2': [
    {
      '1': 'announcements',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.Announcement',
      '10': 'announcements'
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

/// Descriptor for `ListAnnouncementsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAnnouncementsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0QW5ub3VuY2VtZW50c1Jlc3BvbnNlEkMKDWFubm91bmNlbWVudHMYASADKAsyHS50b2'
    't1bHkuYWRtaW4udjEuQW5ub3VuY2VtZW50Ug1hbm5vdW5jZW1lbnRzEi4KBHBhZ2UYAiABKAsy'
    'Gi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use getAnnouncementRequestDescriptor instead')
const GetAnnouncementRequest$json = {
  '1': 'GetAnnouncementRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'locale', '3': 2, '4': 1, '5': 9, '10': 'locale'},
  ],
};

/// Descriptor for `GetAnnouncementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAnnouncementRequestDescriptor =
    $convert.base64Decode(
        'ChZHZXRBbm5vdW5jZW1lbnRSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBIWCgZsb2NhbGUYAiABKA'
        'lSBmxvY2FsZQ==');

@$core.Deprecated('Use getAnnouncementResponseDescriptor instead')
const GetAnnouncementResponse$json = {
  '1': 'GetAnnouncementResponse',
  '2': [
    {
      '1': 'announcement',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.Announcement',
      '10': 'announcement'
    },
  ],
};

/// Descriptor for `GetAnnouncementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAnnouncementResponseDescriptor =
    $convert.base64Decode(
        'ChdHZXRBbm5vdW5jZW1lbnRSZXNwb25zZRJBCgxhbm5vdW5jZW1lbnQYASABKAsyHS50b2t1bH'
        'kuYWRtaW4udjEuQW5ub3VuY2VtZW50Ugxhbm5vdW5jZW1lbnQ=');

@$core.Deprecated('Use listManagedAnnouncementsRequestDescriptor instead')
const ListManagedAnnouncementsRequest$json = {
  '1': 'ListManagedAnnouncementsRequest',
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
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AnnouncementStatus',
      '10': 'status'
    },
  ],
};

/// Descriptor for `ListManagedAnnouncementsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listManagedAnnouncementsRequestDescriptor =
    $convert.base64Decode(
        'Ch9MaXN0TWFuYWdlZEFubm91bmNlbWVudHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bH'
        'kuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdlEjsKBnN0YXR1cxgCIAEoDjIjLnRva3VseS5h'
        'ZG1pbi52MS5Bbm5vdW5jZW1lbnRTdGF0dXNSBnN0YXR1cw==');

@$core.Deprecated('Use listManagedAnnouncementsResponseDescriptor instead')
const ListManagedAnnouncementsResponse$json = {
  '1': 'ListManagedAnnouncementsResponse',
  '2': [
    {
      '1': 'announcements',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ManagedAnnouncement',
      '10': 'announcements'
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

/// Descriptor for `ListManagedAnnouncementsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listManagedAnnouncementsResponseDescriptor =
    $convert.base64Decode(
        'CiBMaXN0TWFuYWdlZEFubm91bmNlbWVudHNSZXNwb25zZRJKCg1hbm5vdW5jZW1lbnRzGAEgAy'
        'gLMiQudG9rdWx5LmFkbWluLnYxLk1hbmFnZWRBbm5vdW5jZW1lbnRSDWFubm91bmNlbWVudHMS'
        'LgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use getManagedAnnouncementRequestDescriptor instead')
const GetManagedAnnouncementRequest$json = {
  '1': 'GetManagedAnnouncementRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `GetManagedAnnouncementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getManagedAnnouncementRequestDescriptor =
    $convert.base64Decode(
        'Ch1HZXRNYW5hZ2VkQW5ub3VuY2VtZW50UmVxdWVzdBIOCgJpZBgBIAEoCVICaWQ=');

@$core.Deprecated('Use getManagedAnnouncementResponseDescriptor instead')
const GetManagedAnnouncementResponse$json = {
  '1': 'GetManagedAnnouncementResponse',
  '2': [
    {
      '1': 'announcement',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ManagedAnnouncement',
      '10': 'announcement'
    },
  ],
};

/// Descriptor for `GetManagedAnnouncementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getManagedAnnouncementResponseDescriptor =
    $convert.base64Decode(
        'Ch5HZXRNYW5hZ2VkQW5ub3VuY2VtZW50UmVzcG9uc2USSAoMYW5ub3VuY2VtZW50GAEgASgLMi'
        'QudG9rdWx5LmFkbWluLnYxLk1hbmFnZWRBbm5vdW5jZW1lbnRSDGFubm91bmNlbWVudA==');

@$core.Deprecated('Use createAnnouncementRequestDescriptor instead')
const CreateAnnouncementRequest$json = {
  '1': 'CreateAnnouncementRequest',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AnnouncementCategory',
      '10': 'category'
    },
    {
      '1': 'title',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'title'
    },
    {
      '1': 'summary',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'summary'
    },
    {
      '1': 'body',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'body'
    },
    {
      '1': 'image',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'pinned', '3': 6, '4': 1, '5': 8, '10': 'pinned'},
  ],
};

/// Descriptor for `CreateAnnouncementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAnnouncementRequestDescriptor = $convert.base64Decode(
    'ChlDcmVhdGVBbm5vdW5jZW1lbnRSZXF1ZXN0EkEKCGNhdGVnb3J5GAEgASgOMiUudG9rdWx5Lm'
    'FkbWluLnYxLkFubm91bmNlbWVudENhdGVnb3J5UghjYXRlZ29yeRI0CgV0aXRsZRgCIAEoCzIe'
    'LnRva3VseS5hZG1pbi52MS5Mb2NhbGl6ZWRUZXh0UgV0aXRsZRI4CgdzdW1tYXJ5GAMgASgLMh'
    '4udG9rdWx5LmFkbWluLnYxLkxvY2FsaXplZFRleHRSB3N1bW1hcnkSMgoEYm9keRgEIAEoCzIe'
    'LnRva3VseS5hZG1pbi52MS5Mb2NhbGl6ZWRUZXh0UgRib2R5Ei0KBWltYWdlGAUgASgLMhcudG'
    '9rdWx5LmNvbW1vbi52MS5JbWFnZVIFaW1hZ2USFgoGcGlubmVkGAYgASgIUgZwaW5uZWQ=');

@$core.Deprecated('Use createAnnouncementResponseDescriptor instead')
const CreateAnnouncementResponse$json = {
  '1': 'CreateAnnouncementResponse',
  '2': [
    {
      '1': 'announcement',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ManagedAnnouncement',
      '10': 'announcement'
    },
  ],
};

/// Descriptor for `CreateAnnouncementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAnnouncementResponseDescriptor =
    $convert.base64Decode(
        'ChpDcmVhdGVBbm5vdW5jZW1lbnRSZXNwb25zZRJICgxhbm5vdW5jZW1lbnQYASABKAsyJC50b2'
        't1bHkuYWRtaW4udjEuTWFuYWdlZEFubm91bmNlbWVudFIMYW5ub3VuY2VtZW50');

@$core.Deprecated('Use updateAnnouncementRequestDescriptor instead')
const UpdateAnnouncementRequest$json = {
  '1': 'UpdateAnnouncementRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'category',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.AnnouncementCategory',
      '9': 0,
      '10': 'category',
      '17': true
    },
    {
      '1': 'title',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'title'
    },
    {
      '1': 'summary',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'summary'
    },
    {
      '1': 'body',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.LocalizedText',
      '10': 'body'
    },
    {
      '1': 'image',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'clear_image', '3': 7, '4': 1, '5': 8, '10': 'clearImage'},
    {'1': 'pinned', '3': 8, '4': 1, '5': 8, '9': 1, '10': 'pinned', '17': true},
  ],
  '8': [
    {'1': '_category'},
    {'1': '_pinned'},
  ],
};

/// Descriptor for `UpdateAnnouncementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAnnouncementRequestDescriptor = $convert.base64Decode(
    'ChlVcGRhdGVBbm5vdW5jZW1lbnRSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBJGCghjYXRlZ29yeR'
    'gCIAEoDjIlLnRva3VseS5hZG1pbi52MS5Bbm5vdW5jZW1lbnRDYXRlZ29yeUgAUghjYXRlZ29y'
    'eYgBARI0CgV0aXRsZRgDIAEoCzIeLnRva3VseS5hZG1pbi52MS5Mb2NhbGl6ZWRUZXh0UgV0aX'
    'RsZRI4CgdzdW1tYXJ5GAQgASgLMh4udG9rdWx5LmFkbWluLnYxLkxvY2FsaXplZFRleHRSB3N1'
    'bW1hcnkSMgoEYm9keRgFIAEoCzIeLnRva3VseS5hZG1pbi52MS5Mb2NhbGl6ZWRUZXh0UgRib2'
    'R5Ei0KBWltYWdlGAYgASgLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIFaW1hZ2USHwoLY2xl'
    'YXJfaW1hZ2UYByABKAhSCmNsZWFySW1hZ2USGwoGcGlubmVkGAggASgISAFSBnBpbm5lZIgBAU'
    'ILCglfY2F0ZWdvcnlCCQoHX3Bpbm5lZA==');

@$core.Deprecated('Use updateAnnouncementResponseDescriptor instead')
const UpdateAnnouncementResponse$json = {
  '1': 'UpdateAnnouncementResponse',
  '2': [
    {
      '1': 'announcement',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ManagedAnnouncement',
      '10': 'announcement'
    },
  ],
};

/// Descriptor for `UpdateAnnouncementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAnnouncementResponseDescriptor =
    $convert.base64Decode(
        'ChpVcGRhdGVBbm5vdW5jZW1lbnRSZXNwb25zZRJICgxhbm5vdW5jZW1lbnQYASABKAsyJC50b2'
        't1bHkuYWRtaW4udjEuTWFuYWdlZEFubm91bmNlbWVudFIMYW5ub3VuY2VtZW50');

@$core.Deprecated('Use publishAnnouncementRequestDescriptor instead')
const PublishAnnouncementRequest$json = {
  '1': 'PublishAnnouncementRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'publish_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishAt'
    },
    {'1': 'notify_users', '3': 3, '4': 1, '5': 8, '10': 'notifyUsers'},
  ],
};

/// Descriptor for `PublishAnnouncementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List publishAnnouncementRequestDescriptor =
    $convert.base64Decode(
        'ChpQdWJsaXNoQW5ub3VuY2VtZW50UmVxdWVzdBIOCgJpZBgBIAEoCVICaWQSOQoKcHVibGlzaF'
        '9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXB1Ymxpc2hBdBIhCgxub3Rp'
        'ZnlfdXNlcnMYAyABKAhSC25vdGlmeVVzZXJz');

@$core.Deprecated('Use publishAnnouncementResponseDescriptor instead')
const PublishAnnouncementResponse$json = {
  '1': 'PublishAnnouncementResponse',
  '2': [
    {
      '1': 'announcement',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ManagedAnnouncement',
      '10': 'announcement'
    },
  ],
};

/// Descriptor for `PublishAnnouncementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List publishAnnouncementResponseDescriptor =
    $convert.base64Decode(
        'ChtQdWJsaXNoQW5ub3VuY2VtZW50UmVzcG9uc2USSAoMYW5ub3VuY2VtZW50GAEgASgLMiQudG'
        '9rdWx5LmFkbWluLnYxLk1hbmFnZWRBbm5vdW5jZW1lbnRSDGFubm91bmNlbWVudA==');

@$core.Deprecated('Use unpublishAnnouncementRequestDescriptor instead')
const UnpublishAnnouncementRequest$json = {
  '1': 'UnpublishAnnouncementRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `UnpublishAnnouncementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpublishAnnouncementRequestDescriptor =
    $convert.base64Decode(
        'ChxVbnB1Ymxpc2hBbm5vdW5jZW1lbnRSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZA==');

@$core.Deprecated('Use unpublishAnnouncementResponseDescriptor instead')
const UnpublishAnnouncementResponse$json = {
  '1': 'UnpublishAnnouncementResponse',
  '2': [
    {
      '1': 'announcement',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ManagedAnnouncement',
      '10': 'announcement'
    },
  ],
};

/// Descriptor for `UnpublishAnnouncementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpublishAnnouncementResponseDescriptor =
    $convert.base64Decode(
        'Ch1VbnB1Ymxpc2hBbm5vdW5jZW1lbnRSZXNwb25zZRJICgxhbm5vdW5jZW1lbnQYASABKAsyJC'
        '50b2t1bHkuYWRtaW4udjEuTWFuYWdlZEFubm91bmNlbWVudFIMYW5ub3VuY2VtZW50');

@$core.Deprecated('Use deleteAnnouncementRequestDescriptor instead')
const DeleteAnnouncementRequest$json = {
  '1': 'DeleteAnnouncementRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
  ],
};

/// Descriptor for `DeleteAnnouncementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAnnouncementRequestDescriptor =
    $convert.base64Decode(
        'ChlEZWxldGVBbm5vdW5jZW1lbnRSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZA==');

@$core.Deprecated('Use deleteAnnouncementResponseDescriptor instead')
const DeleteAnnouncementResponse$json = {
  '1': 'DeleteAnnouncementResponse',
};

/// Descriptor for `DeleteAnnouncementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAnnouncementResponseDescriptor =
    $convert.base64Decode('ChpEZWxldGVBbm5vdW5jZW1lbnRSZXNwb25zZQ==');

@$core.Deprecated('Use getServerStatsRequestDescriptor instead')
const GetServerStatsRequest$json = {
  '1': 'GetServerStatsRequest',
};

/// Descriptor for `GetServerStatsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getServerStatsRequestDescriptor =
    $convert.base64Decode('ChVHZXRTZXJ2ZXJTdGF0c1JlcXVlc3Q=');

@$core.Deprecated('Use userStatsDescriptor instead')
const UserStats$json = {
  '1': 'UserStats',
  '2': [
    {'1': 'total', '3': 1, '4': 1, '5': 3, '10': 'total'},
    {'1': 'new_today', '3': 2, '4': 1, '5': 3, '10': 'newToday'},
    {'1': 'new_7d', '3': 3, '4': 1, '5': 3, '10': 'new7d'},
    {'1': 'active_sessions', '3': 4, '4': 1, '5': 3, '10': 'activeSessions'},
    {'1': 'active_today', '3': 5, '4': 1, '5': 3, '10': 'activeToday'},
    {'1': 'active_7d', '3': 6, '4': 1, '5': 3, '10': 'active7d'},
    {'1': 'active_30d', '3': 7, '4': 1, '5': 3, '10': 'active30d'},
    {'1': 'suspended', '3': 8, '4': 1, '5': 3, '10': 'suspended'},
    {
      '1': 'deletion_scheduled',
      '3': 9,
      '4': 1,
      '5': 3,
      '10': 'deletionScheduled'
    },
    {'1': 'verified', '3': 10, '4': 1, '5': 3, '10': 'verified'},
  ],
};

/// Descriptor for `UserStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List userStatsDescriptor = $convert.base64Decode(
    'CglVc2VyU3RhdHMSFAoFdG90YWwYASABKANSBXRvdGFsEhsKCW5ld190b2RheRgCIAEoA1IIbm'
    'V3VG9kYXkSFQoGbmV3XzdkGAMgASgDUgVuZXc3ZBInCg9hY3RpdmVfc2Vzc2lvbnMYBCABKANS'
    'DmFjdGl2ZVNlc3Npb25zEiEKDGFjdGl2ZV90b2RheRgFIAEoA1ILYWN0aXZlVG9kYXkSGwoJYW'
    'N0aXZlXzdkGAYgASgDUghhY3RpdmU3ZBIdCgphY3RpdmVfMzBkGAcgASgDUglhY3RpdmUzMGQS'
    'HAoJc3VzcGVuZGVkGAggASgDUglzdXNwZW5kZWQSLQoSZGVsZXRpb25fc2NoZWR1bGVkGAkgAS'
    'gDUhFkZWxldGlvblNjaGVkdWxlZBIaCgh2ZXJpZmllZBgKIAEoA1IIdmVyaWZpZWQ=');

@$core.Deprecated('Use contentCountDescriptor instead')
const ContentCount$json = {
  '1': 'ContentCount',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'count', '3': 2, '4': 1, '5': 3, '10': 'count'},
    {'1': 'approximate', '3': 3, '4': 1, '5': 8, '10': 'approximate'},
  ],
};

/// Descriptor for `ContentCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List contentCountDescriptor = $convert.base64Decode(
    'CgxDb250ZW50Q291bnQSEgoEbmFtZRgBIAEoCVIEbmFtZRIUCgVjb3VudBgCIAEoA1IFY291bn'
    'QSIAoLYXBwcm94aW1hdGUYAyABKAhSC2FwcHJveGltYXRl');

@$core.Deprecated('Use moderationStatsDescriptor instead')
const ModerationStats$json = {
  '1': 'ModerationStats',
  '2': [
    {'1': 'open_cases', '3': 1, '4': 1, '5': 3, '10': 'openCases'},
    {'1': 'unassigned_cases', '3': 2, '4': 1, '5': 3, '10': 'unassignedCases'},
    {'1': 'reports_24h', '3': 3, '4': 1, '5': 3, '10': 'reports24h'},
    {'1': 'resolved_7d', '3': 4, '4': 1, '5': 3, '10': 'resolved7d'},
    {
      '1': 'oldest_open_case_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'oldestOpenCaseAt'
    },
  ],
};

/// Descriptor for `ModerationStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moderationStatsDescriptor = $convert.base64Decode(
    'Cg9Nb2RlcmF0aW9uU3RhdHMSHQoKb3Blbl9jYXNlcxgBIAEoA1IJb3BlbkNhc2VzEikKEHVuYX'
    'NzaWduZWRfY2FzZXMYAiABKANSD3VuYXNzaWduZWRDYXNlcxIfCgtyZXBvcnRzXzI0aBgDIAEo'
    'A1IKcmVwb3J0czI0aBIfCgtyZXNvbHZlZF83ZBgEIAEoA1IKcmVzb2x2ZWQ3ZBJJChNvbGRlc3'
    'Rfb3Blbl9jYXNlX2F0GAUgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIQb2xkZXN0'
    'T3BlbkNhc2VBdA==');

@$core.Deprecated('Use consumerStatsDescriptor instead')
const ConsumerStats$json = {
  '1': 'ConsumerStats',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'pending', '3': 2, '4': 1, '5': 3, '10': 'pending'},
    {'1': 'ack_pending', '3': 3, '4': 1, '5': 3, '10': 'ackPending'},
    {'1': 'redelivered', '3': 4, '4': 1, '5': 3, '10': 'redelivered'},
  ],
};

/// Descriptor for `ConsumerStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List consumerStatsDescriptor = $convert.base64Decode(
    'Cg1Db25zdW1lclN0YXRzEhIKBG5hbWUYASABKAlSBG5hbWUSGAoHcGVuZGluZxgCIAEoA1IHcG'
    'VuZGluZxIfCgthY2tfcGVuZGluZxgDIAEoA1IKYWNrUGVuZGluZxIgCgtyZWRlbGl2ZXJlZBgE'
    'IAEoA1ILcmVkZWxpdmVyZWQ=');

@$core.Deprecated('Use streamStatsDescriptor instead')
const StreamStats$json = {
  '1': 'StreamStats',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'messages', '3': 2, '4': 1, '5': 3, '10': 'messages'},
    {'1': 'bytes', '3': 3, '4': 1, '5': 3, '10': 'bytes'},
    {
      '1': 'consumers',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ConsumerStats',
      '10': 'consumers'
    },
  ],
};

/// Descriptor for `StreamStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List streamStatsDescriptor = $convert.base64Decode(
    'CgtTdHJlYW1TdGF0cxISCgRuYW1lGAEgASgJUgRuYW1lEhoKCG1lc3NhZ2VzGAIgASgDUghtZX'
    'NzYWdlcxIUCgVieXRlcxgDIAEoA1IFYnl0ZXMSPAoJY29uc3VtZXJzGAQgAygLMh4udG9rdWx5'
    'LmFkbWluLnYxLkNvbnN1bWVyU3RhdHNSCWNvbnN1bWVycw==');

@$core.Deprecated('Use queueStatsDescriptor instead')
const QueueStats$json = {
  '1': 'QueueStats',
  '2': [
    {'1': 'outbox_pending', '3': 1, '4': 1, '5': 3, '10': 'outboxPending'},
    {
      '1': 'outbox_oldest_age_seconds',
      '3': 2,
      '4': 1,
      '5': 3,
      '10': 'outboxOldestAgeSeconds'
    },
    {
      '1': 'streams',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.StreamStats',
      '10': 'streams'
    },
  ],
};

/// Descriptor for `QueueStats`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List queueStatsDescriptor = $convert.base64Decode(
    'CgpRdWV1ZVN0YXRzEiUKDm91dGJveF9wZW5kaW5nGAEgASgDUg1vdXRib3hQZW5kaW5nEjkKGW'
    '91dGJveF9vbGRlc3RfYWdlX3NlY29uZHMYAiABKANSFm91dGJveE9sZGVzdEFnZVNlY29uZHMS'
    'NgoHc3RyZWFtcxgDIAMoCzIcLnRva3VseS5hZG1pbi52MS5TdHJlYW1TdGF0c1IHc3RyZWFtcw'
    '==');

@$core.Deprecated('Use dependencyStatusDescriptor instead')
const DependencyStatus$json = {
  '1': 'DependencyStatus',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'reachable', '3': 2, '4': 1, '5': 8, '10': 'reachable'},
    {'1': 'latency_ms', '3': 3, '4': 1, '5': 3, '10': 'latencyMs'},
    {'1': 'detail', '3': 4, '4': 1, '5': 9, '10': 'detail'},
  ],
};

/// Descriptor for `DependencyStatus`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dependencyStatusDescriptor = $convert.base64Decode(
    'ChBEZXBlbmRlbmN5U3RhdHVzEhIKBG5hbWUYASABKAlSBG5hbWUSHAoJcmVhY2hhYmxlGAIgAS'
    'gIUglyZWFjaGFibGUSHQoKbGF0ZW5jeV9tcxgDIAEoA1IJbGF0ZW5jeU1zEhYKBmRldGFpbBgE'
    'IAEoCVIGZGV0YWls');

@$core.Deprecated('Use getServerStatsResponseDescriptor instead')
const GetServerStatsResponse$json = {
  '1': 'GetServerStatsResponse',
  '2': [
    {
      '1': 'users',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.UserStats',
      '10': 'users'
    },
    {
      '1': 'content',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ContentCount',
      '10': 'content'
    },
    {
      '1': 'moderation',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ModerationStats',
      '10': 'moderation'
    },
    {
      '1': 'queues',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.QueueStats',
      '10': 'queues'
    },
    {
      '1': 'dependencies',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.DependencyStatus',
      '10': 'dependencies'
    },
    {
      '1': 'generated_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'generatedAt'
    },
  ],
};

/// Descriptor for `GetServerStatsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getServerStatsResponseDescriptor = $convert.base64Decode(
    'ChZHZXRTZXJ2ZXJTdGF0c1Jlc3BvbnNlEjAKBXVzZXJzGAEgASgLMhoudG9rdWx5LmFkbWluLn'
    'YxLlVzZXJTdGF0c1IFdXNlcnMSNwoHY29udGVudBgCIAMoCzIdLnRva3VseS5hZG1pbi52MS5D'
    'b250ZW50Q291bnRSB2NvbnRlbnQSQAoKbW9kZXJhdGlvbhgDIAEoCzIgLnRva3VseS5hZG1pbi'
    '52MS5Nb2RlcmF0aW9uU3RhdHNSCm1vZGVyYXRpb24SMwoGcXVldWVzGAQgASgLMhsudG9rdWx5'
    'LmFkbWluLnYxLlF1ZXVlU3RhdHNSBnF1ZXVlcxJFCgxkZXBlbmRlbmNpZXMYBSADKAsyIS50b2'
    't1bHkuYWRtaW4udjEuRGVwZW5kZW5jeVN0YXR1c1IMZGVwZW5kZW5jaWVzEj0KDGdlbmVyYXRl'
    'ZF9hdBgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSC2dlbmVyYXRlZEF0');

@$core.Deprecated('Use auditEntryDescriptor instead')
const AuditEntry$json = {
  '1': 'AuditEntry',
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
    {'1': 'action', '3': 3, '4': 1, '5': 9, '10': 'action'},
    {'1': 'target_type', '3': 4, '4': 1, '5': 9, '10': 'targetType'},
    {'1': 'target_id', '3': 5, '4': 1, '5': 9, '10': 'targetId'},
    {
      '1': 'target_user',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'targetUser'
    },
    {'1': 'target_withheld', '3': 12, '4': 1, '5': 8, '10': 'targetWithheld'},
    {'1': 'reason', '3': 7, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'before_json', '3': 8, '4': 1, '5': 9, '10': 'beforeJson'},
    {'1': 'after_json', '3': 9, '4': 1, '5': 9, '10': 'afterJson'},
    {'1': 'ip', '3': 10, '4': 1, '5': 9, '10': 'ip'},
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

/// Descriptor for `AuditEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List auditEntryDescriptor = $convert.base64Decode(
    'CgpBdWRpdEVudHJ5Eg4KAmlkGAEgASgJUgJpZBIzCgVhY3RvchgCIAEoCzIdLnRva3VseS5jb2'
    '1tb24udjEuVXNlclN1bW1hcnlSBWFjdG9yEhYKBmFjdGlvbhgDIAEoCVIGYWN0aW9uEh8KC3Rh'
    'cmdldF90eXBlGAQgASgJUgp0YXJnZXRUeXBlEhsKCXRhcmdldF9pZBgFIAEoCVIIdGFyZ2V0SW'
    'QSPgoLdGFyZ2V0X3VzZXIYBiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ugp0'
    'YXJnZXRVc2VyEicKD3RhcmdldF93aXRoaGVsZBgMIAEoCFIOdGFyZ2V0V2l0aGhlbGQSFgoGcm'
    'Vhc29uGAcgASgJUgZyZWFzb24SHwoLYmVmb3JlX2pzb24YCCABKAlSCmJlZm9yZUpzb24SHQoK'
    'YWZ0ZXJfanNvbhgJIAEoCVIJYWZ0ZXJKc29uEg4KAmlwGAogASgJUgJpcBI5CgpjcmVhdGVkX2'
    'F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0');

@$core.Deprecated('Use listAuditLogRequestDescriptor instead')
const ListAuditLogRequest$json = {
  '1': 'ListAuditLogRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'actor_id', '3': 2, '4': 1, '5': 9, '10': 'actorId'},
    {'1': 'action', '3': 3, '4': 1, '5': 9, '10': 'action'},
    {'1': 'target_type', '3': 4, '4': 1, '5': 9, '10': 'targetType'},
    {'1': 'target_id', '3': 5, '4': 1, '5': 9, '10': 'targetId'},
    {'1': 'target_user_id', '3': 6, '4': 1, '5': 9, '10': 'targetUserId'},
    {
      '1': 'since',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'since'
    },
    {
      '1': 'until',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'until'
    },
  ],
};

/// Descriptor for `ListAuditLogRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAuditLogRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0QXVkaXRMb2dSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLl'
    'BhZ2VSZXF1ZXN0UgRwYWdlEhkKCGFjdG9yX2lkGAIgASgJUgdhY3RvcklkEhYKBmFjdGlvbhgD'
    'IAEoCVIGYWN0aW9uEh8KC3RhcmdldF90eXBlGAQgASgJUgp0YXJnZXRUeXBlEhsKCXRhcmdldF'
    '9pZBgFIAEoCVIIdGFyZ2V0SWQSJAoOdGFyZ2V0X3VzZXJfaWQYBiABKAlSDHRhcmdldFVzZXJJ'
    'ZBIwCgVzaW5jZRgHIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBXNpbmNlEjAKBX'
    'VudGlsGAggASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIFdW50aWw=');

@$core.Deprecated('Use listAuditLogResponseDescriptor instead')
const ListAuditLogResponse$json = {
  '1': 'ListAuditLogResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.AuditEntry',
      '10': 'entries'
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

/// Descriptor for `ListAuditLogResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAuditLogResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0QXVkaXRMb2dSZXNwb25zZRI1CgdlbnRyaWVzGAEgAygLMhsudG9rdWx5LmFkbWluLn'
    'YxLkF1ZGl0RW50cnlSB2VudHJpZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEu'
    'UGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use deadLetterDescriptor instead')
const DeadLetter$json = {
  '1': 'DeadLetter',
  '2': [
    {'1': 'sequence', '3': 1, '4': 1, '5': 3, '10': 'sequence'},
    {'1': 'consumer', '3': 2, '4': 1, '5': 9, '10': 'consumer'},
    {'1': 'subject', '3': 3, '4': 1, '5': 9, '10': 'subject'},
    {'1': 'error', '3': 4, '4': 1, '5': 9, '10': 'error'},
    {'1': 'deliveries', '3': 5, '4': 1, '5': 3, '10': 'deliveries'},
    {
      '1': 'died_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'diedAt'
    },
    {'1': 'event_id', '3': 7, '4': 1, '5': 9, '10': 'eventId'},
    {
      '1': 'occurred_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'occurredAt'
    },
  ],
};

/// Descriptor for `DeadLetter`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deadLetterDescriptor = $convert.base64Decode(
    'CgpEZWFkTGV0dGVyEhoKCHNlcXVlbmNlGAEgASgDUghzZXF1ZW5jZRIaCghjb25zdW1lchgCIA'
    'EoCVIIY29uc3VtZXISGAoHc3ViamVjdBgDIAEoCVIHc3ViamVjdBIUCgVlcnJvchgEIAEoCVIF'
    'ZXJyb3ISHgoKZGVsaXZlcmllcxgFIAEoA1IKZGVsaXZlcmllcxIzCgdkaWVkX2F0GAYgASgLMh'
    'ouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIGZGllZEF0EhkKCGV2ZW50X2lkGAcgASgJUgdl'
    'dmVudElkEjsKC29jY3VycmVkX2F0GAggASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcF'
    'IKb2NjdXJyZWRBdA==');

@$core.Deprecated('Use listDeadLettersRequestDescriptor instead')
const ListDeadLettersRequest$json = {
  '1': 'ListDeadLettersRequest',
  '2': [
    {'1': 'consumer_prefix', '3': 1, '4': 1, '5': 9, '10': 'consumerPrefix'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListDeadLettersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDeadLettersRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0RGVhZExldHRlcnNSZXF1ZXN0EicKD2NvbnN1bWVyX3ByZWZpeBgBIAEoCVIOY29uc3'
        'VtZXJQcmVmaXgSFAoFbGltaXQYAiABKAVSBWxpbWl0');

@$core.Deprecated('Use listDeadLettersResponseDescriptor instead')
const ListDeadLettersResponse$json = {
  '1': 'ListDeadLettersResponse',
  '2': [
    {
      '1': 'letters',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.DeadLetter',
      '10': 'letters'
    },
    {'1': 'total', '3': 2, '4': 1, '5': 3, '10': 'total'},
  ],
};

/// Descriptor for `ListDeadLettersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDeadLettersResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0RGVhZExldHRlcnNSZXNwb25zZRI1CgdsZXR0ZXJzGAEgAygLMhsudG9rdWx5LmFkbW'
        'luLnYxLkRlYWRMZXR0ZXJSB2xldHRlcnMSFAoFdG90YWwYAiABKANSBXRvdGFs');

@$core.Deprecated('Use redriveDeadLettersRequestDescriptor instead')
const RedriveDeadLettersRequest$json = {
  '1': 'RedriveDeadLettersRequest',
  '2': [
    {'1': 'consumer_prefix', '3': 1, '4': 1, '5': 9, '10': 'consumerPrefix'},
  ],
};

/// Descriptor for `RedriveDeadLettersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List redriveDeadLettersRequestDescriptor =
    $convert.base64Decode(
        'ChlSZWRyaXZlRGVhZExldHRlcnNSZXF1ZXN0EicKD2NvbnN1bWVyX3ByZWZpeBgBIAEoCVIOY2'
        '9uc3VtZXJQcmVmaXg=');

@$core.Deprecated('Use redriveDeadLettersResponseDescriptor instead')
const RedriveDeadLettersResponse$json = {
  '1': 'RedriveDeadLettersResponse',
  '2': [
    {'1': 'sent', '3': 1, '4': 1, '5': 3, '10': 'sent'},
    {'1': 'failed', '3': 2, '4': 1, '5': 3, '10': 'failed'},
  ],
};

/// Descriptor for `RedriveDeadLettersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List redriveDeadLettersResponseDescriptor =
    $convert.base64Decode(
        'ChpSZWRyaXZlRGVhZExldHRlcnNSZXNwb25zZRISCgRzZW50GAEgASgDUgRzZW50EhYKBmZhaW'
        'xlZBgCIAEoA1IGZmFpbGVk');

@$core.Deprecated('Use serverSettingDescriptor instead')
const ServerSetting$json = {
  '1': 'ServerSetting',
  '2': [
    {'1': 'section', '3': 1, '4': 1, '5': 9, '10': 'section'},
    {'1': 'key', '3': 2, '4': 1, '5': 9, '10': 'key'},
    {'1': 'env', '3': 3, '4': 1, '5': 9, '10': 'env'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'kind',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ServerSettingKind',
      '10': 'kind'
    },
    {'1': 'choices', '3': 6, '4': 3, '5': 9, '10': 'choices'},
    {
      '1': 'default_value',
      '3': 7,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'defaultValue',
      '17': true
    },
    {'1': 'value', '3': 8, '4': 1, '5': 9, '9': 1, '10': 'value', '17': true},
    {
      '1': 'source',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ServerSettingSource',
      '10': 'source'
    },
    {'1': 'secret', '3': 10, '4': 1, '5': 8, '10': 'secret'},
    {'1': 'secret_set', '3': 11, '4': 1, '5': 8, '10': 'secretSet'},
    {'1': 'secret_last4', '3': 12, '4': 1, '5': 9, '10': 'secretLast4'},
    {
      '1': 'lock',
      '3': 13,
      '4': 1,
      '5': 14,
      '6': '.tokuly.admin.v1.ServerSettingLock',
      '10': 'lock'
    },
    {'1': 'managed_at', '3': 14, '4': 1, '5': 9, '10': 'managedAt'},
    {'1': 'live', '3': 15, '4': 1, '5': 8, '10': 'live'},
    {
      '1': 'processes',
      '3': 16,
      '4': 3,
      '5': 14,
      '6': '.tokuly.admin.v1.ServerProcess',
      '10': 'processes'
    },
    {'1': 'restart_pending', '3': 17, '4': 1, '5': 8, '10': 'restartPending'},
    {
      '1': 'console_value',
      '3': 18,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'consoleValue',
      '17': true
    },
    {
      '1': 'console_secret_set',
      '3': 19,
      '4': 1,
      '5': 8,
      '10': 'consoleSecretSet'
    },
    {'1': 'console_rejected', '3': 20, '4': 1, '5': 9, '10': 'consoleRejected'},
  ],
  '8': [
    {'1': '_default_value'},
    {'1': '_value'},
    {'1': '_console_value'},
  ],
};

/// Descriptor for `ServerSetting`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List serverSettingDescriptor = $convert.base64Decode(
    'Cg1TZXJ2ZXJTZXR0aW5nEhgKB3NlY3Rpb24YASABKAlSB3NlY3Rpb24SEAoDa2V5GAIgASgJUg'
    'NrZXkSEAoDZW52GAMgASgJUgNlbnYSIAoLZGVzY3JpcHRpb24YBCABKAlSC2Rlc2NyaXB0aW9u'
    'EjYKBGtpbmQYBSABKA4yIi50b2t1bHkuYWRtaW4udjEuU2VydmVyU2V0dGluZ0tpbmRSBGtpbm'
    'QSGAoHY2hvaWNlcxgGIAMoCVIHY2hvaWNlcxIoCg1kZWZhdWx0X3ZhbHVlGAcgASgJSABSDGRl'
    'ZmF1bHRWYWx1ZYgBARIZCgV2YWx1ZRgIIAEoCUgBUgV2YWx1ZYgBARI8CgZzb3VyY2UYCSABKA'
    '4yJC50b2t1bHkuYWRtaW4udjEuU2VydmVyU2V0dGluZ1NvdXJjZVIGc291cmNlEhYKBnNlY3Jl'
    'dBgKIAEoCFIGc2VjcmV0Eh0KCnNlY3JldF9zZXQYCyABKAhSCXNlY3JldFNldBIhCgxzZWNyZX'
    'RfbGFzdDQYDCABKAlSC3NlY3JldExhc3Q0EjYKBGxvY2sYDSABKA4yIi50b2t1bHkuYWRtaW4u'
    'djEuU2VydmVyU2V0dGluZ0xvY2tSBGxvY2sSHQoKbWFuYWdlZF9hdBgOIAEoCVIJbWFuYWdlZE'
    'F0EhIKBGxpdmUYDyABKAhSBGxpdmUSPAoJcHJvY2Vzc2VzGBAgAygOMh4udG9rdWx5LmFkbWlu'
    'LnYxLlNlcnZlclByb2Nlc3NSCXByb2Nlc3NlcxInCg9yZXN0YXJ0X3BlbmRpbmcYESABKAhSDn'
    'Jlc3RhcnRQZW5kaW5nEigKDWNvbnNvbGVfdmFsdWUYEiABKAlIAlIMY29uc29sZVZhbHVliAEB'
    'EiwKEmNvbnNvbGVfc2VjcmV0X3NldBgTIAEoCFIQY29uc29sZVNlY3JldFNldBIpChBjb25zb2'
    'xlX3JlamVjdGVkGBQgASgJUg9jb25zb2xlUmVqZWN0ZWRCEAoOX2RlZmF1bHRfdmFsdWVCCAoG'
    'X3ZhbHVlQhAKDl9jb25zb2xlX3ZhbHVl');

@$core.Deprecated('Use listServerSettingsRequestDescriptor instead')
const ListServerSettingsRequest$json = {
  '1': 'ListServerSettingsRequest',
};

/// Descriptor for `ListServerSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listServerSettingsRequestDescriptor =
    $convert.base64Decode('ChlMaXN0U2VydmVyU2V0dGluZ3NSZXF1ZXN0');

@$core.Deprecated('Use listServerSettingsResponseDescriptor instead')
const ListServerSettingsResponse$json = {
  '1': 'ListServerSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ServerSetting',
      '10': 'settings'
    },
    {'1': 'file_path', '3': 2, '4': 1, '5': 9, '10': 'filePath'},
  ],
};

/// Descriptor for `ListServerSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listServerSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0U2VydmVyU2V0dGluZ3NSZXNwb25zZRI6CghzZXR0aW5ncxgBIAMoCzIeLnRva3VseS'
        '5hZG1pbi52MS5TZXJ2ZXJTZXR0aW5nUghzZXR0aW5ncxIbCglmaWxlX3BhdGgYAiABKAlSCGZp'
        'bGVQYXRo');

@$core.Deprecated('Use updateServerSettingRequestDescriptor instead')
const UpdateServerSettingRequest$json = {
  '1': 'UpdateServerSettingRequest',
  '2': [
    {'1': 'section', '3': 1, '4': 1, '5': 9, '10': 'section'},
    {'1': 'key', '3': 2, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 3, '4': 1, '5': 9, '8': {}, '10': 'value'},
    {'1': 'reset', '3': 4, '4': 1, '5': 8, '10': 'reset'},
  ],
};

/// Descriptor for `UpdateServerSettingRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateServerSettingRequestDescriptor =
    $convert.base64Decode(
        'ChpVcGRhdGVTZXJ2ZXJTZXR0aW5nUmVxdWVzdBIYCgdzZWN0aW9uGAEgASgJUgdzZWN0aW9uEh'
        'AKA2tleRgCIAEoCVIDa2V5EjMKBXZhbHVlGAMgASgJQh26SAZyBBiAgAGCtRgQU0VUVElOR19U'
        'T09fTE9OR1IFdmFsdWUSFAoFcmVzZXQYBCABKAhSBXJlc2V0');

@$core.Deprecated('Use updateServerSettingResponseDescriptor instead')
const UpdateServerSettingResponse$json = {
  '1': 'UpdateServerSettingResponse',
  '2': [
    {
      '1': 'setting',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.admin.v1.ServerSetting',
      '10': 'setting'
    },
  ],
};

/// Descriptor for `UpdateServerSettingResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateServerSettingResponseDescriptor =
    $convert.base64Decode(
        'ChtVcGRhdGVTZXJ2ZXJTZXR0aW5nUmVzcG9uc2USOAoHc2V0dGluZxgBIAEoCzIeLnRva3VseS'
        '5hZG1pbi52MS5TZXJ2ZXJTZXR0aW5nUgdzZXR0aW5n');

@$core.Deprecated('Use exportServerSettingsRequestDescriptor instead')
const ExportServerSettingsRequest$json = {
  '1': 'ExportServerSettingsRequest',
};

/// Descriptor for `ExportServerSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List exportServerSettingsRequestDescriptor =
    $convert.base64Decode('ChtFeHBvcnRTZXJ2ZXJTZXR0aW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use exportServerSettingsResponseDescriptor instead')
const ExportServerSettingsResponse$json = {
  '1': 'ExportServerSettingsResponse',
  '2': [
    {'1': 'toml', '3': 1, '4': 1, '5': 9, '10': 'toml'},
  ],
};

/// Descriptor for `ExportServerSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List exportServerSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChxFeHBvcnRTZXJ2ZXJTZXR0aW5nc1Jlc3BvbnNlEhIKBHRvbWwYASABKAlSBHRvbWw=');

@$core.Deprecated('Use serverSettingChangeDescriptor instead')
const ServerSettingChange$json = {
  '1': 'ServerSettingChange',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'section', '3': 2, '4': 1, '5': 9, '10': 'section'},
    {'1': 'key', '3': 3, '4': 1, '5': 9, '10': 'key'},
    {
      '1': 'old_value',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'oldValue',
      '17': true
    },
    {
      '1': 'new_value',
      '3': 5,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'newValue',
      '17': true
    },
    {'1': 'secret', '3': 6, '4': 1, '5': 8, '10': 'secret'},
    {
      '1': 'actor',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'actor'
    },
    {
      '1': 'changed_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'changedAt'
    },
  ],
  '8': [
    {'1': '_old_value'},
    {'1': '_new_value'},
  ],
};

/// Descriptor for `ServerSettingChange`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List serverSettingChangeDescriptor = $convert.base64Decode(
    'ChNTZXJ2ZXJTZXR0aW5nQ2hhbmdlEg4KAmlkGAEgASgJUgJpZBIYCgdzZWN0aW9uGAIgASgJUg'
    'dzZWN0aW9uEhAKA2tleRgDIAEoCVIDa2V5EiAKCW9sZF92YWx1ZRgEIAEoCUgAUghvbGRWYWx1'
    'ZYgBARIgCgluZXdfdmFsdWUYBSABKAlIAVIIbmV3VmFsdWWIAQESFgoGc2VjcmV0GAYgASgIUg'
    'ZzZWNyZXQSMwoFYWN0b3IYByABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgVh'
    'Y3RvchI5CgpjaGFuZ2VkX2F0GAggASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY2'
    'hhbmdlZEF0QgwKCl9vbGRfdmFsdWVCDAoKX25ld192YWx1ZQ==');

@$core.Deprecated('Use listServerSettingChangesRequestDescriptor instead')
const ListServerSettingChangesRequest$json = {
  '1': 'ListServerSettingChangesRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'section', '3': 2, '4': 1, '5': 9, '10': 'section'},
    {'1': 'key', '3': 3, '4': 1, '5': 9, '10': 'key'},
  ],
};

/// Descriptor for `ListServerSettingChangesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listServerSettingChangesRequestDescriptor =
    $convert.base64Decode(
        'Ch9MaXN0U2VydmVyU2V0dGluZ0NoYW5nZXNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bH'
        'kuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdlEhgKB3NlY3Rpb24YAiABKAlSB3NlY3Rpb24S'
        'EAoDa2V5GAMgASgJUgNrZXk=');

@$core.Deprecated('Use listServerSettingChangesResponseDescriptor instead')
const ListServerSettingChangesResponse$json = {
  '1': 'ListServerSettingChangesResponse',
  '2': [
    {
      '1': 'changes',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.admin.v1.ServerSettingChange',
      '10': 'changes'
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

/// Descriptor for `ListServerSettingChangesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listServerSettingChangesResponseDescriptor =
    $convert.base64Decode(
        'CiBMaXN0U2VydmVyU2V0dGluZ0NoYW5nZXNSZXNwb25zZRI+CgdjaGFuZ2VzGAEgAygLMiQudG'
        '9rdWx5LmFkbWluLnYxLlNlcnZlclNldHRpbmdDaGFuZ2VSB2NoYW5nZXMSLgoEcGFnZRgCIAEo'
        'CzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

const $core.Map<$core.String, $core.dynamic> ModerationServiceBase$json = {
  '1': 'ModerationService',
  '2': [
    {
      '1': 'ListCases',
      '2': '.tokuly.admin.v1.ListCasesRequest',
      '3': '.tokuly.admin.v1.ListCasesResponse'
    },
    {
      '1': 'GetCase',
      '2': '.tokuly.admin.v1.GetCaseRequest',
      '3': '.tokuly.admin.v1.GetCaseResponse'
    },
    {
      '1': 'GetReportedProfile',
      '2': '.tokuly.admin.v1.GetReportedProfileRequest',
      '3': '.tokuly.admin.v1.GetReportedProfileResponse'
    },
    {
      '1': 'ListCaseReports',
      '2': '.tokuly.admin.v1.ListCaseReportsRequest',
      '3': '.tokuly.admin.v1.ListCaseReportsResponse'
    },
    {
      '1': 'AssignCase',
      '2': '.tokuly.admin.v1.AssignCaseRequest',
      '3': '.tokuly.admin.v1.AssignCaseResponse'
    },
    {
      '1': 'AddCaseNote',
      '2': '.tokuly.admin.v1.AddCaseNoteRequest',
      '3': '.tokuly.admin.v1.AddCaseNoteResponse'
    },
    {
      '1': 'ResolveCase',
      '2': '.tokuly.admin.v1.ResolveCaseRequest',
      '3': '.tokuly.admin.v1.ResolveCaseResponse'
    },
    {
      '1': 'ReopenCase',
      '2': '.tokuly.admin.v1.ReopenCaseRequest',
      '3': '.tokuly.admin.v1.ReopenCaseResponse'
    },
    {
      '1': 'TakedownContent',
      '2': '.tokuly.admin.v1.TakedownContentRequest',
      '3': '.tokuly.admin.v1.TakedownContentResponse'
    },
    {
      '1': 'ListModerationActions',
      '2': '.tokuly.admin.v1.ListModerationActionsRequest',
      '3': '.tokuly.admin.v1.ListModerationActionsResponse'
    },
  ],
};

@$core.Deprecated('Use moderationServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ModerationServiceBase$messageJson = {
  '.tokuly.admin.v1.ListCasesRequest': ListCasesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.admin.v1.ListCasesResponse': ListCasesResponse$json,
  '.tokuly.admin.v1.ModerationCase': ModerationCase$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.admin.v1.CaseSubject': CaseSubject$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.admin.v1.GetCaseRequest': GetCaseRequest$json,
  '.tokuly.admin.v1.GetCaseResponse': GetCaseResponse$json,
  '.tokuly.admin.v1.CaseReport': CaseReport$json,
  '.tokuly.admin.v1.CaseNote': CaseNote$json,
  '.tokuly.admin.v1.ModerationAction': ModerationAction$json,
  '.tokuly.admin.v1.UserModerationSummary': UserModerationSummary$json,
  '.tokuly.admin.v1.GetReportedProfileRequest': GetReportedProfileRequest$json,
  '.tokuly.admin.v1.GetReportedProfileResponse':
      GetReportedProfileResponse$json,
  '.tokuly.identity.v1.ProfileExtras': $2.ProfileExtras$json,
  '.tokuly.identity.v1.Oshi': $2.Oshi$json,
  '.tokuly.identity.v1.ProfileTag': $2.ProfileTag$json,
  '.tokuly.identity.v1.ProfileLink': $2.ProfileLink$json,
  '.tokuly.identity.v1.ProfileTheme': $2.ProfileTheme$json,
  '.tokuly.identity.v1.PinnedSong': $2.PinnedSong$json,
  '.tokuly.identity.v1.ProfileQaCard': $2.ProfileQaCard$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.common.v1.AudienceRef': $0.AudienceRef$json,
  '.tokuly.identity.v1.ProfileFieldVisibility': $2.ProfileFieldVisibility$json,
  '.tokuly.admin.v1.ListCaseReportsRequest': ListCaseReportsRequest$json,
  '.tokuly.admin.v1.ListCaseReportsResponse': ListCaseReportsResponse$json,
  '.tokuly.admin.v1.AssignCaseRequest': AssignCaseRequest$json,
  '.tokuly.admin.v1.AssignCaseResponse': AssignCaseResponse$json,
  '.tokuly.admin.v1.AddCaseNoteRequest': AddCaseNoteRequest$json,
  '.tokuly.admin.v1.AddCaseNoteResponse': AddCaseNoteResponse$json,
  '.tokuly.admin.v1.ResolveCaseRequest': ResolveCaseRequest$json,
  '.tokuly.admin.v1.ResolveCaseResponse': ResolveCaseResponse$json,
  '.tokuly.admin.v1.ReopenCaseRequest': ReopenCaseRequest$json,
  '.tokuly.admin.v1.ReopenCaseResponse': ReopenCaseResponse$json,
  '.tokuly.admin.v1.TakedownContentRequest': TakedownContentRequest$json,
  '.tokuly.admin.v1.TakedownContentResponse': TakedownContentResponse$json,
  '.tokuly.admin.v1.ListModerationActionsRequest':
      ListModerationActionsRequest$json,
  '.tokuly.admin.v1.ListModerationActionsResponse':
      ListModerationActionsResponse$json,
};

/// Descriptor for `ModerationService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List moderationServiceDescriptor = $convert.base64Decode(
    'ChFNb2RlcmF0aW9uU2VydmljZRJSCglMaXN0Q2FzZXMSIS50b2t1bHkuYWRtaW4udjEuTGlzdE'
    'Nhc2VzUmVxdWVzdBoiLnRva3VseS5hZG1pbi52MS5MaXN0Q2FzZXNSZXNwb25zZRJMCgdHZXRD'
    'YXNlEh8udG9rdWx5LmFkbWluLnYxLkdldENhc2VSZXF1ZXN0GiAudG9rdWx5LmFkbWluLnYxLk'
    'dldENhc2VSZXNwb25zZRJtChJHZXRSZXBvcnRlZFByb2ZpbGUSKi50b2t1bHkuYWRtaW4udjEu'
    'R2V0UmVwb3J0ZWRQcm9maWxlUmVxdWVzdBorLnRva3VseS5hZG1pbi52MS5HZXRSZXBvcnRlZF'
    'Byb2ZpbGVSZXNwb25zZRJkCg9MaXN0Q2FzZVJlcG9ydHMSJy50b2t1bHkuYWRtaW4udjEuTGlz'
    'dENhc2VSZXBvcnRzUmVxdWVzdBooLnRva3VseS5hZG1pbi52MS5MaXN0Q2FzZVJlcG9ydHNSZX'
    'Nwb25zZRJVCgpBc3NpZ25DYXNlEiIudG9rdWx5LmFkbWluLnYxLkFzc2lnbkNhc2VSZXF1ZXN0'
    'GiMudG9rdWx5LmFkbWluLnYxLkFzc2lnbkNhc2VSZXNwb25zZRJYCgtBZGRDYXNlTm90ZRIjLn'
    'Rva3VseS5hZG1pbi52MS5BZGRDYXNlTm90ZVJlcXVlc3QaJC50b2t1bHkuYWRtaW4udjEuQWRk'
    'Q2FzZU5vdGVSZXNwb25zZRJYCgtSZXNvbHZlQ2FzZRIjLnRva3VseS5hZG1pbi52MS5SZXNvbH'
    'ZlQ2FzZVJlcXVlc3QaJC50b2t1bHkuYWRtaW4udjEuUmVzb2x2ZUNhc2VSZXNwb25zZRJVCgpS'
    'ZW9wZW5DYXNlEiIudG9rdWx5LmFkbWluLnYxLlJlb3BlbkNhc2VSZXF1ZXN0GiMudG9rdWx5Lm'
    'FkbWluLnYxLlJlb3BlbkNhc2VSZXNwb25zZRJkCg9UYWtlZG93bkNvbnRlbnQSJy50b2t1bHku'
    'YWRtaW4udjEuVGFrZWRvd25Db250ZW50UmVxdWVzdBooLnRva3VseS5hZG1pbi52MS5UYWtlZG'
    '93bkNvbnRlbnRSZXNwb25zZRJ2ChVMaXN0TW9kZXJhdGlvbkFjdGlvbnMSLS50b2t1bHkuYWRt'
    'aW4udjEuTGlzdE1vZGVyYXRpb25BY3Rpb25zUmVxdWVzdBouLnRva3VseS5hZG1pbi52MS5MaX'
    'N0TW9kZXJhdGlvbkFjdGlvbnNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> UserAdminServiceBase$json = {
  '1': 'UserAdminService',
  '2': [
    {
      '1': 'SearchUsers',
      '2': '.tokuly.admin.v1.SearchUsersRequest',
      '3': '.tokuly.admin.v1.SearchUsersResponse'
    },
    {
      '1': 'GetUser',
      '2': '.tokuly.admin.v1.GetUserRequest',
      '3': '.tokuly.admin.v1.GetUserResponse'
    },
    {
      '1': 'WarnUser',
      '2': '.tokuly.admin.v1.WarnUserRequest',
      '3': '.tokuly.admin.v1.WarnUserResponse'
    },
    {
      '1': 'SuspendUser',
      '2': '.tokuly.admin.v1.SuspendUserRequest',
      '3': '.tokuly.admin.v1.SuspendUserResponse'
    },
    {
      '1': 'UnsuspendUser',
      '2': '.tokuly.admin.v1.UnsuspendUserRequest',
      '3': '.tokuly.admin.v1.UnsuspendUserResponse'
    },
    {
      '1': 'SetUserVerified',
      '2': '.tokuly.admin.v1.SetUserVerifiedRequest',
      '3': '.tokuly.admin.v1.SetUserVerifiedResponse'
    },
    {
      '1': 'SetUserRoles',
      '2': '.tokuly.admin.v1.SetUserRolesRequest',
      '3': '.tokuly.admin.v1.SetUserRolesResponse'
    },
    {
      '1': 'RevokeUserSessions',
      '2': '.tokuly.admin.v1.RevokeUserSessionsRequest',
      '3': '.tokuly.admin.v1.RevokeUserSessionsResponse'
    },
  ],
};

@$core.Deprecated('Use userAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    UserAdminServiceBase$messageJson = {
  '.tokuly.admin.v1.SearchUsersRequest': SearchUsersRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.admin.v1.SearchUsersResponse': SearchUsersResponse$json,
  '.tokuly.admin.v1.AdminUser': AdminUser$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.admin.v1.Suspension': Suspension$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.admin.v1.GetUserRequest': GetUserRequest$json,
  '.tokuly.admin.v1.GetUserResponse': GetUserResponse$json,
  '.tokuly.admin.v1.UserModerationSummary': UserModerationSummary$json,
  '.tokuly.admin.v1.ModerationAction': ModerationAction$json,
  '.tokuly.common.v1.SubjectRef': $0.SubjectRef$json,
  '.tokuly.admin.v1.WarnUserRequest': WarnUserRequest$json,
  '.tokuly.admin.v1.WarnUserResponse': WarnUserResponse$json,
  '.tokuly.admin.v1.SuspendUserRequest': SuspendUserRequest$json,
  '.tokuly.admin.v1.SuspendUserResponse': SuspendUserResponse$json,
  '.tokuly.admin.v1.UnsuspendUserRequest': UnsuspendUserRequest$json,
  '.tokuly.admin.v1.UnsuspendUserResponse': UnsuspendUserResponse$json,
  '.tokuly.admin.v1.SetUserVerifiedRequest': SetUserVerifiedRequest$json,
  '.tokuly.admin.v1.SetUserVerifiedResponse': SetUserVerifiedResponse$json,
  '.tokuly.admin.v1.SetUserRolesRequest': SetUserRolesRequest$json,
  '.tokuly.admin.v1.SetUserRolesResponse': SetUserRolesResponse$json,
  '.tokuly.admin.v1.RevokeUserSessionsRequest': RevokeUserSessionsRequest$json,
  '.tokuly.admin.v1.RevokeUserSessionsResponse':
      RevokeUserSessionsResponse$json,
};

/// Descriptor for `UserAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List userAdminServiceDescriptor = $convert.base64Decode(
    'ChBVc2VyQWRtaW5TZXJ2aWNlElgKC1NlYXJjaFVzZXJzEiMudG9rdWx5LmFkbWluLnYxLlNlYX'
    'JjaFVzZXJzUmVxdWVzdBokLnRva3VseS5hZG1pbi52MS5TZWFyY2hVc2Vyc1Jlc3BvbnNlEkwK'
    'B0dldFVzZXISHy50b2t1bHkuYWRtaW4udjEuR2V0VXNlclJlcXVlc3QaIC50b2t1bHkuYWRtaW'
    '4udjEuR2V0VXNlclJlc3BvbnNlEk8KCFdhcm5Vc2VyEiAudG9rdWx5LmFkbWluLnYxLldhcm5V'
    'c2VyUmVxdWVzdBohLnRva3VseS5hZG1pbi52MS5XYXJuVXNlclJlc3BvbnNlElgKC1N1c3Blbm'
    'RVc2VyEiMudG9rdWx5LmFkbWluLnYxLlN1c3BlbmRVc2VyUmVxdWVzdBokLnRva3VseS5hZG1p'
    'bi52MS5TdXNwZW5kVXNlclJlc3BvbnNlEl4KDVVuc3VzcGVuZFVzZXISJS50b2t1bHkuYWRtaW'
    '4udjEuVW5zdXNwZW5kVXNlclJlcXVlc3QaJi50b2t1bHkuYWRtaW4udjEuVW5zdXNwZW5kVXNl'
    'clJlc3BvbnNlEmQKD1NldFVzZXJWZXJpZmllZBInLnRva3VseS5hZG1pbi52MS5TZXRVc2VyVm'
    'VyaWZpZWRSZXF1ZXN0GigudG9rdWx5LmFkbWluLnYxLlNldFVzZXJWZXJpZmllZFJlc3BvbnNl'
    'ElsKDFNldFVzZXJSb2xlcxIkLnRva3VseS5hZG1pbi52MS5TZXRVc2VyUm9sZXNSZXF1ZXN0Gi'
    'UudG9rdWx5LmFkbWluLnYxLlNldFVzZXJSb2xlc1Jlc3BvbnNlEm0KElJldm9rZVVzZXJTZXNz'
    'aW9ucxIqLnRva3VseS5hZG1pbi52MS5SZXZva2VVc2VyU2Vzc2lvbnNSZXF1ZXN0GisudG9rdW'
    'x5LmFkbWluLnYxLlJldm9rZVVzZXJTZXNzaW9uc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> FeatureFlagServiceBase$json = {
  '1': 'FeatureFlagService',
  '2': [
    {
      '1': 'ListFlags',
      '2': '.tokuly.admin.v1.ListFlagsRequest',
      '3': '.tokuly.admin.v1.ListFlagsResponse'
    },
    {
      '1': 'CreateFlag',
      '2': '.tokuly.admin.v1.CreateFlagRequest',
      '3': '.tokuly.admin.v1.CreateFlagResponse'
    },
    {
      '1': 'UpdateFlag',
      '2': '.tokuly.admin.v1.UpdateFlagRequest',
      '3': '.tokuly.admin.v1.UpdateFlagResponse'
    },
    {
      '1': 'DeleteFlag',
      '2': '.tokuly.admin.v1.DeleteFlagRequest',
      '3': '.tokuly.admin.v1.DeleteFlagResponse'
    },
    {
      '1': 'EvaluateFlags',
      '2': '.tokuly.admin.v1.EvaluateFlagsRequest',
      '3': '.tokuly.admin.v1.EvaluateFlagsResponse'
    },
  ],
};

@$core.Deprecated('Use featureFlagServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    FeatureFlagServiceBase$messageJson = {
  '.tokuly.admin.v1.ListFlagsRequest': ListFlagsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.admin.v1.ListFlagsResponse': ListFlagsResponse$json,
  '.tokuly.admin.v1.FeatureFlag': FeatureFlag$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.admin.v1.CreateFlagRequest': CreateFlagRequest$json,
  '.tokuly.admin.v1.CreateFlagResponse': CreateFlagResponse$json,
  '.tokuly.admin.v1.UpdateFlagRequest': UpdateFlagRequest$json,
  '.tokuly.admin.v1.UpdateFlagResponse': UpdateFlagResponse$json,
  '.tokuly.admin.v1.DeleteFlagRequest': DeleteFlagRequest$json,
  '.tokuly.admin.v1.DeleteFlagResponse': DeleteFlagResponse$json,
  '.tokuly.admin.v1.EvaluateFlagsRequest': EvaluateFlagsRequest$json,
  '.tokuly.admin.v1.EvaluateFlagsResponse': EvaluateFlagsResponse$json,
  '.tokuly.admin.v1.FlagEvaluation': FlagEvaluation$json,
};

/// Descriptor for `FeatureFlagService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List featureFlagServiceDescriptor = $convert.base64Decode(
    'ChJGZWF0dXJlRmxhZ1NlcnZpY2USUgoJTGlzdEZsYWdzEiEudG9rdWx5LmFkbWluLnYxLkxpc3'
    'RGbGFnc1JlcXVlc3QaIi50b2t1bHkuYWRtaW4udjEuTGlzdEZsYWdzUmVzcG9uc2USVQoKQ3Jl'
    'YXRlRmxhZxIiLnRva3VseS5hZG1pbi52MS5DcmVhdGVGbGFnUmVxdWVzdBojLnRva3VseS5hZG'
    '1pbi52MS5DcmVhdGVGbGFnUmVzcG9uc2USVQoKVXBkYXRlRmxhZxIiLnRva3VseS5hZG1pbi52'
    'MS5VcGRhdGVGbGFnUmVxdWVzdBojLnRva3VseS5hZG1pbi52MS5VcGRhdGVGbGFnUmVzcG9uc2'
    'USVQoKRGVsZXRlRmxhZxIiLnRva3VseS5hZG1pbi52MS5EZWxldGVGbGFnUmVxdWVzdBojLnRv'
    'a3VseS5hZG1pbi52MS5EZWxldGVGbGFnUmVzcG9uc2USXgoNRXZhbHVhdGVGbGFncxIlLnRva3'
    'VseS5hZG1pbi52MS5FdmFsdWF0ZUZsYWdzUmVxdWVzdBomLnRva3VseS5hZG1pbi52MS5FdmFs'
    'dWF0ZUZsYWdzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> AnnouncementServiceBase$json = {
  '1': 'AnnouncementService',
  '2': [
    {
      '1': 'ListAnnouncements',
      '2': '.tokuly.admin.v1.ListAnnouncementsRequest',
      '3': '.tokuly.admin.v1.ListAnnouncementsResponse'
    },
    {
      '1': 'GetAnnouncement',
      '2': '.tokuly.admin.v1.GetAnnouncementRequest',
      '3': '.tokuly.admin.v1.GetAnnouncementResponse'
    },
    {
      '1': 'ListManagedAnnouncements',
      '2': '.tokuly.admin.v1.ListManagedAnnouncementsRequest',
      '3': '.tokuly.admin.v1.ListManagedAnnouncementsResponse'
    },
    {
      '1': 'GetManagedAnnouncement',
      '2': '.tokuly.admin.v1.GetManagedAnnouncementRequest',
      '3': '.tokuly.admin.v1.GetManagedAnnouncementResponse'
    },
    {
      '1': 'CreateAnnouncement',
      '2': '.tokuly.admin.v1.CreateAnnouncementRequest',
      '3': '.tokuly.admin.v1.CreateAnnouncementResponse'
    },
    {
      '1': 'UpdateAnnouncement',
      '2': '.tokuly.admin.v1.UpdateAnnouncementRequest',
      '3': '.tokuly.admin.v1.UpdateAnnouncementResponse'
    },
    {
      '1': 'PublishAnnouncement',
      '2': '.tokuly.admin.v1.PublishAnnouncementRequest',
      '3': '.tokuly.admin.v1.PublishAnnouncementResponse'
    },
    {
      '1': 'UnpublishAnnouncement',
      '2': '.tokuly.admin.v1.UnpublishAnnouncementRequest',
      '3': '.tokuly.admin.v1.UnpublishAnnouncementResponse'
    },
    {
      '1': 'DeleteAnnouncement',
      '2': '.tokuly.admin.v1.DeleteAnnouncementRequest',
      '3': '.tokuly.admin.v1.DeleteAnnouncementResponse'
    },
  ],
};

@$core.Deprecated('Use announcementServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AnnouncementServiceBase$messageJson = {
  '.tokuly.admin.v1.ListAnnouncementsRequest': ListAnnouncementsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.admin.v1.ListAnnouncementsResponse': ListAnnouncementsResponse$json,
  '.tokuly.admin.v1.Announcement': Announcement$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.admin.v1.GetAnnouncementRequest': GetAnnouncementRequest$json,
  '.tokuly.admin.v1.GetAnnouncementResponse': GetAnnouncementResponse$json,
  '.tokuly.admin.v1.ListManagedAnnouncementsRequest':
      ListManagedAnnouncementsRequest$json,
  '.tokuly.admin.v1.ListManagedAnnouncementsResponse':
      ListManagedAnnouncementsResponse$json,
  '.tokuly.admin.v1.ManagedAnnouncement': ManagedAnnouncement$json,
  '.tokuly.admin.v1.LocalizedText': LocalizedText$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.admin.v1.GetManagedAnnouncementRequest':
      GetManagedAnnouncementRequest$json,
  '.tokuly.admin.v1.GetManagedAnnouncementResponse':
      GetManagedAnnouncementResponse$json,
  '.tokuly.admin.v1.CreateAnnouncementRequest': CreateAnnouncementRequest$json,
  '.tokuly.admin.v1.CreateAnnouncementResponse':
      CreateAnnouncementResponse$json,
  '.tokuly.admin.v1.UpdateAnnouncementRequest': UpdateAnnouncementRequest$json,
  '.tokuly.admin.v1.UpdateAnnouncementResponse':
      UpdateAnnouncementResponse$json,
  '.tokuly.admin.v1.PublishAnnouncementRequest':
      PublishAnnouncementRequest$json,
  '.tokuly.admin.v1.PublishAnnouncementResponse':
      PublishAnnouncementResponse$json,
  '.tokuly.admin.v1.UnpublishAnnouncementRequest':
      UnpublishAnnouncementRequest$json,
  '.tokuly.admin.v1.UnpublishAnnouncementResponse':
      UnpublishAnnouncementResponse$json,
  '.tokuly.admin.v1.DeleteAnnouncementRequest': DeleteAnnouncementRequest$json,
  '.tokuly.admin.v1.DeleteAnnouncementResponse':
      DeleteAnnouncementResponse$json,
};

/// Descriptor for `AnnouncementService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List announcementServiceDescriptor = $convert.base64Decode(
    'ChNBbm5vdW5jZW1lbnRTZXJ2aWNlEmoKEUxpc3RBbm5vdW5jZW1lbnRzEikudG9rdWx5LmFkbW'
    'luLnYxLkxpc3RBbm5vdW5jZW1lbnRzUmVxdWVzdBoqLnRva3VseS5hZG1pbi52MS5MaXN0QW5u'
    'b3VuY2VtZW50c1Jlc3BvbnNlEmQKD0dldEFubm91bmNlbWVudBInLnRva3VseS5hZG1pbi52MS'
    '5HZXRBbm5vdW5jZW1lbnRSZXF1ZXN0GigudG9rdWx5LmFkbWluLnYxLkdldEFubm91bmNlbWVu'
    'dFJlc3BvbnNlEn8KGExpc3RNYW5hZ2VkQW5ub3VuY2VtZW50cxIwLnRva3VseS5hZG1pbi52MS'
    '5MaXN0TWFuYWdlZEFubm91bmNlbWVudHNSZXF1ZXN0GjEudG9rdWx5LmFkbWluLnYxLkxpc3RN'
    'YW5hZ2VkQW5ub3VuY2VtZW50c1Jlc3BvbnNlEnkKFkdldE1hbmFnZWRBbm5vdW5jZW1lbnQSLi'
    '50b2t1bHkuYWRtaW4udjEuR2V0TWFuYWdlZEFubm91bmNlbWVudFJlcXVlc3QaLy50b2t1bHku'
    'YWRtaW4udjEuR2V0TWFuYWdlZEFubm91bmNlbWVudFJlc3BvbnNlEm0KEkNyZWF0ZUFubm91bm'
    'NlbWVudBIqLnRva3VseS5hZG1pbi52MS5DcmVhdGVBbm5vdW5jZW1lbnRSZXF1ZXN0GisudG9r'
    'dWx5LmFkbWluLnYxLkNyZWF0ZUFubm91bmNlbWVudFJlc3BvbnNlEm0KElVwZGF0ZUFubm91bm'
    'NlbWVudBIqLnRva3VseS5hZG1pbi52MS5VcGRhdGVBbm5vdW5jZW1lbnRSZXF1ZXN0GisudG9r'
    'dWx5LmFkbWluLnYxLlVwZGF0ZUFubm91bmNlbWVudFJlc3BvbnNlEnAKE1B1Ymxpc2hBbm5vdW'
    '5jZW1lbnQSKy50b2t1bHkuYWRtaW4udjEuUHVibGlzaEFubm91bmNlbWVudFJlcXVlc3QaLC50'
    'b2t1bHkuYWRtaW4udjEuUHVibGlzaEFubm91bmNlbWVudFJlc3BvbnNlEnYKFVVucHVibGlzaE'
    'Fubm91bmNlbWVudBItLnRva3VseS5hZG1pbi52MS5VbnB1Ymxpc2hBbm5vdW5jZW1lbnRSZXF1'
    'ZXN0Gi4udG9rdWx5LmFkbWluLnYxLlVucHVibGlzaEFubm91bmNlbWVudFJlc3BvbnNlEm0KEk'
    'RlbGV0ZUFubm91bmNlbWVudBIqLnRva3VseS5hZG1pbi52MS5EZWxldGVBbm5vdW5jZW1lbnRS'
    'ZXF1ZXN0GisudG9rdWx5LmFkbWluLnYxLkRlbGV0ZUFubm91bmNlbWVudFJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> SystemServiceBase$json = {
  '1': 'SystemService',
  '2': [
    {
      '1': 'GetServerStats',
      '2': '.tokuly.admin.v1.GetServerStatsRequest',
      '3': '.tokuly.admin.v1.GetServerStatsResponse'
    },
    {
      '1': 'ListAuditLog',
      '2': '.tokuly.admin.v1.ListAuditLogRequest',
      '3': '.tokuly.admin.v1.ListAuditLogResponse'
    },
    {
      '1': 'ListDeadLetters',
      '2': '.tokuly.admin.v1.ListDeadLettersRequest',
      '3': '.tokuly.admin.v1.ListDeadLettersResponse'
    },
    {
      '1': 'RedriveDeadLetters',
      '2': '.tokuly.admin.v1.RedriveDeadLettersRequest',
      '3': '.tokuly.admin.v1.RedriveDeadLettersResponse'
    },
  ],
};

@$core.Deprecated('Use systemServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    SystemServiceBase$messageJson = {
  '.tokuly.admin.v1.GetServerStatsRequest': GetServerStatsRequest$json,
  '.tokuly.admin.v1.GetServerStatsResponse': GetServerStatsResponse$json,
  '.tokuly.admin.v1.UserStats': UserStats$json,
  '.tokuly.admin.v1.ContentCount': ContentCount$json,
  '.tokuly.admin.v1.ModerationStats': ModerationStats$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.admin.v1.QueueStats': QueueStats$json,
  '.tokuly.admin.v1.StreamStats': StreamStats$json,
  '.tokuly.admin.v1.ConsumerStats': ConsumerStats$json,
  '.tokuly.admin.v1.DependencyStatus': DependencyStatus$json,
  '.tokuly.admin.v1.ListAuditLogRequest': ListAuditLogRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.admin.v1.ListAuditLogResponse': ListAuditLogResponse$json,
  '.tokuly.admin.v1.AuditEntry': AuditEntry$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.admin.v1.ListDeadLettersRequest': ListDeadLettersRequest$json,
  '.tokuly.admin.v1.ListDeadLettersResponse': ListDeadLettersResponse$json,
  '.tokuly.admin.v1.DeadLetter': DeadLetter$json,
  '.tokuly.admin.v1.RedriveDeadLettersRequest': RedriveDeadLettersRequest$json,
  '.tokuly.admin.v1.RedriveDeadLettersResponse':
      RedriveDeadLettersResponse$json,
};

/// Descriptor for `SystemService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List systemServiceDescriptor = $convert.base64Decode(
    'Cg1TeXN0ZW1TZXJ2aWNlEmEKDkdldFNlcnZlclN0YXRzEiYudG9rdWx5LmFkbWluLnYxLkdldF'
    'NlcnZlclN0YXRzUmVxdWVzdBonLnRva3VseS5hZG1pbi52MS5HZXRTZXJ2ZXJTdGF0c1Jlc3Bv'
    'bnNlElsKDExpc3RBdWRpdExvZxIkLnRva3VseS5hZG1pbi52MS5MaXN0QXVkaXRMb2dSZXF1ZX'
    'N0GiUudG9rdWx5LmFkbWluLnYxLkxpc3RBdWRpdExvZ1Jlc3BvbnNlEmQKD0xpc3REZWFkTGV0'
    'dGVycxInLnRva3VseS5hZG1pbi52MS5MaXN0RGVhZExldHRlcnNSZXF1ZXN0GigudG9rdWx5Lm'
    'FkbWluLnYxLkxpc3REZWFkTGV0dGVyc1Jlc3BvbnNlEm0KElJlZHJpdmVEZWFkTGV0dGVycxIq'
    'LnRva3VseS5hZG1pbi52MS5SZWRyaXZlRGVhZExldHRlcnNSZXF1ZXN0GisudG9rdWx5LmFkbW'
    'luLnYxLlJlZHJpdmVEZWFkTGV0dGVyc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> ServerSettingsServiceBase$json = {
  '1': 'ServerSettingsService',
  '2': [
    {
      '1': 'ListServerSettings',
      '2': '.tokuly.admin.v1.ListServerSettingsRequest',
      '3': '.tokuly.admin.v1.ListServerSettingsResponse'
    },
    {
      '1': 'UpdateServerSetting',
      '2': '.tokuly.admin.v1.UpdateServerSettingRequest',
      '3': '.tokuly.admin.v1.UpdateServerSettingResponse'
    },
    {
      '1': 'ExportServerSettings',
      '2': '.tokuly.admin.v1.ExportServerSettingsRequest',
      '3': '.tokuly.admin.v1.ExportServerSettingsResponse'
    },
    {
      '1': 'ListServerSettingChanges',
      '2': '.tokuly.admin.v1.ListServerSettingChangesRequest',
      '3': '.tokuly.admin.v1.ListServerSettingChangesResponse'
    },
  ],
};

@$core.Deprecated('Use serverSettingsServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ServerSettingsServiceBase$messageJson = {
  '.tokuly.admin.v1.ListServerSettingsRequest': ListServerSettingsRequest$json,
  '.tokuly.admin.v1.ListServerSettingsResponse':
      ListServerSettingsResponse$json,
  '.tokuly.admin.v1.ServerSetting': ServerSetting$json,
  '.tokuly.admin.v1.UpdateServerSettingRequest':
      UpdateServerSettingRequest$json,
  '.tokuly.admin.v1.UpdateServerSettingResponse':
      UpdateServerSettingResponse$json,
  '.tokuly.admin.v1.ExportServerSettingsRequest':
      ExportServerSettingsRequest$json,
  '.tokuly.admin.v1.ExportServerSettingsResponse':
      ExportServerSettingsResponse$json,
  '.tokuly.admin.v1.ListServerSettingChangesRequest':
      ListServerSettingChangesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.admin.v1.ListServerSettingChangesResponse':
      ListServerSettingChangesResponse$json,
  '.tokuly.admin.v1.ServerSettingChange': ServerSettingChange$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `ServerSettingsService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List serverSettingsServiceDescriptor = $convert.base64Decode(
    'ChVTZXJ2ZXJTZXR0aW5nc1NlcnZpY2USbQoSTGlzdFNlcnZlclNldHRpbmdzEioudG9rdWx5Lm'
    'FkbWluLnYxLkxpc3RTZXJ2ZXJTZXR0aW5nc1JlcXVlc3QaKy50b2t1bHkuYWRtaW4udjEuTGlz'
    'dFNlcnZlclNldHRpbmdzUmVzcG9uc2UScAoTVXBkYXRlU2VydmVyU2V0dGluZxIrLnRva3VseS'
    '5hZG1pbi52MS5VcGRhdGVTZXJ2ZXJTZXR0aW5nUmVxdWVzdBosLnRva3VseS5hZG1pbi52MS5V'
    'cGRhdGVTZXJ2ZXJTZXR0aW5nUmVzcG9uc2UScwoURXhwb3J0U2VydmVyU2V0dGluZ3MSLC50b2'
    't1bHkuYWRtaW4udjEuRXhwb3J0U2VydmVyU2V0dGluZ3NSZXF1ZXN0Gi0udG9rdWx5LmFkbWlu'
    'LnYxLkV4cG9ydFNlcnZlclNldHRpbmdzUmVzcG9uc2USfwoYTGlzdFNlcnZlclNldHRpbmdDaG'
    'FuZ2VzEjAudG9rdWx5LmFkbWluLnYxLkxpc3RTZXJ2ZXJTZXR0aW5nQ2hhbmdlc1JlcXVlc3Qa'
    'MS50b2t1bHkuYWRtaW4udjEuTGlzdFNlcnZlclNldHRpbmdDaGFuZ2VzUmVzcG9uc2U=');
