// This is a generated file - do not edit.
//
// Generated from tokuly/chat/v1/chat.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

class ConversationKind extends $pb.ProtobufEnum {
  static const ConversationKind CONVERSATION_KIND_UNSPECIFIED =
      ConversationKind._(
          0, _omitEnumNames ? '' : 'CONVERSATION_KIND_UNSPECIFIED');

  /// Exactly two people; unique per pair.
  static const ConversationKind CONVERSATION_KIND_DIRECT =
      ConversationKind._(1, _omitEnumNames ? '' : 'CONVERSATION_KIND_DIRECT');
  static const ConversationKind CONVERSATION_KIND_GROUP =
      ConversationKind._(2, _omitEnumNames ? '' : 'CONVERSATION_KIND_GROUP');

  static const $core.List<ConversationKind> values = <ConversationKind>[
    CONVERSATION_KIND_UNSPECIFIED,
    CONVERSATION_KIND_DIRECT,
    CONVERSATION_KIND_GROUP,
  ];

  static final $core.List<ConversationKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static ConversationKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ConversationKind._(super.value, super.name);
}

class MemberRole extends $pb.ProtobufEnum {
  static const MemberRole MEMBER_ROLE_UNSPECIFIED =
      MemberRole._(0, _omitEnumNames ? '' : 'MEMBER_ROLE_UNSPECIFIED');
  static const MemberRole MEMBER_ROLE_MEMBER =
      MemberRole._(1, _omitEnumNames ? '' : 'MEMBER_ROLE_MEMBER');

  /// May rename the group, change its icon, remove plain members and delete
  /// their messages.
  static const MemberRole MEMBER_ROLE_ADMIN =
      MemberRole._(2, _omitEnumNames ? '' : 'MEMBER_ROLE_ADMIN');

  /// Everything an admin may do, plus removing admins, changing roles and
  /// handing the group over. Exactly one per group.
  static const MemberRole MEMBER_ROLE_OWNER =
      MemberRole._(3, _omitEnumNames ? '' : 'MEMBER_ROLE_OWNER');

  static const $core.List<MemberRole> values = <MemberRole>[
    MEMBER_ROLE_UNSPECIFIED,
    MEMBER_ROLE_MEMBER,
    MEMBER_ROLE_ADMIN,
    MEMBER_ROLE_OWNER,
  ];

  static final $core.List<MemberRole?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static MemberRole? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MemberRole._(super.value, super.name);
}

/// Where a conversation stands for one member.
class RequestState extends $pb.ProtobufEnum {
  static const RequestState REQUEST_STATE_UNSPECIFIED =
      RequestState._(0, _omitEnumNames ? '' : 'REQUEST_STATE_UNSPECIFIED');

  /// A normal conversation in the member's inbox.
  static const RequestState REQUEST_STATE_ACCEPTED =
      RequestState._(1, _omitEnumNames ? '' : 'REQUEST_STATE_ACCEPTED');

  /// A message request from someone who is not a friend, waiting for the
  /// member's answer. It does not notify like a normal message and is listed
  /// under CONVERSATION_FILTER_REQUESTS.
  static const RequestState REQUEST_STATE_PENDING =
      RequestState._(2, _omitEnumNames ? '' : 'REQUEST_STATE_PENDING');

  /// The member declined the request. Only the member sees this state.
  static const RequestState REQUEST_STATE_DECLINED =
      RequestState._(3, _omitEnumNames ? '' : 'REQUEST_STATE_DECLINED');

  static const $core.List<RequestState> values = <RequestState>[
    REQUEST_STATE_UNSPECIFIED,
    REQUEST_STATE_ACCEPTED,
    REQUEST_STATE_PENDING,
    REQUEST_STATE_DECLINED,
  ];

  static final $core.List<RequestState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static RequestState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RequestState._(super.value, super.name);
}

class ConversationFilter extends $pb.ProtobufEnum {
  /// Same as INBOX.
  static const ConversationFilter CONVERSATION_FILTER_UNSPECIFIED =
      ConversationFilter._(
          0, _omitEnumNames ? '' : 'CONVERSATION_FILTER_UNSPECIFIED');

  /// Accepted conversations that are neither archived nor hidden.
  static const ConversationFilter CONVERSATION_FILTER_INBOX =
      ConversationFilter._(
          1, _omitEnumNames ? '' : 'CONVERSATION_FILTER_INBOX');

  /// Message requests waiting for the caller's answer.
  static const ConversationFilter CONVERSATION_FILTER_REQUESTS =
      ConversationFilter._(
          2, _omitEnumNames ? '' : 'CONVERSATION_FILTER_REQUESTS');
  static const ConversationFilter CONVERSATION_FILTER_ARCHIVED =
      ConversationFilter._(
          3, _omitEnumNames ? '' : 'CONVERSATION_FILTER_ARCHIVED');

  static const $core.List<ConversationFilter> values = <ConversationFilter>[
    CONVERSATION_FILTER_UNSPECIFIED,
    CONVERSATION_FILTER_INBOX,
    CONVERSATION_FILTER_REQUESTS,
    CONVERSATION_FILTER_ARCHIVED,
  ];

  static final $core.List<ConversationFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ConversationFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ConversationFilter._(super.value, super.name);
}

class MessageKind extends $pb.ProtobufEnum {
  static const MessageKind MESSAGE_KIND_UNSPECIFIED =
      MessageKind._(0, _omitEnumNames ? '' : 'MESSAGE_KIND_UNSPECIFIED');

  /// `text`, possibly with mentions and a link preview.
  static const MessageKind MESSAGE_KIND_TEXT =
      MessageKind._(1, _omitEnumNames ? '' : 'MESSAGE_KIND_TEXT');

  /// `stamp`.
  static const MessageKind MESSAGE_KIND_STAMP =
      MessageKind._(2, _omitEnumNames ? '' : 'MESSAGE_KIND_STAMP');

  /// `attachments` (images, videos, voice messages, files), optional caption in `text`.
  static const MessageKind MESSAGE_KIND_MEDIA =
      MessageKind._(3, _omitEnumNames ? '' : 'MESSAGE_KIND_MEDIA');

  /// `location`.
  static const MessageKind MESSAGE_KIND_LOCATION =
      MessageKind._(4, _omitEnumNames ? '' : 'MESSAGE_KIND_LOCATION');

  /// A wave ("👋"): the first hello between two people.
  static const MessageKind MESSAGE_KIND_HELLO =
      MessageKind._(5, _omitEnumNames ? '' : 'MESSAGE_KIND_HELLO');

  /// `system`: something that happened to the conversation. Has no sender.
  static const MessageKind MESSAGE_KIND_SYSTEM =
      MessageKind._(6, _omitEnumNames ? '' : 'MESSAGE_KIND_SYSTEM');

  /// `call`: one entry per call, updated as the call progresses.
  static const MessageKind MESSAGE_KIND_CALL =
      MessageKind._(7, _omitEnumNames ? '' : 'MESSAGE_KIND_CALL');

  /// `pov_request`: someone asked for a live photo/video.
  static const MessageKind MESSAGE_KIND_POV_REQUEST =
      MessageKind._(8, _omitEnumNames ? '' : 'MESSAGE_KIND_POV_REQUEST');

  static const $core.List<MessageKind> values = <MessageKind>[
    MESSAGE_KIND_UNSPECIFIED,
    MESSAGE_KIND_TEXT,
    MESSAGE_KIND_STAMP,
    MESSAGE_KIND_MEDIA,
    MESSAGE_KIND_LOCATION,
    MESSAGE_KIND_HELLO,
    MESSAGE_KIND_SYSTEM,
    MESSAGE_KIND_CALL,
    MESSAGE_KIND_POV_REQUEST,
  ];

  static final $core.List<MessageKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 8);
  static MessageKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MessageKind._(super.value, super.name);
}

class SystemEventType extends $pb.ProtobufEnum {
  static const SystemEventType SYSTEM_EVENT_TYPE_UNSPECIFIED =
      SystemEventType._(
          0, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_UNSPECIFIED');

  /// `actor` created the group with `targets`; `text` is the name.
  static const SystemEventType SYSTEM_EVENT_TYPE_GROUP_CREATED =
      SystemEventType._(
          1, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_GROUP_CREATED');

  /// `actor` added `targets`.
  static const SystemEventType SYSTEM_EVENT_TYPE_MEMBERS_ADDED =
      SystemEventType._(
          2, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_MEMBERS_ADDED');

  /// `actor` left.
  static const SystemEventType SYSTEM_EVENT_TYPE_MEMBER_LEFT =
      SystemEventType._(
          3, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_MEMBER_LEFT');

  /// `actor` removed `targets`.
  static const SystemEventType SYSTEM_EVENT_TYPE_MEMBER_REMOVED =
      SystemEventType._(
          4, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_MEMBER_REMOVED');

  /// `actor` renamed the group to `text`.
  static const SystemEventType SYSTEM_EVENT_TYPE_GROUP_RENAMED =
      SystemEventType._(
          5, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_GROUP_RENAMED');

  /// `actor` changed (or removed) the group icon.
  static const SystemEventType SYSTEM_EVENT_TYPE_ICON_CHANGED =
      SystemEventType._(
          6, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_ICON_CHANGED');

  /// `targets[0]` is the new owner (handed over by `actor`, or inherited when
  /// the owner left: then `actor` is unset).
  static const SystemEventType SYSTEM_EVENT_TYPE_OWNER_CHANGED =
      SystemEventType._(
          7, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_OWNER_CHANGED');

  /// `actor` made `targets` admins.
  static const SystemEventType SYSTEM_EVENT_TYPE_ADMIN_ADDED =
      SystemEventType._(
          8, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_ADMIN_ADDED');

  /// `actor` made `targets` plain members again.
  static const SystemEventType SYSTEM_EVENT_TYPE_ADMIN_REMOVED =
      SystemEventType._(
          9, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_ADMIN_REMOVED');

  /// `actor` pinned the message `message_id`.
  static const SystemEventType SYSTEM_EVENT_TYPE_MESSAGE_PINNED =
      SystemEventType._(
          10, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_MESSAGE_PINNED');

  /// A notice from the server, worded in `notice` (no actor, no targets):
  /// another domain telling the members something about the conversation,
  /// such as a bot that has a new owner. Shown like the other system
  /// messages; not counted as unread, not notified, not reportable.
  static const SystemEventType SYSTEM_EVENT_TYPE_NOTICE =
      SystemEventType._(11, _omitEnumNames ? '' : 'SYSTEM_EVENT_TYPE_NOTICE');

  static const $core.List<SystemEventType> values = <SystemEventType>[
    SYSTEM_EVENT_TYPE_UNSPECIFIED,
    SYSTEM_EVENT_TYPE_GROUP_CREATED,
    SYSTEM_EVENT_TYPE_MEMBERS_ADDED,
    SYSTEM_EVENT_TYPE_MEMBER_LEFT,
    SYSTEM_EVENT_TYPE_MEMBER_REMOVED,
    SYSTEM_EVENT_TYPE_GROUP_RENAMED,
    SYSTEM_EVENT_TYPE_ICON_CHANGED,
    SYSTEM_EVENT_TYPE_OWNER_CHANGED,
    SYSTEM_EVENT_TYPE_ADMIN_ADDED,
    SYSTEM_EVENT_TYPE_ADMIN_REMOVED,
    SYSTEM_EVENT_TYPE_MESSAGE_PINNED,
    SYSTEM_EVENT_TYPE_NOTICE,
  ];

  static final $core.List<SystemEventType?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 11);
  static SystemEventType? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SystemEventType._(super.value, super.name);
}

class SharedMediaFilter extends $pb.ProtobufEnum {
  /// Everything.
  static const SharedMediaFilter SHARED_MEDIA_FILTER_UNSPECIFIED =
      SharedMediaFilter._(
          0, _omitEnumNames ? '' : 'SHARED_MEDIA_FILTER_UNSPECIFIED');

  /// Images, animations and videos.
  static const SharedMediaFilter SHARED_MEDIA_FILTER_VISUAL =
      SharedMediaFilter._(
          1, _omitEnumNames ? '' : 'SHARED_MEDIA_FILTER_VISUAL');

  /// Voice messages.
  static const SharedMediaFilter SHARED_MEDIA_FILTER_AUDIO =
      SharedMediaFilter._(2, _omitEnumNames ? '' : 'SHARED_MEDIA_FILTER_AUDIO');
  static const SharedMediaFilter SHARED_MEDIA_FILTER_FILES =
      SharedMediaFilter._(3, _omitEnumNames ? '' : 'SHARED_MEDIA_FILTER_FILES');

  static const $core.List<SharedMediaFilter> values = <SharedMediaFilter>[
    SHARED_MEDIA_FILTER_UNSPECIFIED,
    SHARED_MEDIA_FILTER_VISUAL,
    SHARED_MEDIA_FILTER_AUDIO,
    SHARED_MEDIA_FILTER_FILES,
  ];

  static final $core.List<SharedMediaFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static SharedMediaFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SharedMediaFilter._(super.value, super.name);
}

class PovState extends $pb.ProtobufEnum {
  static const PovState POV_STATE_UNSPECIFIED =
      PovState._(0, _omitEnumNames ? '' : 'POV_STATE_UNSPECIFIED');

  /// Waiting for an answer.
  static const PovState POV_STATE_OPEN =
      PovState._(1, _omitEnumNames ? '' : 'POV_STATE_OPEN');
  static const PovState POV_STATE_ANSWERED =
      PovState._(2, _omitEnumNames ? '' : 'POV_STATE_ANSWERED');
  static const PovState POV_STATE_DECLINED =
      PovState._(3, _omitEnumNames ? '' : 'POV_STATE_DECLINED');

  /// Withdrawn by the requester.
  static const PovState POV_STATE_CANCELLED =
      PovState._(4, _omitEnumNames ? '' : 'POV_STATE_CANCELLED');

  /// Nobody answered in time.
  static const PovState POV_STATE_EXPIRED =
      PovState._(5, _omitEnumNames ? '' : 'POV_STATE_EXPIRED');

  static const $core.List<PovState> values = <PovState>[
    POV_STATE_UNSPECIFIED,
    POV_STATE_OPEN,
    POV_STATE_ANSWERED,
    POV_STATE_DECLINED,
    POV_STATE_CANCELLED,
    POV_STATE_EXPIRED,
  ];

  static final $core.List<PovState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static PovState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PovState._(super.value, super.name);
}

class CallState extends $pb.ProtobufEnum {
  static const CallState CALL_STATE_UNSPECIFIED =
      CallState._(0, _omitEnumNames ? '' : 'CALL_STATE_UNSPECIFIED');

  /// Ringing; nobody but the caller is connected.
  static const CallState CALL_STATE_RINGING =
      CallState._(1, _omitEnumNames ? '' : 'CALL_STATE_RINGING');

  /// At least one callee joined.
  static const CallState CALL_STATE_ACTIVE =
      CallState._(2, _omitEnumNames ? '' : 'CALL_STATE_ACTIVE');
  static const CallState CALL_STATE_ENDED =
      CallState._(3, _omitEnumNames ? '' : 'CALL_STATE_ENDED');

  static const $core.List<CallState> values = <CallState>[
    CALL_STATE_UNSPECIFIED,
    CALL_STATE_RINGING,
    CALL_STATE_ACTIVE,
    CALL_STATE_ENDED,
  ];

  static final $core.List<CallState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static CallState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CallState._(super.value, super.name);
}

class CallEndReason extends $pb.ProtobufEnum {
  static const CallEndReason CALL_END_REASON_UNSPECIFIED =
      CallEndReason._(0, _omitEnumNames ? '' : 'CALL_END_REASON_UNSPECIFIED');

  /// People talked and hung up.
  static const CallEndReason CALL_END_REASON_COMPLETED =
      CallEndReason._(1, _omitEnumNames ? '' : 'CALL_END_REASON_COMPLETED');

  /// Nobody answered in time (direct), or nobody had answered when the
  /// caller gave up after the ringing time (group).
  static const CallEndReason CALL_END_REASON_MISSED =
      CallEndReason._(2, _omitEnumNames ? '' : 'CALL_END_REASON_MISSED');

  /// The callee (or every callee) declined.
  static const CallEndReason CALL_END_REASON_DECLINED =
      CallEndReason._(3, _omitEnumNames ? '' : 'CALL_END_REASON_DECLINED');

  /// The caller hung up before anyone answered.
  static const CallEndReason CALL_END_REASON_CANCELLED =
      CallEndReason._(4, _omitEnumNames ? '' : 'CALL_END_REASON_CANCELLED');

  /// The call could not be kept up (e.g. the conversation became read-only).
  static const CallEndReason CALL_END_REASON_FAILED =
      CallEndReason._(5, _omitEnumNames ? '' : 'CALL_END_REASON_FAILED');

  static const $core.List<CallEndReason> values = <CallEndReason>[
    CALL_END_REASON_UNSPECIFIED,
    CALL_END_REASON_COMPLETED,
    CALL_END_REASON_MISSED,
    CALL_END_REASON_DECLINED,
    CALL_END_REASON_CANCELLED,
    CALL_END_REASON_FAILED,
  ];

  static final $core.List<CallEndReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static CallEndReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CallEndReason._(super.value, super.name);
}

class CallParticipantState extends $pb.ProtobufEnum {
  static const CallParticipantState CALL_PARTICIPANT_STATE_UNSPECIFIED =
      CallParticipantState._(
          0, _omitEnumNames ? '' : 'CALL_PARTICIPANT_STATE_UNSPECIFIED');

  /// Being rung.
  static const CallParticipantState CALL_PARTICIPANT_STATE_RINGING =
      CallParticipantState._(
          1, _omitEnumNames ? '' : 'CALL_PARTICIPANT_STATE_RINGING');
  static const CallParticipantState CALL_PARTICIPANT_STATE_JOINED =
      CallParticipantState._(
          2, _omitEnumNames ? '' : 'CALL_PARTICIPANT_STATE_JOINED');
  static const CallParticipantState CALL_PARTICIPANT_STATE_DECLINED =
      CallParticipantState._(
          3, _omitEnumNames ? '' : 'CALL_PARTICIPANT_STATE_DECLINED');

  /// Was in the call and hung up.
  static const CallParticipantState CALL_PARTICIPANT_STATE_LEFT =
      CallParticipantState._(
          4, _omitEnumNames ? '' : 'CALL_PARTICIPANT_STATE_LEFT');

  /// Did not answer.
  static const CallParticipantState CALL_PARTICIPANT_STATE_MISSED =
      CallParticipantState._(
          5, _omitEnumNames ? '' : 'CALL_PARTICIPANT_STATE_MISSED');

  static const $core.List<CallParticipantState> values = <CallParticipantState>[
    CALL_PARTICIPANT_STATE_UNSPECIFIED,
    CALL_PARTICIPANT_STATE_RINGING,
    CALL_PARTICIPANT_STATE_JOINED,
    CALL_PARTICIPANT_STATE_DECLINED,
    CALL_PARTICIPANT_STATE_LEFT,
    CALL_PARTICIPANT_STATE_MISSED,
  ];

  static final $core.List<CallParticipantState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static CallParticipantState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CallParticipantState._(super.value, super.name);
}

/// What Tokuly Bot may look at for the person it answers, with their leave.
class BotTool extends $pb.ProtobufEnum {
  static const BotTool BOT_TOOL_UNSPECIFIED =
      BotTool._(0, _omitEnumNames ? '' : 'BOT_TOOL_UNSPECIFIED');

  /// Their plans from yesterday on: title, time, place, their answer (not
  /// the other people in them, nor descriptions and comments).
  static const BotTool BOT_TOOL_PLANS =
      BotTool._(1, _omitEnumNames ? '' : 'BOT_TOOL_PLANS');

  static const $core.List<BotTool> values = <BotTool>[
    BOT_TOOL_UNSPECIFIED,
    BOT_TOOL_PLANS,
  ];

  static final $core.List<BotTool?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 1);
  static BotTool? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const BotTool._(super.value, super.name);
}

/// The AI services the assistant can send text to.
class AiProvider extends $pb.ProtobufEnum {
  static const AiProvider AI_PROVIDER_UNSPECIFIED =
      AiProvider._(0, _omitEnumNames ? '' : 'AI_PROVIDER_UNSPECIFIED');

  /// Anthropic's Messages API (Claude).
  static const AiProvider AI_PROVIDER_ANTHROPIC =
      AiProvider._(1, _omitEnumNames ? '' : 'AI_PROVIDER_ANTHROPIC');

  /// OpenAI's Chat Completions API.
  static const AiProvider AI_PROVIDER_OPENAI =
      AiProvider._(2, _omitEnumNames ? '' : 'AI_PROVIDER_OPENAI');

  /// A server speaking OpenAI's protocol that the operator chose, e.g.
  /// LM Studio with a local model.
  static const AiProvider AI_PROVIDER_OPENAI_COMPATIBLE =
      AiProvider._(3, _omitEnumNames ? '' : 'AI_PROVIDER_OPENAI_COMPATIBLE');

  static const $core.List<AiProvider> values = <AiProvider>[
    AI_PROVIDER_UNSPECIFIED,
    AI_PROVIDER_ANTHROPIC,
    AI_PROVIDER_OPENAI,
    AI_PROVIDER_OPENAI_COMPATIBLE,
  ];

  static final $core.List<AiProvider?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static AiProvider? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AiProvider._(super.value, super.name);
}

/// What to do with a provider's API key.
class ApiKeyChange extends $pb.ProtobufEnum {
  /// Keep the key as it is.
  static const ApiKeyChange API_KEY_CHANGE_UNSPECIFIED =
      ApiKeyChange._(0, _omitEnumNames ? '' : 'API_KEY_CHANGE_UNSPECIFIED');

  /// Replace it with `api_key`.
  static const ApiKeyChange API_KEY_CHANGE_SET =
      ApiKeyChange._(1, _omitEnumNames ? '' : 'API_KEY_CHANGE_SET');

  /// Remove it.
  static const ApiKeyChange API_KEY_CHANGE_CLEAR =
      ApiKeyChange._(2, _omitEnumNames ? '' : 'API_KEY_CHANGE_CLEAR');

  static const $core.List<ApiKeyChange> values = <ApiKeyChange>[
    API_KEY_CHANGE_UNSPECIFIED,
    API_KEY_CHANGE_SET,
    API_KEY_CHANGE_CLEAR,
  ];

  static final $core.List<ApiKeyChange?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static ApiKeyChange? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ApiKeyChange._(super.value, super.name);
}

class RewriteTone extends $pb.ProtobufEnum {
  static const RewriteTone REWRITE_TONE_UNSPECIFIED =
      RewriteTone._(0, _omitEnumNames ? '' : 'REWRITE_TONE_UNSPECIFIED');

  /// Relaxed, between friends (タメ口).
  static const RewriteTone REWRITE_TONE_CASUAL =
      RewriteTone._(1, _omitEnumNames ? '' : 'REWRITE_TONE_CASUAL');

  /// Polite (敬語).
  static const RewriteTone REWRITE_TONE_POLITE =
      RewriteTone._(2, _omitEnumNames ? '' : 'REWRITE_TONE_POLITE');

  /// Sweet and playful (かわいく).
  static const RewriteTone REWRITE_TONE_CUTE =
      RewriteTone._(3, _omitEnumNames ? '' : 'REWRITE_TONE_CUTE');

  /// With a joke (おもしろく).
  static const RewriteTone REWRITE_TONE_FUNNY =
      RewriteTone._(4, _omitEnumNames ? '' : 'REWRITE_TONE_FUNNY');

  /// Dry and brief (クールに).
  static const RewriteTone REWRITE_TONE_COOL =
      RewriteTone._(5, _omitEnumNames ? '' : 'REWRITE_TONE_COOL');

  /// High energy (テンション高め).
  static const RewriteTone REWRITE_TONE_EXCITED =
      RewriteTone._(6, _omitEnumNames ? '' : 'REWRITE_TONE_EXCITED');

  /// The same thing in fewer words (短く).
  static const RewriteTone REWRITE_TONE_SHORTER =
      RewriteTone._(7, _omitEnumNames ? '' : 'REWRITE_TONE_SHORTER');

  /// Kansai dialect (関西弁).
  static const RewriteTone REWRITE_TONE_KANSAI =
      RewriteTone._(8, _omitEnumNames ? '' : 'REWRITE_TONE_KANSAI');

  static const $core.List<RewriteTone> values = <RewriteTone>[
    REWRITE_TONE_UNSPECIFIED,
    REWRITE_TONE_CASUAL,
    REWRITE_TONE_POLITE,
    REWRITE_TONE_CUTE,
    REWRITE_TONE_FUNNY,
    REWRITE_TONE_COOL,
    REWRITE_TONE_EXCITED,
    REWRITE_TONE_SHORTER,
    REWRITE_TONE_KANSAI,
  ];

  static final $core.List<RewriteTone?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 8);
  static RewriteTone? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RewriteTone._(super.value, super.name);
}

class MessageUpdateReason extends $pb.ProtobufEnum {
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_UNSPECIFIED =
      MessageUpdateReason._(
          0, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_UNSPECIFIED');
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_EDITED =
      MessageUpdateReason._(
          1, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_EDITED');

  /// Deleted for everyone: `message` is the tombstone.
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_DELETED =
      MessageUpdateReason._(
          2, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_DELETED');

  /// The link preview arrived.
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_LINK_PREVIEW =
      MessageUpdateReason._(
          3, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_LINK_PREVIEW');

  /// An attachment finished (or failed) processing, or was removed.
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_ATTACHMENT =
      MessageUpdateReason._(
          4, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_ATTACHMENT');
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_PINNED =
      MessageUpdateReason._(
          5, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_PINNED');
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_UNPINNED =
      MessageUpdateReason._(
          6, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_UNPINNED');

  /// The call behind a CALL message changed state.
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_CALL =
      MessageUpdateReason._(
          7, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_CALL');

  /// A POV request was answered, declined, cancelled, saved or expired.
  static const MessageUpdateReason MESSAGE_UPDATE_REASON_POV =
      MessageUpdateReason._(
          8, _omitEnumNames ? '' : 'MESSAGE_UPDATE_REASON_POV');

  static const $core.List<MessageUpdateReason> values = <MessageUpdateReason>[
    MESSAGE_UPDATE_REASON_UNSPECIFIED,
    MESSAGE_UPDATE_REASON_EDITED,
    MESSAGE_UPDATE_REASON_DELETED,
    MESSAGE_UPDATE_REASON_LINK_PREVIEW,
    MESSAGE_UPDATE_REASON_ATTACHMENT,
    MESSAGE_UPDATE_REASON_PINNED,
    MESSAGE_UPDATE_REASON_UNPINNED,
    MESSAGE_UPDATE_REASON_CALL,
    MESSAGE_UPDATE_REASON_POV,
  ];

  static final $core.List<MessageUpdateReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 8);
  static MessageUpdateReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MessageUpdateReason._(super.value, super.name);
}

class ConversationRemovalReason extends $pb.ProtobufEnum {
  static const ConversationRemovalReason
      CONVERSATION_REMOVAL_REASON_UNSPECIFIED = ConversationRemovalReason._(
          0, _omitEnumNames ? '' : 'CONVERSATION_REMOVAL_REASON_UNSPECIFIED');

  /// The recipient left the group.
  static const ConversationRemovalReason CONVERSATION_REMOVAL_REASON_LEFT =
      ConversationRemovalReason._(
          1, _omitEnumNames ? '' : 'CONVERSATION_REMOVAL_REASON_LEFT');

  /// The recipient was removed from the group.
  static const ConversationRemovalReason CONVERSATION_REMOVAL_REASON_REMOVED =
      ConversationRemovalReason._(
          2, _omitEnumNames ? '' : 'CONVERSATION_REMOVAL_REASON_REMOVED');

  /// The recipient hid the conversation (on another device).
  static const ConversationRemovalReason CONVERSATION_REMOVAL_REASON_HIDDEN =
      ConversationRemovalReason._(
          3, _omitEnumNames ? '' : 'CONVERSATION_REMOVAL_REASON_HIDDEN');

  /// The recipient declined the message request.
  static const ConversationRemovalReason CONVERSATION_REMOVAL_REASON_DECLINED =
      ConversationRemovalReason._(
          4, _omitEnumNames ? '' : 'CONVERSATION_REMOVAL_REASON_DECLINED');

  static const $core.List<ConversationRemovalReason> values =
      <ConversationRemovalReason>[
    CONVERSATION_REMOVAL_REASON_UNSPECIFIED,
    CONVERSATION_REMOVAL_REASON_LEFT,
    CONVERSATION_REMOVAL_REASON_REMOVED,
    CONVERSATION_REMOVAL_REASON_HIDDEN,
    CONVERSATION_REMOVAL_REASON_DECLINED,
  ];

  static final $core.List<ConversationRemovalReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ConversationRemovalReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ConversationRemovalReason._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
