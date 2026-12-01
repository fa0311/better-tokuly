// This is a generated file - do not edit.
//
// Generated from tokuly/federation/v1/federation.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Why the caller cannot turn federation on.
class FederationUnavailableReason extends $pb.ProtobufEnum {
  /// They can.
  static const FederationUnavailableReason
      FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED = FederationUnavailableReason._(
          0, _omitEnumNames ? '' : 'FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED');

  /// The server does not federate.
  static const FederationUnavailableReason
      FEDERATION_UNAVAILABLE_REASON_SERVER = FederationUnavailableReason._(
          1, _omitEnumNames ? '' : 'FEDERATION_UNAVAILABLE_REASON_SERVER');

  /// Under 18, or no birthdate given.
  static const FederationUnavailableReason FEDERATION_UNAVAILABLE_REASON_MINOR =
      FederationUnavailableReason._(
          2, _omitEnumNames ? '' : 'FEDERATION_UNAVAILABLE_REASON_MINOR');

  static const $core.List<FederationUnavailableReason> values =
      <FederationUnavailableReason>[
    FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED,
    FEDERATION_UNAVAILABLE_REASON_SERVER,
    FEDERATION_UNAVAILABLE_REASON_MINOR,
  ];

  static final $core.List<FederationUnavailableReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static FederationUnavailableReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FederationUnavailableReason._(super.value, super.name);
}

/// Where the caller stands with an account on another server.
class RemoteFollowState extends $pb.ProtobufEnum {
  /// Not following it.
  static const RemoteFollowState REMOTE_FOLLOW_STATE_UNSPECIFIED =
      RemoteFollowState._(
          0, _omitEnumNames ? '' : 'REMOTE_FOLLOW_STATE_UNSPECIFIED');

  /// Asked; its server has not accepted yet.
  static const RemoteFollowState REMOTE_FOLLOW_STATE_PENDING =
      RemoteFollowState._(
          1, _omitEnumNames ? '' : 'REMOTE_FOLLOW_STATE_PENDING');
  static const RemoteFollowState REMOTE_FOLLOW_STATE_FOLLOWING =
      RemoteFollowState._(
          2, _omitEnumNames ? '' : 'REMOTE_FOLLOW_STATE_FOLLOWING');

  static const $core.List<RemoteFollowState> values = <RemoteFollowState>[
    REMOTE_FOLLOW_STATE_UNSPECIFIED,
    REMOTE_FOLLOW_STATE_PENDING,
    REMOTE_FOLLOW_STATE_FOLLOWING,
  ];

  static final $core.List<RemoteFollowState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static RemoteFollowState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RemoteFollowState._(super.value, super.name);
}

/// What staff decided about a server.
class InstancePolicy extends $pb.ProtobufEnum {
  /// Nothing: it federates as any other.
  static const InstancePolicy INSTANCE_POLICY_UNSPECIFIED =
      InstancePolicy._(0, _omitEnumNames ? '' : 'INSTANCE_POLICY_UNSPECIFIED');
  static const InstancePolicy INSTANCE_POLICY_SILENCE =
      InstancePolicy._(1, _omitEnumNames ? '' : 'INSTANCE_POLICY_SILENCE');
  static const InstancePolicy INSTANCE_POLICY_LIMIT =
      InstancePolicy._(2, _omitEnumNames ? '' : 'INSTANCE_POLICY_LIMIT');
  static const InstancePolicy INSTANCE_POLICY_SUSPEND =
      InstancePolicy._(3, _omitEnumNames ? '' : 'INSTANCE_POLICY_SUSPEND');

  static const $core.List<InstancePolicy> values = <InstancePolicy>[
    INSTANCE_POLICY_UNSPECIFIED,
    INSTANCE_POLICY_SILENCE,
    INSTANCE_POLICY_LIMIT,
    INSTANCE_POLICY_SUSPEND,
  ];

  static final $core.List<InstancePolicy?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static InstancePolicy? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const InstancePolicy._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
