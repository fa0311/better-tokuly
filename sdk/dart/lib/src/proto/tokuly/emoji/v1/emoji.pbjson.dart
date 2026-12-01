// This is a generated file - do not edit.
//
// Generated from tokuly/emoji/v1/emoji.proto.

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

@$core.Deprecated('Use emojiStateDescriptor instead')
const EmojiState$json = {
  '1': 'EmojiState',
  '2': [
    {'1': 'EMOJI_STATE_UNSPECIFIED', '2': 0},
    {'1': 'EMOJI_STATE_PENDING', '2': 1},
    {'1': 'EMOJI_STATE_APPROVED', '2': 2},
    {'1': 'EMOJI_STATE_REJECTED', '2': 3},
    {'1': 'EMOJI_STATE_DISABLED', '2': 4},
  ],
};

/// Descriptor for `EmojiState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List emojiStateDescriptor = $convert.base64Decode(
    'CgpFbW9qaVN0YXRlEhsKF0VNT0pJX1NUQVRFX1VOU1BFQ0lGSUVEEAASFwoTRU1PSklfU1RBVE'
    'VfUEVORElORxABEhgKFEVNT0pJX1NUQVRFX0FQUFJPVkVEEAISGAoURU1PSklfU1RBVEVfUkVK'
    'RUNURUQQAxIYChRFTU9KSV9TVEFURV9ESVNBQkxFRBAE');

@$core.Deprecated('Use reviewActionDescriptor instead')
const ReviewAction$json = {
  '1': 'ReviewAction',
  '2': [
    {'1': 'REVIEW_ACTION_UNSPECIFIED', '2': 0},
    {'1': 'REVIEW_ACTION_SUBMITTED', '2': 1},
    {'1': 'REVIEW_ACTION_APPROVED', '2': 2},
    {'1': 'REVIEW_ACTION_REJECTED', '2': 3},
    {'1': 'REVIEW_ACTION_DISABLED', '2': 4},
    {'1': 'REVIEW_ACTION_ENABLED', '2': 5},
    {'1': 'REVIEW_ACTION_ADDED', '2': 6},
    {'1': 'REVIEW_ACTION_IMPORTED', '2': 7},
    {'1': 'REVIEW_ACTION_EDITED', '2': 8},
    {'1': 'REVIEW_ACTION_TAKEN_DOWN', '2': 9},
  ],
};

/// Descriptor for `ReviewAction`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List reviewActionDescriptor = $convert.base64Decode(
    'CgxSZXZpZXdBY3Rpb24SHQoZUkVWSUVXX0FDVElPTl9VTlNQRUNJRklFRBAAEhsKF1JFVklFV1'
    '9BQ1RJT05fU1VCTUlUVEVEEAESGgoWUkVWSUVXX0FDVElPTl9BUFBST1ZFRBACEhoKFlJFVklF'
    'V19BQ1RJT05fUkVKRUNURUQQAxIaChZSRVZJRVdfQUNUSU9OX0RJU0FCTEVEEAQSGQoVUkVWSU'
    'VXX0FDVElPTl9FTkFCTEVEEAUSFwoTUkVWSUVXX0FDVElPTl9BRERFRBAGEhoKFlJFVklFV19B'
    'Q1RJT05fSU1QT1JURUQQBxIYChRSRVZJRVdfQUNUSU9OX0VESVRFRBAIEhwKGFJFVklFV19BQ1'
    'RJT05fVEFLRU5fRE9XThAJ');

@$core.Deprecated('Use importConflictPolicyDescriptor instead')
const ImportConflictPolicy$json = {
  '1': 'ImportConflictPolicy',
  '2': [
    {'1': 'IMPORT_CONFLICT_POLICY_UNSPECIFIED', '2': 0},
    {'1': 'IMPORT_CONFLICT_POLICY_SKIP', '2': 1},
    {'1': 'IMPORT_CONFLICT_POLICY_RENAME', '2': 2},
  ],
};

/// Descriptor for `ImportConflictPolicy`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List importConflictPolicyDescriptor = $convert.base64Decode(
    'ChRJbXBvcnRDb25mbGljdFBvbGljeRImCiJJTVBPUlRfQ09ORkxJQ1RfUE9MSUNZX1VOU1BFQ0'
    'lGSUVEEAASHwobSU1QT1JUX0NPTkZMSUNUX1BPTElDWV9TS0lQEAESIQodSU1QT1JUX0NPTkZM'
    'SUNUX1BPTElDWV9SRU5BTUUQAg==');

@$core.Deprecated('Use importStatusDescriptor instead')
const ImportStatus$json = {
  '1': 'ImportStatus',
  '2': [
    {'1': 'IMPORT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'IMPORT_STATUS_QUEUED', '2': 1},
    {'1': 'IMPORT_STATUS_RUNNING', '2': 2},
    {'1': 'IMPORT_STATUS_COMPLETED', '2': 3},
    {'1': 'IMPORT_STATUS_FAILED', '2': 4},
  ],
};

/// Descriptor for `ImportStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List importStatusDescriptor = $convert.base64Decode(
    'CgxJbXBvcnRTdGF0dXMSHQoZSU1QT1JUX1NUQVRVU19VTlNQRUNJRklFRBAAEhgKFElNUE9SVF'
    '9TVEFUVVNfUVVFVUVEEAESGQoVSU1QT1JUX1NUQVRVU19SVU5OSU5HEAISGwoXSU1QT1JUX1NU'
    'QVRVU19DT01QTEVURUQQAxIYChRJTVBPUlRfU1RBVFVTX0ZBSUxFRBAE');

@$core.Deprecated('Use importEntryStatusDescriptor instead')
const ImportEntryStatus$json = {
  '1': 'ImportEntryStatus',
  '2': [
    {'1': 'IMPORT_ENTRY_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'IMPORT_ENTRY_STATUS_PROCESSING', '2': 1},
    {'1': 'IMPORT_ENTRY_STATUS_IMPORTED', '2': 2},
    {'1': 'IMPORT_ENTRY_STATUS_RENAMED', '2': 3},
    {'1': 'IMPORT_ENTRY_STATUS_SKIPPED', '2': 4},
    {'1': 'IMPORT_ENTRY_STATUS_FAILED', '2': 5},
  ],
};

/// Descriptor for `ImportEntryStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List importEntryStatusDescriptor = $convert.base64Decode(
    'ChFJbXBvcnRFbnRyeVN0YXR1cxIjCh9JTVBPUlRfRU5UUllfU1RBVFVTX1VOU1BFQ0lGSUVEEA'
    'ASIgoeSU1QT1JUX0VOVFJZX1NUQVRVU19QUk9DRVNTSU5HEAESIAocSU1QT1JUX0VOVFJZX1NU'
    'QVRVU19JTVBPUlRFRBACEh8KG0lNUE9SVF9FTlRSWV9TVEFUVVNfUkVOQU1FRBADEh8KG0lNUE'
    '9SVF9FTlRSWV9TVEFUVVNfU0tJUFBFRBAEEh4KGklNUE9SVF9FTlRSWV9TVEFUVVNfRkFJTEVE'
    'EAU=');

@$core.Deprecated('Use exportStatusDescriptor instead')
const ExportStatus$json = {
  '1': 'ExportStatus',
  '2': [
    {'1': 'EXPORT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'EXPORT_STATUS_QUEUED', '2': 1},
    {'1': 'EXPORT_STATUS_RUNNING', '2': 2},
    {'1': 'EXPORT_STATUS_READY', '2': 3},
    {'1': 'EXPORT_STATUS_FAILED', '2': 4},
    {'1': 'EXPORT_STATUS_EXPIRED', '2': 5},
  ],
};

/// Descriptor for `ExportStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List exportStatusDescriptor = $convert.base64Decode(
    'CgxFeHBvcnRTdGF0dXMSHQoZRVhQT1JUX1NUQVRVU19VTlNQRUNJRklFRBAAEhgKFEVYUE9SVF'
    '9TVEFUVVNfUVVFVUVEEAESGQoVRVhQT1JUX1NUQVRVU19SVU5OSU5HEAISFwoTRVhQT1JUX1NU'
    'QVRVU19SRUFEWRADEhgKFEVYUE9SVF9TVEFUVVNfRkFJTEVEEAQSGQoVRVhQT1JUX1NUQVRVU1'
    '9FWFBJUkVEEAU=');

@$core.Deprecated('Use customEmojiDescriptor instead')
const CustomEmoji$json = {
  '1': 'CustomEmoji',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'image',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'animated', '3': 4, '4': 1, '5': 8, '10': 'animated'},
    {'1': 'category', '3': 5, '4': 1, '5': 9, '10': 'category'},
    {'1': 'aliases', '3': 6, '4': 3, '5': 9, '10': 'aliases'},
    {'1': 'sensitive', '3': 7, '4': 1, '5': 8, '10': 'sensitive'},
    {'1': 'local_only', '3': 8, '4': 1, '5': 8, '10': 'localOnly'},
    {
      '1': 'added_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'addedAt'
    },
  ],
};

/// Descriptor for `CustomEmoji`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List customEmojiDescriptor = $convert.base64Decode(
    'CgtDdXN0b21FbW9qaRIOCgJpZBgBIAEoCVICaWQSEgoEbmFtZRgCIAEoCVIEbmFtZRItCgVpbW'
    'FnZRgDIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBWltYWdlEhoKCGFuaW1hdGVkGAQg'
    'ASgIUghhbmltYXRlZBIaCghjYXRlZ29yeRgFIAEoCVIIY2F0ZWdvcnkSGAoHYWxpYXNlcxgGIA'
    'MoCVIHYWxpYXNlcxIcCglzZW5zaXRpdmUYByABKAhSCXNlbnNpdGl2ZRIdCgpsb2NhbF9vbmx5'
    'GAggASgIUglsb2NhbE9ubHkSNQoIYWRkZWRfYXQYCSABKAsyGi5nb29nbGUucHJvdG9idWYuVG'
    'ltZXN0YW1wUgdhZGRlZEF0');

@$core.Deprecated('Use reviewRecordDescriptor instead')
const ReviewRecord$json = {
  '1': 'ReviewRecord',
  '2': [
    {
      '1': 'action',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.emoji.v1.ReviewAction',
      '10': 'action'
    },
    {'1': 'note', '3': 2, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'actor',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'actor'
    },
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

/// Descriptor for `ReviewRecord`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewRecordDescriptor = $convert.base64Decode(
    'CgxSZXZpZXdSZWNvcmQSNQoGYWN0aW9uGAEgASgOMh0udG9rdWx5LmVtb2ppLnYxLlJldmlld0'
    'FjdGlvblIGYWN0aW9uEhIKBG5vdGUYAiABKAlSBG5vdGUSMwoFYWN0b3IYAyABKAsyHS50b2t1'
    'bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgVhY3RvchI5CgpjcmVhdGVkX2F0GAQgASgLMhouZ2'
    '9vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0');

@$core.Deprecated('Use emojiDetailDescriptor instead')
const EmojiDetail$json = {
  '1': 'EmojiDetail',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.CustomEmoji',
      '10': 'emoji'
    },
    {
      '1': 'state',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.emoji.v1.EmojiState',
      '10': 'state'
    },
    {
      '1': 'author',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {'1': 'license', '3': 4, '4': 1, '5': 9, '10': 'license'},
    {'1': 'use_count', '3': 5, '4': 1, '5': 3, '10': 'useCount'},
    {
      '1': 'created_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {'1': 'review_note', '3': 8, '4': 1, '5': 9, '10': 'reviewNote'},
    {
      '1': 'reviewed_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reviewedAt'
    },
    {
      '1': 'history',
      '3': 10,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.ReviewRecord',
      '10': 'history'
    },
    {'1': 'can_edit', '3': 11, '4': 1, '5': 8, '10': 'canEdit'},
  ],
};

/// Descriptor for `EmojiDetail`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List emojiDetailDescriptor = $convert.base64Decode(
    'CgtFbW9qaURldGFpbBIyCgVlbW9qaRgBIAEoCzIcLnRva3VseS5lbW9qaS52MS5DdXN0b21FbW'
    '9qaVIFZW1vamkSMQoFc3RhdGUYAiABKA4yGy50b2t1bHkuZW1vamkudjEuRW1vamlTdGF0ZVIF'
    'c3RhdGUSNQoGYXV0aG9yGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIGYX'
    'V0aG9yEhgKB2xpY2Vuc2UYBCABKAlSB2xpY2Vuc2USGwoJdXNlX2NvdW50GAUgASgDUgh1c2VD'
    'b3VudBI5CgpjcmVhdGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3'
    'JlYXRlZEF0EjkKCnVwZGF0ZWRfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'Ugl1cGRhdGVkQXQSHwoLcmV2aWV3X25vdGUYCCABKAlSCnJldmlld05vdGUSOwoLcmV2aWV3ZW'
    'RfYXQYCSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpyZXZpZXdlZEF0EjcKB2hp'
    'c3RvcnkYCiADKAsyHS50b2t1bHkuZW1vamkudjEuUmV2aWV3UmVjb3JkUgdoaXN0b3J5EhkKCG'
    'Nhbl9lZGl0GAsgASgIUgdjYW5FZGl0');

@$core.Deprecated('Use categoryDescriptor instead')
const Category$json = {
  '1': 'Category',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'emoji_count', '3': 2, '4': 1, '5': 5, '10': 'emojiCount'},
  ],
};

/// Descriptor for `Category`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List categoryDescriptor = $convert.base64Decode(
    'CghDYXRlZ29yeRISCgRuYW1lGAEgASgJUgRuYW1lEh8KC2Vtb2ppX2NvdW50GAIgASgFUgplbW'
    '9qaUNvdW50');

@$core.Deprecated('Use pickerItemDescriptor instead')
const PickerItem$json = {
  '1': 'PickerItem',
  '2': [
    {'1': 'emoji', '3': 1, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'custom',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.CustomEmoji',
      '10': 'custom'
    },
  ],
};

/// Descriptor for `PickerItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pickerItemDescriptor = $convert.base64Decode(
    'CgpQaWNrZXJJdGVtEhQKBWVtb2ppGAEgASgJUgVlbW9qaRI0CgZjdXN0b20YAiABKAsyHC50b2'
    't1bHkuZW1vamkudjEuQ3VzdG9tRW1vamlSBmN1c3RvbQ==');

@$core.Deprecated('Use aliasListDescriptor instead')
const AliasList$json = {
  '1': 'AliasList',
  '2': [
    {'1': 'aliases', '3': 1, '4': 3, '5': 9, '10': 'aliases'},
  ],
};

/// Descriptor for `AliasList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List aliasListDescriptor = $convert
    .base64Decode('CglBbGlhc0xpc3QSGAoHYWxpYXNlcxgBIAMoCVIHYWxpYXNlcw==');

@$core.Deprecated('Use getCatalogRequestDescriptor instead')
const GetCatalogRequest$json = {
  '1': 'GetCatalogRequest',
};

/// Descriptor for `GetCatalogRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCatalogRequestDescriptor =
    $convert.base64Decode('ChFHZXRDYXRhbG9nUmVxdWVzdA==');

@$core.Deprecated('Use getCatalogResponseDescriptor instead')
const GetCatalogResponse$json = {
  '1': 'GetCatalogResponse',
  '2': [
    {'1': 'version', '3': 1, '4': 1, '5': 3, '10': 'version'},
    {
      '1': 'emojis',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.CustomEmoji',
      '10': 'emojis'
    },
    {
      '1': 'categories',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.Category',
      '10': 'categories'
    },
  ],
};

/// Descriptor for `GetCatalogResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCatalogResponseDescriptor = $convert.base64Decode(
    'ChJHZXRDYXRhbG9nUmVzcG9uc2USGAoHdmVyc2lvbhgBIAEoA1IHdmVyc2lvbhI0CgZlbW9qaX'
    'MYAiADKAsyHC50b2t1bHkuZW1vamkudjEuQ3VzdG9tRW1vamlSBmVtb2ppcxI5CgpjYXRlZ29y'
    'aWVzGAMgAygLMhkudG9rdWx5LmVtb2ppLnYxLkNhdGVnb3J5UgpjYXRlZ29yaWVz');

@$core.Deprecated('Use getCatalogChangesRequestDescriptor instead')
const GetCatalogChangesRequest$json = {
  '1': 'GetCatalogChangesRequest',
  '2': [
    {
      '1': 'since_version',
      '3': 1,
      '4': 1,
      '5': 3,
      '8': {},
      '10': 'sinceVersion'
    },
  ],
};

/// Descriptor for `GetCatalogChangesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCatalogChangesRequestDescriptor =
    $convert.base64Decode(
        'ChhHZXRDYXRhbG9nQ2hhbmdlc1JlcXVlc3QSPwoNc2luY2VfdmVyc2lvbhgBIAEoA0IaukgEIg'
        'IoAIK1GA9WRVJTSU9OX0lOVkFMSURSDHNpbmNlVmVyc2lvbg==');

@$core.Deprecated('Use getCatalogChangesResponseDescriptor instead')
const GetCatalogChangesResponse$json = {
  '1': 'GetCatalogChangesResponse',
  '2': [
    {'1': 'version', '3': 1, '4': 1, '5': 3, '10': 'version'},
    {'1': 'full', '3': 2, '4': 1, '5': 8, '10': 'full'},
    {
      '1': 'upserted',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.CustomEmoji',
      '10': 'upserted'
    },
    {'1': 'removed_ids', '3': 4, '4': 3, '5': 9, '10': 'removedIds'},
    {
      '1': 'categories',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.Category',
      '10': 'categories'
    },
  ],
};

/// Descriptor for `GetCatalogChangesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCatalogChangesResponseDescriptor = $convert.base64Decode(
    'ChlHZXRDYXRhbG9nQ2hhbmdlc1Jlc3BvbnNlEhgKB3ZlcnNpb24YASABKANSB3ZlcnNpb24SEg'
    'oEZnVsbBgCIAEoCFIEZnVsbBI4Cgh1cHNlcnRlZBgDIAMoCzIcLnRva3VseS5lbW9qaS52MS5D'
    'dXN0b21FbW9qaVIIdXBzZXJ0ZWQSHwoLcmVtb3ZlZF9pZHMYBCADKAlSCnJlbW92ZWRJZHMSOQ'
    'oKY2F0ZWdvcmllcxgFIAMoCzIZLnRva3VseS5lbW9qaS52MS5DYXRlZ29yeVIKY2F0ZWdvcmll'
    'cw==');

@$core.Deprecated('Use searchEmojiRequestDescriptor instead')
const SearchEmojiRequest$json = {
  '1': 'SearchEmojiRequest',
  '2': [
    {'1': 'query', '3': 1, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'category',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'category',
      '17': true
    },
    {'1': 'limit', '3': 3, '4': 1, '5': 5, '10': 'limit'},
  ],
  '8': [
    {'1': '_category'},
  ],
};

/// Descriptor for `SearchEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchEmojiRequestDescriptor = $convert.base64Decode(
    'ChJTZWFyY2hFbW9qaVJlcXVlc3QSFAoFcXVlcnkYASABKAlSBXF1ZXJ5Eh8KCGNhdGVnb3J5GA'
    'IgASgJSABSCGNhdGVnb3J5iAEBEhQKBWxpbWl0GAMgASgFUgVsaW1pdEILCglfY2F0ZWdvcnk=');

@$core.Deprecated('Use searchEmojiResponseDescriptor instead')
const SearchEmojiResponse$json = {
  '1': 'SearchEmojiResponse',
  '2': [
    {
      '1': 'emojis',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.CustomEmoji',
      '10': 'emojis'
    },
  ],
};

/// Descriptor for `SearchEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchEmojiResponseDescriptor = $convert.base64Decode(
    'ChNTZWFyY2hFbW9qaVJlc3BvbnNlEjQKBmVtb2ppcxgBIAMoCzIcLnRva3VseS5lbW9qaS52MS'
    '5DdXN0b21FbW9qaVIGZW1vamlz');

@$core.Deprecated('Use listPopularEmojiRequestDescriptor instead')
const ListPopularEmojiRequest$json = {
  '1': 'ListPopularEmojiRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListPopularEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPopularEmojiRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0UG9wdWxhckVtb2ppUmVxdWVzdBIUCgVsaW1pdBgBIAEoBVIFbGltaXQ=');

@$core.Deprecated('Use listPopularEmojiResponseDescriptor instead')
const ListPopularEmojiResponse$json = {
  '1': 'ListPopularEmojiResponse',
  '2': [
    {
      '1': 'emojis',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.CustomEmoji',
      '10': 'emojis'
    },
  ],
};

/// Descriptor for `ListPopularEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPopularEmojiResponseDescriptor =
    $convert.base64Decode(
        'ChhMaXN0UG9wdWxhckVtb2ppUmVzcG9uc2USNAoGZW1vamlzGAEgAygLMhwudG9rdWx5LmVtb2'
        'ppLnYxLkN1c3RvbUVtb2ppUgZlbW9qaXM=');

@$core.Deprecated('Use listNewestEmojiRequestDescriptor instead')
const ListNewestEmojiRequest$json = {
  '1': 'ListNewestEmojiRequest',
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

/// Descriptor for `ListNewestEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNewestEmojiRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0TmV3ZXN0RW1vamlSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listNewestEmojiResponseDescriptor instead')
const ListNewestEmojiResponse$json = {
  '1': 'ListNewestEmojiResponse',
  '2': [
    {
      '1': 'emojis',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.CustomEmoji',
      '10': 'emojis'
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

/// Descriptor for `ListNewestEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNewestEmojiResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0TmV3ZXN0RW1vamlSZXNwb25zZRI0CgZlbW9qaXMYASADKAsyHC50b2t1bHkuZW1vam'
    'kudjEuQ3VzdG9tRW1vamlSBmVtb2ppcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getEmojiRequestDescriptor instead')
const GetEmojiRequest$json = {
  '1': 'GetEmojiRequest',
  '2': [
    {'1': 'emoji', '3': 1, '4': 1, '5': 9, '10': 'emoji'},
  ],
};

/// Descriptor for `GetEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEmojiRequestDescriptor = $convert
    .base64Decode('Cg9HZXRFbW9qaVJlcXVlc3QSFAoFZW1vamkYASABKAlSBWVtb2pp');

@$core.Deprecated('Use getEmojiResponseDescriptor instead')
const GetEmojiResponse$json = {
  '1': 'GetEmojiResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `GetEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEmojiResponseDescriptor = $convert.base64Decode(
    'ChBHZXRFbW9qaVJlc3BvbnNlEjIKBWVtb2ppGAEgASgLMhwudG9rdWx5LmVtb2ppLnYxLkVtb2'
    'ppRGV0YWlsUgVlbW9qaQ==');

@$core.Deprecated('Use listCategoriesRequestDescriptor instead')
const ListCategoriesRequest$json = {
  '1': 'ListCategoriesRequest',
};

/// Descriptor for `ListCategoriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCategoriesRequestDescriptor =
    $convert.base64Decode('ChVMaXN0Q2F0ZWdvcmllc1JlcXVlc3Q=');

@$core.Deprecated('Use listCategoriesResponseDescriptor instead')
const ListCategoriesResponse$json = {
  '1': 'ListCategoriesResponse',
  '2': [
    {
      '1': 'categories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.Category',
      '10': 'categories'
    },
    {
      '1': 'uncategorized_count',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'uncategorizedCount'
    },
  ],
};

/// Descriptor for `ListCategoriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCategoriesResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0Q2F0ZWdvcmllc1Jlc3BvbnNlEjkKCmNhdGVnb3JpZXMYASADKAsyGS50b2t1bHkuZW'
    '1vamkudjEuQ2F0ZWdvcnlSCmNhdGVnb3JpZXMSLwoTdW5jYXRlZ29yaXplZF9jb3VudBgCIAEo'
    'BVISdW5jYXRlZ29yaXplZENvdW50');

@$core.Deprecated('Use listAuthorEmojiRequestDescriptor instead')
const ListAuthorEmojiRequest$json = {
  '1': 'ListAuthorEmojiRequest',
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

/// Descriptor for `ListAuthorEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAuthorEmojiRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0QXV0aG9yRW1vamlSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIxCgRwYW'
        'dlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listAuthorEmojiResponseDescriptor instead')
const ListAuthorEmojiResponse$json = {
  '1': 'ListAuthorEmojiResponse',
  '2': [
    {
      '1': 'emojis',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.CustomEmoji',
      '10': 'emojis'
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

/// Descriptor for `ListAuthorEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAuthorEmojiResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0QXV0aG9yRW1vamlSZXNwb25zZRI0CgZlbW9qaXMYASADKAsyHC50b2t1bHkuZW1vam'
    'kudjEuQ3VzdG9tRW1vamlSBmVtb2ppcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getDeckRequestDescriptor instead')
const GetDeckRequest$json = {
  '1': 'GetDeckRequest',
};

/// Descriptor for `GetDeckRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDeckRequestDescriptor =
    $convert.base64Decode('Cg5HZXREZWNrUmVxdWVzdA==');

@$core.Deprecated('Use getDeckResponseDescriptor instead')
const GetDeckResponse$json = {
  '1': 'GetDeckResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.PickerItem',
      '10': 'items'
    },
    {'1': 'is_default', '3': 2, '4': 1, '5': 8, '10': 'isDefault'},
  ],
};

/// Descriptor for `GetDeckResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDeckResponseDescriptor = $convert.base64Decode(
    'Cg9HZXREZWNrUmVzcG9uc2USMQoFaXRlbXMYASADKAsyGy50b2t1bHkuZW1vamkudjEuUGlja2'
    'VySXRlbVIFaXRlbXMSHQoKaXNfZGVmYXVsdBgCIAEoCFIJaXNEZWZhdWx0');

@$core.Deprecated('Use setDeckRequestDescriptor instead')
const SetDeckRequest$json = {
  '1': 'SetDeckRequest',
  '2': [
    {'1': 'emojis', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'emojis'},
  ],
};

/// Descriptor for `SetDeckRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setDeckRequestDescriptor = $convert.base64Decode(
    'Cg5TZXREZWNrUmVxdWVzdBIxCgZlbW9qaXMYASADKAlCGbpIBZIBAhBkgrUYDURFQ0tfVE9PX0'
    'xPTkdSBmVtb2ppcw==');

@$core.Deprecated('Use setDeckResponseDescriptor instead')
const SetDeckResponse$json = {
  '1': 'SetDeckResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.PickerItem',
      '10': 'items'
    },
  ],
};

/// Descriptor for `SetDeckResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setDeckResponseDescriptor = $convert.base64Decode(
    'Cg9TZXREZWNrUmVzcG9uc2USMQoFaXRlbXMYASADKAsyGy50b2t1bHkuZW1vamkudjEuUGlja2'
    'VySXRlbVIFaXRlbXM=');

@$core.Deprecated('Use resetDeckRequestDescriptor instead')
const ResetDeckRequest$json = {
  '1': 'ResetDeckRequest',
};

/// Descriptor for `ResetDeckRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resetDeckRequestDescriptor =
    $convert.base64Decode('ChBSZXNldERlY2tSZXF1ZXN0');

@$core.Deprecated('Use resetDeckResponseDescriptor instead')
const ResetDeckResponse$json = {
  '1': 'ResetDeckResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.PickerItem',
      '10': 'items'
    },
  ],
};

/// Descriptor for `ResetDeckResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List resetDeckResponseDescriptor = $convert.base64Decode(
    'ChFSZXNldERlY2tSZXNwb25zZRIxCgVpdGVtcxgBIAMoCzIbLnRva3VseS5lbW9qaS52MS5QaW'
    'NrZXJJdGVtUgVpdGVtcw==');

@$core.Deprecated('Use recordUseRequestDescriptor instead')
const RecordUseRequest$json = {
  '1': 'RecordUseRequest',
  '2': [
    {'1': 'emojis', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'emojis'},
  ],
};

/// Descriptor for `RecordUseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordUseRequestDescriptor = $convert.base64Decode(
    'ChBSZWNvcmRVc2VSZXF1ZXN0EjIKBmVtb2ppcxgBIAMoCUIaukgFkgECEDKCtRgOVE9PX01BTl'
    'lfSVRFTVNSBmVtb2ppcw==');

@$core.Deprecated('Use recordUseResponseDescriptor instead')
const RecordUseResponse$json = {
  '1': 'RecordUseResponse',
};

/// Descriptor for `RecordUseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordUseResponseDescriptor =
    $convert.base64Decode('ChFSZWNvcmRVc2VSZXNwb25zZQ==');

@$core.Deprecated('Use listRecentEmojiRequestDescriptor instead')
const ListRecentEmojiRequest$json = {
  '1': 'ListRecentEmojiRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListRecentEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRecentEmojiRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0UmVjZW50RW1vamlSZXF1ZXN0EhQKBWxpbWl0GAEgASgFUgVsaW1pdA==');

@$core.Deprecated('Use listRecentEmojiResponseDescriptor instead')
const ListRecentEmojiResponse$json = {
  '1': 'ListRecentEmojiResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.PickerItem',
      '10': 'items'
    },
  ],
};

/// Descriptor for `ListRecentEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRecentEmojiResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0UmVjZW50RW1vamlSZXNwb25zZRIxCgVpdGVtcxgBIAMoCzIbLnRva3VseS5lbW9qaS'
        '52MS5QaWNrZXJJdGVtUgVpdGVtcw==');

@$core.Deprecated('Use clearRecentEmojiRequestDescriptor instead')
const ClearRecentEmojiRequest$json = {
  '1': 'ClearRecentEmojiRequest',
};

/// Descriptor for `ClearRecentEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearRecentEmojiRequestDescriptor =
    $convert.base64Decode('ChdDbGVhclJlY2VudEVtb2ppUmVxdWVzdA==');

@$core.Deprecated('Use clearRecentEmojiResponseDescriptor instead')
const ClearRecentEmojiResponse$json = {
  '1': 'ClearRecentEmojiResponse',
};

/// Descriptor for `ClearRecentEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearRecentEmojiResponseDescriptor =
    $convert.base64Decode('ChhDbGVhclJlY2VudEVtb2ppUmVzcG9uc2U=');

@$core.Deprecated('Use submitterProfileDescriptor instead')
const SubmitterProfile$json = {
  '1': 'SubmitterProfile',
  '2': [
    {'1': 'trusted', '3': 1, '4': 1, '5': 8, '10': 'trusted'},
    {'1': 'pending_count', '3': 2, '4': 1, '5': 5, '10': 'pendingCount'},
    {'1': 'max_pending', '3': 3, '4': 1, '5': 5, '10': 'maxPending'},
    {'1': 'approved_count', '3': 4, '4': 1, '5': 5, '10': 'approvedCount'},
    {'1': 'max_image_bytes', '3': 5, '4': 1, '5': 3, '10': 'maxImageBytes'},
    {'1': 'min_image_edge', '3': 6, '4': 1, '5': 5, '10': 'minImageEdge'},
    {'1': 'max_aliases', '3': 7, '4': 1, '5': 5, '10': 'maxAliases'},
  ],
};

/// Descriptor for `SubmitterProfile`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List submitterProfileDescriptor = $convert.base64Decode(
    'ChBTdWJtaXR0ZXJQcm9maWxlEhgKB3RydXN0ZWQYASABKAhSB3RydXN0ZWQSIwoNcGVuZGluZ1'
    '9jb3VudBgCIAEoBVIMcGVuZGluZ0NvdW50Eh8KC21heF9wZW5kaW5nGAMgASgFUgptYXhQZW5k'
    'aW5nEiUKDmFwcHJvdmVkX2NvdW50GAQgASgFUg1hcHByb3ZlZENvdW50EiYKD21heF9pbWFnZV'
    '9ieXRlcxgFIAEoA1INbWF4SW1hZ2VCeXRlcxIkCg5taW5faW1hZ2VfZWRnZRgGIAEoBVIMbWlu'
    'SW1hZ2VFZGdlEh8KC21heF9hbGlhc2VzGAcgASgFUgptYXhBbGlhc2Vz');

@$core.Deprecated('Use getSubmitterProfileRequestDescriptor instead')
const GetSubmitterProfileRequest$json = {
  '1': 'GetSubmitterProfileRequest',
};

/// Descriptor for `GetSubmitterProfileRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSubmitterProfileRequestDescriptor =
    $convert.base64Decode('ChpHZXRTdWJtaXR0ZXJQcm9maWxlUmVxdWVzdA==');

@$core.Deprecated('Use getSubmitterProfileResponseDescriptor instead')
const GetSubmitterProfileResponse$json = {
  '1': 'GetSubmitterProfileResponse',
  '2': [
    {
      '1': 'profile',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.SubmitterProfile',
      '10': 'profile'
    },
  ],
};

/// Descriptor for `GetSubmitterProfileResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSubmitterProfileResponseDescriptor =
    $convert.base64Decode(
        'ChtHZXRTdWJtaXR0ZXJQcm9maWxlUmVzcG9uc2USOwoHcHJvZmlsZRgBIAEoCzIhLnRva3VseS'
        '5lbW9qaS52MS5TdWJtaXR0ZXJQcm9maWxlUgdwcm9maWxl');

@$core.Deprecated('Use checkNameRequestDescriptor instead')
const CheckNameRequest$json = {
  '1': 'CheckNameRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
  ],
};

/// Descriptor for `CheckNameRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkNameRequestDescriptor = $convert
    .base64Decode('ChBDaGVja05hbWVSZXF1ZXN0EhIKBG5hbWUYASABKAlSBG5hbWU=');

@$core.Deprecated('Use checkNameResponseDescriptor instead')
const CheckNameResponse$json = {
  '1': 'CheckNameResponse',
  '2': [
    {'1': 'available', '3': 1, '4': 1, '5': 8, '10': 'available'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `CheckNameResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkNameResponseDescriptor = $convert.base64Decode(
    'ChFDaGVja05hbWVSZXNwb25zZRIcCglhdmFpbGFibGUYASABKAhSCWF2YWlsYWJsZRISCgRuYW'
    '1lGAIgASgJUgRuYW1lEhYKBnJlYXNvbhgDIAEoCVIGcmVhc29u');

@$core.Deprecated('Use submitEmojiRequestDescriptor instead')
const SubmitEmojiRequest$json = {
  '1': 'SubmitEmojiRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'asset_id', '3': 2, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'category', '3': 3, '4': 1, '5': 9, '10': 'category'},
    {'1': 'aliases', '3': 4, '4': 3, '5': 9, '10': 'aliases'},
    {'1': 'license', '3': 5, '4': 1, '5': 9, '10': 'license'},
    {'1': 'sensitive', '3': 6, '4': 1, '5': 8, '10': 'sensitive'},
  ],
};

/// Descriptor for `SubmitEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List submitEmojiRequestDescriptor = $convert.base64Decode(
    'ChJTdWJtaXRFbW9qaVJlcXVlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZRIZCghhc3NldF9pZBgCIA'
    'EoCVIHYXNzZXRJZBIaCghjYXRlZ29yeRgDIAEoCVIIY2F0ZWdvcnkSGAoHYWxpYXNlcxgEIAMo'
    'CVIHYWxpYXNlcxIYCgdsaWNlbnNlGAUgASgJUgdsaWNlbnNlEhwKCXNlbnNpdGl2ZRgGIAEoCF'
    'IJc2Vuc2l0aXZl');

@$core.Deprecated('Use submitEmojiResponseDescriptor instead')
const SubmitEmojiResponse$json = {
  '1': 'SubmitEmojiResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `SubmitEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List submitEmojiResponseDescriptor = $convert.base64Decode(
    'ChNTdWJtaXRFbW9qaVJlc3BvbnNlEjIKBWVtb2ppGAEgASgLMhwudG9rdWx5LmVtb2ppLnYxLk'
    'Vtb2ppRGV0YWlsUgVlbW9qaQ==');

@$core.Deprecated('Use updateSubmissionRequestDescriptor instead')
const UpdateSubmissionRequest$json = {
  '1': 'UpdateSubmissionRequest',
  '2': [
    {'1': 'emoji_id', '3': 1, '4': 1, '5': 9, '10': 'emojiId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'asset_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'assetId',
      '17': true
    },
    {
      '1': 'category',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'category',
      '17': true
    },
    {
      '1': 'aliases',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.AliasList',
      '10': 'aliases'
    },
    {
      '1': 'license',
      '3': 6,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'license',
      '17': true
    },
    {
      '1': 'sensitive',
      '3': 7,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'sensitive',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_asset_id'},
    {'1': '_category'},
    {'1': '_license'},
    {'1': '_sensitive'},
  ],
};

/// Descriptor for `UpdateSubmissionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSubmissionRequestDescriptor = $convert.base64Decode(
    'ChdVcGRhdGVTdWJtaXNzaW9uUmVxdWVzdBIZCghlbW9qaV9pZBgBIAEoCVIHZW1vamlJZBIXCg'
    'RuYW1lGAIgASgJSABSBG5hbWWIAQESHgoIYXNzZXRfaWQYAyABKAlIAVIHYXNzZXRJZIgBARIf'
    'CghjYXRlZ29yeRgEIAEoCUgCUghjYXRlZ29yeYgBARI0CgdhbGlhc2VzGAUgASgLMhoudG9rdW'
    'x5LmVtb2ppLnYxLkFsaWFzTGlzdFIHYWxpYXNlcxIdCgdsaWNlbnNlGAYgASgJSANSB2xpY2Vu'
    'c2WIAQESIQoJc2Vuc2l0aXZlGAcgASgISARSCXNlbnNpdGl2ZYgBAUIHCgVfbmFtZUILCglfYX'
    'NzZXRfaWRCCwoJX2NhdGVnb3J5QgoKCF9saWNlbnNlQgwKCl9zZW5zaXRpdmU=');

@$core.Deprecated('Use updateSubmissionResponseDescriptor instead')
const UpdateSubmissionResponse$json = {
  '1': 'UpdateSubmissionResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `UpdateSubmissionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSubmissionResponseDescriptor =
    $convert.base64Decode(
        'ChhVcGRhdGVTdWJtaXNzaW9uUmVzcG9uc2USMgoFZW1vamkYASABKAsyHC50b2t1bHkuZW1vam'
        'kudjEuRW1vamlEZXRhaWxSBWVtb2pp');

@$core.Deprecated('Use withdrawSubmissionRequestDescriptor instead')
const WithdrawSubmissionRequest$json = {
  '1': 'WithdrawSubmissionRequest',
  '2': [
    {'1': 'emoji_id', '3': 1, '4': 1, '5': 9, '10': 'emojiId'},
  ],
};

/// Descriptor for `WithdrawSubmissionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List withdrawSubmissionRequestDescriptor =
    $convert.base64Decode(
        'ChlXaXRoZHJhd1N1Ym1pc3Npb25SZXF1ZXN0EhkKCGVtb2ppX2lkGAEgASgJUgdlbW9qaUlk');

@$core.Deprecated('Use withdrawSubmissionResponseDescriptor instead')
const WithdrawSubmissionResponse$json = {
  '1': 'WithdrawSubmissionResponse',
};

/// Descriptor for `WithdrawSubmissionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List withdrawSubmissionResponseDescriptor =
    $convert.base64Decode('ChpXaXRoZHJhd1N1Ym1pc3Npb25SZXNwb25zZQ==');

@$core.Deprecated('Use listMySubmissionsRequestDescriptor instead')
const ListMySubmissionsRequest$json = {
  '1': 'ListMySubmissionsRequest',
  '2': [
    {
      '1': 'state',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.emoji.v1.EmojiState',
      '10': 'state'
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

/// Descriptor for `ListMySubmissionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMySubmissionsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0TXlTdWJtaXNzaW9uc1JlcXVlc3QSMQoFc3RhdGUYASABKA4yGy50b2t1bHkuZW1vam'
    'kudjEuRW1vamlTdGF0ZVIFc3RhdGUSMQoEcGFnZRgCIAEoCzIdLnRva3VseS5jb21tb24udjEu'
    'UGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listMySubmissionsResponseDescriptor instead')
const ListMySubmissionsResponse$json = {
  '1': 'ListMySubmissionsResponse',
  '2': [
    {
      '1': 'emojis',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emojis'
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

/// Descriptor for `ListMySubmissionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMySubmissionsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0TXlTdWJtaXNzaW9uc1Jlc3BvbnNlEjQKBmVtb2ppcxgBIAMoCzIcLnRva3VseS5lbW'
    '9qaS52MS5FbW9qaURldGFpbFIGZW1vamlzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9u'
    'LnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use listReviewQueueRequestDescriptor instead')
const ListReviewQueueRequest$json = {
  '1': 'ListReviewQueueRequest',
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

/// Descriptor for `ListReviewQueueRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReviewQueueRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0UmV2aWV3UXVldWVSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listReviewQueueResponseDescriptor instead')
const ListReviewQueueResponse$json = {
  '1': 'ListReviewQueueResponse',
  '2': [
    {
      '1': 'emojis',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emojis'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'pending_count', '3': 3, '4': 1, '5': 5, '10': 'pendingCount'},
  ],
};

/// Descriptor for `ListReviewQueueResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReviewQueueResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0UmV2aWV3UXVldWVSZXNwb25zZRI0CgZlbW9qaXMYASADKAsyHC50b2t1bHkuZW1vam'
    'kudjEuRW1vamlEZXRhaWxSBmVtb2ppcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZRIjCg1wZW5kaW5nX2NvdW50GAMgASgFUgxwZW5kaW5nQ291bnQ=');

@$core.Deprecated('Use approveEmojiRequestDescriptor instead')
const ApproveEmojiRequest$json = {
  '1': 'ApproveEmojiRequest',
  '2': [
    {'1': 'emoji_id', '3': 1, '4': 1, '5': 9, '10': 'emojiId'},
  ],
};

/// Descriptor for `ApproveEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveEmojiRequestDescriptor =
    $convert.base64Decode(
        'ChNBcHByb3ZlRW1vamlSZXF1ZXN0EhkKCGVtb2ppX2lkGAEgASgJUgdlbW9qaUlk');

@$core.Deprecated('Use approveEmojiResponseDescriptor instead')
const ApproveEmojiResponse$json = {
  '1': 'ApproveEmojiResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `ApproveEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approveEmojiResponseDescriptor = $convert.base64Decode(
    'ChRBcHByb3ZlRW1vamlSZXNwb25zZRIyCgVlbW9qaRgBIAEoCzIcLnRva3VseS5lbW9qaS52MS'
    '5FbW9qaURldGFpbFIFZW1vamk=');

@$core.Deprecated('Use rejectEmojiRequestDescriptor instead')
const RejectEmojiRequest$json = {
  '1': 'RejectEmojiRequest',
  '2': [
    {'1': 'emoji_id', '3': 1, '4': 1, '5': 9, '10': 'emojiId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `RejectEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rejectEmojiRequestDescriptor = $convert.base64Decode(
    'ChJSZWplY3RFbW9qaVJlcXVlc3QSGQoIZW1vamlfaWQYASABKAlSB2Vtb2ppSWQSFgoGcmVhc2'
    '9uGAIgASgJUgZyZWFzb24=');

@$core.Deprecated('Use rejectEmojiResponseDescriptor instead')
const RejectEmojiResponse$json = {
  '1': 'RejectEmojiResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `RejectEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rejectEmojiResponseDescriptor = $convert.base64Decode(
    'ChNSZWplY3RFbW9qaVJlc3BvbnNlEjIKBWVtb2ppGAEgASgLMhwudG9rdWx5LmVtb2ppLnYxLk'
    'Vtb2ppRGV0YWlsUgVlbW9qaQ==');

@$core.Deprecated('Use listEmojiRequestDescriptor instead')
const ListEmojiRequest$json = {
  '1': 'ListEmojiRequest',
  '2': [
    {
      '1': 'state',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.emoji.v1.EmojiState',
      '10': 'state'
    },
    {'1': 'query', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'query'},
    {
      '1': 'category',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'category',
      '17': true
    },
    {'1': 'author_id', '3': 4, '4': 1, '5': 9, '10': 'authorId'},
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
    {'1': '_category'},
  ],
};

/// Descriptor for `ListEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEmojiRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0RW1vamlSZXF1ZXN0EjEKBXN0YXRlGAEgASgOMhsudG9rdWx5LmVtb2ppLnYxLkVtb2'
    'ppU3RhdGVSBXN0YXRlEi8KBXF1ZXJ5GAIgASgJQhm6SARyAhhAgrUYDlFVRVJZX1RPT19MT05H'
    'UgVxdWVyeRIfCghjYXRlZ29yeRgDIAEoCUgAUghjYXRlZ29yeYgBARIbCglhdXRob3JfaWQYBC'
    'ABKAlSCGF1dGhvcklkEjEKBHBhZ2UYBSABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1'
    'ZXN0UgRwYWdlQgsKCV9jYXRlZ29yeQ==');

@$core.Deprecated('Use listEmojiResponseDescriptor instead')
const ListEmojiResponse$json = {
  '1': 'ListEmojiResponse',
  '2': [
    {
      '1': 'emojis',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emojis'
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

/// Descriptor for `ListEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEmojiResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0RW1vamlSZXNwb25zZRI0CgZlbW9qaXMYASADKAsyHC50b2t1bHkuZW1vamkudjEuRW'
    '1vamlEZXRhaWxSBmVtb2ppcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'SW5mb1IEcGFnZQ==');

@$core.Deprecated('Use addEmojiRequestDescriptor instead')
const AddEmojiRequest$json = {
  '1': 'AddEmojiRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'asset_id', '3': 2, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'category', '3': 3, '4': 1, '5': 9, '10': 'category'},
    {'1': 'aliases', '3': 4, '4': 3, '5': 9, '10': 'aliases'},
    {'1': 'license', '3': 5, '4': 1, '5': 9, '10': 'license'},
    {'1': 'sensitive', '3': 6, '4': 1, '5': 8, '10': 'sensitive'},
    {'1': 'local_only', '3': 7, '4': 1, '5': 8, '10': 'localOnly'},
    {'1': 'author_id', '3': 8, '4': 1, '5': 9, '10': 'authorId'},
  ],
};

/// Descriptor for `AddEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addEmojiRequestDescriptor = $convert.base64Decode(
    'Cg9BZGRFbW9qaVJlcXVlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZRIZCghhc3NldF9pZBgCIAEoCV'
    'IHYXNzZXRJZBIaCghjYXRlZ29yeRgDIAEoCVIIY2F0ZWdvcnkSGAoHYWxpYXNlcxgEIAMoCVIH'
    'YWxpYXNlcxIYCgdsaWNlbnNlGAUgASgJUgdsaWNlbnNlEhwKCXNlbnNpdGl2ZRgGIAEoCFIJc2'
    'Vuc2l0aXZlEh0KCmxvY2FsX29ubHkYByABKAhSCWxvY2FsT25seRIbCglhdXRob3JfaWQYCCAB'
    'KAlSCGF1dGhvcklk');

@$core.Deprecated('Use addEmojiResponseDescriptor instead')
const AddEmojiResponse$json = {
  '1': 'AddEmojiResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `AddEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addEmojiResponseDescriptor = $convert.base64Decode(
    'ChBBZGRFbW9qaVJlc3BvbnNlEjIKBWVtb2ppGAEgASgLMhwudG9rdWx5LmVtb2ppLnYxLkVtb2'
    'ppRGV0YWlsUgVlbW9qaQ==');

@$core.Deprecated('Use updateEmojiRequestDescriptor instead')
const UpdateEmojiRequest$json = {
  '1': 'UpdateEmojiRequest',
  '2': [
    {'1': 'emoji_id', '3': 1, '4': 1, '5': 9, '10': 'emojiId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'asset_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'assetId',
      '17': true
    },
    {
      '1': 'category',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'category',
      '17': true
    },
    {
      '1': 'aliases',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.AliasList',
      '10': 'aliases'
    },
    {
      '1': 'license',
      '3': 6,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'license',
      '17': true
    },
    {
      '1': 'sensitive',
      '3': 7,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'sensitive',
      '17': true
    },
    {
      '1': 'local_only',
      '3': 8,
      '4': 1,
      '5': 8,
      '9': 5,
      '10': 'localOnly',
      '17': true
    },
    {
      '1': 'author_id',
      '3': 9,
      '4': 1,
      '5': 9,
      '9': 6,
      '10': 'authorId',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_asset_id'},
    {'1': '_category'},
    {'1': '_license'},
    {'1': '_sensitive'},
    {'1': '_local_only'},
    {'1': '_author_id'},
  ],
};

/// Descriptor for `UpdateEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateEmojiRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVFbW9qaVJlcXVlc3QSGQoIZW1vamlfaWQYASABKAlSB2Vtb2ppSWQSFwoEbmFtZR'
    'gCIAEoCUgAUgRuYW1liAEBEh4KCGFzc2V0X2lkGAMgASgJSAFSB2Fzc2V0SWSIAQESHwoIY2F0'
    'ZWdvcnkYBCABKAlIAlIIY2F0ZWdvcnmIAQESNAoHYWxpYXNlcxgFIAEoCzIaLnRva3VseS5lbW'
    '9qaS52MS5BbGlhc0xpc3RSB2FsaWFzZXMSHQoHbGljZW5zZRgGIAEoCUgDUgdsaWNlbnNliAEB'
    'EiEKCXNlbnNpdGl2ZRgHIAEoCEgEUglzZW5zaXRpdmWIAQESIgoKbG9jYWxfb25seRgIIAEoCE'
    'gFUglsb2NhbE9ubHmIAQESIAoJYXV0aG9yX2lkGAkgASgJSAZSCGF1dGhvcklkiAEBQgcKBV9u'
    'YW1lQgsKCV9hc3NldF9pZEILCglfY2F0ZWdvcnlCCgoIX2xpY2Vuc2VCDAoKX3NlbnNpdGl2ZU'
    'INCgtfbG9jYWxfb25seUIMCgpfYXV0aG9yX2lk');

@$core.Deprecated('Use updateEmojiResponseDescriptor instead')
const UpdateEmojiResponse$json = {
  '1': 'UpdateEmojiResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `UpdateEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateEmojiResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVFbW9qaVJlc3BvbnNlEjIKBWVtb2ppGAEgASgLMhwudG9rdWx5LmVtb2ppLnYxLk'
    'Vtb2ppRGV0YWlsUgVlbW9qaQ==');

@$core.Deprecated('Use disableEmojiRequestDescriptor instead')
const DisableEmojiRequest$json = {
  '1': 'DisableEmojiRequest',
  '2': [
    {'1': 'emoji_id', '3': 1, '4': 1, '5': 9, '10': 'emojiId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `DisableEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List disableEmojiRequestDescriptor = $convert.base64Decode(
    'ChNEaXNhYmxlRW1vamlSZXF1ZXN0EhkKCGVtb2ppX2lkGAEgASgJUgdlbW9qaUlkEhYKBnJlYX'
    'NvbhgCIAEoCVIGcmVhc29u');

@$core.Deprecated('Use disableEmojiResponseDescriptor instead')
const DisableEmojiResponse$json = {
  '1': 'DisableEmojiResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `DisableEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List disableEmojiResponseDescriptor = $convert.base64Decode(
    'ChREaXNhYmxlRW1vamlSZXNwb25zZRIyCgVlbW9qaRgBIAEoCzIcLnRva3VseS5lbW9qaS52MS'
    '5FbW9qaURldGFpbFIFZW1vamk=');

@$core.Deprecated('Use enableEmojiRequestDescriptor instead')
const EnableEmojiRequest$json = {
  '1': 'EnableEmojiRequest',
  '2': [
    {'1': 'emoji_id', '3': 1, '4': 1, '5': 9, '10': 'emojiId'},
  ],
};

/// Descriptor for `EnableEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List enableEmojiRequestDescriptor =
    $convert.base64Decode(
        'ChJFbmFibGVFbW9qaVJlcXVlc3QSGQoIZW1vamlfaWQYASABKAlSB2Vtb2ppSWQ=');

@$core.Deprecated('Use enableEmojiResponseDescriptor instead')
const EnableEmojiResponse$json = {
  '1': 'EnableEmojiResponse',
  '2': [
    {
      '1': 'emoji',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '10': 'emoji'
    },
  ],
};

/// Descriptor for `EnableEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List enableEmojiResponseDescriptor = $convert.base64Decode(
    'ChNFbmFibGVFbW9qaVJlc3BvbnNlEjIKBWVtb2ppGAEgASgLMhwudG9rdWx5LmVtb2ppLnYxLk'
    'Vtb2ppRGV0YWlsUgVlbW9qaQ==');

@$core.Deprecated('Use deleteEmojiRequestDescriptor instead')
const DeleteEmojiRequest$json = {
  '1': 'DeleteEmojiRequest',
  '2': [
    {'1': 'emoji_id', '3': 1, '4': 1, '5': 9, '10': 'emojiId'},
  ],
};

/// Descriptor for `DeleteEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteEmojiRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVFbW9qaVJlcXVlc3QSGQoIZW1vamlfaWQYASABKAlSB2Vtb2ppSWQ=');

@$core.Deprecated('Use deleteEmojiResponseDescriptor instead')
const DeleteEmojiResponse$json = {
  '1': 'DeleteEmojiResponse',
};

/// Descriptor for `DeleteEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteEmojiResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVFbW9qaVJlc3BvbnNl');

@$core.Deprecated('Use bulkUpdateEmojiRequestDescriptor instead')
const BulkUpdateEmojiRequest$json = {
  '1': 'BulkUpdateEmojiRequest',
  '2': [
    {'1': 'emoji_ids', '3': 1, '4': 3, '5': 9, '10': 'emojiIds'},
    {'1': 'set_category', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'setCategory'},
    {
      '1': 'add_aliases',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.AliasList',
      '9': 0,
      '10': 'addAliases'
    },
    {
      '1': 'remove_aliases',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.AliasList',
      '9': 0,
      '10': 'removeAliases'
    },
    {
      '1': 'set_aliases',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.AliasList',
      '9': 0,
      '10': 'setAliases'
    },
    {'1': 'set_license', '3': 6, '4': 1, '5': 9, '9': 0, '10': 'setLicense'},
    {
      '1': 'set_sensitive',
      '3': 7,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'setSensitive'
    },
    {
      '1': 'set_local_only',
      '3': 8,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'setLocalOnly'
    },
  ],
  '8': [
    {'1': 'change'},
  ],
};

/// Descriptor for `BulkUpdateEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List bulkUpdateEmojiRequestDescriptor = $convert.base64Decode(
    'ChZCdWxrVXBkYXRlRW1vamlSZXF1ZXN0EhsKCWVtb2ppX2lkcxgBIAMoCVIIZW1vamlJZHMSIw'
    'oMc2V0X2NhdGVnb3J5GAIgASgJSABSC3NldENhdGVnb3J5Ej0KC2FkZF9hbGlhc2VzGAMgASgL'
    'MhoudG9rdWx5LmVtb2ppLnYxLkFsaWFzTGlzdEgAUgphZGRBbGlhc2VzEkMKDnJlbW92ZV9hbG'
    'lhc2VzGAQgASgLMhoudG9rdWx5LmVtb2ppLnYxLkFsaWFzTGlzdEgAUg1yZW1vdmVBbGlhc2Vz'
    'Ej0KC3NldF9hbGlhc2VzGAUgASgLMhoudG9rdWx5LmVtb2ppLnYxLkFsaWFzTGlzdEgAUgpzZX'
    'RBbGlhc2VzEiEKC3NldF9saWNlbnNlGAYgASgJSABSCnNldExpY2Vuc2USJQoNc2V0X3NlbnNp'
    'dGl2ZRgHIAEoCEgAUgxzZXRTZW5zaXRpdmUSJgoOc2V0X2xvY2FsX29ubHkYCCABKAhIAFIMc2'
    'V0TG9jYWxPbmx5QggKBmNoYW5nZQ==');

@$core.Deprecated('Use bulkUpdateEmojiResponseDescriptor instead')
const BulkUpdateEmojiResponse$json = {
  '1': 'BulkUpdateEmojiResponse',
  '2': [
    {'1': 'updated_count', '3': 1, '4': 1, '5': 5, '10': 'updatedCount'},
  ],
};

/// Descriptor for `BulkUpdateEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List bulkUpdateEmojiResponseDescriptor =
    $convert.base64Decode(
        'ChdCdWxrVXBkYXRlRW1vamlSZXNwb25zZRIjCg11cGRhdGVkX2NvdW50GAEgASgFUgx1cGRhdG'
        'VkQ291bnQ=');

@$core.Deprecated('Use bulkDeleteEmojiRequestDescriptor instead')
const BulkDeleteEmojiRequest$json = {
  '1': 'BulkDeleteEmojiRequest',
  '2': [
    {'1': 'emoji_ids', '3': 1, '4': 3, '5': 9, '10': 'emojiIds'},
  ],
};

/// Descriptor for `BulkDeleteEmojiRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List bulkDeleteEmojiRequestDescriptor =
    $convert.base64Decode(
        'ChZCdWxrRGVsZXRlRW1vamlSZXF1ZXN0EhsKCWVtb2ppX2lkcxgBIAMoCVIIZW1vamlJZHM=');

@$core.Deprecated('Use bulkDeleteEmojiResponseDescriptor instead')
const BulkDeleteEmojiResponse$json = {
  '1': 'BulkDeleteEmojiResponse',
  '2': [
    {'1': 'deleted_count', '3': 1, '4': 1, '5': 5, '10': 'deletedCount'},
  ],
};

/// Descriptor for `BulkDeleteEmojiResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List bulkDeleteEmojiResponseDescriptor =
    $convert.base64Decode(
        'ChdCdWxrRGVsZXRlRW1vamlSZXNwb25zZRIjCg1kZWxldGVkX2NvdW50GAEgASgFUgxkZWxldG'
        'VkQ291bnQ=');

@$core.Deprecated('Use setSubmitterTrustedRequestDescriptor instead')
const SetSubmitterTrustedRequest$json = {
  '1': 'SetSubmitterTrustedRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'trusted', '3': 2, '4': 1, '5': 8, '10': 'trusted'},
  ],
};

/// Descriptor for `SetSubmitterTrustedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setSubmitterTrustedRequestDescriptor =
    $convert.base64Decode(
        'ChpTZXRTdWJtaXR0ZXJUcnVzdGVkUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSGA'
        'oHdHJ1c3RlZBgCIAEoCFIHdHJ1c3RlZA==');

@$core.Deprecated('Use setSubmitterTrustedResponseDescriptor instead')
const SetSubmitterTrustedResponse$json = {
  '1': 'SetSubmitterTrustedResponse',
};

/// Descriptor for `SetSubmitterTrustedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setSubmitterTrustedResponseDescriptor =
    $convert.base64Decode('ChtTZXRTdWJtaXR0ZXJUcnVzdGVkUmVzcG9uc2U=');

@$core.Deprecated('Use trustedSubmitterDescriptor instead')
const TrustedSubmitter$json = {
  '1': 'TrustedSubmitter',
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
      '1': 'trusted_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'trustedAt'
    },
    {
      '1': 'trusted_by',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'trustedBy'
    },
    {'1': 'approved_count', '3': 4, '4': 1, '5': 5, '10': 'approvedCount'},
  ],
};

/// Descriptor for `TrustedSubmitter`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List trustedSubmitterDescriptor = $convert.base64Decode(
    'ChBUcnVzdGVkU3VibWl0dGVyEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZX'
    'JTdW1tYXJ5UgR1c2VyEjkKCnRydXN0ZWRfYXQYAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGlt'
    'ZXN0YW1wUgl0cnVzdGVkQXQSPAoKdHJ1c3RlZF9ieRgDIAEoCzIdLnRva3VseS5jb21tb24udj'
    'EuVXNlclN1bW1hcnlSCXRydXN0ZWRCeRIlCg5hcHByb3ZlZF9jb3VudBgEIAEoBVINYXBwcm92'
    'ZWRDb3VudA==');

@$core.Deprecated('Use listTrustedSubmittersRequestDescriptor instead')
const ListTrustedSubmittersRequest$json = {
  '1': 'ListTrustedSubmittersRequest',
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

/// Descriptor for `ListTrustedSubmittersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrustedSubmittersRequestDescriptor =
    $convert.base64Decode(
        'ChxMaXN0VHJ1c3RlZFN1Ym1pdHRlcnNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY2'
        '9tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listTrustedSubmittersResponseDescriptor instead')
const ListTrustedSubmittersResponse$json = {
  '1': 'ListTrustedSubmittersResponse',
  '2': [
    {
      '1': 'submitters',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.TrustedSubmitter',
      '10': 'submitters'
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

/// Descriptor for `ListTrustedSubmittersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrustedSubmittersResponseDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0VHJ1c3RlZFN1Ym1pdHRlcnNSZXNwb25zZRJBCgpzdWJtaXR0ZXJzGAEgAygLMiEudG'
        '9rdWx5LmVtb2ppLnYxLlRydXN0ZWRTdWJtaXR0ZXJSCnN1Ym1pdHRlcnMSLgoEcGFnZRgCIAEo'
        'CzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use createCategoryRequestDescriptor instead')
const CreateCategoryRequest$json = {
  '1': 'CreateCategoryRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
  ],
};

/// Descriptor for `CreateCategoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCategoryRequestDescriptor =
    $convert.base64Decode(
        'ChVDcmVhdGVDYXRlZ29yeVJlcXVlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZQ==');

@$core.Deprecated('Use createCategoryResponseDescriptor instead')
const CreateCategoryResponse$json = {
  '1': 'CreateCategoryResponse',
  '2': [
    {
      '1': 'categories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.Category',
      '10': 'categories'
    },
  ],
};

/// Descriptor for `CreateCategoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCategoryResponseDescriptor =
    $convert.base64Decode(
        'ChZDcmVhdGVDYXRlZ29yeVJlc3BvbnNlEjkKCmNhdGVnb3JpZXMYASADKAsyGS50b2t1bHkuZW'
        '1vamkudjEuQ2F0ZWdvcnlSCmNhdGVnb3JpZXM=');

@$core.Deprecated('Use renameCategoryRequestDescriptor instead')
const RenameCategoryRequest$json = {
  '1': 'RenameCategoryRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'new_name', '3': 2, '4': 1, '5': 9, '10': 'newName'},
  ],
};

/// Descriptor for `RenameCategoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List renameCategoryRequestDescriptor = $convert.base64Decode(
    'ChVSZW5hbWVDYXRlZ29yeVJlcXVlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZRIZCghuZXdfbmFtZR'
    'gCIAEoCVIHbmV3TmFtZQ==');

@$core.Deprecated('Use renameCategoryResponseDescriptor instead')
const RenameCategoryResponse$json = {
  '1': 'RenameCategoryResponse',
  '2': [
    {
      '1': 'categories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.Category',
      '10': 'categories'
    },
  ],
};

/// Descriptor for `RenameCategoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List renameCategoryResponseDescriptor =
    $convert.base64Decode(
        'ChZSZW5hbWVDYXRlZ29yeVJlc3BvbnNlEjkKCmNhdGVnb3JpZXMYASADKAsyGS50b2t1bHkuZW'
        '1vamkudjEuQ2F0ZWdvcnlSCmNhdGVnb3JpZXM=');

@$core.Deprecated('Use reorderCategoriesRequestDescriptor instead')
const ReorderCategoriesRequest$json = {
  '1': 'ReorderCategoriesRequest',
  '2': [
    {'1': 'names', '3': 1, '4': 3, '5': 9, '10': 'names'},
  ],
};

/// Descriptor for `ReorderCategoriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderCategoriesRequestDescriptor =
    $convert.base64Decode(
        'ChhSZW9yZGVyQ2F0ZWdvcmllc1JlcXVlc3QSFAoFbmFtZXMYASADKAlSBW5hbWVz');

@$core.Deprecated('Use reorderCategoriesResponseDescriptor instead')
const ReorderCategoriesResponse$json = {
  '1': 'ReorderCategoriesResponse',
  '2': [
    {
      '1': 'categories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.Category',
      '10': 'categories'
    },
  ],
};

/// Descriptor for `ReorderCategoriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderCategoriesResponseDescriptor =
    $convert.base64Decode(
        'ChlSZW9yZGVyQ2F0ZWdvcmllc1Jlc3BvbnNlEjkKCmNhdGVnb3JpZXMYASADKAsyGS50b2t1bH'
        'kuZW1vamkudjEuQ2F0ZWdvcnlSCmNhdGVnb3JpZXM=');

@$core.Deprecated('Use deleteCategoryRequestDescriptor instead')
const DeleteCategoryRequest$json = {
  '1': 'DeleteCategoryRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'move_to', '3': 2, '4': 1, '5': 9, '10': 'moveTo'},
  ],
};

/// Descriptor for `DeleteCategoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCategoryRequestDescriptor = $convert.base64Decode(
    'ChVEZWxldGVDYXRlZ29yeVJlcXVlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZRIXCgdtb3ZlX3RvGA'
    'IgASgJUgZtb3ZlVG8=');

@$core.Deprecated('Use deleteCategoryResponseDescriptor instead')
const DeleteCategoryResponse$json = {
  '1': 'DeleteCategoryResponse',
  '2': [
    {
      '1': 'categories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.Category',
      '10': 'categories'
    },
  ],
};

/// Descriptor for `DeleteCategoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCategoryResponseDescriptor =
    $convert.base64Decode(
        'ChZEZWxldGVDYXRlZ29yeVJlc3BvbnNlEjkKCmNhdGVnb3JpZXMYASADKAsyGS50b2t1bHkuZW'
        '1vamkudjEuQ2F0ZWdvcnlSCmNhdGVnb3JpZXM=');

@$core.Deprecated('Use importEntryDescriptor instead')
const ImportEntry$json = {
  '1': 'ImportEntry',
  '2': [
    {'1': 'source_name', '3': 1, '4': 1, '5': 9, '10': 'sourceName'},
    {'1': 'file_name', '3': 2, '4': 1, '5': 9, '10': 'fileName'},
    {
      '1': 'status',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.emoji.v1.ImportEntryStatus',
      '10': 'status'
    },
    {'1': 'name', '3': 4, '4': 1, '5': 9, '10': 'name'},
    {'1': 'reason', '3': 5, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'emoji_id', '3': 6, '4': 1, '5': 9, '10': 'emojiId'},
  ],
};

/// Descriptor for `ImportEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List importEntryDescriptor = $convert.base64Decode(
    'CgtJbXBvcnRFbnRyeRIfCgtzb3VyY2VfbmFtZRgBIAEoCVIKc291cmNlTmFtZRIbCglmaWxlX2'
    '5hbWUYAiABKAlSCGZpbGVOYW1lEjoKBnN0YXR1cxgDIAEoDjIiLnRva3VseS5lbW9qaS52MS5J'
    'bXBvcnRFbnRyeVN0YXR1c1IGc3RhdHVzEhIKBG5hbWUYBCABKAlSBG5hbWUSFgoGcmVhc29uGA'
    'UgASgJUgZyZWFzb24SGQoIZW1vamlfaWQYBiABKAlSB2Vtb2ppSWQ=');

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
      '6': '.tokuly.emoji.v1.ImportStatus',
      '10': 'status'
    },
    {
      '1': 'on_conflict',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.emoji.v1.ImportConflictPolicy',
      '10': 'onConflict'
    },
    {'1': 'category', '3': 4, '4': 1, '5': 9, '10': 'category'},
    {'1': 'source_host', '3': 5, '4': 1, '5': 9, '10': 'sourceHost'},
    {'1': 'total_count', '3': 6, '4': 1, '5': 5, '10': 'totalCount'},
    {'1': 'imported_count', '3': 7, '4': 1, '5': 5, '10': 'importedCount'},
    {'1': 'skipped_count', '3': 8, '4': 1, '5': 5, '10': 'skippedCount'},
    {'1': 'failed_count', '3': 9, '4': 1, '5': 5, '10': 'failedCount'},
    {'1': 'error', '3': 10, '4': 1, '5': 9, '10': 'error'},
    {
      '1': 'requested_by',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'requestedBy'
    },
    {
      '1': 'created_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'completed_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'completedAt'
    },
  ],
};

/// Descriptor for `Import`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List importDescriptor = $convert.base64Decode(
    'CgZJbXBvcnQSDgoCaWQYASABKAlSAmlkEjUKBnN0YXR1cxgCIAEoDjIdLnRva3VseS5lbW9qaS'
    '52MS5JbXBvcnRTdGF0dXNSBnN0YXR1cxJGCgtvbl9jb25mbGljdBgDIAEoDjIlLnRva3VseS5l'
    'bW9qaS52MS5JbXBvcnRDb25mbGljdFBvbGljeVIKb25Db25mbGljdBIaCghjYXRlZ29yeRgEIA'
    'EoCVIIY2F0ZWdvcnkSHwoLc291cmNlX2hvc3QYBSABKAlSCnNvdXJjZUhvc3QSHwoLdG90YWxf'
    'Y291bnQYBiABKAVSCnRvdGFsQ291bnQSJQoOaW1wb3J0ZWRfY291bnQYByABKAVSDWltcG9ydG'
    'VkQ291bnQSIwoNc2tpcHBlZF9jb3VudBgIIAEoBVIMc2tpcHBlZENvdW50EiEKDGZhaWxlZF9j'
    'b3VudBgJIAEoBVILZmFpbGVkQ291bnQSFAoFZXJyb3IYCiABKAlSBWVycm9yEkAKDHJlcXVlc3'
    'RlZF9ieRgLIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSC3JlcXVlc3RlZEJ5'
    'EjkKCmNyZWF0ZWRfYXQYDCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdG'
    'VkQXQSPQoMY29tcGxldGVkX2F0GA0gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIL'
    'Y29tcGxldGVkQXQ=');

@$core.Deprecated('Use startImportRequestDescriptor instead')
const StartImportRequest$json = {
  '1': 'StartImportRequest',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {
      '1': 'on_conflict',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.emoji.v1.ImportConflictPolicy',
      '10': 'onConflict'
    },
    {'1': 'category', '3': 3, '4': 1, '5': 9, '10': 'category'},
  ],
};

/// Descriptor for `StartImportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startImportRequestDescriptor = $convert.base64Decode(
    'ChJTdGFydEltcG9ydFJlcXVlc3QSGQoIYXNzZXRfaWQYASABKAlSB2Fzc2V0SWQSRgoLb25fY2'
    '9uZmxpY3QYAiABKA4yJS50b2t1bHkuZW1vamkudjEuSW1wb3J0Q29uZmxpY3RQb2xpY3lSCm9u'
    'Q29uZmxpY3QSGgoIY2F0ZWdvcnkYAyABKAlSCGNhdGVnb3J5');

@$core.Deprecated('Use startImportResponseDescriptor instead')
const StartImportResponse$json = {
  '1': 'StartImportResponse',
  '2': [
    {
      '1': 'import',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.Import',
      '10': 'import'
    },
  ],
};

/// Descriptor for `StartImportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startImportResponseDescriptor = $convert.base64Decode(
    'ChNTdGFydEltcG9ydFJlc3BvbnNlEi8KBmltcG9ydBgBIAEoCzIXLnRva3VseS5lbW9qaS52MS'
    '5JbXBvcnRSBmltcG9ydA==');

@$core.Deprecated('Use getImportRequestDescriptor instead')
const GetImportRequest$json = {
  '1': 'GetImportRequest',
  '2': [
    {'1': 'import_id', '3': 1, '4': 1, '5': 9, '10': 'importId'},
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

/// Descriptor for `GetImportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getImportRequestDescriptor = $convert.base64Decode(
    'ChBHZXRJbXBvcnRSZXF1ZXN0EhsKCWltcG9ydF9pZBgBIAEoCVIIaW1wb3J0SWQSMQoEcGFnZR'
    'gCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use getImportResponseDescriptor instead')
const GetImportResponse$json = {
  '1': 'GetImportResponse',
  '2': [
    {
      '1': 'import',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.Import',
      '10': 'import'
    },
    {
      '1': 'entries',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.ImportEntry',
      '10': 'entries'
    },
    {
      '1': 'page',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `GetImportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getImportResponseDescriptor = $convert.base64Decode(
    'ChFHZXRJbXBvcnRSZXNwb25zZRIvCgZpbXBvcnQYASABKAsyFy50b2t1bHkuZW1vamkudjEuSW'
    '1wb3J0UgZpbXBvcnQSNgoHZW50cmllcxgCIAMoCzIcLnRva3VseS5lbW9qaS52MS5JbXBvcnRF'
    'bnRyeVIHZW50cmllcxIuCgRwYWdlGAMgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1'
    'IEcGFnZQ==');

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
      '6': '.tokuly.emoji.v1.Import',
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
    'ChNMaXN0SW1wb3J0c1Jlc3BvbnNlEjEKB2ltcG9ydHMYASADKAsyFy50b2t1bHkuZW1vamkudj'
    'EuSW1wb3J0UgdpbXBvcnRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJ'
    'bmZvUgRwYWdl');

@$core.Deprecated('Use exportDescriptor instead')
const Export$json = {
  '1': 'Export',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.emoji.v1.ExportStatus',
      '10': 'status'
    },
    {'1': 'by_category', '3': 3, '4': 1, '5': 8, '10': 'byCategory'},
    {'1': 'category', '3': 4, '4': 1, '5': 9, '10': 'category'},
    {'1': 'emoji_count', '3': 5, '4': 1, '5': 5, '10': 'emojiCount'},
    {'1': 'size_bytes', '3': 6, '4': 1, '5': 3, '10': 'sizeBytes'},
    {'1': 'download_url', '3': 7, '4': 1, '5': 9, '10': 'downloadUrl'},
    {'1': 'error', '3': 8, '4': 1, '5': 9, '10': 'error'},
    {
      '1': 'requested_by',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'requestedBy'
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
      '1': 'completed_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'completedAt'
    },
    {
      '1': 'expires_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `Export`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List exportDescriptor = $convert.base64Decode(
    'CgZFeHBvcnQSDgoCaWQYASABKAlSAmlkEjUKBnN0YXR1cxgCIAEoDjIdLnRva3VseS5lbW9qaS'
    '52MS5FeHBvcnRTdGF0dXNSBnN0YXR1cxIfCgtieV9jYXRlZ29yeRgDIAEoCFIKYnlDYXRlZ29y'
    'eRIaCghjYXRlZ29yeRgEIAEoCVIIY2F0ZWdvcnkSHwoLZW1vamlfY291bnQYBSABKAVSCmVtb2'
    'ppQ291bnQSHQoKc2l6ZV9ieXRlcxgGIAEoA1IJc2l6ZUJ5dGVzEiEKDGRvd25sb2FkX3VybBgH'
    'IAEoCVILZG93bmxvYWRVcmwSFAoFZXJyb3IYCCABKAlSBWVycm9yEkAKDHJlcXVlc3RlZF9ieR'
    'gJIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSC3JlcXVlc3RlZEJ5EjkKCmNy'
    'ZWF0ZWRfYXQYCiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSPQ'
    'oMY29tcGxldGVkX2F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILY29tcGxl'
    'dGVkQXQSOQoKZXhwaXJlc19hdBgMIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCW'
    'V4cGlyZXNBdA==');

@$core.Deprecated('Use startExportRequestDescriptor instead')
const StartExportRequest$json = {
  '1': 'StartExportRequest',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'category',
      '17': true
    },
  ],
  '8': [
    {'1': '_category'},
  ],
};

/// Descriptor for `StartExportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startExportRequestDescriptor = $convert.base64Decode(
    'ChJTdGFydEV4cG9ydFJlcXVlc3QSHwoIY2F0ZWdvcnkYASABKAlIAFIIY2F0ZWdvcnmIAQFCCw'
    'oJX2NhdGVnb3J5');

@$core.Deprecated('Use startExportResponseDescriptor instead')
const StartExportResponse$json = {
  '1': 'StartExportResponse',
  '2': [
    {
      '1': 'export',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.Export',
      '10': 'export'
    },
  ],
};

/// Descriptor for `StartExportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startExportResponseDescriptor = $convert.base64Decode(
    'ChNTdGFydEV4cG9ydFJlc3BvbnNlEi8KBmV4cG9ydBgBIAEoCzIXLnRva3VseS5lbW9qaS52MS'
    '5FeHBvcnRSBmV4cG9ydA==');

@$core.Deprecated('Use getExportRequestDescriptor instead')
const GetExportRequest$json = {
  '1': 'GetExportRequest',
  '2': [
    {'1': 'export_id', '3': 1, '4': 1, '5': 9, '10': 'exportId'},
  ],
};

/// Descriptor for `GetExportRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getExportRequestDescriptor = $convert.base64Decode(
    'ChBHZXRFeHBvcnRSZXF1ZXN0EhsKCWV4cG9ydF9pZBgBIAEoCVIIZXhwb3J0SWQ=');

@$core.Deprecated('Use getExportResponseDescriptor instead')
const GetExportResponse$json = {
  '1': 'GetExportResponse',
  '2': [
    {
      '1': 'export',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.Export',
      '10': 'export'
    },
  ],
};

/// Descriptor for `GetExportResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getExportResponseDescriptor = $convert.base64Decode(
    'ChFHZXRFeHBvcnRSZXNwb25zZRIvCgZleHBvcnQYASABKAsyFy50b2t1bHkuZW1vamkudjEuRX'
    'hwb3J0UgZleHBvcnQ=');

@$core.Deprecated('Use listExportsRequestDescriptor instead')
const ListExportsRequest$json = {
  '1': 'ListExportsRequest',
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

/// Descriptor for `ListExportsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listExportsRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0RXhwb3J0c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb24udjEuUG'
    'FnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listExportsResponseDescriptor instead')
const ListExportsResponse$json = {
  '1': 'ListExportsResponse',
  '2': [
    {
      '1': 'exports',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.emoji.v1.Export',
      '10': 'exports'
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

/// Descriptor for `ListExportsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listExportsResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0RXhwb3J0c1Jlc3BvbnNlEjEKB2V4cG9ydHMYASADKAsyFy50b2t1bHkuZW1vamkudj'
    'EuRXhwb3J0UgdleHBvcnRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJ'
    'bmZvUgRwYWdl');

@$core.Deprecated('Use catalogChangedDescriptor instead')
const CatalogChanged$json = {
  '1': 'CatalogChanged',
  '2': [
    {'1': 'version', '3': 1, '4': 1, '5': 3, '10': 'version'},
  ],
};

/// Descriptor for `CatalogChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List catalogChangedDescriptor = $convert
    .base64Decode('Cg5DYXRhbG9nQ2hhbmdlZBIYCgd2ZXJzaW9uGAEgASgDUgd2ZXJzaW9u');

@$core.Deprecated('Use emojiEventDescriptor instead')
const EmojiEvent$json = {
  '1': 'EmojiEvent',
  '2': [
    {
      '1': 'catalog_changed',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.CatalogChanged',
      '9': 0,
      '10': 'catalogChanged'
    },
    {
      '1': 'submission_updated',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.EmojiDetail',
      '9': 0,
      '10': 'submissionUpdated'
    },
    {
      '1': 'import_updated',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.Import',
      '9': 0,
      '10': 'importUpdated'
    },
    {
      '1': 'export_updated',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.emoji.v1.Export',
      '9': 0,
      '10': 'exportUpdated'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `EmojiEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List emojiEventDescriptor = $convert.base64Decode(
    'CgpFbW9qaUV2ZW50EkoKD2NhdGFsb2dfY2hhbmdlZBgBIAEoCzIfLnRva3VseS5lbW9qaS52MS'
    '5DYXRhbG9nQ2hhbmdlZEgAUg5jYXRhbG9nQ2hhbmdlZBJNChJzdWJtaXNzaW9uX3VwZGF0ZWQY'
    'AiABKAsyHC50b2t1bHkuZW1vamkudjEuRW1vamlEZXRhaWxIAFIRc3VibWlzc2lvblVwZGF0ZW'
    'QSQAoOaW1wb3J0X3VwZGF0ZWQYAyABKAsyFy50b2t1bHkuZW1vamkudjEuSW1wb3J0SABSDWlt'
    'cG9ydFVwZGF0ZWQSQAoOZXhwb3J0X3VwZGF0ZWQYBCABKAsyFy50b2t1bHkuZW1vamkudjEuRX'
    'hwb3J0SABSDWV4cG9ydFVwZGF0ZWRCBwoFZXZlbnQ=');

const $core.Map<$core.String, $core.dynamic> EmojiServiceBase$json = {
  '1': 'EmojiService',
  '2': [
    {
      '1': 'GetCatalog',
      '2': '.tokuly.emoji.v1.GetCatalogRequest',
      '3': '.tokuly.emoji.v1.GetCatalogResponse'
    },
    {
      '1': 'GetCatalogChanges',
      '2': '.tokuly.emoji.v1.GetCatalogChangesRequest',
      '3': '.tokuly.emoji.v1.GetCatalogChangesResponse'
    },
    {
      '1': 'SearchEmoji',
      '2': '.tokuly.emoji.v1.SearchEmojiRequest',
      '3': '.tokuly.emoji.v1.SearchEmojiResponse'
    },
    {
      '1': 'ListPopularEmoji',
      '2': '.tokuly.emoji.v1.ListPopularEmojiRequest',
      '3': '.tokuly.emoji.v1.ListPopularEmojiResponse'
    },
    {
      '1': 'ListNewestEmoji',
      '2': '.tokuly.emoji.v1.ListNewestEmojiRequest',
      '3': '.tokuly.emoji.v1.ListNewestEmojiResponse'
    },
    {
      '1': 'GetEmoji',
      '2': '.tokuly.emoji.v1.GetEmojiRequest',
      '3': '.tokuly.emoji.v1.GetEmojiResponse'
    },
    {
      '1': 'ListCategories',
      '2': '.tokuly.emoji.v1.ListCategoriesRequest',
      '3': '.tokuly.emoji.v1.ListCategoriesResponse'
    },
    {
      '1': 'ListAuthorEmoji',
      '2': '.tokuly.emoji.v1.ListAuthorEmojiRequest',
      '3': '.tokuly.emoji.v1.ListAuthorEmojiResponse'
    },
    {
      '1': 'GetDeck',
      '2': '.tokuly.emoji.v1.GetDeckRequest',
      '3': '.tokuly.emoji.v1.GetDeckResponse'
    },
    {
      '1': 'SetDeck',
      '2': '.tokuly.emoji.v1.SetDeckRequest',
      '3': '.tokuly.emoji.v1.SetDeckResponse'
    },
    {
      '1': 'ResetDeck',
      '2': '.tokuly.emoji.v1.ResetDeckRequest',
      '3': '.tokuly.emoji.v1.ResetDeckResponse'
    },
    {
      '1': 'RecordUse',
      '2': '.tokuly.emoji.v1.RecordUseRequest',
      '3': '.tokuly.emoji.v1.RecordUseResponse'
    },
    {
      '1': 'ListRecentEmoji',
      '2': '.tokuly.emoji.v1.ListRecentEmojiRequest',
      '3': '.tokuly.emoji.v1.ListRecentEmojiResponse'
    },
    {
      '1': 'ClearRecentEmoji',
      '2': '.tokuly.emoji.v1.ClearRecentEmojiRequest',
      '3': '.tokuly.emoji.v1.ClearRecentEmojiResponse'
    },
  ],
};

@$core.Deprecated('Use emojiServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    EmojiServiceBase$messageJson = {
  '.tokuly.emoji.v1.GetCatalogRequest': GetCatalogRequest$json,
  '.tokuly.emoji.v1.GetCatalogResponse': GetCatalogResponse$json,
  '.tokuly.emoji.v1.CustomEmoji': CustomEmoji$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.emoji.v1.Category': Category$json,
  '.tokuly.emoji.v1.GetCatalogChangesRequest': GetCatalogChangesRequest$json,
  '.tokuly.emoji.v1.GetCatalogChangesResponse': GetCatalogChangesResponse$json,
  '.tokuly.emoji.v1.SearchEmojiRequest': SearchEmojiRequest$json,
  '.tokuly.emoji.v1.SearchEmojiResponse': SearchEmojiResponse$json,
  '.tokuly.emoji.v1.ListPopularEmojiRequest': ListPopularEmojiRequest$json,
  '.tokuly.emoji.v1.ListPopularEmojiResponse': ListPopularEmojiResponse$json,
  '.tokuly.emoji.v1.ListNewestEmojiRequest': ListNewestEmojiRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.emoji.v1.ListNewestEmojiResponse': ListNewestEmojiResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.emoji.v1.GetEmojiRequest': GetEmojiRequest$json,
  '.tokuly.emoji.v1.GetEmojiResponse': GetEmojiResponse$json,
  '.tokuly.emoji.v1.EmojiDetail': EmojiDetail$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.emoji.v1.ReviewRecord': ReviewRecord$json,
  '.tokuly.emoji.v1.ListCategoriesRequest': ListCategoriesRequest$json,
  '.tokuly.emoji.v1.ListCategoriesResponse': ListCategoriesResponse$json,
  '.tokuly.emoji.v1.ListAuthorEmojiRequest': ListAuthorEmojiRequest$json,
  '.tokuly.emoji.v1.ListAuthorEmojiResponse': ListAuthorEmojiResponse$json,
  '.tokuly.emoji.v1.GetDeckRequest': GetDeckRequest$json,
  '.tokuly.emoji.v1.GetDeckResponse': GetDeckResponse$json,
  '.tokuly.emoji.v1.PickerItem': PickerItem$json,
  '.tokuly.emoji.v1.SetDeckRequest': SetDeckRequest$json,
  '.tokuly.emoji.v1.SetDeckResponse': SetDeckResponse$json,
  '.tokuly.emoji.v1.ResetDeckRequest': ResetDeckRequest$json,
  '.tokuly.emoji.v1.ResetDeckResponse': ResetDeckResponse$json,
  '.tokuly.emoji.v1.RecordUseRequest': RecordUseRequest$json,
  '.tokuly.emoji.v1.RecordUseResponse': RecordUseResponse$json,
  '.tokuly.emoji.v1.ListRecentEmojiRequest': ListRecentEmojiRequest$json,
  '.tokuly.emoji.v1.ListRecentEmojiResponse': ListRecentEmojiResponse$json,
  '.tokuly.emoji.v1.ClearRecentEmojiRequest': ClearRecentEmojiRequest$json,
  '.tokuly.emoji.v1.ClearRecentEmojiResponse': ClearRecentEmojiResponse$json,
};

/// Descriptor for `EmojiService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List emojiServiceDescriptor = $convert.base64Decode(
    'CgxFbW9qaVNlcnZpY2USVQoKR2V0Q2F0YWxvZxIiLnRva3VseS5lbW9qaS52MS5HZXRDYXRhbG'
    '9nUmVxdWVzdBojLnRva3VseS5lbW9qaS52MS5HZXRDYXRhbG9nUmVzcG9uc2USagoRR2V0Q2F0'
    'YWxvZ0NoYW5nZXMSKS50b2t1bHkuZW1vamkudjEuR2V0Q2F0YWxvZ0NoYW5nZXNSZXF1ZXN0Gi'
    'oudG9rdWx5LmVtb2ppLnYxLkdldENhdGFsb2dDaGFuZ2VzUmVzcG9uc2USWAoLU2VhcmNoRW1v'
    'amkSIy50b2t1bHkuZW1vamkudjEuU2VhcmNoRW1vamlSZXF1ZXN0GiQudG9rdWx5LmVtb2ppLn'
    'YxLlNlYXJjaEVtb2ppUmVzcG9uc2USZwoQTGlzdFBvcHVsYXJFbW9qaRIoLnRva3VseS5lbW9q'
    'aS52MS5MaXN0UG9wdWxhckVtb2ppUmVxdWVzdBopLnRva3VseS5lbW9qaS52MS5MaXN0UG9wdW'
    'xhckVtb2ppUmVzcG9uc2USZAoPTGlzdE5ld2VzdEVtb2ppEicudG9rdWx5LmVtb2ppLnYxLkxp'
    'c3ROZXdlc3RFbW9qaVJlcXVlc3QaKC50b2t1bHkuZW1vamkudjEuTGlzdE5ld2VzdEVtb2ppUm'
    'VzcG9uc2USTwoIR2V0RW1vamkSIC50b2t1bHkuZW1vamkudjEuR2V0RW1vamlSZXF1ZXN0GiEu'
    'dG9rdWx5LmVtb2ppLnYxLkdldEVtb2ppUmVzcG9uc2USYQoOTGlzdENhdGVnb3JpZXMSJi50b2'
    't1bHkuZW1vamkudjEuTGlzdENhdGVnb3JpZXNSZXF1ZXN0GicudG9rdWx5LmVtb2ppLnYxLkxp'
    'c3RDYXRlZ29yaWVzUmVzcG9uc2USZAoPTGlzdEF1dGhvckVtb2ppEicudG9rdWx5LmVtb2ppLn'
    'YxLkxpc3RBdXRob3JFbW9qaVJlcXVlc3QaKC50b2t1bHkuZW1vamkudjEuTGlzdEF1dGhvckVt'
    'b2ppUmVzcG9uc2USTAoHR2V0RGVjaxIfLnRva3VseS5lbW9qaS52MS5HZXREZWNrUmVxdWVzdB'
    'ogLnRva3VseS5lbW9qaS52MS5HZXREZWNrUmVzcG9uc2USTAoHU2V0RGVjaxIfLnRva3VseS5l'
    'bW9qaS52MS5TZXREZWNrUmVxdWVzdBogLnRva3VseS5lbW9qaS52MS5TZXREZWNrUmVzcG9uc2'
    'USUgoJUmVzZXREZWNrEiEudG9rdWx5LmVtb2ppLnYxLlJlc2V0RGVja1JlcXVlc3QaIi50b2t1'
    'bHkuZW1vamkudjEuUmVzZXREZWNrUmVzcG9uc2USUgoJUmVjb3JkVXNlEiEudG9rdWx5LmVtb2'
    'ppLnYxLlJlY29yZFVzZVJlcXVlc3QaIi50b2t1bHkuZW1vamkudjEuUmVjb3JkVXNlUmVzcG9u'
    'c2USZAoPTGlzdFJlY2VudEVtb2ppEicudG9rdWx5LmVtb2ppLnYxLkxpc3RSZWNlbnRFbW9qaV'
    'JlcXVlc3QaKC50b2t1bHkuZW1vamkudjEuTGlzdFJlY2VudEVtb2ppUmVzcG9uc2USZwoQQ2xl'
    'YXJSZWNlbnRFbW9qaRIoLnRva3VseS5lbW9qaS52MS5DbGVhclJlY2VudEVtb2ppUmVxdWVzdB'
    'opLnRva3VseS5lbW9qaS52MS5DbGVhclJlY2VudEVtb2ppUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> EmojiSubmissionServiceBase$json = {
  '1': 'EmojiSubmissionService',
  '2': [
    {
      '1': 'GetSubmitterProfile',
      '2': '.tokuly.emoji.v1.GetSubmitterProfileRequest',
      '3': '.tokuly.emoji.v1.GetSubmitterProfileResponse'
    },
    {
      '1': 'CheckName',
      '2': '.tokuly.emoji.v1.CheckNameRequest',
      '3': '.tokuly.emoji.v1.CheckNameResponse'
    },
    {
      '1': 'SubmitEmoji',
      '2': '.tokuly.emoji.v1.SubmitEmojiRequest',
      '3': '.tokuly.emoji.v1.SubmitEmojiResponse'
    },
    {
      '1': 'UpdateSubmission',
      '2': '.tokuly.emoji.v1.UpdateSubmissionRequest',
      '3': '.tokuly.emoji.v1.UpdateSubmissionResponse'
    },
    {
      '1': 'WithdrawSubmission',
      '2': '.tokuly.emoji.v1.WithdrawSubmissionRequest',
      '3': '.tokuly.emoji.v1.WithdrawSubmissionResponse'
    },
    {
      '1': 'ListMySubmissions',
      '2': '.tokuly.emoji.v1.ListMySubmissionsRequest',
      '3': '.tokuly.emoji.v1.ListMySubmissionsResponse'
    },
  ],
};

@$core.Deprecated('Use emojiSubmissionServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    EmojiSubmissionServiceBase$messageJson = {
  '.tokuly.emoji.v1.GetSubmitterProfileRequest':
      GetSubmitterProfileRequest$json,
  '.tokuly.emoji.v1.GetSubmitterProfileResponse':
      GetSubmitterProfileResponse$json,
  '.tokuly.emoji.v1.SubmitterProfile': SubmitterProfile$json,
  '.tokuly.emoji.v1.CheckNameRequest': CheckNameRequest$json,
  '.tokuly.emoji.v1.CheckNameResponse': CheckNameResponse$json,
  '.tokuly.emoji.v1.SubmitEmojiRequest': SubmitEmojiRequest$json,
  '.tokuly.emoji.v1.SubmitEmojiResponse': SubmitEmojiResponse$json,
  '.tokuly.emoji.v1.EmojiDetail': EmojiDetail$json,
  '.tokuly.emoji.v1.CustomEmoji': CustomEmoji$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.emoji.v1.ReviewRecord': ReviewRecord$json,
  '.tokuly.emoji.v1.UpdateSubmissionRequest': UpdateSubmissionRequest$json,
  '.tokuly.emoji.v1.AliasList': AliasList$json,
  '.tokuly.emoji.v1.UpdateSubmissionResponse': UpdateSubmissionResponse$json,
  '.tokuly.emoji.v1.WithdrawSubmissionRequest': WithdrawSubmissionRequest$json,
  '.tokuly.emoji.v1.WithdrawSubmissionResponse':
      WithdrawSubmissionResponse$json,
  '.tokuly.emoji.v1.ListMySubmissionsRequest': ListMySubmissionsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.emoji.v1.ListMySubmissionsResponse': ListMySubmissionsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `EmojiSubmissionService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List emojiSubmissionServiceDescriptor = $convert.base64Decode(
    'ChZFbW9qaVN1Ym1pc3Npb25TZXJ2aWNlEnAKE0dldFN1Ym1pdHRlclByb2ZpbGUSKy50b2t1bH'
    'kuZW1vamkudjEuR2V0U3VibWl0dGVyUHJvZmlsZVJlcXVlc3QaLC50b2t1bHkuZW1vamkudjEu'
    'R2V0U3VibWl0dGVyUHJvZmlsZVJlc3BvbnNlElIKCUNoZWNrTmFtZRIhLnRva3VseS5lbW9qaS'
    '52MS5DaGVja05hbWVSZXF1ZXN0GiIudG9rdWx5LmVtb2ppLnYxLkNoZWNrTmFtZVJlc3BvbnNl'
    'ElgKC1N1Ym1pdEVtb2ppEiMudG9rdWx5LmVtb2ppLnYxLlN1Ym1pdEVtb2ppUmVxdWVzdBokLn'
    'Rva3VseS5lbW9qaS52MS5TdWJtaXRFbW9qaVJlc3BvbnNlEmcKEFVwZGF0ZVN1Ym1pc3Npb24S'
    'KC50b2t1bHkuZW1vamkudjEuVXBkYXRlU3VibWlzc2lvblJlcXVlc3QaKS50b2t1bHkuZW1vam'
    'kudjEuVXBkYXRlU3VibWlzc2lvblJlc3BvbnNlEm0KEldpdGhkcmF3U3VibWlzc2lvbhIqLnRv'
    'a3VseS5lbW9qaS52MS5XaXRoZHJhd1N1Ym1pc3Npb25SZXF1ZXN0GisudG9rdWx5LmVtb2ppLn'
    'YxLldpdGhkcmF3U3VibWlzc2lvblJlc3BvbnNlEmoKEUxpc3RNeVN1Ym1pc3Npb25zEikudG9r'
    'dWx5LmVtb2ppLnYxLkxpc3RNeVN1Ym1pc3Npb25zUmVxdWVzdBoqLnRva3VseS5lbW9qaS52MS'
    '5MaXN0TXlTdWJtaXNzaW9uc1Jlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> EmojiAdminServiceBase$json = {
  '1': 'EmojiAdminService',
  '2': [
    {
      '1': 'ListReviewQueue',
      '2': '.tokuly.emoji.v1.ListReviewQueueRequest',
      '3': '.tokuly.emoji.v1.ListReviewQueueResponse'
    },
    {
      '1': 'ApproveEmoji',
      '2': '.tokuly.emoji.v1.ApproveEmojiRequest',
      '3': '.tokuly.emoji.v1.ApproveEmojiResponse'
    },
    {
      '1': 'RejectEmoji',
      '2': '.tokuly.emoji.v1.RejectEmojiRequest',
      '3': '.tokuly.emoji.v1.RejectEmojiResponse'
    },
    {
      '1': 'ListEmoji',
      '2': '.tokuly.emoji.v1.ListEmojiRequest',
      '3': '.tokuly.emoji.v1.ListEmojiResponse'
    },
    {
      '1': 'AddEmoji',
      '2': '.tokuly.emoji.v1.AddEmojiRequest',
      '3': '.tokuly.emoji.v1.AddEmojiResponse'
    },
    {
      '1': 'UpdateEmoji',
      '2': '.tokuly.emoji.v1.UpdateEmojiRequest',
      '3': '.tokuly.emoji.v1.UpdateEmojiResponse'
    },
    {
      '1': 'DisableEmoji',
      '2': '.tokuly.emoji.v1.DisableEmojiRequest',
      '3': '.tokuly.emoji.v1.DisableEmojiResponse'
    },
    {
      '1': 'EnableEmoji',
      '2': '.tokuly.emoji.v1.EnableEmojiRequest',
      '3': '.tokuly.emoji.v1.EnableEmojiResponse'
    },
    {
      '1': 'DeleteEmoji',
      '2': '.tokuly.emoji.v1.DeleteEmojiRequest',
      '3': '.tokuly.emoji.v1.DeleteEmojiResponse'
    },
    {
      '1': 'BulkUpdateEmoji',
      '2': '.tokuly.emoji.v1.BulkUpdateEmojiRequest',
      '3': '.tokuly.emoji.v1.BulkUpdateEmojiResponse'
    },
    {
      '1': 'BulkDeleteEmoji',
      '2': '.tokuly.emoji.v1.BulkDeleteEmojiRequest',
      '3': '.tokuly.emoji.v1.BulkDeleteEmojiResponse'
    },
    {
      '1': 'SetSubmitterTrusted',
      '2': '.tokuly.emoji.v1.SetSubmitterTrustedRequest',
      '3': '.tokuly.emoji.v1.SetSubmitterTrustedResponse'
    },
    {
      '1': 'ListTrustedSubmitters',
      '2': '.tokuly.emoji.v1.ListTrustedSubmittersRequest',
      '3': '.tokuly.emoji.v1.ListTrustedSubmittersResponse'
    },
    {
      '1': 'CreateCategory',
      '2': '.tokuly.emoji.v1.CreateCategoryRequest',
      '3': '.tokuly.emoji.v1.CreateCategoryResponse'
    },
    {
      '1': 'RenameCategory',
      '2': '.tokuly.emoji.v1.RenameCategoryRequest',
      '3': '.tokuly.emoji.v1.RenameCategoryResponse'
    },
    {
      '1': 'ReorderCategories',
      '2': '.tokuly.emoji.v1.ReorderCategoriesRequest',
      '3': '.tokuly.emoji.v1.ReorderCategoriesResponse'
    },
    {
      '1': 'DeleteCategory',
      '2': '.tokuly.emoji.v1.DeleteCategoryRequest',
      '3': '.tokuly.emoji.v1.DeleteCategoryResponse'
    },
    {
      '1': 'StartImport',
      '2': '.tokuly.emoji.v1.StartImportRequest',
      '3': '.tokuly.emoji.v1.StartImportResponse'
    },
    {
      '1': 'GetImport',
      '2': '.tokuly.emoji.v1.GetImportRequest',
      '3': '.tokuly.emoji.v1.GetImportResponse'
    },
    {
      '1': 'ListImports',
      '2': '.tokuly.emoji.v1.ListImportsRequest',
      '3': '.tokuly.emoji.v1.ListImportsResponse'
    },
    {
      '1': 'StartExport',
      '2': '.tokuly.emoji.v1.StartExportRequest',
      '3': '.tokuly.emoji.v1.StartExportResponse'
    },
    {
      '1': 'GetExport',
      '2': '.tokuly.emoji.v1.GetExportRequest',
      '3': '.tokuly.emoji.v1.GetExportResponse'
    },
    {
      '1': 'ListExports',
      '2': '.tokuly.emoji.v1.ListExportsRequest',
      '3': '.tokuly.emoji.v1.ListExportsResponse'
    },
  ],
};

@$core.Deprecated('Use emojiAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    EmojiAdminServiceBase$messageJson = {
  '.tokuly.emoji.v1.ListReviewQueueRequest': ListReviewQueueRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.emoji.v1.ListReviewQueueResponse': ListReviewQueueResponse$json,
  '.tokuly.emoji.v1.EmojiDetail': EmojiDetail$json,
  '.tokuly.emoji.v1.CustomEmoji': CustomEmoji$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.emoji.v1.ReviewRecord': ReviewRecord$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.emoji.v1.ApproveEmojiRequest': ApproveEmojiRequest$json,
  '.tokuly.emoji.v1.ApproveEmojiResponse': ApproveEmojiResponse$json,
  '.tokuly.emoji.v1.RejectEmojiRequest': RejectEmojiRequest$json,
  '.tokuly.emoji.v1.RejectEmojiResponse': RejectEmojiResponse$json,
  '.tokuly.emoji.v1.ListEmojiRequest': ListEmojiRequest$json,
  '.tokuly.emoji.v1.ListEmojiResponse': ListEmojiResponse$json,
  '.tokuly.emoji.v1.AddEmojiRequest': AddEmojiRequest$json,
  '.tokuly.emoji.v1.AddEmojiResponse': AddEmojiResponse$json,
  '.tokuly.emoji.v1.UpdateEmojiRequest': UpdateEmojiRequest$json,
  '.tokuly.emoji.v1.AliasList': AliasList$json,
  '.tokuly.emoji.v1.UpdateEmojiResponse': UpdateEmojiResponse$json,
  '.tokuly.emoji.v1.DisableEmojiRequest': DisableEmojiRequest$json,
  '.tokuly.emoji.v1.DisableEmojiResponse': DisableEmojiResponse$json,
  '.tokuly.emoji.v1.EnableEmojiRequest': EnableEmojiRequest$json,
  '.tokuly.emoji.v1.EnableEmojiResponse': EnableEmojiResponse$json,
  '.tokuly.emoji.v1.DeleteEmojiRequest': DeleteEmojiRequest$json,
  '.tokuly.emoji.v1.DeleteEmojiResponse': DeleteEmojiResponse$json,
  '.tokuly.emoji.v1.BulkUpdateEmojiRequest': BulkUpdateEmojiRequest$json,
  '.tokuly.emoji.v1.BulkUpdateEmojiResponse': BulkUpdateEmojiResponse$json,
  '.tokuly.emoji.v1.BulkDeleteEmojiRequest': BulkDeleteEmojiRequest$json,
  '.tokuly.emoji.v1.BulkDeleteEmojiResponse': BulkDeleteEmojiResponse$json,
  '.tokuly.emoji.v1.SetSubmitterTrustedRequest':
      SetSubmitterTrustedRequest$json,
  '.tokuly.emoji.v1.SetSubmitterTrustedResponse':
      SetSubmitterTrustedResponse$json,
  '.tokuly.emoji.v1.ListTrustedSubmittersRequest':
      ListTrustedSubmittersRequest$json,
  '.tokuly.emoji.v1.ListTrustedSubmittersResponse':
      ListTrustedSubmittersResponse$json,
  '.tokuly.emoji.v1.TrustedSubmitter': TrustedSubmitter$json,
  '.tokuly.emoji.v1.CreateCategoryRequest': CreateCategoryRequest$json,
  '.tokuly.emoji.v1.CreateCategoryResponse': CreateCategoryResponse$json,
  '.tokuly.emoji.v1.Category': Category$json,
  '.tokuly.emoji.v1.RenameCategoryRequest': RenameCategoryRequest$json,
  '.tokuly.emoji.v1.RenameCategoryResponse': RenameCategoryResponse$json,
  '.tokuly.emoji.v1.ReorderCategoriesRequest': ReorderCategoriesRequest$json,
  '.tokuly.emoji.v1.ReorderCategoriesResponse': ReorderCategoriesResponse$json,
  '.tokuly.emoji.v1.DeleteCategoryRequest': DeleteCategoryRequest$json,
  '.tokuly.emoji.v1.DeleteCategoryResponse': DeleteCategoryResponse$json,
  '.tokuly.emoji.v1.StartImportRequest': StartImportRequest$json,
  '.tokuly.emoji.v1.StartImportResponse': StartImportResponse$json,
  '.tokuly.emoji.v1.Import': Import$json,
  '.tokuly.emoji.v1.GetImportRequest': GetImportRequest$json,
  '.tokuly.emoji.v1.GetImportResponse': GetImportResponse$json,
  '.tokuly.emoji.v1.ImportEntry': ImportEntry$json,
  '.tokuly.emoji.v1.ListImportsRequest': ListImportsRequest$json,
  '.tokuly.emoji.v1.ListImportsResponse': ListImportsResponse$json,
  '.tokuly.emoji.v1.StartExportRequest': StartExportRequest$json,
  '.tokuly.emoji.v1.StartExportResponse': StartExportResponse$json,
  '.tokuly.emoji.v1.Export': Export$json,
  '.tokuly.emoji.v1.GetExportRequest': GetExportRequest$json,
  '.tokuly.emoji.v1.GetExportResponse': GetExportResponse$json,
  '.tokuly.emoji.v1.ListExportsRequest': ListExportsRequest$json,
  '.tokuly.emoji.v1.ListExportsResponse': ListExportsResponse$json,
};

/// Descriptor for `EmojiAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List emojiAdminServiceDescriptor = $convert.base64Decode(
    'ChFFbW9qaUFkbWluU2VydmljZRJkCg9MaXN0UmV2aWV3UXVldWUSJy50b2t1bHkuZW1vamkudj'
    'EuTGlzdFJldmlld1F1ZXVlUmVxdWVzdBooLnRva3VseS5lbW9qaS52MS5MaXN0UmV2aWV3UXVl'
    'dWVSZXNwb25zZRJbCgxBcHByb3ZlRW1vamkSJC50b2t1bHkuZW1vamkudjEuQXBwcm92ZUVtb2'
    'ppUmVxdWVzdBolLnRva3VseS5lbW9qaS52MS5BcHByb3ZlRW1vamlSZXNwb25zZRJYCgtSZWpl'
    'Y3RFbW9qaRIjLnRva3VseS5lbW9qaS52MS5SZWplY3RFbW9qaVJlcXVlc3QaJC50b2t1bHkuZW'
    '1vamkudjEuUmVqZWN0RW1vamlSZXNwb25zZRJSCglMaXN0RW1vamkSIS50b2t1bHkuZW1vamku'
    'djEuTGlzdEVtb2ppUmVxdWVzdBoiLnRva3VseS5lbW9qaS52MS5MaXN0RW1vamlSZXNwb25zZR'
    'JPCghBZGRFbW9qaRIgLnRva3VseS5lbW9qaS52MS5BZGRFbW9qaVJlcXVlc3QaIS50b2t1bHku'
    'ZW1vamkudjEuQWRkRW1vamlSZXNwb25zZRJYCgtVcGRhdGVFbW9qaRIjLnRva3VseS5lbW9qaS'
    '52MS5VcGRhdGVFbW9qaVJlcXVlc3QaJC50b2t1bHkuZW1vamkudjEuVXBkYXRlRW1vamlSZXNw'
    'b25zZRJbCgxEaXNhYmxlRW1vamkSJC50b2t1bHkuZW1vamkudjEuRGlzYWJsZUVtb2ppUmVxdW'
    'VzdBolLnRva3VseS5lbW9qaS52MS5EaXNhYmxlRW1vamlSZXNwb25zZRJYCgtFbmFibGVFbW9q'
    'aRIjLnRva3VseS5lbW9qaS52MS5FbmFibGVFbW9qaVJlcXVlc3QaJC50b2t1bHkuZW1vamkudj'
    'EuRW5hYmxlRW1vamlSZXNwb25zZRJYCgtEZWxldGVFbW9qaRIjLnRva3VseS5lbW9qaS52MS5E'
    'ZWxldGVFbW9qaVJlcXVlc3QaJC50b2t1bHkuZW1vamkudjEuRGVsZXRlRW1vamlSZXNwb25zZR'
    'JkCg9CdWxrVXBkYXRlRW1vamkSJy50b2t1bHkuZW1vamkudjEuQnVsa1VwZGF0ZUVtb2ppUmVx'
    'dWVzdBooLnRva3VseS5lbW9qaS52MS5CdWxrVXBkYXRlRW1vamlSZXNwb25zZRJkCg9CdWxrRG'
    'VsZXRlRW1vamkSJy50b2t1bHkuZW1vamkudjEuQnVsa0RlbGV0ZUVtb2ppUmVxdWVzdBooLnRv'
    'a3VseS5lbW9qaS52MS5CdWxrRGVsZXRlRW1vamlSZXNwb25zZRJwChNTZXRTdWJtaXR0ZXJUcn'
    'VzdGVkEisudG9rdWx5LmVtb2ppLnYxLlNldFN1Ym1pdHRlclRydXN0ZWRSZXF1ZXN0GiwudG9r'
    'dWx5LmVtb2ppLnYxLlNldFN1Ym1pdHRlclRydXN0ZWRSZXNwb25zZRJ2ChVMaXN0VHJ1c3RlZF'
    'N1Ym1pdHRlcnMSLS50b2t1bHkuZW1vamkudjEuTGlzdFRydXN0ZWRTdWJtaXR0ZXJzUmVxdWVz'
    'dBouLnRva3VseS5lbW9qaS52MS5MaXN0VHJ1c3RlZFN1Ym1pdHRlcnNSZXNwb25zZRJhCg5Dcm'
    'VhdGVDYXRlZ29yeRImLnRva3VseS5lbW9qaS52MS5DcmVhdGVDYXRlZ29yeVJlcXVlc3QaJy50'
    'b2t1bHkuZW1vamkudjEuQ3JlYXRlQ2F0ZWdvcnlSZXNwb25zZRJhCg5SZW5hbWVDYXRlZ29yeR'
    'ImLnRva3VseS5lbW9qaS52MS5SZW5hbWVDYXRlZ29yeVJlcXVlc3QaJy50b2t1bHkuZW1vamku'
    'djEuUmVuYW1lQ2F0ZWdvcnlSZXNwb25zZRJqChFSZW9yZGVyQ2F0ZWdvcmllcxIpLnRva3VseS'
    '5lbW9qaS52MS5SZW9yZGVyQ2F0ZWdvcmllc1JlcXVlc3QaKi50b2t1bHkuZW1vamkudjEuUmVv'
    'cmRlckNhdGVnb3JpZXNSZXNwb25zZRJhCg5EZWxldGVDYXRlZ29yeRImLnRva3VseS5lbW9qaS'
    '52MS5EZWxldGVDYXRlZ29yeVJlcXVlc3QaJy50b2t1bHkuZW1vamkudjEuRGVsZXRlQ2F0ZWdv'
    'cnlSZXNwb25zZRJYCgtTdGFydEltcG9ydBIjLnRva3VseS5lbW9qaS52MS5TdGFydEltcG9ydF'
    'JlcXVlc3QaJC50b2t1bHkuZW1vamkudjEuU3RhcnRJbXBvcnRSZXNwb25zZRJSCglHZXRJbXBv'
    'cnQSIS50b2t1bHkuZW1vamkudjEuR2V0SW1wb3J0UmVxdWVzdBoiLnRva3VseS5lbW9qaS52MS'
    '5HZXRJbXBvcnRSZXNwb25zZRJYCgtMaXN0SW1wb3J0cxIjLnRva3VseS5lbW9qaS52MS5MaXN0'
    'SW1wb3J0c1JlcXVlc3QaJC50b2t1bHkuZW1vamkudjEuTGlzdEltcG9ydHNSZXNwb25zZRJYCg'
    'tTdGFydEV4cG9ydBIjLnRva3VseS5lbW9qaS52MS5TdGFydEV4cG9ydFJlcXVlc3QaJC50b2t1'
    'bHkuZW1vamkudjEuU3RhcnRFeHBvcnRSZXNwb25zZRJSCglHZXRFeHBvcnQSIS50b2t1bHkuZW'
    '1vamkudjEuR2V0RXhwb3J0UmVxdWVzdBoiLnRva3VseS5lbW9qaS52MS5HZXRFeHBvcnRSZXNw'
    'b25zZRJYCgtMaXN0RXhwb3J0cxIjLnRva3VseS5lbW9qaS52MS5MaXN0RXhwb3J0c1JlcXVlc3'
    'QaJC50b2t1bHkuZW1vamkudjEuTGlzdEV4cG9ydHNSZXNwb25zZQ==');
