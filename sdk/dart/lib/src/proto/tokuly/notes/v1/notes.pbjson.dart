// This is a generated file - do not edit.
//
// Generated from tokuly/notes/v1/notes.proto.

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
    as $2;

import '../../common/v1/common.pbjson.dart' as $0;
import '../../media/v1/media.pbjson.dart' as $1;

@$core.Deprecated('Use remoteMediaKindDescriptor instead')
const RemoteMediaKind$json = {
  '1': 'RemoteMediaKind',
  '2': [
    {'1': 'REMOTE_MEDIA_KIND_UNSPECIFIED', '2': 0},
    {'1': 'REMOTE_MEDIA_KIND_VIDEO', '2': 1},
    {'1': 'REMOTE_MEDIA_KIND_AUDIO', '2': 2},
  ],
};

/// Descriptor for `RemoteMediaKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List remoteMediaKindDescriptor = $convert.base64Decode(
    'Cg9SZW1vdGVNZWRpYUtpbmQSIQodUkVNT1RFX01FRElBX0tJTkRfVU5TUEVDSUZJRUQQABIbCh'
    'dSRU1PVEVfTUVESUFfS0lORF9WSURFTxABEhsKF1JFTU9URV9NRURJQV9LSU5EX0FVRElPEAI=');

@$core.Deprecated('Use textStyleDescriptor instead')
const TextStyle$json = {
  '1': 'TextStyle',
  '2': [
    {'1': 'TEXT_STYLE_UNSPECIFIED', '2': 0},
    {'1': 'TEXT_STYLE_BOLD', '2': 1},
    {'1': 'TEXT_STYLE_ITALIC', '2': 2},
    {'1': 'TEXT_STYLE_STRIKE', '2': 3},
    {'1': 'TEXT_STYLE_SMALL', '2': 4},
  ],
};

/// Descriptor for `TextStyle`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List textStyleDescriptor = $convert.base64Decode(
    'CglUZXh0U3R5bGUSGgoWVEVYVF9TVFlMRV9VTlNQRUNJRklFRBAAEhMKD1RFWFRfU1RZTEVfQk'
    '9MRBABEhUKEVRFWFRfU1RZTEVfSVRBTElDEAISFQoRVEVYVF9TVFlMRV9TVFJJS0UQAxIUChBU'
    'RVhUX1NUWUxFX1NNQUxMEAQ=');

@$core.Deprecated('Use textEffectKindDescriptor instead')
const TextEffectKind$json = {
  '1': 'TextEffectKind',
  '2': [
    {'1': 'TEXT_EFFECT_KIND_UNSPECIFIED', '2': 0},
    {'1': 'TEXT_EFFECT_KIND_TADA', '2': 1},
    {'1': 'TEXT_EFFECT_KIND_JELLY', '2': 2},
    {'1': 'TEXT_EFFECT_KIND_JUMP', '2': 3},
    {'1': 'TEXT_EFFECT_KIND_BOUNCE', '2': 4},
    {'1': 'TEXT_EFFECT_KIND_SHAKE', '2': 5},
    {'1': 'TEXT_EFFECT_KIND_SPIN', '2': 6},
    {'1': 'TEXT_EFFECT_KIND_RAINBOW', '2': 7},
    {'1': 'TEXT_EFFECT_KIND_SPARKLE', '2': 8},
    {'1': 'TEXT_EFFECT_KIND_X2', '2': 9},
  ],
};

/// Descriptor for `TextEffectKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List textEffectKindDescriptor = $convert.base64Decode(
    'Cg5UZXh0RWZmZWN0S2luZBIgChxURVhUX0VGRkVDVF9LSU5EX1VOU1BFQ0lGSUVEEAASGQoVVE'
    'VYVF9FRkZFQ1RfS0lORF9UQURBEAESGgoWVEVYVF9FRkZFQ1RfS0lORF9KRUxMWRACEhkKFVRF'
    'WFRfRUZGRUNUX0tJTkRfSlVNUBADEhsKF1RFWFRfRUZGRUNUX0tJTkRfQk9VTkNFEAQSGgoWVE'
    'VYVF9FRkZFQ1RfS0lORF9TSEFLRRAFEhkKFVRFWFRfRUZGRUNUX0tJTkRfU1BJThAGEhwKGFRF'
    'WFRfRUZGRUNUX0tJTkRfUkFJTkJPVxAHEhwKGFRFWFRfRUZGRUNUX0tJTkRfU1BBUktMRRAIEh'
    'cKE1RFWFRfRUZGRUNUX0tJTkRfWDIQCQ==');

@$core.Deprecated('Use pollResultsVisibilityDescriptor instead')
const PollResultsVisibility$json = {
  '1': 'PollResultsVisibility',
  '2': [
    {'1': 'POLL_RESULTS_VISIBILITY_UNSPECIFIED', '2': 0},
    {'1': 'POLL_RESULTS_VISIBILITY_ALWAYS', '2': 1},
    {'1': 'POLL_RESULTS_VISIBILITY_AFTER_VOTING', '2': 2},
    {'1': 'POLL_RESULTS_VISIBILITY_AFTER_END', '2': 3},
  ],
};

/// Descriptor for `PollResultsVisibility`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List pollResultsVisibilityDescriptor = $convert.base64Decode(
    'ChVQb2xsUmVzdWx0c1Zpc2liaWxpdHkSJwojUE9MTF9SRVNVTFRTX1ZJU0lCSUxJVFlfVU5TUE'
    'VDSUZJRUQQABIiCh5QT0xMX1JFU1VMVFNfVklTSUJJTElUWV9BTFdBWVMQARIoCiRQT0xMX1JF'
    'U1VMVFNfVklTSUJJTElUWV9BRlRFUl9WT1RJTkcQAhIlCiFQT0xMX1JFU1VMVFNfVklTSUJJTE'
    'lUWV9BRlRFUl9FTkQQAw==');

@$core.Deprecated('Use userTimelineFilterDescriptor instead')
const UserTimelineFilter$json = {
  '1': 'UserTimelineFilter',
  '2': [
    {'1': 'USER_TIMELINE_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'USER_TIMELINE_FILTER_NOTES', '2': 1},
    {'1': 'USER_TIMELINE_FILTER_WITH_REPLIES', '2': 2},
    {'1': 'USER_TIMELINE_FILTER_MEDIA', '2': 3},
    {'1': 'USER_TIMELINE_FILTER_LIKES', '2': 4},
  ],
};

/// Descriptor for `UserTimelineFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List userTimelineFilterDescriptor = $convert.base64Decode(
    'ChJVc2VyVGltZWxpbmVGaWx0ZXISJAogVVNFUl9USU1FTElORV9GSUxURVJfVU5TUEVDSUZJRU'
    'QQABIeChpVU0VSX1RJTUVMSU5FX0ZJTFRFUl9OT1RFUxABEiUKIVVTRVJfVElNRUxJTkVfRklM'
    'VEVSX1dJVEhfUkVQTElFUxACEh4KGlVTRVJfVElNRUxJTkVfRklMVEVSX01FRElBEAMSHgoaVV'
    'NFUl9USU1FTElORV9GSUxURVJfTElLRVMQBA==');

@$core.Deprecated('Use antennaSourceDescriptor instead')
const AntennaSource$json = {
  '1': 'AntennaSource',
  '2': [
    {'1': 'ANTENNA_SOURCE_UNSPECIFIED', '2': 0},
    {'1': 'ANTENNA_SOURCE_EVERYONE', '2': 1},
    {'1': 'ANTENNA_SOURCE_FOLLOWING', '2': 2},
    {'1': 'ANTENNA_SOURCE_LIST', '2': 3},
    {'1': 'ANTENNA_SOURCE_USERS', '2': 4},
  ],
};

/// Descriptor for `AntennaSource`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List antennaSourceDescriptor = $convert.base64Decode(
    'Cg1BbnRlbm5hU291cmNlEh4KGkFOVEVOTkFfU09VUkNFX1VOU1BFQ0lGSUVEEAASGwoXQU5URU'
    '5OQV9TT1VSQ0VfRVZFUllPTkUQARIcChhBTlRFTk5BX1NPVVJDRV9GT0xMT1dJTkcQAhIXChNB'
    'TlRFTk5BX1NPVVJDRV9MSVNUEAMSGAoUQU5URU5OQV9TT1VSQ0VfVVNFUlMQBA==');

@$core.Deprecated('Use channelFilterDescriptor instead')
const ChannelFilter$json = {
  '1': 'ChannelFilter',
  '2': [
    {'1': 'CHANNEL_FILTER_UNSPECIFIED', '2': 0},
    {'1': 'CHANNEL_FILTER_FEATURED', '2': 1},
    {'1': 'CHANNEL_FILTER_FOLLOWED', '2': 2},
    {'1': 'CHANNEL_FILTER_MANAGED', '2': 3},
  ],
};

/// Descriptor for `ChannelFilter`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List channelFilterDescriptor = $convert.base64Decode(
    'Cg1DaGFubmVsRmlsdGVyEh4KGkNIQU5ORUxfRklMVEVSX1VOU1BFQ0lGSUVEEAASGwoXQ0hBTk'
    '5FTF9GSUxURVJfRkVBVFVSRUQQARIbChdDSEFOTkVMX0ZJTFRFUl9GT0xMT1dFRBACEhoKFkNI'
    'QU5ORUxfRklMVEVSX01BTkFHRUQQAw==');

@$core.Deprecated('Use storyAudienceDescriptor instead')
const StoryAudience$json = {
  '1': 'StoryAudience',
  '2': [
    {'1': 'STORY_AUDIENCE_UNSPECIFIED', '2': 0},
    {'1': 'STORY_AUDIENCE_FRIENDS', '2': 1},
    {'1': 'STORY_AUDIENCE_CLOSE_FRIENDS', '2': 2},
  ],
};

/// Descriptor for `StoryAudience`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List storyAudienceDescriptor = $convert.base64Decode(
    'Cg1TdG9yeUF1ZGllbmNlEh4KGlNUT1JZX0FVRElFTkNFX1VOU1BFQ0lGSUVEEAASGgoWU1RPUl'
    'lfQVVESUVOQ0VfRlJJRU5EUxABEiAKHFNUT1JZX0FVRElFTkNFX0NMT1NFX0ZSSUVORFMQAg==');

@$core.Deprecated('Use noteDescriptor instead')
const Note$json = {
  '1': 'Note',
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
    {'1': 'text', '3': 3, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'attachments',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.media.v1.Attachment',
      '10': 'attachments'
    },
    {
      '1': 'stamp',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.StampRef',
      '10': 'stamp'
    },
    {
      '1': 'place',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.PlaceTag',
      '10': 'place'
    },
    {
      '1': 'visibility',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'content_warning', '3': 8, '4': 1, '5': 8, '10': 'contentWarning'},
    {
      '1': 'reply_to',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.ReplyTarget',
      '10': 'replyTo'
    },
    {
      '1': 'quote',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.QuotedNote',
      '10': 'quote'
    },
    {'1': 'hashtags', '3': 11, '4': 3, '5': 9, '10': 'hashtags'},
    {
      '1': 'mentions',
      '3': 12,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Mention',
      '10': 'mentions'
    },
    {
      '1': 'link_preview',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.LinkPreview',
      '10': 'linkPreview'
    },
    {
      '1': 'counters',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteCounters',
      '10': 'counters'
    },
    {
      '1': 'viewer',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteViewerState',
      '10': 'viewer'
    },
    {'1': 'pinned', '3': 16, '4': 1, '5': 8, '10': 'pinned'},
    {
      '1': 'created_at',
      '3': 17,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'circle_id', '3': 18, '4': 1, '5': 9, '10': 'circleId'},
    {
      '1': 'direct_recipients',
      '3': 19,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'directRecipients'
    },
    {
      '1': 'content_warning_text',
      '3': 20,
      '4': 1,
      '5': 9,
      '10': 'contentWarningText'
    },
    {
      '1': 'attachment_details',
      '3': 21,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.AttachmentDetails',
      '10': 'attachmentDetails'
    },
    {
      '1': 'body',
      '3': 22,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.RichText',
      '10': 'body'
    },
    {
      '1': 'poll',
      '3': 23,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Poll',
      '10': 'poll'
    },
    {
      '1': 'channel',
      '3': 24,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.ChannelRef',
      '10': 'channel'
    },
    {
      '1': 'edited_at',
      '3': 25,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'editedAt'
    },
    {'1': 'edit_count', '3': 26, '4': 1, '5': 5, '10': 'editCount'},
    {'1': 'language', '3': 27, '4': 1, '5': 9, '10': 'language'},
    {
      '1': 'remote',
      '3': 28,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.RemoteOrigin',
      '10': 'remote'
    },
  ],
};

/// Descriptor for `Note`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteDescriptor = $convert.base64Decode(
    'CgROb3RlEg4KAmlkGAEgASgJUgJpZBI1CgZhdXRob3IYAiABKAsyHS50b2t1bHkuY29tbW9uLn'
    'YxLlVzZXJTdW1tYXJ5UgZhdXRob3ISEgoEdGV4dBgDIAEoCVIEdGV4dBI9CgthdHRhY2htZW50'
    'cxgEIAMoCzIbLnRva3VseS5tZWRpYS52MS5BdHRhY2htZW50UgthdHRhY2htZW50cxIwCgVzdG'
    'FtcBgFIAEoCzIaLnRva3VseS5jb21tb24udjEuU3RhbXBSZWZSBXN0YW1wEi8KBXBsYWNlGAYg'
    'ASgLMhkudG9rdWx5Lm5vdGVzLnYxLlBsYWNlVGFnUgVwbGFjZRI8Cgp2aXNpYmlsaXR5GAcgAS'
    'gOMhwudG9rdWx5LmNvbW1vbi52MS5WaXNpYmlsaXR5Ugp2aXNpYmlsaXR5EicKD2NvbnRlbnRf'
    'd2FybmluZxgIIAEoCFIOY29udGVudFdhcm5pbmcSNwoIcmVwbHlfdG8YCSABKAsyHC50b2t1bH'
    'kubm90ZXMudjEuUmVwbHlUYXJnZXRSB3JlcGx5VG8SMQoFcXVvdGUYCiABKAsyGy50b2t1bHku'
    'bm90ZXMudjEuUXVvdGVkTm90ZVIFcXVvdGUSGgoIaGFzaHRhZ3MYCyADKAlSCGhhc2h0YWdzEj'
    'QKCG1lbnRpb25zGAwgAygLMhgudG9rdWx5Lm5vdGVzLnYxLk1lbnRpb25SCG1lbnRpb25zEj8K'
    'DGxpbmtfcHJldmlldxgNIAEoCzIcLnRva3VseS5tZWRpYS52MS5MaW5rUHJldmlld1ILbGlua1'
    'ByZXZpZXcSOQoIY291bnRlcnMYDiABKAsyHS50b2t1bHkubm90ZXMudjEuTm90ZUNvdW50ZXJz'
    'Ughjb3VudGVycxI4CgZ2aWV3ZXIYDyABKAsyIC50b2t1bHkubm90ZXMudjEuTm90ZVZpZXdlcl'
    'N0YXRlUgZ2aWV3ZXISFgoGcGlubmVkGBAgASgIUgZwaW5uZWQSOQoKY3JlYXRlZF9hdBgRIAEo'
    'CzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBIbCgljaXJjbGVfaWQYEi'
    'ABKAlSCGNpcmNsZUlkEkoKEWRpcmVjdF9yZWNpcGllbnRzGBMgAygLMh0udG9rdWx5LmNvbW1v'
    'bi52MS5Vc2VyU3VtbWFyeVIQZGlyZWN0UmVjaXBpZW50cxIwChRjb250ZW50X3dhcm5pbmdfdG'
    'V4dBgUIAEoCVISY29udGVudFdhcm5pbmdUZXh0ElEKEmF0dGFjaG1lbnRfZGV0YWlscxgVIAMo'
    'CzIiLnRva3VseS5ub3Rlcy52MS5BdHRhY2htZW50RGV0YWlsc1IRYXR0YWNobWVudERldGFpbH'
    'MSLQoEYm9keRgWIAEoCzIZLnRva3VseS5ub3Rlcy52MS5SaWNoVGV4dFIEYm9keRIpCgRwb2xs'
    'GBcgASgLMhUudG9rdWx5Lm5vdGVzLnYxLlBvbGxSBHBvbGwSNQoHY2hhbm5lbBgYIAEoCzIbLn'
    'Rva3VseS5ub3Rlcy52MS5DaGFubmVsUmVmUgdjaGFubmVsEjcKCWVkaXRlZF9hdBgZIAEoCzIa'
    'Lmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCGVkaXRlZEF0Eh0KCmVkaXRfY291bnQYGiABKA'
    'VSCWVkaXRDb3VudBIaCghsYW5ndWFnZRgbIAEoCVIIbGFuZ3VhZ2USNQoGcmVtb3RlGBwgASgL'
    'Mh0udG9rdWx5Lm5vdGVzLnYxLlJlbW90ZU9yaWdpblIGcmVtb3Rl');

@$core.Deprecated('Use remoteOriginDescriptor instead')
const RemoteOrigin$json = {
  '1': 'RemoteOrigin',
  '2': [
    {'1': 'actor_url', '3': 1, '4': 1, '5': 9, '10': 'actorUrl'},
    {'1': 'address', '3': 2, '4': 1, '5': 9, '10': 'address'},
    {'1': 'url', '3': 3, '4': 1, '5': 9, '10': 'url'},
    {'1': 'has_media', '3': 4, '4': 1, '5': 8, '10': 'hasMedia'},
    {
      '1': 'images',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.RemoteImage',
      '10': 'images'
    },
    {
      '1': 'media',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.RemoteMedia',
      '10': 'media'
    },
    {
      '1': 'author_emojis',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TextEmoji',
      '10': 'authorEmojis'
    },
  ],
};

/// Descriptor for `RemoteOrigin`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remoteOriginDescriptor = $convert.base64Decode(
    'CgxSZW1vdGVPcmlnaW4SGwoJYWN0b3JfdXJsGAEgASgJUghhY3RvclVybBIYCgdhZGRyZXNzGA'
    'IgASgJUgdhZGRyZXNzEhAKA3VybBgDIAEoCVIDdXJsEhsKCWhhc19tZWRpYRgEIAEoCFIIaGFz'
    'TWVkaWESNAoGaW1hZ2VzGAUgAygLMhwudG9rdWx5Lm5vdGVzLnYxLlJlbW90ZUltYWdlUgZpbW'
    'FnZXMSMgoFbWVkaWEYBiADKAsyHC50b2t1bHkubm90ZXMudjEuUmVtb3RlTWVkaWFSBW1lZGlh'
    'Ej8KDWF1dGhvcl9lbW9qaXMYByADKAsyGi50b2t1bHkubm90ZXMudjEuVGV4dEVtb2ppUgxhdX'
    'Rob3JFbW9qaXM=');

@$core.Deprecated('Use remoteImageDescriptor instead')
const RemoteImage$json = {
  '1': 'RemoteImage',
  '2': [
    {
      '1': 'image',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
    {'1': 'alt', '3': 2, '4': 1, '5': 9, '10': 'alt'},
  ],
};

/// Descriptor for `RemoteImage`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remoteImageDescriptor = $convert.base64Decode(
    'CgtSZW1vdGVJbWFnZRItCgVpbWFnZRgBIAEoCzIXLnRva3VseS5jb21tb24udjEuSW1hZ2VSBW'
    'ltYWdlEhAKA2FsdBgCIAEoCVIDYWx0');

@$core.Deprecated('Use remoteMediaDescriptor instead')
const RemoteMedia$json = {
  '1': 'RemoteMedia',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.RemoteMediaKind',
      '10': 'kind'
    },
    {'1': 'url', '3': 2, '4': 1, '5': 9, '10': 'url'},
    {'1': 'alt', '3': 3, '4': 1, '5': 9, '10': 'alt'},
    {'1': 'width', '3': 4, '4': 1, '5': 13, '10': 'width'},
    {'1': 'height', '3': 5, '4': 1, '5': 13, '10': 'height'},
  ],
};

/// Descriptor for `RemoteMedia`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List remoteMediaDescriptor = $convert.base64Decode(
    'CgtSZW1vdGVNZWRpYRI0CgRraW5kGAEgASgOMiAudG9rdWx5Lm5vdGVzLnYxLlJlbW90ZU1lZG'
    'lhS2luZFIEa2luZBIQCgN1cmwYAiABKAlSA3VybBIQCgNhbHQYAyABKAlSA2FsdBIUCgV3aWR0'
    'aBgEIAEoDVIFd2lkdGgSFgoGaGVpZ2h0GAUgASgNUgZoZWlnaHQ=');

@$core.Deprecated('Use attachmentDetailsDescriptor instead')
const AttachmentDetails$json = {
  '1': 'AttachmentDetails',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'alt_text', '3': 2, '4': 1, '5': 9, '10': 'altText'},
    {'1': 'sensitive', '3': 3, '4': 1, '5': 8, '10': 'sensitive'},
  ],
};

/// Descriptor for `AttachmentDetails`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List attachmentDetailsDescriptor = $convert.base64Decode(
    'ChFBdHRhY2htZW50RGV0YWlscxIZCghhc3NldF9pZBgBIAEoCVIHYXNzZXRJZBIZCghhbHRfdG'
    'V4dBgCIAEoCVIHYWx0VGV4dBIcCglzZW5zaXRpdmUYAyABKAhSCXNlbnNpdGl2ZQ==');

@$core.Deprecated('Use channelRefDescriptor instead')
const ChannelRef$json = {
  '1': 'ChannelRef',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'color', '3': 3, '4': 1, '5': 9, '10': 'color'},
  ],
};

/// Descriptor for `ChannelRef`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List channelRefDescriptor = $convert.base64Decode(
    'CgpDaGFubmVsUmVmEg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEhQKBWNvbG'
    '9yGAMgASgJUgVjb2xvcg==');

@$core.Deprecated('Use richTextDescriptor instead')
const RichText$json = {
  '1': 'RichText',
  '2': [
    {
      '1': 'blocks',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TextBlock',
      '10': 'blocks'
    },
  ],
};

/// Descriptor for `RichText`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List richTextDescriptor = $convert.base64Decode(
    'CghSaWNoVGV4dBIyCgZibG9ja3MYASADKAsyGi50b2t1bHkubm90ZXMudjEuVGV4dEJsb2NrUg'
    'ZibG9ja3M=');

@$core.Deprecated('Use textBlockDescriptor instead')
const TextBlock$json = {
  '1': 'TextBlock',
  '2': [
    {
      '1': 'paragraph',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextParagraph',
      '9': 0,
      '10': 'paragraph'
    },
    {
      '1': 'quote',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextParagraphs',
      '9': 0,
      '10': 'quote'
    },
    {
      '1': 'code',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextCodeBlock',
      '9': 0,
      '10': 'code'
    },
    {
      '1': 'center',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextParagraphs',
      '9': 0,
      '10': 'center'
    },
  ],
  '8': [
    {'1': 'block'},
  ],
};

/// Descriptor for `TextBlock`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textBlockDescriptor = $convert.base64Decode(
    'CglUZXh0QmxvY2sSPgoJcGFyYWdyYXBoGAEgASgLMh4udG9rdWx5Lm5vdGVzLnYxLlRleHRQYX'
    'JhZ3JhcGhIAFIJcGFyYWdyYXBoEjcKBXF1b3RlGAIgASgLMh8udG9rdWx5Lm5vdGVzLnYxLlRl'
    'eHRQYXJhZ3JhcGhzSABSBXF1b3RlEjQKBGNvZGUYAyABKAsyHi50b2t1bHkubm90ZXMudjEuVG'
    'V4dENvZGVCbG9ja0gAUgRjb2RlEjkKBmNlbnRlchgEIAEoCzIfLnRva3VseS5ub3Rlcy52MS5U'
    'ZXh0UGFyYWdyYXBoc0gAUgZjZW50ZXJCBwoFYmxvY2s=');

@$core.Deprecated('Use textParagraphDescriptor instead')
const TextParagraph$json = {
  '1': 'TextParagraph',
  '2': [
    {
      '1': 'inlines',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TextInline',
      '10': 'inlines'
    },
  ],
};

/// Descriptor for `TextParagraph`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textParagraphDescriptor = $convert.base64Decode(
    'Cg1UZXh0UGFyYWdyYXBoEjUKB2lubGluZXMYASADKAsyGy50b2t1bHkubm90ZXMudjEuVGV4dE'
    'lubGluZVIHaW5saW5lcw==');

@$core.Deprecated('Use textParagraphsDescriptor instead')
const TextParagraphs$json = {
  '1': 'TextParagraphs',
  '2': [
    {
      '1': 'paragraphs',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TextParagraph',
      '10': 'paragraphs'
    },
  ],
};

/// Descriptor for `TextParagraphs`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textParagraphsDescriptor = $convert.base64Decode(
    'Cg5UZXh0UGFyYWdyYXBocxI+CgpwYXJhZ3JhcGhzGAEgAygLMh4udG9rdWx5Lm5vdGVzLnYxLl'
    'RleHRQYXJhZ3JhcGhSCnBhcmFncmFwaHM=');

@$core.Deprecated('Use textCodeBlockDescriptor instead')
const TextCodeBlock$json = {
  '1': 'TextCodeBlock',
  '2': [
    {'1': 'language', '3': 1, '4': 1, '5': 9, '10': 'language'},
    {'1': 'code', '3': 2, '4': 1, '5': 9, '10': 'code'},
  ],
};

/// Descriptor for `TextCodeBlock`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textCodeBlockDescriptor = $convert.base64Decode(
    'Cg1UZXh0Q29kZUJsb2NrEhoKCGxhbmd1YWdlGAEgASgJUghsYW5ndWFnZRISCgRjb2RlGAIgAS'
    'gJUgRjb2Rl');

@$core.Deprecated('Use textInlineDescriptor instead')
const TextInline$json = {
  '1': 'TextInline',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '9': 0, '10': 'text'},
    {
      '1': 'span',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextSpan',
      '9': 0,
      '10': 'span'
    },
    {'1': 'code', '3': 3, '4': 1, '5': 9, '9': 0, '10': 'code'},
    {
      '1': 'link',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextLink',
      '9': 0,
      '10': 'link'
    },
    {
      '1': 'mention',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextMention',
      '9': 0,
      '10': 'mention'
    },
    {
      '1': 'hashtag',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextHashtag',
      '9': 0,
      '10': 'hashtag'
    },
    {
      '1': 'emoji',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextEmoji',
      '9': 0,
      '10': 'emoji'
    },
    {
      '1': 'effect',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.TextEffect',
      '9': 0,
      '10': 'effect'
    },
  ],
  '8': [
    {'1': 'inline'},
  ],
};

/// Descriptor for `TextInline`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textInlineDescriptor = $convert.base64Decode(
    'CgpUZXh0SW5saW5lEhQKBHRleHQYASABKAlIAFIEdGV4dBIvCgRzcGFuGAIgASgLMhkudG9rdW'
    'x5Lm5vdGVzLnYxLlRleHRTcGFuSABSBHNwYW4SFAoEY29kZRgDIAEoCUgAUgRjb2RlEi8KBGxp'
    'bmsYBCABKAsyGS50b2t1bHkubm90ZXMudjEuVGV4dExpbmtIAFIEbGluaxI4CgdtZW50aW9uGA'
    'UgASgLMhwudG9rdWx5Lm5vdGVzLnYxLlRleHRNZW50aW9uSABSB21lbnRpb24SOAoHaGFzaHRh'
    'ZxgGIAEoCzIcLnRva3VseS5ub3Rlcy52MS5UZXh0SGFzaHRhZ0gAUgdoYXNodGFnEjIKBWVtb2'
    'ppGAcgASgLMhoudG9rdWx5Lm5vdGVzLnYxLlRleHRFbW9qaUgAUgVlbW9qaRI1CgZlZmZlY3QY'
    'CCABKAsyGy50b2t1bHkubm90ZXMudjEuVGV4dEVmZmVjdEgAUgZlZmZlY3RCCAoGaW5saW5l');

@$core.Deprecated('Use textSpanDescriptor instead')
const TextSpan$json = {
  '1': 'TextSpan',
  '2': [
    {
      '1': 'style',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.TextStyle',
      '10': 'style'
    },
    {
      '1': 'children',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TextInline',
      '10': 'children'
    },
  ],
};

/// Descriptor for `TextSpan`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textSpanDescriptor = $convert.base64Decode(
    'CghUZXh0U3BhbhIwCgVzdHlsZRgBIAEoDjIaLnRva3VseS5ub3Rlcy52MS5UZXh0U3R5bGVSBX'
    'N0eWxlEjcKCGNoaWxkcmVuGAIgAygLMhsudG9rdWx5Lm5vdGVzLnYxLlRleHRJbmxpbmVSCGNo'
    'aWxkcmVu');

@$core.Deprecated('Use textLinkDescriptor instead')
const TextLink$json = {
  '1': 'TextLink',
  '2': [
    {'1': 'url', '3': 1, '4': 1, '5': 9, '10': 'url'},
    {
      '1': 'label',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TextInline',
      '10': 'label'
    },
  ],
};

/// Descriptor for `TextLink`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textLinkDescriptor = $convert.base64Decode(
    'CghUZXh0TGluaxIQCgN1cmwYASABKAlSA3VybBIxCgVsYWJlbBgCIAMoCzIbLnRva3VseS5ub3'
    'Rlcy52MS5UZXh0SW5saW5lUgVsYWJlbA==');

@$core.Deprecated('Use textMentionDescriptor instead')
const TextMention$json = {
  '1': 'TextMention',
  '2': [
    {'1': 'handle', '3': 1, '4': 1, '5': 9, '10': 'handle'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `TextMention`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textMentionDescriptor = $convert.base64Decode(
    'CgtUZXh0TWVudGlvbhIWCgZoYW5kbGUYASABKAlSBmhhbmRsZRIXCgd1c2VyX2lkGAIgASgJUg'
    'Z1c2VySWQ=');

@$core.Deprecated('Use textHashtagDescriptor instead')
const TextHashtag$json = {
  '1': 'TextHashtag',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
  ],
};

/// Descriptor for `TextHashtag`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textHashtagDescriptor = $convert.base64Decode(
    'CgtUZXh0SGFzaHRhZxIQCgN0YWcYASABKAlSA3RhZxISCgR0ZXh0GAIgASgJUgR0ZXh0');

@$core.Deprecated('Use textEmojiDescriptor instead')
const TextEmoji$json = {
  '1': 'TextEmoji',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'image',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'image'
    },
  ],
};

/// Descriptor for `TextEmoji`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textEmojiDescriptor = $convert.base64Decode(
    'CglUZXh0RW1vamkSEgoEbmFtZRgBIAEoCVIEbmFtZRItCgVpbWFnZRgCIAEoCzIXLnRva3VseS'
    '5jb21tb24udjEuSW1hZ2VSBWltYWdl');

@$core.Deprecated('Use textEffectDescriptor instead')
const TextEffect$json = {
  '1': 'TextEffect',
  '2': [
    {
      '1': 'kind',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.TextEffectKind',
      '10': 'kind'
    },
    {
      '1': 'children',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TextInline',
      '10': 'children'
    },
  ],
};

/// Descriptor for `TextEffect`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List textEffectDescriptor = $convert.base64Decode(
    'CgpUZXh0RWZmZWN0EjMKBGtpbmQYASABKA4yHy50b2t1bHkubm90ZXMudjEuVGV4dEVmZmVjdE'
    'tpbmRSBGtpbmQSNwoIY2hpbGRyZW4YAiADKAsyGy50b2t1bHkubm90ZXMudjEuVGV4dElubGlu'
    'ZVIIY2hpbGRyZW4=');

@$core.Deprecated('Use pollDescriptor instead')
const Poll$json = {
  '1': 'Poll',
  '2': [
    {
      '1': 'choices',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.PollChoice',
      '10': 'choices'
    },
    {'1': 'multiple', '3': 2, '4': 1, '5': 8, '10': 'multiple'},
    {
      '1': 'ends_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'endsAt'
    },
    {
      '1': 'results_visibility',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.PollResultsVisibility',
      '10': 'resultsVisibility'
    },
    {'1': 'closed', '3': 5, '4': 1, '5': 8, '10': 'closed'},
    {'1': 'results_visible', '3': 6, '4': 1, '5': 8, '10': 'resultsVisible'},
    {'1': 'voter_count', '3': 7, '4': 1, '5': 3, '10': 'voterCount'},
    {'1': 'my_choices', '3': 8, '4': 3, '5': 5, '10': 'myChoices'},
  ],
};

/// Descriptor for `Poll`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollDescriptor = $convert.base64Decode(
    'CgRQb2xsEjUKB2Nob2ljZXMYASADKAsyGy50b2t1bHkubm90ZXMudjEuUG9sbENob2ljZVIHY2'
    'hvaWNlcxIaCghtdWx0aXBsZRgCIAEoCFIIbXVsdGlwbGUSMwoHZW5kc19hdBgDIAEoCzIaLmdv'
    'b2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSBmVuZHNBdBJVChJyZXN1bHRzX3Zpc2liaWxpdHkYBC'
    'ABKA4yJi50b2t1bHkubm90ZXMudjEuUG9sbFJlc3VsdHNWaXNpYmlsaXR5UhFyZXN1bHRzVmlz'
    'aWJpbGl0eRIWCgZjbG9zZWQYBSABKAhSBmNsb3NlZBInCg9yZXN1bHRzX3Zpc2libGUYBiABKA'
    'hSDnJlc3VsdHNWaXNpYmxlEh8KC3ZvdGVyX2NvdW50GAcgASgDUgp2b3RlckNvdW50Eh0KCm15'
    'X2Nob2ljZXMYCCADKAVSCW15Q2hvaWNlcw==');

@$core.Deprecated('Use pollChoiceDescriptor instead')
const PollChoice$json = {
  '1': 'PollChoice',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'votes', '3': 2, '4': 1, '5': 3, '10': 'votes'},
  ],
};

/// Descriptor for `PollChoice`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollChoiceDescriptor = $convert.base64Decode(
    'CgpQb2xsQ2hvaWNlEhIKBHRleHQYASABKAlSBHRleHQSFAoFdm90ZXMYAiABKANSBXZvdGVz');

@$core.Deprecated('Use pollInputDescriptor instead')
const PollInput$json = {
  '1': 'PollInput',
  '2': [
    {'1': 'choices', '3': 1, '4': 3, '5': 9, '10': 'choices'},
    {'1': 'multiple', '3': 2, '4': 1, '5': 8, '10': 'multiple'},
    {'1': 'duration_seconds', '3': 3, '4': 1, '5': 3, '10': 'durationSeconds'},
    {
      '1': 'results_visibility',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.PollResultsVisibility',
      '10': 'resultsVisibility'
    },
  ],
};

/// Descriptor for `PollInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollInputDescriptor = $convert.base64Decode(
    'CglQb2xsSW5wdXQSGAoHY2hvaWNlcxgBIAMoCVIHY2hvaWNlcxIaCghtdWx0aXBsZRgCIAEoCF'
    'IIbXVsdGlwbGUSKQoQZHVyYXRpb25fc2Vjb25kcxgDIAEoA1IPZHVyYXRpb25TZWNvbmRzElUK'
    'EnJlc3VsdHNfdmlzaWJpbGl0eRgEIAEoDjImLnRva3VseS5ub3Rlcy52MS5Qb2xsUmVzdWx0c1'
    'Zpc2liaWxpdHlSEXJlc3VsdHNWaXNpYmlsaXR5');

@$core.Deprecated('Use attachmentDetailsInputDescriptor instead')
const AttachmentDetailsInput$json = {
  '1': 'AttachmentDetailsInput',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'alt_text', '3': 2, '4': 1, '5': 9, '10': 'altText'},
    {'1': 'sensitive', '3': 3, '4': 1, '5': 8, '10': 'sensitive'},
  ],
};

/// Descriptor for `AttachmentDetailsInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List attachmentDetailsInputDescriptor = $convert.base64Decode(
    'ChZBdHRhY2htZW50RGV0YWlsc0lucHV0EhkKCGFzc2V0X2lkGAEgASgJUgdhc3NldElkEhkKCG'
    'FsdF90ZXh0GAIgASgJUgdhbHRUZXh0EhwKCXNlbnNpdGl2ZRgDIAEoCFIJc2Vuc2l0aXZl');

@$core.Deprecated('Use placeTagDescriptor instead')
const PlaceTag$json = {
  '1': 'PlaceTag',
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
  ],
};

/// Descriptor for `PlaceTag`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List placeTagDescriptor = $convert.base64Decode(
    'CghQbGFjZVRhZxISCgRuYW1lGAEgASgJUgRuYW1lEjQKCGxvY2F0aW9uGAIgASgLMhgudG9rdW'
    'x5LmNvbW1vbi52MS5MYXRMbmdSCGxvY2F0aW9uEhkKCHBsYWNlX2lkGAMgASgJUgdwbGFjZUlk');

@$core.Deprecated('Use noteCountersDescriptor instead')
const NoteCounters$json = {
  '1': 'NoteCounters',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {'1': 'reply_count', '3': 2, '4': 1, '5': 3, '10': 'replyCount'},
    {'1': 'renote_count', '3': 3, '4': 1, '5': 3, '10': 'renoteCount'},
    {'1': 'quote_count', '3': 4, '4': 1, '5': 3, '10': 'quoteCount'},
    {'1': 'like_count', '3': 5, '4': 1, '5': 3, '10': 'likeCount'},
    {'1': 'view_count', '3': 6, '4': 1, '5': 3, '10': 'viewCount'},
    {'1': 'clip_count', '3': 7, '4': 1, '5': 3, '10': 'clipCount'},
    {
      '1': 'remote_reply_count',
      '3': 8,
      '4': 1,
      '5': 3,
      '10': 'remoteReplyCount'
    },
  ],
};

/// Descriptor for `NoteCounters`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteCountersDescriptor = $convert.base64Decode(
    'CgxOb3RlQ291bnRlcnMSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlkEh8KC3JlcGx5X2NvdW50GA'
    'IgASgDUgpyZXBseUNvdW50EiEKDHJlbm90ZV9jb3VudBgDIAEoA1ILcmVub3RlQ291bnQSHwoL'
    'cXVvdGVfY291bnQYBCABKANSCnF1b3RlQ291bnQSHQoKbGlrZV9jb3VudBgFIAEoA1IJbGlrZU'
    'NvdW50Eh0KCnZpZXdfY291bnQYBiABKANSCXZpZXdDb3VudBIdCgpjbGlwX2NvdW50GAcgASgD'
    'UgljbGlwQ291bnQSLAoScmVtb3RlX3JlcGx5X2NvdW50GAggASgDUhByZW1vdGVSZXBseUNvdW'
    '50');

@$core.Deprecated('Use noteViewerStateDescriptor instead')
const NoteViewerState$json = {
  '1': 'NoteViewerState',
  '2': [
    {'1': 'liked', '3': 1, '4': 1, '5': 8, '10': 'liked'},
    {'1': 'renoted', '3': 2, '4': 1, '5': 8, '10': 'renoted'},
    {'1': 'can_renote', '3': 3, '4': 1, '5': 8, '10': 'canRenote'},
    {'1': 'can_quote', '3': 4, '4': 1, '5': 8, '10': 'canQuote'},
    {'1': 'can_edit', '3': 5, '4': 1, '5': 8, '10': 'canEdit'},
    {'1': 'thread_muted', '3': 6, '4': 1, '5': 8, '10': 'threadMuted'},
  ],
};

/// Descriptor for `NoteViewerState`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteViewerStateDescriptor = $convert.base64Decode(
    'Cg9Ob3RlVmlld2VyU3RhdGUSFAoFbGlrZWQYASABKAhSBWxpa2VkEhgKB3Jlbm90ZWQYAiABKA'
    'hSB3Jlbm90ZWQSHQoKY2FuX3Jlbm90ZRgDIAEoCFIJY2FuUmVub3RlEhsKCWNhbl9xdW90ZRgE'
    'IAEoCFIIY2FuUXVvdGUSGQoIY2FuX2VkaXQYBSABKAhSB2NhbkVkaXQSIQoMdGhyZWFkX211dG'
    'VkGAYgASgIUgt0aHJlYWRNdXRlZA==');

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

@$core.Deprecated('Use replyTargetDescriptor instead')
const ReplyTarget$json = {
  '1': 'ReplyTarget',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {
      '1': 'author',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'author'
    },
    {'1': 'unavailable', '3': 3, '4': 1, '5': 8, '10': 'unavailable'},
  ],
};

/// Descriptor for `ReplyTarget`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List replyTargetDescriptor = $convert.base64Decode(
    'CgtSZXBseVRhcmdldBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQSNQoGYXV0aG9yGAIgASgLMh'
    '0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIGYXV0aG9yEiAKC3VuYXZhaWxhYmxlGAMg'
    'ASgIUgt1bmF2YWlsYWJsZQ==');

@$core.Deprecated('Use quotedNoteDescriptor instead')
const QuotedNote$json = {
  '1': 'QuotedNote',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {
      '1': 'note',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'note'
    },
    {'1': 'unavailable', '3': 3, '4': 1, '5': 8, '10': 'unavailable'},
  ],
};

/// Descriptor for `QuotedNote`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List quotedNoteDescriptor = $convert.base64Decode(
    'CgpRdW90ZWROb3RlEhcKB25vdGVfaWQYASABKAlSBm5vdGVJZBIpCgRub3RlGAIgASgLMhUudG'
    '9rdWx5Lm5vdGVzLnYxLk5vdGVSBG5vdGUSIAoLdW5hdmFpbGFibGUYAyABKAhSC3VuYXZhaWxh'
    'Ymxl');

@$core.Deprecated('Use timelineEntryDescriptor instead')
const TimelineEntry$json = {
  '1': 'TimelineEntry',
  '2': [
    {
      '1': 'note',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'note'
    },
    {
      '1': 'renote',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.RenoteInfo',
      '10': 'renote'
    },
  ],
};

/// Descriptor for `TimelineEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List timelineEntryDescriptor = $convert.base64Decode(
    'Cg1UaW1lbGluZUVudHJ5EikKBG5vdGUYASABKAsyFS50b2t1bHkubm90ZXMudjEuTm90ZVIEbm'
    '90ZRIzCgZyZW5vdGUYAiABKAsyGy50b2t1bHkubm90ZXMudjEuUmVub3RlSW5mb1IGcmVub3Rl');

@$core.Deprecated('Use renoteInfoDescriptor instead')
const RenoteInfo$json = {
  '1': 'RenoteInfo',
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
      '1': 'renoted_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'renotedAt'
    },
  ],
};

/// Descriptor for `RenoteInfo`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List renoteInfoDescriptor = $convert.base64Decode(
    'CgpSZW5vdGVJbmZvEjEKBHVzZXIYASABKAsyHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYX'
    'J5UgR1c2VyEjkKCnJlbm90ZWRfYXQYAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'UglyZW5vdGVkQXQ=');

@$core.Deprecated('Use noteRuleDescriptor instead')
const NoteRule$json = {
  '1': 'NoteRule',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'body', '3': 2, '4': 1, '5': 9, '10': 'body'},
  ],
};

/// Descriptor for `NoteRule`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteRuleDescriptor = $convert.base64Decode(
    'CghOb3RlUnVsZRIUCgV0aXRsZRgBIAEoCVIFdGl0bGUSEgoEYm9keRgCIAEoCVIEYm9keQ==');

@$core.Deprecated('Use getNoteRulesRequestDescriptor instead')
const GetNoteRulesRequest$json = {
  '1': 'GetNoteRulesRequest',
};

/// Descriptor for `GetNoteRulesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNoteRulesRequestDescriptor =
    $convert.base64Decode('ChNHZXROb3RlUnVsZXNSZXF1ZXN0');

@$core.Deprecated('Use getNoteRulesResponseDescriptor instead')
const GetNoteRulesResponse$json = {
  '1': 'GetNoteRulesResponse',
  '2': [
    {'1': 'version', '3': 1, '4': 1, '5': 5, '10': 'version'},
    {
      '1': 'rules',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteRule',
      '10': 'rules'
    },
    {'1': 'agreed', '3': 3, '4': 1, '5': 8, '10': 'agreed'},
    {'1': 'agreed_version', '3': 4, '4': 1, '5': 5, '10': 'agreedVersion'},
    {
      '1': 'agreed_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'agreedAt'
    },
  ],
};

/// Descriptor for `GetNoteRulesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNoteRulesResponseDescriptor = $convert.base64Decode(
    'ChRHZXROb3RlUnVsZXNSZXNwb25zZRIYCgd2ZXJzaW9uGAEgASgFUgd2ZXJzaW9uEi8KBXJ1bG'
    'VzGAIgAygLMhkudG9rdWx5Lm5vdGVzLnYxLk5vdGVSdWxlUgVydWxlcxIWCgZhZ3JlZWQYAyAB'
    'KAhSBmFncmVlZBIlCg5hZ3JlZWRfdmVyc2lvbhgEIAEoBVINYWdyZWVkVmVyc2lvbhI3CglhZ3'
    'JlZWRfYXQYBSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUghhZ3JlZWRBdA==');

@$core.Deprecated('Use agreeToNoteRulesRequestDescriptor instead')
const AgreeToNoteRulesRequest$json = {
  '1': 'AgreeToNoteRulesRequest',
  '2': [
    {'1': 'version', '3': 1, '4': 1, '5': 5, '10': 'version'},
  ],
};

/// Descriptor for `AgreeToNoteRulesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List agreeToNoteRulesRequestDescriptor =
    $convert.base64Decode(
        'ChdBZ3JlZVRvTm90ZVJ1bGVzUmVxdWVzdBIYCgd2ZXJzaW9uGAEgASgFUgd2ZXJzaW9u');

@$core.Deprecated('Use agreeToNoteRulesResponseDescriptor instead')
const AgreeToNoteRulesResponse$json = {
  '1': 'AgreeToNoteRulesResponse',
  '2': [
    {
      '1': 'agreed_at',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'agreedAt'
    },
  ],
};

/// Descriptor for `AgreeToNoteRulesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List agreeToNoteRulesResponseDescriptor =
    $convert.base64Decode(
        'ChhBZ3JlZVRvTm90ZVJ1bGVzUmVzcG9uc2USNwoJYWdyZWVkX2F0GAEgASgLMhouZ29vZ2xlLn'
        'Byb3RvYnVmLlRpbWVzdGFtcFIIYWdyZWVkQXQ=');

@$core.Deprecated('Use createNoteRequestDescriptor instead')
const CreateNoteRequest$json = {
  '1': 'CreateNoteRequest',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'asset_ids', '3': 2, '4': 3, '5': 9, '10': 'assetIds'},
    {'1': 'stamp_id', '3': 3, '4': 1, '5': 9, '10': 'stampId'},
    {
      '1': 'place',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.PlaceTag',
      '10': 'place'
    },
    {
      '1': 'visibility',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'reply_to_id', '3': 6, '4': 1, '5': 9, '10': 'replyToId'},
    {'1': 'quote_of_id', '3': 7, '4': 1, '5': 9, '10': 'quoteOfId'},
    {'1': 'content_warning', '3': 8, '4': 1, '5': 8, '10': 'contentWarning'},
    {
      '1': 'idempotency_key',
      '3': 9,
      '4': 1,
      '5': 9,
      '8': {},
      '10': 'idempotencyKey'
    },
    {'1': 'circle_id', '3': 10, '4': 1, '5': 9, '10': 'circleId'},
    {'1': 'direct_user_ids', '3': 11, '4': 3, '5': 9, '10': 'directUserIds'},
    {
      '1': 'content_warning_text',
      '3': 12,
      '4': 1,
      '5': 9,
      '10': 'contentWarningText'
    },
    {
      '1': 'attachment_details',
      '3': 13,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.AttachmentDetailsInput',
      '10': 'attachmentDetails'
    },
    {
      '1': 'poll',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.PollInput',
      '10': 'poll'
    },
    {'1': 'channel_id', '3': 15, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `CreateNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createNoteRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVOb3RlUmVxdWVzdBISCgR0ZXh0GAEgASgJUgR0ZXh0EhsKCWFzc2V0X2lkcxgCIA'
    'MoCVIIYXNzZXRJZHMSGQoIc3RhbXBfaWQYAyABKAlSB3N0YW1wSWQSLwoFcGxhY2UYBCABKAsy'
    'GS50b2t1bHkubm90ZXMudjEuUGxhY2VUYWdSBXBsYWNlEjwKCnZpc2liaWxpdHkYBSABKA4yHC'
    '50b2t1bHkuY29tbW9uLnYxLlZpc2liaWxpdHlSCnZpc2liaWxpdHkSHgoLcmVwbHlfdG9faWQY'
    'BiABKAlSCXJlcGx5VG9JZBIeCgtxdW90ZV9vZl9pZBgHIAEoCVIJcXVvdGVPZklkEicKD2Nvbn'
    'RlbnRfd2FybmluZxgIIAEoCFIOY29udGVudFdhcm5pbmcSSwoPaWRlbXBvdGVuY3lfa2V5GAkg'
    'ASgJQiK6SARyAihAgrUYF0lOVkFMSURfSURFTVBPVEVOQ1lfS0VZUg5pZGVtcG90ZW5jeUtleR'
    'IbCgljaXJjbGVfaWQYCiABKAlSCGNpcmNsZUlkEiYKD2RpcmVjdF91c2VyX2lkcxgLIAMoCVIN'
    'ZGlyZWN0VXNlcklkcxIwChRjb250ZW50X3dhcm5pbmdfdGV4dBgMIAEoCVISY29udGVudFdhcm'
    '5pbmdUZXh0ElYKEmF0dGFjaG1lbnRfZGV0YWlscxgNIAMoCzInLnRva3VseS5ub3Rlcy52MS5B'
    'dHRhY2htZW50RGV0YWlsc0lucHV0UhFhdHRhY2htZW50RGV0YWlscxIuCgRwb2xsGA4gASgLMh'
    'oudG9rdWx5Lm5vdGVzLnYxLlBvbGxJbnB1dFIEcG9sbBIdCgpjaGFubmVsX2lkGA8gASgJUglj'
    'aGFubmVsSWQ=');

@$core.Deprecated('Use createNoteResponseDescriptor instead')
const CreateNoteResponse$json = {
  '1': 'CreateNoteResponse',
  '2': [
    {
      '1': 'note',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'note'
    },
  ],
};

/// Descriptor for `CreateNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createNoteResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVOb3RlUmVzcG9uc2USKQoEbm90ZRgBIAEoCzIVLnRva3VseS5ub3Rlcy52MS5Ob3'
    'RlUgRub3Rl');

@$core.Deprecated('Use deleteNoteRequestDescriptor instead')
const DeleteNoteRequest$json = {
  '1': 'DeleteNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `DeleteNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteNoteRequestDescriptor = $convert.base64Decode(
    'ChFEZWxldGVOb3RlUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use deleteNoteResponseDescriptor instead')
const DeleteNoteResponse$json = {
  '1': 'DeleteNoteResponse',
};

/// Descriptor for `DeleteNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteNoteResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVOb3RlUmVzcG9uc2U=');

@$core.Deprecated('Use setNoteVisibilityRequestDescriptor instead')
const SetNoteVisibilityRequest$json = {
  '1': 'SetNoteVisibilityRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {
      '1': 'visibility',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'circle_id', '3': 3, '4': 1, '5': 9, '10': 'circleId'},
    {'1': 'direct_user_ids', '3': 4, '4': 3, '5': 9, '10': 'directUserIds'},
  ],
};

/// Descriptor for `SetNoteVisibilityRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setNoteVisibilityRequestDescriptor = $convert.base64Decode(
    'ChhTZXROb3RlVmlzaWJpbGl0eVJlcXVlc3QSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlkEjwKCn'
    'Zpc2liaWxpdHkYAiABKA4yHC50b2t1bHkuY29tbW9uLnYxLlZpc2liaWxpdHlSCnZpc2liaWxp'
    'dHkSGwoJY2lyY2xlX2lkGAMgASgJUghjaXJjbGVJZBImCg9kaXJlY3RfdXNlcl9pZHMYBCADKA'
    'lSDWRpcmVjdFVzZXJJZHM=');

@$core.Deprecated('Use setNoteVisibilityResponseDescriptor instead')
const SetNoteVisibilityResponse$json = {
  '1': 'SetNoteVisibilityResponse',
  '2': [
    {
      '1': 'note',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'note'
    },
  ],
};

/// Descriptor for `SetNoteVisibilityResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setNoteVisibilityResponseDescriptor =
    $convert.base64Decode(
        'ChlTZXROb3RlVmlzaWJpbGl0eVJlc3BvbnNlEikKBG5vdGUYASABKAsyFS50b2t1bHkubm90ZX'
        'MudjEuTm90ZVIEbm90ZQ==');

@$core.Deprecated('Use pinNoteRequestDescriptor instead')
const PinNoteRequest$json = {
  '1': 'PinNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `PinNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinNoteRequestDescriptor = $convert
    .base64Decode('Cg5QaW5Ob3RlUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use pinNoteResponseDescriptor instead')
const PinNoteResponse$json = {
  '1': 'PinNoteResponse',
};

/// Descriptor for `PinNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinNoteResponseDescriptor =
    $convert.base64Decode('Cg9QaW5Ob3RlUmVzcG9uc2U=');

@$core.Deprecated('Use unpinNoteRequestDescriptor instead')
const UnpinNoteRequest$json = {
  '1': 'UnpinNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `UnpinNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinNoteRequestDescriptor = $convert.base64Decode(
    'ChBVbnBpbk5vdGVSZXF1ZXN0EhcKB25vdGVfaWQYASABKAlSBm5vdGVJZA==');

@$core.Deprecated('Use unpinNoteResponseDescriptor instead')
const UnpinNoteResponse$json = {
  '1': 'UnpinNoteResponse',
};

/// Descriptor for `UnpinNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinNoteResponseDescriptor =
    $convert.base64Decode('ChFVbnBpbk5vdGVSZXNwb25zZQ==');

@$core.Deprecated('Use getNoteRequestDescriptor instead')
const GetNoteRequest$json = {
  '1': 'GetNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `GetNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNoteRequestDescriptor = $convert
    .base64Decode('Cg5HZXROb3RlUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use getNoteResponseDescriptor instead')
const GetNoteResponse$json = {
  '1': 'GetNoteResponse',
  '2': [
    {
      '1': 'note',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'note'
    },
  ],
};

/// Descriptor for `GetNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNoteResponseDescriptor = $convert.base64Decode(
    'Cg9HZXROb3RlUmVzcG9uc2USKQoEbm90ZRgBIAEoCzIVLnRva3VseS5ub3Rlcy52MS5Ob3RlUg'
    'Rub3Rl');

@$core.Deprecated('Use batchGetNotesRequestDescriptor instead')
const BatchGetNotesRequest$json = {
  '1': 'BatchGetNotesRequest',
  '2': [
    {'1': 'note_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'noteIds'},
  ],
};

/// Descriptor for `BatchGetNotesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetNotesRequestDescriptor = $convert.base64Decode(
    'ChRCYXRjaEdldE5vdGVzUmVxdWVzdBJZCghub3RlX2lkcxgBIAMoCUI+ukgMkgEJEGQiBXIDsA'
    'EBgrUYDlRPT19NQU5ZX05PVEVTirUYGQoLc3RyaW5nLnV1aWQSCklOVkFMSURfSURSB25vdGVJ'
    'ZHM=');

@$core.Deprecated('Use batchGetNotesResponseDescriptor instead')
const BatchGetNotesResponse$json = {
  '1': 'BatchGetNotesResponse',
  '2': [
    {
      '1': 'notes',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'notes'
    },
  ],
};

/// Descriptor for `BatchGetNotesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List batchGetNotesResponseDescriptor = $convert.base64Decode(
    'ChVCYXRjaEdldE5vdGVzUmVzcG9uc2USKwoFbm90ZXMYASADKAsyFS50b2t1bHkubm90ZXMudj'
    'EuTm90ZVIFbm90ZXM=');

@$core.Deprecated('Use getNoteThreadRequestDescriptor instead')
const GetNoteThreadRequest$json = {
  '1': 'GetNoteThreadRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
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

/// Descriptor for `GetNoteThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNoteThreadRequestDescriptor = $convert.base64Decode(
    'ChRHZXROb3RlVGhyZWFkUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQSMQoEcGFnZR'
    'gCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use getNoteThreadResponseDescriptor instead')
const GetNoteThreadResponse$json = {
  '1': 'GetNoteThreadResponse',
  '2': [
    {
      '1': 'ancestors',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'ancestors'
    },
    {
      '1': 'note',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'note'
    },
    {
      '1': 'replies',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'replies'
    },
    {
      '1': 'page',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `GetNoteThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNoteThreadResponseDescriptor = $convert.base64Decode(
    'ChVHZXROb3RlVGhyZWFkUmVzcG9uc2USMwoJYW5jZXN0b3JzGAEgAygLMhUudG9rdWx5Lm5vdG'
    'VzLnYxLk5vdGVSCWFuY2VzdG9ycxIpCgRub3RlGAIgASgLMhUudG9rdWx5Lm5vdGVzLnYxLk5v'
    'dGVSBG5vdGUSLwoHcmVwbGllcxgDIAMoCzIVLnRva3VseS5ub3Rlcy52MS5Ob3RlUgdyZXBsaW'
    'VzEi4KBHBhZ2UYBCABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use listNoteQuotesRequestDescriptor instead')
const ListNoteQuotesRequest$json = {
  '1': 'ListNoteQuotesRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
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

/// Descriptor for `ListNoteQuotesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteQuotesRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0Tm90ZVF1b3Rlc1JlcXVlc3QSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlkEjEKBHBhZ2'
    'UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listNoteQuotesResponseDescriptor instead')
const ListNoteQuotesResponse$json = {
  '1': 'ListNoteQuotesResponse',
  '2': [
    {
      '1': 'notes',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'notes'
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

/// Descriptor for `ListNoteQuotesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteQuotesResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0Tm90ZVF1b3Rlc1Jlc3BvbnNlEisKBW5vdGVzGAEgAygLMhUudG9rdWx5Lm5vdGVzLn'
    'YxLk5vdGVSBW5vdGVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9uLnYxLlBhZ2VJbmZv'
    'UgRwYWdl');

@$core.Deprecated('Use recordNoteViewsRequestDescriptor instead')
const RecordNoteViewsRequest$json = {
  '1': 'RecordNoteViewsRequest',
  '2': [
    {'1': 'note_ids', '3': 1, '4': 3, '5': 9, '8': {}, '10': 'noteIds'},
  ],
};

/// Descriptor for `RecordNoteViewsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordNoteViewsRequestDescriptor = $convert.base64Decode(
    'ChZSZWNvcmROb3RlVmlld3NSZXF1ZXN0ElkKCG5vdGVfaWRzGAEgAygJQj66SAySAQkQZCIFcg'
    'OwAQGCtRgOVE9PX01BTllfTk9URVOKtRgZCgtzdHJpbmcudXVpZBIKSU5WQUxJRF9JRFIHbm90'
    'ZUlkcw==');

@$core.Deprecated('Use recordNoteViewsResponseDescriptor instead')
const RecordNoteViewsResponse$json = {
  '1': 'RecordNoteViewsResponse',
};

/// Descriptor for `RecordNoteViewsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List recordNoteViewsResponseDescriptor =
    $convert.base64Decode('ChdSZWNvcmROb3RlVmlld3NSZXNwb25zZQ==');

@$core.Deprecated('Use likeNoteRequestDescriptor instead')
const LikeNoteRequest$json = {
  '1': 'LikeNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `LikeNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List likeNoteRequestDescriptor = $convert
    .base64Decode('Cg9MaWtlTm90ZVJlcXVlc3QSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlk');

@$core.Deprecated('Use likeNoteResponseDescriptor instead')
const LikeNoteResponse$json = {
  '1': 'LikeNoteResponse',
  '2': [
    {
      '1': 'counters',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteCounters',
      '10': 'counters'
    },
  ],
};

/// Descriptor for `LikeNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List likeNoteResponseDescriptor = $convert.base64Decode(
    'ChBMaWtlTm90ZVJlc3BvbnNlEjkKCGNvdW50ZXJzGAEgASgLMh0udG9rdWx5Lm5vdGVzLnYxLk'
    '5vdGVDb3VudGVyc1IIY291bnRlcnM=');

@$core.Deprecated('Use unlikeNoteRequestDescriptor instead')
const UnlikeNoteRequest$json = {
  '1': 'UnlikeNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `UnlikeNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unlikeNoteRequestDescriptor = $convert.base64Decode(
    'ChFVbmxpa2VOb3RlUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use unlikeNoteResponseDescriptor instead')
const UnlikeNoteResponse$json = {
  '1': 'UnlikeNoteResponse',
  '2': [
    {
      '1': 'counters',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteCounters',
      '10': 'counters'
    },
  ],
};

/// Descriptor for `UnlikeNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unlikeNoteResponseDescriptor = $convert.base64Decode(
    'ChJVbmxpa2VOb3RlUmVzcG9uc2USOQoIY291bnRlcnMYASABKAsyHS50b2t1bHkubm90ZXMudj'
    'EuTm90ZUNvdW50ZXJzUghjb3VudGVycw==');

@$core.Deprecated('Use renoteNoteRequestDescriptor instead')
const RenoteNoteRequest$json = {
  '1': 'RenoteNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `RenoteNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List renoteNoteRequestDescriptor = $convert.base64Decode(
    'ChFSZW5vdGVOb3RlUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use renoteNoteResponseDescriptor instead')
const RenoteNoteResponse$json = {
  '1': 'RenoteNoteResponse',
  '2': [
    {
      '1': 'counters',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteCounters',
      '10': 'counters'
    },
  ],
};

/// Descriptor for `RenoteNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List renoteNoteResponseDescriptor = $convert.base64Decode(
    'ChJSZW5vdGVOb3RlUmVzcG9uc2USOQoIY291bnRlcnMYASABKAsyHS50b2t1bHkubm90ZXMudj'
    'EuTm90ZUNvdW50ZXJzUghjb3VudGVycw==');

@$core.Deprecated('Use undoRenoteRequestDescriptor instead')
const UndoRenoteRequest$json = {
  '1': 'UndoRenoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `UndoRenoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List undoRenoteRequestDescriptor = $convert.base64Decode(
    'ChFVbmRvUmVub3RlUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use undoRenoteResponseDescriptor instead')
const UndoRenoteResponse$json = {
  '1': 'UndoRenoteResponse',
  '2': [
    {
      '1': 'counters',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteCounters',
      '10': 'counters'
    },
  ],
};

/// Descriptor for `UndoRenoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List undoRenoteResponseDescriptor = $convert.base64Decode(
    'ChJVbmRvUmVub3RlUmVzcG9uc2USOQoIY291bnRlcnMYASABKAsyHS50b2t1bHkubm90ZXMudj'
    'EuTm90ZUNvdW50ZXJzUghjb3VudGVycw==');

@$core.Deprecated('Use listNoteLikersRequestDescriptor instead')
const ListNoteLikersRequest$json = {
  '1': 'ListNoteLikersRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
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

/// Descriptor for `ListNoteLikersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteLikersRequestDescriptor = $convert.base64Decode(
    'ChVMaXN0Tm90ZUxpa2Vyc1JlcXVlc3QSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlkEjEKBHBhZ2'
    'UYAiABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listNoteLikersResponseDescriptor instead')
const ListNoteLikersResponse$json = {
  '1': 'ListNoteLikersResponse',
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

/// Descriptor for `ListNoteLikersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteLikersResponseDescriptor = $convert.base64Decode(
    'ChZMaXN0Tm90ZUxpa2Vyc1Jlc3BvbnNlEjMKBXVzZXJzGAEgAygLMh0udG9rdWx5LmNvbW1vbi'
    '52MS5Vc2VyU3VtbWFyeVIFdXNlcnMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEu'
    'UGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listNoteRenotersRequestDescriptor instead')
const ListNoteRenotersRequest$json = {
  '1': 'ListNoteRenotersRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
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

/// Descriptor for `ListNoteRenotersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteRenotersRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0Tm90ZVJlbm90ZXJzUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQSMQoEcG'
        'FnZRgCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listNoteRenotersResponseDescriptor instead')
const ListNoteRenotersResponse$json = {
  '1': 'ListNoteRenotersResponse',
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

/// Descriptor for `ListNoteRenotersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteRenotersResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0Tm90ZVJlbm90ZXJzUmVzcG9uc2USMwoFdXNlcnMYASADKAsyHS50b2t1bHkuY29tbW'
    '9uLnYxLlVzZXJTdW1tYXJ5UgV1c2VycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
    'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getHomeTimelineRequestDescriptor instead')
const GetHomeTimelineRequest$json = {
  '1': 'GetHomeTimelineRequest',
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

/// Descriptor for `GetHomeTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHomeTimelineRequestDescriptor =
    $convert.base64Decode(
        'ChZHZXRIb21lVGltZWxpbmVSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW9uLn'
        'YxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use getHomeTimelineResponseDescriptor instead')
const GetHomeTimelineResponse$json = {
  '1': 'GetHomeTimelineResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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

/// Descriptor for `GetHomeTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHomeTimelineResponseDescriptor = $convert.base64Decode(
    'ChdHZXRIb21lVGltZWxpbmVSZXNwb25zZRI4CgdlbnRyaWVzGAEgAygLMh4udG9rdWx5Lm5vdG'
    'VzLnYxLlRpbWVsaW5lRW50cnlSB2VudHJpZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21t'
    'b24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use getFollowingTimelineRequestDescriptor instead')
const GetFollowingTimelineRequest$json = {
  '1': 'GetFollowingTimelineRequest',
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

/// Descriptor for `GetFollowingTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFollowingTimelineRequestDescriptor =
    $convert.base64Decode(
        'ChtHZXRGb2xsb3dpbmdUaW1lbGluZVJlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb2'
        '1tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use getFollowingTimelineResponseDescriptor instead')
const GetFollowingTimelineResponse$json = {
  '1': 'GetFollowingTimelineResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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

/// Descriptor for `GetFollowingTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getFollowingTimelineResponseDescriptor =
    $convert.base64Decode(
        'ChxHZXRGb2xsb3dpbmdUaW1lbGluZVJlc3BvbnNlEjgKB2VudHJpZXMYASADKAsyHi50b2t1bH'
        'kubm90ZXMudjEuVGltZWxpbmVFbnRyeVIHZW50cmllcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5'
        'LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getGlobalTimelineRequestDescriptor instead')
const GetGlobalTimelineRequest$json = {
  '1': 'GetGlobalTimelineRequest',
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

/// Descriptor for `GetGlobalTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getGlobalTimelineRequestDescriptor =
    $convert.base64Decode(
        'ChhHZXRHbG9iYWxUaW1lbGluZVJlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use getGlobalTimelineResponseDescriptor instead')
const GetGlobalTimelineResponse$json = {
  '1': 'GetGlobalTimelineResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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

/// Descriptor for `GetGlobalTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getGlobalTimelineResponseDescriptor = $convert.base64Decode(
    'ChlHZXRHbG9iYWxUaW1lbGluZVJlc3BvbnNlEjgKB2VudHJpZXMYASADKAsyHi50b2t1bHkubm'
    '90ZXMudjEuVGltZWxpbmVFbnRyeVIHZW50cmllcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNv'
    'bW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use getUserTimelineRequestDescriptor instead')
const GetUserTimelineRequest$json = {
  '1': 'GetUserTimelineRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'filter',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.UserTimelineFilter',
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

/// Descriptor for `GetUserTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUserTimelineRequestDescriptor = $convert.base64Decode(
    'ChZHZXRVc2VyVGltZWxpbmVSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBI7CgZmaW'
    'x0ZXIYAiABKA4yIy50b2t1bHkubm90ZXMudjEuVXNlclRpbWVsaW5lRmlsdGVyUgZmaWx0ZXIS'
    'MQoEcGFnZRgDIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use getUserTimelineResponseDescriptor instead')
const GetUserTimelineResponse$json = {
  '1': 'GetUserTimelineResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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
    {
      '1': 'pinned_notes',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'pinnedNotes'
    },
  ],
  '9': [
    {'1': 3, '2': 4},
  ],
};

/// Descriptor for `GetUserTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUserTimelineResponseDescriptor = $convert.base64Decode(
    'ChdHZXRVc2VyVGltZWxpbmVSZXNwb25zZRI4CgdlbnRyaWVzGAEgAygLMh4udG9rdWx5Lm5vdG'
    'VzLnYxLlRpbWVsaW5lRW50cnlSB2VudHJpZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21t'
    'b24udjEuUGFnZUluZm9SBHBhZ2USOAoMcGlubmVkX25vdGVzGAQgAygLMhUudG9rdWx5Lm5vdG'
    'VzLnYxLk5vdGVSC3Bpbm5lZE5vdGVzSgQIAxAE');

@$core.Deprecated('Use hashtagDescriptor instead')
const Hashtag$json = {
  '1': 'Hashtag',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
    {'1': 'note_count', '3': 2, '4': 1, '5': 3, '10': 'noteCount'},
  ],
};

/// Descriptor for `Hashtag`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hashtagDescriptor = $convert.base64Decode(
    'CgdIYXNodGFnEhAKA3RhZxgBIAEoCVIDdGFnEh0KCm5vdGVfY291bnQYAiABKANSCW5vdGVDb3'
    'VudA==');

@$core.Deprecated('Use getHashtagTimelineRequestDescriptor instead')
const GetHashtagTimelineRequest$json = {
  '1': 'GetHashtagTimelineRequest',
  '2': [
    {'1': 'tag', '3': 1, '4': 1, '5': 9, '10': 'tag'},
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

/// Descriptor for `GetHashtagTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHashtagTimelineRequestDescriptor =
    $convert.base64Decode(
        'ChlHZXRIYXNodGFnVGltZWxpbmVSZXF1ZXN0EhAKA3RhZxgBIAEoCVIDdGFnEjEKBHBhZ2UYAi'
        'ABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use getHashtagTimelineResponseDescriptor instead')
const GetHashtagTimelineResponse$json = {
  '1': 'GetHashtagTimelineResponse',
  '2': [
    {
      '1': 'hashtag',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Hashtag',
      '10': 'hashtag'
    },
    {
      '1': 'entries',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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

/// Descriptor for `GetHashtagTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHashtagTimelineResponseDescriptor = $convert.base64Decode(
    'ChpHZXRIYXNodGFnVGltZWxpbmVSZXNwb25zZRIyCgdoYXNodGFnGAEgASgLMhgudG9rdWx5Lm'
    '5vdGVzLnYxLkhhc2h0YWdSB2hhc2h0YWcSOAoHZW50cmllcxgCIAMoCzIeLnRva3VseS5ub3Rl'
    'cy52MS5UaW1lbGluZUVudHJ5UgdlbnRyaWVzEi4KBHBhZ2UYAyABKAsyGi50b2t1bHkuY29tbW'
    '9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use getMentionsTimelineRequestDescriptor instead')
const GetMentionsTimelineRequest$json = {
  '1': 'GetMentionsTimelineRequest',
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

/// Descriptor for `GetMentionsTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMentionsTimelineRequestDescriptor =
    $convert.base64Decode(
        'ChpHZXRNZW50aW9uc1RpbWVsaW5lUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW'
        '1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use getMentionsTimelineResponseDescriptor instead')
const GetMentionsTimelineResponse$json = {
  '1': 'GetMentionsTimelineResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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

/// Descriptor for `GetMentionsTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMentionsTimelineResponseDescriptor =
    $convert.base64Decode(
        'ChtHZXRNZW50aW9uc1RpbWVsaW5lUmVzcG9uc2USOAoHZW50cmllcxgBIAMoCzIeLnRva3VseS'
        '5ub3Rlcy52MS5UaW1lbGluZUVudHJ5UgdlbnRyaWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHku'
        'Y29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use trendingHashtagDescriptor instead')
const TrendingHashtag$json = {
  '1': 'TrendingHashtag',
  '2': [
    {
      '1': 'hashtag',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Hashtag',
      '10': 'hashtag'
    },
    {'1': 'rank', '3': 2, '4': 1, '5': 5, '10': 'rank'},
    {'1': 'recent_note_count', '3': 3, '4': 1, '5': 3, '10': 'recentNoteCount'},
  ],
};

/// Descriptor for `TrendingHashtag`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List trendingHashtagDescriptor = $convert.base64Decode(
    'Cg9UcmVuZGluZ0hhc2h0YWcSMgoHaGFzaHRhZxgBIAEoCzIYLnRva3VseS5ub3Rlcy52MS5IYX'
    'NodGFnUgdoYXNodGFnEhIKBHJhbmsYAiABKAVSBHJhbmsSKgoRcmVjZW50X25vdGVfY291bnQY'
    'AyABKANSD3JlY2VudE5vdGVDb3VudA==');

@$core.Deprecated('Use listTrendingHashtagsRequestDescriptor instead')
const ListTrendingHashtagsRequest$json = {
  '1': 'ListTrendingHashtagsRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
    {'1': 'language', '3': 2, '4': 1, '5': 9, '10': 'language'},
  ],
};

/// Descriptor for `ListTrendingHashtagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingHashtagsRequestDescriptor =
    $convert.base64Decode(
        'ChtMaXN0VHJlbmRpbmdIYXNodGFnc1JlcXVlc3QSFAoFbGltaXQYASABKAVSBWxpbWl0EhoKCG'
        'xhbmd1YWdlGAIgASgJUghsYW5ndWFnZQ==');

@$core.Deprecated('Use listTrendingHashtagsResponseDescriptor instead')
const ListTrendingHashtagsResponse$json = {
  '1': 'ListTrendingHashtagsResponse',
  '2': [
    {
      '1': 'hashtags',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TrendingHashtag',
      '10': 'hashtags'
    },
    {
      '1': 'computed_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'computedAt'
    },
  ],
};

/// Descriptor for `ListTrendingHashtagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingHashtagsResponseDescriptor =
    $convert.base64Decode(
        'ChxMaXN0VHJlbmRpbmdIYXNodGFnc1Jlc3BvbnNlEjwKCGhhc2h0YWdzGAEgAygLMiAudG9rdW'
        'x5Lm5vdGVzLnYxLlRyZW5kaW5nSGFzaHRhZ1IIaGFzaHRhZ3MSOwoLY29tcHV0ZWRfYXQYAiAB'
        'KAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpjb21wdXRlZEF0');

@$core.Deprecated('Use listTrendingNotesRequestDescriptor instead')
const ListTrendingNotesRequest$json = {
  '1': 'ListTrendingNotesRequest',
  '2': [
    {'1': 'limit', '3': 1, '4': 1, '5': 5, '10': 'limit'},
    {'1': 'language', '3': 2, '4': 1, '5': 9, '10': 'language'},
  ],
};

/// Descriptor for `ListTrendingNotesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingNotesRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0VHJlbmRpbmdOb3Rlc1JlcXVlc3QSFAoFbGltaXQYASABKAVSBWxpbWl0EhoKCGxhbm'
        'd1YWdlGAIgASgJUghsYW5ndWFnZQ==');

@$core.Deprecated('Use listTrendingNotesResponseDescriptor instead')
const ListTrendingNotesResponse$json = {
  '1': 'ListTrendingNotesResponse',
  '2': [
    {
      '1': 'notes',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'notes'
    },
    {
      '1': 'computed_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'computedAt'
    },
  ],
};

/// Descriptor for `ListTrendingNotesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listTrendingNotesResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0VHJlbmRpbmdOb3Rlc1Jlc3BvbnNlEisKBW5vdGVzGAEgAygLMhUudG9rdWx5Lm5vdG'
    'VzLnYxLk5vdGVSBW5vdGVzEjsKC2NvbXB1dGVkX2F0GAIgASgLMhouZ29vZ2xlLnByb3RvYnVm'
    'LlRpbWVzdGFtcFIKY29tcHV0ZWRBdA==');

@$core.Deprecated('Use editNoteRequestDescriptor instead')
const EditNoteRequest$json = {
  '1': 'EditNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {'1': 'content_warning', '3': 3, '4': 1, '5': 8, '10': 'contentWarning'},
    {
      '1': 'content_warning_text',
      '3': 4,
      '4': 1,
      '5': 9,
      '10': 'contentWarningText'
    },
    {
      '1': 'attachment_details',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.AttachmentDetailsInput',
      '10': 'attachmentDetails'
    },
  ],
};

/// Descriptor for `EditNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List editNoteRequestDescriptor = $convert.base64Decode(
    'Cg9FZGl0Tm90ZVJlcXVlc3QSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlkEhIKBHRleHQYAiABKA'
    'lSBHRleHQSJwoPY29udGVudF93YXJuaW5nGAMgASgIUg5jb250ZW50V2FybmluZxIwChRjb250'
    'ZW50X3dhcm5pbmdfdGV4dBgEIAEoCVISY29udGVudFdhcm5pbmdUZXh0ElYKEmF0dGFjaG1lbn'
    'RfZGV0YWlscxgFIAMoCzInLnRva3VseS5ub3Rlcy52MS5BdHRhY2htZW50RGV0YWlsc0lucHV0'
    'UhFhdHRhY2htZW50RGV0YWlscw==');

@$core.Deprecated('Use editNoteResponseDescriptor instead')
const EditNoteResponse$json = {
  '1': 'EditNoteResponse',
  '2': [
    {
      '1': 'note',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'note'
    },
  ],
};

/// Descriptor for `EditNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List editNoteResponseDescriptor = $convert.base64Decode(
    'ChBFZGl0Tm90ZVJlc3BvbnNlEikKBG5vdGUYASABKAsyFS50b2t1bHkubm90ZXMudjEuTm90ZV'
    'IEbm90ZQ==');

@$core.Deprecated('Use noteEditDescriptor instead')
const NoteEdit$json = {
  '1': 'NoteEdit',
  '2': [
    {'1': 'version', '3': 1, '4': 1, '5': 5, '10': 'version'},
    {'1': 'text', '3': 2, '4': 1, '5': 9, '10': 'text'},
    {
      '1': 'body',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.RichText',
      '10': 'body'
    },
    {'1': 'content_warning', '3': 4, '4': 1, '5': 8, '10': 'contentWarning'},
    {
      '1': 'content_warning_text',
      '3': 5,
      '4': 1,
      '5': 9,
      '10': 'contentWarningText'
    },
    {
      '1': 'replaced_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'replacedAt'
    },
  ],
};

/// Descriptor for `NoteEdit`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteEditDescriptor = $convert.base64Decode(
    'CghOb3RlRWRpdBIYCgd2ZXJzaW9uGAEgASgFUgd2ZXJzaW9uEhIKBHRleHQYAiABKAlSBHRleH'
    'QSLQoEYm9keRgDIAEoCzIZLnRva3VseS5ub3Rlcy52MS5SaWNoVGV4dFIEYm9keRInCg9jb250'
    'ZW50X3dhcm5pbmcYBCABKAhSDmNvbnRlbnRXYXJuaW5nEjAKFGNvbnRlbnRfd2FybmluZ190ZX'
    'h0GAUgASgJUhJjb250ZW50V2FybmluZ1RleHQSOwoLcmVwbGFjZWRfYXQYBiABKAsyGi5nb29n'
    'bGUucHJvdG9idWYuVGltZXN0YW1wUgpyZXBsYWNlZEF0');

@$core.Deprecated('Use listNoteEditsRequestDescriptor instead')
const ListNoteEditsRequest$json = {
  '1': 'ListNoteEditsRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `ListNoteEditsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteEditsRequestDescriptor =
    $convert.base64Decode(
        'ChRMaXN0Tm90ZUVkaXRzUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use listNoteEditsResponseDescriptor instead')
const ListNoteEditsResponse$json = {
  '1': 'ListNoteEditsResponse',
  '2': [
    {
      '1': 'edits',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteEdit',
      '10': 'edits'
    },
  ],
};

/// Descriptor for `ListNoteEditsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteEditsResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0Tm90ZUVkaXRzUmVzcG9uc2USLwoFZWRpdHMYASADKAsyGS50b2t1bHkubm90ZXMudj'
    'EuTm90ZUVkaXRSBWVkaXRz');

@$core.Deprecated('Use redraftNoteRequestDescriptor instead')
const RedraftNoteRequest$json = {
  '1': 'RedraftNoteRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `RedraftNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List redraftNoteRequestDescriptor =
    $convert.base64Decode(
        'ChJSZWRyYWZ0Tm90ZVJlcXVlc3QSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlk');

@$core.Deprecated('Use redraftNoteResponseDescriptor instead')
const RedraftNoteResponse$json = {
  '1': 'RedraftNoteResponse',
  '2': [
    {
      '1': 'draft',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Draft',
      '10': 'draft'
    },
  ],
};

/// Descriptor for `RedraftNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List redraftNoteResponseDescriptor = $convert.base64Decode(
    'ChNSZWRyYWZ0Tm90ZVJlc3BvbnNlEiwKBWRyYWZ0GAEgASgLMhYudG9rdWx5Lm5vdGVzLnYxLk'
    'RyYWZ0UgVkcmFmdA==');

@$core.Deprecated('Use votePollRequestDescriptor instead')
const VotePollRequest$json = {
  '1': 'VotePollRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {'1': 'choices', '3': 2, '4': 3, '5': 5, '10': 'choices'},
  ],
};

/// Descriptor for `VotePollRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List votePollRequestDescriptor = $convert.base64Decode(
    'Cg9Wb3RlUG9sbFJlcXVlc3QSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlkEhgKB2Nob2ljZXMYAi'
    'ADKAVSB2Nob2ljZXM=');

@$core.Deprecated('Use votePollResponseDescriptor instead')
const VotePollResponse$json = {
  '1': 'VotePollResponse',
  '2': [
    {
      '1': 'poll',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Poll',
      '10': 'poll'
    },
  ],
};

/// Descriptor for `VotePollResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List votePollResponseDescriptor = $convert.base64Decode(
    'ChBWb3RlUG9sbFJlc3BvbnNlEikKBHBvbGwYASABKAsyFS50b2t1bHkubm90ZXMudjEuUG9sbF'
    'IEcG9sbA==');

@$core.Deprecated('Use getNoteAnalyticsRequestDescriptor instead')
const GetNoteAnalyticsRequest$json = {
  '1': 'GetNoteAnalyticsRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `GetNoteAnalyticsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNoteAnalyticsRequestDescriptor =
    $convert.base64Decode(
        'ChdHZXROb3RlQW5hbHl0aWNzUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use hourlyCountDescriptor instead')
const HourlyCount$json = {
  '1': 'HourlyCount',
  '2': [
    {
      '1': 'hour',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'hour'
    },
    {'1': 'count', '3': 2, '4': 1, '5': 3, '10': 'count'},
  ],
};

/// Descriptor for `HourlyCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hourlyCountDescriptor = $convert.base64Decode(
    'CgtIb3VybHlDb3VudBIuCgRob3VyGAEgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcF'
    'IEaG91chIUCgVjb3VudBgCIAEoA1IFY291bnQ=');

@$core.Deprecated('Use getNoteAnalyticsResponseDescriptor instead')
const GetNoteAnalyticsResponse$json = {
  '1': 'GetNoteAnalyticsResponse',
  '2': [
    {
      '1': 'counters',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteCounters',
      '10': 'counters'
    },
    {'1': 'impressions', '3': 2, '4': 1, '5': 3, '10': 'impressions'},
    {'1': 'engagements', '3': 3, '4': 1, '5': 3, '10': 'engagements'},
    {'1': 'engagement_rate', '3': 4, '4': 1, '5': 1, '10': 'engagementRate'},
    {
      '1': 'impressions_by_hour',
      '3': 5,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.HourlyCount',
      '10': 'impressionsByHour'
    },
  ],
};

/// Descriptor for `GetNoteAnalyticsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getNoteAnalyticsResponseDescriptor = $convert.base64Decode(
    'ChhHZXROb3RlQW5hbHl0aWNzUmVzcG9uc2USOQoIY291bnRlcnMYASABKAsyHS50b2t1bHkubm'
    '90ZXMudjEuTm90ZUNvdW50ZXJzUghjb3VudGVycxIgCgtpbXByZXNzaW9ucxgCIAEoA1ILaW1w'
    'cmVzc2lvbnMSIAoLZW5nYWdlbWVudHMYAyABKANSC2VuZ2FnZW1lbnRzEicKD2VuZ2FnZW1lbn'
    'RfcmF0ZRgEIAEoAVIOZW5nYWdlbWVudFJhdGUSTAoTaW1wcmVzc2lvbnNfYnlfaG91chgFIAMo'
    'CzIcLnRva3VseS5ub3Rlcy52MS5Ib3VybHlDb3VudFIRaW1wcmVzc2lvbnNCeUhvdXI=');

@$core.Deprecated('Use searchHashtagsRequestDescriptor instead')
const SearchHashtagsRequest$json = {
  '1': 'SearchHashtagsRequest',
  '2': [
    {'1': 'prefix', '3': 1, '4': 1, '5': 9, '10': 'prefix'},
    {'1': 'limit', '3': 2, '4': 1, '5': 5, '10': 'limit'},
  ],
};

/// Descriptor for `SearchHashtagsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchHashtagsRequestDescriptor = $convert.base64Decode(
    'ChVTZWFyY2hIYXNodGFnc1JlcXVlc3QSFgoGcHJlZml4GAEgASgJUgZwcmVmaXgSFAoFbGltaX'
    'QYAiABKAVSBWxpbWl0');

@$core.Deprecated('Use searchHashtagsResponseDescriptor instead')
const SearchHashtagsResponse$json = {
  '1': 'SearchHashtagsResponse',
  '2': [
    {
      '1': 'hashtags',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Hashtag',
      '10': 'hashtags'
    },
  ],
};

/// Descriptor for `SearchHashtagsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List searchHashtagsResponseDescriptor =
    $convert.base64Decode(
        'ChZTZWFyY2hIYXNodGFnc1Jlc3BvbnNlEjQKCGhhc2h0YWdzGAEgAygLMhgudG9rdWx5Lm5vdG'
        'VzLnYxLkhhc2h0YWdSCGhhc2h0YWdz');

@$core.Deprecated('Use draftContentDescriptor instead')
const DraftContent$json = {
  '1': 'DraftContent',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'asset_ids', '3': 2, '4': 3, '5': 9, '10': 'assetIds'},
    {'1': 'stamp_id', '3': 3, '4': 1, '5': 9, '10': 'stampId'},
    {
      '1': 'place',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.PlaceTag',
      '10': 'place'
    },
    {
      '1': 'visibility',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.common.v1.Visibility',
      '10': 'visibility'
    },
    {'1': 'reply_to_id', '3': 6, '4': 1, '5': 9, '10': 'replyToId'},
    {'1': 'quote_of_id', '3': 7, '4': 1, '5': 9, '10': 'quoteOfId'},
    {'1': 'content_warning', '3': 8, '4': 1, '5': 8, '10': 'contentWarning'},
    {'1': 'circle_id', '3': 10, '4': 1, '5': 9, '10': 'circleId'},
    {'1': 'direct_user_ids', '3': 11, '4': 3, '5': 9, '10': 'directUserIds'},
    {
      '1': 'content_warning_text',
      '3': 12,
      '4': 1,
      '5': 9,
      '10': 'contentWarningText'
    },
    {
      '1': 'attachment_details',
      '3': 13,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.AttachmentDetailsInput',
      '10': 'attachmentDetails'
    },
    {
      '1': 'poll',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.PollInput',
      '10': 'poll'
    },
    {'1': 'channel_id', '3': 15, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `DraftContent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List draftContentDescriptor = $convert.base64Decode(
    'CgxEcmFmdENvbnRlbnQSEgoEdGV4dBgBIAEoCVIEdGV4dBIbCglhc3NldF9pZHMYAiADKAlSCG'
    'Fzc2V0SWRzEhkKCHN0YW1wX2lkGAMgASgJUgdzdGFtcElkEi8KBXBsYWNlGAQgASgLMhkudG9r'
    'dWx5Lm5vdGVzLnYxLlBsYWNlVGFnUgVwbGFjZRI8Cgp2aXNpYmlsaXR5GAUgASgOMhwudG9rdW'
    'x5LmNvbW1vbi52MS5WaXNpYmlsaXR5Ugp2aXNpYmlsaXR5Eh4KC3JlcGx5X3RvX2lkGAYgASgJ'
    'UglyZXBseVRvSWQSHgoLcXVvdGVfb2ZfaWQYByABKAlSCXF1b3RlT2ZJZBInCg9jb250ZW50X3'
    'dhcm5pbmcYCCABKAhSDmNvbnRlbnRXYXJuaW5nEhsKCWNpcmNsZV9pZBgKIAEoCVIIY2lyY2xl'
    'SWQSJgoPZGlyZWN0X3VzZXJfaWRzGAsgAygJUg1kaXJlY3RVc2VySWRzEjAKFGNvbnRlbnRfd2'
    'FybmluZ190ZXh0GAwgASgJUhJjb250ZW50V2FybmluZ1RleHQSVgoSYXR0YWNobWVudF9kZXRh'
    'aWxzGA0gAygLMicudG9rdWx5Lm5vdGVzLnYxLkF0dGFjaG1lbnREZXRhaWxzSW5wdXRSEWF0dG'
    'FjaG1lbnREZXRhaWxzEi4KBHBvbGwYDiABKAsyGi50b2t1bHkubm90ZXMudjEuUG9sbElucHV0'
    'UgRwb2xsEh0KCmNoYW5uZWxfaWQYDyABKAlSCWNoYW5uZWxJZA==');

@$core.Deprecated('Use draftDescriptor instead')
const Draft$json = {
  '1': 'Draft',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'content',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.DraftContent',
      '10': 'content'
    },
    {
      '1': 'attachments',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.media.v1.Attachment',
      '10': 'attachments'
    },
    {
      '1': 'scheduled_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
    {'1': 'failure_reason', '3': 5, '4': 1, '5': 9, '10': 'failureReason'},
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
  ],
};

/// Descriptor for `Draft`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List draftDescriptor = $convert.base64Decode(
    'CgVEcmFmdBIOCgJpZBgBIAEoCVICaWQSNwoHY29udGVudBgCIAEoCzIdLnRva3VseS5ub3Rlcy'
    '52MS5EcmFmdENvbnRlbnRSB2NvbnRlbnQSPQoLYXR0YWNobWVudHMYAyADKAsyGy50b2t1bHku'
    'bWVkaWEudjEuQXR0YWNobWVudFILYXR0YWNobWVudHMSPQoMc2NoZWR1bGVkX2F0GAQgASgLMh'
    'ouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILc2NoZWR1bGVkQXQSJQoOZmFpbHVyZV9yZWFz'
    'b24YBSABKAlSDWZhaWx1cmVSZWFzb24SOQoKY3JlYXRlZF9hdBgGIAEoCzIaLmdvb2dsZS5wcm'
    '90b2J1Zi5UaW1lc3RhbXBSCWNyZWF0ZWRBdBI5Cgp1cGRhdGVkX2F0GAcgASgLMhouZ29vZ2xl'
    'LnByb3RvYnVmLlRpbWVzdGFtcFIJdXBkYXRlZEF0');

@$core.Deprecated('Use saveDraftRequestDescriptor instead')
const SaveDraftRequest$json = {
  '1': 'SaveDraftRequest',
  '2': [
    {'1': 'draft_id', '3': 1, '4': 1, '5': 9, '10': 'draftId'},
    {
      '1': 'content',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.DraftContent',
      '10': 'content'
    },
    {
      '1': 'scheduled_at',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'scheduledAt'
    },
  ],
};

/// Descriptor for `SaveDraftRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveDraftRequestDescriptor = $convert.base64Decode(
    'ChBTYXZlRHJhZnRSZXF1ZXN0EhkKCGRyYWZ0X2lkGAEgASgJUgdkcmFmdElkEjcKB2NvbnRlbn'
    'QYAiABKAsyHS50b2t1bHkubm90ZXMudjEuRHJhZnRDb250ZW50Ugdjb250ZW50Ej0KDHNjaGVk'
    'dWxlZF9hdBgDIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSC3NjaGVkdWxlZEF0');

@$core.Deprecated('Use saveDraftResponseDescriptor instead')
const SaveDraftResponse$json = {
  '1': 'SaveDraftResponse',
  '2': [
    {
      '1': 'draft',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Draft',
      '10': 'draft'
    },
  ],
};

/// Descriptor for `SaveDraftResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveDraftResponseDescriptor = $convert.base64Decode(
    'ChFTYXZlRHJhZnRSZXNwb25zZRIsCgVkcmFmdBgBIAEoCzIWLnRva3VseS5ub3Rlcy52MS5Ecm'
    'FmdFIFZHJhZnQ=');

@$core.Deprecated('Use getDraftRequestDescriptor instead')
const GetDraftRequest$json = {
  '1': 'GetDraftRequest',
  '2': [
    {'1': 'draft_id', '3': 1, '4': 1, '5': 9, '10': 'draftId'},
  ],
};

/// Descriptor for `GetDraftRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDraftRequestDescriptor = $convert.base64Decode(
    'Cg9HZXREcmFmdFJlcXVlc3QSGQoIZHJhZnRfaWQYASABKAlSB2RyYWZ0SWQ=');

@$core.Deprecated('Use getDraftResponseDescriptor instead')
const GetDraftResponse$json = {
  '1': 'GetDraftResponse',
  '2': [
    {
      '1': 'draft',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Draft',
      '10': 'draft'
    },
  ],
};

/// Descriptor for `GetDraftResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDraftResponseDescriptor = $convert.base64Decode(
    'ChBHZXREcmFmdFJlc3BvbnNlEiwKBWRyYWZ0GAEgASgLMhYudG9rdWx5Lm5vdGVzLnYxLkRyYW'
    'Z0UgVkcmFmdA==');

@$core.Deprecated('Use listDraftsRequestDescriptor instead')
const ListDraftsRequest$json = {
  '1': 'ListDraftsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'scheduled_only', '3': 2, '4': 1, '5': 8, '10': 'scheduledOnly'},
  ],
};

/// Descriptor for `ListDraftsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDraftsRequestDescriptor = $convert.base64Decode(
    'ChFMaXN0RHJhZnRzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYW'
    'dlUmVxdWVzdFIEcGFnZRIlCg5zY2hlZHVsZWRfb25seRgCIAEoCFINc2NoZWR1bGVkT25seQ==');

@$core.Deprecated('Use listDraftsResponseDescriptor instead')
const ListDraftsResponse$json = {
  '1': 'ListDraftsResponse',
  '2': [
    {
      '1': 'drafts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Draft',
      '10': 'drafts'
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

/// Descriptor for `ListDraftsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listDraftsResponseDescriptor = $convert.base64Decode(
    'ChJMaXN0RHJhZnRzUmVzcG9uc2USLgoGZHJhZnRzGAEgAygLMhYudG9rdWx5Lm5vdGVzLnYxLk'
    'RyYWZ0UgZkcmFmdHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9S'
    'BHBhZ2U=');

@$core.Deprecated('Use deleteDraftRequestDescriptor instead')
const DeleteDraftRequest$json = {
  '1': 'DeleteDraftRequest',
  '2': [
    {'1': 'draft_id', '3': 1, '4': 1, '5': 9, '10': 'draftId'},
  ],
};

/// Descriptor for `DeleteDraftRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteDraftRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVEcmFmdFJlcXVlc3QSGQoIZHJhZnRfaWQYASABKAlSB2RyYWZ0SWQ=');

@$core.Deprecated('Use deleteDraftResponseDescriptor instead')
const DeleteDraftResponse$json = {
  '1': 'DeleteDraftResponse',
};

/// Descriptor for `DeleteDraftResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteDraftResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVEcmFmdFJlc3BvbnNl');

@$core.Deprecated('Use publishDraftRequestDescriptor instead')
const PublishDraftRequest$json = {
  '1': 'PublishDraftRequest',
  '2': [
    {'1': 'draft_id', '3': 1, '4': 1, '5': 9, '10': 'draftId'},
  ],
};

/// Descriptor for `PublishDraftRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List publishDraftRequestDescriptor =
    $convert.base64Decode(
        'ChNQdWJsaXNoRHJhZnRSZXF1ZXN0EhkKCGRyYWZ0X2lkGAEgASgJUgdkcmFmdElk');

@$core.Deprecated('Use publishDraftResponseDescriptor instead')
const PublishDraftResponse$json = {
  '1': 'PublishDraftResponse',
  '2': [
    {
      '1': 'note',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'note'
    },
  ],
};

/// Descriptor for `PublishDraftResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List publishDraftResponseDescriptor = $convert.base64Decode(
    'ChRQdWJsaXNoRHJhZnRSZXNwb25zZRIpCgRub3RlGAEgASgLMhUudG9rdWx5Lm5vdGVzLnYxLk'
    '5vdGVSBG5vdGU=');

@$core.Deprecated('Use noteListDescriptor instead')
const NoteList$json = {
  '1': 'NoteList',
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
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {'1': 'public', '3': 5, '4': 1, '5': 8, '10': 'public'},
    {'1': 'member_count', '3': 6, '4': 1, '5': 5, '10': 'memberCount'},
    {'1': 'follower_count', '3': 7, '4': 1, '5': 5, '10': 'followerCount'},
    {'1': 'following', '3': 8, '4': 1, '5': 8, '10': 'following'},
    {'1': 'is_member', '3': 9, '4': 1, '5': 8, '10': 'isMember'},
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

/// Descriptor for `NoteList`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteListDescriptor = $convert.base64Decode(
    'CghOb3RlTGlzdBIOCgJpZBgBIAEoCVICaWQSMwoFb3duZXIYAiABKAsyHS50b2t1bHkuY29tbW'
    '9uLnYxLlVzZXJTdW1tYXJ5UgVvd25lchISCgRuYW1lGAMgASgJUgRuYW1lEiAKC2Rlc2NyaXB0'
    'aW9uGAQgASgJUgtkZXNjcmlwdGlvbhIWCgZwdWJsaWMYBSABKAhSBnB1YmxpYxIhCgxtZW1iZX'
    'JfY291bnQYBiABKAVSC21lbWJlckNvdW50EiUKDmZvbGxvd2VyX2NvdW50GAcgASgFUg1mb2xs'
    'b3dlckNvdW50EhwKCWZvbGxvd2luZxgIIAEoCFIJZm9sbG93aW5nEhsKCWlzX21lbWJlchgJIA'
    'EoCFIIaXNNZW1iZXISOQoKY3JlYXRlZF9hdBgKIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1l'
    'c3RhbXBSCWNyZWF0ZWRBdBI5Cgp1cGRhdGVkX2F0GAsgASgLMhouZ29vZ2xlLnByb3RvYnVmLl'
    'RpbWVzdGFtcFIJdXBkYXRlZEF0');

@$core.Deprecated('Use createListRequestDescriptor instead')
const CreateListRequest$json = {
  '1': 'CreateListRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'public', '3': 3, '4': 1, '5': 8, '10': 'public'},
  ],
};

/// Descriptor for `CreateListRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createListRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVMaXN0UmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEiAKC2Rlc2NyaXB0aW9uGA'
    'IgASgJUgtkZXNjcmlwdGlvbhIWCgZwdWJsaWMYAyABKAhSBnB1YmxpYw==');

@$core.Deprecated('Use createListResponseDescriptor instead')
const CreateListResponse$json = {
  '1': 'CreateListResponse',
  '2': [
    {
      '1': 'list',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'list'
    },
  ],
};

/// Descriptor for `CreateListResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createListResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVMaXN0UmVzcG9uc2USLQoEbGlzdBgBIAEoCzIZLnRva3VseS5ub3Rlcy52MS5Ob3'
    'RlTGlzdFIEbGlzdA==');

@$core.Deprecated('Use updateListRequestDescriptor instead')
const UpdateListRequest$json = {
  '1': 'UpdateListRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'public', '3': 4, '4': 1, '5': 8, '10': 'public'},
  ],
};

/// Descriptor for `UpdateListRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateListRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVMaXN0UmVxdWVzdBIXCgdsaXN0X2lkGAEgASgJUgZsaXN0SWQSEgoEbmFtZRgCIA'
    'EoCVIEbmFtZRIgCgtkZXNjcmlwdGlvbhgDIAEoCVILZGVzY3JpcHRpb24SFgoGcHVibGljGAQg'
    'ASgIUgZwdWJsaWM=');

@$core.Deprecated('Use updateListResponseDescriptor instead')
const UpdateListResponse$json = {
  '1': 'UpdateListResponse',
  '2': [
    {
      '1': 'list',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'list'
    },
  ],
};

/// Descriptor for `UpdateListResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateListResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVMaXN0UmVzcG9uc2USLQoEbGlzdBgBIAEoCzIZLnRva3VseS5ub3Rlcy52MS5Ob3'
    'RlTGlzdFIEbGlzdA==');

@$core.Deprecated('Use deleteListRequestDescriptor instead')
const DeleteListRequest$json = {
  '1': 'DeleteListRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
  ],
};

/// Descriptor for `DeleteListRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteListRequestDescriptor = $convert.base64Decode(
    'ChFEZWxldGVMaXN0UmVxdWVzdBIXCgdsaXN0X2lkGAEgASgJUgZsaXN0SWQ=');

@$core.Deprecated('Use deleteListResponseDescriptor instead')
const DeleteListResponse$json = {
  '1': 'DeleteListResponse',
};

/// Descriptor for `DeleteListResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteListResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVMaXN0UmVzcG9uc2U=');

@$core.Deprecated('Use getListRequestDescriptor instead')
const GetListRequest$json = {
  '1': 'GetListRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
  ],
};

/// Descriptor for `GetListRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getListRequestDescriptor = $convert
    .base64Decode('Cg5HZXRMaXN0UmVxdWVzdBIXCgdsaXN0X2lkGAEgASgJUgZsaXN0SWQ=');

@$core.Deprecated('Use getListResponseDescriptor instead')
const GetListResponse$json = {
  '1': 'GetListResponse',
  '2': [
    {
      '1': 'list',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'list'
    },
  ],
};

/// Descriptor for `GetListResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getListResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRMaXN0UmVzcG9uc2USLQoEbGlzdBgBIAEoCzIZLnRva3VseS5ub3Rlcy52MS5Ob3RlTG'
    'lzdFIEbGlzdA==');

@$core.Deprecated('Use listListsRequestDescriptor instead')
const ListListsRequest$json = {
  '1': 'ListListsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ListListsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listListsRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0TGlzdHNSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use listListsResponseDescriptor instead')
const ListListsResponse$json = {
  '1': 'ListListsResponse',
  '2': [
    {
      '1': 'lists',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'lists'
    },
  ],
};

/// Descriptor for `ListListsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listListsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0TGlzdHNSZXNwb25zZRIvCgVsaXN0cxgBIAMoCzIZLnRva3VseS5ub3Rlcy52MS5Ob3'
    'RlTGlzdFIFbGlzdHM=');

@$core.Deprecated('Use listFollowedListsRequestDescriptor instead')
const ListFollowedListsRequest$json = {
  '1': 'ListFollowedListsRequest',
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

/// Descriptor for `ListFollowedListsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowedListsRequestDescriptor =
    $convert.base64Decode(
        'ChhMaXN0Rm9sbG93ZWRMaXN0c1JlcXVlc3QSMQoEcGFnZRgBIAEoCzIdLnRva3VseS5jb21tb2'
        '4udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listFollowedListsResponseDescriptor instead')
const ListFollowedListsResponse$json = {
  '1': 'ListFollowedListsResponse',
  '2': [
    {
      '1': 'lists',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'lists'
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

/// Descriptor for `ListFollowedListsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listFollowedListsResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0Rm9sbG93ZWRMaXN0c1Jlc3BvbnNlEi8KBWxpc3RzGAEgAygLMhkudG9rdWx5Lm5vdG'
    'VzLnYxLk5vdGVMaXN0UgVsaXN0cxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5Q'
    'YWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use listListsContainingMeRequestDescriptor instead')
const ListListsContainingMeRequest$json = {
  '1': 'ListListsContainingMeRequest',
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

/// Descriptor for `ListListsContainingMeRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listListsContainingMeRequestDescriptor =
    $convert.base64Decode(
        'ChxMaXN0TGlzdHNDb250YWluaW5nTWVSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY2'
        '9tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listListsContainingMeResponseDescriptor instead')
const ListListsContainingMeResponse$json = {
  '1': 'ListListsContainingMeResponse',
  '2': [
    {
      '1': 'lists',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'lists'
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

/// Descriptor for `ListListsContainingMeResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listListsContainingMeResponseDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0TGlzdHNDb250YWluaW5nTWVSZXNwb25zZRIvCgVsaXN0cxgBIAMoCzIZLnRva3VseS'
        '5ub3Rlcy52MS5Ob3RlTGlzdFIFbGlzdHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
        'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use addListMembersRequestDescriptor instead')
const AddListMembersRequest$json = {
  '1': 'AddListMembersRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `AddListMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addListMembersRequestDescriptor = $convert.base64Decode(
    'ChVBZGRMaXN0TWVtYmVyc1JlcXVlc3QSFwoHbGlzdF9pZBgBIAEoCVIGbGlzdElkElsKCHVzZX'
    'JfaWRzGAIgAygJQkC6SAySAQkQMiIFcgOwAQGCtRgQVE9PX01BTllfTUVNQkVSU4q1GBkKC3N0'
    'cmluZy51dWlkEgpJTlZBTElEX0lEUgd1c2VySWRz');

@$core.Deprecated('Use addListMembersResponseDescriptor instead')
const AddListMembersResponse$json = {
  '1': 'AddListMembersResponse',
  '2': [
    {
      '1': 'list',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'list'
    },
  ],
};

/// Descriptor for `AddListMembersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addListMembersResponseDescriptor =
    $convert.base64Decode(
        'ChZBZGRMaXN0TWVtYmVyc1Jlc3BvbnNlEi0KBGxpc3QYASABKAsyGS50b2t1bHkubm90ZXMudj'
        'EuTm90ZUxpc3RSBGxpc3Q=');

@$core.Deprecated('Use removeListMembersRequestDescriptor instead')
const RemoveListMembersRequest$json = {
  '1': 'RemoveListMembersRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
    {'1': 'user_ids', '3': 2, '4': 3, '5': 9, '8': {}, '10': 'userIds'},
  ],
};

/// Descriptor for `RemoveListMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeListMembersRequestDescriptor = $convert.base64Decode(
    'ChhSZW1vdmVMaXN0TWVtYmVyc1JlcXVlc3QSFwoHbGlzdF9pZBgBIAEoCVIGbGlzdElkElsKCH'
    'VzZXJfaWRzGAIgAygJQkC6SAySAQkQMiIFcgOwAQGCtRgQVE9PX01BTllfTUVNQkVSU4q1GBkK'
    'C3N0cmluZy51dWlkEgpJTlZBTElEX0lEUgd1c2VySWRz');

@$core.Deprecated('Use removeListMembersResponseDescriptor instead')
const RemoveListMembersResponse$json = {
  '1': 'RemoveListMembersResponse',
  '2': [
    {
      '1': 'list',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'list'
    },
  ],
};

/// Descriptor for `RemoveListMembersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeListMembersResponseDescriptor =
    $convert.base64Decode(
        'ChlSZW1vdmVMaXN0TWVtYmVyc1Jlc3BvbnNlEi0KBGxpc3QYASABKAsyGS50b2t1bHkubm90ZX'
        'MudjEuTm90ZUxpc3RSBGxpc3Q=');

@$core.Deprecated('Use listListMembersRequestDescriptor instead')
const ListListMembersRequest$json = {
  '1': 'ListListMembersRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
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

/// Descriptor for `ListListMembersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listListMembersRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0TGlzdE1lbWJlcnNSZXF1ZXN0EhcKB2xpc3RfaWQYASABKAlSBmxpc3RJZBIxCgRwYW'
        'dlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listListMembersResponseDescriptor instead')
const ListListMembersResponse$json = {
  '1': 'ListListMembersResponse',
  '2': [
    {
      '1': 'members',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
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

/// Descriptor for `ListListMembersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listListMembersResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0TGlzdE1lbWJlcnNSZXNwb25zZRI3CgdtZW1iZXJzGAEgAygLMh0udG9rdWx5LmNvbW'
    '1vbi52MS5Vc2VyU3VtbWFyeVIHbWVtYmVycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use leaveListRequestDescriptor instead')
const LeaveListRequest$json = {
  '1': 'LeaveListRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
  ],
};

/// Descriptor for `LeaveListRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveListRequestDescriptor = $convert.base64Decode(
    'ChBMZWF2ZUxpc3RSZXF1ZXN0EhcKB2xpc3RfaWQYASABKAlSBmxpc3RJZA==');

@$core.Deprecated('Use leaveListResponseDescriptor instead')
const LeaveListResponse$json = {
  '1': 'LeaveListResponse',
};

/// Descriptor for `LeaveListResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List leaveListResponseDescriptor =
    $convert.base64Decode('ChFMZWF2ZUxpc3RSZXNwb25zZQ==');

@$core.Deprecated('Use followListRequestDescriptor instead')
const FollowListRequest$json = {
  '1': 'FollowListRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
  ],
};

/// Descriptor for `FollowListRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followListRequestDescriptor = $convert.base64Decode(
    'ChFGb2xsb3dMaXN0UmVxdWVzdBIXCgdsaXN0X2lkGAEgASgJUgZsaXN0SWQ=');

@$core.Deprecated('Use followListResponseDescriptor instead')
const FollowListResponse$json = {
  '1': 'FollowListResponse',
  '2': [
    {
      '1': 'list',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteList',
      '10': 'list'
    },
  ],
};

/// Descriptor for `FollowListResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followListResponseDescriptor = $convert.base64Decode(
    'ChJGb2xsb3dMaXN0UmVzcG9uc2USLQoEbGlzdBgBIAEoCzIZLnRva3VseS5ub3Rlcy52MS5Ob3'
    'RlTGlzdFIEbGlzdA==');

@$core.Deprecated('Use unfollowListRequestDescriptor instead')
const UnfollowListRequest$json = {
  '1': 'UnfollowListRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
  ],
};

/// Descriptor for `UnfollowListRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfollowListRequestDescriptor =
    $convert.base64Decode(
        'ChNVbmZvbGxvd0xpc3RSZXF1ZXN0EhcKB2xpc3RfaWQYASABKAlSBmxpc3RJZA==');

@$core.Deprecated('Use unfollowListResponseDescriptor instead')
const UnfollowListResponse$json = {
  '1': 'UnfollowListResponse',
};

/// Descriptor for `UnfollowListResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfollowListResponseDescriptor =
    $convert.base64Decode('ChRVbmZvbGxvd0xpc3RSZXNwb25zZQ==');

@$core.Deprecated('Use getListTimelineRequestDescriptor instead')
const GetListTimelineRequest$json = {
  '1': 'GetListTimelineRequest',
  '2': [
    {'1': 'list_id', '3': 1, '4': 1, '5': 9, '10': 'listId'},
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

/// Descriptor for `GetListTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getListTimelineRequestDescriptor =
    $convert.base64Decode(
        'ChZHZXRMaXN0VGltZWxpbmVSZXF1ZXN0EhcKB2xpc3RfaWQYASABKAlSBmxpc3RJZBIxCgRwYW'
        'dlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use getListTimelineResponseDescriptor instead')
const GetListTimelineResponse$json = {
  '1': 'GetListTimelineResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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

/// Descriptor for `GetListTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getListTimelineResponseDescriptor = $convert.base64Decode(
    'ChdHZXRMaXN0VGltZWxpbmVSZXNwb25zZRI4CgdlbnRyaWVzGAEgAygLMh4udG9rdWx5Lm5vdG'
    'VzLnYxLlRpbWVsaW5lRW50cnlSB2VudHJpZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21t'
    'b24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use keywordGroupDescriptor instead')
const KeywordGroup$json = {
  '1': 'KeywordGroup',
  '2': [
    {'1': 'words', '3': 1, '4': 3, '5': 9, '10': 'words'},
  ],
};

/// Descriptor for `KeywordGroup`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List keywordGroupDescriptor =
    $convert.base64Decode('CgxLZXl3b3JkR3JvdXASFAoFd29yZHMYASADKAlSBXdvcmRz');

@$core.Deprecated('Use antennaInputDescriptor instead')
const AntennaInput$json = {
  '1': 'AntennaInput',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'keywords',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.KeywordGroup',
      '8': {},
      '10': 'keywords'
    },
    {'1': 'exclude_words', '3': 3, '4': 3, '5': 9, '10': 'excludeWords'},
    {
      '1': 'source',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.AntennaSource',
      '10': 'source'
    },
    {'1': 'list_id', '3': 5, '4': 1, '5': 9, '10': 'listId'},
    {'1': 'user_ids', '3': 6, '4': 3, '5': 9, '10': 'userIds'},
    {'1': 'with_replies', '3': 7, '4': 1, '5': 8, '10': 'withReplies'},
    {'1': 'media_only', '3': 8, '4': 1, '5': 8, '10': 'mediaOnly'},
    {'1': 'notify', '3': 9, '4': 1, '5': 8, '10': 'notify'},
  ],
};

/// Descriptor for `AntennaInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List antennaInputDescriptor = $convert.base64Decode(
    'CgxBbnRlbm5hSW5wdXQSEgoEbmFtZRgBIAEoCVIEbmFtZRJXCghrZXl3b3JkcxgCIAMoCzIdLn'
    'Rva3VseS5ub3Rlcy52MS5LZXl3b3JkR3JvdXBCHLpIBZIBAhAKgrUYEElOVkFMSURfS0VZV09S'
    'RFNSCGtleXdvcmRzEiMKDWV4Y2x1ZGVfd29yZHMYAyADKAlSDGV4Y2x1ZGVXb3JkcxI2CgZzb3'
    'VyY2UYBCABKA4yHi50b2t1bHkubm90ZXMudjEuQW50ZW5uYVNvdXJjZVIGc291cmNlEhcKB2xp'
    'c3RfaWQYBSABKAlSBmxpc3RJZBIZCgh1c2VyX2lkcxgGIAMoCVIHdXNlcklkcxIhCgx3aXRoX3'
    'JlcGxpZXMYByABKAhSC3dpdGhSZXBsaWVzEh0KCm1lZGlhX29ubHkYCCABKAhSCW1lZGlhT25s'
    'eRIWCgZub3RpZnkYCSABKAhSBm5vdGlmeQ==');

@$core.Deprecated('Use antennaDescriptor instead')
const Antenna$json = {
  '1': 'Antenna',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {
      '1': 'keywords',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.KeywordGroup',
      '10': 'keywords'
    },
    {'1': 'exclude_words', '3': 4, '4': 3, '5': 9, '10': 'excludeWords'},
    {
      '1': 'source',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.AntennaSource',
      '10': 'source'
    },
    {'1': 'list_id', '3': 6, '4': 1, '5': 9, '10': 'listId'},
    {
      '1': 'users',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'users'
    },
    {'1': 'with_replies', '3': 8, '4': 1, '5': 8, '10': 'withReplies'},
    {'1': 'media_only', '3': 9, '4': 1, '5': 8, '10': 'mediaOnly'},
    {'1': 'notify', '3': 10, '4': 1, '5': 8, '10': 'notify'},
    {
      '1': 'last_matched_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastMatchedAt'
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
      '1': 'updated_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
  ],
};

/// Descriptor for `Antenna`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List antennaDescriptor = $convert.base64Decode(
    'CgdBbnRlbm5hEg4KAmlkGAEgASgJUgJpZBISCgRuYW1lGAIgASgJUgRuYW1lEjkKCGtleXdvcm'
    'RzGAMgAygLMh0udG9rdWx5Lm5vdGVzLnYxLktleXdvcmRHcm91cFIIa2V5d29yZHMSIwoNZXhj'
    'bHVkZV93b3JkcxgEIAMoCVIMZXhjbHVkZVdvcmRzEjYKBnNvdXJjZRgFIAEoDjIeLnRva3VseS'
    '5ub3Rlcy52MS5BbnRlbm5hU291cmNlUgZzb3VyY2USFwoHbGlzdF9pZBgGIAEoCVIGbGlzdElk'
    'EjMKBXVzZXJzGAcgAygLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIFdXNlcnMSIQ'
    'oMd2l0aF9yZXBsaWVzGAggASgIUgt3aXRoUmVwbGllcxIdCgptZWRpYV9vbmx5GAkgASgIUglt'
    'ZWRpYU9ubHkSFgoGbm90aWZ5GAogASgIUgZub3RpZnkSQgoPbGFzdF9tYXRjaGVkX2F0GAsgAS'
    'gLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFINbGFzdE1hdGNoZWRBdBI5CgpjcmVhdGVk'
    'X2F0GAwgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjkKCnVwZG'
    'F0ZWRfYXQYDSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgl1cGRhdGVkQXQ=');

@$core.Deprecated('Use createAntennaRequestDescriptor instead')
const CreateAntennaRequest$json = {
  '1': 'CreateAntennaRequest',
  '2': [
    {
      '1': 'antenna',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.AntennaInput',
      '10': 'antenna'
    },
  ],
};

/// Descriptor for `CreateAntennaRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAntennaRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVBbnRlbm5hUmVxdWVzdBI3CgdhbnRlbm5hGAEgASgLMh0udG9rdWx5Lm5vdGVzLn'
    'YxLkFudGVubmFJbnB1dFIHYW50ZW5uYQ==');

@$core.Deprecated('Use createAntennaResponseDescriptor instead')
const CreateAntennaResponse$json = {
  '1': 'CreateAntennaResponse',
  '2': [
    {
      '1': 'antenna',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Antenna',
      '10': 'antenna'
    },
  ],
};

/// Descriptor for `CreateAntennaResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createAntennaResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVBbnRlbm5hUmVzcG9uc2USMgoHYW50ZW5uYRgBIAEoCzIYLnRva3VseS5ub3Rlcy'
    '52MS5BbnRlbm5hUgdhbnRlbm5h');

@$core.Deprecated('Use updateAntennaRequestDescriptor instead')
const UpdateAntennaRequest$json = {
  '1': 'UpdateAntennaRequest',
  '2': [
    {'1': 'antenna_id', '3': 1, '4': 1, '5': 9, '10': 'antennaId'},
    {
      '1': 'antenna',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.AntennaInput',
      '10': 'antenna'
    },
  ],
};

/// Descriptor for `UpdateAntennaRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAntennaRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVBbnRlbm5hUmVxdWVzdBIdCgphbnRlbm5hX2lkGAEgASgJUglhbnRlbm5hSWQSNw'
    'oHYW50ZW5uYRgCIAEoCzIdLnRva3VseS5ub3Rlcy52MS5BbnRlbm5hSW5wdXRSB2FudGVubmE=');

@$core.Deprecated('Use updateAntennaResponseDescriptor instead')
const UpdateAntennaResponse$json = {
  '1': 'UpdateAntennaResponse',
  '2': [
    {
      '1': 'antenna',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Antenna',
      '10': 'antenna'
    },
  ],
};

/// Descriptor for `UpdateAntennaResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateAntennaResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVBbnRlbm5hUmVzcG9uc2USMgoHYW50ZW5uYRgBIAEoCzIYLnRva3VseS5ub3Rlcy'
    '52MS5BbnRlbm5hUgdhbnRlbm5h');

@$core.Deprecated('Use deleteAntennaRequestDescriptor instead')
const DeleteAntennaRequest$json = {
  '1': 'DeleteAntennaRequest',
  '2': [
    {'1': 'antenna_id', '3': 1, '4': 1, '5': 9, '10': 'antennaId'},
  ],
};

/// Descriptor for `DeleteAntennaRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAntennaRequestDescriptor = $convert.base64Decode(
    'ChREZWxldGVBbnRlbm5hUmVxdWVzdBIdCgphbnRlbm5hX2lkGAEgASgJUglhbnRlbm5hSWQ=');

@$core.Deprecated('Use deleteAntennaResponseDescriptor instead')
const DeleteAntennaResponse$json = {
  '1': 'DeleteAntennaResponse',
};

/// Descriptor for `DeleteAntennaResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteAntennaResponseDescriptor =
    $convert.base64Decode('ChVEZWxldGVBbnRlbm5hUmVzcG9uc2U=');

@$core.Deprecated('Use getAntennaRequestDescriptor instead')
const GetAntennaRequest$json = {
  '1': 'GetAntennaRequest',
  '2': [
    {'1': 'antenna_id', '3': 1, '4': 1, '5': 9, '10': 'antennaId'},
  ],
};

/// Descriptor for `GetAntennaRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAntennaRequestDescriptor = $convert.base64Decode(
    'ChFHZXRBbnRlbm5hUmVxdWVzdBIdCgphbnRlbm5hX2lkGAEgASgJUglhbnRlbm5hSWQ=');

@$core.Deprecated('Use getAntennaResponseDescriptor instead')
const GetAntennaResponse$json = {
  '1': 'GetAntennaResponse',
  '2': [
    {
      '1': 'antenna',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Antenna',
      '10': 'antenna'
    },
  ],
};

/// Descriptor for `GetAntennaResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAntennaResponseDescriptor = $convert.base64Decode(
    'ChJHZXRBbnRlbm5hUmVzcG9uc2USMgoHYW50ZW5uYRgBIAEoCzIYLnRva3VseS5ub3Rlcy52MS'
    '5BbnRlbm5hUgdhbnRlbm5h');

@$core.Deprecated('Use listAntennasRequestDescriptor instead')
const ListAntennasRequest$json = {
  '1': 'ListAntennasRequest',
};

/// Descriptor for `ListAntennasRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAntennasRequestDescriptor =
    $convert.base64Decode('ChNMaXN0QW50ZW5uYXNSZXF1ZXN0');

@$core.Deprecated('Use listAntennasResponseDescriptor instead')
const ListAntennasResponse$json = {
  '1': 'ListAntennasResponse',
  '2': [
    {
      '1': 'antennas',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Antenna',
      '10': 'antennas'
    },
  ],
};

/// Descriptor for `ListAntennasResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAntennasResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0QW50ZW5uYXNSZXNwb25zZRI0CghhbnRlbm5hcxgBIAMoCzIYLnRva3VseS5ub3Rlcy'
    '52MS5BbnRlbm5hUghhbnRlbm5hcw==');

@$core.Deprecated('Use getAntennaTimelineRequestDescriptor instead')
const GetAntennaTimelineRequest$json = {
  '1': 'GetAntennaTimelineRequest',
  '2': [
    {'1': 'antenna_id', '3': 1, '4': 1, '5': 9, '10': 'antennaId'},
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

/// Descriptor for `GetAntennaTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAntennaTimelineRequestDescriptor = $convert.base64Decode(
    'ChlHZXRBbnRlbm5hVGltZWxpbmVSZXF1ZXN0Eh0KCmFudGVubmFfaWQYASABKAlSCWFudGVubm'
    'FJZBIxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use getAntennaTimelineResponseDescriptor instead')
const GetAntennaTimelineResponse$json = {
  '1': 'GetAntennaTimelineResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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

/// Descriptor for `GetAntennaTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getAntennaTimelineResponseDescriptor =
    $convert.base64Decode(
        'ChpHZXRBbnRlbm5hVGltZWxpbmVSZXNwb25zZRI4CgdlbnRyaWVzGAEgAygLMh4udG9rdWx5Lm'
        '5vdGVzLnYxLlRpbWVsaW5lRW50cnlSB2VudHJpZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5j'
        'b21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use noteChannelDescriptor instead')
const NoteChannel$json = {
  '1': 'NoteChannel',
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
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {
      '1': 'banner',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'banner'
    },
    {'1': 'color', '3': 6, '4': 1, '5': 9, '10': 'color'},
    {'1': 'follower_count', '3': 7, '4': 1, '5': 3, '10': 'followerCount'},
    {'1': 'note_count', '3': 8, '4': 1, '5': 3, '10': 'noteCount'},
    {'1': 'archived', '3': 9, '4': 1, '5': 8, '10': 'archived'},
    {
      '1': 'last_note_at',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'lastNoteAt'
    },
    {
      '1': 'created_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {'1': 'following', '3': 12, '4': 1, '5': 8, '10': 'following'},
    {'1': 'is_owner', '3': 13, '4': 1, '5': 8, '10': 'isOwner'},
    {'1': 'is_moderator', '3': 14, '4': 1, '5': 8, '10': 'isModerator'},
    {'1': 'pinned_note_ids', '3': 15, '4': 3, '5': 9, '10': 'pinnedNoteIds'},
  ],
};

/// Descriptor for `NoteChannel`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteChannelDescriptor = $convert.base64Decode(
    'CgtOb3RlQ2hhbm5lbBIOCgJpZBgBIAEoCVICaWQSMwoFb3duZXIYAiABKAsyHS50b2t1bHkuY2'
    '9tbW9uLnYxLlVzZXJTdW1tYXJ5UgVvd25lchISCgRuYW1lGAMgASgJUgRuYW1lEiAKC2Rlc2Ny'
    'aXB0aW9uGAQgASgJUgtkZXNjcmlwdGlvbhIvCgZiYW5uZXIYBSABKAsyFy50b2t1bHkuY29tbW'
    '9uLnYxLkltYWdlUgZiYW5uZXISFAoFY29sb3IYBiABKAlSBWNvbG9yEiUKDmZvbGxvd2VyX2Nv'
    'dW50GAcgASgDUg1mb2xsb3dlckNvdW50Eh0KCm5vdGVfY291bnQYCCABKANSCW5vdGVDb3VudB'
    'IaCghhcmNoaXZlZBgJIAEoCFIIYXJjaGl2ZWQSPAoMbGFzdF9ub3RlX2F0GAogASgLMhouZ29v'
    'Z2xlLnByb3RvYnVmLlRpbWVzdGFtcFIKbGFzdE5vdGVBdBI5CgpjcmVhdGVkX2F0GAsgASgLMh'
    'ouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EhwKCWZvbGxvd2luZxgMIAEo'
    'CFIJZm9sbG93aW5nEhkKCGlzX293bmVyGA0gASgIUgdpc093bmVyEiEKDGlzX21vZGVyYXRvch'
    'gOIAEoCFILaXNNb2RlcmF0b3ISJgoPcGlubmVkX25vdGVfaWRzGA8gAygJUg1waW5uZWROb3Rl'
    'SWRz');

@$core.Deprecated('Use createChannelRequestDescriptor instead')
const CreateChannelRequest$json = {
  '1': 'CreateChannelRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'banner_asset_id', '3': 3, '4': 1, '5': 9, '10': 'bannerAssetId'},
    {'1': 'color', '3': 4, '4': 1, '5': 9, '10': 'color'},
  ],
};

/// Descriptor for `CreateChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createChannelRequestDescriptor = $convert.base64Decode(
    'ChRDcmVhdGVDaGFubmVsUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEiAKC2Rlc2NyaXB0aW'
    '9uGAIgASgJUgtkZXNjcmlwdGlvbhImCg9iYW5uZXJfYXNzZXRfaWQYAyABKAlSDWJhbm5lckFz'
    'c2V0SWQSFAoFY29sb3IYBCABKAlSBWNvbG9y');

@$core.Deprecated('Use createChannelResponseDescriptor instead')
const CreateChannelResponse$json = {
  '1': 'CreateChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteChannel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `CreateChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createChannelResponseDescriptor = $convert.base64Decode(
    'ChVDcmVhdGVDaGFubmVsUmVzcG9uc2USNgoHY2hhbm5lbBgBIAEoCzIcLnRva3VseS5ub3Rlcy'
    '52MS5Ob3RlQ2hhbm5lbFIHY2hhbm5lbA==');

@$core.Deprecated('Use updateChannelRequestDescriptor instead')
const UpdateChannelRequest$json = {
  '1': 'UpdateChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'banner_asset_id', '3': 4, '4': 1, '5': 9, '10': 'bannerAssetId'},
    {'1': 'color', '3': 5, '4': 1, '5': 9, '10': 'color'},
  ],
};

/// Descriptor for `UpdateChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChannelRequestDescriptor = $convert.base64Decode(
    'ChRVcGRhdGVDaGFubmVsUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQSEg'
    'oEbmFtZRgCIAEoCVIEbmFtZRIgCgtkZXNjcmlwdGlvbhgDIAEoCVILZGVzY3JpcHRpb24SJgoP'
    'YmFubmVyX2Fzc2V0X2lkGAQgASgJUg1iYW5uZXJBc3NldElkEhQKBWNvbG9yGAUgASgJUgVjb2'
    'xvcg==');

@$core.Deprecated('Use updateChannelResponseDescriptor instead')
const UpdateChannelResponse$json = {
  '1': 'UpdateChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteChannel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `UpdateChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateChannelResponseDescriptor = $convert.base64Decode(
    'ChVVcGRhdGVDaGFubmVsUmVzcG9uc2USNgoHY2hhbm5lbBgBIAEoCzIcLnRva3VseS5ub3Rlcy'
    '52MS5Ob3RlQ2hhbm5lbFIHY2hhbm5lbA==');

@$core.Deprecated('Use archiveChannelRequestDescriptor instead')
const ArchiveChannelRequest$json = {
  '1': 'ArchiveChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'archived', '3': 2, '4': 1, '5': 8, '10': 'archived'},
  ],
};

/// Descriptor for `ArchiveChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List archiveChannelRequestDescriptor = $convert.base64Decode(
    'ChVBcmNoaXZlQ2hhbm5lbFJlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElkEh'
    'oKCGFyY2hpdmVkGAIgASgIUghhcmNoaXZlZA==');

@$core.Deprecated('Use archiveChannelResponseDescriptor instead')
const ArchiveChannelResponse$json = {
  '1': 'ArchiveChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteChannel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `ArchiveChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List archiveChannelResponseDescriptor =
    $convert.base64Decode(
        'ChZBcmNoaXZlQ2hhbm5lbFJlc3BvbnNlEjYKB2NoYW5uZWwYASABKAsyHC50b2t1bHkubm90ZX'
        'MudjEuTm90ZUNoYW5uZWxSB2NoYW5uZWw=');

@$core.Deprecated('Use getChannelRequestDescriptor instead')
const GetChannelRequest$json = {
  '1': 'GetChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `GetChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelRequestDescriptor = $convert.base64Decode(
    'ChFHZXRDaGFubmVsUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQ=');

@$core.Deprecated('Use getChannelResponseDescriptor instead')
const GetChannelResponse$json = {
  '1': 'GetChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteChannel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `GetChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelResponseDescriptor = $convert.base64Decode(
    'ChJHZXRDaGFubmVsUmVzcG9uc2USNgoHY2hhbm5lbBgBIAEoCzIcLnRva3VseS5ub3Rlcy52MS'
    '5Ob3RlQ2hhbm5lbFIHY2hhbm5lbA==');

@$core.Deprecated('Use listChannelsRequestDescriptor instead')
const ListChannelsRequest$json = {
  '1': 'ListChannelsRequest',
  '2': [
    {
      '1': 'filter',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.ChannelFilter',
      '10': 'filter'
    },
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

/// Descriptor for `ListChannelsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelsRequestDescriptor = $convert.base64Decode(
    'ChNMaXN0Q2hhbm5lbHNSZXF1ZXN0EjYKBmZpbHRlchgBIAEoDjIeLnRva3VseS5ub3Rlcy52MS'
    '5DaGFubmVsRmlsdGVyUgZmaWx0ZXISFAoFcXVlcnkYAiABKAlSBXF1ZXJ5EjEKBHBhZ2UYAyAB'
    'KAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listChannelsResponseDescriptor instead')
const ListChannelsResponse$json = {
  '1': 'ListChannelsResponse',
  '2': [
    {
      '1': 'channels',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteChannel',
      '10': 'channels'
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

/// Descriptor for `ListChannelsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelsResponseDescriptor = $convert.base64Decode(
    'ChRMaXN0Q2hhbm5lbHNSZXNwb25zZRI4CghjaGFubmVscxgBIAMoCzIcLnRva3VseS5ub3Rlcy'
    '52MS5Ob3RlQ2hhbm5lbFIIY2hhbm5lbHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24u'
    'djEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use followChannelRequestDescriptor instead')
const FollowChannelRequest$json = {
  '1': 'FollowChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `FollowChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followChannelRequestDescriptor = $convert.base64Decode(
    'ChRGb2xsb3dDaGFubmVsUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSWQ=');

@$core.Deprecated('Use followChannelResponseDescriptor instead')
const FollowChannelResponse$json = {
  '1': 'FollowChannelResponse',
  '2': [
    {
      '1': 'channel',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteChannel',
      '10': 'channel'
    },
  ],
};

/// Descriptor for `FollowChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List followChannelResponseDescriptor = $convert.base64Decode(
    'ChVGb2xsb3dDaGFubmVsUmVzcG9uc2USNgoHY2hhbm5lbBgBIAEoCzIcLnRva3VseS5ub3Rlcy'
    '52MS5Ob3RlQ2hhbm5lbFIHY2hhbm5lbA==');

@$core.Deprecated('Use unfollowChannelRequestDescriptor instead')
const UnfollowChannelRequest$json = {
  '1': 'UnfollowChannelRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `UnfollowChannelRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfollowChannelRequestDescriptor =
    $convert.base64Decode(
        'ChZVbmZvbGxvd0NoYW5uZWxSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZWxJZA'
        '==');

@$core.Deprecated('Use unfollowChannelResponseDescriptor instead')
const UnfollowChannelResponse$json = {
  '1': 'UnfollowChannelResponse',
};

/// Descriptor for `UnfollowChannelResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unfollowChannelResponseDescriptor =
    $convert.base64Decode('ChdVbmZvbGxvd0NoYW5uZWxSZXNwb25zZQ==');

@$core.Deprecated('Use addChannelModeratorRequestDescriptor instead')
const AddChannelModeratorRequest$json = {
  '1': 'AddChannelModeratorRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `AddChannelModeratorRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addChannelModeratorRequestDescriptor =
    $convert.base64Decode(
        'ChpBZGRDaGFubmVsTW9kZXJhdG9yUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubm'
        'VsSWQSFwoHdXNlcl9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use addChannelModeratorResponseDescriptor instead')
const AddChannelModeratorResponse$json = {
  '1': 'AddChannelModeratorResponse',
};

/// Descriptor for `AddChannelModeratorResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addChannelModeratorResponseDescriptor =
    $convert.base64Decode('ChtBZGRDaGFubmVsTW9kZXJhdG9yUmVzcG9uc2U=');

@$core.Deprecated('Use removeChannelModeratorRequestDescriptor instead')
const RemoveChannelModeratorRequest$json = {
  '1': 'RemoveChannelModeratorRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'user_id', '3': 2, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `RemoveChannelModeratorRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeChannelModeratorRequestDescriptor =
    $convert.base64Decode(
        'Ch1SZW1vdmVDaGFubmVsTW9kZXJhdG9yUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaG'
        'FubmVsSWQSFwoHdXNlcl9pZBgCIAEoCVIGdXNlcklk');

@$core.Deprecated('Use removeChannelModeratorResponseDescriptor instead')
const RemoveChannelModeratorResponse$json = {
  '1': 'RemoveChannelModeratorResponse',
};

/// Descriptor for `RemoveChannelModeratorResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeChannelModeratorResponseDescriptor =
    $convert.base64Decode('Ch5SZW1vdmVDaGFubmVsTW9kZXJhdG9yUmVzcG9uc2U=');

@$core.Deprecated('Use listChannelModeratorsRequestDescriptor instead')
const ListChannelModeratorsRequest$json = {
  '1': 'ListChannelModeratorsRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
  ],
};

/// Descriptor for `ListChannelModeratorsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelModeratorsRequestDescriptor =
    $convert.base64Decode(
        'ChxMaXN0Q2hhbm5lbE1vZGVyYXRvcnNSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW'
        '5uZWxJZA==');

@$core.Deprecated('Use listChannelModeratorsResponseDescriptor instead')
const ListChannelModeratorsResponse$json = {
  '1': 'ListChannelModeratorsResponse',
  '2': [
    {
      '1': 'moderators',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'moderators'
    },
  ],
};

/// Descriptor for `ListChannelModeratorsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listChannelModeratorsResponseDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0Q2hhbm5lbE1vZGVyYXRvcnNSZXNwb25zZRI9Cgptb2RlcmF0b3JzGAEgAygLMh0udG'
        '9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbWFyeVIKbW9kZXJhdG9ycw==');

@$core.Deprecated('Use pinChannelNoteRequestDescriptor instead')
const PinChannelNoteRequest$json = {
  '1': 'PinChannelNoteRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'note_id', '3': 2, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `PinChannelNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinChannelNoteRequestDescriptor = $convert.base64Decode(
    'ChVQaW5DaGFubmVsTm90ZVJlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbElkEh'
    'cKB25vdGVfaWQYAiABKAlSBm5vdGVJZA==');

@$core.Deprecated('Use pinChannelNoteResponseDescriptor instead')
const PinChannelNoteResponse$json = {
  '1': 'PinChannelNoteResponse',
};

/// Descriptor for `PinChannelNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pinChannelNoteResponseDescriptor =
    $convert.base64Decode('ChZQaW5DaGFubmVsTm90ZVJlc3BvbnNl');

@$core.Deprecated('Use unpinChannelNoteRequestDescriptor instead')
const UnpinChannelNoteRequest$json = {
  '1': 'UnpinChannelNoteRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'note_id', '3': 2, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `UnpinChannelNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinChannelNoteRequestDescriptor =
    $convert.base64Decode(
        'ChdVbnBpbkNoYW5uZWxOb3RlUmVxdWVzdBIdCgpjaGFubmVsX2lkGAEgASgJUgljaGFubmVsSW'
        'QSFwoHbm90ZV9pZBgCIAEoCVIGbm90ZUlk');

@$core.Deprecated('Use unpinChannelNoteResponseDescriptor instead')
const UnpinChannelNoteResponse$json = {
  '1': 'UnpinChannelNoteResponse',
};

/// Descriptor for `UnpinChannelNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unpinChannelNoteResponseDescriptor =
    $convert.base64Decode('ChhVbnBpbkNoYW5uZWxOb3RlUmVzcG9uc2U=');

@$core.Deprecated('Use removeChannelNoteRequestDescriptor instead')
const RemoveChannelNoteRequest$json = {
  '1': 'RemoveChannelNoteRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
    {'1': 'note_id', '3': 2, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `RemoveChannelNoteRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeChannelNoteRequestDescriptor =
    $convert.base64Decode(
        'ChhSZW1vdmVDaGFubmVsTm90ZVJlcXVlc3QSHQoKY2hhbm5lbF9pZBgBIAEoCVIJY2hhbm5lbE'
        'lkEhcKB25vdGVfaWQYAiABKAlSBm5vdGVJZA==');

@$core.Deprecated('Use removeChannelNoteResponseDescriptor instead')
const RemoveChannelNoteResponse$json = {
  '1': 'RemoveChannelNoteResponse',
};

/// Descriptor for `RemoveChannelNoteResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeChannelNoteResponseDescriptor =
    $convert.base64Decode('ChlSZW1vdmVDaGFubmVsTm90ZVJlc3BvbnNl');

@$core.Deprecated('Use getChannelTimelineRequestDescriptor instead')
const GetChannelTimelineRequest$json = {
  '1': 'GetChannelTimelineRequest',
  '2': [
    {'1': 'channel_id', '3': 1, '4': 1, '5': 9, '10': 'channelId'},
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

/// Descriptor for `GetChannelTimelineRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelTimelineRequestDescriptor = $convert.base64Decode(
    'ChlHZXRDaGFubmVsVGltZWxpbmVSZXF1ZXN0Eh0KCmNoYW5uZWxfaWQYASABKAlSCWNoYW5uZW'
    'xJZBIxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use getChannelTimelineResponseDescriptor instead')
const GetChannelTimelineResponse$json = {
  '1': 'GetChannelTimelineResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.TimelineEntry',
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
    {
      '1': 'pinned_notes',
      '3': 3,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'pinnedNotes'
    },
  ],
};

/// Descriptor for `GetChannelTimelineResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getChannelTimelineResponseDescriptor = $convert.base64Decode(
    'ChpHZXRDaGFubmVsVGltZWxpbmVSZXNwb25zZRI4CgdlbnRyaWVzGAEgAygLMh4udG9rdWx5Lm'
    '5vdGVzLnYxLlRpbWVsaW5lRW50cnlSB2VudHJpZXMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5j'
    'b21tb24udjEuUGFnZUluZm9SBHBhZ2USOAoMcGlubmVkX25vdGVzGAMgAygLMhUudG9rdWx5Lm'
    '5vdGVzLnYxLk5vdGVSC3Bpbm5lZE5vdGVz');

@$core.Deprecated('Use clipDescriptor instead')
const Clip$json = {
  '1': 'Clip',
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
    {'1': 'name', '3': 3, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {'1': 'public', '3': 5, '4': 1, '5': 8, '10': 'public'},
    {'1': 'note_count', '3': 6, '4': 1, '5': 5, '10': 'noteCount'},
    {
      '1': 'created_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'updated_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'updatedAt'
    },
    {'1': 'contains_note', '3': 9, '4': 1, '5': 8, '10': 'containsNote'},
  ],
};

/// Descriptor for `Clip`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List clipDescriptor = $convert.base64Decode(
    'CgRDbGlwEg4KAmlkGAEgASgJUgJpZBIzCgVvd25lchgCIAEoCzIdLnRva3VseS5jb21tb24udj'
    'EuVXNlclN1bW1hcnlSBW93bmVyEhIKBG5hbWUYAyABKAlSBG5hbWUSIAoLZGVzY3JpcHRpb24Y'
    'BCABKAlSC2Rlc2NyaXB0aW9uEhYKBnB1YmxpYxgFIAEoCFIGcHVibGljEh0KCm5vdGVfY291bn'
    'QYBiABKAVSCW5vdGVDb3VudBI5CgpjcmVhdGVkX2F0GAcgASgLMhouZ29vZ2xlLnByb3RvYnVm'
    'LlRpbWVzdGFtcFIJY3JlYXRlZEF0EjkKCnVwZGF0ZWRfYXQYCCABKAsyGi5nb29nbGUucHJvdG'
    '9idWYuVGltZXN0YW1wUgl1cGRhdGVkQXQSIwoNY29udGFpbnNfbm90ZRgJIAEoCFIMY29udGFp'
    'bnNOb3Rl');

@$core.Deprecated('Use createClipRequestDescriptor instead')
const CreateClipRequest$json = {
  '1': 'CreateClipRequest',
  '2': [
    {'1': 'name', '3': 1, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 2, '4': 1, '5': 9, '10': 'description'},
    {'1': 'public', '3': 3, '4': 1, '5': 8, '10': 'public'},
  ],
};

/// Descriptor for `CreateClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createClipRequestDescriptor = $convert.base64Decode(
    'ChFDcmVhdGVDbGlwUmVxdWVzdBISCgRuYW1lGAEgASgJUgRuYW1lEiAKC2Rlc2NyaXB0aW9uGA'
    'IgASgJUgtkZXNjcmlwdGlvbhIWCgZwdWJsaWMYAyABKAhSBnB1YmxpYw==');

@$core.Deprecated('Use createClipResponseDescriptor instead')
const CreateClipResponse$json = {
  '1': 'CreateClipResponse',
  '2': [
    {
      '1': 'clip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Clip',
      '10': 'clip'
    },
  ],
};

/// Descriptor for `CreateClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createClipResponseDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVDbGlwUmVzcG9uc2USKQoEY2xpcBgBIAEoCzIVLnRva3VseS5ub3Rlcy52MS5DbG'
    'lwUgRjbGlw');

@$core.Deprecated('Use updateClipRequestDescriptor instead')
const UpdateClipRequest$json = {
  '1': 'UpdateClipRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
    {'1': 'name', '3': 2, '4': 1, '5': 9, '10': 'name'},
    {'1': 'description', '3': 3, '4': 1, '5': 9, '10': 'description'},
    {'1': 'public', '3': 4, '4': 1, '5': 8, '10': 'public'},
  ],
};

/// Descriptor for `UpdateClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateClipRequestDescriptor = $convert.base64Decode(
    'ChFVcGRhdGVDbGlwUmVxdWVzdBIXCgdjbGlwX2lkGAEgASgJUgZjbGlwSWQSEgoEbmFtZRgCIA'
    'EoCVIEbmFtZRIgCgtkZXNjcmlwdGlvbhgDIAEoCVILZGVzY3JpcHRpb24SFgoGcHVibGljGAQg'
    'ASgIUgZwdWJsaWM=');

@$core.Deprecated('Use updateClipResponseDescriptor instead')
const UpdateClipResponse$json = {
  '1': 'UpdateClipResponse',
  '2': [
    {
      '1': 'clip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Clip',
      '10': 'clip'
    },
  ],
};

/// Descriptor for `UpdateClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateClipResponseDescriptor = $convert.base64Decode(
    'ChJVcGRhdGVDbGlwUmVzcG9uc2USKQoEY2xpcBgBIAEoCzIVLnRva3VseS5ub3Rlcy52MS5DbG'
    'lwUgRjbGlw');

@$core.Deprecated('Use deleteClipRequestDescriptor instead')
const DeleteClipRequest$json = {
  '1': 'DeleteClipRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
  ],
};

/// Descriptor for `DeleteClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteClipRequestDescriptor = $convert.base64Decode(
    'ChFEZWxldGVDbGlwUmVxdWVzdBIXCgdjbGlwX2lkGAEgASgJUgZjbGlwSWQ=');

@$core.Deprecated('Use deleteClipResponseDescriptor instead')
const DeleteClipResponse$json = {
  '1': 'DeleteClipResponse',
};

/// Descriptor for `DeleteClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteClipResponseDescriptor =
    $convert.base64Decode('ChJEZWxldGVDbGlwUmVzcG9uc2U=');

@$core.Deprecated('Use getClipRequestDescriptor instead')
const GetClipRequest$json = {
  '1': 'GetClipRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
  ],
};

/// Descriptor for `GetClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getClipRequestDescriptor = $convert
    .base64Decode('Cg5HZXRDbGlwUmVxdWVzdBIXCgdjbGlwX2lkGAEgASgJUgZjbGlwSWQ=');

@$core.Deprecated('Use getClipResponseDescriptor instead')
const GetClipResponse$json = {
  '1': 'GetClipResponse',
  '2': [
    {
      '1': 'clip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Clip',
      '10': 'clip'
    },
  ],
};

/// Descriptor for `GetClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getClipResponseDescriptor = $convert.base64Decode(
    'Cg9HZXRDbGlwUmVzcG9uc2USKQoEY2xpcBgBIAEoCzIVLnRva3VseS5ub3Rlcy52MS5DbGlwUg'
    'RjbGlw');

@$core.Deprecated('Use listClipsRequestDescriptor instead')
const ListClipsRequest$json = {
  '1': 'ListClipsRequest',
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
    {'1': 'note_id', '3': 3, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `ListClipsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listClipsRequestDescriptor = $convert.base64Decode(
    'ChBMaXN0Q2xpcHNSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIxCgRwYWdlGAIgAS'
    'gLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZRIXCgdub3RlX2lkGAMgASgJ'
    'UgZub3RlSWQ=');

@$core.Deprecated('Use listClipsResponseDescriptor instead')
const ListClipsResponse$json = {
  '1': 'ListClipsResponse',
  '2': [
    {
      '1': 'clips',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Clip',
      '10': 'clips'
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

/// Descriptor for `ListClipsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listClipsResponseDescriptor = $convert.base64Decode(
    'ChFMaXN0Q2xpcHNSZXNwb25zZRIrCgVjbGlwcxgBIAMoCzIVLnRva3VseS5ub3Rlcy52MS5DbG'
    'lwUgVjbGlwcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFn'
    'ZQ==');

@$core.Deprecated('Use addNoteToClipRequestDescriptor instead')
const AddNoteToClipRequest$json = {
  '1': 'AddNoteToClipRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
    {'1': 'note_id', '3': 2, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `AddNoteToClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addNoteToClipRequestDescriptor = $convert.base64Decode(
    'ChRBZGROb3RlVG9DbGlwUmVxdWVzdBIXCgdjbGlwX2lkGAEgASgJUgZjbGlwSWQSFwoHbm90ZV'
    '9pZBgCIAEoCVIGbm90ZUlk');

@$core.Deprecated('Use addNoteToClipResponseDescriptor instead')
const AddNoteToClipResponse$json = {
  '1': 'AddNoteToClipResponse',
  '2': [
    {
      '1': 'clip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Clip',
      '10': 'clip'
    },
  ],
};

/// Descriptor for `AddNoteToClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List addNoteToClipResponseDescriptor = $convert.base64Decode(
    'ChVBZGROb3RlVG9DbGlwUmVzcG9uc2USKQoEY2xpcBgBIAEoCzIVLnRva3VseS5ub3Rlcy52MS'
    '5DbGlwUgRjbGlw');

@$core.Deprecated('Use removeNoteFromClipRequestDescriptor instead')
const RemoveNoteFromClipRequest$json = {
  '1': 'RemoveNoteFromClipRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
    {'1': 'note_id', '3': 2, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `RemoveNoteFromClipRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeNoteFromClipRequestDescriptor =
    $convert.base64Decode(
        'ChlSZW1vdmVOb3RlRnJvbUNsaXBSZXF1ZXN0EhcKB2NsaXBfaWQYASABKAlSBmNsaXBJZBIXCg'
        'dub3RlX2lkGAIgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use removeNoteFromClipResponseDescriptor instead')
const RemoveNoteFromClipResponse$json = {
  '1': 'RemoveNoteFromClipResponse',
  '2': [
    {
      '1': 'clip',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Clip',
      '10': 'clip'
    },
  ],
};

/// Descriptor for `RemoveNoteFromClipResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeNoteFromClipResponseDescriptor =
    $convert.base64Decode(
        'ChpSZW1vdmVOb3RlRnJvbUNsaXBSZXNwb25zZRIpCgRjbGlwGAEgASgLMhUudG9rdWx5Lm5vdG'
        'VzLnYxLkNsaXBSBGNsaXA=');

@$core.Deprecated('Use getClipNotesRequestDescriptor instead')
const GetClipNotesRequest$json = {
  '1': 'GetClipNotesRequest',
  '2': [
    {'1': 'clip_id', '3': 1, '4': 1, '5': 9, '10': 'clipId'},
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

/// Descriptor for `GetClipNotesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getClipNotesRequestDescriptor = $convert.base64Decode(
    'ChNHZXRDbGlwTm90ZXNSZXF1ZXN0EhcKB2NsaXBfaWQYASABKAlSBmNsaXBJZBIxCgRwYWdlGA'
    'IgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use getClipNotesResponseDescriptor instead')
const GetClipNotesResponse$json = {
  '1': 'GetClipNotesResponse',
  '2': [
    {
      '1': 'notes',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Note',
      '10': 'notes'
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

/// Descriptor for `GetClipNotesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getClipNotesResponseDescriptor = $convert.base64Decode(
    'ChRHZXRDbGlwTm90ZXNSZXNwb25zZRIrCgVub3RlcxgBIAMoCzIVLnRva3VseS5ub3Rlcy52MS'
    '5Ob3RlUgVub3RlcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52MS5QYWdlSW5mb1IE'
    'cGFnZQ==');

@$core.Deprecated('Use listNoteClipsRequestDescriptor instead')
const ListNoteClipsRequest$json = {
  '1': 'ListNoteClipsRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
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

/// Descriptor for `ListNoteClipsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteClipsRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0Tm90ZUNsaXBzUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQSMQoEcGFnZR'
    'gCIAEoCzIdLnRva3VseS5jb21tb24udjEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listNoteClipsResponseDescriptor instead')
const ListNoteClipsResponse$json = {
  '1': 'ListNoteClipsResponse',
  '2': [
    {
      '1': 'clips',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Clip',
      '10': 'clips'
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

/// Descriptor for `ListNoteClipsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listNoteClipsResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0Tm90ZUNsaXBzUmVzcG9uc2USKwoFY2xpcHMYASADKAsyFS50b2t1bHkubm90ZXMudj'
    'EuQ2xpcFIFY2xpcHMSLgoEcGFnZRgCIAEoCzIaLnRva3VseS5jb21tb24udjEuUGFnZUluZm9S'
    'BHBhZ2U=');

@$core.Deprecated('Use mutedWordDescriptor instead')
const MutedWord$json = {
  '1': 'MutedWord',
  '2': [
    {'1': 'text', '3': 1, '4': 1, '5': 9, '10': 'text'},
    {'1': 'regex', '3': 2, '4': 1, '5': 8, '10': 'regex'},
  ],
};

/// Descriptor for `MutedWord`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List mutedWordDescriptor = $convert.base64Decode(
    'CglNdXRlZFdvcmQSEgoEdGV4dBgBIAEoCVIEdGV4dBIUCgVyZWdleBgCIAEoCFIFcmVnZXg=');

@$core.Deprecated('Use getMuteSettingsRequestDescriptor instead')
const GetMuteSettingsRequest$json = {
  '1': 'GetMuteSettingsRequest',
};

/// Descriptor for `GetMuteSettingsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMuteSettingsRequestDescriptor =
    $convert.base64Decode('ChZHZXRNdXRlU2V0dGluZ3NSZXF1ZXN0');

@$core.Deprecated('Use getMuteSettingsResponseDescriptor instead')
const GetMuteSettingsResponse$json = {
  '1': 'GetMuteSettingsResponse',
  '2': [
    {
      '1': 'words',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.MutedWord',
      '10': 'words'
    },
    {
      '1': 'renotes_hidden_from',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'renotesHiddenFrom'
    },
    {'1': 'muted_thread_ids', '3': 3, '4': 3, '5': 9, '10': 'mutedThreadIds'},
  ],
};

/// Descriptor for `GetMuteSettingsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getMuteSettingsResponseDescriptor = $convert.base64Decode(
    'ChdHZXRNdXRlU2V0dGluZ3NSZXNwb25zZRIwCgV3b3JkcxgBIAMoCzIaLnRva3VseS5ub3Rlcy'
    '52MS5NdXRlZFdvcmRSBXdvcmRzEk0KE3Jlbm90ZXNfaGlkZGVuX2Zyb20YAiADKAsyHS50b2t1'
    'bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UhFyZW5vdGVzSGlkZGVuRnJvbRIoChBtdXRlZF90aH'
    'JlYWRfaWRzGAMgAygJUg5tdXRlZFRocmVhZElkcw==');

@$core.Deprecated('Use updateMutedWordsRequestDescriptor instead')
const UpdateMutedWordsRequest$json = {
  '1': 'UpdateMutedWordsRequest',
  '2': [
    {
      '1': 'words',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.MutedWord',
      '8': {},
      '10': 'words'
    },
  ],
};

/// Descriptor for `UpdateMutedWordsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateMutedWordsRequestDescriptor = $convert.base64Decode(
    'ChdVcGRhdGVNdXRlZFdvcmRzUmVxdWVzdBJSCgV3b3JkcxgBIAMoCzIaLnRva3VseS5ub3Rlcy'
    '52MS5NdXRlZFdvcmRCILpIBZIBAhBkgrUYFFRPT19NQU5ZX01VVEVEX1dPUkRTUgV3b3Jkcw==');

@$core.Deprecated('Use updateMutedWordsResponseDescriptor instead')
const UpdateMutedWordsResponse$json = {
  '1': 'UpdateMutedWordsResponse',
  '2': [
    {
      '1': 'words',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.MutedWord',
      '10': 'words'
    },
  ],
};

/// Descriptor for `UpdateMutedWordsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateMutedWordsResponseDescriptor =
    $convert.base64Decode(
        'ChhVcGRhdGVNdXRlZFdvcmRzUmVzcG9uc2USMAoFd29yZHMYASADKAsyGi50b2t1bHkubm90ZX'
        'MudjEuTXV0ZWRXb3JkUgV3b3Jkcw==');

@$core.Deprecated('Use muteThreadRequestDescriptor instead')
const MuteThreadRequest$json = {
  '1': 'MuteThreadRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `MuteThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List muteThreadRequestDescriptor = $convert.base64Decode(
    'ChFNdXRlVGhyZWFkUmVxdWVzdBIXCgdub3RlX2lkGAEgASgJUgZub3RlSWQ=');

@$core.Deprecated('Use muteThreadResponseDescriptor instead')
const MuteThreadResponse$json = {
  '1': 'MuteThreadResponse',
};

/// Descriptor for `MuteThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List muteThreadResponseDescriptor =
    $convert.base64Decode('ChJNdXRlVGhyZWFkUmVzcG9uc2U=');

@$core.Deprecated('Use unmuteThreadRequestDescriptor instead')
const UnmuteThreadRequest$json = {
  '1': 'UnmuteThreadRequest',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
  ],
};

/// Descriptor for `UnmuteThreadRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unmuteThreadRequestDescriptor =
    $convert.base64Decode(
        'ChNVbm11dGVUaHJlYWRSZXF1ZXN0EhcKB25vdGVfaWQYASABKAlSBm5vdGVJZA==');

@$core.Deprecated('Use unmuteThreadResponseDescriptor instead')
const UnmuteThreadResponse$json = {
  '1': 'UnmuteThreadResponse',
};

/// Descriptor for `UnmuteThreadResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List unmuteThreadResponseDescriptor =
    $convert.base64Decode('ChRVbm11dGVUaHJlYWRSZXNwb25zZQ==');

@$core.Deprecated('Use hideRenotesFromRequestDescriptor instead')
const HideRenotesFromRequest$json = {
  '1': 'HideRenotesFromRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `HideRenotesFromRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hideRenotesFromRequestDescriptor =
    $convert.base64Decode(
        'ChZIaWRlUmVub3Rlc0Zyb21SZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use hideRenotesFromResponseDescriptor instead')
const HideRenotesFromResponse$json = {
  '1': 'HideRenotesFromResponse',
};

/// Descriptor for `HideRenotesFromResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List hideRenotesFromResponseDescriptor =
    $convert.base64Decode('ChdIaWRlUmVub3Rlc0Zyb21SZXNwb25zZQ==');

@$core.Deprecated('Use showRenotesFromRequestDescriptor instead')
const ShowRenotesFromRequest$json = {
  '1': 'ShowRenotesFromRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ShowRenotesFromRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List showRenotesFromRequestDescriptor =
    $convert.base64Decode(
        'ChZTaG93UmVub3Rlc0Zyb21SZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use showRenotesFromResponseDescriptor instead')
const ShowRenotesFromResponse$json = {
  '1': 'ShowRenotesFromResponse',
};

/// Descriptor for `ShowRenotesFromResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List showRenotesFromResponseDescriptor =
    $convert.base64Decode('ChdTaG93UmVub3Rlc0Zyb21SZXNwb25zZQ==');

@$core.Deprecated('Use storyDescriptor instead')
const Story$json = {
  '1': 'Story',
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
    {
      '1': 'items',
      '3': 4,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.StoryItem',
      '10': 'items'
    },
    {
      '1': 'audience',
      '3': 5,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.StoryAudience',
      '10': 'audience'
    },
    {
      '1': 'created_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'expires_at',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
    {'1': 'expired', '3': 8, '4': 1, '5': 8, '10': 'expired'},
    {'1': 'viewed', '3': 9, '4': 1, '5': 8, '10': 'viewed'},
    {'1': 'my_reaction', '3': 10, '4': 1, '5': 9, '10': 'myReaction'},
    {'1': 'view_count', '3': 11, '4': 1, '5': 5, '10': 'viewCount'},
    {'1': 'reaction_count', '3': 12, '4': 1, '5': 5, '10': 'reactionCount'},
    {
      '1': 'audience_user_ids',
      '3': 13,
      '4': 3,
      '5': 9,
      '10': 'audienceUserIds'
    },
    {'1': 'highlighted', '3': 14, '4': 1, '5': 8, '10': 'highlighted'},
  ],
};

/// Descriptor for `Story`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyDescriptor = $convert.base64Decode(
    'CgVTdG9yeRIOCgJpZBgBIAEoCVICaWQSMwoFb3duZXIYAiABKAsyHS50b2t1bHkuY29tbW9uLn'
    'YxLlVzZXJTdW1tYXJ5UgVvd25lchIUCgV0aXRsZRgDIAEoCVIFdGl0bGUSMAoFaXRlbXMYBCAD'
    'KAsyGi50b2t1bHkubm90ZXMudjEuU3RvcnlJdGVtUgVpdGVtcxI6CghhdWRpZW5jZRgFIAEoDj'
    'IeLnRva3VseS5ub3Rlcy52MS5TdG9yeUF1ZGllbmNlUghhdWRpZW5jZRI5CgpjcmVhdGVkX2F0'
    'GAYgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJY3JlYXRlZEF0EjkKCmV4cGlyZX'
    'NfYXQYByABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUglleHBpcmVzQXQSGAoHZXhw'
    'aXJlZBgIIAEoCFIHZXhwaXJlZBIWCgZ2aWV3ZWQYCSABKAhSBnZpZXdlZBIfCgtteV9yZWFjdG'
    'lvbhgKIAEoCVIKbXlSZWFjdGlvbhIdCgp2aWV3X2NvdW50GAsgASgFUgl2aWV3Q291bnQSJQoO'
    'cmVhY3Rpb25fY291bnQYDCABKAVSDXJlYWN0aW9uQ291bnQSKgoRYXVkaWVuY2VfdXNlcl9pZH'
    'MYDSADKAlSD2F1ZGllbmNlVXNlcklkcxIgCgtoaWdobGlnaHRlZBgOIAEoCFILaGlnaGxpZ2h0'
    'ZWQ=');

@$core.Deprecated('Use storyItemDescriptor instead')
const StoryItem$json = {
  '1': 'StoryItem',
  '2': [
    {
      '1': 'media',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.Attachment',
      '10': 'media'
    },
    {'1': 'caption', '3': 2, '4': 1, '5': 9, '10': 'caption'},
  ],
};

/// Descriptor for `StoryItem`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyItemDescriptor = $convert.base64Decode(
    'CglTdG9yeUl0ZW0SMQoFbWVkaWEYASABKAsyGy50b2t1bHkubWVkaWEudjEuQXR0YWNobWVudF'
    'IFbWVkaWESGAoHY2FwdGlvbhgCIAEoCVIHY2FwdGlvbg==');

@$core.Deprecated('Use storyReelDescriptor instead')
const StoryReel$json = {
  '1': 'StoryReel',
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
      '1': 'stories',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Story',
      '10': 'stories'
    },
    {'1': 'has_unseen', '3': 3, '4': 1, '5': 8, '10': 'hasUnseen'},
    {
      '1': 'latest_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'latestAt'
    },
  ],
};

/// Descriptor for `StoryReel`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyReelDescriptor = $convert.base64Decode(
    'CglTdG9yeVJlZWwSMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udjEuVXNlclN1bW1hcn'
    'lSBHVzZXISMAoHc3RvcmllcxgCIAMoCzIWLnRva3VseS5ub3Rlcy52MS5TdG9yeVIHc3Rvcmll'
    'cxIdCgpoYXNfdW5zZWVuGAMgASgIUgloYXNVbnNlZW4SNwoJbGF0ZXN0X2F0GAQgASgLMhouZ2'
    '9vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIIbGF0ZXN0QXQ=');

@$core.Deprecated('Use storyViewerDescriptor instead')
const StoryViewer$json = {
  '1': 'StoryViewer',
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
      '1': 'viewed_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'viewedAt'
    },
    {'1': 'reaction', '3': 3, '4': 1, '5': 9, '10': 'reaction'},
  ],
};

/// Descriptor for `StoryViewer`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyViewerDescriptor = $convert.base64Decode(
    'CgtTdG9yeVZpZXdlchIxCgR1c2VyGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS5Vc2VyU3VtbW'
    'FyeVIEdXNlchI3Cgl2aWV3ZWRfYXQYAiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1w'
    'Ugh2aWV3ZWRBdBIaCghyZWFjdGlvbhgDIAEoCVIIcmVhY3Rpb24=');

@$core.Deprecated('Use storyDayDescriptor instead')
const StoryDay$json = {
  '1': 'StoryDay',
  '2': [
    {'1': 'date', '3': 1, '4': 1, '5': 9, '10': 'date'},
    {'1': 'story_count', '3': 2, '4': 1, '5': 5, '10': 'storyCount'},
    {
      '1': 'cover',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'cover'
    },
  ],
};

/// Descriptor for `StoryDay`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyDayDescriptor = $convert.base64Decode(
    'CghTdG9yeURheRISCgRkYXRlGAEgASgJUgRkYXRlEh8KC3N0b3J5X2NvdW50GAIgASgFUgpzdG'
    '9yeUNvdW50Ei0KBWNvdmVyGAMgASgLMhcudG9rdWx5LmNvbW1vbi52MS5JbWFnZVIFY292ZXI=');

@$core.Deprecated('Use highlightDescriptor instead')
const Highlight$json = {
  '1': 'Highlight',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'owner_id', '3': 2, '4': 1, '5': 9, '10': 'ownerId'},
    {'1': 'title', '3': 3, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'cover',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.Image',
      '10': 'cover'
    },
    {'1': 'story_count', '3': 5, '4': 1, '5': 5, '10': 'storyCount'},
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

/// Descriptor for `Highlight`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List highlightDescriptor = $convert.base64Decode(
    'CglIaWdobGlnaHQSDgoCaWQYASABKAlSAmlkEhkKCG93bmVyX2lkGAIgASgJUgdvd25lcklkEh'
    'QKBXRpdGxlGAMgASgJUgV0aXRsZRItCgVjb3ZlchgEIAEoCzIXLnRva3VseS5jb21tb24udjEu'
    'SW1hZ2VSBWNvdmVyEh8KC3N0b3J5X2NvdW50GAUgASgFUgpzdG9yeUNvdW50EjkKCnVwZGF0ZW'
    'RfYXQYBiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgl1cGRhdGVkQXQ=');

@$core.Deprecated('Use storyItemInputDescriptor instead')
const StoryItemInput$json = {
  '1': 'StoryItemInput',
  '2': [
    {'1': 'asset_id', '3': 1, '4': 1, '5': 9, '10': 'assetId'},
    {'1': 'caption', '3': 2, '4': 1, '5': 9, '10': 'caption'},
  ],
};

/// Descriptor for `StoryItemInput`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyItemInputDescriptor = $convert.base64Decode(
    'Cg5TdG9yeUl0ZW1JbnB1dBIZCghhc3NldF9pZBgBIAEoCVIHYXNzZXRJZBIYCgdjYXB0aW9uGA'
    'IgASgJUgdjYXB0aW9u');

@$core.Deprecated('Use createStoryRequestDescriptor instead')
const CreateStoryRequest$json = {
  '1': 'CreateStoryRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {
      '1': 'items',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.StoryItemInput',
      '8': {},
      '10': 'items'
    },
    {
      '1': 'audience',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.notes.v1.StoryAudience',
      '10': 'audience'
    },
    {'1': 'audience_user_ids', '3': 4, '4': 3, '5': 9, '10': 'audienceUserIds'},
    {
      '1': 'idempotency_key',
      '3': 5,
      '4': 1,
      '5': 9,
      '8': {},
      '10': 'idempotencyKey'
    },
  ],
};

/// Descriptor for `CreateStoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createStoryRequestDescriptor = $convert.base64Decode(
    'ChJDcmVhdGVTdG9yeVJlcXVlc3QSFAoFdGl0bGUYASABKAlSBXRpdGxlEngKBWl0ZW1zGAIgAy'
    'gLMh8udG9rdWx5Lm5vdGVzLnYxLlN0b3J5SXRlbUlucHV0QkG6SAeSAQQIARAKgrUYC1NUT1JZ'
    'X0VNUFRZirUYJAoScmVwZWF0ZWQubWF4X2l0ZW1zEg5UT09fTUFOWV9JVEVNU1IFaXRlbXMSOg'
    'oIYXVkaWVuY2UYAyABKA4yHi50b2t1bHkubm90ZXMudjEuU3RvcnlBdWRpZW5jZVIIYXVkaWVu'
    'Y2USKgoRYXVkaWVuY2VfdXNlcl9pZHMYBCADKAlSD2F1ZGllbmNlVXNlcklkcxJLCg9pZGVtcG'
    '90ZW5jeV9rZXkYBSABKAlCIrpIBHICKECCtRgXSU5WQUxJRF9JREVNUE9URU5DWV9LRVlSDmlk'
    'ZW1wb3RlbmN5S2V5');

@$core.Deprecated('Use createStoryResponseDescriptor instead')
const CreateStoryResponse$json = {
  '1': 'CreateStoryResponse',
  '2': [
    {
      '1': 'story',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Story',
      '10': 'story'
    },
  ],
};

/// Descriptor for `CreateStoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createStoryResponseDescriptor = $convert.base64Decode(
    'ChNDcmVhdGVTdG9yeVJlc3BvbnNlEiwKBXN0b3J5GAEgASgLMhYudG9rdWx5Lm5vdGVzLnYxLl'
    'N0b3J5UgVzdG9yeQ==');

@$core.Deprecated('Use deleteStoryRequestDescriptor instead')
const DeleteStoryRequest$json = {
  '1': 'DeleteStoryRequest',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
  ],
};

/// Descriptor for `DeleteStoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteStoryRequestDescriptor =
    $convert.base64Decode(
        'ChJEZWxldGVTdG9yeVJlcXVlc3QSGQoIc3RvcnlfaWQYASABKAlSB3N0b3J5SWQ=');

@$core.Deprecated('Use deleteStoryResponseDescriptor instead')
const DeleteStoryResponse$json = {
  '1': 'DeleteStoryResponse',
};

/// Descriptor for `DeleteStoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteStoryResponseDescriptor =
    $convert.base64Decode('ChNEZWxldGVTdG9yeVJlc3BvbnNl');

@$core.Deprecated('Use getStoryRequestDescriptor instead')
const GetStoryRequest$json = {
  '1': 'GetStoryRequest',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
  ],
};

/// Descriptor for `GetStoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStoryRequestDescriptor = $convert.base64Decode(
    'Cg9HZXRTdG9yeVJlcXVlc3QSGQoIc3RvcnlfaWQYASABKAlSB3N0b3J5SWQ=');

@$core.Deprecated('Use getStoryResponseDescriptor instead')
const GetStoryResponse$json = {
  '1': 'GetStoryResponse',
  '2': [
    {
      '1': 'story',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Story',
      '10': 'story'
    },
  ],
};

/// Descriptor for `GetStoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStoryResponseDescriptor = $convert.base64Decode(
    'ChBHZXRTdG9yeVJlc3BvbnNlEiwKBXN0b3J5GAEgASgLMhYudG9rdWx5Lm5vdGVzLnYxLlN0b3'
    'J5UgVzdG9yeQ==');

@$core.Deprecated('Use getStoryTrayRequestDescriptor instead')
const GetStoryTrayRequest$json = {
  '1': 'GetStoryTrayRequest',
};

/// Descriptor for `GetStoryTrayRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStoryTrayRequestDescriptor =
    $convert.base64Decode('ChNHZXRTdG9yeVRyYXlSZXF1ZXN0');

@$core.Deprecated('Use getStoryTrayResponseDescriptor instead')
const GetStoryTrayResponse$json = {
  '1': 'GetStoryTrayResponse',
  '2': [
    {
      '1': 'reels',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.StoryReel',
      '10': 'reels'
    },
  ],
};

/// Descriptor for `GetStoryTrayResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStoryTrayResponseDescriptor = $convert.base64Decode(
    'ChRHZXRTdG9yeVRyYXlSZXNwb25zZRIwCgVyZWVscxgBIAMoCzIaLnRva3VseS5ub3Rlcy52MS'
    '5TdG9yeVJlZWxSBXJlZWxz');

@$core.Deprecated('Use listUserStoriesRequestDescriptor instead')
const ListUserStoriesRequest$json = {
  '1': 'ListUserStoriesRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ListUserStoriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserStoriesRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0VXNlclN0b3JpZXNSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZA==');

@$core.Deprecated('Use listUserStoriesResponseDescriptor instead')
const ListUserStoriesResponse$json = {
  '1': 'ListUserStoriesResponse',
  '2': [
    {
      '1': 'stories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Story',
      '10': 'stories'
    },
  ],
};

/// Descriptor for `ListUserStoriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserStoriesResponseDescriptor =
    $convert.base64Decode(
        'ChdMaXN0VXNlclN0b3JpZXNSZXNwb25zZRIwCgdzdG9yaWVzGAEgAygLMhYudG9rdWx5Lm5vdG'
        'VzLnYxLlN0b3J5UgdzdG9yaWVz');

@$core.Deprecated('Use markStoryViewedRequestDescriptor instead')
const MarkStoryViewedRequest$json = {
  '1': 'MarkStoryViewedRequest',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
  ],
};

/// Descriptor for `MarkStoryViewedRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markStoryViewedRequestDescriptor =
    $convert.base64Decode(
        'ChZNYXJrU3RvcnlWaWV3ZWRSZXF1ZXN0EhkKCHN0b3J5X2lkGAEgASgJUgdzdG9yeUlk');

@$core.Deprecated('Use markStoryViewedResponseDescriptor instead')
const MarkStoryViewedResponse$json = {
  '1': 'MarkStoryViewedResponse',
};

/// Descriptor for `MarkStoryViewedResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markStoryViewedResponseDescriptor =
    $convert.base64Decode('ChdNYXJrU3RvcnlWaWV3ZWRSZXNwb25zZQ==');

@$core.Deprecated('Use listStoryViewersRequestDescriptor instead')
const ListStoryViewersRequest$json = {
  '1': 'ListStoryViewersRequest',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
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

/// Descriptor for `ListStoryViewersRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStoryViewersRequestDescriptor =
    $convert.base64Decode(
        'ChdMaXN0U3RvcnlWaWV3ZXJzUmVxdWVzdBIZCghzdG9yeV9pZBgBIAEoCVIHc3RvcnlJZBIxCg'
        'RwYWdlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listStoryViewersResponseDescriptor instead')
const ListStoryViewersResponse$json = {
  '1': 'ListStoryViewersResponse',
  '2': [
    {
      '1': 'viewers',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.StoryViewer',
      '10': 'viewers'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'view_count', '3': 3, '4': 1, '5': 5, '10': 'viewCount'},
    {'1': 'reaction_count', '3': 4, '4': 1, '5': 5, '10': 'reactionCount'},
  ],
};

/// Descriptor for `ListStoryViewersResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listStoryViewersResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0U3RvcnlWaWV3ZXJzUmVzcG9uc2USNgoHdmlld2VycxgBIAMoCzIcLnRva3VseS5ub3'
    'Rlcy52MS5TdG9yeVZpZXdlclIHdmlld2VycxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1v'
    'bi52MS5QYWdlSW5mb1IEcGFnZRIdCgp2aWV3X2NvdW50GAMgASgFUgl2aWV3Q291bnQSJQoOcm'
    'VhY3Rpb25fY291bnQYBCABKAVSDXJlYWN0aW9uQ291bnQ=');

@$core.Deprecated('Use reactToStoryRequestDescriptor instead')
const ReactToStoryRequest$json = {
  '1': 'ReactToStoryRequest',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
    {'1': 'emoji', '3': 2, '4': 1, '5': 9, '10': 'emoji'},
  ],
};

/// Descriptor for `ReactToStoryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactToStoryRequestDescriptor = $convert.base64Decode(
    'ChNSZWFjdFRvU3RvcnlSZXF1ZXN0EhkKCHN0b3J5X2lkGAEgASgJUgdzdG9yeUlkEhQKBWVtb2'
    'ppGAIgASgJUgVlbW9qaQ==');

@$core.Deprecated('Use reactToStoryResponseDescriptor instead')
const ReactToStoryResponse$json = {
  '1': 'ReactToStoryResponse',
};

/// Descriptor for `ReactToStoryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reactToStoryResponseDescriptor =
    $convert.base64Decode('ChRSZWFjdFRvU3RvcnlSZXNwb25zZQ==');

@$core.Deprecated('Use removeStoryReactionRequestDescriptor instead')
const RemoveStoryReactionRequest$json = {
  '1': 'RemoveStoryReactionRequest',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
  ],
};

/// Descriptor for `RemoveStoryReactionRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeStoryReactionRequestDescriptor =
    $convert.base64Decode(
        'ChpSZW1vdmVTdG9yeVJlYWN0aW9uUmVxdWVzdBIZCghzdG9yeV9pZBgBIAEoCVIHc3RvcnlJZA'
        '==');

@$core.Deprecated('Use removeStoryReactionResponseDescriptor instead')
const RemoveStoryReactionResponse$json = {
  '1': 'RemoveStoryReactionResponse',
};

/// Descriptor for `RemoveStoryReactionResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List removeStoryReactionResponseDescriptor =
    $convert.base64Decode('ChtSZW1vdmVTdG9yeVJlYWN0aW9uUmVzcG9uc2U=');

@$core.Deprecated('Use getStoryCalendarRequestDescriptor instead')
const GetStoryCalendarRequest$json = {
  '1': 'GetStoryCalendarRequest',
  '2': [
    {'1': 'year', '3': 1, '4': 1, '5': 5, '10': 'year'},
    {'1': 'month', '3': 2, '4': 1, '5': 5, '10': 'month'},
  ],
};

/// Descriptor for `GetStoryCalendarRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStoryCalendarRequestDescriptor =
    $convert.base64Decode(
        'ChdHZXRTdG9yeUNhbGVuZGFyUmVxdWVzdBISCgR5ZWFyGAEgASgFUgR5ZWFyEhQKBW1vbnRoGA'
        'IgASgFUgVtb250aA==');

@$core.Deprecated('Use getStoryCalendarResponseDescriptor instead')
const GetStoryCalendarResponse$json = {
  '1': 'GetStoryCalendarResponse',
  '2': [
    {
      '1': 'days',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.StoryDay',
      '10': 'days'
    },
  ],
};

/// Descriptor for `GetStoryCalendarResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getStoryCalendarResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRTdG9yeUNhbGVuZGFyUmVzcG9uc2USLQoEZGF5cxgBIAMoCzIZLnRva3VseS5ub3Rlcy'
        '52MS5TdG9yeURheVIEZGF5cw==');

@$core.Deprecated('Use listArchivedStoriesRequestDescriptor instead')
const ListArchivedStoriesRequest$json = {
  '1': 'ListArchivedStoriesRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
    {'1': 'date', '3': 2, '4': 1, '5': 9, '10': 'date'},
  ],
};

/// Descriptor for `ListArchivedStoriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listArchivedStoriesRequestDescriptor =
    $convert.base64Decode(
        'ChpMaXN0QXJjaGl2ZWRTdG9yaWVzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW'
        '1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZRISCgRkYXRlGAIgASgJUgRkYXRl');

@$core.Deprecated('Use listArchivedStoriesResponseDescriptor instead')
const ListArchivedStoriesResponse$json = {
  '1': 'ListArchivedStoriesResponse',
  '2': [
    {
      '1': 'stories',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Story',
      '10': 'stories'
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

/// Descriptor for `ListArchivedStoriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listArchivedStoriesResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0QXJjaGl2ZWRTdG9yaWVzUmVzcG9uc2USMAoHc3RvcmllcxgBIAMoCzIWLnRva3VseS'
        '5ub3Rlcy52MS5TdG9yeVIHc3RvcmllcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5LmNvbW1vbi52'
        'MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use createHighlightRequestDescriptor instead')
const CreateHighlightRequest$json = {
  '1': 'CreateHighlightRequest',
  '2': [
    {'1': 'title', '3': 1, '4': 1, '5': 9, '10': 'title'},
    {'1': 'story_ids', '3': 2, '4': 3, '5': 9, '10': 'storyIds'},
  ],
};

/// Descriptor for `CreateHighlightRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createHighlightRequestDescriptor =
    $convert.base64Decode(
        'ChZDcmVhdGVIaWdobGlnaHRSZXF1ZXN0EhQKBXRpdGxlGAEgASgJUgV0aXRsZRIbCglzdG9yeV'
        '9pZHMYAiADKAlSCHN0b3J5SWRz');

@$core.Deprecated('Use createHighlightResponseDescriptor instead')
const CreateHighlightResponse$json = {
  '1': 'CreateHighlightResponse',
  '2': [
    {
      '1': 'highlight',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Highlight',
      '10': 'highlight'
    },
  ],
};

/// Descriptor for `CreateHighlightResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List createHighlightResponseDescriptor =
    $convert.base64Decode(
        'ChdDcmVhdGVIaWdobGlnaHRSZXNwb25zZRI4CgloaWdobGlnaHQYASABKAsyGi50b2t1bHkubm'
        '90ZXMudjEuSGlnaGxpZ2h0UgloaWdobGlnaHQ=');

@$core.Deprecated('Use updateHighlightRequestDescriptor instead')
const UpdateHighlightRequest$json = {
  '1': 'UpdateHighlightRequest',
  '2': [
    {'1': 'highlight_id', '3': 1, '4': 1, '5': 9, '10': 'highlightId'},
    {'1': 'title', '3': 2, '4': 1, '5': 9, '10': 'title'},
    {'1': 'story_ids', '3': 3, '4': 3, '5': 9, '10': 'storyIds'},
  ],
};

/// Descriptor for `UpdateHighlightRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateHighlightRequestDescriptor = $convert.base64Decode(
    'ChZVcGRhdGVIaWdobGlnaHRSZXF1ZXN0EiEKDGhpZ2hsaWdodF9pZBgBIAEoCVILaGlnaGxpZ2'
    'h0SWQSFAoFdGl0bGUYAiABKAlSBXRpdGxlEhsKCXN0b3J5X2lkcxgDIAMoCVIIc3RvcnlJZHM=');

@$core.Deprecated('Use updateHighlightResponseDescriptor instead')
const UpdateHighlightResponse$json = {
  '1': 'UpdateHighlightResponse',
  '2': [
    {
      '1': 'highlight',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Highlight',
      '10': 'highlight'
    },
  ],
};

/// Descriptor for `UpdateHighlightResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List updateHighlightResponseDescriptor =
    $convert.base64Decode(
        'ChdVcGRhdGVIaWdobGlnaHRSZXNwb25zZRI4CgloaWdobGlnaHQYASABKAsyGi50b2t1bHkubm'
        '90ZXMudjEuSGlnaGxpZ2h0UgloaWdobGlnaHQ=');

@$core.Deprecated('Use deleteHighlightRequestDescriptor instead')
const DeleteHighlightRequest$json = {
  '1': 'DeleteHighlightRequest',
  '2': [
    {'1': 'highlight_id', '3': 1, '4': 1, '5': 9, '10': 'highlightId'},
  ],
};

/// Descriptor for `DeleteHighlightRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteHighlightRequestDescriptor =
    $convert.base64Decode(
        'ChZEZWxldGVIaWdobGlnaHRSZXF1ZXN0EiEKDGhpZ2hsaWdodF9pZBgBIAEoCVILaGlnaGxpZ2'
        'h0SWQ=');

@$core.Deprecated('Use deleteHighlightResponseDescriptor instead')
const DeleteHighlightResponse$json = {
  '1': 'DeleteHighlightResponse',
};

/// Descriptor for `DeleteHighlightResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List deleteHighlightResponseDescriptor =
    $convert.base64Decode('ChdEZWxldGVIaWdobGlnaHRSZXNwb25zZQ==');

@$core.Deprecated('Use reorderHighlightsRequestDescriptor instead')
const ReorderHighlightsRequest$json = {
  '1': 'ReorderHighlightsRequest',
  '2': [
    {'1': 'highlight_ids', '3': 1, '4': 3, '5': 9, '10': 'highlightIds'},
  ],
};

/// Descriptor for `ReorderHighlightsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderHighlightsRequestDescriptor =
    $convert.base64Decode(
        'ChhSZW9yZGVySGlnaGxpZ2h0c1JlcXVlc3QSIwoNaGlnaGxpZ2h0X2lkcxgBIAMoCVIMaGlnaG'
        'xpZ2h0SWRz');

@$core.Deprecated('Use reorderHighlightsResponseDescriptor instead')
const ReorderHighlightsResponse$json = {
  '1': 'ReorderHighlightsResponse',
};

/// Descriptor for `ReorderHighlightsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List reorderHighlightsResponseDescriptor =
    $convert.base64Decode('ChlSZW9yZGVySGlnaGxpZ2h0c1Jlc3BvbnNl');

@$core.Deprecated('Use listHighlightsRequestDescriptor instead')
const ListHighlightsRequest$json = {
  '1': 'ListHighlightsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `ListHighlightsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHighlightsRequestDescriptor =
    $convert.base64Decode(
        'ChVMaXN0SGlnaGxpZ2h0c1JlcXVlc3QSFwoHdXNlcl9pZBgBIAEoCVIGdXNlcklk');

@$core.Deprecated('Use listHighlightsResponseDescriptor instead')
const ListHighlightsResponse$json = {
  '1': 'ListHighlightsResponse',
  '2': [
    {
      '1': 'highlights',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Highlight',
      '10': 'highlights'
    },
  ],
};

/// Descriptor for `ListHighlightsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listHighlightsResponseDescriptor =
    $convert.base64Decode(
        'ChZMaXN0SGlnaGxpZ2h0c1Jlc3BvbnNlEjoKCmhpZ2hsaWdodHMYASADKAsyGi50b2t1bHkubm'
        '90ZXMudjEuSGlnaGxpZ2h0UgpoaWdobGlnaHRz');

@$core.Deprecated('Use getHighlightRequestDescriptor instead')
const GetHighlightRequest$json = {
  '1': 'GetHighlightRequest',
  '2': [
    {'1': 'highlight_id', '3': 1, '4': 1, '5': 9, '10': 'highlightId'},
  ],
};

/// Descriptor for `GetHighlightRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHighlightRequestDescriptor = $convert.base64Decode(
    'ChNHZXRIaWdobGlnaHRSZXF1ZXN0EiEKDGhpZ2hsaWdodF9pZBgBIAEoCVILaGlnaGxpZ2h0SW'
    'Q=');

@$core.Deprecated('Use getHighlightResponseDescriptor instead')
const GetHighlightResponse$json = {
  '1': 'GetHighlightResponse',
  '2': [
    {
      '1': 'highlight',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Highlight',
      '10': 'highlight'
    },
    {
      '1': 'stories',
      '3': 2,
      '4': 3,
      '5': 11,
      '6': '.tokuly.notes.v1.Story',
      '10': 'stories'
    },
  ],
};

/// Descriptor for `GetHighlightResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getHighlightResponseDescriptor = $convert.base64Decode(
    'ChRHZXRIaWdobGlnaHRSZXNwb25zZRI4CgloaWdobGlnaHQYASABKAsyGi50b2t1bHkubm90ZX'
    'MudjEuSGlnaGxpZ2h0UgloaWdobGlnaHQSMAoHc3RvcmllcxgCIAMoCzIWLnRva3VseS5ub3Rl'
    'cy52MS5TdG9yeVIHc3Rvcmllcw==');

@$core.Deprecated('Use notesEventDescriptor instead')
const NotesEvent$json = {
  '1': 'NotesEvent',
  '2': [
    {
      '1': 'counters_changed',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteCounters',
      '9': 0,
      '10': 'countersChanged'
    },
    {
      '1': 'note_deleted_id',
      '3': 2,
      '4': 1,
      '5': 9,
      '9': 0,
      '10': 'noteDeletedId'
    },
    {
      '1': 'link_preview_resolved',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteLinkPreview',
      '9': 0,
      '10': 'linkPreviewResolved'
    },
    {
      '1': 'story_posted',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.Story',
      '9': 0,
      '10': 'storyPosted'
    },
    {
      '1': 'story_deleted',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.StoryRef',
      '9': 0,
      '10': 'storyDeleted'
    },
    {
      '1': 'story_reaction',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.StoryReaction',
      '9': 0,
      '10': 'storyReaction'
    },
    {
      '1': 'story_viewed',
      '3': 7,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.StoryViewCount',
      '9': 0,
      '10': 'storyViewed'
    },
    {
      '1': 'poll_updated',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.PollTally',
      '9': 0,
      '10': 'pollUpdated'
    },
    {
      '1': 'note_edited',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.notes.v1.NoteEdited',
      '9': 0,
      '10': 'noteEdited'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `NotesEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List notesEventDescriptor = $convert.base64Decode(
    'CgpOb3Rlc0V2ZW50EkoKEGNvdW50ZXJzX2NoYW5nZWQYASABKAsyHS50b2t1bHkubm90ZXMudj'
    'EuTm90ZUNvdW50ZXJzSABSD2NvdW50ZXJzQ2hhbmdlZBIoCg9ub3RlX2RlbGV0ZWRfaWQYAiAB'
    'KAlIAFINbm90ZURlbGV0ZWRJZBJWChVsaW5rX3ByZXZpZXdfcmVzb2x2ZWQYAyABKAsyIC50b2'
    't1bHkubm90ZXMudjEuTm90ZUxpbmtQcmV2aWV3SABSE2xpbmtQcmV2aWV3UmVzb2x2ZWQSOwoM'
    'c3RvcnlfcG9zdGVkGAQgASgLMhYudG9rdWx5Lm5vdGVzLnYxLlN0b3J5SABSC3N0b3J5UG9zdG'
    'VkEkAKDXN0b3J5X2RlbGV0ZWQYBSABKAsyGS50b2t1bHkubm90ZXMudjEuU3RvcnlSZWZIAFIM'
    'c3RvcnlEZWxldGVkEkcKDnN0b3J5X3JlYWN0aW9uGAYgASgLMh4udG9rdWx5Lm5vdGVzLnYxLl'
    'N0b3J5UmVhY3Rpb25IAFINc3RvcnlSZWFjdGlvbhJECgxzdG9yeV92aWV3ZWQYByABKAsyHy50'
    'b2t1bHkubm90ZXMudjEuU3RvcnlWaWV3Q291bnRIAFILc3RvcnlWaWV3ZWQSPwoMcG9sbF91cG'
    'RhdGVkGAggASgLMhoudG9rdWx5Lm5vdGVzLnYxLlBvbGxUYWxseUgAUgtwb2xsVXBkYXRlZBI+'
    'Cgtub3RlX2VkaXRlZBgJIAEoCzIbLnRva3VseS5ub3Rlcy52MS5Ob3RlRWRpdGVkSABSCm5vdG'
    'VFZGl0ZWRCBwoFZXZlbnQ=');

@$core.Deprecated('Use pollTallyDescriptor instead')
const PollTally$json = {
  '1': 'PollTally',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {'1': 'voter_count', '3': 2, '4': 1, '5': 3, '10': 'voterCount'},
    {'1': 'closed', '3': 3, '4': 1, '5': 8, '10': 'closed'},
  ],
};

/// Descriptor for `PollTally`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List pollTallyDescriptor = $convert.base64Decode(
    'CglQb2xsVGFsbHkSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlkEh8KC3ZvdGVyX2NvdW50GAIgAS'
    'gDUgp2b3RlckNvdW50EhYKBmNsb3NlZBgDIAEoCFIGY2xvc2Vk');

@$core.Deprecated('Use noteEditedDescriptor instead')
const NoteEdited$json = {
  '1': 'NoteEdited',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {
      '1': 'edited_at',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'editedAt'
    },
  ],
};

/// Descriptor for `NoteEdited`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteEditedDescriptor = $convert.base64Decode(
    'CgpOb3RlRWRpdGVkEhcKB25vdGVfaWQYASABKAlSBm5vdGVJZBI3CgllZGl0ZWRfYXQYAiABKA'
    'syGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUghlZGl0ZWRBdA==');

@$core.Deprecated('Use noteLinkPreviewDescriptor instead')
const NoteLinkPreview$json = {
  '1': 'NoteLinkPreview',
  '2': [
    {'1': 'note_id', '3': 1, '4': 1, '5': 9, '10': 'noteId'},
    {
      '1': 'link_preview',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.media.v1.LinkPreview',
      '10': 'linkPreview'
    },
  ],
};

/// Descriptor for `NoteLinkPreview`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List noteLinkPreviewDescriptor = $convert.base64Decode(
    'Cg9Ob3RlTGlua1ByZXZpZXcSFwoHbm90ZV9pZBgBIAEoCVIGbm90ZUlkEj8KDGxpbmtfcHJldm'
    'lldxgCIAEoCzIcLnRva3VseS5tZWRpYS52MS5MaW5rUHJldmlld1ILbGlua1ByZXZpZXc=');

@$core.Deprecated('Use storyRefDescriptor instead')
const StoryRef$json = {
  '1': 'StoryRef',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
    {'1': 'owner_id', '3': 2, '4': 1, '5': 9, '10': 'ownerId'},
  ],
};

/// Descriptor for `StoryRef`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyRefDescriptor = $convert.base64Decode(
    'CghTdG9yeVJlZhIZCghzdG9yeV9pZBgBIAEoCVIHc3RvcnlJZBIZCghvd25lcl9pZBgCIAEoCV'
    'IHb3duZXJJZA==');

@$core.Deprecated('Use storyReactionDescriptor instead')
const StoryReaction$json = {
  '1': 'StoryReaction',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {'1': 'emoji', '3': 3, '4': 1, '5': 9, '10': 'emoji'},
    {
      '1': 'reacted_at',
      '3': 4,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reactedAt'
    },
  ],
};

/// Descriptor for `StoryReaction`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyReactionDescriptor = $convert.base64Decode(
    'Cg1TdG9yeVJlYWN0aW9uEhkKCHN0b3J5X2lkGAEgASgJUgdzdG9yeUlkEjEKBHVzZXIYAiABKA'
    'syHS50b2t1bHkuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UgR1c2VyEhQKBWVtb2ppGAMgASgJUgVl'
    'bW9qaRI5CgpyZWFjdGVkX2F0GAQgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFIJcm'
    'VhY3RlZEF0');

@$core.Deprecated('Use storyViewCountDescriptor instead')
const StoryViewCount$json = {
  '1': 'StoryViewCount',
  '2': [
    {'1': 'story_id', '3': 1, '4': 1, '5': 9, '10': 'storyId'},
    {'1': 'view_count', '3': 2, '4': 1, '5': 5, '10': 'viewCount'},
  ],
};

/// Descriptor for `StoryViewCount`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List storyViewCountDescriptor = $convert.base64Decode(
    'Cg5TdG9yeVZpZXdDb3VudBIZCghzdG9yeV9pZBgBIAEoCVIHc3RvcnlJZBIdCgp2aWV3X2NvdW'
    '50GAIgASgFUgl2aWV3Q291bnQ=');

const $core.Map<$core.String, $core.dynamic> NoteServiceBase$json = {
  '1': 'NoteService',
  '2': [
    {
      '1': 'GetNoteRules',
      '2': '.tokuly.notes.v1.GetNoteRulesRequest',
      '3': '.tokuly.notes.v1.GetNoteRulesResponse'
    },
    {
      '1': 'AgreeToNoteRules',
      '2': '.tokuly.notes.v1.AgreeToNoteRulesRequest',
      '3': '.tokuly.notes.v1.AgreeToNoteRulesResponse'
    },
    {
      '1': 'CreateNote',
      '2': '.tokuly.notes.v1.CreateNoteRequest',
      '3': '.tokuly.notes.v1.CreateNoteResponse'
    },
    {
      '1': 'DeleteNote',
      '2': '.tokuly.notes.v1.DeleteNoteRequest',
      '3': '.tokuly.notes.v1.DeleteNoteResponse'
    },
    {
      '1': 'SetNoteVisibility',
      '2': '.tokuly.notes.v1.SetNoteVisibilityRequest',
      '3': '.tokuly.notes.v1.SetNoteVisibilityResponse'
    },
    {
      '1': 'PinNote',
      '2': '.tokuly.notes.v1.PinNoteRequest',
      '3': '.tokuly.notes.v1.PinNoteResponse'
    },
    {
      '1': 'UnpinNote',
      '2': '.tokuly.notes.v1.UnpinNoteRequest',
      '3': '.tokuly.notes.v1.UnpinNoteResponse'
    },
    {
      '1': 'EditNote',
      '2': '.tokuly.notes.v1.EditNoteRequest',
      '3': '.tokuly.notes.v1.EditNoteResponse'
    },
    {
      '1': 'ListNoteEdits',
      '2': '.tokuly.notes.v1.ListNoteEditsRequest',
      '3': '.tokuly.notes.v1.ListNoteEditsResponse'
    },
    {
      '1': 'RedraftNote',
      '2': '.tokuly.notes.v1.RedraftNoteRequest',
      '3': '.tokuly.notes.v1.RedraftNoteResponse'
    },
    {
      '1': 'VotePoll',
      '2': '.tokuly.notes.v1.VotePollRequest',
      '3': '.tokuly.notes.v1.VotePollResponse'
    },
    {
      '1': 'GetNoteAnalytics',
      '2': '.tokuly.notes.v1.GetNoteAnalyticsRequest',
      '3': '.tokuly.notes.v1.GetNoteAnalyticsResponse'
    },
    {
      '1': 'GetNote',
      '2': '.tokuly.notes.v1.GetNoteRequest',
      '3': '.tokuly.notes.v1.GetNoteResponse'
    },
    {
      '1': 'BatchGetNotes',
      '2': '.tokuly.notes.v1.BatchGetNotesRequest',
      '3': '.tokuly.notes.v1.BatchGetNotesResponse'
    },
    {
      '1': 'GetNoteThread',
      '2': '.tokuly.notes.v1.GetNoteThreadRequest',
      '3': '.tokuly.notes.v1.GetNoteThreadResponse'
    },
    {
      '1': 'ListNoteQuotes',
      '2': '.tokuly.notes.v1.ListNoteQuotesRequest',
      '3': '.tokuly.notes.v1.ListNoteQuotesResponse'
    },
    {
      '1': 'RecordNoteViews',
      '2': '.tokuly.notes.v1.RecordNoteViewsRequest',
      '3': '.tokuly.notes.v1.RecordNoteViewsResponse'
    },
    {
      '1': 'LikeNote',
      '2': '.tokuly.notes.v1.LikeNoteRequest',
      '3': '.tokuly.notes.v1.LikeNoteResponse'
    },
    {
      '1': 'UnlikeNote',
      '2': '.tokuly.notes.v1.UnlikeNoteRequest',
      '3': '.tokuly.notes.v1.UnlikeNoteResponse'
    },
    {
      '1': 'RenoteNote',
      '2': '.tokuly.notes.v1.RenoteNoteRequest',
      '3': '.tokuly.notes.v1.RenoteNoteResponse'
    },
    {
      '1': 'UndoRenote',
      '2': '.tokuly.notes.v1.UndoRenoteRequest',
      '3': '.tokuly.notes.v1.UndoRenoteResponse'
    },
    {
      '1': 'ListNoteLikers',
      '2': '.tokuly.notes.v1.ListNoteLikersRequest',
      '3': '.tokuly.notes.v1.ListNoteLikersResponse'
    },
    {
      '1': 'ListNoteRenoters',
      '2': '.tokuly.notes.v1.ListNoteRenotersRequest',
      '3': '.tokuly.notes.v1.ListNoteRenotersResponse'
    },
    {
      '1': 'GetHomeTimeline',
      '2': '.tokuly.notes.v1.GetHomeTimelineRequest',
      '3': '.tokuly.notes.v1.GetHomeTimelineResponse'
    },
    {
      '1': 'GetFollowingTimeline',
      '2': '.tokuly.notes.v1.GetFollowingTimelineRequest',
      '3': '.tokuly.notes.v1.GetFollowingTimelineResponse'
    },
    {
      '1': 'GetGlobalTimeline',
      '2': '.tokuly.notes.v1.GetGlobalTimelineRequest',
      '3': '.tokuly.notes.v1.GetGlobalTimelineResponse'
    },
    {
      '1': 'GetUserTimeline',
      '2': '.tokuly.notes.v1.GetUserTimelineRequest',
      '3': '.tokuly.notes.v1.GetUserTimelineResponse'
    },
    {
      '1': 'GetHashtagTimeline',
      '2': '.tokuly.notes.v1.GetHashtagTimelineRequest',
      '3': '.tokuly.notes.v1.GetHashtagTimelineResponse'
    },
    {
      '1': 'GetMentionsTimeline',
      '2': '.tokuly.notes.v1.GetMentionsTimelineRequest',
      '3': '.tokuly.notes.v1.GetMentionsTimelineResponse'
    },
    {
      '1': 'ListTrendingHashtags',
      '2': '.tokuly.notes.v1.ListTrendingHashtagsRequest',
      '3': '.tokuly.notes.v1.ListTrendingHashtagsResponse'
    },
    {
      '1': 'ListTrendingNotes',
      '2': '.tokuly.notes.v1.ListTrendingNotesRequest',
      '3': '.tokuly.notes.v1.ListTrendingNotesResponse'
    },
    {
      '1': 'SearchHashtags',
      '2': '.tokuly.notes.v1.SearchHashtagsRequest',
      '3': '.tokuly.notes.v1.SearchHashtagsResponse'
    },
  ],
};

@$core.Deprecated('Use noteServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    NoteServiceBase$messageJson = {
  '.tokuly.notes.v1.GetNoteRulesRequest': GetNoteRulesRequest$json,
  '.tokuly.notes.v1.GetNoteRulesResponse': GetNoteRulesResponse$json,
  '.tokuly.notes.v1.NoteRule': NoteRule$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.notes.v1.AgreeToNoteRulesRequest': AgreeToNoteRulesRequest$json,
  '.tokuly.notes.v1.AgreeToNoteRulesResponse': AgreeToNoteRulesResponse$json,
  '.tokuly.notes.v1.CreateNoteRequest': CreateNoteRequest$json,
  '.tokuly.notes.v1.PlaceTag': PlaceTag$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.notes.v1.AttachmentDetailsInput': AttachmentDetailsInput$json,
  '.tokuly.notes.v1.PollInput': PollInput$json,
  '.tokuly.notes.v1.CreateNoteResponse': CreateNoteResponse$json,
  '.tokuly.notes.v1.Note': Note$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.media.v1.Attachment': $1.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.notes.v1.ReplyTarget': ReplyTarget$json,
  '.tokuly.notes.v1.QuotedNote': QuotedNote$json,
  '.tokuly.notes.v1.Mention': Mention$json,
  '.tokuly.media.v1.LinkPreview': $1.LinkPreview$json,
  '.tokuly.notes.v1.NoteCounters': NoteCounters$json,
  '.tokuly.notes.v1.NoteViewerState': NoteViewerState$json,
  '.tokuly.notes.v1.AttachmentDetails': AttachmentDetails$json,
  '.tokuly.notes.v1.RichText': RichText$json,
  '.tokuly.notes.v1.TextBlock': TextBlock$json,
  '.tokuly.notes.v1.TextParagraph': TextParagraph$json,
  '.tokuly.notes.v1.TextInline': TextInline$json,
  '.tokuly.notes.v1.TextSpan': TextSpan$json,
  '.tokuly.notes.v1.TextLink': TextLink$json,
  '.tokuly.notes.v1.TextMention': TextMention$json,
  '.tokuly.notes.v1.TextHashtag': TextHashtag$json,
  '.tokuly.notes.v1.TextEmoji': TextEmoji$json,
  '.tokuly.notes.v1.TextEffect': TextEffect$json,
  '.tokuly.notes.v1.TextParagraphs': TextParagraphs$json,
  '.tokuly.notes.v1.TextCodeBlock': TextCodeBlock$json,
  '.tokuly.notes.v1.Poll': Poll$json,
  '.tokuly.notes.v1.PollChoice': PollChoice$json,
  '.tokuly.notes.v1.ChannelRef': ChannelRef$json,
  '.tokuly.notes.v1.RemoteOrigin': RemoteOrigin$json,
  '.tokuly.notes.v1.RemoteImage': RemoteImage$json,
  '.tokuly.notes.v1.RemoteMedia': RemoteMedia$json,
  '.tokuly.notes.v1.DeleteNoteRequest': DeleteNoteRequest$json,
  '.tokuly.notes.v1.DeleteNoteResponse': DeleteNoteResponse$json,
  '.tokuly.notes.v1.SetNoteVisibilityRequest': SetNoteVisibilityRequest$json,
  '.tokuly.notes.v1.SetNoteVisibilityResponse': SetNoteVisibilityResponse$json,
  '.tokuly.notes.v1.PinNoteRequest': PinNoteRequest$json,
  '.tokuly.notes.v1.PinNoteResponse': PinNoteResponse$json,
  '.tokuly.notes.v1.UnpinNoteRequest': UnpinNoteRequest$json,
  '.tokuly.notes.v1.UnpinNoteResponse': UnpinNoteResponse$json,
  '.tokuly.notes.v1.EditNoteRequest': EditNoteRequest$json,
  '.tokuly.notes.v1.EditNoteResponse': EditNoteResponse$json,
  '.tokuly.notes.v1.ListNoteEditsRequest': ListNoteEditsRequest$json,
  '.tokuly.notes.v1.ListNoteEditsResponse': ListNoteEditsResponse$json,
  '.tokuly.notes.v1.NoteEdit': NoteEdit$json,
  '.tokuly.notes.v1.RedraftNoteRequest': RedraftNoteRequest$json,
  '.tokuly.notes.v1.RedraftNoteResponse': RedraftNoteResponse$json,
  '.tokuly.notes.v1.Draft': Draft$json,
  '.tokuly.notes.v1.DraftContent': DraftContent$json,
  '.tokuly.notes.v1.VotePollRequest': VotePollRequest$json,
  '.tokuly.notes.v1.VotePollResponse': VotePollResponse$json,
  '.tokuly.notes.v1.GetNoteAnalyticsRequest': GetNoteAnalyticsRequest$json,
  '.tokuly.notes.v1.GetNoteAnalyticsResponse': GetNoteAnalyticsResponse$json,
  '.tokuly.notes.v1.HourlyCount': HourlyCount$json,
  '.tokuly.notes.v1.GetNoteRequest': GetNoteRequest$json,
  '.tokuly.notes.v1.GetNoteResponse': GetNoteResponse$json,
  '.tokuly.notes.v1.BatchGetNotesRequest': BatchGetNotesRequest$json,
  '.tokuly.notes.v1.BatchGetNotesResponse': BatchGetNotesResponse$json,
  '.tokuly.notes.v1.GetNoteThreadRequest': GetNoteThreadRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notes.v1.GetNoteThreadResponse': GetNoteThreadResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.notes.v1.ListNoteQuotesRequest': ListNoteQuotesRequest$json,
  '.tokuly.notes.v1.ListNoteQuotesResponse': ListNoteQuotesResponse$json,
  '.tokuly.notes.v1.RecordNoteViewsRequest': RecordNoteViewsRequest$json,
  '.tokuly.notes.v1.RecordNoteViewsResponse': RecordNoteViewsResponse$json,
  '.tokuly.notes.v1.LikeNoteRequest': LikeNoteRequest$json,
  '.tokuly.notes.v1.LikeNoteResponse': LikeNoteResponse$json,
  '.tokuly.notes.v1.UnlikeNoteRequest': UnlikeNoteRequest$json,
  '.tokuly.notes.v1.UnlikeNoteResponse': UnlikeNoteResponse$json,
  '.tokuly.notes.v1.RenoteNoteRequest': RenoteNoteRequest$json,
  '.tokuly.notes.v1.RenoteNoteResponse': RenoteNoteResponse$json,
  '.tokuly.notes.v1.UndoRenoteRequest': UndoRenoteRequest$json,
  '.tokuly.notes.v1.UndoRenoteResponse': UndoRenoteResponse$json,
  '.tokuly.notes.v1.ListNoteLikersRequest': ListNoteLikersRequest$json,
  '.tokuly.notes.v1.ListNoteLikersResponse': ListNoteLikersResponse$json,
  '.tokuly.notes.v1.ListNoteRenotersRequest': ListNoteRenotersRequest$json,
  '.tokuly.notes.v1.ListNoteRenotersResponse': ListNoteRenotersResponse$json,
  '.tokuly.notes.v1.GetHomeTimelineRequest': GetHomeTimelineRequest$json,
  '.tokuly.notes.v1.GetHomeTimelineResponse': GetHomeTimelineResponse$json,
  '.tokuly.notes.v1.TimelineEntry': TimelineEntry$json,
  '.tokuly.notes.v1.RenoteInfo': RenoteInfo$json,
  '.tokuly.notes.v1.GetFollowingTimelineRequest':
      GetFollowingTimelineRequest$json,
  '.tokuly.notes.v1.GetFollowingTimelineResponse':
      GetFollowingTimelineResponse$json,
  '.tokuly.notes.v1.GetGlobalTimelineRequest': GetGlobalTimelineRequest$json,
  '.tokuly.notes.v1.GetGlobalTimelineResponse': GetGlobalTimelineResponse$json,
  '.tokuly.notes.v1.GetUserTimelineRequest': GetUserTimelineRequest$json,
  '.tokuly.notes.v1.GetUserTimelineResponse': GetUserTimelineResponse$json,
  '.tokuly.notes.v1.GetHashtagTimelineRequest': GetHashtagTimelineRequest$json,
  '.tokuly.notes.v1.GetHashtagTimelineResponse':
      GetHashtagTimelineResponse$json,
  '.tokuly.notes.v1.Hashtag': Hashtag$json,
  '.tokuly.notes.v1.GetMentionsTimelineRequest':
      GetMentionsTimelineRequest$json,
  '.tokuly.notes.v1.GetMentionsTimelineResponse':
      GetMentionsTimelineResponse$json,
  '.tokuly.notes.v1.ListTrendingHashtagsRequest':
      ListTrendingHashtagsRequest$json,
  '.tokuly.notes.v1.ListTrendingHashtagsResponse':
      ListTrendingHashtagsResponse$json,
  '.tokuly.notes.v1.TrendingHashtag': TrendingHashtag$json,
  '.tokuly.notes.v1.ListTrendingNotesRequest': ListTrendingNotesRequest$json,
  '.tokuly.notes.v1.ListTrendingNotesResponse': ListTrendingNotesResponse$json,
  '.tokuly.notes.v1.SearchHashtagsRequest': SearchHashtagsRequest$json,
  '.tokuly.notes.v1.SearchHashtagsResponse': SearchHashtagsResponse$json,
};

/// Descriptor for `NoteService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List noteServiceDescriptor = $convert.base64Decode(
    'CgtOb3RlU2VydmljZRJbCgxHZXROb3RlUnVsZXMSJC50b2t1bHkubm90ZXMudjEuR2V0Tm90ZV'
    'J1bGVzUmVxdWVzdBolLnRva3VseS5ub3Rlcy52MS5HZXROb3RlUnVsZXNSZXNwb25zZRJnChBB'
    'Z3JlZVRvTm90ZVJ1bGVzEigudG9rdWx5Lm5vdGVzLnYxLkFncmVlVG9Ob3RlUnVsZXNSZXF1ZX'
    'N0GikudG9rdWx5Lm5vdGVzLnYxLkFncmVlVG9Ob3RlUnVsZXNSZXNwb25zZRJVCgpDcmVhdGVO'
    'b3RlEiIudG9rdWx5Lm5vdGVzLnYxLkNyZWF0ZU5vdGVSZXF1ZXN0GiMudG9rdWx5Lm5vdGVzLn'
    'YxLkNyZWF0ZU5vdGVSZXNwb25zZRJVCgpEZWxldGVOb3RlEiIudG9rdWx5Lm5vdGVzLnYxLkRl'
    'bGV0ZU5vdGVSZXF1ZXN0GiMudG9rdWx5Lm5vdGVzLnYxLkRlbGV0ZU5vdGVSZXNwb25zZRJqCh'
    'FTZXROb3RlVmlzaWJpbGl0eRIpLnRva3VseS5ub3Rlcy52MS5TZXROb3RlVmlzaWJpbGl0eVJl'
    'cXVlc3QaKi50b2t1bHkubm90ZXMudjEuU2V0Tm90ZVZpc2liaWxpdHlSZXNwb25zZRJMCgdQaW'
    '5Ob3RlEh8udG9rdWx5Lm5vdGVzLnYxLlBpbk5vdGVSZXF1ZXN0GiAudG9rdWx5Lm5vdGVzLnYx'
    'LlBpbk5vdGVSZXNwb25zZRJSCglVbnBpbk5vdGUSIS50b2t1bHkubm90ZXMudjEuVW5waW5Ob3'
    'RlUmVxdWVzdBoiLnRva3VseS5ub3Rlcy52MS5VbnBpbk5vdGVSZXNwb25zZRJPCghFZGl0Tm90'
    'ZRIgLnRva3VseS5ub3Rlcy52MS5FZGl0Tm90ZVJlcXVlc3QaIS50b2t1bHkubm90ZXMudjEuRW'
    'RpdE5vdGVSZXNwb25zZRJeCg1MaXN0Tm90ZUVkaXRzEiUudG9rdWx5Lm5vdGVzLnYxLkxpc3RO'
    'b3RlRWRpdHNSZXF1ZXN0GiYudG9rdWx5Lm5vdGVzLnYxLkxpc3ROb3RlRWRpdHNSZXNwb25zZR'
    'JYCgtSZWRyYWZ0Tm90ZRIjLnRva3VseS5ub3Rlcy52MS5SZWRyYWZ0Tm90ZVJlcXVlc3QaJC50'
    'b2t1bHkubm90ZXMudjEuUmVkcmFmdE5vdGVSZXNwb25zZRJPCghWb3RlUG9sbBIgLnRva3VseS'
    '5ub3Rlcy52MS5Wb3RlUG9sbFJlcXVlc3QaIS50b2t1bHkubm90ZXMudjEuVm90ZVBvbGxSZXNw'
    'b25zZRJnChBHZXROb3RlQW5hbHl0aWNzEigudG9rdWx5Lm5vdGVzLnYxLkdldE5vdGVBbmFseX'
    'RpY3NSZXF1ZXN0GikudG9rdWx5Lm5vdGVzLnYxLkdldE5vdGVBbmFseXRpY3NSZXNwb25zZRJM'
    'CgdHZXROb3RlEh8udG9rdWx5Lm5vdGVzLnYxLkdldE5vdGVSZXF1ZXN0GiAudG9rdWx5Lm5vdG'
    'VzLnYxLkdldE5vdGVSZXNwb25zZRJeCg1CYXRjaEdldE5vdGVzEiUudG9rdWx5Lm5vdGVzLnYx'
    'LkJhdGNoR2V0Tm90ZXNSZXF1ZXN0GiYudG9rdWx5Lm5vdGVzLnYxLkJhdGNoR2V0Tm90ZXNSZX'
    'Nwb25zZRJeCg1HZXROb3RlVGhyZWFkEiUudG9rdWx5Lm5vdGVzLnYxLkdldE5vdGVUaHJlYWRS'
    'ZXF1ZXN0GiYudG9rdWx5Lm5vdGVzLnYxLkdldE5vdGVUaHJlYWRSZXNwb25zZRJhCg5MaXN0Tm'
    '90ZVF1b3RlcxImLnRva3VseS5ub3Rlcy52MS5MaXN0Tm90ZVF1b3Rlc1JlcXVlc3QaJy50b2t1'
    'bHkubm90ZXMudjEuTGlzdE5vdGVRdW90ZXNSZXNwb25zZRJkCg9SZWNvcmROb3RlVmlld3MSJy'
    '50b2t1bHkubm90ZXMudjEuUmVjb3JkTm90ZVZpZXdzUmVxdWVzdBooLnRva3VseS5ub3Rlcy52'
    'MS5SZWNvcmROb3RlVmlld3NSZXNwb25zZRJPCghMaWtlTm90ZRIgLnRva3VseS5ub3Rlcy52MS'
    '5MaWtlTm90ZVJlcXVlc3QaIS50b2t1bHkubm90ZXMudjEuTGlrZU5vdGVSZXNwb25zZRJVCgpV'
    'bmxpa2VOb3RlEiIudG9rdWx5Lm5vdGVzLnYxLlVubGlrZU5vdGVSZXF1ZXN0GiMudG9rdWx5Lm'
    '5vdGVzLnYxLlVubGlrZU5vdGVSZXNwb25zZRJVCgpSZW5vdGVOb3RlEiIudG9rdWx5Lm5vdGVz'
    'LnYxLlJlbm90ZU5vdGVSZXF1ZXN0GiMudG9rdWx5Lm5vdGVzLnYxLlJlbm90ZU5vdGVSZXNwb2'
    '5zZRJVCgpVbmRvUmVub3RlEiIudG9rdWx5Lm5vdGVzLnYxLlVuZG9SZW5vdGVSZXF1ZXN0GiMu'
    'dG9rdWx5Lm5vdGVzLnYxLlVuZG9SZW5vdGVSZXNwb25zZRJhCg5MaXN0Tm90ZUxpa2VycxImLn'
    'Rva3VseS5ub3Rlcy52MS5MaXN0Tm90ZUxpa2Vyc1JlcXVlc3QaJy50b2t1bHkubm90ZXMudjEu'
    'TGlzdE5vdGVMaWtlcnNSZXNwb25zZRJnChBMaXN0Tm90ZVJlbm90ZXJzEigudG9rdWx5Lm5vdG'
    'VzLnYxLkxpc3ROb3RlUmVub3RlcnNSZXF1ZXN0GikudG9rdWx5Lm5vdGVzLnYxLkxpc3ROb3Rl'
    'UmVub3RlcnNSZXNwb25zZRJkCg9HZXRIb21lVGltZWxpbmUSJy50b2t1bHkubm90ZXMudjEuR2'
    'V0SG9tZVRpbWVsaW5lUmVxdWVzdBooLnRva3VseS5ub3Rlcy52MS5HZXRIb21lVGltZWxpbmVS'
    'ZXNwb25zZRJzChRHZXRGb2xsb3dpbmdUaW1lbGluZRIsLnRva3VseS5ub3Rlcy52MS5HZXRGb2'
    'xsb3dpbmdUaW1lbGluZVJlcXVlc3QaLS50b2t1bHkubm90ZXMudjEuR2V0Rm9sbG93aW5nVGlt'
    'ZWxpbmVSZXNwb25zZRJqChFHZXRHbG9iYWxUaW1lbGluZRIpLnRva3VseS5ub3Rlcy52MS5HZX'
    'RHbG9iYWxUaW1lbGluZVJlcXVlc3QaKi50b2t1bHkubm90ZXMudjEuR2V0R2xvYmFsVGltZWxp'
    'bmVSZXNwb25zZRJkCg9HZXRVc2VyVGltZWxpbmUSJy50b2t1bHkubm90ZXMudjEuR2V0VXNlcl'
    'RpbWVsaW5lUmVxdWVzdBooLnRva3VseS5ub3Rlcy52MS5HZXRVc2VyVGltZWxpbmVSZXNwb25z'
    'ZRJtChJHZXRIYXNodGFnVGltZWxpbmUSKi50b2t1bHkubm90ZXMudjEuR2V0SGFzaHRhZ1RpbW'
    'VsaW5lUmVxdWVzdBorLnRva3VseS5ub3Rlcy52MS5HZXRIYXNodGFnVGltZWxpbmVSZXNwb25z'
    'ZRJwChNHZXRNZW50aW9uc1RpbWVsaW5lEisudG9rdWx5Lm5vdGVzLnYxLkdldE1lbnRpb25zVG'
    'ltZWxpbmVSZXF1ZXN0GiwudG9rdWx5Lm5vdGVzLnYxLkdldE1lbnRpb25zVGltZWxpbmVSZXNw'
    'b25zZRJzChRMaXN0VHJlbmRpbmdIYXNodGFncxIsLnRva3VseS5ub3Rlcy52MS5MaXN0VHJlbm'
    'RpbmdIYXNodGFnc1JlcXVlc3QaLS50b2t1bHkubm90ZXMudjEuTGlzdFRyZW5kaW5nSGFzaHRh'
    'Z3NSZXNwb25zZRJqChFMaXN0VHJlbmRpbmdOb3RlcxIpLnRva3VseS5ub3Rlcy52MS5MaXN0VH'
    'JlbmRpbmdOb3Rlc1JlcXVlc3QaKi50b2t1bHkubm90ZXMudjEuTGlzdFRyZW5kaW5nTm90ZXNS'
    'ZXNwb25zZRJhCg5TZWFyY2hIYXNodGFncxImLnRva3VseS5ub3Rlcy52MS5TZWFyY2hIYXNodG'
    'Fnc1JlcXVlc3QaJy50b2t1bHkubm90ZXMudjEuU2VhcmNoSGFzaHRhZ3NSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> NoteDraftServiceBase$json = {
  '1': 'NoteDraftService',
  '2': [
    {
      '1': 'SaveDraft',
      '2': '.tokuly.notes.v1.SaveDraftRequest',
      '3': '.tokuly.notes.v1.SaveDraftResponse'
    },
    {
      '1': 'GetDraft',
      '2': '.tokuly.notes.v1.GetDraftRequest',
      '3': '.tokuly.notes.v1.GetDraftResponse'
    },
    {
      '1': 'ListDrafts',
      '2': '.tokuly.notes.v1.ListDraftsRequest',
      '3': '.tokuly.notes.v1.ListDraftsResponse'
    },
    {
      '1': 'DeleteDraft',
      '2': '.tokuly.notes.v1.DeleteDraftRequest',
      '3': '.tokuly.notes.v1.DeleteDraftResponse'
    },
    {
      '1': 'PublishDraft',
      '2': '.tokuly.notes.v1.PublishDraftRequest',
      '3': '.tokuly.notes.v1.PublishDraftResponse'
    },
  ],
};

@$core.Deprecated('Use noteDraftServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    NoteDraftServiceBase$messageJson = {
  '.tokuly.notes.v1.SaveDraftRequest': SaveDraftRequest$json,
  '.tokuly.notes.v1.DraftContent': DraftContent$json,
  '.tokuly.notes.v1.PlaceTag': PlaceTag$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.notes.v1.AttachmentDetailsInput': AttachmentDetailsInput$json,
  '.tokuly.notes.v1.PollInput': PollInput$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.notes.v1.SaveDraftResponse': SaveDraftResponse$json,
  '.tokuly.notes.v1.Draft': Draft$json,
  '.tokuly.media.v1.Attachment': $1.Attachment$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.notes.v1.GetDraftRequest': GetDraftRequest$json,
  '.tokuly.notes.v1.GetDraftResponse': GetDraftResponse$json,
  '.tokuly.notes.v1.ListDraftsRequest': ListDraftsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notes.v1.ListDraftsResponse': ListDraftsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.notes.v1.DeleteDraftRequest': DeleteDraftRequest$json,
  '.tokuly.notes.v1.DeleteDraftResponse': DeleteDraftResponse$json,
  '.tokuly.notes.v1.PublishDraftRequest': PublishDraftRequest$json,
  '.tokuly.notes.v1.PublishDraftResponse': PublishDraftResponse$json,
  '.tokuly.notes.v1.Note': Note$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.notes.v1.ReplyTarget': ReplyTarget$json,
  '.tokuly.notes.v1.QuotedNote': QuotedNote$json,
  '.tokuly.notes.v1.Mention': Mention$json,
  '.tokuly.media.v1.LinkPreview': $1.LinkPreview$json,
  '.tokuly.notes.v1.NoteCounters': NoteCounters$json,
  '.tokuly.notes.v1.NoteViewerState': NoteViewerState$json,
  '.tokuly.notes.v1.AttachmentDetails': AttachmentDetails$json,
  '.tokuly.notes.v1.RichText': RichText$json,
  '.tokuly.notes.v1.TextBlock': TextBlock$json,
  '.tokuly.notes.v1.TextParagraph': TextParagraph$json,
  '.tokuly.notes.v1.TextInline': TextInline$json,
  '.tokuly.notes.v1.TextSpan': TextSpan$json,
  '.tokuly.notes.v1.TextLink': TextLink$json,
  '.tokuly.notes.v1.TextMention': TextMention$json,
  '.tokuly.notes.v1.TextHashtag': TextHashtag$json,
  '.tokuly.notes.v1.TextEmoji': TextEmoji$json,
  '.tokuly.notes.v1.TextEffect': TextEffect$json,
  '.tokuly.notes.v1.TextParagraphs': TextParagraphs$json,
  '.tokuly.notes.v1.TextCodeBlock': TextCodeBlock$json,
  '.tokuly.notes.v1.Poll': Poll$json,
  '.tokuly.notes.v1.PollChoice': PollChoice$json,
  '.tokuly.notes.v1.ChannelRef': ChannelRef$json,
  '.tokuly.notes.v1.RemoteOrigin': RemoteOrigin$json,
  '.tokuly.notes.v1.RemoteImage': RemoteImage$json,
  '.tokuly.notes.v1.RemoteMedia': RemoteMedia$json,
};

/// Descriptor for `NoteDraftService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List noteDraftServiceDescriptor = $convert.base64Decode(
    'ChBOb3RlRHJhZnRTZXJ2aWNlElIKCVNhdmVEcmFmdBIhLnRva3VseS5ub3Rlcy52MS5TYXZlRH'
    'JhZnRSZXF1ZXN0GiIudG9rdWx5Lm5vdGVzLnYxLlNhdmVEcmFmdFJlc3BvbnNlEk8KCEdldERy'
    'YWZ0EiAudG9rdWx5Lm5vdGVzLnYxLkdldERyYWZ0UmVxdWVzdBohLnRva3VseS5ub3Rlcy52MS'
    '5HZXREcmFmdFJlc3BvbnNlElUKCkxpc3REcmFmdHMSIi50b2t1bHkubm90ZXMudjEuTGlzdERy'
    'YWZ0c1JlcXVlc3QaIy50b2t1bHkubm90ZXMudjEuTGlzdERyYWZ0c1Jlc3BvbnNlElgKC0RlbG'
    'V0ZURyYWZ0EiMudG9rdWx5Lm5vdGVzLnYxLkRlbGV0ZURyYWZ0UmVxdWVzdBokLnRva3VseS5u'
    'b3Rlcy52MS5EZWxldGVEcmFmdFJlc3BvbnNlElsKDFB1Ymxpc2hEcmFmdBIkLnRva3VseS5ub3'
    'Rlcy52MS5QdWJsaXNoRHJhZnRSZXF1ZXN0GiUudG9rdWx5Lm5vdGVzLnYxLlB1Ymxpc2hEcmFm'
    'dFJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> NoteListServiceBase$json = {
  '1': 'NoteListService',
  '2': [
    {
      '1': 'CreateList',
      '2': '.tokuly.notes.v1.CreateListRequest',
      '3': '.tokuly.notes.v1.CreateListResponse'
    },
    {
      '1': 'UpdateList',
      '2': '.tokuly.notes.v1.UpdateListRequest',
      '3': '.tokuly.notes.v1.UpdateListResponse'
    },
    {
      '1': 'DeleteList',
      '2': '.tokuly.notes.v1.DeleteListRequest',
      '3': '.tokuly.notes.v1.DeleteListResponse'
    },
    {
      '1': 'GetList',
      '2': '.tokuly.notes.v1.GetListRequest',
      '3': '.tokuly.notes.v1.GetListResponse'
    },
    {
      '1': 'ListLists',
      '2': '.tokuly.notes.v1.ListListsRequest',
      '3': '.tokuly.notes.v1.ListListsResponse'
    },
    {
      '1': 'ListFollowedLists',
      '2': '.tokuly.notes.v1.ListFollowedListsRequest',
      '3': '.tokuly.notes.v1.ListFollowedListsResponse'
    },
    {
      '1': 'ListListsContainingMe',
      '2': '.tokuly.notes.v1.ListListsContainingMeRequest',
      '3': '.tokuly.notes.v1.ListListsContainingMeResponse'
    },
    {
      '1': 'AddListMembers',
      '2': '.tokuly.notes.v1.AddListMembersRequest',
      '3': '.tokuly.notes.v1.AddListMembersResponse'
    },
    {
      '1': 'RemoveListMembers',
      '2': '.tokuly.notes.v1.RemoveListMembersRequest',
      '3': '.tokuly.notes.v1.RemoveListMembersResponse'
    },
    {
      '1': 'ListListMembers',
      '2': '.tokuly.notes.v1.ListListMembersRequest',
      '3': '.tokuly.notes.v1.ListListMembersResponse'
    },
    {
      '1': 'LeaveList',
      '2': '.tokuly.notes.v1.LeaveListRequest',
      '3': '.tokuly.notes.v1.LeaveListResponse'
    },
    {
      '1': 'FollowList',
      '2': '.tokuly.notes.v1.FollowListRequest',
      '3': '.tokuly.notes.v1.FollowListResponse'
    },
    {
      '1': 'UnfollowList',
      '2': '.tokuly.notes.v1.UnfollowListRequest',
      '3': '.tokuly.notes.v1.UnfollowListResponse'
    },
    {
      '1': 'GetListTimeline',
      '2': '.tokuly.notes.v1.GetListTimelineRequest',
      '3': '.tokuly.notes.v1.GetListTimelineResponse'
    },
  ],
};

@$core.Deprecated('Use noteListServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    NoteListServiceBase$messageJson = {
  '.tokuly.notes.v1.CreateListRequest': CreateListRequest$json,
  '.tokuly.notes.v1.CreateListResponse': CreateListResponse$json,
  '.tokuly.notes.v1.NoteList': NoteList$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.notes.v1.UpdateListRequest': UpdateListRequest$json,
  '.tokuly.notes.v1.UpdateListResponse': UpdateListResponse$json,
  '.tokuly.notes.v1.DeleteListRequest': DeleteListRequest$json,
  '.tokuly.notes.v1.DeleteListResponse': DeleteListResponse$json,
  '.tokuly.notes.v1.GetListRequest': GetListRequest$json,
  '.tokuly.notes.v1.GetListResponse': GetListResponse$json,
  '.tokuly.notes.v1.ListListsRequest': ListListsRequest$json,
  '.tokuly.notes.v1.ListListsResponse': ListListsResponse$json,
  '.tokuly.notes.v1.ListFollowedListsRequest': ListFollowedListsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notes.v1.ListFollowedListsResponse': ListFollowedListsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.notes.v1.ListListsContainingMeRequest':
      ListListsContainingMeRequest$json,
  '.tokuly.notes.v1.ListListsContainingMeResponse':
      ListListsContainingMeResponse$json,
  '.tokuly.notes.v1.AddListMembersRequest': AddListMembersRequest$json,
  '.tokuly.notes.v1.AddListMembersResponse': AddListMembersResponse$json,
  '.tokuly.notes.v1.RemoveListMembersRequest': RemoveListMembersRequest$json,
  '.tokuly.notes.v1.RemoveListMembersResponse': RemoveListMembersResponse$json,
  '.tokuly.notes.v1.ListListMembersRequest': ListListMembersRequest$json,
  '.tokuly.notes.v1.ListListMembersResponse': ListListMembersResponse$json,
  '.tokuly.notes.v1.LeaveListRequest': LeaveListRequest$json,
  '.tokuly.notes.v1.LeaveListResponse': LeaveListResponse$json,
  '.tokuly.notes.v1.FollowListRequest': FollowListRequest$json,
  '.tokuly.notes.v1.FollowListResponse': FollowListResponse$json,
  '.tokuly.notes.v1.UnfollowListRequest': UnfollowListRequest$json,
  '.tokuly.notes.v1.UnfollowListResponse': UnfollowListResponse$json,
  '.tokuly.notes.v1.GetListTimelineRequest': GetListTimelineRequest$json,
  '.tokuly.notes.v1.GetListTimelineResponse': GetListTimelineResponse$json,
  '.tokuly.notes.v1.TimelineEntry': TimelineEntry$json,
  '.tokuly.notes.v1.Note': Note$json,
  '.tokuly.media.v1.Attachment': $1.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.notes.v1.PlaceTag': PlaceTag$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.notes.v1.ReplyTarget': ReplyTarget$json,
  '.tokuly.notes.v1.QuotedNote': QuotedNote$json,
  '.tokuly.notes.v1.Mention': Mention$json,
  '.tokuly.media.v1.LinkPreview': $1.LinkPreview$json,
  '.tokuly.notes.v1.NoteCounters': NoteCounters$json,
  '.tokuly.notes.v1.NoteViewerState': NoteViewerState$json,
  '.tokuly.notes.v1.AttachmentDetails': AttachmentDetails$json,
  '.tokuly.notes.v1.RichText': RichText$json,
  '.tokuly.notes.v1.TextBlock': TextBlock$json,
  '.tokuly.notes.v1.TextParagraph': TextParagraph$json,
  '.tokuly.notes.v1.TextInline': TextInline$json,
  '.tokuly.notes.v1.TextSpan': TextSpan$json,
  '.tokuly.notes.v1.TextLink': TextLink$json,
  '.tokuly.notes.v1.TextMention': TextMention$json,
  '.tokuly.notes.v1.TextHashtag': TextHashtag$json,
  '.tokuly.notes.v1.TextEmoji': TextEmoji$json,
  '.tokuly.notes.v1.TextEffect': TextEffect$json,
  '.tokuly.notes.v1.TextParagraphs': TextParagraphs$json,
  '.tokuly.notes.v1.TextCodeBlock': TextCodeBlock$json,
  '.tokuly.notes.v1.Poll': Poll$json,
  '.tokuly.notes.v1.PollChoice': PollChoice$json,
  '.tokuly.notes.v1.ChannelRef': ChannelRef$json,
  '.tokuly.notes.v1.RemoteOrigin': RemoteOrigin$json,
  '.tokuly.notes.v1.RemoteImage': RemoteImage$json,
  '.tokuly.notes.v1.RemoteMedia': RemoteMedia$json,
  '.tokuly.notes.v1.RenoteInfo': RenoteInfo$json,
};

/// Descriptor for `NoteListService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List noteListServiceDescriptor = $convert.base64Decode(
    'Cg9Ob3RlTGlzdFNlcnZpY2USVQoKQ3JlYXRlTGlzdBIiLnRva3VseS5ub3Rlcy52MS5DcmVhdG'
    'VMaXN0UmVxdWVzdBojLnRva3VseS5ub3Rlcy52MS5DcmVhdGVMaXN0UmVzcG9uc2USVQoKVXBk'
    'YXRlTGlzdBIiLnRva3VseS5ub3Rlcy52MS5VcGRhdGVMaXN0UmVxdWVzdBojLnRva3VseS5ub3'
    'Rlcy52MS5VcGRhdGVMaXN0UmVzcG9uc2USVQoKRGVsZXRlTGlzdBIiLnRva3VseS5ub3Rlcy52'
    'MS5EZWxldGVMaXN0UmVxdWVzdBojLnRva3VseS5ub3Rlcy52MS5EZWxldGVMaXN0UmVzcG9uc2'
    'USTAoHR2V0TGlzdBIfLnRva3VseS5ub3Rlcy52MS5HZXRMaXN0UmVxdWVzdBogLnRva3VseS5u'
    'b3Rlcy52MS5HZXRMaXN0UmVzcG9uc2USUgoJTGlzdExpc3RzEiEudG9rdWx5Lm5vdGVzLnYxLk'
    'xpc3RMaXN0c1JlcXVlc3QaIi50b2t1bHkubm90ZXMudjEuTGlzdExpc3RzUmVzcG9uc2USagoR'
    'TGlzdEZvbGxvd2VkTGlzdHMSKS50b2t1bHkubm90ZXMudjEuTGlzdEZvbGxvd2VkTGlzdHNSZX'
    'F1ZXN0GioudG9rdWx5Lm5vdGVzLnYxLkxpc3RGb2xsb3dlZExpc3RzUmVzcG9uc2USdgoVTGlz'
    'dExpc3RzQ29udGFpbmluZ01lEi0udG9rdWx5Lm5vdGVzLnYxLkxpc3RMaXN0c0NvbnRhaW5pbm'
    'dNZVJlcXVlc3QaLi50b2t1bHkubm90ZXMudjEuTGlzdExpc3RzQ29udGFpbmluZ01lUmVzcG9u'
    'c2USYQoOQWRkTGlzdE1lbWJlcnMSJi50b2t1bHkubm90ZXMudjEuQWRkTGlzdE1lbWJlcnNSZX'
    'F1ZXN0GicudG9rdWx5Lm5vdGVzLnYxLkFkZExpc3RNZW1iZXJzUmVzcG9uc2USagoRUmVtb3Zl'
    'TGlzdE1lbWJlcnMSKS50b2t1bHkubm90ZXMudjEuUmVtb3ZlTGlzdE1lbWJlcnNSZXF1ZXN0Gi'
    'oudG9rdWx5Lm5vdGVzLnYxLlJlbW92ZUxpc3RNZW1iZXJzUmVzcG9uc2USZAoPTGlzdExpc3RN'
    'ZW1iZXJzEicudG9rdWx5Lm5vdGVzLnYxLkxpc3RMaXN0TWVtYmVyc1JlcXVlc3QaKC50b2t1bH'
    'kubm90ZXMudjEuTGlzdExpc3RNZW1iZXJzUmVzcG9uc2USUgoJTGVhdmVMaXN0EiEudG9rdWx5'
    'Lm5vdGVzLnYxLkxlYXZlTGlzdFJlcXVlc3QaIi50b2t1bHkubm90ZXMudjEuTGVhdmVMaXN0Um'
    'VzcG9uc2USVQoKRm9sbG93TGlzdBIiLnRva3VseS5ub3Rlcy52MS5Gb2xsb3dMaXN0UmVxdWVz'
    'dBojLnRva3VseS5ub3Rlcy52MS5Gb2xsb3dMaXN0UmVzcG9uc2USWwoMVW5mb2xsb3dMaXN0Ei'
    'QudG9rdWx5Lm5vdGVzLnYxLlVuZm9sbG93TGlzdFJlcXVlc3QaJS50b2t1bHkubm90ZXMudjEu'
    'VW5mb2xsb3dMaXN0UmVzcG9uc2USZAoPR2V0TGlzdFRpbWVsaW5lEicudG9rdWx5Lm5vdGVzLn'
    'YxLkdldExpc3RUaW1lbGluZVJlcXVlc3QaKC50b2t1bHkubm90ZXMudjEuR2V0TGlzdFRpbWVs'
    'aW5lUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> AntennaServiceBase$json = {
  '1': 'AntennaService',
  '2': [
    {
      '1': 'CreateAntenna',
      '2': '.tokuly.notes.v1.CreateAntennaRequest',
      '3': '.tokuly.notes.v1.CreateAntennaResponse'
    },
    {
      '1': 'UpdateAntenna',
      '2': '.tokuly.notes.v1.UpdateAntennaRequest',
      '3': '.tokuly.notes.v1.UpdateAntennaResponse'
    },
    {
      '1': 'DeleteAntenna',
      '2': '.tokuly.notes.v1.DeleteAntennaRequest',
      '3': '.tokuly.notes.v1.DeleteAntennaResponse'
    },
    {
      '1': 'GetAntenna',
      '2': '.tokuly.notes.v1.GetAntennaRequest',
      '3': '.tokuly.notes.v1.GetAntennaResponse'
    },
    {
      '1': 'ListAntennas',
      '2': '.tokuly.notes.v1.ListAntennasRequest',
      '3': '.tokuly.notes.v1.ListAntennasResponse'
    },
    {
      '1': 'GetAntennaTimeline',
      '2': '.tokuly.notes.v1.GetAntennaTimelineRequest',
      '3': '.tokuly.notes.v1.GetAntennaTimelineResponse'
    },
  ],
};

@$core.Deprecated('Use antennaServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    AntennaServiceBase$messageJson = {
  '.tokuly.notes.v1.CreateAntennaRequest': CreateAntennaRequest$json,
  '.tokuly.notes.v1.AntennaInput': AntennaInput$json,
  '.tokuly.notes.v1.KeywordGroup': KeywordGroup$json,
  '.tokuly.notes.v1.CreateAntennaResponse': CreateAntennaResponse$json,
  '.tokuly.notes.v1.Antenna': Antenna$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.notes.v1.UpdateAntennaRequest': UpdateAntennaRequest$json,
  '.tokuly.notes.v1.UpdateAntennaResponse': UpdateAntennaResponse$json,
  '.tokuly.notes.v1.DeleteAntennaRequest': DeleteAntennaRequest$json,
  '.tokuly.notes.v1.DeleteAntennaResponse': DeleteAntennaResponse$json,
  '.tokuly.notes.v1.GetAntennaRequest': GetAntennaRequest$json,
  '.tokuly.notes.v1.GetAntennaResponse': GetAntennaResponse$json,
  '.tokuly.notes.v1.ListAntennasRequest': ListAntennasRequest$json,
  '.tokuly.notes.v1.ListAntennasResponse': ListAntennasResponse$json,
  '.tokuly.notes.v1.GetAntennaTimelineRequest': GetAntennaTimelineRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notes.v1.GetAntennaTimelineResponse':
      GetAntennaTimelineResponse$json,
  '.tokuly.notes.v1.TimelineEntry': TimelineEntry$json,
  '.tokuly.notes.v1.Note': Note$json,
  '.tokuly.media.v1.Attachment': $1.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.notes.v1.PlaceTag': PlaceTag$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.notes.v1.ReplyTarget': ReplyTarget$json,
  '.tokuly.notes.v1.QuotedNote': QuotedNote$json,
  '.tokuly.notes.v1.Mention': Mention$json,
  '.tokuly.media.v1.LinkPreview': $1.LinkPreview$json,
  '.tokuly.notes.v1.NoteCounters': NoteCounters$json,
  '.tokuly.notes.v1.NoteViewerState': NoteViewerState$json,
  '.tokuly.notes.v1.AttachmentDetails': AttachmentDetails$json,
  '.tokuly.notes.v1.RichText': RichText$json,
  '.tokuly.notes.v1.TextBlock': TextBlock$json,
  '.tokuly.notes.v1.TextParagraph': TextParagraph$json,
  '.tokuly.notes.v1.TextInline': TextInline$json,
  '.tokuly.notes.v1.TextSpan': TextSpan$json,
  '.tokuly.notes.v1.TextLink': TextLink$json,
  '.tokuly.notes.v1.TextMention': TextMention$json,
  '.tokuly.notes.v1.TextHashtag': TextHashtag$json,
  '.tokuly.notes.v1.TextEmoji': TextEmoji$json,
  '.tokuly.notes.v1.TextEffect': TextEffect$json,
  '.tokuly.notes.v1.TextParagraphs': TextParagraphs$json,
  '.tokuly.notes.v1.TextCodeBlock': TextCodeBlock$json,
  '.tokuly.notes.v1.Poll': Poll$json,
  '.tokuly.notes.v1.PollChoice': PollChoice$json,
  '.tokuly.notes.v1.ChannelRef': ChannelRef$json,
  '.tokuly.notes.v1.RemoteOrigin': RemoteOrigin$json,
  '.tokuly.notes.v1.RemoteImage': RemoteImage$json,
  '.tokuly.notes.v1.RemoteMedia': RemoteMedia$json,
  '.tokuly.notes.v1.RenoteInfo': RenoteInfo$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `AntennaService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List antennaServiceDescriptor = $convert.base64Decode(
    'Cg5BbnRlbm5hU2VydmljZRJeCg1DcmVhdGVBbnRlbm5hEiUudG9rdWx5Lm5vdGVzLnYxLkNyZW'
    'F0ZUFudGVubmFSZXF1ZXN0GiYudG9rdWx5Lm5vdGVzLnYxLkNyZWF0ZUFudGVubmFSZXNwb25z'
    'ZRJeCg1VcGRhdGVBbnRlbm5hEiUudG9rdWx5Lm5vdGVzLnYxLlVwZGF0ZUFudGVubmFSZXF1ZX'
    'N0GiYudG9rdWx5Lm5vdGVzLnYxLlVwZGF0ZUFudGVubmFSZXNwb25zZRJeCg1EZWxldGVBbnRl'
    'bm5hEiUudG9rdWx5Lm5vdGVzLnYxLkRlbGV0ZUFudGVubmFSZXF1ZXN0GiYudG9rdWx5Lm5vdG'
    'VzLnYxLkRlbGV0ZUFudGVubmFSZXNwb25zZRJVCgpHZXRBbnRlbm5hEiIudG9rdWx5Lm5vdGVz'
    'LnYxLkdldEFudGVubmFSZXF1ZXN0GiMudG9rdWx5Lm5vdGVzLnYxLkdldEFudGVubmFSZXNwb2'
    '5zZRJbCgxMaXN0QW50ZW5uYXMSJC50b2t1bHkubm90ZXMudjEuTGlzdEFudGVubmFzUmVxdWVz'
    'dBolLnRva3VseS5ub3Rlcy52MS5MaXN0QW50ZW5uYXNSZXNwb25zZRJtChJHZXRBbnRlbm5hVG'
    'ltZWxpbmUSKi50b2t1bHkubm90ZXMudjEuR2V0QW50ZW5uYVRpbWVsaW5lUmVxdWVzdBorLnRv'
    'a3VseS5ub3Rlcy52MS5HZXRBbnRlbm5hVGltZWxpbmVSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> NoteChannelServiceBase$json = {
  '1': 'NoteChannelService',
  '2': [
    {
      '1': 'CreateChannel',
      '2': '.tokuly.notes.v1.CreateChannelRequest',
      '3': '.tokuly.notes.v1.CreateChannelResponse'
    },
    {
      '1': 'UpdateChannel',
      '2': '.tokuly.notes.v1.UpdateChannelRequest',
      '3': '.tokuly.notes.v1.UpdateChannelResponse'
    },
    {
      '1': 'ArchiveChannel',
      '2': '.tokuly.notes.v1.ArchiveChannelRequest',
      '3': '.tokuly.notes.v1.ArchiveChannelResponse'
    },
    {
      '1': 'GetChannel',
      '2': '.tokuly.notes.v1.GetChannelRequest',
      '3': '.tokuly.notes.v1.GetChannelResponse'
    },
    {
      '1': 'ListChannels',
      '2': '.tokuly.notes.v1.ListChannelsRequest',
      '3': '.tokuly.notes.v1.ListChannelsResponse'
    },
    {
      '1': 'FollowChannel',
      '2': '.tokuly.notes.v1.FollowChannelRequest',
      '3': '.tokuly.notes.v1.FollowChannelResponse'
    },
    {
      '1': 'UnfollowChannel',
      '2': '.tokuly.notes.v1.UnfollowChannelRequest',
      '3': '.tokuly.notes.v1.UnfollowChannelResponse'
    },
    {
      '1': 'AddChannelModerator',
      '2': '.tokuly.notes.v1.AddChannelModeratorRequest',
      '3': '.tokuly.notes.v1.AddChannelModeratorResponse'
    },
    {
      '1': 'RemoveChannelModerator',
      '2': '.tokuly.notes.v1.RemoveChannelModeratorRequest',
      '3': '.tokuly.notes.v1.RemoveChannelModeratorResponse'
    },
    {
      '1': 'ListChannelModerators',
      '2': '.tokuly.notes.v1.ListChannelModeratorsRequest',
      '3': '.tokuly.notes.v1.ListChannelModeratorsResponse'
    },
    {
      '1': 'PinChannelNote',
      '2': '.tokuly.notes.v1.PinChannelNoteRequest',
      '3': '.tokuly.notes.v1.PinChannelNoteResponse'
    },
    {
      '1': 'UnpinChannelNote',
      '2': '.tokuly.notes.v1.UnpinChannelNoteRequest',
      '3': '.tokuly.notes.v1.UnpinChannelNoteResponse'
    },
    {
      '1': 'RemoveChannelNote',
      '2': '.tokuly.notes.v1.RemoveChannelNoteRequest',
      '3': '.tokuly.notes.v1.RemoveChannelNoteResponse'
    },
    {
      '1': 'GetChannelTimeline',
      '2': '.tokuly.notes.v1.GetChannelTimelineRequest',
      '3': '.tokuly.notes.v1.GetChannelTimelineResponse'
    },
  ],
};

@$core.Deprecated('Use noteChannelServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    NoteChannelServiceBase$messageJson = {
  '.tokuly.notes.v1.CreateChannelRequest': CreateChannelRequest$json,
  '.tokuly.notes.v1.CreateChannelResponse': CreateChannelResponse$json,
  '.tokuly.notes.v1.NoteChannel': NoteChannel$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.notes.v1.UpdateChannelRequest': UpdateChannelRequest$json,
  '.tokuly.notes.v1.UpdateChannelResponse': UpdateChannelResponse$json,
  '.tokuly.notes.v1.ArchiveChannelRequest': ArchiveChannelRequest$json,
  '.tokuly.notes.v1.ArchiveChannelResponse': ArchiveChannelResponse$json,
  '.tokuly.notes.v1.GetChannelRequest': GetChannelRequest$json,
  '.tokuly.notes.v1.GetChannelResponse': GetChannelResponse$json,
  '.tokuly.notes.v1.ListChannelsRequest': ListChannelsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notes.v1.ListChannelsResponse': ListChannelsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.notes.v1.FollowChannelRequest': FollowChannelRequest$json,
  '.tokuly.notes.v1.FollowChannelResponse': FollowChannelResponse$json,
  '.tokuly.notes.v1.UnfollowChannelRequest': UnfollowChannelRequest$json,
  '.tokuly.notes.v1.UnfollowChannelResponse': UnfollowChannelResponse$json,
  '.tokuly.notes.v1.AddChannelModeratorRequest':
      AddChannelModeratorRequest$json,
  '.tokuly.notes.v1.AddChannelModeratorResponse':
      AddChannelModeratorResponse$json,
  '.tokuly.notes.v1.RemoveChannelModeratorRequest':
      RemoveChannelModeratorRequest$json,
  '.tokuly.notes.v1.RemoveChannelModeratorResponse':
      RemoveChannelModeratorResponse$json,
  '.tokuly.notes.v1.ListChannelModeratorsRequest':
      ListChannelModeratorsRequest$json,
  '.tokuly.notes.v1.ListChannelModeratorsResponse':
      ListChannelModeratorsResponse$json,
  '.tokuly.notes.v1.PinChannelNoteRequest': PinChannelNoteRequest$json,
  '.tokuly.notes.v1.PinChannelNoteResponse': PinChannelNoteResponse$json,
  '.tokuly.notes.v1.UnpinChannelNoteRequest': UnpinChannelNoteRequest$json,
  '.tokuly.notes.v1.UnpinChannelNoteResponse': UnpinChannelNoteResponse$json,
  '.tokuly.notes.v1.RemoveChannelNoteRequest': RemoveChannelNoteRequest$json,
  '.tokuly.notes.v1.RemoveChannelNoteResponse': RemoveChannelNoteResponse$json,
  '.tokuly.notes.v1.GetChannelTimelineRequest': GetChannelTimelineRequest$json,
  '.tokuly.notes.v1.GetChannelTimelineResponse':
      GetChannelTimelineResponse$json,
  '.tokuly.notes.v1.TimelineEntry': TimelineEntry$json,
  '.tokuly.notes.v1.Note': Note$json,
  '.tokuly.media.v1.Attachment': $1.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.notes.v1.PlaceTag': PlaceTag$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.notes.v1.ReplyTarget': ReplyTarget$json,
  '.tokuly.notes.v1.QuotedNote': QuotedNote$json,
  '.tokuly.notes.v1.Mention': Mention$json,
  '.tokuly.media.v1.LinkPreview': $1.LinkPreview$json,
  '.tokuly.notes.v1.NoteCounters': NoteCounters$json,
  '.tokuly.notes.v1.NoteViewerState': NoteViewerState$json,
  '.tokuly.notes.v1.AttachmentDetails': AttachmentDetails$json,
  '.tokuly.notes.v1.RichText': RichText$json,
  '.tokuly.notes.v1.TextBlock': TextBlock$json,
  '.tokuly.notes.v1.TextParagraph': TextParagraph$json,
  '.tokuly.notes.v1.TextInline': TextInline$json,
  '.tokuly.notes.v1.TextSpan': TextSpan$json,
  '.tokuly.notes.v1.TextLink': TextLink$json,
  '.tokuly.notes.v1.TextMention': TextMention$json,
  '.tokuly.notes.v1.TextHashtag': TextHashtag$json,
  '.tokuly.notes.v1.TextEmoji': TextEmoji$json,
  '.tokuly.notes.v1.TextEffect': TextEffect$json,
  '.tokuly.notes.v1.TextParagraphs': TextParagraphs$json,
  '.tokuly.notes.v1.TextCodeBlock': TextCodeBlock$json,
  '.tokuly.notes.v1.Poll': Poll$json,
  '.tokuly.notes.v1.PollChoice': PollChoice$json,
  '.tokuly.notes.v1.ChannelRef': ChannelRef$json,
  '.tokuly.notes.v1.RemoteOrigin': RemoteOrigin$json,
  '.tokuly.notes.v1.RemoteImage': RemoteImage$json,
  '.tokuly.notes.v1.RemoteMedia': RemoteMedia$json,
  '.tokuly.notes.v1.RenoteInfo': RenoteInfo$json,
};

/// Descriptor for `NoteChannelService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List noteChannelServiceDescriptor = $convert.base64Decode(
    'ChJOb3RlQ2hhbm5lbFNlcnZpY2USXgoNQ3JlYXRlQ2hhbm5lbBIlLnRva3VseS5ub3Rlcy52MS'
    '5DcmVhdGVDaGFubmVsUmVxdWVzdBomLnRva3VseS5ub3Rlcy52MS5DcmVhdGVDaGFubmVsUmVz'
    'cG9uc2USXgoNVXBkYXRlQ2hhbm5lbBIlLnRva3VseS5ub3Rlcy52MS5VcGRhdGVDaGFubmVsUm'
    'VxdWVzdBomLnRva3VseS5ub3Rlcy52MS5VcGRhdGVDaGFubmVsUmVzcG9uc2USYQoOQXJjaGl2'
    'ZUNoYW5uZWwSJi50b2t1bHkubm90ZXMudjEuQXJjaGl2ZUNoYW5uZWxSZXF1ZXN0GicudG9rdW'
    'x5Lm5vdGVzLnYxLkFyY2hpdmVDaGFubmVsUmVzcG9uc2USVQoKR2V0Q2hhbm5lbBIiLnRva3Vs'
    'eS5ub3Rlcy52MS5HZXRDaGFubmVsUmVxdWVzdBojLnRva3VseS5ub3Rlcy52MS5HZXRDaGFubm'
    'VsUmVzcG9uc2USWwoMTGlzdENoYW5uZWxzEiQudG9rdWx5Lm5vdGVzLnYxLkxpc3RDaGFubmVs'
    'c1JlcXVlc3QaJS50b2t1bHkubm90ZXMudjEuTGlzdENoYW5uZWxzUmVzcG9uc2USXgoNRm9sbG'
    '93Q2hhbm5lbBIlLnRva3VseS5ub3Rlcy52MS5Gb2xsb3dDaGFubmVsUmVxdWVzdBomLnRva3Vs'
    'eS5ub3Rlcy52MS5Gb2xsb3dDaGFubmVsUmVzcG9uc2USZAoPVW5mb2xsb3dDaGFubmVsEicudG'
    '9rdWx5Lm5vdGVzLnYxLlVuZm9sbG93Q2hhbm5lbFJlcXVlc3QaKC50b2t1bHkubm90ZXMudjEu'
    'VW5mb2xsb3dDaGFubmVsUmVzcG9uc2UScAoTQWRkQ2hhbm5lbE1vZGVyYXRvchIrLnRva3VseS'
    '5ub3Rlcy52MS5BZGRDaGFubmVsTW9kZXJhdG9yUmVxdWVzdBosLnRva3VseS5ub3Rlcy52MS5B'
    'ZGRDaGFubmVsTW9kZXJhdG9yUmVzcG9uc2USeQoWUmVtb3ZlQ2hhbm5lbE1vZGVyYXRvchIuLn'
    'Rva3VseS5ub3Rlcy52MS5SZW1vdmVDaGFubmVsTW9kZXJhdG9yUmVxdWVzdBovLnRva3VseS5u'
    'b3Rlcy52MS5SZW1vdmVDaGFubmVsTW9kZXJhdG9yUmVzcG9uc2USdgoVTGlzdENoYW5uZWxNb2'
    'RlcmF0b3JzEi0udG9rdWx5Lm5vdGVzLnYxLkxpc3RDaGFubmVsTW9kZXJhdG9yc1JlcXVlc3Qa'
    'Li50b2t1bHkubm90ZXMudjEuTGlzdENoYW5uZWxNb2RlcmF0b3JzUmVzcG9uc2USYQoOUGluQ2'
    'hhbm5lbE5vdGUSJi50b2t1bHkubm90ZXMudjEuUGluQ2hhbm5lbE5vdGVSZXF1ZXN0GicudG9r'
    'dWx5Lm5vdGVzLnYxLlBpbkNoYW5uZWxOb3RlUmVzcG9uc2USZwoQVW5waW5DaGFubmVsTm90ZR'
    'IoLnRva3VseS5ub3Rlcy52MS5VbnBpbkNoYW5uZWxOb3RlUmVxdWVzdBopLnRva3VseS5ub3Rl'
    'cy52MS5VbnBpbkNoYW5uZWxOb3RlUmVzcG9uc2USagoRUmVtb3ZlQ2hhbm5lbE5vdGUSKS50b2'
    't1bHkubm90ZXMudjEuUmVtb3ZlQ2hhbm5lbE5vdGVSZXF1ZXN0GioudG9rdWx5Lm5vdGVzLnYx'
    'LlJlbW92ZUNoYW5uZWxOb3RlUmVzcG9uc2USbQoSR2V0Q2hhbm5lbFRpbWVsaW5lEioudG9rdW'
    'x5Lm5vdGVzLnYxLkdldENoYW5uZWxUaW1lbGluZVJlcXVlc3QaKy50b2t1bHkubm90ZXMudjEu'
    'R2V0Q2hhbm5lbFRpbWVsaW5lUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> ClipServiceBase$json = {
  '1': 'ClipService',
  '2': [
    {
      '1': 'CreateClip',
      '2': '.tokuly.notes.v1.CreateClipRequest',
      '3': '.tokuly.notes.v1.CreateClipResponse'
    },
    {
      '1': 'UpdateClip',
      '2': '.tokuly.notes.v1.UpdateClipRequest',
      '3': '.tokuly.notes.v1.UpdateClipResponse'
    },
    {
      '1': 'DeleteClip',
      '2': '.tokuly.notes.v1.DeleteClipRequest',
      '3': '.tokuly.notes.v1.DeleteClipResponse'
    },
    {
      '1': 'GetClip',
      '2': '.tokuly.notes.v1.GetClipRequest',
      '3': '.tokuly.notes.v1.GetClipResponse'
    },
    {
      '1': 'ListClips',
      '2': '.tokuly.notes.v1.ListClipsRequest',
      '3': '.tokuly.notes.v1.ListClipsResponse'
    },
    {
      '1': 'AddNoteToClip',
      '2': '.tokuly.notes.v1.AddNoteToClipRequest',
      '3': '.tokuly.notes.v1.AddNoteToClipResponse'
    },
    {
      '1': 'RemoveNoteFromClip',
      '2': '.tokuly.notes.v1.RemoveNoteFromClipRequest',
      '3': '.tokuly.notes.v1.RemoveNoteFromClipResponse'
    },
    {
      '1': 'GetClipNotes',
      '2': '.tokuly.notes.v1.GetClipNotesRequest',
      '3': '.tokuly.notes.v1.GetClipNotesResponse'
    },
    {
      '1': 'ListNoteClips',
      '2': '.tokuly.notes.v1.ListNoteClipsRequest',
      '3': '.tokuly.notes.v1.ListNoteClipsResponse'
    },
  ],
};

@$core.Deprecated('Use clipServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    ClipServiceBase$messageJson = {
  '.tokuly.notes.v1.CreateClipRequest': CreateClipRequest$json,
  '.tokuly.notes.v1.CreateClipResponse': CreateClipResponse$json,
  '.tokuly.notes.v1.Clip': Clip$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.notes.v1.UpdateClipRequest': UpdateClipRequest$json,
  '.tokuly.notes.v1.UpdateClipResponse': UpdateClipResponse$json,
  '.tokuly.notes.v1.DeleteClipRequest': DeleteClipRequest$json,
  '.tokuly.notes.v1.DeleteClipResponse': DeleteClipResponse$json,
  '.tokuly.notes.v1.GetClipRequest': GetClipRequest$json,
  '.tokuly.notes.v1.GetClipResponse': GetClipResponse$json,
  '.tokuly.notes.v1.ListClipsRequest': ListClipsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notes.v1.ListClipsResponse': ListClipsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.notes.v1.AddNoteToClipRequest': AddNoteToClipRequest$json,
  '.tokuly.notes.v1.AddNoteToClipResponse': AddNoteToClipResponse$json,
  '.tokuly.notes.v1.RemoveNoteFromClipRequest': RemoveNoteFromClipRequest$json,
  '.tokuly.notes.v1.RemoveNoteFromClipResponse':
      RemoveNoteFromClipResponse$json,
  '.tokuly.notes.v1.GetClipNotesRequest': GetClipNotesRequest$json,
  '.tokuly.notes.v1.GetClipNotesResponse': GetClipNotesResponse$json,
  '.tokuly.notes.v1.Note': Note$json,
  '.tokuly.media.v1.Attachment': $1.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.tokuly.common.v1.StampRef': $0.StampRef$json,
  '.tokuly.notes.v1.PlaceTag': PlaceTag$json,
  '.tokuly.common.v1.LatLng': $0.LatLng$json,
  '.tokuly.notes.v1.ReplyTarget': ReplyTarget$json,
  '.tokuly.notes.v1.QuotedNote': QuotedNote$json,
  '.tokuly.notes.v1.Mention': Mention$json,
  '.tokuly.media.v1.LinkPreview': $1.LinkPreview$json,
  '.tokuly.notes.v1.NoteCounters': NoteCounters$json,
  '.tokuly.notes.v1.NoteViewerState': NoteViewerState$json,
  '.tokuly.notes.v1.AttachmentDetails': AttachmentDetails$json,
  '.tokuly.notes.v1.RichText': RichText$json,
  '.tokuly.notes.v1.TextBlock': TextBlock$json,
  '.tokuly.notes.v1.TextParagraph': TextParagraph$json,
  '.tokuly.notes.v1.TextInline': TextInline$json,
  '.tokuly.notes.v1.TextSpan': TextSpan$json,
  '.tokuly.notes.v1.TextLink': TextLink$json,
  '.tokuly.notes.v1.TextMention': TextMention$json,
  '.tokuly.notes.v1.TextHashtag': TextHashtag$json,
  '.tokuly.notes.v1.TextEmoji': TextEmoji$json,
  '.tokuly.notes.v1.TextEffect': TextEffect$json,
  '.tokuly.notes.v1.TextParagraphs': TextParagraphs$json,
  '.tokuly.notes.v1.TextCodeBlock': TextCodeBlock$json,
  '.tokuly.notes.v1.Poll': Poll$json,
  '.tokuly.notes.v1.PollChoice': PollChoice$json,
  '.tokuly.notes.v1.ChannelRef': ChannelRef$json,
  '.tokuly.notes.v1.RemoteOrigin': RemoteOrigin$json,
  '.tokuly.notes.v1.RemoteImage': RemoteImage$json,
  '.tokuly.notes.v1.RemoteMedia': RemoteMedia$json,
  '.tokuly.notes.v1.ListNoteClipsRequest': ListNoteClipsRequest$json,
  '.tokuly.notes.v1.ListNoteClipsResponse': ListNoteClipsResponse$json,
};

/// Descriptor for `ClipService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List clipServiceDescriptor = $convert.base64Decode(
    'CgtDbGlwU2VydmljZRJVCgpDcmVhdGVDbGlwEiIudG9rdWx5Lm5vdGVzLnYxLkNyZWF0ZUNsaX'
    'BSZXF1ZXN0GiMudG9rdWx5Lm5vdGVzLnYxLkNyZWF0ZUNsaXBSZXNwb25zZRJVCgpVcGRhdGVD'
    'bGlwEiIudG9rdWx5Lm5vdGVzLnYxLlVwZGF0ZUNsaXBSZXF1ZXN0GiMudG9rdWx5Lm5vdGVzLn'
    'YxLlVwZGF0ZUNsaXBSZXNwb25zZRJVCgpEZWxldGVDbGlwEiIudG9rdWx5Lm5vdGVzLnYxLkRl'
    'bGV0ZUNsaXBSZXF1ZXN0GiMudG9rdWx5Lm5vdGVzLnYxLkRlbGV0ZUNsaXBSZXNwb25zZRJMCg'
    'dHZXRDbGlwEh8udG9rdWx5Lm5vdGVzLnYxLkdldENsaXBSZXF1ZXN0GiAudG9rdWx5Lm5vdGVz'
    'LnYxLkdldENsaXBSZXNwb25zZRJSCglMaXN0Q2xpcHMSIS50b2t1bHkubm90ZXMudjEuTGlzdE'
    'NsaXBzUmVxdWVzdBoiLnRva3VseS5ub3Rlcy52MS5MaXN0Q2xpcHNSZXNwb25zZRJeCg1BZGRO'
    'b3RlVG9DbGlwEiUudG9rdWx5Lm5vdGVzLnYxLkFkZE5vdGVUb0NsaXBSZXF1ZXN0GiYudG9rdW'
    'x5Lm5vdGVzLnYxLkFkZE5vdGVUb0NsaXBSZXNwb25zZRJtChJSZW1vdmVOb3RlRnJvbUNsaXAS'
    'Ki50b2t1bHkubm90ZXMudjEuUmVtb3ZlTm90ZUZyb21DbGlwUmVxdWVzdBorLnRva3VseS5ub3'
    'Rlcy52MS5SZW1vdmVOb3RlRnJvbUNsaXBSZXNwb25zZRJbCgxHZXRDbGlwTm90ZXMSJC50b2t1'
    'bHkubm90ZXMudjEuR2V0Q2xpcE5vdGVzUmVxdWVzdBolLnRva3VseS5ub3Rlcy52MS5HZXRDbG'
    'lwTm90ZXNSZXNwb25zZRJeCg1MaXN0Tm90ZUNsaXBzEiUudG9rdWx5Lm5vdGVzLnYxLkxpc3RO'
    'b3RlQ2xpcHNSZXF1ZXN0GiYudG9rdWx5Lm5vdGVzLnYxLkxpc3ROb3RlQ2xpcHNSZXNwb25zZQ'
    '==');

const $core.Map<$core.String, $core.dynamic> NoteMuteServiceBase$json = {
  '1': 'NoteMuteService',
  '2': [
    {
      '1': 'GetMuteSettings',
      '2': '.tokuly.notes.v1.GetMuteSettingsRequest',
      '3': '.tokuly.notes.v1.GetMuteSettingsResponse'
    },
    {
      '1': 'UpdateMutedWords',
      '2': '.tokuly.notes.v1.UpdateMutedWordsRequest',
      '3': '.tokuly.notes.v1.UpdateMutedWordsResponse'
    },
    {
      '1': 'MuteThread',
      '2': '.tokuly.notes.v1.MuteThreadRequest',
      '3': '.tokuly.notes.v1.MuteThreadResponse'
    },
    {
      '1': 'UnmuteThread',
      '2': '.tokuly.notes.v1.UnmuteThreadRequest',
      '3': '.tokuly.notes.v1.UnmuteThreadResponse'
    },
    {
      '1': 'HideRenotesFrom',
      '2': '.tokuly.notes.v1.HideRenotesFromRequest',
      '3': '.tokuly.notes.v1.HideRenotesFromResponse'
    },
    {
      '1': 'ShowRenotesFrom',
      '2': '.tokuly.notes.v1.ShowRenotesFromRequest',
      '3': '.tokuly.notes.v1.ShowRenotesFromResponse'
    },
  ],
};

@$core.Deprecated('Use noteMuteServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    NoteMuteServiceBase$messageJson = {
  '.tokuly.notes.v1.GetMuteSettingsRequest': GetMuteSettingsRequest$json,
  '.tokuly.notes.v1.GetMuteSettingsResponse': GetMuteSettingsResponse$json,
  '.tokuly.notes.v1.MutedWord': MutedWord$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.notes.v1.UpdateMutedWordsRequest': UpdateMutedWordsRequest$json,
  '.tokuly.notes.v1.UpdateMutedWordsResponse': UpdateMutedWordsResponse$json,
  '.tokuly.notes.v1.MuteThreadRequest': MuteThreadRequest$json,
  '.tokuly.notes.v1.MuteThreadResponse': MuteThreadResponse$json,
  '.tokuly.notes.v1.UnmuteThreadRequest': UnmuteThreadRequest$json,
  '.tokuly.notes.v1.UnmuteThreadResponse': UnmuteThreadResponse$json,
  '.tokuly.notes.v1.HideRenotesFromRequest': HideRenotesFromRequest$json,
  '.tokuly.notes.v1.HideRenotesFromResponse': HideRenotesFromResponse$json,
  '.tokuly.notes.v1.ShowRenotesFromRequest': ShowRenotesFromRequest$json,
  '.tokuly.notes.v1.ShowRenotesFromResponse': ShowRenotesFromResponse$json,
};

/// Descriptor for `NoteMuteService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List noteMuteServiceDescriptor = $convert.base64Decode(
    'Cg9Ob3RlTXV0ZVNlcnZpY2USZAoPR2V0TXV0ZVNldHRpbmdzEicudG9rdWx5Lm5vdGVzLnYxLk'
    'dldE11dGVTZXR0aW5nc1JlcXVlc3QaKC50b2t1bHkubm90ZXMudjEuR2V0TXV0ZVNldHRpbmdz'
    'UmVzcG9uc2USZwoQVXBkYXRlTXV0ZWRXb3JkcxIoLnRva3VseS5ub3Rlcy52MS5VcGRhdGVNdX'
    'RlZFdvcmRzUmVxdWVzdBopLnRva3VseS5ub3Rlcy52MS5VcGRhdGVNdXRlZFdvcmRzUmVzcG9u'
    'c2USVQoKTXV0ZVRocmVhZBIiLnRva3VseS5ub3Rlcy52MS5NdXRlVGhyZWFkUmVxdWVzdBojLn'
    'Rva3VseS5ub3Rlcy52MS5NdXRlVGhyZWFkUmVzcG9uc2USWwoMVW5tdXRlVGhyZWFkEiQudG9r'
    'dWx5Lm5vdGVzLnYxLlVubXV0ZVRocmVhZFJlcXVlc3QaJS50b2t1bHkubm90ZXMudjEuVW5tdX'
    'RlVGhyZWFkUmVzcG9uc2USZAoPSGlkZVJlbm90ZXNGcm9tEicudG9rdWx5Lm5vdGVzLnYxLkhp'
    'ZGVSZW5vdGVzRnJvbVJlcXVlc3QaKC50b2t1bHkubm90ZXMudjEuSGlkZVJlbm90ZXNGcm9tUm'
    'VzcG9uc2USZAoPU2hvd1Jlbm90ZXNGcm9tEicudG9rdWx5Lm5vdGVzLnYxLlNob3dSZW5vdGVz'
    'RnJvbVJlcXVlc3QaKC50b2t1bHkubm90ZXMudjEuU2hvd1Jlbm90ZXNGcm9tUmVzcG9uc2U=');

const $core.Map<$core.String, $core.dynamic> StoryServiceBase$json = {
  '1': 'StoryService',
  '2': [
    {
      '1': 'CreateStory',
      '2': '.tokuly.notes.v1.CreateStoryRequest',
      '3': '.tokuly.notes.v1.CreateStoryResponse'
    },
    {
      '1': 'DeleteStory',
      '2': '.tokuly.notes.v1.DeleteStoryRequest',
      '3': '.tokuly.notes.v1.DeleteStoryResponse'
    },
    {
      '1': 'GetStory',
      '2': '.tokuly.notes.v1.GetStoryRequest',
      '3': '.tokuly.notes.v1.GetStoryResponse'
    },
    {
      '1': 'GetStoryTray',
      '2': '.tokuly.notes.v1.GetStoryTrayRequest',
      '3': '.tokuly.notes.v1.GetStoryTrayResponse'
    },
    {
      '1': 'ListUserStories',
      '2': '.tokuly.notes.v1.ListUserStoriesRequest',
      '3': '.tokuly.notes.v1.ListUserStoriesResponse'
    },
    {
      '1': 'MarkStoryViewed',
      '2': '.tokuly.notes.v1.MarkStoryViewedRequest',
      '3': '.tokuly.notes.v1.MarkStoryViewedResponse'
    },
    {
      '1': 'ListStoryViewers',
      '2': '.tokuly.notes.v1.ListStoryViewersRequest',
      '3': '.tokuly.notes.v1.ListStoryViewersResponse'
    },
    {
      '1': 'ReactToStory',
      '2': '.tokuly.notes.v1.ReactToStoryRequest',
      '3': '.tokuly.notes.v1.ReactToStoryResponse'
    },
    {
      '1': 'RemoveStoryReaction',
      '2': '.tokuly.notes.v1.RemoveStoryReactionRequest',
      '3': '.tokuly.notes.v1.RemoveStoryReactionResponse'
    },
    {
      '1': 'GetStoryCalendar',
      '2': '.tokuly.notes.v1.GetStoryCalendarRequest',
      '3': '.tokuly.notes.v1.GetStoryCalendarResponse'
    },
    {
      '1': 'ListArchivedStories',
      '2': '.tokuly.notes.v1.ListArchivedStoriesRequest',
      '3': '.tokuly.notes.v1.ListArchivedStoriesResponse'
    },
    {
      '1': 'CreateHighlight',
      '2': '.tokuly.notes.v1.CreateHighlightRequest',
      '3': '.tokuly.notes.v1.CreateHighlightResponse'
    },
    {
      '1': 'UpdateHighlight',
      '2': '.tokuly.notes.v1.UpdateHighlightRequest',
      '3': '.tokuly.notes.v1.UpdateHighlightResponse'
    },
    {
      '1': 'DeleteHighlight',
      '2': '.tokuly.notes.v1.DeleteHighlightRequest',
      '3': '.tokuly.notes.v1.DeleteHighlightResponse'
    },
    {
      '1': 'ReorderHighlights',
      '2': '.tokuly.notes.v1.ReorderHighlightsRequest',
      '3': '.tokuly.notes.v1.ReorderHighlightsResponse'
    },
    {
      '1': 'ListHighlights',
      '2': '.tokuly.notes.v1.ListHighlightsRequest',
      '3': '.tokuly.notes.v1.ListHighlightsResponse'
    },
    {
      '1': 'GetHighlight',
      '2': '.tokuly.notes.v1.GetHighlightRequest',
      '3': '.tokuly.notes.v1.GetHighlightResponse'
    },
  ],
};

@$core.Deprecated('Use storyServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    StoryServiceBase$messageJson = {
  '.tokuly.notes.v1.CreateStoryRequest': CreateStoryRequest$json,
  '.tokuly.notes.v1.StoryItemInput': StoryItemInput$json,
  '.tokuly.notes.v1.CreateStoryResponse': CreateStoryResponse$json,
  '.tokuly.notes.v1.Story': Story$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.notes.v1.StoryItem': StoryItem$json,
  '.tokuly.media.v1.Attachment': $1.Attachment$json,
  '.tokuly.media.v1.VideoInfo': $1.VideoInfo$json,
  '.tokuly.media.v1.Rendition': $1.Rendition$json,
  '.google.protobuf.Timestamp': $2.Timestamp$json,
  '.tokuly.notes.v1.DeleteStoryRequest': DeleteStoryRequest$json,
  '.tokuly.notes.v1.DeleteStoryResponse': DeleteStoryResponse$json,
  '.tokuly.notes.v1.GetStoryRequest': GetStoryRequest$json,
  '.tokuly.notes.v1.GetStoryResponse': GetStoryResponse$json,
  '.tokuly.notes.v1.GetStoryTrayRequest': GetStoryTrayRequest$json,
  '.tokuly.notes.v1.GetStoryTrayResponse': GetStoryTrayResponse$json,
  '.tokuly.notes.v1.StoryReel': StoryReel$json,
  '.tokuly.notes.v1.ListUserStoriesRequest': ListUserStoriesRequest$json,
  '.tokuly.notes.v1.ListUserStoriesResponse': ListUserStoriesResponse$json,
  '.tokuly.notes.v1.MarkStoryViewedRequest': MarkStoryViewedRequest$json,
  '.tokuly.notes.v1.MarkStoryViewedResponse': MarkStoryViewedResponse$json,
  '.tokuly.notes.v1.ListStoryViewersRequest': ListStoryViewersRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.notes.v1.ListStoryViewersResponse': ListStoryViewersResponse$json,
  '.tokuly.notes.v1.StoryViewer': StoryViewer$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.notes.v1.ReactToStoryRequest': ReactToStoryRequest$json,
  '.tokuly.notes.v1.ReactToStoryResponse': ReactToStoryResponse$json,
  '.tokuly.notes.v1.RemoveStoryReactionRequest':
      RemoveStoryReactionRequest$json,
  '.tokuly.notes.v1.RemoveStoryReactionResponse':
      RemoveStoryReactionResponse$json,
  '.tokuly.notes.v1.GetStoryCalendarRequest': GetStoryCalendarRequest$json,
  '.tokuly.notes.v1.GetStoryCalendarResponse': GetStoryCalendarResponse$json,
  '.tokuly.notes.v1.StoryDay': StoryDay$json,
  '.tokuly.notes.v1.ListArchivedStoriesRequest':
      ListArchivedStoriesRequest$json,
  '.tokuly.notes.v1.ListArchivedStoriesResponse':
      ListArchivedStoriesResponse$json,
  '.tokuly.notes.v1.CreateHighlightRequest': CreateHighlightRequest$json,
  '.tokuly.notes.v1.CreateHighlightResponse': CreateHighlightResponse$json,
  '.tokuly.notes.v1.Highlight': Highlight$json,
  '.tokuly.notes.v1.UpdateHighlightRequest': UpdateHighlightRequest$json,
  '.tokuly.notes.v1.UpdateHighlightResponse': UpdateHighlightResponse$json,
  '.tokuly.notes.v1.DeleteHighlightRequest': DeleteHighlightRequest$json,
  '.tokuly.notes.v1.DeleteHighlightResponse': DeleteHighlightResponse$json,
  '.tokuly.notes.v1.ReorderHighlightsRequest': ReorderHighlightsRequest$json,
  '.tokuly.notes.v1.ReorderHighlightsResponse': ReorderHighlightsResponse$json,
  '.tokuly.notes.v1.ListHighlightsRequest': ListHighlightsRequest$json,
  '.tokuly.notes.v1.ListHighlightsResponse': ListHighlightsResponse$json,
  '.tokuly.notes.v1.GetHighlightRequest': GetHighlightRequest$json,
  '.tokuly.notes.v1.GetHighlightResponse': GetHighlightResponse$json,
};

/// Descriptor for `StoryService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List storyServiceDescriptor = $convert.base64Decode(
    'CgxTdG9yeVNlcnZpY2USWAoLQ3JlYXRlU3RvcnkSIy50b2t1bHkubm90ZXMudjEuQ3JlYXRlU3'
    'RvcnlSZXF1ZXN0GiQudG9rdWx5Lm5vdGVzLnYxLkNyZWF0ZVN0b3J5UmVzcG9uc2USWAoLRGVs'
    'ZXRlU3RvcnkSIy50b2t1bHkubm90ZXMudjEuRGVsZXRlU3RvcnlSZXF1ZXN0GiQudG9rdWx5Lm'
    '5vdGVzLnYxLkRlbGV0ZVN0b3J5UmVzcG9uc2USTwoIR2V0U3RvcnkSIC50b2t1bHkubm90ZXMu'
    'djEuR2V0U3RvcnlSZXF1ZXN0GiEudG9rdWx5Lm5vdGVzLnYxLkdldFN0b3J5UmVzcG9uc2USWw'
    'oMR2V0U3RvcnlUcmF5EiQudG9rdWx5Lm5vdGVzLnYxLkdldFN0b3J5VHJheVJlcXVlc3QaJS50'
    'b2t1bHkubm90ZXMudjEuR2V0U3RvcnlUcmF5UmVzcG9uc2USZAoPTGlzdFVzZXJTdG9yaWVzEi'
    'cudG9rdWx5Lm5vdGVzLnYxLkxpc3RVc2VyU3Rvcmllc1JlcXVlc3QaKC50b2t1bHkubm90ZXMu'
    'djEuTGlzdFVzZXJTdG9yaWVzUmVzcG9uc2USZAoPTWFya1N0b3J5Vmlld2VkEicudG9rdWx5Lm'
    '5vdGVzLnYxLk1hcmtTdG9yeVZpZXdlZFJlcXVlc3QaKC50b2t1bHkubm90ZXMudjEuTWFya1N0'
    'b3J5Vmlld2VkUmVzcG9uc2USZwoQTGlzdFN0b3J5Vmlld2VycxIoLnRva3VseS5ub3Rlcy52MS'
    '5MaXN0U3RvcnlWaWV3ZXJzUmVxdWVzdBopLnRva3VseS5ub3Rlcy52MS5MaXN0U3RvcnlWaWV3'
    'ZXJzUmVzcG9uc2USWwoMUmVhY3RUb1N0b3J5EiQudG9rdWx5Lm5vdGVzLnYxLlJlYWN0VG9TdG'
    '9yeVJlcXVlc3QaJS50b2t1bHkubm90ZXMudjEuUmVhY3RUb1N0b3J5UmVzcG9uc2UScAoTUmVt'
    'b3ZlU3RvcnlSZWFjdGlvbhIrLnRva3VseS5ub3Rlcy52MS5SZW1vdmVTdG9yeVJlYWN0aW9uUm'
    'VxdWVzdBosLnRva3VseS5ub3Rlcy52MS5SZW1vdmVTdG9yeVJlYWN0aW9uUmVzcG9uc2USZwoQ'
    'R2V0U3RvcnlDYWxlbmRhchIoLnRva3VseS5ub3Rlcy52MS5HZXRTdG9yeUNhbGVuZGFyUmVxdW'
    'VzdBopLnRva3VseS5ub3Rlcy52MS5HZXRTdG9yeUNhbGVuZGFyUmVzcG9uc2UScAoTTGlzdEFy'
    'Y2hpdmVkU3RvcmllcxIrLnRva3VseS5ub3Rlcy52MS5MaXN0QXJjaGl2ZWRTdG9yaWVzUmVxdW'
    'VzdBosLnRva3VseS5ub3Rlcy52MS5MaXN0QXJjaGl2ZWRTdG9yaWVzUmVzcG9uc2USZAoPQ3Jl'
    'YXRlSGlnaGxpZ2h0EicudG9rdWx5Lm5vdGVzLnYxLkNyZWF0ZUhpZ2hsaWdodFJlcXVlc3QaKC'
    '50b2t1bHkubm90ZXMudjEuQ3JlYXRlSGlnaGxpZ2h0UmVzcG9uc2USZAoPVXBkYXRlSGlnaGxp'
    'Z2h0EicudG9rdWx5Lm5vdGVzLnYxLlVwZGF0ZUhpZ2hsaWdodFJlcXVlc3QaKC50b2t1bHkubm'
    '90ZXMudjEuVXBkYXRlSGlnaGxpZ2h0UmVzcG9uc2USZAoPRGVsZXRlSGlnaGxpZ2h0EicudG9r'
    'dWx5Lm5vdGVzLnYxLkRlbGV0ZUhpZ2hsaWdodFJlcXVlc3QaKC50b2t1bHkubm90ZXMudjEuRG'
    'VsZXRlSGlnaGxpZ2h0UmVzcG9uc2USagoRUmVvcmRlckhpZ2hsaWdodHMSKS50b2t1bHkubm90'
    'ZXMudjEuUmVvcmRlckhpZ2hsaWdodHNSZXF1ZXN0GioudG9rdWx5Lm5vdGVzLnYxLlJlb3JkZX'
    'JIaWdobGlnaHRzUmVzcG9uc2USYQoOTGlzdEhpZ2hsaWdodHMSJi50b2t1bHkubm90ZXMudjEu'
    'TGlzdEhpZ2hsaWdodHNSZXF1ZXN0GicudG9rdWx5Lm5vdGVzLnYxLkxpc3RIaWdobGlnaHRzUm'
    'VzcG9uc2USWwoMR2V0SGlnaGxpZ2h0EiQudG9rdWx5Lm5vdGVzLnYxLkdldEhpZ2hsaWdodFJl'
    'cXVlc3QaJS50b2t1bHkubm90ZXMudjEuR2V0SGlnaGxpZ2h0UmVzcG9uc2U=');
