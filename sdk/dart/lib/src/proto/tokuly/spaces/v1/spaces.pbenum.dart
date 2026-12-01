// This is a generated file - do not edit.
//
// Generated from tokuly/spaces/v1/spaces.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Who may enter a room.
class SpaceAudience extends $pb.ProtobufEnum {
  static const SpaceAudience SPACE_AUDIENCE_UNSPECIFIED =
      SpaceAudience._(0, _omitEnumNames ? '' : 'SPACE_AUDIENCE_UNSPECIFIED');

  /// Anyone signed in. Listed in discovery and search.
  static const SpaceAudience SPACE_AUDIENCE_PUBLIC =
      SpaceAudience._(1, _omitEnumNames ? '' : 'SPACE_AUDIENCE_PUBLIC');

  /// Friends of the host, and people invited by a moderator. The default.
  static const SpaceAudience SPACE_AUDIENCE_FRIENDS =
      SpaceAudience._(2, _omitEnumNames ? '' : 'SPACE_AUDIENCE_FRIENDS');

  /// Only people invited by a moderator.
  static const SpaceAudience SPACE_AUDIENCE_INVITED =
      SpaceAudience._(3, _omitEnumNames ? '' : 'SPACE_AUDIENCE_INVITED');

  static const $core.List<SpaceAudience> values = <SpaceAudience>[
    SPACE_AUDIENCE_UNSPECIFIED,
    SPACE_AUDIENCE_PUBLIC,
    SPACE_AUDIENCE_FRIENDS,
    SPACE_AUDIENCE_INVITED,
  ];

  static final $core.List<SpaceAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static SpaceAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SpaceAudience._(super.value, super.name);
}

class SpaceState extends $pb.ProtobufEnum {
  static const SpaceState SPACE_STATE_UNSPECIFIED =
      SpaceState._(0, _omitEnumNames ? '' : 'SPACE_STATE_UNSPECIFIED');

  /// Announced for `scheduled_at`; nobody can enter yet.
  static const SpaceState SPACE_STATE_SCHEDULED =
      SpaceState._(1, _omitEnumNames ? '' : 'SPACE_STATE_SCHEDULED');
  static const SpaceState SPACE_STATE_LIVE =
      SpaceState._(2, _omitEnumNames ? '' : 'SPACE_STATE_LIVE');
  static const SpaceState SPACE_STATE_ENDED =
      SpaceState._(3, _omitEnumNames ? '' : 'SPACE_STATE_ENDED');

  /// An upcoming room that was called off or never started.
  static const SpaceState SPACE_STATE_CANCELLED =
      SpaceState._(4, _omitEnumNames ? '' : 'SPACE_STATE_CANCELLED');

  static const $core.List<SpaceState> values = <SpaceState>[
    SPACE_STATE_UNSPECIFIED,
    SPACE_STATE_SCHEDULED,
    SPACE_STATE_LIVE,
    SPACE_STATE_ENDED,
    SPACE_STATE_CANCELLED,
  ];

  static final $core.List<SpaceState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static SpaceState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SpaceState._(super.value, super.name);
}

/// Why a room ended or was cancelled.
class SpaceEndReason extends $pb.ProtobufEnum {
  static const SpaceEndReason SPACE_END_REASON_UNSPECIFIED =
      SpaceEndReason._(0, _omitEnumNames ? '' : 'SPACE_END_REASON_UNSPECIFIED');

  /// The host ended (or cancelled) it.
  static const SpaceEndReason SPACE_END_REASON_HOST_ENDED =
      SpaceEndReason._(1, _omitEnumNames ? '' : 'SPACE_END_REASON_HOST_ENDED');

  /// The host stayed away and no co-host was there to take over.
  static const SpaceEndReason SPACE_END_REASON_HOST_LEFT =
      SpaceEndReason._(2, _omitEnumNames ? '' : 'SPACE_END_REASON_HOST_LEFT');

  /// Nobody was inside any more.
  static const SpaceEndReason SPACE_END_REASON_EMPTY =
      SpaceEndReason._(3, _omitEnumNames ? '' : 'SPACE_END_REASON_EMPTY');

  /// Taken down by moderation.
  static const SpaceEndReason SPACE_END_REASON_MODERATION =
      SpaceEndReason._(4, _omitEnumNames ? '' : 'SPACE_END_REASON_MODERATION');

  /// The host's account was closed. Only the host is told so; everyone
  /// else sees HOST_LEFT.
  static const SpaceEndReason SPACE_END_REASON_ACCOUNT_CLOSED =
      SpaceEndReason._(
          5, _omitEnumNames ? '' : 'SPACE_END_REASON_ACCOUNT_CLOSED');

  /// An upcoming room nobody started within a day of its time.
  static const SpaceEndReason SPACE_END_REASON_NEVER_STARTED = SpaceEndReason._(
      6, _omitEnumNames ? '' : 'SPACE_END_REASON_NEVER_STARTED');

  static const $core.List<SpaceEndReason> values = <SpaceEndReason>[
    SPACE_END_REASON_UNSPECIFIED,
    SPACE_END_REASON_HOST_ENDED,
    SPACE_END_REASON_HOST_LEFT,
    SPACE_END_REASON_EMPTY,
    SPACE_END_REASON_MODERATION,
    SPACE_END_REASON_ACCOUNT_CLOSED,
    SPACE_END_REASON_NEVER_STARTED,
  ];

  static final $core.List<SpaceEndReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static SpaceEndReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SpaceEndReason._(super.value, super.name);
}

/// What someone is in a room. Everything from SPEAKER up is "on stage" and
/// may talk.
class SpaceRole extends $pb.ProtobufEnum {
  static const SpaceRole SPACE_ROLE_UNSPECIFIED =
      SpaceRole._(0, _omitEnumNames ? '' : 'SPACE_ROLE_UNSPECIFIED');

  /// In the audience: hears the room, cannot talk.
  static const SpaceRole SPACE_ROLE_LISTENER =
      SpaceRole._(1, _omitEnumNames ? '' : 'SPACE_ROLE_LISTENER');
  static const SpaceRole SPACE_ROLE_SPEAKER =
      SpaceRole._(2, _omitEnumNames ? '' : 'SPACE_ROLE_SPEAKER');

  /// Moderates like the host, short of ending the room, handing it over
  /// and naming co-hosts.
  static const SpaceRole SPACE_ROLE_COHOST =
      SpaceRole._(3, _omitEnumNames ? '' : 'SPACE_ROLE_COHOST');
  static const SpaceRole SPACE_ROLE_HOST =
      SpaceRole._(4, _omitEnumNames ? '' : 'SPACE_ROLE_HOST');

  static const $core.List<SpaceRole> values = <SpaceRole>[
    SPACE_ROLE_UNSPECIFIED,
    SPACE_ROLE_LISTENER,
    SPACE_ROLE_SPEAKER,
    SPACE_ROLE_COHOST,
    SPACE_ROLE_HOST,
  ];

  static final $core.List<SpaceRole?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static SpaceRole? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SpaceRole._(super.value, super.name);
}

/// Why someone is no longer inside.
class SpaceLeaveReason extends $pb.ProtobufEnum {
  static const SpaceLeaveReason SPACE_LEAVE_REASON_UNSPECIFIED =
      SpaceLeaveReason._(
          0, _omitEnumNames ? '' : 'SPACE_LEAVE_REASON_UNSPECIFIED');

  /// They left (or entered another room).
  static const SpaceLeaveReason SPACE_LEAVE_REASON_LEFT =
      SpaceLeaveReason._(1, _omitEnumNames ? '' : 'SPACE_LEAVE_REASON_LEFT');

  /// A moderator removed them.
  static const SpaceLeaveReason SPACE_LEAVE_REASON_REMOVED =
      SpaceLeaveReason._(2, _omitEnumNames ? '' : 'SPACE_LEAVE_REASON_REMOVED');

  /// A moderator removed and banned them.
  static const SpaceLeaveReason SPACE_LEAVE_REASON_BANNED =
      SpaceLeaveReason._(3, _omitEnumNames ? '' : 'SPACE_LEAVE_REASON_BANNED');

  /// Their connection was gone for too long.
  static const SpaceLeaveReason SPACE_LEAVE_REASON_DISCONNECTED =
      SpaceLeaveReason._(
          4, _omitEnumNames ? '' : 'SPACE_LEAVE_REASON_DISCONNECTED');

  /// The room ended.
  static const SpaceLeaveReason SPACE_LEAVE_REASON_ENDED =
      SpaceLeaveReason._(5, _omitEnumNames ? '' : 'SPACE_LEAVE_REASON_ENDED');

  static const $core.List<SpaceLeaveReason> values = <SpaceLeaveReason>[
    SPACE_LEAVE_REASON_UNSPECIFIED,
    SPACE_LEAVE_REASON_LEFT,
    SPACE_LEAVE_REASON_REMOVED,
    SPACE_LEAVE_REASON_BANNED,
    SPACE_LEAVE_REASON_DISCONNECTED,
    SPACE_LEAVE_REASON_ENDED,
  ];

  static final $core.List<SpaceLeaveReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static SpaceLeaveReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SpaceLeaveReason._(super.value, super.name);
}

/// Which of the people inside to list.
class ParticipantFilter extends $pb.ProtobufEnum {
  /// Everyone: stage, raised hands, then the rest.
  static const ParticipantFilter PARTICIPANT_FILTER_UNSPECIFIED =
      ParticipantFilter._(
          0, _omitEnumNames ? '' : 'PARTICIPANT_FILTER_UNSPECIFIED');

  /// Host, co-hosts and speakers.
  static const ParticipantFilter PARTICIPANT_FILTER_STAGE =
      ParticipantFilter._(1, _omitEnumNames ? '' : 'PARTICIPANT_FILTER_STAGE');

  /// Listeners whose hand is up, first raised first.
  static const ParticipantFilter PARTICIPANT_FILTER_HANDS =
      ParticipantFilter._(2, _omitEnumNames ? '' : 'PARTICIPANT_FILTER_HANDS');

  /// Listeners.
  static const ParticipantFilter PARTICIPANT_FILTER_AUDIENCE =
      ParticipantFilter._(
          3, _omitEnumNames ? '' : 'PARTICIPANT_FILTER_AUDIENCE');

  /// People who were inside and are not any more (they left, dropped off,
  /// were removed or banned, or the room ended), last to leave first: the
  /// way to find someone to report or block after they are gone. Everyone
  /// who may see the room gets those who were on stage at some point;
  /// moderators get everyone. Works on rooms that ended, too.
  static const ParticipantFilter PARTICIPANT_FILTER_PAST =
      ParticipantFilter._(4, _omitEnumNames ? '' : 'PARTICIPANT_FILTER_PAST');

  static const $core.List<ParticipantFilter> values = <ParticipantFilter>[
    PARTICIPANT_FILTER_UNSPECIFIED,
    PARTICIPANT_FILTER_STAGE,
    PARTICIPANT_FILTER_HANDS,
    PARTICIPANT_FILTER_AUDIENCE,
    PARTICIPANT_FILTER_PAST,
  ];

  static final $core.List<ParticipantFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ParticipantFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ParticipantFilter._(super.value, super.name);
}

/// Which live rooms to list.
class LiveScope extends $pb.ProtobufEnum {
  static const LiveScope LIVE_SCOPE_UNSPECIFIED =
      LiveScope._(0, _omitEnumNames ? '' : 'LIVE_SCOPE_UNSPECIFIED');

  /// Rooms with friends of the caller inside.
  static const LiveScope LIVE_SCOPE_FRIENDS =
      LiveScope._(1, _omitEnumNames ? '' : 'LIVE_SCOPE_FRIENDS');

  /// Public rooms, most listeners first.
  static const LiveScope LIVE_SCOPE_PUBLIC =
      LiveScope._(2, _omitEnumNames ? '' : 'LIVE_SCOPE_PUBLIC');

  static const $core.List<LiveScope> values = <LiveScope>[
    LIVE_SCOPE_UNSPECIFIED,
    LIVE_SCOPE_FRIENDS,
    LIVE_SCOPE_PUBLIC,
  ];

  static final $core.List<LiveScope?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static LiveScope? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const LiveScope._(super.value, super.name);
}

class HangoutMemberState extends $pb.ProtobufEnum {
  static const HangoutMemberState HANGOUT_MEMBER_STATE_UNSPECIFIED =
      HangoutMemberState._(
          0, _omitEnumNames ? '' : 'HANGOUT_MEMBER_STATE_UNSPECIFIED');

  /// Invited; has not answered yet.
  static const HangoutMemberState HANGOUT_MEMBER_STATE_INVITED =
      HangoutMemberState._(
          1, _omitEnumNames ? '' : 'HANGOUT_MEMBER_STATE_INVITED');
  static const HangoutMemberState HANGOUT_MEMBER_STATE_MEMBER =
      HangoutMemberState._(
          2, _omitEnumNames ? '' : 'HANGOUT_MEMBER_STATE_MEMBER');

  static const $core.List<HangoutMemberState> values = <HangoutMemberState>[
    HANGOUT_MEMBER_STATE_UNSPECIFIED,
    HANGOUT_MEMBER_STATE_INVITED,
    HANGOUT_MEMBER_STATE_MEMBER,
  ];

  static final $core.List<HangoutMemberState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static HangoutMemberState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const HangoutMemberState._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
