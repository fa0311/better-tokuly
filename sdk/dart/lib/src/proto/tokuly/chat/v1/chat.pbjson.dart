// This is a generated file - do not edit.
//
// Generated from tokuly/chat/v1/chat.proto.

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

@$core.Deprecated('Use conversationKindDescriptor instead')
const ConversationKind$json = {
  '1': 'ConversationKind',
  '2': [
    {'1': 'CONVERSATION_KIND_UNSPECIFIED', '2': 0},
    {'1': 'CONVERSATION_KIND_DIRECT', '2': 1},
    {'1': 'CONVERSATION_KIND_GROUP', '2': 2},
  ],
};

/// Descriptor for `ConversationKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List conversationKindDescriptor = $convert.base64Decode(
    'ChBDb252ZXJzYXRpb25LaW5kEiEKHUNPTlZFUlNBVElPTl9LSU5EX1VOU1BFQ0lGSUVEEAASHA'
    'oYQ09OVkVSU0FUSU9OX0tJTkRfRElSRUNUEAESGwoXQ09OVkVSU0FUSU9OX0tJTkRfR1JPVVAQ'
    'Ag==');

@$core.Deprecated('Use memberRoleDescriptor instead')
const MemberRole$json = {
  '1': 'MemberRole',
  '2': [
    {'1': 'MEMBER_ROLE_UNSPECIFIED', '2': 0},
    {'1': 'MEMBER_ROLE_MEMBER', '2': 1},
    {'1': 'MEMBER_ROLE_ADMIN', '2': 2},
    {'1': 'MEMBER_ROLE_OWNER', '2': 3},
  ],
};

/// Descriptor for `MemberRole`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List memberRoleDescriptor = $convert.base64Decode(
    'CgpNZW1iZXJSb2xlEhsKF01FTUJFUl9ST0xFX1VOU1BFQ0lGSUVEEAASFgoSTUVNQkVSX1JPTE'
    'VfTUVNQkVSEAESFQoRTUVNQkVSX1JPTEVfQURNSU4QAhIVChFNRU1CRVJfUk9MRV9PV05FUhAD');

@$core.Deprecated('Use requestStateDescriptor instead')
const RequestState$json = {
  '1': 'RequestState',
  '2': [
    {'1': 'REQUEST_STATE_UNSPECIFIED', '2': 0},
    {'1': 'REQUEST_STATE_ACCEPTED', '2': 1},
    {'1': 'REQUEST_STATE_PENDING', '2': 2},
    {'1': 'REQUEST_STATE_DECLINED', '2': 3},
  ],
};

/// Descriptor for `RequestState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List requestStateDescriptor = $convert.base64Decode(
    'CgxSZXF1ZXN0U3RhdGUSHQoZUkVRVUVTVF9TVEFURV9VTlNQRUNJRklFRBAAEhoKFlJFUVVFU1'
    'RfU1RBVEVfQUNDRVBURUQQARIZChVSRVFVRVNUX1NUQVRFX1BFTkRJTkcQAhIaChZSRVFVRVNU'
    'X1NUQVRFX0RFQ0xJTkVEEAM=');

@$core.Deprecated('Use conversationFilterDescriptor instead')
const ConversationFilter$json = {
  '1': 'ConversationFilter',
  '2': [
    {'1': 'CONVERSATION_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'CONVERSATION_FILTER_INBOX', '2': 1},
    {'1': 'CONVERSATION_FILTER_REQUESTS', '2': 2},
    {'1': 'CONVERSATION_FILTER_ARCHIVED', '2': 3},
  ],
};

/// Descriptor for `ConversationFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List conversationFilterDescriptor = $convert.base64Decode(
    'ChJDb252ZXJzYXRpb25GaWx0ZXISIwofQ09OVkVSU0FUSU9OX0ZJTFRFUl9VTlNQRUNJRklFRB'
    'AAEh0KGUNPTlZFUlNBVElPTl9GSUxURVJfSU5CT1gQARIgChxDT05WRVJTQVRJT05fRklMVEVS'
    'X1JFUVVFU1RTEAISIAocQ09OVkVSU0FUSU9OX0ZJTFRFUl9BUkNISVZFRBAD');

@$core.Deprecated('Use messageKindDescriptor instead')
const MessageKind$json = {
  '1': 'MessageKind',
  '2': [
    {'1': 'MESSAGE_KIND_UNSPECIFIED', '2': 0},
    {'1': 'MESSAGE_KIND_TEXT', '2': 1},
    {'1': 'MESSAGE_KIND_STAMP', '2': 2},
    {'1': 'MESSAGE_KIND_MEDIA', '2': 3},
    {'1': 'MESSAGE_KIND_LOCATION', '2': 4},
    {'1': 'MESSAGE_KIND_HELLO', '2': 5},
    {'1': 'MESSAGE_KIND_SYSTEM', '2': 6},
    {'1': 'MESSAGE_KIND_CALL', '2': 7},
    {'1': 'MESSAGE_KIND_POV_REQUEST', '2': 8},
  ],
};

/// Descriptor for `MessageKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List messageKindDescriptor = $convert.base64Decode(
    'CgtNZXNzYWdlS2luZBIcChhNRVNTQUdFX0tJTkRfVU5TUEVDSUZJRUQQABIVChFNRVNTQUdFX0'
    'tJTkRfVEVYVBABEhYKEk1FU1NBR0VfS0lORF9TVEFNUBACEhYKEk1FU1NBR0VfS0lORF9NRURJ'
    'QRADEhkKFU1FU1NBR0VfS0lORF9MT0NBVElPThAEEhYKEk1FU1NBR0VfS0lORF9IRUxMTxAFEh'
    'cKE01FU1NBR0VfS0lORF9TWVNURU0QBhIVChFNRVNTQUdFX0tJTkRfQ0FMTBAHEhwKGE1FU1NB'
    'R0VfS0lORF9QT1ZfUkVRVUVTVBAI');

@$core.Deprecated('Use systemEventTypeDescriptor instead')
const SystemEventType$json = {
  '1': 'SystemEventType',
  '2': [
    {'1': 'SYSTEM_EVENT_TYPE_UNSPECIFIED', '2': 0},
    {'1': 'SYSTEM_EVENT_TYPE_GROUP_CREATED', '2': 1},
    {'1': 'SYSTEM_EVENT_TYPE_MEMBERS_ADDED', '2': 2},
    {'1': 'SYSTEM_EVENT_TYPE_MEMBER_LEFT', '2': 3},
    {'1': 'SYSTEM_EVENT_TYPE_MEMBER_REMOVED', '2': 4},
    {'1': 'SYSTEM_EVENT_TYPE_GROUP_RENAMED', '2': 5},
    {'1': 'SYSTEM_EVENT_TYPE_ICON_CHANGED', '2': 6},
    {'1': 'SYSTEM_EVENT_TYPE_OWNER_CHANGED', '2': 7},
    {'1': 'SYSTEM_EVENT_TYPE_ADMIN_ADDED', '2': 8},
    {'1': 'SYSTEM_EVENT_TYPE_ADMIN_REMOVED', '2': 9},
    {'1': 'SYSTEM_EVENT_TYPE_MESSAGE_PINNED', '2': 10},
    {'1': 'SYSTEM_EVENT_TYPE_NOTICE', '2': 11},
  ],
};

/// Descriptor for `SystemEventType`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List systemEventTypeDescriptor = $convert.base64Decode(
    'Cg9TeXN0ZW1FdmVudFR5cGUSIQodU1lTVEVNX0VWRU5UX1RZUEVfVU5TUEVDSUZJRUQQABIjCh'
    '9TWVNURU1fRVZFTlRfVFlQRV9HUk9VUF9DUkVBVEVEEAESIwofU1lTVEVNX0VWRU5UX1RZUEVf'
    'TUVNQkVSU19BRERFRBACEiEKHVNZU1RFTV9FVkVOVF9UWVBFX01FTUJFUl9MRUZUEAMSJAogU1'
    'lTVEVNX0VWRU5UX1RZUEVfTUVNQkVSX1JFTU9WRUQQBBIjCh9TWVNURU1fRVZFTlRfVFlQRV9H'
    'Uk9VUF9SRU5BTUVEEAUSIgoeU1lTVEVNX0VWRU5UX1RZUEVfSUNPTl9DSEFOR0VEEAYSIwofU1'
    'lTVEVNX0VWRU5UX1RZUEVfT1dORVJfQ0hBTkdFRBAHEiEKHVNZU1RFTV9FVkVOVF9UWVBFX0FE'
    'TUlOX0FEREVEEAgSIwofU1lTVEVNX0VWRU5UX1RZUEVfQURNSU5fUkVNT1ZFRBAJEiQKIFNZU1'
    'RFTV9FVkVOVF9UWVBFX01FU1NBR0VfUElOTkVEEAoSHAoYU1lTVEVNX0VWRU5UX1RZUEVfTk9U'
    'SUNFEAs=');

@$core.Deprecated('Use sharedMediaFilterDescriptor instead')
const SharedMediaFilter$json = {
  '1': 'SharedMediaFilter',
  '2': [
    {'1': 'SHARED_MEDIA_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'SHARED_MEDIA_FILTER_VISUAL', '2': 1},
    {'1': 'SHARED_MEDIA_FILTER_AUDIO', '2': 2},
    {'1': 'SHARED_MEDIA_FILTER_FILES', '2': 3},
  ],
};

/// Descriptor for `SharedMediaFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List sharedMediaFilterDescriptor = $convert.base64Decode(
    'ChFTaGFyZWRNZWRpYUZpbHRlchIjCh9TSEFSRURfTUVESUFfRklMVEVSX1VOU1BFQ0lGSUVEEA'
    'ASHgoaU0hBUkVEX01FRElBX0ZJTFRFUl9WSVNVQUwQARIdChlTSEFSRURfTUVESUFfRklMVEVS'
    'X0FVRElPEAISHQoZU0hBUkVEX01FRElBX0ZJTFRFUl9GSUxFUxAD');

@$core.Deprecated('Use povStateDescriptor instead')
const PovState$json = {
  '1': 'PovState',
  '2': [
    {'1': 'POV_STATE_UNSPECIFIED', '2': 0},
    {'1': 'POV_STATE_OPEN', '2': 1},
    {'1': 'POV_STATE_ANSWERED', '2': 2},
    {'1': 'POV_STATE_DECLINED', '2': 3},
    {'1': 'POV_STATE_CANCELLED', '2': 4},
    {'1': 'POV_STATE_EXPIRED', '2': 5},
  ],
};

/// Descriptor for `PovState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List povStateDescriptor = $convert.base64Decode(
    'CghQb3ZTdGF0ZRIZChVQT1ZfU1RBVEVfVU5TUEVDSUZJRUQQABISCg5QT1ZfU1RBVEVfT1BFTh'
    'ABEhYKElBPVl9TVEFURV9BTlNXRVJFRBACEhYKElBPVl9TVEFURV9ERUNMSU5FRBADEhcKE1BP'
    'Vl9TVEFURV9DQU5DRUxMRUQQBBIVChFQT1ZfU1RBVEVfRVhQSVJFRBAF');

@$core.Deprecated('Use callStateDescriptor instead')
const CallState$json = {
  '1': 'CallState',
  '2': [
    {'1': 'CALL_STATE_UNSPECIFIED', '2': 0},
    {'1': 'CALL_STATE_RINGING', '2': 1},
    {'1': 'CALL_STATE_ACTIVE', '2': 2},
    {'1': 'CALL_STATE_ENDED', '2': 3},
  ],
};

/// Descriptor for `CallState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List callStateDescriptor = $convert.base64Decode(
    'CglDYWxsU3RhdGUSGgoWQ0FMTF9TVEFURV9VTlNQRUNJRklFRBAAEhYKEkNBTExfU1RBVEVfUk'
    'lOR0lORxABEhUKEUNBTExfU1RBVEVfQUNUSVZFEAISFAoQQ0FMTF9TVEFURV9FTkRFRBAD');

@$core.Deprecated('Use callEndReasonDescriptor instead')
const CallEndReason$json = {
  '1': 'CallEndReason',
  '2': [
    {'1': 'CALL_END_REASON_UNSPECIFIED', '2': 0},
    {'1': 'CALL_END_REASON_COMPLETED', '2': 1},
    {'1': 'CALL_END_REASON_MISSED', '2': 2},
    {'1': 'CALL_END_REASON_DECLINED', '2': 3},
    {'1': 'CALL_END_REASON_CANCELLED', '2': 4},
    {'1': 'CALL_END_REASON_FAILED', '2': 5},
  ],
};

/// Descriptor for `CallEndReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List callEndReasonDescriptor = $convert.base64Decode(
    'Cg1DYWxsRW5kUmVhc29uEh8KG0NBTExfRU5EX1JFQVNPTl9VTlNQRUNJRklFRBAAEh0KGUNBTE'
    'xfRU5EX1JFQVNPTl9DT01QTEVURUQQARIaChZDQUxMX0VORF9SRUFTT05fTUlTU0VEEAISHAoY'
    'Q0FMTF9FTkRfUkVBU09OX0RFQ0xJTkVEEAMSHQoZQ0FMTF9FTkRfUkVBU09OX0NBTkNFTExFRB'
    'AEEhoKFkNBTExfRU5EX1JFQVNPTl9GQUlMRUQQBQ==');

@$core.Deprecated('Use callParticipantStateDescriptor instead')
const CallParticipantState$json = {
  '1': 'CallParticipantState',
  '2': [
    {'1': 'CALL_PARTICIPANT_STATE_UNSPECIFIED', '2': 0},
    {'1': 'CALL_PARTICIPANT_STATE_RINGING', '2': 1},
    {'1': 'CALL_PARTICIPANT_STATE_JOINED', '2': 2},
    {'1': 'CALL_PARTICIPANT_STATE_DECLINED', '2': 3},
    {'1': 'CALL_PARTICIPANT_STATE_LEFT', '2': 4},
    {'1': 'CALL_PARTICIPANT_STATE_MISSED', '2': 5},
  ],
};

/// Descriptor for `CallParticipantState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List callParticipantStateDescriptor = $convert.base64Decode(
    'ChRDYWxsUGFydGljaXBhbnRTdGF0ZRImCiJDQUxMX1BBUlRJQ0lQQU5UX1NUQVRFX1VOU1BFQ0'
    'lGSUVEEAASIgoeQ0FMTF9QQVJUSUNJUEFOVF9TVEFURV9SSU5HSU5HEAESIQodQ0FMTF9QQVJU'
    'SUNJUEFOVF9TVEFURV9KT0lORUQQAhIjCh9DQUxMX1BBUlRJQ0lQQU5UX1NUQVRFX0RFQ0xJTk'
    'VEEAMSHwobQ0FMTF9QQVJUSUNJUEFOVF9TVEFURV9MRUZUEAQSIQodQ0FMTF9QQVJUSUNJUEFO'
    'VF9TVEFURV9NSVNTRUQQBQ==');

@$core.Deprecated('Use botToolDescriptor instead')
const BotTool$json = {
  '1': 'BotTool',
  '2': [
    {'1': 'BOT_TOOL_UNSPECIFIED', '2': 0},
    {'1': 'BOT_TOOL_PLANS', '2': 1},
  ],
};

/// Descriptor for `BotTool`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List botToolDescriptor = $convert.base64Decode(
    'CgdCb3RUb29sEhgKFEJPVF9UT09MX1VOU1BFQ0lGSUVEEAASEgoOQk9UX1RPT0xfUExBTlMQAQ'
    '==');

@$core.Deprecated('Use aiProviderDescriptor instead')
const AiProvider$json = {
  '1': 'AiProvider',
  '2': [
    {'1': 'AI_PROVIDER_UNSPECIFIED', '2': 0},
    {'1': 'AI_PROVIDER_ANTHROPIC', '2': 1},
    {'1': 'AI_PROVIDER_OPENAI', '2': 2},
    {'1': 'AI_PROVIDER_OPENAI_COMPATIBLE', '2': 3},
  ],
};

/// Descriptor for `AiProvider`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List aiProviderDescriptor = $convert.base64Decode(
    'CgpBaVByb3ZpZGVyEhsKF0FJX1BST1ZJREVSX1VOU1BFQ0lGSUVEEAASGQoVQUlfUFJPVklERV'
    'JfQU5USFJPUElDEAESFgoSQUlfUFJPVklERVJfT1BFTkFJEAISIQodQUlfUFJPVklERVJfT1BF'
    'TkFJX0NPTVBBVElCTEUQAw==');

@$core.Deprecated('Use apiKeyChangeDescriptor instead')
const ApiKeyChange$json = {
  '1': 'ApiKeyChange',
  '2': [
    {'1': 'API_KEY_CHANGE_UNSPECIFIED', '2': 0},
    {'1': 'API_KEY_CHANGE_SET', '2': 1},
    {'1': 'API_KEY_CHANGE_CLEAR', '2': 2},
  ],
};

/// Descriptor for `ApiKeyChange`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List apiKeyChangeDescriptor = $convert.base64Decode(
    'CgxBcGlLZXlDaGFuZ2USHgoaQVBJX0tFWV9DSEFOR0VfVU5TUEVDSUZJRUQQABIWChJBUElfS0'
    'VZX0NIQU5HRV9TRVQQARIYChRBUElfS0VZX0NIQU5HRV9DTEVBUhAC');

@$core.Deprecated('Use rewriteToneDescriptor instead')
const RewriteTone$json = {
  '1': 'RewriteTone',
  '2': [
    {'1': 'REWRITE_TONE_UNSPECIFIED', '2': 0},
    {'1': 'REWRITE_TONE_CASUAL', '2': 1},
    {'1': 'REWRITE_TONE_POLITE', '2': 2},
    {'1': 'REWRITE_TONE_CUTE', '2': 3},
    {'1': 'REWRITE_TONE_FUNNY', '2': 4},
    {'1': 'REWRITE_TONE_COOL', '2': 5},
    {'1': 'REWRITE_TONE_EXCITED', '2': 6},
    {'1': 'REWRITE_TONE_SHORTER', '2': 7},
    {'1': 'REWRITE_TONE_KANSAI', '2': 8},
  ],
};

/// Descriptor for `RewriteTone`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List rewriteToneDescriptor = $convert.base64Decode(
    'CgtSZXdyaXRlVG9uZRIcChhSRVdSSVRFX1RPTkVfVU5TUEVDSUZJRUQQABIXChNSRVdSSVRFX1'
    'RPTkVfQ0FTVUFMEAESFwoTUkVXUklURV9UT05FX1BPTElURRACEhUKEVJFV1JJVEVfVE9ORV9D'
    'VVRFEAMSFgoSUkVXUklURV9UT05FX0ZVTk5ZEAQSFQoRUkVXUklURV9UT05FX0NPT0wQBRIYCh'
    'RSRVdSSVRFX1RPTkVfRVhDSVRFRBAGEhgKFFJFV1JJVEVfVE9ORV9TSE9SVEVSEAcSFwoTUkVX'
    'UklURV9UT05FX0tBTlNBSRAI');

@$core.Deprecated('Use messageUpdateReasonDescriptor instead')
const MessageUpdateReason$json = {
  '1': 'MessageUpdateReason',
  '2': [
    {'1': 'MESSAGE_UPDATE_REASON_UNSPECIFIED', '2': 0},
    {'1': 'MESSAGE_UPDATE_REASON_EDITED', '2': 1},
    {'1': 'MESSAGE_UPDATE_REASON_DELETED', '2': 2},
    {'1': 'MESSAGE_UPDATE_REASON_LINK_PREVIEW', '2': 3},
    {'1': 'MESSAGE_UPDATE_REASON_ATTACHMENT', '2': 4},
    {'1': 'MESSAGE_UPDATE_REASON_PINNED', '2': 5},
    {'1': 'MESSAGE_UPDATE_REASON_UNPINNED', '2': 6},
    {'1': 'MESSAGE_UPDATE_REASON_CALL', '2': 7},
    {'1': 'MESSAGE_UPDATE_REASON_POV', '2': 8},
  ],
};

/// Descriptor for `MessageUpdateReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List messageUpdateReasonDescriptor = $convert.base64Decode(
    'ChNNZXNzYWdlVXBkYXRlUmVhc29uEiUKIU1FU1NBR0VfVVBEQVRFX1JFQVNPTl9VTlNQRUNJRk'
    'lFRBAAEiAKHE1FU1NBR0VfVVBEQVRFX1JFQVNPTl9FRElURUQQARIhCh1NRVNTQUdFX1VQREFU'
    'RV9SRUFTT05fREVMRVRFRBACEiYKIk1FU1NBR0VfVVBEQVRFX1JFQVNPTl9MSU5LX1BSRVZJRV'
    'cQAxIkCiBNRVNTQUdFX1VQREFURV9SRUFTT05fQVRUQUNITUVOVBAEEiAKHE1FU1NBR0VfVVBE'
    'QVRFX1JFQVNPTl9QSU5ORUQQBRIiCh5NRVNTQUdFX1VQREFURV9SRUFTT05fVU5QSU5ORUQQBh'
    'IeChpNRVNTQUdFX1VQREFURV9SRUFTT05fQ0FMTBAHEh0KGU1FU1NBR0VfVVBEQVRFX1JFQVNP'
    'Tl9QT1YQCA==');

@$core.Deprecated('Use conversationRemovalReasonDescriptor instead')
const ConversationRemovalReason$json = {
  '1': 'ConversationRemovalReason',
  '2': [
    {'1': 'CONVERSATION_REMOVAL_REASON_UNSPECIFIED', '2': 0},
    {'1': 'CONVERSATION_REMOVAL_REASON_LEFT', '2': 1},
    {'1': 'CONVERSATION_REMOVAL_REASON_REMOVED', '2': 2},
    {'1': 'CONVERSATION_REMOVAL_REASON_HIDDEN', '2': 3},
    {'1': 'CONVERSATION_REMOVAL_REASON_DECLINED', '2': 4},
  ],
};

/// Descriptor for `ConversationRemovalReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List conversationRemovalReasonDescriptor = $convert.base64Decode(
    'ChlDb252ZXJzYXRpb25SZW1vdmFsUmVhc29uEisKJ0NPTlZFUlNBVElPTl9SRU1PVkFMX1JFQV'
    'NPTl9VTlNQRUNJRklFRBAAEiQKIENPTlZFUlNBVElPTl9SRU1PVkFMX1JFQVNPTl9MRUZUEAES'
    'JwojQ09OVkVSU0FUSU9OX1JFTU9WQUxfUkVBU09OX1JFTU9WRUQQAhImCiJDT05WRVJTQVRJT0'
    '5fUkVNT1ZBTF9SRUFTT05fSElEREVOEAMSKAokQ09OVkVSU0FUSU9OX1JFTU9WQUxfUkVBU09O'
    'X0RFQ0xJTkVEEAQ=');

@$core.Deprecated('Use conversationDescriptor instead')
const Conversation$json = {
  '1': 'Conversation',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.ConversationKind',
      '10': 'kind'
    },
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'icon',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'icon'
    },
    {'1': 'member_count', '3': 5, '4': 1, '5': 5, '10': 'memberCount'},
    {
      '1': 'members',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'members'
    },
    {
      '1': 'last_message',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'lastMessage'
    },
    {'1': 'last_seq', '3': 8, '4': 1, '5': 3, '10': 'lastSeq'},
    {
      '1': 'last_activity_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastActivityAt'
    },
    {
      '1': 'created_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'read_only', '3': 11, '4': 1, '5': 8, '10': 'readOnly'},
    {'1': 'active_call_id', '3': 12, '4': 1, '5': 9, '10': 'activeCallId'},
    {
      '1': 'viewer',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.ViewerState',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `Conversation`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List conversationDescriptor = $convert.base64Decode(
    'CgxDb252ZXJzYXRpb24SDgoCaWQYASABKAlSAmlkEjQKBGtpbmQYAiABKA4yIC50b2t1bHkuY2'
    'hhdC52MS5Db252ZXJzYXRpb25LaW5kUgRraW5kEhIKBG5hbWUYAyABKAlSBG5hbWUSKwoEaWNv'
    'bhgEIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBGljb24SIQoMbWVtYmVyX2NvdW50GA'
    'UgASgFUgttZW1iZXJDb3VudBI3CgdtZW1iZXJzGAYgAygLMh0udG9rdWx5LmNvbW1vbi52MS5V'
    'c2VyU3VtbWFyeVIHbWVtYmVycxI6CgxsYXN0X21lc3NhZ2UYByABKAsyFy50b2t1bHkuY2hhdC'
    '52MS5NZXNzYWdlUgtsYXN0TWVzc2FnZRIZCghsYXN0X3NlcRgIIAEoA1IHbGFzdFNlcRJEChBs'
    'YXN0X2FjdGl2aXR5X2F0GAkgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIObGFzdE'
    'FjdGl2aXR5QXQSOQoKY3JlYXRlZF9hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCWNyZWF0ZWRBdBIbCglyZWFkX29ubHkYCyABKAhSCHJlYWRPbmx5EiQKDmFjdGl2ZV9jYW'
    'xsX2lkGAwgASgJUgxhY3RpdmVDYWxsSWQSMwoGdmlld2VyGA8gASgLMhsudG9rdWx5LmNoYXQu'
    'djEuVmlld2VyU3RhdGVSBnZpZXdlcg==');

@$core.Deprecated('Use viewerStateDescriptor instead')
const ViewerState$json = {
  '1': 'ViewerState',
  '2': [
    {
      '1': 'role',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.MemberRole',
      '10': 'role'
    },
    {
      '1': 'request_state',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.RequestState',
      '10': 'requestState'
    },
    {'1': 'unread_count', '3': 3, '4': 1, '5': 5, '10': 'unreadCount'},
    {
      '1': 'unread_mention_count',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'unreadMentionCount'
    },
    {'1': 'read_seq', '3': 5, '4': 1, '5': 3, '10': 'readSeq'},
    {'1': 'pinned', '3': 6, '4': 1, '5': 8, '10': 'pinned'},
    {'1': 'muted', '3': 7, '4': 1, '5': 8, '10': 'muted'},
    {
      '1': 'muted_until',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'mutedUntil'
    },
    {'1': 'archived', '3': 9, '4': 1, '5': 8, '10': 'archived'},
    {'1': 'hidden', '3': 10, '4': 1, '5': 8, '10': 'hidden'},
    {
      '1': 'joined_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
    {'1': 'history_from_seq', '3': 12, '4': 1, '5': 3, '10': 'historyFromSeq'},
    {
      '1': 'request_messages_left',
      '3': 13,
      '4': 1,
      '5': 5,
      '10': 'requestMessagesLeft'
    },
  ],
};

/// Descriptor for `ViewerState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List viewerStateDescriptor = $convert.base64Decode(
    'CgtWaWV3ZXJTdGF0ZRIuCgRyb2xlGAEgASgOMhoudG9rdWx5LmNoYXQudjEuTWVtYmVyUm9sZV'
    'IEcm9sZRJBCg1yZXF1ZXN0X3N0YXRlGAIgASgOMhwudG9rdWx5LmNoYXQudjEuUmVxdWVzdFN0'
    'YXRlUgxyZXF1ZXN0U3RhdGUSIQoMdW5yZWFkX2NvdW50GAMgASgFUgt1bnJlYWRDb3VudBIwCh'
    'R1bnJlYWRfbWVudGlvbl9jb3VudBgEIAEoBVISdW5yZWFkTWVudGlvbkNvdW50EhkKCHJlYWRf'
    'c2VxGAUgASgDUgdyZWFkU2VxEhYKBnBpbm5lZBgGIAEoCFIGcGlubmVkEhQKBW11dGVkGAcgAS'
    'gIUgVtdXRlZBI7CgttdXRlZF91bnRpbBgIIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCm11dGVkVW50aWwSGgoIYXJjaGl2ZWQYCSABKAhSCGFyY2hpdmVkEhYKBmhpZGRlbhgKIA'
    'EoCFIGaGlkZGVuEjcKCWpvaW5lZF9hdBgLIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3Rh'
    'bXBSCGpvaW5lZEF0EigKEGhpc3RvcnlfZnJvbV9zZXEYDCABKANSDmhpc3RvcnlGcm9tU2VxEj'
    'IKFXJlcXVlc3RfbWVzc2FnZXNfbGVmdBgNIAEoBVITcmVxdWVzdE1lc3NhZ2VzTGVmdA==');

@$core.Deprecated('Use memberDescriptor instead')
const Member$json = {
  '1': 'Member',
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
      '6': '.tokuly.chat.v1.MemberRole',
      '10': 'role'
    },
    {
      '1': 'joined_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
    {'1': 'added_by_id', '3': 4, '4': 1, '5': 9, '10': 'addedById'},
  ],
};

/// Descriptor for `Member`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List memberDescriptor = $convert.base64Decode(
    'CgZNZW1iZXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBH'
    'VzZXISLgoEcm9sZRgCIAEoDjIaLnRva3VseS5jaGF0LnYxLk1lbWJlclJvbGVSBHJvbGUSNwoJ'
    'am9pbmVkX2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIam9pbmVkQXQSHg'
    'oLYWRkZWRfYnlfaWQYBCABKAlSCWFkZGVkQnlJZA==');

@$core.Deprecated('Use readCursorDescriptor instead')
const ReadCursor$json = {
  '1': 'ReadCursor',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'read_seq', '3': 2, '4': 1, '5': 3, '10': 'readSeq'},
    {
      '1': 'read_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'readAt'
    },
  ],
};

/// Descriptor for `ReadCursor`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List readCursorDescriptor = $convert.base64Decode(
    'CgpSZWFkQ3Vyc29yEhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIZCghyZWFkX3NlcRgCIAEoA1'
    'IHcmVhZFNlcRIzCgdyZWFkX2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIG'
    'cmVhZEF0');

@$core.Deprecated('Use unreadCountsDescriptor instead')
const UnreadCounts$json = {
  '1': 'UnreadCounts',
  '2': [
    {'1': 'badge', '3': 1, '4': 1, '5': 5, '10': 'badge'},
    {
      '1': 'unread_conversations',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'unreadConversations'
    },
    {'1': 'pending_requests', '3': 3, '4': 1, '5': 5, '10': 'pendingRequests'},
    {'1': 'archived_unread', '3': 4, '4': 1, '5': 5, '10': 'archivedUnread'},
  ],
};

/// Descriptor for `UnreadCounts`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unreadCountsDescriptor = $convert.base64Decode(
    'CgxVbnJlYWRDb3VudHMSFAoFYmFkZ2UYASABKAVSBWJhZGdlEjEKFHVucmVhZF9jb252ZXJzYX'
    'Rpb25zGAIgASgFUhN1bnJlYWRDb252ZXJzYXRpb25zEikKEHBlbmRpbmdfcmVxdWVzdHMYAyAB'
    'KAVSD3BlbmRpbmdSZXF1ZXN0cxInCg9hcmNoaXZlZF91bnJlYWQYBCABKAVSDmFyY2hpdmVkVW'
    '5yZWFk');

@$core.Deprecated('Use capabilitiesDescriptor instead')
const Capabilities$json = {
  '1': 'Capabilities',
  '2': [
    {'1': 'max_text_length', '3': 1, '4': 1, '5': 5, '10': 'maxTextLength'},
    {'1': 'max_attachments', '3': 2, '4': 1, '5': 5, '10': 'maxAttachments'},
    {'1': 'max_group_members', '3': 3, '4': 1, '5': 5, '10': 'maxGroupMembers'},
    {
      '1': 'edit_window_seconds',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'editWindowSeconds'
    },
    {
      '1': 'request_message_limit',
      '3': 5,
      '4': 1,
      '5': 5,
      '10': 'requestMessageLimit'
    },
    {
      '1': 'max_pinned_messages',
      '3': 6,
      '4': 1,
      '5': 5,
      '10': 'maxPinnedMessages'
    },
    {
      '1': 'pov_answer_seconds',
      '3': 7,
      '4': 1,
      '5': 5,
      '10': 'povAnswerSeconds'
    },
    {'1': 'pov_reply_seconds', '3': 8, '4': 1, '5': 5, '10': 'povReplySeconds'},
    {'1': 'calls_enabled', '3': 9, '4': 1, '5': 8, '10': 'callsEnabled'},
    {'1': 'ring_seconds', '3': 10, '4': 1, '5': 5, '10': 'ringSeconds'},
    {'1': 'assist_enabled', '3': 11, '4': 1, '5': 8, '10': 'assistEnabled'},
  ],
};

/// Descriptor for `Capabilities`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List capabilitiesDescriptor = $convert.base64Decode(
    'CgxDYXBhYmlsaXRpZXMSJgoPbWF4X3RleHRfbGVuZ3RoGAEgASgFUg1tYXhUZXh0TGVuZ3RoEi'
    'cKD21heF9hdHRhY2htZW50cxgCIAEoBVIObWF4QXR0YWNobWVudHMSKgoRbWF4X2dyb3VwX21l'
    'bWJlcnMYAyABKAVSD21heEdyb3VwTWVtYmVycxIuChNlZGl0X3dpbmRvd19zZWNvbmRzGAQgAS'
    'gFUhFlZGl0V2luZG93U2Vjb25kcxIyChVyZXF1ZXN0X21lc3NhZ2VfbGltaXQYBSABKAVSE3Jl'
    'cXVlc3RNZXNzYWdlTGltaXQSLgoTbWF4X3Bpbm5lZF9tZXNzYWdlcxgGIAEoBVIRbWF4UGlubm'
    'VkTWVzc2FnZXMSLAoScG92X2Fuc3dlcl9zZWNvbmRzGAcgASgFUhBwb3ZBbnN3ZXJTZWNvbmRz'
    'EioKEXBvdl9yZXBseV9zZWNvbmRzGAggASgFUg9wb3ZSZXBseVNlY29uZHMSIwoNY2FsbHNfZW'
    '5hYmxlZBgJIAEoCFIMY2FsbHNFbmFibGVkEiEKDHJpbmdfc2Vjb25kcxgKIAEoBVILcmluZ1Nl'
    'Y29uZHMSJQoOYXNzaXN0X2VuYWJsZWQYCyABKAhSDWFzc2lzdEVuYWJsZWQ=');

@$core.Deprecated('Use getCapabilitiesRequestDescriptor instead')
const GetCapabilitiesRequest$json = {
  '1': 'GetCapabilitiesRequest',
};

/// Descriptor for `GetCapabilitiesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCapabilitiesRequestDescriptor =
    $convert.base64Decode('ChZHZXRDYXBhYmlsaXRpZXNSZXF1ZXN0');

@$core.Deprecated('Use getCapabilitiesResponseDescriptor instead')
const GetCapabilitiesResponse$json = {
  '1': 'GetCapabilitiesResponse',
  '2': [
    {
      '1': 'capabilities',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Capabilities',
      '10': 'capabilities'
    },
  ],
};

/// Descriptor for `GetCapabilitiesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCapabilitiesResponseDescriptor =
    $convert.base64Decode(
        'ChdHZXRDYXBhYmlsaXRpZXNSZXNwb25zZRJACgxjYXBhYmlsaXRpZXMYASABKAsyHC50b2t1bH'
        'kuY2hhdC52MS5DYXBhYmlsaXRpZXNSDGNhcGFiaWxpdGllcw==');

@$core.Deprecated('Use openDirectRequestDescriptor instead')
const OpenDirectRequest$json = {
  '1': 'OpenDirectRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `OpenDirectRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List openDirectRequestDescriptor = $convert.base64Decode(
    'ChFPcGVuRGlyZWN0UmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use openDirectResponseDescriptor instead')
const OpenDirectResponse$json = {
  '1': 'OpenDirectResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `OpenDirectResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List openDirectResponseDescriptor = $convert.base64Decode(
    'ChJPcGVuRGlyZWN0UmVzcG9uc2USQAoMY29udmVyc2F0aW9uGAEgASgLMhwudG9rdWx5LmNoYX'
    'QudjEuQ29udmVyc2F0aW9uUgxjb252ZXJzYXRpb24=');

@$core.Deprecated('Use createGroupRequestDescriptor instead')
const CreateGroupRequest$json = {
  '1': 'CreateGroupRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'member_ids', '3': 2, '4': 3, '5': 9, '10': 'memberIds'},
    {'1': 'icon_asset_id', '3': 3, '4': 1, '5': 9, '10': 'iconAssetId'},
  ],
};

/// Descriptor for `CreateGroupRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createGroupRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVHcm91cFJlcXVlc3QSEgoEbmFtZRgBIAEoCVIEbmFtZRIdCgptZW1iZXJfaWRzGA'
    'IgAygJUgltZW1iZXJJZHMSIgoNaWNvbl9hc3NldF9pZBgDIAEoCVILaWNvbkFzc2V0SWQ=');

@$core.Deprecated('Use createGroupResponseDescriptor instead')
const CreateGroupResponse$json = {
  '1': 'CreateGroupResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `CreateGroupResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createGroupResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVHcm91cFJlc3BvbnNlEkAKDGNvbnZlcnNhdGlvbhgBIAEoCzIcLnRva3VseS5jaG'
    'F0LnYxLkNvbnZlcnNhdGlvblIMY29udmVyc2F0aW9u');

@$core.Deprecated('Use getConversationRequestDescriptor instead')
const GetConversationRequest$json = {
  '1': 'GetConversationRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
  ],
};

/// Descriptor for `GetConversationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getConversationRequestDescriptor =
    $convert.base64Decode(
        'ChZHZXRDb252ZXJzYXRpb25SZXF1ZXN0EicKD2NvbnZlcnNhdGlvbl9pZBgBIAEoCVIOY29udm'
        'Vyc2F0aW9uSWQ=');

@$core.Deprecated('Use getConversationResponseDescriptor instead')
const GetConversationResponse$json = {
  '1': 'GetConversationResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
    {
      '1': 'read_cursors',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.ReadCursor',
      '10': 'readCursors'
    },
    {'1': 'present_user_ids', '3': 3, '4': 3, '5': 9, '10': 'presentUserIds'},
    {
      '1': 'open_pov_request',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PovRequest',
      '10': 'openPovRequest'
    },
    {
      '1': 'active_call',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Call',
      '10': 'activeCall'
    },
  ],
};

/// Descriptor for `GetConversationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getConversationResponseDescriptor = $convert.base64Decode(
    'ChdHZXRDb252ZXJzYXRpb25SZXNwb25zZRJACgxjb252ZXJzYXRpb24YASABKAsyHC50b2t1bH'
    'kuY2hhdC52MS5Db252ZXJzYXRpb25SDGNvbnZlcnNhdGlvbhI9CgxyZWFkX2N1cnNvcnMYAiAD'
    'KAsyGi50b2t1bHkuY2hhdC52MS5SZWFkQ3Vyc29yUgtyZWFkQ3Vyc29ycxIoChBwcmVzZW50X3'
    'VzZXJfaWRzGAMgAygJUg5wcmVzZW50VXNlcklkcxJEChBvcGVuX3Bvdl9yZXF1ZXN0GAQgASgL'
    'MhoudG9rdWx5LmNoYXQudjEuUG92UmVxdWVzdFIOb3BlblBvdlJlcXVlc3QSNQoLYWN0aXZlX2'
    'NhbGwYBSABKAsyFC50b2t1bHkuY2hhdC52MS5DYWxsUgphY3RpdmVDYWxs');

@$core.Deprecated('Use listConversationsRequestDescriptor instead')
const ListConversationsRequest$json = {
  '1': 'ListConversationsRequest',
  '2': [
    {
      '1': 'filter',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.ConversationFilter',
      '10': 'filter'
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

/// Descriptor for `ListConversationsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listConversationsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0Q29udmVyc2F0aW9uc1JlcXVlc3QSOgoGZmlsdGVyGAEgASgOMiIudG9rdWx5LmNoYX'
    'QudjEuQ29udmVyc2F0aW9uRmlsdGVyUgZmaWx0ZXISMQoEcGFnZRgCIAEoCzIdLnRva3VseS5j'
    'b21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listConversationsResponseDescriptor instead')
const ListConversationsResponse$json = {
  '1': 'ListConversationsResponse',
  '2': [
    {
      '1': 'conversations',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversations'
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
      '6': '.tokuly.chat.v1.UnreadCounts',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `ListConversationsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listConversationsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0Q29udmVyc2F0aW9uc1Jlc3BvbnNlEkIKDWNvbnZlcnNhdGlvbnMYASADKAsyHC50b2'
    't1bHkuY2hhdC52MS5Db252ZXJzYXRpb25SDWNvbnZlcnNhdGlvbnMSLgoEcGFnZRgCIAEoCzIa'
    'LnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2USNAoGdW5yZWFkGAMgASgLMhwudG9rdW'
    'x5LmNoYXQudjEuVW5yZWFkQ291bnRzUgZ1bnJlYWQ=');

@$core.Deprecated('Use updateGroupRequestDescriptor instead')
const UpdateGroupRequest$json = {
  '1': 'UpdateGroupRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'icon_asset_id',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'iconAssetId',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_icon_asset_id'},
  ],
};

/// Descriptor for `UpdateGroupRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateGroupRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVHcm91cFJlcXVlc3QSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZXJzYX'
    'Rpb25JZBIXCgRuYW1lGAIgASgJSABSBG5hbWWIAQESJwoNaWNvbl9hc3NldF9pZBgDIAEoCUgB'
    'UgtpY29uQXNzZXRJZIgBAUIHCgVfbmFtZUIQCg5faWNvbl9hc3NldF9pZA==');

@$core.Deprecated('Use updateGroupResponseDescriptor instead')
const UpdateGroupResponse$json = {
  '1': 'UpdateGroupResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `UpdateGroupResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateGroupResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVHcm91cFJlc3BvbnNlEkAKDGNvbnZlcnNhdGlvbhgBIAEoCzIcLnRva3VseS5jaG'
    'F0LnYxLkNvbnZlcnNhdGlvblIMY29udmVyc2F0aW9u');

@$core.Deprecated('Use listMembersRequestDescriptor instead')
const ListMembersRequest$json = {
  '1': 'ListMembersRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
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

/// Descriptor for `ListMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMembersRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0TWVtYmVyc1JlcXVlc3QSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZXJzYX'
    'Rpb25JZBIxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFn'
    'ZQ==');

@$core.Deprecated('Use listMembersResponseDescriptor instead')
const ListMembersResponse$json = {
  '1': 'ListMembersResponse',
  '2': [
    {
      '1': 'members',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Member',
      '10': 'members'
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

/// Descriptor for `ListMembersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMembersResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0TWVtYmVyc1Jlc3BvbnNlEjAKB21lbWJlcnMYASADKAsyFi50b2t1bHkuY2hhdC52MS'
    '5NZW1iZXJSB21lbWJlcnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUlu'
    'Zm9SBHBhZ2U=');

@$core.Deprecated('Use addMembersRequestDescriptor instead')
const AddMembersRequest$json = {
  '1': 'AddMembersRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '10': 'userIds'},
  ],
};

/// Descriptor for `AddMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addMembersRequestDescriptor = $convert.base64Decode(
    'ChFBZGRNZW1iZXJzUmVxdWVzdBInCg9jb252ZXJzYXRpb25faWQYASABKAlSDmNvbnZlcnNhdG'
    'lvbklkEhkKCHVzZXJfaWRzGAIgAygJUgd1c2VySWRz');

@$core.Deprecated('Use addMembersResponseDescriptor instead')
const AddMembersResponse$json = {
  '1': 'AddMembersResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
    {
      '1': 'added',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Member',
      '10': 'added'
    },
  ],
};

/// Descriptor for `AddMembersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addMembersResponseDescriptor = $convert.base64Decode(
    'ChJBZGRNZW1iZXJzUmVzcG9uc2USQAoMY29udmVyc2F0aW9uGAEgASgLMhwudG9rdWx5LmNoYX'
    'QudjEuQ29udmVyc2F0aW9uUgxjb252ZXJzYXRpb24SLAoFYWRkZWQYAiADKAsyFi50b2t1bHku'
    'Y2hhdC52MS5NZW1iZXJSBWFkZGVk');

@$core.Deprecated('Use removeMemberRequestDescriptor instead')
const RemoveMemberRequest$json = {
  '1': 'RemoveMemberRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemoveMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeMemberRequestDescriptor = $convert.base64Decode(
    'ChNSZW1vdmVNZW1iZXJSZXF1ZXN0EicKD2NvbnZlcnNhdGlvbl9pZBgBIAEoCVIOY29udmVyc2'
    'F0aW9uSWQSFwoHdXNlcl9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use removeMemberResponseDescriptor instead')
const RemoveMemberResponse$json = {
  '1': 'RemoveMemberResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `RemoveMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeMemberResponseDescriptor = $convert.base64Decode(
    'ChRSZW1vdmVNZW1iZXJSZXNwb25zZRJACgxjb252ZXJzYXRpb24YASABKAsyHC50b2t1bHkuY2'
    'hhdC52MS5Db252ZXJzYXRpb25SDGNvbnZlcnNhdGlvbg==');

@$core.Deprecated('Use setMemberRoleRequestDescriptor instead')
const SetMemberRoleRequest$json = {
  '1': 'SetMemberRoleRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'role',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.MemberRole',
      '10': 'role'
    },
  ],
};

/// Descriptor for `SetMemberRoleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setMemberRoleRequestDescriptor = $convert.base64Decode(
    'ChRTZXRNZW1iZXJSb2xlUmVxdWVzdBInCg9jb252ZXJzYXRpb25faWQYASABKAlSDmNvbnZlcn'
    'NhdGlvbklkEhcKB3VzZXJfaWQYAiABKAlSBnVzZXJJZBIuCgRyb2xlGAMgASgOMhoudG9rdWx5'
    'LmNoYXQudjEuTWVtYmVyUm9sZVIEcm9sZQ==');

@$core.Deprecated('Use setMemberRoleResponseDescriptor instead')
const SetMemberRoleResponse$json = {
  '1': 'SetMemberRoleResponse',
  '2': [
    {
      '1': 'member',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Member',
      '10': 'member'
    },
  ],
};

/// Descriptor for `SetMemberRoleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setMemberRoleResponseDescriptor = $convert.base64Decode(
    'ChVTZXRNZW1iZXJSb2xlUmVzcG9uc2USLgoGbWVtYmVyGAEgASgLMhYudG9rdWx5LmNoYXQudj'
    'EuTWVtYmVyUgZtZW1iZXI=');

@$core.Deprecated('Use leaveConversationRequestDescriptor instead')
const LeaveConversationRequest$json = {
  '1': 'LeaveConversationRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
  ],
};

/// Descriptor for `LeaveConversationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveConversationRequestDescriptor =
    $convert.base64Decode(
        'ChhMZWF2ZUNvbnZlcnNhdGlvblJlcXVlc3QSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb2'
        '52ZXJzYXRpb25JZA==');

@$core.Deprecated('Use leaveConversationResponseDescriptor instead')
const LeaveConversationResponse$json = {
  '1': 'LeaveConversationResponse',
};

/// Descriptor for `LeaveConversationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveConversationResponseDescriptor =
    $convert.base64Decode('ChlMZWF2ZUNvbnZlcnNhdGlvblJlc3BvbnNl');

@$core.Deprecated('Use updatePreferencesRequestDescriptor instead')
const UpdatePreferencesRequest$json = {
  '1': 'UpdatePreferencesRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'pinned', '3': 2, '4': 1, '5': 8, '9': 0, '10': 'pinned', '17': true},
    {'1': 'muted', '3': 3, '4': 1, '5': 8, '9': 1, '10': 'muted', '17': true},
    {
      '1': 'muted_until',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'mutedUntil'
    },
    {
      '1': 'archived',
      '3': 5,
      '4': 1,
      '5': 8,
      '9': 2,
      '10': 'archived',
      '17': true
    },
  ],
  '8': [
    {'1': '_pinned'},
    {'1': '_muted'},
    {'1': '_archived'},
  ],
};

/// Descriptor for `UpdatePreferencesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePreferencesRequestDescriptor = $convert.base64Decode(
    'ChhVcGRhdGVQcmVmZXJlbmNlc1JlcXVlc3QSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb2'
    '52ZXJzYXRpb25JZBIbCgZwaW5uZWQYAiABKAhIAFIGcGlubmVkiAEBEhkKBW11dGVkGAMgASgI'
    'SAFSBW11dGVkiAEBEjsKC211dGVkX3VudGlsGAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbW'
    'VzdGFtcFIKbXV0ZWRVbnRpbBIfCghhcmNoaXZlZBgFIAEoCEgCUghhcmNoaXZlZIgBAUIJCgdf'
    'cGlubmVkQggKBl9tdXRlZEILCglfYXJjaGl2ZWQ=');

@$core.Deprecated('Use updatePreferencesResponseDescriptor instead')
const UpdatePreferencesResponse$json = {
  '1': 'UpdatePreferencesResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `UpdatePreferencesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updatePreferencesResponseDescriptor =
    $convert.base64Decode(
        'ChlVcGRhdGVQcmVmZXJlbmNlc1Jlc3BvbnNlEkAKDGNvbnZlcnNhdGlvbhgBIAEoCzIcLnRva3'
        'VseS5jaGF0LnYxLkNvbnZlcnNhdGlvblIMY29udmVyc2F0aW9u');

@$core.Deprecated('Use hideConversationRequestDescriptor instead')
const HideConversationRequest$json = {
  '1': 'HideConversationRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'clear_history', '3': 2, '4': 1, '5': 8, '10': 'clearHistory'},
  ],
};

/// Descriptor for `HideConversationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hideConversationRequestDescriptor =
    $convert.base64Decode(
        'ChdIaWRlQ29udmVyc2F0aW9uUmVxdWVzdBInCg9jb252ZXJzYXRpb25faWQYASABKAlSDmNvbn'
        'ZlcnNhdGlvbklkEiMKDWNsZWFyX2hpc3RvcnkYAiABKAhSDGNsZWFySGlzdG9yeQ==');

@$core.Deprecated('Use hideConversationResponseDescriptor instead')
const HideConversationResponse$json = {
  '1': 'HideConversationResponse',
};

/// Descriptor for `HideConversationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hideConversationResponseDescriptor =
    $convert.base64Decode('ChhIaWRlQ29udmVyc2F0aW9uUmVzcG9uc2U=');

@$core.Deprecated('Use respondToRequestRequestDescriptor instead')
const RespondToRequestRequest$json = {
  '1': 'RespondToRequestRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'accept', '3': 2, '4': 1, '5': 8, '10': 'accept'},
  ],
};

/// Descriptor for `RespondToRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToRequestRequestDescriptor =
    $convert.base64Decode(
        'ChdSZXNwb25kVG9SZXF1ZXN0UmVxdWVzdBInCg9jb252ZXJzYXRpb25faWQYASABKAlSDmNvbn'
        'ZlcnNhdGlvbklkEhYKBmFjY2VwdBgCIAEoCFIGYWNjZXB0');

@$core.Deprecated('Use respondToRequestResponseDescriptor instead')
const RespondToRequestResponse$json = {
  '1': 'RespondToRequestResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `RespondToRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondToRequestResponseDescriptor =
    $convert.base64Decode(
        'ChhSZXNwb25kVG9SZXF1ZXN0UmVzcG9uc2USQAoMY29udmVyc2F0aW9uGAEgASgLMhwudG9rdW'
        'x5LmNoYXQudjEuQ29udmVyc2F0aW9uUgxjb252ZXJzYXRpb24=');

@$core.Deprecated('Use markReadRequestDescriptor instead')
const MarkReadRequest$json = {
  '1': 'MarkReadRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'message_id', '3': 2, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `MarkReadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markReadRequestDescriptor = $convert.base64Decode(
    'Cg9NYXJrUmVhZFJlcXVlc3QSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZXJzYXRpb2'
    '5JZBIdCgptZXNzYWdlX2lkGAIgASgJUgltZXNzYWdlSWQ=');

@$core.Deprecated('Use markReadResponseDescriptor instead')
const MarkReadResponse$json = {
  '1': 'MarkReadResponse',
  '2': [
    {'1': 'read_seq', '3': 1, '4': 1, '5': 3, '10': 'readSeq'},
    {'1': 'unread_count', '3': 2, '4': 1, '5': 5, '10': 'unreadCount'},
    {
      '1': 'unread',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.UnreadCounts',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `MarkReadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markReadResponseDescriptor = $convert.base64Decode(
    'ChBNYXJrUmVhZFJlc3BvbnNlEhkKCHJlYWRfc2VxGAEgASgDUgdyZWFkU2VxEiEKDHVucmVhZF'
    '9jb3VudBgCIAEoBVILdW5yZWFkQ291bnQSNAoGdW5yZWFkGAMgASgLMhwudG9rdWx5LmNoYXQu'
    'djEuVW5yZWFkQ291bnRzUgZ1bnJlYWQ=');

@$core.Deprecated('Use getUnreadCountsRequestDescriptor instead')
const GetUnreadCountsRequest$json = {
  '1': 'GetUnreadCountsRequest',
};

/// Descriptor for `GetUnreadCountsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUnreadCountsRequestDescriptor =
    $convert.base64Decode('ChZHZXRVbnJlYWRDb3VudHNSZXF1ZXN0');

@$core.Deprecated('Use getUnreadCountsResponseDescriptor instead')
const GetUnreadCountsResponse$json = {
  '1': 'GetUnreadCountsResponse',
  '2': [
    {
      '1': 'unread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.UnreadCounts',
      '10': 'unread'
    },
  ],
};

/// Descriptor for `GetUnreadCountsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUnreadCountsResponseDescriptor =
    $convert.base64Decode(
        'ChdHZXRVbnJlYWRDb3VudHNSZXNwb25zZRI0CgZ1bnJlYWQYASABKAsyHC50b2t1bHkuY2hhdC'
        '52MS5VbnJlYWRDb3VudHNSBnVucmVhZA==');

@$core.Deprecated('Use messageDescriptor instead')
const Message$json = {
  '1': 'Message',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'conversation_id', '3': 2, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'seq', '3': 3, '4': 1, '5': 3, '10': 'seq'},
    {
      '1': 'sender',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'sender'
    },
    {
      '1': 'kind',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.MessageKind',
      '10': 'kind'
    },
    {'1': 'client_id', '3': 6, '4': 1, '5': 9, '10': 'clientId'},
    {'1': 'text', '3': 7, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'mentions',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Mention',
      '10': 'mentions'
    },
    {
      '1': 'mentions_everyone',
      '3': 9,
      '4': 1,
      '5': 8,
      '10': 'mentionsEveryone'
    },
    {'1': 'big_emoji_count', '3': 10, '4': 1, '5': 5, '10': 'bigEmojiCount'},
    {
      '1': 'stamp',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {
      '1': 'attachments',
      '3': 12,
      '4': 3,
      '5': 11,
      '6': '.tokuly.media.v1.Attachment',
      '10': 'attachments'
    },
    {
      '1': 'location',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.LocationShare',
      '10': 'location'
    },
    {
      '1': 'link_preview',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.LinkPreview',
      '10': 'linkPreview'
    },
    {
      '1': 'reply_to',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.ReplyReference',
      '10': 'replyTo'
    },
    {'1': 'forwarded', '3': 16, '4': 1, '5': 8, '10': 'forwarded'},
    {
      '1': 'system',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.SystemEvent',
      '10': 'system'
    },
    {
      '1': 'call',
      '3': 18,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.CallSummary',
      '10': 'call'
    },
    {
      '1': 'pov_request',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PovRequest',
      '10': 'povRequest'
    },
    {
      '1': 'pov_reply',
      '3': 20,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PovReply',
      '10': 'povReply'
    },
    {
      '1': 'reactions',
      '3': 21,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.ReactionCount',
      '10': 'reactions'
    },
    {'1': 'pinned', '3': 22, '4': 1, '5': 8, '10': 'pinned'},
    {'1': 'read_count', '3': 23, '4': 1, '5': 5, '10': 'readCount'},
    {
      '1': 'created_at',
      '3': 24,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'edited_at',
      '3': 25,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'editedAt'
    },
    {'1': 'deleted', '3': 26, '4': 1, '5': 8, '10': 'deleted'},
  ],
};

/// Descriptor for `Message`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List messageDescriptor = $convert.base64Decode(
    'CgdNZXNzYWdlEg4KAmlkGAEgASgJUgJpZBInCg9jb252ZXJzYXRpb25faWQYAiABKAlSDmNvbn'
    'ZlcnNhdGlvbklkEhAKA3NlcRgDIAEoA1IDc2VxEjUKBnNlbmRlchgEIAEoCzIdLnRva3VseS5j'
    'b21tb24udjEuVXNlclN1bW1hcnlSBnNlbmRlchIvCgRraW5kGAUgASgOMhsudG9rdWx5LmNoYX'
    'QudjEuTWVzc2FnZUtpbmRSBGtpbmQSGwoJY2xpZW50X2lkGAYgASgJUghjbGllbnRJZBISCgR0'
    'ZXh0GAcgASgJUgR0ZXh0EjMKCG1lbnRpb25zGAggAygLMhcudG9rdWx5LmNoYXQudjEuTWVudG'
    'lvblIIbWVudGlvbnMSKwoRbWVudGlvbnNfZXZlcnlvbmUYCSABKAhSEG1lbnRpb25zRXZlcnlv'
    'bmUSJgoPYmlnX2Vtb2ppX2NvdW50GAogASgFUg1iaWdFbW9qaUNvdW50EjAKBXN0YW1wGAsgAS'
    'gLMhoudG9rdWx5LmNvbW1vbi52MS5TdGFtcFJlZlIFc3RhbXASPQoLYXR0YWNobWVudHMYDCAD'
    'KAsyGy50b2t1bHkubWVkaWEudjEuQXR0YWNobWVudFILYXR0YWNobWVudHMSOQoIbG9jYXRpb2'
    '4YDSABKAsyHS50b2t1bHkuY2hhdC52MS5Mb2NhdGlvblNoYXJlUghsb2NhdGlvbhI/CgxsaW5r'
    'X3ByZXZpZXcYDiABKAsyHC50b2t1bHkubWVkaWEudjEuTGlua1ByZXZpZXdSC2xpbmtQcmV2aW'
    'V3EjkKCHJlcGx5X3RvGA8gASgLMh4udG9rdWx5LmNoYXQudjEuUmVwbHlSZWZlcmVuY2VSB3Jl'
    'cGx5VG8SHAoJZm9yd2FyZGVkGBAgASgIUglmb3J3YXJkZWQSMwoGc3lzdGVtGBEgASgLMhsudG'
    '9rdWx5LmNoYXQudjEuU3lzdGVtRXZlbnRSBnN5c3RlbRIvCgRjYWxsGBIgASgLMhsudG9rdWx5'
    'LmNoYXQudjEuQ2FsbFN1bW1hcnlSBGNhbGwSOwoLcG92X3JlcXVlc3QYEyABKAsyGi50b2t1bH'
    'kuY2hhdC52MS5Qb3ZSZXF1ZXN0Ugpwb3ZSZXF1ZXN0EjUKCXBvdl9yZXBseRgUIAEoCzIYLnRv'
    'a3VseS5jaGF0LnYxLlBvdlJlcGx5Ughwb3ZSZXBseRI7CglyZWFjdGlvbnMYFSADKAsyHS50b2'
    't1bHkuY2hhdC52MS5SZWFjdGlvbkNvdW50UglyZWFjdGlvbnMSFgoGcGlubmVkGBYgASgIUgZw'
    'aW5uZWQSHQoKcmVhZF9jb3VudBgXIAEoBVIJcmVhZENvdW50EjkKCmNyZWF0ZWRfYXQYGCABKA'
    'syGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSNwoJZWRpdGVkX2F0GBkg'
    'ASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIZWRpdGVkQXQSGAoHZGVsZXRlZBgaIA'
    'EoCFIHZGVsZXRlZA==');

@$core.Deprecated('Use mentionDescriptor instead')
const Mention$json = {
  '1': 'Mention',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '10': 'handle'},
  ],
};

/// Descriptor for `Mention`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mentionDescriptor = $convert.base64Decode(
    'CgdNZW50aW9uEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5Ug'
    'R1c2VyEhYKBmhhbmRsZRgCIAEoCVIGaGFuZGxl');

@$core.Deprecated('Use locationShareDescriptor instead')
const LocationShare$json = {
  '1': 'LocationShare',
  '2': [
    {
      '1': 'position',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'position'
    },
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'address', '3': 3, '4': 1, '5': 9, '10': 'address'},
  ],
};

/// Descriptor for `LocationShare`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List locationShareDescriptor = $convert.base64Decode(
    'Cg1Mb2NhdGlvblNoYXJlEjQKCHBvc2l0aW9uGAEgASgLMhgudG9rdWx5LmNvbW1vbi52MS5MYX'
    'RMbmdSCHBvc2l0aW9uEhIKBG5hbWUYAiABKAlSBG5hbWUSGAoHYWRkcmVzcxgDIAEoCVIHYWRk'
    'cmVzcw==');

@$core.Deprecated('Use replyReferenceDescriptor instead')
const ReplyReference$json = {
  '1': 'ReplyReference',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
    {'1': 'seq', '3': 2, '4': 1, '5': 3, '10': 'seq'},
    {
      '1': 'sender',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'sender'
    },
    {
      '1': 'kind',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.MessageKind',
      '10': 'kind'
    },
    {'1': 'text', '3': 5, '4': 1, '5': 9, '10': 'text'},
    {'1': 'thumbnail_url', '3': 6, '4': 1, '5': 9, '10': 'thumbnailUrl'},
    {'1': 'unavailable', '3': 7, '4': 1, '5': 8, '10': 'unavailable'},
  ],
};

/// Descriptor for `ReplyReference`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replyReferenceDescriptor = $convert.base64Decode(
    'Cg5SZXBseVJlZmVyZW5jZRIdCgptZXNzYWdlX2lkGAEgASgJUgltZXNzYWdlSWQSEAoDc2VxGA'
    'IgASgDUgNzZXESNQoGc2VuZGVyGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFy'
    'eVIGc2VuZGVyEi8KBGtpbmQYBCABKA4yGy50b2t1bHkuY2hhdC52MS5NZXNzYWdlS2luZFIEa2'
    'luZBISCgR0ZXh0GAUgASgJUgR0ZXh0EiMKDXRodW1ibmFpbF91cmwYBiABKAlSDHRodW1ibmFp'
    'bFVybBIgCgt1bmF2YWlsYWJsZRgHIAEoCFILdW5hdmFpbGFibGU=');

@$core.Deprecated('Use systemEventDescriptor instead')
const SystemEvent$json = {
  '1': 'SystemEvent',
  '2': [
    {
      '1': 'type',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.SystemEventType',
      '10': 'type'
    },
    {
      '1': 'actor',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'actor'
    },
    {
      '1': 'targets',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'targets'
    },
    {'1': 'text', '3': 4, '4': 1, '5': 9, '10': 'text'},
    {'1': 'message_id', '3': 5, '4': 1, '5': 9, '10': 'messageId'},
    {
      '1': 'notice',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'notice'
    },
  ],
};

/// Descriptor for `SystemEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List systemEventDescriptor = $convert.base64Decode(
    'CgtTeXN0ZW1FdmVudBIzCgR0eXBlGAEgASgOMh8udG9rdWx5LmNoYXQudjEuU3lzdGVtRXZlbn'
    'RUeXBlUgR0eXBlEjMKBWFjdG9yGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFy'
    'eVIFYWN0b3ISNwoHdGFyZ2V0cxgDIAMoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcn'
    'lSB3RhcmdldHMSEgoEdGV4dBgEIAEoCVIEdGV4dBIdCgptZXNzYWdlX2lkGAUgASgJUgltZXNz'
    'YWdlSWQSNwoGbm90aWNlGAYgASgLMh8udG9rdWx5LmNvbW1vbi52MS5Mb2NhbGl6ZWRUZXh0Ug'
    'Zub3RpY2U=');

@$core.Deprecated('Use reactionCountDescriptor instead')
const ReactionCount$json = {
  '1': 'ReactionCount',
  '2': [
    {'1': 'emoji', '3': 1, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'count', '3': 2, '4': 1, '5': 5, '10': 'count'},
    {'1': 'reacted_by_me', '3': 3, '4': 1, '5': 8, '10': 'reactedByMe'},
  ],
};

/// Descriptor for `ReactionCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionCountDescriptor = $convert.base64Decode(
    'Cg1SZWFjdGlvbkNvdW50EhQKBWVtb2ppGAEgASgJUgVlbW9qaRIUCgVjb3VudBgCIAEoBVIFY2'
    '91bnQSIgoNcmVhY3RlZF9ieV9tZRgDIAEoCFILcmVhY3RlZEJ5TWU=');

@$core.Deprecated('Use reactionDescriptor instead')
const Reaction$json = {
  '1': 'Reaction',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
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

/// Descriptor for `Reaction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionDescriptor = $convert.base64Decode(
    'CghSZWFjdGlvbhIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeV'
    'IEdXNlchIUCgVlbW9qaRgCIAEoCVIFZW1vamkSOQoKY3JlYXRlZF9hdBgDIAEoCzIaLmdvb2ds'
    'ZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use sendMessageRequestDescriptor instead')
const SendMessageRequest$json = {
  '1': 'SendMessageRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'client_id', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'clientId'},
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {'1': 'stamp_id', '3': 4, '4': 1, '5': 9, '10': 'stampId'},
    {
      '1': 'attachment_asset_ids',
      '3': 5,
      '4': 3,
      '5': 9,
      '10': 'attachmentAssetIds'
    },
    {
      '1': 'location',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.LocationShare',
      '10': 'location'
    },
    {
      '1': 'reply_to_message_id',
      '3': 7,
      '4': 1,
      '5': 9,
      '10': 'replyToMessageId'
    },
  ],
};

/// Descriptor for `SendMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendMessageRequestDescriptor = $convert.base64Decode(
    'ChJTZW5kTWVzc2FnZVJlcXVlc3QSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZXJzYX'
    'Rpb25JZBJGCgljbGllbnRfaWQYAiABKAlCKbpIEXIPEAEoQDIJXlxQe0NjfSokgrUYEUNMSUVO'
    'VF9JRF9JTlZBTElEUghjbGllbnRJZBISCgR0ZXh0GAMgASgJUgR0ZXh0EhkKCHN0YW1wX2lkGA'
    'QgASgJUgdzdGFtcElkEjAKFGF0dGFjaG1lbnRfYXNzZXRfaWRzGAUgAygJUhJhdHRhY2htZW50'
    'QXNzZXRJZHMSOQoIbG9jYXRpb24YBiABKAsyHS50b2t1bHkuY2hhdC52MS5Mb2NhdGlvblNoYX'
    'JlUghsb2NhdGlvbhItChNyZXBseV90b19tZXNzYWdlX2lkGAcgASgJUhByZXBseVRvTWVzc2Fn'
    'ZUlk');

@$core.Deprecated('Use sendMessageResponseDescriptor instead')
const SendMessageResponse$json = {
  '1': 'SendMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
    {'1': 'duplicate', '3': 2, '4': 1, '5': 8, '10': 'duplicate'},
  ],
};

/// Descriptor for `SendMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendMessageResponseDescriptor = $convert.base64Decode(
    'ChNTZW5kTWVzc2FnZVJlc3BvbnNlEjEKB21lc3NhZ2UYASABKAsyFy50b2t1bHkuY2hhdC52MS'
    '5NZXNzYWdlUgdtZXNzYWdlEhwKCWR1cGxpY2F0ZRgCIAEoCFIJZHVwbGljYXRl');

@$core.Deprecated('Use sendHelloRequestDescriptor instead')
const SendHelloRequest$json = {
  '1': 'SendHelloRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `SendHelloRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendHelloRequestDescriptor = $convert.base64Decode(
    'ChBTZW5kSGVsbG9SZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use sendHelloResponseDescriptor instead')
const SendHelloResponse$json = {
  '1': 'SendHelloResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
    {
      '1': 'conversation',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `SendHelloResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sendHelloResponseDescriptor = $convert.base64Decode(
    'ChFTZW5kSGVsbG9SZXNwb25zZRIxCgdtZXNzYWdlGAEgASgLMhcudG9rdWx5LmNoYXQudjEuTW'
    'Vzc2FnZVIHbWVzc2FnZRJACgxjb252ZXJzYXRpb24YAiABKAsyHC50b2t1bHkuY2hhdC52MS5D'
    'b252ZXJzYXRpb25SDGNvbnZlcnNhdGlvbg==');

@$core.Deprecated('Use editMessageRequestDescriptor instead')
const EditMessageRequest$json = {
  '1': 'EditMessageRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
  ],
};

/// Descriptor for `EditMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List editMessageRequestDescriptor = $convert.base64Decode(
    'ChJFZGl0TWVzc2FnZVJlcXVlc3QSHQoKbWVzc2FnZV9pZBgBIAEoCVIJbWVzc2FnZUlkEhIKBH'
    'RleHQYAiABKAlSBHRleHQ=');

@$core.Deprecated('Use editMessageResponseDescriptor instead')
const EditMessageResponse$json = {
  '1': 'EditMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
  ],
};

/// Descriptor for `EditMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List editMessageResponseDescriptor = $convert.base64Decode(
    'ChNFZGl0TWVzc2FnZVJlc3BvbnNlEjEKB21lc3NhZ2UYASABKAsyFy50b2t1bHkuY2hhdC52MS'
    '5NZXNzYWdlUgdtZXNzYWdl');

@$core.Deprecated('Use deleteMessageRequestDescriptor instead')
const DeleteMessageRequest$json = {
  '1': 'DeleteMessageRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `DeleteMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteMessageRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVNZXNzYWdlUmVxdWVzdBIdCgptZXNzYWdlX2lkGAEgASgJUgltZXNzYWdlSWQ=');

@$core.Deprecated('Use deleteMessageResponseDescriptor instead')
const DeleteMessageResponse$json = {
  '1': 'DeleteMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
  ],
};

/// Descriptor for `DeleteMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteMessageResponseDescriptor = $convert.base64Decode(
    'ChVEZWxldGVNZXNzYWdlUmVzcG9uc2USMQoHbWVzc2FnZRgBIAEoCzIXLnRva3VseS5jaGF0Ln'
    'YxLk1lc3NhZ2VSB21lc3NhZ2U=');

@$core.Deprecated('Use getMessageRequestDescriptor instead')
const GetMessageRequest$json = {
  '1': 'GetMessageRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `GetMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMessageRequestDescriptor = $convert.base64Decode(
    'ChFHZXRNZXNzYWdlUmVxdWVzdBIdCgptZXNzYWdlX2lkGAEgASgJUgltZXNzYWdlSWQ=');

@$core.Deprecated('Use getMessageResponseDescriptor instead')
const GetMessageResponse$json = {
  '1': 'GetMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
  ],
};

/// Descriptor for `GetMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMessageResponseDescriptor = $convert.base64Decode(
    'ChJHZXRNZXNzYWdlUmVzcG9uc2USMQoHbWVzc2FnZRgBIAEoCzIXLnRva3VseS5jaGF0LnYxLk'
    '1lc3NhZ2VSB21lc3NhZ2U=');

@$core.Deprecated('Use listMessagesRequestDescriptor instead')
const ListMessagesRequest$json = {
  '1': 'ListMessagesRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
    {'1': 'before', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'before'},
    {'1': 'after', '3': 4, '4': 1, '5': 9, '9': 0, '10': 'after'},
    {
      '1': 'around_message_id',
      '3': 5,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'aroundMessageId'
    },
    {
      '1': 'around_unread',
      '3': 6,
      '4': 1,
      '5': 8,
      '9': 0,
      '10': 'aroundUnread'
    },
  ],
  '8': [
    {'1': 'position'},
  ],
};

/// Descriptor for `ListMessagesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMessagesRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0TWVzc2FnZXNSZXF1ZXN0EicKD2NvbnZlcnNhdGlvbl9pZBgBIAEoCVIOY29udmVyc2'
    'F0aW9uSWQSFAoFbGltaXQYAiABKAVSBWxpbWl0EhgKBmJlZm9yZRgDIAEoCUgAUgZiZWZvcmUS'
    'FgoFYWZ0ZXIYBCABKAlIAFIFYWZ0ZXISLAoRYXJvdW5kX21lc3NhZ2VfaWQYBSABKAlIAFIPYX'
    'JvdW5kTWVzc2FnZUlkEiUKDWFyb3VuZF91bnJlYWQYBiABKAhIAFIMYXJvdW5kVW5yZWFkQgoK'
    'CHBvc2l0aW9u');

@$core.Deprecated('Use listMessagesResponseDescriptor instead')
const ListMessagesResponse$json = {
  '1': 'ListMessagesResponse',
  '2': [
    {
      '1': 'messages',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'messages'
    },
    {'1': 'older_cursor', '3': 2, '4': 1, '5': 9, '10': 'olderCursor'},
    {'1': 'has_older', '3': 3, '4': 1, '5': 8, '10': 'hasOlder'},
    {'1': 'newer_cursor', '3': 4, '4': 1, '5': 9, '10': 'newerCursor'},
    {'1': 'has_newer', '3': 5, '4': 1, '5': 8, '10': 'hasNewer'},
    {
      '1': 'read_cursors',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.ReadCursor',
      '10': 'readCursors'
    },
  ],
};

/// Descriptor for `ListMessagesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMessagesResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0TWVzc2FnZXNSZXNwb25zZRIzCghtZXNzYWdlcxgBIAMoCzIXLnRva3VseS5jaGF0Ln'
    'YxLk1lc3NhZ2VSCG1lc3NhZ2VzEiEKDG9sZGVyX2N1cnNvchgCIAEoCVILb2xkZXJDdXJzb3IS'
    'GwoJaGFzX29sZGVyGAMgASgIUghoYXNPbGRlchIhCgxuZXdlcl9jdXJzb3IYBCABKAlSC25ld2'
    'VyQ3Vyc29yEhsKCWhhc19uZXdlchgFIAEoCFIIaGFzTmV3ZXISPQoMcmVhZF9jdXJzb3JzGAYg'
    'AygLMhoudG9rdWx5LmNoYXQudjEuUmVhZEN1cnNvclILcmVhZEN1cnNvcnM=');

@$core.Deprecated('Use searchMessagesRequestDescriptor instead')
const SearchMessagesRequest$json = {
  '1': 'SearchMessagesRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'query', '3': 2, '4': 1, '5': 9, '10': 'query'},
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

/// Descriptor for `SearchMessagesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchMessagesRequestDescriptor = $convert.base64Decode(
    'ChVTZWFyY2hNZXNzYWdlc1JlcXVlc3QSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZX'
    'JzYXRpb25JZBIUCgVxdWVyeRgCIAEoCVIFcXVlcnkSMQoEcGFnZRgDIAEoCzIdLnRva3VseS5j'
    'b21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use searchMessagesResponseDescriptor instead')
const SearchMessagesResponse$json = {
  '1': 'SearchMessagesResponse',
  '2': [
    {
      '1': 'messages',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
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

/// Descriptor for `SearchMessagesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchMessagesResponseDescriptor = $convert.base64Decode(
    'ChZTZWFyY2hNZXNzYWdlc1Jlc3BvbnNlEjMKCG1lc3NhZ2VzGAEgAygLMhcudG9rdWx5LmNoYX'
    'QudjEuTWVzc2FnZVIIbWVzc2FnZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEu'
    'UGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use forwardMessagesRequestDescriptor instead')
const ForwardMessagesRequest$json = {
  '1': 'ForwardMessagesRequest',
  '2': [
    {'1': 'message_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'messageIds'},
    {
      '1': 'conversation_ids',
      '3': 2,
      '4': 3,
      '5': 9,
      '8': {},
      '10': 'conversationIds'
    },
    {'1': 'client_id', '3': 3, '4': 1, '5': 9, '8': {}, '10': 'clientId'},
  ],
};

/// Descriptor for `ForwardMessagesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List forwardMessagesRequestDescriptor = $convert.base64Decode(
    'ChZGb3J3YXJkTWVzc2FnZXNSZXF1ZXN0EpABCgttZXNzYWdlX2lkcxgBIAMoCUJvukgOkgELCA'
    'EQCiIFcgOwAQGCtRgSTk9USElOR19UT19GT1JXQVJEirUYGQoLc3RyaW5nLnV1aWQSCklOVkFM'
    'SURfSUSKtRgnChJyZXBlYXRlZC5tYXhfaXRlbXMSEVRPT19NQU5ZX01FU1NBR0VTUgptZXNzYW'
    'dlSWRzEp8BChBjb252ZXJzYXRpb25faWRzGAIgAygJQnS6SA6SAQsIARAKIgVyA7ABAYK1GBJO'
    'T1RISU5HX1RPX0ZPUldBUkSKtRgZCgtzdHJpbmcudXVpZBIKSU5WQUxJRF9JRIq1GCwKEnJlcG'
    'VhdGVkLm1heF9pdGVtcxIWVE9PX01BTllfQ09OVkVSU0FUSU9OU1IPY29udmVyc2F0aW9uSWRz'
    'EkYKCWNsaWVudF9pZBgDIAEoCUIpukgRcg8QASgwMgleXFB7Q2N9KiSCtRgRQ0xJRU5UX0lEX0'
    'lOVkFMSURSCGNsaWVudElk');

@$core.Deprecated('Use forwardMessagesResponseDescriptor instead')
const ForwardMessagesResponse$json = {
  '1': 'ForwardMessagesResponse',
  '2': [
    {
      '1': 'messages',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'messages'
    },
  ],
};

/// Descriptor for `ForwardMessagesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List forwardMessagesResponseDescriptor =
    $convert.base64Decode(
        'ChdGb3J3YXJkTWVzc2FnZXNSZXNwb25zZRIzCghtZXNzYWdlcxgBIAMoCzIXLnRva3VseS5jaG'
        'F0LnYxLk1lc3NhZ2VSCG1lc3NhZ2Vz');

@$core.Deprecated('Use addReactionRequestDescriptor instead')
const AddReactionRequest$json = {
  '1': 'AddReactionRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
  ],
};

/// Descriptor for `AddReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addReactionRequestDescriptor = $convert.base64Decode(
    'ChJBZGRSZWFjdGlvblJlcXVlc3QSHQoKbWVzc2FnZV9pZBgBIAEoCVIJbWVzc2FnZUlkEhQKBW'
    'Vtb2ppGAIgASgJUgVlbW9qaQ==');

@$core.Deprecated('Use addReactionResponseDescriptor instead')
const AddReactionResponse$json = {
  '1': 'AddReactionResponse',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.ReactionCount',
      '10': 'reactions'
    },
  ],
};

/// Descriptor for `AddReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addReactionResponseDescriptor = $convert.base64Decode(
    'ChNBZGRSZWFjdGlvblJlc3BvbnNlEjsKCXJlYWN0aW9ucxgBIAMoCzIdLnRva3VseS5jaGF0Ln'
    'YxLlJlYWN0aW9uQ291bnRSCXJlYWN0aW9ucw==');

@$core.Deprecated('Use removeReactionRequestDescriptor instead')
const RemoveReactionRequest$json = {
  '1': 'RemoveReactionRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '8': {}, '10': 'emoji'},
  ],
};

/// Descriptor for `RemoveReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeReactionRequestDescriptor = $convert.base64Decode(
    'ChVSZW1vdmVSZWFjdGlvblJlcXVlc3QSHQoKbWVzc2FnZV9pZBgBIAEoCVIJbWVzc2FnZUlkEi'
    '4KBWVtb2ppGAIgASgJQhi6SARyAhABgrUYDUVNT0pJX0lOVkFMSURSBWVtb2pp');

@$core.Deprecated('Use removeReactionResponseDescriptor instead')
const RemoveReactionResponse$json = {
  '1': 'RemoveReactionResponse',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.ReactionCount',
      '10': 'reactions'
    },
  ],
};

/// Descriptor for `RemoveReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeReactionResponseDescriptor =
    $convert.base64Decode(
        'ChZSZW1vdmVSZWFjdGlvblJlc3BvbnNlEjsKCXJlYWN0aW9ucxgBIAMoCzIdLnRva3VseS5jaG'
        'F0LnYxLlJlYWN0aW9uQ291bnRSCXJlYWN0aW9ucw==');

@$core.Deprecated('Use listReactionsRequestDescriptor instead')
const ListReactionsRequest$json = {
  '1': 'ListReactionsRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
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

/// Descriptor for `ListReactionsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReactionsRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0UmVhY3Rpb25zUmVxdWVzdBIdCgptZXNzYWdlX2lkGAEgASgJUgltZXNzYWdlSWQSFA'
    'oFZW1vamkYAiABKAlSBWVtb2ppEjEKBHBhZ2UYAyABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBh'
    'Z2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listReactionsResponseDescriptor instead')
const ListReactionsResponse$json = {
  '1': 'ListReactionsResponse',
  '2': [
    {
      '1': 'reactions',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Reaction',
      '10': 'reactions'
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

/// Descriptor for `ListReactionsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReactionsResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0UmVhY3Rpb25zUmVzcG9uc2USNgoJcmVhY3Rpb25zGAEgAygLMhgudG9rdWx5LmNoYX'
    'QudjEuUmVhY3Rpb25SCXJlYWN0aW9ucxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use pinMessageRequestDescriptor instead')
const PinMessageRequest$json = {
  '1': 'PinMessageRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `PinMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinMessageRequestDescriptor = $convert.base64Decode(
    'ChFQaW5NZXNzYWdlUmVxdWVzdBIdCgptZXNzYWdlX2lkGAEgASgJUgltZXNzYWdlSWQ=');

@$core.Deprecated('Use pinMessageResponseDescriptor instead')
const PinMessageResponse$json = {
  '1': 'PinMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
  ],
};

/// Descriptor for `PinMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinMessageResponseDescriptor = $convert.base64Decode(
    'ChJQaW5NZXNzYWdlUmVzcG9uc2USMQoHbWVzc2FnZRgBIAEoCzIXLnRva3VseS5jaGF0LnYxLk'
    '1lc3NhZ2VSB21lc3NhZ2U=');

@$core.Deprecated('Use unpinMessageRequestDescriptor instead')
const UnpinMessageRequest$json = {
  '1': 'UnpinMessageRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `UnpinMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinMessageRequestDescriptor = $convert.base64Decode(
    'ChNVbnBpbk1lc3NhZ2VSZXF1ZXN0Eh0KCm1lc3NhZ2VfaWQYASABKAlSCW1lc3NhZ2VJZA==');

@$core.Deprecated('Use unpinMessageResponseDescriptor instead')
const UnpinMessageResponse$json = {
  '1': 'UnpinMessageResponse',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
  ],
};

/// Descriptor for `UnpinMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinMessageResponseDescriptor = $convert.base64Decode(
    'ChRVbnBpbk1lc3NhZ2VSZXNwb25zZRIxCgdtZXNzYWdlGAEgASgLMhcudG9rdWx5LmNoYXQudj'
    'EuTWVzc2FnZVIHbWVzc2FnZQ==');

@$core.Deprecated('Use listPinnedMessagesRequestDescriptor instead')
const ListPinnedMessagesRequest$json = {
  '1': 'ListPinnedMessagesRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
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

/// Descriptor for `ListPinnedMessagesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPinnedMessagesRequestDescriptor = $convert.base64Decode(
    'ChlMaXN0UGlubmVkTWVzc2FnZXNSZXF1ZXN0EicKD2NvbnZlcnNhdGlvbl9pZBgBIAEoCVIOY2'
    '9udmVyc2F0aW9uSWQSMQoEcGFnZRgCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVl'
    'c3RSBHBhZ2U=');

@$core.Deprecated('Use listPinnedMessagesResponseDescriptor instead')
const ListPinnedMessagesResponse$json = {
  '1': 'ListPinnedMessagesResponse',
  '2': [
    {
      '1': 'messages',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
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

/// Descriptor for `ListPinnedMessagesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPinnedMessagesResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0UGlubmVkTWVzc2FnZXNSZXNwb25zZRIzCghtZXNzYWdlcxgBIAMoCzIXLnRva3VseS'
        '5jaGF0LnYxLk1lc3NhZ2VSCG1lc3NhZ2VzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9u'
        'LnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use listReadReceiptsRequestDescriptor instead')
const ListReadReceiptsRequest$json = {
  '1': 'ListReadReceiptsRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `ListReadReceiptsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReadReceiptsRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0UmVhZFJlY2VpcHRzUmVxdWVzdBIdCgptZXNzYWdlX2lkGAEgASgJUgltZXNzYWdlSW'
        'Q=');

@$core.Deprecated('Use readReceiptDescriptor instead')
const ReadReceipt$json = {
  '1': 'ReadReceipt',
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
      '1': 'read_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'readAt'
    },
  ],
};

/// Descriptor for `ReadReceipt`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List readReceiptDescriptor = $convert.base64Decode(
    'CgtSZWFkUmVjZWlwdBIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbW'
    'FyeVIEdXNlchIzCgdyZWFkX2F0GAIgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIG'
    'cmVhZEF0');

@$core.Deprecated('Use listReadReceiptsResponseDescriptor instead')
const ListReadReceiptsResponse$json = {
  '1': 'ListReadReceiptsResponse',
  '2': [
    {
      '1': 'receipts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.ReadReceipt',
      '10': 'receipts'
    },
    {
      '1': 'unread_member_count',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'unreadMemberCount'
    },
  ],
};

/// Descriptor for `ListReadReceiptsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReadReceiptsResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0UmVhZFJlY2VpcHRzUmVzcG9uc2USNwoIcmVjZWlwdHMYASADKAsyGy50b2t1bHkuY2'
    'hhdC52MS5SZWFkUmVjZWlwdFIIcmVjZWlwdHMSLgoTdW5yZWFkX21lbWJlcl9jb3VudBgCIAEo'
    'BVIRdW5yZWFkTWVtYmVyQ291bnQ=');

@$core.Deprecated('Use listSharedMediaRequestDescriptor instead')
const ListSharedMediaRequest$json = {
  '1': 'ListSharedMediaRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {
      '1': 'filter',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.SharedMediaFilter',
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

/// Descriptor for `ListSharedMediaRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSharedMediaRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0U2hhcmVkTWVkaWFSZXF1ZXN0EicKD2NvbnZlcnNhdGlvbl9pZBgBIAEoCVIOY29udm'
    'Vyc2F0aW9uSWQSOQoGZmlsdGVyGAIgASgOMiEudG9rdWx5LmNoYXQudjEuU2hhcmVkTWVkaWFG'
    'aWx0ZXJSBmZpbHRlchIxCgRwYWdlGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdW'
    'VzdFIEcGFnZQ==');

@$core.Deprecated('Use sharedMediaDescriptor instead')
const SharedMedia$json = {
  '1': 'SharedMedia',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
    {'1': 'seq', '3': 2, '4': 1, '5': 3, '10': 'seq'},
    {'1': 'sender_id', '3': 3, '4': 1, '5': 9, '10': 'senderId'},
    {
      '1': 'attachment',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.Attachment',
      '10': 'attachment'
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

/// Descriptor for `SharedMedia`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List sharedMediaDescriptor = $convert.base64Decode(
    'CgtTaGFyZWRNZWRpYRIdCgptZXNzYWdlX2lkGAEgASgJUgltZXNzYWdlSWQSEAoDc2VxGAIgAS'
    'gDUgNzZXESGwoJc2VuZGVyX2lkGAMgASgJUghzZW5kZXJJZBI7CgphdHRhY2htZW50GAQgASgL'
    'MhsudG9rdWx5Lm1lZGlhLnYxLkF0dGFjaG1lbnRSCmF0dGFjaG1lbnQSOQoKY3JlYXRlZF9hdB'
    'gFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdA==');

@$core.Deprecated('Use listSharedMediaResponseDescriptor instead')
const ListSharedMediaResponse$json = {
  '1': 'ListSharedMediaResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.SharedMedia',
      '10': 'items'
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

/// Descriptor for `ListSharedMediaResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSharedMediaResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0U2hhcmVkTWVkaWFSZXNwb25zZRIxCgVpdGVtcxgBIAMoCzIbLnRva3VseS5jaGF0Ln'
    'YxLlNoYXJlZE1lZGlhUgVpdGVtcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use povRequestDescriptor instead')
const PovRequest$json = {
  '1': 'PovRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'conversation_id', '3': 2, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'requester_id', '3': 3, '4': 1, '5': 9, '10': 'requesterId'},
    {'1': 'target_id', '3': 4, '4': 1, '5': 9, '10': 'targetId'},
    {'1': 'note', '3': 5, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'state',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.PovState',
      '10': 'state'
    },
    {
      '1': 'expires_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {
      '1': 'request_message_id',
      '3': 8,
      '4': 1,
      '5': 9,
      '10': 'requestMessageId'
    },
    {'1': 'reply_message_id', '3': 9, '4': 1, '5': 9, '10': 'replyMessageId'},
    {
      '1': 'created_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'answered_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'answeredAt'
    },
    {'1': 'saved', '3': 12, '4': 1, '5': 8, '10': 'saved'},
    {
      '1': 'reply_expires_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'replyExpiresAt'
    },
    {'1': 'reply_expired', '3': 14, '4': 1, '5': 8, '10': 'replyExpired'},
  ],
};

/// Descriptor for `PovRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List povRequestDescriptor = $convert.base64Decode(
    'CgpQb3ZSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBInCg9jb252ZXJzYXRpb25faWQYAiABKAlSDm'
    'NvbnZlcnNhdGlvbklkEiEKDHJlcXVlc3Rlcl9pZBgDIAEoCVILcmVxdWVzdGVySWQSGwoJdGFy'
    'Z2V0X2lkGAQgASgJUgh0YXJnZXRJZBISCgRub3RlGAUgASgJUgRub3RlEi4KBXN0YXRlGAYgAS'
    'gOMhgudG9rdWx5LmNoYXQudjEuUG92U3RhdGVSBXN0YXRlEjkKCmV4cGlyZXNfYXQYByABKAsy'
    'Gi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglleHBpcmVzQXQSLAoScmVxdWVzdF9tZXNzYW'
    'dlX2lkGAggASgJUhByZXF1ZXN0TWVzc2FnZUlkEigKEHJlcGx5X21lc3NhZ2VfaWQYCSABKAlS'
    'DnJlcGx5TWVzc2FnZUlkEjkKCmNyZWF0ZWRfYXQYCiABKAsyGi5nb29nbGUucHJvdG9idWYuVG'
    'ltZXN0YW1wUgljcmVhdGVkQXQSOwoLYW5zd2VyZWRfYXQYCyABKAsyGi5nb29nbGUucHJvdG9i'
    'dWYuVGltZXN0YW1wUgphbnN3ZXJlZEF0EhQKBXNhdmVkGAwgASgIUgVzYXZlZBJEChByZXBseV'
    '9leHBpcmVzX2F0GA0gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIOcmVwbHlFeHBp'
    'cmVzQXQSIwoNcmVwbHlfZXhwaXJlZBgOIAEoCFIMcmVwbHlFeHBpcmVk');

@$core.Deprecated('Use povReplyDescriptor instead')
const PovReply$json = {
  '1': 'PovReply',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
    {
      '1': 'expires_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {'1': 'saved', '3': 3, '4': 1, '5': 8, '10': 'saved'},
    {'1': 'expired', '3': 4, '4': 1, '5': 8, '10': 'expired'},
  ],
};

/// Descriptor for `PovReply`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List povReplyDescriptor = $convert.base64Decode(
    'CghQb3ZSZXBseRIdCgpyZXF1ZXN0X2lkGAEgASgJUglyZXF1ZXN0SWQSOQoKZXhwaXJlc19hdB'
    'gCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdBIUCgVzYXZlZBgD'
    'IAEoCFIFc2F2ZWQSGAoHZXhwaXJlZBgEIAEoCFIHZXhwaXJlZA==');

@$core.Deprecated('Use requestPovRequestDescriptor instead')
const RequestPovRequest$json = {
  '1': 'RequestPovRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'note', '3': 2, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `RequestPovRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestPovRequestDescriptor = $convert.base64Decode(
    'ChFSZXF1ZXN0UG92UmVxdWVzdBInCg9jb252ZXJzYXRpb25faWQYASABKAlSDmNvbnZlcnNhdG'
    'lvbklkEhIKBG5vdGUYAiABKAlSBG5vdGU=');

@$core.Deprecated('Use requestPovResponseDescriptor instead')
const RequestPovResponse$json = {
  '1': 'RequestPovResponse',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PovRequest',
      '10': 'request'
    },
    {
      '1': 'message',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
  ],
};

/// Descriptor for `RequestPovResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestPovResponseDescriptor = $convert.base64Decode(
    'ChJSZXF1ZXN0UG92UmVzcG9uc2USNAoHcmVxdWVzdBgBIAEoCzIaLnRva3VseS5jaGF0LnYxLl'
    'BvdlJlcXVlc3RSB3JlcXVlc3QSMQoHbWVzc2FnZRgCIAEoCzIXLnRva3VseS5jaGF0LnYxLk1l'
    'c3NhZ2VSB21lc3NhZ2U=');

@$core.Deprecated('Use answerPovRequestDescriptor instead')
const AnswerPovRequest$json = {
  '1': 'AnswerPovRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
    {
      '1': 'attachment_asset_ids',
      '3': 2,
      '4': 3,
      '5': 9,
      '10': 'attachmentAssetIds'
    },
    {'1': 'client_id', '3': 3, '4': 1, '5': 9, '8': {}, '10': 'clientId'},
    {'1': 'text', '3': 4, '4': 1, '5': 9, '10': 'text'},
  ],
};

/// Descriptor for `AnswerPovRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerPovRequestDescriptor = $convert.base64Decode(
    'ChBBbnN3ZXJQb3ZSZXF1ZXN0Eh0KCnJlcXVlc3RfaWQYASABKAlSCXJlcXVlc3RJZBIwChRhdH'
    'RhY2htZW50X2Fzc2V0X2lkcxgCIAMoCVISYXR0YWNobWVudEFzc2V0SWRzEkYKCWNsaWVudF9p'
    'ZBgDIAEoCUIpukgRcg8QAShAMgleXFB7Q2N9KiSCtRgRQ0xJRU5UX0lEX0lOVkFMSURSCGNsaW'
    'VudElkEhIKBHRleHQYBCABKAlSBHRleHQ=');

@$core.Deprecated('Use answerPovResponseDescriptor instead')
const AnswerPovResponse$json = {
  '1': 'AnswerPovResponse',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PovRequest',
      '10': 'request'
    },
    {
      '1': 'message',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
  ],
};

/// Descriptor for `AnswerPovResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List answerPovResponseDescriptor = $convert.base64Decode(
    'ChFBbnN3ZXJQb3ZSZXNwb25zZRI0CgdyZXF1ZXN0GAEgASgLMhoudG9rdWx5LmNoYXQudjEuUG'
    '92UmVxdWVzdFIHcmVxdWVzdBIxCgdtZXNzYWdlGAIgASgLMhcudG9rdWx5LmNoYXQudjEuTWVz'
    'c2FnZVIHbWVzc2FnZQ==');

@$core.Deprecated('Use declinePovRequestDescriptor instead')
const DeclinePovRequest$json = {
  '1': 'DeclinePovRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
  ],
};

/// Descriptor for `DeclinePovRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List declinePovRequestDescriptor = $convert.base64Decode(
    'ChFEZWNsaW5lUG92UmVxdWVzdBIdCgpyZXF1ZXN0X2lkGAEgASgJUglyZXF1ZXN0SWQ=');

@$core.Deprecated('Use declinePovResponseDescriptor instead')
const DeclinePovResponse$json = {
  '1': 'DeclinePovResponse',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PovRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `DeclinePovResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List declinePovResponseDescriptor = $convert.base64Decode(
    'ChJEZWNsaW5lUG92UmVzcG9uc2USNAoHcmVxdWVzdBgBIAEoCzIaLnRva3VseS5jaGF0LnYxLl'
    'BvdlJlcXVlc3RSB3JlcXVlc3Q=');

@$core.Deprecated('Use cancelPovRequestDescriptor instead')
const CancelPovRequest$json = {
  '1': 'CancelPovRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
  ],
};

/// Descriptor for `CancelPovRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelPovRequestDescriptor = $convert.base64Decode(
    'ChBDYW5jZWxQb3ZSZXF1ZXN0Eh0KCnJlcXVlc3RfaWQYASABKAlSCXJlcXVlc3RJZA==');

@$core.Deprecated('Use cancelPovResponseDescriptor instead')
const CancelPovResponse$json = {
  '1': 'CancelPovResponse',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PovRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `CancelPovResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelPovResponseDescriptor = $convert.base64Decode(
    'ChFDYW5jZWxQb3ZSZXNwb25zZRI0CgdyZXF1ZXN0GAEgASgLMhoudG9rdWx5LmNoYXQudjEuUG'
    '92UmVxdWVzdFIHcmVxdWVzdA==');

@$core.Deprecated('Use savePovRequestDescriptor instead')
const SavePovRequest$json = {
  '1': 'SavePovRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
  ],
};

/// Descriptor for `SavePovRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List savePovRequestDescriptor = $convert.base64Decode(
    'Cg5TYXZlUG92UmVxdWVzdBIdCgpyZXF1ZXN0X2lkGAEgASgJUglyZXF1ZXN0SWQ=');

@$core.Deprecated('Use savePovResponseDescriptor instead')
const SavePovResponse$json = {
  '1': 'SavePovResponse',
  '2': [
    {
      '1': 'request',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PovRequest',
      '10': 'request'
    },
  ],
};

/// Descriptor for `SavePovResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List savePovResponseDescriptor = $convert.base64Decode(
    'Cg9TYXZlUG92UmVzcG9uc2USNAoHcmVxdWVzdBgBIAEoCzIaLnRva3VseS5jaGF0LnYxLlBvdl'
    'JlcXVlc3RSB3JlcXVlc3Q=');

@$core.Deprecated('Use callDescriptor instead')
const Call$json = {
  '1': 'Call',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'conversation_id', '3': 2, '4': 1, '5': 9, '10': 'conversationId'},
    {
      '1': 'started_by',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'startedBy'
    },
    {'1': 'video', '3': 4, '4': 1, '5': 8, '10': 'video'},
    {
      '1': 'state',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.CallState',
      '10': 'state'
    },
    {
      '1': 'end_reason',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.CallEndReason',
      '10': 'endReason'
    },
    {
      '1': 'started_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startedAt'
    },
    {
      '1': 'answered_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'answeredAt'
    },
    {
      '1': 'ended_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endedAt'
    },
    {'1': 'duration_seconds', '3': 10, '4': 1, '5': 5, '10': 'durationSeconds'},
    {
      '1': 'ring_expires_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'ringExpiresAt'
    },
    {
      '1': 'participants',
      '3': 12,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.CallParticipant',
      '10': 'participants'
    },
    {'1': 'message_id', '3': 13, '4': 1, '5': 9, '10': 'messageId'},
  ],
};

/// Descriptor for `Call`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List callDescriptor = $convert.base64Decode(
    'CgRDYWxsEg4KAmlkGAEgASgJUgJpZBInCg9jb252ZXJzYXRpb25faWQYAiABKAlSDmNvbnZlcn'
    'NhdGlvbklkEjwKCnN0YXJ0ZWRfYnkYAyABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1t'
    'YXJ5UglzdGFydGVkQnkSFAoFdmlkZW8YBCABKAhSBXZpZGVvEi8KBXN0YXRlGAUgASgOMhkudG'
    '9rdWx5LmNoYXQudjEuQ2FsbFN0YXRlUgVzdGF0ZRI8CgplbmRfcmVhc29uGAYgASgOMh0udG9r'
    'dWx5LmNoYXQudjEuQ2FsbEVuZFJlYXNvblIJZW5kUmVhc29uEjkKCnN0YXJ0ZWRfYXQYByABKA'
    'syGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglzdGFydGVkQXQSOwoLYW5zd2VyZWRfYXQY'
    'CCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgphbnN3ZXJlZEF0EjUKCGVuZGVkX2'
    'F0GAkgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIHZW5kZWRBdBIpChBkdXJhdGlv'
    'bl9zZWNvbmRzGAogASgFUg9kdXJhdGlvblNlY29uZHMSQgoPcmluZ19leHBpcmVzX2F0GAsgAS'
    'gLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFINcmluZ0V4cGlyZXNBdBJDCgxwYXJ0aWNp'
    'cGFudHMYDCADKAsyHy50b2t1bHkuY2hhdC52MS5DYWxsUGFydGljaXBhbnRSDHBhcnRpY2lwYW'
    '50cxIdCgptZXNzYWdlX2lkGA0gASgJUgltZXNzYWdlSWQ=');

@$core.Deprecated('Use callParticipantDescriptor instead')
const CallParticipant$json = {
  '1': 'CallParticipant',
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
      '6': '.tokuly.chat.v1.CallParticipantState',
      '10': 'state'
    },
    {
      '1': 'joined_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
    {
      '1': 'left_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'leftAt'
    },
  ],
};

/// Descriptor for `CallParticipant`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List callParticipantDescriptor = $convert.base64Decode(
    'Cg9DYWxsUGFydGljaXBhbnQSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlcl'
    'N1bW1hcnlSBHVzZXISOgoFc3RhdGUYAiABKA4yJC50b2t1bHkuY2hhdC52MS5DYWxsUGFydGlj'
    'aXBhbnRTdGF0ZVIFc3RhdGUSNwoJam9pbmVkX2F0GAMgASgLMhouZ29vZ2xlLnByb3RvYnVmLl'
    'RpbWVzdGFtcFIIam9pbmVkQXQSMwoHbGVmdF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5U'
    'aW1lc3RhbXBSBmxlZnRBdA==');

@$core.Deprecated('Use callSummaryDescriptor instead')
const CallSummary$json = {
  '1': 'CallSummary',
  '2': [
    {'1': 'call_id', '3': 1, '4': 1, '5': 9, '10': 'callId'},
    {'1': 'video', '3': 2, '4': 1, '5': 8, '10': 'video'},
    {
      '1': 'state',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.CallState',
      '10': 'state'
    },
    {
      '1': 'end_reason',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.CallEndReason',
      '10': 'endReason'
    },
    {'1': 'duration_seconds', '3': 5, '4': 1, '5': 5, '10': 'durationSeconds'},
    {'1': 'started_by_id', '3': 6, '4': 1, '5': 9, '10': 'startedById'},
  ],
};

/// Descriptor for `CallSummary`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List callSummaryDescriptor = $convert.base64Decode(
    'CgtDYWxsU3VtbWFyeRIXCgdjYWxsX2lkGAEgASgJUgZjYWxsSWQSFAoFdmlkZW8YAiABKAhSBX'
    'ZpZGVvEi8KBXN0YXRlGAMgASgOMhkudG9rdWx5LmNoYXQudjEuQ2FsbFN0YXRlUgVzdGF0ZRI8'
    'CgplbmRfcmVhc29uGAQgASgOMh0udG9rdWx5LmNoYXQudjEuQ2FsbEVuZFJlYXNvblIJZW5kUm'
    'Vhc29uEikKEGR1cmF0aW9uX3NlY29uZHMYBSABKAVSD2R1cmF0aW9uU2Vjb25kcxIiCg1zdGFy'
    'dGVkX2J5X2lkGAYgASgJUgtzdGFydGVkQnlJZA==');

@$core.Deprecated('Use callCredentialsDescriptor instead')
const CallCredentials$json = {
  '1': 'CallCredentials',
  '2': [
    {'1': 'url', '3': 1, '4': 1, '5': 9, '10': 'url'},
    {'1': 'token', '3': 2, '4': 1, '5': 9, '10': 'token'},
    {'1': 'room', '3': 3, '4': 1, '5': 9, '10': 'room'},
    {
      '1': 'expires_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `CallCredentials`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List callCredentialsDescriptor = $convert.base64Decode(
    'Cg9DYWxsQ3JlZGVudGlhbHMSEAoDdXJsGAEgASgJUgN1cmwSFAoFdG9rZW4YAiABKAlSBXRva2'
    'VuEhIKBHJvb20YAyABKAlSBHJvb20SOQoKZXhwaXJlc19hdBgEIAEoCzIaLmdvb2dsZS5wcm90'
    'b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdA==');

@$core.Deprecated('Use startCallRequestDescriptor instead')
const StartCallRequest$json = {
  '1': 'StartCallRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'video', '3': 2, '4': 1, '5': 8, '10': 'video'},
  ],
};

/// Descriptor for `StartCallRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startCallRequestDescriptor = $convert.base64Decode(
    'ChBTdGFydENhbGxSZXF1ZXN0EicKD2NvbnZlcnNhdGlvbl9pZBgBIAEoCVIOY29udmVyc2F0aW'
    '9uSWQSFAoFdmlkZW8YAiABKAhSBXZpZGVv');

@$core.Deprecated('Use startCallResponseDescriptor instead')
const StartCallResponse$json = {
  '1': 'StartCallResponse',
  '2': [
    {
      '1': 'call',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Call',
      '10': 'call'
    },
    {
      '1': 'credentials',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.CallCredentials',
      '10': 'credentials'
    },
  ],
};

/// Descriptor for `StartCallResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startCallResponseDescriptor = $convert.base64Decode(
    'ChFTdGFydENhbGxSZXNwb25zZRIoCgRjYWxsGAEgASgLMhQudG9rdWx5LmNoYXQudjEuQ2FsbF'
    'IEY2FsbBJBCgtjcmVkZW50aWFscxgCIAEoCzIfLnRva3VseS5jaGF0LnYxLkNhbGxDcmVkZW50'
    'aWFsc1ILY3JlZGVudGlhbHM=');

@$core.Deprecated('Use joinCallRequestDescriptor instead')
const JoinCallRequest$json = {
  '1': 'JoinCallRequest',
  '2': [
    {'1': 'call_id', '3': 1, '4': 1, '5': 9, '10': 'callId'},
  ],
};

/// Descriptor for `JoinCallRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinCallRequestDescriptor = $convert
    .base64Decode('Cg9Kb2luQ2FsbFJlcXVlc3QSFwoHY2FsbF9pZBgBIAEoCVIGY2FsbElk');

@$core.Deprecated('Use joinCallResponseDescriptor instead')
const JoinCallResponse$json = {
  '1': 'JoinCallResponse',
  '2': [
    {
      '1': 'call',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Call',
      '10': 'call'
    },
    {
      '1': 'credentials',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.CallCredentials',
      '10': 'credentials'
    },
  ],
};

/// Descriptor for `JoinCallResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinCallResponseDescriptor = $convert.base64Decode(
    'ChBKb2luQ2FsbFJlc3BvbnNlEigKBGNhbGwYASABKAsyFC50b2t1bHkuY2hhdC52MS5DYWxsUg'
    'RjYWxsEkEKC2NyZWRlbnRpYWxzGAIgASgLMh8udG9rdWx5LmNoYXQudjEuQ2FsbENyZWRlbnRp'
    'YWxzUgtjcmVkZW50aWFscw==');

@$core.Deprecated('Use declineCallRequestDescriptor instead')
const DeclineCallRequest$json = {
  '1': 'DeclineCallRequest',
  '2': [
    {'1': 'call_id', '3': 1, '4': 1, '5': 9, '10': 'callId'},
  ],
};

/// Descriptor for `DeclineCallRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List declineCallRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWNsaW5lQ2FsbFJlcXVlc3QSFwoHY2FsbF9pZBgBIAEoCVIGY2FsbElk');

@$core.Deprecated('Use declineCallResponseDescriptor instead')
const DeclineCallResponse$json = {
  '1': 'DeclineCallResponse',
  '2': [
    {
      '1': 'call',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Call',
      '10': 'call'
    },
  ],
};

/// Descriptor for `DeclineCallResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List declineCallResponseDescriptor = $convert.base64Decode(
    'ChNEZWNsaW5lQ2FsbFJlc3BvbnNlEigKBGNhbGwYASABKAsyFC50b2t1bHkuY2hhdC52MS5DYW'
    'xsUgRjYWxs');

@$core.Deprecated('Use leaveCallRequestDescriptor instead')
const LeaveCallRequest$json = {
  '1': 'LeaveCallRequest',
  '2': [
    {'1': 'call_id', '3': 1, '4': 1, '5': 9, '10': 'callId'},
  ],
};

/// Descriptor for `LeaveCallRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveCallRequestDescriptor = $convert.base64Decode(
    'ChBMZWF2ZUNhbGxSZXF1ZXN0EhcKB2NhbGxfaWQYASABKAlSBmNhbGxJZA==');

@$core.Deprecated('Use leaveCallResponseDescriptor instead')
const LeaveCallResponse$json = {
  '1': 'LeaveCallResponse',
  '2': [
    {
      '1': 'call',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Call',
      '10': 'call'
    },
  ],
};

/// Descriptor for `LeaveCallResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveCallResponseDescriptor = $convert.base64Decode(
    'ChFMZWF2ZUNhbGxSZXNwb25zZRIoCgRjYWxsGAEgASgLMhQudG9rdWx5LmNoYXQudjEuQ2FsbF'
    'IEY2FsbA==');

@$core.Deprecated('Use getCallRequestDescriptor instead')
const GetCallRequest$json = {
  '1': 'GetCallRequest',
  '2': [
    {'1': 'call_id', '3': 1, '4': 1, '5': 9, '10': 'callId'},
  ],
};

/// Descriptor for `GetCallRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCallRequestDescriptor = $convert
    .base64Decode('Cg5HZXRDYWxsUmVxdWVzdBIXCgdjYWxsX2lkGAEgASgJUgZjYWxsSWQ=');

@$core.Deprecated('Use getCallResponseDescriptor instead')
const GetCallResponse$json = {
  '1': 'GetCallResponse',
  '2': [
    {
      '1': 'call',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Call',
      '10': 'call'
    },
  ],
};

/// Descriptor for `GetCallResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCallResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRDYWxsUmVzcG9uc2USKAoEY2FsbBgBIAEoCzIULnRva3VseS5jaGF0LnYxLkNhbGxSBG'
    'NhbGw=');

@$core.Deprecated('Use listCallsRequestDescriptor instead')
const ListCallsRequest$json = {
  '1': 'ListCallsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'missed_only', '3': 2, '4': 1, '5': 8, '10': 'missedOnly'},
  ],
};

/// Descriptor for `ListCallsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCallsRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0Q2FsbHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2'
    'VSZXF1ZXN0UgRwYWdlEh8KC21pc3NlZF9vbmx5GAIgASgIUgptaXNzZWRPbmx5');

@$core.Deprecated('Use listCallsResponseDescriptor instead')
const ListCallsResponse$json = {
  '1': 'ListCallsResponse',
  '2': [
    {
      '1': 'calls',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.Call',
      '10': 'calls'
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

/// Descriptor for `ListCallsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCallsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0Q2FsbHNSZXNwb25zZRIqCgVjYWxscxgBIAMoCzIULnRva3VseS5jaGF0LnYxLkNhbG'
    'xSBWNhbGxzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use assistProviderOptionDescriptor instead')
const AssistProviderOption$json = {
  '1': 'AssistProviderOption',
  '2': [
    {
      '1': 'provider',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'provider'
    },
    {'1': 'recipient', '3': 2, '4': 1, '5': 9, '10': 'recipient'},
    {'1': 'model', '3': 3, '4': 1, '5': 9, '10': 'model'},
    {'1': 'is_default', '3': 4, '4': 1, '5': 8, '10': 'isDefault'},
    {'1': 'accepts_own_key', '3': 5, '4': 1, '5': 8, '10': 'acceptsOwnKey'},
    {'1': 'usable', '3': 6, '4': 1, '5': 8, '10': 'usable'},
  ],
};

/// Descriptor for `AssistProviderOption`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assistProviderOptionDescriptor = $convert.base64Decode(
    'ChRBc3Npc3RQcm92aWRlck9wdGlvbhI2Cghwcm92aWRlchgBIAEoDjIaLnRva3VseS5jaGF0Ln'
    'YxLkFpUHJvdmlkZXJSCHByb3ZpZGVyEhwKCXJlY2lwaWVudBgCIAEoCVIJcmVjaXBpZW50EhQK'
    'BW1vZGVsGAMgASgJUgVtb2RlbBIdCgppc19kZWZhdWx0GAQgASgIUglpc0RlZmF1bHQSJgoPYW'
    'NjZXB0c19vd25fa2V5GAUgASgIUg1hY2NlcHRzT3duS2V5EhYKBnVzYWJsZRgGIAEoCFIGdXNh'
    'Ymxl');

@$core.Deprecated('Use ownApiKeyDescriptor instead')
const OwnApiKey$json = {
  '1': 'OwnApiKey',
  '2': [
    {
      '1': 'provider',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'provider'
    },
    {'1': 'last4', '3': 2, '4': 1, '5': 9, '10': 'last4'},
    {
      '1': 'set_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'setAt'
    },
  ],
};

/// Descriptor for `OwnApiKey`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ownApiKeyDescriptor = $convert.base64Decode(
    'CglPd25BcGlLZXkSNgoIcHJvdmlkZXIYASABKA4yGi50b2t1bHkuY2hhdC52MS5BaVByb3ZpZG'
    'VyUghwcm92aWRlchIUCgVsYXN0NBgCIAEoCVIFbGFzdDQSMQoGc2V0X2F0GAMgASgLMhouZ29v'
    'Z2xlLnByb3RvYnVmLlRpbWVzdGFtcFIFc2V0QXQ=');

@$core.Deprecated('Use assistSettingsDescriptor instead')
const AssistSettings$json = {
  '1': 'AssistSettings',
  '2': [
    {
      '1': 'providers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistProviderOption',
      '10': 'providers'
    },
    {
      '1': 'chosen_provider',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'chosenProvider'
    },
    {'1': 'off', '3': 3, '4': 1, '5': 8, '10': 'off'},
    {
      '1': 'effective_provider',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'effectiveProvider'
    },
    {
      '1': 'effective_recipient',
      '3': 5,
      '4': 1,
      '5': 9,
      '10': 'effectiveRecipient'
    },
    {
      '1': 'own_keys',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.OwnApiKey',
      '10': 'ownKeys'
    },
    {'1': 'allow_message_use', '3': 7, '4': 1, '5': 8, '10': 'allowMessageUse'},
    {
      '1': 'allow_message_use_is_default',
      '3': 8,
      '4': 1,
      '5': 8,
      '10': 'allowMessageUseIsDefault'
    },
    {
      '1': 'bot',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'bot'
    },
    {'1': 'bot_enabled', '3': 10, '4': 1, '5': 8, '10': 'botEnabled'},
    {
      '1': 'bot_enabled_is_default',
      '3': 11,
      '4': 1,
      '5': 8,
      '10': 'botEnabledIsDefault'
    },
    {
      '1': 'bot_tools_allowed',
      '3': 12,
      '4': 3,
      '5': 14,
      '6': '.tokuly.chat.v1.BotTool',
      '10': 'botToolsAllowed'
    },
  ],
};

/// Descriptor for `AssistSettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assistSettingsDescriptor = $convert.base64Decode(
    'Cg5Bc3Npc3RTZXR0aW5ncxJCCglwcm92aWRlcnMYASADKAsyJC50b2t1bHkuY2hhdC52MS5Bc3'
    'Npc3RQcm92aWRlck9wdGlvblIJcHJvdmlkZXJzEkMKD2Nob3Nlbl9wcm92aWRlchgCIAEoDjIa'
    'LnRva3VseS5jaGF0LnYxLkFpUHJvdmlkZXJSDmNob3NlblByb3ZpZGVyEhAKA29mZhgDIAEoCF'
    'IDb2ZmEkkKEmVmZmVjdGl2ZV9wcm92aWRlchgEIAEoDjIaLnRva3VseS5jaGF0LnYxLkFpUHJv'
    'dmlkZXJSEWVmZmVjdGl2ZVByb3ZpZGVyEi8KE2VmZmVjdGl2ZV9yZWNpcGllbnQYBSABKAlSEm'
    'VmZmVjdGl2ZVJlY2lwaWVudBI0Cghvd25fa2V5cxgGIAMoCzIZLnRva3VseS5jaGF0LnYxLk93'
    'bkFwaUtleVIHb3duS2V5cxIqChFhbGxvd19tZXNzYWdlX3VzZRgHIAEoCFIPYWxsb3dNZXNzYW'
    'dlVXNlEj4KHGFsbG93X21lc3NhZ2VfdXNlX2lzX2RlZmF1bHQYCCABKAhSGGFsbG93TWVzc2Fn'
    'ZVVzZUlzRGVmYXVsdBIvCgNib3QYCSABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYX'
    'J5UgNib3QSHwoLYm90X2VuYWJsZWQYCiABKAhSCmJvdEVuYWJsZWQSMwoWYm90X2VuYWJsZWRf'
    'aXNfZGVmYXVsdBgLIAEoCFITYm90RW5hYmxlZElzRGVmYXVsdBJDChFib3RfdG9vbHNfYWxsb3'
    'dlZBgMIAMoDjIXLnRva3VseS5jaGF0LnYxLkJvdFRvb2xSD2JvdFRvb2xzQWxsb3dlZA==');

@$core.Deprecated('Use getAssistSettingsRequestDescriptor instead')
const GetAssistSettingsRequest$json = {
  '1': 'GetAssistSettingsRequest',
};

/// Descriptor for `GetAssistSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAssistSettingsRequestDescriptor =
    $convert.base64Decode('ChhHZXRBc3Npc3RTZXR0aW5nc1JlcXVlc3Q=');

@$core.Deprecated('Use getAssistSettingsResponseDescriptor instead')
const GetAssistSettingsResponse$json = {
  '1': 'GetAssistSettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetAssistSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAssistSettingsResponseDescriptor =
    $convert.base64Decode(
        'ChlHZXRBc3Npc3RTZXR0aW5nc1Jlc3BvbnNlEjoKCHNldHRpbmdzGAEgASgLMh4udG9rdWx5Lm'
        'NoYXQudjEuQXNzaXN0U2V0dGluZ3NSCHNldHRpbmdz');

@$core.Deprecated('Use chooseAssistProviderRequestDescriptor instead')
const ChooseAssistProviderRequest$json = {
  '1': 'ChooseAssistProviderRequest',
  '2': [
    {
      '1': 'provider',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'provider'
    },
    {'1': 'off', '3': 2, '4': 1, '5': 8, '10': 'off'},
  ],
};

/// Descriptor for `ChooseAssistProviderRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chooseAssistProviderRequestDescriptor =
    $convert.base64Decode(
        'ChtDaG9vc2VBc3Npc3RQcm92aWRlclJlcXVlc3QSNgoIcHJvdmlkZXIYASABKA4yGi50b2t1bH'
        'kuY2hhdC52MS5BaVByb3ZpZGVyUghwcm92aWRlchIQCgNvZmYYAiABKAhSA29mZg==');

@$core.Deprecated('Use chooseAssistProviderResponseDescriptor instead')
const ChooseAssistProviderResponse$json = {
  '1': 'ChooseAssistProviderResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `ChooseAssistProviderResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chooseAssistProviderResponseDescriptor =
    $convert.base64Decode(
        'ChxDaG9vc2VBc3Npc3RQcm92aWRlclJlc3BvbnNlEjoKCHNldHRpbmdzGAEgASgLMh4udG9rdW'
        'x5LmNoYXQudjEuQXNzaXN0U2V0dGluZ3NSCHNldHRpbmdz');

@$core.Deprecated('Use setOwnApiKeyRequestDescriptor instead')
const SetOwnApiKeyRequest$json = {
  '1': 'SetOwnApiKeyRequest',
  '2': [
    {
      '1': 'provider',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'provider'
    },
    {'1': 'api_key', '3': 2, '4': 1, '5': 9, '10': 'apiKey'},
  ],
};

/// Descriptor for `SetOwnApiKeyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setOwnApiKeyRequestDescriptor = $convert.base64Decode(
    'ChNTZXRPd25BcGlLZXlSZXF1ZXN0EjYKCHByb3ZpZGVyGAEgASgOMhoudG9rdWx5LmNoYXQudj'
    'EuQWlQcm92aWRlclIIcHJvdmlkZXISFwoHYXBpX2tleRgCIAEoCVIGYXBpS2V5');

@$core.Deprecated('Use setOwnApiKeyResponseDescriptor instead')
const SetOwnApiKeyResponse$json = {
  '1': 'SetOwnApiKeyResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `SetOwnApiKeyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setOwnApiKeyResponseDescriptor = $convert.base64Decode(
    'ChRTZXRPd25BcGlLZXlSZXNwb25zZRI6CghzZXR0aW5ncxgBIAEoCzIeLnRva3VseS5jaGF0Ln'
    'YxLkFzc2lzdFNldHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use removeOwnApiKeyRequestDescriptor instead')
const RemoveOwnApiKeyRequest$json = {
  '1': 'RemoveOwnApiKeyRequest',
  '2': [
    {
      '1': 'provider',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'provider'
    },
  ],
};

/// Descriptor for `RemoveOwnApiKeyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeOwnApiKeyRequestDescriptor =
    $convert.base64Decode(
        'ChZSZW1vdmVPd25BcGlLZXlSZXF1ZXN0EjYKCHByb3ZpZGVyGAEgASgOMhoudG9rdWx5LmNoYX'
        'QudjEuQWlQcm92aWRlclIIcHJvdmlkZXI=');

@$core.Deprecated('Use removeOwnApiKeyResponseDescriptor instead')
const RemoveOwnApiKeyResponse$json = {
  '1': 'RemoveOwnApiKeyResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `RemoveOwnApiKeyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeOwnApiKeyResponseDescriptor =
    $convert.base64Decode(
        'ChdSZW1vdmVPd25BcGlLZXlSZXNwb25zZRI6CghzZXR0aW5ncxgBIAEoCzIeLnRva3VseS5jaG'
        'F0LnYxLkFzc2lzdFNldHRpbmdzUghzZXR0aW5ncw==');

@$core.Deprecated('Use setAiMessageConsentRequestDescriptor instead')
const SetAiMessageConsentRequest$json = {
  '1': 'SetAiMessageConsentRequest',
  '2': [
    {'1': 'allow', '3': 1, '4': 1, '5': 8, '10': 'allow'},
  ],
};

/// Descriptor for `SetAiMessageConsentRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setAiMessageConsentRequestDescriptor =
    $convert.base64Decode(
        'ChpTZXRBaU1lc3NhZ2VDb25zZW50UmVxdWVzdBIUCgVhbGxvdxgBIAEoCFIFYWxsb3c=');

@$core.Deprecated('Use setAiMessageConsentResponseDescriptor instead')
const SetAiMessageConsentResponse$json = {
  '1': 'SetAiMessageConsentResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `SetAiMessageConsentResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setAiMessageConsentResponseDescriptor =
    $convert.base64Decode(
        'ChtTZXRBaU1lc3NhZ2VDb25zZW50UmVzcG9uc2USOgoIc2V0dGluZ3MYASABKAsyHi50b2t1bH'
        'kuY2hhdC52MS5Bc3Npc3RTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use openBotConversationRequestDescriptor instead')
const OpenBotConversationRequest$json = {
  '1': 'OpenBotConversationRequest',
};

/// Descriptor for `OpenBotConversationRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List openBotConversationRequestDescriptor =
    $convert.base64Decode('ChpPcGVuQm90Q29udmVyc2F0aW9uUmVxdWVzdA==');

@$core.Deprecated('Use openBotConversationResponseDescriptor instead')
const OpenBotConversationResponse$json = {
  '1': 'OpenBotConversationResponse',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `OpenBotConversationResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List openBotConversationResponseDescriptor =
    $convert.base64Decode(
        'ChtPcGVuQm90Q29udmVyc2F0aW9uUmVzcG9uc2USQAoMY29udmVyc2F0aW9uGAEgASgLMhwudG'
        '9rdWx5LmNoYXQudjEuQ29udmVyc2F0aW9uUgxjb252ZXJzYXRpb24=');

@$core.Deprecated('Use setBotEnabledRequestDescriptor instead')
const SetBotEnabledRequest$json = {
  '1': 'SetBotEnabledRequest',
  '2': [
    {'1': 'enabled', '3': 1, '4': 1, '5': 8, '10': 'enabled'},
  ],
};

/// Descriptor for `SetBotEnabledRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBotEnabledRequestDescriptor =
    $convert.base64Decode(
        'ChRTZXRCb3RFbmFibGVkUmVxdWVzdBIYCgdlbmFibGVkGAEgASgIUgdlbmFibGVk');

@$core.Deprecated('Use setBotEnabledResponseDescriptor instead')
const SetBotEnabledResponse$json = {
  '1': 'SetBotEnabledResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `SetBotEnabledResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBotEnabledResponseDescriptor = $convert.base64Decode(
    'ChVTZXRCb3RFbmFibGVkUmVzcG9uc2USOgoIc2V0dGluZ3MYASABKAsyHi50b2t1bHkuY2hhdC'
    '52MS5Bc3Npc3RTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use setBotToolAllowedRequestDescriptor instead')
const SetBotToolAllowedRequest$json = {
  '1': 'SetBotToolAllowedRequest',
  '2': [
    {
      '1': 'tool',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.BotTool',
      '10': 'tool'
    },
    {'1': 'allowed', '3': 2, '4': 1, '5': 8, '10': 'allowed'},
  ],
};

/// Descriptor for `SetBotToolAllowedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBotToolAllowedRequestDescriptor =
    $convert.base64Decode(
        'ChhTZXRCb3RUb29sQWxsb3dlZFJlcXVlc3QSKwoEdG9vbBgBIAEoDjIXLnRva3VseS5jaGF0Ln'
        'YxLkJvdFRvb2xSBHRvb2wSGAoHYWxsb3dlZBgCIAEoCFIHYWxsb3dlZA==');

@$core.Deprecated('Use setBotToolAllowedResponseDescriptor instead')
const SetBotToolAllowedResponse$json = {
  '1': 'SetBotToolAllowedResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistSettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `SetBotToolAllowedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setBotToolAllowedResponseDescriptor =
    $convert.base64Decode(
        'ChlTZXRCb3RUb29sQWxsb3dlZFJlc3BvbnNlEjoKCHNldHRpbmdzGAEgASgLMh4udG9rdWx5Lm'
        'NoYXQudjEuQXNzaXN0U2V0dGluZ3NSCHNldHRpbmdz');

@$core.Deprecated('Use assistProviderConfigDescriptor instead')
const AssistProviderConfig$json = {
  '1': 'AssistProviderConfig',
  '2': [
    {
      '1': 'provider',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'provider'
    },
    {'1': 'enabled', '3': 2, '4': 1, '5': 8, '10': 'enabled'},
    {'1': 'model', '3': 3, '4': 1, '5': 9, '10': 'model'},
    {'1': 'base_url', '3': 4, '4': 1, '5': 9, '10': 'baseUrl'},
    {'1': 'api_key_set', '3': 5, '4': 1, '5': 8, '10': 'apiKeySet'},
    {'1': 'api_key_last4', '3': 6, '4': 1, '5': 9, '10': 'apiKeyLast4'},
    {
      '1': 'allow_private_host',
      '3': 7,
      '4': 1,
      '5': 8,
      '10': 'allowPrivateHost'
    },
    {'1': 'from_environment', '3': 8, '4': 1, '5': 8, '10': 'fromEnvironment'},
    {
      '1': 'updated_at',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {'1': 'ready', '3': 10, '4': 1, '5': 8, '10': 'ready'},
  ],
};

/// Descriptor for `AssistProviderConfig`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assistProviderConfigDescriptor = $convert.base64Decode(
    'ChRBc3Npc3RQcm92aWRlckNvbmZpZxI2Cghwcm92aWRlchgBIAEoDjIaLnRva3VseS5jaGF0Ln'
    'YxLkFpUHJvdmlkZXJSCHByb3ZpZGVyEhgKB2VuYWJsZWQYAiABKAhSB2VuYWJsZWQSFAoFbW9k'
    'ZWwYAyABKAlSBW1vZGVsEhkKCGJhc2VfdXJsGAQgASgJUgdiYXNlVXJsEh4KC2FwaV9rZXlfc2'
    'V0GAUgASgIUglhcGlLZXlTZXQSIgoNYXBpX2tleV9sYXN0NBgGIAEoCVILYXBpS2V5TGFzdDQS'
    'LAoSYWxsb3dfcHJpdmF0ZV9ob3N0GAcgASgIUhBhbGxvd1ByaXZhdGVIb3N0EikKEGZyb21fZW'
    '52aXJvbm1lbnQYCCABKAhSD2Zyb21FbnZpcm9ubWVudBI5Cgp1cGRhdGVkX2F0GAkgASgLMhou'
    'Z29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJdXBkYXRlZEF0EhQKBXJlYWR5GAogASgIUgVyZW'
    'FkeQ==');

@$core.Deprecated('Use assistInstanceDescriptor instead')
const AssistInstance$json = {
  '1': 'AssistInstance',
  '2': [
    {
      '1': 'providers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistProviderConfig',
      '10': 'providers'
    },
    {
      '1': 'default_provider',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'defaultProvider'
    },
    {
      '1': 'effective_default',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'effectiveDefault'
    },
  ],
};

/// Descriptor for `AssistInstance`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List assistInstanceDescriptor = $convert.base64Decode(
    'Cg5Bc3Npc3RJbnN0YW5jZRJCCglwcm92aWRlcnMYASADKAsyJC50b2t1bHkuY2hhdC52MS5Bc3'
    'Npc3RQcm92aWRlckNvbmZpZ1IJcHJvdmlkZXJzEkUKEGRlZmF1bHRfcHJvdmlkZXIYAiABKA4y'
    'Gi50b2t1bHkuY2hhdC52MS5BaVByb3ZpZGVyUg9kZWZhdWx0UHJvdmlkZXISRwoRZWZmZWN0aX'
    'ZlX2RlZmF1bHQYAyABKA4yGi50b2t1bHkuY2hhdC52MS5BaVByb3ZpZGVyUhBlZmZlY3RpdmVE'
    'ZWZhdWx0');

@$core.Deprecated('Use getAssistInstanceRequestDescriptor instead')
const GetAssistInstanceRequest$json = {
  '1': 'GetAssistInstanceRequest',
};

/// Descriptor for `GetAssistInstanceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAssistInstanceRequestDescriptor =
    $convert.base64Decode('ChhHZXRBc3Npc3RJbnN0YW5jZVJlcXVlc3Q=');

@$core.Deprecated('Use getAssistInstanceResponseDescriptor instead')
const GetAssistInstanceResponse$json = {
  '1': 'GetAssistInstanceResponse',
  '2': [
    {
      '1': 'instance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistInstance',
      '10': 'instance'
    },
  ],
};

/// Descriptor for `GetAssistInstanceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAssistInstanceResponseDescriptor =
    $convert.base64Decode(
        'ChlHZXRBc3Npc3RJbnN0YW5jZVJlc3BvbnNlEjoKCGluc3RhbmNlGAEgASgLMh4udG9rdWx5Lm'
        'NoYXQudjEuQXNzaXN0SW5zdGFuY2VSCGluc3RhbmNl');

@$core.Deprecated('Use updateAssistProviderRequestDescriptor instead')
const UpdateAssistProviderRequest$json = {
  '1': 'UpdateAssistProviderRequest',
  '2': [
    {
      '1': 'provider',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'provider'
    },
    {'1': 'enabled', '3': 2, '4': 1, '5': 8, '10': 'enabled'},
    {'1': 'model', '3': 3, '4': 1, '5': 9, '10': 'model'},
    {'1': 'base_url', '3': 4, '4': 1, '5': 9, '10': 'baseUrl'},
    {
      '1': 'api_key_change',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.ApiKeyChange',
      '10': 'apiKeyChange'
    },
    {'1': 'api_key', '3': 6, '4': 1, '5': 9, '10': 'apiKey'},
    {
      '1': 'allow_private_host',
      '3': 7,
      '4': 1,
      '5': 8,
      '10': 'allowPrivateHost'
    },
  ],
};

/// Descriptor for `UpdateAssistProviderRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAssistProviderRequestDescriptor = $convert.base64Decode(
    'ChtVcGRhdGVBc3Npc3RQcm92aWRlclJlcXVlc3QSNgoIcHJvdmlkZXIYASABKA4yGi50b2t1bH'
    'kuY2hhdC52MS5BaVByb3ZpZGVyUghwcm92aWRlchIYCgdlbmFibGVkGAIgASgIUgdlbmFibGVk'
    'EhQKBW1vZGVsGAMgASgJUgVtb2RlbBIZCghiYXNlX3VybBgEIAEoCVIHYmFzZVVybBJCCg5hcG'
    'lfa2V5X2NoYW5nZRgFIAEoDjIcLnRva3VseS5jaGF0LnYxLkFwaUtleUNoYW5nZVIMYXBpS2V5'
    'Q2hhbmdlEhcKB2FwaV9rZXkYBiABKAlSBmFwaUtleRIsChJhbGxvd19wcml2YXRlX2hvc3QYBy'
    'ABKAhSEGFsbG93UHJpdmF0ZUhvc3Q=');

@$core.Deprecated('Use updateAssistProviderResponseDescriptor instead')
const UpdateAssistProviderResponse$json = {
  '1': 'UpdateAssistProviderResponse',
  '2': [
    {
      '1': 'instance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistInstance',
      '10': 'instance'
    },
  ],
};

/// Descriptor for `UpdateAssistProviderResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAssistProviderResponseDescriptor =
    $convert.base64Decode(
        'ChxVcGRhdGVBc3Npc3RQcm92aWRlclJlc3BvbnNlEjoKCGluc3RhbmNlGAEgASgLMh4udG9rdW'
        'x5LmNoYXQudjEuQXNzaXN0SW5zdGFuY2VSCGluc3RhbmNl');

@$core.Deprecated('Use setDefaultAssistProviderRequestDescriptor instead')
const SetDefaultAssistProviderRequest$json = {
  '1': 'SetDefaultAssistProviderRequest',
  '2': [
    {
      '1': 'provider',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.AiProvider',
      '10': 'provider'
    },
  ],
};

/// Descriptor for `SetDefaultAssistProviderRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setDefaultAssistProviderRequestDescriptor =
    $convert.base64Decode(
        'Ch9TZXREZWZhdWx0QXNzaXN0UHJvdmlkZXJSZXF1ZXN0EjYKCHByb3ZpZGVyGAEgASgOMhoudG'
        '9rdWx5LmNoYXQudjEuQWlQcm92aWRlclIIcHJvdmlkZXI=');

@$core.Deprecated('Use setDefaultAssistProviderResponseDescriptor instead')
const SetDefaultAssistProviderResponse$json = {
  '1': 'SetDefaultAssistProviderResponse',
  '2': [
    {
      '1': 'instance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.AssistInstance',
      '10': 'instance'
    },
  ],
};

/// Descriptor for `SetDefaultAssistProviderResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setDefaultAssistProviderResponseDescriptor =
    $convert.base64Decode(
        'CiBTZXREZWZhdWx0QXNzaXN0UHJvdmlkZXJSZXNwb25zZRI6CghpbnN0YW5jZRgBIAEoCzIeLn'
        'Rva3VseS5jaGF0LnYxLkFzc2lzdEluc3RhbmNlUghpbnN0YW5jZQ==');

@$core.Deprecated('Use rewriteDraftRequestDescriptor instead')
const RewriteDraftRequest$json = {
  '1': 'RewriteDraftRequest',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'tone',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.RewriteTone',
      '10': 'tone'
    },
  ],
};

/// Descriptor for `RewriteDraftRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rewriteDraftRequestDescriptor = $convert.base64Decode(
    'ChNSZXdyaXRlRHJhZnRSZXF1ZXN0EhIKBHRleHQYASABKAlSBHRleHQSLwoEdG9uZRgCIAEoDj'
    'IbLnRva3VseS5jaGF0LnYxLlJld3JpdGVUb25lUgR0b25l');

@$core.Deprecated('Use rewriteDraftResponseDescriptor instead')
const RewriteDraftResponse$json = {
  '1': 'RewriteDraftResponse',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
  ],
};

/// Descriptor for `RewriteDraftResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rewriteDraftResponseDescriptor = $convert
    .base64Decode('ChRSZXdyaXRlRHJhZnRSZXNwb25zZRISCgR0ZXh0GAEgASgJUgR0ZXh0');

@$core.Deprecated('Use suggestRepliesRequestDescriptor instead')
const SuggestRepliesRequest$json = {
  '1': 'SuggestRepliesRequest',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
  ],
};

/// Descriptor for `SuggestRepliesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestRepliesRequestDescriptor = $convert.base64Decode(
    'ChVTdWdnZXN0UmVwbGllc1JlcXVlc3QSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZX'
    'JzYXRpb25JZA==');

@$core.Deprecated('Use suggestRepliesResponseDescriptor instead')
const SuggestRepliesResponse$json = {
  '1': 'SuggestRepliesResponse',
  '2': [
    {'1': 'replies', '3': 1, '4': 3, '5': 9, '10': 'replies'},
    {'1': 'skipped_messages', '3': 2, '4': 1, '5': 5, '10': 'skippedMessages'},
  ],
};

/// Descriptor for `SuggestRepliesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List suggestRepliesResponseDescriptor =
    $convert.base64Decode(
        'ChZTdWdnZXN0UmVwbGllc1Jlc3BvbnNlEhgKB3JlcGxpZXMYASADKAlSB3JlcGxpZXMSKQoQc2'
        'tpcHBlZF9tZXNzYWdlcxgCIAEoBVIPc2tpcHBlZE1lc3NhZ2Vz');

@$core.Deprecated('Use translateMessageRequestDescriptor instead')
const TranslateMessageRequest$json = {
  '1': 'TranslateMessageRequest',
  '2': [
    {'1': 'message_id', '3': 1, '4': 1, '5': 9, '10': 'messageId'},
    {'1': 'target_language', '3': 2, '4': 1, '5': 9, '10': 'targetLanguage'},
  ],
};

/// Descriptor for `TranslateMessageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List translateMessageRequestDescriptor =
    $convert.base64Decode(
        'ChdUcmFuc2xhdGVNZXNzYWdlUmVxdWVzdBIdCgptZXNzYWdlX2lkGAEgASgJUgltZXNzYWdlSW'
        'QSJwoPdGFyZ2V0X2xhbmd1YWdlGAIgASgJUg50YXJnZXRMYW5ndWFnZQ==');

@$core.Deprecated('Use translateMessageResponseDescriptor instead')
const TranslateMessageResponse$json = {
  '1': 'TranslateMessageResponse',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'source_language', '3': 2, '4': 1, '5': 9, '10': 'sourceLanguage'},
    {'1': 'target_language', '3': 3, '4': 1, '5': 9, '10': 'targetLanguage'},
  ],
};

/// Descriptor for `TranslateMessageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List translateMessageResponseDescriptor = $convert.base64Decode(
    'ChhUcmFuc2xhdGVNZXNzYWdlUmVzcG9uc2USEgoEdGV4dBgBIAEoCVIEdGV4dBInCg9zb3VyY2'
    'VfbGFuZ3VhZ2UYAiABKAlSDnNvdXJjZUxhbmd1YWdlEicKD3RhcmdldF9sYW5ndWFnZRgDIAEo'
    'CVIOdGFyZ2V0TGFuZ3VhZ2U=');

@$core.Deprecated('Use chatEventDescriptor instead')
const ChatEvent$json = {
  '1': 'ChatEvent',
  '2': [
    {
      '1': 'message_created',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.MessageCreated',
      '9': 0,
      '10': 'messageCreated'
    },
    {
      '1': 'message_updated',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.MessageUpdated',
      '9': 0,
      '10': 'messageUpdated'
    },
    {
      '1': 'reaction_changed',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.ReactionChanged',
      '9': 0,
      '10': 'reactionChanged'
    },
    {
      '1': 'read_receipt',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.ReadReceiptChanged',
      '9': 0,
      '10': 'readReceipt'
    },
    {
      '1': 'typing',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.TypingChanged',
      '9': 0,
      '10': 'typing'
    },
    {
      '1': 'presence',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.PresenceChanged',
      '9': 0,
      '10': 'presence'
    },
    {
      '1': 'conversation_updated',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.ConversationUpdated',
      '9': 0,
      '10': 'conversationUpdated'
    },
    {
      '1': 'conversation_removed',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.ConversationRemoved',
      '9': 0,
      '10': 'conversationRemoved'
    },
    {
      '1': 'call',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.CallChanged',
      '9': 0,
      '10': 'call'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `ChatEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List chatEventDescriptor = $convert.base64Decode(
    'CglDaGF0RXZlbnQSSQoPbWVzc2FnZV9jcmVhdGVkGAEgASgLMh4udG9rdWx5LmNoYXQudjEuTW'
    'Vzc2FnZUNyZWF0ZWRIAFIObWVzc2FnZUNyZWF0ZWQSSQoPbWVzc2FnZV91cGRhdGVkGAIgASgL'
    'Mh4udG9rdWx5LmNoYXQudjEuTWVzc2FnZVVwZGF0ZWRIAFIObWVzc2FnZVVwZGF0ZWQSTAoQcm'
    'VhY3Rpb25fY2hhbmdlZBgDIAEoCzIfLnRva3VseS5jaGF0LnYxLlJlYWN0aW9uQ2hhbmdlZEgA'
    'Ug9yZWFjdGlvbkNoYW5nZWQSRwoMcmVhZF9yZWNlaXB0GAQgASgLMiIudG9rdWx5LmNoYXQudj'
    'EuUmVhZFJlY2VpcHRDaGFuZ2VkSABSC3JlYWRSZWNlaXB0EjcKBnR5cGluZxgFIAEoCzIdLnRv'
    'a3VseS5jaGF0LnYxLlR5cGluZ0NoYW5nZWRIAFIGdHlwaW5nEj0KCHByZXNlbmNlGAYgASgLMh'
    '8udG9rdWx5LmNoYXQudjEuUHJlc2VuY2VDaGFuZ2VkSABSCHByZXNlbmNlElgKFGNvbnZlcnNh'
    'dGlvbl91cGRhdGVkGAcgASgLMiMudG9rdWx5LmNoYXQudjEuQ29udmVyc2F0aW9uVXBkYXRlZE'
    'gAUhNjb252ZXJzYXRpb25VcGRhdGVkElgKFGNvbnZlcnNhdGlvbl9yZW1vdmVkGAggASgLMiMu'
    'dG9rdWx5LmNoYXQudjEuQ29udmVyc2F0aW9uUmVtb3ZlZEgAUhNjb252ZXJzYXRpb25SZW1vdm'
    'VkEjEKBGNhbGwYCSABKAsyGy50b2t1bHkuY2hhdC52MS5DYWxsQ2hhbmdlZEgAUgRjYWxsQgcK'
    'BWV2ZW50');

@$core.Deprecated('Use messageCreatedDescriptor instead')
const MessageCreated$json = {
  '1': 'MessageCreated',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
  ],
};

/// Descriptor for `MessageCreated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List messageCreatedDescriptor = $convert.base64Decode(
    'Cg5NZXNzYWdlQ3JlYXRlZBIxCgdtZXNzYWdlGAEgASgLMhcudG9rdWx5LmNoYXQudjEuTWVzc2'
    'FnZVIHbWVzc2FnZQ==');

@$core.Deprecated('Use messageUpdatedDescriptor instead')
const MessageUpdated$json = {
  '1': 'MessageUpdated',
  '2': [
    {
      '1': 'message',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Message',
      '10': 'message'
    },
    {
      '1': 'reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.MessageUpdateReason',
      '10': 'reason'
    },
  ],
};

/// Descriptor for `MessageUpdated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List messageUpdatedDescriptor = $convert.base64Decode(
    'Cg5NZXNzYWdlVXBkYXRlZBIxCgdtZXNzYWdlGAEgASgLMhcudG9rdWx5LmNoYXQudjEuTWVzc2'
    'FnZVIHbWVzc2FnZRI7CgZyZWFzb24YAiABKA4yIy50b2t1bHkuY2hhdC52MS5NZXNzYWdlVXBk'
    'YXRlUmVhc29uUgZyZWFzb24=');

@$core.Deprecated('Use reactionChangedDescriptor instead')
const ReactionChanged$json = {
  '1': 'ReactionChanged',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'message_id', '3': 2, '4': 1, '5': 9, '10': 'messageId'},
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'user_id', '3': 4, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'added', '3': 5, '4': 1, '5': 8, '10': 'added'},
    {'1': 'count', '3': 6, '4': 1, '5': 5, '10': 'count'},
  ],
};

/// Descriptor for `ReactionChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactionChangedDescriptor = $convert.base64Decode(
    'Cg9SZWFjdGlvbkNoYW5nZWQSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZXJzYXRpb2'
    '5JZBIdCgptZXNzYWdlX2lkGAIgASgJUgltZXNzYWdlSWQSFAoFZW1vamkYAyABKAlSBWVtb2pp'
    'EhcKB3VzZXJfaWQYBCABKAlSBnVzZXJJZBIUCgVhZGRlZBgFIAEoCFIFYWRkZWQSFAoFY291bn'
    'QYBiABKAVSBWNvdW50');

@$core.Deprecated('Use readReceiptChangedDescriptor instead')
const ReadReceiptChanged$json = {
  '1': 'ReadReceiptChanged',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'read_seq', '3': 3, '4': 1, '5': 3, '10': 'readSeq'},
    {
      '1': 'read_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'readAt'
    },
  ],
};

/// Descriptor for `ReadReceiptChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List readReceiptChangedDescriptor = $convert.base64Decode(
    'ChJSZWFkUmVjZWlwdENoYW5nZWQSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZXJzYX'
    'Rpb25JZBIXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQSGQoIcmVhZF9zZXEYAyABKANSB3JlYWRT'
    'ZXESMwoHcmVhZF9hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBnJlYWRBdA'
    '==');

@$core.Deprecated('Use typingChangedDescriptor instead')
const TypingChanged$json = {
  '1': 'TypingChanged',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'typing', '3': 3, '4': 1, '5': 8, '10': 'typing'},
  ],
};

/// Descriptor for `TypingChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List typingChangedDescriptor = $convert.base64Decode(
    'Cg1UeXBpbmdDaGFuZ2VkEicKD2NvbnZlcnNhdGlvbl9pZBgBIAEoCVIOY29udmVyc2F0aW9uSW'
    'QSFwoHdXNlcl9pZBgCIAEoCVIGdXNlcklkEhYKBnR5cGluZxgDIAEoCFIGdHlwaW5n');

@$core.Deprecated('Use presenceChangedDescriptor instead')
const PresenceChanged$json = {
  '1': 'PresenceChanged',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {'1': 'present_user_ids', '3': 2, '4': 3, '5': 9, '10': 'presentUserIds'},
  ],
};

/// Descriptor for `PresenceChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List presenceChangedDescriptor = $convert.base64Decode(
    'Cg9QcmVzZW5jZUNoYW5nZWQSJwoPY29udmVyc2F0aW9uX2lkGAEgASgJUg5jb252ZXJzYXRpb2'
    '5JZBIoChBwcmVzZW50X3VzZXJfaWRzGAIgAygJUg5wcmVzZW50VXNlcklkcw==');

@$core.Deprecated('Use conversationUpdatedDescriptor instead')
const ConversationUpdated$json = {
  '1': 'ConversationUpdated',
  '2': [
    {
      '1': 'conversation',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Conversation',
      '10': 'conversation'
    },
  ],
};

/// Descriptor for `ConversationUpdated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List conversationUpdatedDescriptor = $convert.base64Decode(
    'ChNDb252ZXJzYXRpb25VcGRhdGVkEkAKDGNvbnZlcnNhdGlvbhgBIAEoCzIcLnRva3VseS5jaG'
    'F0LnYxLkNvbnZlcnNhdGlvblIMY29udmVyc2F0aW9u');

@$core.Deprecated('Use conversationRemovedDescriptor instead')
const ConversationRemoved$json = {
  '1': 'ConversationRemoved',
  '2': [
    {'1': 'conversation_id', '3': 1, '4': 1, '5': 9, '10': 'conversationId'},
    {
      '1': 'reason',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.chat.v1.ConversationRemovalReason',
      '10': 'reason'
    },
  ],
};

/// Descriptor for `ConversationRemoved`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List conversationRemovedDescriptor = $convert.base64Decode(
    'ChNDb252ZXJzYXRpb25SZW1vdmVkEicKD2NvbnZlcnNhdGlvbl9pZBgBIAEoCVIOY29udmVyc2'
    'F0aW9uSWQSQQoGcmVhc29uGAIgASgOMikudG9rdWx5LmNoYXQudjEuQ29udmVyc2F0aW9uUmVt'
    'b3ZhbFJlYXNvblIGcmVhc29u');

@$core.Deprecated('Use callChangedDescriptor instead')
const CallChanged$json = {
  '1': 'CallChanged',
  '2': [
    {
      '1': 'call',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.chat.v1.Call',
      '10': 'call'
    },
  ],
};

/// Descriptor for `CallChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List callChangedDescriptor = $convert.base64Decode(
    'CgtDYWxsQ2hhbmdlZBIoCgRjYWxsGAEgASgLMhQudG9rdWx5LmNoYXQudjEuQ2FsbFIEY2FsbA'
    '==');

const $core.Map<$core.String, $core.dynamic> ConversationServiceBase$json = {
  '1': 'ConversationService',
  '2': [
    {
      '1': 'GetCapabilities',
      '2': '.tokuly.chat.v1.GetCapabilitiesRequest',
      '3': '.tokuly.chat.v1.GetCapabilitiesResponse'
    },
    {
      '1': 'OpenDirect',
      '2': '.tokuly.chat.v1.OpenDirectRequest',
      '3': '.tokuly.chat.v1.OpenDirectResponse'
    },
    {
      '1': 'CreateGroup',
      '2': '.tokuly.chat.v1.CreateGroupRequest',
      '3': '.tokuly.chat.v1.CreateGroupResponse'
    },
    {
      '1': 'GetConversation',
      '2': '.tokuly.chat.v1.GetConversationRequest',
      '3': '.tokuly.chat.v1.GetConversationResponse'
    },
    {
      '1': 'ListConversations',
      '2': '.tokuly.chat.v1.ListConversationsRequest',
      '3': '.tokuly.chat.v1.ListConversationsResponse'
    },
    {
      '1': 'UpdateGroup',
      '2': '.tokuly.chat.v1.UpdateGroupRequest',
      '3': '.tokuly.chat.v1.UpdateGroupResponse'
    },
    {
      '1': 'ListMembers',
      '2': '.tokuly.chat.v1.ListMembersRequest',
      '3': '.tokuly.chat.v1.ListMembersResponse'
    },
    {
      '1': 'AddMembers',
      '2': '.tokuly.chat.v1.AddMembersRequest',
      '3': '.tokuly.chat.v1.AddMembersResponse'
    },
    {
      '1': 'RemoveMember',
      '2': '.tokuly.chat.v1.RemoveMemberRequest',
      '3': '.tokuly.chat.v1.RemoveMemberResponse'
    },
    {
      '1': 'SetMemberRole',
      '2': '.tokuly.chat.v1.SetMemberRoleRequest',
      '3': '.tokuly.chat.v1.SetMemberRoleResponse'
    },
    {
      '1': 'LeaveConversation',
      '2': '.tokuly.chat.v1.LeaveConversationRequest',
      '3': '.tokuly.chat.v1.LeaveConversationResponse'
    },
    {
      '1': 'UpdatePreferences',
      '2': '.tokuly.chat.v1.UpdatePreferencesRequest',
      '3': '.tokuly.chat.v1.UpdatePreferencesResponse'
    },
    {
      '1': 'HideConversation',
      '2': '.tokuly.chat.v1.HideConversationRequest',
      '3': '.tokuly.chat.v1.HideConversationResponse'
    },
    {
      '1': 'RespondToRequest',
      '2': '.tokuly.chat.v1.RespondToRequestRequest',
      '3': '.tokuly.chat.v1.RespondToRequestResponse'
    },
    {
      '1': 'MarkRead',
      '2': '.tokuly.chat.v1.MarkReadRequest',
      '3': '.tokuly.chat.v1.MarkReadResponse'
    },
    {
      '1': 'GetUnreadCounts',
      '2': '.tokuly.chat.v1.GetUnreadCountsRequest',
      '3': '.tokuly.chat.v1.GetUnreadCountsResponse'
    },
  ],
};

@$core.Deprecated('Use conversationServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ConversationServiceBase$messageJson = {
  '.tokuly.chat.v1.GetCapabilitiesRequest': GetCapabilitiesRequest$json,
  '.tokuly.chat.v1.GetCapabilitiesResponse': GetCapabilitiesResponse$json,
  '.tokuly.chat.v1.Capabilities': Capabilities$json,
  '.tokuly.chat.v1.OpenDirectRequest': OpenDirectRequest$json,
  '.tokuly.chat.v1.OpenDirectResponse': OpenDirectResponse$json,
  '.tokuly.chat.v1.Conversation': Conversation$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.chat.v1.Message': Message$json,
  '.tokuly.chat.v1.Mention': Mention$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.media.v1.Attachment': $2.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $2.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $2.Rendition$json,
  '.tokuly.chat.v1.LocationShare': LocationShare$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.media.v1.LinkPreview': $2.LinkPreview$json,
  '.tokuly.chat.v1.ReplyReference': ReplyReference$json,
  '.tokuly.chat.v1.SystemEvent': SystemEvent$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.chat.v1.CallSummary': CallSummary$json,
  '.tokuly.chat.v1.PovRequest': PovRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.chat.v1.PovReply': PovReply$json,
  '.tokuly.chat.v1.ReactionCount': ReactionCount$json,
  '.tokuly.chat.v1.ViewerState': ViewerState$json,
  '.tokuly.chat.v1.CreateGroupRequest': CreateGroupRequest$json,
  '.tokuly.chat.v1.CreateGroupResponse': CreateGroupResponse$json,
  '.tokuly.chat.v1.GetConversationRequest': GetConversationRequest$json,
  '.tokuly.chat.v1.GetConversationResponse': GetConversationResponse$json,
  '.tokuly.chat.v1.ReadCursor': ReadCursor$json,
  '.tokuly.chat.v1.Call': Call$json,
  '.tokuly.chat.v1.CallParticipant': CallParticipant$json,
  '.tokuly.chat.v1.ListConversationsRequest': ListConversationsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.chat.v1.ListConversationsResponse': ListConversationsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.chat.v1.UnreadCounts': UnreadCounts$json,
  '.tokuly.chat.v1.UpdateGroupRequest': UpdateGroupRequest$json,
  '.tokuly.chat.v1.UpdateGroupResponse': UpdateGroupResponse$json,
  '.tokuly.chat.v1.ListMembersRequest': ListMembersRequest$json,
  '.tokuly.chat.v1.ListMembersResponse': ListMembersResponse$json,
  '.tokuly.chat.v1.Member': Member$json,
  '.tokuly.chat.v1.AddMembersRequest': AddMembersRequest$json,
  '.tokuly.chat.v1.AddMembersResponse': AddMembersResponse$json,
  '.tokuly.chat.v1.RemoveMemberRequest': RemoveMemberRequest$json,
  '.tokuly.chat.v1.RemoveMemberResponse': RemoveMemberResponse$json,
  '.tokuly.chat.v1.SetMemberRoleRequest': SetMemberRoleRequest$json,
  '.tokuly.chat.v1.SetMemberRoleResponse': SetMemberRoleResponse$json,
  '.tokuly.chat.v1.LeaveConversationRequest': LeaveConversationRequest$json,
  '.tokuly.chat.v1.LeaveConversationResponse': LeaveConversationResponse$json,
  '.tokuly.chat.v1.UpdatePreferencesRequest': UpdatePreferencesRequest$json,
  '.tokuly.chat.v1.UpdatePreferencesResponse': UpdatePreferencesResponse$json,
  '.tokuly.chat.v1.HideConversationRequest': HideConversationRequest$json,
  '.tokuly.chat.v1.HideConversationResponse': HideConversationResponse$json,
  '.tokuly.chat.v1.RespondToRequestRequest': RespondToRequestRequest$json,
  '.tokuly.chat.v1.RespondToRequestResponse': RespondToRequestResponse$json,
  '.tokuly.chat.v1.MarkReadRequest': MarkReadRequest$json,
  '.tokuly.chat.v1.MarkReadResponse': MarkReadResponse$json,
  '.tokuly.chat.v1.GetUnreadCountsRequest': GetUnreadCountsRequest$json,
  '.tokuly.chat.v1.GetUnreadCountsResponse': GetUnreadCountsResponse$json,
};

/// Descriptor for `ConversationService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List conversationServiceDescriptor = $convert.base64Decode(
    'ChNDb252ZXJzYXRpb25TZXJ2aWNlEmIKD0dldENhcGFiaWxpdGllcxImLnRva3VseS5jaGF0Ln'
    'YxLkdldENhcGFiaWxpdGllc1JlcXVlc3QaJy50b2t1bHkuY2hhdC52MS5HZXRDYXBhYmlsaXRp'
    'ZXNSZXNwb25zZRJTCgpPcGVuRGlyZWN0EiEudG9rdWx5LmNoYXQudjEuT3BlbkRpcmVjdFJlcX'
    'Vlc3QaIi50b2t1bHkuY2hhdC52MS5PcGVuRGlyZWN0UmVzcG9uc2USVgoLQ3JlYXRlR3JvdXAS'
    'Ii50b2t1bHkuY2hhdC52MS5DcmVhdGVHcm91cFJlcXVlc3QaIy50b2t1bHkuY2hhdC52MS5Dcm'
    'VhdGVHcm91cFJlc3BvbnNlEmIKD0dldENvbnZlcnNhdGlvbhImLnRva3VseS5jaGF0LnYxLkdl'
    'dENvbnZlcnNhdGlvblJlcXVlc3QaJy50b2t1bHkuY2hhdC52MS5HZXRDb252ZXJzYXRpb25SZX'
    'Nwb25zZRJoChFMaXN0Q29udmVyc2F0aW9ucxIoLnRva3VseS5jaGF0LnYxLkxpc3RDb252ZXJz'
    'YXRpb25zUmVxdWVzdBopLnRva3VseS5jaGF0LnYxLkxpc3RDb252ZXJzYXRpb25zUmVzcG9uc2'
    'USVgoLVXBkYXRlR3JvdXASIi50b2t1bHkuY2hhdC52MS5VcGRhdGVHcm91cFJlcXVlc3QaIy50'
    'b2t1bHkuY2hhdC52MS5VcGRhdGVHcm91cFJlc3BvbnNlElYKC0xpc3RNZW1iZXJzEiIudG9rdW'
    'x5LmNoYXQudjEuTGlzdE1lbWJlcnNSZXF1ZXN0GiMudG9rdWx5LmNoYXQudjEuTGlzdE1lbWJl'
    'cnNSZXNwb25zZRJTCgpBZGRNZW1iZXJzEiEudG9rdWx5LmNoYXQudjEuQWRkTWVtYmVyc1JlcX'
    'Vlc3QaIi50b2t1bHkuY2hhdC52MS5BZGRNZW1iZXJzUmVzcG9uc2USWQoMUmVtb3ZlTWVtYmVy'
    'EiMudG9rdWx5LmNoYXQudjEuUmVtb3ZlTWVtYmVyUmVxdWVzdBokLnRva3VseS5jaGF0LnYxLl'
    'JlbW92ZU1lbWJlclJlc3BvbnNlElwKDVNldE1lbWJlclJvbGUSJC50b2t1bHkuY2hhdC52MS5T'
    'ZXRNZW1iZXJSb2xlUmVxdWVzdBolLnRva3VseS5jaGF0LnYxLlNldE1lbWJlclJvbGVSZXNwb2'
    '5zZRJoChFMZWF2ZUNvbnZlcnNhdGlvbhIoLnRva3VseS5jaGF0LnYxLkxlYXZlQ29udmVyc2F0'
    'aW9uUmVxdWVzdBopLnRva3VseS5jaGF0LnYxLkxlYXZlQ29udmVyc2F0aW9uUmVzcG9uc2USaA'
    'oRVXBkYXRlUHJlZmVyZW5jZXMSKC50b2t1bHkuY2hhdC52MS5VcGRhdGVQcmVmZXJlbmNlc1Jl'
    'cXVlc3QaKS50b2t1bHkuY2hhdC52MS5VcGRhdGVQcmVmZXJlbmNlc1Jlc3BvbnNlEmUKEEhpZG'
    'VDb252ZXJzYXRpb24SJy50b2t1bHkuY2hhdC52MS5IaWRlQ29udmVyc2F0aW9uUmVxdWVzdBoo'
    'LnRva3VseS5jaGF0LnYxLkhpZGVDb252ZXJzYXRpb25SZXNwb25zZRJlChBSZXNwb25kVG9SZX'
    'F1ZXN0EicudG9rdWx5LmNoYXQudjEuUmVzcG9uZFRvUmVxdWVzdFJlcXVlc3QaKC50b2t1bHku'
    'Y2hhdC52MS5SZXNwb25kVG9SZXF1ZXN0UmVzcG9uc2USTQoITWFya1JlYWQSHy50b2t1bHkuY2'
    'hhdC52MS5NYXJrUmVhZFJlcXVlc3QaIC50b2t1bHkuY2hhdC52MS5NYXJrUmVhZFJlc3BvbnNl'
    'EmIKD0dldFVucmVhZENvdW50cxImLnRva3VseS5jaGF0LnYxLkdldFVucmVhZENvdW50c1JlcX'
    'Vlc3QaJy50b2t1bHkuY2hhdC52MS5HZXRVbnJlYWRDb3VudHNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> MessageServiceBase$json = {
  '1': 'MessageService',
  '2': [
    {
      '1': 'SendMessage',
      '2': '.tokuly.chat.v1.SendMessageRequest',
      '3': '.tokuly.chat.v1.SendMessageResponse'
    },
    {
      '1': 'SendHello',
      '2': '.tokuly.chat.v1.SendHelloRequest',
      '3': '.tokuly.chat.v1.SendHelloResponse'
    },
    {
      '1': 'EditMessage',
      '2': '.tokuly.chat.v1.EditMessageRequest',
      '3': '.tokuly.chat.v1.EditMessageResponse'
    },
    {
      '1': 'DeleteMessage',
      '2': '.tokuly.chat.v1.DeleteMessageRequest',
      '3': '.tokuly.chat.v1.DeleteMessageResponse'
    },
    {
      '1': 'GetMessage',
      '2': '.tokuly.chat.v1.GetMessageRequest',
      '3': '.tokuly.chat.v1.GetMessageResponse'
    },
    {
      '1': 'ListMessages',
      '2': '.tokuly.chat.v1.ListMessagesRequest',
      '3': '.tokuly.chat.v1.ListMessagesResponse'
    },
    {
      '1': 'SearchMessages',
      '2': '.tokuly.chat.v1.SearchMessagesRequest',
      '3': '.tokuly.chat.v1.SearchMessagesResponse'
    },
    {
      '1': 'ForwardMessages',
      '2': '.tokuly.chat.v1.ForwardMessagesRequest',
      '3': '.tokuly.chat.v1.ForwardMessagesResponse'
    },
    {
      '1': 'AddReaction',
      '2': '.tokuly.chat.v1.AddReactionRequest',
      '3': '.tokuly.chat.v1.AddReactionResponse'
    },
    {
      '1': 'RemoveReaction',
      '2': '.tokuly.chat.v1.RemoveReactionRequest',
      '3': '.tokuly.chat.v1.RemoveReactionResponse'
    },
    {
      '1': 'ListReactions',
      '2': '.tokuly.chat.v1.ListReactionsRequest',
      '3': '.tokuly.chat.v1.ListReactionsResponse'
    },
    {
      '1': 'PinMessage',
      '2': '.tokuly.chat.v1.PinMessageRequest',
      '3': '.tokuly.chat.v1.PinMessageResponse'
    },
    {
      '1': 'UnpinMessage',
      '2': '.tokuly.chat.v1.UnpinMessageRequest',
      '3': '.tokuly.chat.v1.UnpinMessageResponse'
    },
    {
      '1': 'ListPinnedMessages',
      '2': '.tokuly.chat.v1.ListPinnedMessagesRequest',
      '3': '.tokuly.chat.v1.ListPinnedMessagesResponse'
    },
    {
      '1': 'ListReadReceipts',
      '2': '.tokuly.chat.v1.ListReadReceiptsRequest',
      '3': '.tokuly.chat.v1.ListReadReceiptsResponse'
    },
    {
      '1': 'ListSharedMedia',
      '2': '.tokuly.chat.v1.ListSharedMediaRequest',
      '3': '.tokuly.chat.v1.ListSharedMediaResponse'
    },
  ],
};

@$core.Deprecated('Use messageServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    MessageServiceBase$messageJson = {
  '.tokuly.chat.v1.SendMessageRequest': SendMessageRequest$json,
  '.tokuly.chat.v1.LocationShare': LocationShare$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.chat.v1.SendMessageResponse': SendMessageResponse$json,
  '.tokuly.chat.v1.Message': Message$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.chat.v1.Mention': Mention$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.media.v1.Attachment': $2.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $2.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $2.Rendition$json,
  '.tokuly.media.v1.LinkPreview': $2.LinkPreview$json,
  '.tokuly.chat.v1.ReplyReference': ReplyReference$json,
  '.tokuly.chat.v1.SystemEvent': SystemEvent$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.chat.v1.CallSummary': CallSummary$json,
  '.tokuly.chat.v1.PovRequest': PovRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.chat.v1.PovReply': PovReply$json,
  '.tokuly.chat.v1.ReactionCount': ReactionCount$json,
  '.tokuly.chat.v1.SendHelloRequest': SendHelloRequest$json,
  '.tokuly.chat.v1.SendHelloResponse': SendHelloResponse$json,
  '.tokuly.chat.v1.Conversation': Conversation$json,
  '.tokuly.chat.v1.ViewerState': ViewerState$json,
  '.tokuly.chat.v1.EditMessageRequest': EditMessageRequest$json,
  '.tokuly.chat.v1.EditMessageResponse': EditMessageResponse$json,
  '.tokuly.chat.v1.DeleteMessageRequest': DeleteMessageRequest$json,
  '.tokuly.chat.v1.DeleteMessageResponse': DeleteMessageResponse$json,
  '.tokuly.chat.v1.GetMessageRequest': GetMessageRequest$json,
  '.tokuly.chat.v1.GetMessageResponse': GetMessageResponse$json,
  '.tokuly.chat.v1.ListMessagesRequest': ListMessagesRequest$json,
  '.tokuly.chat.v1.ListMessagesResponse': ListMessagesResponse$json,
  '.tokuly.chat.v1.ReadCursor': ReadCursor$json,
  '.tokuly.chat.v1.SearchMessagesRequest': SearchMessagesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.chat.v1.SearchMessagesResponse': SearchMessagesResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.chat.v1.ForwardMessagesRequest': ForwardMessagesRequest$json,
  '.tokuly.chat.v1.ForwardMessagesResponse': ForwardMessagesResponse$json,
  '.tokuly.chat.v1.AddReactionRequest': AddReactionRequest$json,
  '.tokuly.chat.v1.AddReactionResponse': AddReactionResponse$json,
  '.tokuly.chat.v1.RemoveReactionRequest': RemoveReactionRequest$json,
  '.tokuly.chat.v1.RemoveReactionResponse': RemoveReactionResponse$json,
  '.tokuly.chat.v1.ListReactionsRequest': ListReactionsRequest$json,
  '.tokuly.chat.v1.ListReactionsResponse': ListReactionsResponse$json,
  '.tokuly.chat.v1.Reaction': Reaction$json,
  '.tokuly.chat.v1.PinMessageRequest': PinMessageRequest$json,
  '.tokuly.chat.v1.PinMessageResponse': PinMessageResponse$json,
  '.tokuly.chat.v1.UnpinMessageRequest': UnpinMessageRequest$json,
  '.tokuly.chat.v1.UnpinMessageResponse': UnpinMessageResponse$json,
  '.tokuly.chat.v1.ListPinnedMessagesRequest': ListPinnedMessagesRequest$json,
  '.tokuly.chat.v1.ListPinnedMessagesResponse': ListPinnedMessagesResponse$json,
  '.tokuly.chat.v1.ListReadReceiptsRequest': ListReadReceiptsRequest$json,
  '.tokuly.chat.v1.ListReadReceiptsResponse': ListReadReceiptsResponse$json,
  '.tokuly.chat.v1.ReadReceipt': ReadReceipt$json,
  '.tokuly.chat.v1.ListSharedMediaRequest': ListSharedMediaRequest$json,
  '.tokuly.chat.v1.ListSharedMediaResponse': ListSharedMediaResponse$json,
  '.tokuly.chat.v1.SharedMedia': SharedMedia$json,
};

/// Descriptor for `MessageService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List messageServiceDescriptor = $convert.base64Decode(
    'Cg5NZXNzYWdlU2VydmljZRJWCgtTZW5kTWVzc2FnZRIiLnRva3VseS5jaGF0LnYxLlNlbmRNZX'
    'NzYWdlUmVxdWVzdBojLnRva3VseS5jaGF0LnYxLlNlbmRNZXNzYWdlUmVzcG9uc2USUAoJU2Vu'
    'ZEhlbGxvEiAudG9rdWx5LmNoYXQudjEuU2VuZEhlbGxvUmVxdWVzdBohLnRva3VseS5jaGF0Ln'
    'YxLlNlbmRIZWxsb1Jlc3BvbnNlElYKC0VkaXRNZXNzYWdlEiIudG9rdWx5LmNoYXQudjEuRWRp'
    'dE1lc3NhZ2VSZXF1ZXN0GiMudG9rdWx5LmNoYXQudjEuRWRpdE1lc3NhZ2VSZXNwb25zZRJcCg'
    '1EZWxldGVNZXNzYWdlEiQudG9rdWx5LmNoYXQudjEuRGVsZXRlTWVzc2FnZVJlcXVlc3QaJS50'
    'b2t1bHkuY2hhdC52MS5EZWxldGVNZXNzYWdlUmVzcG9uc2USUwoKR2V0TWVzc2FnZRIhLnRva3'
    'VseS5jaGF0LnYxLkdldE1lc3NhZ2VSZXF1ZXN0GiIudG9rdWx5LmNoYXQudjEuR2V0TWVzc2Fn'
    'ZVJlc3BvbnNlElkKDExpc3RNZXNzYWdlcxIjLnRva3VseS5jaGF0LnYxLkxpc3RNZXNzYWdlc1'
    'JlcXVlc3QaJC50b2t1bHkuY2hhdC52MS5MaXN0TWVzc2FnZXNSZXNwb25zZRJfCg5TZWFyY2hN'
    'ZXNzYWdlcxIlLnRva3VseS5jaGF0LnYxLlNlYXJjaE1lc3NhZ2VzUmVxdWVzdBomLnRva3VseS'
    '5jaGF0LnYxLlNlYXJjaE1lc3NhZ2VzUmVzcG9uc2USYgoPRm9yd2FyZE1lc3NhZ2VzEiYudG9r'
    'dWx5LmNoYXQudjEuRm9yd2FyZE1lc3NhZ2VzUmVxdWVzdBonLnRva3VseS5jaGF0LnYxLkZvcn'
    'dhcmRNZXNzYWdlc1Jlc3BvbnNlElYKC0FkZFJlYWN0aW9uEiIudG9rdWx5LmNoYXQudjEuQWRk'
    'UmVhY3Rpb25SZXF1ZXN0GiMudG9rdWx5LmNoYXQudjEuQWRkUmVhY3Rpb25SZXNwb25zZRJfCg'
    '5SZW1vdmVSZWFjdGlvbhIlLnRva3VseS5jaGF0LnYxLlJlbW92ZVJlYWN0aW9uUmVxdWVzdBom'
    'LnRva3VseS5jaGF0LnYxLlJlbW92ZVJlYWN0aW9uUmVzcG9uc2USXAoNTGlzdFJlYWN0aW9ucx'
    'IkLnRva3VseS5jaGF0LnYxLkxpc3RSZWFjdGlvbnNSZXF1ZXN0GiUudG9rdWx5LmNoYXQudjEu'
    'TGlzdFJlYWN0aW9uc1Jlc3BvbnNlElMKClBpbk1lc3NhZ2USIS50b2t1bHkuY2hhdC52MS5QaW'
    '5NZXNzYWdlUmVxdWVzdBoiLnRva3VseS5jaGF0LnYxLlBpbk1lc3NhZ2VSZXNwb25zZRJZCgxV'
    'bnBpbk1lc3NhZ2USIy50b2t1bHkuY2hhdC52MS5VbnBpbk1lc3NhZ2VSZXF1ZXN0GiQudG9rdW'
    'x5LmNoYXQudjEuVW5waW5NZXNzYWdlUmVzcG9uc2USawoSTGlzdFBpbm5lZE1lc3NhZ2VzEiku'
    'dG9rdWx5LmNoYXQudjEuTGlzdFBpbm5lZE1lc3NhZ2VzUmVxdWVzdBoqLnRva3VseS5jaGF0Ln'
    'YxLkxpc3RQaW5uZWRNZXNzYWdlc1Jlc3BvbnNlEmUKEExpc3RSZWFkUmVjZWlwdHMSJy50b2t1'
    'bHkuY2hhdC52MS5MaXN0UmVhZFJlY2VpcHRzUmVxdWVzdBooLnRva3VseS5jaGF0LnYxLkxpc3'
    'RSZWFkUmVjZWlwdHNSZXNwb25zZRJiCg9MaXN0U2hhcmVkTWVkaWESJi50b2t1bHkuY2hhdC52'
    'MS5MaXN0U2hhcmVkTWVkaWFSZXF1ZXN0GicudG9rdWx5LmNoYXQudjEuTGlzdFNoYXJlZE1lZG'
    'lhUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> PovServiceBase$json = {
  '1': 'PovService',
  '2': [
    {
      '1': 'RequestPov',
      '2': '.tokuly.chat.v1.RequestPovRequest',
      '3': '.tokuly.chat.v1.RequestPovResponse'
    },
    {
      '1': 'AnswerPov',
      '2': '.tokuly.chat.v1.AnswerPovRequest',
      '3': '.tokuly.chat.v1.AnswerPovResponse'
    },
    {
      '1': 'DeclinePov',
      '2': '.tokuly.chat.v1.DeclinePovRequest',
      '3': '.tokuly.chat.v1.DeclinePovResponse'
    },
    {
      '1': 'CancelPov',
      '2': '.tokuly.chat.v1.CancelPovRequest',
      '3': '.tokuly.chat.v1.CancelPovResponse'
    },
    {
      '1': 'SavePov',
      '2': '.tokuly.chat.v1.SavePovRequest',
      '3': '.tokuly.chat.v1.SavePovResponse'
    },
  ],
};

@$core.Deprecated('Use povServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    PovServiceBase$messageJson = {
  '.tokuly.chat.v1.RequestPovRequest': RequestPovRequest$json,
  '.tokuly.chat.v1.RequestPovResponse': RequestPovResponse$json,
  '.tokuly.chat.v1.PovRequest': PovRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.chat.v1.Message': Message$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.chat.v1.Mention': Mention$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.media.v1.Attachment': $2.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $2.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $2.Rendition$json,
  '.tokuly.chat.v1.LocationShare': LocationShare$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.media.v1.LinkPreview': $2.LinkPreview$json,
  '.tokuly.chat.v1.ReplyReference': ReplyReference$json,
  '.tokuly.chat.v1.SystemEvent': SystemEvent$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.chat.v1.CallSummary': CallSummary$json,
  '.tokuly.chat.v1.PovReply': PovReply$json,
  '.tokuly.chat.v1.ReactionCount': ReactionCount$json,
  '.tokuly.chat.v1.AnswerPovRequest': AnswerPovRequest$json,
  '.tokuly.chat.v1.AnswerPovResponse': AnswerPovResponse$json,
  '.tokuly.chat.v1.DeclinePovRequest': DeclinePovRequest$json,
  '.tokuly.chat.v1.DeclinePovResponse': DeclinePovResponse$json,
  '.tokuly.chat.v1.CancelPovRequest': CancelPovRequest$json,
  '.tokuly.chat.v1.CancelPovResponse': CancelPovResponse$json,
  '.tokuly.chat.v1.SavePovRequest': SavePovRequest$json,
  '.tokuly.chat.v1.SavePovResponse': SavePovResponse$json,
};

/// Descriptor for `PovService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List povServiceDescriptor = $convert.base64Decode(
    'CgpQb3ZTZXJ2aWNlElMKClJlcXVlc3RQb3YSIS50b2t1bHkuY2hhdC52MS5SZXF1ZXN0UG92Um'
    'VxdWVzdBoiLnRva3VseS5jaGF0LnYxLlJlcXVlc3RQb3ZSZXNwb25zZRJQCglBbnN3ZXJQb3YS'
    'IC50b2t1bHkuY2hhdC52MS5BbnN3ZXJQb3ZSZXF1ZXN0GiEudG9rdWx5LmNoYXQudjEuQW5zd2'
    'VyUG92UmVzcG9uc2USUwoKRGVjbGluZVBvdhIhLnRva3VseS5jaGF0LnYxLkRlY2xpbmVQb3ZS'
    'ZXF1ZXN0GiIudG9rdWx5LmNoYXQudjEuRGVjbGluZVBvdlJlc3BvbnNlElAKCUNhbmNlbFBvdh'
    'IgLnRva3VseS5jaGF0LnYxLkNhbmNlbFBvdlJlcXVlc3QaIS50b2t1bHkuY2hhdC52MS5DYW5j'
    'ZWxQb3ZSZXNwb25zZRJKCgdTYXZlUG92Eh4udG9rdWx5LmNoYXQudjEuU2F2ZVBvdlJlcXVlc3'
    'QaHy50b2t1bHkuY2hhdC52MS5TYXZlUG92UmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> CallServiceBase$json = {
  '1': 'CallService',
  '2': [
    {
      '1': 'StartCall',
      '2': '.tokuly.chat.v1.StartCallRequest',
      '3': '.tokuly.chat.v1.StartCallResponse'
    },
    {
      '1': 'JoinCall',
      '2': '.tokuly.chat.v1.JoinCallRequest',
      '3': '.tokuly.chat.v1.JoinCallResponse'
    },
    {
      '1': 'DeclineCall',
      '2': '.tokuly.chat.v1.DeclineCallRequest',
      '3': '.tokuly.chat.v1.DeclineCallResponse'
    },
    {
      '1': 'LeaveCall',
      '2': '.tokuly.chat.v1.LeaveCallRequest',
      '3': '.tokuly.chat.v1.LeaveCallResponse'
    },
    {
      '1': 'GetCall',
      '2': '.tokuly.chat.v1.GetCallRequest',
      '3': '.tokuly.chat.v1.GetCallResponse'
    },
    {
      '1': 'ListCalls',
      '2': '.tokuly.chat.v1.ListCallsRequest',
      '3': '.tokuly.chat.v1.ListCallsResponse'
    },
  ],
};

@$core.Deprecated('Use callServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CallServiceBase$messageJson = {
  '.tokuly.chat.v1.StartCallRequest': StartCallRequest$json,
  '.tokuly.chat.v1.StartCallResponse': StartCallResponse$json,
  '.tokuly.chat.v1.Call': Call$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.chat.v1.CallParticipant': CallParticipant$json,
  '.tokuly.chat.v1.CallCredentials': CallCredentials$json,
  '.tokuly.chat.v1.JoinCallRequest': JoinCallRequest$json,
  '.tokuly.chat.v1.JoinCallResponse': JoinCallResponse$json,
  '.tokuly.chat.v1.DeclineCallRequest': DeclineCallRequest$json,
  '.tokuly.chat.v1.DeclineCallResponse': DeclineCallResponse$json,
  '.tokuly.chat.v1.LeaveCallRequest': LeaveCallRequest$json,
  '.tokuly.chat.v1.LeaveCallResponse': LeaveCallResponse$json,
  '.tokuly.chat.v1.GetCallRequest': GetCallRequest$json,
  '.tokuly.chat.v1.GetCallResponse': GetCallResponse$json,
  '.tokuly.chat.v1.ListCallsRequest': ListCallsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.chat.v1.ListCallsResponse': ListCallsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `CallService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List callServiceDescriptor = $convert.base64Decode(
    'CgtDYWxsU2VydmljZRJQCglTdGFydENhbGwSIC50b2t1bHkuY2hhdC52MS5TdGFydENhbGxSZX'
    'F1ZXN0GiEudG9rdWx5LmNoYXQudjEuU3RhcnRDYWxsUmVzcG9uc2USTQoISm9pbkNhbGwSHy50'
    'b2t1bHkuY2hhdC52MS5Kb2luQ2FsbFJlcXVlc3QaIC50b2t1bHkuY2hhdC52MS5Kb2luQ2FsbF'
    'Jlc3BvbnNlElYKC0RlY2xpbmVDYWxsEiIudG9rdWx5LmNoYXQudjEuRGVjbGluZUNhbGxSZXF1'
    'ZXN0GiMudG9rdWx5LmNoYXQudjEuRGVjbGluZUNhbGxSZXNwb25zZRJQCglMZWF2ZUNhbGwSIC'
    '50b2t1bHkuY2hhdC52MS5MZWF2ZUNhbGxSZXF1ZXN0GiEudG9rdWx5LmNoYXQudjEuTGVhdmVD'
    'YWxsUmVzcG9uc2USSgoHR2V0Q2FsbBIeLnRva3VseS5jaGF0LnYxLkdldENhbGxSZXF1ZXN0Gh'
    '8udG9rdWx5LmNoYXQudjEuR2V0Q2FsbFJlc3BvbnNlElAKCUxpc3RDYWxscxIgLnRva3VseS5j'
    'aGF0LnYxLkxpc3RDYWxsc1JlcXVlc3QaIS50b2t1bHkuY2hhdC52MS5MaXN0Q2FsbHNSZXNwb2'
    '5zZQ==');

const $core.Map<$core.String, $core.dynamic> AssistServiceBase$json = {
  '1': 'AssistService',
  '2': [
    {
      '1': 'RewriteDraft',
      '2': '.tokuly.chat.v1.RewriteDraftRequest',
      '3': '.tokuly.chat.v1.RewriteDraftResponse'
    },
    {
      '1': 'SuggestReplies',
      '2': '.tokuly.chat.v1.SuggestRepliesRequest',
      '3': '.tokuly.chat.v1.SuggestRepliesResponse'
    },
    {
      '1': 'TranslateMessage',
      '2': '.tokuly.chat.v1.TranslateMessageRequest',
      '3': '.tokuly.chat.v1.TranslateMessageResponse'
    },
    {
      '1': 'GetAssistSettings',
      '2': '.tokuly.chat.v1.GetAssistSettingsRequest',
      '3': '.tokuly.chat.v1.GetAssistSettingsResponse'
    },
    {
      '1': 'ChooseAssistProvider',
      '2': '.tokuly.chat.v1.ChooseAssistProviderRequest',
      '3': '.tokuly.chat.v1.ChooseAssistProviderResponse'
    },
    {
      '1': 'SetOwnApiKey',
      '2': '.tokuly.chat.v1.SetOwnApiKeyRequest',
      '3': '.tokuly.chat.v1.SetOwnApiKeyResponse'
    },
    {
      '1': 'RemoveOwnApiKey',
      '2': '.tokuly.chat.v1.RemoveOwnApiKeyRequest',
      '3': '.tokuly.chat.v1.RemoveOwnApiKeyResponse'
    },
    {
      '1': 'SetAiMessageConsent',
      '2': '.tokuly.chat.v1.SetAiMessageConsentRequest',
      '3': '.tokuly.chat.v1.SetAiMessageConsentResponse'
    },
    {
      '1': 'OpenBotConversation',
      '2': '.tokuly.chat.v1.OpenBotConversationRequest',
      '3': '.tokuly.chat.v1.OpenBotConversationResponse'
    },
    {
      '1': 'SetBotEnabled',
      '2': '.tokuly.chat.v1.SetBotEnabledRequest',
      '3': '.tokuly.chat.v1.SetBotEnabledResponse'
    },
    {
      '1': 'SetBotToolAllowed',
      '2': '.tokuly.chat.v1.SetBotToolAllowedRequest',
      '3': '.tokuly.chat.v1.SetBotToolAllowedResponse'
    },
  ],
};

@$core.Deprecated('Use assistServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AssistServiceBase$messageJson = {
  '.tokuly.chat.v1.RewriteDraftRequest': RewriteDraftRequest$json,
  '.tokuly.chat.v1.RewriteDraftResponse': RewriteDraftResponse$json,
  '.tokuly.chat.v1.SuggestRepliesRequest': SuggestRepliesRequest$json,
  '.tokuly.chat.v1.SuggestRepliesResponse': SuggestRepliesResponse$json,
  '.tokuly.chat.v1.TranslateMessageRequest': TranslateMessageRequest$json,
  '.tokuly.chat.v1.TranslateMessageResponse': TranslateMessageResponse$json,
  '.tokuly.chat.v1.GetAssistSettingsRequest': GetAssistSettingsRequest$json,
  '.tokuly.chat.v1.GetAssistSettingsResponse': GetAssistSettingsResponse$json,
  '.tokuly.chat.v1.AssistSettings': AssistSettings$json,
  '.tokuly.chat.v1.AssistProviderOption': AssistProviderOption$json,
  '.tokuly.chat.v1.OwnApiKey': OwnApiKey$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.chat.v1.ChooseAssistProviderRequest':
      ChooseAssistProviderRequest$json,
  '.tokuly.chat.v1.ChooseAssistProviderResponse':
      ChooseAssistProviderResponse$json,
  '.tokuly.chat.v1.SetOwnApiKeyRequest': SetOwnApiKeyRequest$json,
  '.tokuly.chat.v1.SetOwnApiKeyResponse': SetOwnApiKeyResponse$json,
  '.tokuly.chat.v1.RemoveOwnApiKeyRequest': RemoveOwnApiKeyRequest$json,
  '.tokuly.chat.v1.RemoveOwnApiKeyResponse': RemoveOwnApiKeyResponse$json,
  '.tokuly.chat.v1.SetAiMessageConsentRequest': SetAiMessageConsentRequest$json,
  '.tokuly.chat.v1.SetAiMessageConsentResponse':
      SetAiMessageConsentResponse$json,
  '.tokuly.chat.v1.OpenBotConversationRequest': OpenBotConversationRequest$json,
  '.tokuly.chat.v1.OpenBotConversationResponse':
      OpenBotConversationResponse$json,
  '.tokuly.chat.v1.Conversation': Conversation$json,
  '.tokuly.chat.v1.Message': Message$json,
  '.tokuly.chat.v1.Mention': Mention$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.media.v1.Attachment': $2.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $2.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $2.Rendition$json,
  '.tokuly.chat.v1.LocationShare': LocationShare$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.media.v1.LinkPreview': $2.LinkPreview$json,
  '.tokuly.chat.v1.ReplyReference': ReplyReference$json,
  '.tokuly.chat.v1.SystemEvent': SystemEvent$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.chat.v1.CallSummary': CallSummary$json,
  '.tokuly.chat.v1.PovRequest': PovRequest$json,
  '.tokuly.chat.v1.PovReply': PovReply$json,
  '.tokuly.chat.v1.ReactionCount': ReactionCount$json,
  '.tokuly.chat.v1.ViewerState': ViewerState$json,
  '.tokuly.chat.v1.SetBotEnabledRequest': SetBotEnabledRequest$json,
  '.tokuly.chat.v1.SetBotEnabledResponse': SetBotEnabledResponse$json,
  '.tokuly.chat.v1.SetBotToolAllowedRequest': SetBotToolAllowedRequest$json,
  '.tokuly.chat.v1.SetBotToolAllowedResponse': SetBotToolAllowedResponse$json,
};

/// Descriptor for `AssistService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List assistServiceDescriptor = $convert.base64Decode(
    'Cg1Bc3Npc3RTZXJ2aWNlElkKDFJld3JpdGVEcmFmdBIjLnRva3VseS5jaGF0LnYxLlJld3JpdG'
    'VEcmFmdFJlcXVlc3QaJC50b2t1bHkuY2hhdC52MS5SZXdyaXRlRHJhZnRSZXNwb25zZRJfCg5T'
    'dWdnZXN0UmVwbGllcxIlLnRva3VseS5jaGF0LnYxLlN1Z2dlc3RSZXBsaWVzUmVxdWVzdBomLn'
    'Rva3VseS5jaGF0LnYxLlN1Z2dlc3RSZXBsaWVzUmVzcG9uc2USZQoQVHJhbnNsYXRlTWVzc2Fn'
    'ZRInLnRva3VseS5jaGF0LnYxLlRyYW5zbGF0ZU1lc3NhZ2VSZXF1ZXN0GigudG9rdWx5LmNoYX'
    'QudjEuVHJhbnNsYXRlTWVzc2FnZVJlc3BvbnNlEmgKEUdldEFzc2lzdFNldHRpbmdzEigudG9r'
    'dWx5LmNoYXQudjEuR2V0QXNzaXN0U2V0dGluZ3NSZXF1ZXN0GikudG9rdWx5LmNoYXQudjEuR2'
    'V0QXNzaXN0U2V0dGluZ3NSZXNwb25zZRJxChRDaG9vc2VBc3Npc3RQcm92aWRlchIrLnRva3Vs'
    'eS5jaGF0LnYxLkNob29zZUFzc2lzdFByb3ZpZGVyUmVxdWVzdBosLnRva3VseS5jaGF0LnYxLk'
    'Nob29zZUFzc2lzdFByb3ZpZGVyUmVzcG9uc2USWQoMU2V0T3duQXBpS2V5EiMudG9rdWx5LmNo'
    'YXQudjEuU2V0T3duQXBpS2V5UmVxdWVzdBokLnRva3VseS5jaGF0LnYxLlNldE93bkFwaUtleV'
    'Jlc3BvbnNlEmIKD1JlbW92ZU93bkFwaUtleRImLnRva3VseS5jaGF0LnYxLlJlbW92ZU93bkFw'
    'aUtleVJlcXVlc3QaJy50b2t1bHkuY2hhdC52MS5SZW1vdmVPd25BcGlLZXlSZXNwb25zZRJuCh'
    'NTZXRBaU1lc3NhZ2VDb25zZW50EioudG9rdWx5LmNoYXQudjEuU2V0QWlNZXNzYWdlQ29uc2Vu'
    'dFJlcXVlc3QaKy50b2t1bHkuY2hhdC52MS5TZXRBaU1lc3NhZ2VDb25zZW50UmVzcG9uc2USbg'
    'oTT3BlbkJvdENvbnZlcnNhdGlvbhIqLnRva3VseS5jaGF0LnYxLk9wZW5Cb3RDb252ZXJzYXRp'
    'b25SZXF1ZXN0GisudG9rdWx5LmNoYXQudjEuT3BlbkJvdENvbnZlcnNhdGlvblJlc3BvbnNlEl'
    'wKDVNldEJvdEVuYWJsZWQSJC50b2t1bHkuY2hhdC52MS5TZXRCb3RFbmFibGVkUmVxdWVzdBol'
    'LnRva3VseS5jaGF0LnYxLlNldEJvdEVuYWJsZWRSZXNwb25zZRJoChFTZXRCb3RUb29sQWxsb3'
    'dlZBIoLnRva3VseS5jaGF0LnYxLlNldEJvdFRvb2xBbGxvd2VkUmVxdWVzdBopLnRva3VseS5j'
    'aGF0LnYxLlNldEJvdFRvb2xBbGxvd2VkUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> AssistAdminServiceBase$json = {
  '1': 'AssistAdminService',
  '2': [
    {
      '1': 'GetAssistInstance',
      '2': '.tokuly.chat.v1.GetAssistInstanceRequest',
      '3': '.tokuly.chat.v1.GetAssistInstanceResponse'
    },
    {
      '1': 'UpdateAssistProvider',
      '2': '.tokuly.chat.v1.UpdateAssistProviderRequest',
      '3': '.tokuly.chat.v1.UpdateAssistProviderResponse'
    },
    {
      '1': 'SetDefaultAssistProvider',
      '2': '.tokuly.chat.v1.SetDefaultAssistProviderRequest',
      '3': '.tokuly.chat.v1.SetDefaultAssistProviderResponse'
    },
  ],
};

@$core.Deprecated('Use assistAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AssistAdminServiceBase$messageJson = {
  '.tokuly.chat.v1.GetAssistInstanceRequest': GetAssistInstanceRequest$json,
  '.tokuly.chat.v1.GetAssistInstanceResponse': GetAssistInstanceResponse$json,
  '.tokuly.chat.v1.AssistInstance': AssistInstance$json,
  '.tokuly.chat.v1.AssistProviderConfig': AssistProviderConfig$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.chat.v1.UpdateAssistProviderRequest':
      UpdateAssistProviderRequest$json,
  '.tokuly.chat.v1.UpdateAssistProviderResponse':
      UpdateAssistProviderResponse$json,
  '.tokuly.chat.v1.SetDefaultAssistProviderRequest':
      SetDefaultAssistProviderRequest$json,
  '.tokuly.chat.v1.SetDefaultAssistProviderResponse':
      SetDefaultAssistProviderResponse$json,
};

/// Descriptor for `AssistAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List assistAdminServiceDescriptor = $convert.base64Decode(
    'ChJBc3Npc3RBZG1pblNlcnZpY2USaAoRR2V0QXNzaXN0SW5zdGFuY2USKC50b2t1bHkuY2hhdC'
    '52MS5HZXRBc3Npc3RJbnN0YW5jZVJlcXVlc3QaKS50b2t1bHkuY2hhdC52MS5HZXRBc3Npc3RJ'
    'bnN0YW5jZVJlc3BvbnNlEnEKFFVwZGF0ZUFzc2lzdFByb3ZpZGVyEisudG9rdWx5LmNoYXQudj'
    'EuVXBkYXRlQXNzaXN0UHJvdmlkZXJSZXF1ZXN0GiwudG9rdWx5LmNoYXQudjEuVXBkYXRlQXNz'
    'aXN0UHJvdmlkZXJSZXNwb25zZRJ9ChhTZXREZWZhdWx0QXNzaXN0UHJvdmlkZXISLy50b2t1bH'
    'kuY2hhdC52MS5TZXREZWZhdWx0QXNzaXN0UHJvdmlkZXJSZXF1ZXN0GjAudG9rdWx5LmNoYXQu'
    'djEuU2V0RGVmYXVsdEFzc2lzdFByb3ZpZGVyUmVzcG9uc2U=');
