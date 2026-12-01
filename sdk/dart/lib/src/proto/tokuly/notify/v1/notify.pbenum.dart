// This is a generated file - do not edit.
//
// Generated from tokuly/notify/v1/notify.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// How much of a notification its push carries. What is left out is not in
/// the payload at all (Web Push, FCM, APNs alike), not merely hidden by the
/// app; the in-app inbox always has the full notification.
class PushPreview extends $pb.ProtobufEnum {
  static const PushPreview PUSH_PREVIEW_UNSPECIFIED =
      PushPreview._(0, _omitEnumNames ? '' : 'PUSH_PREVIEW_UNSPECIFIED');

  /// 「すべて表示」: title, text and picture.
  static const PushPreview PUSH_PREVIEW_FULL =
      PushPreview._(1, _omitEnumNames ? '' : 'PUSH_PREVIEW_FULL');

  /// 「送り主だけ」: who it is from and which feature (「あおいさんからメッセージが
  /// 届いたよ」), without the message or comment text, the picture or the
  /// producer's extra data.
  static const PushPreview PUSH_PREVIEW_SENDER_ONLY =
      PushPreview._(2, _omitEnumNames ? '' : 'PUSH_PREVIEW_SENDER_ONLY');

  /// 「表示しない」: 「新しいお知らせがあるよ」, no name, no feature, and a tap
  /// opens the inbox.
  static const PushPreview PUSH_PREVIEW_HIDDEN =
      PushPreview._(3, _omitEnumNames ? '' : 'PUSH_PREVIEW_HIDDEN');

  static const $core.List<PushPreview> values = <PushPreview>[
    PUSH_PREVIEW_UNSPECIFIED,
    PUSH_PREVIEW_FULL,
    PUSH_PREVIEW_SENDER_ONLY,
    PUSH_PREVIEW_HIDDEN,
  ];

  static final $core.List<PushPreview?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PushPreview? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PushPreview._(super.value, super.name);
}

/// How a device is reached.
class PushChannelKind extends $pb.ProtobufEnum {
  static const PushChannelKind PUSH_CHANNEL_KIND_UNSPECIFIED =
      PushChannelKind._(
          0, _omitEnumNames ? '' : 'PUSH_CHANNEL_KIND_UNSPECIFIED');

  /// Browsers, through the W3C Push API (RFC 8030, VAPID).
  static const PushChannelKind PUSH_CHANNEL_KIND_WEB_PUSH =
      PushChannelKind._(1, _omitEnumNames ? '' : 'PUSH_CHANNEL_KIND_WEB_PUSH');

  /// Firebase Cloud Messaging (Android).
  static const PushChannelKind PUSH_CHANNEL_KIND_FCM =
      PushChannelKind._(2, _omitEnumNames ? '' : 'PUSH_CHANNEL_KIND_FCM');

  /// Apple Push Notification service (iOS).
  static const PushChannelKind PUSH_CHANNEL_KIND_APNS =
      PushChannelKind._(3, _omitEnumNames ? '' : 'PUSH_CHANNEL_KIND_APNS');

  /// APNs VoIP pushes (iOS PushKit): incoming calls only, which the app
  /// reports to CallKit. Available whenever APNs is.
  static const PushChannelKind PUSH_CHANNEL_KIND_APNS_VOIP =
      PushChannelKind._(4, _omitEnumNames ? '' : 'PUSH_CHANNEL_KIND_APNS_VOIP');

  static const $core.List<PushChannelKind> values = <PushChannelKind>[
    PUSH_CHANNEL_KIND_UNSPECIFIED,
    PUSH_CHANNEL_KIND_WEB_PUSH,
    PUSH_CHANNEL_KIND_FCM,
    PUSH_CHANNEL_KIND_APNS,
    PUSH_CHANNEL_KIND_APNS_VOIP,
  ];

  static final $core.List<PushChannelKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static PushChannelKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PushChannelKind._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
