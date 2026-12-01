// This is a generated file - do not edit.
//
// Generated from tokuly/common/v1/options.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

/// The error reason one rule of a field answers with.
class RuleReason extends $pb.GeneratedMessage {
  factory RuleReason({
    $core.String? rule,
    $core.String? reason,
  }) {
    final result = RuleReason._();
    if (rule != null) result.rule = rule;
    if (reason != null) result.reason = reason;
    return result;
  }

  RuleReason._();

  factory RuleReason.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RuleReason()..mergeFromBuffer(data, registry);
  factory RuleReason.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RuleReason()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RuleReason',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.common.v1'),
      createEmptyInstance: RuleReason.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'rule')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RuleReason clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RuleReason copyWith(void Function(RuleReason) updates) =>
      super.copyWith((message) => updates(message as RuleReason)) as RuleReason;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RuleReason() / RuleReason.new instead')
  static RuleReason create() => RuleReason._();
  static $pb.GeneratedMessage $_createMessage() => RuleReason._();
  @$core.override
  RuleReason createEmptyInstance() => RuleReason._();
  @$core.pragma('dart2js:noInline')
  static RuleReason getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RuleReason>(RuleReason.$_createMessage);
  static RuleReason? _defaultInstance;

  /// The rule as protovalidate names it: `repeated.max_items`, `string.uuid`.
  @$pb.TagNumber(1)
  $core.String get rule => $_getSZ(0);
  @$pb.TagNumber(1)
  set rule($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRule() => $_has(0);
  @$pb.TagNumber(1)
  void clearRule() => $_clearField(1);

  /// SCREAMING_SNAKE, as in the `x-tokuly-error` header.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

class Options {
  static final reason = $pb.Extension<$core.String>(
      _omitMessageNames ? '' : 'google.protobuf.FieldOptions',
      _omitFieldNames ? '' : 'reason',
      50000,
      $pb.PbFieldType.OS);
  static final ruleReasons = $pb.Extension<RuleReason>.repeated(
      _omitMessageNames ? '' : 'google.protobuf.FieldOptions',
      _omitFieldNames ? '' : 'ruleReasons',
      50001,
      $pb.PbFieldType.PM,
      check: $pb.getCheckFunction($pb.PbFieldType.PM),
      subBuilder: RuleReason.$_createMessage);
  static void registerAllExtensions($pb.ExtensionRegistry registry) {
    registry.add(reason);
    registry.add(ruleReasons);
  }
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
