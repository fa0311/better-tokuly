// This is a generated file - do not edit.
//
// Generated from tokuly/geo/v1/geo.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Detected motion activity.
class Activity extends $pb.ProtobufEnum {
  static const Activity ACTIVITY_UNSPECIFIED =
      Activity._(0, _omitEnumNames ? '' : 'ACTIVITY_UNSPECIFIED');
  static const Activity ACTIVITY_STILL =
      Activity._(1, _omitEnumNames ? '' : 'ACTIVITY_STILL');
  static const Activity ACTIVITY_WALKING =
      Activity._(2, _omitEnumNames ? '' : 'ACTIVITY_WALKING');
  static const Activity ACTIVITY_RUNNING =
      Activity._(3, _omitEnumNames ? '' : 'ACTIVITY_RUNNING');
  static const Activity ACTIVITY_CYCLING =
      Activity._(4, _omitEnumNames ? '' : 'ACTIVITY_CYCLING');
  static const Activity ACTIVITY_DRIVING =
      Activity._(5, _omitEnumNames ? '' : 'ACTIVITY_DRIVING');
  static const Activity ACTIVITY_TRAIN =
      Activity._(6, _omitEnumNames ? '' : 'ACTIVITY_TRAIN');
  static const Activity ACTIVITY_FLYING =
      Activity._(7, _omitEnumNames ? '' : 'ACTIVITY_FLYING');
  static const Activity ACTIVITY_BOAT =
      Activity._(8, _omitEnumNames ? '' : 'ACTIVITY_BOAT');

  static const $core.List<Activity> values = <Activity>[
    ACTIVITY_UNSPECIFIED,
    ACTIVITY_STILL,
    ACTIVITY_WALKING,
    ACTIVITY_RUNNING,
    ACTIVITY_CYCLING,
    ACTIVITY_DRIVING,
    ACTIVITY_TRAIN,
    ACTIVITY_FLYING,
    ACTIVITY_BOAT,
  ];

  static final $core.List<Activity?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 8);
  static Activity? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Activity._(super.value, super.name);
}

/// How precisely a viewer sees someone.
///
/// Everything derived from a person's true position (who is near them, their
/// gatherings, trips, visits to places, footprints, check-ins, the
/// notifications and activity entries about those) reaches a viewer only if
/// that viewer sees the person in PRECISE mode at that moment.
class GhostMode extends $pb.ProtobufEnum {
  static const GhostMode GHOST_MODE_UNSPECIFIED =
      GhostMode._(0, _omitEnumNames ? '' : 'GHOST_MODE_UNSPECIFIED');

  /// Exact, live position.
  static const GhostMode GHOST_MODE_PRECISE =
      GhostMode._(1, _omitEnumNames ? '' : 'GHOST_MODE_PRECISE');

  /// A stand-in point for the ~5 km² area the person is in, visibly marked as
  /// approximate (`accuracy_meters` = 2000). It does not move while they stay
  /// inside that area and cannot be turned back into a position.
  static const GhostMode GHOST_MODE_BLURRED =
      GhostMode._(2, _omitEnumNames ? '' : 'GHOST_MODE_BLURRED');

  /// The pin stays at the last position before freezing and looks merely
  /// stale. Distances, directions and trips towards the person are answered
  /// from that pin, as for any phone that stopped reporting; footprints stay
  /// as they were.
  static const GhostMode GHOST_MODE_FROZEN =
      GhostMode._(3, _omitEnumNames ? '' : 'GHOST_MODE_FROZEN');

  static const $core.List<GhostMode> values = <GhostMode>[
    GHOST_MODE_UNSPECIFIED,
    GHOST_MODE_PRECISE,
    GHOST_MODE_BLURRED,
    GHOST_MODE_FROZEN,
  ];

  static final $core.List<GhostMode?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static GhostMode? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const GhostMode._(super.value, super.name);
}

/// Well-known place roles.
class PlaceLabel extends $pb.ProtobufEnum {
  static const PlaceLabel PLACE_LABEL_UNSPECIFIED =
      PlaceLabel._(0, _omitEnumNames ? '' : 'PLACE_LABEL_UNSPECIFIED');
  static const PlaceLabel PLACE_LABEL_HOME =
      PlaceLabel._(1, _omitEnumNames ? '' : 'PLACE_LABEL_HOME');
  static const PlaceLabel PLACE_LABEL_WORK =
      PlaceLabel._(2, _omitEnumNames ? '' : 'PLACE_LABEL_WORK');
  static const PlaceLabel PLACE_LABEL_SCHOOL =
      PlaceLabel._(3, _omitEnumNames ? '' : 'PLACE_LABEL_SCHOOL');
  static const PlaceLabel PLACE_LABEL_CUSTOM =
      PlaceLabel._(4, _omitEnumNames ? '' : 'PLACE_LABEL_CUSTOM');

  static const $core.List<PlaceLabel> values = <PlaceLabel>[
    PLACE_LABEL_UNSPECIFIED,
    PLACE_LABEL_HOME,
    PLACE_LABEL_WORK,
    PLACE_LABEL_SCHOOL,
    PLACE_LABEL_CUSTOM,
  ];

  static final $core.List<PlaceLabel?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static PlaceLabel? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlaceLabel._(super.value, super.name);
}

class PlaceSuggestionSource extends $pb.ProtobufEnum {
  static const PlaceSuggestionSource PLACE_SUGGESTION_SOURCE_UNSPECIFIED =
      PlaceSuggestionSource._(
          0, _omitEnumNames ? '' : 'PLACE_SUGGESTION_SOURCE_UNSPECIFIED');

  /// Where the caller keeps staying (live history).
  static const PlaceSuggestionSource PLACE_SUGGESTION_SOURCE_STAYS =
      PlaceSuggestionSource._(
          1, _omitEnumNames ? '' : 'PLACE_SUGGESTION_SOURCE_STAYS');

  /// A visit or a named waypoint of an import.
  static const PlaceSuggestionSource PLACE_SUGGESTION_SOURCE_IMPORT =
      PlaceSuggestionSource._(
          2, _omitEnumNames ? '' : 'PLACE_SUGGESTION_SOURCE_IMPORT');

  static const $core.List<PlaceSuggestionSource> values =
      <PlaceSuggestionSource>[
    PLACE_SUGGESTION_SOURCE_UNSPECIFIED,
    PLACE_SUGGESTION_SOURCE_STAYS,
    PLACE_SUGGESTION_SOURCE_IMPORT,
  ];

  static final $core.List<PlaceSuggestionSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static PlaceSuggestionSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlaceSuggestionSource._(super.value, super.name);
}

class RegionKind extends $pb.ProtobufEnum {
  static const RegionKind REGION_KIND_UNSPECIFIED =
      RegionKind._(0, _omitEnumNames ? '' : 'REGION_KIND_UNSPECIFIED');
  static const RegionKind REGION_KIND_WORLD =
      RegionKind._(1, _omitEnumNames ? '' : 'REGION_KIND_WORLD');
  static const RegionKind REGION_KIND_COUNTRY =
      RegionKind._(2, _omitEnumNames ? '' : 'REGION_KIND_COUNTRY');

  /// First-level subdivision: prefecture, state, province.
  static const RegionKind REGION_KIND_ADMIN1 =
      RegionKind._(3, _omitEnumNames ? '' : 'REGION_KIND_ADMIN1');
  static const RegionKind REGION_KIND_CITY =
      RegionKind._(4, _omitEnumNames ? '' : 'REGION_KIND_CITY');

  static const $core.List<RegionKind> values = <RegionKind>[
    REGION_KIND_UNSPECIFIED,
    REGION_KIND_WORLD,
    REGION_KIND_COUNTRY,
    REGION_KIND_ADMIN1,
    REGION_KIND_CITY,
  ];

  static final $core.List<RegionKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static RegionKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RegionKind._(super.value, super.name);
}

class LeaderboardScope extends $pb.ProtobufEnum {
  static const LeaderboardScope LEADERBOARD_SCOPE_UNSPECIFIED =
      LeaderboardScope._(
          0, _omitEnumNames ? '' : 'LEADERBOARD_SCOPE_UNSPECIFIED');
  static const LeaderboardScope LEADERBOARD_SCOPE_FRIENDS =
      LeaderboardScope._(1, _omitEnumNames ? '' : 'LEADERBOARD_SCOPE_FRIENDS');
  static const LeaderboardScope LEADERBOARD_SCOPE_GLOBAL =
      LeaderboardScope._(2, _omitEnumNames ? '' : 'LEADERBOARD_SCOPE_GLOBAL');

  static const $core.List<LeaderboardScope> values = <LeaderboardScope>[
    LEADERBOARD_SCOPE_UNSPECIFIED,
    LEADERBOARD_SCOPE_FRIENDS,
    LEADERBOARD_SCOPE_GLOBAL,
  ];

  static final $core.List<LeaderboardScope?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static LeaderboardScope? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const LeaderboardScope._(super.value, super.name);
}

class ImportStatus extends $pb.ProtobufEnum {
  static const ImportStatus IMPORT_STATUS_UNSPECIFIED =
      ImportStatus._(0, _omitEnumNames ? '' : 'IMPORT_STATUS_UNSPECIFIED');
  static const ImportStatus IMPORT_STATUS_QUEUED =
      ImportStatus._(1, _omitEnumNames ? '' : 'IMPORT_STATUS_QUEUED');
  static const ImportStatus IMPORT_STATUS_READING =
      ImportStatus._(2, _omitEnumNames ? '' : 'IMPORT_STATUS_READING');
  static const ImportStatus IMPORT_STATUS_COMPLETED =
      ImportStatus._(3, _omitEnumNames ? '' : 'IMPORT_STATUS_COMPLETED');
  static const ImportStatus IMPORT_STATUS_FAILED =
      ImportStatus._(4, _omitEnumNames ? '' : 'IMPORT_STATUS_FAILED');
  static const ImportStatus IMPORT_STATUS_CANCELLED =
      ImportStatus._(5, _omitEnumNames ? '' : 'IMPORT_STATUS_CANCELLED');
  static const ImportStatus IMPORT_STATUS_UNDONE =
      ImportStatus._(6, _omitEnumNames ? '' : 'IMPORT_STATUS_UNDONE');

  static const $core.List<ImportStatus> values = <ImportStatus>[
    IMPORT_STATUS_UNSPECIFIED,
    IMPORT_STATUS_QUEUED,
    IMPORT_STATUS_READING,
    IMPORT_STATUS_COMPLETED,
    IMPORT_STATUS_FAILED,
    IMPORT_STATUS_CANCELLED,
    IMPORT_STATUS_UNDONE,
  ];

  static final $core.List<ImportStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static ImportStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ImportStatus._(super.value, super.name);
}

/// What an upload turned out to hold (detected from the content).
class ImportFormat extends $pb.ProtobufEnum {
  static const ImportFormat IMPORT_FORMAT_UNSPECIFIED =
      ImportFormat._(0, _omitEnumNames ? '' : 'IMPORT_FORMAT_UNSPECIFIED');

  /// Takeout `Records.json`: raw positions.
  static const ImportFormat IMPORT_FORMAT_TAKEOUT_RECORDS =
      ImportFormat._(1, _omitEnumNames ? '' : 'IMPORT_FORMAT_TAKEOUT_RECORDS');

  /// Takeout Semantic Location History: monthly visits and routes.
  static const ImportFormat IMPORT_FORMAT_TAKEOUT_SEMANTIC =
      ImportFormat._(2, _omitEnumNames ? '' : 'IMPORT_FORMAT_TAKEOUT_SEMANTIC');

  /// Google Maps Timeline exported on Android (`semanticSegments`).
  static const ImportFormat IMPORT_FORMAT_TIMELINE_ANDROID =
      ImportFormat._(3, _omitEnumNames ? '' : 'IMPORT_FORMAT_TIMELINE_ANDROID');

  /// Google Maps Timeline exported on iOS (a list of segments).
  static const ImportFormat IMPORT_FORMAT_TIMELINE_IOS =
      ImportFormat._(4, _omitEnumNames ? '' : 'IMPORT_FORMAT_TIMELINE_IOS');
  static const ImportFormat IMPORT_FORMAT_GPX =
      ImportFormat._(5, _omitEnumNames ? '' : 'IMPORT_FORMAT_GPX');

  static const $core.List<ImportFormat> values = <ImportFormat>[
    IMPORT_FORMAT_UNSPECIFIED,
    IMPORT_FORMAT_TAKEOUT_RECORDS,
    IMPORT_FORMAT_TAKEOUT_SEMANTIC,
    IMPORT_FORMAT_TIMELINE_ANDROID,
    IMPORT_FORMAT_TIMELINE_IOS,
    IMPORT_FORMAT_GPX,
  ];

  static final $core.List<ImportFormat?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static ImportFormat? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ImportFormat._(super.value, super.name);
}

class TravelMode extends $pb.ProtobufEnum {
  static const TravelMode TRAVEL_MODE_UNSPECIFIED =
      TravelMode._(0, _omitEnumNames ? '' : 'TRAVEL_MODE_UNSPECIFIED');
  static const TravelMode TRAVEL_MODE_WALK =
      TravelMode._(1, _omitEnumNames ? '' : 'TRAVEL_MODE_WALK');
  static const TravelMode TRAVEL_MODE_BICYCLE =
      TravelMode._(2, _omitEnumNames ? '' : 'TRAVEL_MODE_BICYCLE');
  static const TravelMode TRAVEL_MODE_DRIVE =
      TravelMode._(3, _omitEnumNames ? '' : 'TRAVEL_MODE_DRIVE');
  static const TravelMode TRAVEL_MODE_TRANSIT =
      TravelMode._(4, _omitEnumNames ? '' : 'TRAVEL_MODE_TRANSIT');

  static const $core.List<TravelMode> values = <TravelMode>[
    TRAVEL_MODE_UNSPECIFIED,
    TRAVEL_MODE_WALK,
    TRAVEL_MODE_BICYCLE,
    TRAVEL_MODE_DRIVE,
    TRAVEL_MODE_TRANSIT,
  ];

  static final $core.List<TravelMode?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static TravelMode? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TravelMode._(super.value, super.name);
}

class TripStatus extends $pb.ProtobufEnum {
  static const TripStatus TRIP_STATUS_UNSPECIFIED =
      TripStatus._(0, _omitEnumNames ? '' : 'TRIP_STATUS_UNSPECIFIED');
  static const TripStatus TRIP_STATUS_ACTIVE =
      TripStatus._(1, _omitEnumNames ? '' : 'TRIP_STATUS_ACTIVE');
  static const TripStatus TRIP_STATUS_ARRIVED =
      TripStatus._(2, _omitEnumNames ? '' : 'TRIP_STATUS_ARRIVED');
  static const TripStatus TRIP_STATUS_CANCELLED =
      TripStatus._(3, _omitEnumNames ? '' : 'TRIP_STATUS_CANCELLED');

  static const $core.List<TripStatus> values = <TripStatus>[
    TRIP_STATUS_UNSPECIFIED,
    TRIP_STATUS_ACTIVE,
    TRIP_STATUS_ARRIVED,
    TRIP_STATUS_CANCELLED,
  ];

  static final $core.List<TripStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static TripStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TripStatus._(super.value, super.name);
}

class AlertTrigger extends $pb.ProtobufEnum {
  static const AlertTrigger ALERT_TRIGGER_UNSPECIFIED =
      AlertTrigger._(0, _omitEnumNames ? '' : 'ALERT_TRIGGER_UNSPECIFIED');
  static const AlertTrigger ALERT_TRIGGER_ARRIVE =
      AlertTrigger._(1, _omitEnumNames ? '' : 'ALERT_TRIGGER_ARRIVE');
  static const AlertTrigger ALERT_TRIGGER_LEAVE =
      AlertTrigger._(2, _omitEnumNames ? '' : 'ALERT_TRIGGER_LEAVE');

  static const $core.List<AlertTrigger> values = <AlertTrigger>[
    ALERT_TRIGGER_UNSPECIFIED,
    ALERT_TRIGGER_ARRIVE,
    ALERT_TRIGGER_LEAVE,
  ];

  static final $core.List<AlertTrigger?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static AlertTrigger? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AlertTrigger._(super.value, super.name);
}

class AlertStatus extends $pb.ProtobufEnum {
  static const AlertStatus ALERT_STATUS_UNSPECIFIED =
      AlertStatus._(0, _omitEnumNames ? '' : 'ALERT_STATUS_UNSPECIFIED');
  static const AlertStatus ALERT_STATUS_PENDING_APPROVAL =
      AlertStatus._(1, _omitEnumNames ? '' : 'ALERT_STATUS_PENDING_APPROVAL');
  static const AlertStatus ALERT_STATUS_ACTIVE =
      AlertStatus._(2, _omitEnumNames ? '' : 'ALERT_STATUS_ACTIVE');
  static const AlertStatus ALERT_STATUS_DECLINED =
      AlertStatus._(3, _omitEnumNames ? '' : 'ALERT_STATUS_DECLINED');

  /// A one-time alert that already fired.
  static const AlertStatus ALERT_STATUS_FIRED =
      AlertStatus._(4, _omitEnumNames ? '' : 'ALERT_STATUS_FIRED');
  static const AlertStatus ALERT_STATUS_EXPIRED =
      AlertStatus._(5, _omitEnumNames ? '' : 'ALERT_STATUS_EXPIRED');

  static const $core.List<AlertStatus> values = <AlertStatus>[
    ALERT_STATUS_UNSPECIFIED,
    ALERT_STATUS_PENDING_APPROVAL,
    ALERT_STATUS_ACTIVE,
    ALERT_STATUS_DECLINED,
    ALERT_STATUS_FIRED,
    ALERT_STATUS_EXPIRED,
  ];

  static final $core.List<AlertStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static AlertStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AlertStatus._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
