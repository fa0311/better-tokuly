// This is a generated file - do not edit.
//
// Generated from tokuly/identity/v1/identity.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Where a device login stands.
class DeviceLoginStatus extends $pb.ProtobufEnum {
  static const DeviceLoginStatus DEVICE_LOGIN_STATUS_UNSPECIFIED =
      DeviceLoginStatus._(
          0, _omitEnumNames ? '' : 'DEVICE_LOGIN_STATUS_UNSPECIFIED');
  static const DeviceLoginStatus DEVICE_LOGIN_STATUS_PENDING =
      DeviceLoginStatus._(
          1, _omitEnumNames ? '' : 'DEVICE_LOGIN_STATUS_PENDING');
  static const DeviceLoginStatus DEVICE_LOGIN_STATUS_APPROVED =
      DeviceLoginStatus._(
          2, _omitEnumNames ? '' : 'DEVICE_LOGIN_STATUS_APPROVED');
  static const DeviceLoginStatus DEVICE_LOGIN_STATUS_DENIED =
      DeviceLoginStatus._(
          3, _omitEnumNames ? '' : 'DEVICE_LOGIN_STATUS_DENIED');
  static const DeviceLoginStatus DEVICE_LOGIN_STATUS_EXPIRED =
      DeviceLoginStatus._(
          4, _omitEnumNames ? '' : 'DEVICE_LOGIN_STATUS_EXPIRED');

  static const $core.List<DeviceLoginStatus> values = <DeviceLoginStatus>[
    DEVICE_LOGIN_STATUS_UNSPECIFIED,
    DEVICE_LOGIN_STATUS_PENDING,
    DEVICE_LOGIN_STATUS_APPROVED,
    DEVICE_LOGIN_STATUS_DENIED,
    DEVICE_LOGIN_STATUS_EXPIRED,
  ];

  static final $core.List<DeviceLoginStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static DeviceLoginStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const DeviceLoginStatus._(super.value, super.name);
}

/// Who is allowed to do something.
class Audience extends $pb.ProtobufEnum {
  static const Audience AUDIENCE_UNSPECIFIED =
      Audience._(0, _omitEnumNames ? '' : 'AUDIENCE_UNSPECIFIED');
  static const Audience AUDIENCE_EVERYONE =
      Audience._(1, _omitEnumNames ? '' : 'AUDIENCE_EVERYONE');
  static const Audience AUDIENCE_FRIENDS_OF_FRIENDS =
      Audience._(2, _omitEnumNames ? '' : 'AUDIENCE_FRIENDS_OF_FRIENDS');
  static const Audience AUDIENCE_FRIENDS =
      Audience._(3, _omitEnumNames ? '' : 'AUDIENCE_FRIENDS');
  static const Audience AUDIENCE_NOBODY =
      Audience._(4, _omitEnumNames ? '' : 'AUDIENCE_NOBODY');

  static const $core.List<Audience> values = <Audience>[
    AUDIENCE_UNSPECIFIED,
    AUDIENCE_EVERYONE,
    AUDIENCE_FRIENDS_OF_FRIENDS,
    AUDIENCE_FRIENDS,
    AUDIENCE_NOBODY,
  ];

  static final $core.List<Audience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static Audience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Audience._(super.value, super.name);
}

/// What the viewer is to the profile owner.
class Relationship extends $pb.ProtobufEnum {
  static const Relationship RELATIONSHIP_UNSPECIFIED =
      Relationship._(0, _omitEnumNames ? '' : 'RELATIONSHIP_UNSPECIFIED');
  static const Relationship RELATIONSHIP_NONE =
      Relationship._(1, _omitEnumNames ? '' : 'RELATIONSHIP_NONE');
  static const Relationship RELATIONSHIP_SELF =
      Relationship._(2, _omitEnumNames ? '' : 'RELATIONSHIP_SELF');
  static const Relationship RELATIONSHIP_FRIENDS =
      Relationship._(3, _omitEnumNames ? '' : 'RELATIONSHIP_FRIENDS');

  /// The viewer sent a request that is still pending.
  static const Relationship RELATIONSHIP_REQUEST_SENT =
      Relationship._(4, _omitEnumNames ? '' : 'RELATIONSHIP_REQUEST_SENT');

  /// The profile owner sent the viewer a request.
  static const Relationship RELATIONSHIP_REQUEST_RECEIVED =
      Relationship._(5, _omitEnumNames ? '' : 'RELATIONSHIP_REQUEST_RECEIVED');

  /// The viewer blocked this user.
  static const Relationship RELATIONSHIP_BLOCKED =
      Relationship._(6, _omitEnumNames ? '' : 'RELATIONSHIP_BLOCKED');

  static const $core.List<Relationship> values = <Relationship>[
    RELATIONSHIP_UNSPECIFIED,
    RELATIONSHIP_NONE,
    RELATIONSHIP_SELF,
    RELATIONSHIP_FRIENDS,
    RELATIONSHIP_REQUEST_SENT,
    RELATIONSHIP_REQUEST_RECEIVED,
    RELATIONSHIP_BLOCKED,
  ];

  static final $core.List<Relationship?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static Relationship? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Relationship._(super.value, super.name);
}

class BloodType extends $pb.ProtobufEnum {
  static const BloodType BLOOD_TYPE_UNSPECIFIED =
      BloodType._(0, _omitEnumNames ? '' : 'BLOOD_TYPE_UNSPECIFIED');
  static const BloodType BLOOD_TYPE_A =
      BloodType._(1, _omitEnumNames ? '' : 'BLOOD_TYPE_A');
  static const BloodType BLOOD_TYPE_B =
      BloodType._(2, _omitEnumNames ? '' : 'BLOOD_TYPE_B');
  static const BloodType BLOOD_TYPE_O =
      BloodType._(3, _omitEnumNames ? '' : 'BLOOD_TYPE_O');
  static const BloodType BLOOD_TYPE_AB =
      BloodType._(4, _omitEnumNames ? '' : 'BLOOD_TYPE_AB');

  static const $core.List<BloodType> values = <BloodType>[
    BLOOD_TYPE_UNSPECIFIED,
    BLOOD_TYPE_A,
    BLOOD_TYPE_B,
    BLOOD_TYPE_O,
    BLOOD_TYPE_AB,
  ];

  static final $core.List<BloodType?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static BloodType? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const BloodType._(super.value, super.name);
}

class Zodiac extends $pb.ProtobufEnum {
  static const Zodiac ZODIAC_UNSPECIFIED =
      Zodiac._(0, _omitEnumNames ? '' : 'ZODIAC_UNSPECIFIED');
  static const Zodiac ZODIAC_ARIES =
      Zodiac._(1, _omitEnumNames ? '' : 'ZODIAC_ARIES');
  static const Zodiac ZODIAC_TAURUS =
      Zodiac._(2, _omitEnumNames ? '' : 'ZODIAC_TAURUS');
  static const Zodiac ZODIAC_GEMINI =
      Zodiac._(3, _omitEnumNames ? '' : 'ZODIAC_GEMINI');
  static const Zodiac ZODIAC_CANCER =
      Zodiac._(4, _omitEnumNames ? '' : 'ZODIAC_CANCER');
  static const Zodiac ZODIAC_LEO =
      Zodiac._(5, _omitEnumNames ? '' : 'ZODIAC_LEO');
  static const Zodiac ZODIAC_VIRGO =
      Zodiac._(6, _omitEnumNames ? '' : 'ZODIAC_VIRGO');
  static const Zodiac ZODIAC_LIBRA =
      Zodiac._(7, _omitEnumNames ? '' : 'ZODIAC_LIBRA');
  static const Zodiac ZODIAC_SCORPIO =
      Zodiac._(8, _omitEnumNames ? '' : 'ZODIAC_SCORPIO');
  static const Zodiac ZODIAC_SAGITTARIUS =
      Zodiac._(9, _omitEnumNames ? '' : 'ZODIAC_SAGITTARIUS');
  static const Zodiac ZODIAC_CAPRICORN =
      Zodiac._(10, _omitEnumNames ? '' : 'ZODIAC_CAPRICORN');
  static const Zodiac ZODIAC_AQUARIUS =
      Zodiac._(11, _omitEnumNames ? '' : 'ZODIAC_AQUARIUS');
  static const Zodiac ZODIAC_PISCES =
      Zodiac._(12, _omitEnumNames ? '' : 'ZODIAC_PISCES');

  static const $core.List<Zodiac> values = <Zodiac>[
    ZODIAC_UNSPECIFIED,
    ZODIAC_ARIES,
    ZODIAC_TAURUS,
    ZODIAC_GEMINI,
    ZODIAC_CANCER,
    ZODIAC_LEO,
    ZODIAC_VIRGO,
    ZODIAC_LIBRA,
    ZODIAC_SCORPIO,
    ZODIAC_SAGITTARIUS,
    ZODIAC_CAPRICORN,
    ZODIAC_AQUARIUS,
    ZODIAC_PISCES,
  ];

  static final $core.List<Zodiac?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 12);
  static Zodiac? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Zodiac._(super.value, super.name);
}

/// What a favourite thing is about.
class ProfileTagCategory extends $pb.ProtobufEnum {
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_UNSPECIFIED =
      ProfileTagCategory._(
          0, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_UNSPECIFIED');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_MUSIC =
      ProfileTagCategory._(
          1, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_MUSIC');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_GAMES =
      ProfileTagCategory._(
          2, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_GAMES');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_FOOD =
      ProfileTagCategory._(
          3, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_FOOD');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_ANIME_MANGA =
      ProfileTagCategory._(
          4, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_ANIME_MANGA');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_SPORTS =
      ProfileTagCategory._(
          5, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_SPORTS');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_MOVIES_TV =
      ProfileTagCategory._(
          6, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_MOVIES_TV');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_BOOKS =
      ProfileTagCategory._(
          7, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_BOOKS');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_FASHION =
      ProfileTagCategory._(
          8, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_FASHION');
  static const ProfileTagCategory PROFILE_TAG_CATEGORY_OTHER =
      ProfileTagCategory._(
          9, _omitEnumNames ? '' : 'PROFILE_TAG_CATEGORY_OTHER');

  static const $core.List<ProfileTagCategory> values = <ProfileTagCategory>[
    PROFILE_TAG_CATEGORY_UNSPECIFIED,
    PROFILE_TAG_CATEGORY_MUSIC,
    PROFILE_TAG_CATEGORY_GAMES,
    PROFILE_TAG_CATEGORY_FOOD,
    PROFILE_TAG_CATEGORY_ANIME_MANGA,
    PROFILE_TAG_CATEGORY_SPORTS,
    PROFILE_TAG_CATEGORY_MOVIES_TV,
    PROFILE_TAG_CATEGORY_BOOKS,
    PROFILE_TAG_CATEGORY_FASHION,
    PROFILE_TAG_CATEGORY_OTHER,
  ];

  static final $core.List<ProfileTagCategory?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 9);
  static ProfileTagCategory? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ProfileTagCategory._(super.value, super.name);
}

class ProfileThemeStyle extends $pb.ProtobufEnum {
  static const ProfileThemeStyle PROFILE_THEME_STYLE_UNSPECIFIED =
      ProfileThemeStyle._(
          0, _omitEnumNames ? '' : 'PROFILE_THEME_STYLE_UNSPECIFIED');
  static const ProfileThemeStyle PROFILE_THEME_STYLE_POP =
      ProfileThemeStyle._(1, _omitEnumNames ? '' : 'PROFILE_THEME_STYLE_POP');
  static const ProfileThemeStyle PROFILE_THEME_STYLE_PASTEL =
      ProfileThemeStyle._(
          2, _omitEnumNames ? '' : 'PROFILE_THEME_STYLE_PASTEL');
  static const ProfileThemeStyle PROFILE_THEME_STYLE_NEON =
      ProfileThemeStyle._(3, _omitEnumNames ? '' : 'PROFILE_THEME_STYLE_NEON');
  static const ProfileThemeStyle PROFILE_THEME_STYLE_MONO =
      ProfileThemeStyle._(4, _omitEnumNames ? '' : 'PROFILE_THEME_STYLE_MONO');
  static const ProfileThemeStyle PROFILE_THEME_STYLE_NIGHT =
      ProfileThemeStyle._(5, _omitEnumNames ? '' : 'PROFILE_THEME_STYLE_NIGHT');

  static const $core.List<ProfileThemeStyle> values = <ProfileThemeStyle>[
    PROFILE_THEME_STYLE_UNSPECIFIED,
    PROFILE_THEME_STYLE_POP,
    PROFILE_THEME_STYLE_PASTEL,
    PROFILE_THEME_STYLE_NEON,
    PROFILE_THEME_STYLE_MONO,
    PROFILE_THEME_STYLE_NIGHT,
  ];

  static final $core.List<ProfileThemeStyle?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static ProfileThemeStyle? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ProfileThemeStyle._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
