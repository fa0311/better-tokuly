// This is a generated file - do not edit.
//
// Generated from tokuly/ask/v1/ask.proto.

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

@$core.Deprecated('Use askerAudienceDescriptor instead')
const AskerAudience$json = {
  '1': 'AskerAudience',
  '2': [
    {'1': 'ASKER_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'ASKER_AUDIENCE_SIGNED_IN', '2': 1},
    {'1': 'ASKER_AUDIENCE_FRIENDS', '2': 2},
  ],
};

/// Descriptor for `AskerAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List askerAudienceDescriptor = $convert.base64Decode(
    'Cg1Bc2tlckF1ZGllbmNlEh4KGkFTS0VSX0FVRElFTkNFX1VOU1BFQ0lGSUVEEAASHAoYQVNLRV'
    'JfQVVESUVOQ0VfU0lHTkVEX0lOEAESGgoWQVNLRVJfQVVESUVOQ0VfRlJJRU5EUxAC');

@$core.Deprecated('Use questionFolderDescriptor instead')
const QuestionFolder$json = {
  '1': 'QuestionFolder',
  '2': [
    {'1': 'QUESTION_FOLDER_UNSPECIFIED', '2': 0},
    {'1': 'QUESTION_FOLDER_INBOX', '2': 1},
    {'1': 'QUESTION_FOLDER_ANSWERED', '2': 2},
    {'1': 'QUESTION_FOLDER_ARCHIVED', '2': 3},
    {'1': 'QUESTION_FOLDER_FILTERED', '2': 4},
  ],
};

/// Descriptor for `QuestionFolder`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List questionFolderDescriptor = $convert.base64Decode(
    'Cg5RdWVzdGlvbkZvbGRlchIfChtRVUVTVElPTl9GT0xERVJfVU5TUEVDSUZJRUQQABIZChVRVU'
    'VTVElPTl9GT0xERVJfSU5CT1gQARIcChhRVUVTVElPTl9GT0xERVJfQU5TV0VSRUQQAhIcChhR'
    'VUVTVElPTl9GT0xERVJfQVJDSElWRUQQAxIcChhRVUVTVElPTl9GT0xERVJfRklMVEVSRUQQBA'
    '==');

@$core.Deprecated('Use answerAudienceDescriptor instead')
const AnswerAudience$json = {
  '1': 'AnswerAudience',
  '2': [
    {'1': 'ANSWER_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'ANSWER_AUDIENCE_PUBLIC', '2': 1},
    {'1': 'ANSWER_AUDIENCE_FRIENDS', '2': 2},
    {'1': 'ANSWER_AUDIENCE_PRIVATE', '2': 3},
  ],
};

/// Descriptor for `AnswerAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List answerAudienceDescriptor = $convert.base64Decode(
    'Cg5BbnN3ZXJBdWRpZW5jZRIfChtBTlNXRVJfQVVESUVOQ0VfVU5TUEVDSUZJRUQQABIaChZBTl'
    'NXRVJfQVVESUVOQ0VfUFVCTElDEAESGwoXQU5TV0VSX0FVRElFTkNFX0ZSSUVORFMQAhIbChdB'
    'TlNXRVJfQVVESUVOQ0VfUFJJVkFURRAD');

@$core.Deprecated('Use sentStateDescriptor instead')
const SentState$json = {
  '1': 'SentState',
  '2': [
    {'1': 'SENT_STATE_UNSPECIFIED', '2': 0},
    {'1': 'SENT_STATE_WAITING', '2': 1},
    {'1': 'SENT_STATE_ANSWERED', '2': 2},
  ],
};

/// Descriptor for `SentState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List sentStateDescriptor = $convert.base64Decode(
    'CglTZW50U3RhdGUSGgoWU0VOVF9TVEFURV9VTlNQRUNJRklFRBAAEhYKElNFTlRfU1RBVEVfV0'
    'FJVElORxABEhcKE1NFTlRfU1RBVEVfQU5TV0VSRUQQAg==');

@$core.Deprecated('Use blockSourceDescriptor instead')
const BlockSource$json = {
  '1': 'BlockSource',
  '2': [
    {'1': 'BLOCK_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'BLOCK_SOURCE_QUESTION', '2': 1},
    {'1': 'BLOCK_SOURCE_PROMPT_RESPONSE', '2': 2},
    {'1': 'BLOCK_SOURCE_FLAME', '2': 3},
  ],
};

/// Descriptor for `BlockSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List blockSourceDescriptor = $convert.base64Decode(
    'CgtCbG9ja1NvdXJjZRIcChhCTE9DS19TT1VSQ0VfVU5TUEVDSUZJRUQQABIZChVCTE9DS19TT1'
    'VSQ0VfUVVFU1RJT04QARIgChxCTE9DS19TT1VSQ0VfUFJPTVBUX1JFU1BPTlNFEAISFgoSQkxP'
    'Q0tfU09VUkNFX0ZMQU1FEAM=');

@$core.Deprecated('Use responseFilterDescriptor instead')
const ResponseFilter$json = {
  '1': 'ResponseFilter',
  '2': [
    {'1': 'RESPONSE_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'RESPONSE_FILTER_RECEIVED', '2': 1},
    {'1': 'RESPONSE_FILTER_PUBLISHED', '2': 2},
    {'1': 'RESPONSE_FILTER_HELD', '2': 3},
  ],
};

/// Descriptor for `ResponseFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List responseFilterDescriptor = $convert.base64Decode(
    'Cg5SZXNwb25zZUZpbHRlchIfChtSRVNQT05TRV9GSUxURVJfVU5TUEVDSUZJRUQQABIcChhSRV'
    'NQT05TRV9GSUxURVJfUkVDRUlWRUQQARIdChlSRVNQT05TRV9GSUxURVJfUFVCTElTSEVEEAIS'
    'GAoUUkVTUE9OU0VfRklMVEVSX0hFTEQQAw==');

@$core.Deprecated('Use roundStateDescriptor instead')
const RoundState$json = {
  '1': 'RoundState',
  '2': [
    {'1': 'ROUND_STATE_UNSPECIFIED', '2': 0},
    {'1': 'ROUND_STATE_ACTIVE', '2': 1},
    {'1': 'ROUND_STATE_COOLDOWN', '2': 2},
  ],
};

/// Descriptor for `RoundState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List roundStateDescriptor = $convert.base64Decode(
    'CgpSb3VuZFN0YXRlEhsKF1JPVU5EX1NUQVRFX1VOU1BFQ0lGSUVEEAASFgoSUk9VTkRfU1RBVE'
    'VfQUNUSVZFEAESGAoUUk9VTkRfU1RBVEVfQ09PTERPV04QAg==');

@$core.Deprecated('Use hintKindDescriptor instead')
const HintKind$json = {
  '1': 'HintKind',
  '2': [
    {'1': 'HINT_KIND_UNSPECIFIED', '2': 0},
    {'1': 'HINT_KIND_INITIAL', '2': 1},
    {'1': 'HINT_KIND_SCHOOL', '2': 2},
    {'1': 'HINT_KIND_FRIEND_MONTHS', '2': 3},
  ],
};

/// Descriptor for `HintKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List hintKindDescriptor = $convert.base64Decode(
    'CghIaW50S2luZBIZChVISU5UX0tJTkRfVU5TUEVDSUZJRUQQABIVChFISU5UX0tJTkRfSU5JVE'
    'lBTBABEhQKEEhJTlRfS0lORF9TQ0hPT0wQAhIbChdISU5UX0tJTkRfRlJJRU5EX01PTlRIUxAD');

@$core.Deprecated('Use settingsDescriptor instead')
const Settings$json = {
  '1': 'Settings',
  '2': [
    {'1': 'box_open', '3': 1, '4': 1, '5': 8, '10': 'boxOpen'},
    {
      '1': 'audience',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.AskerAudience',
      '10': 'audience'
    },
    {'1': 'box_prompt', '3': 3, '4': 1, '5': 9, '10': 'boxPrompt'},
    {'1': 'allow_signed', '3': 4, '4': 1, '5': 8, '10': 'allowSigned'},
    {'1': 'allow_images', '3': 5, '4': 1, '5': 8, '10': 'allowImages'},
    {'1': 'muted_words', '3': 6, '4': 3, '5': 9, '10': 'mutedWords'},
    {'1': 'in_polls', '3': 7, '4': 1, '5': 8, '10': 'inPolls'},
    {'1': 'allow_hints', '3': 8, '4': 1, '5': 8, '10': 'allowHints'},
  ],
};

/// Descriptor for `Settings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List settingsDescriptor = $convert.base64Decode(
    'CghTZXR0aW5ncxIZCghib3hfb3BlbhgBIAEoCFIHYm94T3BlbhI4CghhdWRpZW5jZRgCIAEoDj'
    'IcLnRva3VseS5hc2sudjEuQXNrZXJBdWRpZW5jZVIIYXVkaWVuY2USHQoKYm94X3Byb21wdBgD'
    'IAEoCVIJYm94UHJvbXB0EiEKDGFsbG93X3NpZ25lZBgEIAEoCFILYWxsb3dTaWduZWQSIQoMYW'
    'xsb3dfaW1hZ2VzGAUgASgIUgthbGxvd0ltYWdlcxIfCgttdXRlZF93b3JkcxgGIAMoCVIKbXV0'
    'ZWRXb3JkcxIZCghpbl9wb2xscxgHIAEoCFIHaW5Qb2xscxIfCgthbGxvd19oaW50cxgIIAEoCF'
    'IKYWxsb3dIaW50cw==');

@$core.Deprecated('Use getSettingsRequestDescriptor instead')
const GetSettingsRequest$json = {
  '1': 'GetSettingsRequest',
};

/// Descriptor for `GetSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSettingsRequestDescriptor =
    $convert.base64Decode('ChJHZXRTZXR0aW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use getSettingsResponseDescriptor instead')
const GetSettingsResponse$json = {
  '1': 'GetSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Settings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSettingsResponseDescriptor = $convert.base64Decode(
    'ChNHZXRTZXR0aW5nc1Jlc3BvbnNlEjMKCHNldHRpbmdzGAEgASgLMhcudG9rdWx5LmFzay52MS'
    '5TZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use mutedWordsDescriptor instead')
const MutedWords$json = {
  '1': 'MutedWords',
  '2': [
    {'1': 'words', '3': 1, '4': 3, '5': 9, '10': 'words'},
  ],
};

/// Descriptor for `MutedWords`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mutedWordsDescriptor =
    $convert.base64Decode('CgpNdXRlZFdvcmRzEhQKBXdvcmRzGAEgAygJUgV3b3Jkcw==');

@$core.Deprecated('Use updateSettingsRequestDescriptor instead')
const UpdateSettingsRequest$json = {
  '1': 'UpdateSettingsRequest',
  '2': [
    {
      '1': 'box_open',
      '3': 1,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'boxOpen',
      '17': true
    },
    {
      '1': 'audience',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.AskerAudience',
      '9': 1,
      '10': 'audience',
      '17': true
    },
    {
      '1': 'box_prompt',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'boxPrompt',
      '17': true
    },
    {
      '1': 'allow_signed',
      '3': 4,
      '4': 1,
      '5': 8,
      '9': 3,
      '10': 'allowSigned',
      '17': true
    },
    {
      '1': 'allow_images',
      '3': 5,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'allowImages',
      '17': true
    },
    {
      '1': 'muted_words',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.MutedWords',
      '10': 'mutedWords'
    },
    {
      '1': 'in_polls',
      '3': 7,
      '4': 1,
      '5': 8,
      '9': 5,
      '10': 'inPolls',
      '17': true
    },
    {
      '1': 'allow_hints',
      '3': 8,
      '4': 1,
      '5': 8,
      '9': 6,
      '10': 'allowHints',
      '17': true
    },
  ],
  '8': [
    {'1': '_box_open'},
    {'1': '_audience'},
    {'1': '_box_prompt'},
    {'1': '_allow_signed'},
    {'1': '_allow_images'},
    {'1': '_in_polls'},
    {'1': '_allow_hints'},
  ],
};

/// Descriptor for `UpdateSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSettingsRequestDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVTZXR0aW5nc1JlcXVlc3QSHgoIYm94X29wZW4YASABKAhIAFIHYm94T3BlbogBAR'
    'I9CghhdWRpZW5jZRgCIAEoDjIcLnRva3VseS5hc2sudjEuQXNrZXJBdWRpZW5jZUgBUghhdWRp'
    'ZW5jZYgBARIiCgpib3hfcHJvbXB0GAMgASgJSAJSCWJveFByb21wdIgBARImCgxhbGxvd19zaW'
    'duZWQYBCABKAhIA1ILYWxsb3dTaWduZWSIAQESJgoMYWxsb3dfaW1hZ2VzGAUgASgISARSC2Fs'
    'bG93SW1hZ2VziAEBEjoKC211dGVkX3dvcmRzGAYgASgLMhkudG9rdWx5LmFzay52MS5NdXRlZF'
    'dvcmRzUgptdXRlZFdvcmRzEh4KCGluX3BvbGxzGAcgASgISAVSB2luUG9sbHOIAQESJAoLYWxs'
    'b3dfaGludHMYCCABKAhIBlIKYWxsb3dIaW50c4gBAUILCglfYm94X29wZW5CCwoJX2F1ZGllbm'
    'NlQg0KC19ib3hfcHJvbXB0Qg8KDV9hbGxvd19zaWduZWRCDwoNX2FsbG93X2ltYWdlc0ILCglf'
    'aW5fcG9sbHNCDgoMX2FsbG93X2hpbnRz');

@$core.Deprecated('Use updateSettingsResponseDescriptor instead')
const UpdateSettingsResponse$json = {
  '1': 'UpdateSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Settings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChZVcGRhdGVTZXR0aW5nc1Jlc3BvbnNlEjMKCHNldHRpbmdzGAEgASgLMhcudG9rdWx5LmFzay'
        '52MS5TZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use questionBoxDescriptor instead')
const QuestionBox$json = {
  '1': 'QuestionBox',
  '2': [
    {
      '1': 'owner',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'owner'
    },
    {'1': 'open', '3': 2, '4': 1, '5': 8, '10': 'open'},
    {'1': 'prompt', '3': 3, '4': 1, '5': 9, '10': 'prompt'},
    {
      '1': 'audience',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.AskerAudience',
      '10': 'audience'
    },
    {'1': 'allow_signed', '3': 5, '4': 1, '5': 8, '10': 'allowSigned'},
    {'1': 'allow_images', '3': 6, '4': 1, '5': 8, '10': 'allowImages'},
    {'1': 'can_ask', '3': 7, '4': 1, '5': 8, '10': 'canAsk'},
    {'1': 'share_url', '3': 8, '4': 1, '5': 9, '10': 'shareUrl'},
    {'1': 'answer_count', '3': 9, '4': 1, '5': 5, '10': 'answerCount'},
    {
      '1': 'anonymous_available',
      '3': 10,
      '4': 1,
      '5': 8,
      '10': 'anonymousAvailable'
    },
  ],
};

/// Descriptor for `QuestionBox`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List questionBoxDescriptor = $convert.base64Decode(
    'CgtRdWVzdGlvbkJveBIzCgVvd25lchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW'
    '1hcnlSBW93bmVyEhIKBG9wZW4YAiABKAhSBG9wZW4SFgoGcHJvbXB0GAMgASgJUgZwcm9tcHQS'
    'OAoIYXVkaWVuY2UYBCABKA4yHC50b2t1bHkuYXNrLnYxLkFza2VyQXVkaWVuY2VSCGF1ZGllbm'
    'NlEiEKDGFsbG93X3NpZ25lZBgFIAEoCFILYWxsb3dTaWduZWQSIQoMYWxsb3dfaW1hZ2VzGAYg'
    'ASgIUgthbGxvd0ltYWdlcxIXCgdjYW5fYXNrGAcgASgIUgZjYW5Bc2sSGwoJc2hhcmVfdXJsGA'
    'ggASgJUghzaGFyZVVybBIhCgxhbnN3ZXJfY291bnQYCSABKAVSC2Fuc3dlckNvdW50Ei8KE2Fu'
    'b255bW91c19hdmFpbGFibGUYCiABKAhSEmFub255bW91c0F2YWlsYWJsZQ==');

@$core.Deprecated('Use getBoxRequestDescriptor instead')
const GetBoxRequest$json = {
  '1': 'GetBoxRequest',
  '2': [
    {'1': 'user', '3': 1, '4': 1, '5': 9, '10': 'user'},
  ],
};

/// Descriptor for `GetBoxRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBoxRequestDescriptor =
    $convert.base64Decode('Cg1HZXRCb3hSZXF1ZXN0EhIKBHVzZXIYASABKAlSBHVzZXI=');

@$core.Deprecated('Use getBoxResponseDescriptor instead')
const GetBoxResponse$json = {
  '1': 'GetBoxResponse',
  '2': [
    {
      '1': 'box',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.QuestionBox',
      '10': 'box'
    },
  ],
};

/// Descriptor for `GetBoxResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBoxResponseDescriptor = $convert.base64Decode(
    'Cg5HZXRCb3hSZXNwb25zZRIsCgNib3gYASABKAsyGi50b2t1bHkuYXNrLnYxLlF1ZXN0aW9uQm'
    '94UgNib3g=');

@$core.Deprecated('Use answerDescriptor instead')
const Answer$json = {
  '1': 'Answer',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'image',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {
      '1': 'stamp',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {
      '1': 'audience',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.AnswerAudience',
      '10': 'audience'
    },
    {
      '1': 'answered_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'answeredAt'
    },
    {
      '1': 'edited_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'editedAt'
    },
  ],
};

/// Descriptor for `Answer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerDescriptor = $convert.base64Decode(
    'CgZBbnN3ZXISEgoEdGV4dBgBIAEoCVIEdGV4dBItCgVpbWFnZRgCIAEoCzIXLnRva3VseS5jb2'
    '1tb24udjEuSW1hZ2VSBWltYWdlEjAKBXN0YW1wGAMgASgLMhoudG9rdWx5LmNvbW1vbi52MS5T'
    'dGFtcFJlZlIFc3RhbXASOQoIYXVkaWVuY2UYBCABKA4yHS50b2t1bHkuYXNrLnYxLkFuc3dlck'
    'F1ZGllbmNlUghhdWRpZW5jZRI7CgthbnN3ZXJlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1'
    'Zi5UaW1lc3RhbXBSCmFuc3dlcmVkQXQSNwoJZWRpdGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3'
    'RvYnVmLlRpbWVzdGFtcFIIZWRpdGVkQXQ=');

@$core.Deprecated('Use questionDescriptor instead')
const Question$json = {
  '1': 'Question',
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
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'image',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'anonymous', '3': 5, '4': 1, '5': 8, '10': 'anonymous'},
    {
      '1': 'asker',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'asker'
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
      '1': 'answer',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Answer',
      '10': 'answer'
    },
    {
      '1': 'folder',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.QuestionFolder',
      '10': 'folder'
    },
    {'1': 'read', '3': 10, '4': 1, '5': 8, '10': 'read'},
    {'1': 'sent_by_me', '3': 11, '4': 1, '5': 8, '10': 'sentByMe'},
    {
      '1': 'sent_state',
      '3': 12,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.SentState',
      '10': 'sentState'
    },
    {'1': 'like_count', '3': 13, '4': 1, '5': 5, '10': 'likeCount'},
    {'1': 'comment_count', '3': 14, '4': 1, '5': 5, '10': 'commentCount'},
    {'1': 'path', '3': 15, '4': 1, '5': 9, '10': 'path'},
  ],
};

/// Descriptor for `Question`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List questionDescriptor = $convert.base64Decode(
    'CghRdWVzdGlvbhIOCgJpZBgBIAEoCVICaWQSMwoFb3duZXIYAiABKAsyHS50b2t1bHkuY29tbW'
    '9uLnYxLlVzZXJTdW1tYXJ5UgVvd25lchISCgR0ZXh0GAMgASgJUgR0ZXh0Ei0KBWltYWdlGAQg'
    'ASgLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIFaW1hZ2USHAoJYW5vbnltb3VzGAUgASgIUg'
    'lhbm9ueW1vdXMSMwoFYXNrZXIYBiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5'
    'UgVhc2tlchI5CgpjcmVhdGVkX2F0GAcgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcF'
    'IJY3JlYXRlZEF0Ei0KBmFuc3dlchgIIAEoCzIVLnRva3VseS5hc2sudjEuQW5zd2VyUgZhbnN3'
    'ZXISNQoGZm9sZGVyGAkgASgOMh0udG9rdWx5LmFzay52MS5RdWVzdGlvbkZvbGRlclIGZm9sZG'
    'VyEhIKBHJlYWQYCiABKAhSBHJlYWQSHAoKc2VudF9ieV9tZRgLIAEoCFIIc2VudEJ5TWUSNwoK'
    'c2VudF9zdGF0ZRgMIAEoDjIYLnRva3VseS5hc2sudjEuU2VudFN0YXRlUglzZW50U3RhdGUSHQ'
    'oKbGlrZV9jb3VudBgNIAEoBVIJbGlrZUNvdW50EiMKDWNvbW1lbnRfY291bnQYDiABKAVSDGNv'
    'bW1lbnRDb3VudBISCgRwYXRoGA8gASgJUgRwYXRo');

@$core.Deprecated('Use askQuestionRequestDescriptor instead')
const AskQuestionRequest$json = {
  '1': 'AskQuestionRequest',
  '2': [
    {'1': 'user', '3': 1, '4': 1, '5': 9, '10': 'user'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'signed', '3': 3, '4': 1, '5': 8, '10': 'signed'},
    {'1': 'image_asset_id', '3': 4, '4': 1, '5': 9, '10': 'imageAssetId'},
  ],
};

/// Descriptor for `AskQuestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List askQuestionRequestDescriptor = $convert.base64Decode(
    'ChJBc2tRdWVzdGlvblJlcXVlc3QSEgoEdXNlchgBIAEoCVIEdXNlchISCgR0ZXh0GAIgASgJUg'
    'R0ZXh0EhYKBnNpZ25lZBgDIAEoCFIGc2lnbmVkEiQKDmltYWdlX2Fzc2V0X2lkGAQgASgJUgxp'
    'bWFnZUFzc2V0SWQ=');

@$core.Deprecated('Use askQuestionResponseDescriptor instead')
const AskQuestionResponse$json = {
  '1': 'AskQuestionResponse',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'question'
    },
  ],
};

/// Descriptor for `AskQuestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List askQuestionResponseDescriptor = $convert.base64Decode(
    'ChNBc2tRdWVzdGlvblJlc3BvbnNlEjMKCHF1ZXN0aW9uGAEgASgLMhcudG9rdWx5LmFzay52MS'
    '5RdWVzdGlvblIIcXVlc3Rpb24=');

@$core.Deprecated('Use listAskedQuestionsRequestDescriptor instead')
const ListAskedQuestionsRequest$json = {
  '1': 'ListAskedQuestionsRequest',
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

/// Descriptor for `ListAskedQuestionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAskedQuestionsRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0QXNrZWRRdWVzdGlvbnNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listAskedQuestionsResponseDescriptor instead')
const ListAskedQuestionsResponse$json = {
  '1': 'ListAskedQuestionsResponse',
  '2': [
    {
      '1': 'questions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'questions'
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

/// Descriptor for `ListAskedQuestionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAskedQuestionsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0QXNrZWRRdWVzdGlvbnNSZXNwb25zZRI1CglxdWVzdGlvbnMYASADKAsyFy50b2t1bH'
        'kuYXNrLnYxLlF1ZXN0aW9uUglxdWVzdGlvbnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21t'
        'b24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use withdrawQuestionRequestDescriptor instead')
const WithdrawQuestionRequest$json = {
  '1': 'WithdrawQuestionRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
  ],
};

/// Descriptor for `WithdrawQuestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List withdrawQuestionRequestDescriptor =
    $convert.base64Decode(
        'ChdXaXRoZHJhd1F1ZXN0aW9uUmVxdWVzdBIfCgtxdWVzdGlvbl9pZBgBIAEoCVIKcXVlc3Rpb2'
        '5JZA==');

@$core.Deprecated('Use withdrawQuestionResponseDescriptor instead')
const WithdrawQuestionResponse$json = {
  '1': 'WithdrawQuestionResponse',
};

/// Descriptor for `WithdrawQuestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List withdrawQuestionResponseDescriptor =
    $convert.base64Decode('ChhXaXRoZHJhd1F1ZXN0aW9uUmVzcG9uc2U=');

@$core.Deprecated('Use listInboxRequestDescriptor instead')
const ListInboxRequest$json = {
  '1': 'ListInboxRequest',
  '2': [
    {
      '1': 'folder',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.QuestionFolder',
      '10': 'folder'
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

/// Descriptor for `ListInboxRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInboxRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0SW5ib3hSZXF1ZXN0EjUKBmZvbGRlchgBIAEoDjIdLnRva3VseS5hc2sudjEuUXVlc3'
    'Rpb25Gb2xkZXJSBmZvbGRlchIxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdl'
    'UmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listInboxResponseDescriptor instead')
const ListInboxResponse$json = {
  '1': 'ListInboxResponse',
  '2': [
    {
      '1': 'questions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'questions'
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

/// Descriptor for `ListInboxResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInboxResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0SW5ib3hSZXNwb25zZRI1CglxdWVzdGlvbnMYASADKAsyFy50b2t1bHkuYXNrLnYxLl'
    'F1ZXN0aW9uUglxdWVzdGlvbnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFn'
    'ZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use inboxCountsDescriptor instead')
const InboxCounts$json = {
  '1': 'InboxCounts',
  '2': [
    {'1': 'unread', '3': 1, '4': 1, '5': 5, '10': 'unread'},
    {'1': 'inbox', '3': 2, '4': 1, '5': 5, '10': 'inbox'},
    {'1': 'answered', '3': 3, '4': 1, '5': 5, '10': 'answered'},
    {'1': 'archived', '3': 4, '4': 1, '5': 5, '10': 'archived'},
    {'1': 'filtered', '3': 5, '4': 1, '5': 5, '10': 'filtered'},
  ],
};

/// Descriptor for `InboxCounts`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inboxCountsDescriptor = $convert.base64Decode(
    'CgtJbmJveENvdW50cxIWCgZ1bnJlYWQYASABKAVSBnVucmVhZBIUCgVpbmJveBgCIAEoBVIFaW'
    '5ib3gSGgoIYW5zd2VyZWQYAyABKAVSCGFuc3dlcmVkEhoKCGFyY2hpdmVkGAQgASgFUghhcmNo'
    'aXZlZBIaCghmaWx0ZXJlZBgFIAEoBVIIZmlsdGVyZWQ=');

@$core.Deprecated('Use getInboxCountsRequestDescriptor instead')
const GetInboxCountsRequest$json = {
  '1': 'GetInboxCountsRequest',
};

/// Descriptor for `GetInboxCountsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getInboxCountsRequestDescriptor =
    $convert.base64Decode('ChVHZXRJbmJveENvdW50c1JlcXVlc3Q=');

@$core.Deprecated('Use getInboxCountsResponseDescriptor instead')
const GetInboxCountsResponse$json = {
  '1': 'GetInboxCountsResponse',
  '2': [
    {
      '1': 'counts',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.InboxCounts',
      '10': 'counts'
    },
  ],
};

/// Descriptor for `GetInboxCountsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getInboxCountsResponseDescriptor =
    $convert.base64Decode(
        'ChZHZXRJbmJveENvdW50c1Jlc3BvbnNlEjIKBmNvdW50cxgBIAEoCzIaLnRva3VseS5hc2sudj'
        'EuSW5ib3hDb3VudHNSBmNvdW50cw==');

@$core.Deprecated('Use markQuestionsReadRequestDescriptor instead')
const MarkQuestionsReadRequest$json = {
  '1': 'MarkQuestionsReadRequest',
  '2': [
    {'1': 'question_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'questionIds'},
    {'1': 'all', '3': 2, '4': 1, '5': 8, '10': 'all'},
  ],
};

/// Descriptor for `MarkQuestionsReadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markQuestionsReadRequestDescriptor =
    $convert.base64Decode(
        'ChhNYXJrUXVlc3Rpb25zUmVhZFJlcXVlc3QSOwoMcXVlc3Rpb25faWRzGAEgAygJQhi6SAWSAQ'
        'IQZIK1GAxUT09fTUFOWV9JRFNSC3F1ZXN0aW9uSWRzEhAKA2FsbBgCIAEoCFIDYWxs');

@$core.Deprecated('Use markQuestionsReadResponseDescriptor instead')
const MarkQuestionsReadResponse$json = {
  '1': 'MarkQuestionsReadResponse',
  '2': [
    {
      '1': 'counts',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.InboxCounts',
      '10': 'counts'
    },
  ],
};

/// Descriptor for `MarkQuestionsReadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markQuestionsReadResponseDescriptor =
    $convert.base64Decode(
        'ChlNYXJrUXVlc3Rpb25zUmVhZFJlc3BvbnNlEjIKBmNvdW50cxgBIAEoCzIaLnRva3VseS5hc2'
        'sudjEuSW5ib3hDb3VudHNSBmNvdW50cw==');

@$core.Deprecated('Use moveQuestionRequestDescriptor instead')
const MoveQuestionRequest$json = {
  '1': 'MoveQuestionRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
    {
      '1': 'folder',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.QuestionFolder',
      '10': 'folder'
    },
  ],
};

/// Descriptor for `MoveQuestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moveQuestionRequestDescriptor = $convert.base64Decode(
    'ChNNb3ZlUXVlc3Rpb25SZXF1ZXN0Eh8KC3F1ZXN0aW9uX2lkGAEgASgJUgpxdWVzdGlvbklkEj'
    'UKBmZvbGRlchgCIAEoDjIdLnRva3VseS5hc2sudjEuUXVlc3Rpb25Gb2xkZXJSBmZvbGRlcg==');

@$core.Deprecated('Use moveQuestionResponseDescriptor instead')
const MoveQuestionResponse$json = {
  '1': 'MoveQuestionResponse',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'question'
    },
  ],
};

/// Descriptor for `MoveQuestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moveQuestionResponseDescriptor = $convert.base64Decode(
    'ChRNb3ZlUXVlc3Rpb25SZXNwb25zZRIzCghxdWVzdGlvbhgBIAEoCzIXLnRva3VseS5hc2sudj'
    'EuUXVlc3Rpb25SCHF1ZXN0aW9u');

@$core.Deprecated('Use deleteQuestionRequestDescriptor instead')
const DeleteQuestionRequest$json = {
  '1': 'DeleteQuestionRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
  ],
};

/// Descriptor for `DeleteQuestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteQuestionRequestDescriptor = $convert.base64Decode(
    'ChVEZWxldGVRdWVzdGlvblJlcXVlc3QSHwoLcXVlc3Rpb25faWQYASABKAlSCnF1ZXN0aW9uSW'
    'Q=');

@$core.Deprecated('Use deleteQuestionResponseDescriptor instead')
const DeleteQuestionResponse$json = {
  '1': 'DeleteQuestionResponse',
};

/// Descriptor for `DeleteQuestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteQuestionResponseDescriptor =
    $convert.base64Decode('ChZEZWxldGVRdWVzdGlvblJlc3BvbnNl');

@$core.Deprecated('Use answerQuestionRequestDescriptor instead')
const AnswerQuestionRequest$json = {
  '1': 'AnswerQuestionRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'image_asset_id', '3': 3, '4': 1, '5': 9, '10': 'imageAssetId'},
    {'1': 'stamp_id', '3': 4, '4': 1, '5': 9, '10': 'stampId'},
    {
      '1': 'audience',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.AnswerAudience',
      '10': 'audience'
    },
  ],
};

/// Descriptor for `AnswerQuestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerQuestionRequestDescriptor = $convert.base64Decode(
    'ChVBbnN3ZXJRdWVzdGlvblJlcXVlc3QSHwoLcXVlc3Rpb25faWQYASABKAlSCnF1ZXN0aW9uSW'
    'QSEgoEdGV4dBgCIAEoCVIEdGV4dBIkCg5pbWFnZV9hc3NldF9pZBgDIAEoCVIMaW1hZ2VBc3Nl'
    'dElkEhkKCHN0YW1wX2lkGAQgASgJUgdzdGFtcElkEjkKCGF1ZGllbmNlGAUgASgOMh0udG9rdW'
    'x5LmFzay52MS5BbnN3ZXJBdWRpZW5jZVIIYXVkaWVuY2U=');

@$core.Deprecated('Use answerQuestionResponseDescriptor instead')
const AnswerQuestionResponse$json = {
  '1': 'AnswerQuestionResponse',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'question'
    },
  ],
};

/// Descriptor for `AnswerQuestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerQuestionResponseDescriptor =
    $convert.base64Decode(
        'ChZBbnN3ZXJRdWVzdGlvblJlc3BvbnNlEjMKCHF1ZXN0aW9uGAEgASgLMhcudG9rdWx5LmFzay'
        '52MS5RdWVzdGlvblIIcXVlc3Rpb24=');

@$core.Deprecated('Use updateAnswerRequestDescriptor instead')
const UpdateAnswerRequest$json = {
  '1': 'UpdateAnswerRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'text', '17': true},
    {
      '1': 'image_asset_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'imageAssetId',
      '17': true
    },
    {
      '1': 'stamp_id',
      '3': 4,
      '4': 1,
      '5': 9,
      '9': 2,
      '10': 'stampId',
      '17': true
    },
    {
      '1': 'audience',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.AnswerAudience',
      '9': 3,
      '10': 'audience',
      '17': true
    },
  ],
  '8': [
    {'1': '_text'},
    {'1': '_image_asset_id'},
    {'1': '_stamp_id'},
    {'1': '_audience'},
  ],
};

/// Descriptor for `UpdateAnswerRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAnswerRequestDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVBbnN3ZXJSZXF1ZXN0Eh8KC3F1ZXN0aW9uX2lkGAEgASgJUgpxdWVzdGlvbklkEh'
    'cKBHRleHQYAiABKAlIAFIEdGV4dIgBARIpCg5pbWFnZV9hc3NldF9pZBgDIAEoCUgBUgxpbWFn'
    'ZUFzc2V0SWSIAQESHgoIc3RhbXBfaWQYBCABKAlIAlIHc3RhbXBJZIgBARI+CghhdWRpZW5jZR'
    'gFIAEoDjIdLnRva3VseS5hc2sudjEuQW5zd2VyQXVkaWVuY2VIA1IIYXVkaWVuY2WIAQFCBwoF'
    'X3RleHRCEQoPX2ltYWdlX2Fzc2V0X2lkQgsKCV9zdGFtcF9pZEILCglfYXVkaWVuY2U=');

@$core.Deprecated('Use updateAnswerResponseDescriptor instead')
const UpdateAnswerResponse$json = {
  '1': 'UpdateAnswerResponse',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'question'
    },
  ],
};

/// Descriptor for `UpdateAnswerResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAnswerResponseDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVBbnN3ZXJSZXNwb25zZRIzCghxdWVzdGlvbhgBIAEoCzIXLnRva3VseS5hc2sudj'
    'EuUXVlc3Rpb25SCHF1ZXN0aW9u');

@$core.Deprecated('Use deleteAnswerRequestDescriptor instead')
const DeleteAnswerRequest$json = {
  '1': 'DeleteAnswerRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
  ],
};

/// Descriptor for `DeleteAnswerRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAnswerRequestDescriptor = $convert.base64Decode(
    'ChNEZWxldGVBbnN3ZXJSZXF1ZXN0Eh8KC3F1ZXN0aW9uX2lkGAEgASgJUgpxdWVzdGlvbklk');

@$core.Deprecated('Use deleteAnswerResponseDescriptor instead')
const DeleteAnswerResponse$json = {
  '1': 'DeleteAnswerResponse',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'question'
    },
  ],
};

/// Descriptor for `DeleteAnswerResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAnswerResponseDescriptor = $convert.base64Decode(
    'ChREZWxldGVBbnN3ZXJSZXNwb25zZRIzCghxdWVzdGlvbhgBIAEoCzIXLnRva3VseS5hc2sudj'
    'EuUXVlc3Rpb25SCHF1ZXN0aW9u');

@$core.Deprecated('Use listAnswersRequestDescriptor instead')
const ListAnswersRequest$json = {
  '1': 'ListAnswersRequest',
  '2': [
    {'1': 'user', '3': 1, '4': 1, '5': 9, '10': 'user'},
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

/// Descriptor for `ListAnswersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAnswersRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0QW5zd2Vyc1JlcXVlc3QSEgoEdXNlchgBIAEoCVIEdXNlchIxCgRwYWdlGAIgASgLMh'
    '0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listAnswersResponseDescriptor instead')
const ListAnswersResponse$json = {
  '1': 'ListAnswersResponse',
  '2': [
    {
      '1': 'questions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'questions'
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

/// Descriptor for `ListAnswersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAnswersResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0QW5zd2Vyc1Jlc3BvbnNlEjUKCXF1ZXN0aW9ucxgBIAMoCzIXLnRva3VseS5hc2sudj'
    'EuUXVlc3Rpb25SCXF1ZXN0aW9ucxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getQuestionRequestDescriptor instead')
const GetQuestionRequest$json = {
  '1': 'GetQuestionRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
  ],
};

/// Descriptor for `GetQuestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getQuestionRequestDescriptor = $convert.base64Decode(
    'ChJHZXRRdWVzdGlvblJlcXVlc3QSHwoLcXVlc3Rpb25faWQYASABKAlSCnF1ZXN0aW9uSWQ=');

@$core.Deprecated('Use getQuestionResponseDescriptor instead')
const GetQuestionResponse$json = {
  '1': 'GetQuestionResponse',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'question'
    },
  ],
};

/// Descriptor for `GetQuestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getQuestionResponseDescriptor = $convert.base64Decode(
    'ChNHZXRRdWVzdGlvblJlc3BvbnNlEjMKCHF1ZXN0aW9uGAEgASgLMhcudG9rdWx5LmFzay52MS'
    '5RdWVzdGlvblIIcXVlc3Rpb24=');

@$core.Deprecated('Use senderBlockDescriptor instead')
const SenderBlock$json = {
  '1': 'SenderBlock',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'source',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.BlockSource',
      '10': 'source'
    },
    {'1': 'preview', '3': 3, '4': 1, '5': 9, '10': 'preview'},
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

/// Descriptor for `SenderBlock`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List senderBlockDescriptor = $convert.base64Decode(
    'CgtTZW5kZXJCbG9jaxIOCgJpZBgBIAEoCVICaWQSMgoGc291cmNlGAIgASgOMhoudG9rdWx5Lm'
    'Fzay52MS5CbG9ja1NvdXJjZVIGc291cmNlEhgKB3ByZXZpZXcYAyABKAlSB3ByZXZpZXcSOQoK'
    'Y3JlYXRlZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdA'
    '==');

@$core.Deprecated('Use blockSenderRequestDescriptor instead')
const BlockSenderRequest$json = {
  '1': 'BlockSenderRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'questionId'},
    {
      '1': 'prompt_response_id',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'promptResponseId'
    },
    {'1': 'flame_id', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'flameId'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `BlockSenderRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockSenderRequestDescriptor = $convert.base64Decode(
    'ChJCbG9ja1NlbmRlclJlcXVlc3QSIQoLcXVlc3Rpb25faWQYASABKAlIAFIKcXVlc3Rpb25JZB'
    'IuChJwcm9tcHRfcmVzcG9uc2VfaWQYAiABKAlIAFIQcHJvbXB0UmVzcG9uc2VJZBIbCghmbGFt'
    'ZV9pZBgDIAEoCUgAUgdmbGFtZUlkQggKBnRhcmdldA==');

@$core.Deprecated('Use blockSenderResponseDescriptor instead')
const BlockSenderResponse$json = {
  '1': 'BlockSenderResponse',
  '2': [
    {
      '1': 'block',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.SenderBlock',
      '10': 'block'
    },
  ],
};

/// Descriptor for `BlockSenderResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List blockSenderResponseDescriptor = $convert.base64Decode(
    'ChNCbG9ja1NlbmRlclJlc3BvbnNlEjAKBWJsb2NrGAEgASgLMhoudG9rdWx5LmFzay52MS5TZW'
    '5kZXJCbG9ja1IFYmxvY2s=');

@$core.Deprecated('Use listSenderBlocksRequestDescriptor instead')
const ListSenderBlocksRequest$json = {
  '1': 'ListSenderBlocksRequest',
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

/// Descriptor for `ListSenderBlocksRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSenderBlocksRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0U2VuZGVyQmxvY2tzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi'
        '52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listSenderBlocksResponseDescriptor instead')
const ListSenderBlocksResponse$json = {
  '1': 'ListSenderBlocksResponse',
  '2': [
    {
      '1': 'blocks',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.SenderBlock',
      '10': 'blocks'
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

/// Descriptor for `ListSenderBlocksResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSenderBlocksResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0U2VuZGVyQmxvY2tzUmVzcG9uc2USMgoGYmxvY2tzGAEgAygLMhoudG9rdWx5LmFzay'
    '52MS5TZW5kZXJCbG9ja1IGYmxvY2tzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYx'
    'LlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use unblockSenderRequestDescriptor instead')
const UnblockSenderRequest$json = {
  '1': 'UnblockSenderRequest',
  '2': [
    {'1': 'block_id', '3': 1, '4': 1, '5': 9, '10': 'blockId'},
  ],
};

/// Descriptor for `UnblockSenderRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unblockSenderRequestDescriptor =
    $convert.base64Decode(
        'ChRVbmJsb2NrU2VuZGVyUmVxdWVzdBIZCghibG9ja19pZBgBIAEoCVIHYmxvY2tJZA==');

@$core.Deprecated('Use unblockSenderResponseDescriptor instead')
const UnblockSenderResponse$json = {
  '1': 'UnblockSenderResponse',
};

/// Descriptor for `UnblockSenderResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unblockSenderResponseDescriptor =
    $convert.base64Decode('ChVVbmJsb2NrU2VuZGVyUmVzcG9uc2U=');

@$core.Deprecated('Use promptDescriptor instead')
const Prompt$json = {
  '1': 'Prompt',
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
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'created_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'closes_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'closesAt'
    },
    {'1': 'open', '3': 7, '4': 1, '5': 8, '10': 'open'},
    {'1': 'published_count', '3': 8, '4': 1, '5': 5, '10': 'publishedCount'},
    {'1': 'response_count', '3': 9, '4': 1, '5': 5, '10': 'responseCount'},
    {'1': 'unseen_count', '3': 10, '4': 1, '5': 5, '10': 'unseenCount'},
    {'1': 'held_count', '3': 11, '4': 1, '5': 5, '10': 'heldCount'},
    {'1': 'responded', '3': 12, '4': 1, '5': 8, '10': 'responded'},
    {'1': 'can_respond', '3': 13, '4': 1, '5': 8, '10': 'canRespond'},
    {'1': 'path', '3': 14, '4': 1, '5': 9, '10': 'path'},
    {
      '1': 'anonymous_available',
      '3': 15,
      '4': 1,
      '5': 8,
      '10': 'anonymousAvailable'
    },
  ],
};

/// Descriptor for `Prompt`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List promptDescriptor = $convert.base64Decode(
    'CgZQcm9tcHQSDgoCaWQYASABKAlSAmlkEjMKBW93bmVyGAIgASgLMh0udG9rdWx5LmNvbW1vbi'
    '52MS5Vc2VyU3VtbWFyeVIFb3duZXISEgoEdGV4dBgDIAEoCVIEdGV4dBIUCgVlbW9qaRgEIAEo'
    'CVIFZW1vamkSOQoKY3JlYXRlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbX'
    'BSCWNyZWF0ZWRBdBI3CgljbG9zZXNfYXQYBiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0'
    'YW1wUghjbG9zZXNBdBISCgRvcGVuGAcgASgIUgRvcGVuEicKD3B1Ymxpc2hlZF9jb3VudBgIIA'
    'EoBVIOcHVibGlzaGVkQ291bnQSJQoOcmVzcG9uc2VfY291bnQYCSABKAVSDXJlc3BvbnNlQ291'
    'bnQSIQoMdW5zZWVuX2NvdW50GAogASgFUgt1bnNlZW5Db3VudBIdCgpoZWxkX2NvdW50GAsgAS'
    'gFUgloZWxkQ291bnQSHAoJcmVzcG9uZGVkGAwgASgIUglyZXNwb25kZWQSHwoLY2FuX3Jlc3Bv'
    'bmQYDSABKAhSCmNhblJlc3BvbmQSEgoEcGF0aBgOIAEoCVIEcGF0aBIvChNhbm9ueW1vdXNfYX'
    'ZhaWxhYmxlGA8gASgIUhJhbm9ueW1vdXNBdmFpbGFibGU=');

@$core.Deprecated('Use promptResponseDescriptor instead')
const PromptResponse$json = {
  '1': 'PromptResponse',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'prompt_id', '3': 2, '4': 1, '5': 9, '10': 'promptId'},
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {'1': 'anonymous', '3': 4, '4': 1, '5': 8, '10': 'anonymous'},
    {
      '1': 'responder',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'responder'
    },
    {
      '1': 'created_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'published', '3': 7, '4': 1, '5': 8, '10': 'published'},
    {
      '1': 'published_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'publishedAt'
    },
    {'1': 'held', '3': 9, '4': 1, '5': 8, '10': 'held'},
    {'1': 'seen', '3': 10, '4': 1, '5': 8, '10': 'seen'},
    {'1': 'sent_by_me', '3': 11, '4': 1, '5': 8, '10': 'sentByMe'},
    {
      '1': 'image',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
  ],
};

/// Descriptor for `PromptResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List promptResponseDescriptor = $convert.base64Decode(
    'Cg5Qcm9tcHRSZXNwb25zZRIOCgJpZBgBIAEoCVICaWQSGwoJcHJvbXB0X2lkGAIgASgJUghwcm'
    '9tcHRJZBISCgR0ZXh0GAMgASgJUgR0ZXh0EhwKCWFub255bW91cxgEIAEoCFIJYW5vbnltb3Vz'
    'EjsKCXJlc3BvbmRlchgFIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSCXJlc3'
    'BvbmRlchI5CgpjcmVhdGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJ'
    'Y3JlYXRlZEF0EhwKCXB1Ymxpc2hlZBgHIAEoCFIJcHVibGlzaGVkEj0KDHB1Ymxpc2hlZF9hdB'
    'gIIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSC3B1Ymxpc2hlZEF0EhIKBGhlbGQY'
    'CSABKAhSBGhlbGQSEgoEc2VlbhgKIAEoCFIEc2VlbhIcCgpzZW50X2J5X21lGAsgASgIUghzZW'
    '50QnlNZRItCgVpbWFnZRgMIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBWltYWdl');

@$core.Deprecated('Use createPromptRequestDescriptor instead')
const CreatePromptRequest$json = {
  '1': 'CreatePromptRequest',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'duration_seconds', '3': 3, '4': 1, '5': 5, '10': 'durationSeconds'},
  ],
};

/// Descriptor for `CreatePromptRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPromptRequestDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVQcm9tcHRSZXF1ZXN0EhIKBHRleHQYASABKAlSBHRleHQSFAoFZW1vamkYAiABKA'
    'lSBWVtb2ppEikKEGR1cmF0aW9uX3NlY29uZHMYAyABKAVSD2R1cmF0aW9uU2Vjb25kcw==');

@$core.Deprecated('Use createPromptResponseDescriptor instead')
const CreatePromptResponse$json = {
  '1': 'CreatePromptResponse',
  '2': [
    {
      '1': 'prompt',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Prompt',
      '10': 'prompt'
    },
  ],
};

/// Descriptor for `CreatePromptResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createPromptResponseDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVQcm9tcHRSZXNwb25zZRItCgZwcm9tcHQYASABKAsyFS50b2t1bHkuYXNrLnYxLl'
    'Byb21wdFIGcHJvbXB0');

@$core.Deprecated('Use closePromptRequestDescriptor instead')
const ClosePromptRequest$json = {
  '1': 'ClosePromptRequest',
  '2': [
    {'1': 'prompt_id', '3': 1, '4': 1, '5': 9, '10': 'promptId'},
  ],
};

/// Descriptor for `ClosePromptRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List closePromptRequestDescriptor =
    $convert.base64Decode(
        'ChJDbG9zZVByb21wdFJlcXVlc3QSGwoJcHJvbXB0X2lkGAEgASgJUghwcm9tcHRJZA==');

@$core.Deprecated('Use closePromptResponseDescriptor instead')
const ClosePromptResponse$json = {
  '1': 'ClosePromptResponse',
  '2': [
    {
      '1': 'prompt',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Prompt',
      '10': 'prompt'
    },
  ],
};

/// Descriptor for `ClosePromptResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List closePromptResponseDescriptor = $convert.base64Decode(
    'ChNDbG9zZVByb21wdFJlc3BvbnNlEi0KBnByb21wdBgBIAEoCzIVLnRva3VseS5hc2sudjEuUH'
    'JvbXB0UgZwcm9tcHQ=');

@$core.Deprecated('Use deletePromptRequestDescriptor instead')
const DeletePromptRequest$json = {
  '1': 'DeletePromptRequest',
  '2': [
    {'1': 'prompt_id', '3': 1, '4': 1, '5': 9, '10': 'promptId'},
  ],
};

/// Descriptor for `DeletePromptRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePromptRequestDescriptor =
    $convert.base64Decode(
        'ChNEZWxldGVQcm9tcHRSZXF1ZXN0EhsKCXByb21wdF9pZBgBIAEoCVIIcHJvbXB0SWQ=');

@$core.Deprecated('Use deletePromptResponseDescriptor instead')
const DeletePromptResponse$json = {
  '1': 'DeletePromptResponse',
};

/// Descriptor for `DeletePromptResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deletePromptResponseDescriptor =
    $convert.base64Decode('ChREZWxldGVQcm9tcHRSZXNwb25zZQ==');

@$core.Deprecated('Use getPromptRequestDescriptor instead')
const GetPromptRequest$json = {
  '1': 'GetPromptRequest',
  '2': [
    {'1': 'prompt_id', '3': 1, '4': 1, '5': 9, '10': 'promptId'},
  ],
};

/// Descriptor for `GetPromptRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPromptRequestDescriptor = $convert.base64Decode(
    'ChBHZXRQcm9tcHRSZXF1ZXN0EhsKCXByb21wdF9pZBgBIAEoCVIIcHJvbXB0SWQ=');

@$core.Deprecated('Use getPromptResponseDescriptor instead')
const GetPromptResponse$json = {
  '1': 'GetPromptResponse',
  '2': [
    {
      '1': 'prompt',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Prompt',
      '10': 'prompt'
    },
    {
      '1': 'responses',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponse',
      '10': 'responses'
    },
    {
      '1': 'page',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {
      '1': 'my_response',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponse',
      '10': 'myResponse'
    },
  ],
};

/// Descriptor for `GetPromptResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPromptResponseDescriptor = $convert.base64Decode(
    'ChFHZXRQcm9tcHRSZXNwb25zZRItCgZwcm9tcHQYASABKAsyFS50b2t1bHkuYXNrLnYxLlByb2'
    '1wdFIGcHJvbXB0EjsKCXJlc3BvbnNlcxgCIAMoCzIdLnRva3VseS5hc2sudjEuUHJvbXB0UmVz'
    'cG9uc2VSCXJlc3BvbnNlcxIuCgRwYWdlGAMgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW'
    '5mb1IEcGFnZRI+CgtteV9yZXNwb25zZRgEIAEoCzIdLnRva3VseS5hc2sudjEuUHJvbXB0UmVz'
    'cG9uc2VSCm15UmVzcG9uc2U=');

@$core.Deprecated('Use listPromptsRequestDescriptor instead')
const ListPromptsRequest$json = {
  '1': 'ListPromptsRequest',
  '2': [
    {'1': 'user', '3': 1, '4': 1, '5': 9, '10': 'user'},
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

/// Descriptor for `ListPromptsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPromptsRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0UHJvbXB0c1JlcXVlc3QSEgoEdXNlchgBIAEoCVIEdXNlchIxCgRwYWdlGAIgASgLMh'
    '0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listPromptsResponseDescriptor instead')
const ListPromptsResponse$json = {
  '1': 'ListPromptsResponse',
  '2': [
    {
      '1': 'prompts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.Prompt',
      '10': 'prompts'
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

/// Descriptor for `ListPromptsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPromptsResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0UHJvbXB0c1Jlc3BvbnNlEi8KB3Byb21wdHMYASADKAsyFS50b2t1bHkuYXNrLnYxLl'
    'Byb21wdFIHcHJvbXB0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5m'
    'b1IEcGFnZQ==');

@$core.Deprecated('Use listFriendPromptsRequestDescriptor instead')
const ListFriendPromptsRequest$json = {
  '1': 'ListFriendPromptsRequest',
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

/// Descriptor for `ListFriendPromptsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendPromptsRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0RnJpZW5kUHJvbXB0c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listFriendPromptsResponseDescriptor instead')
const ListFriendPromptsResponse$json = {
  '1': 'ListFriendPromptsResponse',
  '2': [
    {
      '1': 'prompts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.Prompt',
      '10': 'prompts'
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

/// Descriptor for `ListFriendPromptsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendPromptsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0RnJpZW5kUHJvbXB0c1Jlc3BvbnNlEi8KB3Byb21wdHMYASADKAsyFS50b2t1bHkuYX'
    'NrLnYxLlByb21wdFIHcHJvbXB0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use respondToPromptRequestDescriptor instead')
const RespondToPromptRequest$json = {
  '1': 'RespondToPromptRequest',
  '2': [
    {'1': 'prompt_id', '3': 1, '4': 1, '5': 9, '10': 'promptId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'signed', '3': 3, '4': 1, '5': 8, '10': 'signed'},
    {'1': 'image_asset_id', '3': 4, '4': 1, '5': 9, '10': 'imageAssetId'},
  ],
};

/// Descriptor for `RespondToPromptRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToPromptRequestDescriptor = $convert.base64Decode(
    'ChZSZXNwb25kVG9Qcm9tcHRSZXF1ZXN0EhsKCXByb21wdF9pZBgBIAEoCVIIcHJvbXB0SWQSEg'
    'oEdGV4dBgCIAEoCVIEdGV4dBIWCgZzaWduZWQYAyABKAhSBnNpZ25lZBIkCg5pbWFnZV9hc3Nl'
    'dF9pZBgEIAEoCVIMaW1hZ2VBc3NldElk');

@$core.Deprecated('Use respondToPromptResponseDescriptor instead')
const RespondToPromptResponse$json = {
  '1': 'RespondToPromptResponse',
  '2': [
    {
      '1': 'response',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponse',
      '10': 'response'
    },
  ],
};

/// Descriptor for `RespondToPromptResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToPromptResponseDescriptor =
    $convert.base64Decode(
        'ChdSZXNwb25kVG9Qcm9tcHRSZXNwb25zZRI5CghyZXNwb25zZRgBIAEoCzIdLnRva3VseS5hc2'
        'sudjEuUHJvbXB0UmVzcG9uc2VSCHJlc3BvbnNl');

@$core.Deprecated('Use listPromptResponsesRequestDescriptor instead')
const ListPromptResponsesRequest$json = {
  '1': 'ListPromptResponsesRequest',
  '2': [
    {'1': 'prompt_id', '3': 1, '4': 1, '5': 9, '10': 'promptId'},
    {
      '1': 'filter',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.ResponseFilter',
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

/// Descriptor for `ListPromptResponsesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPromptResponsesRequestDescriptor = $convert.base64Decode(
    'ChpMaXN0UHJvbXB0UmVzcG9uc2VzUmVxdWVzdBIbCglwcm9tcHRfaWQYASABKAlSCHByb21wdE'
    'lkEjUKBmZpbHRlchgCIAEoDjIdLnRva3VseS5hc2sudjEuUmVzcG9uc2VGaWx0ZXJSBmZpbHRl'
    'chIxCgRwYWdlGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listPromptResponsesResponseDescriptor instead')
const ListPromptResponsesResponse$json = {
  '1': 'ListPromptResponsesResponse',
  '2': [
    {
      '1': 'responses',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponse',
      '10': 'responses'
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

/// Descriptor for `ListPromptResponsesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPromptResponsesResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0UHJvbXB0UmVzcG9uc2VzUmVzcG9uc2USOwoJcmVzcG9uc2VzGAEgAygLMh0udG9rdW'
        'x5LmFzay52MS5Qcm9tcHRSZXNwb25zZVIJcmVzcG9uc2VzEi4KBHBhZ2UYAiABKAsyGi50b2t1'
        'bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use listPublishedResponsesRequestDescriptor instead')
const ListPublishedResponsesRequest$json = {
  '1': 'ListPublishedResponsesRequest',
  '2': [
    {'1': 'prompt_id', '3': 1, '4': 1, '5': 9, '10': 'promptId'},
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

/// Descriptor for `ListPublishedResponsesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPublishedResponsesRequestDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0UHVibGlzaGVkUmVzcG9uc2VzUmVxdWVzdBIbCglwcm9tcHRfaWQYASABKAlSCHByb2'
        '1wdElkEjEKBHBhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listPublishedResponsesResponseDescriptor instead')
const ListPublishedResponsesResponse$json = {
  '1': 'ListPublishedResponsesResponse',
  '2': [
    {
      '1': 'responses',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponse',
      '10': 'responses'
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

/// Descriptor for `ListPublishedResponsesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPublishedResponsesResponseDescriptor =
    $convert.base64Decode(
        'Ch5MaXN0UHVibGlzaGVkUmVzcG9uc2VzUmVzcG9uc2USOwoJcmVzcG9uc2VzGAEgAygLMh0udG'
        '9rdWx5LmFzay52MS5Qcm9tcHRSZXNwb25zZVIJcmVzcG9uc2VzEi4KBHBhZ2UYAiABKAsyGi50'
        'b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use setResponsePublishedRequestDescriptor instead')
const SetResponsePublishedRequest$json = {
  '1': 'SetResponsePublishedRequest',
  '2': [
    {'1': 'response_id', '3': 1, '4': 1, '5': 9, '10': 'responseId'},
    {'1': 'published', '3': 2, '4': 1, '5': 8, '10': 'published'},
  ],
};

/// Descriptor for `SetResponsePublishedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setResponsePublishedRequestDescriptor =
    $convert.base64Decode(
        'ChtTZXRSZXNwb25zZVB1Ymxpc2hlZFJlcXVlc3QSHwoLcmVzcG9uc2VfaWQYASABKAlSCnJlc3'
        'BvbnNlSWQSHAoJcHVibGlzaGVkGAIgASgIUglwdWJsaXNoZWQ=');

@$core.Deprecated('Use setResponsePublishedResponseDescriptor instead')
const SetResponsePublishedResponse$json = {
  '1': 'SetResponsePublishedResponse',
  '2': [
    {
      '1': 'response',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponse',
      '10': 'response'
    },
  ],
};

/// Descriptor for `SetResponsePublishedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setResponsePublishedResponseDescriptor =
    $convert.base64Decode(
        'ChxTZXRSZXNwb25zZVB1Ymxpc2hlZFJlc3BvbnNlEjkKCHJlc3BvbnNlGAEgASgLMh0udG9rdW'
        'x5LmFzay52MS5Qcm9tcHRSZXNwb25zZVIIcmVzcG9uc2U=');

@$core.Deprecated('Use releaseResponseRequestDescriptor instead')
const ReleaseResponseRequest$json = {
  '1': 'ReleaseResponseRequest',
  '2': [
    {'1': 'response_id', '3': 1, '4': 1, '5': 9, '10': 'responseId'},
  ],
};

/// Descriptor for `ReleaseResponseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List releaseResponseRequestDescriptor =
    $convert.base64Decode(
        'ChZSZWxlYXNlUmVzcG9uc2VSZXF1ZXN0Eh8KC3Jlc3BvbnNlX2lkGAEgASgJUgpyZXNwb25zZU'
        'lk');

@$core.Deprecated('Use releaseResponseResponseDescriptor instead')
const ReleaseResponseResponse$json = {
  '1': 'ReleaseResponseResponse',
  '2': [
    {
      '1': 'response',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponse',
      '10': 'response'
    },
  ],
};

/// Descriptor for `ReleaseResponseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List releaseResponseResponseDescriptor =
    $convert.base64Decode(
        'ChdSZWxlYXNlUmVzcG9uc2VSZXNwb25zZRI5CghyZXNwb25zZRgBIAEoCzIdLnRva3VseS5hc2'
        'sudjEuUHJvbXB0UmVzcG9uc2VSCHJlc3BvbnNl');

@$core.Deprecated('Use deleteResponseRequestDescriptor instead')
const DeleteResponseRequest$json = {
  '1': 'DeleteResponseRequest',
  '2': [
    {'1': 'response_id', '3': 1, '4': 1, '5': 9, '10': 'responseId'},
  ],
};

/// Descriptor for `DeleteResponseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteResponseRequestDescriptor = $convert.base64Decode(
    'ChVEZWxldGVSZXNwb25zZVJlcXVlc3QSHwoLcmVzcG9uc2VfaWQYASABKAlSCnJlc3BvbnNlSW'
    'Q=');

@$core.Deprecated('Use deleteResponseResponseDescriptor instead')
const DeleteResponseResponse$json = {
  '1': 'DeleteResponseResponse',
};

/// Descriptor for `DeleteResponseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteResponseResponseDescriptor =
    $convert.base64Decode('ChZEZWxldGVSZXNwb25zZVJlc3BvbnNl');

@$core.Deprecated('Use pollQuestionDescriptor instead')
const PollQuestion$json = {
  '1': 'PollQuestion',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'text',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'text'
    },
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
  ],
};

/// Descriptor for `PollQuestion`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollQuestionDescriptor = $convert.base64Decode(
    'CgxQb2xsUXVlc3Rpb24SDgoCaWQYASABKAlSAmlkEjMKBHRleHQYAiABKAsyHy50b2t1bHkuY2'
    '9tbW9uLnYxLkxvY2FsaXplZFRleHRSBHRleHQSFAoFZW1vamkYAyABKAlSBWVtb2pp');

@$core.Deprecated('Use pollDescriptor instead')
const Poll$json = {
  '1': 'Poll',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'position', '3': 2, '4': 1, '5': 5, '10': 'position'},
    {
      '1': 'question',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PollQuestion',
      '10': 'question'
    },
    {
      '1': 'choices',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'choices'
    },
    {'1': 'shuffles_left', '3': 5, '4': 1, '5': 5, '10': 'shufflesLeft'},
  ],
};

/// Descriptor for `Poll`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollDescriptor = $convert.base64Decode(
    'CgRQb2xsEg4KAmlkGAEgASgJUgJpZBIaCghwb3NpdGlvbhgCIAEoBVIIcG9zaXRpb24SNwoIcX'
    'Vlc3Rpb24YAyABKAsyGy50b2t1bHkuYXNrLnYxLlBvbGxRdWVzdGlvblIIcXVlc3Rpb24SNwoH'
    'Y2hvaWNlcxgEIAMoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSB2Nob2ljZXMSIw'
    'oNc2h1ZmZsZXNfbGVmdBgFIAEoBVIMc2h1ZmZsZXNMZWZ0');

@$core.Deprecated('Use roundDescriptor instead')
const Round$json = {
  '1': 'Round',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'state',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.RoundState',
      '10': 'state'
    },
    {'1': 'poll_count', '3': 3, '4': 1, '5': 5, '10': 'pollCount'},
    {'1': 'answered_count', '3': 4, '4': 1, '5': 5, '10': 'answeredCount'},
    {
      '1': 'poll',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Poll',
      '10': 'poll'
    },
    {
      '1': 'next_round_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'nextRoundAt'
    },
    {'1': 'reward_coins', '3': 7, '4': 1, '5': 3, '10': 'rewardCoins'},
  ],
};

/// Descriptor for `Round`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List roundDescriptor = $convert.base64Decode(
    'CgVSb3VuZBIOCgJpZBgBIAEoCVICaWQSLwoFc3RhdGUYAiABKA4yGS50b2t1bHkuYXNrLnYxLl'
    'JvdW5kU3RhdGVSBXN0YXRlEh0KCnBvbGxfY291bnQYAyABKAVSCXBvbGxDb3VudBIlCg5hbnN3'
    'ZXJlZF9jb3VudBgEIAEoBVINYW5zd2VyZWRDb3VudBInCgRwb2xsGAUgASgLMhMudG9rdWx5Lm'
    'Fzay52MS5Qb2xsUgRwb2xsEj4KDW5leHRfcm91bmRfYXQYBiABKAsyGi5nb29nbGUucHJvdG9i'
    'dWYuVGltZXN0YW1wUgtuZXh0Um91bmRBdBIhCgxyZXdhcmRfY29pbnMYByABKANSC3Jld2FyZE'
    'NvaW5z');

@$core.Deprecated('Use getRoundRequestDescriptor instead')
const GetRoundRequest$json = {
  '1': 'GetRoundRequest',
};

/// Descriptor for `GetRoundRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRoundRequestDescriptor =
    $convert.base64Decode('Cg9HZXRSb3VuZFJlcXVlc3Q=');

@$core.Deprecated('Use getRoundResponseDescriptor instead')
const GetRoundResponse$json = {
  '1': 'GetRoundResponse',
  '2': [
    {
      '1': 'round',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Round',
      '10': 'round'
    },
  ],
};

/// Descriptor for `GetRoundResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getRoundResponseDescriptor = $convert.base64Decode(
    'ChBHZXRSb3VuZFJlc3BvbnNlEioKBXJvdW5kGAEgASgLMhQudG9rdWx5LmFzay52MS5Sb3VuZF'
    'IFcm91bmQ=');

@$core.Deprecated('Use voteRequestDescriptor instead')
const VoteRequest$json = {
  '1': 'VoteRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `VoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List voteRequestDescriptor = $convert.base64Decode(
    'CgtWb3RlUmVxdWVzdBIXCgdwb2xsX2lkGAEgASgJUgZwb2xsSWQSFwoHdXNlcl9pZBgCIAEoCV'
    'IGdXNlcklk');

@$core.Deprecated('Use voteResponseDescriptor instead')
const VoteResponse$json = {
  '1': 'VoteResponse',
  '2': [
    {
      '1': 'round',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Round',
      '10': 'round'
    },
  ],
};

/// Descriptor for `VoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List voteResponseDescriptor = $convert.base64Decode(
    'CgxWb3RlUmVzcG9uc2USKgoFcm91bmQYASABKAsyFC50b2t1bHkuYXNrLnYxLlJvdW5kUgVyb3'
    'VuZA==');

@$core.Deprecated('Use skipPollRequestDescriptor instead')
const SkipPollRequest$json = {
  '1': 'SkipPollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `SkipPollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List skipPollRequestDescriptor = $convert
    .base64Decode('Cg9Ta2lwUG9sbFJlcXVlc3QSFwoHcG9sbF9pZBgBIAEoCVIGcG9sbElk');

@$core.Deprecated('Use skipPollResponseDescriptor instead')
const SkipPollResponse$json = {
  '1': 'SkipPollResponse',
  '2': [
    {
      '1': 'round',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Round',
      '10': 'round'
    },
  ],
};

/// Descriptor for `SkipPollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List skipPollResponseDescriptor = $convert.base64Decode(
    'ChBTa2lwUG9sbFJlc3BvbnNlEioKBXJvdW5kGAEgASgLMhQudG9rdWx5LmFzay52MS5Sb3VuZF'
    'IFcm91bmQ=');

@$core.Deprecated('Use shufflePollRequestDescriptor instead')
const ShufflePollRequest$json = {
  '1': 'ShufflePollRequest',
  '2': [
    {'1': 'poll_id', '3': 1, '4': 1, '5': 9, '10': 'pollId'},
  ],
};

/// Descriptor for `ShufflePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shufflePollRequestDescriptor =
    $convert.base64Decode(
        'ChJTaHVmZmxlUG9sbFJlcXVlc3QSFwoHcG9sbF9pZBgBIAEoCVIGcG9sbElk');

@$core.Deprecated('Use shufflePollResponseDescriptor instead')
const ShufflePollResponse$json = {
  '1': 'ShufflePollResponse',
  '2': [
    {
      '1': 'round',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Round',
      '10': 'round'
    },
  ],
};

/// Descriptor for `ShufflePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List shufflePollResponseDescriptor = $convert.base64Decode(
    'ChNTaHVmZmxlUG9sbFJlc3BvbnNlEioKBXJvdW5kGAEgASgLMhQudG9rdWx5LmFzay52MS5Sb3'
    'VuZFIFcm91bmQ=');

@$core.Deprecated('Use hintDescriptor instead')
const Hint$json = {
  '1': 'Hint',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.HintKind',
      '10': 'kind'
    },
    {
      '1': 'text',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'text'
    },
    {'1': 'value', '3': 3, '4': 1, '5': 9, '10': 'value'},
  ],
};

/// Descriptor for `Hint`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hintDescriptor = $convert.base64Decode(
    'CgRIaW50EisKBGtpbmQYASABKA4yFy50b2t1bHkuYXNrLnYxLkhpbnRLaW5kUgRraW5kEjMKBH'
    'RleHQYAiABKAsyHy50b2t1bHkuY29tbW9uLnYxLkxvY2FsaXplZFRleHRSBHRleHQSFAoFdmFs'
    'dWUYAyABKAlSBXZhbHVl');

@$core.Deprecated('Use flameDescriptor instead')
const Flame$json = {
  '1': 'Flame',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'question',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PollQuestion',
      '10': 'question'
    },
    {
      '1': 'created_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'seen', '3': 4, '4': 1, '5': 8, '10': 'seen'},
    {
      '1': 'hints',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.Hint',
      '10': 'hints'
    },
    {'1': 'next_hint_price', '3': 6, '4': 1, '5': 3, '10': 'nextHintPrice'},
  ],
};

/// Descriptor for `Flame`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List flameDescriptor = $convert.base64Decode(
    'CgVGbGFtZRIOCgJpZBgBIAEoCVICaWQSNwoIcXVlc3Rpb24YAiABKAsyGy50b2t1bHkuYXNrLn'
    'YxLlBvbGxRdWVzdGlvblIIcXVlc3Rpb24SOQoKY3JlYXRlZF9hdBgDIAEoCzIaLmdvb2dsZS5w'
    'cm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBISCgRzZWVuGAQgASgIUgRzZWVuEikKBWhpbn'
    'RzGAUgAygLMhMudG9rdWx5LmFzay52MS5IaW50UgVoaW50cxImCg9uZXh0X2hpbnRfcHJpY2UY'
    'BiABKANSDW5leHRIaW50UHJpY2U=');

@$core.Deprecated('Use listFlamesRequestDescriptor instead')
const ListFlamesRequest$json = {
  '1': 'ListFlamesRequest',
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

/// Descriptor for `ListFlamesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFlamesRequestDescriptor = $convert.base64Decode(
    'ChFMaXN0RmxhbWVzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYW'
    'dlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listFlamesResponseDescriptor instead')
const ListFlamesResponse$json = {
  '1': 'ListFlamesResponse',
  '2': [
    {
      '1': 'flames',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.Flame',
      '10': 'flames'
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

/// Descriptor for `ListFlamesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFlamesResponseDescriptor = $convert.base64Decode(
    'ChJMaXN0RmxhbWVzUmVzcG9uc2USLAoGZmxhbWVzGAEgAygLMhQudG9rdWx5LmFzay52MS5GbG'
    'FtZVIGZmxhbWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRw'
    'YWdl');

@$core.Deprecated('Use questionCountDescriptor instead')
const QuestionCount$json = {
  '1': 'QuestionCount',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PollQuestion',
      '10': 'question'
    },
    {'1': 'count', '3': 2, '4': 1, '5': 5, '10': 'count'},
  ],
};

/// Descriptor for `QuestionCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List questionCountDescriptor = $convert.base64Decode(
    'Cg1RdWVzdGlvbkNvdW50EjcKCHF1ZXN0aW9uGAEgASgLMhsudG9rdWx5LmFzay52MS5Qb2xsUX'
    'Vlc3Rpb25SCHF1ZXN0aW9uEhQKBWNvdW50GAIgASgFUgVjb3VudA==');

@$core.Deprecated('Use flameSummaryDescriptor instead')
const FlameSummary$json = {
  '1': 'FlameSummary',
  '2': [
    {'1': 'total', '3': 1, '4': 1, '5': 5, '10': 'total'},
    {'1': 'unseen', '3': 2, '4': 1, '5': 5, '10': 'unseen'},
    {'1': 'this_week', '3': 3, '4': 1, '5': 5, '10': 'thisWeek'},
    {
      '1': 'top_questions',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.QuestionCount',
      '10': 'topQuestions'
    },
  ],
};

/// Descriptor for `FlameSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List flameSummaryDescriptor = $convert.base64Decode(
    'CgxGbGFtZVN1bW1hcnkSFAoFdG90YWwYASABKAVSBXRvdGFsEhYKBnVuc2VlbhgCIAEoBVIGdW'
    '5zZWVuEhsKCXRoaXNfd2VlaxgDIAEoBVIIdGhpc1dlZWsSQQoNdG9wX3F1ZXN0aW9ucxgEIAMo'
    'CzIcLnRva3VseS5hc2sudjEuUXVlc3Rpb25Db3VudFIMdG9wUXVlc3Rpb25z');

@$core.Deprecated('Use getFlameSummaryRequestDescriptor instead')
const GetFlameSummaryRequest$json = {
  '1': 'GetFlameSummaryRequest',
};

/// Descriptor for `GetFlameSummaryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFlameSummaryRequestDescriptor =
    $convert.base64Decode('ChZHZXRGbGFtZVN1bW1hcnlSZXF1ZXN0');

@$core.Deprecated('Use getFlameSummaryResponseDescriptor instead')
const GetFlameSummaryResponse$json = {
  '1': 'GetFlameSummaryResponse',
  '2': [
    {
      '1': 'summary',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.FlameSummary',
      '10': 'summary'
    },
  ],
};

/// Descriptor for `GetFlameSummaryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFlameSummaryResponseDescriptor =
    $convert.base64Decode(
        'ChdHZXRGbGFtZVN1bW1hcnlSZXNwb25zZRI1CgdzdW1tYXJ5GAEgASgLMhsudG9rdWx5LmFzay'
        '52MS5GbGFtZVN1bW1hcnlSB3N1bW1hcnk=');

@$core.Deprecated('Use markFlamesSeenRequestDescriptor instead')
const MarkFlamesSeenRequest$json = {
  '1': 'MarkFlamesSeenRequest',
  '2': [
    {'1': 'flame_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'flameIds'},
    {'1': 'all', '3': 2, '4': 1, '5': 8, '10': 'all'},
  ],
};

/// Descriptor for `MarkFlamesSeenRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markFlamesSeenRequestDescriptor = $convert.base64Decode(
    'ChVNYXJrRmxhbWVzU2VlblJlcXVlc3QSNQoJZmxhbWVfaWRzGAEgAygJQhi6SAWSAQIQZIK1GA'
    'xUT09fTUFOWV9JRFNSCGZsYW1lSWRzEhAKA2FsbBgCIAEoCFIDYWxs');

@$core.Deprecated('Use markFlamesSeenResponseDescriptor instead')
const MarkFlamesSeenResponse$json = {
  '1': 'MarkFlamesSeenResponse',
  '2': [
    {'1': 'unseen', '3': 1, '4': 1, '5': 5, '10': 'unseen'},
  ],
};

/// Descriptor for `MarkFlamesSeenResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markFlamesSeenResponseDescriptor =
    $convert.base64Decode(
        'ChZNYXJrRmxhbWVzU2VlblJlc3BvbnNlEhYKBnVuc2VlbhgBIAEoBVIGdW5zZWVu');

@$core.Deprecated('Use buyHintRequestDescriptor instead')
const BuyHintRequest$json = {
  '1': 'BuyHintRequest',
  '2': [
    {'1': 'flame_id', '3': 1, '4': 1, '5': 9, '10': 'flameId'},
    {'1': 'idempotency_key', '3': 2, '4': 1, '5': 9, '10': 'idempotencyKey'},
  ],
};

/// Descriptor for `BuyHintRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List buyHintRequestDescriptor = $convert.base64Decode(
    'Cg5CdXlIaW50UmVxdWVzdBIZCghmbGFtZV9pZBgBIAEoCVIHZmxhbWVJZBInCg9pZGVtcG90ZW'
    '5jeV9rZXkYAiABKAlSDmlkZW1wb3RlbmN5S2V5');

@$core.Deprecated('Use buyHintResponseDescriptor instead')
const BuyHintResponse$json = {
  '1': 'BuyHintResponse',
  '2': [
    {
      '1': 'flame',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Flame',
      '10': 'flame'
    },
    {
      '1': 'hint',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Hint',
      '10': 'hint'
    },
    {'1': 'coins_spent', '3': 3, '4': 1, '5': 3, '10': 'coinsSpent'},
  ],
};

/// Descriptor for `BuyHintResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List buyHintResponseDescriptor = $convert.base64Decode(
    'Cg9CdXlIaW50UmVzcG9uc2USKgoFZmxhbWUYASABKAsyFC50b2t1bHkuYXNrLnYxLkZsYW1lUg'
    'VmbGFtZRInCgRoaW50GAIgASgLMhMudG9rdWx5LmFzay52MS5IaW50UgRoaW50Eh8KC2NvaW5z'
    'X3NwZW50GAMgASgDUgpjb2luc1NwZW50');

@$core.Deprecated('Use topFlameEntryDescriptor instead')
const TopFlameEntry$json = {
  '1': 'TopFlameEntry',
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
    {'1': 'rank', '3': 3, '4': 1, '5': 5, '10': 'rank'},
  ],
};

/// Descriptor for `TopFlameEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List topFlameEntryDescriptor = $convert.base64Decode(
    'Cg1Ub3BGbGFtZUVudHJ5EjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW'
    '1tYXJ5UgR1c2VyEhQKBWNvdW50GAIgASgFUgVjb3VudBISCgRyYW5rGAMgASgFUgRyYW5r');

@$core.Deprecated('Use getTopFlamesRequestDescriptor instead')
const GetTopFlamesRequest$json = {
  '1': 'GetTopFlamesRequest',
};

/// Descriptor for `GetTopFlamesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTopFlamesRequestDescriptor =
    $convert.base64Decode('ChNHZXRUb3BGbGFtZXNSZXF1ZXN0');

@$core.Deprecated('Use getTopFlamesResponseDescriptor instead')
const GetTopFlamesResponse$json = {
  '1': 'GetTopFlamesResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.TopFlameEntry',
      '10': 'entries'
    },
    {
      '1': 'week_start',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'weekStart'
    },
    {'1': 'my_count', '3': 3, '4': 1, '5': 5, '10': 'myCount'},
  ],
};

/// Descriptor for `GetTopFlamesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getTopFlamesResponseDescriptor = $convert.base64Decode(
    'ChRHZXRUb3BGbGFtZXNSZXNwb25zZRI2CgdlbnRyaWVzGAEgAygLMhwudG9rdWx5LmFzay52MS'
    '5Ub3BGbGFtZUVudHJ5UgdlbnRyaWVzEjkKCndlZWtfc3RhcnQYAiABKAsyGi5nb29nbGUucHJv'
    'dG9idWYuVGltZXN0YW1wUgl3ZWVrU3RhcnQSGQoIbXlfY291bnQYAyABKAVSB215Q291bnQ=');

@$core.Deprecated('Use senderRecordDescriptor instead')
const SenderRecord$json = {
  '1': 'SenderRecord',
  '2': [
    {
      '1': 'sender',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'sender'
    },
    {
      '1': 'recipient',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'recipient'
    },
    {'1': 'signed', '3': 3, '4': 1, '5': 8, '10': 'signed'},
    {'1': 'dropped', '3': 4, '4': 1, '5': 8, '10': 'dropped'},
    {'1': 'sender_banned', '3': 5, '4': 1, '5': 8, '10': 'senderBanned'},
    {
      '1': 'created_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `SenderRecord`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List senderRecordDescriptor = $convert.base64Decode(
    'CgxTZW5kZXJSZWNvcmQSNQoGc2VuZGVyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3'
    'VtbWFyeVIGc2VuZGVyEjsKCXJlY2lwaWVudBgCIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNl'
    'clN1bW1hcnlSCXJlY2lwaWVudBIWCgZzaWduZWQYAyABKAhSBnNpZ25lZBIYCgdkcm9wcGVkGA'
    'QgASgIUgdkcm9wcGVkEiMKDXNlbmRlcl9iYW5uZWQYBSABKAhSDHNlbmRlckJhbm5lZBI5Cgpj'
    'cmVhdGVkX2F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0');

@$core.Deprecated('Use inspectQuestionRequestDescriptor instead')
const InspectQuestionRequest$json = {
  '1': 'InspectQuestionRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
  ],
};

/// Descriptor for `InspectQuestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inspectQuestionRequestDescriptor =
    $convert.base64Decode(
        'ChZJbnNwZWN0UXVlc3Rpb25SZXF1ZXN0Eh8KC3F1ZXN0aW9uX2lkGAEgASgJUgpxdWVzdGlvbk'
        'lk');

@$core.Deprecated('Use inspectQuestionResponseDescriptor instead')
const InspectQuestionResponse$json = {
  '1': 'InspectQuestionResponse',
  '2': [
    {
      '1': 'record',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.SenderRecord',
      '10': 'record'
    },
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'image',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {
      '1': 'folder',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.ask.v1.QuestionFolder',
      '10': 'folder'
    },
    {
      '1': 'answer',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Answer',
      '10': 'answer'
    },
    {
      '1': 'removed_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'removedAt'
    },
  ],
};

/// Descriptor for `InspectQuestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inspectQuestionResponseDescriptor = $convert.base64Decode(
    'ChdJbnNwZWN0UXVlc3Rpb25SZXNwb25zZRIzCgZyZWNvcmQYASABKAsyGy50b2t1bHkuYXNrLn'
    'YxLlNlbmRlclJlY29yZFIGcmVjb3JkEhIKBHRleHQYAiABKAlSBHRleHQSLQoFaW1hZ2UYAyAB'
    'KAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUgVpbWFnZRI1CgZmb2xkZXIYBCABKA4yHS50b2'
    't1bHkuYXNrLnYxLlF1ZXN0aW9uRm9sZGVyUgZmb2xkZXISLQoGYW5zd2VyGAUgASgLMhUudG9r'
    'dWx5LmFzay52MS5BbnN3ZXJSBmFuc3dlchI5CgpyZW1vdmVkX2F0GAYgASgLMhouZ29vZ2xlLn'
    'Byb3RvYnVmLlRpbWVzdGFtcFIJcmVtb3ZlZEF0');

@$core.Deprecated('Use inspectPromptResponseRequestDescriptor instead')
const InspectPromptResponseRequest$json = {
  '1': 'InspectPromptResponseRequest',
  '2': [
    {'1': 'response_id', '3': 1, '4': 1, '5': 9, '10': 'responseId'},
  ],
};

/// Descriptor for `InspectPromptResponseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inspectPromptResponseRequestDescriptor =
    $convert.base64Decode(
        'ChxJbnNwZWN0UHJvbXB0UmVzcG9uc2VSZXF1ZXN0Eh8KC3Jlc3BvbnNlX2lkGAEgASgJUgpyZX'
        'Nwb25zZUlk');

@$core.Deprecated('Use inspectPromptResponseResponseDescriptor instead')
const InspectPromptResponseResponse$json = {
  '1': 'InspectPromptResponseResponse',
  '2': [
    {
      '1': 'record',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.SenderRecord',
      '10': 'record'
    },
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'prompt_id', '3': 3, '4': 1, '5': 9, '10': 'promptId'},
    {'1': 'prompt_text', '3': 4, '4': 1, '5': 9, '10': 'promptText'},
    {'1': 'published', '3': 5, '4': 1, '5': 8, '10': 'published'},
    {'1': 'held', '3': 6, '4': 1, '5': 8, '10': 'held'},
    {
      '1': 'removed_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'removedAt'
    },
    {
      '1': 'image',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
  ],
};

/// Descriptor for `InspectPromptResponseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inspectPromptResponseResponseDescriptor = $convert.base64Decode(
    'Ch1JbnNwZWN0UHJvbXB0UmVzcG9uc2VSZXNwb25zZRIzCgZyZWNvcmQYASABKAsyGy50b2t1bH'
    'kuYXNrLnYxLlNlbmRlclJlY29yZFIGcmVjb3JkEhIKBHRleHQYAiABKAlSBHRleHQSGwoJcHJv'
    'bXB0X2lkGAMgASgJUghwcm9tcHRJZBIfCgtwcm9tcHRfdGV4dBgEIAEoCVIKcHJvbXB0VGV4dB'
    'IcCglwdWJsaXNoZWQYBSABKAhSCXB1Ymxpc2hlZBISCgRoZWxkGAYgASgIUgRoZWxkEjkKCnJl'
    'bW92ZWRfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglyZW1vdmVkQXQSLQ'
    'oFaW1hZ2UYCCABKAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUgVpbWFnZQ==');

@$core.Deprecated('Use inspectFlameRequestDescriptor instead')
const InspectFlameRequest$json = {
  '1': 'InspectFlameRequest',
  '2': [
    {'1': 'flame_id', '3': 1, '4': 1, '5': 9, '10': 'flameId'},
  ],
};

/// Descriptor for `InspectFlameRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inspectFlameRequestDescriptor =
    $convert.base64Decode(
        'ChNJbnNwZWN0RmxhbWVSZXF1ZXN0EhkKCGZsYW1lX2lkGAEgASgJUgdmbGFtZUlk');

@$core.Deprecated('Use inspectFlameResponseDescriptor instead')
const InspectFlameResponse$json = {
  '1': 'InspectFlameResponse',
  '2': [
    {
      '1': 'record',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.SenderRecord',
      '10': 'record'
    },
    {
      '1': 'question',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PollQuestion',
      '10': 'question'
    },
    {'1': 'hints_bought', '3': 3, '4': 1, '5': 5, '10': 'hintsBought'},
  ],
};

/// Descriptor for `InspectFlameResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inspectFlameResponseDescriptor = $convert.base64Decode(
    'ChRJbnNwZWN0RmxhbWVSZXNwb25zZRIzCgZyZWNvcmQYASABKAsyGy50b2t1bHkuYXNrLnYxLl'
    'NlbmRlclJlY29yZFIGcmVjb3JkEjcKCHF1ZXN0aW9uGAIgASgLMhsudG9rdWx5LmFzay52MS5Q'
    'b2xsUXVlc3Rpb25SCHF1ZXN0aW9uEiEKDGhpbnRzX2JvdWdodBgDIAEoBVILaGludHNCb3VnaH'
    'Q=');

@$core.Deprecated('Use pollQuestionEntryDescriptor instead')
const PollQuestionEntry$json = {
  '1': 'PollQuestionEntry',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PollQuestion',
      '10': 'question'
    },
    {'1': 'enabled', '3': 2, '4': 1, '5': 8, '10': 'enabled'},
    {'1': 'built_in', '3': 3, '4': 1, '5': 8, '10': 'builtIn'},
    {'1': 'use_count', '3': 4, '4': 1, '5': 3, '10': 'useCount'},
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

/// Descriptor for `PollQuestionEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollQuestionEntryDescriptor = $convert.base64Decode(
    'ChFQb2xsUXVlc3Rpb25FbnRyeRI3CghxdWVzdGlvbhgBIAEoCzIbLnRva3VseS5hc2sudjEuUG'
    '9sbFF1ZXN0aW9uUghxdWVzdGlvbhIYCgdlbmFibGVkGAIgASgIUgdlbmFibGVkEhkKCGJ1aWx0'
    'X2luGAMgASgIUgdidWlsdEluEhsKCXVzZV9jb3VudBgEIAEoA1IIdXNlQ291bnQSOQoKY3JlYX'
    'RlZF9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use listPollQuestionsRequestDescriptor instead')
const ListPollQuestionsRequest$json = {
  '1': 'ListPollQuestionsRequest',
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

/// Descriptor for `ListPollQuestionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPollQuestionsRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0UG9sbFF1ZXN0aW9uc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listPollQuestionsResponseDescriptor instead')
const ListPollQuestionsResponse$json = {
  '1': 'ListPollQuestionsResponse',
  '2': [
    {
      '1': 'questions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.ask.v1.PollQuestionEntry',
      '10': 'questions'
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

/// Descriptor for `ListPollQuestionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPollQuestionsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0UG9sbFF1ZXN0aW9uc1Jlc3BvbnNlEj4KCXF1ZXN0aW9ucxgBIAMoCzIgLnRva3VseS'
    '5hc2sudjEuUG9sbFF1ZXN0aW9uRW50cnlSCXF1ZXN0aW9ucxIuCgRwYWdlGAIgASgLMhoudG9r'
    'dWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use addPollQuestionRequestDescriptor instead')
const AddPollQuestionRequest$json = {
  '1': 'AddPollQuestionRequest',
  '2': [
    {
      '1': 'text',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'text'
    },
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
  ],
};

/// Descriptor for `AddPollQuestionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addPollQuestionRequestDescriptor =
    $convert.base64Decode(
        'ChZBZGRQb2xsUXVlc3Rpb25SZXF1ZXN0EjMKBHRleHQYASABKAsyHy50b2t1bHkuY29tbW9uLn'
        'YxLkxvY2FsaXplZFRleHRSBHRleHQSFAoFZW1vamkYAiABKAlSBWVtb2pp');

@$core.Deprecated('Use addPollQuestionResponseDescriptor instead')
const AddPollQuestionResponse$json = {
  '1': 'AddPollQuestionResponse',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PollQuestionEntry',
      '10': 'question'
    },
  ],
};

/// Descriptor for `AddPollQuestionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addPollQuestionResponseDescriptor =
    $convert.base64Decode(
        'ChdBZGRQb2xsUXVlc3Rpb25SZXNwb25zZRI8CghxdWVzdGlvbhgBIAEoCzIgLnRva3VseS5hc2'
        'sudjEuUG9sbFF1ZXN0aW9uRW50cnlSCHF1ZXN0aW9u');

@$core.Deprecated('Use setPollQuestionEnabledRequestDescriptor instead')
const SetPollQuestionEnabledRequest$json = {
  '1': 'SetPollQuestionEnabledRequest',
  '2': [
    {'1': 'question_id', '3': 1, '4': 1, '5': 9, '10': 'questionId'},
    {'1': 'enabled', '3': 2, '4': 1, '5': 8, '10': 'enabled'},
  ],
};

/// Descriptor for `SetPollQuestionEnabledRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPollQuestionEnabledRequestDescriptor =
    $convert.base64Decode(
        'Ch1TZXRQb2xsUXVlc3Rpb25FbmFibGVkUmVxdWVzdBIfCgtxdWVzdGlvbl9pZBgBIAEoCVIKcX'
        'Vlc3Rpb25JZBIYCgdlbmFibGVkGAIgASgIUgdlbmFibGVk');

@$core.Deprecated('Use setPollQuestionEnabledResponseDescriptor instead')
const SetPollQuestionEnabledResponse$json = {
  '1': 'SetPollQuestionEnabledResponse',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PollQuestionEntry',
      '10': 'question'
    },
  ],
};

/// Descriptor for `SetPollQuestionEnabledResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setPollQuestionEnabledResponseDescriptor =
    $convert.base64Decode(
        'Ch5TZXRQb2xsUXVlc3Rpb25FbmFibGVkUmVzcG9uc2USPAoIcXVlc3Rpb24YASABKAsyIC50b2'
        't1bHkuYXNrLnYxLlBvbGxRdWVzdGlvbkVudHJ5UghxdWVzdGlvbg==');

@$core.Deprecated('Use askEventDescriptor instead')
const AskEvent$json = {
  '1': 'AskEvent',
  '2': [
    {
      '1': 'question_received',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.QuestionReceived',
      '9': 0,
      '10': 'questionReceived'
    },
    {
      '1': 'question_answered',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.QuestionAnswered',
      '9': 0,
      '10': 'questionAnswered'
    },
    {
      '1': 'flame_received',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.FlameReceived',
      '9': 0,
      '10': 'flameReceived'
    },
    {
      '1': 'prompt_response_received',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponseReceived',
      '9': 0,
      '10': 'promptResponseReceived'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `AskEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List askEventDescriptor = $convert.base64Decode(
    'CghBc2tFdmVudBJOChFxdWVzdGlvbl9yZWNlaXZlZBgBIAEoCzIfLnRva3VseS5hc2sudjEuUX'
    'Vlc3Rpb25SZWNlaXZlZEgAUhBxdWVzdGlvblJlY2VpdmVkEk4KEXF1ZXN0aW9uX2Fuc3dlcmVk'
    'GAIgASgLMh8udG9rdWx5LmFzay52MS5RdWVzdGlvbkFuc3dlcmVkSABSEHF1ZXN0aW9uQW5zd2'
    'VyZWQSRQoOZmxhbWVfcmVjZWl2ZWQYAyABKAsyHC50b2t1bHkuYXNrLnYxLkZsYW1lUmVjZWl2'
    'ZWRIAFINZmxhbWVSZWNlaXZlZBJhChhwcm9tcHRfcmVzcG9uc2VfcmVjZWl2ZWQYBCABKAsyJS'
    '50b2t1bHkuYXNrLnYxLlByb21wdFJlc3BvbnNlUmVjZWl2ZWRIAFIWcHJvbXB0UmVzcG9uc2VS'
    'ZWNlaXZlZEIHCgVldmVudA==');

@$core.Deprecated('Use questionReceivedDescriptor instead')
const QuestionReceived$json = {
  '1': 'QuestionReceived',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'question'
    },
    {
      '1': 'counts',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.InboxCounts',
      '10': 'counts'
    },
  ],
};

/// Descriptor for `QuestionReceived`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List questionReceivedDescriptor = $convert.base64Decode(
    'ChBRdWVzdGlvblJlY2VpdmVkEjMKCHF1ZXN0aW9uGAEgASgLMhcudG9rdWx5LmFzay52MS5RdW'
    'VzdGlvblIIcXVlc3Rpb24SMgoGY291bnRzGAIgASgLMhoudG9rdWx5LmFzay52MS5JbmJveENv'
    'dW50c1IGY291bnRz');

@$core.Deprecated('Use questionAnsweredDescriptor instead')
const QuestionAnswered$json = {
  '1': 'QuestionAnswered',
  '2': [
    {
      '1': 'question',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Question',
      '10': 'question'
    },
  ],
};

/// Descriptor for `QuestionAnswered`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List questionAnsweredDescriptor = $convert.base64Decode(
    'ChBRdWVzdGlvbkFuc3dlcmVkEjMKCHF1ZXN0aW9uGAEgASgLMhcudG9rdWx5LmFzay52MS5RdW'
    'VzdGlvblIIcXVlc3Rpb24=');

@$core.Deprecated('Use flameReceivedDescriptor instead')
const FlameReceived$json = {
  '1': 'FlameReceived',
  '2': [
    {
      '1': 'flame',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Flame',
      '10': 'flame'
    },
    {'1': 'unseen', '3': 2, '4': 1, '5': 5, '10': 'unseen'},
  ],
};

/// Descriptor for `FlameReceived`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List flameReceivedDescriptor = $convert.base64Decode(
    'Cg1GbGFtZVJlY2VpdmVkEioKBWZsYW1lGAEgASgLMhQudG9rdWx5LmFzay52MS5GbGFtZVIFZm'
    'xhbWUSFgoGdW5zZWVuGAIgASgFUgZ1bnNlZW4=');

@$core.Deprecated('Use promptResponseReceivedDescriptor instead')
const PromptResponseReceived$json = {
  '1': 'PromptResponseReceived',
  '2': [
    {
      '1': 'response',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.PromptResponse',
      '10': 'response'
    },
    {
      '1': 'prompt',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.ask.v1.Prompt',
      '10': 'prompt'
    },
  ],
};

/// Descriptor for `PromptResponseReceived`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List promptResponseReceivedDescriptor = $convert.base64Decode(
    'ChZQcm9tcHRSZXNwb25zZVJlY2VpdmVkEjkKCHJlc3BvbnNlGAEgASgLMh0udG9rdWx5LmFzay'
    '52MS5Qcm9tcHRSZXNwb25zZVIIcmVzcG9uc2USLQoGcHJvbXB0GAIgASgLMhUudG9rdWx5LmFz'
    'ay52MS5Qcm9tcHRSBnByb21wdA==');

const $core.Map<$core.String, $core.dynamic> QuestionBoxServiceBase$json = {
  '1': 'QuestionBoxService',
  '2': [
    {
      '1': 'GetSettings',
      '2': '.tokuly.ask.v1.GetSettingsRequest',
      '3': '.tokuly.ask.v1.GetSettingsResponse'
    },
    {
      '1': 'UpdateSettings',
      '2': '.tokuly.ask.v1.UpdateSettingsRequest',
      '3': '.tokuly.ask.v1.UpdateSettingsResponse'
    },
    {
      '1': 'GetBox',
      '2': '.tokuly.ask.v1.GetBoxRequest',
      '3': '.tokuly.ask.v1.GetBoxResponse'
    },
    {
      '1': 'AskQuestion',
      '2': '.tokuly.ask.v1.AskQuestionRequest',
      '3': '.tokuly.ask.v1.AskQuestionResponse'
    },
    {
      '1': 'ListAskedQuestions',
      '2': '.tokuly.ask.v1.ListAskedQuestionsRequest',
      '3': '.tokuly.ask.v1.ListAskedQuestionsResponse'
    },
    {
      '1': 'WithdrawQuestion',
      '2': '.tokuly.ask.v1.WithdrawQuestionRequest',
      '3': '.tokuly.ask.v1.WithdrawQuestionResponse'
    },
    {
      '1': 'ListInbox',
      '2': '.tokuly.ask.v1.ListInboxRequest',
      '3': '.tokuly.ask.v1.ListInboxResponse'
    },
    {
      '1': 'GetInboxCounts',
      '2': '.tokuly.ask.v1.GetInboxCountsRequest',
      '3': '.tokuly.ask.v1.GetInboxCountsResponse'
    },
    {
      '1': 'MarkQuestionsRead',
      '2': '.tokuly.ask.v1.MarkQuestionsReadRequest',
      '3': '.tokuly.ask.v1.MarkQuestionsReadResponse'
    },
    {
      '1': 'MoveQuestion',
      '2': '.tokuly.ask.v1.MoveQuestionRequest',
      '3': '.tokuly.ask.v1.MoveQuestionResponse'
    },
    {
      '1': 'DeleteQuestion',
      '2': '.tokuly.ask.v1.DeleteQuestionRequest',
      '3': '.tokuly.ask.v1.DeleteQuestionResponse'
    },
    {
      '1': 'AnswerQuestion',
      '2': '.tokuly.ask.v1.AnswerQuestionRequest',
      '3': '.tokuly.ask.v1.AnswerQuestionResponse'
    },
    {
      '1': 'UpdateAnswer',
      '2': '.tokuly.ask.v1.UpdateAnswerRequest',
      '3': '.tokuly.ask.v1.UpdateAnswerResponse'
    },
    {
      '1': 'DeleteAnswer',
      '2': '.tokuly.ask.v1.DeleteAnswerRequest',
      '3': '.tokuly.ask.v1.DeleteAnswerResponse'
    },
    {
      '1': 'ListAnswers',
      '2': '.tokuly.ask.v1.ListAnswersRequest',
      '3': '.tokuly.ask.v1.ListAnswersResponse'
    },
    {
      '1': 'GetQuestion',
      '2': '.tokuly.ask.v1.GetQuestionRequest',
      '3': '.tokuly.ask.v1.GetQuestionResponse'
    },
    {
      '1': 'BlockSender',
      '2': '.tokuly.ask.v1.BlockSenderRequest',
      '3': '.tokuly.ask.v1.BlockSenderResponse'
    },
    {
      '1': 'ListSenderBlocks',
      '2': '.tokuly.ask.v1.ListSenderBlocksRequest',
      '3': '.tokuly.ask.v1.ListSenderBlocksResponse'
    },
    {
      '1': 'UnblockSender',
      '2': '.tokuly.ask.v1.UnblockSenderRequest',
      '3': '.tokuly.ask.v1.UnblockSenderResponse'
    },
  ],
};

@$core.Deprecated('Use questionBoxServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    QuestionBoxServiceBase$messageJson = {
  '.tokuly.ask.v1.GetSettingsRequest': GetSettingsRequest$json,
  '.tokuly.ask.v1.GetSettingsResponse': GetSettingsResponse$json,
  '.tokuly.ask.v1.Settings': Settings$json,
  '.tokuly.ask.v1.UpdateSettingsRequest': UpdateSettingsRequest$json,
  '.tokuly.ask.v1.MutedWords': MutedWords$json,
  '.tokuly.ask.v1.UpdateSettingsResponse': UpdateSettingsResponse$json,
  '.tokuly.ask.v1.GetBoxRequest': GetBoxRequest$json,
  '.tokuly.ask.v1.GetBoxResponse': GetBoxResponse$json,
  '.tokuly.ask.v1.QuestionBox': QuestionBox$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.ask.v1.AskQuestionRequest': AskQuestionRequest$json,
  '.tokuly.ask.v1.AskQuestionResponse': AskQuestionResponse$json,
  '.tokuly.ask.v1.Question': Question$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.ask.v1.Answer': Answer$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.ask.v1.ListAskedQuestionsRequest': ListAskedQuestionsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.ask.v1.ListAskedQuestionsResponse': ListAskedQuestionsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.ask.v1.WithdrawQuestionRequest': WithdrawQuestionRequest$json,
  '.tokuly.ask.v1.WithdrawQuestionResponse': WithdrawQuestionResponse$json,
  '.tokuly.ask.v1.ListInboxRequest': ListInboxRequest$json,
  '.tokuly.ask.v1.ListInboxResponse': ListInboxResponse$json,
  '.tokuly.ask.v1.GetInboxCountsRequest': GetInboxCountsRequest$json,
  '.tokuly.ask.v1.GetInboxCountsResponse': GetInboxCountsResponse$json,
  '.tokuly.ask.v1.InboxCounts': InboxCounts$json,
  '.tokuly.ask.v1.MarkQuestionsReadRequest': MarkQuestionsReadRequest$json,
  '.tokuly.ask.v1.MarkQuestionsReadResponse': MarkQuestionsReadResponse$json,
  '.tokuly.ask.v1.MoveQuestionRequest': MoveQuestionRequest$json,
  '.tokuly.ask.v1.MoveQuestionResponse': MoveQuestionResponse$json,
  '.tokuly.ask.v1.DeleteQuestionRequest': DeleteQuestionRequest$json,
  '.tokuly.ask.v1.DeleteQuestionResponse': DeleteQuestionResponse$json,
  '.tokuly.ask.v1.AnswerQuestionRequest': AnswerQuestionRequest$json,
  '.tokuly.ask.v1.AnswerQuestionResponse': AnswerQuestionResponse$json,
  '.tokuly.ask.v1.UpdateAnswerRequest': UpdateAnswerRequest$json,
  '.tokuly.ask.v1.UpdateAnswerResponse': UpdateAnswerResponse$json,
  '.tokuly.ask.v1.DeleteAnswerRequest': DeleteAnswerRequest$json,
  '.tokuly.ask.v1.DeleteAnswerResponse': DeleteAnswerResponse$json,
  '.tokuly.ask.v1.ListAnswersRequest': ListAnswersRequest$json,
  '.tokuly.ask.v1.ListAnswersResponse': ListAnswersResponse$json,
  '.tokuly.ask.v1.GetQuestionRequest': GetQuestionRequest$json,
  '.tokuly.ask.v1.GetQuestionResponse': GetQuestionResponse$json,
  '.tokuly.ask.v1.BlockSenderRequest': BlockSenderRequest$json,
  '.tokuly.ask.v1.BlockSenderResponse': BlockSenderResponse$json,
  '.tokuly.ask.v1.SenderBlock': SenderBlock$json,
  '.tokuly.ask.v1.ListSenderBlocksRequest': ListSenderBlocksRequest$json,
  '.tokuly.ask.v1.ListSenderBlocksResponse': ListSenderBlocksResponse$json,
  '.tokuly.ask.v1.UnblockSenderRequest': UnblockSenderRequest$json,
  '.tokuly.ask.v1.UnblockSenderResponse': UnblockSenderResponse$json,
};

/// Descriptor for `QuestionBoxService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List questionBoxServiceDescriptor = $convert.base64Decode(
    'ChJRdWVzdGlvbkJveFNlcnZpY2USVAoLR2V0U2V0dGluZ3MSIS50b2t1bHkuYXNrLnYxLkdldF'
    'NldHRpbmdzUmVxdWVzdBoiLnRva3VseS5hc2sudjEuR2V0U2V0dGluZ3NSZXNwb25zZRJdCg5V'
    'cGRhdGVTZXR0aW5ncxIkLnRva3VseS5hc2sudjEuVXBkYXRlU2V0dGluZ3NSZXF1ZXN0GiUudG'
    '9rdWx5LmFzay52MS5VcGRhdGVTZXR0aW5nc1Jlc3BvbnNlEkUKBkdldEJveBIcLnRva3VseS5h'
    'c2sudjEuR2V0Qm94UmVxdWVzdBodLnRva3VseS5hc2sudjEuR2V0Qm94UmVzcG9uc2USVAoLQX'
    'NrUXVlc3Rpb24SIS50b2t1bHkuYXNrLnYxLkFza1F1ZXN0aW9uUmVxdWVzdBoiLnRva3VseS5h'
    'c2sudjEuQXNrUXVlc3Rpb25SZXNwb25zZRJpChJMaXN0QXNrZWRRdWVzdGlvbnMSKC50b2t1bH'
    'kuYXNrLnYxLkxpc3RBc2tlZFF1ZXN0aW9uc1JlcXVlc3QaKS50b2t1bHkuYXNrLnYxLkxpc3RB'
    'c2tlZFF1ZXN0aW9uc1Jlc3BvbnNlEmMKEFdpdGhkcmF3UXVlc3Rpb24SJi50b2t1bHkuYXNrLn'
    'YxLldpdGhkcmF3UXVlc3Rpb25SZXF1ZXN0GicudG9rdWx5LmFzay52MS5XaXRoZHJhd1F1ZXN0'
    'aW9uUmVzcG9uc2USTgoJTGlzdEluYm94Eh8udG9rdWx5LmFzay52MS5MaXN0SW5ib3hSZXF1ZX'
    'N0GiAudG9rdWx5LmFzay52MS5MaXN0SW5ib3hSZXNwb25zZRJdCg5HZXRJbmJveENvdW50cxIk'
    'LnRva3VseS5hc2sudjEuR2V0SW5ib3hDb3VudHNSZXF1ZXN0GiUudG9rdWx5LmFzay52MS5HZX'
    'RJbmJveENvdW50c1Jlc3BvbnNlEmYKEU1hcmtRdWVzdGlvbnNSZWFkEicudG9rdWx5LmFzay52'
    'MS5NYXJrUXVlc3Rpb25zUmVhZFJlcXVlc3QaKC50b2t1bHkuYXNrLnYxLk1hcmtRdWVzdGlvbn'
    'NSZWFkUmVzcG9uc2USVwoMTW92ZVF1ZXN0aW9uEiIudG9rdWx5LmFzay52MS5Nb3ZlUXVlc3Rp'
    'b25SZXF1ZXN0GiMudG9rdWx5LmFzay52MS5Nb3ZlUXVlc3Rpb25SZXNwb25zZRJdCg5EZWxldG'
    'VRdWVzdGlvbhIkLnRva3VseS5hc2sudjEuRGVsZXRlUXVlc3Rpb25SZXF1ZXN0GiUudG9rdWx5'
    'LmFzay52MS5EZWxldGVRdWVzdGlvblJlc3BvbnNlEl0KDkFuc3dlclF1ZXN0aW9uEiQudG9rdW'
    'x5LmFzay52MS5BbnN3ZXJRdWVzdGlvblJlcXVlc3QaJS50b2t1bHkuYXNrLnYxLkFuc3dlclF1'
    'ZXN0aW9uUmVzcG9uc2USVwoMVXBkYXRlQW5zd2VyEiIudG9rdWx5LmFzay52MS5VcGRhdGVBbn'
    'N3ZXJSZXF1ZXN0GiMudG9rdWx5LmFzay52MS5VcGRhdGVBbnN3ZXJSZXNwb25zZRJXCgxEZWxl'
    'dGVBbnN3ZXISIi50b2t1bHkuYXNrLnYxLkRlbGV0ZUFuc3dlclJlcXVlc3QaIy50b2t1bHkuYX'
    'NrLnYxLkRlbGV0ZUFuc3dlclJlc3BvbnNlElQKC0xpc3RBbnN3ZXJzEiEudG9rdWx5LmFzay52'
    'MS5MaXN0QW5zd2Vyc1JlcXVlc3QaIi50b2t1bHkuYXNrLnYxLkxpc3RBbnN3ZXJzUmVzcG9uc2'
    'USVAoLR2V0UXVlc3Rpb24SIS50b2t1bHkuYXNrLnYxLkdldFF1ZXN0aW9uUmVxdWVzdBoiLnRv'
    'a3VseS5hc2sudjEuR2V0UXVlc3Rpb25SZXNwb25zZRJUCgtCbG9ja1NlbmRlchIhLnRva3VseS'
    '5hc2sudjEuQmxvY2tTZW5kZXJSZXF1ZXN0GiIudG9rdWx5LmFzay52MS5CbG9ja1NlbmRlclJl'
    'c3BvbnNlEmMKEExpc3RTZW5kZXJCbG9ja3MSJi50b2t1bHkuYXNrLnYxLkxpc3RTZW5kZXJCbG'
    '9ja3NSZXF1ZXN0GicudG9rdWx5LmFzay52MS5MaXN0U2VuZGVyQmxvY2tzUmVzcG9uc2USWgoN'
    'VW5ibG9ja1NlbmRlchIjLnRva3VseS5hc2sudjEuVW5ibG9ja1NlbmRlclJlcXVlc3QaJC50b2'
    't1bHkuYXNrLnYxLlVuYmxvY2tTZW5kZXJSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> PromptServiceBase$json = {
  '1': 'PromptService',
  '2': [
    {
      '1': 'CreatePrompt',
      '2': '.tokuly.ask.v1.CreatePromptRequest',
      '3': '.tokuly.ask.v1.CreatePromptResponse'
    },
    {
      '1': 'ClosePrompt',
      '2': '.tokuly.ask.v1.ClosePromptRequest',
      '3': '.tokuly.ask.v1.ClosePromptResponse'
    },
    {
      '1': 'DeletePrompt',
      '2': '.tokuly.ask.v1.DeletePromptRequest',
      '3': '.tokuly.ask.v1.DeletePromptResponse'
    },
    {
      '1': 'GetPrompt',
      '2': '.tokuly.ask.v1.GetPromptRequest',
      '3': '.tokuly.ask.v1.GetPromptResponse'
    },
    {
      '1': 'ListPrompts',
      '2': '.tokuly.ask.v1.ListPromptsRequest',
      '3': '.tokuly.ask.v1.ListPromptsResponse'
    },
    {
      '1': 'ListFriendPrompts',
      '2': '.tokuly.ask.v1.ListFriendPromptsRequest',
      '3': '.tokuly.ask.v1.ListFriendPromptsResponse'
    },
    {
      '1': 'RespondToPrompt',
      '2': '.tokuly.ask.v1.RespondToPromptRequest',
      '3': '.tokuly.ask.v1.RespondToPromptResponse'
    },
    {
      '1': 'ListPromptResponses',
      '2': '.tokuly.ask.v1.ListPromptResponsesRequest',
      '3': '.tokuly.ask.v1.ListPromptResponsesResponse'
    },
    {
      '1': 'ListPublishedResponses',
      '2': '.tokuly.ask.v1.ListPublishedResponsesRequest',
      '3': '.tokuly.ask.v1.ListPublishedResponsesResponse'
    },
    {
      '1': 'SetResponsePublished',
      '2': '.tokuly.ask.v1.SetResponsePublishedRequest',
      '3': '.tokuly.ask.v1.SetResponsePublishedResponse'
    },
    {
      '1': 'ReleaseResponse',
      '2': '.tokuly.ask.v1.ReleaseResponseRequest',
      '3': '.tokuly.ask.v1.ReleaseResponseResponse'
    },
    {
      '1': 'DeleteResponse',
      '2': '.tokuly.ask.v1.DeleteResponseRequest',
      '3': '.tokuly.ask.v1.DeleteResponseResponse'
    },
  ],
};

@$core.Deprecated('Use promptServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PromptServiceBase$messageJson = {
  '.tokuly.ask.v1.CreatePromptRequest': CreatePromptRequest$json,
  '.tokuly.ask.v1.CreatePromptResponse': CreatePromptResponse$json,
  '.tokuly.ask.v1.Prompt': Prompt$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.ask.v1.ClosePromptRequest': ClosePromptRequest$json,
  '.tokuly.ask.v1.ClosePromptResponse': ClosePromptResponse$json,
  '.tokuly.ask.v1.DeletePromptRequest': DeletePromptRequest$json,
  '.tokuly.ask.v1.DeletePromptResponse': DeletePromptResponse$json,
  '.tokuly.ask.v1.GetPromptRequest': GetPromptRequest$json,
  '.tokuly.ask.v1.GetPromptResponse': GetPromptResponse$json,
  '.tokuly.ask.v1.PromptResponse': PromptResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.ask.v1.ListPromptsRequest': ListPromptsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.ask.v1.ListPromptsResponse': ListPromptsResponse$json,
  '.tokuly.ask.v1.ListFriendPromptsRequest': ListFriendPromptsRequest$json,
  '.tokuly.ask.v1.ListFriendPromptsResponse': ListFriendPromptsResponse$json,
  '.tokuly.ask.v1.RespondToPromptRequest': RespondToPromptRequest$json,
  '.tokuly.ask.v1.RespondToPromptResponse': RespondToPromptResponse$json,
  '.tokuly.ask.v1.ListPromptResponsesRequest': ListPromptResponsesRequest$json,
  '.tokuly.ask.v1.ListPromptResponsesResponse':
      ListPromptResponsesResponse$json,
  '.tokuly.ask.v1.ListPublishedResponsesRequest':
      ListPublishedResponsesRequest$json,
  '.tokuly.ask.v1.ListPublishedResponsesResponse':
      ListPublishedResponsesResponse$json,
  '.tokuly.ask.v1.SetResponsePublishedRequest':
      SetResponsePublishedRequest$json,
  '.tokuly.ask.v1.SetResponsePublishedResponse':
      SetResponsePublishedResponse$json,
  '.tokuly.ask.v1.ReleaseResponseRequest': ReleaseResponseRequest$json,
  '.tokuly.ask.v1.ReleaseResponseResponse': ReleaseResponseResponse$json,
  '.tokuly.ask.v1.DeleteResponseRequest': DeleteResponseRequest$json,
  '.tokuly.ask.v1.DeleteResponseResponse': DeleteResponseResponse$json,
};

/// Descriptor for `PromptService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List promptServiceDescriptor = $convert.base64Decode(
    'Cg1Qcm9tcHRTZXJ2aWNlElcKDENyZWF0ZVByb21wdBIiLnRva3VseS5hc2sudjEuQ3JlYXRlUH'
    'JvbXB0UmVxdWVzdBojLnRva3VseS5hc2sudjEuQ3JlYXRlUHJvbXB0UmVzcG9uc2USVAoLQ2xv'
    'c2VQcm9tcHQSIS50b2t1bHkuYXNrLnYxLkNsb3NlUHJvbXB0UmVxdWVzdBoiLnRva3VseS5hc2'
    'sudjEuQ2xvc2VQcm9tcHRSZXNwb25zZRJXCgxEZWxldGVQcm9tcHQSIi50b2t1bHkuYXNrLnYx'
    'LkRlbGV0ZVByb21wdFJlcXVlc3QaIy50b2t1bHkuYXNrLnYxLkRlbGV0ZVByb21wdFJlc3Bvbn'
    'NlEk4KCUdldFByb21wdBIfLnRva3VseS5hc2sudjEuR2V0UHJvbXB0UmVxdWVzdBogLnRva3Vs'
    'eS5hc2sudjEuR2V0UHJvbXB0UmVzcG9uc2USVAoLTGlzdFByb21wdHMSIS50b2t1bHkuYXNrLn'
    'YxLkxpc3RQcm9tcHRzUmVxdWVzdBoiLnRva3VseS5hc2sudjEuTGlzdFByb21wdHNSZXNwb25z'
    'ZRJmChFMaXN0RnJpZW5kUHJvbXB0cxInLnRva3VseS5hc2sudjEuTGlzdEZyaWVuZFByb21wdH'
    'NSZXF1ZXN0GigudG9rdWx5LmFzay52MS5MaXN0RnJpZW5kUHJvbXB0c1Jlc3BvbnNlEmAKD1Jl'
    'c3BvbmRUb1Byb21wdBIlLnRva3VseS5hc2sudjEuUmVzcG9uZFRvUHJvbXB0UmVxdWVzdBomLn'
    'Rva3VseS5hc2sudjEuUmVzcG9uZFRvUHJvbXB0UmVzcG9uc2USbAoTTGlzdFByb21wdFJlc3Bv'
    'bnNlcxIpLnRva3VseS5hc2sudjEuTGlzdFByb21wdFJlc3BvbnNlc1JlcXVlc3QaKi50b2t1bH'
    'kuYXNrLnYxLkxpc3RQcm9tcHRSZXNwb25zZXNSZXNwb25zZRJ1ChZMaXN0UHVibGlzaGVkUmVz'
    'cG9uc2VzEiwudG9rdWx5LmFzay52MS5MaXN0UHVibGlzaGVkUmVzcG9uc2VzUmVxdWVzdBotLn'
    'Rva3VseS5hc2sudjEuTGlzdFB1Ymxpc2hlZFJlc3BvbnNlc1Jlc3BvbnNlEm8KFFNldFJlc3Bv'
    'bnNlUHVibGlzaGVkEioudG9rdWx5LmFzay52MS5TZXRSZXNwb25zZVB1Ymxpc2hlZFJlcXVlc3'
    'QaKy50b2t1bHkuYXNrLnYxLlNldFJlc3BvbnNlUHVibGlzaGVkUmVzcG9uc2USYAoPUmVsZWFz'
    'ZVJlc3BvbnNlEiUudG9rdWx5LmFzay52MS5SZWxlYXNlUmVzcG9uc2VSZXF1ZXN0GiYudG9rdW'
    'x5LmFzay52MS5SZWxlYXNlUmVzcG9uc2VSZXNwb25zZRJdCg5EZWxldGVSZXNwb25zZRIkLnRv'
    'a3VseS5hc2sudjEuRGVsZXRlUmVzcG9uc2VSZXF1ZXN0GiUudG9rdWx5LmFzay52MS5EZWxldG'
    'VSZXNwb25zZVJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> ComplimentServiceBase$json = {
  '1': 'ComplimentService',
  '2': [
    {
      '1': 'GetRound',
      '2': '.tokuly.ask.v1.GetRoundRequest',
      '3': '.tokuly.ask.v1.GetRoundResponse'
    },
    {
      '1': 'Vote',
      '2': '.tokuly.ask.v1.VoteRequest',
      '3': '.tokuly.ask.v1.VoteResponse'
    },
    {
      '1': 'SkipPoll',
      '2': '.tokuly.ask.v1.SkipPollRequest',
      '3': '.tokuly.ask.v1.SkipPollResponse'
    },
    {
      '1': 'ShufflePoll',
      '2': '.tokuly.ask.v1.ShufflePollRequest',
      '3': '.tokuly.ask.v1.ShufflePollResponse'
    },
    {
      '1': 'ListFlames',
      '2': '.tokuly.ask.v1.ListFlamesRequest',
      '3': '.tokuly.ask.v1.ListFlamesResponse'
    },
    {
      '1': 'GetFlameSummary',
      '2': '.tokuly.ask.v1.GetFlameSummaryRequest',
      '3': '.tokuly.ask.v1.GetFlameSummaryResponse'
    },
    {
      '1': 'MarkFlamesSeen',
      '2': '.tokuly.ask.v1.MarkFlamesSeenRequest',
      '3': '.tokuly.ask.v1.MarkFlamesSeenResponse'
    },
    {
      '1': 'BuyHint',
      '2': '.tokuly.ask.v1.BuyHintRequest',
      '3': '.tokuly.ask.v1.BuyHintResponse'
    },
    {
      '1': 'GetTopFlames',
      '2': '.tokuly.ask.v1.GetTopFlamesRequest',
      '3': '.tokuly.ask.v1.GetTopFlamesResponse'
    },
  ],
};

@$core.Deprecated('Use complimentServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ComplimentServiceBase$messageJson = {
  '.tokuly.ask.v1.GetRoundRequest': GetRoundRequest$json,
  '.tokuly.ask.v1.GetRoundResponse': GetRoundResponse$json,
  '.tokuly.ask.v1.Round': Round$json,
  '.tokuly.ask.v1.Poll': Poll$json,
  '.tokuly.ask.v1.PollQuestion': PollQuestion$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.ask.v1.VoteRequest': VoteRequest$json,
  '.tokuly.ask.v1.VoteResponse': VoteResponse$json,
  '.tokuly.ask.v1.SkipPollRequest': SkipPollRequest$json,
  '.tokuly.ask.v1.SkipPollResponse': SkipPollResponse$json,
  '.tokuly.ask.v1.ShufflePollRequest': ShufflePollRequest$json,
  '.tokuly.ask.v1.ShufflePollResponse': ShufflePollResponse$json,
  '.tokuly.ask.v1.ListFlamesRequest': ListFlamesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.ask.v1.ListFlamesResponse': ListFlamesResponse$json,
  '.tokuly.ask.v1.Flame': Flame$json,
  '.tokuly.ask.v1.Hint': Hint$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.ask.v1.GetFlameSummaryRequest': GetFlameSummaryRequest$json,
  '.tokuly.ask.v1.GetFlameSummaryResponse': GetFlameSummaryResponse$json,
  '.tokuly.ask.v1.FlameSummary': FlameSummary$json,
  '.tokuly.ask.v1.QuestionCount': QuestionCount$json,
  '.tokuly.ask.v1.MarkFlamesSeenRequest': MarkFlamesSeenRequest$json,
  '.tokuly.ask.v1.MarkFlamesSeenResponse': MarkFlamesSeenResponse$json,
  '.tokuly.ask.v1.BuyHintRequest': BuyHintRequest$json,
  '.tokuly.ask.v1.BuyHintResponse': BuyHintResponse$json,
  '.tokuly.ask.v1.GetTopFlamesRequest': GetTopFlamesRequest$json,
  '.tokuly.ask.v1.GetTopFlamesResponse': GetTopFlamesResponse$json,
  '.tokuly.ask.v1.TopFlameEntry': TopFlameEntry$json,
};

/// Descriptor for `ComplimentService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List complimentServiceDescriptor = $convert.base64Decode(
    'ChFDb21wbGltZW50U2VydmljZRJLCghHZXRSb3VuZBIeLnRva3VseS5hc2sudjEuR2V0Um91bm'
    'RSZXF1ZXN0Gh8udG9rdWx5LmFzay52MS5HZXRSb3VuZFJlc3BvbnNlEj8KBFZvdGUSGi50b2t1'
    'bHkuYXNrLnYxLlZvdGVSZXF1ZXN0GhsudG9rdWx5LmFzay52MS5Wb3RlUmVzcG9uc2USSwoIU2'
    'tpcFBvbGwSHi50b2t1bHkuYXNrLnYxLlNraXBQb2xsUmVxdWVzdBofLnRva3VseS5hc2sudjEu'
    'U2tpcFBvbGxSZXNwb25zZRJUCgtTaHVmZmxlUG9sbBIhLnRva3VseS5hc2sudjEuU2h1ZmZsZV'
    'BvbGxSZXF1ZXN0GiIudG9rdWx5LmFzay52MS5TaHVmZmxlUG9sbFJlc3BvbnNlElEKCkxpc3RG'
    'bGFtZXMSIC50b2t1bHkuYXNrLnYxLkxpc3RGbGFtZXNSZXF1ZXN0GiEudG9rdWx5LmFzay52MS'
    '5MaXN0RmxhbWVzUmVzcG9uc2USYAoPR2V0RmxhbWVTdW1tYXJ5EiUudG9rdWx5LmFzay52MS5H'
    'ZXRGbGFtZVN1bW1hcnlSZXF1ZXN0GiYudG9rdWx5LmFzay52MS5HZXRGbGFtZVN1bW1hcnlSZX'
    'Nwb25zZRJdCg5NYXJrRmxhbWVzU2VlbhIkLnRva3VseS5hc2sudjEuTWFya0ZsYW1lc1NlZW5S'
    'ZXF1ZXN0GiUudG9rdWx5LmFzay52MS5NYXJrRmxhbWVzU2VlblJlc3BvbnNlEkgKB0J1eUhpbn'
    'QSHS50b2t1bHkuYXNrLnYxLkJ1eUhpbnRSZXF1ZXN0Gh4udG9rdWx5LmFzay52MS5CdXlIaW50'
    'UmVzcG9uc2USVwoMR2V0VG9wRmxhbWVzEiIudG9rdWx5LmFzay52MS5HZXRUb3BGbGFtZXNSZX'
    'F1ZXN0GiMudG9rdWx5LmFzay52MS5HZXRUb3BGbGFtZXNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> AskModerationServiceBase$json = {
  '1': 'AskModerationService',
  '2': [
    {
      '1': 'InspectQuestion',
      '2': '.tokuly.ask.v1.InspectQuestionRequest',
      '3': '.tokuly.ask.v1.InspectQuestionResponse'
    },
    {
      '1': 'InspectPromptResponse',
      '2': '.tokuly.ask.v1.InspectPromptResponseRequest',
      '3': '.tokuly.ask.v1.InspectPromptResponseResponse'
    },
    {
      '1': 'InspectFlame',
      '2': '.tokuly.ask.v1.InspectFlameRequest',
      '3': '.tokuly.ask.v1.InspectFlameResponse'
    },
    {
      '1': 'ListPollQuestions',
      '2': '.tokuly.ask.v1.ListPollQuestionsRequest',
      '3': '.tokuly.ask.v1.ListPollQuestionsResponse'
    },
    {
      '1': 'AddPollQuestion',
      '2': '.tokuly.ask.v1.AddPollQuestionRequest',
      '3': '.tokuly.ask.v1.AddPollQuestionResponse'
    },
    {
      '1': 'SetPollQuestionEnabled',
      '2': '.tokuly.ask.v1.SetPollQuestionEnabledRequest',
      '3': '.tokuly.ask.v1.SetPollQuestionEnabledResponse'
    },
  ],
};

@$core.Deprecated('Use askModerationServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AskModerationServiceBase$messageJson = {
  '.tokuly.ask.v1.InspectQuestionRequest': InspectQuestionRequest$json,
  '.tokuly.ask.v1.InspectQuestionResponse': InspectQuestionResponse$json,
  '.tokuly.ask.v1.SenderRecord': SenderRecord$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.ask.v1.Answer': Answer$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.ask.v1.InspectPromptResponseRequest':
      InspectPromptResponseRequest$json,
  '.tokuly.ask.v1.InspectPromptResponseResponse':
      InspectPromptResponseResponse$json,
  '.tokuly.ask.v1.InspectFlameRequest': InspectFlameRequest$json,
  '.tokuly.ask.v1.InspectFlameResponse': InspectFlameResponse$json,
  '.tokuly.ask.v1.PollQuestion': PollQuestion$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.ask.v1.ListPollQuestionsRequest': ListPollQuestionsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.ask.v1.ListPollQuestionsResponse': ListPollQuestionsResponse$json,
  '.tokuly.ask.v1.PollQuestionEntry': PollQuestionEntry$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.ask.v1.AddPollQuestionRequest': AddPollQuestionRequest$json,
  '.tokuly.ask.v1.AddPollQuestionResponse': AddPollQuestionResponse$json,
  '.tokuly.ask.v1.SetPollQuestionEnabledRequest':
      SetPollQuestionEnabledRequest$json,
  '.tokuly.ask.v1.SetPollQuestionEnabledResponse':
      SetPollQuestionEnabledResponse$json,
};

/// Descriptor for `AskModerationService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List askModerationServiceDescriptor = $convert.base64Decode(
    'ChRBc2tNb2RlcmF0aW9uU2VydmljZRJgCg9JbnNwZWN0UXVlc3Rpb24SJS50b2t1bHkuYXNrLn'
    'YxLkluc3BlY3RRdWVzdGlvblJlcXVlc3QaJi50b2t1bHkuYXNrLnYxLkluc3BlY3RRdWVzdGlv'
    'blJlc3BvbnNlEnIKFUluc3BlY3RQcm9tcHRSZXNwb25zZRIrLnRva3VseS5hc2sudjEuSW5zcG'
    'VjdFByb21wdFJlc3BvbnNlUmVxdWVzdBosLnRva3VseS5hc2sudjEuSW5zcGVjdFByb21wdFJl'
    'c3BvbnNlUmVzcG9uc2USVwoMSW5zcGVjdEZsYW1lEiIudG9rdWx5LmFzay52MS5JbnNwZWN0Rm'
    'xhbWVSZXF1ZXN0GiMudG9rdWx5LmFzay52MS5JbnNwZWN0RmxhbWVSZXNwb25zZRJmChFMaXN0'
    'UG9sbFF1ZXN0aW9ucxInLnRva3VseS5hc2sudjEuTGlzdFBvbGxRdWVzdGlvbnNSZXF1ZXN0Gi'
    'gudG9rdWx5LmFzay52MS5MaXN0UG9sbFF1ZXN0aW9uc1Jlc3BvbnNlEmAKD0FkZFBvbGxRdWVz'
    'dGlvbhIlLnRva3VseS5hc2sudjEuQWRkUG9sbFF1ZXN0aW9uUmVxdWVzdBomLnRva3VseS5hc2'
    'sudjEuQWRkUG9sbFF1ZXN0aW9uUmVzcG9uc2USdQoWU2V0UG9sbFF1ZXN0aW9uRW5hYmxlZBIs'
    'LnRva3VseS5hc2sudjEuU2V0UG9sbFF1ZXN0aW9uRW5hYmxlZFJlcXVlc3QaLS50b2t1bHkuYX'
    'NrLnYxLlNldFBvbGxRdWVzdGlvbkVuYWJsZWRSZXNwb25zZQ==');
