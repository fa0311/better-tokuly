// This is a generated file - do not edit.
//
// Generated from tokuly/moments/v1/moments.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Who sees a moment besides its owner. Always among friends.
class MomentAudience extends $pb.ProtobufEnum {
  static const MomentAudience MOMENT_AUDIENCE_UNSPECIFIED =
      MomentAudience._(0, _omitEnumNames ? '' : 'MOMENT_AUDIENCE_UNSPECIFIED');
  static const MomentAudience MOMENT_AUDIENCE_FRIENDS =
      MomentAudience._(1, _omitEnumNames ? '' : 'MOMENT_AUDIENCE_FRIENDS');

  /// The owner's close friends (tokuly.social.v1 circles).
  static const MomentAudience MOMENT_AUDIENCE_CLOSE_FRIENDS = MomentAudience._(
      2, _omitEnumNames ? '' : 'MOMENT_AUDIENCE_CLOSE_FRIENDS');

  static const $core.List<MomentAudience> values = <MomentAudience>[
    MOMENT_AUDIENCE_UNSPECIFIED,
    MOMENT_AUDIENCE_FRIENDS,
    MOMENT_AUDIENCE_CLOSE_FRIENDS,
  ];

  static final $core.List<MomentAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static MomentAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MomentAudience._(super.value, super.name);
}

/// The faces of a RealMoji.
class RealmojiEmoji extends $pb.ProtobufEnum {
  static const RealmojiEmoji REALMOJI_EMOJI_UNSPECIFIED =
      RealmojiEmoji._(0, _omitEnumNames ? '' : 'REALMOJI_EMOJI_UNSPECIFIED');
  static const RealmojiEmoji REALMOJI_EMOJI_THUMBS_UP =
      RealmojiEmoji._(1, _omitEnumNames ? '' : 'REALMOJI_EMOJI_THUMBS_UP');
  static const RealmojiEmoji REALMOJI_EMOJI_SMILE =
      RealmojiEmoji._(2, _omitEnumNames ? '' : 'REALMOJI_EMOJI_SMILE');
  static const RealmojiEmoji REALMOJI_EMOJI_SURPRISED =
      RealmojiEmoji._(3, _omitEnumNames ? '' : 'REALMOJI_EMOJI_SURPRISED');
  static const RealmojiEmoji REALMOJI_EMOJI_HEART_EYES =
      RealmojiEmoji._(4, _omitEnumNames ? '' : 'REALMOJI_EMOJI_HEART_EYES');
  static const RealmojiEmoji REALMOJI_EMOJI_LAUGHING =
      RealmojiEmoji._(5, _omitEnumNames ? '' : 'REALMOJI_EMOJI_LAUGHING');

  /// ⚡ A selfie taken on the spot for this one reaction; never in the library.
  static const RealmojiEmoji REALMOJI_EMOJI_INSTANT =
      RealmojiEmoji._(6, _omitEnumNames ? '' : 'REALMOJI_EMOJI_INSTANT');

  static const $core.List<RealmojiEmoji> values = <RealmojiEmoji>[
    REALMOJI_EMOJI_UNSPECIFIED,
    REALMOJI_EMOJI_THUMBS_UP,
    REALMOJI_EMOJI_SMILE,
    REALMOJI_EMOJI_SURPRISED,
    REALMOJI_EMOJI_HEART_EYES,
    REALMOJI_EMOJI_LAUGHING,
    REALMOJI_EMOJI_INSTANT,
  ];

  static final $core.List<RealmojiEmoji?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static RealmojiEmoji? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RealmojiEmoji._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
