// This is a generated file - do not edit.
//
// Generated from tokuly/geo/v1/geo.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:fixnum/fixnum.dart' as $fixnum;
import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $1;

import '../../common/v1/common.pb.dart' as $0;
import '../../identity/v1/identity.pb.dart' as $2;
import 'geo.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'geo.pbenum.dart';

/// One device reading.
class LocationSample extends $pb.GeneratedMessage {
  factory LocationSample({
    $0.LatLng? position,
    $core.double? accuracyMeters,
    $core.double? altitudeMeters,
    $core.double? speedMps,
    $core.double? headingDegrees,
    $1.Timestamp? recordedAt,
    $core.int? batteryPercent,
    $core.bool? charging,
    Activity? activity,
    $core.bool? mocked,
    $core.bool? foreground,
    $fixnum.Int64? sequence,
  }) {
    final result = LocationSample._();
    if (position != null) result.position = position;
    if (accuracyMeters != null) result.accuracyMeters = accuracyMeters;
    if (altitudeMeters != null) result.altitudeMeters = altitudeMeters;
    if (speedMps != null) result.speedMps = speedMps;
    if (headingDegrees != null) result.headingDegrees = headingDegrees;
    if (recordedAt != null) result.recordedAt = recordedAt;
    if (batteryPercent != null) result.batteryPercent = batteryPercent;
    if (charging != null) result.charging = charging;
    if (activity != null) result.activity = activity;
    if (mocked != null) result.mocked = mocked;
    if (foreground != null) result.foreground = foreground;
    if (sequence != null) result.sequence = sequence;
    return result;
  }

  LocationSample._();

  factory LocationSample.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LocationSample()..mergeFromBuffer(data, registry);
  factory LocationSample.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LocationSample()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LocationSample',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: LocationSample.$_createMessage)
    ..aOM<$0.LatLng>(1, _omitFieldNames ? '' : 'position',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(2, _omitFieldNames ? '' : 'accuracyMeters')
    ..aD(3, _omitFieldNames ? '' : 'altitudeMeters')
    ..aD(4, _omitFieldNames ? '' : 'speedMps')
    ..aD(5, _omitFieldNames ? '' : 'headingDegrees')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'recordedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(7, _omitFieldNames ? '' : 'batteryPercent')
    ..aOB(8, _omitFieldNames ? '' : 'charging')
    ..aE<Activity>(9, _omitFieldNames ? '' : 'activity',
        enumValues: Activity.values)
    ..aOB(10, _omitFieldNames ? '' : 'mocked')
    ..aOB(11, _omitFieldNames ? '' : 'foreground')
    ..a<$fixnum.Int64>(
        12, _omitFieldNames ? '' : 'sequence', $pb.PbFieldType.OU6,
        defaultOrMaker: $fixnum.Int64.ZERO)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LocationSample clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LocationSample copyWith(void Function(LocationSample) updates) =>
      super.copyWith((message) => updates(message as LocationSample))
          as LocationSample;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LocationSample() / LocationSample.new instead')
  static LocationSample create() => LocationSample._();
  static $pb.GeneratedMessage $_createMessage() => LocationSample._();
  @$core.override
  LocationSample createEmptyInstance() => LocationSample._();
  @$core.pragma('dart2js:noInline')
  static LocationSample getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LocationSample>(
          LocationSample.$_createMessage);
  static LocationSample? _defaultInstance;

  @$pb.TagNumber(1)
  $0.LatLng get position => $_getN(0);
  @$pb.TagNumber(1)
  set position($0.LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPosition() => $_has(0);
  @$pb.TagNumber(1)
  void clearPosition() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LatLng ensurePosition() => $_ensure(0);

  /// Horizontal accuracy radius (68%).
  @$pb.TagNumber(2)
  $core.double get accuracyMeters => $_getN(1);
  @$pb.TagNumber(2)
  set accuracyMeters($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAccuracyMeters() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccuracyMeters() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.double get altitudeMeters => $_getN(2);
  @$pb.TagNumber(3)
  set altitudeMeters($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAltitudeMeters() => $_has(2);
  @$pb.TagNumber(3)
  void clearAltitudeMeters() => $_clearField(3);

  /// Ground speed in m/s.
  @$pb.TagNumber(4)
  $core.double get speedMps => $_getN(3);
  @$pb.TagNumber(4)
  set speedMps($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSpeedMps() => $_has(3);
  @$pb.TagNumber(4)
  void clearSpeedMps() => $_clearField(4);

  /// Direction of travel, degrees clockwise from north.
  @$pb.TagNumber(5)
  $core.double get headingDegrees => $_getN(4);
  @$pb.TagNumber(5)
  set headingDegrees($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHeadingDegrees() => $_has(4);
  @$pb.TagNumber(5)
  void clearHeadingDegrees() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get recordedAt => $_getN(5);
  @$pb.TagNumber(6)
  set recordedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasRecordedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearRecordedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureRecordedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.int get batteryPercent => $_getIZ(6);
  @$pb.TagNumber(7)
  set batteryPercent($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasBatteryPercent() => $_has(6);
  @$pb.TagNumber(7)
  void clearBatteryPercent() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get charging => $_getBF(7);
  @$pb.TagNumber(8)
  set charging($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasCharging() => $_has(7);
  @$pb.TagNumber(8)
  void clearCharging() => $_clearField(8);

  @$pb.TagNumber(9)
  Activity get activity => $_getN(8);
  @$pb.TagNumber(9)
  set activity(Activity value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasActivity() => $_has(8);
  @$pb.TagNumber(9)
  void clearActivity() => $_clearField(9);

  /// The OS reported a mock/simulated location.
  @$pb.TagNumber(10)
  $core.bool get mocked => $_getBF(9);
  @$pb.TagNumber(10)
  set mocked($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasMocked() => $_has(9);
  @$pb.TagNumber(10)
  void clearMocked() => $_clearField(10);

  /// The app was in the foreground when the sample was taken.
  @$pb.TagNumber(11)
  $core.bool get foreground => $_getBF(10);
  @$pb.TagNumber(11)
  set foreground($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasForeground() => $_has(10);
  @$pb.TagNumber(11)
  void clearForeground() => $_clearField(11);

  /// This device's running number: larger for every sample and stop it
  /// sends, whatever its clock does (see `StopSharingRequest.sequence`).
  /// 0 means none.
  @$pb.TagNumber(12)
  $fixnum.Int64 get sequence => $_getI64(11);
  @$pb.TagNumber(12)
  set sequence($fixnum.Int64 value) => $_setInt64(11, value);
  @$pb.TagNumber(12)
  $core.bool hasSequence() => $_has(11);
  @$pb.TagNumber(12)
  void clearSequence() => $_clearField(12);
}

class ReportLocationsRequest extends $pb.GeneratedMessage {
  factory ReportLocationsRequest({
    $core.Iterable<LocationSample>? samples,
  }) {
    final result = ReportLocationsRequest._();
    if (samples != null) result.samples.addAll(samples);
    return result;
  }

  ReportLocationsRequest._();

  factory ReportLocationsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportLocationsRequest()..mergeFromBuffer(data, registry);
  factory ReportLocationsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportLocationsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReportLocationsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ReportLocationsRequest.$_createMessage)
    ..pPM<LocationSample>(1, _omitFieldNames ? '' : 'samples',
        subBuilder: LocationSample.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportLocationsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportLocationsRequest copyWith(
          void Function(ReportLocationsRequest) updates) =>
      super.copyWith((message) => updates(message as ReportLocationsRequest))
          as ReportLocationsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReportLocationsRequest() / ReportLocationsRequest.new instead')
  static ReportLocationsRequest create() => ReportLocationsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReportLocationsRequest._();
  @$core.override
  ReportLocationsRequest createEmptyInstance() => ReportLocationsRequest._();
  @$core.pragma('dart2js:noInline')
  static ReportLocationsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReportLocationsRequest>(
          ReportLocationsRequest.$_createMessage);
  static ReportLocationsRequest? _defaultInstance;

  /// Oldest first. Up to 500 per call.
  @$pb.TagNumber(1)
  $pb.PbList<LocationSample> get samples => $_getList(0);
}

class ReportLocationsResponse extends $pb.GeneratedMessage {
  factory ReportLocationsResponse({
    $core.int? movingIntervalSeconds,
    $core.int? stationaryIntervalSeconds,
    $core.int? acceptedCount,
  }) {
    final result = ReportLocationsResponse._();
    if (movingIntervalSeconds != null)
      result.movingIntervalSeconds = movingIntervalSeconds;
    if (stationaryIntervalSeconds != null)
      result.stationaryIntervalSeconds = stationaryIntervalSeconds;
    if (acceptedCount != null) result.acceptedCount = acceptedCount;
    return result;
  }

  ReportLocationsResponse._();

  factory ReportLocationsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportLocationsResponse()..mergeFromBuffer(data, registry);
  factory ReportLocationsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReportLocationsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReportLocationsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ReportLocationsResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'movingIntervalSeconds')
    ..aI(2, _omitFieldNames ? '' : 'stationaryIntervalSeconds')
    ..aI(3, _omitFieldNames ? '' : 'acceptedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportLocationsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReportLocationsResponse copyWith(
          void Function(ReportLocationsResponse) updates) =>
      super.copyWith((message) => updates(message as ReportLocationsResponse))
          as ReportLocationsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReportLocationsResponse() / ReportLocationsResponse.new instead')
  static ReportLocationsResponse create() => ReportLocationsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReportLocationsResponse._();
  @$core.override
  ReportLocationsResponse createEmptyInstance() => ReportLocationsResponse._();
  @$core.pragma('dart2js:noInline')
  static ReportLocationsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReportLocationsResponse>(
          ReportLocationsResponse.$_createMessage);
  static ReportLocationsResponse? _defaultInstance;

  /// Server hint for the next upload interval while moving / still.
  @$pb.TagNumber(1)
  $core.int get movingIntervalSeconds => $_getIZ(0);
  @$pb.TagNumber(1)
  set movingIntervalSeconds($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMovingIntervalSeconds() => $_has(0);
  @$pb.TagNumber(1)
  void clearMovingIntervalSeconds() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get stationaryIntervalSeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set stationaryIntervalSeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStationaryIntervalSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearStationaryIntervalSeconds() => $_clearField(2);

  /// How many of the uploaded samples were accepted. The rest were unusable,
  /// duplicates or older than a sample the server already had.
  @$pb.TagNumber(3)
  $core.int get acceptedCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set acceptedCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAcceptedCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearAcceptedCount() => $_clearField(3);
}

class StopSharingRequest extends $pb.GeneratedMessage {
  factory StopSharingRequest({
    $1.Timestamp? stoppedAt,
    $fixnum.Int64? sequence,
  }) {
    final result = StopSharingRequest._();
    if (stoppedAt != null) result.stoppedAt = stoppedAt;
    if (sequence != null) result.sequence = sequence;
    return result;
  }

  StopSharingRequest._();

  factory StopSharingRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StopSharingRequest()..mergeFromBuffer(data, registry);
  factory StopSharingRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StopSharingRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StopSharingRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: StopSharingRequest.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'stoppedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..a<$fixnum.Int64>(
        2, _omitFieldNames ? '' : 'sequence', $pb.PbFieldType.OU6,
        defaultOrMaker: $fixnum.Int64.ZERO)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StopSharingRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StopSharingRequest copyWith(void Function(StopSharingRequest) updates) =>
      super.copyWith((message) => updates(message as StopSharingRequest))
          as StopSharingRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StopSharingRequest() / StopSharingRequest.new instead')
  static StopSharingRequest create() => StopSharingRequest._();
  static $pb.GeneratedMessage $_createMessage() => StopSharingRequest._();
  @$core.override
  StopSharingRequest createEmptyInstance() => StopSharingRequest._();
  @$core.pragma('dart2js:noInline')
  static StopSharingRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StopSharingRequest>(
          StopSharingRequest.$_createMessage);
  static StopSharingRequest? _defaultInstance;

  /// When the device stopped, by the same clock its samples' `recorded_at`
  /// come from: samples recorded at or before it are dropped (see
  /// ReportLocations). Comparing device time with device time is what keeps
  /// a skewed device clock harmless. Missing means the server's receive time,
  /// which a device clock running behind the server's turns into a short
  /// wait before sharing can resume; such a stop always pauses, as it cannot
  /// be ordered against another device's samples. Values more than two minutes ahead of
  /// the server are taken as the server's time plus two minutes.
  @$pb.TagNumber(1)
  $1.Timestamp get stoppedAt => $_getN(0);
  @$pb.TagNumber(1)
  set stoppedAt($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStoppedAt() => $_has(0);
  @$pb.TagNumber(1)
  void clearStoppedAt() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureStoppedAt() => $_ensure(0);

  /// The device's running number at the stop (`LocationSample.sequence`):
  /// above every sample it sent before, below every sample it sends after.
  /// Samples of this session numbered at or below it are dropped, whatever
  /// their times say: a clock that went back cannot let one through. 0 means
  /// none.
  @$pb.TagNumber(2)
  $fixnum.Int64 get sequence => $_getI64(1);
  @$pb.TagNumber(2)
  set sequence($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSequence() => $_has(1);
  @$pb.TagNumber(2)
  void clearSequence() => $_clearField(2);
}

class StopSharingResponse extends $pb.GeneratedMessage {
  factory StopSharingResponse() => StopSharingResponse._();

  StopSharingResponse._();

  factory StopSharingResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StopSharingResponse()..mergeFromBuffer(data, registry);
  factory StopSharingResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StopSharingResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StopSharingResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: StopSharingResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StopSharingResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StopSharingResponse copyWith(void Function(StopSharingResponse) updates) =>
      super.copyWith((message) => updates(message as StopSharingResponse))
          as StopSharingResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use StopSharingResponse() / StopSharingResponse.new instead')
  static StopSharingResponse create() => StopSharingResponse._();
  static $pb.GeneratedMessage $_createMessage() => StopSharingResponse._();
  @$core.override
  StopSharingResponse createEmptyInstance() => StopSharingResponse._();
  @$core.pragma('dart2js:noInline')
  static StopSharingResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StopSharingResponse>(
          StopSharingResponse.$_createMessage);
  static StopSharingResponse? _defaultInstance;
}

/// A friend's position as the caller is allowed to see it.
class FriendLocation extends $pb.GeneratedMessage {
  factory FriendLocation({
    $core.String? userId,
    $0.LatLng? position,
    $core.double? accuracyMeters,
    $core.double? speedMps,
    $core.double? headingDegrees,
    $1.Timestamp? recordedAt,
    $core.int? batteryPercent,
    $core.bool? charging,
    Activity? activity,
    GhostMode? precision,
    $1.Timestamp? stationarySince,
    PlaceLabel? placeLabel,
    $core.String? placeName,
    $core.String? placeEmoji,
    $core.String? locality,
    $core.String? countryCode,
    $core.bool? online,
    $core.bool? sleeping,
    $1.Timestamp? sleepingSince,
    $core.String? timeZone,
    $core.double? temperatureCelsius,
    $core.String? weatherIcon,
    $2.Status? status,
    $core.String? tripId,
    $core.bool? sharingPaused,
  }) {
    final result = FriendLocation._();
    if (userId != null) result.userId = userId;
    if (position != null) result.position = position;
    if (accuracyMeters != null) result.accuracyMeters = accuracyMeters;
    if (speedMps != null) result.speedMps = speedMps;
    if (headingDegrees != null) result.headingDegrees = headingDegrees;
    if (recordedAt != null) result.recordedAt = recordedAt;
    if (batteryPercent != null) result.batteryPercent = batteryPercent;
    if (charging != null) result.charging = charging;
    if (activity != null) result.activity = activity;
    if (precision != null) result.precision = precision;
    if (stationarySince != null) result.stationarySince = stationarySince;
    if (placeLabel != null) result.placeLabel = placeLabel;
    if (placeName != null) result.placeName = placeName;
    if (placeEmoji != null) result.placeEmoji = placeEmoji;
    if (locality != null) result.locality = locality;
    if (countryCode != null) result.countryCode = countryCode;
    if (online != null) result.online = online;
    if (sleeping != null) result.sleeping = sleeping;
    if (sleepingSince != null) result.sleepingSince = sleepingSince;
    if (timeZone != null) result.timeZone = timeZone;
    if (temperatureCelsius != null)
      result.temperatureCelsius = temperatureCelsius;
    if (weatherIcon != null) result.weatherIcon = weatherIcon;
    if (status != null) result.status = status;
    if (tripId != null) result.tripId = tripId;
    if (sharingPaused != null) result.sharingPaused = sharingPaused;
    return result;
  }

  FriendLocation._();

  factory FriendLocation.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendLocation()..mergeFromBuffer(data, registry);
  factory FriendLocation.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FriendLocation()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FriendLocation',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: FriendLocation.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.LatLng>(2, _omitFieldNames ? '' : 'position',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(3, _omitFieldNames ? '' : 'accuracyMeters')
    ..aD(4, _omitFieldNames ? '' : 'speedMps')
    ..aD(5, _omitFieldNames ? '' : 'headingDegrees')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'recordedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(7, _omitFieldNames ? '' : 'batteryPercent')
    ..aOB(8, _omitFieldNames ? '' : 'charging')
    ..aE<Activity>(9, _omitFieldNames ? '' : 'activity',
        enumValues: Activity.values)
    ..aE<GhostMode>(10, _omitFieldNames ? '' : 'precision',
        enumValues: GhostMode.values)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'stationarySince',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aE<PlaceLabel>(12, _omitFieldNames ? '' : 'placeLabel',
        enumValues: PlaceLabel.values)
    ..aOS(13, _omitFieldNames ? '' : 'placeName')
    ..aOS(14, _omitFieldNames ? '' : 'placeEmoji')
    ..aOS(15, _omitFieldNames ? '' : 'locality')
    ..aOS(16, _omitFieldNames ? '' : 'countryCode')
    ..aOB(17, _omitFieldNames ? '' : 'online')
    ..aOB(18, _omitFieldNames ? '' : 'sleeping')
    ..aOM<$1.Timestamp>(19, _omitFieldNames ? '' : 'sleepingSince',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(20, _omitFieldNames ? '' : 'timeZone')
    ..aD(21, _omitFieldNames ? '' : 'temperatureCelsius')
    ..aOS(22, _omitFieldNames ? '' : 'weatherIcon')
    ..aOM<$2.Status>(23, _omitFieldNames ? '' : 'status',
        subBuilder: $2.Status.$_createMessage)
    ..aOS(24, _omitFieldNames ? '' : 'tripId')
    ..aOB(25, _omitFieldNames ? '' : 'sharingPaused')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendLocation clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FriendLocation copyWith(void Function(FriendLocation) updates) =>
      super.copyWith((message) => updates(message as FriendLocation))
          as FriendLocation;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FriendLocation() / FriendLocation.new instead')
  static FriendLocation create() => FriendLocation._();
  static $pb.GeneratedMessage $_createMessage() => FriendLocation._();
  @$core.override
  FriendLocation createEmptyInstance() => FriendLocation._();
  @$core.pragma('dart2js:noInline')
  static FriendLocation getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FriendLocation>(
          FriendLocation.$_createMessage);
  static FriendLocation? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LatLng get position => $_getN(1);
  @$pb.TagNumber(2)
  set position($0.LatLng value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPosition() => $_has(1);
  @$pb.TagNumber(2)
  void clearPosition() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LatLng ensurePosition() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.double get accuracyMeters => $_getN(2);
  @$pb.TagNumber(3)
  set accuracyMeters($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAccuracyMeters() => $_has(2);
  @$pb.TagNumber(3)
  void clearAccuracyMeters() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.double get speedMps => $_getN(3);
  @$pb.TagNumber(4)
  set speedMps($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSpeedMps() => $_has(3);
  @$pb.TagNumber(4)
  void clearSpeedMps() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.double get headingDegrees => $_getN(4);
  @$pb.TagNumber(5)
  set headingDegrees($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHeadingDegrees() => $_has(4);
  @$pb.TagNumber(5)
  void clearHeadingDegrees() => $_clearField(5);

  /// When the device recorded this position. Old values mean a stale pin.
  @$pb.TagNumber(6)
  $1.Timestamp get recordedAt => $_getN(5);
  @$pb.TagNumber(6)
  set recordedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasRecordedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearRecordedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureRecordedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.int get batteryPercent => $_getIZ(6);
  @$pb.TagNumber(7)
  set batteryPercent($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasBatteryPercent() => $_has(6);
  @$pb.TagNumber(7)
  void clearBatteryPercent() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get charging => $_getBF(7);
  @$pb.TagNumber(8)
  set charging($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasCharging() => $_has(7);
  @$pb.TagNumber(8)
  void clearCharging() => $_clearField(8);

  @$pb.TagNumber(9)
  Activity get activity => $_getN(8);
  @$pb.TagNumber(9)
  set activity(Activity value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasActivity() => $_has(8);
  @$pb.TagNumber(9)
  void clearActivity() => $_clearField(9);

  /// PRECISE or BLURRED. FROZEN is never revealed: a frozen pin just looks stale.
  @$pb.TagNumber(10)
  GhostMode get precision => $_getN(9);
  @$pb.TagNumber(10)
  set precision(GhostMode value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasPrecision() => $_has(9);
  @$pb.TagNumber(10)
  void clearPrecision() => $_clearField(10);

  /// Since when they have been in this spot (time on the spot).
  @$pb.TagNumber(11)
  $1.Timestamp get stationarySince => $_getN(10);
  @$pb.TagNumber(11)
  set stationarySince($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasStationarySince() => $_has(10);
  @$pb.TagNumber(11)
  void clearStationarySince() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureStationarySince() => $_ensure(10);

  /// Badge for home/work/school; the address itself is never shared.
  @$pb.TagNumber(12)
  PlaceLabel get placeLabel => $_getN(11);
  @$pb.TagNumber(12)
  set placeLabel(PlaceLabel value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasPlaceLabel() => $_has(11);
  @$pb.TagNumber(12)
  void clearPlaceLabel() => $_clearField(12);

  /// Name of a custom or public place they are at, when shared.
  @$pb.TagNumber(13)
  $core.String get placeName => $_getSZ(12);
  @$pb.TagNumber(13)
  set placeName($core.String value) => $_setString(12, value);
  @$pb.TagNumber(13)
  $core.bool hasPlaceName() => $_has(12);
  @$pb.TagNumber(13)
  void clearPlaceName() => $_clearField(13);

  @$pb.TagNumber(14)
  $core.String get placeEmoji => $_getSZ(13);
  @$pb.TagNumber(14)
  set placeEmoji($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasPlaceEmoji() => $_has(13);
  @$pb.TagNumber(14)
  void clearPlaceEmoji() => $_clearField(14);

  /// Coarse area name, e.g. "渋谷区" or "Shibuya, Tokyo".
  @$pb.TagNumber(15)
  $core.String get locality => $_getSZ(14);
  @$pb.TagNumber(15)
  set locality($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasLocality() => $_has(14);
  @$pb.TagNumber(15)
  void clearLocality() => $_clearField(15);

  /// ISO 3166-1 alpha-2 country code of the position.
  @$pb.TagNumber(16)
  $core.String get countryCode => $_getSZ(15);
  @$pb.TagNumber(16)
  set countryCode($core.String value) => $_setString(15, value);
  @$pb.TagNumber(16)
  $core.bool hasCountryCode() => $_has(15);
  @$pb.TagNumber(16)
  void clearCountryCode() => $_clearField(16);

  /// App is open right now (green halo).
  @$pb.TagNumber(17)
  $core.bool get online => $_getBF(16);
  @$pb.TagNumber(17)
  set online($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasOnline() => $_has(16);
  @$pb.TagNumber(17)
  void clearOnline() => $_clearField(17);

  /// Asleep (inferred from night-time stillness and inactivity).
  @$pb.TagNumber(18)
  $core.bool get sleeping => $_getBF(17);
  @$pb.TagNumber(18)
  set sleeping($core.bool value) => $_setBool(17, value);
  @$pb.TagNumber(18)
  $core.bool hasSleeping() => $_has(17);
  @$pb.TagNumber(18)
  void clearSleeping() => $_clearField(18);

  @$pb.TagNumber(19)
  $1.Timestamp get sleepingSince => $_getN(18);
  @$pb.TagNumber(19)
  set sleepingSince($1.Timestamp value) => $_setField(19, value);
  @$pb.TagNumber(19)
  $core.bool hasSleepingSince() => $_has(18);
  @$pb.TagNumber(19)
  void clearSleepingSince() => $_clearField(19);
  @$pb.TagNumber(19)
  $1.Timestamp ensureSleepingSince() => $_ensure(18);

  /// IANA time zone at the position, for showing local time.
  @$pb.TagNumber(20)
  $core.String get timeZone => $_getSZ(19);
  @$pb.TagNumber(20)
  set timeZone($core.String value) => $_setString(19, value);
  @$pb.TagNumber(20)
  $core.bool hasTimeZone() => $_has(19);
  @$pb.TagNumber(20)
  void clearTimeZone() => $_clearField(20);

  /// Current weather at the position, when a weather provider is configured.
  @$pb.TagNumber(21)
  $core.double get temperatureCelsius => $_getN(20);
  @$pb.TagNumber(21)
  set temperatureCelsius($core.double value) => $_setDouble(20, value);
  @$pb.TagNumber(21)
  $core.bool hasTemperatureCelsius() => $_has(20);
  @$pb.TagNumber(21)
  void clearTemperatureCelsius() => $_clearField(21);

  @$pb.TagNumber(22)
  $core.String get weatherIcon => $_getSZ(21);
  @$pb.TagNumber(22)
  set weatherIcon($core.String value) => $_setString(21, value);
  @$pb.TagNumber(22)
  $core.bool hasWeatherIcon() => $_has(21);
  @$pb.TagNumber(22)
  void clearWeatherIcon() => $_clearField(22);

  /// Short status emoji shown next to the pin.
  @$pb.TagNumber(23)
  $2.Status get status => $_getN(22);
  @$pb.TagNumber(23)
  set status($2.Status value) => $_setField(23, value);
  @$pb.TagNumber(23)
  $core.bool hasStatus() => $_has(22);
  @$pb.TagNumber(23)
  void clearStatus() => $_clearField(23);
  @$pb.TagNumber(23)
  $2.Status ensureStatus() => $_ensure(22);

  /// Active trip ("on my way"), if shared with the caller.
  @$pb.TagNumber(24)
  $core.String get tripId => $_getSZ(23);
  @$pb.TagNumber(24)
  set tripId($core.String value) => $_setString(23, value);
  @$pb.TagNumber(24)
  $core.bool hasTripId() => $_has(23);
  @$pb.TagNumber(24)
  void clearTripId() => $_clearField(24);

  /// The device said it stopped sharing (StopSharing): the pin stays where it
  /// was and is stale whatever `recorded_at` says.
  @$pb.TagNumber(25)
  $core.bool get sharingPaused => $_getBF(24);
  @$pb.TagNumber(25)
  set sharingPaused($core.bool value) => $_setBool(24, value);
  @$pb.TagNumber(25)
  $core.bool hasSharingPaused() => $_has(24);
  @$pb.TagNumber(25)
  void clearSharingPaused() => $_clearField(25);
}

class ListFriendLocationsRequest extends $pb.GeneratedMessage {
  factory ListFriendLocationsRequest() => ListFriendLocationsRequest._();

  ListFriendLocationsRequest._();

  factory ListFriendLocationsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendLocationsRequest()..mergeFromBuffer(data, registry);
  factory ListFriendLocationsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendLocationsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendLocationsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListFriendLocationsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendLocationsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendLocationsRequest copyWith(
          void Function(ListFriendLocationsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendLocationsRequest))
          as ListFriendLocationsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendLocationsRequest() / ListFriendLocationsRequest.new instead')
  static ListFriendLocationsRequest create() => ListFriendLocationsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendLocationsRequest._();
  @$core.override
  ListFriendLocationsRequest createEmptyInstance() =>
      ListFriendLocationsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendLocationsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendLocationsRequest>(
          ListFriendLocationsRequest.$_createMessage);
  static ListFriendLocationsRequest? _defaultInstance;
}

class ListFriendLocationsResponse extends $pb.GeneratedMessage {
  factory ListFriendLocationsResponse({
    $core.Iterable<FriendLocation>? locations,
    $1.Timestamp? serverTime,
    $fixnum.Int64? removalSequence,
  }) {
    final result = ListFriendLocationsResponse._();
    if (locations != null) result.locations.addAll(locations);
    if (serverTime != null) result.serverTime = serverTime;
    if (removalSequence != null) result.removalSequence = removalSequence;
    return result;
  }

  ListFriendLocationsResponse._();

  factory ListFriendLocationsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendLocationsResponse()..mergeFromBuffer(data, registry);
  factory ListFriendLocationsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendLocationsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendLocationsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListFriendLocationsResponse.$_createMessage)
    ..pPM<FriendLocation>(1, _omitFieldNames ? '' : 'locations',
        subBuilder: FriendLocation.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'removalSequence')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendLocationsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendLocationsResponse copyWith(
          void Function(ListFriendLocationsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListFriendLocationsResponse))
          as ListFriendLocationsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendLocationsResponse() / ListFriendLocationsResponse.new instead')
  static ListFriendLocationsResponse create() =>
      ListFriendLocationsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendLocationsResponse._();
  @$core.override
  ListFriendLocationsResponse createEmptyInstance() =>
      ListFriendLocationsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendLocationsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendLocationsResponse>(
          ListFriendLocationsResponse.$_createMessage);
  static ListFriendLocationsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FriendLocation> get locations => $_getList(0);

  @$pb.TagNumber(2)
  $1.Timestamp get serverTime => $_getN(1);
  @$pb.TagNumber(2)
  set serverTime($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasServerTime() => $_has(1);
  @$pb.TagNumber(2)
  void clearServerTime() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureServerTime() => $_ensure(1);

  /// How many changes to who is on the map the caller had been sent when
  /// this snapshot was read (see `GeoEvent.removal_sequence`). A change
  /// numbered higher came after it: a snapshot that answers late neither
  /// brings back a user removed since nor drops one who appeared since.
  @$pb.TagNumber(3)
  $fixnum.Int64 get removalSequence => $_getI64(2);
  @$pb.TagNumber(3)
  set removalSequence($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRemovalSequence() => $_has(2);
  @$pb.TagNumber(3)
  void clearRemovalSequence() => $_clearField(3);
}

class WatchFriendLocationsRequest extends $pb.GeneratedMessage {
  factory WatchFriendLocationsRequest() => WatchFriendLocationsRequest._();

  WatchFriendLocationsRequest._();

  factory WatchFriendLocationsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchFriendLocationsRequest()..mergeFromBuffer(data, registry);
  factory WatchFriendLocationsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchFriendLocationsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchFriendLocationsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: WatchFriendLocationsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchFriendLocationsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchFriendLocationsRequest copyWith(
          void Function(WatchFriendLocationsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as WatchFriendLocationsRequest))
          as WatchFriendLocationsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WatchFriendLocationsRequest() / WatchFriendLocationsRequest.new instead')
  static WatchFriendLocationsRequest create() =>
      WatchFriendLocationsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      WatchFriendLocationsRequest._();
  @$core.override
  WatchFriendLocationsRequest createEmptyInstance() =>
      WatchFriendLocationsRequest._();
  @$core.pragma('dart2js:noInline')
  static WatchFriendLocationsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WatchFriendLocationsRequest>(
          WatchFriendLocationsRequest.$_createMessage);
  static WatchFriendLocationsRequest? _defaultInstance;
}

enum WatchFriendLocationsResponse_Update {
  snapshot,
  location,
  removedUserId,
  notSet
}

class WatchFriendLocationsResponse extends $pb.GeneratedMessage {
  factory WatchFriendLocationsResponse({
    ListFriendLocationsResponse? snapshot,
    FriendLocation? location,
    $core.String? removedUserId,
  }) {
    final result = WatchFriendLocationsResponse._();
    if (snapshot != null) result.snapshot = snapshot;
    if (location != null) result.location = location;
    if (removedUserId != null) result.removedUserId = removedUserId;
    return result;
  }

  WatchFriendLocationsResponse._();

  factory WatchFriendLocationsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchFriendLocationsResponse()..mergeFromBuffer(data, registry);
  factory WatchFriendLocationsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchFriendLocationsResponse()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, WatchFriendLocationsResponse_Update>
      _WatchFriendLocationsResponse_UpdateByTag = {
    1: WatchFriendLocationsResponse_Update.snapshot,
    2: WatchFriendLocationsResponse_Update.location,
    3: WatchFriendLocationsResponse_Update.removedUserId,
    0: WatchFriendLocationsResponse_Update.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchFriendLocationsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: WatchFriendLocationsResponse.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOM<ListFriendLocationsResponse>(1, _omitFieldNames ? '' : 'snapshot',
        subBuilder: ListFriendLocationsResponse.$_createMessage)
    ..aOM<FriendLocation>(2, _omitFieldNames ? '' : 'location',
        subBuilder: FriendLocation.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'removedUserId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchFriendLocationsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchFriendLocationsResponse copyWith(
          void Function(WatchFriendLocationsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as WatchFriendLocationsResponse))
          as WatchFriendLocationsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WatchFriendLocationsResponse() / WatchFriendLocationsResponse.new instead')
  static WatchFriendLocationsResponse create() =>
      WatchFriendLocationsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      WatchFriendLocationsResponse._();
  @$core.override
  WatchFriendLocationsResponse createEmptyInstance() =>
      WatchFriendLocationsResponse._();
  @$core.pragma('dart2js:noInline')
  static WatchFriendLocationsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WatchFriendLocationsResponse>(
          WatchFriendLocationsResponse.$_createMessage);
  static WatchFriendLocationsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  WatchFriendLocationsResponse_Update whichUpdate() =>
      _WatchFriendLocationsResponse_UpdateByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearUpdate() => $_clearField($_whichOneof(0));

  /// First message: full snapshot.
  @$pb.TagNumber(1)
  ListFriendLocationsResponse get snapshot => $_getN(0);
  @$pb.TagNumber(1)
  set snapshot(ListFriendLocationsResponse value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSnapshot() => $_has(0);
  @$pb.TagNumber(1)
  void clearSnapshot() => $_clearField(1);
  @$pb.TagNumber(1)
  ListFriendLocationsResponse ensureSnapshot() => $_ensure(0);

  @$pb.TagNumber(2)
  FriendLocation get location => $_getN(1);
  @$pb.TagNumber(2)
  set location(FriendLocation value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasLocation() => $_has(1);
  @$pb.TagNumber(2)
  void clearLocation() => $_clearField(2);
  @$pb.TagNumber(2)
  FriendLocation ensureLocation() => $_ensure(1);

  /// The user is no longer visible to the caller (unfriended, blocked).
  @$pb.TagNumber(3)
  $core.String get removedUserId => $_getSZ(2);
  @$pb.TagNumber(3)
  set removedUserId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRemovedUserId() => $_has(2);
  @$pb.TagNumber(3)
  void clearRemovedUserId() => $_clearField(3);
}

class GetMyLocationRequest extends $pb.GeneratedMessage {
  factory GetMyLocationRequest() => GetMyLocationRequest._();

  GetMyLocationRequest._();

  factory GetMyLocationRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMyLocationRequest()..mergeFromBuffer(data, registry);
  factory GetMyLocationRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMyLocationRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMyLocationRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetMyLocationRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMyLocationRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMyLocationRequest copyWith(void Function(GetMyLocationRequest) updates) =>
      super.copyWith((message) => updates(message as GetMyLocationRequest))
          as GetMyLocationRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMyLocationRequest() / GetMyLocationRequest.new instead')
  static GetMyLocationRequest create() => GetMyLocationRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetMyLocationRequest._();
  @$core.override
  GetMyLocationRequest createEmptyInstance() => GetMyLocationRequest._();
  @$core.pragma('dart2js:noInline')
  static GetMyLocationRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMyLocationRequest>(
          GetMyLocationRequest.$_createMessage);
  static GetMyLocationRequest? _defaultInstance;
}

class GetMyLocationResponse extends $pb.GeneratedMessage {
  factory GetMyLocationResponse({
    FriendLocation? location,
    $core.bool? sharing,
  }) {
    final result = GetMyLocationResponse._();
    if (location != null) result.location = location;
    if (sharing != null) result.sharing = sharing;
    return result;
  }

  GetMyLocationResponse._();

  factory GetMyLocationResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMyLocationResponse()..mergeFromBuffer(data, registry);
  factory GetMyLocationResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetMyLocationResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetMyLocationResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetMyLocationResponse.$_createMessage)
    ..aOM<FriendLocation>(1, _omitFieldNames ? '' : 'location',
        subBuilder: FriendLocation.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'sharing')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMyLocationResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetMyLocationResponse copyWith(
          void Function(GetMyLocationResponse) updates) =>
      super.copyWith((message) => updates(message as GetMyLocationResponse))
          as GetMyLocationResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetMyLocationResponse() / GetMyLocationResponse.new instead')
  static GetMyLocationResponse create() => GetMyLocationResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetMyLocationResponse._();
  @$core.override
  GetMyLocationResponse createEmptyInstance() => GetMyLocationResponse._();
  @$core.pragma('dart2js:noInline')
  static GetMyLocationResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetMyLocationResponse>(
          GetMyLocationResponse.$_createMessage);
  static GetMyLocationResponse? _defaultInstance;

  /// Unset when the server has no recent sample.
  @$pb.TagNumber(1)
  FriendLocation get location => $_getN(0);
  @$pb.TagNumber(1)
  set location(FriendLocation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasLocation() => $_has(0);
  @$pb.TagNumber(1)
  void clearLocation() => $_clearField(1);
  @$pb.TagNumber(1)
  FriendLocation ensureLocation() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.bool get sharing => $_getBF(1);
  @$pb.TagNumber(2)
  set sharing($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSharing() => $_has(1);
  @$pb.TagNumber(2)
  void clearSharing() => $_clearField(2);
}

class GhostSetting extends $pb.GeneratedMessage {
  factory GhostSetting({
    GhostMode? mode,
    $1.Timestamp? since,
    $1.Timestamp? until,
  }) {
    final result = GhostSetting._();
    if (mode != null) result.mode = mode;
    if (since != null) result.since = since;
    if (until != null) result.until = until;
    return result;
  }

  GhostSetting._();

  factory GhostSetting.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GhostSetting()..mergeFromBuffer(data, registry);
  factory GhostSetting.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GhostSetting()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GhostSetting',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GhostSetting.$_createMessage)
    ..aE<GhostMode>(1, _omitFieldNames ? '' : 'mode',
        enumValues: GhostMode.values)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'since',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'until',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GhostSetting clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GhostSetting copyWith(void Function(GhostSetting) updates) =>
      super.copyWith((message) => updates(message as GhostSetting))
          as GhostSetting;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GhostSetting() / GhostSetting.new instead')
  static GhostSetting create() => GhostSetting._();
  static $pb.GeneratedMessage $_createMessage() => GhostSetting._();
  @$core.override
  GhostSetting createEmptyInstance() => GhostSetting._();
  @$core.pragma('dart2js:noInline')
  static GhostSetting getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GhostSetting>(
          GhostSetting.$_createMessage);
  static GhostSetting? _defaultInstance;

  @$pb.TagNumber(1)
  GhostMode get mode => $_getN(0);
  @$pb.TagNumber(1)
  set mode(GhostMode value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMode() => $_has(0);
  @$pb.TagNumber(1)
  void clearMode() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.Timestamp get since => $_getN(1);
  @$pb.TagNumber(2)
  set since($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSince() => $_has(1);
  @$pb.TagNumber(2)
  void clearSince() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureSince() => $_ensure(1);

  /// Unset = until changed.
  @$pb.TagNumber(3)
  $1.Timestamp get until => $_getN(2);
  @$pb.TagNumber(3)
  set until($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUntil() => $_has(2);
  @$pb.TagNumber(3)
  void clearUntil() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureUntil() => $_ensure(2);
}

class GetGhostSettingsRequest extends $pb.GeneratedMessage {
  factory GetGhostSettingsRequest() => GetGhostSettingsRequest._();

  GetGhostSettingsRequest._();

  factory GetGhostSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGhostSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetGhostSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGhostSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetGhostSettingsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetGhostSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGhostSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGhostSettingsRequest copyWith(
          void Function(GetGhostSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetGhostSettingsRequest))
          as GetGhostSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetGhostSettingsRequest() / GetGhostSettingsRequest.new instead')
  static GetGhostSettingsRequest create() => GetGhostSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetGhostSettingsRequest._();
  @$core.override
  GetGhostSettingsRequest createEmptyInstance() => GetGhostSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetGhostSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetGhostSettingsRequest>(
          GetGhostSettingsRequest.$_createMessage);
  static GetGhostSettingsRequest? _defaultInstance;
}

class GetGhostSettingsResponse extends $pb.GeneratedMessage {
  factory GetGhostSettingsResponse({
    GhostSetting? everyone,
    $core.Iterable<$core.MapEntry<$core.String, GhostSetting>>? overrides,
  }) {
    final result = GetGhostSettingsResponse._();
    if (everyone != null) result.everyone = everyone;
    if (overrides != null) result.overrides.addEntries(overrides);
    return result;
  }

  GetGhostSettingsResponse._();

  factory GetGhostSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGhostSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetGhostSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetGhostSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetGhostSettingsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetGhostSettingsResponse.$_createMessage)
    ..aOM<GhostSetting>(1, _omitFieldNames ? '' : 'everyone',
        subBuilder: GhostSetting.$_createMessage)
    ..m<$core.String, GhostSetting>(2, _omitFieldNames ? '' : 'overrides',
        entryClassName: 'GetGhostSettingsResponse.OverridesEntry',
        keyFieldType: $pb.PbFieldType.OS,
        valueFieldType: $pb.PbFieldType.OM,
        valueCreator: GhostSetting.$_createMessage,
        valueDefaultOrMaker: GhostSetting.getDefault,
        packageName: const $pb.PackageName('tokuly.geo.v1'))
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGhostSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetGhostSettingsResponse copyWith(
          void Function(GetGhostSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetGhostSettingsResponse))
          as GetGhostSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetGhostSettingsResponse() / GetGhostSettingsResponse.new instead')
  static GetGhostSettingsResponse create() => GetGhostSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetGhostSettingsResponse._();
  @$core.override
  GetGhostSettingsResponse createEmptyInstance() =>
      GetGhostSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetGhostSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetGhostSettingsResponse>(
          GetGhostSettingsResponse.$_createMessage);
  static GetGhostSettingsResponse? _defaultInstance;

  /// Applies to every friend without an override.
  @$pb.TagNumber(1)
  GhostSetting get everyone => $_getN(0);
  @$pb.TagNumber(1)
  set everyone(GhostSetting value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasEveryone() => $_has(0);
  @$pb.TagNumber(1)
  void clearEveryone() => $_clearField(1);
  @$pb.TagNumber(1)
  GhostSetting ensureEveryone() => $_ensure(0);

  /// Per-friend overrides keyed by user ID.
  @$pb.TagNumber(2)
  $pb.PbMap<$core.String, GhostSetting> get overrides => $_getMap(1);
}

class SetGhostModeRequest extends $pb.GeneratedMessage {
  factory SetGhostModeRequest({
    $core.Iterable<$core.String>? userIds,
    GhostMode? mode,
    $core.int? durationSeconds,
  }) {
    final result = SetGhostModeRequest._();
    if (userIds != null) result.userIds.addAll(userIds);
    if (mode != null) result.mode = mode;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    return result;
  }

  SetGhostModeRequest._();

  factory SetGhostModeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetGhostModeRequest()..mergeFromBuffer(data, registry);
  factory SetGhostModeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetGhostModeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetGhostModeRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SetGhostModeRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'userIds')
    ..aE<GhostMode>(2, _omitFieldNames ? '' : 'mode',
        enumValues: GhostMode.values)
    ..aI(3, _omitFieldNames ? '' : 'durationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetGhostModeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetGhostModeRequest copyWith(void Function(SetGhostModeRequest) updates) =>
      super.copyWith((message) => updates(message as SetGhostModeRequest))
          as SetGhostModeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetGhostModeRequest() / SetGhostModeRequest.new instead')
  static SetGhostModeRequest create() => SetGhostModeRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetGhostModeRequest._();
  @$core.override
  SetGhostModeRequest createEmptyInstance() => SetGhostModeRequest._();
  @$core.pragma('dart2js:noInline')
  static SetGhostModeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetGhostModeRequest>(
          SetGhostModeRequest.$_createMessage);
  static SetGhostModeRequest? _defaultInstance;

  /// Empty = the default for everyone; otherwise per-friend overrides.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get userIds => $_getList(0);

  /// PRECISE on an override removes it. While the default for everyone is
  /// not PRECISE it is kept instead, as an exception: that friend goes on
  /// seeing the precise location.
  @$pb.TagNumber(2)
  GhostMode get mode => $_getN(1);
  @$pb.TagNumber(2)
  set mode(GhostMode value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMode() => $_has(1);
  @$pb.TagNumber(2)
  void clearMode() => $_clearField(2);

  /// 0 = until changed.
  @$pb.TagNumber(3)
  $core.int get durationSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set durationSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDurationSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearDurationSeconds() => $_clearField(3);
}

class SetGhostModeResponse extends $pb.GeneratedMessage {
  factory SetGhostModeResponse({
    GetGhostSettingsResponse? settings,
  }) {
    final result = SetGhostModeResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  SetGhostModeResponse._();

  factory SetGhostModeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetGhostModeResponse()..mergeFromBuffer(data, registry);
  factory SetGhostModeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetGhostModeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetGhostModeResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SetGhostModeResponse.$_createMessage)
    ..aOM<GetGhostSettingsResponse>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: GetGhostSettingsResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetGhostModeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetGhostModeResponse copyWith(void Function(SetGhostModeResponse) updates) =>
      super.copyWith((message) => updates(message as SetGhostModeResponse))
          as SetGhostModeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetGhostModeResponse() / SetGhostModeResponse.new instead')
  static SetGhostModeResponse create() => SetGhostModeResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetGhostModeResponse._();
  @$core.override
  SetGhostModeResponse createEmptyInstance() => SetGhostModeResponse._();
  @$core.pragma('dart2js:noInline')
  static SetGhostModeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetGhostModeResponse>(
          SetGhostModeResponse.$_createMessage);
  static SetGhostModeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  GetGhostSettingsResponse get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(GetGhostSettingsResponse value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  GetGhostSettingsResponse ensureSettings() => $_ensure(0);
}

class Gathering extends $pb.GeneratedMessage {
  factory Gathering({
    $core.String? id,
    $0.LatLng? center,
    $core.Iterable<GatheringMember>? members,
    $core.String? placeName,
    $1.Timestamp? startedAt,
    $core.bool? atPrivatePlace,
  }) {
    final result = Gathering._();
    if (id != null) result.id = id;
    if (center != null) result.center = center;
    if (members != null) result.members.addAll(members);
    if (placeName != null) result.placeName = placeName;
    if (startedAt != null) result.startedAt = startedAt;
    if (atPrivatePlace != null) result.atPrivatePlace = atPrivatePlace;
    return result;
  }

  Gathering._();

  factory Gathering.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Gathering()..mergeFromBuffer(data, registry);
  factory Gathering.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Gathering()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Gathering',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Gathering.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.LatLng>(2, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..pPM<GatheringMember>(3, _omitFieldNames ? '' : 'members',
        subBuilder: GatheringMember.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'placeName')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'atPrivatePlace')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Gathering clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Gathering copyWith(void Function(Gathering) updates) =>
      super.copyWith((message) => updates(message as Gathering)) as Gathering;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Gathering() / Gathering.new instead')
  static Gathering create() => Gathering._();
  static $pb.GeneratedMessage $_createMessage() => Gathering._();
  @$core.override
  Gathering createEmptyInstance() => Gathering._();
  @$core.pragma('dart2js:noInline')
  static Gathering getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Gathering>(Gathering.$_createMessage);
  static Gathering? _defaultInstance;

  /// Stable while the gathering lasts.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LatLng get center => $_getN(1);
  @$pb.TagNumber(2)
  set center($0.LatLng value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCenter() => $_has(1);
  @$pb.TagNumber(2)
  void clearCenter() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LatLng ensureCenter() => $_ensure(1);

  @$pb.TagNumber(3)
  $pb.PbList<GatheringMember> get members => $_getList(2);

  @$pb.TagNumber(4)
  $core.String get placeName => $_getSZ(3);
  @$pb.TagNumber(4)
  set placeName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPlaceName() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlaceName() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get startedAt => $_getN(4);
  @$pb.TagNumber(5)
  set startedAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStartedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearStartedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureStartedAt() => $_ensure(4);

  /// At someone's home/work/school: clients suppress the "party" flame.
  @$pb.TagNumber(6)
  $core.bool get atPrivatePlace => $_getBF(5);
  @$pb.TagNumber(6)
  set atPrivatePlace($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAtPrivatePlace() => $_has(5);
  @$pb.TagNumber(6)
  void clearAtPrivatePlace() => $_clearField(6);
}

class GatheringMember extends $pb.GeneratedMessage {
  factory GatheringMember({
    $0.UserSummary? user,
    $1.Timestamp? arrivedAt,
  }) {
    final result = GatheringMember._();
    if (user != null) result.user = user;
    if (arrivedAt != null) result.arrivedAt = arrivedAt;
    return result;
  }

  GatheringMember._();

  factory GatheringMember.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GatheringMember()..mergeFromBuffer(data, registry);
  factory GatheringMember.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GatheringMember()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GatheringMember',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GatheringMember.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'arrivedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GatheringMember clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GatheringMember copyWith(void Function(GatheringMember) updates) =>
      super.copyWith((message) => updates(message as GatheringMember))
          as GatheringMember;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GatheringMember() / GatheringMember.new instead')
  static GatheringMember create() => GatheringMember._();
  static $pb.GeneratedMessage $_createMessage() => GatheringMember._();
  @$core.override
  GatheringMember createEmptyInstance() => GatheringMember._();
  @$core.pragma('dart2js:noInline')
  static GatheringMember getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GatheringMember>(
          GatheringMember.$_createMessage);
  static GatheringMember? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get arrivedAt => $_getN(1);
  @$pb.TagNumber(2)
  set arrivedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasArrivedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearArrivedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureArrivedAt() => $_ensure(1);
}

class ListGatheringsRequest extends $pb.GeneratedMessage {
  factory ListGatheringsRequest() => ListGatheringsRequest._();

  ListGatheringsRequest._();

  factory ListGatheringsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListGatheringsRequest()..mergeFromBuffer(data, registry);
  factory ListGatheringsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListGatheringsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListGatheringsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListGatheringsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListGatheringsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListGatheringsRequest copyWith(
          void Function(ListGatheringsRequest) updates) =>
      super.copyWith((message) => updates(message as ListGatheringsRequest))
          as ListGatheringsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListGatheringsRequest() / ListGatheringsRequest.new instead')
  static ListGatheringsRequest create() => ListGatheringsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListGatheringsRequest._();
  @$core.override
  ListGatheringsRequest createEmptyInstance() => ListGatheringsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListGatheringsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListGatheringsRequest>(
          ListGatheringsRequest.$_createMessage);
  static ListGatheringsRequest? _defaultInstance;
}

class ListGatheringsResponse extends $pb.GeneratedMessage {
  factory ListGatheringsResponse({
    $core.Iterable<Gathering>? gatherings,
  }) {
    final result = ListGatheringsResponse._();
    if (gatherings != null) result.gatherings.addAll(gatherings);
    return result;
  }

  ListGatheringsResponse._();

  factory ListGatheringsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListGatheringsResponse()..mergeFromBuffer(data, registry);
  factory ListGatheringsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListGatheringsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListGatheringsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListGatheringsResponse.$_createMessage)
    ..pPM<Gathering>(1, _omitFieldNames ? '' : 'gatherings',
        subBuilder: Gathering.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListGatheringsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListGatheringsResponse copyWith(
          void Function(ListGatheringsResponse) updates) =>
      super.copyWith((message) => updates(message as ListGatheringsResponse))
          as ListGatheringsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListGatheringsResponse() / ListGatheringsResponse.new instead')
  static ListGatheringsResponse create() => ListGatheringsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListGatheringsResponse._();
  @$core.override
  ListGatheringsResponse createEmptyInstance() => ListGatheringsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListGatheringsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListGatheringsResponse>(
          ListGatheringsResponse.$_createMessage);
  static ListGatheringsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Gathering> get gatherings => $_getList(0);
}

class LiveShare extends $pb.GeneratedMessage {
  factory LiveShare({
    $core.String? id,
    $core.String? label,
    $core.String? url,
    $1.Timestamp? createdAt,
    $1.Timestamp? expiresAt,
    $core.int? viewCount,
  }) {
    final result = LiveShare._();
    if (id != null) result.id = id;
    if (label != null) result.label = label;
    if (url != null) result.url = url;
    if (createdAt != null) result.createdAt = createdAt;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (viewCount != null) result.viewCount = viewCount;
    return result;
  }

  LiveShare._();

  factory LiveShare.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LiveShare()..mergeFromBuffer(data, registry);
  factory LiveShare.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LiveShare()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LiveShare',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: LiveShare.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'label')
    ..aOS(3, _omitFieldNames ? '' : 'url')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(6, _omitFieldNames ? '' : 'viewCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LiveShare clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LiveShare copyWith(void Function(LiveShare) updates) =>
      super.copyWith((message) => updates(message as LiveShare)) as LiveShare;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LiveShare() / LiveShare.new instead')
  static LiveShare create() => LiveShare._();
  static $pb.GeneratedMessage $_createMessage() => LiveShare._();
  @$core.override
  LiveShare createEmptyInstance() => LiveShare._();
  @$core.pragma('dart2js:noInline')
  static LiveShare getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<LiveShare>(LiveShare.$_createMessage);
  static LiveShare? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get label => $_getSZ(1);
  @$pb.TagNumber(2)
  set label($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLabel() => $_has(1);
  @$pb.TagNumber(2)
  void clearLabel() => $_clearField(2);

  /// Public URL containing the secret token.
  @$pb.TagNumber(3)
  $core.String get url => $_getSZ(2);
  @$pb.TagNumber(3)
  set url($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearUrl() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get createdAt => $_getN(3);
  @$pb.TagNumber(4)
  set createdAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCreatedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearCreatedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureCreatedAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $1.Timestamp get expiresAt => $_getN(4);
  @$pb.TagNumber(5)
  set expiresAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasExpiresAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearExpiresAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureExpiresAt() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.int get viewCount => $_getIZ(5);
  @$pb.TagNumber(6)
  set viewCount($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasViewCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearViewCount() => $_clearField(6);
}

class CreateLiveShareRequest extends $pb.GeneratedMessage {
  factory CreateLiveShareRequest({
    $core.int? durationSeconds,
    $core.String? label,
  }) {
    final result = CreateLiveShareRequest._();
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (label != null) result.label = label;
    return result;
  }

  CreateLiveShareRequest._();

  factory CreateLiveShareRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateLiveShareRequest()..mergeFromBuffer(data, registry);
  factory CreateLiveShareRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateLiveShareRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateLiveShareRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CreateLiveShareRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'durationSeconds')
    ..aOS(2, _omitFieldNames ? '' : 'label')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateLiveShareRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateLiveShareRequest copyWith(
          void Function(CreateLiveShareRequest) updates) =>
      super.copyWith((message) => updates(message as CreateLiveShareRequest))
          as CreateLiveShareRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateLiveShareRequest() / CreateLiveShareRequest.new instead')
  static CreateLiveShareRequest create() => CreateLiveShareRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateLiveShareRequest._();
  @$core.override
  CreateLiveShareRequest createEmptyInstance() => CreateLiveShareRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateLiveShareRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateLiveShareRequest>(
          CreateLiveShareRequest.$_createMessage);
  static CreateLiveShareRequest? _defaultInstance;

  /// 5 minutes to 24 hours.
  @$pb.TagNumber(1)
  $core.int get durationSeconds => $_getIZ(0);
  @$pb.TagNumber(1)
  set durationSeconds($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDurationSeconds() => $_has(0);
  @$pb.TagNumber(1)
  void clearDurationSeconds() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get label => $_getSZ(1);
  @$pb.TagNumber(2)
  set label($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLabel() => $_has(1);
  @$pb.TagNumber(2)
  void clearLabel() => $_clearField(2);
}

class CreateLiveShareResponse extends $pb.GeneratedMessage {
  factory CreateLiveShareResponse({
    LiveShare? share,
  }) {
    final result = CreateLiveShareResponse._();
    if (share != null) result.share = share;
    return result;
  }

  CreateLiveShareResponse._();

  factory CreateLiveShareResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateLiveShareResponse()..mergeFromBuffer(data, registry);
  factory CreateLiveShareResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateLiveShareResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateLiveShareResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CreateLiveShareResponse.$_createMessage)
    ..aOM<LiveShare>(1, _omitFieldNames ? '' : 'share',
        subBuilder: LiveShare.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateLiveShareResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateLiveShareResponse copyWith(
          void Function(CreateLiveShareResponse) updates) =>
      super.copyWith((message) => updates(message as CreateLiveShareResponse))
          as CreateLiveShareResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateLiveShareResponse() / CreateLiveShareResponse.new instead')
  static CreateLiveShareResponse create() => CreateLiveShareResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateLiveShareResponse._();
  @$core.override
  CreateLiveShareResponse createEmptyInstance() => CreateLiveShareResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateLiveShareResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateLiveShareResponse>(
          CreateLiveShareResponse.$_createMessage);
  static CreateLiveShareResponse? _defaultInstance;

  @$pb.TagNumber(1)
  LiveShare get share => $_getN(0);
  @$pb.TagNumber(1)
  set share(LiveShare value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasShare() => $_has(0);
  @$pb.TagNumber(1)
  void clearShare() => $_clearField(1);
  @$pb.TagNumber(1)
  LiveShare ensureShare() => $_ensure(0);
}

class ListLiveSharesRequest extends $pb.GeneratedMessage {
  factory ListLiveSharesRequest() => ListLiveSharesRequest._();

  ListLiveSharesRequest._();

  factory ListLiveSharesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveSharesRequest()..mergeFromBuffer(data, registry);
  factory ListLiveSharesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveSharesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLiveSharesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListLiveSharesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveSharesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveSharesRequest copyWith(
          void Function(ListLiveSharesRequest) updates) =>
      super.copyWith((message) => updates(message as ListLiveSharesRequest))
          as ListLiveSharesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLiveSharesRequest() / ListLiveSharesRequest.new instead')
  static ListLiveSharesRequest create() => ListLiveSharesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListLiveSharesRequest._();
  @$core.override
  ListLiveSharesRequest createEmptyInstance() => ListLiveSharesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListLiveSharesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLiveSharesRequest>(
          ListLiveSharesRequest.$_createMessage);
  static ListLiveSharesRequest? _defaultInstance;
}

class ListLiveSharesResponse extends $pb.GeneratedMessage {
  factory ListLiveSharesResponse({
    $core.Iterable<LiveShare>? shares,
  }) {
    final result = ListLiveSharesResponse._();
    if (shares != null) result.shares.addAll(shares);
    return result;
  }

  ListLiveSharesResponse._();

  factory ListLiveSharesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveSharesResponse()..mergeFromBuffer(data, registry);
  factory ListLiveSharesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLiveSharesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLiveSharesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListLiveSharesResponse.$_createMessage)
    ..pPM<LiveShare>(1, _omitFieldNames ? '' : 'shares',
        subBuilder: LiveShare.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveSharesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLiveSharesResponse copyWith(
          void Function(ListLiveSharesResponse) updates) =>
      super.copyWith((message) => updates(message as ListLiveSharesResponse))
          as ListLiveSharesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLiveSharesResponse() / ListLiveSharesResponse.new instead')
  static ListLiveSharesResponse create() => ListLiveSharesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListLiveSharesResponse._();
  @$core.override
  ListLiveSharesResponse createEmptyInstance() => ListLiveSharesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListLiveSharesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLiveSharesResponse>(
          ListLiveSharesResponse.$_createMessage);
  static ListLiveSharesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<LiveShare> get shares => $_getList(0);
}

class RevokeLiveShareRequest extends $pb.GeneratedMessage {
  factory RevokeLiveShareRequest({
    $core.String? shareId,
  }) {
    final result = RevokeLiveShareRequest._();
    if (shareId != null) result.shareId = shareId;
    return result;
  }

  RevokeLiveShareRequest._();

  factory RevokeLiveShareRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeLiveShareRequest()..mergeFromBuffer(data, registry);
  factory RevokeLiveShareRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeLiveShareRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeLiveShareRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: RevokeLiveShareRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'shareId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeLiveShareRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeLiveShareRequest copyWith(
          void Function(RevokeLiveShareRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeLiveShareRequest))
          as RevokeLiveShareRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeLiveShareRequest() / RevokeLiveShareRequest.new instead')
  static RevokeLiveShareRequest create() => RevokeLiveShareRequest._();
  static $pb.GeneratedMessage $_createMessage() => RevokeLiveShareRequest._();
  @$core.override
  RevokeLiveShareRequest createEmptyInstance() => RevokeLiveShareRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeLiveShareRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeLiveShareRequest>(
          RevokeLiveShareRequest.$_createMessage);
  static RevokeLiveShareRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get shareId => $_getSZ(0);
  @$pb.TagNumber(1)
  set shareId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasShareId() => $_has(0);
  @$pb.TagNumber(1)
  void clearShareId() => $_clearField(1);
}

class RevokeLiveShareResponse extends $pb.GeneratedMessage {
  factory RevokeLiveShareResponse() => RevokeLiveShareResponse._();

  RevokeLiveShareResponse._();

  factory RevokeLiveShareResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeLiveShareResponse()..mergeFromBuffer(data, registry);
  factory RevokeLiveShareResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeLiveShareResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeLiveShareResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: RevokeLiveShareResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeLiveShareResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeLiveShareResponse copyWith(
          void Function(RevokeLiveShareResponse) updates) =>
      super.copyWith((message) => updates(message as RevokeLiveShareResponse))
          as RevokeLiveShareResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeLiveShareResponse() / RevokeLiveShareResponse.new instead')
  static RevokeLiveShareResponse create() => RevokeLiveShareResponse._();
  static $pb.GeneratedMessage $_createMessage() => RevokeLiveShareResponse._();
  @$core.override
  RevokeLiveShareResponse createEmptyInstance() => RevokeLiveShareResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeLiveShareResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeLiveShareResponse>(
          RevokeLiveShareResponse.$_createMessage);
  static RevokeLiveShareResponse? _defaultInstance;
}

class GetLiveShareRequest extends $pb.GeneratedMessage {
  factory GetLiveShareRequest({
    $core.String? token,
  }) {
    final result = GetLiveShareRequest._();
    if (token != null) result.token = token;
    return result;
  }

  GetLiveShareRequest._();

  factory GetLiveShareRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLiveShareRequest()..mergeFromBuffer(data, registry);
  factory GetLiveShareRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLiveShareRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLiveShareRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetLiveShareRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'token')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLiveShareRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLiveShareRequest copyWith(void Function(GetLiveShareRequest) updates) =>
      super.copyWith((message) => updates(message as GetLiveShareRequest))
          as GetLiveShareRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetLiveShareRequest() / GetLiveShareRequest.new instead')
  static GetLiveShareRequest create() => GetLiveShareRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetLiveShareRequest._();
  @$core.override
  GetLiveShareRequest createEmptyInstance() => GetLiveShareRequest._();
  @$core.pragma('dart2js:noInline')
  static GetLiveShareRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLiveShareRequest>(
          GetLiveShareRequest.$_createMessage);
  static GetLiveShareRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get token => $_getSZ(0);
  @$pb.TagNumber(1)
  set token($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearToken() => $_clearField(1);
}

class GetLiveShareResponse extends $pb.GeneratedMessage {
  factory GetLiveShareResponse({
    $0.UserSummary? user,
    $core.String? label,
    $1.Timestamp? expiresAt,
    FriendLocation? location,
  }) {
    final result = GetLiveShareResponse._();
    if (user != null) result.user = user;
    if (label != null) result.label = label;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (location != null) result.location = location;
    return result;
  }

  GetLiveShareResponse._();

  factory GetLiveShareResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLiveShareResponse()..mergeFromBuffer(data, registry);
  factory GetLiveShareResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLiveShareResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLiveShareResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetLiveShareResponse.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'label')
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<FriendLocation>(4, _omitFieldNames ? '' : 'location',
        subBuilder: FriendLocation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLiveShareResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLiveShareResponse copyWith(void Function(GetLiveShareResponse) updates) =>
      super.copyWith((message) => updates(message as GetLiveShareResponse))
          as GetLiveShareResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetLiveShareResponse() / GetLiveShareResponse.new instead')
  static GetLiveShareResponse create() => GetLiveShareResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetLiveShareResponse._();
  @$core.override
  GetLiveShareResponse createEmptyInstance() => GetLiveShareResponse._();
  @$core.pragma('dart2js:noInline')
  static GetLiveShareResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLiveShareResponse>(
          GetLiveShareResponse.$_createMessage);
  static GetLiveShareResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get label => $_getSZ(1);
  @$pb.TagNumber(2)
  set label($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLabel() => $_has(1);
  @$pb.TagNumber(2)
  void clearLabel() => $_clearField(2);

  @$pb.TagNumber(3)
  $1.Timestamp get expiresAt => $_getN(2);
  @$pb.TagNumber(3)
  set expiresAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasExpiresAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearExpiresAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureExpiresAt() => $_ensure(2);

  /// Unset when no recent position is known.
  @$pb.TagNumber(4)
  FriendLocation get location => $_getN(3);
  @$pb.TagNumber(4)
  set location(FriendLocation value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLocation() => $_has(3);
  @$pb.TagNumber(4)
  void clearLocation() => $_clearField(4);
  @$pb.TagNumber(4)
  FriendLocation ensureLocation() => $_ensure(3);
}

class WatchLiveShareRequest extends $pb.GeneratedMessage {
  factory WatchLiveShareRequest({
    $core.String? token,
  }) {
    final result = WatchLiveShareRequest._();
    if (token != null) result.token = token;
    return result;
  }

  WatchLiveShareRequest._();

  factory WatchLiveShareRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchLiveShareRequest()..mergeFromBuffer(data, registry);
  factory WatchLiveShareRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchLiveShareRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchLiveShareRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: WatchLiveShareRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'token')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchLiveShareRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchLiveShareRequest copyWith(
          void Function(WatchLiveShareRequest) updates) =>
      super.copyWith((message) => updates(message as WatchLiveShareRequest))
          as WatchLiveShareRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WatchLiveShareRequest() / WatchLiveShareRequest.new instead')
  static WatchLiveShareRequest create() => WatchLiveShareRequest._();
  static $pb.GeneratedMessage $_createMessage() => WatchLiveShareRequest._();
  @$core.override
  WatchLiveShareRequest createEmptyInstance() => WatchLiveShareRequest._();
  @$core.pragma('dart2js:noInline')
  static WatchLiveShareRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WatchLiveShareRequest>(
          WatchLiveShareRequest.$_createMessage);
  static WatchLiveShareRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get token => $_getSZ(0);
  @$pb.TagNumber(1)
  set token($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearToken() => $_clearField(1);
}

class WatchLiveShareResponse extends $pb.GeneratedMessage {
  factory WatchLiveShareResponse({
    FriendLocation? location,
    $core.bool? ended,
  }) {
    final result = WatchLiveShareResponse._();
    if (location != null) result.location = location;
    if (ended != null) result.ended = ended;
    return result;
  }

  WatchLiveShareResponse._();

  factory WatchLiveShareResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchLiveShareResponse()..mergeFromBuffer(data, registry);
  factory WatchLiveShareResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WatchLiveShareResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WatchLiveShareResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: WatchLiveShareResponse.$_createMessage)
    ..aOM<FriendLocation>(1, _omitFieldNames ? '' : 'location',
        subBuilder: FriendLocation.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'ended')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchLiveShareResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WatchLiveShareResponse copyWith(
          void Function(WatchLiveShareResponse) updates) =>
      super.copyWith((message) => updates(message as WatchLiveShareResponse))
          as WatchLiveShareResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WatchLiveShareResponse() / WatchLiveShareResponse.new instead')
  static WatchLiveShareResponse create() => WatchLiveShareResponse._();
  static $pb.GeneratedMessage $_createMessage() => WatchLiveShareResponse._();
  @$core.override
  WatchLiveShareResponse createEmptyInstance() => WatchLiveShareResponse._();
  @$core.pragma('dart2js:noInline')
  static WatchLiveShareResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WatchLiveShareResponse>(
          WatchLiveShareResponse.$_createMessage);
  static WatchLiveShareResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FriendLocation get location => $_getN(0);
  @$pb.TagNumber(1)
  set location(FriendLocation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasLocation() => $_has(0);
  @$pb.TagNumber(1)
  void clearLocation() => $_clearField(1);
  @$pb.TagNumber(1)
  FriendLocation ensureLocation() => $_ensure(0);

  /// True when the share expired or was revoked; the stream ends afterwards.
  @$pb.TagNumber(2)
  $core.bool get ended => $_getBF(1);
  @$pb.TagNumber(2)
  set ended($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEnded() => $_has(1);
  @$pb.TagNumber(2)
  void clearEnded() => $_clearField(2);
}

class Place extends $pb.GeneratedMessage {
  factory Place({
    $core.String? id,
    $core.String? ownerId,
    $core.String? name,
    $core.String? emoji,
    PlaceLabel? label,
    $0.LatLng? center,
    $core.double? radiusMeters,
    $0.Visibility? visibility,
    $core.String? address,
    $core.String? category,
    $core.bool? autoDetected,
    $1.Timestamp? createdAt,
    $core.int? myVisitCount,
    $1.Timestamp? myLastVisitAt,
    $core.bool? saved,
    $0.Image? photo,
  }) {
    final result = Place._();
    if (id != null) result.id = id;
    if (ownerId != null) result.ownerId = ownerId;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (label != null) result.label = label;
    if (center != null) result.center = center;
    if (radiusMeters != null) result.radiusMeters = radiusMeters;
    if (visibility != null) result.visibility = visibility;
    if (address != null) result.address = address;
    if (category != null) result.category = category;
    if (autoDetected != null) result.autoDetected = autoDetected;
    if (createdAt != null) result.createdAt = createdAt;
    if (myVisitCount != null) result.myVisitCount = myVisitCount;
    if (myLastVisitAt != null) result.myLastVisitAt = myLastVisitAt;
    if (saved != null) result.saved = saved;
    if (photo != null) result.photo = photo;
    return result;
  }

  Place._();

  factory Place.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Place()..mergeFromBuffer(data, registry);
  factory Place.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Place()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Place',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Place.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'ownerId')
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aE<PlaceLabel>(5, _omitFieldNames ? '' : 'label',
        enumValues: PlaceLabel.values)
    ..aOM<$0.LatLng>(6, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(7, _omitFieldNames ? '' : 'radiusMeters')
    ..aE<$0.Visibility>(8, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOS(9, _omitFieldNames ? '' : 'address')
    ..aOS(10, _omitFieldNames ? '' : 'category')
    ..aOB(11, _omitFieldNames ? '' : 'autoDetected')
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(13, _omitFieldNames ? '' : 'myVisitCount')
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'myLastVisitAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(15, _omitFieldNames ? '' : 'saved')
    ..aOM<$0.Image>(16, _omitFieldNames ? '' : 'photo',
        subBuilder: $0.Image.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Place clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Place copyWith(void Function(Place) updates) =>
      super.copyWith((message) => updates(message as Place)) as Place;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Place() / Place.new instead')
  static Place create() => Place._();
  static $pb.GeneratedMessage $_createMessage() => Place._();
  @$core.override
  Place createEmptyInstance() => Place._();
  @$core.pragma('dart2js:noInline')
  static Place getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Place>(Place.$_createMessage);
  static Place? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get ownerId => $_getSZ(1);
  @$pb.TagNumber(2)
  set ownerId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwnerId() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwnerId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

  @$pb.TagNumber(5)
  PlaceLabel get label => $_getN(4);
  @$pb.TagNumber(5)
  set label(PlaceLabel value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasLabel() => $_has(4);
  @$pb.TagNumber(5)
  void clearLabel() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.LatLng get center => $_getN(5);
  @$pb.TagNumber(6)
  set center($0.LatLng value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCenter() => $_has(5);
  @$pb.TagNumber(6)
  void clearCenter() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.LatLng ensureCenter() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.double get radiusMeters => $_getN(6);
  @$pb.TagNumber(7)
  set radiusMeters($core.double value) => $_setDouble(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRadiusMeters() => $_has(6);
  @$pb.TagNumber(7)
  void clearRadiusMeters() => $_clearField(7);

  /// PRIVATE (only me), FRIENDS or PUBLIC. Home/work/school are always private;
  /// friends only ever see the badge.
  @$pb.TagNumber(8)
  $0.Visibility get visibility => $_getN(7);
  @$pb.TagNumber(8)
  set visibility($0.Visibility value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasVisibility() => $_has(7);
  @$pb.TagNumber(8)
  void clearVisibility() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get address => $_getSZ(8);
  @$pb.TagNumber(9)
  set address($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasAddress() => $_has(8);
  @$pb.TagNumber(9)
  void clearAddress() => $_clearField(9);

  /// Free-form category, e.g. "cafe", "park", "station".
  @$pb.TagNumber(10)
  $core.String get category => $_getSZ(9);
  @$pb.TagNumber(10)
  set category($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCategory() => $_has(9);
  @$pb.TagNumber(10)
  void clearCategory() => $_clearField(10);

  /// Created automatically from stay patterns rather than by hand.
  @$pb.TagNumber(11)
  $core.bool get autoDetected => $_getBF(10);
  @$pb.TagNumber(11)
  set autoDetected($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasAutoDetected() => $_has(10);
  @$pb.TagNumber(11)
  void clearAutoDetected() => $_clearField(11);

  @$pb.TagNumber(12)
  $1.Timestamp get createdAt => $_getN(11);
  @$pb.TagNumber(12)
  set createdAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasCreatedAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearCreatedAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureCreatedAt() => $_ensure(11);

  /// Caller-specific stats.
  @$pb.TagNumber(13)
  $core.int get myVisitCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set myVisitCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasMyVisitCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearMyVisitCount() => $_clearField(13);

  @$pb.TagNumber(14)
  $1.Timestamp get myLastVisitAt => $_getN(13);
  @$pb.TagNumber(14)
  set myLastVisitAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasMyLastVisitAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearMyLastVisitAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureMyLastVisitAt() => $_ensure(13);

  @$pb.TagNumber(15)
  $core.bool get saved => $_getBF(14);
  @$pb.TagNumber(15)
  set saved($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasSaved() => $_has(14);
  @$pb.TagNumber(15)
  void clearSaved() => $_clearField(15);

  @$pb.TagNumber(16)
  $0.Image get photo => $_getN(15);
  @$pb.TagNumber(16)
  set photo($0.Image value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasPhoto() => $_has(15);
  @$pb.TagNumber(16)
  void clearPhoto() => $_clearField(16);
  @$pb.TagNumber(16)
  $0.Image ensurePhoto() => $_ensure(15);
}

class ListMyPlacesRequest extends $pb.GeneratedMessage {
  factory ListMyPlacesRequest() => ListMyPlacesRequest._();

  ListMyPlacesRequest._();

  factory ListMyPlacesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPlacesRequest()..mergeFromBuffer(data, registry);
  factory ListMyPlacesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPlacesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyPlacesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListMyPlacesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPlacesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPlacesRequest copyWith(void Function(ListMyPlacesRequest) updates) =>
      super.copyWith((message) => updates(message as ListMyPlacesRequest))
          as ListMyPlacesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListMyPlacesRequest() / ListMyPlacesRequest.new instead')
  static ListMyPlacesRequest create() => ListMyPlacesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListMyPlacesRequest._();
  @$core.override
  ListMyPlacesRequest createEmptyInstance() => ListMyPlacesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListMyPlacesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyPlacesRequest>(
          ListMyPlacesRequest.$_createMessage);
  static ListMyPlacesRequest? _defaultInstance;
}

class ListMyPlacesResponse extends $pb.GeneratedMessage {
  factory ListMyPlacesResponse({
    $core.Iterable<Place>? places,
  }) {
    final result = ListMyPlacesResponse._();
    if (places != null) result.places.addAll(places);
    return result;
  }

  ListMyPlacesResponse._();

  factory ListMyPlacesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPlacesResponse()..mergeFromBuffer(data, registry);
  factory ListMyPlacesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListMyPlacesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListMyPlacesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListMyPlacesResponse.$_createMessage)
    ..pPM<Place>(1, _omitFieldNames ? '' : 'places',
        subBuilder: Place.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPlacesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListMyPlacesResponse copyWith(void Function(ListMyPlacesResponse) updates) =>
      super.copyWith((message) => updates(message as ListMyPlacesResponse))
          as ListMyPlacesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListMyPlacesResponse() / ListMyPlacesResponse.new instead')
  static ListMyPlacesResponse create() => ListMyPlacesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListMyPlacesResponse._();
  @$core.override
  ListMyPlacesResponse createEmptyInstance() => ListMyPlacesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListMyPlacesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListMyPlacesResponse>(
          ListMyPlacesResponse.$_createMessage);
  static ListMyPlacesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Place> get places => $_getList(0);
}

class CreatePlaceRequest extends $pb.GeneratedMessage {
  factory CreatePlaceRequest({
    $core.String? name,
    $core.String? emoji,
    PlaceLabel? label,
    $0.LatLng? center,
    $core.double? radiusMeters,
    $0.Visibility? visibility,
    $core.String? category,
    $core.String? photoAssetId,
    $core.String? suggestionId,
  }) {
    final result = CreatePlaceRequest._();
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (label != null) result.label = label;
    if (center != null) result.center = center;
    if (radiusMeters != null) result.radiusMeters = radiusMeters;
    if (visibility != null) result.visibility = visibility;
    if (category != null) result.category = category;
    if (photoAssetId != null) result.photoAssetId = photoAssetId;
    if (suggestionId != null) result.suggestionId = suggestionId;
    return result;
  }

  CreatePlaceRequest._();

  factory CreatePlaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaceRequest()..mergeFromBuffer(data, registry);
  factory CreatePlaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePlaceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CreatePlaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aE<PlaceLabel>(3, _omitFieldNames ? '' : 'label',
        enumValues: PlaceLabel.values)
    ..aOM<$0.LatLng>(4, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(5, _omitFieldNames ? '' : 'radiusMeters')
    ..aE<$0.Visibility>(6, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOS(7, _omitFieldNames ? '' : 'category')
    ..aOS(8, _omitFieldNames ? '' : 'photoAssetId')
    ..aOS(9, _omitFieldNames ? '' : 'suggestionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaceRequest copyWith(void Function(CreatePlaceRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePlaceRequest))
          as CreatePlaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreatePlaceRequest() / CreatePlaceRequest.new instead')
  static CreatePlaceRequest create() => CreatePlaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePlaceRequest._();
  @$core.override
  CreatePlaceRequest createEmptyInstance() => CreatePlaceRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePlaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePlaceRequest>(
          CreatePlaceRequest.$_createMessage);
  static CreatePlaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  @$pb.TagNumber(3)
  PlaceLabel get label => $_getN(2);
  @$pb.TagNumber(3)
  set label(PlaceLabel value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasLabel() => $_has(2);
  @$pb.TagNumber(3)
  void clearLabel() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.LatLng get center => $_getN(3);
  @$pb.TagNumber(4)
  set center($0.LatLng value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCenter() => $_has(3);
  @$pb.TagNumber(4)
  void clearCenter() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.LatLng ensureCenter() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.double get radiusMeters => $_getN(4);
  @$pb.TagNumber(5)
  set radiusMeters($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRadiusMeters() => $_has(4);
  @$pb.TagNumber(5)
  void clearRadiusMeters() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.Visibility get visibility => $_getN(5);
  @$pb.TagNumber(6)
  set visibility($0.Visibility value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasVisibility() => $_has(5);
  @$pb.TagNumber(6)
  void clearVisibility() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.String get category => $_getSZ(6);
  @$pb.TagNumber(7)
  set category($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCategory() => $_has(6);
  @$pb.TagNumber(7)
  void clearCategory() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get photoAssetId => $_getSZ(7);
  @$pb.TagNumber(8)
  set photoAssetId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPhotoAssetId() => $_has(7);
  @$pb.TagNumber(8)
  void clearPhotoAssetId() => $_clearField(8);

  /// The import suggestion this place confirms: it is not offered again.
  @$pb.TagNumber(9)
  $core.String get suggestionId => $_getSZ(8);
  @$pb.TagNumber(9)
  set suggestionId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasSuggestionId() => $_has(8);
  @$pb.TagNumber(9)
  void clearSuggestionId() => $_clearField(9);
}

class CreatePlaceResponse extends $pb.GeneratedMessage {
  factory CreatePlaceResponse({
    Place? place,
  }) {
    final result = CreatePlaceResponse._();
    if (place != null) result.place = place;
    return result;
  }

  CreatePlaceResponse._();

  factory CreatePlaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaceResponse()..mergeFromBuffer(data, registry);
  factory CreatePlaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePlaceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CreatePlaceResponse.$_createMessage)
    ..aOM<Place>(1, _omitFieldNames ? '' : 'place',
        subBuilder: Place.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaceResponse copyWith(void Function(CreatePlaceResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePlaceResponse))
          as CreatePlaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreatePlaceResponse() / CreatePlaceResponse.new instead')
  static CreatePlaceResponse create() => CreatePlaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePlaceResponse._();
  @$core.override
  CreatePlaceResponse createEmptyInstance() => CreatePlaceResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePlaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePlaceResponse>(
          CreatePlaceResponse.$_createMessage);
  static CreatePlaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Place get place => $_getN(0);
  @$pb.TagNumber(1)
  set place(Place value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlace() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlace() => $_clearField(1);
  @$pb.TagNumber(1)
  Place ensurePlace() => $_ensure(0);
}

class UpdatePlaceRequest extends $pb.GeneratedMessage {
  factory UpdatePlaceRequest({
    $core.String? placeId,
    $core.String? name,
    $core.String? emoji,
    PlaceLabel? label,
    $0.LatLng? center,
    $core.double? radiusMeters,
    $0.Visibility? visibility,
    $core.String? category,
    $core.String? photoAssetId,
  }) {
    final result = UpdatePlaceRequest._();
    if (placeId != null) result.placeId = placeId;
    if (name != null) result.name = name;
    if (emoji != null) result.emoji = emoji;
    if (label != null) result.label = label;
    if (center != null) result.center = center;
    if (radiusMeters != null) result.radiusMeters = radiusMeters;
    if (visibility != null) result.visibility = visibility;
    if (category != null) result.category = category;
    if (photoAssetId != null) result.photoAssetId = photoAssetId;
    return result;
  }

  UpdatePlaceRequest._();

  factory UpdatePlaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlaceRequest()..mergeFromBuffer(data, registry);
  factory UpdatePlaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePlaceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: UpdatePlaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'placeId')
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..aE<PlaceLabel>(4, _omitFieldNames ? '' : 'label',
        enumValues: PlaceLabel.values)
    ..aOM<$0.LatLng>(5, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(6, _omitFieldNames ? '' : 'radiusMeters')
    ..aE<$0.Visibility>(7, _omitFieldNames ? '' : 'visibility',
        enumValues: $0.Visibility.values)
    ..aOS(8, _omitFieldNames ? '' : 'category')
    ..aOS(9, _omitFieldNames ? '' : 'photoAssetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlaceRequest copyWith(void Function(UpdatePlaceRequest) updates) =>
      super.copyWith((message) => updates(message as UpdatePlaceRequest))
          as UpdatePlaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdatePlaceRequest() / UpdatePlaceRequest.new instead')
  static UpdatePlaceRequest create() => UpdatePlaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePlaceRequest._();
  @$core.override
  UpdatePlaceRequest createEmptyInstance() => UpdatePlaceRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdatePlaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePlaceRequest>(
          UpdatePlaceRequest.$_createMessage);
  static UpdatePlaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get placeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set placeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);

  @$pb.TagNumber(4)
  PlaceLabel get label => $_getN(3);
  @$pb.TagNumber(4)
  set label(PlaceLabel value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasLabel() => $_has(3);
  @$pb.TagNumber(4)
  void clearLabel() => $_clearField(4);

  @$pb.TagNumber(5)
  $0.LatLng get center => $_getN(4);
  @$pb.TagNumber(5)
  set center($0.LatLng value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCenter() => $_has(4);
  @$pb.TagNumber(5)
  void clearCenter() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LatLng ensureCenter() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.double get radiusMeters => $_getN(5);
  @$pb.TagNumber(6)
  set radiusMeters($core.double value) => $_setDouble(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRadiusMeters() => $_has(5);
  @$pb.TagNumber(6)
  void clearRadiusMeters() => $_clearField(6);

  @$pb.TagNumber(7)
  $0.Visibility get visibility => $_getN(6);
  @$pb.TagNumber(7)
  set visibility($0.Visibility value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasVisibility() => $_has(6);
  @$pb.TagNumber(7)
  void clearVisibility() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get category => $_getSZ(7);
  @$pb.TagNumber(8)
  set category($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasCategory() => $_has(7);
  @$pb.TagNumber(8)
  void clearCategory() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get photoAssetId => $_getSZ(8);
  @$pb.TagNumber(9)
  set photoAssetId($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasPhotoAssetId() => $_has(8);
  @$pb.TagNumber(9)
  void clearPhotoAssetId() => $_clearField(9);
}

class UpdatePlaceResponse extends $pb.GeneratedMessage {
  factory UpdatePlaceResponse({
    Place? place,
  }) {
    final result = UpdatePlaceResponse._();
    if (place != null) result.place = place;
    return result;
  }

  UpdatePlaceResponse._();

  factory UpdatePlaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlaceResponse()..mergeFromBuffer(data, registry);
  factory UpdatePlaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdatePlaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdatePlaceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: UpdatePlaceResponse.$_createMessage)
    ..aOM<Place>(1, _omitFieldNames ? '' : 'place',
        subBuilder: Place.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdatePlaceResponse copyWith(void Function(UpdatePlaceResponse) updates) =>
      super.copyWith((message) => updates(message as UpdatePlaceResponse))
          as UpdatePlaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdatePlaceResponse() / UpdatePlaceResponse.new instead')
  static UpdatePlaceResponse create() => UpdatePlaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdatePlaceResponse._();
  @$core.override
  UpdatePlaceResponse createEmptyInstance() => UpdatePlaceResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdatePlaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdatePlaceResponse>(
          UpdatePlaceResponse.$_createMessage);
  static UpdatePlaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Place get place => $_getN(0);
  @$pb.TagNumber(1)
  set place(Place value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlace() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlace() => $_clearField(1);
  @$pb.TagNumber(1)
  Place ensurePlace() => $_ensure(0);
}

class DeletePlaceRequest extends $pb.GeneratedMessage {
  factory DeletePlaceRequest({
    $core.String? placeId,
  }) {
    final result = DeletePlaceRequest._();
    if (placeId != null) result.placeId = placeId;
    return result;
  }

  DeletePlaceRequest._();

  factory DeletePlaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaceRequest()..mergeFromBuffer(data, registry);
  factory DeletePlaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePlaceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DeletePlaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'placeId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaceRequest copyWith(void Function(DeletePlaceRequest) updates) =>
      super.copyWith((message) => updates(message as DeletePlaceRequest))
          as DeletePlaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeletePlaceRequest() / DeletePlaceRequest.new instead')
  static DeletePlaceRequest create() => DeletePlaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeletePlaceRequest._();
  @$core.override
  DeletePlaceRequest createEmptyInstance() => DeletePlaceRequest._();
  @$core.pragma('dart2js:noInline')
  static DeletePlaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePlaceRequest>(
          DeletePlaceRequest.$_createMessage);
  static DeletePlaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get placeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set placeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaceId() => $_clearField(1);
}

class DeletePlaceResponse extends $pb.GeneratedMessage {
  factory DeletePlaceResponse() => DeletePlaceResponse._();

  DeletePlaceResponse._();

  factory DeletePlaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaceResponse()..mergeFromBuffer(data, registry);
  factory DeletePlaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePlaceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DeletePlaceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaceResponse copyWith(void Function(DeletePlaceResponse) updates) =>
      super.copyWith((message) => updates(message as DeletePlaceResponse))
          as DeletePlaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeletePlaceResponse() / DeletePlaceResponse.new instead')
  static DeletePlaceResponse create() => DeletePlaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeletePlaceResponse._();
  @$core.override
  DeletePlaceResponse createEmptyInstance() => DeletePlaceResponse._();
  @$core.pragma('dart2js:noInline')
  static DeletePlaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePlaceResponse>(
          DeletePlaceResponse.$_createMessage);
  static DeletePlaceResponse? _defaultInstance;
}

class GetPlaceRequest extends $pb.GeneratedMessage {
  factory GetPlaceRequest({
    $core.String? placeId,
  }) {
    final result = GetPlaceRequest._();
    if (placeId != null) result.placeId = placeId;
    return result;
  }

  GetPlaceRequest._();

  factory GetPlaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlaceRequest()..mergeFromBuffer(data, registry);
  factory GetPlaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPlaceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetPlaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'placeId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlaceRequest copyWith(void Function(GetPlaceRequest) updates) =>
      super.copyWith((message) => updates(message as GetPlaceRequest))
          as GetPlaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPlaceRequest() / GetPlaceRequest.new instead')
  static GetPlaceRequest create() => GetPlaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPlaceRequest._();
  @$core.override
  GetPlaceRequest createEmptyInstance() => GetPlaceRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPlaceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPlaceRequest>(
          GetPlaceRequest.$_createMessage);
  static GetPlaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get placeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set placeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaceId() => $_clearField(1);
}

class GetPlaceResponse extends $pb.GeneratedMessage {
  factory GetPlaceResponse({
    Place? place,
    $core.Iterable<PlaceRegular>? regulars,
    $core.Iterable<$0.UserSummary>? friendsVisited,
    $core.int? totalVisitCount,
    $core.Iterable<$core.String>? badges,
  }) {
    final result = GetPlaceResponse._();
    if (place != null) result.place = place;
    if (regulars != null) result.regulars.addAll(regulars);
    if (friendsVisited != null) result.friendsVisited.addAll(friendsVisited);
    if (totalVisitCount != null) result.totalVisitCount = totalVisitCount;
    if (badges != null) result.badges.addAll(badges);
    return result;
  }

  GetPlaceResponse._();

  factory GetPlaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlaceResponse()..mergeFromBuffer(data, registry);
  factory GetPlaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPlaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPlaceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetPlaceResponse.$_createMessage)
    ..aOM<Place>(1, _omitFieldNames ? '' : 'place',
        subBuilder: Place.$_createMessage)
    ..pPM<PlaceRegular>(2, _omitFieldNames ? '' : 'regulars',
        subBuilder: PlaceRegular.$_createMessage)
    ..pPM<$0.UserSummary>(3, _omitFieldNames ? '' : 'friendsVisited',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'totalVisitCount')
    ..pPS(5, _omitFieldNames ? '' : 'badges')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPlaceResponse copyWith(void Function(GetPlaceResponse) updates) =>
      super.copyWith((message) => updates(message as GetPlaceResponse))
          as GetPlaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPlaceResponse() / GetPlaceResponse.new instead')
  static GetPlaceResponse create() => GetPlaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPlaceResponse._();
  @$core.override
  GetPlaceResponse createEmptyInstance() => GetPlaceResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPlaceResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPlaceResponse>(
          GetPlaceResponse.$_createMessage);
  static GetPlaceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Place get place => $_getN(0);
  @$pb.TagNumber(1)
  set place(Place value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlace() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlace() => $_clearField(1);
  @$pb.TagNumber(1)
  Place ensurePlace() => $_ensure(0);

  /// Most frequent visitors ("regulars") among people allowed to see the place.
  @$pb.TagNumber(2)
  $pb.PbList<PlaceRegular> get regulars => $_getList(1);

  /// Friends who have been here.
  @$pb.TagNumber(3)
  $pb.PbList<$0.UserSummary> get friendsVisited => $_getList(2);

  /// Visits the caller knows about: their own and those of the people above.
  @$pb.TagNumber(4)
  $core.int get totalVisitCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set totalVisitCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTotalVisitCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearTotalVisitCount() => $_clearField(4);

  /// Tags such as GOOD_FOR_GROUPS, BEST_FRIENDS_HANG_HERE, LOYAL_REGULARS.
  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get badges => $_getList(4);
}

class PlaceRegular extends $pb.GeneratedMessage {
  factory PlaceRegular({
    $0.UserSummary? user,
    $core.int? visitCount,
    $core.int? rank,
  }) {
    final result = PlaceRegular._();
    if (user != null) result.user = user;
    if (visitCount != null) result.visitCount = visitCount;
    if (rank != null) result.rank = rank;
    return result;
  }

  PlaceRegular._();

  factory PlaceRegular.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceRegular()..mergeFromBuffer(data, registry);
  factory PlaceRegular.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceRegular()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaceRegular',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: PlaceRegular.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'visitCount')
    ..aI(3, _omitFieldNames ? '' : 'rank')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceRegular clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceRegular copyWith(void Function(PlaceRegular) updates) =>
      super.copyWith((message) => updates(message as PlaceRegular))
          as PlaceRegular;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlaceRegular() / PlaceRegular.new instead')
  static PlaceRegular create() => PlaceRegular._();
  static $pb.GeneratedMessage $_createMessage() => PlaceRegular._();
  @$core.override
  PlaceRegular createEmptyInstance() => PlaceRegular._();
  @$core.pragma('dart2js:noInline')
  static PlaceRegular getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlaceRegular>(
          PlaceRegular.$_createMessage);
  static PlaceRegular? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get visitCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set visitCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVisitCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearVisitCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get rank => $_getIZ(2);
  @$pb.TagNumber(3)
  set rank($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRank() => $_has(2);
  @$pb.TagNumber(3)
  void clearRank() => $_clearField(3);
}

class SearchPlacesRequest extends $pb.GeneratedMessage {
  factory SearchPlacesRequest({
    $core.String? query,
    $0.LatLng? near,
    $core.int? limit,
  }) {
    final result = SearchPlacesRequest._();
    if (query != null) result.query = query;
    if (near != null) result.near = near;
    if (limit != null) result.limit = limit;
    return result;
  }

  SearchPlacesRequest._();

  factory SearchPlacesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchPlacesRequest()..mergeFromBuffer(data, registry);
  factory SearchPlacesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchPlacesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchPlacesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SearchPlacesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'query')
    ..aOM<$0.LatLng>(2, _omitFieldNames ? '' : 'near',
        subBuilder: $0.LatLng.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchPlacesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchPlacesRequest copyWith(void Function(SearchPlacesRequest) updates) =>
      super.copyWith((message) => updates(message as SearchPlacesRequest))
          as SearchPlacesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SearchPlacesRequest() / SearchPlacesRequest.new instead')
  static SearchPlacesRequest create() => SearchPlacesRequest._();
  static $pb.GeneratedMessage $_createMessage() => SearchPlacesRequest._();
  @$core.override
  SearchPlacesRequest createEmptyInstance() => SearchPlacesRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchPlacesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchPlacesRequest>(
          SearchPlacesRequest.$_createMessage);
  static SearchPlacesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get query => $_getSZ(0);
  @$pb.TagNumber(1)
  set query($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuery() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuery() => $_clearField(1);

  /// Bias results toward this point.
  @$pb.TagNumber(2)
  $0.LatLng get near => $_getN(1);
  @$pb.TagNumber(2)
  set near($0.LatLng value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasNear() => $_has(1);
  @$pb.TagNumber(2)
  void clearNear() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LatLng ensureNear() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.int get limit => $_getIZ(2);
  @$pb.TagNumber(3)
  set limit($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLimit() => $_has(2);
  @$pb.TagNumber(3)
  void clearLimit() => $_clearField(3);
}

class SearchPlacesResponse extends $pb.GeneratedMessage {
  factory SearchPlacesResponse({
    $core.Iterable<PlaceSearchResult>? results,
  }) {
    final result = SearchPlacesResponse._();
    if (results != null) result.results.addAll(results);
    return result;
  }

  SearchPlacesResponse._();

  factory SearchPlacesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchPlacesResponse()..mergeFromBuffer(data, registry);
  factory SearchPlacesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchPlacesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchPlacesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SearchPlacesResponse.$_createMessage)
    ..pPM<PlaceSearchResult>(1, _omitFieldNames ? '' : 'results',
        subBuilder: PlaceSearchResult.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchPlacesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchPlacesResponse copyWith(void Function(SearchPlacesResponse) updates) =>
      super.copyWith((message) => updates(message as SearchPlacesResponse))
          as SearchPlacesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SearchPlacesResponse() / SearchPlacesResponse.new instead')
  static SearchPlacesResponse create() => SearchPlacesResponse._();
  static $pb.GeneratedMessage $_createMessage() => SearchPlacesResponse._();
  @$core.override
  SearchPlacesResponse createEmptyInstance() => SearchPlacesResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchPlacesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchPlacesResponse>(
          SearchPlacesResponse.$_createMessage);
  static SearchPlacesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PlaceSearchResult> get results => $_getList(0);
}

class PlaceSearchResult extends $pb.GeneratedMessage {
  factory PlaceSearchResult({
    Place? place,
    $core.String? name,
    $core.String? address,
    $0.LatLng? position,
    $core.double? distanceMeters,
    $core.Iterable<$0.UserSummary>? friendsVisited,
  }) {
    final result = PlaceSearchResult._();
    if (place != null) result.place = place;
    if (name != null) result.name = name;
    if (address != null) result.address = address;
    if (position != null) result.position = position;
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (friendsVisited != null) result.friendsVisited.addAll(friendsVisited);
    return result;
  }

  PlaceSearchResult._();

  factory PlaceSearchResult.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceSearchResult()..mergeFromBuffer(data, registry);
  factory PlaceSearchResult.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceSearchResult()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaceSearchResult',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: PlaceSearchResult.$_createMessage)
    ..aOM<Place>(1, _omitFieldNames ? '' : 'place',
        subBuilder: Place.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'name')
    ..aOS(3, _omitFieldNames ? '' : 'address')
    ..aOM<$0.LatLng>(4, _omitFieldNames ? '' : 'position',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(5, _omitFieldNames ? '' : 'distanceMeters')
    ..pPM<$0.UserSummary>(6, _omitFieldNames ? '' : 'friendsVisited',
        subBuilder: $0.UserSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceSearchResult clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceSearchResult copyWith(void Function(PlaceSearchResult) updates) =>
      super.copyWith((message) => updates(message as PlaceSearchResult))
          as PlaceSearchResult;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlaceSearchResult() / PlaceSearchResult.new instead')
  static PlaceSearchResult create() => PlaceSearchResult._();
  static $pb.GeneratedMessage $_createMessage() => PlaceSearchResult._();
  @$core.override
  PlaceSearchResult createEmptyInstance() => PlaceSearchResult._();
  @$core.pragma('dart2js:noInline')
  static PlaceSearchResult getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlaceSearchResult>(
          PlaceSearchResult.$_createMessage);
  static PlaceSearchResult? _defaultInstance;

  /// Set for Tokuly places; unset for raw geocoder hits.
  @$pb.TagNumber(1)
  Place get place => $_getN(0);
  @$pb.TagNumber(1)
  set place(Place value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPlace() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlace() => $_clearField(1);
  @$pb.TagNumber(1)
  Place ensurePlace() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get name => $_getSZ(1);
  @$pb.TagNumber(2)
  set name($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasName() => $_has(1);
  @$pb.TagNumber(2)
  void clearName() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get address => $_getSZ(2);
  @$pb.TagNumber(3)
  set address($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAddress() => $_has(2);
  @$pb.TagNumber(3)
  void clearAddress() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.LatLng get position => $_getN(3);
  @$pb.TagNumber(4)
  set position($0.LatLng value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPosition() => $_has(3);
  @$pb.TagNumber(4)
  void clearPosition() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.LatLng ensurePosition() => $_ensure(3);

  @$pb.TagNumber(5)
  $core.double get distanceMeters => $_getN(4);
  @$pb.TagNumber(5)
  set distanceMeters($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDistanceMeters() => $_has(4);
  @$pb.TagNumber(5)
  void clearDistanceMeters() => $_clearField(5);

  /// Friends who have visited (Tokuly places only).
  @$pb.TagNumber(6)
  $pb.PbList<$0.UserSummary> get friendsVisited => $_getList(5);
}

class ListPlaceSuggestionsRequest extends $pb.GeneratedMessage {
  factory ListPlaceSuggestionsRequest() => ListPlaceSuggestionsRequest._();

  ListPlaceSuggestionsRequest._();

  factory ListPlaceSuggestionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaceSuggestionsRequest()..mergeFromBuffer(data, registry);
  factory ListPlaceSuggestionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaceSuggestionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPlaceSuggestionsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListPlaceSuggestionsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaceSuggestionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaceSuggestionsRequest copyWith(
          void Function(ListPlaceSuggestionsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListPlaceSuggestionsRequest))
          as ListPlaceSuggestionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPlaceSuggestionsRequest() / ListPlaceSuggestionsRequest.new instead')
  static ListPlaceSuggestionsRequest create() =>
      ListPlaceSuggestionsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPlaceSuggestionsRequest._();
  @$core.override
  ListPlaceSuggestionsRequest createEmptyInstance() =>
      ListPlaceSuggestionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPlaceSuggestionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPlaceSuggestionsRequest>(
          ListPlaceSuggestionsRequest.$_createMessage);
  static ListPlaceSuggestionsRequest? _defaultInstance;
}

class ListPlaceSuggestionsResponse extends $pb.GeneratedMessage {
  factory ListPlaceSuggestionsResponse({
    $core.Iterable<PlaceSuggestion>? suggestions,
  }) {
    final result = ListPlaceSuggestionsResponse._();
    if (suggestions != null) result.suggestions.addAll(suggestions);
    return result;
  }

  ListPlaceSuggestionsResponse._();

  factory ListPlaceSuggestionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaceSuggestionsResponse()..mergeFromBuffer(data, registry);
  factory ListPlaceSuggestionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaceSuggestionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPlaceSuggestionsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListPlaceSuggestionsResponse.$_createMessage)
    ..pPM<PlaceSuggestion>(1, _omitFieldNames ? '' : 'suggestions',
        subBuilder: PlaceSuggestion.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaceSuggestionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaceSuggestionsResponse copyWith(
          void Function(ListPlaceSuggestionsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListPlaceSuggestionsResponse))
          as ListPlaceSuggestionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPlaceSuggestionsResponse() / ListPlaceSuggestionsResponse.new instead')
  static ListPlaceSuggestionsResponse create() =>
      ListPlaceSuggestionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPlaceSuggestionsResponse._();
  @$core.override
  ListPlaceSuggestionsResponse createEmptyInstance() =>
      ListPlaceSuggestionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPlaceSuggestionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPlaceSuggestionsResponse>(
          ListPlaceSuggestionsResponse.$_createMessage);
  static ListPlaceSuggestionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PlaceSuggestion> get suggestions => $_getList(0);
}

class PlaceSuggestion extends $pb.GeneratedMessage {
  factory PlaceSuggestion({
    $0.LatLng? center,
    $core.String? suggestedName,
    PlaceLabel? suggestedLabel,
    $core.int? visitCount,
    $fixnum.Int64? totalSeconds,
    PlaceSuggestionSource? source,
    $core.String? id,
    $core.String? importId,
    $core.String? address,
  }) {
    final result = PlaceSuggestion._();
    if (center != null) result.center = center;
    if (suggestedName != null) result.suggestedName = suggestedName;
    if (suggestedLabel != null) result.suggestedLabel = suggestedLabel;
    if (visitCount != null) result.visitCount = visitCount;
    if (totalSeconds != null) result.totalSeconds = totalSeconds;
    if (source != null) result.source = source;
    if (id != null) result.id = id;
    if (importId != null) result.importId = importId;
    if (address != null) result.address = address;
    return result;
  }

  PlaceSuggestion._();

  factory PlaceSuggestion.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceSuggestion()..mergeFromBuffer(data, registry);
  factory PlaceSuggestion.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceSuggestion()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaceSuggestion',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: PlaceSuggestion.$_createMessage)
    ..aOM<$0.LatLng>(1, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'suggestedName')
    ..aE<PlaceLabel>(3, _omitFieldNames ? '' : 'suggestedLabel',
        enumValues: PlaceLabel.values)
    ..aI(4, _omitFieldNames ? '' : 'visitCount')
    ..aInt64(5, _omitFieldNames ? '' : 'totalSeconds')
    ..aE<PlaceSuggestionSource>(6, _omitFieldNames ? '' : 'source',
        enumValues: PlaceSuggestionSource.values)
    ..aOS(7, _omitFieldNames ? '' : 'id')
    ..aOS(8, _omitFieldNames ? '' : 'importId')
    ..aOS(9, _omitFieldNames ? '' : 'address')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceSuggestion clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceSuggestion copyWith(void Function(PlaceSuggestion) updates) =>
      super.copyWith((message) => updates(message as PlaceSuggestion))
          as PlaceSuggestion;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlaceSuggestion() / PlaceSuggestion.new instead')
  static PlaceSuggestion create() => PlaceSuggestion._();
  static $pb.GeneratedMessage $_createMessage() => PlaceSuggestion._();
  @$core.override
  PlaceSuggestion createEmptyInstance() => PlaceSuggestion._();
  @$core.pragma('dart2js:noInline')
  static PlaceSuggestion getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlaceSuggestion>(
          PlaceSuggestion.$_createMessage);
  static PlaceSuggestion? _defaultInstance;

  @$pb.TagNumber(1)
  $0.LatLng get center => $_getN(0);
  @$pb.TagNumber(1)
  set center($0.LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCenter() => $_has(0);
  @$pb.TagNumber(1)
  void clearCenter() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LatLng ensureCenter() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get suggestedName => $_getSZ(1);
  @$pb.TagNumber(2)
  set suggestedName($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSuggestedName() => $_has(1);
  @$pb.TagNumber(2)
  void clearSuggestedName() => $_clearField(2);

  /// Guessed role (e.g. HOME after several consecutive nights).
  @$pb.TagNumber(3)
  PlaceLabel get suggestedLabel => $_getN(2);
  @$pb.TagNumber(3)
  set suggestedLabel(PlaceLabel value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSuggestedLabel() => $_has(2);
  @$pb.TagNumber(3)
  void clearSuggestedLabel() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get visitCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set visitCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasVisitCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearVisitCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get totalSeconds => $_getI64(4);
  @$pb.TagNumber(5)
  set totalSeconds($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTotalSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearTotalSeconds() => $_clearField(5);

  @$pb.TagNumber(6)
  PlaceSuggestionSource get source => $_getN(5);
  @$pb.TagNumber(6)
  set source(PlaceSuggestionSource value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSource() => $_has(5);
  @$pb.TagNumber(6)
  void clearSource() => $_clearField(6);

  /// Set for a suggestion of an import: what CreatePlace and
  /// DismissPlaceSuggestion take.
  @$pb.TagNumber(7)
  $core.String get id => $_getSZ(6);
  @$pb.TagNumber(7)
  set id($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasId() => $_has(6);
  @$pb.TagNumber(7)
  void clearId() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get importId => $_getSZ(7);
  @$pb.TagNumber(8)
  set importId($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasImportId() => $_has(7);
  @$pb.TagNumber(8)
  void clearImportId() => $_clearField(8);

  /// The address the export gave the visit, when it gave one.
  @$pb.TagNumber(9)
  $core.String get address => $_getSZ(8);
  @$pb.TagNumber(9)
  set address($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasAddress() => $_has(8);
  @$pb.TagNumber(9)
  void clearAddress() => $_clearField(9);
}

class DismissPlaceSuggestionRequest extends $pb.GeneratedMessage {
  factory DismissPlaceSuggestionRequest({
    $core.String? suggestionId,
  }) {
    final result = DismissPlaceSuggestionRequest._();
    if (suggestionId != null) result.suggestionId = suggestionId;
    return result;
  }

  DismissPlaceSuggestionRequest._();

  factory DismissPlaceSuggestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissPlaceSuggestionRequest()..mergeFromBuffer(data, registry);
  factory DismissPlaceSuggestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissPlaceSuggestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DismissPlaceSuggestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DismissPlaceSuggestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'suggestionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissPlaceSuggestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissPlaceSuggestionRequest copyWith(
          void Function(DismissPlaceSuggestionRequest) updates) =>
      super.copyWith(
              (message) => updates(message as DismissPlaceSuggestionRequest))
          as DismissPlaceSuggestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DismissPlaceSuggestionRequest() / DismissPlaceSuggestionRequest.new instead')
  static DismissPlaceSuggestionRequest create() =>
      DismissPlaceSuggestionRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DismissPlaceSuggestionRequest._();
  @$core.override
  DismissPlaceSuggestionRequest createEmptyInstance() =>
      DismissPlaceSuggestionRequest._();
  @$core.pragma('dart2js:noInline')
  static DismissPlaceSuggestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DismissPlaceSuggestionRequest>(
          DismissPlaceSuggestionRequest.$_createMessage);
  static DismissPlaceSuggestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get suggestionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set suggestionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSuggestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSuggestionId() => $_clearField(1);
}

class DismissPlaceSuggestionResponse extends $pb.GeneratedMessage {
  factory DismissPlaceSuggestionResponse() =>
      DismissPlaceSuggestionResponse._();

  DismissPlaceSuggestionResponse._();

  factory DismissPlaceSuggestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissPlaceSuggestionResponse()..mergeFromBuffer(data, registry);
  factory DismissPlaceSuggestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DismissPlaceSuggestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DismissPlaceSuggestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DismissPlaceSuggestionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissPlaceSuggestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DismissPlaceSuggestionResponse copyWith(
          void Function(DismissPlaceSuggestionResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DismissPlaceSuggestionResponse))
          as DismissPlaceSuggestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DismissPlaceSuggestionResponse() / DismissPlaceSuggestionResponse.new instead')
  static DismissPlaceSuggestionResponse create() =>
      DismissPlaceSuggestionResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DismissPlaceSuggestionResponse._();
  @$core.override
  DismissPlaceSuggestionResponse createEmptyInstance() =>
      DismissPlaceSuggestionResponse._();
  @$core.pragma('dart2js:noInline')
  static DismissPlaceSuggestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DismissPlaceSuggestionResponse>(
          DismissPlaceSuggestionResponse.$_createMessage);
  static DismissPlaceSuggestionResponse? _defaultInstance;
}

class SavePlaceRequest extends $pb.GeneratedMessage {
  factory SavePlaceRequest({
    $core.String? placeId,
  }) {
    final result = SavePlaceRequest._();
    if (placeId != null) result.placeId = placeId;
    return result;
  }

  SavePlaceRequest._();

  factory SavePlaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SavePlaceRequest()..mergeFromBuffer(data, registry);
  factory SavePlaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SavePlaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SavePlaceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SavePlaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'placeId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SavePlaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SavePlaceRequest copyWith(void Function(SavePlaceRequest) updates) =>
      super.copyWith((message) => updates(message as SavePlaceRequest))
          as SavePlaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SavePlaceRequest() / SavePlaceRequest.new instead')
  static SavePlaceRequest create() => SavePlaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => SavePlaceRequest._();
  @$core.override
  SavePlaceRequest createEmptyInstance() => SavePlaceRequest._();
  @$core.pragma('dart2js:noInline')
  static SavePlaceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SavePlaceRequest>(
          SavePlaceRequest.$_createMessage);
  static SavePlaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get placeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set placeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaceId() => $_clearField(1);
}

class SavePlaceResponse extends $pb.GeneratedMessage {
  factory SavePlaceResponse() => SavePlaceResponse._();

  SavePlaceResponse._();

  factory SavePlaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SavePlaceResponse()..mergeFromBuffer(data, registry);
  factory SavePlaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SavePlaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SavePlaceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SavePlaceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SavePlaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SavePlaceResponse copyWith(void Function(SavePlaceResponse) updates) =>
      super.copyWith((message) => updates(message as SavePlaceResponse))
          as SavePlaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SavePlaceResponse() / SavePlaceResponse.new instead')
  static SavePlaceResponse create() => SavePlaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => SavePlaceResponse._();
  @$core.override
  SavePlaceResponse createEmptyInstance() => SavePlaceResponse._();
  @$core.pragma('dart2js:noInline')
  static SavePlaceResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SavePlaceResponse>(
          SavePlaceResponse.$_createMessage);
  static SavePlaceResponse? _defaultInstance;
}

class UnsavePlaceRequest extends $pb.GeneratedMessage {
  factory UnsavePlaceRequest({
    $core.String? placeId,
  }) {
    final result = UnsavePlaceRequest._();
    if (placeId != null) result.placeId = placeId;
    return result;
  }

  UnsavePlaceRequest._();

  factory UnsavePlaceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsavePlaceRequest()..mergeFromBuffer(data, registry);
  factory UnsavePlaceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsavePlaceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnsavePlaceRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: UnsavePlaceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'placeId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsavePlaceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsavePlaceRequest copyWith(void Function(UnsavePlaceRequest) updates) =>
      super.copyWith((message) => updates(message as UnsavePlaceRequest))
          as UnsavePlaceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UnsavePlaceRequest() / UnsavePlaceRequest.new instead')
  static UnsavePlaceRequest create() => UnsavePlaceRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnsavePlaceRequest._();
  @$core.override
  UnsavePlaceRequest createEmptyInstance() => UnsavePlaceRequest._();
  @$core.pragma('dart2js:noInline')
  static UnsavePlaceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnsavePlaceRequest>(
          UnsavePlaceRequest.$_createMessage);
  static UnsavePlaceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get placeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set placeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaceId() => $_clearField(1);
}

class UnsavePlaceResponse extends $pb.GeneratedMessage {
  factory UnsavePlaceResponse() => UnsavePlaceResponse._();

  UnsavePlaceResponse._();

  factory UnsavePlaceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsavePlaceResponse()..mergeFromBuffer(data, registry);
  factory UnsavePlaceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsavePlaceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnsavePlaceResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: UnsavePlaceResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsavePlaceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsavePlaceResponse copyWith(void Function(UnsavePlaceResponse) updates) =>
      super.copyWith((message) => updates(message as UnsavePlaceResponse))
          as UnsavePlaceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UnsavePlaceResponse() / UnsavePlaceResponse.new instead')
  static UnsavePlaceResponse create() => UnsavePlaceResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnsavePlaceResponse._();
  @$core.override
  UnsavePlaceResponse createEmptyInstance() => UnsavePlaceResponse._();
  @$core.pragma('dart2js:noInline')
  static UnsavePlaceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnsavePlaceResponse>(
          UnsavePlaceResponse.$_createMessage);
  static UnsavePlaceResponse? _defaultInstance;
}

class ListSavedPlacesRequest extends $pb.GeneratedMessage {
  factory ListSavedPlacesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListSavedPlacesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSavedPlacesRequest._();

  factory ListSavedPlacesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSavedPlacesRequest()..mergeFromBuffer(data, registry);
  factory ListSavedPlacesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSavedPlacesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSavedPlacesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListSavedPlacesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSavedPlacesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSavedPlacesRequest copyWith(
          void Function(ListSavedPlacesRequest) updates) =>
      super.copyWith((message) => updates(message as ListSavedPlacesRequest))
          as ListSavedPlacesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSavedPlacesRequest() / ListSavedPlacesRequest.new instead')
  static ListSavedPlacesRequest create() => ListSavedPlacesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSavedPlacesRequest._();
  @$core.override
  ListSavedPlacesRequest createEmptyInstance() => ListSavedPlacesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSavedPlacesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSavedPlacesRequest>(
          ListSavedPlacesRequest.$_createMessage);
  static ListSavedPlacesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);
}

class ListSavedPlacesResponse extends $pb.GeneratedMessage {
  factory ListSavedPlacesResponse({
    $core.Iterable<Place>? places,
    $0.PageInfo? page,
  }) {
    final result = ListSavedPlacesResponse._();
    if (places != null) result.places.addAll(places);
    if (page != null) result.page = page;
    return result;
  }

  ListSavedPlacesResponse._();

  factory ListSavedPlacesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSavedPlacesResponse()..mergeFromBuffer(data, registry);
  factory ListSavedPlacesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSavedPlacesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSavedPlacesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListSavedPlacesResponse.$_createMessage)
    ..pPM<Place>(1, _omitFieldNames ? '' : 'places',
        subBuilder: Place.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSavedPlacesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSavedPlacesResponse copyWith(
          void Function(ListSavedPlacesResponse) updates) =>
      super.copyWith((message) => updates(message as ListSavedPlacesResponse))
          as ListSavedPlacesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSavedPlacesResponse() / ListSavedPlacesResponse.new instead')
  static ListSavedPlacesResponse create() => ListSavedPlacesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSavedPlacesResponse._();
  @$core.override
  ListSavedPlacesResponse createEmptyInstance() => ListSavedPlacesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSavedPlacesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSavedPlacesResponse>(
          ListSavedPlacesResponse.$_createMessage);
  static ListSavedPlacesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Place> get places => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ReverseGeocodeRequest extends $pb.GeneratedMessage {
  factory ReverseGeocodeRequest({
    $0.LatLng? position,
    $core.String? language,
  }) {
    final result = ReverseGeocodeRequest._();
    if (position != null) result.position = position;
    if (language != null) result.language = language;
    return result;
  }

  ReverseGeocodeRequest._();

  factory ReverseGeocodeRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReverseGeocodeRequest()..mergeFromBuffer(data, registry);
  factory ReverseGeocodeRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReverseGeocodeRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReverseGeocodeRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ReverseGeocodeRequest.$_createMessage)
    ..aOM<$0.LatLng>(1, _omitFieldNames ? '' : 'position',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'language')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReverseGeocodeRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReverseGeocodeRequest copyWith(
          void Function(ReverseGeocodeRequest) updates) =>
      super.copyWith((message) => updates(message as ReverseGeocodeRequest))
          as ReverseGeocodeRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReverseGeocodeRequest() / ReverseGeocodeRequest.new instead')
  static ReverseGeocodeRequest create() => ReverseGeocodeRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReverseGeocodeRequest._();
  @$core.override
  ReverseGeocodeRequest createEmptyInstance() => ReverseGeocodeRequest._();
  @$core.pragma('dart2js:noInline')
  static ReverseGeocodeRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReverseGeocodeRequest>(
          ReverseGeocodeRequest.$_createMessage);
  static ReverseGeocodeRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.LatLng get position => $_getN(0);
  @$pb.TagNumber(1)
  set position($0.LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPosition() => $_has(0);
  @$pb.TagNumber(1)
  void clearPosition() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LatLng ensurePosition() => $_ensure(0);

  /// BCP 47 language for names; defaults to the account locale.
  @$pb.TagNumber(2)
  $core.String get language => $_getSZ(1);
  @$pb.TagNumber(2)
  set language($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLanguage() => $_has(1);
  @$pb.TagNumber(2)
  void clearLanguage() => $_clearField(2);
}

class ReverseGeocodeResponse extends $pb.GeneratedMessage {
  factory ReverseGeocodeResponse({
    GeocodeResult? result,
  }) {
    final result$ = ReverseGeocodeResponse._();
    if (result != null) result$.result = result;
    return result$;
  }

  ReverseGeocodeResponse._();

  factory ReverseGeocodeResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReverseGeocodeResponse()..mergeFromBuffer(data, registry);
  factory ReverseGeocodeResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReverseGeocodeResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReverseGeocodeResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ReverseGeocodeResponse.$_createMessage)
    ..aOM<GeocodeResult>(1, _omitFieldNames ? '' : 'result',
        subBuilder: GeocodeResult.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReverseGeocodeResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReverseGeocodeResponse copyWith(
          void Function(ReverseGeocodeResponse) updates) =>
      super.copyWith((message) => updates(message as ReverseGeocodeResponse))
          as ReverseGeocodeResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReverseGeocodeResponse() / ReverseGeocodeResponse.new instead')
  static ReverseGeocodeResponse create() => ReverseGeocodeResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReverseGeocodeResponse._();
  @$core.override
  ReverseGeocodeResponse createEmptyInstance() => ReverseGeocodeResponse._();
  @$core.pragma('dart2js:noInline')
  static ReverseGeocodeResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReverseGeocodeResponse>(
          ReverseGeocodeResponse.$_createMessage);
  static ReverseGeocodeResponse? _defaultInstance;

  @$pb.TagNumber(1)
  GeocodeResult get result => $_getN(0);
  @$pb.TagNumber(1)
  set result(GeocodeResult value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasResult() => $_has(0);
  @$pb.TagNumber(1)
  void clearResult() => $_clearField(1);
  @$pb.TagNumber(1)
  GeocodeResult ensureResult() => $_ensure(0);
}

class GeocodeResult extends $pb.GeneratedMessage {
  factory GeocodeResult({
    $core.String? name,
    $core.String? locality,
    $core.String? region,
    $core.String? country,
    $core.String? countryCode,
    $core.String? timeZone,
  }) {
    final result = GeocodeResult._();
    if (name != null) result.name = name;
    if (locality != null) result.locality = locality;
    if (region != null) result.region = region;
    if (country != null) result.country = country;
    if (countryCode != null) result.countryCode = countryCode;
    if (timeZone != null) result.timeZone = timeZone;
    return result;
  }

  GeocodeResult._();

  factory GeocodeResult.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GeocodeResult()..mergeFromBuffer(data, registry);
  factory GeocodeResult.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GeocodeResult()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GeocodeResult',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GeocodeResult.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'locality')
    ..aOS(3, _omitFieldNames ? '' : 'region')
    ..aOS(4, _omitFieldNames ? '' : 'country')
    ..aOS(5, _omitFieldNames ? '' : 'countryCode')
    ..aOS(6, _omitFieldNames ? '' : 'timeZone')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GeocodeResult clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GeocodeResult copyWith(void Function(GeocodeResult) updates) =>
      super.copyWith((message) => updates(message as GeocodeResult))
          as GeocodeResult;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GeocodeResult() / GeocodeResult.new instead')
  static GeocodeResult create() => GeocodeResult._();
  static $pb.GeneratedMessage $_createMessage() => GeocodeResult._();
  @$core.override
  GeocodeResult createEmptyInstance() => GeocodeResult._();
  @$core.pragma('dart2js:noInline')
  static GeocodeResult getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GeocodeResult>(
          GeocodeResult.$_createMessage);
  static GeocodeResult? _defaultInstance;

  /// Best short display name, e.g. "渋谷区".
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get locality => $_getSZ(1);
  @$pb.TagNumber(2)
  set locality($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLocality() => $_has(1);
  @$pb.TagNumber(2)
  void clearLocality() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get region => $_getSZ(2);
  @$pb.TagNumber(3)
  set region($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRegion() => $_has(2);
  @$pb.TagNumber(3)
  void clearRegion() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get country => $_getSZ(3);
  @$pb.TagNumber(4)
  set country($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCountry() => $_has(3);
  @$pb.TagNumber(4)
  void clearCountry() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get countryCode => $_getSZ(4);
  @$pb.TagNumber(5)
  set countryCode($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCountryCode() => $_has(4);
  @$pb.TagNumber(5)
  void clearCountryCode() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get timeZone => $_getSZ(5);
  @$pb.TagNumber(6)
  set timeZone($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTimeZone() => $_has(5);
  @$pb.TagNumber(6)
  void clearTimeZone() => $_clearField(6);
}

enum CheckInRequest_Where { placeId, position, notSet }

class CheckInRequest extends $pb.GeneratedMessage {
  factory CheckInRequest({
    $core.String? placeId,
    $0.LatLng? position,
    $core.String? message,
    $core.Iterable<$core.String>? withUserIds,
  }) {
    final result = CheckInRequest._();
    if (placeId != null) result.placeId = placeId;
    if (position != null) result.position = position;
    if (message != null) result.message = message;
    if (withUserIds != null) result.withUserIds.addAll(withUserIds);
    return result;
  }

  CheckInRequest._();

  factory CheckInRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInRequest()..mergeFromBuffer(data, registry);
  factory CheckInRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, CheckInRequest_Where>
      _CheckInRequest_WhereByTag = {
    1: CheckInRequest_Where.placeId,
    2: CheckInRequest_Where.position,
    0: CheckInRequest_Where.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckInRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CheckInRequest.$_createMessage)
    ..oo(0, [1, 2])
    ..aOS(1, _omitFieldNames ? '' : 'placeId')
    ..aOM<$0.LatLng>(2, _omitFieldNames ? '' : 'position',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'message')
    ..pPS(4, _omitFieldNames ? '' : 'withUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInRequest copyWith(void Function(CheckInRequest) updates) =>
      super.copyWith((message) => updates(message as CheckInRequest))
          as CheckInRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheckInRequest() / CheckInRequest.new instead')
  static CheckInRequest create() => CheckInRequest._();
  static $pb.GeneratedMessage $_createMessage() => CheckInRequest._();
  @$core.override
  CheckInRequest createEmptyInstance() => CheckInRequest._();
  @$core.pragma('dart2js:noInline')
  static CheckInRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CheckInRequest>(
          CheckInRequest.$_createMessage);
  static CheckInRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  CheckInRequest_Where whichWhere() =>
      _CheckInRequest_WhereByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  void clearWhere() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get placeId => $_getSZ(0);
  @$pb.TagNumber(1)
  set placeId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPlaceId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPlaceId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LatLng get position => $_getN(1);
  @$pb.TagNumber(2)
  set position($0.LatLng value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPosition() => $_has(1);
  @$pb.TagNumber(2)
  void clearPosition() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LatLng ensurePosition() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get message => $_getSZ(2);
  @$pb.TagNumber(3)
  set message($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMessage() => $_has(2);
  @$pb.TagNumber(3)
  void clearMessage() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get withUserIds => $_getList(3);
}

class CheckInResponse extends $pb.GeneratedMessage {
  factory CheckInResponse({
    Visit? visit,
  }) {
    final result = CheckInResponse._();
    if (visit != null) result.visit = visit;
    return result;
  }

  CheckInResponse._();

  factory CheckInResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInResponse()..mergeFromBuffer(data, registry);
  factory CheckInResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CheckInResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CheckInResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CheckInResponse.$_createMessage)
    ..aOM<Visit>(1, _omitFieldNames ? '' : 'visit',
        subBuilder: Visit.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CheckInResponse copyWith(void Function(CheckInResponse) updates) =>
      super.copyWith((message) => updates(message as CheckInResponse))
          as CheckInResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CheckInResponse() / CheckInResponse.new instead')
  static CheckInResponse create() => CheckInResponse._();
  static $pb.GeneratedMessage $_createMessage() => CheckInResponse._();
  @$core.override
  CheckInResponse createEmptyInstance() => CheckInResponse._();
  @$core.pragma('dart2js:noInline')
  static CheckInResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CheckInResponse>(
          CheckInResponse.$_createMessage);
  static CheckInResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Visit get visit => $_getN(0);
  @$pb.TagNumber(1)
  set visit(Visit value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasVisit() => $_has(0);
  @$pb.TagNumber(1)
  void clearVisit() => $_clearField(1);
  @$pb.TagNumber(1)
  Visit ensureVisit() => $_ensure(0);
}

class Visit extends $pb.GeneratedMessage {
  factory Visit({
    $core.String? id,
    Place? place,
    $core.String? name,
    $0.LatLng? center,
    $1.Timestamp? arrivedAt,
    $1.Timestamp? departedAt,
    $fixnum.Int64? durationSeconds,
    $core.Iterable<$0.UserSummary>? withFriends,
    $core.bool? checkIn,
    $core.String? message,
    $core.String? locality,
  }) {
    final result = Visit._();
    if (id != null) result.id = id;
    if (place != null) result.place = place;
    if (name != null) result.name = name;
    if (center != null) result.center = center;
    if (arrivedAt != null) result.arrivedAt = arrivedAt;
    if (departedAt != null) result.departedAt = departedAt;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (withFriends != null) result.withFriends.addAll(withFriends);
    if (checkIn != null) result.checkIn = checkIn;
    if (message != null) result.message = message;
    if (locality != null) result.locality = locality;
    return result;
  }

  Visit._();

  factory Visit.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Visit()..mergeFromBuffer(data, registry);
  factory Visit.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Visit()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Visit',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Visit.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<Place>(2, _omitFieldNames ? '' : 'place',
        subBuilder: Place.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOM<$0.LatLng>(4, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'arrivedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'departedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aInt64(7, _omitFieldNames ? '' : 'durationSeconds')
    ..pPM<$0.UserSummary>(8, _omitFieldNames ? '' : 'withFriends',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'checkIn')
    ..aOS(10, _omitFieldNames ? '' : 'message')
    ..aOS(11, _omitFieldNames ? '' : 'locality')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Visit clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Visit copyWith(void Function(Visit) updates) =>
      super.copyWith((message) => updates(message as Visit)) as Visit;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Visit() / Visit.new instead')
  static Visit create() => Visit._();
  static $pb.GeneratedMessage $_createMessage() => Visit._();
  @$core.override
  Visit createEmptyInstance() => Visit._();
  @$core.pragma('dart2js:noInline')
  static Visit getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Visit>(Visit.$_createMessage);
  static Visit? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Set when the stay matched a known place.
  @$pb.TagNumber(2)
  Place get place => $_getN(1);
  @$pb.TagNumber(2)
  set place(Place value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPlace() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlace() => $_clearField(2);
  @$pb.TagNumber(2)
  Place ensurePlace() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.LatLng get center => $_getN(3);
  @$pb.TagNumber(4)
  set center($0.LatLng value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCenter() => $_has(3);
  @$pb.TagNumber(4)
  void clearCenter() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.LatLng ensureCenter() => $_ensure(3);

  @$pb.TagNumber(5)
  $1.Timestamp get arrivedAt => $_getN(4);
  @$pb.TagNumber(5)
  set arrivedAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasArrivedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearArrivedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureArrivedAt() => $_ensure(4);

  /// Unset while the visit is ongoing.
  @$pb.TagNumber(6)
  $1.Timestamp get departedAt => $_getN(5);
  @$pb.TagNumber(6)
  set departedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDepartedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearDepartedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureDepartedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $fixnum.Int64 get durationSeconds => $_getI64(6);
  @$pb.TagNumber(7)
  set durationSeconds($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDurationSeconds() => $_has(6);
  @$pb.TagNumber(7)
  void clearDurationSeconds() => $_clearField(7);

  @$pb.TagNumber(8)
  $pb.PbList<$0.UserSummary> get withFriends => $_getList(7);

  /// Created by a manual check-in.
  @$pb.TagNumber(9)
  $core.bool get checkIn => $_getBF(8);
  @$pb.TagNumber(9)
  set checkIn($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasCheckIn() => $_has(8);
  @$pb.TagNumber(9)
  void clearCheckIn() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.String get message => $_getSZ(9);
  @$pb.TagNumber(10)
  set message($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasMessage() => $_has(9);
  @$pb.TagNumber(10)
  void clearMessage() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.String get locality => $_getSZ(10);
  @$pb.TagNumber(11)
  set locality($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasLocality() => $_has(10);
  @$pb.TagNumber(11)
  void clearLocality() => $_clearField(11);
}

class ListVisitsRequest extends $pb.GeneratedMessage {
  factory ListVisitsRequest({
    $1.Timestamp? from,
    $1.Timestamp? to,
    $core.String? placeId,
    $0.PageRequest? page,
  }) {
    final result = ListVisitsRequest._();
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (placeId != null) result.placeId = placeId;
    if (page != null) result.page = page;
    return result;
  }

  ListVisitsRequest._();

  factory ListVisitsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListVisitsRequest()..mergeFromBuffer(data, registry);
  factory ListVisitsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListVisitsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListVisitsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListVisitsRequest.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'placeId')
    ..aOM<$0.PageRequest>(4, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListVisitsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListVisitsRequest copyWith(void Function(ListVisitsRequest) updates) =>
      super.copyWith((message) => updates(message as ListVisitsRequest))
          as ListVisitsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListVisitsRequest() / ListVisitsRequest.new instead')
  static ListVisitsRequest create() => ListVisitsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListVisitsRequest._();
  @$core.override
  ListVisitsRequest createEmptyInstance() => ListVisitsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListVisitsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListVisitsRequest>(
          ListVisitsRequest.$_createMessage);
  static ListVisitsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Timestamp get from => $_getN(0);
  @$pb.TagNumber(1)
  set from($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFrom() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureFrom() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get to => $_getN(1);
  @$pb.TagNumber(2)
  set to($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTo() => $_has(1);
  @$pb.TagNumber(2)
  void clearTo() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureTo() => $_ensure(1);

  /// Optional: visits to one place.
  @$pb.TagNumber(3)
  $core.String get placeId => $_getSZ(2);
  @$pb.TagNumber(3)
  set placeId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPlaceId() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlaceId() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.PageRequest get page => $_getN(3);
  @$pb.TagNumber(4)
  set page($0.PageRequest value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPage() => $_has(3);
  @$pb.TagNumber(4)
  void clearPage() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.PageRequest ensurePage() => $_ensure(3);
}

class ListVisitsResponse extends $pb.GeneratedMessage {
  factory ListVisitsResponse({
    $core.Iterable<Visit>? visits,
    $0.PageInfo? page,
  }) {
    final result = ListVisitsResponse._();
    if (visits != null) result.visits.addAll(visits);
    if (page != null) result.page = page;
    return result;
  }

  ListVisitsResponse._();

  factory ListVisitsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListVisitsResponse()..mergeFromBuffer(data, registry);
  factory ListVisitsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListVisitsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListVisitsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListVisitsResponse.$_createMessage)
    ..pPM<Visit>(1, _omitFieldNames ? '' : 'visits',
        subBuilder: Visit.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListVisitsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListVisitsResponse copyWith(void Function(ListVisitsResponse) updates) =>
      super.copyWith((message) => updates(message as ListVisitsResponse))
          as ListVisitsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListVisitsResponse() / ListVisitsResponse.new instead')
  static ListVisitsResponse create() => ListVisitsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListVisitsResponse._();
  @$core.override
  ListVisitsResponse createEmptyInstance() => ListVisitsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListVisitsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListVisitsResponse>(
          ListVisitsResponse.$_createMessage);
  static ListVisitsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Visit> get visits => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class ListActiveDaysRequest extends $pb.GeneratedMessage {
  factory ListActiveDaysRequest({
    $core.int? year,
    $core.int? month,
    $core.String? timeZone,
  }) {
    final result = ListActiveDaysRequest._();
    if (year != null) result.year = year;
    if (month != null) result.month = month;
    if (timeZone != null) result.timeZone = timeZone;
    return result;
  }

  ListActiveDaysRequest._();

  factory ListActiveDaysRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListActiveDaysRequest()..mergeFromBuffer(data, registry);
  factory ListActiveDaysRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListActiveDaysRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListActiveDaysRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListActiveDaysRequest.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'year')
    ..aI(2, _omitFieldNames ? '' : 'month')
    ..aOS(3, _omitFieldNames ? '' : 'timeZone')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListActiveDaysRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListActiveDaysRequest copyWith(
          void Function(ListActiveDaysRequest) updates) =>
      super.copyWith((message) => updates(message as ListActiveDaysRequest))
          as ListActiveDaysRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListActiveDaysRequest() / ListActiveDaysRequest.new instead')
  static ListActiveDaysRequest create() => ListActiveDaysRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListActiveDaysRequest._();
  @$core.override
  ListActiveDaysRequest createEmptyInstance() => ListActiveDaysRequest._();
  @$core.pragma('dart2js:noInline')
  static ListActiveDaysRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListActiveDaysRequest>(
          ListActiveDaysRequest.$_createMessage);
  static ListActiveDaysRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get year => $_getIZ(0);
  @$pb.TagNumber(1)
  set year($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasYear() => $_has(0);
  @$pb.TagNumber(1)
  void clearYear() => $_clearField(1);

  /// 1-12.
  @$pb.TagNumber(2)
  $core.int get month => $_getIZ(1);
  @$pb.TagNumber(2)
  set month($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMonth() => $_has(1);
  @$pb.TagNumber(2)
  void clearMonth() => $_clearField(2);

  /// IANA time zone used to cut days; defaults to the account time zone.
  @$pb.TagNumber(3)
  $core.String get timeZone => $_getSZ(2);
  @$pb.TagNumber(3)
  set timeZone($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTimeZone() => $_has(2);
  @$pb.TagNumber(3)
  void clearTimeZone() => $_clearField(3);
}

class ListActiveDaysResponse extends $pb.GeneratedMessage {
  factory ListActiveDaysResponse({
    $core.Iterable<DaySummary>? days,
  }) {
    final result = ListActiveDaysResponse._();
    if (days != null) result.days.addAll(days);
    return result;
  }

  ListActiveDaysResponse._();

  factory ListActiveDaysResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListActiveDaysResponse()..mergeFromBuffer(data, registry);
  factory ListActiveDaysResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListActiveDaysResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListActiveDaysResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListActiveDaysResponse.$_createMessage)
    ..pPM<DaySummary>(1, _omitFieldNames ? '' : 'days',
        subBuilder: DaySummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListActiveDaysResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListActiveDaysResponse copyWith(
          void Function(ListActiveDaysResponse) updates) =>
      super.copyWith((message) => updates(message as ListActiveDaysResponse))
          as ListActiveDaysResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListActiveDaysResponse() / ListActiveDaysResponse.new instead')
  static ListActiveDaysResponse create() => ListActiveDaysResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListActiveDaysResponse._();
  @$core.override
  ListActiveDaysResponse createEmptyInstance() => ListActiveDaysResponse._();
  @$core.pragma('dart2js:noInline')
  static ListActiveDaysResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListActiveDaysResponse>(
          ListActiveDaysResponse.$_createMessage);
  static ListActiveDaysResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<DaySummary> get days => $_getList(0);
}

class DaySummary extends $pb.GeneratedMessage {
  factory DaySummary({
    $core.String? date,
    $core.double? distanceMeters,
    $core.int? visitCount,
    $core.int? newCellCount,
    $core.bool? hasMemo,
    $0.Image? thumbnail,
    $core.String? topLocality,
  }) {
    final result = DaySummary._();
    if (date != null) result.date = date;
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (visitCount != null) result.visitCount = visitCount;
    if (newCellCount != null) result.newCellCount = newCellCount;
    if (hasMemo != null) result.hasMemo = hasMemo;
    if (thumbnail != null) result.thumbnail = thumbnail;
    if (topLocality != null) result.topLocality = topLocality;
    return result;
  }

  DaySummary._();

  factory DaySummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DaySummary()..mergeFromBuffer(data, registry);
  factory DaySummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DaySummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DaySummary',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DaySummary.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aD(2, _omitFieldNames ? '' : 'distanceMeters')
    ..aI(3, _omitFieldNames ? '' : 'visitCount')
    ..aI(4, _omitFieldNames ? '' : 'newCellCount')
    ..aOB(5, _omitFieldNames ? '' : 'hasMemo')
    ..aOM<$0.Image>(6, _omitFieldNames ? '' : 'thumbnail',
        subBuilder: $0.Image.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'topLocality')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DaySummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DaySummary copyWith(void Function(DaySummary) updates) =>
      super.copyWith((message) => updates(message as DaySummary)) as DaySummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DaySummary() / DaySummary.new instead')
  static DaySummary create() => DaySummary._();
  static $pb.GeneratedMessage $_createMessage() => DaySummary._();
  @$core.override
  DaySummary createEmptyInstance() => DaySummary._();
  @$core.pragma('dart2js:noInline')
  static DaySummary getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DaySummary>(DaySummary.$_createMessage);
  static DaySummary? _defaultInstance;

  /// YYYY-MM-DD.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.double get distanceMeters => $_getN(1);
  @$pb.TagNumber(2)
  set distanceMeters($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDistanceMeters() => $_has(1);
  @$pb.TagNumber(2)
  void clearDistanceMeters() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get visitCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set visitCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasVisitCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearVisitCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get newCellCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set newCellCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNewCellCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearNewCellCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get hasMemo => $_getBF(4);
  @$pb.TagNumber(5)
  set hasMemo($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasHasMemo() => $_has(4);
  @$pb.TagNumber(5)
  void clearHasMemo() => $_clearField(5);

  /// First memo photo, if any.
  @$pb.TagNumber(6)
  $0.Image get thumbnail => $_getN(5);
  @$pb.TagNumber(6)
  set thumbnail($0.Image value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasThumbnail() => $_has(5);
  @$pb.TagNumber(6)
  void clearThumbnail() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Image ensureThumbnail() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.String get topLocality => $_getSZ(6);
  @$pb.TagNumber(7)
  set topLocality($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasTopLocality() => $_has(6);
  @$pb.TagNumber(7)
  void clearTopLocality() => $_clearField(7);
}

class GetDayRequest extends $pb.GeneratedMessage {
  factory GetDayRequest({
    $core.String? date,
    $core.String? timeZone,
  }) {
    final result = GetDayRequest._();
    if (date != null) result.date = date;
    if (timeZone != null) result.timeZone = timeZone;
    return result;
  }

  GetDayRequest._();

  factory GetDayRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDayRequest()..mergeFromBuffer(data, registry);
  factory GetDayRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDayRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDayRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetDayRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aOS(2, _omitFieldNames ? '' : 'timeZone')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDayRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDayRequest copyWith(void Function(GetDayRequest) updates) =>
      super.copyWith((message) => updates(message as GetDayRequest))
          as GetDayRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDayRequest() / GetDayRequest.new instead')
  static GetDayRequest create() => GetDayRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDayRequest._();
  @$core.override
  GetDayRequest createEmptyInstance() => GetDayRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDayRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetDayRequest>(
          GetDayRequest.$_createMessage);
  static GetDayRequest? _defaultInstance;

  /// YYYY-MM-DD.
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get timeZone => $_getSZ(1);
  @$pb.TagNumber(2)
  set timeZone($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTimeZone() => $_has(1);
  @$pb.TagNumber(2)
  void clearTimeZone() => $_clearField(2);
}

class GetDayResponse extends $pb.GeneratedMessage {
  factory GetDayResponse({
    DaySummary? summary,
    $core.String? pathPolyline,
    $core.Iterable<Visit>? visits,
    $core.Iterable<$0.UserSummary>? friendsMet,
    DayMemo? memo,
    $0.BoundingBox? bounds,
    $core.double? maxSpeedMps,
  }) {
    final result = GetDayResponse._();
    if (summary != null) result.summary = summary;
    if (pathPolyline != null) result.pathPolyline = pathPolyline;
    if (visits != null) result.visits.addAll(visits);
    if (friendsMet != null) result.friendsMet.addAll(friendsMet);
    if (memo != null) result.memo = memo;
    if (bounds != null) result.bounds = bounds;
    if (maxSpeedMps != null) result.maxSpeedMps = maxSpeedMps;
    return result;
  }

  GetDayResponse._();

  factory GetDayResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDayResponse()..mergeFromBuffer(data, registry);
  factory GetDayResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDayResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDayResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetDayResponse.$_createMessage)
    ..aOM<DaySummary>(1, _omitFieldNames ? '' : 'summary',
        subBuilder: DaySummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'pathPolyline')
    ..pPM<Visit>(3, _omitFieldNames ? '' : 'visits',
        subBuilder: Visit.$_createMessage)
    ..pPM<$0.UserSummary>(4, _omitFieldNames ? '' : 'friendsMet',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<DayMemo>(5, _omitFieldNames ? '' : 'memo',
        subBuilder: DayMemo.$_createMessage)
    ..aOM<$0.BoundingBox>(6, _omitFieldNames ? '' : 'bounds',
        subBuilder: $0.BoundingBox.$_createMessage)
    ..aD(7, _omitFieldNames ? '' : 'maxSpeedMps')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDayResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDayResponse copyWith(void Function(GetDayResponse) updates) =>
      super.copyWith((message) => updates(message as GetDayResponse))
          as GetDayResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetDayResponse() / GetDayResponse.new instead')
  static GetDayResponse create() => GetDayResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDayResponse._();
  @$core.override
  GetDayResponse createEmptyInstance() => GetDayResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDayResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetDayResponse>(
          GetDayResponse.$_createMessage);
  static GetDayResponse? _defaultInstance;

  @$pb.TagNumber(1)
  DaySummary get summary => $_getN(0);
  @$pb.TagNumber(1)
  set summary(DaySummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSummary() => $_has(0);
  @$pb.TagNumber(1)
  void clearSummary() => $_clearField(1);
  @$pb.TagNumber(1)
  DaySummary ensureSummary() => $_ensure(0);

  /// Google encoded polyline (precision 5) of the simplified path. Empty when
  /// the raw history store cannot be reached; the rest of the day is unaffected.
  @$pb.TagNumber(2)
  $core.String get pathPolyline => $_getSZ(1);
  @$pb.TagNumber(2)
  set pathPolyline($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPathPolyline() => $_has(1);
  @$pb.TagNumber(2)
  void clearPathPolyline() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<Visit> get visits => $_getList(2);

  @$pb.TagNumber(4)
  $pb.PbList<$0.UserSummary> get friendsMet => $_getList(3);

  @$pb.TagNumber(5)
  DayMemo get memo => $_getN(4);
  @$pb.TagNumber(5)
  set memo(DayMemo value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasMemo() => $_has(4);
  @$pb.TagNumber(5)
  void clearMemo() => $_clearField(5);
  @$pb.TagNumber(5)
  DayMemo ensureMemo() => $_ensure(4);

  @$pb.TagNumber(6)
  $0.BoundingBox get bounds => $_getN(5);
  @$pb.TagNumber(6)
  set bounds($0.BoundingBox value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasBounds() => $_has(5);
  @$pb.TagNumber(6)
  void clearBounds() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.BoundingBox ensureBounds() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.double get maxSpeedMps => $_getN(6);
  @$pb.TagNumber(7)
  set maxSpeedMps($core.double value) => $_setDouble(6, value);
  @$pb.TagNumber(7)
  $core.bool hasMaxSpeedMps() => $_has(6);
  @$pb.TagNumber(7)
  void clearMaxSpeedMps() => $_clearField(7);
}

class DayMemo extends $pb.GeneratedMessage {
  factory DayMemo({
    $core.String? text,
    $core.Iterable<$0.Image>? photos,
    $1.Timestamp? updatedAt,
  }) {
    final result = DayMemo._();
    if (text != null) result.text = text;
    if (photos != null) result.photos.addAll(photos);
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  DayMemo._();

  factory DayMemo.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DayMemo()..mergeFromBuffer(data, registry);
  factory DayMemo.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DayMemo()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DayMemo',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DayMemo.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..pPM<$0.Image>(2, _omitFieldNames ? '' : 'photos',
        subBuilder: $0.Image.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DayMemo clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DayMemo copyWith(void Function(DayMemo) updates) =>
      super.copyWith((message) => updates(message as DayMemo)) as DayMemo;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DayMemo() / DayMemo.new instead')
  static DayMemo create() => DayMemo._();
  static $pb.GeneratedMessage $_createMessage() => DayMemo._();
  @$core.override
  DayMemo createEmptyInstance() => DayMemo._();
  @$core.pragma('dart2js:noInline')
  static DayMemo getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DayMemo>(DayMemo.$_createMessage);
  static DayMemo? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  @$pb.TagNumber(2)
  $pb.PbList<$0.Image> get photos => $_getList(1);

  @$pb.TagNumber(3)
  $1.Timestamp get updatedAt => $_getN(2);
  @$pb.TagNumber(3)
  set updatedAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasUpdatedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearUpdatedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureUpdatedAt() => $_ensure(2);
}

class GetRouteRequest extends $pb.GeneratedMessage {
  factory GetRouteRequest({
    $1.Timestamp? from,
    $1.Timestamp? to,
    $core.int? maxPoints,
  }) {
    final result = GetRouteRequest._();
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (maxPoints != null) result.maxPoints = maxPoints;
    return result;
  }

  GetRouteRequest._();

  factory GetRouteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRouteRequest()..mergeFromBuffer(data, registry);
  factory GetRouteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRouteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRouteRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetRouteRequest.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'maxPoints')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRouteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRouteRequest copyWith(void Function(GetRouteRequest) updates) =>
      super.copyWith((message) => updates(message as GetRouteRequest))
          as GetRouteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetRouteRequest() / GetRouteRequest.new instead')
  static GetRouteRequest create() => GetRouteRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetRouteRequest._();
  @$core.override
  GetRouteRequest createEmptyInstance() => GetRouteRequest._();
  @$core.pragma('dart2js:noInline')
  static GetRouteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetRouteRequest>(
          GetRouteRequest.$_createMessage);
  static GetRouteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Timestamp get from => $_getN(0);
  @$pb.TagNumber(1)
  set from($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFrom() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureFrom() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get to => $_getN(1);
  @$pb.TagNumber(2)
  set to($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTo() => $_has(1);
  @$pb.TagNumber(2)
  void clearTo() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureTo() => $_ensure(1);

  /// Server downsamples to at most this many points (default 2000).
  @$pb.TagNumber(3)
  $core.int get maxPoints => $_getIZ(2);
  @$pb.TagNumber(3)
  set maxPoints($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMaxPoints() => $_has(2);
  @$pb.TagNumber(3)
  void clearMaxPoints() => $_clearField(3);
}

class GetRouteResponse extends $pb.GeneratedMessage {
  factory GetRouteResponse({
    $core.Iterable<RoutePoint>? points,
  }) {
    final result = GetRouteResponse._();
    if (points != null) result.points.addAll(points);
    return result;
  }

  GetRouteResponse._();

  factory GetRouteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRouteResponse()..mergeFromBuffer(data, registry);
  factory GetRouteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRouteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRouteResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetRouteResponse.$_createMessage)
    ..pPM<RoutePoint>(1, _omitFieldNames ? '' : 'points',
        subBuilder: RoutePoint.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRouteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRouteResponse copyWith(void Function(GetRouteResponse) updates) =>
      super.copyWith((message) => updates(message as GetRouteResponse))
          as GetRouteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetRouteResponse() / GetRouteResponse.new instead')
  static GetRouteResponse create() => GetRouteResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetRouteResponse._();
  @$core.override
  GetRouteResponse createEmptyInstance() => GetRouteResponse._();
  @$core.pragma('dart2js:noInline')
  static GetRouteResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetRouteResponse>(
          GetRouteResponse.$_createMessage);
  static GetRouteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<RoutePoint> get points => $_getList(0);
}

class RoutePoint extends $pb.GeneratedMessage {
  factory RoutePoint({
    $0.LatLng? position,
    $1.Timestamp? recordedAt,
    $core.double? speedMps,
    Activity? activity,
  }) {
    final result = RoutePoint._();
    if (position != null) result.position = position;
    if (recordedAt != null) result.recordedAt = recordedAt;
    if (speedMps != null) result.speedMps = speedMps;
    if (activity != null) result.activity = activity;
    return result;
  }

  RoutePoint._();

  factory RoutePoint.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoutePoint()..mergeFromBuffer(data, registry);
  factory RoutePoint.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RoutePoint()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RoutePoint',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: RoutePoint.$_createMessage)
    ..aOM<$0.LatLng>(1, _omitFieldNames ? '' : 'position',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'recordedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aD(3, _omitFieldNames ? '' : 'speedMps')
    ..aE<Activity>(4, _omitFieldNames ? '' : 'activity',
        enumValues: Activity.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoutePoint clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RoutePoint copyWith(void Function(RoutePoint) updates) =>
      super.copyWith((message) => updates(message as RoutePoint)) as RoutePoint;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RoutePoint() / RoutePoint.new instead')
  static RoutePoint create() => RoutePoint._();
  static $pb.GeneratedMessage $_createMessage() => RoutePoint._();
  @$core.override
  RoutePoint createEmptyInstance() => RoutePoint._();
  @$core.pragma('dart2js:noInline')
  static RoutePoint getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RoutePoint>(RoutePoint.$_createMessage);
  static RoutePoint? _defaultInstance;

  @$pb.TagNumber(1)
  $0.LatLng get position => $_getN(0);
  @$pb.TagNumber(1)
  set position($0.LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPosition() => $_has(0);
  @$pb.TagNumber(1)
  void clearPosition() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LatLng ensurePosition() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get recordedAt => $_getN(1);
  @$pb.TagNumber(2)
  set recordedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRecordedAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearRecordedAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureRecordedAt() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.double get speedMps => $_getN(2);
  @$pb.TagNumber(3)
  set speedMps($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSpeedMps() => $_has(2);
  @$pb.TagNumber(3)
  void clearSpeedMps() => $_clearField(3);

  @$pb.TagNumber(4)
  Activity get activity => $_getN(3);
  @$pb.TagNumber(4)
  set activity(Activity value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasActivity() => $_has(3);
  @$pb.TagNumber(4)
  void clearActivity() => $_clearField(4);
}

class SetDayMemoRequest extends $pb.GeneratedMessage {
  factory SetDayMemoRequest({
    $core.String? date,
    $core.String? text,
    $core.Iterable<$core.String>? photoAssetIds,
  }) {
    final result = SetDayMemoRequest._();
    if (date != null) result.date = date;
    if (text != null) result.text = text;
    if (photoAssetIds != null) result.photoAssetIds.addAll(photoAssetIds);
    return result;
  }

  SetDayMemoRequest._();

  factory SetDayMemoRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDayMemoRequest()..mergeFromBuffer(data, registry);
  factory SetDayMemoRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDayMemoRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetDayMemoRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SetDayMemoRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..pPS(3, _omitFieldNames ? '' : 'photoAssetIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDayMemoRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDayMemoRequest copyWith(void Function(SetDayMemoRequest) updates) =>
      super.copyWith((message) => updates(message as SetDayMemoRequest))
          as SetDayMemoRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetDayMemoRequest() / SetDayMemoRequest.new instead')
  static SetDayMemoRequest create() => SetDayMemoRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetDayMemoRequest._();
  @$core.override
  SetDayMemoRequest createEmptyInstance() => SetDayMemoRequest._();
  @$core.pragma('dart2js:noInline')
  static SetDayMemoRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SetDayMemoRequest>(
          SetDayMemoRequest.$_createMessage);
  static SetDayMemoRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get photoAssetIds => $_getList(2);
}

class SetDayMemoResponse extends $pb.GeneratedMessage {
  factory SetDayMemoResponse({
    DayMemo? memo,
  }) {
    final result = SetDayMemoResponse._();
    if (memo != null) result.memo = memo;
    return result;
  }

  SetDayMemoResponse._();

  factory SetDayMemoResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDayMemoResponse()..mergeFromBuffer(data, registry);
  factory SetDayMemoResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetDayMemoResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetDayMemoResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SetDayMemoResponse.$_createMessage)
    ..aOM<DayMemo>(1, _omitFieldNames ? '' : 'memo',
        subBuilder: DayMemo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDayMemoResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetDayMemoResponse copyWith(void Function(SetDayMemoResponse) updates) =>
      super.copyWith((message) => updates(message as SetDayMemoResponse))
          as SetDayMemoResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SetDayMemoResponse() / SetDayMemoResponse.new instead')
  static SetDayMemoResponse create() => SetDayMemoResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetDayMemoResponse._();
  @$core.override
  SetDayMemoResponse createEmptyInstance() => SetDayMemoResponse._();
  @$core.pragma('dart2js:noInline')
  static SetDayMemoResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetDayMemoResponse>(
          SetDayMemoResponse.$_createMessage);
  static SetDayMemoResponse? _defaultInstance;

  @$pb.TagNumber(1)
  DayMemo get memo => $_getN(0);
  @$pb.TagNumber(1)
  set memo(DayMemo value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMemo() => $_has(0);
  @$pb.TagNumber(1)
  void clearMemo() => $_clearField(1);
  @$pb.TagNumber(1)
  DayMemo ensureMemo() => $_ensure(0);
}

class Night extends $pb.GeneratedMessage {
  factory Night({
    $core.String? date,
    Place? place,
    $core.String? name,
    $0.LatLng? center,
    $1.Timestamp? from,
    $1.Timestamp? to,
    $core.Iterable<$0.UserSummary>? withFriends,
    $core.bool? atHome,
  }) {
    final result = Night._();
    if (date != null) result.date = date;
    if (place != null) result.place = place;
    if (name != null) result.name = name;
    if (center != null) result.center = center;
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (withFriends != null) result.withFriends.addAll(withFriends);
    if (atHome != null) result.atHome = atHome;
    return result;
  }

  Night._();

  factory Night.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Night()..mergeFromBuffer(data, registry);
  factory Night.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Night()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Night',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Night.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'date')
    ..aOM<Place>(2, _omitFieldNames ? '' : 'place',
        subBuilder: Place.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOM<$0.LatLng>(4, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPM<$0.UserSummary>(7, _omitFieldNames ? '' : 'withFriends',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(8, _omitFieldNames ? '' : 'atHome')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Night clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Night copyWith(void Function(Night) updates) =>
      super.copyWith((message) => updates(message as Night)) as Night;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Night() / Night.new instead')
  static Night create() => Night._();
  static $pb.GeneratedMessage $_createMessage() => Night._();
  @$core.override
  Night createEmptyInstance() => Night._();
  @$core.pragma('dart2js:noInline')
  static Night getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Night>(Night.$_createMessage);
  static Night? _defaultInstance;

  /// The evening's date (YYYY-MM-DD).
  @$pb.TagNumber(1)
  $core.String get date => $_getSZ(0);
  @$pb.TagNumber(1)
  set date($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDate() => $_has(0);
  @$pb.TagNumber(1)
  void clearDate() => $_clearField(1);

  @$pb.TagNumber(2)
  Place get place => $_getN(1);
  @$pb.TagNumber(2)
  set place(Place value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPlace() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlace() => $_clearField(2);
  @$pb.TagNumber(2)
  Place ensurePlace() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  @$pb.TagNumber(4)
  $0.LatLng get center => $_getN(3);
  @$pb.TagNumber(4)
  set center($0.LatLng value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCenter() => $_has(3);
  @$pb.TagNumber(4)
  void clearCenter() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.LatLng ensureCenter() => $_ensure(3);

  @$pb.TagNumber(5)
  $1.Timestamp get from => $_getN(4);
  @$pb.TagNumber(5)
  set from($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasFrom() => $_has(4);
  @$pb.TagNumber(5)
  void clearFrom() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureFrom() => $_ensure(4);

  @$pb.TagNumber(6)
  $1.Timestamp get to => $_getN(5);
  @$pb.TagNumber(6)
  set to($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasTo() => $_has(5);
  @$pb.TagNumber(6)
  void clearTo() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureTo() => $_ensure(5);

  @$pb.TagNumber(7)
  $pb.PbList<$0.UserSummary> get withFriends => $_getList(6);

  @$pb.TagNumber(8)
  $core.bool get atHome => $_getBF(7);
  @$pb.TagNumber(8)
  set atHome($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAtHome() => $_has(7);
  @$pb.TagNumber(8)
  void clearAtHome() => $_clearField(8);
}

class ListNightsRequest extends $pb.GeneratedMessage {
  factory ListNightsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListNightsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListNightsRequest._();

  factory ListNightsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNightsRequest()..mergeFromBuffer(data, registry);
  factory ListNightsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNightsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNightsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListNightsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNightsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNightsRequest copyWith(void Function(ListNightsRequest) updates) =>
      super.copyWith((message) => updates(message as ListNightsRequest))
          as ListNightsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListNightsRequest() / ListNightsRequest.new instead')
  static ListNightsRequest create() => ListNightsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListNightsRequest._();
  @$core.override
  ListNightsRequest createEmptyInstance() => ListNightsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListNightsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListNightsRequest>(
          ListNightsRequest.$_createMessage);
  static ListNightsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);
}

class ListNightsResponse extends $pb.GeneratedMessage {
  factory ListNightsResponse({
    $core.Iterable<Night>? nights,
    $0.PageInfo? page,
  }) {
    final result = ListNightsResponse._();
    if (nights != null) result.nights.addAll(nights);
    if (page != null) result.page = page;
    return result;
  }

  ListNightsResponse._();

  factory ListNightsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNightsResponse()..mergeFromBuffer(data, registry);
  factory ListNightsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListNightsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListNightsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListNightsResponse.$_createMessage)
    ..pPM<Night>(1, _omitFieldNames ? '' : 'nights',
        subBuilder: Night.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNightsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListNightsResponse copyWith(void Function(ListNightsResponse) updates) =>
      super.copyWith((message) => updates(message as ListNightsResponse))
          as ListNightsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListNightsResponse() / ListNightsResponse.new instead')
  static ListNightsResponse create() => ListNightsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListNightsResponse._();
  @$core.override
  ListNightsResponse createEmptyInstance() => ListNightsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListNightsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListNightsResponse>(
          ListNightsResponse.$_createMessage);
  static ListNightsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Night> get nights => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class GetStatsRequest extends $pb.GeneratedMessage {
  factory GetStatsRequest({
    $1.Timestamp? from,
    $1.Timestamp? to,
  }) {
    final result = GetStatsRequest._();
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    return result;
  }

  GetStatsRequest._();

  factory GetStatsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStatsRequest()..mergeFromBuffer(data, registry);
  factory GetStatsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStatsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStatsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetStatsRequest.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStatsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStatsRequest copyWith(void Function(GetStatsRequest) updates) =>
      super.copyWith((message) => updates(message as GetStatsRequest))
          as GetStatsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStatsRequest() / GetStatsRequest.new instead')
  static GetStatsRequest create() => GetStatsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetStatsRequest._();
  @$core.override
  GetStatsRequest createEmptyInstance() => GetStatsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetStatsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStatsRequest>(
          GetStatsRequest.$_createMessage);
  static GetStatsRequest? _defaultInstance;

  /// Unset = all time.
  @$pb.TagNumber(1)
  $1.Timestamp get from => $_getN(0);
  @$pb.TagNumber(1)
  set from($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFrom() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureFrom() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get to => $_getN(1);
  @$pb.TagNumber(2)
  set to($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTo() => $_has(1);
  @$pb.TagNumber(2)
  void clearTo() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureTo() => $_ensure(1);
}

class GetStatsResponse extends $pb.GeneratedMessage {
  factory GetStatsResponse({
    $core.double? distanceMeters,
    $core.int? visitCount,
    $core.int? placeCount,
    $core.int? countryCount,
    $core.int? regionCount,
    $fixnum.Int64? cellCount,
    $core.int? bumpCount,
    $core.int? nightsAway,
    $core.double? maxSpeedMps,
    $core.Iterable<ActivityDistance>? byActivity,
    $core.Iterable<$core.String>? countryCodes,
  }) {
    final result = GetStatsResponse._();
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (visitCount != null) result.visitCount = visitCount;
    if (placeCount != null) result.placeCount = placeCount;
    if (countryCount != null) result.countryCount = countryCount;
    if (regionCount != null) result.regionCount = regionCount;
    if (cellCount != null) result.cellCount = cellCount;
    if (bumpCount != null) result.bumpCount = bumpCount;
    if (nightsAway != null) result.nightsAway = nightsAway;
    if (maxSpeedMps != null) result.maxSpeedMps = maxSpeedMps;
    if (byActivity != null) result.byActivity.addAll(byActivity);
    if (countryCodes != null) result.countryCodes.addAll(countryCodes);
    return result;
  }

  GetStatsResponse._();

  factory GetStatsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStatsResponse()..mergeFromBuffer(data, registry);
  factory GetStatsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetStatsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetStatsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetStatsResponse.$_createMessage)
    ..aD(1, _omitFieldNames ? '' : 'distanceMeters')
    ..aI(2, _omitFieldNames ? '' : 'visitCount')
    ..aI(3, _omitFieldNames ? '' : 'placeCount')
    ..aI(4, _omitFieldNames ? '' : 'countryCount')
    ..aI(5, _omitFieldNames ? '' : 'regionCount')
    ..aInt64(6, _omitFieldNames ? '' : 'cellCount')
    ..aI(7, _omitFieldNames ? '' : 'bumpCount')
    ..aI(8, _omitFieldNames ? '' : 'nightsAway')
    ..aD(9, _omitFieldNames ? '' : 'maxSpeedMps')
    ..pPM<ActivityDistance>(10, _omitFieldNames ? '' : 'byActivity',
        subBuilder: ActivityDistance.$_createMessage)
    ..pPS(11, _omitFieldNames ? '' : 'countryCodes')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStatsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetStatsResponse copyWith(void Function(GetStatsResponse) updates) =>
      super.copyWith((message) => updates(message as GetStatsResponse))
          as GetStatsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetStatsResponse() / GetStatsResponse.new instead')
  static GetStatsResponse create() => GetStatsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetStatsResponse._();
  @$core.override
  GetStatsResponse createEmptyInstance() => GetStatsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetStatsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetStatsResponse>(
          GetStatsResponse.$_createMessage);
  static GetStatsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.double get distanceMeters => $_getN(0);
  @$pb.TagNumber(1)
  set distanceMeters($core.double value) => $_setDouble(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDistanceMeters() => $_has(0);
  @$pb.TagNumber(1)
  void clearDistanceMeters() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get visitCount => $_getIZ(1);
  @$pb.TagNumber(2)
  set visitCount($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVisitCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearVisitCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get placeCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set placeCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPlaceCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlaceCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get countryCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set countryCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCountryCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearCountryCount() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get regionCount => $_getIZ(4);
  @$pb.TagNumber(5)
  set regionCount($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRegionCount() => $_has(4);
  @$pb.TagNumber(5)
  void clearRegionCount() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get cellCount => $_getI64(5);
  @$pb.TagNumber(6)
  set cellCount($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCellCount() => $_has(5);
  @$pb.TagNumber(6)
  void clearCellCount() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get bumpCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set bumpCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasBumpCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearBumpCount() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.int get nightsAway => $_getIZ(7);
  @$pb.TagNumber(8)
  set nightsAway($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasNightsAway() => $_has(7);
  @$pb.TagNumber(8)
  void clearNightsAway() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.double get maxSpeedMps => $_getN(8);
  @$pb.TagNumber(9)
  set maxSpeedMps($core.double value) => $_setDouble(8, value);
  @$pb.TagNumber(9)
  $core.bool hasMaxSpeedMps() => $_has(8);
  @$pb.TagNumber(9)
  void clearMaxSpeedMps() => $_clearField(9);

  /// Distance split by activity (walking, driving...).
  @$pb.TagNumber(10)
  $pb.PbList<ActivityDistance> get byActivity => $_getList(9);

  @$pb.TagNumber(11)
  $pb.PbList<$core.String> get countryCodes => $_getList(10);
}

class ActivityDistance extends $pb.GeneratedMessage {
  factory ActivityDistance({
    Activity? activity,
    $core.double? distanceMeters,
    $fixnum.Int64? durationSeconds,
  }) {
    final result = ActivityDistance._();
    if (activity != null) result.activity = activity;
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    return result;
  }

  ActivityDistance._();

  factory ActivityDistance.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ActivityDistance()..mergeFromBuffer(data, registry);
  factory ActivityDistance.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ActivityDistance()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ActivityDistance',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ActivityDistance.$_createMessage)
    ..aE<Activity>(1, _omitFieldNames ? '' : 'activity',
        enumValues: Activity.values)
    ..aD(2, _omitFieldNames ? '' : 'distanceMeters')
    ..aInt64(3, _omitFieldNames ? '' : 'durationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ActivityDistance clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ActivityDistance copyWith(void Function(ActivityDistance) updates) =>
      super.copyWith((message) => updates(message as ActivityDistance))
          as ActivityDistance;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ActivityDistance() / ActivityDistance.new instead')
  static ActivityDistance create() => ActivityDistance._();
  static $pb.GeneratedMessage $_createMessage() => ActivityDistance._();
  @$core.override
  ActivityDistance createEmptyInstance() => ActivityDistance._();
  @$core.pragma('dart2js:noInline')
  static ActivityDistance getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ActivityDistance>(
          ActivityDistance.$_createMessage);
  static ActivityDistance? _defaultInstance;

  @$pb.TagNumber(1)
  Activity get activity => $_getN(0);
  @$pb.TagNumber(1)
  set activity(Activity value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasActivity() => $_has(0);
  @$pb.TagNumber(1)
  void clearActivity() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.double get distanceMeters => $_getN(1);
  @$pb.TagNumber(2)
  set distanceMeters($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDistanceMeters() => $_has(1);
  @$pb.TagNumber(2)
  void clearDistanceMeters() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get durationSeconds => $_getI64(2);
  @$pb.TagNumber(3)
  set durationSeconds($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDurationSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearDurationSeconds() => $_clearField(3);
}

class DeleteHistoryRequest extends $pb.GeneratedMessage {
  factory DeleteHistoryRequest({
    $1.Timestamp? from,
    $1.Timestamp? to,
    $core.bool? includeFootprints,
  }) {
    final result = DeleteHistoryRequest._();
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (includeFootprints != null) result.includeFootprints = includeFootprints;
    return result;
  }

  DeleteHistoryRequest._();

  factory DeleteHistoryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHistoryRequest()..mergeFromBuffer(data, registry);
  factory DeleteHistoryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHistoryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteHistoryRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DeleteHistoryRequest.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'includeFootprints')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHistoryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHistoryRequest copyWith(void Function(DeleteHistoryRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteHistoryRequest))
          as DeleteHistoryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteHistoryRequest() / DeleteHistoryRequest.new instead')
  static DeleteHistoryRequest create() => DeleteHistoryRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteHistoryRequest._();
  @$core.override
  DeleteHistoryRequest createEmptyInstance() => DeleteHistoryRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteHistoryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteHistoryRequest>(
          DeleteHistoryRequest.$_createMessage);
  static DeleteHistoryRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Timestamp get from => $_getN(0);
  @$pb.TagNumber(1)
  set from($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFrom() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureFrom() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get to => $_getN(1);
  @$pb.TagNumber(2)
  set to($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTo() => $_has(1);
  @$pb.TagNumber(2)
  void clearTo() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureTo() => $_ensure(1);

  /// Also remove footprint cells first uncovered in the range.
  @$pb.TagNumber(3)
  $core.bool get includeFootprints => $_getBF(2);
  @$pb.TagNumber(3)
  set includeFootprints($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIncludeFootprints() => $_has(2);
  @$pb.TagNumber(3)
  void clearIncludeFootprints() => $_clearField(3);
}

class DeleteHistoryResponse extends $pb.GeneratedMessage {
  factory DeleteHistoryResponse() => DeleteHistoryResponse._();

  DeleteHistoryResponse._();

  factory DeleteHistoryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHistoryResponse()..mergeFromBuffer(data, registry);
  factory DeleteHistoryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteHistoryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteHistoryResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DeleteHistoryResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHistoryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteHistoryResponse copyWith(
          void Function(DeleteHistoryResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteHistoryResponse))
          as DeleteHistoryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteHistoryResponse() / DeleteHistoryResponse.new instead')
  static DeleteHistoryResponse create() => DeleteHistoryResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteHistoryResponse._();
  @$core.override
  DeleteHistoryResponse createEmptyInstance() => DeleteHistoryResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteHistoryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteHistoryResponse>(
          DeleteHistoryResponse.$_createMessage);
  static DeleteHistoryResponse? _defaultInstance;
}

class GetCellsRequest extends $pb.GeneratedMessage {
  factory GetCellsRequest({
    $core.String? userId,
    $0.BoundingBox? bounds,
    $core.double? zoom,
  }) {
    final result = GetCellsRequest._();
    if (userId != null) result.userId = userId;
    if (bounds != null) result.bounds = bounds;
    if (zoom != null) result.zoom = zoom;
    return result;
  }

  GetCellsRequest._();

  factory GetCellsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCellsRequest()..mergeFromBuffer(data, registry);
  factory GetCellsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCellsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCellsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetCellsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.BoundingBox>(2, _omitFieldNames ? '' : 'bounds',
        subBuilder: $0.BoundingBox.$_createMessage)
    ..aD(3, _omitFieldNames ? '' : 'zoom')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCellsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCellsRequest copyWith(void Function(GetCellsRequest) updates) =>
      super.copyWith((message) => updates(message as GetCellsRequest))
          as GetCellsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCellsRequest() / GetCellsRequest.new instead')
  static GetCellsRequest create() => GetCellsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCellsRequest._();
  @$core.override
  GetCellsRequest createEmptyInstance() => GetCellsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCellsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCellsRequest>(
          GetCellsRequest.$_createMessage);
  static GetCellsRequest? _defaultInstance;

  /// Empty = the caller. Friends see each other's cells; others only stats.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.BoundingBox get bounds => $_getN(1);
  @$pb.TagNumber(2)
  set bounds($0.BoundingBox value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBounds() => $_has(1);
  @$pb.TagNumber(2)
  void clearBounds() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.BoundingBox ensureBounds() => $_ensure(1);

  /// Map zoom level; the server picks a matching H3 resolution.
  @$pb.TagNumber(3)
  $core.double get zoom => $_getN(2);
  @$pb.TagNumber(3)
  set zoom($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasZoom() => $_has(2);
  @$pb.TagNumber(3)
  void clearZoom() => $_clearField(3);
}

class GetCellsResponse extends $pb.GeneratedMessage {
  factory GetCellsResponse({
    $core.Iterable<$core.String>? cells,
    $core.int? resolution,
    $core.bool? truncated,
  }) {
    final result = GetCellsResponse._();
    if (cells != null) result.cells.addAll(cells);
    if (resolution != null) result.resolution = resolution;
    if (truncated != null) result.truncated = truncated;
    return result;
  }

  GetCellsResponse._();

  factory GetCellsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCellsResponse()..mergeFromBuffer(data, registry);
  factory GetCellsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCellsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCellsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetCellsResponse.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'cells')
    ..aI(2, _omitFieldNames ? '' : 'resolution')
    ..aOB(3, _omitFieldNames ? '' : 'truncated')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCellsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCellsResponse copyWith(void Function(GetCellsResponse) updates) =>
      super.copyWith((message) => updates(message as GetCellsResponse))
          as GetCellsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCellsResponse() / GetCellsResponse.new instead')
  static GetCellsResponse create() => GetCellsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCellsResponse._();
  @$core.override
  GetCellsResponse createEmptyInstance() => GetCellsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCellsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCellsResponse>(
          GetCellsResponse.$_createMessage);
  static GetCellsResponse? _defaultInstance;

  /// H3 cell indexes as 15-char hex strings.
  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get cells => $_getList(0);

  /// H3 resolution of `cells`.
  @$pb.TagNumber(2)
  $core.int get resolution => $_getIZ(1);
  @$pb.TagNumber(2)
  set resolution($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasResolution() => $_has(1);
  @$pb.TagNumber(2)
  void clearResolution() => $_clearField(2);

  /// True when the viewport holds more cells than the server returns at once.
  @$pb.TagNumber(3)
  $core.bool get truncated => $_getBF(2);
  @$pb.TagNumber(3)
  set truncated($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTruncated() => $_has(2);
  @$pb.TagNumber(3)
  void clearTruncated() => $_clearField(3);
}

class Region extends $pb.GeneratedMessage {
  factory Region({
    $core.String? id,
    RegionKind? kind,
    $core.String? name,
    $core.String? localName,
    $core.String? countryCode,
    $core.double? areaKm2,
    $0.LatLng? center,
  }) {
    final result = Region._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (name != null) result.name = name;
    if (localName != null) result.localName = localName;
    if (countryCode != null) result.countryCode = countryCode;
    if (areaKm2 != null) result.areaKm2 = areaKm2;
    if (center != null) result.center = center;
    return result;
  }

  Region._();

  factory Region.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Region()..mergeFromBuffer(data, registry);
  factory Region.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Region()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Region',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Region.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<RegionKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: RegionKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'name')
    ..aOS(4, _omitFieldNames ? '' : 'localName')
    ..aOS(5, _omitFieldNames ? '' : 'countryCode')
    ..aD(6, _omitFieldNames ? '' : 'areaKm2')
    ..aOM<$0.LatLng>(7, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Region clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Region copyWith(void Function(Region) updates) =>
      super.copyWith((message) => updates(message as Region)) as Region;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Region() / Region.new instead')
  static Region create() => Region._();
  static $pb.GeneratedMessage $_createMessage() => Region._();
  @$core.override
  Region createEmptyInstance() => Region._();
  @$core.pragma('dart2js:noInline')
  static Region getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Region>(Region.$_createMessage);
  static Region? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  RegionKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(RegionKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get name => $_getSZ(2);
  @$pb.TagNumber(3)
  set name($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasName() => $_has(2);
  @$pb.TagNumber(3)
  void clearName() => $_clearField(3);

  /// Localized name for the caller's language, when known.
  @$pb.TagNumber(4)
  $core.String get localName => $_getSZ(3);
  @$pb.TagNumber(4)
  set localName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLocalName() => $_has(3);
  @$pb.TagNumber(4)
  void clearLocalName() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get countryCode => $_getSZ(4);
  @$pb.TagNumber(5)
  set countryCode($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCountryCode() => $_has(4);
  @$pb.TagNumber(5)
  void clearCountryCode() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.double get areaKm2 => $_getN(5);
  @$pb.TagNumber(6)
  set areaKm2($core.double value) => $_setDouble(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAreaKm2() => $_has(5);
  @$pb.TagNumber(6)
  void clearAreaKm2() => $_clearField(6);

  @$pb.TagNumber(7)
  $0.LatLng get center => $_getN(6);
  @$pb.TagNumber(7)
  set center($0.LatLng value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCenter() => $_has(6);
  @$pb.TagNumber(7)
  void clearCenter() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.LatLng ensureCenter() => $_ensure(6);
}

class RegionStat extends $pb.GeneratedMessage {
  factory RegionStat({
    Region? region,
    $core.double? percent,
    $fixnum.Int64? cellCount,
    $core.double? exploredKm2,
    $core.int? friendRank,
  }) {
    final result = RegionStat._();
    if (region != null) result.region = region;
    if (percent != null) result.percent = percent;
    if (cellCount != null) result.cellCount = cellCount;
    if (exploredKm2 != null) result.exploredKm2 = exploredKm2;
    if (friendRank != null) result.friendRank = friendRank;
    return result;
  }

  RegionStat._();

  factory RegionStat.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RegionStat()..mergeFromBuffer(data, registry);
  factory RegionStat.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RegionStat()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RegionStat',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: RegionStat.$_createMessage)
    ..aOM<Region>(1, _omitFieldNames ? '' : 'region',
        subBuilder: Region.$_createMessage)
    ..aD(2, _omitFieldNames ? '' : 'percent')
    ..aInt64(3, _omitFieldNames ? '' : 'cellCount')
    ..aD(4, _omitFieldNames ? '' : 'exploredKm2')
    ..aI(5, _omitFieldNames ? '' : 'friendRank')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RegionStat clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RegionStat copyWith(void Function(RegionStat) updates) =>
      super.copyWith((message) => updates(message as RegionStat)) as RegionStat;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use RegionStat() / RegionStat.new instead')
  static RegionStat create() => RegionStat._();
  static $pb.GeneratedMessage $_createMessage() => RegionStat._();
  @$core.override
  RegionStat createEmptyInstance() => RegionStat._();
  @$core.pragma('dart2js:noInline')
  static RegionStat getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RegionStat>(RegionStat.$_createMessage);
  static RegionStat? _defaultInstance;

  @$pb.TagNumber(1)
  Region get region => $_getN(0);
  @$pb.TagNumber(1)
  set region(Region value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRegion() => $_has(0);
  @$pb.TagNumber(1)
  void clearRegion() => $_clearField(1);
  @$pb.TagNumber(1)
  Region ensureRegion() => $_ensure(0);

  /// 0-100.
  @$pb.TagNumber(2)
  $core.double get percent => $_getN(1);
  @$pb.TagNumber(2)
  set percent($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPercent() => $_has(1);
  @$pb.TagNumber(2)
  void clearPercent() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get cellCount => $_getI64(2);
  @$pb.TagNumber(3)
  set cellCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCellCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearCellCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.double get exploredKm2 => $_getN(3);
  @$pb.TagNumber(4)
  set exploredKm2($core.double value) => $_setDouble(3, value);
  @$pb.TagNumber(4)
  $core.bool hasExploredKm2() => $_has(3);
  @$pb.TagNumber(4)
  void clearExploredKm2() => $_clearField(4);

  /// Caller's rank among friends in this region (1 = top); 0 when unknown.
  @$pb.TagNumber(5)
  $core.int get friendRank => $_getIZ(4);
  @$pb.TagNumber(5)
  set friendRank($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasFriendRank() => $_has(4);
  @$pb.TagNumber(5)
  void clearFriendRank() => $_clearField(5);
}

class GetFootprintStatsRequest extends $pb.GeneratedMessage {
  factory GetFootprintStatsRequest({
    $core.String? userId,
    RegionKind? kind,
    $0.LatLng? at,
  }) {
    final result = GetFootprintStatsRequest._();
    if (userId != null) result.userId = userId;
    if (kind != null) result.kind = kind;
    if (at != null) result.at = at;
    return result;
  }

  GetFootprintStatsRequest._();

  factory GetFootprintStatsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFootprintStatsRequest()..mergeFromBuffer(data, registry);
  factory GetFootprintStatsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFootprintStatsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFootprintStatsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetFootprintStatsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aE<RegionKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: RegionKind.values)
    ..aOM<$0.LatLng>(3, _omitFieldNames ? '' : 'at',
        subBuilder: $0.LatLng.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFootprintStatsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFootprintStatsRequest copyWith(
          void Function(GetFootprintStatsRequest) updates) =>
      super.copyWith((message) => updates(message as GetFootprintStatsRequest))
          as GetFootprintStatsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFootprintStatsRequest() / GetFootprintStatsRequest.new instead')
  static GetFootprintStatsRequest create() => GetFootprintStatsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetFootprintStatsRequest._();
  @$core.override
  GetFootprintStatsRequest createEmptyInstance() =>
      GetFootprintStatsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFootprintStatsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFootprintStatsRequest>(
          GetFootprintStatsRequest.$_createMessage);
  static GetFootprintStatsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Optional: restrict to regions of one kind.
  @$pb.TagNumber(2)
  RegionKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(RegionKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// Optional: only regions containing this point (current map center).
  @$pb.TagNumber(3)
  $0.LatLng get at => $_getN(2);
  @$pb.TagNumber(3)
  set at($0.LatLng value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.LatLng ensureAt() => $_ensure(2);
}

class GetFootprintStatsResponse extends $pb.GeneratedMessage {
  factory GetFootprintStatsResponse({
    RegionStat? world,
    $core.Iterable<RegionStat>? regions,
    $fixnum.Int64? totalCellCount,
    $core.int? countryCount,
  }) {
    final result = GetFootprintStatsResponse._();
    if (world != null) result.world = world;
    if (regions != null) result.regions.addAll(regions);
    if (totalCellCount != null) result.totalCellCount = totalCellCount;
    if (countryCount != null) result.countryCount = countryCount;
    return result;
  }

  GetFootprintStatsResponse._();

  factory GetFootprintStatsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFootprintStatsResponse()..mergeFromBuffer(data, registry);
  factory GetFootprintStatsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFootprintStatsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFootprintStatsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetFootprintStatsResponse.$_createMessage)
    ..aOM<RegionStat>(1, _omitFieldNames ? '' : 'world',
        subBuilder: RegionStat.$_createMessage)
    ..pPM<RegionStat>(2, _omitFieldNames ? '' : 'regions',
        subBuilder: RegionStat.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'totalCellCount')
    ..aI(4, _omitFieldNames ? '' : 'countryCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFootprintStatsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFootprintStatsResponse copyWith(
          void Function(GetFootprintStatsResponse) updates) =>
      super.copyWith((message) => updates(message as GetFootprintStatsResponse))
          as GetFootprintStatsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFootprintStatsResponse() / GetFootprintStatsResponse.new instead')
  static GetFootprintStatsResponse create() => GetFootprintStatsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetFootprintStatsResponse._();
  @$core.override
  GetFootprintStatsResponse createEmptyInstance() =>
      GetFootprintStatsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFootprintStatsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFootprintStatsResponse>(
          GetFootprintStatsResponse.$_createMessage);
  static GetFootprintStatsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  RegionStat get world => $_getN(0);
  @$pb.TagNumber(1)
  set world(RegionStat value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasWorld() => $_has(0);
  @$pb.TagNumber(1)
  void clearWorld() => $_clearField(1);
  @$pb.TagNumber(1)
  RegionStat ensureWorld() => $_ensure(0);

  /// Sorted by percent, descending.
  @$pb.TagNumber(2)
  $pb.PbList<RegionStat> get regions => $_getList(1);

  @$pb.TagNumber(3)
  $fixnum.Int64 get totalCellCount => $_getI64(2);
  @$pb.TagNumber(3)
  set totalCellCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTotalCellCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotalCellCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get countryCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set countryCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCountryCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearCountryCount() => $_clearField(4);
}

class GetLeaderboardRequest extends $pb.GeneratedMessage {
  factory GetLeaderboardRequest({
    $core.String? regionId,
    LeaderboardScope? scope,
    $core.int? limit,
  }) {
    final result = GetLeaderboardRequest._();
    if (regionId != null) result.regionId = regionId;
    if (scope != null) result.scope = scope;
    if (limit != null) result.limit = limit;
    return result;
  }

  GetLeaderboardRequest._();

  factory GetLeaderboardRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLeaderboardRequest()..mergeFromBuffer(data, registry);
  factory GetLeaderboardRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLeaderboardRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLeaderboardRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetLeaderboardRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'regionId')
    ..aE<LeaderboardScope>(2, _omitFieldNames ? '' : 'scope',
        enumValues: LeaderboardScope.values)
    ..aI(3, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLeaderboardRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLeaderboardRequest copyWith(
          void Function(GetLeaderboardRequest) updates) =>
      super.copyWith((message) => updates(message as GetLeaderboardRequest))
          as GetLeaderboardRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetLeaderboardRequest() / GetLeaderboardRequest.new instead')
  static GetLeaderboardRequest create() => GetLeaderboardRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetLeaderboardRequest._();
  @$core.override
  GetLeaderboardRequest createEmptyInstance() => GetLeaderboardRequest._();
  @$core.pragma('dart2js:noInline')
  static GetLeaderboardRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLeaderboardRequest>(
          GetLeaderboardRequest.$_createMessage);
  static GetLeaderboardRequest? _defaultInstance;

  /// Region ID; empty = world.
  @$pb.TagNumber(1)
  $core.String get regionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set regionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRegionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearRegionId() => $_clearField(1);

  @$pb.TagNumber(2)
  LeaderboardScope get scope => $_getN(1);
  @$pb.TagNumber(2)
  set scope(LeaderboardScope value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasScope() => $_has(1);
  @$pb.TagNumber(2)
  void clearScope() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get limit => $_getIZ(2);
  @$pb.TagNumber(3)
  set limit($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLimit() => $_has(2);
  @$pb.TagNumber(3)
  void clearLimit() => $_clearField(3);
}

class GetLeaderboardResponse extends $pb.GeneratedMessage {
  factory GetLeaderboardResponse({
    Region? region,
    $core.Iterable<LeaderboardEntry>? entries,
    LeaderboardEntry? me,
  }) {
    final result = GetLeaderboardResponse._();
    if (region != null) result.region = region;
    if (entries != null) result.entries.addAll(entries);
    if (me != null) result.me = me;
    return result;
  }

  GetLeaderboardResponse._();

  factory GetLeaderboardResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLeaderboardResponse()..mergeFromBuffer(data, registry);
  factory GetLeaderboardResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetLeaderboardResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetLeaderboardResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetLeaderboardResponse.$_createMessage)
    ..aOM<Region>(1, _omitFieldNames ? '' : 'region',
        subBuilder: Region.$_createMessage)
    ..pPM<LeaderboardEntry>(2, _omitFieldNames ? '' : 'entries',
        subBuilder: LeaderboardEntry.$_createMessage)
    ..aOM<LeaderboardEntry>(3, _omitFieldNames ? '' : 'me',
        subBuilder: LeaderboardEntry.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLeaderboardResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetLeaderboardResponse copyWith(
          void Function(GetLeaderboardResponse) updates) =>
      super.copyWith((message) => updates(message as GetLeaderboardResponse))
          as GetLeaderboardResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetLeaderboardResponse() / GetLeaderboardResponse.new instead')
  static GetLeaderboardResponse create() => GetLeaderboardResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetLeaderboardResponse._();
  @$core.override
  GetLeaderboardResponse createEmptyInstance() => GetLeaderboardResponse._();
  @$core.pragma('dart2js:noInline')
  static GetLeaderboardResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetLeaderboardResponse>(
          GetLeaderboardResponse.$_createMessage);
  static GetLeaderboardResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Region get region => $_getN(0);
  @$pb.TagNumber(1)
  set region(Region value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRegion() => $_has(0);
  @$pb.TagNumber(1)
  void clearRegion() => $_clearField(1);
  @$pb.TagNumber(1)
  Region ensureRegion() => $_ensure(0);

  @$pb.TagNumber(2)
  $pb.PbList<LeaderboardEntry> get entries => $_getList(1);

  /// The caller's own entry (may be outside the returned top list).
  @$pb.TagNumber(3)
  LeaderboardEntry get me => $_getN(2);
  @$pb.TagNumber(3)
  set me(LeaderboardEntry value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasMe() => $_has(2);
  @$pb.TagNumber(3)
  void clearMe() => $_clearField(3);
  @$pb.TagNumber(3)
  LeaderboardEntry ensureMe() => $_ensure(2);
}

class LeaderboardEntry extends $pb.GeneratedMessage {
  factory LeaderboardEntry({
    $core.int? rank,
    $0.UserSummary? user,
    $core.double? percent,
    $fixnum.Int64? cellCount,
  }) {
    final result = LeaderboardEntry._();
    if (rank != null) result.rank = rank;
    if (user != null) result.user = user;
    if (percent != null) result.percent = percent;
    if (cellCount != null) result.cellCount = cellCount;
    return result;
  }

  LeaderboardEntry._();

  factory LeaderboardEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaderboardEntry()..mergeFromBuffer(data, registry);
  factory LeaderboardEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LeaderboardEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LeaderboardEntry',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: LeaderboardEntry.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'rank')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aD(3, _omitFieldNames ? '' : 'percent')
    ..aInt64(4, _omitFieldNames ? '' : 'cellCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaderboardEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LeaderboardEntry copyWith(void Function(LeaderboardEntry) updates) =>
      super.copyWith((message) => updates(message as LeaderboardEntry))
          as LeaderboardEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LeaderboardEntry() / LeaderboardEntry.new instead')
  static LeaderboardEntry create() => LeaderboardEntry._();
  static $pb.GeneratedMessage $_createMessage() => LeaderboardEntry._();
  @$core.override
  LeaderboardEntry createEmptyInstance() => LeaderboardEntry._();
  @$core.pragma('dart2js:noInline')
  static LeaderboardEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LeaderboardEntry>(
          LeaderboardEntry.$_createMessage);
  static LeaderboardEntry? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get rank => $_getIZ(0);
  @$pb.TagNumber(1)
  set rank($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRank() => $_has(0);
  @$pb.TagNumber(1)
  void clearRank() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get user => $_getN(1);
  @$pb.TagNumber(2)
  set user($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUser() => $_has(1);
  @$pb.TagNumber(2)
  void clearUser() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureUser() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.double get percent => $_getN(2);
  @$pb.TagNumber(3)
  set percent($core.double value) => $_setDouble(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPercent() => $_has(2);
  @$pb.TagNumber(3)
  void clearPercent() => $_clearField(3);

  @$pb.TagNumber(4)
  $fixnum.Int64 get cellCount => $_getI64(3);
  @$pb.TagNumber(4)
  set cellCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCellCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearCellCount() => $_clearField(4);
}

class GetRecapRequest extends $pb.GeneratedMessage {
  factory GetRecapRequest({
    $core.bool? markSeen,
  }) {
    final result = GetRecapRequest._();
    if (markSeen != null) result.markSeen = markSeen;
    return result;
  }

  GetRecapRequest._();

  factory GetRecapRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRecapRequest()..mergeFromBuffer(data, registry);
  factory GetRecapRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRecapRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRecapRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetRecapRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'markSeen')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRecapRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRecapRequest copyWith(void Function(GetRecapRequest) updates) =>
      super.copyWith((message) => updates(message as GetRecapRequest))
          as GetRecapRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetRecapRequest() / GetRecapRequest.new instead')
  static GetRecapRequest create() => GetRecapRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetRecapRequest._();
  @$core.override
  GetRecapRequest createEmptyInstance() => GetRecapRequest._();
  @$core.pragma('dart2js:noInline')
  static GetRecapRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetRecapRequest>(
          GetRecapRequest.$_createMessage);
  static GetRecapRequest? _defaultInstance;

  /// Mark the recap as seen so the next one starts from now.
  @$pb.TagNumber(1)
  $core.bool get markSeen => $_getBF(0);
  @$pb.TagNumber(1)
  set markSeen($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMarkSeen() => $_has(0);
  @$pb.TagNumber(1)
  void clearMarkSeen() => $_clearField(1);
}

class GetRecapResponse extends $pb.GeneratedMessage {
  factory GetRecapResponse({
    $1.Timestamp? since,
    $core.Iterable<$core.String>? newCells,
    $fixnum.Int64? newCellCount,
    $core.Iterable<RegionStat>? regions,
    $core.Iterable<Region>? newRegions,
    $core.double? distanceMeters,
    $0.BoundingBox? bounds,
  }) {
    final result = GetRecapResponse._();
    if (since != null) result.since = since;
    if (newCells != null) result.newCells.addAll(newCells);
    if (newCellCount != null) result.newCellCount = newCellCount;
    if (regions != null) result.regions.addAll(regions);
    if (newRegions != null) result.newRegions.addAll(newRegions);
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (bounds != null) result.bounds = bounds;
    return result;
  }

  GetRecapResponse._();

  factory GetRecapResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRecapResponse()..mergeFromBuffer(data, registry);
  factory GetRecapResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRecapResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRecapResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetRecapResponse.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'since',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPS(2, _omitFieldNames ? '' : 'newCells')
    ..aInt64(3, _omitFieldNames ? '' : 'newCellCount')
    ..pPM<RegionStat>(4, _omitFieldNames ? '' : 'regions',
        subBuilder: RegionStat.$_createMessage)
    ..pPM<Region>(5, _omitFieldNames ? '' : 'newRegions',
        subBuilder: Region.$_createMessage)
    ..aD(6, _omitFieldNames ? '' : 'distanceMeters')
    ..aOM<$0.BoundingBox>(7, _omitFieldNames ? '' : 'bounds',
        subBuilder: $0.BoundingBox.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRecapResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRecapResponse copyWith(void Function(GetRecapResponse) updates) =>
      super.copyWith((message) => updates(message as GetRecapResponse))
          as GetRecapResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetRecapResponse() / GetRecapResponse.new instead')
  static GetRecapResponse create() => GetRecapResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetRecapResponse._();
  @$core.override
  GetRecapResponse createEmptyInstance() => GetRecapResponse._();
  @$core.pragma('dart2js:noInline')
  static GetRecapResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetRecapResponse>(
          GetRecapResponse.$_createMessage);
  static GetRecapResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $1.Timestamp get since => $_getN(0);
  @$pb.TagNumber(1)
  set since($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSince() => $_has(0);
  @$pb.TagNumber(1)
  void clearSince() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureSince() => $_ensure(0);

  /// Newly uncovered cells (finest resolution), capped.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get newCells => $_getList(1);

  @$pb.TagNumber(3)
  $fixnum.Int64 get newCellCount => $_getI64(2);
  @$pb.TagNumber(3)
  set newCellCount($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNewCellCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearNewCellCount() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<RegionStat> get regions => $_getList(3);

  /// Regions entered for the first time.
  @$pb.TagNumber(5)
  $pb.PbList<Region> get newRegions => $_getList(4);

  @$pb.TagNumber(6)
  $core.double get distanceMeters => $_getN(5);
  @$pb.TagNumber(6)
  set distanceMeters($core.double value) => $_setDouble(5, value);
  @$pb.TagNumber(6)
  $core.bool hasDistanceMeters() => $_has(5);
  @$pb.TagNumber(6)
  void clearDistanceMeters() => $_clearField(6);

  @$pb.TagNumber(7)
  $0.BoundingBox get bounds => $_getN(6);
  @$pb.TagNumber(7)
  set bounds($0.BoundingBox value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasBounds() => $_has(6);
  @$pb.TagNumber(7)
  void clearBounds() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.BoundingBox ensureBounds() => $_ensure(6);
}

class Import extends $pb.GeneratedMessage {
  factory Import({
    $core.String? id,
    ImportStatus? status,
    $core.Iterable<ImportFormat>? formats,
    $core.bool? shared,
    $core.String? fileName,
    $fixnum.Int64? bytesRead,
    $fixnum.Int64? bytesTotal,
    $fixnum.Int64? pointsRead,
    $fixnum.Int64? pointsUsed,
    $fixnum.Int64? newCellCount,
    $core.int? newCountryCount,
    $core.int? newAdmin1Count,
    $core.int? suggestionCount,
    $1.Timestamp? oldestAt,
    $1.Timestamp? newestAt,
    $core.String? error,
    $1.Timestamp? createdAt,
    $1.Timestamp? finishedAt,
  }) {
    final result = Import._();
    if (id != null) result.id = id;
    if (status != null) result.status = status;
    if (formats != null) result.formats.addAll(formats);
    if (shared != null) result.shared = shared;
    if (fileName != null) result.fileName = fileName;
    if (bytesRead != null) result.bytesRead = bytesRead;
    if (bytesTotal != null) result.bytesTotal = bytesTotal;
    if (pointsRead != null) result.pointsRead = pointsRead;
    if (pointsUsed != null) result.pointsUsed = pointsUsed;
    if (newCellCount != null) result.newCellCount = newCellCount;
    if (newCountryCount != null) result.newCountryCount = newCountryCount;
    if (newAdmin1Count != null) result.newAdmin1Count = newAdmin1Count;
    if (suggestionCount != null) result.suggestionCount = suggestionCount;
    if (oldestAt != null) result.oldestAt = oldestAt;
    if (newestAt != null) result.newestAt = newestAt;
    if (error != null) result.error = error;
    if (createdAt != null) result.createdAt = createdAt;
    if (finishedAt != null) result.finishedAt = finishedAt;
    return result;
  }

  Import._();

  factory Import.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Import()..mergeFromBuffer(data, registry);
  factory Import.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Import()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Import',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Import.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<ImportStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: ImportStatus.values)
    ..pc<ImportFormat>(3, _omitFieldNames ? '' : 'formats', $pb.PbFieldType.KE,
        valueOf: ImportFormat.valueOf,
        enumValues: ImportFormat.values,
        defaultEnumValue: ImportFormat.IMPORT_FORMAT_UNSPECIFIED)
    ..aOB(4, _omitFieldNames ? '' : 'shared')
    ..aOS(5, _omitFieldNames ? '' : 'fileName')
    ..aInt64(6, _omitFieldNames ? '' : 'bytesRead')
    ..aInt64(7, _omitFieldNames ? '' : 'bytesTotal')
    ..aInt64(8, _omitFieldNames ? '' : 'pointsRead')
    ..aInt64(9, _omitFieldNames ? '' : 'pointsUsed')
    ..aInt64(10, _omitFieldNames ? '' : 'newCellCount')
    ..aI(11, _omitFieldNames ? '' : 'newCountryCount')
    ..aI(12, _omitFieldNames ? '' : 'newAdmin1Count')
    ..aI(13, _omitFieldNames ? '' : 'suggestionCount')
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'oldestAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(15, _omitFieldNames ? '' : 'newestAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(16, _omitFieldNames ? '' : 'error')
    ..aOM<$1.Timestamp>(17, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(18, _omitFieldNames ? '' : 'finishedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Import clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Import copyWith(void Function(Import) updates) =>
      super.copyWith((message) => updates(message as Import)) as Import;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Import() / Import.new instead')
  static Import create() => Import._();
  static $pb.GeneratedMessage $_createMessage() => Import._();
  @$core.override
  Import createEmptyInstance() => Import._();
  @$core.pragma('dart2js:noInline')
  static Import getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Import>(Import.$_createMessage);
  static Import? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  ImportStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(ImportStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  /// Every format found (a Takeout archive may hold several).
  @$pb.TagNumber(3)
  $pb.PbList<ImportFormat> get formats => $_getList(2);

  /// Its cells follow the footprints audience; otherwise only the caller
  /// sees them.
  @$pb.TagNumber(4)
  $core.bool get shared => $_getBF(3);
  @$pb.TagNumber(4)
  set shared($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasShared() => $_has(3);
  @$pb.TagNumber(4)
  void clearShared() => $_clearField(4);

  /// The uploaded file's name, kept after the file is deleted.
  @$pb.TagNumber(5)
  $core.String get fileName => $_getSZ(4);
  @$pb.TagNumber(5)
  set fileName($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasFileName() => $_has(4);
  @$pb.TagNumber(5)
  void clearFileName() => $_clearField(5);

  /// Progress while reading: bytes of the file read so far, of all.
  @$pb.TagNumber(6)
  $fixnum.Int64 get bytesRead => $_getI64(5);
  @$pb.TagNumber(6)
  set bytesRead($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasBytesRead() => $_has(5);
  @$pb.TagNumber(6)
  void clearBytesRead() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get bytesTotal => $_getI64(6);
  @$pb.TagNumber(7)
  set bytesTotal($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasBytesTotal() => $_has(6);
  @$pb.TagNumber(7)
  void clearBytesTotal() => $_clearField(7);

  /// Positions found, and those that left a footprint (accurate enough, no
  /// jump).
  @$pb.TagNumber(8)
  $fixnum.Int64 get pointsRead => $_getI64(7);
  @$pb.TagNumber(8)
  set pointsRead($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPointsRead() => $_has(7);
  @$pb.TagNumber(8)
  void clearPointsRead() => $_clearField(8);

  @$pb.TagNumber(9)
  $fixnum.Int64 get pointsUsed => $_getI64(8);
  @$pb.TagNumber(9)
  set pointsUsed($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasPointsUsed() => $_has(8);
  @$pb.TagNumber(9)
  void clearPointsUsed() => $_clearField(9);

  /// What it added: cells new to the caller, countries and first-level
  /// regions entered for the first time, and place suggestions.
  @$pb.TagNumber(10)
  $fixnum.Int64 get newCellCount => $_getI64(9);
  @$pb.TagNumber(10)
  set newCellCount($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasNewCellCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearNewCellCount() => $_clearField(10);

  @$pb.TagNumber(11)
  $core.int get newCountryCount => $_getIZ(10);
  @$pb.TagNumber(11)
  set newCountryCount($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasNewCountryCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearNewCountryCount() => $_clearField(11);

  @$pb.TagNumber(12)
  $core.int get newAdmin1Count => $_getIZ(11);
  @$pb.TagNumber(12)
  set newAdmin1Count($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasNewAdmin1Count() => $_has(11);
  @$pb.TagNumber(12)
  void clearNewAdmin1Count() => $_clearField(12);

  @$pb.TagNumber(13)
  $core.int get suggestionCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set suggestionCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasSuggestionCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearSuggestionCount() => $_clearField(13);

  /// The time span the file covers.
  @$pb.TagNumber(14)
  $1.Timestamp get oldestAt => $_getN(13);
  @$pb.TagNumber(14)
  set oldestAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasOldestAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearOldestAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureOldestAt() => $_ensure(13);

  @$pb.TagNumber(15)
  $1.Timestamp get newestAt => $_getN(14);
  @$pb.TagNumber(15)
  set newestAt($1.Timestamp value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasNewestAt() => $_has(14);
  @$pb.TagNumber(15)
  void clearNewestAt() => $_clearField(15);
  @$pb.TagNumber(15)
  $1.Timestamp ensureNewestAt() => $_ensure(14);

  /// Why it failed.
  /// Errors: UNSUPPORTED_IMPORT_FORMAT (nothing in the file is
  /// location history this server reads), ARCHIVE_TOO_LARGE (an archive that
  /// unpacks to too much), IMPORT_TOO_LARGE (more points or cells than one
  /// import takes; anything else is INTERNAL).
  @$pb.TagNumber(16)
  $core.String get error => $_getSZ(15);
  @$pb.TagNumber(16)
  set error($core.String value) => $_setString(15, value);
  @$pb.TagNumber(16)
  $core.bool hasError() => $_has(15);
  @$pb.TagNumber(16)
  void clearError() => $_clearField(16);

  @$pb.TagNumber(17)
  $1.Timestamp get createdAt => $_getN(16);
  @$pb.TagNumber(17)
  set createdAt($1.Timestamp value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasCreatedAt() => $_has(16);
  @$pb.TagNumber(17)
  void clearCreatedAt() => $_clearField(17);
  @$pb.TagNumber(17)
  $1.Timestamp ensureCreatedAt() => $_ensure(16);

  /// When reading ended (completed, failed or cancelled).
  @$pb.TagNumber(18)
  $1.Timestamp get finishedAt => $_getN(17);
  @$pb.TagNumber(18)
  set finishedAt($1.Timestamp value) => $_setField(18, value);
  @$pb.TagNumber(18)
  $core.bool hasFinishedAt() => $_has(17);
  @$pb.TagNumber(18)
  void clearFinishedAt() => $_clearField(18);
  @$pb.TagNumber(18)
  $1.Timestamp ensureFinishedAt() => $_ensure(17);
}

class StartImportRequest extends $pb.GeneratedMessage {
  factory StartImportRequest({
    $core.String? assetId,
    $core.bool? shared,
  }) {
    final result = StartImportRequest._();
    if (assetId != null) result.assetId = assetId;
    if (shared != null) result.shared = shared;
    return result;
  }

  StartImportRequest._();

  factory StartImportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartImportRequest()..mergeFromBuffer(data, registry);
  factory StartImportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartImportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartImportRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: StartImportRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'assetId')
    ..aOB(2, _omitFieldNames ? '' : 'shared')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartImportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartImportRequest copyWith(void Function(StartImportRequest) updates) =>
      super.copyWith((message) => updates(message as StartImportRequest))
          as StartImportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartImportRequest() / StartImportRequest.new instead')
  static StartImportRequest create() => StartImportRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartImportRequest._();
  @$core.override
  StartImportRequest createEmptyInstance() => StartImportRequest._();
  @$core.pragma('dart2js:noInline')
  static StartImportRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartImportRequest>(
          StartImportRequest.$_createMessage);
  static StartImportRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get assetId => $_getSZ(0);
  @$pb.TagNumber(1)
  set assetId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAssetId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAssetId() => $_clearField(1);

  /// 「友達にも見せる」: off by default.
  @$pb.TagNumber(2)
  $core.bool get shared => $_getBF(1);
  @$pb.TagNumber(2)
  set shared($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShared() => $_has(1);
  @$pb.TagNumber(2)
  void clearShared() => $_clearField(2);
}

class StartImportResponse extends $pb.GeneratedMessage {
  factory StartImportResponse({
    Import? import,
  }) {
    final result = StartImportResponse._();
    if (import != null) result.import = import;
    return result;
  }

  StartImportResponse._();

  factory StartImportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartImportResponse()..mergeFromBuffer(data, registry);
  factory StartImportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartImportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartImportResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: StartImportResponse.$_createMessage)
    ..aOM<Import>(1, _omitFieldNames ? '' : 'import',
        subBuilder: Import.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartImportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartImportResponse copyWith(void Function(StartImportResponse) updates) =>
      super.copyWith((message) => updates(message as StartImportResponse))
          as StartImportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use StartImportResponse() / StartImportResponse.new instead')
  static StartImportResponse create() => StartImportResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartImportResponse._();
  @$core.override
  StartImportResponse createEmptyInstance() => StartImportResponse._();
  @$core.pragma('dart2js:noInline')
  static StartImportResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartImportResponse>(
          StartImportResponse.$_createMessage);
  static StartImportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Import get import => $_getN(0);
  @$pb.TagNumber(1)
  set import(Import value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasImport() => $_has(0);
  @$pb.TagNumber(1)
  void clearImport() => $_clearField(1);
  @$pb.TagNumber(1)
  Import ensureImport() => $_ensure(0);
}

class GetImportRequest extends $pb.GeneratedMessage {
  factory GetImportRequest({
    $core.String? importId,
  }) {
    final result = GetImportRequest._();
    if (importId != null) result.importId = importId;
    return result;
  }

  GetImportRequest._();

  factory GetImportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetImportRequest()..mergeFromBuffer(data, registry);
  factory GetImportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetImportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetImportRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetImportRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'importId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetImportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetImportRequest copyWith(void Function(GetImportRequest) updates) =>
      super.copyWith((message) => updates(message as GetImportRequest))
          as GetImportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetImportRequest() / GetImportRequest.new instead')
  static GetImportRequest create() => GetImportRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetImportRequest._();
  @$core.override
  GetImportRequest createEmptyInstance() => GetImportRequest._();
  @$core.pragma('dart2js:noInline')
  static GetImportRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetImportRequest>(
          GetImportRequest.$_createMessage);
  static GetImportRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get importId => $_getSZ(0);
  @$pb.TagNumber(1)
  set importId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasImportId() => $_has(0);
  @$pb.TagNumber(1)
  void clearImportId() => $_clearField(1);
}

class GetImportResponse extends $pb.GeneratedMessage {
  factory GetImportResponse({
    Import? import,
  }) {
    final result = GetImportResponse._();
    if (import != null) result.import = import;
    return result;
  }

  GetImportResponse._();

  factory GetImportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetImportResponse()..mergeFromBuffer(data, registry);
  factory GetImportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetImportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetImportResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetImportResponse.$_createMessage)
    ..aOM<Import>(1, _omitFieldNames ? '' : 'import',
        subBuilder: Import.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetImportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetImportResponse copyWith(void Function(GetImportResponse) updates) =>
      super.copyWith((message) => updates(message as GetImportResponse))
          as GetImportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetImportResponse() / GetImportResponse.new instead')
  static GetImportResponse create() => GetImportResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetImportResponse._();
  @$core.override
  GetImportResponse createEmptyInstance() => GetImportResponse._();
  @$core.pragma('dart2js:noInline')
  static GetImportResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetImportResponse>(
          GetImportResponse.$_createMessage);
  static GetImportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Import get import => $_getN(0);
  @$pb.TagNumber(1)
  set import(Import value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasImport() => $_has(0);
  @$pb.TagNumber(1)
  void clearImport() => $_clearField(1);
  @$pb.TagNumber(1)
  Import ensureImport() => $_ensure(0);
}

class ListImportsRequest extends $pb.GeneratedMessage {
  factory ListImportsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListImportsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListImportsRequest._();

  factory ListImportsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListImportsRequest()..mergeFromBuffer(data, registry);
  factory ListImportsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListImportsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListImportsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListImportsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListImportsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListImportsRequest copyWith(void Function(ListImportsRequest) updates) =>
      super.copyWith((message) => updates(message as ListImportsRequest))
          as ListImportsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListImportsRequest() / ListImportsRequest.new instead')
  static ListImportsRequest create() => ListImportsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListImportsRequest._();
  @$core.override
  ListImportsRequest createEmptyInstance() => ListImportsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListImportsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListImportsRequest>(
          ListImportsRequest.$_createMessage);
  static ListImportsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);
}

class ListImportsResponse extends $pb.GeneratedMessage {
  factory ListImportsResponse({
    $core.Iterable<Import>? imports,
    $0.PageInfo? page,
  }) {
    final result = ListImportsResponse._();
    if (imports != null) result.imports.addAll(imports);
    if (page != null) result.page = page;
    return result;
  }

  ListImportsResponse._();

  factory ListImportsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListImportsResponse()..mergeFromBuffer(data, registry);
  factory ListImportsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListImportsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListImportsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListImportsResponse.$_createMessage)
    ..pPM<Import>(1, _omitFieldNames ? '' : 'imports',
        subBuilder: Import.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListImportsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListImportsResponse copyWith(void Function(ListImportsResponse) updates) =>
      super.copyWith((message) => updates(message as ListImportsResponse))
          as ListImportsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListImportsResponse() / ListImportsResponse.new instead')
  static ListImportsResponse create() => ListImportsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListImportsResponse._();
  @$core.override
  ListImportsResponse createEmptyInstance() => ListImportsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListImportsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListImportsResponse>(
          ListImportsResponse.$_createMessage);
  static ListImportsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Import> get imports => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class SetImportSharedRequest extends $pb.GeneratedMessage {
  factory SetImportSharedRequest({
    $core.String? importId,
    $core.bool? shared,
  }) {
    final result = SetImportSharedRequest._();
    if (importId != null) result.importId = importId;
    if (shared != null) result.shared = shared;
    return result;
  }

  SetImportSharedRequest._();

  factory SetImportSharedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetImportSharedRequest()..mergeFromBuffer(data, registry);
  factory SetImportSharedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetImportSharedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetImportSharedRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SetImportSharedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'importId')
    ..aOB(2, _omitFieldNames ? '' : 'shared')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetImportSharedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetImportSharedRequest copyWith(
          void Function(SetImportSharedRequest) updates) =>
      super.copyWith((message) => updates(message as SetImportSharedRequest))
          as SetImportSharedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetImportSharedRequest() / SetImportSharedRequest.new instead')
  static SetImportSharedRequest create() => SetImportSharedRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetImportSharedRequest._();
  @$core.override
  SetImportSharedRequest createEmptyInstance() => SetImportSharedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetImportSharedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetImportSharedRequest>(
          SetImportSharedRequest.$_createMessage);
  static SetImportSharedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get importId => $_getSZ(0);
  @$pb.TagNumber(1)
  set importId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasImportId() => $_has(0);
  @$pb.TagNumber(1)
  void clearImportId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get shared => $_getBF(1);
  @$pb.TagNumber(2)
  set shared($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasShared() => $_has(1);
  @$pb.TagNumber(2)
  void clearShared() => $_clearField(2);
}

class SetImportSharedResponse extends $pb.GeneratedMessage {
  factory SetImportSharedResponse({
    Import? import,
  }) {
    final result = SetImportSharedResponse._();
    if (import != null) result.import = import;
    return result;
  }

  SetImportSharedResponse._();

  factory SetImportSharedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetImportSharedResponse()..mergeFromBuffer(data, registry);
  factory SetImportSharedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetImportSharedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetImportSharedResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: SetImportSharedResponse.$_createMessage)
    ..aOM<Import>(1, _omitFieldNames ? '' : 'import',
        subBuilder: Import.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetImportSharedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetImportSharedResponse copyWith(
          void Function(SetImportSharedResponse) updates) =>
      super.copyWith((message) => updates(message as SetImportSharedResponse))
          as SetImportSharedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetImportSharedResponse() / SetImportSharedResponse.new instead')
  static SetImportSharedResponse create() => SetImportSharedResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetImportSharedResponse._();
  @$core.override
  SetImportSharedResponse createEmptyInstance() => SetImportSharedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetImportSharedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetImportSharedResponse>(
          SetImportSharedResponse.$_createMessage);
  static SetImportSharedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Import get import => $_getN(0);
  @$pb.TagNumber(1)
  set import(Import value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasImport() => $_has(0);
  @$pb.TagNumber(1)
  void clearImport() => $_clearField(1);
  @$pb.TagNumber(1)
  Import ensureImport() => $_ensure(0);
}

class CancelImportRequest extends $pb.GeneratedMessage {
  factory CancelImportRequest({
    $core.String? importId,
  }) {
    final result = CancelImportRequest._();
    if (importId != null) result.importId = importId;
    return result;
  }

  CancelImportRequest._();

  factory CancelImportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelImportRequest()..mergeFromBuffer(data, registry);
  factory CancelImportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelImportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelImportRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CancelImportRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'importId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelImportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelImportRequest copyWith(void Function(CancelImportRequest) updates) =>
      super.copyWith((message) => updates(message as CancelImportRequest))
          as CancelImportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CancelImportRequest() / CancelImportRequest.new instead')
  static CancelImportRequest create() => CancelImportRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelImportRequest._();
  @$core.override
  CancelImportRequest createEmptyInstance() => CancelImportRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelImportRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelImportRequest>(
          CancelImportRequest.$_createMessage);
  static CancelImportRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get importId => $_getSZ(0);
  @$pb.TagNumber(1)
  set importId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasImportId() => $_has(0);
  @$pb.TagNumber(1)
  void clearImportId() => $_clearField(1);
}

class CancelImportResponse extends $pb.GeneratedMessage {
  factory CancelImportResponse({
    Import? import,
  }) {
    final result = CancelImportResponse._();
    if (import != null) result.import = import;
    return result;
  }

  CancelImportResponse._();

  factory CancelImportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelImportResponse()..mergeFromBuffer(data, registry);
  factory CancelImportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelImportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelImportResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CancelImportResponse.$_createMessage)
    ..aOM<Import>(1, _omitFieldNames ? '' : 'import',
        subBuilder: Import.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelImportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelImportResponse copyWith(void Function(CancelImportResponse) updates) =>
      super.copyWith((message) => updates(message as CancelImportResponse))
          as CancelImportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelImportResponse() / CancelImportResponse.new instead')
  static CancelImportResponse create() => CancelImportResponse._();
  static $pb.GeneratedMessage $_createMessage() => CancelImportResponse._();
  @$core.override
  CancelImportResponse createEmptyInstance() => CancelImportResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelImportResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelImportResponse>(
          CancelImportResponse.$_createMessage);
  static CancelImportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Import get import => $_getN(0);
  @$pb.TagNumber(1)
  set import(Import value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasImport() => $_has(0);
  @$pb.TagNumber(1)
  void clearImport() => $_clearField(1);
  @$pb.TagNumber(1)
  Import ensureImport() => $_ensure(0);
}

class UndoImportRequest extends $pb.GeneratedMessage {
  factory UndoImportRequest({
    $core.String? importId,
  }) {
    final result = UndoImportRequest._();
    if (importId != null) result.importId = importId;
    return result;
  }

  UndoImportRequest._();

  factory UndoImportRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoImportRequest()..mergeFromBuffer(data, registry);
  factory UndoImportRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoImportRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UndoImportRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: UndoImportRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'importId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoImportRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoImportRequest copyWith(void Function(UndoImportRequest) updates) =>
      super.copyWith((message) => updates(message as UndoImportRequest))
          as UndoImportRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UndoImportRequest() / UndoImportRequest.new instead')
  static UndoImportRequest create() => UndoImportRequest._();
  static $pb.GeneratedMessage $_createMessage() => UndoImportRequest._();
  @$core.override
  UndoImportRequest createEmptyInstance() => UndoImportRequest._();
  @$core.pragma('dart2js:noInline')
  static UndoImportRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UndoImportRequest>(
          UndoImportRequest.$_createMessage);
  static UndoImportRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get importId => $_getSZ(0);
  @$pb.TagNumber(1)
  set importId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasImportId() => $_has(0);
  @$pb.TagNumber(1)
  void clearImportId() => $_clearField(1);
}

class UndoImportResponse extends $pb.GeneratedMessage {
  factory UndoImportResponse({
    Import? import,
  }) {
    final result = UndoImportResponse._();
    if (import != null) result.import = import;
    return result;
  }

  UndoImportResponse._();

  factory UndoImportResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoImportResponse()..mergeFromBuffer(data, registry);
  factory UndoImportResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UndoImportResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UndoImportResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: UndoImportResponse.$_createMessage)
    ..aOM<Import>(1, _omitFieldNames ? '' : 'import',
        subBuilder: Import.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoImportResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UndoImportResponse copyWith(void Function(UndoImportResponse) updates) =>
      super.copyWith((message) => updates(message as UndoImportResponse))
          as UndoImportResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UndoImportResponse() / UndoImportResponse.new instead')
  static UndoImportResponse create() => UndoImportResponse._();
  static $pb.GeneratedMessage $_createMessage() => UndoImportResponse._();
  @$core.override
  UndoImportResponse createEmptyInstance() => UndoImportResponse._();
  @$core.pragma('dart2js:noInline')
  static UndoImportResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UndoImportResponse>(
          UndoImportResponse.$_createMessage);
  static UndoImportResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Import get import => $_getN(0);
  @$pb.TagNumber(1)
  set import(Import value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasImport() => $_has(0);
  @$pb.TagNumber(1)
  void clearImport() => $_clearField(1);
  @$pb.TagNumber(1)
  Import ensureImport() => $_ensure(0);
}

enum Destination_Target { userId, placeId, position, notSet }

class Destination extends $pb.GeneratedMessage {
  factory Destination({
    $core.String? userId,
    $core.String? placeId,
    $0.LatLng? position,
    $core.String? name,
    $0.LatLng? resolved,
  }) {
    final result = Destination._();
    if (userId != null) result.userId = userId;
    if (placeId != null) result.placeId = placeId;
    if (position != null) result.position = position;
    if (name != null) result.name = name;
    if (resolved != null) result.resolved = resolved;
    return result;
  }

  Destination._();

  factory Destination.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Destination()..mergeFromBuffer(data, registry);
  factory Destination.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Destination()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, Destination_Target>
      _Destination_TargetByTag = {
    1: Destination_Target.userId,
    2: Destination_Target.placeId,
    3: Destination_Target.position,
    0: Destination_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Destination',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Destination.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'placeId')
    ..aOM<$0.LatLng>(3, _omitFieldNames ? '' : 'position',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'name')
    ..aOM<$0.LatLng>(5, _omitFieldNames ? '' : 'resolved',
        subBuilder: $0.LatLng.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Destination clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Destination copyWith(void Function(Destination) updates) =>
      super.copyWith((message) => updates(message as Destination))
          as Destination;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Destination() / Destination.new instead')
  static Destination create() => Destination._();
  static $pb.GeneratedMessage $_createMessage() => Destination._();
  @$core.override
  Destination createEmptyInstance() => Destination._();
  @$core.pragma('dart2js:noInline')
  static Destination getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Destination>(
          Destination.$_createMessage);
  static Destination? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  Destination_Target whichTarget() =>
      _Destination_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearTarget() => $_clearField($_whichOneof(0));

  /// Heading to a friend: the destination follows them.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get placeId => $_getSZ(1);
  @$pb.TagNumber(2)
  set placeId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPlaceId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlaceId() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.LatLng get position => $_getN(2);
  @$pb.TagNumber(3)
  set position($0.LatLng value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPosition() => $_has(2);
  @$pb.TagNumber(3)
  void clearPosition() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.LatLng ensurePosition() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get name => $_getSZ(3);
  @$pb.TagNumber(4)
  set name($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasName() => $_has(3);
  @$pb.TagNumber(4)
  void clearName() => $_clearField(4);

  /// Resolved coordinates (filled by the server).
  @$pb.TagNumber(5)
  $0.LatLng get resolved => $_getN(4);
  @$pb.TagNumber(5)
  set resolved($0.LatLng value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasResolved() => $_has(4);
  @$pb.TagNumber(5)
  void clearResolved() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LatLng ensureResolved() => $_ensure(4);
}

class Trip extends $pb.GeneratedMessage {
  factory Trip({
    $core.String? id,
    $0.UserSummary? user,
    Destination? destination,
    TravelMode? mode,
    TripStatus? status,
    $1.Timestamp? startedAt,
    $1.Timestamp? eta,
    $core.double? distanceRemainingMeters,
    $core.String? routePolyline,
    $1.Timestamp? endedAt,
    $core.Iterable<$core.String>? sharedWithUserIds,
    $core.bool? notifyOnArrival,
  }) {
    final result = Trip._();
    if (id != null) result.id = id;
    if (user != null) result.user = user;
    if (destination != null) result.destination = destination;
    if (mode != null) result.mode = mode;
    if (status != null) result.status = status;
    if (startedAt != null) result.startedAt = startedAt;
    if (eta != null) result.eta = eta;
    if (distanceRemainingMeters != null)
      result.distanceRemainingMeters = distanceRemainingMeters;
    if (routePolyline != null) result.routePolyline = routePolyline;
    if (endedAt != null) result.endedAt = endedAt;
    if (sharedWithUserIds != null)
      result.sharedWithUserIds.addAll(sharedWithUserIds);
    if (notifyOnArrival != null) result.notifyOnArrival = notifyOnArrival;
    return result;
  }

  Trip._();

  factory Trip.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Trip()..mergeFromBuffer(data, registry);
  factory Trip.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Trip()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Trip',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Trip.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Destination>(3, _omitFieldNames ? '' : 'destination',
        subBuilder: Destination.$_createMessage)
    ..aE<TravelMode>(4, _omitFieldNames ? '' : 'mode',
        enumValues: TravelMode.values)
    ..aE<TripStatus>(5, _omitFieldNames ? '' : 'status',
        enumValues: TripStatus.values)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'eta',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aD(8, _omitFieldNames ? '' : 'distanceRemainingMeters')
    ..aOS(9, _omitFieldNames ? '' : 'routePolyline')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'endedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..pPS(11, _omitFieldNames ? '' : 'sharedWithUserIds')
    ..aOB(12, _omitFieldNames ? '' : 'notifyOnArrival')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Trip clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Trip copyWith(void Function(Trip) updates) =>
      super.copyWith((message) => updates(message as Trip)) as Trip;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Trip() / Trip.new instead')
  static Trip create() => Trip._();
  static $pb.GeneratedMessage $_createMessage() => Trip._();
  @$core.override
  Trip createEmptyInstance() => Trip._();
  @$core.pragma('dart2js:noInline')
  static Trip getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Trip>(Trip.$_createMessage);
  static Trip? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get user => $_getN(1);
  @$pb.TagNumber(2)
  set user($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUser() => $_has(1);
  @$pb.TagNumber(2)
  void clearUser() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureUser() => $_ensure(1);

  @$pb.TagNumber(3)
  Destination get destination => $_getN(2);
  @$pb.TagNumber(3)
  set destination(Destination value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasDestination() => $_has(2);
  @$pb.TagNumber(3)
  void clearDestination() => $_clearField(3);
  @$pb.TagNumber(3)
  Destination ensureDestination() => $_ensure(2);

  @$pb.TagNumber(4)
  TravelMode get mode => $_getN(3);
  @$pb.TagNumber(4)
  set mode(TravelMode value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasMode() => $_has(3);
  @$pb.TagNumber(4)
  void clearMode() => $_clearField(4);

  @$pb.TagNumber(5)
  TripStatus get status => $_getN(4);
  @$pb.TagNumber(5)
  set status(TripStatus value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasStatus() => $_has(4);
  @$pb.TagNumber(5)
  void clearStatus() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get startedAt => $_getN(5);
  @$pb.TagNumber(6)
  set startedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStartedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearStartedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureStartedAt() => $_ensure(5);

  @$pb.TagNumber(7)
  $1.Timestamp get eta => $_getN(6);
  @$pb.TagNumber(7)
  set eta($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasEta() => $_has(6);
  @$pb.TagNumber(7)
  void clearEta() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureEta() => $_ensure(6);

  @$pb.TagNumber(8)
  $core.double get distanceRemainingMeters => $_getN(7);
  @$pb.TagNumber(8)
  set distanceRemainingMeters($core.double value) => $_setDouble(7, value);
  @$pb.TagNumber(8)
  $core.bool hasDistanceRemainingMeters() => $_has(7);
  @$pb.TagNumber(8)
  void clearDistanceRemainingMeters() => $_clearField(8);

  /// Encoded polyline (precision 5) of the planned route.
  @$pb.TagNumber(9)
  $core.String get routePolyline => $_getSZ(8);
  @$pb.TagNumber(9)
  set routePolyline($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasRoutePolyline() => $_has(8);
  @$pb.TagNumber(9)
  void clearRoutePolyline() => $_clearField(9);

  @$pb.TagNumber(10)
  $1.Timestamp get endedAt => $_getN(9);
  @$pb.TagNumber(10)
  set endedAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasEndedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearEndedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureEndedAt() => $_ensure(9);

  /// Empty = shared with all friends.
  @$pb.TagNumber(11)
  $pb.PbList<$core.String> get sharedWithUserIds => $_getList(10);

  /// The people the trip is shared with are notified on arrival.
  @$pb.TagNumber(12)
  $core.bool get notifyOnArrival => $_getBF(11);
  @$pb.TagNumber(12)
  set notifyOnArrival($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasNotifyOnArrival() => $_has(11);
  @$pb.TagNumber(12)
  void clearNotifyOnArrival() => $_clearField(12);
}

class StartTripRequest extends $pb.GeneratedMessage {
  factory StartTripRequest({
    Destination? destination,
    TravelMode? mode,
    $core.Iterable<$core.String>? shareWithUserIds,
    $core.bool? notifyOnArrival,
  }) {
    final result = StartTripRequest._();
    if (destination != null) result.destination = destination;
    if (mode != null) result.mode = mode;
    if (shareWithUserIds != null)
      result.shareWithUserIds.addAll(shareWithUserIds);
    if (notifyOnArrival != null) result.notifyOnArrival = notifyOnArrival;
    return result;
  }

  StartTripRequest._();

  factory StartTripRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartTripRequest()..mergeFromBuffer(data, registry);
  factory StartTripRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartTripRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartTripRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: StartTripRequest.$_createMessage)
    ..aOM<Destination>(1, _omitFieldNames ? '' : 'destination',
        subBuilder: Destination.$_createMessage)
    ..aE<TravelMode>(2, _omitFieldNames ? '' : 'mode',
        enumValues: TravelMode.values)
    ..pPS(3, _omitFieldNames ? '' : 'shareWithUserIds')
    ..aOB(4, _omitFieldNames ? '' : 'notifyOnArrival')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartTripRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartTripRequest copyWith(void Function(StartTripRequest) updates) =>
      super.copyWith((message) => updates(message as StartTripRequest))
          as StartTripRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartTripRequest() / StartTripRequest.new instead')
  static StartTripRequest create() => StartTripRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartTripRequest._();
  @$core.override
  StartTripRequest createEmptyInstance() => StartTripRequest._();
  @$core.pragma('dart2js:noInline')
  static StartTripRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StartTripRequest>(
          StartTripRequest.$_createMessage);
  static StartTripRequest? _defaultInstance;

  @$pb.TagNumber(1)
  Destination get destination => $_getN(0);
  @$pb.TagNumber(1)
  set destination(Destination value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasDestination() => $_has(0);
  @$pb.TagNumber(1)
  void clearDestination() => $_clearField(1);
  @$pb.TagNumber(1)
  Destination ensureDestination() => $_ensure(0);

  @$pb.TagNumber(2)
  TravelMode get mode => $_getN(1);
  @$pb.TagNumber(2)
  set mode(TravelMode value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMode() => $_has(1);
  @$pb.TagNumber(2)
  void clearMode() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<$core.String> get shareWithUserIds => $_getList(2);

  /// Notify the sharees on arrival.
  @$pb.TagNumber(4)
  $core.bool get notifyOnArrival => $_getBF(3);
  @$pb.TagNumber(4)
  set notifyOnArrival($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNotifyOnArrival() => $_has(3);
  @$pb.TagNumber(4)
  void clearNotifyOnArrival() => $_clearField(4);
}

class StartTripResponse extends $pb.GeneratedMessage {
  factory StartTripResponse({
    Trip? trip,
  }) {
    final result = StartTripResponse._();
    if (trip != null) result.trip = trip;
    return result;
  }

  StartTripResponse._();

  factory StartTripResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartTripResponse()..mergeFromBuffer(data, registry);
  factory StartTripResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartTripResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartTripResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: StartTripResponse.$_createMessage)
    ..aOM<Trip>(1, _omitFieldNames ? '' : 'trip',
        subBuilder: Trip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartTripResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartTripResponse copyWith(void Function(StartTripResponse) updates) =>
      super.copyWith((message) => updates(message as StartTripResponse))
          as StartTripResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StartTripResponse() / StartTripResponse.new instead')
  static StartTripResponse create() => StartTripResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartTripResponse._();
  @$core.override
  StartTripResponse createEmptyInstance() => StartTripResponse._();
  @$core.pragma('dart2js:noInline')
  static StartTripResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StartTripResponse>(
          StartTripResponse.$_createMessage);
  static StartTripResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Trip get trip => $_getN(0);
  @$pb.TagNumber(1)
  set trip(Trip value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTrip() => $_has(0);
  @$pb.TagNumber(1)
  void clearTrip() => $_clearField(1);
  @$pb.TagNumber(1)
  Trip ensureTrip() => $_ensure(0);
}

class EndTripRequest extends $pb.GeneratedMessage {
  factory EndTripRequest({
    $core.String? tripId,
  }) {
    final result = EndTripRequest._();
    if (tripId != null) result.tripId = tripId;
    return result;
  }

  EndTripRequest._();

  factory EndTripRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndTripRequest()..mergeFromBuffer(data, registry);
  factory EndTripRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndTripRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndTripRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: EndTripRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tripId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndTripRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndTripRequest copyWith(void Function(EndTripRequest) updates) =>
      super.copyWith((message) => updates(message as EndTripRequest))
          as EndTripRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndTripRequest() / EndTripRequest.new instead')
  static EndTripRequest create() => EndTripRequest._();
  static $pb.GeneratedMessage $_createMessage() => EndTripRequest._();
  @$core.override
  EndTripRequest createEmptyInstance() => EndTripRequest._();
  @$core.pragma('dart2js:noInline')
  static EndTripRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndTripRequest>(
          EndTripRequest.$_createMessage);
  static EndTripRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tripId => $_getSZ(0);
  @$pb.TagNumber(1)
  set tripId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTripId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTripId() => $_clearField(1);
}

class EndTripResponse extends $pb.GeneratedMessage {
  factory EndTripResponse({
    Trip? trip,
  }) {
    final result = EndTripResponse._();
    if (trip != null) result.trip = trip;
    return result;
  }

  EndTripResponse._();

  factory EndTripResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndTripResponse()..mergeFromBuffer(data, registry);
  factory EndTripResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EndTripResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EndTripResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: EndTripResponse.$_createMessage)
    ..aOM<Trip>(1, _omitFieldNames ? '' : 'trip',
        subBuilder: Trip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndTripResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EndTripResponse copyWith(void Function(EndTripResponse) updates) =>
      super.copyWith((message) => updates(message as EndTripResponse))
          as EndTripResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EndTripResponse() / EndTripResponse.new instead')
  static EndTripResponse create() => EndTripResponse._();
  static $pb.GeneratedMessage $_createMessage() => EndTripResponse._();
  @$core.override
  EndTripResponse createEmptyInstance() => EndTripResponse._();
  @$core.pragma('dart2js:noInline')
  static EndTripResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EndTripResponse>(
          EndTripResponse.$_createMessage);
  static EndTripResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Trip get trip => $_getN(0);
  @$pb.TagNumber(1)
  set trip(Trip value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTrip() => $_has(0);
  @$pb.TagNumber(1)
  void clearTrip() => $_clearField(1);
  @$pb.TagNumber(1)
  Trip ensureTrip() => $_ensure(0);
}

class GetTripRequest extends $pb.GeneratedMessage {
  factory GetTripRequest({
    $core.String? tripId,
  }) {
    final result = GetTripRequest._();
    if (tripId != null) result.tripId = tripId;
    return result;
  }

  GetTripRequest._();

  factory GetTripRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTripRequest()..mergeFromBuffer(data, registry);
  factory GetTripRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTripRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTripRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetTripRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'tripId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTripRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTripRequest copyWith(void Function(GetTripRequest) updates) =>
      super.copyWith((message) => updates(message as GetTripRequest))
          as GetTripRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetTripRequest() / GetTripRequest.new instead')
  static GetTripRequest create() => GetTripRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetTripRequest._();
  @$core.override
  GetTripRequest createEmptyInstance() => GetTripRequest._();
  @$core.pragma('dart2js:noInline')
  static GetTripRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetTripRequest>(
          GetTripRequest.$_createMessage);
  static GetTripRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get tripId => $_getSZ(0);
  @$pb.TagNumber(1)
  set tripId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTripId() => $_has(0);
  @$pb.TagNumber(1)
  void clearTripId() => $_clearField(1);
}

class GetTripResponse extends $pb.GeneratedMessage {
  factory GetTripResponse({
    Trip? trip,
  }) {
    final result = GetTripResponse._();
    if (trip != null) result.trip = trip;
    return result;
  }

  GetTripResponse._();

  factory GetTripResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTripResponse()..mergeFromBuffer(data, registry);
  factory GetTripResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTripResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTripResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetTripResponse.$_createMessage)
    ..aOM<Trip>(1, _omitFieldNames ? '' : 'trip',
        subBuilder: Trip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTripResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTripResponse copyWith(void Function(GetTripResponse) updates) =>
      super.copyWith((message) => updates(message as GetTripResponse))
          as GetTripResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetTripResponse() / GetTripResponse.new instead')
  static GetTripResponse create() => GetTripResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetTripResponse._();
  @$core.override
  GetTripResponse createEmptyInstance() => GetTripResponse._();
  @$core.pragma('dart2js:noInline')
  static GetTripResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetTripResponse>(
          GetTripResponse.$_createMessage);
  static GetTripResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Trip get trip => $_getN(0);
  @$pb.TagNumber(1)
  set trip(Trip value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasTrip() => $_has(0);
  @$pb.TagNumber(1)
  void clearTrip() => $_clearField(1);
  @$pb.TagNumber(1)
  Trip ensureTrip() => $_ensure(0);
}

class ListActiveTripsRequest extends $pb.GeneratedMessage {
  factory ListActiveTripsRequest() => ListActiveTripsRequest._();

  ListActiveTripsRequest._();

  factory ListActiveTripsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListActiveTripsRequest()..mergeFromBuffer(data, registry);
  factory ListActiveTripsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListActiveTripsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListActiveTripsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListActiveTripsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListActiveTripsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListActiveTripsRequest copyWith(
          void Function(ListActiveTripsRequest) updates) =>
      super.copyWith((message) => updates(message as ListActiveTripsRequest))
          as ListActiveTripsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListActiveTripsRequest() / ListActiveTripsRequest.new instead')
  static ListActiveTripsRequest create() => ListActiveTripsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListActiveTripsRequest._();
  @$core.override
  ListActiveTripsRequest createEmptyInstance() => ListActiveTripsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListActiveTripsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListActiveTripsRequest>(
          ListActiveTripsRequest.$_createMessage);
  static ListActiveTripsRequest? _defaultInstance;
}

class ListActiveTripsResponse extends $pb.GeneratedMessage {
  factory ListActiveTripsResponse({
    $core.Iterable<Trip>? trips,
  }) {
    final result = ListActiveTripsResponse._();
    if (trips != null) result.trips.addAll(trips);
    return result;
  }

  ListActiveTripsResponse._();

  factory ListActiveTripsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListActiveTripsResponse()..mergeFromBuffer(data, registry);
  factory ListActiveTripsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListActiveTripsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListActiveTripsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListActiveTripsResponse.$_createMessage)
    ..pPM<Trip>(1, _omitFieldNames ? '' : 'trips',
        subBuilder: Trip.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListActiveTripsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListActiveTripsResponse copyWith(
          void Function(ListActiveTripsResponse) updates) =>
      super.copyWith((message) => updates(message as ListActiveTripsResponse))
          as ListActiveTripsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListActiveTripsResponse() / ListActiveTripsResponse.new instead')
  static ListActiveTripsResponse create() => ListActiveTripsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListActiveTripsResponse._();
  @$core.override
  ListActiveTripsResponse createEmptyInstance() => ListActiveTripsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListActiveTripsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListActiveTripsResponse>(
          ListActiveTripsResponse.$_createMessage);
  static ListActiveTripsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Trip> get trips => $_getList(0);
}

class GetDirectionsRequest extends $pb.GeneratedMessage {
  factory GetDirectionsRequest({
    $0.LatLng? origin,
    Destination? destination,
    TravelMode? mode,
  }) {
    final result = GetDirectionsRequest._();
    if (origin != null) result.origin = origin;
    if (destination != null) result.destination = destination;
    if (mode != null) result.mode = mode;
    return result;
  }

  GetDirectionsRequest._();

  factory GetDirectionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDirectionsRequest()..mergeFromBuffer(data, registry);
  factory GetDirectionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDirectionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDirectionsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetDirectionsRequest.$_createMessage)
    ..aOM<$0.LatLng>(1, _omitFieldNames ? '' : 'origin',
        subBuilder: $0.LatLng.$_createMessage)
    ..aOM<Destination>(2, _omitFieldNames ? '' : 'destination',
        subBuilder: Destination.$_createMessage)
    ..aE<TravelMode>(3, _omitFieldNames ? '' : 'mode',
        enumValues: TravelMode.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDirectionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDirectionsRequest copyWith(void Function(GetDirectionsRequest) updates) =>
      super.copyWith((message) => updates(message as GetDirectionsRequest))
          as GetDirectionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetDirectionsRequest() / GetDirectionsRequest.new instead')
  static GetDirectionsRequest create() => GetDirectionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDirectionsRequest._();
  @$core.override
  GetDirectionsRequest createEmptyInstance() => GetDirectionsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDirectionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDirectionsRequest>(
          GetDirectionsRequest.$_createMessage);
  static GetDirectionsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.LatLng get origin => $_getN(0);
  @$pb.TagNumber(1)
  set origin($0.LatLng value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasOrigin() => $_has(0);
  @$pb.TagNumber(1)
  void clearOrigin() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LatLng ensureOrigin() => $_ensure(0);

  @$pb.TagNumber(2)
  Destination get destination => $_getN(1);
  @$pb.TagNumber(2)
  set destination(Destination value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasDestination() => $_has(1);
  @$pb.TagNumber(2)
  void clearDestination() => $_clearField(2);
  @$pb.TagNumber(2)
  Destination ensureDestination() => $_ensure(1);

  @$pb.TagNumber(3)
  TravelMode get mode => $_getN(2);
  @$pb.TagNumber(3)
  set mode(TravelMode value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasMode() => $_has(2);
  @$pb.TagNumber(3)
  void clearMode() => $_clearField(3);
}

class GetDirectionsResponse extends $pb.GeneratedMessage {
  factory GetDirectionsResponse({
    $core.double? distanceMeters,
    $core.int? durationSeconds,
    $core.String? polyline,
    $core.String? provider,
    $core.Iterable<DirectionStep>? steps,
  }) {
    final result = GetDirectionsResponse._();
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    if (polyline != null) result.polyline = polyline;
    if (provider != null) result.provider = provider;
    if (steps != null) result.steps.addAll(steps);
    return result;
  }

  GetDirectionsResponse._();

  factory GetDirectionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDirectionsResponse()..mergeFromBuffer(data, registry);
  factory GetDirectionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDirectionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDirectionsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetDirectionsResponse.$_createMessage)
    ..aD(1, _omitFieldNames ? '' : 'distanceMeters')
    ..aI(2, _omitFieldNames ? '' : 'durationSeconds')
    ..aOS(3, _omitFieldNames ? '' : 'polyline')
    ..aOS(4, _omitFieldNames ? '' : 'provider')
    ..pPM<DirectionStep>(5, _omitFieldNames ? '' : 'steps',
        subBuilder: DirectionStep.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDirectionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDirectionsResponse copyWith(
          void Function(GetDirectionsResponse) updates) =>
      super.copyWith((message) => updates(message as GetDirectionsResponse))
          as GetDirectionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetDirectionsResponse() / GetDirectionsResponse.new instead')
  static GetDirectionsResponse create() => GetDirectionsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDirectionsResponse._();
  @$core.override
  GetDirectionsResponse createEmptyInstance() => GetDirectionsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDirectionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDirectionsResponse>(
          GetDirectionsResponse.$_createMessage);
  static GetDirectionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.double get distanceMeters => $_getN(0);
  @$pb.TagNumber(1)
  set distanceMeters($core.double value) => $_setDouble(0, value);
  @$pb.TagNumber(1)
  $core.bool hasDistanceMeters() => $_has(0);
  @$pb.TagNumber(1)
  void clearDistanceMeters() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get durationSeconds => $_getIZ(1);
  @$pb.TagNumber(2)
  set durationSeconds($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDurationSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearDurationSeconds() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get polyline => $_getSZ(2);
  @$pb.TagNumber(3)
  set polyline($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPolyline() => $_has(2);
  @$pb.TagNumber(3)
  void clearPolyline() => $_clearField(3);

  /// "valhalla" when a routing engine is configured, otherwise "estimate"
  /// (straight-line distance with a typical speed for the mode).
  @$pb.TagNumber(4)
  $core.String get provider => $_getSZ(3);
  @$pb.TagNumber(4)
  set provider($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasProvider() => $_has(3);
  @$pb.TagNumber(4)
  void clearProvider() => $_clearField(4);

  @$pb.TagNumber(5)
  $pb.PbList<DirectionStep> get steps => $_getList(4);
}

class DirectionStep extends $pb.GeneratedMessage {
  factory DirectionStep({
    $core.String? instruction,
    $core.double? distanceMeters,
    $core.int? durationSeconds,
  }) {
    final result = DirectionStep._();
    if (instruction != null) result.instruction = instruction;
    if (distanceMeters != null) result.distanceMeters = distanceMeters;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    return result;
  }

  DirectionStep._();

  factory DirectionStep.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DirectionStep()..mergeFromBuffer(data, registry);
  factory DirectionStep.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DirectionStep()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DirectionStep',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DirectionStep.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'instruction')
    ..aD(2, _omitFieldNames ? '' : 'distanceMeters')
    ..aI(3, _omitFieldNames ? '' : 'durationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DirectionStep clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DirectionStep copyWith(void Function(DirectionStep) updates) =>
      super.copyWith((message) => updates(message as DirectionStep))
          as DirectionStep;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DirectionStep() / DirectionStep.new instead')
  static DirectionStep create() => DirectionStep._();
  static $pb.GeneratedMessage $_createMessage() => DirectionStep._();
  @$core.override
  DirectionStep createEmptyInstance() => DirectionStep._();
  @$core.pragma('dart2js:noInline')
  static DirectionStep getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DirectionStep>(
          DirectionStep.$_createMessage);
  static DirectionStep? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get instruction => $_getSZ(0);
  @$pb.TagNumber(1)
  set instruction($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasInstruction() => $_has(0);
  @$pb.TagNumber(1)
  void clearInstruction() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.double get distanceMeters => $_getN(1);
  @$pb.TagNumber(2)
  set distanceMeters($core.double value) => $_setDouble(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDistanceMeters() => $_has(1);
  @$pb.TagNumber(2)
  void clearDistanceMeters() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get durationSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set durationSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDurationSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearDurationSeconds() => $_clearField(3);
}

class PlaceAlert extends $pb.GeneratedMessage {
  factory PlaceAlert({
    $core.String? id,
    $0.UserSummary? owner,
    $0.UserSummary? subject,
    $core.String? placeName,
    $0.LatLng? center,
    $core.double? radiusMeters,
    AlertTrigger? trigger,
    $core.bool? recurring,
    AlertStatus? status,
    $1.Timestamp? createdAt,
    $1.Timestamp? lastFiredAt,
    PlaceLabel? subjectPlaceLabel,
    $1.Timestamp? expiresAt,
  }) {
    final result = PlaceAlert._();
    if (id != null) result.id = id;
    if (owner != null) result.owner = owner;
    if (subject != null) result.subject = subject;
    if (placeName != null) result.placeName = placeName;
    if (center != null) result.center = center;
    if (radiusMeters != null) result.radiusMeters = radiusMeters;
    if (trigger != null) result.trigger = trigger;
    if (recurring != null) result.recurring = recurring;
    if (status != null) result.status = status;
    if (createdAt != null) result.createdAt = createdAt;
    if (lastFiredAt != null) result.lastFiredAt = lastFiredAt;
    if (subjectPlaceLabel != null) result.subjectPlaceLabel = subjectPlaceLabel;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  PlaceAlert._();

  factory PlaceAlert.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceAlert()..mergeFromBuffer(data, registry);
  factory PlaceAlert.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceAlert()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaceAlert',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: PlaceAlert.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'placeName')
    ..aOM<$0.LatLng>(5, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..aD(6, _omitFieldNames ? '' : 'radiusMeters')
    ..aE<AlertTrigger>(7, _omitFieldNames ? '' : 'trigger',
        enumValues: AlertTrigger.values)
    ..aOB(8, _omitFieldNames ? '' : 'recurring')
    ..aE<AlertStatus>(9, _omitFieldNames ? '' : 'status',
        enumValues: AlertStatus.values)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'lastFiredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aE<PlaceLabel>(12, _omitFieldNames ? '' : 'subjectPlaceLabel',
        enumValues: PlaceLabel.values)
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceAlert clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceAlert copyWith(void Function(PlaceAlert) updates) =>
      super.copyWith((message) => updates(message as PlaceAlert)) as PlaceAlert;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlaceAlert() / PlaceAlert.new instead')
  static PlaceAlert create() => PlaceAlert._();
  static $pb.GeneratedMessage $_createMessage() => PlaceAlert._();
  @$core.override
  PlaceAlert createEmptyInstance() => PlaceAlert._();
  @$core.pragma('dart2js:noInline')
  static PlaceAlert getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PlaceAlert>(PlaceAlert.$_createMessage);
  static PlaceAlert? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Who set the alert.
  @$pb.TagNumber(2)
  $0.UserSummary get owner => $_getN(1);
  @$pb.TagNumber(2)
  set owner($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureOwner() => $_ensure(1);

  /// Whose movement triggers it.
  @$pb.TagNumber(3)
  $0.UserSummary get subject => $_getN(2);
  @$pb.TagNumber(3)
  set subject($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSubject() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubject() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureSubject() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.String get placeName => $_getSZ(3);
  @$pb.TagNumber(4)
  set placeName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPlaceName() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlaceName() => $_clearField(4);

  @$pb.TagNumber(5)
  $0.LatLng get center => $_getN(4);
  @$pb.TagNumber(5)
  set center($0.LatLng value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCenter() => $_has(4);
  @$pb.TagNumber(5)
  void clearCenter() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.LatLng ensureCenter() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.double get radiusMeters => $_getN(5);
  @$pb.TagNumber(6)
  set radiusMeters($core.double value) => $_setDouble(5, value);
  @$pb.TagNumber(6)
  $core.bool hasRadiusMeters() => $_has(5);
  @$pb.TagNumber(6)
  void clearRadiusMeters() => $_clearField(6);

  @$pb.TagNumber(7)
  AlertTrigger get trigger => $_getN(6);
  @$pb.TagNumber(7)
  set trigger(AlertTrigger value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasTrigger() => $_has(6);
  @$pb.TagNumber(7)
  void clearTrigger() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get recurring => $_getBF(7);
  @$pb.TagNumber(8)
  set recurring($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasRecurring() => $_has(7);
  @$pb.TagNumber(8)
  void clearRecurring() => $_clearField(8);

  @$pb.TagNumber(9)
  AlertStatus get status => $_getN(8);
  @$pb.TagNumber(9)
  set status(AlertStatus value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasStatus() => $_has(8);
  @$pb.TagNumber(9)
  void clearStatus() => $_clearField(9);

  @$pb.TagNumber(10)
  $1.Timestamp get createdAt => $_getN(9);
  @$pb.TagNumber(10)
  set createdAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasCreatedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearCreatedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureCreatedAt() => $_ensure(9);

  @$pb.TagNumber(11)
  $1.Timestamp get lastFiredAt => $_getN(10);
  @$pb.TagNumber(11)
  set lastFiredAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasLastFiredAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearLastFiredAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureLastFiredAt() => $_ensure(10);

  /// The subject's own home/work/school by label, without revealing the
  /// address (`center` and `radius_meters` are unset for such alerts).
  @$pb.TagNumber(12)
  PlaceLabel get subjectPlaceLabel => $_getN(11);
  @$pb.TagNumber(12)
  set subjectPlaceLabel(PlaceLabel value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasSubjectPlaceLabel() => $_has(11);
  @$pb.TagNumber(12)
  void clearSubjectPlaceLabel() => $_clearField(12);

  /// When an alert that is waiting (for approval, or to fire once) lapses.
  /// Unset for approved recurring alerts.
  @$pb.TagNumber(13)
  $1.Timestamp get expiresAt => $_getN(12);
  @$pb.TagNumber(13)
  set expiresAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasExpiresAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearExpiresAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureExpiresAt() => $_ensure(12);
}

enum CreatePlaceAlertRequest_Where {
  placeId,
  center,
  subjectPlaceLabel,
  notSet
}

class CreatePlaceAlertRequest extends $pb.GeneratedMessage {
  factory CreatePlaceAlertRequest({
    $core.String? subjectUserId,
    $core.String? placeId,
    $0.LatLng? center,
    PlaceLabel? subjectPlaceLabel,
    $core.double? radiusMeters,
    $core.String? placeName,
    AlertTrigger? trigger,
    $core.bool? recurring,
  }) {
    final result = CreatePlaceAlertRequest._();
    if (subjectUserId != null) result.subjectUserId = subjectUserId;
    if (placeId != null) result.placeId = placeId;
    if (center != null) result.center = center;
    if (subjectPlaceLabel != null) result.subjectPlaceLabel = subjectPlaceLabel;
    if (radiusMeters != null) result.radiusMeters = radiusMeters;
    if (placeName != null) result.placeName = placeName;
    if (trigger != null) result.trigger = trigger;
    if (recurring != null) result.recurring = recurring;
    return result;
  }

  CreatePlaceAlertRequest._();

  factory CreatePlaceAlertRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaceAlertRequest()..mergeFromBuffer(data, registry);
  factory CreatePlaceAlertRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaceAlertRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, CreatePlaceAlertRequest_Where>
      _CreatePlaceAlertRequest_WhereByTag = {
    2: CreatePlaceAlertRequest_Where.placeId,
    3: CreatePlaceAlertRequest_Where.center,
    4: CreatePlaceAlertRequest_Where.subjectPlaceLabel,
    0: CreatePlaceAlertRequest_Where.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePlaceAlertRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CreatePlaceAlertRequest.$_createMessage)
    ..oo(0, [2, 3, 4])
    ..aOS(1, _omitFieldNames ? '' : 'subjectUserId')
    ..aOS(2, _omitFieldNames ? '' : 'placeId')
    ..aOM<$0.LatLng>(3, _omitFieldNames ? '' : 'center',
        subBuilder: $0.LatLng.$_createMessage)
    ..aE<PlaceLabel>(4, _omitFieldNames ? '' : 'subjectPlaceLabel',
        enumValues: PlaceLabel.values)
    ..aD(5, _omitFieldNames ? '' : 'radiusMeters')
    ..aOS(6, _omitFieldNames ? '' : 'placeName')
    ..aE<AlertTrigger>(7, _omitFieldNames ? '' : 'trigger',
        enumValues: AlertTrigger.values)
    ..aOB(8, _omitFieldNames ? '' : 'recurring')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaceAlertRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaceAlertRequest copyWith(
          void Function(CreatePlaceAlertRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePlaceAlertRequest))
          as CreatePlaceAlertRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreatePlaceAlertRequest() / CreatePlaceAlertRequest.new instead')
  static CreatePlaceAlertRequest create() => CreatePlaceAlertRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePlaceAlertRequest._();
  @$core.override
  CreatePlaceAlertRequest createEmptyInstance() => CreatePlaceAlertRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePlaceAlertRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePlaceAlertRequest>(
          CreatePlaceAlertRequest.$_createMessage);
  static CreatePlaceAlertRequest? _defaultInstance;

  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  CreatePlaceAlertRequest_Where whichWhere() =>
      _CreatePlaceAlertRequest_WhereByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearWhere() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get subjectUserId => $_getSZ(0);
  @$pb.TagNumber(1)
  set subjectUserId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSubjectUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubjectUserId() => $_clearField(1);

  /// One of the caller's places.
  @$pb.TagNumber(2)
  $core.String get placeId => $_getSZ(1);
  @$pb.TagNumber(2)
  set placeId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPlaceId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlaceId() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.LatLng get center => $_getN(2);
  @$pb.TagNumber(3)
  set center($0.LatLng value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCenter() => $_has(2);
  @$pb.TagNumber(3)
  void clearCenter() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.LatLng ensureCenter() => $_ensure(2);

  /// The subject's own labelled place (e.g. their HOME).
  @$pb.TagNumber(4)
  PlaceLabel get subjectPlaceLabel => $_getN(3);
  @$pb.TagNumber(4)
  set subjectPlaceLabel(PlaceLabel value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSubjectPlaceLabel() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubjectPlaceLabel() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.double get radiusMeters => $_getN(4);
  @$pb.TagNumber(5)
  set radiusMeters($core.double value) => $_setDouble(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRadiusMeters() => $_has(4);
  @$pb.TagNumber(5)
  void clearRadiusMeters() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.String get placeName => $_getSZ(5);
  @$pb.TagNumber(6)
  set placeName($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPlaceName() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlaceName() => $_clearField(6);

  @$pb.TagNumber(7)
  AlertTrigger get trigger => $_getN(6);
  @$pb.TagNumber(7)
  set trigger(AlertTrigger value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasTrigger() => $_has(6);
  @$pb.TagNumber(7)
  void clearTrigger() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get recurring => $_getBF(7);
  @$pb.TagNumber(8)
  set recurring($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasRecurring() => $_has(7);
  @$pb.TagNumber(8)
  void clearRecurring() => $_clearField(8);
}

class CreatePlaceAlertResponse extends $pb.GeneratedMessage {
  factory CreatePlaceAlertResponse({
    PlaceAlert? alert,
  }) {
    final result = CreatePlaceAlertResponse._();
    if (alert != null) result.alert = alert;
    return result;
  }

  CreatePlaceAlertResponse._();

  factory CreatePlaceAlertResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaceAlertResponse()..mergeFromBuffer(data, registry);
  factory CreatePlaceAlertResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePlaceAlertResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePlaceAlertResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: CreatePlaceAlertResponse.$_createMessage)
    ..aOM<PlaceAlert>(1, _omitFieldNames ? '' : 'alert',
        subBuilder: PlaceAlert.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaceAlertResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePlaceAlertResponse copyWith(
          void Function(CreatePlaceAlertResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePlaceAlertResponse))
          as CreatePlaceAlertResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreatePlaceAlertResponse() / CreatePlaceAlertResponse.new instead')
  static CreatePlaceAlertResponse create() => CreatePlaceAlertResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePlaceAlertResponse._();
  @$core.override
  CreatePlaceAlertResponse createEmptyInstance() =>
      CreatePlaceAlertResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePlaceAlertResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePlaceAlertResponse>(
          CreatePlaceAlertResponse.$_createMessage);
  static CreatePlaceAlertResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PlaceAlert get alert => $_getN(0);
  @$pb.TagNumber(1)
  set alert(PlaceAlert value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAlert() => $_has(0);
  @$pb.TagNumber(1)
  void clearAlert() => $_clearField(1);
  @$pb.TagNumber(1)
  PlaceAlert ensureAlert() => $_ensure(0);
}

class RespondPlaceAlertRequest extends $pb.GeneratedMessage {
  factory RespondPlaceAlertRequest({
    $core.String? alertId,
    $core.bool? approve,
  }) {
    final result = RespondPlaceAlertRequest._();
    if (alertId != null) result.alertId = alertId;
    if (approve != null) result.approve = approve;
    return result;
  }

  RespondPlaceAlertRequest._();

  factory RespondPlaceAlertRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondPlaceAlertRequest()..mergeFromBuffer(data, registry);
  factory RespondPlaceAlertRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondPlaceAlertRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondPlaceAlertRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: RespondPlaceAlertRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'alertId')
    ..aOB(2, _omitFieldNames ? '' : 'approve')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondPlaceAlertRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondPlaceAlertRequest copyWith(
          void Function(RespondPlaceAlertRequest) updates) =>
      super.copyWith((message) => updates(message as RespondPlaceAlertRequest))
          as RespondPlaceAlertRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondPlaceAlertRequest() / RespondPlaceAlertRequest.new instead')
  static RespondPlaceAlertRequest create() => RespondPlaceAlertRequest._();
  static $pb.GeneratedMessage $_createMessage() => RespondPlaceAlertRequest._();
  @$core.override
  RespondPlaceAlertRequest createEmptyInstance() =>
      RespondPlaceAlertRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondPlaceAlertRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondPlaceAlertRequest>(
          RespondPlaceAlertRequest.$_createMessage);
  static RespondPlaceAlertRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get alertId => $_getSZ(0);
  @$pb.TagNumber(1)
  set alertId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAlertId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAlertId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get approve => $_getBF(1);
  @$pb.TagNumber(2)
  set approve($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasApprove() => $_has(1);
  @$pb.TagNumber(2)
  void clearApprove() => $_clearField(2);
}

class RespondPlaceAlertResponse extends $pb.GeneratedMessage {
  factory RespondPlaceAlertResponse({
    PlaceAlert? alert,
  }) {
    final result = RespondPlaceAlertResponse._();
    if (alert != null) result.alert = alert;
    return result;
  }

  RespondPlaceAlertResponse._();

  factory RespondPlaceAlertResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondPlaceAlertResponse()..mergeFromBuffer(data, registry);
  factory RespondPlaceAlertResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondPlaceAlertResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondPlaceAlertResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: RespondPlaceAlertResponse.$_createMessage)
    ..aOM<PlaceAlert>(1, _omitFieldNames ? '' : 'alert',
        subBuilder: PlaceAlert.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondPlaceAlertResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondPlaceAlertResponse copyWith(
          void Function(RespondPlaceAlertResponse) updates) =>
      super.copyWith((message) => updates(message as RespondPlaceAlertResponse))
          as RespondPlaceAlertResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondPlaceAlertResponse() / RespondPlaceAlertResponse.new instead')
  static RespondPlaceAlertResponse create() => RespondPlaceAlertResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RespondPlaceAlertResponse._();
  @$core.override
  RespondPlaceAlertResponse createEmptyInstance() =>
      RespondPlaceAlertResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondPlaceAlertResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondPlaceAlertResponse>(
          RespondPlaceAlertResponse.$_createMessage);
  static RespondPlaceAlertResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PlaceAlert get alert => $_getN(0);
  @$pb.TagNumber(1)
  set alert(PlaceAlert value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAlert() => $_has(0);
  @$pb.TagNumber(1)
  void clearAlert() => $_clearField(1);
  @$pb.TagNumber(1)
  PlaceAlert ensureAlert() => $_ensure(0);
}

class ListPlaceAlertsRequest extends $pb.GeneratedMessage {
  factory ListPlaceAlertsRequest() => ListPlaceAlertsRequest._();

  ListPlaceAlertsRequest._();

  factory ListPlaceAlertsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaceAlertsRequest()..mergeFromBuffer(data, registry);
  factory ListPlaceAlertsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaceAlertsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPlaceAlertsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListPlaceAlertsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaceAlertsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaceAlertsRequest copyWith(
          void Function(ListPlaceAlertsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPlaceAlertsRequest))
          as ListPlaceAlertsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPlaceAlertsRequest() / ListPlaceAlertsRequest.new instead')
  static ListPlaceAlertsRequest create() => ListPlaceAlertsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPlaceAlertsRequest._();
  @$core.override
  ListPlaceAlertsRequest createEmptyInstance() => ListPlaceAlertsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPlaceAlertsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPlaceAlertsRequest>(
          ListPlaceAlertsRequest.$_createMessage);
  static ListPlaceAlertsRequest? _defaultInstance;
}

class ListPlaceAlertsResponse extends $pb.GeneratedMessage {
  factory ListPlaceAlertsResponse({
    $core.Iterable<PlaceAlert>? mine,
    $core.Iterable<PlaceAlert>? aboutMe,
  }) {
    final result = ListPlaceAlertsResponse._();
    if (mine != null) result.mine.addAll(mine);
    if (aboutMe != null) result.aboutMe.addAll(aboutMe);
    return result;
  }

  ListPlaceAlertsResponse._();

  factory ListPlaceAlertsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaceAlertsResponse()..mergeFromBuffer(data, registry);
  factory ListPlaceAlertsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPlaceAlertsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPlaceAlertsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ListPlaceAlertsResponse.$_createMessage)
    ..pPM<PlaceAlert>(1, _omitFieldNames ? '' : 'mine',
        subBuilder: PlaceAlert.$_createMessage)
    ..pPM<PlaceAlert>(2, _omitFieldNames ? '' : 'aboutMe',
        subBuilder: PlaceAlert.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaceAlertsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPlaceAlertsResponse copyWith(
          void Function(ListPlaceAlertsResponse) updates) =>
      super.copyWith((message) => updates(message as ListPlaceAlertsResponse))
          as ListPlaceAlertsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPlaceAlertsResponse() / ListPlaceAlertsResponse.new instead')
  static ListPlaceAlertsResponse create() => ListPlaceAlertsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPlaceAlertsResponse._();
  @$core.override
  ListPlaceAlertsResponse createEmptyInstance() => ListPlaceAlertsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPlaceAlertsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPlaceAlertsResponse>(
          ListPlaceAlertsResponse.$_createMessage);
  static ListPlaceAlertsResponse? _defaultInstance;

  /// Alerts the caller set on friends.
  @$pb.TagNumber(1)
  $pb.PbList<PlaceAlert> get mine => $_getList(0);

  /// Alerts friends set on the caller.
  @$pb.TagNumber(2)
  $pb.PbList<PlaceAlert> get aboutMe => $_getList(1);
}

class DeletePlaceAlertRequest extends $pb.GeneratedMessage {
  factory DeletePlaceAlertRequest({
    $core.String? alertId,
  }) {
    final result = DeletePlaceAlertRequest._();
    if (alertId != null) result.alertId = alertId;
    return result;
  }

  DeletePlaceAlertRequest._();

  factory DeletePlaceAlertRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaceAlertRequest()..mergeFromBuffer(data, registry);
  factory DeletePlaceAlertRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaceAlertRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePlaceAlertRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DeletePlaceAlertRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'alertId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaceAlertRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaceAlertRequest copyWith(
          void Function(DeletePlaceAlertRequest) updates) =>
      super.copyWith((message) => updates(message as DeletePlaceAlertRequest))
          as DeletePlaceAlertRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePlaceAlertRequest() / DeletePlaceAlertRequest.new instead')
  static DeletePlaceAlertRequest create() => DeletePlaceAlertRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeletePlaceAlertRequest._();
  @$core.override
  DeletePlaceAlertRequest createEmptyInstance() => DeletePlaceAlertRequest._();
  @$core.pragma('dart2js:noInline')
  static DeletePlaceAlertRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePlaceAlertRequest>(
          DeletePlaceAlertRequest.$_createMessage);
  static DeletePlaceAlertRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get alertId => $_getSZ(0);
  @$pb.TagNumber(1)
  set alertId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAlertId() => $_has(0);
  @$pb.TagNumber(1)
  void clearAlertId() => $_clearField(1);
}

class DeletePlaceAlertResponse extends $pb.GeneratedMessage {
  factory DeletePlaceAlertResponse() => DeletePlaceAlertResponse._();

  DeletePlaceAlertResponse._();

  factory DeletePlaceAlertResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaceAlertResponse()..mergeFromBuffer(data, registry);
  factory DeletePlaceAlertResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePlaceAlertResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePlaceAlertResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: DeletePlaceAlertResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaceAlertResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePlaceAlertResponse copyWith(
          void Function(DeletePlaceAlertResponse) updates) =>
      super.copyWith((message) => updates(message as DeletePlaceAlertResponse))
          as DeletePlaceAlertResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePlaceAlertResponse() / DeletePlaceAlertResponse.new instead')
  static DeletePlaceAlertResponse create() => DeletePlaceAlertResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeletePlaceAlertResponse._();
  @$core.override
  DeletePlaceAlertResponse createEmptyInstance() =>
      DeletePlaceAlertResponse._();
  @$core.pragma('dart2js:noInline')
  static DeletePlaceAlertResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePlaceAlertResponse>(
          DeletePlaceAlertResponse.$_createMessage);
  static DeletePlaceAlertResponse? _defaultInstance;
}

class Sos extends $pb.GeneratedMessage {
  factory Sos({
    $core.String? id,
    $0.UserSummary? user,
    $core.String? message,
    $1.Timestamp? startedAt,
    $1.Timestamp? resolvedAt,
    FriendLocation? location,
    $core.Iterable<$core.String>? notifiedUserIds,
  }) {
    final result = Sos._();
    if (id != null) result.id = id;
    if (user != null) result.user = user;
    if (message != null) result.message = message;
    if (startedAt != null) result.startedAt = startedAt;
    if (resolvedAt != null) result.resolvedAt = resolvedAt;
    if (location != null) result.location = location;
    if (notifiedUserIds != null) result.notifiedUserIds.addAll(notifiedUserIds);
    return result;
  }

  Sos._();

  factory Sos.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Sos()..mergeFromBuffer(data, registry);
  factory Sos.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Sos()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Sos',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: Sos.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'message')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'resolvedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<FriendLocation>(6, _omitFieldNames ? '' : 'location',
        subBuilder: FriendLocation.$_createMessage)
    ..pPS(7, _omitFieldNames ? '' : 'notifiedUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Sos clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Sos copyWith(void Function(Sos) updates) =>
      super.copyWith((message) => updates(message as Sos)) as Sos;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Sos() / Sos.new instead')
  static Sos create() => Sos._();
  static $pb.GeneratedMessage $_createMessage() => Sos._();
  @$core.override
  Sos createEmptyInstance() => Sos._();
  @$core.pragma('dart2js:noInline')
  static Sos getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Sos>(Sos.$_createMessage);
  static Sos? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get user => $_getN(1);
  @$pb.TagNumber(2)
  set user($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUser() => $_has(1);
  @$pb.TagNumber(2)
  void clearUser() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureUser() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get message => $_getSZ(2);
  @$pb.TagNumber(3)
  set message($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMessage() => $_has(2);
  @$pb.TagNumber(3)
  void clearMessage() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get startedAt => $_getN(3);
  @$pb.TagNumber(4)
  set startedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStartedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureStartedAt() => $_ensure(3);

  @$pb.TagNumber(5)
  $1.Timestamp get resolvedAt => $_getN(4);
  @$pb.TagNumber(5)
  set resolvedAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasResolvedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearResolvedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureResolvedAt() => $_ensure(4);

  @$pb.TagNumber(6)
  FriendLocation get location => $_getN(5);
  @$pb.TagNumber(6)
  set location(FriendLocation value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasLocation() => $_has(5);
  @$pb.TagNumber(6)
  void clearLocation() => $_clearField(6);
  @$pb.TagNumber(6)
  FriendLocation ensureLocation() => $_ensure(5);

  /// Who was alerted. Only filled in for the person who triggered the SOS.
  @$pb.TagNumber(7)
  $pb.PbList<$core.String> get notifiedUserIds => $_getList(6);
}

class TriggerSosRequest extends $pb.GeneratedMessage {
  factory TriggerSosRequest({
    $core.String? message,
    $core.Iterable<$core.String>? notifyUserIds,
  }) {
    final result = TriggerSosRequest._();
    if (message != null) result.message = message;
    if (notifyUserIds != null) result.notifyUserIds.addAll(notifyUserIds);
    return result;
  }

  TriggerSosRequest._();

  factory TriggerSosRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TriggerSosRequest()..mergeFromBuffer(data, registry);
  factory TriggerSosRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TriggerSosRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TriggerSosRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: TriggerSosRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'message')
    ..pPS(2, _omitFieldNames ? '' : 'notifyUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TriggerSosRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TriggerSosRequest copyWith(void Function(TriggerSosRequest) updates) =>
      super.copyWith((message) => updates(message as TriggerSosRequest))
          as TriggerSosRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TriggerSosRequest() / TriggerSosRequest.new instead')
  static TriggerSosRequest create() => TriggerSosRequest._();
  static $pb.GeneratedMessage $_createMessage() => TriggerSosRequest._();
  @$core.override
  TriggerSosRequest createEmptyInstance() => TriggerSosRequest._();
  @$core.pragma('dart2js:noInline')
  static TriggerSosRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TriggerSosRequest>(
          TriggerSosRequest.$_createMessage);
  static TriggerSosRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get message => $_getSZ(0);
  @$pb.TagNumber(1)
  set message($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMessage() => $_has(0);
  @$pb.TagNumber(1)
  void clearMessage() => $_clearField(1);

  /// Empty = all friends.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get notifyUserIds => $_getList(1);
}

class TriggerSosResponse extends $pb.GeneratedMessage {
  factory TriggerSosResponse({
    Sos? sos,
  }) {
    final result = TriggerSosResponse._();
    if (sos != null) result.sos = sos;
    return result;
  }

  TriggerSosResponse._();

  factory TriggerSosResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TriggerSosResponse()..mergeFromBuffer(data, registry);
  factory TriggerSosResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TriggerSosResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TriggerSosResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: TriggerSosResponse.$_createMessage)
    ..aOM<Sos>(1, _omitFieldNames ? '' : 'sos', subBuilder: Sos.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TriggerSosResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TriggerSosResponse copyWith(void Function(TriggerSosResponse) updates) =>
      super.copyWith((message) => updates(message as TriggerSosResponse))
          as TriggerSosResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TriggerSosResponse() / TriggerSosResponse.new instead')
  static TriggerSosResponse create() => TriggerSosResponse._();
  static $pb.GeneratedMessage $_createMessage() => TriggerSosResponse._();
  @$core.override
  TriggerSosResponse createEmptyInstance() => TriggerSosResponse._();
  @$core.pragma('dart2js:noInline')
  static TriggerSosResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TriggerSosResponse>(
          TriggerSosResponse.$_createMessage);
  static TriggerSosResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Sos get sos => $_getN(0);
  @$pb.TagNumber(1)
  set sos(Sos value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSos() => $_has(0);
  @$pb.TagNumber(1)
  void clearSos() => $_clearField(1);
  @$pb.TagNumber(1)
  Sos ensureSos() => $_ensure(0);
}

class ResolveSosRequest extends $pb.GeneratedMessage {
  factory ResolveSosRequest({
    $core.String? sosId,
  }) {
    final result = ResolveSosRequest._();
    if (sosId != null) result.sosId = sosId;
    return result;
  }

  ResolveSosRequest._();

  factory ResolveSosRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveSosRequest()..mergeFromBuffer(data, registry);
  factory ResolveSosRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveSosRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResolveSosRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ResolveSosRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'sosId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveSosRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveSosRequest copyWith(void Function(ResolveSosRequest) updates) =>
      super.copyWith((message) => updates(message as ResolveSosRequest))
          as ResolveSosRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ResolveSosRequest() / ResolveSosRequest.new instead')
  static ResolveSosRequest create() => ResolveSosRequest._();
  static $pb.GeneratedMessage $_createMessage() => ResolveSosRequest._();
  @$core.override
  ResolveSosRequest createEmptyInstance() => ResolveSosRequest._();
  @$core.pragma('dart2js:noInline')
  static ResolveSosRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ResolveSosRequest>(
          ResolveSosRequest.$_createMessage);
  static ResolveSosRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get sosId => $_getSZ(0);
  @$pb.TagNumber(1)
  set sosId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSosId() => $_has(0);
  @$pb.TagNumber(1)
  void clearSosId() => $_clearField(1);
}

class ResolveSosResponse extends $pb.GeneratedMessage {
  factory ResolveSosResponse() => ResolveSosResponse._();

  ResolveSosResponse._();

  factory ResolveSosResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveSosResponse()..mergeFromBuffer(data, registry);
  factory ResolveSosResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveSosResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResolveSosResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: ResolveSosResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveSosResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveSosResponse copyWith(void Function(ResolveSosResponse) updates) =>
      super.copyWith((message) => updates(message as ResolveSosResponse))
          as ResolveSosResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ResolveSosResponse() / ResolveSosResponse.new instead')
  static ResolveSosResponse create() => ResolveSosResponse._();
  static $pb.GeneratedMessage $_createMessage() => ResolveSosResponse._();
  @$core.override
  ResolveSosResponse createEmptyInstance() => ResolveSosResponse._();
  @$core.pragma('dart2js:noInline')
  static ResolveSosResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResolveSosResponse>(
          ResolveSosResponse.$_createMessage);
  static ResolveSosResponse? _defaultInstance;
}

class GetActiveSosRequest extends $pb.GeneratedMessage {
  factory GetActiveSosRequest() => GetActiveSosRequest._();

  GetActiveSosRequest._();

  factory GetActiveSosRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetActiveSosRequest()..mergeFromBuffer(data, registry);
  factory GetActiveSosRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetActiveSosRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetActiveSosRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetActiveSosRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetActiveSosRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetActiveSosRequest copyWith(void Function(GetActiveSosRequest) updates) =>
      super.copyWith((message) => updates(message as GetActiveSosRequest))
          as GetActiveSosRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetActiveSosRequest() / GetActiveSosRequest.new instead')
  static GetActiveSosRequest create() => GetActiveSosRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetActiveSosRequest._();
  @$core.override
  GetActiveSosRequest createEmptyInstance() => GetActiveSosRequest._();
  @$core.pragma('dart2js:noInline')
  static GetActiveSosRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetActiveSosRequest>(
          GetActiveSosRequest.$_createMessage);
  static GetActiveSosRequest? _defaultInstance;
}

class GetActiveSosResponse extends $pb.GeneratedMessage {
  factory GetActiveSosResponse({
    Sos? mine,
    $core.Iterable<Sos>? friends,
  }) {
    final result = GetActiveSosResponse._();
    if (mine != null) result.mine = mine;
    if (friends != null) result.friends.addAll(friends);
    return result;
  }

  GetActiveSosResponse._();

  factory GetActiveSosResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetActiveSosResponse()..mergeFromBuffer(data, registry);
  factory GetActiveSosResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetActiveSosResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetActiveSosResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GetActiveSosResponse.$_createMessage)
    ..aOM<Sos>(1, _omitFieldNames ? '' : 'mine',
        subBuilder: Sos.$_createMessage)
    ..pPM<Sos>(2, _omitFieldNames ? '' : 'friends',
        subBuilder: Sos.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetActiveSosResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetActiveSosResponse copyWith(void Function(GetActiveSosResponse) updates) =>
      super.copyWith((message) => updates(message as GetActiveSosResponse))
          as GetActiveSosResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetActiveSosResponse() / GetActiveSosResponse.new instead')
  static GetActiveSosResponse create() => GetActiveSosResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetActiveSosResponse._();
  @$core.override
  GetActiveSosResponse createEmptyInstance() => GetActiveSosResponse._();
  @$core.pragma('dart2js:noInline')
  static GetActiveSosResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetActiveSosResponse>(
          GetActiveSosResponse.$_createMessage);
  static GetActiveSosResponse? _defaultInstance;

  /// The caller's own active SOS, if any.
  @$pb.TagNumber(1)
  Sos get mine => $_getN(0);
  @$pb.TagNumber(1)
  set mine(Sos value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasMine() => $_has(0);
  @$pb.TagNumber(1)
  void clearMine() => $_clearField(1);
  @$pb.TagNumber(1)
  Sos ensureMine() => $_ensure(0);

  /// Active SOS alerts from friends.
  @$pb.TagNumber(2)
  $pb.PbList<Sos> get friends => $_getList(1);
}

enum GeoEvent_Event {
  location,
  locationRemovedUserId,
  gatheringUpdated,
  gatheringEndedId,
  tripUpdated,
  placeAlertUpdated,
  placeAlertFired,
  sosUpdated,
  visit,
  footprintProgress,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event).
class GeoEvent extends $pb.GeneratedMessage {
  factory GeoEvent({
    FriendLocation? location,
    $core.String? locationRemovedUserId,
    Gathering? gatheringUpdated,
    $core.String? gatheringEndedId,
    Trip? tripUpdated,
    PlaceAlert? placeAlertUpdated,
    PlaceAlertFired? placeAlertFired,
    Sos? sosUpdated,
    VisitEvent? visit,
    FootprintProgress? footprintProgress,
    $fixnum.Int64? removalSequence,
  }) {
    final result = GeoEvent._();
    if (location != null) result.location = location;
    if (locationRemovedUserId != null)
      result.locationRemovedUserId = locationRemovedUserId;
    if (gatheringUpdated != null) result.gatheringUpdated = gatheringUpdated;
    if (gatheringEndedId != null) result.gatheringEndedId = gatheringEndedId;
    if (tripUpdated != null) result.tripUpdated = tripUpdated;
    if (placeAlertUpdated != null) result.placeAlertUpdated = placeAlertUpdated;
    if (placeAlertFired != null) result.placeAlertFired = placeAlertFired;
    if (sosUpdated != null) result.sosUpdated = sosUpdated;
    if (visit != null) result.visit = visit;
    if (footprintProgress != null) result.footprintProgress = footprintProgress;
    if (removalSequence != null) result.removalSequence = removalSequence;
    return result;
  }

  GeoEvent._();

  factory GeoEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GeoEvent()..mergeFromBuffer(data, registry);
  factory GeoEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GeoEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, GeoEvent_Event> _GeoEvent_EventByTag = {
    1: GeoEvent_Event.location,
    2: GeoEvent_Event.locationRemovedUserId,
    3: GeoEvent_Event.gatheringUpdated,
    4: GeoEvent_Event.gatheringEndedId,
    5: GeoEvent_Event.tripUpdated,
    6: GeoEvent_Event.placeAlertUpdated,
    7: GeoEvent_Event.placeAlertFired,
    8: GeoEvent_Event.sosUpdated,
    9: GeoEvent_Event.visit,
    10: GeoEvent_Event.footprintProgress,
    0: GeoEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GeoEvent',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: GeoEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    ..aOM<FriendLocation>(1, _omitFieldNames ? '' : 'location',
        subBuilder: FriendLocation.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'locationRemovedUserId')
    ..aOM<Gathering>(3, _omitFieldNames ? '' : 'gatheringUpdated',
        subBuilder: Gathering.$_createMessage)
    ..aOS(4, _omitFieldNames ? '' : 'gatheringEndedId')
    ..aOM<Trip>(5, _omitFieldNames ? '' : 'tripUpdated',
        subBuilder: Trip.$_createMessage)
    ..aOM<PlaceAlert>(6, _omitFieldNames ? '' : 'placeAlertUpdated',
        subBuilder: PlaceAlert.$_createMessage)
    ..aOM<PlaceAlertFired>(7, _omitFieldNames ? '' : 'placeAlertFired',
        subBuilder: PlaceAlertFired.$_createMessage)
    ..aOM<Sos>(8, _omitFieldNames ? '' : 'sosUpdated',
        subBuilder: Sos.$_createMessage)
    ..aOM<VisitEvent>(9, _omitFieldNames ? '' : 'visit',
        subBuilder: VisitEvent.$_createMessage)
    ..aOM<FootprintProgress>(10, _omitFieldNames ? '' : 'footprintProgress',
        subBuilder: FootprintProgress.$_createMessage)
    ..aInt64(11, _omitFieldNames ? '' : 'removalSequence')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GeoEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GeoEvent copyWith(void Function(GeoEvent) updates) =>
      super.copyWith((message) => updates(message as GeoEvent)) as GeoEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GeoEvent() / GeoEvent.new instead')
  static GeoEvent create() => GeoEvent._();
  static $pb.GeneratedMessage $_createMessage() => GeoEvent._();
  @$core.override
  GeoEvent createEmptyInstance() => GeoEvent._();
  @$core.pragma('dart2js:noInline')
  static GeoEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GeoEvent>(GeoEvent.$_createMessage);
  static GeoEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(10)
  GeoEvent_Event whichEvent() => _GeoEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(10)
  void clearEvent() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  FriendLocation get location => $_getN(0);
  @$pb.TagNumber(1)
  set location(FriendLocation value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasLocation() => $_has(0);
  @$pb.TagNumber(1)
  void clearLocation() => $_clearField(1);
  @$pb.TagNumber(1)
  FriendLocation ensureLocation() => $_ensure(0);

  /// The user is no longer visible to the recipient.
  @$pb.TagNumber(2)
  $core.String get locationRemovedUserId => $_getSZ(1);
  @$pb.TagNumber(2)
  set locationRemovedUserId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLocationRemovedUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearLocationRemovedUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  Gathering get gatheringUpdated => $_getN(2);
  @$pb.TagNumber(3)
  set gatheringUpdated(Gathering value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasGatheringUpdated() => $_has(2);
  @$pb.TagNumber(3)
  void clearGatheringUpdated() => $_clearField(3);
  @$pb.TagNumber(3)
  Gathering ensureGatheringUpdated() => $_ensure(2);

  /// Gathering dissolved.
  @$pb.TagNumber(4)
  $core.String get gatheringEndedId => $_getSZ(3);
  @$pb.TagNumber(4)
  set gatheringEndedId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasGatheringEndedId() => $_has(3);
  @$pb.TagNumber(4)
  void clearGatheringEndedId() => $_clearField(4);

  @$pb.TagNumber(5)
  Trip get tripUpdated => $_getN(4);
  @$pb.TagNumber(5)
  set tripUpdated(Trip value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasTripUpdated() => $_has(4);
  @$pb.TagNumber(5)
  void clearTripUpdated() => $_clearField(5);
  @$pb.TagNumber(5)
  Trip ensureTripUpdated() => $_ensure(4);

  @$pb.TagNumber(6)
  PlaceAlert get placeAlertUpdated => $_getN(5);
  @$pb.TagNumber(6)
  set placeAlertUpdated(PlaceAlert value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasPlaceAlertUpdated() => $_has(5);
  @$pb.TagNumber(6)
  void clearPlaceAlertUpdated() => $_clearField(6);
  @$pb.TagNumber(6)
  PlaceAlert ensurePlaceAlertUpdated() => $_ensure(5);

  @$pb.TagNumber(7)
  PlaceAlertFired get placeAlertFired => $_getN(6);
  @$pb.TagNumber(7)
  set placeAlertFired(PlaceAlertFired value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPlaceAlertFired() => $_has(6);
  @$pb.TagNumber(7)
  void clearPlaceAlertFired() => $_clearField(7);
  @$pb.TagNumber(7)
  PlaceAlertFired ensurePlaceAlertFired() => $_ensure(6);

  @$pb.TagNumber(8)
  Sos get sosUpdated => $_getN(7);
  @$pb.TagNumber(8)
  set sosUpdated(Sos value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasSosUpdated() => $_has(7);
  @$pb.TagNumber(8)
  void clearSosUpdated() => $_clearField(8);
  @$pb.TagNumber(8)
  Sos ensureSosUpdated() => $_ensure(7);

  /// A friend arrived at / left a labelled or shared place.
  @$pb.TagNumber(9)
  VisitEvent get visit => $_getN(8);
  @$pb.TagNumber(9)
  set visit(VisitEvent value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasVisit() => $_has(8);
  @$pb.TagNumber(9)
  void clearVisit() => $_clearField(9);
  @$pb.TagNumber(9)
  VisitEvent ensureVisit() => $_ensure(8);

  /// The recipient uncovered new footprint cells.
  @$pb.TagNumber(10)
  FootprintProgress get footprintProgress => $_getN(9);
  @$pb.TagNumber(10)
  set footprintProgress(FootprintProgress value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasFootprintProgress() => $_has(9);
  @$pb.TagNumber(10)
  void clearFootprintProgress() => $_clearField(10);
  @$pb.TagNumber(10)
  FootprintProgress ensureFootprintProgress() => $_ensure(9);

  /// The recipient's running count of changes to who is on their map, which
  /// `ListFriendLocationsResponse.removal_sequence` is compared with. Set on
  /// `location_removed_user_id`, and on the `location` of someone who just
  /// became visible (a new friend, a lifted ban); 0 on every other event, on
  /// a `share:<token>` topic, and for a recipient whose app is not watching
  /// (no snapshot of theirs is on its way). Named after its first use.
  @$pb.TagNumber(11)
  $fixnum.Int64 get removalSequence => $_getI64(10);
  @$pb.TagNumber(11)
  set removalSequence($fixnum.Int64 value) => $_setInt64(10, value);
  @$pb.TagNumber(11)
  $core.bool hasRemovalSequence() => $_has(10);
  @$pb.TagNumber(11)
  void clearRemovalSequence() => $_clearField(11);
}

class PlaceAlertFired extends $pb.GeneratedMessage {
  factory PlaceAlertFired({
    PlaceAlert? alert,
    $1.Timestamp? firedAt,
  }) {
    final result = PlaceAlertFired._();
    if (alert != null) result.alert = alert;
    if (firedAt != null) result.firedAt = firedAt;
    return result;
  }

  PlaceAlertFired._();

  factory PlaceAlertFired.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceAlertFired()..mergeFromBuffer(data, registry);
  factory PlaceAlertFired.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PlaceAlertFired()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PlaceAlertFired',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: PlaceAlertFired.$_createMessage)
    ..aOM<PlaceAlert>(1, _omitFieldNames ? '' : 'alert',
        subBuilder: PlaceAlert.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'firedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceAlertFired clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PlaceAlertFired copyWith(void Function(PlaceAlertFired) updates) =>
      super.copyWith((message) => updates(message as PlaceAlertFired))
          as PlaceAlertFired;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PlaceAlertFired() / PlaceAlertFired.new instead')
  static PlaceAlertFired create() => PlaceAlertFired._();
  static $pb.GeneratedMessage $_createMessage() => PlaceAlertFired._();
  @$core.override
  PlaceAlertFired createEmptyInstance() => PlaceAlertFired._();
  @$core.pragma('dart2js:noInline')
  static PlaceAlertFired getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PlaceAlertFired>(
          PlaceAlertFired.$_createMessage);
  static PlaceAlertFired? _defaultInstance;

  @$pb.TagNumber(1)
  PlaceAlert get alert => $_getN(0);
  @$pb.TagNumber(1)
  set alert(PlaceAlert value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAlert() => $_has(0);
  @$pb.TagNumber(1)
  void clearAlert() => $_clearField(1);
  @$pb.TagNumber(1)
  PlaceAlert ensureAlert() => $_ensure(0);

  @$pb.TagNumber(2)
  $1.Timestamp get firedAt => $_getN(1);
  @$pb.TagNumber(2)
  set firedAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFiredAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearFiredAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureFiredAt() => $_ensure(1);
}

class VisitEvent extends $pb.GeneratedMessage {
  factory VisitEvent({
    $core.String? userId,
    $core.bool? arrived,
    PlaceLabel? placeLabel,
    $core.String? placeName,
    $1.Timestamp? at,
  }) {
    final result = VisitEvent._();
    if (userId != null) result.userId = userId;
    if (arrived != null) result.arrived = arrived;
    if (placeLabel != null) result.placeLabel = placeLabel;
    if (placeName != null) result.placeName = placeName;
    if (at != null) result.at = at;
    return result;
  }

  VisitEvent._();

  factory VisitEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VisitEvent()..mergeFromBuffer(data, registry);
  factory VisitEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VisitEvent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VisitEvent',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: VisitEvent.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOB(2, _omitFieldNames ? '' : 'arrived')
    ..aE<PlaceLabel>(3, _omitFieldNames ? '' : 'placeLabel',
        enumValues: PlaceLabel.values)
    ..aOS(4, _omitFieldNames ? '' : 'placeName')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'at',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VisitEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VisitEvent copyWith(void Function(VisitEvent) updates) =>
      super.copyWith((message) => updates(message as VisitEvent)) as VisitEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VisitEvent() / VisitEvent.new instead')
  static VisitEvent create() => VisitEvent._();
  static $pb.GeneratedMessage $_createMessage() => VisitEvent._();
  @$core.override
  VisitEvent createEmptyInstance() => VisitEvent._();
  @$core.pragma('dart2js:noInline')
  static VisitEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<VisitEvent>(VisitEvent.$_createMessage);
  static VisitEvent? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get arrived => $_getBF(1);
  @$pb.TagNumber(2)
  set arrived($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasArrived() => $_has(1);
  @$pb.TagNumber(2)
  void clearArrived() => $_clearField(2);

  @$pb.TagNumber(3)
  PlaceLabel get placeLabel => $_getN(2);
  @$pb.TagNumber(3)
  set placeLabel(PlaceLabel value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPlaceLabel() => $_has(2);
  @$pb.TagNumber(3)
  void clearPlaceLabel() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get placeName => $_getSZ(3);
  @$pb.TagNumber(4)
  set placeName($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPlaceName() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlaceName() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get at => $_getN(4);
  @$pb.TagNumber(5)
  set at($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureAt() => $_ensure(4);
}

class FootprintProgress extends $pb.GeneratedMessage {
  factory FootprintProgress({
    $core.Iterable<$core.String>? newCells,
    $fixnum.Int64? totalCellCount,
    Region? newRegion,
  }) {
    final result = FootprintProgress._();
    if (newCells != null) result.newCells.addAll(newCells);
    if (totalCellCount != null) result.totalCellCount = totalCellCount;
    if (newRegion != null) result.newRegion = newRegion;
    return result;
  }

  FootprintProgress._();

  factory FootprintProgress.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FootprintProgress()..mergeFromBuffer(data, registry);
  factory FootprintProgress.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FootprintProgress()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FootprintProgress',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.geo.v1'),
      createEmptyInstance: FootprintProgress.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'newCells')
    ..aInt64(2, _omitFieldNames ? '' : 'totalCellCount')
    ..aOM<Region>(3, _omitFieldNames ? '' : 'newRegion',
        subBuilder: Region.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FootprintProgress clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FootprintProgress copyWith(void Function(FootprintProgress) updates) =>
      super.copyWith((message) => updates(message as FootprintProgress))
          as FootprintProgress;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FootprintProgress() / FootprintProgress.new instead')
  static FootprintProgress create() => FootprintProgress._();
  static $pb.GeneratedMessage $_createMessage() => FootprintProgress._();
  @$core.override
  FootprintProgress createEmptyInstance() => FootprintProgress._();
  @$core.pragma('dart2js:noInline')
  static FootprintProgress getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FootprintProgress>(
          FootprintProgress.$_createMessage);
  static FootprintProgress? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get newCells => $_getList(0);

  @$pb.TagNumber(2)
  $fixnum.Int64 get totalCellCount => $_getI64(1);
  @$pb.TagNumber(2)
  set totalCellCount($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTotalCellCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearTotalCellCount() => $_clearField(2);

  /// Set when a region was entered for the first time.
  @$pb.TagNumber(3)
  Region get newRegion => $_getN(2);
  @$pb.TagNumber(3)
  set newRegion(Region value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasNewRegion() => $_has(2);
  @$pb.TagNumber(3)
  void clearNewRegion() => $_clearField(3);
  @$pb.TagNumber(3)
  Region ensureNewRegion() => $_ensure(2);
}

/// Every RPC of this package that changes the caller's live state (uploads,
/// StopSharing, SetGhostMode, CheckIn, DeleteHistory, SetImportShared,
/// UndoImport) can answer LOCATION_BUSY (unavailable) when another such
/// request of the same account is still being processed: retry.
class LocationServiceApi {
  final $pb.RpcClient _client;

  LocationServiceApi(this._client);

  /// Uploads one or more samples. Foreground clients normally stream samples
  /// over the realtime gateway instead; this RPC is the path for background
  /// uploads and the fallback when no realtime transport is available.
  /// Unusable samples (bad coordinates or accuracy, timestamps in the future
  /// or older than the server accepts), duplicates and samples older than the
  /// newest one already processed are skipped, not rejected: see
  /// `accepted_count`.
  /// Fixes less than a second after the previous one (device time) are
  /// skipped as well, and so are fixes from before the latest StopSharing:
  /// recorded at or before its `stopped_at`, or, from the device that
  /// stopped, numbered at or below its `sequence`. An upload already on its
  /// way when the device stopped never turns sharing back on, also when the
  /// device's clock went back in between.
  /// Errors: TOO_MANY_SAMPLES, RATE_LIMITED, LOCATION_BUSY.
  $async.Future<ReportLocationsResponse> reportLocations(
          $pb.ClientContext? ctx, ReportLocationsRequest request) =>
      _client.invoke<ReportLocationsResponse>(ctx, 'LocationService',
          'ReportLocations', request, ReportLocationsResponse());

  /// Tells the server the device stopped sharing (permission revoked, signed
  /// out, sharing paused) so friends see a stale pin right away. Sharing
  /// resumes with the first sample recorded after the stop: the device
  /// starting to report again is the start. The stop is this device's: when
  /// the newest sample the server already processed came from another device
  /// of the account (another session) and was recorded after the stop, that
  /// device goes on sharing and nothing is paused.
  $async.Future<StopSharingResponse> stopSharing(
          $pb.ClientContext? ctx, StopSharingRequest request) =>
      _client.invoke<StopSharingResponse>(ctx, 'LocationService', 'StopSharing',
          request, StopSharingResponse());

  /// Snapshot of every friend the caller is allowed to see. Updates are
  /// pushed only to an app in the foreground (and for a short while after
  /// this call): back in the foreground, call it again.
  $async.Future<ListFriendLocationsResponse> listFriendLocations(
          $pb.ClientContext? ctx, ListFriendLocationsRequest request) =>
      _client.invoke<ListFriendLocationsResponse>(ctx, 'LocationService',
          'ListFriendLocations', request, ListFriendLocationsResponse());

  /// Server-streaming fallback for clients without WebTransport/WebSocket.
  $async.Future<WatchFriendLocationsResponse> watchFriendLocations(
          $pb.ClientContext? ctx, WatchFriendLocationsRequest request) =>
      _client.invoke<WatchFriendLocationsResponse>(ctx, 'LocationService',
          'WatchFriendLocations', request, WatchFriendLocationsResponse());

  /// The caller's own latest state as the server sees it.
  $async.Future<GetMyLocationResponse> getMyLocation(
          $pb.ClientContext? ctx, GetMyLocationRequest request) =>
      _client.invoke<GetMyLocationResponse>(ctx, 'LocationService',
          'GetMyLocation', request, GetMyLocationResponse());

  /// Ghost mode: how precisely each friend sees the caller.
  $async.Future<GetGhostSettingsResponse> getGhostSettings(
          $pb.ClientContext? ctx, GetGhostSettingsRequest request) =>
      _client.invoke<GetGhostSettingsResponse>(ctx, 'LocationService',
          'GetGhostSettings', request, GetGhostSettingsResponse());

  /// Errors: INVALID_GHOST_MODE, INVALID_DURATION (negative or more than 30
  /// days), TOO_MANY_USERS (more than 200 overrides per call), NOT_FRIENDS (an
  /// override for someone who is not a friend), INVALID_ID.
  $async.Future<SetGhostModeResponse> setGhostMode(
          $pb.ClientContext? ctx, SetGhostModeRequest request) =>
      _client.invoke<SetGhostModeResponse>(ctx, 'LocationService',
          'SetGhostMode', request, SetGhostModeResponse());

  /// Groups of friends currently in the same spot ("N人が集合中!"), as the
  /// caller sees them: the members the caller is a friend of and sees
  /// precisely, the middle of those members, and the time two of them were
  /// first both there. Two friends are together only while each sees the
  /// other precisely.
  $async.Future<ListGatheringsResponse> listGatherings(
          $pb.ClientContext? ctx, ListGatheringsRequest request) =>
      _client.invoke<ListGatheringsResponse>(ctx, 'LocationService',
          'ListGatherings', request, ListGatheringsResponse());

  /// Live shares: a time-limited public link showing the caller's live
  /// location to anyone, no account needed.
  /// Errors: INVALID_DURATION, LABEL_TOO_LONG, TOO_MANY_SHARES, RATE_LIMITED.
  $async.Future<CreateLiveShareResponse> createLiveShare(
          $pb.ClientContext? ctx, CreateLiveShareRequest request) =>
      _client.invoke<CreateLiveShareResponse>(ctx, 'LocationService',
          'CreateLiveShare', request, CreateLiveShareResponse());

  /// The caller's live shares.
  $async.Future<ListLiveSharesResponse> listLiveShares(
          $pb.ClientContext? ctx, ListLiveSharesRequest request) =>
      _client.invoke<ListLiveSharesResponse>(ctx, 'LocationService',
          'ListLiveShares', request, ListLiveSharesResponse());

  /// Errors: SHARE_NOT_FOUND.
  $async.Future<RevokeLiveShareResponse> revokeLiveShare(
          $pb.ClientContext? ctx, RevokeLiveShareRequest request) =>
      _client.invoke<RevokeLiveShareResponse>(ctx, 'LocationService',
          'RevokeLiveShare', request, RevokeLiveShareResponse());

  /// Public (unauthenticated).
  /// Errors: SHARE_NOT_FOUND (unknown, expired or revoked token), RATE_LIMITED.
  $async.Future<GetLiveShareResponse> getLiveShare(
          $pb.ClientContext? ctx, GetLiveShareRequest request) =>
      _client.invoke<GetLiveShareResponse>(ctx, 'LocationService',
          'GetLiveShare', request, GetLiveShareResponse());

  /// Public (unauthenticated) stream of positions for a live share. The same
  /// events are published on the realtime topic `share:<token>`.
  /// Errors: SHARE_NOT_FOUND, RATE_LIMITED.
  $async.Future<WatchLiveShareResponse> watchLiveShare(
          $pb.ClientContext? ctx, WatchLiveShareRequest request) =>
      _client.invoke<WatchLiveShareResponse>(ctx, 'LocationService',
          'WatchLiveShare', request, WatchLiveShareResponse());
}

/// Named places (home, work, school, favourites), place search and check-ins.
class PlaceServiceApi {
  final $pb.RpcClient _client;

  PlaceServiceApi(this._client);

  /// The caller's own places.
  $async.Future<ListMyPlacesResponse> listMyPlaces(
          $pb.ClientContext? ctx, ListMyPlacesRequest request) =>
      _client.invoke<ListMyPlacesResponse>(
          ctx, 'PlaceService', 'ListMyPlaces', request, ListMyPlacesResponse());

  /// Errors: INVALID_NAME, INVALID_EMOJI, INVALID_LOCATION, INVALID_RADIUS
  /// (25-1000 m; 0 = default), INVALID_LABEL, INVALID_VISIBILITY (public,
  /// friends or private), INVALID_CATEGORY, LABEL_TAKEN (one home, one work and
  /// one school per account), TOO_MANY_PLACES, RATE_LIMITED, and for the photo
  /// the upload errors of tokuly.media.v1 (ASSET_NOT_FOUND,
  /// ASSET_WRONG_PURPOSE, ASSET_NOT_READY, ASSET_FAILED, ASSET_NOT_IMAGE),
  /// SUGGESTION_NOT_FOUND (for `suggestion_id`).
  $async.Future<CreatePlaceResponse> createPlace(
          $pb.ClientContext? ctx, CreatePlaceRequest request) =>
      _client.invoke<CreatePlaceResponse>(
          ctx, 'PlaceService', 'CreatePlace', request, CreatePlaceResponse());

  /// Errors: PLACE_NOT_FOUND plus those of CreatePlace.
  $async.Future<UpdatePlaceResponse> updatePlace(
          $pb.ClientContext? ctx, UpdatePlaceRequest request) =>
      _client.invoke<UpdatePlaceResponse>(
          ctx, 'PlaceService', 'UpdatePlace', request, UpdatePlaceResponse());

  /// Errors: PLACE_NOT_FOUND.
  $async.Future<DeletePlaceResponse> deletePlace(
          $pb.ClientContext? ctx, DeletePlaceRequest request) =>
      _client.invoke<DeletePlaceResponse>(
          ctx, 'PlaceService', 'DeletePlace', request, DeletePlaceResponse());

  /// Place card: details, the caller's visit stats, regulars and friends who
  /// have been. Made of the caller's own visits and those visits of friends
  /// during which the friend let the caller see their precise location; the
  /// owner of a place learns nothing about anyone else's visits.
  /// Errors: PLACE_NOT_FOUND (also for places the caller may not see).
  $async.Future<GetPlaceResponse> getPlace(
          $pb.ClientContext? ctx, GetPlaceRequest request) =>
      _client.invoke<GetPlaceResponse>(
          ctx, 'PlaceService', 'GetPlace', request, GetPlaceResponse());

  /// Searches the caller's places, friends'/public places and the geocoder.
  /// An empty query with `near` lists places around that point.
  /// Errors: QUERY_TOO_LONG, INVALID_LOCATION, RATE_LIMITED.
  $async.Future<SearchPlacesResponse> searchPlaces(
          $pb.ClientContext? ctx, SearchPlacesRequest request) =>
      _client.invoke<SearchPlacesResponse>(
          ctx, 'PlaceService', 'SearchPlaces', request, SearchPlacesResponse());

  /// Frequent stays that are not a place yet ("よく行く場所を登録しますか?"),
  /// and the visits and waypoints of the caller's imports (ImportService).
  $async.Future<ListPlaceSuggestionsResponse> listPlaceSuggestions(
          $pb.ClientContext? ctx, ListPlaceSuggestionsRequest request) =>
      _client.invoke<ListPlaceSuggestionsResponse>(ctx, 'PlaceService',
          'ListPlaceSuggestions', request, ListPlaceSuggestionsResponse());

  /// Drops a suggestion of an import: it is not offered again, not even by a
  /// later import of the same file.
  /// Errors: SUGGESTION_NOT_FOUND.
  $async.Future<DismissPlaceSuggestionResponse> dismissPlaceSuggestion(
          $pb.ClientContext? ctx, DismissPlaceSuggestionRequest request) =>
      _client.invoke<DismissPlaceSuggestionResponse>(ctx, 'PlaceService',
          'DismissPlaceSuggestion', request, DismissPlaceSuggestionResponse());

  /// Bookmarks a place the caller may see.
  /// Errors: PLACE_NOT_FOUND, TOO_MANY_SAVED.
  $async.Future<SavePlaceResponse> savePlace(
          $pb.ClientContext? ctx, SavePlaceRequest request) =>
      _client.invoke<SavePlaceResponse>(
          ctx, 'PlaceService', 'SavePlace', request, SavePlaceResponse());
  $async.Future<UnsavePlaceResponse> unsavePlace(
          $pb.ClientContext? ctx, UnsavePlaceRequest request) =>
      _client.invoke<UnsavePlaceResponse>(
          ctx, 'PlaceService', 'UnsavePlace', request, UnsavePlaceResponse());

  /// The places the caller bookmarked.
  $async.Future<ListSavedPlacesResponse> listSavedPlaces(
          $pb.ClientContext? ctx, ListSavedPlacesRequest request) =>
      _client.invoke<ListSavedPlacesResponse>(ctx, 'PlaceService',
          'ListSavedPlaces', request, ListSavedPlacesResponse());

  /// The address of a point.
  /// Errors: INVALID_LOCATION, RATE_LIMITED.
  $async.Future<ReverseGeocodeResponse> reverseGeocode(
          $pb.ClientContext? ctx, ReverseGeocodeRequest request) =>
      _client.invoke<ReverseGeocodeResponse>(ctx, 'PlaceService',
          'ReverseGeocode', request, ReverseGeocodeResponse());

  /// Manual "I'm here" with optional friend tags; notifies the friends who
  /// see the caller's precise location (tagged or not), and becomes a story
  /// in friends' feeds only if that is every friend.
  /// Errors: MISSING_TARGET, PLACE_NOT_FOUND, INVALID_LOCATION,
  /// MESSAGE_TOO_LONG, TOO_MANY_USERS, NOT_FRIENDS (a tagged user is not a
  /// friend), RATE_LIMITED.
  $async.Future<CheckInResponse> checkIn(
          $pb.ClientContext? ctx, CheckInRequest request) =>
      _client.invoke<CheckInResponse>(
          ctx, 'PlaceService', 'CheckIn', request, CheckInResponse());
}

/// The caller's own location log: visits, daily timelines, nights and stats.
class HistoryServiceApi {
  final $pb.RpcClient _client;

  HistoryServiceApi(this._client);

  /// Newest first.
  /// Errors: INVALID_RANGE, INVALID_ID, INVALID_CURSOR.
  $async.Future<ListVisitsResponse> listVisits(
          $pb.ClientContext? ctx, ListVisitsRequest request) =>
      _client.invoke<ListVisitsResponse>(
          ctx, 'HistoryService', 'ListVisits', request, ListVisitsResponse());

  /// Calendar view: which days of a month have activity.
  /// Errors: INVALID_DATE, INVALID_TIME_ZONE.
  $async.Future<ListActiveDaysResponse> listActiveDays(
          $pb.ClientContext? ctx, ListActiveDaysRequest request) =>
      _client.invoke<ListActiveDaysResponse>(ctx, 'HistoryService',
          'ListActiveDays', request, ListActiveDaysResponse());

  /// One day: the path travelled, visits, distance and people met.
  /// Errors: INVALID_DATE, INVALID_TIME_ZONE.
  $async.Future<GetDayResponse> getDay(
          $pb.ClientContext? ctx, GetDayRequest request) =>
      _client.invoke<GetDayResponse>(
          ctx, 'HistoryService', 'GetDay', request, GetDayResponse());

  /// Raw-ish points for an animated route replay.
  /// Errors: INVALID_RANGE (both ends are required; at most 31 days),
  /// HISTORY_UNAVAILABLE (the raw history store cannot be reached).
  $async.Future<GetRouteResponse> getRoute(
          $pb.ClientContext? ctx, GetRouteRequest request) =>
      _client.invoke<GetRouteResponse>(
          ctx, 'HistoryService', 'GetRoute', request, GetRouteResponse());

  /// Diary entry for a day (text and photos). Empty text and no photos
  /// removes the entry.
  /// Errors: INVALID_DATE, TEXT_TOO_LONG, TOO_MANY_PHOTOS, and for the photos
  /// the upload errors of tokuly.media.v1 (ASSET_NOT_FOUND,
  /// ASSET_WRONG_PURPOSE, ASSET_NOT_READY, ASSET_FAILED, ASSET_NOT_IMAGE).
  $async.Future<SetDayMemoResponse> setDayMemo(
          $pb.ClientContext? ctx, SetDayMemoRequest request) =>
      _client.invoke<SetDayMemoResponse>(
          ctx, 'HistoryService', 'SetDayMemo', request, SetDayMemoResponse());

  /// Nights: where the caller slept and which friends were there.
  $async.Future<ListNightsResponse> listNights(
          $pb.ClientContext? ctx, ListNightsRequest request) =>
      _client.invoke<ListNightsResponse>(
          ctx, 'HistoryService', 'ListNights', request, ListNightsResponse());

  /// Errors: INVALID_RANGE.
  $async.Future<GetStatsResponse> getStats(
          $pb.ClientContext? ctx, GetStatsRequest request) =>
      _client.invoke<GetStatsResponse>(
          ctx, 'HistoryService', 'GetStats', request, GetStatsResponse());

  /// Permanently deletes raw history, visits and footprints in a time range.
  /// An unset end is open: no `from` and no `to` deletes everything. Distance
  /// totals are kept per hour, so the hours the range touches lose theirs.
  /// Errors: INVALID_RANGE, RATE_LIMITED, HISTORY_UNAVAILABLE (the raw
  /// history store cannot be reached; nothing was deleted).
  $async.Future<DeleteHistoryResponse> deleteHistory(
          $pb.ClientContext? ctx, DeleteHistoryRequest request) =>
      _client.invoke<DeleteHistoryResponse>(ctx, 'HistoryService',
          'DeleteHistory', request, DeleteHistoryResponse());
}

/// The scratch map: every hexagon (H3 cell) a user has ever been in.
class FootprintServiceApi {
  final $pb.RpcClient _client;

  FootprintServiceApi(this._client);

  /// Uncovered cells inside a viewport, for drawing fog of war.
  /// A caller who does not see the owner precisely gets the map as it was
  /// when that ended.
  /// Errors: INVALID_BOUNDS, USER_NOT_FOUND, FOOTPRINTS_PRIVATE (the owner
  /// does not show their scratch map to the caller).
  $async.Future<GetCellsResponse> getCells(
          $pb.ClientContext? ctx, GetCellsRequest request) =>
      _client.invoke<GetCellsResponse>(
          ctx, 'FootprintService', 'GetCells', request, GetCellsResponse());

  /// Percent explored per region (country / prefecture). City-level regions
  /// are not bundled with the server, so REGION_KIND_CITY yields nothing.
  /// Someone else's numbers follow the same rules as their cells.
  /// Errors: USER_NOT_FOUND, INVALID_LOCATION, FOOTPRINTS_PRIVATE.
  $async.Future<GetFootprintStatsResponse> getStats(
          $pb.ClientContext? ctx, GetFootprintStatsRequest request) =>
      _client.invoke<GetFootprintStatsResponse>(ctx, 'FootprintService',
          'GetStats', request, GetFootprintStatsResponse());

  /// Ranks the caller's friends, or everyone who shows their scratch map
  /// publicly, by explored share of a region. Friends the caller does not see
  /// precisely rank with the totals they had when that ended; in the global
  /// ranking people whose default ghost mode is not precise are left out.
  /// Errors: REGION_NOT_FOUND.
  $async.Future<GetLeaderboardResponse> getLeaderboard(
          $pb.ClientContext? ctx, GetLeaderboardRequest request) =>
      _client.invoke<GetLeaderboardResponse>(ctx, 'FootprintService',
          'GetLeaderboard', request, GetLeaderboardResponse());

  /// What was newly uncovered since the caller last looked.
  $async.Future<GetRecapResponse> getRecap(
          $pb.ClientContext? ctx, GetRecapRequest request) =>
      _client.invoke<GetRecapResponse>(
          ctx, 'FootprintService', 'GetRecap', request, GetRecapResponse());
}

/// Location history from before Tokuly: a Google Takeout archive
/// (`Records.json`, Semantic Location History), a Google Maps Timeline
/// export (`Timeline.json` from Android, `location-history.json` from iOS) or
/// a GPX file. Its track points become footprints, by the same rules as live
/// samples; its visits and named waypoints become place suggestions the
/// caller confirms. An import is the caller's alone: nothing is announced to
/// friends, it earns no XP, its cells are shown to the caller only unless
/// the import is shared, and the uploaded file is deleted once it has been
/// read.
class ImportServiceApi {
  final $pb.RpcClient _client;

  ImportServiceApi(this._client);

  /// Reads an upload of the caller (`ASSET_PURPOSE_LOCATION_IMPORT`) in the
  /// background; follow it with GetImport. The same file again answers with
  /// the import that already read it.
  /// Errors: ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE, ASSET_NOT_READY,
  /// ASSET_FAILED, IMPORT_RUNNING (another import of the caller's is still
  /// being read), RATE_LIMITED (at most 5 a day).
  $async.Future<StartImportResponse> startImport(
          $pb.ClientContext? ctx, StartImportRequest request) =>
      _client.invoke<StartImportResponse>(
          ctx, 'ImportService', 'StartImport', request, StartImportResponse());

  /// Errors: IMPORT_NOT_FOUND.
  $async.Future<GetImportResponse> getImport(
          $pb.ClientContext? ctx, GetImportRequest request) =>
      _client.invoke<GetImportResponse>(
          ctx, 'ImportService', 'GetImport', request, GetImportResponse());

  /// The caller's imports, newest first.
  $async.Future<ListImportsResponse> listImports(
          $pb.ClientContext? ctx, ListImportsRequest request) =>
      _client.invoke<ListImportsResponse>(
          ctx, 'ImportService', 'ListImports', request, ListImportsResponse());

  /// Shows an import's cells to whoever the footprints audience lets see the
  /// caller's scratch map (`shared`), or to the caller only.
  /// Errors: IMPORT_NOT_FOUND.
  $async.Future<SetImportSharedResponse> setImportShared(
          $pb.ClientContext? ctx, SetImportSharedRequest request) =>
      _client.invoke<SetImportSharedResponse>(ctx, 'ImportService',
          'SetImportShared', request, SetImportSharedResponse());

  /// Stops an import that is queued or being read, and removes what it added
  /// so far.
  /// Errors: IMPORT_NOT_FOUND, IMPORT_FINISHED (it has ended: undo it instead).
  $async.Future<CancelImportResponse> cancelImport(
          $pb.ClientContext? ctx, CancelImportRequest request) =>
      _client.invoke<CancelImportResponse>(ctx, 'ImportService', 'CancelImport',
          request, CancelImportResponse());

  /// Removes the cells an import added, shared or not, and its suggestions
  /// that were not confirmed. Cells reached live since then stay, and so do
  /// places made from its suggestions.
  /// Errors: IMPORT_NOT_FOUND, IMPORT_RUNNING (cancel it instead).
  $async.Future<UndoImportResponse> undoImport(
          $pb.ClientContext? ctx, UndoImportRequest request) =>
      _client.invoke<UndoImportResponse>(
          ctx, 'ImportService', 'UndoImport', request, UndoImportResponse());
}

/// "On my way": live ETA sharing and directions.
class TripServiceApi {
  final $pb.RpcClient _client;

  TripServiceApi(this._client);

  /// Starts a trip from the caller's current position; an earlier active trip
  /// is cancelled. An unspecified mode means walking.
  /// Errors: MISSING_DESTINATION, INVALID_LOCATION, PLACE_NOT_FOUND,
  /// INVALID_NAME, NOT_FRIENDS (the destination friend or someone the trip is
  /// shared with),
  /// DESTINATION_UNAVAILABLE (the caller has no pin of the friend),
  /// LOCATION_UNKNOWN (the server has no position for the caller),
  /// TOO_MANY_USERS, RATE_LIMITED.
  $async.Future<StartTripResponse> startTrip(
          $pb.ClientContext? ctx, StartTripRequest request) =>
      _client.invoke<StartTripResponse>(
          ctx, 'TripService', 'StartTrip', request, StartTripResponse());

  /// Cancels the caller's trip; a trip that already ended is returned as is.
  /// Errors: TRIP_NOT_FOUND.
  $async.Future<EndTripResponse> endTrip(
          $pb.ClientContext? ctx, EndTripRequest request) =>
      _client.invoke<EndTripResponse>(
          ctx, 'TripService', 'EndTrip', request, EndTripResponse());

  /// Errors: TRIP_NOT_FOUND (also for trips the caller may not see: not
  /// shared with them, or of a friend whose precise location they do not see;
  /// a trip towards a friend is for that friend and for people who see both).
  $async.Future<GetTripResponse> getTrip(
          $pb.ClientContext? ctx, GetTripRequest request) =>
      _client.invoke<GetTripResponse>(
          ctx, 'TripService', 'GetTrip', request, GetTripResponse());

  /// The caller's active trip plus friends' trips the caller may see (see GetTrip).
  $async.Future<ListActiveTripsResponse> listActiveTrips(
          $pb.ClientContext? ctx, ListActiveTripsRequest request) =>
      _client.invoke<ListActiveTripsResponse>(ctx, 'TripService',
          'ListActiveTrips', request, ListActiveTripsResponse());

  /// `origin` defaults to the caller's current position.
  /// Errors: MISSING_DESTINATION, INVALID_LOCATION, INVALID_NAME,
  /// PLACE_NOT_FOUND, NOT_FRIENDS, DESTINATION_UNAVAILABLE, LOCATION_UNKNOWN,
  /// RATE_LIMITED.
  $async.Future<GetDirectionsResponse> getDirections(
          $pb.ClientContext? ctx, GetDirectionsRequest request) =>
      _client.invoke<GetDirectionsResponse>(ctx, 'TripService', 'GetDirections',
          request, GetDirectionsResponse());
}

/// Place alerts ("tell me when Aoi gets home") and SOS.
class SafetyServiceApi {
  final $pb.RpcClient _client;

  SafetyServiceApi(this._client);

  /// One-time alerts take effect immediately and the friend is told; recurring
  /// alerts need the friend's approval first. Alerts never fire while the
  /// friend hides their precise location from the caller (ghost mode), and
  /// alerts on the friend's home, work or school not while the friend does
  /// not share place labels.
  /// Errors: NOT_FRIENDS, MISSING_TARGET, PLACE_NOT_FOUND, INVALID_LOCATION,
  /// INVALID_RADIUS (25-1000 m; 0 = default), INVALID_TRIGGER, INVALID_NAME,
  /// SUBJECT_PLACE_UNAVAILABLE (the friend has no such labelled place, or
  /// does not share place labels), TOO_MANY_ALERTS, RATE_LIMITED.
  $async.Future<CreatePlaceAlertResponse> createPlaceAlert(
          $pb.ClientContext? ctx, CreatePlaceAlertRequest request) =>
      _client.invoke<CreatePlaceAlertResponse>(ctx, 'SafetyService',
          'CreatePlaceAlert', request, CreatePlaceAlertResponse());

  /// The subject approves or declines a recurring alert.
  /// Errors: ALERT_NOT_FOUND, ALERT_NOT_PENDING.
  $async.Future<RespondPlaceAlertResponse> respondPlaceAlert(
          $pb.ClientContext? ctx, RespondPlaceAlertRequest request) =>
      _client.invoke<RespondPlaceAlertResponse>(ctx, 'SafetyService',
          'RespondPlaceAlert', request, RespondPlaceAlertResponse());

  /// Alerts the caller created and alerts about the caller.
  $async.Future<ListPlaceAlertsResponse> listPlaceAlerts(
          $pb.ClientContext? ctx, ListPlaceAlertsRequest request) =>
      _client.invoke<ListPlaceAlertsResponse>(ctx, 'SafetyService',
          'ListPlaceAlerts', request, ListPlaceAlertsResponse());

  /// The owner removes their alert, or the subject removes one about them.
  /// Errors: ALERT_NOT_FOUND.
  $async.Future<DeletePlaceAlertResponse> deletePlaceAlert(
          $pb.ClientContext? ctx, DeletePlaceAlertRequest request) =>
      _client.invoke<DeletePlaceAlertResponse>(ctx, 'SafetyService',
          'DeletePlaceAlert', request, DeletePlaceAlertResponse());

  /// SOS: alerts chosen friends with the caller's precise live location,
  /// overriding ghost mode until resolved. Calling it again while an SOS is
  /// active returns that SOS.
  /// Errors: MESSAGE_TOO_LONG, TOO_MANY_USERS, NOT_FRIENDS, NO_RECIPIENTS (the
  /// caller has no friends to alert), RATE_LIMITED, SOS_BUSY (unavailable:
  /// another SOS of the caller was being created and resolved at the same
  /// moment; retry).
  $async.Future<TriggerSosResponse> triggerSos(
          $pb.ClientContext? ctx, TriggerSosRequest request) =>
      _client.invoke<TriggerSosResponse>(
          ctx, 'SafetyService', 'TriggerSos', request, TriggerSosResponse());

  /// Errors: SOS_NOT_FOUND.
  $async.Future<ResolveSosResponse> resolveSos(
          $pb.ClientContext? ctx, ResolveSosRequest request) =>
      _client.invoke<ResolveSosResponse>(
          ctx, 'SafetyService', 'ResolveSos', request, ResolveSosResponse());

  /// The caller's active SOS, or those of friends who alerted the caller.
  $async.Future<GetActiveSosResponse> getActiveSos(
          $pb.ClientContext? ctx, GetActiveSosRequest request) =>
      _client.invoke<GetActiveSosResponse>(ctx, 'SafetyService', 'GetActiveSos',
          request, GetActiveSosResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
