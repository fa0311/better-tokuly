// This is a generated file - do not edit.
//
// Generated from tokuly/community/v1/community.proto.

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

@$core.Deprecated('Use communityCategoryDescriptor instead')
const CommunityCategory$json = {
  '1': 'CommunityCategory',
  '2': [
    {'1': 'COMMUNITY_CATEGORY_UNSPECIFIED', '2': 0},
    {'1': 'COMMUNITY_CATEGORY_SCHOOL', '2': 1},
    {'1': 'COMMUNITY_CATEGORY_CLUB', '2': 2},
    {'1': 'COMMUNITY_CATEGORY_GAME', '2': 3},
    {'1': 'COMMUNITY_CATEGORY_OSHI', '2': 4},
    {'1': 'COMMUNITY_CATEGORY_LOCAL', '2': 5},
    {'1': 'COMMUNITY_CATEGORY_STUDY', '2': 6},
    {'1': 'COMMUNITY_CATEGORY_TECH', '2': 7},
    {'1': 'COMMUNITY_CATEGORY_OTHER', '2': 8},
  ],
};

/// Descriptor for `CommunityCategory`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List communityCategoryDescriptor = $convert.base64Decode(
    'ChFDb21tdW5pdHlDYXRlZ29yeRIiCh5DT01NVU5JVFlfQ0FURUdPUllfVU5TUEVDSUZJRUQQAB'
    'IdChlDT01NVU5JVFlfQ0FURUdPUllfU0NIT09MEAESGwoXQ09NTVVOSVRZX0NBVEVHT1JZX0NM'
    'VUIQAhIbChdDT01NVU5JVFlfQ0FURUdPUllfR0FNRRADEhsKF0NPTU1VTklUWV9DQVRFR09SWV'
    '9PU0hJEAQSHAoYQ09NTVVOSVRZX0NBVEVHT1JZX0xPQ0FMEAUSHAoYQ09NTVVOSVRZX0NBVEVH'
    'T1JZX1NUVURZEAYSGwoXQ09NTVVOSVRZX0NBVEVHT1JZX1RFQ0gQBxIcChhDT01NVU5JVFlfQ0'
    'FURUdPUllfT1RIRVIQCA==');

@$core.Deprecated('Use communityVisibilityDescriptor instead')
const CommunityVisibility$json = {
  '1': 'CommunityVisibility',
  '2': [
    {'1': 'COMMUNITY_VISIBILITY_UNSPECIFIED', '2': 0},
    {'1': 'COMMUNITY_VISIBILITY_PUBLIC', '2': 1},
    {'1': 'COMMUNITY_VISIBILITY_RESTRICTED', '2': 2},
    {'1': 'COMMUNITY_VISIBILITY_HIDDEN', '2': 3},
  ],
};

/// Descriptor for `CommunityVisibility`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List communityVisibilityDescriptor = $convert.base64Decode(
    'ChNDb21tdW5pdHlWaXNpYmlsaXR5EiQKIENPTU1VTklUWV9WSVNJQklMSVRZX1VOU1BFQ0lGSU'
    'VEEAASHwobQ09NTVVOSVRZX1ZJU0lCSUxJVFlfUFVCTElDEAESIwofQ09NTVVOSVRZX1ZJU0lC'
    'SUxJVFlfUkVTVFJJQ1RFRBACEh8KG0NPTU1VTklUWV9WSVNJQklMSVRZX0hJRERFThAD');

@$core.Deprecated('Use memberRoleDescriptor instead')
const MemberRole$json = {
  '1': 'MemberRole',
  '2': [
    {'1': 'MEMBER_ROLE_UNSPECIFIED', '2': 0},
    {'1': 'MEMBER_ROLE_MEMBER', '2': 1},
    {'1': 'MEMBER_ROLE_MODERATOR', '2': 2},
    {'1': 'MEMBER_ROLE_ADMIN', '2': 3},
    {'1': 'MEMBER_ROLE_OWNER', '2': 4},
  ],
};

/// Descriptor for `MemberRole`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List memberRoleDescriptor = $convert.base64Decode(
    'CgpNZW1iZXJSb2xlEhsKF01FTUJFUl9ST0xFX1VOU1BFQ0lGSUVEEAASFgoSTUVNQkVSX1JPTE'
    'VfTUVNQkVSEAESGQoVTUVNQkVSX1JPTEVfTU9ERVJBVE9SEAISFQoRTUVNQkVSX1JPTEVfQURN'
    'SU4QAxIVChFNRU1CRVJfUk9MRV9PV05FUhAE');

@$core.Deprecated('Use membershipStatusDescriptor instead')
const MembershipStatus$json = {
  '1': 'MembershipStatus',
  '2': [
    {'1': 'MEMBERSHIP_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'MEMBERSHIP_STATUS_NONE', '2': 1},
    {'1': 'MEMBERSHIP_STATUS_MEMBER', '2': 2},
    {'1': 'MEMBERSHIP_STATUS_REQUESTED', '2': 3},
    {'1': 'MEMBERSHIP_STATUS_BANNED', '2': 4},
  ],
};

/// Descriptor for `MembershipStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List membershipStatusDescriptor = $convert.base64Decode(
    'ChBNZW1iZXJzaGlwU3RhdHVzEiEKHU1FTUJFUlNISVBfU1RBVFVTX1VOU1BFQ0lGSUVEEAASGg'
    'oWTUVNQkVSU0hJUF9TVEFUVVNfTk9ORRABEhwKGE1FTUJFUlNISVBfU1RBVFVTX01FTUJFUhAC'
    'Eh8KG01FTUJFUlNISVBfU1RBVFVTX1JFUVVFU1RFRBADEhwKGE1FTUJFUlNISVBfU1RBVFVTX0'
    'JBTk5FRBAE');

@$core.Deprecated('Use notificationLevelDescriptor instead')
const NotificationLevel$json = {
  '1': 'NotificationLevel',
  '2': [
    {'1': 'NOTIFICATION_LEVEL_UNSPECIFIED', '2': 0},
    {'1': 'NOTIFICATION_LEVEL_ALL', '2': 1},
    {'1': 'NOTIFICATION_LEVEL_MENTIONS', '2': 2},
    {'1': 'NOTIFICATION_LEVEL_NONE', '2': 3},
  ],
};

/// Descriptor for `NotificationLevel`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List notificationLevelDescriptor = $convert.base64Decode(
    'ChFOb3RpZmljYXRpb25MZXZlbBIiCh5OT1RJRklDQVRJT05fTEVWRUxfVU5TUEVDSUZJRUQQAB'
    'IaChZOT1RJRklDQVRJT05fTEVWRUxfQUxMEAESHwobTk9USUZJQ0FUSU9OX0xFVkVMX01FTlRJ'
    'T05TEAISGwoXTk9USUZJQ0FUSU9OX0xFVkVMX05PTkUQAw==');

@$core.Deprecated('Use permissionDescriptor instead')
const Permission$json = {
  '1': 'Permission',
  '2': [
    {'1': 'PERMISSION_UNSPECIFIED', '2': 0},
    {'1': 'PERMISSION_POST', '2': 1},
    {'1': 'PERMISSION_CREATE_INVITE', '2': 2},
    {'1': 'PERMISSION_CREATE_EVENT', '2': 3},
    {'1': 'PERMISSION_MODERATE_CONTENT', '2': 4},
    {'1': 'PERMISSION_MANAGE_MEMBERS', '2': 5},
    {'1': 'PERMISSION_ANNOUNCE', '2': 6},
    {'1': 'PERMISSION_REVEAL_AUTHOR', '2': 7},
    {'1': 'PERMISSION_VIEW_MODERATION_LOG', '2': 8},
    {'1': 'PERMISSION_MANAGE_SAFETY', '2': 9},
    {'1': 'PERMISSION_MANAGE_CHANNELS', '2': 10},
    {'1': 'PERMISSION_MANAGE_COMMUNITY', '2': 11},
    {'1': 'PERMISSION_MANAGE_ROLES', '2': 12},
    {'1': 'PERMISSION_TRANSFER_OWNERSHIP', '2': 13},
    {'1': 'PERMISSION_DELETE_COMMUNITY', '2': 14},
  ],
};

/// Descriptor for `Permission`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List permissionDescriptor = $convert.base64Decode(
    'CgpQZXJtaXNzaW9uEhoKFlBFUk1JU1NJT05fVU5TUEVDSUZJRUQQABITCg9QRVJNSVNTSU9OX1'
    'BPU1QQARIcChhQRVJNSVNTSU9OX0NSRUFURV9JTlZJVEUQAhIbChdQRVJNSVNTSU9OX0NSRUFU'
    'RV9FVkVOVBADEh8KG1BFUk1JU1NJT05fTU9ERVJBVEVfQ09OVEVOVBAEEh0KGVBFUk1JU1NJT0'
    '5fTUFOQUdFX01FTUJFUlMQBRIXChNQRVJNSVNTSU9OX0FOTk9VTkNFEAYSHAoYUEVSTUlTU0lP'
    'Tl9SRVZFQUxfQVVUSE9SEAcSIgoeUEVSTUlTU0lPTl9WSUVXX01PREVSQVRJT05fTE9HEAgSHA'
    'oYUEVSTUlTU0lPTl9NQU5BR0VfU0FGRVRZEAkSHgoaUEVSTUlTU0lPTl9NQU5BR0VfQ0hBTk5F'
    'TFMQChIfChtQRVJNSVNTSU9OX01BTkFHRV9DT01NVU5JVFkQCxIbChdQRVJNSVNTSU9OX01BTk'
    'FHRV9ST0xFUxAMEiEKHVBFUk1JU1NJT05fVFJBTlNGRVJfT1dORVJTSElQEA0SHwobUEVSTUlT'
    'U0lPTl9ERUxFVEVfQ09NTVVOSVRZEA4=');

@$core.Deprecated('Use postingPolicyDescriptor instead')
const PostingPolicy$json = {
  '1': 'PostingPolicy',
  '2': [
    {'1': 'POSTING_POLICY_UNSPECIFIED', '2': 0},
    {'1': 'POSTING_POLICY_EVERYONE', '2': 1},
    {'1': 'POSTING_POLICY_MODERATORS', '2': 2},
  ],
};

/// Descriptor for `PostingPolicy`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List postingPolicyDescriptor = $convert.base64Decode(
    'Cg1Qb3N0aW5nUG9saWN5Eh4KGlBPU1RJTkdfUE9MSUNZX1VOU1BFQ0lGSUVEEAASGwoXUE9TVE'
    'lOR19QT0xJQ1lfRVZFUllPTkUQARIdChlQT1NUSU5HX1BPTElDWV9NT0RFUkFUT1JTEAI=');

@$core.Deprecated('Use threadSortDescriptor instead')
const ThreadSort$json = {
  '1': 'ThreadSort',
  '2': [
    {'1': 'THREAD_SORT_UNSPECIFIED', '2': 0},
    {'1': 'THREAD_SORT_HOT', '2': 1},
    {'1': 'THREAD_SORT_NEW', '2': 2},
    {'1': 'THREAD_SORT_TOP', '2': 3},
  ],
};

/// Descriptor for `ThreadSort`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List threadSortDescriptor = $convert.base64Decode(
    'CgpUaHJlYWRTb3J0EhsKF1RIUkVBRF9TT1JUX1VOU1BFQ0lGSUVEEAASEwoPVEhSRUFEX1NPUl'
    'RfSE9UEAESEwoPVEhSRUFEX1NPUlRfTkVXEAISEwoPVEhSRUFEX1NPUlRfVE9QEAM=');

@$core.Deprecated('Use topWindowDescriptor instead')
const TopWindow$json = {
  '1': 'TopWindow',
  '2': [
    {'1': 'TOP_WINDOW_UNSPECIFIED', '2': 0},
    {'1': 'TOP_WINDOW_DAY', '2': 1},
    {'1': 'TOP_WINDOW_WEEK', '2': 2},
    {'1': 'TOP_WINDOW_MONTH', '2': 3},
    {'1': 'TOP_WINDOW_YEAR', '2': 4},
    {'1': 'TOP_WINDOW_ALL', '2': 5},
  ],
};

/// Descriptor for `TopWindow`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List topWindowDescriptor = $convert.base64Decode(
    'CglUb3BXaW5kb3cSGgoWVE9QX1dJTkRPV19VTlNQRUNJRklFRBAAEhIKDlRPUF9XSU5ET1dfRE'
    'FZEAESEwoPVE9QX1dJTkRPV19XRUVLEAISFAoQVE9QX1dJTkRPV19NT05USBADEhMKD1RPUF9X'
    'SU5ET1dfWUVBUhAEEhIKDlRPUF9XSU5ET1dfQUxMEAU=');

@$core.Deprecated('Use postStateDescriptor instead')
const PostState$json = {
  '1': 'PostState',
  '2': [
    {'1': 'POST_STATE_UNSPECIFIED', '2': 0},
    {'1': 'POST_STATE_VISIBLE', '2': 1},
    {'1': 'POST_STATE_HIDDEN', '2': 2},
  ],
};

/// Descriptor for `PostState`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List postStateDescriptor = $convert.base64Decode(
    'CglQb3N0U3RhdGUSGgoWUE9TVF9TVEFURV9VTlNQRUNJRklFRBAAEhYKElBPU1RfU1RBVEVfVk'
    'lTSUJMRRABEhUKEVBPU1RfU1RBVEVfSElEREVOEAI=');

@$core.Deprecated('Use hiddenReasonDescriptor instead')
const HiddenReason$json = {
  '1': 'HiddenReason',
  '2': [
    {'1': 'HIDDEN_REASON_UNSPECIFIED', '2': 0},
    {'1': 'HIDDEN_REASON_REPORTS', '2': 1},
    {'1': 'HIDDEN_REASON_MUTED_WORD', '2': 2},
  ],
};

/// Descriptor for `HiddenReason`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List hiddenReasonDescriptor = $convert.base64Decode(
    'CgxIaWRkZW5SZWFzb24SHQoZSElEREVOX1JFQVNPTl9VTlNQRUNJRklFRBAAEhkKFUhJRERFTl'
    '9SRUFTT05fUkVQT1JUUxABEhwKGEhJRERFTl9SRUFTT05fTVVURURfV09SRBAC');

@$core.Deprecated('Use moderationActionDescriptor instead')
const ModerationAction$json = {
  '1': 'ModerationAction',
  '2': [
    {'1': 'MODERATION_ACTION_UNSPECIFIED', '2': 0},
    {'1': 'MODERATION_ACTION_MEMBER_REMOVED', '2': 1},
    {'1': 'MODERATION_ACTION_MEMBER_BANNED', '2': 2},
    {'1': 'MODERATION_ACTION_MEMBER_UNBANNED', '2': 3},
    {'1': 'MODERATION_ACTION_MEMBER_TIMED_OUT', '2': 4},
    {'1': 'MODERATION_ACTION_TIMEOUT_CLEARED', '2': 5},
    {'1': 'MODERATION_ACTION_ROLE_CHANGED', '2': 6},
    {'1': 'MODERATION_ACTION_OWNERSHIP_TRANSFERRED', '2': 7},
    {'1': 'MODERATION_ACTION_JOIN_REQUEST_APPROVED', '2': 8},
    {'1': 'MODERATION_ACTION_JOIN_REQUEST_DECLINED', '2': 9},
    {'1': 'MODERATION_ACTION_THREAD_DELETED', '2': 10},
    {'1': 'MODERATION_ACTION_REPLY_DELETED', '2': 11},
    {'1': 'MODERATION_ACTION_POST_HIDDEN', '2': 12},
    {'1': 'MODERATION_ACTION_POST_RESTORED', '2': 13},
    {'1': 'MODERATION_ACTION_POST_REMOVED', '2': 14},
    {'1': 'MODERATION_ACTION_THREAD_PINNED', '2': 15},
    {'1': 'MODERATION_ACTION_THREAD_UNPINNED', '2': 16},
    {'1': 'MODERATION_ACTION_THREAD_LOCKED', '2': 17},
    {'1': 'MODERATION_ACTION_THREAD_UNLOCKED', '2': 18},
    {'1': 'MODERATION_ACTION_ANNOUNCEMENT_SET', '2': 19},
    {'1': 'MODERATION_ACTION_ANNOUNCEMENT_CLEARED', '2': 20},
    {'1': 'MODERATION_ACTION_AUTHOR_REVEALED', '2': 21},
    {'1': 'MODERATION_ACTION_SAFETY_SETTINGS_CHANGED', '2': 22},
    {'1': 'MODERATION_ACTION_SLOW_MODE_CHANGED', '2': 23},
    {'1': 'MODERATION_ACTION_CHANNEL_CREATED', '2': 24},
    {'1': 'MODERATION_ACTION_CHANNEL_UPDATED', '2': 25},
    {'1': 'MODERATION_ACTION_CHANNEL_DELETED', '2': 26},
    {'1': 'MODERATION_ACTION_COMMUNITY_UPDATED', '2': 27},
    {'1': 'MODERATION_ACTION_CONTENT_TAKEN_DOWN', '2': 28},
    {'1': 'MODERATION_ACTION_EVENT_REMOVED', '2': 29},
    {'1': 'MODERATION_ACTION_INVITE_REVOKED', '2': 30},
  ],
};

/// Descriptor for `ModerationAction`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List moderationActionDescriptor = $convert.base64Decode(
    'ChBNb2RlcmF0aW9uQWN0aW9uEiEKHU1PREVSQVRJT05fQUNUSU9OX1VOU1BFQ0lGSUVEEAASJA'
    'ogTU9ERVJBVElPTl9BQ1RJT05fTUVNQkVSX1JFTU9WRUQQARIjCh9NT0RFUkFUSU9OX0FDVElP'
    'Tl9NRU1CRVJfQkFOTkVEEAISJQohTU9ERVJBVElPTl9BQ1RJT05fTUVNQkVSX1VOQkFOTkVEEA'
    'MSJgoiTU9ERVJBVElPTl9BQ1RJT05fTUVNQkVSX1RJTUVEX09VVBAEEiUKIU1PREVSQVRJT05f'
    'QUNUSU9OX1RJTUVPVVRfQ0xFQVJFRBAFEiIKHk1PREVSQVRJT05fQUNUSU9OX1JPTEVfQ0hBTk'
    'dFRBAGEisKJ01PREVSQVRJT05fQUNUSU9OX09XTkVSU0hJUF9UUkFOU0ZFUlJFRBAHEisKJ01P'
    'REVSQVRJT05fQUNUSU9OX0pPSU5fUkVRVUVTVF9BUFBST1ZFRBAIEisKJ01PREVSQVRJT05fQU'
    'NUSU9OX0pPSU5fUkVRVUVTVF9ERUNMSU5FRBAJEiQKIE1PREVSQVRJT05fQUNUSU9OX1RIUkVB'
    'RF9ERUxFVEVEEAoSIwofTU9ERVJBVElPTl9BQ1RJT05fUkVQTFlfREVMRVRFRBALEiEKHU1PRE'
    'VSQVRJT05fQUNUSU9OX1BPU1RfSElEREVOEAwSIwofTU9ERVJBVElPTl9BQ1RJT05fUE9TVF9S'
    'RVNUT1JFRBANEiIKHk1PREVSQVRJT05fQUNUSU9OX1BPU1RfUkVNT1ZFRBAOEiMKH01PREVSQV'
    'RJT05fQUNUSU9OX1RIUkVBRF9QSU5ORUQQDxIlCiFNT0RFUkFUSU9OX0FDVElPTl9USFJFQURf'
    'VU5QSU5ORUQQEBIjCh9NT0RFUkFUSU9OX0FDVElPTl9USFJFQURfTE9DS0VEEBESJQohTU9ERV'
    'JBVElPTl9BQ1RJT05fVEhSRUFEX1VOTE9DS0VEEBISJgoiTU9ERVJBVElPTl9BQ1RJT05fQU5O'
    'T1VOQ0VNRU5UX1NFVBATEioKJk1PREVSQVRJT05fQUNUSU9OX0FOTk9VTkNFTUVOVF9DTEVBUk'
    'VEEBQSJQohTU9ERVJBVElPTl9BQ1RJT05fQVVUSE9SX1JFVkVBTEVEEBUSLQopTU9ERVJBVElP'
    'Tl9BQ1RJT05fU0FGRVRZX1NFVFRJTkdTX0NIQU5HRUQQFhInCiNNT0RFUkFUSU9OX0FDVElPTl'
    '9TTE9XX01PREVfQ0hBTkdFRBAXEiUKIU1PREVSQVRJT05fQUNUSU9OX0NIQU5ORUxfQ1JFQVRF'
    'RBAYEiUKIU1PREVSQVRJT05fQUNUSU9OX0NIQU5ORUxfVVBEQVRFRBAZEiUKIU1PREVSQVRJT0'
    '5fQUNUSU9OX0NIQU5ORUxfREVMRVRFRBAaEicKI01PREVSQVRJT05fQUNUSU9OX0NPTU1VTklU'
    'WV9VUERBVEVEEBsSKAokTU9ERVJBVElPTl9BQ1RJT05fQ09OVEVOVF9UQUtFTl9ET1dOEBwSIw'
    'ofTU9ERVJBVElPTl9BQ1RJT05fRVZFTlRfUkVNT1ZFRBAdEiQKIE1PREVSQVRJT05fQUNUSU9O'
    'X0lOVklURV9SRVZPS0VEEB4=');

@$core.Deprecated('Use reviewDecisionDescriptor instead')
const ReviewDecision$json = {
  '1': 'ReviewDecision',
  '2': [
    {'1': 'REVIEW_DECISION_UNSPECIFIED', '2': 0},
    {'1': 'REVIEW_DECISION_RESTORE', '2': 1},
    {'1': 'REVIEW_DECISION_REMOVE', '2': 2},
  ],
};

/// Descriptor for `ReviewDecision`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List reviewDecisionDescriptor = $convert.base64Decode(
    'Cg5SZXZpZXdEZWNpc2lvbhIfChtSRVZJRVdfREVDSVNJT05fVU5TUEVDSUZJRUQQABIbChdSRV'
    'ZJRVdfREVDSVNJT05fUkVTVE9SRRABEhoKFlJFVklFV19ERUNJU0lPTl9SRU1PVkUQAg==');

@$core.Deprecated('Use rsvpAnswerDescriptor instead')
const RsvpAnswer$json = {
  '1': 'RsvpAnswer',
  '2': [
    {'1': 'RSVP_ANSWER_UNSPECIFIED', '2': 0},
    {'1': 'RSVP_ANSWER_GOING', '2': 1},
    {'1': 'RSVP_ANSWER_INTERESTED', '2': 2},
    {'1': 'RSVP_ANSWER_NOT_GOING', '2': 3},
  ],
};

/// Descriptor for `RsvpAnswer`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List rsvpAnswerDescriptor = $convert.base64Decode(
    'CgpSc3ZwQW5zd2VyEhsKF1JTVlBfQU5TV0VSX1VOU1BFQ0lGSUVEEAASFQoRUlNWUF9BTlNXRV'
    'JfR09JTkcQARIaChZSU1ZQX0FOU1dFUl9JTlRFUkVTVEVEEAISGQoVUlNWUF9BTlNXRVJfTk9U'
    'X0dPSU5HEAM=');

@$core.Deprecated('Use attendanceStatusDescriptor instead')
const AttendanceStatus$json = {
  '1': 'AttendanceStatus',
  '2': [
    {'1': 'ATTENDANCE_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'ATTENDANCE_STATUS_GOING', '2': 1},
    {'1': 'ATTENDANCE_STATUS_WAITLISTED', '2': 2},
    {'1': 'ATTENDANCE_STATUS_INTERESTED', '2': 3},
    {'1': 'ATTENDANCE_STATUS_NOT_GOING', '2': 4},
  ],
};

/// Descriptor for `AttendanceStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List attendanceStatusDescriptor = $convert.base64Decode(
    'ChBBdHRlbmRhbmNlU3RhdHVzEiEKHUFUVEVOREFOQ0VfU1RBVFVTX1VOU1BFQ0lGSUVEEAASGw'
    'oXQVRURU5EQU5DRV9TVEFUVVNfR09JTkcQARIgChxBVFRFTkRBTkNFX1NUQVRVU19XQUlUTElT'
    'VEVEEAISIAocQVRURU5EQU5DRV9TVEFUVVNfSU5URVJFU1RFRBADEh8KG0FUVEVOREFOQ0VfU1'
    'RBVFVTX05PVF9HT0lORxAE');

@$core.Deprecated('Use directorySortDescriptor instead')
const DirectorySort$json = {
  '1': 'DirectorySort',
  '2': [
    {'1': 'DIRECTORY_SORT_UNSPECIFIED', '2': 0},
    {'1': 'DIRECTORY_SORT_MEMBERS', '2': 1},
    {'1': 'DIRECTORY_SORT_NEW', '2': 2},
    {'1': 'DIRECTORY_SORT_ACTIVE', '2': 3},
  ],
};

/// Descriptor for `DirectorySort`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List directorySortDescriptor = $convert.base64Decode(
    'Cg1EaXJlY3RvcnlTb3J0Eh4KGkRJUkVDVE9SWV9TT1JUX1VOU1BFQ0lGSUVEEAASGgoWRElSRU'
    'NUT1JZX1NPUlRfTUVNQkVSUxABEhYKEkRJUkVDVE9SWV9TT1JUX05FVxACEhkKFURJUkVDVE9S'
    'WV9TT1JUX0FDVElWRRAD');

@$core.Deprecated('Use ruleDescriptor instead')
const Rule$json = {
  '1': 'Rule',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'body', '3': 2, '4': 1, '5': 9, '10': 'body'},
  ],
};

/// Descriptor for `Rule`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ruleDescriptor = $convert.base64Decode(
    'CgRSdWxlEhQKBXRpdGxlGAEgASgJUgV0aXRsZRISCgRib2R5GAIgASgJUgRib2R5');

@$core.Deprecated('Use ruleListDescriptor instead')
const RuleList$json = {
  '1': 'RuleList',
  '2': [
    {
      '1': 'rules',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Rule',
      '8': {},
      '10': 'rules'
    },
  ],
};

/// Descriptor for `RuleList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ruleListDescriptor = $convert.base64Decode(
    'CghSdWxlTGlzdBJLCgVydWxlcxgBIAMoCzIZLnRva3VseS5jb21tdW5pdHkudjEuUnVsZUIauk'
    'gFkgECEBSCtRgOVE9PX01BTllfUlVMRVNSBXJ1bGVz');

@$core.Deprecated('Use stringListDescriptor instead')
const StringList$json = {
  '1': 'StringList',
  '2': [
    {'1': 'values', '3': 1, '4': 3, '5': 9, '10': 'values'},
  ],
};

/// Descriptor for `StringList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List stringListDescriptor =
    $convert.base64Decode('CgpTdHJpbmdMaXN0EhYKBnZhbHVlcxgBIAMoCVIGdmFsdWVz');

@$core.Deprecated('Use communitySettingsDescriptor instead')
const CommunitySettings$json = {
  '1': 'CommunitySettings',
  '2': [
    {
      '1': 'members_can_invite',
      '3': 1,
      '4': 1,
      '5': 8,
      '10': 'membersCanInvite'
    },
    {
      '1': 'members_can_create_events',
      '3': 2,
      '4': 1,
      '5': 8,
      '10': 'membersCanCreateEvents'
    },
  ],
};

/// Descriptor for `CommunitySettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List communitySettingsDescriptor = $convert.base64Decode(
    'ChFDb21tdW5pdHlTZXR0aW5ncxIsChJtZW1iZXJzX2Nhbl9pbnZpdGUYASABKAhSEG1lbWJlcn'
    'NDYW5JbnZpdGUSOQoZbWVtYmVyc19jYW5fY3JlYXRlX2V2ZW50cxgCIAEoCFIWbWVtYmVyc0Nh'
    'bkNyZWF0ZUV2ZW50cw==');

@$core.Deprecated('Use communityDescriptor instead')
const Community$json = {
  '1': 'Community',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'icon',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'icon'
    },
    {
      '1': 'banner',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'banner'
    },
    {
      '1': 'rules',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Rule',
      '10': 'rules'
    },
    {'1': 'tags', '3': 8, '4': 3, '5': 9, '10': 'tags'},
    {
      '1': 'category',
      '3': 9,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityCategory',
      '10': 'category'
    },
    {'1': 'language', '3': 10, '4': 1, '5': 9, '10': 'language'},
    {
      '1': 'visibility',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityVisibility',
      '10': 'visibility'
    },
    {'1': 'school_name', '3': 12, '4': 1, '5': 9, '10': 'schoolName'},
    {'1': 'member_count', '3': 13, '4': 1, '5': 5, '10': 'memberCount'},
    {'1': 'thread_count', '3': 14, '4': 1, '5': 5, '10': 'threadCount'},
    {
      '1': 'owner',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'owner'
    },
    {'1': 'join_questions', '3': 16, '4': 3, '5': 9, '10': 'joinQuestions'},
    {
      '1': 'settings',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CommunitySettings',
      '10': 'settings'
    },
    {
      '1': 'created_at',
      '3': 18,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'last_activity_at',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastActivityAt'
    },
    {'1': 'max_members', '3': 20, '4': 1, '5': 5, '10': 'maxMembers'},
    {
      '1': 'viewer',
      '3': 21,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CommunityViewer',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `Community`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List communityDescriptor = $convert.base64Decode(
    'CglDb21tdW5pdHkSDgoCaWQYASABKAlSAmlkEhYKBmhhbmRsZRgCIAEoCVIGaGFuZGxlEhIKBG'
    '5hbWUYAyABKAlSBG5hbWUSIAoLZGVzY3JpcHRpb24YBCABKAlSC2Rlc2NyaXB0aW9uEisKBGlj'
    'b24YBSABKAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUgRpY29uEi8KBmJhbm5lchgGIAEoCz'
    'IXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBmJhbm5lchIvCgVydWxlcxgHIAMoCzIZLnRva3Vs'
    'eS5jb21tdW5pdHkudjEuUnVsZVIFcnVsZXMSEgoEdGFncxgIIAMoCVIEdGFncxJCCghjYXRlZ2'
    '9yeRgJIAEoDjImLnRva3VseS5jb21tdW5pdHkudjEuQ29tbXVuaXR5Q2F0ZWdvcnlSCGNhdGVn'
    'b3J5EhoKCGxhbmd1YWdlGAogASgJUghsYW5ndWFnZRJICgp2aXNpYmlsaXR5GAsgASgOMigudG'
    '9rdWx5LmNvbW11bml0eS52MS5Db21tdW5pdHlWaXNpYmlsaXR5Ugp2aXNpYmlsaXR5Eh8KC3Nj'
    'aG9vbF9uYW1lGAwgASgJUgpzY2hvb2xOYW1lEiEKDG1lbWJlcl9jb3VudBgNIAEoBVILbWVtYm'
    'VyQ291bnQSIQoMdGhyZWFkX2NvdW50GA4gASgFUgt0aHJlYWRDb3VudBIzCgVvd25lchgPIAEo'
    'CzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBW93bmVyEiUKDmpvaW5fcXVlc3Rpb2'
    '5zGBAgAygJUg1qb2luUXVlc3Rpb25zEkIKCHNldHRpbmdzGBEgASgLMiYudG9rdWx5LmNvbW11'
    'bml0eS52MS5Db21tdW5pdHlTZXR0aW5nc1IIc2V0dGluZ3MSOQoKY3JlYXRlZF9hdBgSIAEoCz'
    'IaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBJEChBsYXN0X2FjdGl2aXR5'
    'X2F0GBMgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIObGFzdEFjdGl2aXR5QXQSHw'
    'oLbWF4X21lbWJlcnMYFCABKAVSCm1heE1lbWJlcnMSPAoGdmlld2VyGBUgASgLMiQudG9rdWx5'
    'LmNvbW11bml0eS52MS5Db21tdW5pdHlWaWV3ZXJSBnZpZXdlcg==');

@$core.Deprecated('Use communityViewerDescriptor instead')
const CommunityViewer$json = {
  '1': 'CommunityViewer',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.MembershipStatus',
      '10': 'status'
    },
    {
      '1': 'role',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.MemberRole',
      '10': 'role'
    },
    {
      '1': 'permissions',
      '3': 3,
      '4': 3,
      '5': 14,
      '6': '.tokuly.community.v1.Permission',
      '10': 'permissions'
    },
    {
      '1': 'notification_level',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.NotificationLevel',
      '10': 'notificationLevel'
    },
    {'1': 'show_on_profile', '3': 5, '4': 1, '5': 8, '10': 'showOnProfile'},
    {
      '1': 'joined_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'joinedAt'
    },
    {
      '1': 'timeout_until',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'timeoutUntil'
    },
    {'1': 'has_unread', '3': 8, '4': 1, '5': 8, '10': 'hasUnread'},
    {
      '1': 'pending_request_count',
      '3': 9,
      '4': 1,
      '5': 5,
      '10': 'pendingRequestCount'
    },
    {
      '1': 'review_queue_count',
      '3': 10,
      '4': 1,
      '5': 5,
      '10': 'reviewQueueCount'
    },
    {'1': 'ban_reason', '3': 11, '4': 1, '5': 9, '10': 'banReason'},
    {
      '1': 'ban_expires_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'banExpiresAt'
    },
  ],
};

/// Descriptor for `CommunityViewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List communityViewerDescriptor = $convert.base64Decode(
    'Cg9Db21tdW5pdHlWaWV3ZXISPQoGc3RhdHVzGAEgASgOMiUudG9rdWx5LmNvbW11bml0eS52MS'
    '5NZW1iZXJzaGlwU3RhdHVzUgZzdGF0dXMSMwoEcm9sZRgCIAEoDjIfLnRva3VseS5jb21tdW5p'
    'dHkudjEuTWVtYmVyUm9sZVIEcm9sZRJBCgtwZXJtaXNzaW9ucxgDIAMoDjIfLnRva3VseS5jb2'
    '1tdW5pdHkudjEuUGVybWlzc2lvblILcGVybWlzc2lvbnMSVQoSbm90aWZpY2F0aW9uX2xldmVs'
    'GAQgASgOMiYudG9rdWx5LmNvbW11bml0eS52MS5Ob3RpZmljYXRpb25MZXZlbFIRbm90aWZpY2'
    'F0aW9uTGV2ZWwSJgoPc2hvd19vbl9wcm9maWxlGAUgASgIUg1zaG93T25Qcm9maWxlEjcKCWpv'
    'aW5lZF9hdBgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCGpvaW5lZEF0Ej8KDX'
    'RpbWVvdXRfdW50aWwYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgx0aW1lb3V0'
    'VW50aWwSHQoKaGFzX3VucmVhZBgIIAEoCFIJaGFzVW5yZWFkEjIKFXBlbmRpbmdfcmVxdWVzdF'
    '9jb3VudBgJIAEoBVITcGVuZGluZ1JlcXVlc3RDb3VudBIsChJyZXZpZXdfcXVldWVfY291bnQY'
    'CiABKAVSEHJldmlld1F1ZXVlQ291bnQSHQoKYmFuX3JlYXNvbhgLIAEoCVIJYmFuUmVhc29uEk'
    'AKDmJhbl9leHBpcmVzX2F0GAwgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIMYmFu'
    'RXhwaXJlc0F0');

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
      '6': '.tokuly.community.v1.MemberRole',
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
    {
      '1': 'timeout_until',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'timeoutUntil'
    },
    {'1': 'timeout_reason', '3': 5, '4': 1, '5': 9, '10': 'timeoutReason'},
  ],
};

/// Descriptor for `Member`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List memberDescriptor = $convert.base64Decode(
    'CgZNZW1iZXISMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBH'
    'VzZXISMwoEcm9sZRgCIAEoDjIfLnRva3VseS5jb21tdW5pdHkudjEuTWVtYmVyUm9sZVIEcm9s'
    'ZRI3Cglqb2luZWRfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUghqb2luZW'
    'RBdBI/Cg10aW1lb3V0X3VudGlsGAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIM'
    'dGltZW91dFVudGlsEiUKDnRpbWVvdXRfcmVhc29uGAUgASgJUg10aW1lb3V0UmVhc29u');

@$core.Deprecated('Use joinAnswerDescriptor instead')
const JoinAnswer$json = {
  '1': 'JoinAnswer',
  '2': [
    {'1': 'question', '3': 1, '4': 1, '5': 9, '10': 'question'},
    {'1': 'answer', '3': 2, '4': 1, '5': 9, '10': 'answer'},
  ],
};

/// Descriptor for `JoinAnswer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinAnswerDescriptor = $convert.base64Decode(
    'CgpKb2luQW5zd2VyEhoKCHF1ZXN0aW9uGAEgASgJUghxdWVzdGlvbhIWCgZhbnN3ZXIYAiABKA'
    'lSBmFuc3dlcg==');

@$core.Deprecated('Use joinRequestDescriptor instead')
const JoinRequest$json = {
  '1': 'JoinRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'community_id', '3': 2, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'user',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'answers',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.JoinAnswer',
      '10': 'answers'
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

/// Descriptor for `JoinRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinRequestDescriptor = $convert.base64Decode(
    'CgtKb2luUmVxdWVzdBIOCgJpZBgBIAEoCVICaWQSIQoMY29tbXVuaXR5X2lkGAIgASgJUgtjb2'
    '1tdW5pdHlJZBIxCgR1c2VyGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIE'
    'dXNlchI5CgdhbnN3ZXJzGAQgAygLMh8udG9rdWx5LmNvbW11bml0eS52MS5Kb2luQW5zd2VyUg'
    'dhbnN3ZXJzEjkKCmNyZWF0ZWRfYXQYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'UgljcmVhdGVkQXQ=');

@$core.Deprecated('Use inviteDescriptor instead')
const Invite$json = {
  '1': 'Invite',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'community_id', '3': 2, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'code', '3': 3, '4': 1, '5': 9, '10': 'code'},
    {'1': 'url', '3': 4, '4': 1, '5': 9, '10': 'url'},
    {
      '1': 'creator',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'creator'
    },
    {
      '1': 'expires_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {'1': 'max_uses', '3': 7, '4': 1, '5': 5, '10': 'maxUses'},
    {'1': 'use_count', '3': 8, '4': 1, '5': 5, '10': 'useCount'},
    {'1': 'note', '3': 9, '4': 1, '5': 9, '10': 'note'},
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

/// Descriptor for `Invite`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List inviteDescriptor = $convert.base64Decode(
    'CgZJbnZpdGUSDgoCaWQYASABKAlSAmlkEiEKDGNvbW11bml0eV9pZBgCIAEoCVILY29tbXVuaX'
    'R5SWQSEgoEY29kZRgDIAEoCVIEY29kZRIQCgN1cmwYBCABKAlSA3VybBI3CgdjcmVhdG9yGAUg'
    'ASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIHY3JlYXRvchI5CgpleHBpcmVzX2'
    'F0GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJZXhwaXJlc0F0EhkKCG1heF91'
    'c2VzGAcgASgFUgdtYXhVc2VzEhsKCXVzZV9jb3VudBgIIAEoBVIIdXNlQ291bnQSEgoEbm90ZR'
    'gJIAEoCVIEbm90ZRI5CgpjcmVhdGVkX2F0GAogASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVz'
    'dGFtcFIJY3JlYXRlZEF0');

@$core.Deprecated('Use createCommunityRequestDescriptor instead')
const CreateCommunityRequest$json = {
  '1': 'CreateCommunityRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'handle', '3': 2, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'category',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityCategory',
      '10': 'category'
    },
    {
      '1': 'visibility',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityVisibility',
      '10': 'visibility'
    },
    {'1': 'language', '3': 6, '4': 1, '5': 9, '10': 'language'},
    {'1': 'tags', '3': 7, '4': 3, '5': 9, '10': 'tags'},
    {
      '1': 'rules',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Rule',
      '8': {},
      '10': 'rules'
    },
    {'1': 'join_questions', '3': 9, '4': 3, '5': 9, '10': 'joinQuestions'},
    {'1': 'icon_asset_id', '3': 10, '4': 1, '5': 9, '10': 'iconAssetId'},
    {'1': 'banner_asset_id', '3': 11, '4': 1, '5': 9, '10': 'bannerAssetId'},
    {'1': 'school_name', '3': 12, '4': 1, '5': 9, '10': 'schoolName'},
    {
      '1': 'settings',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CommunitySettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `CreateCommunityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCommunityRequestDescriptor = $convert.base64Decode(
    'ChZDcmVhdGVDb21tdW5pdHlSZXF1ZXN0EhIKBG5hbWUYASABKAlSBG5hbWUSFgoGaGFuZGxlGA'
    'IgASgJUgZoYW5kbGUSIAoLZGVzY3JpcHRpb24YAyABKAlSC2Rlc2NyaXB0aW9uEkIKCGNhdGVn'
    'b3J5GAQgASgOMiYudG9rdWx5LmNvbW11bml0eS52MS5Db21tdW5pdHlDYXRlZ29yeVIIY2F0ZW'
    'dvcnkSSAoKdmlzaWJpbGl0eRgFIAEoDjIoLnRva3VseS5jb21tdW5pdHkudjEuQ29tbXVuaXR5'
    'VmlzaWJpbGl0eVIKdmlzaWJpbGl0eRIaCghsYW5ndWFnZRgGIAEoCVIIbGFuZ3VhZ2USEgoEdG'
    'FncxgHIAMoCVIEdGFncxJLCgVydWxlcxgIIAMoCzIZLnRva3VseS5jb21tdW5pdHkudjEuUnVs'
    'ZUIaukgFkgECEBSCtRgOVE9PX01BTllfUlVMRVNSBXJ1bGVzEiUKDmpvaW5fcXVlc3Rpb25zGA'
    'kgAygJUg1qb2luUXVlc3Rpb25zEiIKDWljb25fYXNzZXRfaWQYCiABKAlSC2ljb25Bc3NldElk'
    'EiYKD2Jhbm5lcl9hc3NldF9pZBgLIAEoCVINYmFubmVyQXNzZXRJZBIfCgtzY2hvb2xfbmFtZR'
    'gMIAEoCVIKc2Nob29sTmFtZRJCCghzZXR0aW5ncxgNIAEoCzImLnRva3VseS5jb21tdW5pdHku'
    'djEuQ29tbXVuaXR5U2V0dGluZ3NSCHNldHRpbmdz');

@$core.Deprecated('Use createCommunityResponseDescriptor instead')
const CreateCommunityResponse$json = {
  '1': 'CreateCommunityResponse',
  '2': [
    {
      '1': 'community',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'community'
    },
  ],
};

/// Descriptor for `CreateCommunityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createCommunityResponseDescriptor =
    $convert.base64Decode(
        'ChdDcmVhdGVDb21tdW5pdHlSZXNwb25zZRI8Cgljb21tdW5pdHkYASABKAsyHi50b2t1bHkuY2'
        '9tbXVuaXR5LnYxLkNvbW11bml0eVIJY29tbXVuaXR5');

@$core.Deprecated('Use getCommunityRequestDescriptor instead')
const GetCommunityRequest$json = {
  '1': 'GetCommunityRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
  ],
};

/// Descriptor for `GetCommunityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCommunityRequestDescriptor = $convert.base64Decode(
    'ChNHZXRDb21tdW5pdHlSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SW'
    'Q=');

@$core.Deprecated('Use getCommunityResponseDescriptor instead')
const GetCommunityResponse$json = {
  '1': 'GetCommunityResponse',
  '2': [
    {
      '1': 'community',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'community'
    },
  ],
};

/// Descriptor for `GetCommunityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCommunityResponseDescriptor = $convert.base64Decode(
    'ChRHZXRDb21tdW5pdHlSZXNwb25zZRI8Cgljb21tdW5pdHkYASABKAsyHi50b2t1bHkuY29tbX'
    'VuaXR5LnYxLkNvbW11bml0eVIJY29tbXVuaXR5');

@$core.Deprecated('Use updateCommunityRequestDescriptor instead')
const UpdateCommunityRequest$json = {
  '1': 'UpdateCommunityRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {'1': 'handle', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'handle', '17': true},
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
      '1': 'category',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityCategory',
      '9': 3,
      '10': 'category',
      '17': true
    },
    {
      '1': 'visibility',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityVisibility',
      '9': 4,
      '10': 'visibility',
      '17': true
    },
    {
      '1': 'language',
      '3': 7,
      '4': 1,
      '5': 9,
      '9': 5,
      '10': 'language',
      '17': true
    },
    {
      '1': 'tags',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.StringList',
      '10': 'tags'
    },
    {
      '1': 'rules',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.RuleList',
      '10': 'rules'
    },
    {
      '1': 'join_questions',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.StringList',
      '10': 'joinQuestions'
    },
    {
      '1': 'icon_asset_id',
      '3': 11,
      '4': 1,
      '5': 9,
      '9': 6,
      '10': 'iconAssetId',
      '17': true
    },
    {
      '1': 'banner_asset_id',
      '3': 12,
      '4': 1,
      '5': 9,
      '9': 7,
      '10': 'bannerAssetId',
      '17': true
    },
    {
      '1': 'school_name',
      '3': 13,
      '4': 1,
      '5': 9,
      '9': 8,
      '10': 'schoolName',
      '17': true
    },
    {
      '1': 'settings',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CommunitySettings',
      '10': 'settings'
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_handle'},
    {'1': '_description'},
    {'1': '_category'},
    {'1': '_visibility'},
    {'1': '_language'},
    {'1': '_icon_asset_id'},
    {'1': '_banner_asset_id'},
    {'1': '_school_name'},
  ],
};

/// Descriptor for `UpdateCommunityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCommunityRequestDescriptor = $convert.base64Decode(
    'ChZVcGRhdGVDb21tdW5pdHlSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaX'
    'R5SWQSFwoEbmFtZRgCIAEoCUgAUgRuYW1liAEBEhsKBmhhbmRsZRgDIAEoCUgBUgZoYW5kbGWI'
    'AQESJQoLZGVzY3JpcHRpb24YBCABKAlIAlILZGVzY3JpcHRpb26IAQESRwoIY2F0ZWdvcnkYBS'
    'ABKA4yJi50b2t1bHkuY29tbXVuaXR5LnYxLkNvbW11bml0eUNhdGVnb3J5SANSCGNhdGVnb3J5'
    'iAEBEk0KCnZpc2liaWxpdHkYBiABKA4yKC50b2t1bHkuY29tbXVuaXR5LnYxLkNvbW11bml0eV'
    'Zpc2liaWxpdHlIBFIKdmlzaWJpbGl0eYgBARIfCghsYW5ndWFnZRgHIAEoCUgFUghsYW5ndWFn'
    'ZYgBARIzCgR0YWdzGAggASgLMh8udG9rdWx5LmNvbW11bml0eS52MS5TdHJpbmdMaXN0UgR0YW'
    'dzEjMKBXJ1bGVzGAkgASgLMh0udG9rdWx5LmNvbW11bml0eS52MS5SdWxlTGlzdFIFcnVsZXMS'
    'RgoOam9pbl9xdWVzdGlvbnMYCiABKAsyHy50b2t1bHkuY29tbXVuaXR5LnYxLlN0cmluZ0xpc3'
    'RSDWpvaW5RdWVzdGlvbnMSJwoNaWNvbl9hc3NldF9pZBgLIAEoCUgGUgtpY29uQXNzZXRJZIgB'
    'ARIrCg9iYW5uZXJfYXNzZXRfaWQYDCABKAlIB1INYmFubmVyQXNzZXRJZIgBARIkCgtzY2hvb2'
    'xfbmFtZRgNIAEoCUgIUgpzY2hvb2xOYW1liAEBEkIKCHNldHRpbmdzGA4gASgLMiYudG9rdWx5'
    'LmNvbW11bml0eS52MS5Db21tdW5pdHlTZXR0aW5nc1IIc2V0dGluZ3NCBwoFX25hbWVCCQoHX2'
    'hhbmRsZUIOCgxfZGVzY3JpcHRpb25CCwoJX2NhdGVnb3J5Qg0KC192aXNpYmlsaXR5QgsKCV9s'
    'YW5ndWFnZUIQCg5faWNvbl9hc3NldF9pZEISChBfYmFubmVyX2Fzc2V0X2lkQg4KDF9zY2hvb2'
    'xfbmFtZQ==');

@$core.Deprecated('Use updateCommunityResponseDescriptor instead')
const UpdateCommunityResponse$json = {
  '1': 'UpdateCommunityResponse',
  '2': [
    {
      '1': 'community',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'community'
    },
  ],
};

/// Descriptor for `UpdateCommunityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateCommunityResponseDescriptor =
    $convert.base64Decode(
        'ChdVcGRhdGVDb21tdW5pdHlSZXNwb25zZRI8Cgljb21tdW5pdHkYASABKAsyHi50b2t1bHkuY2'
        '9tbXVuaXR5LnYxLkNvbW11bml0eVIJY29tbXVuaXR5');

@$core.Deprecated('Use deleteCommunityRequestDescriptor instead')
const DeleteCommunityRequest$json = {
  '1': 'DeleteCommunityRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
  ],
};

/// Descriptor for `DeleteCommunityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCommunityRequestDescriptor =
    $convert.base64Decode(
        'ChZEZWxldGVDb21tdW5pdHlSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaX'
        'R5SWQ=');

@$core.Deprecated('Use deleteCommunityResponseDescriptor instead')
const DeleteCommunityResponse$json = {
  '1': 'DeleteCommunityResponse',
};

/// Descriptor for `DeleteCommunityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteCommunityResponseDescriptor =
    $convert.base64Decode('ChdEZWxldGVDb21tdW5pdHlSZXNwb25zZQ==');

@$core.Deprecated('Use checkHandleRequestDescriptor instead')
const CheckHandleRequest$json = {
  '1': 'CheckHandleRequest',
  '2': [
    {'1': 'handle', '3': 1, '4': 1, '5': 9, '10': 'handle'},
  ],
};

/// Descriptor for `CheckHandleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkHandleRequestDescriptor =
    $convert.base64Decode(
        'ChJDaGVja0hhbmRsZVJlcXVlc3QSFgoGaGFuZGxlGAEgASgJUgZoYW5kbGU=');

@$core.Deprecated('Use checkHandleResponseDescriptor instead')
const CheckHandleResponse$json = {
  '1': 'CheckHandleResponse',
  '2': [
    {'1': 'available', '3': 1, '4': 1, '5': 8, '10': 'available'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'normalized', '3': 3, '4': 1, '5': 9, '10': 'normalized'},
  ],
};

/// Descriptor for `CheckHandleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkHandleResponseDescriptor = $convert.base64Decode(
    'ChNDaGVja0hhbmRsZVJlc3BvbnNlEhwKCWF2YWlsYWJsZRgBIAEoCFIJYXZhaWxhYmxlEhYKBn'
    'JlYXNvbhgCIAEoCVIGcmVhc29uEh4KCm5vcm1hbGl6ZWQYAyABKAlSCm5vcm1hbGl6ZWQ=');

@$core.Deprecated('Use transferOwnershipRequestDescriptor instead')
const TransferOwnershipRequest$json = {
  '1': 'TransferOwnershipRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `TransferOwnershipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List transferOwnershipRequestDescriptor =
    $convert.base64Decode(
        'ChhUcmFuc2Zlck93bmVyc2hpcFJlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW'
        '5pdHlJZBIXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use transferOwnershipResponseDescriptor instead')
const TransferOwnershipResponse$json = {
  '1': 'TransferOwnershipResponse',
  '2': [
    {
      '1': 'community',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'community'
    },
  ],
};

/// Descriptor for `TransferOwnershipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List transferOwnershipResponseDescriptor =
    $convert.base64Decode(
        'ChlUcmFuc2Zlck93bmVyc2hpcFJlc3BvbnNlEjwKCWNvbW11bml0eRgBIAEoCzIeLnRva3VseS'
        '5jb21tdW5pdHkudjEuQ29tbXVuaXR5Ugljb21tdW5pdHk=');

@$core.Deprecated('Use listMyCommunitiesRequestDescriptor instead')
const ListMyCommunitiesRequest$json = {
  '1': 'ListMyCommunitiesRequest',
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

/// Descriptor for `ListMyCommunitiesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyCommunitiesRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0TXlDb21tdW5pdGllc1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listMyCommunitiesResponseDescriptor instead')
const ListMyCommunitiesResponse$json = {
  '1': 'ListMyCommunitiesResponse',
  '2': [
    {
      '1': 'communities',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'communities'
    },
    {
      '1': 'requested',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'requested'
    },
    {
      '1': 'page',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'max_owned', '3': 4, '4': 1, '5': 5, '10': 'maxOwned'},
    {'1': 'owned_count', '3': 5, '4': 1, '5': 5, '10': 'ownedCount'},
  ],
};

/// Descriptor for `ListMyCommunitiesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyCommunitiesResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0TXlDb21tdW5pdGllc1Jlc3BvbnNlEkAKC2NvbW11bml0aWVzGAEgAygLMh4udG9rdW'
    'x5LmNvbW11bml0eS52MS5Db21tdW5pdHlSC2NvbW11bml0aWVzEjwKCXJlcXVlc3RlZBgCIAMo'
    'CzIeLnRva3VseS5jb21tdW5pdHkudjEuQ29tbXVuaXR5UglyZXF1ZXN0ZWQSLgoEcGFnZRgDIA'
    'EoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2USGwoJbWF4X293bmVkGAQgASgF'
    'UghtYXhPd25lZBIfCgtvd25lZF9jb3VudBgFIAEoBVIKb3duZWRDb3VudA==');

@$core.Deprecated('Use listUserCommunitiesRequestDescriptor instead')
const ListUserCommunitiesRequest$json = {
  '1': 'ListUserCommunitiesRequest',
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

/// Descriptor for `ListUserCommunitiesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserCommunitiesRequestDescriptor =
    $convert.base64Decode(
        'ChpMaXN0VXNlckNvbW11bml0aWVzUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSMQ'
        'oEcGFnZRgCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listUserCommunitiesResponseDescriptor instead')
const ListUserCommunitiesResponse$json = {
  '1': 'ListUserCommunitiesResponse',
  '2': [
    {
      '1': 'communities',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'communities'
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

/// Descriptor for `ListUserCommunitiesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserCommunitiesResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0VXNlckNvbW11bml0aWVzUmVzcG9uc2USQAoLY29tbXVuaXRpZXMYASADKAsyHi50b2'
        't1bHkuY29tbXVuaXR5LnYxLkNvbW11bml0eVILY29tbXVuaXRpZXMSLgoEcGFnZRgCIAEoCzIa'
        'LnRva3VseS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use joinCommunityRequestDescriptor instead')
const JoinCommunityRequest$json = {
  '1': 'JoinCommunityRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'invite_code', '3': 2, '4': 1, '5': 9, '10': 'inviteCode'},
    {'1': 'answers', '3': 3, '4': 3, '5': 9, '10': 'answers'},
  ],
};

/// Descriptor for `JoinCommunityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinCommunityRequestDescriptor = $convert.base64Decode(
    'ChRKb2luQ29tbXVuaXR5UmVxdWVzdBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eU'
    'lkEh8KC2ludml0ZV9jb2RlGAIgASgJUgppbnZpdGVDb2RlEhgKB2Fuc3dlcnMYAyADKAlSB2Fu'
    'c3dlcnM=');

@$core.Deprecated('Use joinCommunityResponseDescriptor instead')
const JoinCommunityResponse$json = {
  '1': 'JoinCommunityResponse',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.MembershipStatus',
      '10': 'status'
    },
    {
      '1': 'community',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'community'
    },
  ],
};

/// Descriptor for `JoinCommunityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List joinCommunityResponseDescriptor = $convert.base64Decode(
    'ChVKb2luQ29tbXVuaXR5UmVzcG9uc2USPQoGc3RhdHVzGAEgASgOMiUudG9rdWx5LmNvbW11bm'
    'l0eS52MS5NZW1iZXJzaGlwU3RhdHVzUgZzdGF0dXMSPAoJY29tbXVuaXR5GAIgASgLMh4udG9r'
    'dWx5LmNvbW11bml0eS52MS5Db21tdW5pdHlSCWNvbW11bml0eQ==');

@$core.Deprecated('Use previewInviteRequestDescriptor instead')
const PreviewInviteRequest$json = {
  '1': 'PreviewInviteRequest',
  '2': [
    {'1': 'invite_code', '3': 1, '4': 1, '5': 9, '10': 'inviteCode'},
  ],
};

/// Descriptor for `PreviewInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List previewInviteRequestDescriptor = $convert.base64Decode(
    'ChRQcmV2aWV3SW52aXRlUmVxdWVzdBIfCgtpbnZpdGVfY29kZRgBIAEoCVIKaW52aXRlQ29kZQ'
    '==');

@$core.Deprecated('Use previewInviteResponseDescriptor instead')
const PreviewInviteResponse$json = {
  '1': 'PreviewInviteResponse',
  '2': [
    {
      '1': 'community',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'community'
    },
    {
      '1': 'inviter',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'inviter'
    },
  ],
};

/// Descriptor for `PreviewInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List previewInviteResponseDescriptor = $convert.base64Decode(
    'ChVQcmV2aWV3SW52aXRlUmVzcG9uc2USPAoJY29tbXVuaXR5GAEgASgLMh4udG9rdWx5LmNvbW'
    '11bml0eS52MS5Db21tdW5pdHlSCWNvbW11bml0eRI3CgdpbnZpdGVyGAIgASgLMh0udG9rdWx5'
    'LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIHaW52aXRlcg==');

@$core.Deprecated('Use leaveCommunityRequestDescriptor instead')
const LeaveCommunityRequest$json = {
  '1': 'LeaveCommunityRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
  ],
};

/// Descriptor for `LeaveCommunityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveCommunityRequestDescriptor = $convert.base64Decode(
    'ChVMZWF2ZUNvbW11bml0eVJlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdH'
    'lJZA==');

@$core.Deprecated('Use leaveCommunityResponseDescriptor instead')
const LeaveCommunityResponse$json = {
  '1': 'LeaveCommunityResponse',
};

/// Descriptor for `LeaveCommunityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveCommunityResponseDescriptor =
    $convert.base64Decode('ChZMZWF2ZUNvbW11bml0eVJlc3BvbnNl');

@$core.Deprecated('Use cancelJoinRequestRequestDescriptor instead')
const CancelJoinRequestRequest$json = {
  '1': 'CancelJoinRequestRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
  ],
};

/// Descriptor for `CancelJoinRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelJoinRequestRequestDescriptor =
    $convert.base64Decode(
        'ChhDYW5jZWxKb2luUmVxdWVzdFJlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW'
        '5pdHlJZA==');

@$core.Deprecated('Use cancelJoinRequestResponseDescriptor instead')
const CancelJoinRequestResponse$json = {
  '1': 'CancelJoinRequestResponse',
};

/// Descriptor for `CancelJoinRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelJoinRequestResponseDescriptor =
    $convert.base64Decode('ChlDYW5jZWxKb2luUmVxdWVzdFJlc3BvbnNl');

@$core.Deprecated('Use listJoinRequestsRequestDescriptor instead')
const ListJoinRequestsRequest$json = {
  '1': 'ListJoinRequestsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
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

/// Descriptor for `ListJoinRequestsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listJoinRequestsRequestDescriptor = $convert.base64Decode(
    'ChdMaXN0Sm9pblJlcXVlc3RzUmVxdWVzdBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bm'
    'l0eUlkEjEKBHBhZ2UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listJoinRequestsResponseDescriptor instead')
const ListJoinRequestsResponse$json = {
  '1': 'ListJoinRequestsResponse',
  '2': [
    {
      '1': 'requests',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.JoinRequest',
      '10': 'requests'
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

/// Descriptor for `ListJoinRequestsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listJoinRequestsResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0Sm9pblJlcXVlc3RzUmVzcG9uc2USPAoIcmVxdWVzdHMYASADKAsyIC50b2t1bHkuY2'
    '9tbXVuaXR5LnYxLkpvaW5SZXF1ZXN0UghyZXF1ZXN0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5'
    'LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use respondJoinRequestRequestDescriptor instead')
const RespondJoinRequestRequest$json = {
  '1': 'RespondJoinRequestRequest',
  '2': [
    {'1': 'request_id', '3': 1, '4': 1, '5': 9, '10': 'requestId'},
    {'1': 'approve', '3': 2, '4': 1, '5': 8, '10': 'approve'},
  ],
};

/// Descriptor for `RespondJoinRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondJoinRequestRequestDescriptor =
    $convert.base64Decode(
        'ChlSZXNwb25kSm9pblJlcXVlc3RSZXF1ZXN0Eh0KCnJlcXVlc3RfaWQYASABKAlSCXJlcXVlc3'
        'RJZBIYCgdhcHByb3ZlGAIgASgIUgdhcHByb3Zl');

@$core.Deprecated('Use respondJoinRequestResponseDescriptor instead')
const RespondJoinRequestResponse$json = {
  '1': 'RespondJoinRequestResponse',
  '2': [
    {
      '1': 'member',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Member',
      '10': 'member'
    },
  ],
};

/// Descriptor for `RespondJoinRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List respondJoinRequestResponseDescriptor =
    $convert.base64Decode(
        'ChpSZXNwb25kSm9pblJlcXVlc3RSZXNwb25zZRIzCgZtZW1iZXIYASABKAsyGy50b2t1bHkuY2'
        '9tbXVuaXR5LnYxLk1lbWJlclIGbWVtYmVy');

@$core.Deprecated('Use listMembersRequestDescriptor instead')
const ListMembersRequest$json = {
  '1': 'ListMembersRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'query', '3': 2, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'role',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.MemberRole',
      '10': 'role'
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

/// Descriptor for `ListMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMembersRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0TWVtYmVyc1JlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZB'
    'IUCgVxdWVyeRgCIAEoCVIFcXVlcnkSMwoEcm9sZRgDIAEoDjIfLnRva3VseS5jb21tdW5pdHku'
    'djEuTWVtYmVyUm9sZVIEcm9sZRIxCgRwYWdlGAQgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYW'
    'dlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listMembersResponseDescriptor instead')
const ListMembersResponse$json = {
  '1': 'ListMembersResponse',
  '2': [
    {
      '1': 'members',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Member',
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
    'ChNMaXN0TWVtYmVyc1Jlc3BvbnNlEjUKB21lbWJlcnMYASADKAsyGy50b2t1bHkuY29tbXVuaX'
    'R5LnYxLk1lbWJlclIHbWVtYmVycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getMemberRequestDescriptor instead')
const GetMemberRequest$json = {
  '1': 'GetMemberRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMemberRequestDescriptor = $convert.base64Decode(
    'ChBHZXRNZW1iZXJSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SWQSFw'
    'oHdXNlcl9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use getMemberResponseDescriptor instead')
const GetMemberResponse$json = {
  '1': 'GetMemberResponse',
  '2': [
    {
      '1': 'member',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Member',
      '10': 'member'
    },
  ],
};

/// Descriptor for `GetMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMemberResponseDescriptor = $convert.base64Decode(
    'ChFHZXRNZW1iZXJSZXNwb25zZRIzCgZtZW1iZXIYASABKAsyGy50b2t1bHkuY29tbXVuaXR5Ln'
    'YxLk1lbWJlclIGbWVtYmVy');

@$core.Deprecated('Use setMemberRoleRequestDescriptor instead')
const SetMemberRoleRequest$json = {
  '1': 'SetMemberRoleRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'role',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.MemberRole',
      '10': 'role'
    },
  ],
};

/// Descriptor for `SetMemberRoleRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setMemberRoleRequestDescriptor = $convert.base64Decode(
    'ChRTZXRNZW1iZXJSb2xlUmVxdWVzdBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eU'
    'lkEhcKB3VzZXJfaWQYAiABKAlSBnVzZXJJZBIzCgRyb2xlGAMgASgOMh8udG9rdWx5LmNvbW11'
    'bml0eS52MS5NZW1iZXJSb2xlUgRyb2xl');

@$core.Deprecated('Use setMemberRoleResponseDescriptor instead')
const SetMemberRoleResponse$json = {
  '1': 'SetMemberRoleResponse',
  '2': [
    {
      '1': 'member',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Member',
      '10': 'member'
    },
  ],
};

/// Descriptor for `SetMemberRoleResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setMemberRoleResponseDescriptor = $convert.base64Decode(
    'ChVTZXRNZW1iZXJSb2xlUmVzcG9uc2USMwoGbWVtYmVyGAEgASgLMhsudG9rdWx5LmNvbW11bm'
    'l0eS52MS5NZW1iZXJSBm1lbWJlcg==');

@$core.Deprecated('Use updateMembershipRequestDescriptor instead')
const UpdateMembershipRequest$json = {
  '1': 'UpdateMembershipRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'notification_level',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.NotificationLevel',
      '9': 0,
      '10': 'notificationLevel',
      '17': true
    },
    {
      '1': 'show_on_profile',
      '3': 3,
      '4': 1,
      '5': 8,
      '9': 1,
      '10': 'showOnProfile',
      '17': true
    },
  ],
  '8': [
    {'1': '_notification_level'},
    {'1': '_show_on_profile'},
  ],
};

/// Descriptor for `UpdateMembershipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateMembershipRequestDescriptor = $convert.base64Decode(
    'ChdVcGRhdGVNZW1iZXJzaGlwUmVxdWVzdBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bm'
    'l0eUlkEloKEm5vdGlmaWNhdGlvbl9sZXZlbBgCIAEoDjImLnRva3VseS5jb21tdW5pdHkudjEu'
    'Tm90aWZpY2F0aW9uTGV2ZWxIAFIRbm90aWZpY2F0aW9uTGV2ZWyIAQESKwoPc2hvd19vbl9wcm'
    '9maWxlGAMgASgISAFSDXNob3dPblByb2ZpbGWIAQFCFQoTX25vdGlmaWNhdGlvbl9sZXZlbEIS'
    'ChBfc2hvd19vbl9wcm9maWxl');

@$core.Deprecated('Use updateMembershipResponseDescriptor instead')
const UpdateMembershipResponse$json = {
  '1': 'UpdateMembershipResponse',
  '2': [
    {
      '1': 'viewer',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CommunityViewer',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `UpdateMembershipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateMembershipResponseDescriptor =
    $convert.base64Decode(
        'ChhVcGRhdGVNZW1iZXJzaGlwUmVzcG9uc2USPAoGdmlld2VyGAEgASgLMiQudG9rdWx5LmNvbW'
        '11bml0eS52MS5Db21tdW5pdHlWaWV3ZXJSBnZpZXdlcg==');

@$core.Deprecated('Use createInviteRequestDescriptor instead')
const CreateInviteRequest$json = {
  '1': 'CreateInviteRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'expires_in_seconds',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'expiresInSeconds'
    },
    {'1': 'max_uses', '3': 3, '4': 1, '5': 5, '10': 'maxUses'},
    {'1': 'note', '3': 4, '4': 1, '5': 9, '10': 'note'},
  ],
};

/// Descriptor for `CreateInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createInviteRequestDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVJbnZpdGVSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SW'
    'QSLAoSZXhwaXJlc19pbl9zZWNvbmRzGAIgASgFUhBleHBpcmVzSW5TZWNvbmRzEhkKCG1heF91'
    'c2VzGAMgASgFUgdtYXhVc2VzEhIKBG5vdGUYBCABKAlSBG5vdGU=');

@$core.Deprecated('Use createInviteResponseDescriptor instead')
const CreateInviteResponse$json = {
  '1': 'CreateInviteResponse',
  '2': [
    {
      '1': 'invite',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Invite',
      '10': 'invite'
    },
  ],
};

/// Descriptor for `CreateInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createInviteResponseDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVJbnZpdGVSZXNwb25zZRIzCgZpbnZpdGUYASABKAsyGy50b2t1bHkuY29tbXVuaX'
    'R5LnYxLkludml0ZVIGaW52aXRl');

@$core.Deprecated('Use listInvitesRequestDescriptor instead')
const ListInvitesRequest$json = {
  '1': 'ListInvitesRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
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

/// Descriptor for `ListInvitesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInvitesRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0SW52aXRlc1JlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZB'
    'IxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listInvitesResponseDescriptor instead')
const ListInvitesResponse$json = {
  '1': 'ListInvitesResponse',
  '2': [
    {
      '1': 'invites',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Invite',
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

/// Descriptor for `ListInvitesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listInvitesResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0SW52aXRlc1Jlc3BvbnNlEjUKB2ludml0ZXMYASADKAsyGy50b2t1bHkuY29tbXVuaX'
    'R5LnYxLkludml0ZVIHaW52aXRlcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use revokeInviteRequestDescriptor instead')
const RevokeInviteRequest$json = {
  '1': 'RevokeInviteRequest',
  '2': [
    {'1': 'invite_id', '3': 1, '4': 1, '5': 9, '10': 'inviteId'},
  ],
};

/// Descriptor for `RevokeInviteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeInviteRequestDescriptor =
    $convert.base64Decode(
        'ChNSZXZva2VJbnZpdGVSZXF1ZXN0EhsKCWludml0ZV9pZBgBIAEoCVIIaW52aXRlSWQ=');

@$core.Deprecated('Use revokeInviteResponseDescriptor instead')
const RevokeInviteResponse$json = {
  '1': 'RevokeInviteResponse',
};

/// Descriptor for `RevokeInviteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revokeInviteResponseDescriptor =
    $convert.base64Decode('ChRSZXZva2VJbnZpdGVSZXNwb25zZQ==');

@$core.Deprecated('Use channelDescriptor instead')
const Channel$json = {
  '1': 'Channel',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'community_id', '3': 2, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {'1': 'emoji', '3': 5, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'position', '3': 6, '4': 1, '5': 5, '10': 'position'},
    {
      '1': 'posting',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.PostingPolicy',
      '10': 'posting'
    },
    {'1': 'anonymous', '3': 8, '4': 1, '5': 8, '10': 'anonymous'},
    {'1': 'slow_mode_seconds', '3': 9, '4': 1, '5': 5, '10': 'slowModeSeconds'},
    {'1': 'thread_count', '3': 10, '4': 1, '5': 5, '10': 'threadCount'},
    {
      '1': 'last_activity_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastActivityAt'
    },
    {'1': 'has_unread', '3': 12, '4': 1, '5': 8, '10': 'hasUnread'},
    {'1': 'can_post', '3': 13, '4': 1, '5': 8, '10': 'canPost'},
  ],
};

/// Descriptor for `Channel`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelDescriptor = $convert.base64Decode(
    'CgdDaGFubmVsEg4KAmlkGAEgASgJUgJpZBIhCgxjb21tdW5pdHlfaWQYAiABKAlSC2NvbW11bm'
    'l0eUlkEhIKBG5hbWUYAyABKAlSBG5hbWUSIAoLZGVzY3JpcHRpb24YBCABKAlSC2Rlc2NyaXB0'
    'aW9uEhQKBWVtb2ppGAUgASgJUgVlbW9qaRIaCghwb3NpdGlvbhgGIAEoBVIIcG9zaXRpb24SPA'
    'oHcG9zdGluZxgHIAEoDjIiLnRva3VseS5jb21tdW5pdHkudjEuUG9zdGluZ1BvbGljeVIHcG9z'
    'dGluZxIcCglhbm9ueW1vdXMYCCABKAhSCWFub255bW91cxIqChFzbG93X21vZGVfc2Vjb25kcx'
    'gJIAEoBVIPc2xvd01vZGVTZWNvbmRzEiEKDHRocmVhZF9jb3VudBgKIAEoBVILdGhyZWFkQ291'
    'bnQSRAoQbGFzdF9hY3Rpdml0eV9hdBgLIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbX'
    'BSDmxhc3RBY3Rpdml0eUF0Eh0KCmhhc191bnJlYWQYDCABKAhSCWhhc1VucmVhZBIZCghjYW5f'
    'cG9zdBgNIAEoCFIHY2FuUG9zdA==');

@$core.Deprecated('Use pseudonymDescriptor instead')
const Pseudonym$json = {
  '1': 'Pseudonym',
  '2': [
    {
      '1': 'name',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LocalizedText',
      '10': 'name'
    },
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
    {'1': 'color', '3': 3, '4': 1, '5': 9, '10': 'color'},
    {'1': 'tag', '3': 4, '4': 1, '5': 9, '10': 'tag'},
  ],
};

/// Descriptor for `Pseudonym`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pseudonymDescriptor = $convert.base64Decode(
    'CglQc2V1ZG9ueW0SMwoEbmFtZRgBIAEoCzIfLnRva3VseS5jb21tb24udjEuTG9jYWxpemVkVG'
    'V4dFIEbmFtZRIUCgVlbW9qaRgCIAEoCVIFZW1vamkSFAoFY29sb3IYAyABKAlSBWNvbG9yEhAK'
    'A3RhZxgEIAEoCVIDdGFn');

@$core.Deprecated('Use mentionDescriptor instead')
const Mention$json = {
  '1': 'Mention',
  '2': [
    {'1': 'handle', '3': 1, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `Mention`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mentionDescriptor = $convert.base64Decode(
    'CgdNZW50aW9uEhYKBmhhbmRsZRgBIAEoCVIGaGFuZGxlEhcKB3VzZXJfaWQYAiABKAlSBnVzZX'
    'JJZA==');

@$core.Deprecated('Use pollOptionDescriptor instead')
const PollOption$json = {
  '1': 'PollOption',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'vote_count', '3': 3, '4': 1, '5': 5, '10': 'voteCount'},
  ],
};

/// Descriptor for `PollOption`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollOptionDescriptor = $convert.base64Decode(
    'CgpQb2xsT3B0aW9uEg4KAmlkGAEgASgJUgJpZBISCgR0ZXh0GAIgASgJUgR0ZXh0Eh0KCnZvdG'
    'VfY291bnQYAyABKAVSCXZvdGVDb3VudA==');

@$core.Deprecated('Use pollDescriptor instead')
const Poll$json = {
  '1': 'Poll',
  '2': [
    {
      '1': 'options',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.PollOption',
      '10': 'options'
    },
    {'1': 'multiple_choice', '3': 2, '4': 1, '5': 8, '10': 'multipleChoice'},
    {
      '1': 'closes_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'closesAt'
    },
    {'1': 'closed', '3': 4, '4': 1, '5': 8, '10': 'closed'},
    {'1': 'voter_count', '3': 5, '4': 1, '5': 5, '10': 'voterCount'},
    {'1': 'results_visible', '3': 6, '4': 1, '5': 8, '10': 'resultsVisible'},
    {'1': 'my_option_ids', '3': 7, '4': 3, '5': 9, '10': 'myOptionIds'},
  ],
};

/// Descriptor for `Poll`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollDescriptor = $convert.base64Decode(
    'CgRQb2xsEjkKB29wdGlvbnMYASADKAsyHy50b2t1bHkuY29tbXVuaXR5LnYxLlBvbGxPcHRpb2'
    '5SB29wdGlvbnMSJwoPbXVsdGlwbGVfY2hvaWNlGAIgASgIUg5tdWx0aXBsZUNob2ljZRI3Cglj'
    'bG9zZXNfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUghjbG9zZXNBdBIWCg'
    'ZjbG9zZWQYBCABKAhSBmNsb3NlZBIfCgt2b3Rlcl9jb3VudBgFIAEoBVIKdm90ZXJDb3VudBIn'
    'Cg9yZXN1bHRzX3Zpc2libGUYBiABKAhSDnJlc3VsdHNWaXNpYmxlEiIKDW15X29wdGlvbl9pZH'
    'MYByADKAlSC215T3B0aW9uSWRz');

@$core.Deprecated('Use pollInputDescriptor instead')
const PollInput$json = {
  '1': 'PollInput',
  '2': [
    {'1': 'options', '3': 1, '4': 3, '5': 9, '10': 'options'},
    {'1': 'multiple_choice', '3': 2, '4': 1, '5': 8, '10': 'multipleChoice'},
    {
      '1': 'closes_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'closesAt'
    },
  ],
};

/// Descriptor for `PollInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollInputDescriptor = $convert.base64Decode(
    'CglQb2xsSW5wdXQSGAoHb3B0aW9ucxgBIAMoCVIHb3B0aW9ucxInCg9tdWx0aXBsZV9jaG9pY2'
    'UYAiABKAhSDm11bHRpcGxlQ2hvaWNlEjcKCWNsb3Nlc19hdBgDIAEoCzIaLmdvb2dsZS5wcm90'
    'b2J1Zi5UaW1lc3RhbXBSCGNsb3Nlc0F0');

@$core.Deprecated('Use threadDescriptor instead')
const Thread$json = {
  '1': 'Thread',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'short_id', '3': 2, '4': 1, '5': 9, '10': 'shortId'},
    {'1': 'community_id', '3': 3, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'channel_id', '3': 4, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'author',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {
      '1': 'pseudonym',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Pseudonym',
      '10': 'pseudonym'
    },
    {'1': 'title', '3': 7, '4': 1, '5': 9, '10': 'title'},
    {'1': 'body', '3': 8, '4': 1, '5': 9, '10': 'body'},
    {
      '1': 'mentions',
      '3': 9,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Mention',
      '10': 'mentions'
    },
    {
      '1': 'images',
      '3': 10,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'images'
    },
    {
      '1': 'stamp',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {
      '1': 'poll',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Poll',
      '10': 'poll'
    },
    {'1': 'tags', '3': 13, '4': 3, '5': 9, '10': 'tags'},
    {'1': 'pinned', '3': 14, '4': 1, '5': 8, '10': 'pinned'},
    {'1': 'locked', '3': 15, '4': 1, '5': 8, '10': 'locked'},
    {'1': 'announcement', '3': 16, '4': 1, '5': 8, '10': 'announcement'},
    {
      '1': 'state',
      '3': 17,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.PostState',
      '10': 'state'
    },
    {
      '1': 'hidden_reason',
      '3': 18,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.HiddenReason',
      '10': 'hiddenReason'
    },
    {'1': 'reply_count', '3': 19, '4': 1, '5': 5, '10': 'replyCount'},
    {'1': 'like_count', '3': 20, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'comment_count', '3': 21, '4': 1, '5': 5, '10': 'commentCount'},
    {
      '1': 'created_at',
      '3': 22,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'edited_at',
      '3': 23,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'editedAt'
    },
    {
      '1': 'last_activity_at',
      '3': 24,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastActivityAt'
    },
    {'1': 'path', '3': 25, '4': 1, '5': 9, '10': 'path'},
    {
      '1': 'viewer',
      '3': 26,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ThreadViewer',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `Thread`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List threadDescriptor = $convert.base64Decode(
    'CgZUaHJlYWQSDgoCaWQYASABKAlSAmlkEhkKCHNob3J0X2lkGAIgASgJUgdzaG9ydElkEiEKDG'
    'NvbW11bml0eV9pZBgDIAEoCVILY29tbXVuaXR5SWQSHQoKY2hhbm5lbF9pZBgEIAEoCVIJY2hh'
    'bm5lbElkEjUKBmF1dGhvchgFIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBm'
    'F1dGhvchI8Cglwc2V1ZG9ueW0YBiABKAsyHi50b2t1bHkuY29tbXVuaXR5LnYxLlBzZXVkb255'
    'bVIJcHNldWRvbnltEhQKBXRpdGxlGAcgASgJUgV0aXRsZRISCgRib2R5GAggASgJUgRib2R5Ej'
    'gKCG1lbnRpb25zGAkgAygLMhwudG9rdWx5LmNvbW11bml0eS52MS5NZW50aW9uUghtZW50aW9u'
    'cxIvCgZpbWFnZXMYCiADKAsyFy50b2t1bHkuY29tbW9uLnYxLkltYWdlUgZpbWFnZXMSMAoFc3'
    'RhbXAYCyABKAsyGi50b2t1bHkuY29tbW9uLnYxLlN0YW1wUmVmUgVzdGFtcBItCgRwb2xsGAwg'
    'ASgLMhkudG9rdWx5LmNvbW11bml0eS52MS5Qb2xsUgRwb2xsEhIKBHRhZ3MYDSADKAlSBHRhZ3'
    'MSFgoGcGlubmVkGA4gASgIUgZwaW5uZWQSFgoGbG9ja2VkGA8gASgIUgZsb2NrZWQSIgoMYW5u'
    'b3VuY2VtZW50GBAgASgIUgxhbm5vdW5jZW1lbnQSNAoFc3RhdGUYESABKA4yHi50b2t1bHkuY2'
    '9tbXVuaXR5LnYxLlBvc3RTdGF0ZVIFc3RhdGUSRgoNaGlkZGVuX3JlYXNvbhgSIAEoDjIhLnRv'
    'a3VseS5jb21tdW5pdHkudjEuSGlkZGVuUmVhc29uUgxoaWRkZW5SZWFzb24SHwoLcmVwbHlfY2'
    '91bnQYEyABKAVSCnJlcGx5Q291bnQSHQoKbGlrZV9jb3VudBgUIAEoA1IJbGlrZUNvdW50EiMK'
    'DWNvbW1lbnRfY291bnQYFSABKAVSDGNvbW1lbnRDb3VudBI5CgpjcmVhdGVkX2F0GBYgASgLMh'
    'ouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjcKCWVkaXRlZF9hdBgXIAEo'
    'CzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCGVkaXRlZEF0EkQKEGxhc3RfYWN0aXZpdH'
    'lfYXQYGCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUg5sYXN0QWN0aXZpdHlBdBIS'
    'CgRwYXRoGBkgASgJUgRwYXRoEjkKBnZpZXdlchgaIAEoCzIhLnRva3VseS5jb21tdW5pdHkudj'
    'EuVGhyZWFkVmlld2VyUgZ2aWV3ZXI=');

@$core.Deprecated('Use threadViewerDescriptor instead')
const ThreadViewer$json = {
  '1': 'ThreadViewer',
  '2': [
    {'1': 'mine', '3': 1, '4': 1, '5': 8, '10': 'mine'},
    {'1': 'following', '3': 2, '4': 1, '5': 8, '10': 'following'},
    {'1': 'unread', '3': 3, '4': 1, '5': 8, '10': 'unread'},
    {
      '1': 'unread_reply_count',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'unreadReplyCount'
    },
    {'1': 'can_edit', '3': 5, '4': 1, '5': 8, '10': 'canEdit'},
    {'1': 'can_delete', '3': 6, '4': 1, '5': 8, '10': 'canDelete'},
    {'1': 'can_moderate', '3': 7, '4': 1, '5': 8, '10': 'canModerate'},
    {'1': 'can_reply', '3': 8, '4': 1, '5': 8, '10': 'canReply'},
  ],
};

/// Descriptor for `ThreadViewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List threadViewerDescriptor = $convert.base64Decode(
    'CgxUaHJlYWRWaWV3ZXISEgoEbWluZRgBIAEoCFIEbWluZRIcCglmb2xsb3dpbmcYAiABKAhSCW'
    'ZvbGxvd2luZxIWCgZ1bnJlYWQYAyABKAhSBnVucmVhZBIsChJ1bnJlYWRfcmVwbHlfY291bnQY'
    'BCABKAVSEHVucmVhZFJlcGx5Q291bnQSGQoIY2FuX2VkaXQYBSABKAhSB2NhbkVkaXQSHQoKY2'
    'FuX2RlbGV0ZRgGIAEoCFIJY2FuRGVsZXRlEiEKDGNhbl9tb2RlcmF0ZRgHIAEoCFILY2FuTW9k'
    'ZXJhdGUSGwoJY2FuX3JlcGx5GAggASgIUghjYW5SZXBseQ==');

@$core.Deprecated('Use quotedReplyDescriptor instead')
const QuotedReply$json = {
  '1': 'QuotedReply',
  '2': [
    {'1': 'reply_id', '3': 1, '4': 1, '5': 9, '10': 'replyId'},
    {
      '1': 'author',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {
      '1': 'pseudonym',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Pseudonym',
      '10': 'pseudonym'
    },
    {'1': 'excerpt', '3': 4, '4': 1, '5': 9, '10': 'excerpt'},
    {'1': 'unavailable', '3': 5, '4': 1, '5': 8, '10': 'unavailable'},
  ],
};

/// Descriptor for `QuotedReply`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List quotedReplyDescriptor = $convert.base64Decode(
    'CgtRdW90ZWRSZXBseRIZCghyZXBseV9pZBgBIAEoCVIHcmVwbHlJZBI1CgZhdXRob3IYAiABKA'
    'syHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgZhdXRob3ISPAoJcHNldWRvbnltGAMg'
    'ASgLMh4udG9rdWx5LmNvbW11bml0eS52MS5Qc2V1ZG9ueW1SCXBzZXVkb255bRIYCgdleGNlcn'
    'B0GAQgASgJUgdleGNlcnB0EiAKC3VuYXZhaWxhYmxlGAUgASgIUgt1bmF2YWlsYWJsZQ==');

@$core.Deprecated('Use replyDescriptor instead')
const Reply$json = {
  '1': 'Reply',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'thread_id', '3': 2, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'community_id', '3': 3, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'author',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {
      '1': 'pseudonym',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Pseudonym',
      '10': 'pseudonym'
    },
    {'1': 'body', '3': 6, '4': 1, '5': 9, '10': 'body'},
    {
      '1': 'mentions',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Mention',
      '10': 'mentions'
    },
    {
      '1': 'images',
      '3': 8,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'images'
    },
    {
      '1': 'stamp',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {
      '1': 'reply_to',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.QuotedReply',
      '10': 'replyTo'
    },
    {
      '1': 'state',
      '3': 11,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.PostState',
      '10': 'state'
    },
    {
      '1': 'hidden_reason',
      '3': 12,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.HiddenReason',
      '10': 'hiddenReason'
    },
    {'1': 'like_count', '3': 13, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'comment_count', '3': 14, '4': 1, '5': 5, '10': 'commentCount'},
    {'1': 'number', '3': 15, '4': 1, '5': 5, '10': 'number'},
    {'1': 'by_thread_author', '3': 16, '4': 1, '5': 8, '10': 'byThreadAuthor'},
    {
      '1': 'created_at',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'edited_at',
      '3': 18,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'editedAt'
    },
    {
      '1': 'viewer',
      '3': 19,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ReplyViewer',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `Reply`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replyDescriptor = $convert.base64Decode(
    'CgVSZXBseRIOCgJpZBgBIAEoCVICaWQSGwoJdGhyZWFkX2lkGAIgASgJUgh0aHJlYWRJZBIhCg'
    'xjb21tdW5pdHlfaWQYAyABKAlSC2NvbW11bml0eUlkEjUKBmF1dGhvchgEIAEoCzIdLnRva3Vs'
    'eS5jb21tb24udjEuVXNlclN1bW1hcnlSBmF1dGhvchI8Cglwc2V1ZG9ueW0YBSABKAsyHi50b2'
    't1bHkuY29tbXVuaXR5LnYxLlBzZXVkb255bVIJcHNldWRvbnltEhIKBGJvZHkYBiABKAlSBGJv'
    'ZHkSOAoIbWVudGlvbnMYByADKAsyHC50b2t1bHkuY29tbXVuaXR5LnYxLk1lbnRpb25SCG1lbn'
    'Rpb25zEi8KBmltYWdlcxgIIAMoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBmltYWdlcxIw'
    'CgVzdGFtcBgJIAEoCzIaLnRva3VseS5jb21tb24udjEuU3RhbXBSZWZSBXN0YW1wEjsKCHJlcG'
    'x5X3RvGAogASgLMiAudG9rdWx5LmNvbW11bml0eS52MS5RdW90ZWRSZXBseVIHcmVwbHlUbxI0'
    'CgVzdGF0ZRgLIAEoDjIeLnRva3VseS5jb21tdW5pdHkudjEuUG9zdFN0YXRlUgVzdGF0ZRJGCg'
    '1oaWRkZW5fcmVhc29uGAwgASgOMiEudG9rdWx5LmNvbW11bml0eS52MS5IaWRkZW5SZWFzb25S'
    'DGhpZGRlblJlYXNvbhIdCgpsaWtlX2NvdW50GA0gASgDUglsaWtlQ291bnQSIwoNY29tbWVudF'
    '9jb3VudBgOIAEoBVIMY29tbWVudENvdW50EhYKBm51bWJlchgPIAEoBVIGbnVtYmVyEigKEGJ5'
    'X3RocmVhZF9hdXRob3IYECABKAhSDmJ5VGhyZWFkQXV0aG9yEjkKCmNyZWF0ZWRfYXQYESABKA'
    'syGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSNwoJZWRpdGVkX2F0GBIg'
    'ASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIZWRpdGVkQXQSOAoGdmlld2VyGBMgAS'
    'gLMiAudG9rdWx5LmNvbW11bml0eS52MS5SZXBseVZpZXdlclIGdmlld2Vy');

@$core.Deprecated('Use replyViewerDescriptor instead')
const ReplyViewer$json = {
  '1': 'ReplyViewer',
  '2': [
    {'1': 'mine', '3': 1, '4': 1, '5': 8, '10': 'mine'},
    {'1': 'can_edit', '3': 2, '4': 1, '5': 8, '10': 'canEdit'},
    {'1': 'can_delete', '3': 3, '4': 1, '5': 8, '10': 'canDelete'},
  ],
};

/// Descriptor for `ReplyViewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replyViewerDescriptor = $convert.base64Decode(
    'CgtSZXBseVZpZXdlchISCgRtaW5lGAEgASgIUgRtaW5lEhkKCGNhbl9lZGl0GAIgASgIUgdjYW'
    '5FZGl0Eh0KCmNhbl9kZWxldGUYAyABKAhSCWNhbkRlbGV0ZQ==');

@$core.Deprecated('Use createChannelRequestDescriptor instead')
const CreateChannelRequest$json = {
  '1': 'CreateChannelRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'posting',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.PostingPolicy',
      '10': 'posting'
    },
    {'1': 'anonymous', '3': 6, '4': 1, '5': 8, '10': 'anonymous'},
  ],
};

/// Descriptor for `CreateChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createChannelRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVDaGFubmVsUmVxdWVzdBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eU'
    'lkEhIKBG5hbWUYAiABKAlSBG5hbWUSIAoLZGVzY3JpcHRpb24YAyABKAlSC2Rlc2NyaXB0aW9u'
    'EhQKBWVtb2ppGAQgASgJUgVlbW9qaRI8Cgdwb3N0aW5nGAUgASgOMiIudG9rdWx5LmNvbW11bm'
    'l0eS52MS5Qb3N0aW5nUG9saWN5Ugdwb3N0aW5nEhwKCWFub255bW91cxgGIAEoCFIJYW5vbnlt'
    'b3Vz');

@$core.Deprecated('Use createChannelResponseDescriptor instead')
const CreateChannelResponse$json = {
  '1': 'CreateChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `CreateChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createChannelResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVDaGFubmVsUmVzcG9uc2USNgoHY2hhbm5lbBgBIAEoCzIcLnRva3VseS5jb21tdW'
    '5pdHkudjEuQ2hhbm5lbFIHY2hhbm5lbA==');

@$core.Deprecated('Use updateChannelRequestDescriptor instead')
const UpdateChannelRequest$json = {
  '1': 'UpdateChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'name', '17': true},
    {
      '1': 'description',
      '3': 3,
      '4': 1,
      '5': 9,
      '9': 1,
      '10': 'description',
      '17': true
    },
    {'1': 'emoji', '3': 4, '4': 1, '5': 9, '9': 2, '10': 'emoji', '17': true},
    {
      '1': 'posting',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.PostingPolicy',
      '9': 3,
      '10': 'posting',
      '17': true
    },
    {
      '1': 'anonymous',
      '3': 6,
      '4': 1,
      '5': 8,
      '9': 4,
      '10': 'anonymous',
      '17': true
    },
  ],
  '8': [
    {'1': '_name'},
    {'1': '_description'},
    {'1': '_emoji'},
    {'1': '_posting'},
    {'1': '_anonymous'},
  ],
};

/// Descriptor for `UpdateChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChannelRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVDaGFubmVsUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQSFw'
    'oEbmFtZRgCIAEoCUgAUgRuYW1liAEBEiUKC2Rlc2NyaXB0aW9uGAMgASgJSAFSC2Rlc2NyaXB0'
    'aW9uiAEBEhkKBWVtb2ppGAQgASgJSAJSBWVtb2ppiAEBEkEKB3Bvc3RpbmcYBSABKA4yIi50b2'
    't1bHkuY29tbXVuaXR5LnYxLlBvc3RpbmdQb2xpY3lIA1IHcG9zdGluZ4gBARIhCglhbm9ueW1v'
    'dXMYBiABKAhIBFIJYW5vbnltb3VziAEBQgcKBV9uYW1lQg4KDF9kZXNjcmlwdGlvbkIICgZfZW'
    '1vamlCCgoIX3Bvc3RpbmdCDAoKX2Fub255bW91cw==');

@$core.Deprecated('Use updateChannelResponseDescriptor instead')
const UpdateChannelResponse$json = {
  '1': 'UpdateChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `UpdateChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChannelResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVDaGFubmVsUmVzcG9uc2USNgoHY2hhbm5lbBgBIAEoCzIcLnRva3VseS5jb21tdW'
    '5pdHkudjEuQ2hhbm5lbFIHY2hhbm5lbA==');

@$core.Deprecated('Use deleteChannelRequestDescriptor instead')
const DeleteChannelRequest$json = {
  '1': 'DeleteChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `DeleteChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteChannelRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVDaGFubmVsUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQ=');

@$core.Deprecated('Use deleteChannelResponseDescriptor instead')
const DeleteChannelResponse$json = {
  '1': 'DeleteChannelResponse',
};

/// Descriptor for `DeleteChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteChannelResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVDaGFubmVsUmVzcG9uc2U=');

@$core.Deprecated('Use reorderChannelsRequestDescriptor instead')
const ReorderChannelsRequest$json = {
  '1': 'ReorderChannelsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'channel_ids', '3': 2, '4': 3, '5': 9, '10': 'channelIds'},
  ],
};

/// Descriptor for `ReorderChannelsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderChannelsRequestDescriptor =
    $convert.base64Decode(
        'ChZSZW9yZGVyQ2hhbm5lbHNSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaX'
        'R5SWQSHwoLY2hhbm5lbF9pZHMYAiADKAlSCmNoYW5uZWxJZHM=');

@$core.Deprecated('Use reorderChannelsResponseDescriptor instead')
const ReorderChannelsResponse$json = {
  '1': 'ReorderChannelsResponse',
  '2': [
    {
      '1': 'channels',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Channel',
      '10': 'channels'
    },
  ],
};

/// Descriptor for `ReorderChannelsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderChannelsResponseDescriptor =
    $convert.base64Decode(
        'ChdSZW9yZGVyQ2hhbm5lbHNSZXNwb25zZRI4CghjaGFubmVscxgBIAMoCzIcLnRva3VseS5jb2'
        '1tdW5pdHkudjEuQ2hhbm5lbFIIY2hhbm5lbHM=');

@$core.Deprecated('Use listChannelsRequestDescriptor instead')
const ListChannelsRequest$json = {
  '1': 'ListChannelsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
  ],
};

/// Descriptor for `ListChannelsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelsRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0Q2hhbm5lbHNSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SW'
    'Q=');

@$core.Deprecated('Use listChannelsResponseDescriptor instead')
const ListChannelsResponse$json = {
  '1': 'ListChannelsResponse',
  '2': [
    {
      '1': 'channels',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Channel',
      '10': 'channels'
    },
  ],
};

/// Descriptor for `ListChannelsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0Q2hhbm5lbHNSZXNwb25zZRI4CghjaGFubmVscxgBIAMoCzIcLnRva3VseS5jb21tdW'
    '5pdHkudjEuQ2hhbm5lbFIIY2hhbm5lbHM=');

@$core.Deprecated('Use createThreadRequestDescriptor instead')
const CreateThreadRequest$json = {
  '1': 'CreateThreadRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'body', '3': 3, '4': 1, '5': 9, '10': 'body'},
    {'1': 'asset_ids', '3': 4, '4': 3, '5': 9, '10': 'assetIds'},
    {'1': 'stamp_id', '3': 5, '4': 1, '5': 9, '10': 'stampId'},
    {
      '1': 'poll',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.PollInput',
      '10': 'poll'
    },
    {'1': 'tags', '3': 7, '4': 3, '5': 9, '10': 'tags'},
  ],
};

/// Descriptor for `CreateThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createThreadRequestDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVUaHJlYWRSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZBIUCg'
    'V0aXRsZRgCIAEoCVIFdGl0bGUSEgoEYm9keRgDIAEoCVIEYm9keRIbCglhc3NldF9pZHMYBCAD'
    'KAlSCGFzc2V0SWRzEhkKCHN0YW1wX2lkGAUgASgJUgdzdGFtcElkEjIKBHBvbGwYBiABKAsyHi'
    '50b2t1bHkuY29tbXVuaXR5LnYxLlBvbGxJbnB1dFIEcG9sbBISCgR0YWdzGAcgAygJUgR0YWdz');

@$core.Deprecated('Use createThreadResponseDescriptor instead')
const CreateThreadResponse$json = {
  '1': 'CreateThreadResponse',
  '2': [
    {
      '1': 'thread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'thread'
    },
  ],
};

/// Descriptor for `CreateThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createThreadResponseDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVUaHJlYWRSZXNwb25zZRIzCgZ0aHJlYWQYASABKAsyGy50b2t1bHkuY29tbXVuaX'
    'R5LnYxLlRocmVhZFIGdGhyZWFk');

@$core.Deprecated('Use getThreadRequestDescriptor instead')
const GetThreadRequest$json = {
  '1': 'GetThreadRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
  ],
};

/// Descriptor for `GetThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getThreadRequestDescriptor = $convert.base64Decode(
    'ChBHZXRUaHJlYWRSZXF1ZXN0EhsKCXRocmVhZF9pZBgBIAEoCVIIdGhyZWFkSWQ=');

@$core.Deprecated('Use getThreadResponseDescriptor instead')
const GetThreadResponse$json = {
  '1': 'GetThreadResponse',
  '2': [
    {
      '1': 'thread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'thread'
    },
  ],
};

/// Descriptor for `GetThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getThreadResponseDescriptor = $convert.base64Decode(
    'ChFHZXRUaHJlYWRSZXNwb25zZRIzCgZ0aHJlYWQYASABKAsyGy50b2t1bHkuY29tbXVuaXR5Ln'
    'YxLlRocmVhZFIGdGhyZWFk');

@$core.Deprecated('Use updateThreadRequestDescriptor instead')
const UpdateThreadRequest$json = {
  '1': 'UpdateThreadRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'title', '17': true},
    {'1': 'body', '3': 3, '4': 1, '5': 9, '9': 1, '10': 'body', '17': true},
    {
      '1': 'tags',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.StringList',
      '10': 'tags'
    },
  ],
  '8': [
    {'1': '_title'},
    {'1': '_body'},
  ],
};

/// Descriptor for `UpdateThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateThreadRequestDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVUaHJlYWRSZXF1ZXN0EhsKCXRocmVhZF9pZBgBIAEoCVIIdGhyZWFkSWQSGQoFdG'
    'l0bGUYAiABKAlIAFIFdGl0bGWIAQESFwoEYm9keRgDIAEoCUgBUgRib2R5iAEBEjMKBHRhZ3MY'
    'BCABKAsyHy50b2t1bHkuY29tbXVuaXR5LnYxLlN0cmluZ0xpc3RSBHRhZ3NCCAoGX3RpdGxlQg'
    'cKBV9ib2R5');

@$core.Deprecated('Use updateThreadResponseDescriptor instead')
const UpdateThreadResponse$json = {
  '1': 'UpdateThreadResponse',
  '2': [
    {
      '1': 'thread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'thread'
    },
  ],
};

/// Descriptor for `UpdateThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateThreadResponseDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVUaHJlYWRSZXNwb25zZRIzCgZ0aHJlYWQYASABKAsyGy50b2t1bHkuY29tbXVuaX'
    'R5LnYxLlRocmVhZFIGdGhyZWFk');

@$core.Deprecated('Use deleteThreadRequestDescriptor instead')
const DeleteThreadRequest$json = {
  '1': 'DeleteThreadRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `DeleteThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteThreadRequestDescriptor = $convert.base64Decode(
    'ChNEZWxldGVUaHJlYWRSZXF1ZXN0EhsKCXRocmVhZF9pZBgBIAEoCVIIdGhyZWFkSWQSFgoGcm'
    'Vhc29uGAIgASgJUgZyZWFzb24=');

@$core.Deprecated('Use deleteThreadResponseDescriptor instead')
const DeleteThreadResponse$json = {
  '1': 'DeleteThreadResponse',
};

/// Descriptor for `DeleteThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteThreadResponseDescriptor =
    $convert.base64Decode('ChREZWxldGVUaHJlYWRSZXNwb25zZQ==');

@$core.Deprecated('Use listThreadsRequestDescriptor instead')
const ListThreadsRequest$json = {
  '1': 'ListThreadsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'channel_id', '3': 2, '4': 1, '5': 9, '10': 'channelId'},
    {
      '1': 'sort',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.ThreadSort',
      '10': 'sort'
    },
    {
      '1': 'window',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.TopWindow',
      '10': 'window'
    },
    {'1': 'tag', '3': 5, '4': 1, '5': 9, '10': 'tag'},
    {
      '1': 'page',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListThreadsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listThreadsRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0VGhyZWFkc1JlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZB'
    'IdCgpjaGFubmVsX2lkGAIgASgJUgljaGFubmVsSWQSMwoEc29ydBgDIAEoDjIfLnRva3VseS5j'
    'b21tdW5pdHkudjEuVGhyZWFkU29ydFIEc29ydBI2CgZ3aW5kb3cYBCABKA4yHi50b2t1bHkuY2'
    '9tbXVuaXR5LnYxLlRvcFdpbmRvd1IGd2luZG93EhAKA3RhZxgFIAEoCVIDdGFnEjEKBHBhZ2UY'
    'BiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listThreadsResponseDescriptor instead')
const ListThreadsResponse$json = {
  '1': 'ListThreadsResponse',
  '2': [
    {
      '1': 'pinned',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'pinned'
    },
    {
      '1': 'threads',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'threads'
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

/// Descriptor for `ListThreadsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listThreadsResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0VGhyZWFkc1Jlc3BvbnNlEjMKBnBpbm5lZBgBIAMoCzIbLnRva3VseS5jb21tdW5pdH'
    'kudjEuVGhyZWFkUgZwaW5uZWQSNQoHdGhyZWFkcxgCIAMoCzIbLnRva3VseS5jb21tdW5pdHku'
    'djEuVGhyZWFkUgd0aHJlYWRzEi4KBHBhZ2UYAyABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2'
    'VJbmZvUgRwYWdl');

@$core.Deprecated('Use listAnnouncementsRequestDescriptor instead')
const ListAnnouncementsRequest$json = {
  '1': 'ListAnnouncementsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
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

/// Descriptor for `ListAnnouncementsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAnnouncementsRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0QW5ub3VuY2VtZW50c1JlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW'
    '5pdHlJZBIxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFn'
    'ZQ==');

@$core.Deprecated('Use listAnnouncementsResponseDescriptor instead')
const ListAnnouncementsResponse$json = {
  '1': 'ListAnnouncementsResponse',
  '2': [
    {
      '1': 'threads',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'threads'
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
    'ChlMaXN0QW5ub3VuY2VtZW50c1Jlc3BvbnNlEjUKB3RocmVhZHMYASADKAsyGy50b2t1bHkuY2'
    '9tbXVuaXR5LnYxLlRocmVhZFIHdGhyZWFkcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listFollowedThreadsRequestDescriptor instead')
const ListFollowedThreadsRequest$json = {
  '1': 'ListFollowedThreadsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'unread_only', '3': 2, '4': 1, '5': 8, '10': 'unreadOnly'},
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

/// Descriptor for `ListFollowedThreadsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowedThreadsRequestDescriptor =
    $convert.base64Decode(
        'ChpMaXN0Rm9sbG93ZWRUaHJlYWRzUmVxdWVzdBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW'
        '11bml0eUlkEh8KC3VucmVhZF9vbmx5GAIgASgIUgp1bnJlYWRPbmx5EjEKBHBhZ2UYAyABKAsy'
        'HS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listFollowedThreadsResponseDescriptor instead')
const ListFollowedThreadsResponse$json = {
  '1': 'ListFollowedThreadsResponse',
  '2': [
    {
      '1': 'threads',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'threads'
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

/// Descriptor for `ListFollowedThreadsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowedThreadsResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0Rm9sbG93ZWRUaHJlYWRzUmVzcG9uc2USNQoHdGhyZWFkcxgBIAMoCzIbLnRva3VseS'
        '5jb21tdW5pdHkudjEuVGhyZWFkUgd0aHJlYWRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29t'
        'bW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use pinThreadRequestDescriptor instead')
const PinThreadRequest$json = {
  '1': 'PinThreadRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'pinned', '3': 2, '4': 1, '5': 8, '10': 'pinned'},
  ],
};

/// Descriptor for `PinThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinThreadRequestDescriptor = $convert.base64Decode(
    'ChBQaW5UaHJlYWRSZXF1ZXN0EhsKCXRocmVhZF9pZBgBIAEoCVIIdGhyZWFkSWQSFgoGcGlubm'
    'VkGAIgASgIUgZwaW5uZWQ=');

@$core.Deprecated('Use pinThreadResponseDescriptor instead')
const PinThreadResponse$json = {
  '1': 'PinThreadResponse',
  '2': [
    {
      '1': 'thread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'thread'
    },
  ],
};

/// Descriptor for `PinThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinThreadResponseDescriptor = $convert.base64Decode(
    'ChFQaW5UaHJlYWRSZXNwb25zZRIzCgZ0aHJlYWQYASABKAsyGy50b2t1bHkuY29tbXVuaXR5Ln'
    'YxLlRocmVhZFIGdGhyZWFk');

@$core.Deprecated('Use lockThreadRequestDescriptor instead')
const LockThreadRequest$json = {
  '1': 'LockThreadRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'locked', '3': 2, '4': 1, '5': 8, '10': 'locked'},
  ],
};

/// Descriptor for `LockThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List lockThreadRequestDescriptor = $convert.base64Decode(
    'ChFMb2NrVGhyZWFkUmVxdWVzdBIbCgl0aHJlYWRfaWQYASABKAlSCHRocmVhZElkEhYKBmxvY2'
    'tlZBgCIAEoCFIGbG9ja2Vk');

@$core.Deprecated('Use lockThreadResponseDescriptor instead')
const LockThreadResponse$json = {
  '1': 'LockThreadResponse',
  '2': [
    {
      '1': 'thread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'thread'
    },
  ],
};

/// Descriptor for `LockThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List lockThreadResponseDescriptor = $convert.base64Decode(
    'ChJMb2NrVGhyZWFkUmVzcG9uc2USMwoGdGhyZWFkGAEgASgLMhsudG9rdWx5LmNvbW11bml0eS'
    '52MS5UaHJlYWRSBnRocmVhZA==');

@$core.Deprecated('Use setAnnouncementRequestDescriptor instead')
const SetAnnouncementRequest$json = {
  '1': 'SetAnnouncementRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'announcement', '3': 2, '4': 1, '5': 8, '10': 'announcement'},
  ],
};

/// Descriptor for `SetAnnouncementRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setAnnouncementRequestDescriptor =
    $convert.base64Decode(
        'ChZTZXRBbm5vdW5jZW1lbnRSZXF1ZXN0EhsKCXRocmVhZF9pZBgBIAEoCVIIdGhyZWFkSWQSIg'
        'oMYW5ub3VuY2VtZW50GAIgASgIUgxhbm5vdW5jZW1lbnQ=');

@$core.Deprecated('Use setAnnouncementResponseDescriptor instead')
const SetAnnouncementResponse$json = {
  '1': 'SetAnnouncementResponse',
  '2': [
    {
      '1': 'thread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'thread'
    },
  ],
};

/// Descriptor for `SetAnnouncementResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setAnnouncementResponseDescriptor =
    $convert.base64Decode(
        'ChdTZXRBbm5vdW5jZW1lbnRSZXNwb25zZRIzCgZ0aHJlYWQYASABKAsyGy50b2t1bHkuY29tbX'
        'VuaXR5LnYxLlRocmVhZFIGdGhyZWFk');

@$core.Deprecated('Use setThreadFollowRequestDescriptor instead')
const SetThreadFollowRequest$json = {
  '1': 'SetThreadFollowRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'following', '3': 2, '4': 1, '5': 8, '10': 'following'},
  ],
};

/// Descriptor for `SetThreadFollowRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setThreadFollowRequestDescriptor =
    $convert.base64Decode(
        'ChZTZXRUaHJlYWRGb2xsb3dSZXF1ZXN0EhsKCXRocmVhZF9pZBgBIAEoCVIIdGhyZWFkSWQSHA'
        'oJZm9sbG93aW5nGAIgASgIUglmb2xsb3dpbmc=');

@$core.Deprecated('Use setThreadFollowResponseDescriptor instead')
const SetThreadFollowResponse$json = {
  '1': 'SetThreadFollowResponse',
  '2': [
    {'1': 'following', '3': 1, '4': 1, '5': 8, '10': 'following'},
  ],
};

/// Descriptor for `SetThreadFollowResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setThreadFollowResponseDescriptor =
    $convert.base64Decode(
        'ChdTZXRUaHJlYWRGb2xsb3dSZXNwb25zZRIcCglmb2xsb3dpbmcYASABKAhSCWZvbGxvd2luZw'
        '==');

@$core.Deprecated('Use markReadRequestDescriptor instead')
const MarkReadRequest$json = {
  '1': 'MarkReadRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'threadId'},
    {'1': 'channel_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'channelId'},
    {'1': 'community_id', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'communityId'},
  ],
  '8': [
    {'1': 'target'},
  ],
};

/// Descriptor for `MarkReadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markReadRequestDescriptor = $convert.base64Decode(
    'Cg9NYXJrUmVhZFJlcXVlc3QSHQoJdGhyZWFkX2lkGAEgASgJSABSCHRocmVhZElkEh8KCmNoYW'
    '5uZWxfaWQYAiABKAlIAFIJY2hhbm5lbElkEiMKDGNvbW11bml0eV9pZBgDIAEoCUgAUgtjb21t'
    'dW5pdHlJZEIICgZ0YXJnZXQ=');

@$core.Deprecated('Use markReadResponseDescriptor instead')
const MarkReadResponse$json = {
  '1': 'MarkReadResponse',
};

/// Descriptor for `MarkReadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markReadResponseDescriptor =
    $convert.base64Decode('ChBNYXJrUmVhZFJlc3BvbnNl');

@$core.Deprecated('Use votePollRequestDescriptor instead')
const VotePollRequest$json = {
  '1': 'VotePollRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'option_ids', '3': 2, '4': 3, '5': 9, '10': 'optionIds'},
  ],
};

/// Descriptor for `VotePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List votePollRequestDescriptor = $convert.base64Decode(
    'Cg9Wb3RlUG9sbFJlcXVlc3QSGwoJdGhyZWFkX2lkGAEgASgJUgh0aHJlYWRJZBIdCgpvcHRpb2'
    '5faWRzGAIgAygJUglvcHRpb25JZHM=');

@$core.Deprecated('Use votePollResponseDescriptor instead')
const VotePollResponse$json = {
  '1': 'VotePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `VotePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List votePollResponseDescriptor = $convert.base64Decode(
    'ChBWb3RlUG9sbFJlc3BvbnNlEi0KBHBvbGwYASABKAsyGS50b2t1bHkuY29tbXVuaXR5LnYxLl'
    'BvbGxSBHBvbGw=');

@$core.Deprecated('Use closePollRequestDescriptor instead')
const ClosePollRequest$json = {
  '1': 'ClosePollRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
  ],
};

/// Descriptor for `ClosePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List closePollRequestDescriptor = $convert.base64Decode(
    'ChBDbG9zZVBvbGxSZXF1ZXN0EhsKCXRocmVhZF9pZBgBIAEoCVIIdGhyZWFkSWQ=');

@$core.Deprecated('Use closePollResponseDescriptor instead')
const ClosePollResponse$json = {
  '1': 'ClosePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `ClosePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List closePollResponseDescriptor = $convert.base64Decode(
    'ChFDbG9zZVBvbGxSZXNwb25zZRItCgRwb2xsGAEgASgLMhkudG9rdWx5LmNvbW11bml0eS52MS'
    '5Qb2xsUgRwb2xs');

@$core.Deprecated('Use createReplyRequestDescriptor instead')
const CreateReplyRequest$json = {
  '1': 'CreateReplyRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'body', '3': 2, '4': 1, '5': 9, '10': 'body'},
    {'1': 'asset_ids', '3': 3, '4': 3, '5': 9, '10': 'assetIds'},
    {'1': 'stamp_id', '3': 4, '4': 1, '5': 9, '10': 'stampId'},
    {'1': 'reply_to_id', '3': 5, '4': 1, '5': 9, '10': 'replyToId'},
  ],
};

/// Descriptor for `CreateReplyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createReplyRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVSZXBseVJlcXVlc3QSGwoJdGhyZWFkX2lkGAEgASgJUgh0aHJlYWRJZBISCgRib2'
    'R5GAIgASgJUgRib2R5EhsKCWFzc2V0X2lkcxgDIAMoCVIIYXNzZXRJZHMSGQoIc3RhbXBfaWQY'
    'BCABKAlSB3N0YW1wSWQSHgoLcmVwbHlfdG9faWQYBSABKAlSCXJlcGx5VG9JZA==');

@$core.Deprecated('Use createReplyResponseDescriptor instead')
const CreateReplyResponse$json = {
  '1': 'CreateReplyResponse',
  '2': [
    {
      '1': 'reply',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Reply',
      '10': 'reply'
    },
  ],
};

/// Descriptor for `CreateReplyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createReplyResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVSZXBseVJlc3BvbnNlEjAKBXJlcGx5GAEgASgLMhoudG9rdWx5LmNvbW11bml0eS'
    '52MS5SZXBseVIFcmVwbHk=');

@$core.Deprecated('Use getReplyRequestDescriptor instead')
const GetReplyRequest$json = {
  '1': 'GetReplyRequest',
  '2': [
    {'1': 'reply_id', '3': 1, '4': 1, '5': 9, '10': 'replyId'},
  ],
};

/// Descriptor for `GetReplyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getReplyRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRSZXBseVJlcXVlc3QSGQoIcmVwbHlfaWQYASABKAlSB3JlcGx5SWQ=');

@$core.Deprecated('Use getReplyResponseDescriptor instead')
const GetReplyResponse$json = {
  '1': 'GetReplyResponse',
  '2': [
    {
      '1': 'reply',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Reply',
      '10': 'reply'
    },
  ],
};

/// Descriptor for `GetReplyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getReplyResponseDescriptor = $convert.base64Decode(
    'ChBHZXRSZXBseVJlc3BvbnNlEjAKBXJlcGx5GAEgASgLMhoudG9rdWx5LmNvbW11bml0eS52MS'
    '5SZXBseVIFcmVwbHk=');

@$core.Deprecated('Use updateReplyRequestDescriptor instead')
const UpdateReplyRequest$json = {
  '1': 'UpdateReplyRequest',
  '2': [
    {'1': 'reply_id', '3': 1, '4': 1, '5': 9, '10': 'replyId'},
    {'1': 'body', '3': 2, '4': 1, '5': 9, '10': 'body'},
  ],
};

/// Descriptor for `UpdateReplyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateReplyRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVSZXBseVJlcXVlc3QSGQoIcmVwbHlfaWQYASABKAlSB3JlcGx5SWQSEgoEYm9keR'
    'gCIAEoCVIEYm9keQ==');

@$core.Deprecated('Use updateReplyResponseDescriptor instead')
const UpdateReplyResponse$json = {
  '1': 'UpdateReplyResponse',
  '2': [
    {
      '1': 'reply',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Reply',
      '10': 'reply'
    },
  ],
};

/// Descriptor for `UpdateReplyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateReplyResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVSZXBseVJlc3BvbnNlEjAKBXJlcGx5GAEgASgLMhoudG9rdWx5LmNvbW11bml0eS'
    '52MS5SZXBseVIFcmVwbHk=');

@$core.Deprecated('Use deleteReplyRequestDescriptor instead')
const DeleteReplyRequest$json = {
  '1': 'DeleteReplyRequest',
  '2': [
    {'1': 'reply_id', '3': 1, '4': 1, '5': 9, '10': 'replyId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `DeleteReplyRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteReplyRequestDescriptor = $convert.base64Decode(
    'ChJEZWxldGVSZXBseVJlcXVlc3QSGQoIcmVwbHlfaWQYASABKAlSB3JlcGx5SWQSFgoGcmVhc2'
    '9uGAIgASgJUgZyZWFzb24=');

@$core.Deprecated('Use deleteReplyResponseDescriptor instead')
const DeleteReplyResponse$json = {
  '1': 'DeleteReplyResponse',
};

/// Descriptor for `DeleteReplyResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteReplyResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVSZXBseVJlc3BvbnNl');

@$core.Deprecated('Use listRepliesRequestDescriptor instead')
const ListRepliesRequest$json = {
  '1': 'ListRepliesRequest',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'newest_first', '3': 2, '4': 1, '5': 8, '10': 'newestFirst'},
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

/// Descriptor for `ListRepliesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRepliesRequestDescriptor = $convert.base64Decode(
    'ChJMaXN0UmVwbGllc1JlcXVlc3QSGwoJdGhyZWFkX2lkGAEgASgJUgh0aHJlYWRJZBIhCgxuZX'
    'dlc3RfZmlyc3QYAiABKAhSC25ld2VzdEZpcnN0EjEKBHBhZ2UYAyABKAsyHS50b2t1bHkuY29t'
    'bW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listRepliesResponseDescriptor instead')
const ListRepliesResponse$json = {
  '1': 'ListRepliesResponse',
  '2': [
    {
      '1': 'replies',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Reply',
      '10': 'replies'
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

/// Descriptor for `ListRepliesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listRepliesResponseDescriptor = $convert.base64Decode(
    'ChNMaXN0UmVwbGllc1Jlc3BvbnNlEjQKB3JlcGxpZXMYASADKAsyGi50b2t1bHkuY29tbXVuaX'
    'R5LnYxLlJlcGx5UgdyZXBsaWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBh'
    'Z2VJbmZvUgRwYWdl');

@$core.Deprecated('Use postRefDescriptor instead')
const PostRef$json = {
  '1': 'PostRef',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'threadId'},
    {'1': 'reply_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'replyId'},
  ],
  '8': [
    {'1': 'post'},
  ],
};

/// Descriptor for `PostRef`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List postRefDescriptor = $convert.base64Decode(
    'CgdQb3N0UmVmEh0KCXRocmVhZF9pZBgBIAEoCUgAUgh0aHJlYWRJZBIbCghyZXBseV9pZBgCIA'
    'EoCUgAUgdyZXBseUlkQgYKBHBvc3Q=');

@$core.Deprecated('Use banDescriptor instead')
const Ban$json = {
  '1': 'Ban',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
    {
      '1': 'banned_by',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'bannedBy'
    },
    {
      '1': 'expires_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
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

/// Descriptor for `Ban`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List banDescriptor = $convert.base64Decode(
    'CgNCYW4SMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcnlSBHVzZX'
    'ISFgoGcmVhc29uGAIgASgJUgZyZWFzb24SOgoJYmFubmVkX2J5GAMgASgLMh0udG9rdWx5LmNv'
    'bW1vbi52MS5Vc2VyU3VtbWFyeVIIYmFubmVkQnkSOQoKZXhwaXJlc19hdBgEIAEoCzIaLmdvb2'
    'dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdBI5CgpjcmVhdGVkX2F0GAUgASgLMhou'
    'Z29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0');

@$core.Deprecated('Use safetySettingsDescriptor instead')
const SafetySettings$json = {
  '1': 'SafetySettings',
  '2': [
    {'1': 'muted_words', '3': 1, '4': 3, '5': 9, '10': 'mutedWords'},
    {'1': 'auto_hide_reports', '3': 2, '4': 1, '5': 5, '10': 'autoHideReports'},
    {
      '1': 'effective_auto_hide_reports',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'effectiveAutoHideReports'
    },
  ],
};

/// Descriptor for `SafetySettings`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List safetySettingsDescriptor = $convert.base64Decode(
    'Cg5TYWZldHlTZXR0aW5ncxIfCgttdXRlZF93b3JkcxgBIAMoCVIKbXV0ZWRXb3JkcxIqChFhdX'
    'RvX2hpZGVfcmVwb3J0cxgCIAEoBVIPYXV0b0hpZGVSZXBvcnRzEj0KG2VmZmVjdGl2ZV9hdXRv'
    'X2hpZGVfcmVwb3J0cxgDIAEoBVIYZWZmZWN0aXZlQXV0b0hpZGVSZXBvcnRz');

@$core.Deprecated('Use reviewItemDescriptor instead')
const ReviewItem$json = {
  '1': 'ReviewItem',
  '2': [
    {
      '1': 'thread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '9': 0,
      '10': 'thread'
    },
    {
      '1': 'reply',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Reply',
      '9': 0,
      '10': 'reply'
    },
    {
      '1': 'reason',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.HiddenReason',
      '10': 'reason'
    },
    {'1': 'report_count', '3': 4, '4': 1, '5': 5, '10': 'reportCount'},
    {
      '1': 'hidden_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'hiddenAt'
    },
    {'1': 'thread_title', '3': 6, '4': 1, '5': 9, '10': 'threadTitle'},
  ],
  '8': [
    {'1': 'post'},
  ],
};

/// Descriptor for `ReviewItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewItemDescriptor = $convert.base64Decode(
    'CgpSZXZpZXdJdGVtEjUKBnRocmVhZBgBIAEoCzIbLnRva3VseS5jb21tdW5pdHkudjEuVGhyZW'
    'FkSABSBnRocmVhZBIyCgVyZXBseRgCIAEoCzIaLnRva3VseS5jb21tdW5pdHkudjEuUmVwbHlI'
    'AFIFcmVwbHkSOQoGcmVhc29uGAMgASgOMiEudG9rdWx5LmNvbW11bml0eS52MS5IaWRkZW5SZW'
    'Fzb25SBnJlYXNvbhIhCgxyZXBvcnRfY291bnQYBCABKAVSC3JlcG9ydENvdW50EjcKCWhpZGRl'
    'bl9hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCGhpZGRlbkF0EiEKDHRocm'
    'VhZF90aXRsZRgGIAEoCVILdGhyZWFkVGl0bGVCBgoEcG9zdA==');

@$core.Deprecated('Use moderationLogEntryDescriptor instead')
const ModerationLogEntry$json = {
  '1': 'ModerationLogEntry',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'action',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.ModerationAction',
      '10': 'action'
    },
    {
      '1': 'actor',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'actor'
    },
    {'1': 'site_moderation', '3': 4, '4': 1, '5': 8, '10': 'siteModeration'},
    {
      '1': 'target_user',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'targetUser'
    },
    {
      '1': 'target_pseudonym',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Pseudonym',
      '10': 'targetPseudonym'
    },
    {'1': 'thread_id', '3': 7, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'reply_id', '3': 8, '4': 1, '5': 9, '10': 'replyId'},
    {'1': 'channel_id', '3': 9, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'event_id', '3': 10, '4': 1, '5': 9, '10': 'eventId'},
    {'1': 'reason', '3': 11, '4': 1, '5': 9, '10': 'reason'},
    {
      '1': 'details',
      '3': 12,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.ModerationLogEntry.DetailsEntry',
      '10': 'details'
    },
    {
      '1': 'created_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
  '3': [ModerationLogEntry_DetailsEntry$json],
};

@$core.Deprecated('Use moderationLogEntryDescriptor instead')
const ModerationLogEntry_DetailsEntry$json = {
  '1': 'DetailsEntry',
  '2': [
    {'1': 'key', '3': 1, '4': 1, '5': 9, '10': 'key'},
    {'1': 'value', '3': 2, '4': 1, '5': 9, '10': 'value'},
  ],
  '7': {'7': true},
};

/// Descriptor for `ModerationLogEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List moderationLogEntryDescriptor = $convert.base64Decode(
    'ChJNb2RlcmF0aW9uTG9nRW50cnkSDgoCaWQYASABKAlSAmlkEj0KBmFjdGlvbhgCIAEoDjIlLn'
    'Rva3VseS5jb21tdW5pdHkudjEuTW9kZXJhdGlvbkFjdGlvblIGYWN0aW9uEjMKBWFjdG9yGAMg'
    'ASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIFYWN0b3ISJwoPc2l0ZV9tb2Rlcm'
    'F0aW9uGAQgASgIUg5zaXRlTW9kZXJhdGlvbhI+Cgt0YXJnZXRfdXNlchgFIAEoCzIdLnRva3Vs'
    'eS5jb21tb24udjEuVXNlclN1bW1hcnlSCnRhcmdldFVzZXISSQoQdGFyZ2V0X3BzZXVkb255bR'
    'gGIAEoCzIeLnRva3VseS5jb21tdW5pdHkudjEuUHNldWRvbnltUg90YXJnZXRQc2V1ZG9ueW0S'
    'GwoJdGhyZWFkX2lkGAcgASgJUgh0aHJlYWRJZBIZCghyZXBseV9pZBgIIAEoCVIHcmVwbHlJZB'
    'IdCgpjaGFubmVsX2lkGAkgASgJUgljaGFubmVsSWQSGQoIZXZlbnRfaWQYCiABKAlSB2V2ZW50'
    'SWQSFgoGcmVhc29uGAsgASgJUgZyZWFzb24STgoHZGV0YWlscxgMIAMoCzI0LnRva3VseS5jb2'
    '1tdW5pdHkudjEuTW9kZXJhdGlvbkxvZ0VudHJ5LkRldGFpbHNFbnRyeVIHZGV0YWlscxI5Cgpj'
    'cmVhdGVkX2F0GA0gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0Gj'
    'oKDERldGFpbHNFbnRyeRIQCgNrZXkYASABKAlSA2tleRIUCgV2YWx1ZRgCIAEoCVIFdmFsdWU6'
    'AjgB');

@$core.Deprecated('Use removeMemberRequestDescriptor instead')
const RemoveMemberRequest$json = {
  '1': 'RemoveMemberRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `RemoveMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeMemberRequestDescriptor = $convert.base64Decode(
    'ChNSZW1vdmVNZW1iZXJSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SW'
    'QSFwoHdXNlcl9pZBgCIAEoCVIGdXNlcklkEhYKBnJlYXNvbhgDIAEoCVIGcmVhc29u');

@$core.Deprecated('Use removeMemberResponseDescriptor instead')
const RemoveMemberResponse$json = {
  '1': 'RemoveMemberResponse',
};

/// Descriptor for `RemoveMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeMemberResponseDescriptor =
    $convert.base64Decode('ChRSZW1vdmVNZW1iZXJSZXNwb25zZQ==');

@$core.Deprecated('Use banMemberRequestDescriptor instead')
const BanMemberRequest$json = {
  '1': 'BanMemberRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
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

/// Descriptor for `BanMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List banMemberRequestDescriptor = $convert.base64Decode(
    'ChBCYW5NZW1iZXJSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SWQSFw'
    'oHdXNlcl9pZBgCIAEoCVIGdXNlcklkEhYKBnJlYXNvbhgDIAEoCVIGcmVhc29uEjkKCmV4cGly'
    'ZXNfYXQYBCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglleHBpcmVzQXQ=');

@$core.Deprecated('Use banMemberResponseDescriptor instead')
const BanMemberResponse$json = {
  '1': 'BanMemberResponse',
  '2': [
    {
      '1': 'ban',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Ban',
      '10': 'ban'
    },
  ],
};

/// Descriptor for `BanMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List banMemberResponseDescriptor = $convert.base64Decode(
    'ChFCYW5NZW1iZXJSZXNwb25zZRIqCgNiYW4YASABKAsyGC50b2t1bHkuY29tbXVuaXR5LnYxLk'
    'JhblIDYmFu');

@$core.Deprecated('Use unbanMemberRequestDescriptor instead')
const UnbanMemberRequest$json = {
  '1': 'UnbanMemberRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `UnbanMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unbanMemberRequestDescriptor = $convert.base64Decode(
    'ChJVbmJhbk1lbWJlclJlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZB'
    'IXCgd1c2VyX2lkGAIgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use unbanMemberResponseDescriptor instead')
const UnbanMemberResponse$json = {
  '1': 'UnbanMemberResponse',
};

/// Descriptor for `UnbanMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unbanMemberResponseDescriptor =
    $convert.base64Decode('ChNVbmJhbk1lbWJlclJlc3BvbnNl');

@$core.Deprecated('Use listBansRequestDescriptor instead')
const ListBansRequest$json = {
  '1': 'ListBansRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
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
    'Cg9MaXN0QmFuc1JlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZBIxCg'
    'RwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listBansResponseDescriptor instead')
const ListBansResponse$json = {
  '1': 'ListBansResponse',
  '2': [
    {
      '1': 'bans',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Ban',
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
    'ChBMaXN0QmFuc1Jlc3BvbnNlEiwKBGJhbnMYASADKAsyGC50b2t1bHkuY29tbXVuaXR5LnYxLk'
    'JhblIEYmFucxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFn'
    'ZQ==');

@$core.Deprecated('Use timeoutMemberRequestDescriptor instead')
const TimeoutMemberRequest$json = {
  '1': 'TimeoutMemberRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
    {'1': 'duration_seconds', '3': 3, '4': 1, '5': 5, '10': 'durationSeconds'},
    {'1': 'reason', '3': 4, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `TimeoutMemberRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timeoutMemberRequestDescriptor = $convert.base64Decode(
    'ChRUaW1lb3V0TWVtYmVyUmVxdWVzdBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eU'
    'lkEhcKB3VzZXJfaWQYAiABKAlSBnVzZXJJZBIpChBkdXJhdGlvbl9zZWNvbmRzGAMgASgFUg9k'
    'dXJhdGlvblNlY29uZHMSFgoGcmVhc29uGAQgASgJUgZyZWFzb24=');

@$core.Deprecated('Use timeoutMemberResponseDescriptor instead')
const TimeoutMemberResponse$json = {
  '1': 'TimeoutMemberResponse',
  '2': [
    {
      '1': 'member',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Member',
      '10': 'member'
    },
  ],
};

/// Descriptor for `TimeoutMemberResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timeoutMemberResponseDescriptor = $convert.base64Decode(
    'ChVUaW1lb3V0TWVtYmVyUmVzcG9uc2USMwoGbWVtYmVyGAEgASgLMhsudG9rdWx5LmNvbW11bm'
    'l0eS52MS5NZW1iZXJSBm1lbWJlcg==');

@$core.Deprecated('Use clearTimeoutRequestDescriptor instead')
const ClearTimeoutRequest$json = {
  '1': 'ClearTimeoutRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ClearTimeoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearTimeoutRequestDescriptor = $convert.base64Decode(
    'ChNDbGVhclRpbWVvdXRSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SW'
    'QSFwoHdXNlcl9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use clearTimeoutResponseDescriptor instead')
const ClearTimeoutResponse$json = {
  '1': 'ClearTimeoutResponse',
  '2': [
    {
      '1': 'member',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Member',
      '10': 'member'
    },
  ],
};

/// Descriptor for `ClearTimeoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clearTimeoutResponseDescriptor = $convert.base64Decode(
    'ChRDbGVhclRpbWVvdXRSZXNwb25zZRIzCgZtZW1iZXIYASABKAsyGy50b2t1bHkuY29tbXVuaX'
    'R5LnYxLk1lbWJlclIGbWVtYmVy');

@$core.Deprecated('Use getSafetySettingsRequestDescriptor instead')
const GetSafetySettingsRequest$json = {
  '1': 'GetSafetySettingsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
  ],
};

/// Descriptor for `GetSafetySettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSafetySettingsRequestDescriptor =
    $convert.base64Decode(
        'ChhHZXRTYWZldHlTZXR0aW5nc1JlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW'
        '5pdHlJZA==');

@$core.Deprecated('Use getSafetySettingsResponseDescriptor instead')
const GetSafetySettingsResponse$json = {
  '1': 'GetSafetySettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.SafetySettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `GetSafetySettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSafetySettingsResponseDescriptor =
    $convert.base64Decode(
        'ChlHZXRTYWZldHlTZXR0aW5nc1Jlc3BvbnNlEj8KCHNldHRpbmdzGAEgASgLMiMudG9rdWx5Lm'
        'NvbW11bml0eS52MS5TYWZldHlTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use updateSafetySettingsRequestDescriptor instead')
const UpdateSafetySettingsRequest$json = {
  '1': 'UpdateSafetySettingsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'muted_words',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.StringList',
      '10': 'mutedWords'
    },
    {
      '1': 'auto_hide_reports',
      '3': 3,
      '4': 1,
      '5': 5,
      '9': 0,
      '10': 'autoHideReports',
      '17': true
    },
  ],
  '8': [
    {'1': '_auto_hide_reports'},
  ],
};

/// Descriptor for `UpdateSafetySettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSafetySettingsRequestDescriptor = $convert.base64Decode(
    'ChtVcGRhdGVTYWZldHlTZXR0aW5nc1JlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb2'
    '1tdW5pdHlJZBJACgttdXRlZF93b3JkcxgCIAEoCzIfLnRva3VseS5jb21tdW5pdHkudjEuU3Ry'
    'aW5nTGlzdFIKbXV0ZWRXb3JkcxIvChFhdXRvX2hpZGVfcmVwb3J0cxgDIAEoBUgAUg9hdXRvSG'
    'lkZVJlcG9ydHOIAQFCFAoSX2F1dG9faGlkZV9yZXBvcnRz');

@$core.Deprecated('Use updateSafetySettingsResponseDescriptor instead')
const UpdateSafetySettingsResponse$json = {
  '1': 'UpdateSafetySettingsResponse',
  '2': [
    {
      '1': 'settings',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.SafetySettings',
      '10': 'settings'
    },
  ],
};

/// Descriptor for `UpdateSafetySettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateSafetySettingsResponseDescriptor =
    $convert.base64Decode(
        'ChxVcGRhdGVTYWZldHlTZXR0aW5nc1Jlc3BvbnNlEj8KCHNldHRpbmdzGAEgASgLMiMudG9rdW'
        'x5LmNvbW11bml0eS52MS5TYWZldHlTZXR0aW5nc1IIc2V0dGluZ3M=');

@$core.Deprecated('Use setSlowModeRequestDescriptor instead')
const SetSlowModeRequest$json = {
  '1': 'SetSlowModeRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'seconds', '3': 2, '4': 1, '5': 5, '10': 'seconds'},
  ],
};

/// Descriptor for `SetSlowModeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setSlowModeRequestDescriptor = $convert.base64Decode(
    'ChJTZXRTbG93TW9kZVJlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElkEhgKB3'
    'NlY29uZHMYAiABKAVSB3NlY29uZHM=');

@$core.Deprecated('Use setSlowModeResponseDescriptor instead')
const SetSlowModeResponse$json = {
  '1': 'SetSlowModeResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Channel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `SetSlowModeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setSlowModeResponseDescriptor = $convert.base64Decode(
    'ChNTZXRTbG93TW9kZVJlc3BvbnNlEjYKB2NoYW5uZWwYASABKAsyHC50b2t1bHkuY29tbXVuaX'
    'R5LnYxLkNoYW5uZWxSB2NoYW5uZWw=');

@$core.Deprecated('Use listReviewQueueRequestDescriptor instead')
const ListReviewQueueRequest$json = {
  '1': 'ListReviewQueueRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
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

/// Descriptor for `ListReviewQueueRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReviewQueueRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0UmV2aWV3UXVldWVSZXF1ZXN0EiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaX'
    'R5SWQSMQoEcGFnZRgCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listReviewQueueResponseDescriptor instead')
const ListReviewQueueResponse$json = {
  '1': 'ListReviewQueueResponse',
  '2': [
    {
      '1': 'items',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.ReviewItem',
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

/// Descriptor for `ListReviewQueueResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listReviewQueueResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0UmV2aWV3UXVldWVSZXNwb25zZRI1CgVpdGVtcxgBIAMoCzIfLnRva3VseS5jb21tdW'
    '5pdHkudjEuUmV2aWV3SXRlbVIFaXRlbXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
    'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use reviewPostRequestDescriptor instead')
const ReviewPostRequest$json = {
  '1': 'ReviewPostRequest',
  '2': [
    {
      '1': 'post',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.PostRef',
      '10': 'post'
    },
    {
      '1': 'decision',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.ReviewDecision',
      '10': 'decision'
    },
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `ReviewPostRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewPostRequestDescriptor = $convert.base64Decode(
    'ChFSZXZpZXdQb3N0UmVxdWVzdBIwCgRwb3N0GAEgASgLMhwudG9rdWx5LmNvbW11bml0eS52MS'
    '5Qb3N0UmVmUgRwb3N0Ej8KCGRlY2lzaW9uGAIgASgOMiMudG9rdWx5LmNvbW11bml0eS52MS5S'
    'ZXZpZXdEZWNpc2lvblIIZGVjaXNpb24SFgoGcmVhc29uGAMgASgJUgZyZWFzb24=');

@$core.Deprecated('Use reviewPostResponseDescriptor instead')
const ReviewPostResponse$json = {
  '1': 'ReviewPostResponse',
};

/// Descriptor for `ReviewPostResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reviewPostResponseDescriptor =
    $convert.base64Decode('ChJSZXZpZXdQb3N0UmVzcG9uc2U=');

@$core.Deprecated('Use revealAuthorRequestDescriptor instead')
const RevealAuthorRequest$json = {
  '1': 'RevealAuthorRequest',
  '2': [
    {
      '1': 'post',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.PostRef',
      '10': 'post'
    },
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `RevealAuthorRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revealAuthorRequestDescriptor = $convert.base64Decode(
    'ChNSZXZlYWxBdXRob3JSZXF1ZXN0EjAKBHBvc3QYASABKAsyHC50b2t1bHkuY29tbXVuaXR5Ln'
    'YxLlBvc3RSZWZSBHBvc3QSFgoGcmVhc29uGAIgASgJUgZyZWFzb24=');

@$core.Deprecated('Use revealAuthorResponseDescriptor instead')
const RevealAuthorResponse$json = {
  '1': 'RevealAuthorResponse',
  '2': [
    {
      '1': 'author',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {
      '1': 'role',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.MemberRole',
      '10': 'role'
    },
  ],
};

/// Descriptor for `RevealAuthorResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List revealAuthorResponseDescriptor = $convert.base64Decode(
    'ChRSZXZlYWxBdXRob3JSZXNwb25zZRI1CgZhdXRob3IYASABKAsyHS50b2t1bHkuY29tbW9uLn'
    'YxLlVzZXJTdW1tYXJ5UgZhdXRob3ISMwoEcm9sZRgCIAEoDjIfLnRva3VseS5jb21tdW5pdHku'
    'djEuTWVtYmVyUm9sZVIEcm9sZQ==');

@$core.Deprecated('Use contentRefDescriptor instead')
const ContentRef$json = {
  '1': 'ContentRef',
  '2': [
    {'1': 'thread_id', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'threadId'},
    {'1': 'reply_id', '3': 2, '4': 1, '5': 9, '9': 0, '10': 'replyId'},
    {'1': 'event_id', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'eventId'},
  ],
  '8': [
    {'1': 'content'},
  ],
};

/// Descriptor for `ContentRef`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List contentRefDescriptor = $convert.base64Decode(
    'CgpDb250ZW50UmVmEh0KCXRocmVhZF9pZBgBIAEoCUgAUgh0aHJlYWRJZBIbCghyZXBseV9pZB'
    'gCIAEoCUgAUgdyZXBseUlkEhsKCGV2ZW50X2lkGAMgASgJSABSB2V2ZW50SWRCCQoHY29udGVu'
    'dA==');

@$core.Deprecated('Use contentRevisionDescriptor instead')
const ContentRevision$json = {
  '1': 'ContentRevision',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'body', '3': 2, '4': 1, '5': 9, '10': 'body'},
    {
      '1': 'replaced_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'replacedAt'
    },
  ],
};

/// Descriptor for `ContentRevision`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List contentRevisionDescriptor = $convert.base64Decode(
    'Cg9Db250ZW50UmV2aXNpb24SFAoFdGl0bGUYASABKAlSBXRpdGxlEhIKBGJvZHkYAiABKAlSBG'
    'JvZHkSOwoLcmVwbGFjZWRfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpy'
    'ZXBsYWNlZEF0');

@$core.Deprecated('Use getContentHistoryRequestDescriptor instead')
const GetContentHistoryRequest$json = {
  '1': 'GetContentHistoryRequest',
  '2': [
    {
      '1': 'content',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ContentRef',
      '10': 'content'
    },
  ],
};

/// Descriptor for `GetContentHistoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getContentHistoryRequestDescriptor =
    $convert.base64Decode(
        'ChhHZXRDb250ZW50SGlzdG9yeVJlcXVlc3QSOQoHY29udGVudBgBIAEoCzIfLnRva3VseS5jb2'
        '1tdW5pdHkudjEuQ29udGVudFJlZlIHY29udGVudA==');

@$core.Deprecated('Use getContentHistoryResponseDescriptor instead')
const GetContentHistoryResponse$json = {
  '1': 'GetContentHistoryResponse',
  '2': [
    {
      '1': 'thread',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '9': 0,
      '10': 'thread'
    },
    {
      '1': 'reply',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Reply',
      '9': 0,
      '10': 'reply'
    },
    {
      '1': 'event',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '9': 0,
      '10': 'event'
    },
    {
      '1': 'removed_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'removedAt'
    },
    {
      '1': 'revisions',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.ContentRevision',
      '10': 'revisions'
    },
  ],
  '8': [
    {'1': 'current'},
  ],
};

/// Descriptor for `GetContentHistoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getContentHistoryResponseDescriptor = $convert.base64Decode(
    'ChlHZXRDb250ZW50SGlzdG9yeVJlc3BvbnNlEjUKBnRocmVhZBgBIAEoCzIbLnRva3VseS5jb2'
    '1tdW5pdHkudjEuVGhyZWFkSABSBnRocmVhZBIyCgVyZXBseRgCIAEoCzIaLnRva3VseS5jb21t'
    'dW5pdHkudjEuUmVwbHlIAFIFcmVwbHkSOgoFZXZlbnQYAyABKAsyIi50b2t1bHkuY29tbXVuaX'
    'R5LnYxLkNhbGVuZGFyRXZlbnRIAFIFZXZlbnQSOQoKcmVtb3ZlZF9hdBgEIAEoCzIaLmdvb2ds'
    'ZS5wcm90b2J1Zi5UaW1lc3RhbXBSCXJlbW92ZWRBdBJCCglyZXZpc2lvbnMYBSADKAsyJC50b2'
    't1bHkuY29tbXVuaXR5LnYxLkNvbnRlbnRSZXZpc2lvblIJcmV2aXNpb25zQgkKB2N1cnJlbnQ=');

@$core.Deprecated('Use listModerationLogRequestDescriptor instead')
const ListModerationLogRequest$json = {
  '1': 'ListModerationLogRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'action',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.ModerationAction',
      '10': 'action'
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

/// Descriptor for `ListModerationLogRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listModerationLogRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0TW9kZXJhdGlvbkxvZ1JlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW'
    '5pdHlJZBI9CgZhY3Rpb24YAiABKA4yJS50b2t1bHkuY29tbXVuaXR5LnYxLk1vZGVyYXRpb25B'
    'Y3Rpb25SBmFjdGlvbhIxCgRwYWdlGAMgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdW'
    'VzdFIEcGFnZQ==');

@$core.Deprecated('Use listModerationLogResponseDescriptor instead')
const ListModerationLogResponse$json = {
  '1': 'ListModerationLogResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.ModerationLogEntry',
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

/// Descriptor for `ListModerationLogResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listModerationLogResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0TW9kZXJhdGlvbkxvZ1Jlc3BvbnNlEkEKB2VudHJpZXMYASADKAsyJy50b2t1bHkuY2'
    '9tbXVuaXR5LnYxLk1vZGVyYXRpb25Mb2dFbnRyeVIHZW50cmllcxIuCgRwYWdlGAIgASgLMhou'
    'dG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use eventPlaceDescriptor instead')
const EventPlace$json = {
  '1': 'EventPlace',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'address', '3': 2, '4': 1, '5': 9, '10': 'address'},
    {
      '1': 'location',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.LatLng',
      '10': 'location'
    },
  ],
};

/// Descriptor for `EventPlace`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List eventPlaceDescriptor = $convert.base64Decode(
    'CgpFdmVudFBsYWNlEhIKBG5hbWUYASABKAlSBG5hbWUSGAoHYWRkcmVzcxgCIAEoCVIHYWRkcm'
    'VzcxI0Cghsb2NhdGlvbhgDIAEoCzIYLnRva3VseS5jb21tb24udjEuTGF0TG5nUghsb2NhdGlv'
    'bg==');

@$core.Deprecated('Use calendarEventDescriptor instead')
const CalendarEvent$json = {
  '1': 'CalendarEvent',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'community_id', '3': 2, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'organizer',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'organizer'
    },
    {'1': 'title', '3': 4, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 5, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'starts_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'startsAt'
    },
    {
      '1': 'ends_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
    {
      '1': 'place',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.EventPlace',
      '10': 'place'
    },
    {'1': 'online', '3': 9, '4': 1, '5': 8, '10': 'online'},
    {'1': 'online_url', '3': 10, '4': 1, '5': 9, '10': 'onlineUrl'},
    {
      '1': 'cover',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'cover'
    },
    {'1': 'capacity', '3': 12, '4': 1, '5': 5, '10': 'capacity'},
    {'1': 'going_count', '3': 13, '4': 1, '5': 5, '10': 'goingCount'},
    {'1': 'waitlist_count', '3': 14, '4': 1, '5': 5, '10': 'waitlistCount'},
    {'1': 'interested_count', '3': 15, '4': 1, '5': 5, '10': 'interestedCount'},
    {'1': 'attended_count', '3': 16, '4': 1, '5': 5, '10': 'attendedCount'},
    {'1': 'cancelled', '3': 17, '4': 1, '5': 8, '10': 'cancelled'},
    {'1': 'cancel_reason', '3': 18, '4': 1, '5': 9, '10': 'cancelReason'},
    {'1': 'like_count', '3': 19, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'comment_count', '3': 20, '4': 1, '5': 5, '10': 'commentCount'},
    {
      '1': 'created_at',
      '3': 21,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'path', '3': 22, '4': 1, '5': 9, '10': 'path'},
    {
      '1': 'viewer',
      '3': 23,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEventViewer',
      '10': 'viewer'
    },
  ],
};

/// Descriptor for `CalendarEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List calendarEventDescriptor = $convert.base64Decode(
    'Cg1DYWxlbmRhckV2ZW50Eg4KAmlkGAEgASgJUgJpZBIhCgxjb21tdW5pdHlfaWQYAiABKAlSC2'
    'NvbW11bml0eUlkEjsKCW9yZ2FuaXplchgDIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1'
    'bW1hcnlSCW9yZ2FuaXplchIUCgV0aXRsZRgEIAEoCVIFdGl0bGUSIAoLZGVzY3JpcHRpb24YBS'
    'ABKAlSC2Rlc2NyaXB0aW9uEjcKCXN0YXJ0c19hdBgGIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5U'
    'aW1lc3RhbXBSCHN0YXJ0c0F0EjMKB2VuZHNfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVG'
    'ltZXN0YW1wUgZlbmRzQXQSNQoFcGxhY2UYCCABKAsyHy50b2t1bHkuY29tbXVuaXR5LnYxLkV2'
    'ZW50UGxhY2VSBXBsYWNlEhYKBm9ubGluZRgJIAEoCFIGb25saW5lEh0KCm9ubGluZV91cmwYCi'
    'ABKAlSCW9ubGluZVVybBItCgVjb3ZlchgLIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VS'
    'BWNvdmVyEhoKCGNhcGFjaXR5GAwgASgFUghjYXBhY2l0eRIfCgtnb2luZ19jb3VudBgNIAEoBV'
    'IKZ29pbmdDb3VudBIlCg53YWl0bGlzdF9jb3VudBgOIAEoBVINd2FpdGxpc3RDb3VudBIpChBp'
    'bnRlcmVzdGVkX2NvdW50GA8gASgFUg9pbnRlcmVzdGVkQ291bnQSJQoOYXR0ZW5kZWRfY291bn'
    'QYECABKAVSDWF0dGVuZGVkQ291bnQSHAoJY2FuY2VsbGVkGBEgASgIUgljYW5jZWxsZWQSIwoN'
    'Y2FuY2VsX3JlYXNvbhgSIAEoCVIMY2FuY2VsUmVhc29uEh0KCmxpa2VfY291bnQYEyABKANSCW'
    'xpa2VDb3VudBIjCg1jb21tZW50X2NvdW50GBQgASgFUgxjb21tZW50Q291bnQSOQoKY3JlYXRl'
    'ZF9hdBgVIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBISCgRwYX'
    'RoGBYgASgJUgRwYXRoEkAKBnZpZXdlchgXIAEoCzIoLnRva3VseS5jb21tdW5pdHkudjEuQ2Fs'
    'ZW5kYXJFdmVudFZpZXdlclIGdmlld2Vy');

@$core.Deprecated('Use calendarEventViewerDescriptor instead')
const CalendarEventViewer$json = {
  '1': 'CalendarEventViewer',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.AttendanceStatus',
      '10': 'status'
    },
    {
      '1': 'waitlist_position',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'waitlistPosition'
    },
    {
      '1': 'checked_in_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'checkedInAt'
    },
    {'1': 'can_manage', '3': 4, '4': 1, '5': 8, '10': 'canManage'},
  ],
};

/// Descriptor for `CalendarEventViewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List calendarEventViewerDescriptor = $convert.base64Decode(
    'ChNDYWxlbmRhckV2ZW50Vmlld2VyEj0KBnN0YXR1cxgBIAEoDjIlLnRva3VseS5jb21tdW5pdH'
    'kudjEuQXR0ZW5kYW5jZVN0YXR1c1IGc3RhdHVzEisKEXdhaXRsaXN0X3Bvc2l0aW9uGAIgASgF'
    'UhB3YWl0bGlzdFBvc2l0aW9uEj4KDWNoZWNrZWRfaW5fYXQYAyABKAsyGi5nb29nbGUucHJvdG'
    '9idWYuVGltZXN0YW1wUgtjaGVja2VkSW5BdBIdCgpjYW5fbWFuYWdlGAQgASgIUgljYW5NYW5h'
    'Z2U=');

@$core.Deprecated('Use attendeeDescriptor instead')
const Attendee$json = {
  '1': 'Attendee',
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
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.AttendanceStatus',
      '10': 'status'
    },
    {
      '1': 'responded_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'respondedAt'
    },
    {
      '1': 'checked_in_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'checkedInAt'
    },
  ],
};

/// Descriptor for `Attendee`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List attendeeDescriptor = $convert.base64Decode(
    'CghBdHRlbmRlZRIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeV'
    'IEdXNlchI9CgZzdGF0dXMYAiABKA4yJS50b2t1bHkuY29tbXVuaXR5LnYxLkF0dGVuZGFuY2VT'
    'dGF0dXNSBnN0YXR1cxI9CgxyZXNwb25kZWRfYXQYAyABKAsyGi5nb29nbGUucHJvdG9idWYuVG'
    'ltZXN0YW1wUgtyZXNwb25kZWRBdBI+Cg1jaGVja2VkX2luX2F0GAQgASgLMhouZ29vZ2xlLnBy'
    'b3RvYnVmLlRpbWVzdGFtcFILY2hlY2tlZEluQXQ=');

@$core.Deprecated('Use createEventRequestDescriptor instead')
const CreateEventRequest$json = {
  '1': 'CreateEventRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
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
    {
      '1': 'place',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.EventPlace',
      '10': 'place'
    },
    {'1': 'online', '3': 7, '4': 1, '5': 8, '10': 'online'},
    {'1': 'online_url', '3': 8, '4': 1, '5': 9, '10': 'onlineUrl'},
    {'1': 'cover_asset_id', '3': 9, '4': 1, '5': 9, '10': 'coverAssetId'},
    {'1': 'capacity', '3': 10, '4': 1, '5': 5, '10': 'capacity'},
  ],
};

/// Descriptor for `CreateEventRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createEventRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVFdmVudFJlcXVlc3QSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZB'
    'IUCgV0aXRsZRgCIAEoCVIFdGl0bGUSIAoLZGVzY3JpcHRpb24YAyABKAlSC2Rlc2NyaXB0aW9u'
    'EjcKCXN0YXJ0c19hdBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCHN0YXJ0c0'
    'F0EjMKB2VuZHNfYXQYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgZlbmRzQXQS'
    'NQoFcGxhY2UYBiABKAsyHy50b2t1bHkuY29tbXVuaXR5LnYxLkV2ZW50UGxhY2VSBXBsYWNlEh'
    'YKBm9ubGluZRgHIAEoCFIGb25saW5lEh0KCm9ubGluZV91cmwYCCABKAlSCW9ubGluZVVybBIk'
    'Cg5jb3Zlcl9hc3NldF9pZBgJIAEoCVIMY292ZXJBc3NldElkEhoKCGNhcGFjaXR5GAogASgFUg'
    'hjYXBhY2l0eQ==');

@$core.Deprecated('Use createEventResponseDescriptor instead')
const CreateEventResponse$json = {
  '1': 'CreateEventResponse',
  '2': [
    {
      '1': 'event',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'event'
    },
  ],
};

/// Descriptor for `CreateEventResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createEventResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVFdmVudFJlc3BvbnNlEjgKBWV2ZW50GAEgASgLMiIudG9rdWx5LmNvbW11bml0eS'
    '52MS5DYWxlbmRhckV2ZW50UgVldmVudA==');

@$core.Deprecated('Use updateEventRequestDescriptor instead')
const UpdateEventRequest$json = {
  '1': 'UpdateEventRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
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
    {
      '1': 'place',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.EventPlace',
      '10': 'place'
    },
    {'1': 'online', '3': 7, '4': 1, '5': 8, '9': 2, '10': 'online', '17': true},
    {
      '1': 'online_url',
      '3': 8,
      '4': 1,
      '5': 9,
      '9': 3,
      '10': 'onlineUrl',
      '17': true
    },
    {
      '1': 'cover_asset_id',
      '3': 9,
      '4': 1,
      '5': 9,
      '9': 4,
      '10': 'coverAssetId',
      '17': true
    },
    {
      '1': 'capacity',
      '3': 10,
      '4': 1,
      '5': 5,
      '9': 5,
      '10': 'capacity',
      '17': true
    },
  ],
  '8': [
    {'1': '_title'},
    {'1': '_description'},
    {'1': '_online'},
    {'1': '_online_url'},
    {'1': '_cover_asset_id'},
    {'1': '_capacity'},
  ],
};

/// Descriptor for `UpdateEventRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateEventRequestDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVFdmVudFJlcXVlc3QSGQoIZXZlbnRfaWQYASABKAlSB2V2ZW50SWQSGQoFdGl0bG'
    'UYAiABKAlIAFIFdGl0bGWIAQESJQoLZGVzY3JpcHRpb24YAyABKAlIAVILZGVzY3JpcHRpb26I'
    'AQESNwoJc3RhcnRzX2F0GAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIc3Rhcn'
    'RzQXQSMwoHZW5kc19hdBgFIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBmVuZHNB'
    'dBI1CgVwbGFjZRgGIAEoCzIfLnRva3VseS5jb21tdW5pdHkudjEuRXZlbnRQbGFjZVIFcGxhY2'
    'USGwoGb25saW5lGAcgASgISAJSBm9ubGluZYgBARIiCgpvbmxpbmVfdXJsGAggASgJSANSCW9u'
    'bGluZVVybIgBARIpCg5jb3Zlcl9hc3NldF9pZBgJIAEoCUgEUgxjb3ZlckFzc2V0SWSIAQESHw'
    'oIY2FwYWNpdHkYCiABKAVIBVIIY2FwYWNpdHmIAQFCCAoGX3RpdGxlQg4KDF9kZXNjcmlwdGlv'
    'bkIJCgdfb25saW5lQg0KC19vbmxpbmVfdXJsQhEKD19jb3Zlcl9hc3NldF9pZEILCglfY2FwYW'
    'NpdHk=');

@$core.Deprecated('Use updateEventResponseDescriptor instead')
const UpdateEventResponse$json = {
  '1': 'UpdateEventResponse',
  '2': [
    {
      '1': 'event',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'event'
    },
  ],
};

/// Descriptor for `UpdateEventResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateEventResponseDescriptor = $convert.base64Decode(
    'ChNVcGRhdGVFdmVudFJlc3BvbnNlEjgKBWV2ZW50GAEgASgLMiIudG9rdWx5LmNvbW11bml0eS'
    '52MS5DYWxlbmRhckV2ZW50UgVldmVudA==');

@$core.Deprecated('Use cancelEventRequestDescriptor instead')
const CancelEventRequest$json = {
  '1': 'CancelEventRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
    {'1': 'reason', '3': 2, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `CancelEventRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelEventRequestDescriptor = $convert.base64Decode(
    'ChJDYW5jZWxFdmVudFJlcXVlc3QSGQoIZXZlbnRfaWQYASABKAlSB2V2ZW50SWQSFgoGcmVhc2'
    '9uGAIgASgJUgZyZWFzb24=');

@$core.Deprecated('Use cancelEventResponseDescriptor instead')
const CancelEventResponse$json = {
  '1': 'CancelEventResponse',
  '2': [
    {
      '1': 'event',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'event'
    },
  ],
};

/// Descriptor for `CancelEventResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelEventResponseDescriptor = $convert.base64Decode(
    'ChNDYW5jZWxFdmVudFJlc3BvbnNlEjgKBWV2ZW50GAEgASgLMiIudG9rdWx5LmNvbW11bml0eS'
    '52MS5DYWxlbmRhckV2ZW50UgVldmVudA==');

@$core.Deprecated('Use deleteEventRequestDescriptor instead')
const DeleteEventRequest$json = {
  '1': 'DeleteEventRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
  ],
};

/// Descriptor for `DeleteEventRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteEventRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVFdmVudFJlcXVlc3QSGQoIZXZlbnRfaWQYASABKAlSB2V2ZW50SWQ=');

@$core.Deprecated('Use deleteEventResponseDescriptor instead')
const DeleteEventResponse$json = {
  '1': 'DeleteEventResponse',
};

/// Descriptor for `DeleteEventResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteEventResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVFdmVudFJlc3BvbnNl');

@$core.Deprecated('Use getEventRequestDescriptor instead')
const GetEventRequest$json = {
  '1': 'GetEventRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
  ],
};

/// Descriptor for `GetEventRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEventRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRFdmVudFJlcXVlc3QSGQoIZXZlbnRfaWQYASABKAlSB2V2ZW50SWQ=');

@$core.Deprecated('Use getEventResponseDescriptor instead')
const GetEventResponse$json = {
  '1': 'GetEventResponse',
  '2': [
    {
      '1': 'event',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'event'
    },
  ],
};

/// Descriptor for `GetEventResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEventResponseDescriptor = $convert.base64Decode(
    'ChBHZXRFdmVudFJlc3BvbnNlEjgKBWV2ZW50GAEgASgLMiIudG9rdWx5LmNvbW11bml0eS52MS'
    '5DYWxlbmRhckV2ZW50UgVldmVudA==');

@$core.Deprecated('Use listEventsRequestDescriptor instead')
const ListEventsRequest$json = {
  '1': 'ListEventsRequest',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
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
    {'1': 'past', '3': 4, '4': 1, '5': 8, '10': 'past'},
    {
      '1': 'page',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListEventsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEventsRequestDescriptor = $convert.base64Decode(
    'ChFMaXN0RXZlbnRzUmVxdWVzdBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eUlkEi'
    '4KBGZyb20YAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgRmcm9tEioKAnRvGAMg'
    'ASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFICdG8SEgoEcGFzdBgEIAEoCFIEcGFzdB'
    'IxCgRwYWdlGAUgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listEventsResponseDescriptor instead')
const ListEventsResponse$json = {
  '1': 'ListEventsResponse',
  '2': [
    {
      '1': 'events',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'events'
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

/// Descriptor for `ListEventsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listEventsResponseDescriptor = $convert.base64Decode(
    'ChJMaXN0RXZlbnRzUmVzcG9uc2USOgoGZXZlbnRzGAEgAygLMiIudG9rdWx5LmNvbW11bml0eS'
    '52MS5DYWxlbmRhckV2ZW50UgZldmVudHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
    'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listMyEventsRequestDescriptor instead')
const ListMyEventsRequest$json = {
  '1': 'ListMyEventsRequest',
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

/// Descriptor for `ListMyEventsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyEventsRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0TXlFdmVudHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLl'
    'BhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listMyEventsResponseDescriptor instead')
const ListMyEventsResponse$json = {
  '1': 'ListMyEventsResponse',
  '2': [
    {
      '1': 'events',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'events'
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

/// Descriptor for `ListMyEventsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listMyEventsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0TXlFdmVudHNSZXNwb25zZRI6CgZldmVudHMYASADKAsyIi50b2t1bHkuY29tbXVuaX'
    'R5LnYxLkNhbGVuZGFyRXZlbnRSBmV2ZW50cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use rsvpRequestDescriptor instead')
const RsvpRequest$json = {
  '1': 'RsvpRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
    {
      '1': 'answer',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.RsvpAnswer',
      '10': 'answer'
    },
  ],
};

/// Descriptor for `RsvpRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rsvpRequestDescriptor = $convert.base64Decode(
    'CgtSc3ZwUmVxdWVzdBIZCghldmVudF9pZBgBIAEoCVIHZXZlbnRJZBI3CgZhbnN3ZXIYAiABKA'
    '4yHy50b2t1bHkuY29tbXVuaXR5LnYxLlJzdnBBbnN3ZXJSBmFuc3dlcg==');

@$core.Deprecated('Use rsvpResponseDescriptor instead')
const RsvpResponse$json = {
  '1': 'RsvpResponse',
  '2': [
    {
      '1': 'event',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'event'
    },
  ],
};

/// Descriptor for `RsvpResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rsvpResponseDescriptor = $convert.base64Decode(
    'CgxSc3ZwUmVzcG9uc2USOAoFZXZlbnQYASABKAsyIi50b2t1bHkuY29tbXVuaXR5LnYxLkNhbG'
    'VuZGFyRXZlbnRSBWV2ZW50');

@$core.Deprecated('Use listAttendeesRequestDescriptor instead')
const ListAttendeesRequest$json = {
  '1': 'ListAttendeesRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.AttendanceStatus',
      '10': 'status'
    },
    {'1': 'checked_in_only', '3': 3, '4': 1, '5': 8, '10': 'checkedInOnly'},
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

/// Descriptor for `ListAttendeesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAttendeesRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0QXR0ZW5kZWVzUmVxdWVzdBIZCghldmVudF9pZBgBIAEoCVIHZXZlbnRJZBI9CgZzdG'
    'F0dXMYAiABKA4yJS50b2t1bHkuY29tbXVuaXR5LnYxLkF0dGVuZGFuY2VTdGF0dXNSBnN0YXR1'
    'cxImCg9jaGVja2VkX2luX29ubHkYAyABKAhSDWNoZWNrZWRJbk9ubHkSMQoEcGFnZRgEIAEoCz'
    'IdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listAttendeesResponseDescriptor instead')
const ListAttendeesResponse$json = {
  '1': 'ListAttendeesResponse',
  '2': [
    {
      '1': 'attendees',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Attendee',
      '10': 'attendees'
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

/// Descriptor for `ListAttendeesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAttendeesResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0QXR0ZW5kZWVzUmVzcG9uc2USOwoJYXR0ZW5kZWVzGAEgAygLMh0udG9rdWx5LmNvbW'
    '11bml0eS52MS5BdHRlbmRlZVIJYXR0ZW5kZWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29t'
    'bW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use getCheckInCodeRequestDescriptor instead')
const GetCheckInCodeRequest$json = {
  '1': 'GetCheckInCodeRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
  ],
};

/// Descriptor for `GetCheckInCodeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCheckInCodeRequestDescriptor =
    $convert.base64Decode(
        'ChVHZXRDaGVja0luQ29kZVJlcXVlc3QSGQoIZXZlbnRfaWQYASABKAlSB2V2ZW50SWQ=');

@$core.Deprecated('Use getCheckInCodeResponseDescriptor instead')
const GetCheckInCodeResponse$json = {
  '1': 'GetCheckInCodeResponse',
  '2': [
    {'1': 'code', '3': 1, '4': 1, '5': 9, '10': 'code'},
    {
      '1': 'expires_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `GetCheckInCodeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getCheckInCodeResponseDescriptor =
    $convert.base64Decode(
        'ChZHZXRDaGVja0luQ29kZVJlc3BvbnNlEhIKBGNvZGUYASABKAlSBGNvZGUSOQoKZXhwaXJlc1'
        '9hdBgCIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGlyZXNBdA==');

@$core.Deprecated('Use checkInRequestDescriptor instead')
const CheckInRequest$json = {
  '1': 'CheckInRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
    {'1': 'code', '3': 2, '4': 1, '5': 9, '10': 'code'},
  ],
};

/// Descriptor for `CheckInRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkInRequestDescriptor = $convert.base64Decode(
    'Cg5DaGVja0luUmVxdWVzdBIZCghldmVudF9pZBgBIAEoCVIHZXZlbnRJZBISCgRjb2RlGAIgAS'
    'gJUgRjb2Rl');

@$core.Deprecated('Use checkInResponseDescriptor instead')
const CheckInResponse$json = {
  '1': 'CheckInResponse',
  '2': [
    {
      '1': 'event',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'event'
    },
  ],
};

/// Descriptor for `CheckInResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkInResponseDescriptor = $convert.base64Decode(
    'Cg9DaGVja0luUmVzcG9uc2USOAoFZXZlbnQYASABKAsyIi50b2t1bHkuY29tbXVuaXR5LnYxLk'
    'NhbGVuZGFyRXZlbnRSBWV2ZW50');

@$core.Deprecated('Use checkInAttendeeRequestDescriptor instead')
const CheckInAttendeeRequest$json = {
  '1': 'CheckInAttendeeRequest',
  '2': [
    {'1': 'event_id', '3': 1, '4': 1, '5': 9, '10': 'eventId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `CheckInAttendeeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkInAttendeeRequestDescriptor =
    $convert.base64Decode(
        'ChZDaGVja0luQXR0ZW5kZWVSZXF1ZXN0EhkKCGV2ZW50X2lkGAEgASgJUgdldmVudElkEhcKB3'
        'VzZXJfaWQYAiABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use checkInAttendeeResponseDescriptor instead')
const CheckInAttendeeResponse$json = {
  '1': 'CheckInAttendeeResponse',
  '2': [
    {
      '1': 'attendee',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Attendee',
      '10': 'attendee'
    },
  ],
};

/// Descriptor for `CheckInAttendeeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List checkInAttendeeResponseDescriptor =
    $convert.base64Decode(
        'ChdDaGVja0luQXR0ZW5kZWVSZXNwb25zZRI5CghhdHRlbmRlZRgBIAEoCzIdLnRva3VseS5jb2'
        '1tdW5pdHkudjEuQXR0ZW5kZWVSCGF0dGVuZGVl');

@$core.Deprecated('Use listDirectoryRequestDescriptor instead')
const ListDirectoryRequest$json = {
  '1': 'ListDirectoryRequest',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityCategory',
      '10': 'category'
    },
    {'1': 'tag', '3': 2, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'language', '3': 3, '4': 1, '5': 9, '10': 'language'},
    {'1': 'query', '3': 4, '4': 1, '5': 9, '10': 'query'},
    {
      '1': 'sort',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.DirectorySort',
      '10': 'sort'
    },
    {
      '1': 'page',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListDirectoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDirectoryRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0RGlyZWN0b3J5UmVxdWVzdBJCCghjYXRlZ29yeRgBIAEoDjImLnRva3VseS5jb21tdW'
    '5pdHkudjEuQ29tbXVuaXR5Q2F0ZWdvcnlSCGNhdGVnb3J5EhAKA3RhZxgCIAEoCVIDdGFnEhoK'
    'CGxhbmd1YWdlGAMgASgJUghsYW5ndWFnZRIUCgVxdWVyeRgEIAEoCVIFcXVlcnkSNgoEc29ydB'
    'gFIAEoDjIiLnRva3VseS5jb21tdW5pdHkudjEuRGlyZWN0b3J5U29ydFIEc29ydBIxCgRwYWdl'
    'GAYgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listDirectoryResponseDescriptor instead')
const ListDirectoryResponse$json = {
  '1': 'ListDirectoryResponse',
  '2': [
    {
      '1': 'communities',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'communities'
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

/// Descriptor for `ListDirectoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDirectoryResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0RGlyZWN0b3J5UmVzcG9uc2USQAoLY29tbXVuaXRpZXMYASADKAsyHi50b2t1bHkuY2'
    '9tbXVuaXR5LnYxLkNvbW11bml0eVILY29tbXVuaXRpZXMSLgoEcGFnZRgCIAEoCzIaLnRva3Vs'
    'eS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listTrendingRequestDescriptor instead')
const ListTrendingRequest$json = {
  '1': 'ListTrendingRequest',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityCategory',
      '10': 'category'
    },
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListTrendingRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0VHJlbmRpbmdSZXF1ZXN0EkIKCGNhdGVnb3J5GAEgASgOMiYudG9rdWx5LmNvbW11bm'
    'l0eS52MS5Db21tdW5pdHlDYXRlZ29yeVIIY2F0ZWdvcnkSFAoFbGltaXQYAiABKAVSBWxpbWl0');

@$core.Deprecated('Use listTrendingResponseDescriptor instead')
const ListTrendingResponse$json = {
  '1': 'ListTrendingResponse',
  '2': [
    {
      '1': 'communities',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'communities'
    },
  ],
};

/// Descriptor for `ListTrendingResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0VHJlbmRpbmdSZXNwb25zZRJACgtjb21tdW5pdGllcxgBIAMoCzIeLnRva3VseS5jb2'
    '1tdW5pdHkudjEuQ29tbXVuaXR5Ugtjb21tdW5pdGllcw==');

@$core.Deprecated('Use friendsCommunityDescriptor instead')
const FriendsCommunity$json = {
  '1': 'FriendsCommunity',
  '2': [
    {
      '1': 'community',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'community'
    },
    {
      '1': 'friends',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'friends'
    },
    {'1': 'friend_count', '3': 3, '4': 1, '5': 5, '10': 'friendCount'},
  ],
};

/// Descriptor for `FriendsCommunity`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List friendsCommunityDescriptor = $convert.base64Decode(
    'ChBGcmllbmRzQ29tbXVuaXR5EjwKCWNvbW11bml0eRgBIAEoCzIeLnRva3VseS5jb21tdW5pdH'
    'kudjEuQ29tbXVuaXR5Ugljb21tdW5pdHkSNwoHZnJpZW5kcxgCIAMoCzIdLnRva3VseS5jb21t'
    'b24udjEuVXNlclN1bW1hcnlSB2ZyaWVuZHMSIQoMZnJpZW5kX2NvdW50GAMgASgFUgtmcmllbm'
    'RDb3VudA==');

@$core.Deprecated('Use listFriendsCommunitiesRequestDescriptor instead')
const ListFriendsCommunitiesRequest$json = {
  '1': 'ListFriendsCommunitiesRequest',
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

/// Descriptor for `ListFriendsCommunitiesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendsCommunitiesRequestDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0RnJpZW5kc0NvbW11bml0aWVzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5Lm'
        'NvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listFriendsCommunitiesResponseDescriptor instead')
const ListFriendsCommunitiesResponse$json = {
  '1': 'ListFriendsCommunitiesResponse',
  '2': [
    {
      '1': 'communities',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.FriendsCommunity',
      '10': 'communities'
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

/// Descriptor for `ListFriendsCommunitiesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFriendsCommunitiesResponseDescriptor =
    $convert.base64Decode(
        'Ch5MaXN0RnJpZW5kc0NvbW11bml0aWVzUmVzcG9uc2USRwoLY29tbXVuaXRpZXMYASADKAsyJS'
        '50b2t1bHkuY29tbXVuaXR5LnYxLkZyaWVuZHNDb21tdW5pdHlSC2NvbW11bml0aWVzEi4KBHBh'
        'Z2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use listSchoolCommunitiesRequestDescriptor instead')
const ListSchoolCommunitiesRequest$json = {
  '1': 'ListSchoolCommunitiesRequest',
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

/// Descriptor for `ListSchoolCommunitiesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSchoolCommunitiesRequestDescriptor =
    $convert.base64Decode(
        'ChxMaXN0U2Nob29sQ29tbXVuaXRpZXNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY2'
        '9tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listSchoolCommunitiesResponseDescriptor instead')
const ListSchoolCommunitiesResponse$json = {
  '1': 'ListSchoolCommunitiesResponse',
  '2': [
    {
      '1': 'communities',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.Community',
      '10': 'communities'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'school_name', '3': 3, '4': 1, '5': 9, '10': 'schoolName'},
  ],
};

/// Descriptor for `ListSchoolCommunitiesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listSchoolCommunitiesResponseDescriptor = $convert.base64Decode(
    'Ch1MaXN0U2Nob29sQ29tbXVuaXRpZXNSZXNwb25zZRJACgtjb21tdW5pdGllcxgBIAMoCzIeLn'
    'Rva3VseS5jb21tdW5pdHkudjEuQ29tbXVuaXR5Ugtjb21tdW5pdGllcxIuCgRwYWdlGAIgASgL'
    'MhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZRIfCgtzY2hvb2xfbmFtZRgDIAEoCV'
    'IKc2Nob29sTmFtZQ==');

@$core.Deprecated('Use listPopularTagsRequestDescriptor instead')
const ListPopularTagsRequest$json = {
  '1': 'ListPopularTagsRequest',
  '2': [
    {
      '1': 'category',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.CommunityCategory',
      '10': 'category'
    },
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `ListPopularTagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPopularTagsRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0UG9wdWxhclRhZ3NSZXF1ZXN0EkIKCGNhdGVnb3J5GAEgASgOMiYudG9rdWx5LmNvbW'
    '11bml0eS52MS5Db21tdW5pdHlDYXRlZ29yeVIIY2F0ZWdvcnkSFAoFbGltaXQYAiABKAVSBWxp'
    'bWl0');

@$core.Deprecated('Use tagCountDescriptor instead')
const TagCount$json = {
  '1': 'TagCount',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'community_count', '3': 2, '4': 1, '5': 5, '10': 'communityCount'},
  ],
};

/// Descriptor for `TagCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List tagCountDescriptor = $convert.base64Decode(
    'CghUYWdDb3VudBIQCgN0YWcYASABKAlSA3RhZxInCg9jb21tdW5pdHlfY291bnQYAiABKAVSDm'
    'NvbW11bml0eUNvdW50');

@$core.Deprecated('Use listPopularTagsResponseDescriptor instead')
const ListPopularTagsResponse$json = {
  '1': 'ListPopularTagsResponse',
  '2': [
    {
      '1': 'tags',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.community.v1.TagCount',
      '10': 'tags'
    },
  ],
};

/// Descriptor for `ListPopularTagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPopularTagsResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0UG9wdWxhclRhZ3NSZXNwb25zZRIxCgR0YWdzGAEgAygLMh0udG9rdWx5LmNvbW11bm'
        'l0eS52MS5UYWdDb3VudFIEdGFncw==');

@$core.Deprecated('Use communityEventDescriptor instead')
const CommunityEvent$json = {
  '1': 'CommunityEvent',
  '2': [
    {
      '1': 'thread_created',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ThreadCreated',
      '9': 0,
      '10': 'threadCreated'
    },
    {
      '1': 'thread_updated',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ThreadUpdated',
      '9': 0,
      '10': 'threadUpdated'
    },
    {
      '1': 'thread_removed',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ThreadRemoved',
      '9': 0,
      '10': 'threadRemoved'
    },
    {
      '1': 'reply_created',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ReplyCreated',
      '9': 0,
      '10': 'replyCreated'
    },
    {
      '1': 'reply_updated',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ReplyUpdated',
      '9': 0,
      '10': 'replyUpdated'
    },
    {
      '1': 'reply_removed',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ReplyRemoved',
      '9': 0,
      '10': 'replyRemoved'
    },
    {
      '1': 'thread_counts_changed',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ThreadCountsChanged',
      '9': 0,
      '10': 'threadCountsChanged'
    },
    {
      '1': 'channels_changed',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.ChannelsChanged',
      '9': 0,
      '10': 'channelsChanged'
    },
    {
      '1': 'calendar_event_changed',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEventChanged',
      '9': 0,
      '10': 'calendarEventChanged'
    },
    {
      '1': 'community_changed',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CommunityChanged',
      '9': 0,
      '10': 'communityChanged'
    },
    {
      '1': 'membership_changed',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.MembershipChanged',
      '9': 0,
      '10': 'membershipChanged'
    },
    {
      '1': 'staff_queue_changed',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.StaffQueueChanged',
      '9': 0,
      '10': 'staffQueueChanged'
    },
    {
      '1': 'author_revealed',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.AuthorRevealed',
      '9': 0,
      '10': 'authorRevealed'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `CommunityEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List communityEventDescriptor = $convert.base64Decode(
    'Cg5Db21tdW5pdHlFdmVudBJLCg50aHJlYWRfY3JlYXRlZBgBIAEoCzIiLnRva3VseS5jb21tdW'
    '5pdHkudjEuVGhyZWFkQ3JlYXRlZEgAUg10aHJlYWRDcmVhdGVkEksKDnRocmVhZF91cGRhdGVk'
    'GAIgASgLMiIudG9rdWx5LmNvbW11bml0eS52MS5UaHJlYWRVcGRhdGVkSABSDXRocmVhZFVwZG'
    'F0ZWQSSwoOdGhyZWFkX3JlbW92ZWQYAyABKAsyIi50b2t1bHkuY29tbXVuaXR5LnYxLlRocmVh'
    'ZFJlbW92ZWRIAFINdGhyZWFkUmVtb3ZlZBJICg1yZXBseV9jcmVhdGVkGAQgASgLMiEudG9rdW'
    'x5LmNvbW11bml0eS52MS5SZXBseUNyZWF0ZWRIAFIMcmVwbHlDcmVhdGVkEkgKDXJlcGx5X3Vw'
    'ZGF0ZWQYBSABKAsyIS50b2t1bHkuY29tbXVuaXR5LnYxLlJlcGx5VXBkYXRlZEgAUgxyZXBseV'
    'VwZGF0ZWQSSAoNcmVwbHlfcmVtb3ZlZBgGIAEoCzIhLnRva3VseS5jb21tdW5pdHkudjEuUmVw'
    'bHlSZW1vdmVkSABSDHJlcGx5UmVtb3ZlZBJeChV0aHJlYWRfY291bnRzX2NoYW5nZWQYByABKA'
    'syKC50b2t1bHkuY29tbXVuaXR5LnYxLlRocmVhZENvdW50c0NoYW5nZWRIAFITdGhyZWFkQ291'
    'bnRzQ2hhbmdlZBJRChBjaGFubmVsc19jaGFuZ2VkGAggASgLMiQudG9rdWx5LmNvbW11bml0eS'
    '52MS5DaGFubmVsc0NoYW5nZWRIAFIPY2hhbm5lbHNDaGFuZ2VkEmEKFmNhbGVuZGFyX2V2ZW50'
    'X2NoYW5nZWQYCSABKAsyKS50b2t1bHkuY29tbXVuaXR5LnYxLkNhbGVuZGFyRXZlbnRDaGFuZ2'
    'VkSABSFGNhbGVuZGFyRXZlbnRDaGFuZ2VkElQKEWNvbW11bml0eV9jaGFuZ2VkGAogASgLMiUu'
    'dG9rdWx5LmNvbW11bml0eS52MS5Db21tdW5pdHlDaGFuZ2VkSABSEGNvbW11bml0eUNoYW5nZW'
    'QSVwoSbWVtYmVyc2hpcF9jaGFuZ2VkGAsgASgLMiYudG9rdWx5LmNvbW11bml0eS52MS5NZW1i'
    'ZXJzaGlwQ2hhbmdlZEgAUhFtZW1iZXJzaGlwQ2hhbmdlZBJYChNzdGFmZl9xdWV1ZV9jaGFuZ2'
    'VkGAwgASgLMiYudG9rdWx5LmNvbW11bml0eS52MS5TdGFmZlF1ZXVlQ2hhbmdlZEgAUhFzdGFm'
    'ZlF1ZXVlQ2hhbmdlZBJOCg9hdXRob3JfcmV2ZWFsZWQYDSABKAsyIy50b2t1bHkuY29tbXVuaX'
    'R5LnYxLkF1dGhvclJldmVhbGVkSABSDmF1dGhvclJldmVhbGVkQgcKBWV2ZW50');

@$core.Deprecated('Use threadCreatedDescriptor instead')
const ThreadCreated$json = {
  '1': 'ThreadCreated',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'channel_id', '3': 2, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'thread_id', '3': 3, '4': 1, '5': 9, '10': 'threadId'},
    {
      '1': 'thread',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'thread'
    },
  ],
};

/// Descriptor for `ThreadCreated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List threadCreatedDescriptor = $convert.base64Decode(
    'Cg1UaHJlYWRDcmVhdGVkEiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SWQSHQoKY2'
    'hhbm5lbF9pZBgCIAEoCVIJY2hhbm5lbElkEhsKCXRocmVhZF9pZBgDIAEoCVIIdGhyZWFkSWQS'
    'MwoGdGhyZWFkGAQgASgLMhsudG9rdWx5LmNvbW11bml0eS52MS5UaHJlYWRSBnRocmVhZA==');

@$core.Deprecated('Use threadUpdatedDescriptor instead')
const ThreadUpdated$json = {
  '1': 'ThreadUpdated',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'thread_id', '3': 2, '4': 1, '5': 9, '10': 'threadId'},
    {
      '1': 'thread',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Thread',
      '10': 'thread'
    },
  ],
};

/// Descriptor for `ThreadUpdated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List threadUpdatedDescriptor = $convert.base64Decode(
    'Cg1UaHJlYWRVcGRhdGVkEiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SWQSGwoJdG'
    'hyZWFkX2lkGAIgASgJUgh0aHJlYWRJZBIzCgZ0aHJlYWQYAyABKAsyGy50b2t1bHkuY29tbXVu'
    'aXR5LnYxLlRocmVhZFIGdGhyZWFk');

@$core.Deprecated('Use threadRemovedDescriptor instead')
const ThreadRemoved$json = {
  '1': 'ThreadRemoved',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'channel_id', '3': 2, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'thread_id', '3': 3, '4': 1, '5': 9, '10': 'threadId'},
  ],
};

/// Descriptor for `ThreadRemoved`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List threadRemovedDescriptor = $convert.base64Decode(
    'Cg1UaHJlYWRSZW1vdmVkEiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SWQSHQoKY2'
    'hhbm5lbF9pZBgCIAEoCVIJY2hhbm5lbElkEhsKCXRocmVhZF9pZBgDIAEoCVIIdGhyZWFkSWQ=');

@$core.Deprecated('Use replyCreatedDescriptor instead')
const ReplyCreated$json = {
  '1': 'ReplyCreated',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'thread_id', '3': 2, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'reply_id', '3': 3, '4': 1, '5': 9, '10': 'replyId'},
    {
      '1': 'reply',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Reply',
      '10': 'reply'
    },
    {'1': 'reply_count', '3': 5, '4': 1, '5': 5, '10': 'replyCount'},
  ],
};

/// Descriptor for `ReplyCreated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replyCreatedDescriptor = $convert.base64Decode(
    'CgxSZXBseUNyZWF0ZWQSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZBIbCgl0aH'
    'JlYWRfaWQYAiABKAlSCHRocmVhZElkEhkKCHJlcGx5X2lkGAMgASgJUgdyZXBseUlkEjAKBXJl'
    'cGx5GAQgASgLMhoudG9rdWx5LmNvbW11bml0eS52MS5SZXBseVIFcmVwbHkSHwoLcmVwbHlfY2'
    '91bnQYBSABKAVSCnJlcGx5Q291bnQ=');

@$core.Deprecated('Use replyUpdatedDescriptor instead')
const ReplyUpdated$json = {
  '1': 'ReplyUpdated',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'thread_id', '3': 2, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'reply_id', '3': 3, '4': 1, '5': 9, '10': 'replyId'},
    {
      '1': 'reply',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.Reply',
      '10': 'reply'
    },
  ],
};

/// Descriptor for `ReplyUpdated`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replyUpdatedDescriptor = $convert.base64Decode(
    'CgxSZXBseVVwZGF0ZWQSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZBIbCgl0aH'
    'JlYWRfaWQYAiABKAlSCHRocmVhZElkEhkKCHJlcGx5X2lkGAMgASgJUgdyZXBseUlkEjAKBXJl'
    'cGx5GAQgASgLMhoudG9rdWx5LmNvbW11bml0eS52MS5SZXBseVIFcmVwbHk=');

@$core.Deprecated('Use replyRemovedDescriptor instead')
const ReplyRemoved$json = {
  '1': 'ReplyRemoved',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'thread_id', '3': 2, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'reply_id', '3': 3, '4': 1, '5': 9, '10': 'replyId'},
    {'1': 'reply_count', '3': 4, '4': 1, '5': 5, '10': 'replyCount'},
  ],
};

/// Descriptor for `ReplyRemoved`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replyRemovedDescriptor = $convert.base64Decode(
    'CgxSZXBseVJlbW92ZWQSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZBIbCgl0aH'
    'JlYWRfaWQYAiABKAlSCHRocmVhZElkEhkKCHJlcGx5X2lkGAMgASgJUgdyZXBseUlkEh8KC3Jl'
    'cGx5X2NvdW50GAQgASgFUgpyZXBseUNvdW50');

@$core.Deprecated('Use threadCountsChangedDescriptor instead')
const ThreadCountsChanged$json = {
  '1': 'ThreadCountsChanged',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'thread_id', '3': 2, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'reply_count', '3': 3, '4': 1, '5': 5, '10': 'replyCount'},
    {'1': 'like_count', '3': 4, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'comment_count', '3': 5, '4': 1, '5': 5, '10': 'commentCount'},
  ],
};

/// Descriptor for `ThreadCountsChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List threadCountsChangedDescriptor = $convert.base64Decode(
    'ChNUaHJlYWRDb3VudHNDaGFuZ2VkEiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SW'
    'QSGwoJdGhyZWFkX2lkGAIgASgJUgh0aHJlYWRJZBIfCgtyZXBseV9jb3VudBgDIAEoBVIKcmVw'
    'bHlDb3VudBIdCgpsaWtlX2NvdW50GAQgASgDUglsaWtlQ291bnQSIwoNY29tbWVudF9jb3VudB'
    'gFIAEoBVIMY29tbWVudENvdW50');

@$core.Deprecated('Use channelsChangedDescriptor instead')
const ChannelsChanged$json = {
  '1': 'ChannelsChanged',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
  ],
};

/// Descriptor for `ChannelsChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelsChangedDescriptor = $convert.base64Decode(
    'Cg9DaGFubmVsc0NoYW5nZWQSIQoMY29tbXVuaXR5X2lkGAEgASgJUgtjb21tdW5pdHlJZA==');

@$core.Deprecated('Use calendarEventChangedDescriptor instead')
const CalendarEventChanged$json = {
  '1': 'CalendarEventChanged',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'event_id', '3': 2, '4': 1, '5': 9, '10': 'eventId'},
    {
      '1': 'event',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.community.v1.CalendarEvent',
      '10': 'event'
    },
  ],
};

/// Descriptor for `CalendarEventChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List calendarEventChangedDescriptor = $convert.base64Decode(
    'ChRDYWxlbmRhckV2ZW50Q2hhbmdlZBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eU'
    'lkEhkKCGV2ZW50X2lkGAIgASgJUgdldmVudElkEjgKBWV2ZW50GAMgASgLMiIudG9rdWx5LmNv'
    'bW11bml0eS52MS5DYWxlbmRhckV2ZW50UgVldmVudA==');

@$core.Deprecated('Use communityChangedDescriptor instead')
const CommunityChanged$json = {
  '1': 'CommunityChanged',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {'1': 'member_count', '3': 2, '4': 1, '5': 5, '10': 'memberCount'},
    {'1': 'deleted', '3': 3, '4': 1, '5': 8, '10': 'deleted'},
  ],
};

/// Descriptor for `CommunityChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List communityChangedDescriptor = $convert.base64Decode(
    'ChBDb21tdW5pdHlDaGFuZ2VkEiEKDGNvbW11bml0eV9pZBgBIAEoCVILY29tbXVuaXR5SWQSIQ'
    'oMbWVtYmVyX2NvdW50GAIgASgFUgttZW1iZXJDb3VudBIYCgdkZWxldGVkGAMgASgIUgdkZWxl'
    'dGVk');

@$core.Deprecated('Use membershipChangedDescriptor instead')
const MembershipChanged$json = {
  '1': 'MembershipChanged',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.MembershipStatus',
      '10': 'status'
    },
    {
      '1': 'role',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.community.v1.MemberRole',
      '10': 'role'
    },
    {
      '1': 'timeout_until',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'timeoutUntil'
    },
  ],
};

/// Descriptor for `MembershipChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List membershipChangedDescriptor = $convert.base64Decode(
    'ChFNZW1iZXJzaGlwQ2hhbmdlZBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eUlkEj'
    '0KBnN0YXR1cxgCIAEoDjIlLnRva3VseS5jb21tdW5pdHkudjEuTWVtYmVyc2hpcFN0YXR1c1IG'
    'c3RhdHVzEjMKBHJvbGUYAyABKA4yHy50b2t1bHkuY29tbXVuaXR5LnYxLk1lbWJlclJvbGVSBH'
    'JvbGUSPwoNdGltZW91dF91bnRpbBgEIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBS'
    'DHRpbWVvdXRVbnRpbA==');

@$core.Deprecated('Use staffQueueChangedDescriptor instead')
const StaffQueueChanged$json = {
  '1': 'StaffQueueChanged',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'pending_request_count',
      '3': 2,
      '4': 1,
      '5': 5,
      '10': 'pendingRequestCount'
    },
    {
      '1': 'review_queue_count',
      '3': 3,
      '4': 1,
      '5': 5,
      '10': 'reviewQueueCount'
    },
  ],
};

/// Descriptor for `StaffQueueChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List staffQueueChangedDescriptor = $convert.base64Decode(
    'ChFTdGFmZlF1ZXVlQ2hhbmdlZBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eUlkEj'
    'IKFXBlbmRpbmdfcmVxdWVzdF9jb3VudBgCIAEoBVITcGVuZGluZ1JlcXVlc3RDb3VudBIsChJy'
    'ZXZpZXdfcXVldWVfY291bnQYAyABKAVSEHJldmlld1F1ZXVlQ291bnQ=');

@$core.Deprecated('Use authorRevealedDescriptor instead')
const AuthorRevealed$json = {
  '1': 'AuthorRevealed',
  '2': [
    {'1': 'community_id', '3': 1, '4': 1, '5': 9, '10': 'communityId'},
    {
      '1': 'actor',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'actor'
    },
    {'1': 'thread_id', '3': 3, '4': 1, '5': 9, '10': 'threadId'},
    {'1': 'reply_id', '3': 4, '4': 1, '5': 9, '10': 'replyId'},
    {'1': 'reason', '3': 5, '4': 1, '5': 9, '10': 'reason'},
  ],
};

/// Descriptor for `AuthorRevealed`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List authorRevealedDescriptor = $convert.base64Decode(
    'Cg5BdXRob3JSZXZlYWxlZBIhCgxjb21tdW5pdHlfaWQYASABKAlSC2NvbW11bml0eUlkEjMKBW'
    'FjdG9yGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIFYWN0b3ISGwoJdGhy'
    'ZWFkX2lkGAMgASgJUgh0aHJlYWRJZBIZCghyZXBseV9pZBgEIAEoCVIHcmVwbHlJZBIWCgZyZW'
    'Fzb24YBSABKAlSBnJlYXNvbg==');

const $core.Map<$core.String, $core.dynamic> CommunityServiceBase$json = {
  '1': 'CommunityService',
  '2': [
    {
      '1': 'CreateCommunity',
      '2': '.tokuly.community.v1.CreateCommunityRequest',
      '3': '.tokuly.community.v1.CreateCommunityResponse'
    },
    {
      '1': 'GetCommunity',
      '2': '.tokuly.community.v1.GetCommunityRequest',
      '3': '.tokuly.community.v1.GetCommunityResponse'
    },
    {
      '1': 'UpdateCommunity',
      '2': '.tokuly.community.v1.UpdateCommunityRequest',
      '3': '.tokuly.community.v1.UpdateCommunityResponse'
    },
    {
      '1': 'DeleteCommunity',
      '2': '.tokuly.community.v1.DeleteCommunityRequest',
      '3': '.tokuly.community.v1.DeleteCommunityResponse'
    },
    {
      '1': 'CheckHandle',
      '2': '.tokuly.community.v1.CheckHandleRequest',
      '3': '.tokuly.community.v1.CheckHandleResponse'
    },
    {
      '1': 'TransferOwnership',
      '2': '.tokuly.community.v1.TransferOwnershipRequest',
      '3': '.tokuly.community.v1.TransferOwnershipResponse'
    },
    {
      '1': 'ListMyCommunities',
      '2': '.tokuly.community.v1.ListMyCommunitiesRequest',
      '3': '.tokuly.community.v1.ListMyCommunitiesResponse'
    },
    {
      '1': 'ListUserCommunities',
      '2': '.tokuly.community.v1.ListUserCommunitiesRequest',
      '3': '.tokuly.community.v1.ListUserCommunitiesResponse'
    },
    {
      '1': 'JoinCommunity',
      '2': '.tokuly.community.v1.JoinCommunityRequest',
      '3': '.tokuly.community.v1.JoinCommunityResponse'
    },
    {
      '1': 'PreviewInvite',
      '2': '.tokuly.community.v1.PreviewInviteRequest',
      '3': '.tokuly.community.v1.PreviewInviteResponse'
    },
    {
      '1': 'LeaveCommunity',
      '2': '.tokuly.community.v1.LeaveCommunityRequest',
      '3': '.tokuly.community.v1.LeaveCommunityResponse'
    },
    {
      '1': 'CancelJoinRequest',
      '2': '.tokuly.community.v1.CancelJoinRequestRequest',
      '3': '.tokuly.community.v1.CancelJoinRequestResponse'
    },
    {
      '1': 'ListJoinRequests',
      '2': '.tokuly.community.v1.ListJoinRequestsRequest',
      '3': '.tokuly.community.v1.ListJoinRequestsResponse'
    },
    {
      '1': 'RespondJoinRequest',
      '2': '.tokuly.community.v1.RespondJoinRequestRequest',
      '3': '.tokuly.community.v1.RespondJoinRequestResponse'
    },
    {
      '1': 'ListMembers',
      '2': '.tokuly.community.v1.ListMembersRequest',
      '3': '.tokuly.community.v1.ListMembersResponse'
    },
    {
      '1': 'GetMember',
      '2': '.tokuly.community.v1.GetMemberRequest',
      '3': '.tokuly.community.v1.GetMemberResponse'
    },
    {
      '1': 'SetMemberRole',
      '2': '.tokuly.community.v1.SetMemberRoleRequest',
      '3': '.tokuly.community.v1.SetMemberRoleResponse'
    },
    {
      '1': 'UpdateMembership',
      '2': '.tokuly.community.v1.UpdateMembershipRequest',
      '3': '.tokuly.community.v1.UpdateMembershipResponse'
    },
    {
      '1': 'CreateInvite',
      '2': '.tokuly.community.v1.CreateInviteRequest',
      '3': '.tokuly.community.v1.CreateInviteResponse'
    },
    {
      '1': 'ListInvites',
      '2': '.tokuly.community.v1.ListInvitesRequest',
      '3': '.tokuly.community.v1.ListInvitesResponse'
    },
    {
      '1': 'RevokeInvite',
      '2': '.tokuly.community.v1.RevokeInviteRequest',
      '3': '.tokuly.community.v1.RevokeInviteResponse'
    },
  ],
};

@$core.Deprecated('Use communityServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CommunityServiceBase$messageJson = {
  '.tokuly.community.v1.CreateCommunityRequest': CreateCommunityRequest$json,
  '.tokuly.community.v1.Rule': Rule$json,
  '.tokuly.community.v1.CommunitySettings': CommunitySettings$json,
  '.tokuly.community.v1.CreateCommunityResponse': CreateCommunityResponse$json,
  '.tokuly.community.v1.Community': Community$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.community.v1.CommunityViewer': CommunityViewer$json,
  '.tokuly.community.v1.GetCommunityRequest': GetCommunityRequest$json,
  '.tokuly.community.v1.GetCommunityResponse': GetCommunityResponse$json,
  '.tokuly.community.v1.UpdateCommunityRequest': UpdateCommunityRequest$json,
  '.tokuly.community.v1.StringList': StringList$json,
  '.tokuly.community.v1.RuleList': RuleList$json,
  '.tokuly.community.v1.UpdateCommunityResponse': UpdateCommunityResponse$json,
  '.tokuly.community.v1.DeleteCommunityRequest': DeleteCommunityRequest$json,
  '.tokuly.community.v1.DeleteCommunityResponse': DeleteCommunityResponse$json,
  '.tokuly.community.v1.CheckHandleRequest': CheckHandleRequest$json,
  '.tokuly.community.v1.CheckHandleResponse': CheckHandleResponse$json,
  '.tokuly.community.v1.TransferOwnershipRequest':
      TransferOwnershipRequest$json,
  '.tokuly.community.v1.TransferOwnershipResponse':
      TransferOwnershipResponse$json,
  '.tokuly.community.v1.ListMyCommunitiesRequest':
      ListMyCommunitiesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.community.v1.ListMyCommunitiesResponse':
      ListMyCommunitiesResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.community.v1.ListUserCommunitiesRequest':
      ListUserCommunitiesRequest$json,
  '.tokuly.community.v1.ListUserCommunitiesResponse':
      ListUserCommunitiesResponse$json,
  '.tokuly.community.v1.JoinCommunityRequest': JoinCommunityRequest$json,
  '.tokuly.community.v1.JoinCommunityResponse': JoinCommunityResponse$json,
  '.tokuly.community.v1.PreviewInviteRequest': PreviewInviteRequest$json,
  '.tokuly.community.v1.PreviewInviteResponse': PreviewInviteResponse$json,
  '.tokuly.community.v1.LeaveCommunityRequest': LeaveCommunityRequest$json,
  '.tokuly.community.v1.LeaveCommunityResponse': LeaveCommunityResponse$json,
  '.tokuly.community.v1.CancelJoinRequestRequest':
      CancelJoinRequestRequest$json,
  '.tokuly.community.v1.CancelJoinRequestResponse':
      CancelJoinRequestResponse$json,
  '.tokuly.community.v1.ListJoinRequestsRequest': ListJoinRequestsRequest$json,
  '.tokuly.community.v1.ListJoinRequestsResponse':
      ListJoinRequestsResponse$json,
  '.tokuly.community.v1.JoinRequest': JoinRequest$json,
  '.tokuly.community.v1.JoinAnswer': JoinAnswer$json,
  '.tokuly.community.v1.RespondJoinRequestRequest':
      RespondJoinRequestRequest$json,
  '.tokuly.community.v1.RespondJoinRequestResponse':
      RespondJoinRequestResponse$json,
  '.tokuly.community.v1.Member': Member$json,
  '.tokuly.community.v1.ListMembersRequest': ListMembersRequest$json,
  '.tokuly.community.v1.ListMembersResponse': ListMembersResponse$json,
  '.tokuly.community.v1.GetMemberRequest': GetMemberRequest$json,
  '.tokuly.community.v1.GetMemberResponse': GetMemberResponse$json,
  '.tokuly.community.v1.SetMemberRoleRequest': SetMemberRoleRequest$json,
  '.tokuly.community.v1.SetMemberRoleResponse': SetMemberRoleResponse$json,
  '.tokuly.community.v1.UpdateMembershipRequest': UpdateMembershipRequest$json,
  '.tokuly.community.v1.UpdateMembershipResponse':
      UpdateMembershipResponse$json,
  '.tokuly.community.v1.CreateInviteRequest': CreateInviteRequest$json,
  '.tokuly.community.v1.CreateInviteResponse': CreateInviteResponse$json,
  '.tokuly.community.v1.Invite': Invite$json,
  '.tokuly.community.v1.ListInvitesRequest': ListInvitesRequest$json,
  '.tokuly.community.v1.ListInvitesResponse': ListInvitesResponse$json,
  '.tokuly.community.v1.RevokeInviteRequest': RevokeInviteRequest$json,
  '.tokuly.community.v1.RevokeInviteResponse': RevokeInviteResponse$json,
};

/// Descriptor for `CommunityService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List communityServiceDescriptor = $convert.base64Decode(
    'ChBDb21tdW5pdHlTZXJ2aWNlEmwKD0NyZWF0ZUNvbW11bml0eRIrLnRva3VseS5jb21tdW5pdH'
    'kudjEuQ3JlYXRlQ29tbXVuaXR5UmVxdWVzdBosLnRva3VseS5jb21tdW5pdHkudjEuQ3JlYXRl'
    'Q29tbXVuaXR5UmVzcG9uc2USYwoMR2V0Q29tbXVuaXR5EigudG9rdWx5LmNvbW11bml0eS52MS'
    '5HZXRDb21tdW5pdHlSZXF1ZXN0GikudG9rdWx5LmNvbW11bml0eS52MS5HZXRDb21tdW5pdHlS'
    'ZXNwb25zZRJsCg9VcGRhdGVDb21tdW5pdHkSKy50b2t1bHkuY29tbXVuaXR5LnYxLlVwZGF0ZU'
    'NvbW11bml0eVJlcXVlc3QaLC50b2t1bHkuY29tbXVuaXR5LnYxLlVwZGF0ZUNvbW11bml0eVJl'
    'c3BvbnNlEmwKD0RlbGV0ZUNvbW11bml0eRIrLnRva3VseS5jb21tdW5pdHkudjEuRGVsZXRlQ2'
    '9tbXVuaXR5UmVxdWVzdBosLnRva3VseS5jb21tdW5pdHkudjEuRGVsZXRlQ29tbXVuaXR5UmVz'
    'cG9uc2USYAoLQ2hlY2tIYW5kbGUSJy50b2t1bHkuY29tbXVuaXR5LnYxLkNoZWNrSGFuZGxlUm'
    'VxdWVzdBooLnRva3VseS5jb21tdW5pdHkudjEuQ2hlY2tIYW5kbGVSZXNwb25zZRJyChFUcmFu'
    'c2Zlck93bmVyc2hpcBItLnRva3VseS5jb21tdW5pdHkudjEuVHJhbnNmZXJPd25lcnNoaXBSZX'
    'F1ZXN0Gi4udG9rdWx5LmNvbW11bml0eS52MS5UcmFuc2Zlck93bmVyc2hpcFJlc3BvbnNlEnIK'
    'EUxpc3RNeUNvbW11bml0aWVzEi0udG9rdWx5LmNvbW11bml0eS52MS5MaXN0TXlDb21tdW5pdG'
    'llc1JlcXVlc3QaLi50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RNeUNvbW11bml0aWVzUmVzcG9u'
    'c2USeAoTTGlzdFVzZXJDb21tdW5pdGllcxIvLnRva3VseS5jb21tdW5pdHkudjEuTGlzdFVzZX'
    'JDb21tdW5pdGllc1JlcXVlc3QaMC50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RVc2VyQ29tbXVu'
    'aXRpZXNSZXNwb25zZRJmCg1Kb2luQ29tbXVuaXR5EikudG9rdWx5LmNvbW11bml0eS52MS5Kb2'
    'luQ29tbXVuaXR5UmVxdWVzdBoqLnRva3VseS5jb21tdW5pdHkudjEuSm9pbkNvbW11bml0eVJl'
    'c3BvbnNlEmYKDVByZXZpZXdJbnZpdGUSKS50b2t1bHkuY29tbXVuaXR5LnYxLlByZXZpZXdJbn'
    'ZpdGVSZXF1ZXN0GioudG9rdWx5LmNvbW11bml0eS52MS5QcmV2aWV3SW52aXRlUmVzcG9uc2US'
    'aQoOTGVhdmVDb21tdW5pdHkSKi50b2t1bHkuY29tbXVuaXR5LnYxLkxlYXZlQ29tbXVuaXR5Um'
    'VxdWVzdBorLnRva3VseS5jb21tdW5pdHkudjEuTGVhdmVDb21tdW5pdHlSZXNwb25zZRJyChFD'
    'YW5jZWxKb2luUmVxdWVzdBItLnRva3VseS5jb21tdW5pdHkudjEuQ2FuY2VsSm9pblJlcXVlc3'
    'RSZXF1ZXN0Gi4udG9rdWx5LmNvbW11bml0eS52MS5DYW5jZWxKb2luUmVxdWVzdFJlc3BvbnNl'
    'Em8KEExpc3RKb2luUmVxdWVzdHMSLC50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RKb2luUmVxdW'
    'VzdHNSZXF1ZXN0Gi0udG9rdWx5LmNvbW11bml0eS52MS5MaXN0Sm9pblJlcXVlc3RzUmVzcG9u'
    'c2USdQoSUmVzcG9uZEpvaW5SZXF1ZXN0Ei4udG9rdWx5LmNvbW11bml0eS52MS5SZXNwb25kSm'
    '9pblJlcXVlc3RSZXF1ZXN0Gi8udG9rdWx5LmNvbW11bml0eS52MS5SZXNwb25kSm9pblJlcXVl'
    'c3RSZXNwb25zZRJgCgtMaXN0TWVtYmVycxInLnRva3VseS5jb21tdW5pdHkudjEuTGlzdE1lbW'
    'JlcnNSZXF1ZXN0GigudG9rdWx5LmNvbW11bml0eS52MS5MaXN0TWVtYmVyc1Jlc3BvbnNlEloK'
    'CUdldE1lbWJlchIlLnRva3VseS5jb21tdW5pdHkudjEuR2V0TWVtYmVyUmVxdWVzdBomLnRva3'
    'VseS5jb21tdW5pdHkudjEuR2V0TWVtYmVyUmVzcG9uc2USZgoNU2V0TWVtYmVyUm9sZRIpLnRv'
    'a3VseS5jb21tdW5pdHkudjEuU2V0TWVtYmVyUm9sZVJlcXVlc3QaKi50b2t1bHkuY29tbXVuaX'
    'R5LnYxLlNldE1lbWJlclJvbGVSZXNwb25zZRJvChBVcGRhdGVNZW1iZXJzaGlwEiwudG9rdWx5'
    'LmNvbW11bml0eS52MS5VcGRhdGVNZW1iZXJzaGlwUmVxdWVzdBotLnRva3VseS5jb21tdW5pdH'
    'kudjEuVXBkYXRlTWVtYmVyc2hpcFJlc3BvbnNlEmMKDENyZWF0ZUludml0ZRIoLnRva3VseS5j'
    'b21tdW5pdHkudjEuQ3JlYXRlSW52aXRlUmVxdWVzdBopLnRva3VseS5jb21tdW5pdHkudjEuQ3'
    'JlYXRlSW52aXRlUmVzcG9uc2USYAoLTGlzdEludml0ZXMSJy50b2t1bHkuY29tbXVuaXR5LnYx'
    'Lkxpc3RJbnZpdGVzUmVxdWVzdBooLnRva3VseS5jb21tdW5pdHkudjEuTGlzdEludml0ZXNSZX'
    'Nwb25zZRJjCgxSZXZva2VJbnZpdGUSKC50b2t1bHkuY29tbXVuaXR5LnYxLlJldm9rZUludml0'
    'ZVJlcXVlc3QaKS50b2t1bHkuY29tbXVuaXR5LnYxLlJldm9rZUludml0ZVJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> CommunityBoardServiceBase$json = {
  '1': 'CommunityBoardService',
  '2': [
    {
      '1': 'CreateChannel',
      '2': '.tokuly.community.v1.CreateChannelRequest',
      '3': '.tokuly.community.v1.CreateChannelResponse'
    },
    {
      '1': 'UpdateChannel',
      '2': '.tokuly.community.v1.UpdateChannelRequest',
      '3': '.tokuly.community.v1.UpdateChannelResponse'
    },
    {
      '1': 'DeleteChannel',
      '2': '.tokuly.community.v1.DeleteChannelRequest',
      '3': '.tokuly.community.v1.DeleteChannelResponse'
    },
    {
      '1': 'ReorderChannels',
      '2': '.tokuly.community.v1.ReorderChannelsRequest',
      '3': '.tokuly.community.v1.ReorderChannelsResponse'
    },
    {
      '1': 'ListChannels',
      '2': '.tokuly.community.v1.ListChannelsRequest',
      '3': '.tokuly.community.v1.ListChannelsResponse'
    },
    {
      '1': 'CreateThread',
      '2': '.tokuly.community.v1.CreateThreadRequest',
      '3': '.tokuly.community.v1.CreateThreadResponse'
    },
    {
      '1': 'GetThread',
      '2': '.tokuly.community.v1.GetThreadRequest',
      '3': '.tokuly.community.v1.GetThreadResponse'
    },
    {
      '1': 'UpdateThread',
      '2': '.tokuly.community.v1.UpdateThreadRequest',
      '3': '.tokuly.community.v1.UpdateThreadResponse'
    },
    {
      '1': 'DeleteThread',
      '2': '.tokuly.community.v1.DeleteThreadRequest',
      '3': '.tokuly.community.v1.DeleteThreadResponse'
    },
    {
      '1': 'ListThreads',
      '2': '.tokuly.community.v1.ListThreadsRequest',
      '3': '.tokuly.community.v1.ListThreadsResponse'
    },
    {
      '1': 'ListAnnouncements',
      '2': '.tokuly.community.v1.ListAnnouncementsRequest',
      '3': '.tokuly.community.v1.ListAnnouncementsResponse'
    },
    {
      '1': 'ListFollowedThreads',
      '2': '.tokuly.community.v1.ListFollowedThreadsRequest',
      '3': '.tokuly.community.v1.ListFollowedThreadsResponse'
    },
    {
      '1': 'PinThread',
      '2': '.tokuly.community.v1.PinThreadRequest',
      '3': '.tokuly.community.v1.PinThreadResponse'
    },
    {
      '1': 'LockThread',
      '2': '.tokuly.community.v1.LockThreadRequest',
      '3': '.tokuly.community.v1.LockThreadResponse'
    },
    {
      '1': 'SetAnnouncement',
      '2': '.tokuly.community.v1.SetAnnouncementRequest',
      '3': '.tokuly.community.v1.SetAnnouncementResponse'
    },
    {
      '1': 'SetThreadFollow',
      '2': '.tokuly.community.v1.SetThreadFollowRequest',
      '3': '.tokuly.community.v1.SetThreadFollowResponse'
    },
    {
      '1': 'MarkRead',
      '2': '.tokuly.community.v1.MarkReadRequest',
      '3': '.tokuly.community.v1.MarkReadResponse'
    },
    {
      '1': 'VotePoll',
      '2': '.tokuly.community.v1.VotePollRequest',
      '3': '.tokuly.community.v1.VotePollResponse'
    },
    {
      '1': 'ClosePoll',
      '2': '.tokuly.community.v1.ClosePollRequest',
      '3': '.tokuly.community.v1.ClosePollResponse'
    },
    {
      '1': 'CreateReply',
      '2': '.tokuly.community.v1.CreateReplyRequest',
      '3': '.tokuly.community.v1.CreateReplyResponse'
    },
    {
      '1': 'GetReply',
      '2': '.tokuly.community.v1.GetReplyRequest',
      '3': '.tokuly.community.v1.GetReplyResponse'
    },
    {
      '1': 'UpdateReply',
      '2': '.tokuly.community.v1.UpdateReplyRequest',
      '3': '.tokuly.community.v1.UpdateReplyResponse'
    },
    {
      '1': 'DeleteReply',
      '2': '.tokuly.community.v1.DeleteReplyRequest',
      '3': '.tokuly.community.v1.DeleteReplyResponse'
    },
    {
      '1': 'ListReplies',
      '2': '.tokuly.community.v1.ListRepliesRequest',
      '3': '.tokuly.community.v1.ListRepliesResponse'
    },
  ],
};

@$core.Deprecated('Use communityBoardServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CommunityBoardServiceBase$messageJson = {
  '.tokuly.community.v1.CreateChannelRequest': CreateChannelRequest$json,
  '.tokuly.community.v1.CreateChannelResponse': CreateChannelResponse$json,
  '.tokuly.community.v1.Channel': Channel$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.community.v1.UpdateChannelRequest': UpdateChannelRequest$json,
  '.tokuly.community.v1.UpdateChannelResponse': UpdateChannelResponse$json,
  '.tokuly.community.v1.DeleteChannelRequest': DeleteChannelRequest$json,
  '.tokuly.community.v1.DeleteChannelResponse': DeleteChannelResponse$json,
  '.tokuly.community.v1.ReorderChannelsRequest': ReorderChannelsRequest$json,
  '.tokuly.community.v1.ReorderChannelsResponse': ReorderChannelsResponse$json,
  '.tokuly.community.v1.ListChannelsRequest': ListChannelsRequest$json,
  '.tokuly.community.v1.ListChannelsResponse': ListChannelsResponse$json,
  '.tokuly.community.v1.CreateThreadRequest': CreateThreadRequest$json,
  '.tokuly.community.v1.PollInput': PollInput$json,
  '.tokuly.community.v1.CreateThreadResponse': CreateThreadResponse$json,
  '.tokuly.community.v1.Thread': Thread$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.community.v1.Pseudonym': Pseudonym$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.community.v1.Mention': Mention$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.community.v1.Poll': Poll$json,
  '.tokuly.community.v1.PollOption': PollOption$json,
  '.tokuly.community.v1.ThreadViewer': ThreadViewer$json,
  '.tokuly.community.v1.GetThreadRequest': GetThreadRequest$json,
  '.tokuly.community.v1.GetThreadResponse': GetThreadResponse$json,
  '.tokuly.community.v1.UpdateThreadRequest': UpdateThreadRequest$json,
  '.tokuly.community.v1.StringList': StringList$json,
  '.tokuly.community.v1.UpdateThreadResponse': UpdateThreadResponse$json,
  '.tokuly.community.v1.DeleteThreadRequest': DeleteThreadRequest$json,
  '.tokuly.community.v1.DeleteThreadResponse': DeleteThreadResponse$json,
  '.tokuly.community.v1.ListThreadsRequest': ListThreadsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.community.v1.ListThreadsResponse': ListThreadsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.community.v1.ListAnnouncementsRequest':
      ListAnnouncementsRequest$json,
  '.tokuly.community.v1.ListAnnouncementsResponse':
      ListAnnouncementsResponse$json,
  '.tokuly.community.v1.ListFollowedThreadsRequest':
      ListFollowedThreadsRequest$json,
  '.tokuly.community.v1.ListFollowedThreadsResponse':
      ListFollowedThreadsResponse$json,
  '.tokuly.community.v1.PinThreadRequest': PinThreadRequest$json,
  '.tokuly.community.v1.PinThreadResponse': PinThreadResponse$json,
  '.tokuly.community.v1.LockThreadRequest': LockThreadRequest$json,
  '.tokuly.community.v1.LockThreadResponse': LockThreadResponse$json,
  '.tokuly.community.v1.SetAnnouncementRequest': SetAnnouncementRequest$json,
  '.tokuly.community.v1.SetAnnouncementResponse': SetAnnouncementResponse$json,
  '.tokuly.community.v1.SetThreadFollowRequest': SetThreadFollowRequest$json,
  '.tokuly.community.v1.SetThreadFollowResponse': SetThreadFollowResponse$json,
  '.tokuly.community.v1.MarkReadRequest': MarkReadRequest$json,
  '.tokuly.community.v1.MarkReadResponse': MarkReadResponse$json,
  '.tokuly.community.v1.VotePollRequest': VotePollRequest$json,
  '.tokuly.community.v1.VotePollResponse': VotePollResponse$json,
  '.tokuly.community.v1.ClosePollRequest': ClosePollRequest$json,
  '.tokuly.community.v1.ClosePollResponse': ClosePollResponse$json,
  '.tokuly.community.v1.CreateReplyRequest': CreateReplyRequest$json,
  '.tokuly.community.v1.CreateReplyResponse': CreateReplyResponse$json,
  '.tokuly.community.v1.Reply': Reply$json,
  '.tokuly.community.v1.QuotedReply': QuotedReply$json,
  '.tokuly.community.v1.ReplyViewer': ReplyViewer$json,
  '.tokuly.community.v1.GetReplyRequest': GetReplyRequest$json,
  '.tokuly.community.v1.GetReplyResponse': GetReplyResponse$json,
  '.tokuly.community.v1.UpdateReplyRequest': UpdateReplyRequest$json,
  '.tokuly.community.v1.UpdateReplyResponse': UpdateReplyResponse$json,
  '.tokuly.community.v1.DeleteReplyRequest': DeleteReplyRequest$json,
  '.tokuly.community.v1.DeleteReplyResponse': DeleteReplyResponse$json,
  '.tokuly.community.v1.ListRepliesRequest': ListRepliesRequest$json,
  '.tokuly.community.v1.ListRepliesResponse': ListRepliesResponse$json,
};

/// Descriptor for `CommunityBoardService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List communityBoardServiceDescriptor = $convert.base64Decode(
    'ChVDb21tdW5pdHlCb2FyZFNlcnZpY2USZgoNQ3JlYXRlQ2hhbm5lbBIpLnRva3VseS5jb21tdW'
    '5pdHkudjEuQ3JlYXRlQ2hhbm5lbFJlcXVlc3QaKi50b2t1bHkuY29tbXVuaXR5LnYxLkNyZWF0'
    'ZUNoYW5uZWxSZXNwb25zZRJmCg1VcGRhdGVDaGFubmVsEikudG9rdWx5LmNvbW11bml0eS52MS'
    '5VcGRhdGVDaGFubmVsUmVxdWVzdBoqLnRva3VseS5jb21tdW5pdHkudjEuVXBkYXRlQ2hhbm5l'
    'bFJlc3BvbnNlEmYKDURlbGV0ZUNoYW5uZWwSKS50b2t1bHkuY29tbXVuaXR5LnYxLkRlbGV0ZU'
    'NoYW5uZWxSZXF1ZXN0GioudG9rdWx5LmNvbW11bml0eS52MS5EZWxldGVDaGFubmVsUmVzcG9u'
    'c2USbAoPUmVvcmRlckNoYW5uZWxzEisudG9rdWx5LmNvbW11bml0eS52MS5SZW9yZGVyQ2hhbm'
    '5lbHNSZXF1ZXN0GiwudG9rdWx5LmNvbW11bml0eS52MS5SZW9yZGVyQ2hhbm5lbHNSZXNwb25z'
    'ZRJjCgxMaXN0Q2hhbm5lbHMSKC50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RDaGFubmVsc1JlcX'
    'Vlc3QaKS50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RDaGFubmVsc1Jlc3BvbnNlEmMKDENyZWF0'
    'ZVRocmVhZBIoLnRva3VseS5jb21tdW5pdHkudjEuQ3JlYXRlVGhyZWFkUmVxdWVzdBopLnRva3'
    'VseS5jb21tdW5pdHkudjEuQ3JlYXRlVGhyZWFkUmVzcG9uc2USWgoJR2V0VGhyZWFkEiUudG9r'
    'dWx5LmNvbW11bml0eS52MS5HZXRUaHJlYWRSZXF1ZXN0GiYudG9rdWx5LmNvbW11bml0eS52MS'
    '5HZXRUaHJlYWRSZXNwb25zZRJjCgxVcGRhdGVUaHJlYWQSKC50b2t1bHkuY29tbXVuaXR5LnYx'
    'LlVwZGF0ZVRocmVhZFJlcXVlc3QaKS50b2t1bHkuY29tbXVuaXR5LnYxLlVwZGF0ZVRocmVhZF'
    'Jlc3BvbnNlEmMKDERlbGV0ZVRocmVhZBIoLnRva3VseS5jb21tdW5pdHkudjEuRGVsZXRlVGhy'
    'ZWFkUmVxdWVzdBopLnRva3VseS5jb21tdW5pdHkudjEuRGVsZXRlVGhyZWFkUmVzcG9uc2USYA'
    'oLTGlzdFRocmVhZHMSJy50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RUaHJlYWRzUmVxdWVzdBoo'
    'LnRva3VseS5jb21tdW5pdHkudjEuTGlzdFRocmVhZHNSZXNwb25zZRJyChFMaXN0QW5ub3VuY2'
    'VtZW50cxItLnRva3VseS5jb21tdW5pdHkudjEuTGlzdEFubm91bmNlbWVudHNSZXF1ZXN0Gi4u'
    'dG9rdWx5LmNvbW11bml0eS52MS5MaXN0QW5ub3VuY2VtZW50c1Jlc3BvbnNlEngKE0xpc3RGb2'
    'xsb3dlZFRocmVhZHMSLy50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RGb2xsb3dlZFRocmVhZHNS'
    'ZXF1ZXN0GjAudG9rdWx5LmNvbW11bml0eS52MS5MaXN0Rm9sbG93ZWRUaHJlYWRzUmVzcG9uc2'
    'USWgoJUGluVGhyZWFkEiUudG9rdWx5LmNvbW11bml0eS52MS5QaW5UaHJlYWRSZXF1ZXN0GiYu'
    'dG9rdWx5LmNvbW11bml0eS52MS5QaW5UaHJlYWRSZXNwb25zZRJdCgpMb2NrVGhyZWFkEiYudG'
    '9rdWx5LmNvbW11bml0eS52MS5Mb2NrVGhyZWFkUmVxdWVzdBonLnRva3VseS5jb21tdW5pdHku'
    'djEuTG9ja1RocmVhZFJlc3BvbnNlEmwKD1NldEFubm91bmNlbWVudBIrLnRva3VseS5jb21tdW'
    '5pdHkudjEuU2V0QW5ub3VuY2VtZW50UmVxdWVzdBosLnRva3VseS5jb21tdW5pdHkudjEuU2V0'
    'QW5ub3VuY2VtZW50UmVzcG9uc2USbAoPU2V0VGhyZWFkRm9sbG93EisudG9rdWx5LmNvbW11bm'
    'l0eS52MS5TZXRUaHJlYWRGb2xsb3dSZXF1ZXN0GiwudG9rdWx5LmNvbW11bml0eS52MS5TZXRU'
    'aHJlYWRGb2xsb3dSZXNwb25zZRJXCghNYXJrUmVhZBIkLnRva3VseS5jb21tdW5pdHkudjEuTW'
    'Fya1JlYWRSZXF1ZXN0GiUudG9rdWx5LmNvbW11bml0eS52MS5NYXJrUmVhZFJlc3BvbnNlElcK'
    'CFZvdGVQb2xsEiQudG9rdWx5LmNvbW11bml0eS52MS5Wb3RlUG9sbFJlcXVlc3QaJS50b2t1bH'
    'kuY29tbXVuaXR5LnYxLlZvdGVQb2xsUmVzcG9uc2USWgoJQ2xvc2VQb2xsEiUudG9rdWx5LmNv'
    'bW11bml0eS52MS5DbG9zZVBvbGxSZXF1ZXN0GiYudG9rdWx5LmNvbW11bml0eS52MS5DbG9zZV'
    'BvbGxSZXNwb25zZRJgCgtDcmVhdGVSZXBseRInLnRva3VseS5jb21tdW5pdHkudjEuQ3JlYXRl'
    'UmVwbHlSZXF1ZXN0GigudG9rdWx5LmNvbW11bml0eS52MS5DcmVhdGVSZXBseVJlc3BvbnNlEl'
    'cKCEdldFJlcGx5EiQudG9rdWx5LmNvbW11bml0eS52MS5HZXRSZXBseVJlcXVlc3QaJS50b2t1'
    'bHkuY29tbXVuaXR5LnYxLkdldFJlcGx5UmVzcG9uc2USYAoLVXBkYXRlUmVwbHkSJy50b2t1bH'
    'kuY29tbXVuaXR5LnYxLlVwZGF0ZVJlcGx5UmVxdWVzdBooLnRva3VseS5jb21tdW5pdHkudjEu'
    'VXBkYXRlUmVwbHlSZXNwb25zZRJgCgtEZWxldGVSZXBseRInLnRva3VseS5jb21tdW5pdHkudj'
    'EuRGVsZXRlUmVwbHlSZXF1ZXN0GigudG9rdWx5LmNvbW11bml0eS52MS5EZWxldGVSZXBseVJl'
    'c3BvbnNlEmAKC0xpc3RSZXBsaWVzEicudG9rdWx5LmNvbW11bml0eS52MS5MaXN0UmVwbGllc1'
    'JlcXVlc3QaKC50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RSZXBsaWVzUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic>
    CommunityModerationServiceBase$json = {
  '1': 'CommunityModerationService',
  '2': [
    {
      '1': 'RemoveMember',
      '2': '.tokuly.community.v1.RemoveMemberRequest',
      '3': '.tokuly.community.v1.RemoveMemberResponse'
    },
    {
      '1': 'BanMember',
      '2': '.tokuly.community.v1.BanMemberRequest',
      '3': '.tokuly.community.v1.BanMemberResponse'
    },
    {
      '1': 'UnbanMember',
      '2': '.tokuly.community.v1.UnbanMemberRequest',
      '3': '.tokuly.community.v1.UnbanMemberResponse'
    },
    {
      '1': 'ListBans',
      '2': '.tokuly.community.v1.ListBansRequest',
      '3': '.tokuly.community.v1.ListBansResponse'
    },
    {
      '1': 'TimeoutMember',
      '2': '.tokuly.community.v1.TimeoutMemberRequest',
      '3': '.tokuly.community.v1.TimeoutMemberResponse'
    },
    {
      '1': 'ClearTimeout',
      '2': '.tokuly.community.v1.ClearTimeoutRequest',
      '3': '.tokuly.community.v1.ClearTimeoutResponse'
    },
    {
      '1': 'GetSafetySettings',
      '2': '.tokuly.community.v1.GetSafetySettingsRequest',
      '3': '.tokuly.community.v1.GetSafetySettingsResponse'
    },
    {
      '1': 'UpdateSafetySettings',
      '2': '.tokuly.community.v1.UpdateSafetySettingsRequest',
      '3': '.tokuly.community.v1.UpdateSafetySettingsResponse'
    },
    {
      '1': 'SetSlowMode',
      '2': '.tokuly.community.v1.SetSlowModeRequest',
      '3': '.tokuly.community.v1.SetSlowModeResponse'
    },
    {
      '1': 'ListReviewQueue',
      '2': '.tokuly.community.v1.ListReviewQueueRequest',
      '3': '.tokuly.community.v1.ListReviewQueueResponse'
    },
    {
      '1': 'ReviewPost',
      '2': '.tokuly.community.v1.ReviewPostRequest',
      '3': '.tokuly.community.v1.ReviewPostResponse'
    },
    {
      '1': 'RevealAuthor',
      '2': '.tokuly.community.v1.RevealAuthorRequest',
      '3': '.tokuly.community.v1.RevealAuthorResponse'
    },
    {
      '1': 'GetContentHistory',
      '2': '.tokuly.community.v1.GetContentHistoryRequest',
      '3': '.tokuly.community.v1.GetContentHistoryResponse'
    },
    {
      '1': 'ListModerationLog',
      '2': '.tokuly.community.v1.ListModerationLogRequest',
      '3': '.tokuly.community.v1.ListModerationLogResponse'
    },
  ],
};

@$core.Deprecated('Use communityModerationServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CommunityModerationServiceBase$messageJson = {
  '.tokuly.community.v1.RemoveMemberRequest': RemoveMemberRequest$json,
  '.tokuly.community.v1.RemoveMemberResponse': RemoveMemberResponse$json,
  '.tokuly.community.v1.BanMemberRequest': BanMemberRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.community.v1.BanMemberResponse': BanMemberResponse$json,
  '.tokuly.community.v1.Ban': Ban$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.community.v1.UnbanMemberRequest': UnbanMemberRequest$json,
  '.tokuly.community.v1.UnbanMemberResponse': UnbanMemberResponse$json,
  '.tokuly.community.v1.ListBansRequest': ListBansRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.community.v1.ListBansResponse': ListBansResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.community.v1.TimeoutMemberRequest': TimeoutMemberRequest$json,
  '.tokuly.community.v1.TimeoutMemberResponse': TimeoutMemberResponse$json,
  '.tokuly.community.v1.Member': Member$json,
  '.tokuly.community.v1.ClearTimeoutRequest': ClearTimeoutRequest$json,
  '.tokuly.community.v1.ClearTimeoutResponse': ClearTimeoutResponse$json,
  '.tokuly.community.v1.GetSafetySettingsRequest':
      GetSafetySettingsRequest$json,
  '.tokuly.community.v1.GetSafetySettingsResponse':
      GetSafetySettingsResponse$json,
  '.tokuly.community.v1.SafetySettings': SafetySettings$json,
  '.tokuly.community.v1.UpdateSafetySettingsRequest':
      UpdateSafetySettingsRequest$json,
  '.tokuly.community.v1.StringList': StringList$json,
  '.tokuly.community.v1.UpdateSafetySettingsResponse':
      UpdateSafetySettingsResponse$json,
  '.tokuly.community.v1.SetSlowModeRequest': SetSlowModeRequest$json,
  '.tokuly.community.v1.SetSlowModeResponse': SetSlowModeResponse$json,
  '.tokuly.community.v1.Channel': Channel$json,
  '.tokuly.community.v1.ListReviewQueueRequest': ListReviewQueueRequest$json,
  '.tokuly.community.v1.ListReviewQueueResponse': ListReviewQueueResponse$json,
  '.tokuly.community.v1.ReviewItem': ReviewItem$json,
  '.tokuly.community.v1.Thread': Thread$json,
  '.tokuly.community.v1.Pseudonym': Pseudonym$json,
  '.tokuly.common.v1.LocalizedText': $0.LocalizedText$json,
  '.tokuly.community.v1.Mention': Mention$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.community.v1.Poll': Poll$json,
  '.tokuly.community.v1.PollOption': PollOption$json,
  '.tokuly.community.v1.ThreadViewer': ThreadViewer$json,
  '.tokuly.community.v1.Reply': Reply$json,
  '.tokuly.community.v1.QuotedReply': QuotedReply$json,
  '.tokuly.community.v1.ReplyViewer': ReplyViewer$json,
  '.tokuly.community.v1.ReviewPostRequest': ReviewPostRequest$json,
  '.tokuly.community.v1.PostRef': PostRef$json,
  '.tokuly.community.v1.ReviewPostResponse': ReviewPostResponse$json,
  '.tokuly.community.v1.RevealAuthorRequest': RevealAuthorRequest$json,
  '.tokuly.community.v1.RevealAuthorResponse': RevealAuthorResponse$json,
  '.tokuly.community.v1.GetContentHistoryRequest':
      GetContentHistoryRequest$json,
  '.tokuly.community.v1.ContentRef': ContentRef$json,
  '.tokuly.community.v1.GetContentHistoryResponse':
      GetContentHistoryResponse$json,
  '.tokuly.community.v1.CalendarEvent': CalendarEvent$json,
  '.tokuly.community.v1.EventPlace': EventPlace$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.community.v1.CalendarEventViewer': CalendarEventViewer$json,
  '.tokuly.community.v1.ContentRevision': ContentRevision$json,
  '.tokuly.community.v1.ListModerationLogRequest':
      ListModerationLogRequest$json,
  '.tokuly.community.v1.ListModerationLogResponse':
      ListModerationLogResponse$json,
  '.tokuly.community.v1.ModerationLogEntry': ModerationLogEntry$json,
  '.tokuly.community.v1.ModerationLogEntry.DetailsEntry':
      ModerationLogEntry_DetailsEntry$json,
};

/// Descriptor for `CommunityModerationService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List communityModerationServiceDescriptor = $convert.base64Decode(
    'ChpDb21tdW5pdHlNb2RlcmF0aW9uU2VydmljZRJjCgxSZW1vdmVNZW1iZXISKC50b2t1bHkuY2'
    '9tbXVuaXR5LnYxLlJlbW92ZU1lbWJlclJlcXVlc3QaKS50b2t1bHkuY29tbXVuaXR5LnYxLlJl'
    'bW92ZU1lbWJlclJlc3BvbnNlEloKCUJhbk1lbWJlchIlLnRva3VseS5jb21tdW5pdHkudjEuQm'
    'FuTWVtYmVyUmVxdWVzdBomLnRva3VseS5jb21tdW5pdHkudjEuQmFuTWVtYmVyUmVzcG9uc2US'
    'YAoLVW5iYW5NZW1iZXISJy50b2t1bHkuY29tbXVuaXR5LnYxLlVuYmFuTWVtYmVyUmVxdWVzdB'
    'ooLnRva3VseS5jb21tdW5pdHkudjEuVW5iYW5NZW1iZXJSZXNwb25zZRJXCghMaXN0QmFucxIk'
    'LnRva3VseS5jb21tdW5pdHkudjEuTGlzdEJhbnNSZXF1ZXN0GiUudG9rdWx5LmNvbW11bml0eS'
    '52MS5MaXN0QmFuc1Jlc3BvbnNlEmYKDVRpbWVvdXRNZW1iZXISKS50b2t1bHkuY29tbXVuaXR5'
    'LnYxLlRpbWVvdXRNZW1iZXJSZXF1ZXN0GioudG9rdWx5LmNvbW11bml0eS52MS5UaW1lb3V0TW'
    'VtYmVyUmVzcG9uc2USYwoMQ2xlYXJUaW1lb3V0EigudG9rdWx5LmNvbW11bml0eS52MS5DbGVh'
    'clRpbWVvdXRSZXF1ZXN0GikudG9rdWx5LmNvbW11bml0eS52MS5DbGVhclRpbWVvdXRSZXNwb2'
    '5zZRJyChFHZXRTYWZldHlTZXR0aW5ncxItLnRva3VseS5jb21tdW5pdHkudjEuR2V0U2FmZXR5'
    'U2V0dGluZ3NSZXF1ZXN0Gi4udG9rdWx5LmNvbW11bml0eS52MS5HZXRTYWZldHlTZXR0aW5nc1'
    'Jlc3BvbnNlEnsKFFVwZGF0ZVNhZmV0eVNldHRpbmdzEjAudG9rdWx5LmNvbW11bml0eS52MS5V'
    'cGRhdGVTYWZldHlTZXR0aW5nc1JlcXVlc3QaMS50b2t1bHkuY29tbXVuaXR5LnYxLlVwZGF0ZV'
    'NhZmV0eVNldHRpbmdzUmVzcG9uc2USYAoLU2V0U2xvd01vZGUSJy50b2t1bHkuY29tbXVuaXR5'
    'LnYxLlNldFNsb3dNb2RlUmVxdWVzdBooLnRva3VseS5jb21tdW5pdHkudjEuU2V0U2xvd01vZG'
    'VSZXNwb25zZRJsCg9MaXN0UmV2aWV3UXVldWUSKy50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RS'
    'ZXZpZXdRdWV1ZVJlcXVlc3QaLC50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RSZXZpZXdRdWV1ZV'
    'Jlc3BvbnNlEl0KClJldmlld1Bvc3QSJi50b2t1bHkuY29tbXVuaXR5LnYxLlJldmlld1Bvc3RS'
    'ZXF1ZXN0GicudG9rdWx5LmNvbW11bml0eS52MS5SZXZpZXdQb3N0UmVzcG9uc2USYwoMUmV2ZW'
    'FsQXV0aG9yEigudG9rdWx5LmNvbW11bml0eS52MS5SZXZlYWxBdXRob3JSZXF1ZXN0GikudG9r'
    'dWx5LmNvbW11bml0eS52MS5SZXZlYWxBdXRob3JSZXNwb25zZRJyChFHZXRDb250ZW50SGlzdG'
    '9yeRItLnRva3VseS5jb21tdW5pdHkudjEuR2V0Q29udGVudEhpc3RvcnlSZXF1ZXN0Gi4udG9r'
    'dWx5LmNvbW11bml0eS52MS5HZXRDb250ZW50SGlzdG9yeVJlc3BvbnNlEnIKEUxpc3RNb2Rlcm'
    'F0aW9uTG9nEi0udG9rdWx5LmNvbW11bml0eS52MS5MaXN0TW9kZXJhdGlvbkxvZ1JlcXVlc3Qa'
    'Li50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RNb2RlcmF0aW9uTG9nUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> CommunityEventServiceBase$json = {
  '1': 'CommunityEventService',
  '2': [
    {
      '1': 'CreateEvent',
      '2': '.tokuly.community.v1.CreateEventRequest',
      '3': '.tokuly.community.v1.CreateEventResponse'
    },
    {
      '1': 'UpdateEvent',
      '2': '.tokuly.community.v1.UpdateEventRequest',
      '3': '.tokuly.community.v1.UpdateEventResponse'
    },
    {
      '1': 'CancelEvent',
      '2': '.tokuly.community.v1.CancelEventRequest',
      '3': '.tokuly.community.v1.CancelEventResponse'
    },
    {
      '1': 'DeleteEvent',
      '2': '.tokuly.community.v1.DeleteEventRequest',
      '3': '.tokuly.community.v1.DeleteEventResponse'
    },
    {
      '1': 'GetEvent',
      '2': '.tokuly.community.v1.GetEventRequest',
      '3': '.tokuly.community.v1.GetEventResponse'
    },
    {
      '1': 'ListEvents',
      '2': '.tokuly.community.v1.ListEventsRequest',
      '3': '.tokuly.community.v1.ListEventsResponse'
    },
    {
      '1': 'ListMyEvents',
      '2': '.tokuly.community.v1.ListMyEventsRequest',
      '3': '.tokuly.community.v1.ListMyEventsResponse'
    },
    {
      '1': 'Rsvp',
      '2': '.tokuly.community.v1.RsvpRequest',
      '3': '.tokuly.community.v1.RsvpResponse'
    },
    {
      '1': 'ListAttendees',
      '2': '.tokuly.community.v1.ListAttendeesRequest',
      '3': '.tokuly.community.v1.ListAttendeesResponse'
    },
    {
      '1': 'GetCheckInCode',
      '2': '.tokuly.community.v1.GetCheckInCodeRequest',
      '3': '.tokuly.community.v1.GetCheckInCodeResponse'
    },
    {
      '1': 'CheckIn',
      '2': '.tokuly.community.v1.CheckInRequest',
      '3': '.tokuly.community.v1.CheckInResponse'
    },
    {
      '1': 'CheckInAttendee',
      '2': '.tokuly.community.v1.CheckInAttendeeRequest',
      '3': '.tokuly.community.v1.CheckInAttendeeResponse'
    },
  ],
};

@$core.Deprecated('Use communityEventServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CommunityEventServiceBase$messageJson = {
  '.tokuly.community.v1.CreateEventRequest': CreateEventRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.community.v1.EventPlace': EventPlace$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.community.v1.CreateEventResponse': CreateEventResponse$json,
  '.tokuly.community.v1.CalendarEvent': CalendarEvent$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.community.v1.CalendarEventViewer': CalendarEventViewer$json,
  '.tokuly.community.v1.UpdateEventRequest': UpdateEventRequest$json,
  '.tokuly.community.v1.UpdateEventResponse': UpdateEventResponse$json,
  '.tokuly.community.v1.CancelEventRequest': CancelEventRequest$json,
  '.tokuly.community.v1.CancelEventResponse': CancelEventResponse$json,
  '.tokuly.community.v1.DeleteEventRequest': DeleteEventRequest$json,
  '.tokuly.community.v1.DeleteEventResponse': DeleteEventResponse$json,
  '.tokuly.community.v1.GetEventRequest': GetEventRequest$json,
  '.tokuly.community.v1.GetEventResponse': GetEventResponse$json,
  '.tokuly.community.v1.ListEventsRequest': ListEventsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.community.v1.ListEventsResponse': ListEventsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.community.v1.ListMyEventsRequest': ListMyEventsRequest$json,
  '.tokuly.community.v1.ListMyEventsResponse': ListMyEventsResponse$json,
  '.tokuly.community.v1.RsvpRequest': RsvpRequest$json,
  '.tokuly.community.v1.RsvpResponse': RsvpResponse$json,
  '.tokuly.community.v1.ListAttendeesRequest': ListAttendeesRequest$json,
  '.tokuly.community.v1.ListAttendeesResponse': ListAttendeesResponse$json,
  '.tokuly.community.v1.Attendee': Attendee$json,
  '.tokuly.community.v1.GetCheckInCodeRequest': GetCheckInCodeRequest$json,
  '.tokuly.community.v1.GetCheckInCodeResponse': GetCheckInCodeResponse$json,
  '.tokuly.community.v1.CheckInRequest': CheckInRequest$json,
  '.tokuly.community.v1.CheckInResponse': CheckInResponse$json,
  '.tokuly.community.v1.CheckInAttendeeRequest': CheckInAttendeeRequest$json,
  '.tokuly.community.v1.CheckInAttendeeResponse': CheckInAttendeeResponse$json,
};

/// Descriptor for `CommunityEventService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List communityEventServiceDescriptor = $convert.base64Decode(
    'ChVDb21tdW5pdHlFdmVudFNlcnZpY2USYAoLQ3JlYXRlRXZlbnQSJy50b2t1bHkuY29tbXVuaX'
    'R5LnYxLkNyZWF0ZUV2ZW50UmVxdWVzdBooLnRva3VseS5jb21tdW5pdHkudjEuQ3JlYXRlRXZl'
    'bnRSZXNwb25zZRJgCgtVcGRhdGVFdmVudBInLnRva3VseS5jb21tdW5pdHkudjEuVXBkYXRlRX'
    'ZlbnRSZXF1ZXN0GigudG9rdWx5LmNvbW11bml0eS52MS5VcGRhdGVFdmVudFJlc3BvbnNlEmAK'
    'C0NhbmNlbEV2ZW50EicudG9rdWx5LmNvbW11bml0eS52MS5DYW5jZWxFdmVudFJlcXVlc3QaKC'
    '50b2t1bHkuY29tbXVuaXR5LnYxLkNhbmNlbEV2ZW50UmVzcG9uc2USYAoLRGVsZXRlRXZlbnQS'
    'Jy50b2t1bHkuY29tbXVuaXR5LnYxLkRlbGV0ZUV2ZW50UmVxdWVzdBooLnRva3VseS5jb21tdW'
    '5pdHkudjEuRGVsZXRlRXZlbnRSZXNwb25zZRJXCghHZXRFdmVudBIkLnRva3VseS5jb21tdW5p'
    'dHkudjEuR2V0RXZlbnRSZXF1ZXN0GiUudG9rdWx5LmNvbW11bml0eS52MS5HZXRFdmVudFJlc3'
    'BvbnNlEl0KCkxpc3RFdmVudHMSJi50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RFdmVudHNSZXF1'
    'ZXN0GicudG9rdWx5LmNvbW11bml0eS52MS5MaXN0RXZlbnRzUmVzcG9uc2USYwoMTGlzdE15RX'
    'ZlbnRzEigudG9rdWx5LmNvbW11bml0eS52MS5MaXN0TXlFdmVudHNSZXF1ZXN0GikudG9rdWx5'
    'LmNvbW11bml0eS52MS5MaXN0TXlFdmVudHNSZXNwb25zZRJLCgRSc3ZwEiAudG9rdWx5LmNvbW'
    '11bml0eS52MS5Sc3ZwUmVxdWVzdBohLnRva3VseS5jb21tdW5pdHkudjEuUnN2cFJlc3BvbnNl'
    'EmYKDUxpc3RBdHRlbmRlZXMSKS50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RBdHRlbmRlZXNSZX'
    'F1ZXN0GioudG9rdWx5LmNvbW11bml0eS52MS5MaXN0QXR0ZW5kZWVzUmVzcG9uc2USaQoOR2V0'
    'Q2hlY2tJbkNvZGUSKi50b2t1bHkuY29tbXVuaXR5LnYxLkdldENoZWNrSW5Db2RlUmVxdWVzdB'
    'orLnRva3VseS5jb21tdW5pdHkudjEuR2V0Q2hlY2tJbkNvZGVSZXNwb25zZRJUCgdDaGVja0lu'
    'EiMudG9rdWx5LmNvbW11bml0eS52MS5DaGVja0luUmVxdWVzdBokLnRva3VseS5jb21tdW5pdH'
    'kudjEuQ2hlY2tJblJlc3BvbnNlEmwKD0NoZWNrSW5BdHRlbmRlZRIrLnRva3VseS5jb21tdW5p'
    'dHkudjEuQ2hlY2tJbkF0dGVuZGVlUmVxdWVzdBosLnRva3VseS5jb21tdW5pdHkudjEuQ2hlY2'
    'tJbkF0dGVuZGVlUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic>
    CommunityDiscoveryServiceBase$json = {
  '1': 'CommunityDiscoveryService',
  '2': [
    {
      '1': 'ListDirectory',
      '2': '.tokuly.community.v1.ListDirectoryRequest',
      '3': '.tokuly.community.v1.ListDirectoryResponse'
    },
    {
      '1': 'ListTrending',
      '2': '.tokuly.community.v1.ListTrendingRequest',
      '3': '.tokuly.community.v1.ListTrendingResponse'
    },
    {
      '1': 'ListFriendsCommunities',
      '2': '.tokuly.community.v1.ListFriendsCommunitiesRequest',
      '3': '.tokuly.community.v1.ListFriendsCommunitiesResponse'
    },
    {
      '1': 'ListSchoolCommunities',
      '2': '.tokuly.community.v1.ListSchoolCommunitiesRequest',
      '3': '.tokuly.community.v1.ListSchoolCommunitiesResponse'
    },
    {
      '1': 'ListPopularTags',
      '2': '.tokuly.community.v1.ListPopularTagsRequest',
      '3': '.tokuly.community.v1.ListPopularTagsResponse'
    },
  ],
};

@$core.Deprecated('Use communityDiscoveryServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    CommunityDiscoveryServiceBase$messageJson = {
  '.tokuly.community.v1.ListDirectoryRequest': ListDirectoryRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.community.v1.ListDirectoryResponse': ListDirectoryResponse$json,
  '.tokuly.community.v1.Community': Community$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.community.v1.Rule': Rule$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.community.v1.CommunitySettings': CommunitySettings$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.community.v1.CommunityViewer': CommunityViewer$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.community.v1.ListTrendingRequest': ListTrendingRequest$json,
  '.tokuly.community.v1.ListTrendingResponse': ListTrendingResponse$json,
  '.tokuly.community.v1.ListFriendsCommunitiesRequest':
      ListFriendsCommunitiesRequest$json,
  '.tokuly.community.v1.ListFriendsCommunitiesResponse':
      ListFriendsCommunitiesResponse$json,
  '.tokuly.community.v1.FriendsCommunity': FriendsCommunity$json,
  '.tokuly.community.v1.ListSchoolCommunitiesRequest':
      ListSchoolCommunitiesRequest$json,
  '.tokuly.community.v1.ListSchoolCommunitiesResponse':
      ListSchoolCommunitiesResponse$json,
  '.tokuly.community.v1.ListPopularTagsRequest': ListPopularTagsRequest$json,
  '.tokuly.community.v1.ListPopularTagsResponse': ListPopularTagsResponse$json,
  '.tokuly.community.v1.TagCount': TagCount$json,
};

/// Descriptor for `CommunityDiscoveryService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List communityDiscoveryServiceDescriptor = $convert.base64Decode(
    'ChlDb21tdW5pdHlEaXNjb3ZlcnlTZXJ2aWNlEmYKDUxpc3REaXJlY3RvcnkSKS50b2t1bHkuY2'
    '9tbXVuaXR5LnYxLkxpc3REaXJlY3RvcnlSZXF1ZXN0GioudG9rdWx5LmNvbW11bml0eS52MS5M'
    'aXN0RGlyZWN0b3J5UmVzcG9uc2USYwoMTGlzdFRyZW5kaW5nEigudG9rdWx5LmNvbW11bml0eS'
    '52MS5MaXN0VHJlbmRpbmdSZXF1ZXN0GikudG9rdWx5LmNvbW11bml0eS52MS5MaXN0VHJlbmRp'
    'bmdSZXNwb25zZRKBAQoWTGlzdEZyaWVuZHNDb21tdW5pdGllcxIyLnRva3VseS5jb21tdW5pdH'
    'kudjEuTGlzdEZyaWVuZHNDb21tdW5pdGllc1JlcXVlc3QaMy50b2t1bHkuY29tbXVuaXR5LnYx'
    'Lkxpc3RGcmllbmRzQ29tbXVuaXRpZXNSZXNwb25zZRJ+ChVMaXN0U2Nob29sQ29tbXVuaXRpZX'
    'MSMS50b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RTY2hvb2xDb21tdW5pdGllc1JlcXVlc3QaMi50'
    'b2t1bHkuY29tbXVuaXR5LnYxLkxpc3RTY2hvb2xDb21tdW5pdGllc1Jlc3BvbnNlEmwKD0xpc3'
    'RQb3B1bGFyVGFncxIrLnRva3VseS5jb21tdW5pdHkudjEuTGlzdFBvcHVsYXJUYWdzUmVxdWVz'
    'dBosLnRva3VseS5jb21tdW5pdHkudjEuTGlzdFBvcHVsYXJUYWdzUmVzcG9uc2U=');
