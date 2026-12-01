// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/geo/v1/geo.proto), generator cpp-generate/1
#pragma once

#include <cstdint>
#include <map>
#include <memory>
#include <optional>
#include <string>
#include <variant>
#include <vector>

#include "tokuly/error.hpp"
#include "tokuly/json.hpp"
#include "tokuly/types.hpp"
#include "tokuly/generated/types_common.hpp"
#include "tokuly/generated/types_identity.hpp"

namespace tokuly {
namespace geo {
namespace v1 {
struct ActivityDistance;
struct CancelImportRequest;
struct CancelImportResponse;
struct CheckInRequest;
struct CheckInResponse;
struct CreateLiveShareRequest;
struct CreateLiveShareResponse;
struct CreatePlaceAlertRequest;
struct CreatePlaceAlertResponse;
struct CreatePlaceRequest;
struct CreatePlaceResponse;
struct DayMemo;
struct DaySummary;
struct DeleteHistoryRequest;
struct DeleteHistoryResponse;
struct DeletePlaceAlertRequest;
struct DeletePlaceAlertResponse;
struct DeletePlaceRequest;
struct DeletePlaceResponse;
struct Destination;
struct DirectionStep;
struct DismissPlaceSuggestionRequest;
struct DismissPlaceSuggestionResponse;
struct EndTripRequest;
struct EndTripResponse;
struct FootprintProgress;
struct FriendLocation;
struct Gathering;
struct GatheringMember;
struct GeoEvent;
struct GeocodeResult;
struct GetActiveSosRequest;
struct GetActiveSosResponse;
struct GetCellsRequest;
struct GetCellsResponse;
struct GetDayRequest;
struct GetDayResponse;
struct GetDirectionsRequest;
struct GetDirectionsResponse;
struct GetFootprintStatsRequest;
struct GetFootprintStatsResponse;
struct GetGhostSettingsRequest;
struct GetGhostSettingsResponse;
struct GetImportRequest;
struct GetImportResponse;
struct GetLeaderboardRequest;
struct GetLeaderboardResponse;
struct GetLiveShareRequest;
struct GetLiveShareResponse;
struct GetMyLocationRequest;
struct GetMyLocationResponse;
struct GetPlaceRequest;
struct GetPlaceResponse;
struct GetRecapRequest;
struct GetRecapResponse;
struct GetRouteRequest;
struct GetRouteResponse;
struct GetStatsRequest;
struct GetStatsResponse;
struct GetTripRequest;
struct GetTripResponse;
struct GhostSetting;
struct Import;
struct LeaderboardEntry;
struct ListActiveDaysRequest;
struct ListActiveDaysResponse;
struct ListActiveTripsRequest;
struct ListActiveTripsResponse;
struct ListFriendLocationsRequest;
struct ListFriendLocationsResponse;
struct ListGatheringsRequest;
struct ListGatheringsResponse;
struct ListImportsRequest;
struct ListImportsResponse;
struct ListLiveSharesRequest;
struct ListLiveSharesResponse;
struct ListMyPlacesRequest;
struct ListMyPlacesResponse;
struct ListNightsRequest;
struct ListNightsResponse;
struct ListPlaceAlertsRequest;
struct ListPlaceAlertsResponse;
struct ListPlaceSuggestionsRequest;
struct ListPlaceSuggestionsResponse;
struct ListSavedPlacesRequest;
struct ListSavedPlacesResponse;
struct ListVisitsRequest;
struct ListVisitsResponse;
struct LiveShare;
struct LocationSample;
struct Night;
struct Place;
struct PlaceAlert;
struct PlaceAlertFired;
struct PlaceRegular;
struct PlaceSearchResult;
struct PlaceSuggestion;
struct Region;
struct RegionStat;
struct ReportLocationsRequest;
struct ReportLocationsResponse;
struct ResolveSosRequest;
struct ResolveSosResponse;
struct RespondPlaceAlertRequest;
struct RespondPlaceAlertResponse;
struct ReverseGeocodeRequest;
struct ReverseGeocodeResponse;
struct RevokeLiveShareRequest;
struct RevokeLiveShareResponse;
struct RoutePoint;
struct SavePlaceRequest;
struct SavePlaceResponse;
struct SearchPlacesRequest;
struct SearchPlacesResponse;
struct SetDayMemoRequest;
struct SetDayMemoResponse;
struct SetGhostModeRequest;
struct SetGhostModeResponse;
struct SetImportSharedRequest;
struct SetImportSharedResponse;
struct Sos;
struct StartImportRequest;
struct StartImportResponse;
struct StartTripRequest;
struct StartTripResponse;
struct StopSharingRequest;
struct StopSharingResponse;
struct TriggerSosRequest;
struct TriggerSosResponse;
struct Trip;
struct UndoImportRequest;
struct UndoImportResponse;
struct UnsavePlaceRequest;
struct UnsavePlaceResponse;
struct UpdatePlaceRequest;
struct UpdatePlaceResponse;
struct Visit;
struct VisitEvent;
struct WatchFriendLocationsRequest;
struct WatchFriendLocationsResponse;
struct WatchLiveShareRequest;
struct WatchLiveShareResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class Activity : int32_t {
  ACTIVITY_UNSPECIFIED = 0,
  ACTIVITY_STILL = 1,
  ACTIVITY_WALKING = 2,
  ACTIVITY_RUNNING = 3,
  ACTIVITY_CYCLING = 4,
  ACTIVITY_DRIVING = 5,
  ACTIVITY_TRAIN = 6,
  ACTIVITY_FLYING = 7,
  ACTIVITY_BOAT = 8,
};

enum class AlertStatus : int32_t {
  ALERT_STATUS_UNSPECIFIED = 0,
  ALERT_STATUS_PENDING_APPROVAL = 1,
  ALERT_STATUS_ACTIVE = 2,
  ALERT_STATUS_DECLINED = 3,
  ALERT_STATUS_FIRED = 4,
  ALERT_STATUS_EXPIRED = 5,
};

enum class AlertTrigger : int32_t {
  ALERT_TRIGGER_UNSPECIFIED = 0,
  ALERT_TRIGGER_ARRIVE = 1,
  ALERT_TRIGGER_LEAVE = 2,
};

enum class GhostMode : int32_t {
  GHOST_MODE_UNSPECIFIED = 0,
  GHOST_MODE_PRECISE = 1,
  GHOST_MODE_BLURRED = 2,
  GHOST_MODE_FROZEN = 3,
};

enum class ImportFormat : int32_t {
  IMPORT_FORMAT_UNSPECIFIED = 0,
  IMPORT_FORMAT_TAKEOUT_RECORDS = 1,
  IMPORT_FORMAT_TAKEOUT_SEMANTIC = 2,
  IMPORT_FORMAT_TIMELINE_ANDROID = 3,
  IMPORT_FORMAT_TIMELINE_IOS = 4,
  IMPORT_FORMAT_GPX = 5,
};

enum class ImportStatus : int32_t {
  IMPORT_STATUS_UNSPECIFIED = 0,
  IMPORT_STATUS_QUEUED = 1,
  IMPORT_STATUS_READING = 2,
  IMPORT_STATUS_COMPLETED = 3,
  IMPORT_STATUS_FAILED = 4,
  IMPORT_STATUS_CANCELLED = 5,
  IMPORT_STATUS_UNDONE = 6,
};

enum class LeaderboardScope : int32_t {
  LEADERBOARD_SCOPE_UNSPECIFIED = 0,
  LEADERBOARD_SCOPE_FRIENDS = 1,
  LEADERBOARD_SCOPE_GLOBAL = 2,
};

enum class PlaceLabel : int32_t {
  PLACE_LABEL_UNSPECIFIED = 0,
  PLACE_LABEL_HOME = 1,
  PLACE_LABEL_WORK = 2,
  PLACE_LABEL_SCHOOL = 3,
  PLACE_LABEL_CUSTOM = 4,
};

enum class PlaceSuggestionSource : int32_t {
  PLACE_SUGGESTION_SOURCE_UNSPECIFIED = 0,
  PLACE_SUGGESTION_SOURCE_STAYS = 1,
  PLACE_SUGGESTION_SOURCE_IMPORT = 2,
};

enum class RegionKind : int32_t {
  REGION_KIND_UNSPECIFIED = 0,
  REGION_KIND_WORLD = 1,
  REGION_KIND_COUNTRY = 2,
  REGION_KIND_ADMIN1 = 3,
  REGION_KIND_CITY = 4,
};

enum class TravelMode : int32_t {
  TRAVEL_MODE_UNSPECIFIED = 0,
  TRAVEL_MODE_WALK = 1,
  TRAVEL_MODE_BICYCLE = 2,
  TRAVEL_MODE_DRIVE = 3,
  TRAVEL_MODE_TRANSIT = 4,
};

enum class TripStatus : int32_t {
  TRIP_STATUS_UNSPECIFIED = 0,
  TRIP_STATUS_ACTIVE = 1,
  TRIP_STATUS_ARRIVED = 2,
  TRIP_STATUS_CANCELLED = 3,
};

struct ActivityDistance {
  ::tokuly::geo::v1::Activity activity{};
  double distance_meters{};
  int64_t duration_seconds{};
};

struct CancelImportRequest {
  std::string import_id{};
};

struct CancelImportResponse {
  std::unique_ptr<::tokuly::geo::v1::Import> import;
};

struct CheckInRequest {
  std::string message{};
  std::vector<std::string> with_user_ids;
  struct Oneof_where_place_id { std::string value; };
  struct Oneof_where_position { std::unique_ptr<::tokuly::common::v1::LatLng> value; };
  enum class WhereCase { kNone = 0, kPlaceId, kPosition };
  std::variant<std::monostate, Oneof_where_place_id, Oneof_where_position> where;
  WhereCase where_case() const {
    if (std::holds_alternative<Oneof_where_place_id>(where)) return WhereCase::kPlaceId;
    if (std::holds_alternative<Oneof_where_position>(where)) return WhereCase::kPosition;
    return WhereCase::kNone;
  }
};

struct CheckInResponse {
  std::unique_ptr<::tokuly::geo::v1::Visit> visit;
};

struct CreateLiveShareRequest {
  int32_t duration_seconds{};
  std::string label{};
};

struct CreateLiveShareResponse {
  std::unique_ptr<::tokuly::geo::v1::LiveShare> share;
};

struct CreatePlaceAlertRequest {
  std::string subject_user_id{};
  double radius_meters{};
  std::string place_name{};
  ::tokuly::geo::v1::AlertTrigger trigger{};
  bool recurring{};
  struct Oneof_where_place_id { std::string value; };
  struct Oneof_where_center { std::unique_ptr<::tokuly::common::v1::LatLng> value; };
  struct Oneof_where_subject_place_label { ::tokuly::geo::v1::PlaceLabel value; };
  enum class WhereCase { kNone = 0, kPlaceId, kCenter, kSubjectPlaceLabel };
  std::variant<std::monostate, Oneof_where_place_id, Oneof_where_center, Oneof_where_subject_place_label> where;
  WhereCase where_case() const {
    if (std::holds_alternative<Oneof_where_place_id>(where)) return WhereCase::kPlaceId;
    if (std::holds_alternative<Oneof_where_center>(where)) return WhereCase::kCenter;
    if (std::holds_alternative<Oneof_where_subject_place_label>(where)) return WhereCase::kSubjectPlaceLabel;
    return WhereCase::kNone;
  }
};

struct CreatePlaceAlertResponse {
  std::unique_ptr<::tokuly::geo::v1::PlaceAlert> alert;
};

struct CreatePlaceRequest {
  std::string name{};
  std::string emoji{};
  ::tokuly::geo::v1::PlaceLabel label{};
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
  double radius_meters{};
  ::tokuly::common::v1::Visibility visibility{};
  std::string category{};
  std::string photo_asset_id{};
  std::string suggestion_id{};
};

struct CreatePlaceResponse {
  std::unique_ptr<::tokuly::geo::v1::Place> place;
};

struct DayMemo {
  std::string text{};
  std::vector<std::unique_ptr<::tokuly::common::v1::Image>> photos;
  ::tokuly::Timestamp updated_at{};
};

struct DaySummary {
  std::string date{};
  double distance_meters{};
  int32_t visit_count{};
  int32_t new_cell_count{};
  bool has_memo{};
  std::unique_ptr<::tokuly::common::v1::Image> thumbnail;
  std::string top_locality{};
};

struct DeleteHistoryRequest {
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
  bool include_footprints{};
};

struct DeleteHistoryResponse {
};

struct DeletePlaceAlertRequest {
  std::string alert_id{};
};

struct DeletePlaceAlertResponse {
};

struct DeletePlaceRequest {
  std::string place_id{};
};

struct DeletePlaceResponse {
};

struct Destination {
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::LatLng> resolved;
  struct Oneof_target_user_id { std::string value; };
  struct Oneof_target_place_id { std::string value; };
  struct Oneof_target_position { std::unique_ptr<::tokuly::common::v1::LatLng> value; };
  enum class TargetCase { kNone = 0, kUserId, kPlaceId, kPosition };
  std::variant<std::monostate, Oneof_target_user_id, Oneof_target_place_id, Oneof_target_position> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_user_id>(target)) return TargetCase::kUserId;
    if (std::holds_alternative<Oneof_target_place_id>(target)) return TargetCase::kPlaceId;
    if (std::holds_alternative<Oneof_target_position>(target)) return TargetCase::kPosition;
    return TargetCase::kNone;
  }
};

struct DirectionStep {
  std::string instruction{};
  double distance_meters{};
  int32_t duration_seconds{};
};

struct DismissPlaceSuggestionRequest {
  std::string suggestion_id{};
};

struct DismissPlaceSuggestionResponse {
};

struct EndTripRequest {
  std::string trip_id{};
};

struct EndTripResponse {
  std::unique_ptr<::tokuly::geo::v1::Trip> trip;
};

struct FootprintProgress {
  std::vector<std::string> new_cells;
  int64_t total_cell_count{};
  std::unique_ptr<::tokuly::geo::v1::Region> new_region;
};

struct FriendLocation {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::LatLng> position;
  double accuracy_meters{};
  double speed_mps{};
  double heading_degrees{};
  ::tokuly::Timestamp recorded_at{};
  std::optional<int32_t> battery_percent;
  bool charging{};
  ::tokuly::geo::v1::Activity activity{};
  ::tokuly::geo::v1::GhostMode precision{};
  ::tokuly::Timestamp stationary_since{};
  ::tokuly::geo::v1::PlaceLabel place_label{};
  std::string place_name{};
  std::string place_emoji{};
  std::string locality{};
  std::string country_code{};
  bool online{};
  bool sleeping{};
  ::tokuly::Timestamp sleeping_since{};
  std::string time_zone{};
  std::optional<double> temperature_celsius;
  std::string weather_icon{};
  std::unique_ptr<::tokuly::identity::v1::Status> status;
  std::string trip_id{};
  bool sharing_paused{};
};

struct Gathering {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
  std::vector<std::unique_ptr<::tokuly::geo::v1::GatheringMember>> members;
  std::string place_name{};
  ::tokuly::Timestamp started_at{};
  bool at_private_place{};
};

struct GatheringMember {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp arrived_at{};
};

struct GeoEvent {
  int64_t removal_sequence{};
  struct Oneof_event_location { std::unique_ptr<::tokuly::geo::v1::FriendLocation> value; };
  struct Oneof_event_location_removed_user_id { std::string value; };
  struct Oneof_event_gathering_updated { std::unique_ptr<::tokuly::geo::v1::Gathering> value; };
  struct Oneof_event_gathering_ended_id { std::string value; };
  struct Oneof_event_trip_updated { std::unique_ptr<::tokuly::geo::v1::Trip> value; };
  struct Oneof_event_place_alert_updated { std::unique_ptr<::tokuly::geo::v1::PlaceAlert> value; };
  struct Oneof_event_place_alert_fired { std::unique_ptr<::tokuly::geo::v1::PlaceAlertFired> value; };
  struct Oneof_event_sos_updated { std::unique_ptr<::tokuly::geo::v1::Sos> value; };
  struct Oneof_event_visit { std::unique_ptr<::tokuly::geo::v1::VisitEvent> value; };
  struct Oneof_event_footprint_progress { std::unique_ptr<::tokuly::geo::v1::FootprintProgress> value; };
  enum class EventCase { kNone = 0, kLocation, kLocationRemovedUserId, kGatheringUpdated, kGatheringEndedId, kTripUpdated, kPlaceAlertUpdated, kPlaceAlertFired, kSosUpdated, kVisit, kFootprintProgress };
  std::variant<std::monostate, Oneof_event_location, Oneof_event_location_removed_user_id, Oneof_event_gathering_updated, Oneof_event_gathering_ended_id, Oneof_event_trip_updated, Oneof_event_place_alert_updated, Oneof_event_place_alert_fired, Oneof_event_sos_updated, Oneof_event_visit, Oneof_event_footprint_progress> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_location>(event)) return EventCase::kLocation;
    if (std::holds_alternative<Oneof_event_location_removed_user_id>(event)) return EventCase::kLocationRemovedUserId;
    if (std::holds_alternative<Oneof_event_gathering_updated>(event)) return EventCase::kGatheringUpdated;
    if (std::holds_alternative<Oneof_event_gathering_ended_id>(event)) return EventCase::kGatheringEndedId;
    if (std::holds_alternative<Oneof_event_trip_updated>(event)) return EventCase::kTripUpdated;
    if (std::holds_alternative<Oneof_event_place_alert_updated>(event)) return EventCase::kPlaceAlertUpdated;
    if (std::holds_alternative<Oneof_event_place_alert_fired>(event)) return EventCase::kPlaceAlertFired;
    if (std::holds_alternative<Oneof_event_sos_updated>(event)) return EventCase::kSosUpdated;
    if (std::holds_alternative<Oneof_event_visit>(event)) return EventCase::kVisit;
    if (std::holds_alternative<Oneof_event_footprint_progress>(event)) return EventCase::kFootprintProgress;
    return EventCase::kNone;
  }
};

struct GeocodeResult {
  std::string name{};
  std::string locality{};
  std::string region{};
  std::string country{};
  std::string country_code{};
  std::string time_zone{};
};

struct GetActiveSosRequest {
};

struct GetActiveSosResponse {
  std::unique_ptr<::tokuly::geo::v1::Sos> mine;
  std::vector<std::unique_ptr<::tokuly::geo::v1::Sos>> friends;
};

struct GetCellsRequest {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::BoundingBox> bounds;
  double zoom{};
};

struct GetCellsResponse {
  std::vector<std::string> cells;
  int32_t resolution{};
  bool truncated{};
};

struct GetDayRequest {
  std::string date{};
  std::string time_zone{};
};

struct GetDayResponse {
  std::unique_ptr<::tokuly::geo::v1::DaySummary> summary;
  std::string path_polyline{};
  std::vector<std::unique_ptr<::tokuly::geo::v1::Visit>> visits;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> friends_met;
  std::unique_ptr<::tokuly::geo::v1::DayMemo> memo;
  std::unique_ptr<::tokuly::common::v1::BoundingBox> bounds;
  double max_speed_mps{};
};

struct GetDirectionsRequest {
  std::unique_ptr<::tokuly::common::v1::LatLng> origin;
  std::unique_ptr<::tokuly::geo::v1::Destination> destination;
  ::tokuly::geo::v1::TravelMode mode{};
};

struct GetDirectionsResponse {
  double distance_meters{};
  int32_t duration_seconds{};
  std::string polyline{};
  std::string provider{};
  std::vector<std::unique_ptr<::tokuly::geo::v1::DirectionStep>> steps;
};

struct GetFootprintStatsRequest {
  std::string user_id{};
  ::tokuly::geo::v1::RegionKind kind{};
  std::unique_ptr<::tokuly::common::v1::LatLng> at;
};

struct GetFootprintStatsResponse {
  std::unique_ptr<::tokuly::geo::v1::RegionStat> world;
  std::vector<std::unique_ptr<::tokuly::geo::v1::RegionStat>> regions;
  int64_t total_cell_count{};
  int32_t country_count{};
};

struct GetGhostSettingsRequest {
};

struct GetGhostSettingsResponse {
struct OverridesEntry {
  std::string key{};
  std::unique_ptr<::tokuly::geo::v1::GhostSetting> value;
};

  std::unique_ptr<::tokuly::geo::v1::GhostSetting> everyone;
  std::map<std::string, std::unique_ptr<::tokuly::geo::v1::GhostSetting>> overrides;
};

struct GetImportRequest {
  std::string import_id{};
};

struct GetImportResponse {
  std::unique_ptr<::tokuly::geo::v1::Import> import;
};

struct GetLeaderboardRequest {
  std::string region_id{};
  ::tokuly::geo::v1::LeaderboardScope scope{};
  int32_t limit{};
};

struct GetLeaderboardResponse {
  std::unique_ptr<::tokuly::geo::v1::Region> region;
  std::vector<std::unique_ptr<::tokuly::geo::v1::LeaderboardEntry>> entries;
  std::unique_ptr<::tokuly::geo::v1::LeaderboardEntry> me;
};

struct GetLiveShareRequest {
  std::string token{};
};

struct GetLiveShareResponse {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string label{};
  ::tokuly::Timestamp expires_at{};
  std::unique_ptr<::tokuly::geo::v1::FriendLocation> location;
};

struct GetMyLocationRequest {
};

struct GetMyLocationResponse {
  std::unique_ptr<::tokuly::geo::v1::FriendLocation> location;
  bool sharing{};
};

struct GetPlaceRequest {
  std::string place_id{};
};

struct GetPlaceResponse {
  std::unique_ptr<::tokuly::geo::v1::Place> place;
  std::vector<std::unique_ptr<::tokuly::geo::v1::PlaceRegular>> regulars;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> friends_visited;
  int32_t total_visit_count{};
  std::vector<std::string> badges;
};

struct GetRecapRequest {
  bool mark_seen{};
};

struct GetRecapResponse {
  ::tokuly::Timestamp since{};
  std::vector<std::string> new_cells;
  int64_t new_cell_count{};
  std::vector<std::unique_ptr<::tokuly::geo::v1::RegionStat>> regions;
  std::vector<std::unique_ptr<::tokuly::geo::v1::Region>> new_regions;
  double distance_meters{};
  std::unique_ptr<::tokuly::common::v1::BoundingBox> bounds;
};

struct GetRouteRequest {
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
  int32_t max_points{};
};

struct GetRouteResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::RoutePoint>> points;
};

struct GetStatsRequest {
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
};

struct GetStatsResponse {
  double distance_meters{};
  int32_t visit_count{};
  int32_t place_count{};
  int32_t country_count{};
  int32_t region_count{};
  int64_t cell_count{};
  int32_t bump_count{};
  int32_t nights_away{};
  double max_speed_mps{};
  std::vector<std::unique_ptr<::tokuly::geo::v1::ActivityDistance>> by_activity;
  std::vector<std::string> country_codes;
};

struct GetTripRequest {
  std::string trip_id{};
};

struct GetTripResponse {
  std::unique_ptr<::tokuly::geo::v1::Trip> trip;
};

struct GhostSetting {
  ::tokuly::geo::v1::GhostMode mode{};
  ::tokuly::Timestamp since{};
  ::tokuly::Timestamp until{};
};

struct Import {
  std::string id{};
  ::tokuly::geo::v1::ImportStatus status{};
  std::vector<::tokuly::geo::v1::ImportFormat> formats;
  bool shared{};
  std::string file_name{};
  int64_t bytes_read{};
  int64_t bytes_total{};
  int64_t points_read{};
  int64_t points_used{};
  int64_t new_cell_count{};
  int32_t new_country_count{};
  int32_t new_admin1_count{};
  int32_t suggestion_count{};
  ::tokuly::Timestamp oldest_at{};
  ::tokuly::Timestamp newest_at{};
  std::string error{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp finished_at{};
};

struct LeaderboardEntry {
  int32_t rank{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  double percent{};
  int64_t cell_count{};
};

struct ListActiveDaysRequest {
  int32_t year{};
  int32_t month{};
  std::string time_zone{};
};

struct ListActiveDaysResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::DaySummary>> days;
};

struct ListActiveTripsRequest {
};

struct ListActiveTripsResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::Trip>> trips;
};

struct ListFriendLocationsRequest {
};

struct ListFriendLocationsResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::FriendLocation>> locations;
  ::tokuly::Timestamp server_time{};
  int64_t removal_sequence{};
};

struct ListGatheringsRequest {
};

struct ListGatheringsResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::Gathering>> gatherings;
};

struct ListImportsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListImportsResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::Import>> imports;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListLiveSharesRequest {
};

struct ListLiveSharesResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::LiveShare>> shares;
};

struct ListMyPlacesRequest {
};

struct ListMyPlacesResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::Place>> places;
};

struct ListNightsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListNightsResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::Night>> nights;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPlaceAlertsRequest {
};

struct ListPlaceAlertsResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::PlaceAlert>> mine;
  std::vector<std::unique_ptr<::tokuly::geo::v1::PlaceAlert>> about_me;
};

struct ListPlaceSuggestionsRequest {
};

struct ListPlaceSuggestionsResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::PlaceSuggestion>> suggestions;
};

struct ListSavedPlacesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSavedPlacesResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::Place>> places;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListVisitsRequest {
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
  std::string place_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListVisitsResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::Visit>> visits;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct LiveShare {
  std::string id{};
  std::string label{};
  std::string url{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp expires_at{};
  int32_t view_count{};
};

struct LocationSample {
  std::unique_ptr<::tokuly::common::v1::LatLng> position;
  double accuracy_meters{};
  std::optional<double> altitude_meters;
  std::optional<double> speed_mps;
  std::optional<double> heading_degrees;
  ::tokuly::Timestamp recorded_at{};
  std::optional<int32_t> battery_percent;
  std::optional<bool> charging;
  ::tokuly::geo::v1::Activity activity{};
  bool mocked{};
  bool foreground{};
  uint64_t sequence{};
};

struct Night {
  std::string date{};
  std::unique_ptr<::tokuly::geo::v1::Place> place;
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> with_friends;
  bool at_home{};
};

struct Place {
  std::string id{};
  std::string owner_id{};
  std::string name{};
  std::string emoji{};
  ::tokuly::geo::v1::PlaceLabel label{};
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
  double radius_meters{};
  ::tokuly::common::v1::Visibility visibility{};
  std::string address{};
  std::string category{};
  bool auto_detected{};
  ::tokuly::Timestamp created_at{};
  int32_t my_visit_count{};
  ::tokuly::Timestamp my_last_visit_at{};
  bool saved{};
  std::unique_ptr<::tokuly::common::v1::Image> photo;
};

struct PlaceAlert {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::unique_ptr<::tokuly::common::v1::UserSummary> subject;
  std::string place_name{};
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
  double radius_meters{};
  ::tokuly::geo::v1::AlertTrigger trigger{};
  bool recurring{};
  ::tokuly::geo::v1::AlertStatus status{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp last_fired_at{};
  ::tokuly::geo::v1::PlaceLabel subject_place_label{};
  ::tokuly::Timestamp expires_at{};
};

struct PlaceAlertFired {
  std::unique_ptr<::tokuly::geo::v1::PlaceAlert> alert;
  ::tokuly::Timestamp fired_at{};
};

struct PlaceRegular {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int32_t visit_count{};
  int32_t rank{};
};

struct PlaceSearchResult {
  std::unique_ptr<::tokuly::geo::v1::Place> place;
  std::string name{};
  std::string address{};
  std::unique_ptr<::tokuly::common::v1::LatLng> position;
  std::optional<double> distance_meters;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> friends_visited;
};

struct PlaceSuggestion {
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
  std::string suggested_name{};
  ::tokuly::geo::v1::PlaceLabel suggested_label{};
  int32_t visit_count{};
  int64_t total_seconds{};
  ::tokuly::geo::v1::PlaceSuggestionSource source{};
  std::string id{};
  std::string import_id{};
  std::string address{};
};

struct Region {
  std::string id{};
  ::tokuly::geo::v1::RegionKind kind{};
  std::string name{};
  std::string local_name{};
  std::string country_code{};
  double area_km2{};
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
};

struct RegionStat {
  std::unique_ptr<::tokuly::geo::v1::Region> region;
  double percent{};
  int64_t cell_count{};
  double explored_km2{};
  int32_t friend_rank{};
};

struct ReportLocationsRequest {
  std::vector<std::unique_ptr<::tokuly::geo::v1::LocationSample>> samples;
};

struct ReportLocationsResponse {
  int32_t moving_interval_seconds{};
  int32_t stationary_interval_seconds{};
  int32_t accepted_count{};
};

struct ResolveSosRequest {
  std::string sos_id{};
};

struct ResolveSosResponse {
};

struct RespondPlaceAlertRequest {
  std::string alert_id{};
  bool approve{};
};

struct RespondPlaceAlertResponse {
  std::unique_ptr<::tokuly::geo::v1::PlaceAlert> alert;
};

struct ReverseGeocodeRequest {
  std::unique_ptr<::tokuly::common::v1::LatLng> position;
  std::string language{};
};

struct ReverseGeocodeResponse {
  std::unique_ptr<::tokuly::geo::v1::GeocodeResult> result;
};

struct RevokeLiveShareRequest {
  std::string share_id{};
};

struct RevokeLiveShareResponse {
};

struct RoutePoint {
  std::unique_ptr<::tokuly::common::v1::LatLng> position;
  ::tokuly::Timestamp recorded_at{};
  double speed_mps{};
  ::tokuly::geo::v1::Activity activity{};
};

struct SavePlaceRequest {
  std::string place_id{};
};

struct SavePlaceResponse {
};

struct SearchPlacesRequest {
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::LatLng> near;
  int32_t limit{};
};

struct SearchPlacesResponse {
  std::vector<std::unique_ptr<::tokuly::geo::v1::PlaceSearchResult>> results;
};

struct SetDayMemoRequest {
  std::string date{};
  std::string text{};
  std::vector<std::string> photo_asset_ids;
};

struct SetDayMemoResponse {
  std::unique_ptr<::tokuly::geo::v1::DayMemo> memo;
};

struct SetGhostModeRequest {
  std::vector<std::string> user_ids;
  ::tokuly::geo::v1::GhostMode mode{};
  int32_t duration_seconds{};
};

struct SetGhostModeResponse {
  std::unique_ptr<::tokuly::geo::v1::GetGhostSettingsResponse> settings;
};

struct SetImportSharedRequest {
  std::string import_id{};
  bool shared{};
};

struct SetImportSharedResponse {
  std::unique_ptr<::tokuly::geo::v1::Import> import;
};

struct Sos {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string message{};
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp resolved_at{};
  std::unique_ptr<::tokuly::geo::v1::FriendLocation> location;
  std::vector<std::string> notified_user_ids;
};

struct StartImportRequest {
  std::string asset_id{};
  bool shared{};
};

struct StartImportResponse {
  std::unique_ptr<::tokuly::geo::v1::Import> import;
};

struct StartTripRequest {
  std::unique_ptr<::tokuly::geo::v1::Destination> destination;
  ::tokuly::geo::v1::TravelMode mode{};
  std::vector<std::string> share_with_user_ids;
  bool notify_on_arrival{};
};

struct StartTripResponse {
  std::unique_ptr<::tokuly::geo::v1::Trip> trip;
};

struct StopSharingRequest {
  ::tokuly::Timestamp stopped_at{};
  uint64_t sequence{};
};

struct StopSharingResponse {
};

struct TriggerSosRequest {
  std::string message{};
  std::vector<std::string> notify_user_ids;
};

struct TriggerSosResponse {
  std::unique_ptr<::tokuly::geo::v1::Sos> sos;
};

struct Trip {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::geo::v1::Destination> destination;
  ::tokuly::geo::v1::TravelMode mode{};
  ::tokuly::geo::v1::TripStatus status{};
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp eta{};
  double distance_remaining_meters{};
  std::string route_polyline{};
  ::tokuly::Timestamp ended_at{};
  std::vector<std::string> shared_with_user_ids;
  bool notify_on_arrival{};
};

struct UndoImportRequest {
  std::string import_id{};
};

struct UndoImportResponse {
  std::unique_ptr<::tokuly::geo::v1::Import> import;
};

struct UnsavePlaceRequest {
  std::string place_id{};
};

struct UnsavePlaceResponse {
};

struct UpdatePlaceRequest {
  std::string place_id{};
  std::optional<std::string> name;
  std::optional<std::string> emoji;
  std::optional<::tokuly::geo::v1::PlaceLabel> label;
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
  std::optional<double> radius_meters;
  std::optional<::tokuly::common::v1::Visibility> visibility;
  std::optional<std::string> category;
  std::optional<std::string> photo_asset_id;
};

struct UpdatePlaceResponse {
  std::unique_ptr<::tokuly::geo::v1::Place> place;
};

struct Visit {
  std::string id{};
  std::unique_ptr<::tokuly::geo::v1::Place> place;
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::LatLng> center;
  ::tokuly::Timestamp arrived_at{};
  ::tokuly::Timestamp departed_at{};
  int64_t duration_seconds{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> with_friends;
  bool check_in{};
  std::string message{};
  std::string locality{};
};

struct VisitEvent {
  std::string user_id{};
  bool arrived{};
  ::tokuly::geo::v1::PlaceLabel place_label{};
  std::string place_name{};
  ::tokuly::Timestamp at{};
};

struct WatchFriendLocationsRequest {
};

struct WatchFriendLocationsResponse {
  struct Oneof_update_snapshot { std::unique_ptr<::tokuly::geo::v1::ListFriendLocationsResponse> value; };
  struct Oneof_update_location { std::unique_ptr<::tokuly::geo::v1::FriendLocation> value; };
  struct Oneof_update_removed_user_id { std::string value; };
  enum class UpdateCase { kNone = 0, kSnapshot, kLocation, kRemovedUserId };
  std::variant<std::monostate, Oneof_update_snapshot, Oneof_update_location, Oneof_update_removed_user_id> update;
  UpdateCase update_case() const {
    if (std::holds_alternative<Oneof_update_snapshot>(update)) return UpdateCase::kSnapshot;
    if (std::holds_alternative<Oneof_update_location>(update)) return UpdateCase::kLocation;
    if (std::holds_alternative<Oneof_update_removed_user_id>(update)) return UpdateCase::kRemovedUserId;
    return UpdateCase::kNone;
  }
};

struct WatchLiveShareRequest {
  std::string token{};
};

struct WatchLiveShareResponse {
  std::unique_ptr<::tokuly::geo::v1::FriendLocation> location;
  bool ended{};
};

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::Activity value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Activity& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::AlertStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::AlertStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::AlertTrigger value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::AlertTrigger& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::GhostMode value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GhostMode& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::ImportFormat value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ImportFormat& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::ImportStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ImportStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::LeaderboardScope value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::LeaderboardScope& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::PlaceLabel value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceLabel& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::PlaceSuggestionSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceSuggestionSource& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::RegionKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RegionKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::TravelMode value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::TravelMode& out);
inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::TripStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::TripStatus& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ActivityDistance& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ActivityDistance& out);
inline bool operator==(const ::tokuly::geo::v1::ActivityDistance& a, const ::tokuly::geo::v1::ActivityDistance& b);
inline bool operator!=(const ::tokuly::geo::v1::ActivityDistance& a, const ::tokuly::geo::v1::ActivityDistance& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CancelImportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CancelImportRequest& out);
inline bool operator==(const ::tokuly::geo::v1::CancelImportRequest& a, const ::tokuly::geo::v1::CancelImportRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::CancelImportRequest& a, const ::tokuly::geo::v1::CancelImportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CancelImportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CancelImportResponse& out);
inline bool operator==(const ::tokuly::geo::v1::CancelImportResponse& a, const ::tokuly::geo::v1::CancelImportResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::CancelImportResponse& a, const ::tokuly::geo::v1::CancelImportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CheckInRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CheckInRequest& out);
inline bool operator==(const ::tokuly::geo::v1::CheckInRequest& a, const ::tokuly::geo::v1::CheckInRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::CheckInRequest& a, const ::tokuly::geo::v1::CheckInRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CheckInResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CheckInResponse& out);
inline bool operator==(const ::tokuly::geo::v1::CheckInResponse& a, const ::tokuly::geo::v1::CheckInResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::CheckInResponse& a, const ::tokuly::geo::v1::CheckInResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreateLiveShareRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreateLiveShareRequest& out);
inline bool operator==(const ::tokuly::geo::v1::CreateLiveShareRequest& a, const ::tokuly::geo::v1::CreateLiveShareRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::CreateLiveShareRequest& a, const ::tokuly::geo::v1::CreateLiveShareRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreateLiveShareResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreateLiveShareResponse& out);
inline bool operator==(const ::tokuly::geo::v1::CreateLiveShareResponse& a, const ::tokuly::geo::v1::CreateLiveShareResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::CreateLiveShareResponse& a, const ::tokuly::geo::v1::CreateLiveShareResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreatePlaceAlertRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreatePlaceAlertRequest& out);
inline bool operator==(const ::tokuly::geo::v1::CreatePlaceAlertRequest& a, const ::tokuly::geo::v1::CreatePlaceAlertRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::CreatePlaceAlertRequest& a, const ::tokuly::geo::v1::CreatePlaceAlertRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreatePlaceAlertResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreatePlaceAlertResponse& out);
inline bool operator==(const ::tokuly::geo::v1::CreatePlaceAlertResponse& a, const ::tokuly::geo::v1::CreatePlaceAlertResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::CreatePlaceAlertResponse& a, const ::tokuly::geo::v1::CreatePlaceAlertResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreatePlaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreatePlaceRequest& out);
inline bool operator==(const ::tokuly::geo::v1::CreatePlaceRequest& a, const ::tokuly::geo::v1::CreatePlaceRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::CreatePlaceRequest& a, const ::tokuly::geo::v1::CreatePlaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreatePlaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreatePlaceResponse& out);
inline bool operator==(const ::tokuly::geo::v1::CreatePlaceResponse& a, const ::tokuly::geo::v1::CreatePlaceResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::CreatePlaceResponse& a, const ::tokuly::geo::v1::CreatePlaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DayMemo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DayMemo& out);
inline bool operator==(const ::tokuly::geo::v1::DayMemo& a, const ::tokuly::geo::v1::DayMemo& b);
inline bool operator!=(const ::tokuly::geo::v1::DayMemo& a, const ::tokuly::geo::v1::DayMemo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DaySummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DaySummary& out);
inline bool operator==(const ::tokuly::geo::v1::DaySummary& a, const ::tokuly::geo::v1::DaySummary& b);
inline bool operator!=(const ::tokuly::geo::v1::DaySummary& a, const ::tokuly::geo::v1::DaySummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeleteHistoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeleteHistoryRequest& out);
inline bool operator==(const ::tokuly::geo::v1::DeleteHistoryRequest& a, const ::tokuly::geo::v1::DeleteHistoryRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::DeleteHistoryRequest& a, const ::tokuly::geo::v1::DeleteHistoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeleteHistoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeleteHistoryResponse& out);
inline bool operator==(const ::tokuly::geo::v1::DeleteHistoryResponse& a, const ::tokuly::geo::v1::DeleteHistoryResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::DeleteHistoryResponse& a, const ::tokuly::geo::v1::DeleteHistoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeletePlaceAlertRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeletePlaceAlertRequest& out);
inline bool operator==(const ::tokuly::geo::v1::DeletePlaceAlertRequest& a, const ::tokuly::geo::v1::DeletePlaceAlertRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::DeletePlaceAlertRequest& a, const ::tokuly::geo::v1::DeletePlaceAlertRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeletePlaceAlertResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeletePlaceAlertResponse& out);
inline bool operator==(const ::tokuly::geo::v1::DeletePlaceAlertResponse& a, const ::tokuly::geo::v1::DeletePlaceAlertResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::DeletePlaceAlertResponse& a, const ::tokuly::geo::v1::DeletePlaceAlertResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeletePlaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeletePlaceRequest& out);
inline bool operator==(const ::tokuly::geo::v1::DeletePlaceRequest& a, const ::tokuly::geo::v1::DeletePlaceRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::DeletePlaceRequest& a, const ::tokuly::geo::v1::DeletePlaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeletePlaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeletePlaceResponse& out);
inline bool operator==(const ::tokuly::geo::v1::DeletePlaceResponse& a, const ::tokuly::geo::v1::DeletePlaceResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::DeletePlaceResponse& a, const ::tokuly::geo::v1::DeletePlaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Destination& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Destination& out);
inline bool operator==(const ::tokuly::geo::v1::Destination& a, const ::tokuly::geo::v1::Destination& b);
inline bool operator!=(const ::tokuly::geo::v1::Destination& a, const ::tokuly::geo::v1::Destination& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DirectionStep& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DirectionStep& out);
inline bool operator==(const ::tokuly::geo::v1::DirectionStep& a, const ::tokuly::geo::v1::DirectionStep& b);
inline bool operator!=(const ::tokuly::geo::v1::DirectionStep& a, const ::tokuly::geo::v1::DirectionStep& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DismissPlaceSuggestionRequest& out);
inline bool operator==(const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& a, const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& a, const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DismissPlaceSuggestionResponse& out);
inline bool operator==(const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& a, const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& a, const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::EndTripRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::EndTripRequest& out);
inline bool operator==(const ::tokuly::geo::v1::EndTripRequest& a, const ::tokuly::geo::v1::EndTripRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::EndTripRequest& a, const ::tokuly::geo::v1::EndTripRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::EndTripResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::EndTripResponse& out);
inline bool operator==(const ::tokuly::geo::v1::EndTripResponse& a, const ::tokuly::geo::v1::EndTripResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::EndTripResponse& a, const ::tokuly::geo::v1::EndTripResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::FootprintProgress& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::FootprintProgress& out);
inline bool operator==(const ::tokuly::geo::v1::FootprintProgress& a, const ::tokuly::geo::v1::FootprintProgress& b);
inline bool operator!=(const ::tokuly::geo::v1::FootprintProgress& a, const ::tokuly::geo::v1::FootprintProgress& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::FriendLocation& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::FriendLocation& out);
inline bool operator==(const ::tokuly::geo::v1::FriendLocation& a, const ::tokuly::geo::v1::FriendLocation& b);
inline bool operator!=(const ::tokuly::geo::v1::FriendLocation& a, const ::tokuly::geo::v1::FriendLocation& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Gathering& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Gathering& out);
inline bool operator==(const ::tokuly::geo::v1::Gathering& a, const ::tokuly::geo::v1::Gathering& b);
inline bool operator!=(const ::tokuly::geo::v1::Gathering& a, const ::tokuly::geo::v1::Gathering& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GatheringMember& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GatheringMember& out);
inline bool operator==(const ::tokuly::geo::v1::GatheringMember& a, const ::tokuly::geo::v1::GatheringMember& b);
inline bool operator!=(const ::tokuly::geo::v1::GatheringMember& a, const ::tokuly::geo::v1::GatheringMember& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GeoEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GeoEvent& out);
inline bool operator==(const ::tokuly::geo::v1::GeoEvent& a, const ::tokuly::geo::v1::GeoEvent& b);
inline bool operator!=(const ::tokuly::geo::v1::GeoEvent& a, const ::tokuly::geo::v1::GeoEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GeocodeResult& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GeocodeResult& out);
inline bool operator==(const ::tokuly::geo::v1::GeocodeResult& a, const ::tokuly::geo::v1::GeocodeResult& b);
inline bool operator!=(const ::tokuly::geo::v1::GeocodeResult& a, const ::tokuly::geo::v1::GeocodeResult& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetActiveSosRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetActiveSosRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetActiveSosRequest& a, const ::tokuly::geo::v1::GetActiveSosRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetActiveSosRequest& a, const ::tokuly::geo::v1::GetActiveSosRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetActiveSosResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetActiveSosResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetActiveSosResponse& a, const ::tokuly::geo::v1::GetActiveSosResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetActiveSosResponse& a, const ::tokuly::geo::v1::GetActiveSosResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetCellsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetCellsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetCellsRequest& a, const ::tokuly::geo::v1::GetCellsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetCellsRequest& a, const ::tokuly::geo::v1::GetCellsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetCellsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetCellsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetCellsResponse& a, const ::tokuly::geo::v1::GetCellsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetCellsResponse& a, const ::tokuly::geo::v1::GetCellsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetDayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetDayRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetDayRequest& a, const ::tokuly::geo::v1::GetDayRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetDayRequest& a, const ::tokuly::geo::v1::GetDayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetDayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetDayResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetDayResponse& a, const ::tokuly::geo::v1::GetDayResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetDayResponse& a, const ::tokuly::geo::v1::GetDayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetDirectionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetDirectionsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetDirectionsRequest& a, const ::tokuly::geo::v1::GetDirectionsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetDirectionsRequest& a, const ::tokuly::geo::v1::GetDirectionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetDirectionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetDirectionsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetDirectionsResponse& a, const ::tokuly::geo::v1::GetDirectionsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetDirectionsResponse& a, const ::tokuly::geo::v1::GetDirectionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetFootprintStatsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetFootprintStatsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetFootprintStatsRequest& a, const ::tokuly::geo::v1::GetFootprintStatsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetFootprintStatsRequest& a, const ::tokuly::geo::v1::GetFootprintStatsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetFootprintStatsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetFootprintStatsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetFootprintStatsResponse& a, const ::tokuly::geo::v1::GetFootprintStatsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetFootprintStatsResponse& a, const ::tokuly::geo::v1::GetFootprintStatsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetGhostSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetGhostSettingsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetGhostSettingsRequest& a, const ::tokuly::geo::v1::GetGhostSettingsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetGhostSettingsRequest& a, const ::tokuly::geo::v1::GetGhostSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetGhostSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetGhostSettingsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetGhostSettingsResponse& a, const ::tokuly::geo::v1::GetGhostSettingsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetGhostSettingsResponse& a, const ::tokuly::geo::v1::GetGhostSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& out);
inline bool operator==(const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& a, const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& b);
inline bool operator!=(const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& a, const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetImportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetImportRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetImportRequest& a, const ::tokuly::geo::v1::GetImportRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetImportRequest& a, const ::tokuly::geo::v1::GetImportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetImportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetImportResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetImportResponse& a, const ::tokuly::geo::v1::GetImportResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetImportResponse& a, const ::tokuly::geo::v1::GetImportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetLeaderboardRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetLeaderboardRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetLeaderboardRequest& a, const ::tokuly::geo::v1::GetLeaderboardRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetLeaderboardRequest& a, const ::tokuly::geo::v1::GetLeaderboardRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetLeaderboardResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetLeaderboardResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetLeaderboardResponse& a, const ::tokuly::geo::v1::GetLeaderboardResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetLeaderboardResponse& a, const ::tokuly::geo::v1::GetLeaderboardResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetLiveShareRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetLiveShareRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetLiveShareRequest& a, const ::tokuly::geo::v1::GetLiveShareRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetLiveShareRequest& a, const ::tokuly::geo::v1::GetLiveShareRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetLiveShareResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetLiveShareResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetLiveShareResponse& a, const ::tokuly::geo::v1::GetLiveShareResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetLiveShareResponse& a, const ::tokuly::geo::v1::GetLiveShareResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetMyLocationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetMyLocationRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetMyLocationRequest& a, const ::tokuly::geo::v1::GetMyLocationRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetMyLocationRequest& a, const ::tokuly::geo::v1::GetMyLocationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetMyLocationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetMyLocationResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetMyLocationResponse& a, const ::tokuly::geo::v1::GetMyLocationResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetMyLocationResponse& a, const ::tokuly::geo::v1::GetMyLocationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetPlaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetPlaceRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetPlaceRequest& a, const ::tokuly::geo::v1::GetPlaceRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetPlaceRequest& a, const ::tokuly::geo::v1::GetPlaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetPlaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetPlaceResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetPlaceResponse& a, const ::tokuly::geo::v1::GetPlaceResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetPlaceResponse& a, const ::tokuly::geo::v1::GetPlaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetRecapRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetRecapRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetRecapRequest& a, const ::tokuly::geo::v1::GetRecapRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetRecapRequest& a, const ::tokuly::geo::v1::GetRecapRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetRecapResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetRecapResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetRecapResponse& a, const ::tokuly::geo::v1::GetRecapResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetRecapResponse& a, const ::tokuly::geo::v1::GetRecapResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetRouteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetRouteRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetRouteRequest& a, const ::tokuly::geo::v1::GetRouteRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetRouteRequest& a, const ::tokuly::geo::v1::GetRouteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetRouteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetRouteResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetRouteResponse& a, const ::tokuly::geo::v1::GetRouteResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetRouteResponse& a, const ::tokuly::geo::v1::GetRouteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetStatsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetStatsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetStatsRequest& a, const ::tokuly::geo::v1::GetStatsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetStatsRequest& a, const ::tokuly::geo::v1::GetStatsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetStatsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetStatsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetStatsResponse& a, const ::tokuly::geo::v1::GetStatsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetStatsResponse& a, const ::tokuly::geo::v1::GetStatsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetTripRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetTripRequest& out);
inline bool operator==(const ::tokuly::geo::v1::GetTripRequest& a, const ::tokuly::geo::v1::GetTripRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::GetTripRequest& a, const ::tokuly::geo::v1::GetTripRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetTripResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetTripResponse& out);
inline bool operator==(const ::tokuly::geo::v1::GetTripResponse& a, const ::tokuly::geo::v1::GetTripResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::GetTripResponse& a, const ::tokuly::geo::v1::GetTripResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GhostSetting& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GhostSetting& out);
inline bool operator==(const ::tokuly::geo::v1::GhostSetting& a, const ::tokuly::geo::v1::GhostSetting& b);
inline bool operator!=(const ::tokuly::geo::v1::GhostSetting& a, const ::tokuly::geo::v1::GhostSetting& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Import& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Import& out);
inline bool operator==(const ::tokuly::geo::v1::Import& a, const ::tokuly::geo::v1::Import& b);
inline bool operator!=(const ::tokuly::geo::v1::Import& a, const ::tokuly::geo::v1::Import& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::LeaderboardEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::LeaderboardEntry& out);
inline bool operator==(const ::tokuly::geo::v1::LeaderboardEntry& a, const ::tokuly::geo::v1::LeaderboardEntry& b);
inline bool operator!=(const ::tokuly::geo::v1::LeaderboardEntry& a, const ::tokuly::geo::v1::LeaderboardEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListActiveDaysRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListActiveDaysRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListActiveDaysRequest& a, const ::tokuly::geo::v1::ListActiveDaysRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListActiveDaysRequest& a, const ::tokuly::geo::v1::ListActiveDaysRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListActiveDaysResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListActiveDaysResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListActiveDaysResponse& a, const ::tokuly::geo::v1::ListActiveDaysResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListActiveDaysResponse& a, const ::tokuly::geo::v1::ListActiveDaysResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListActiveTripsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListActiveTripsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListActiveTripsRequest& a, const ::tokuly::geo::v1::ListActiveTripsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListActiveTripsRequest& a, const ::tokuly::geo::v1::ListActiveTripsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListActiveTripsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListActiveTripsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListActiveTripsResponse& a, const ::tokuly::geo::v1::ListActiveTripsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListActiveTripsResponse& a, const ::tokuly::geo::v1::ListActiveTripsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListFriendLocationsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListFriendLocationsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListFriendLocationsRequest& a, const ::tokuly::geo::v1::ListFriendLocationsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListFriendLocationsRequest& a, const ::tokuly::geo::v1::ListFriendLocationsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListFriendLocationsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListFriendLocationsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListFriendLocationsResponse& a, const ::tokuly::geo::v1::ListFriendLocationsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListFriendLocationsResponse& a, const ::tokuly::geo::v1::ListFriendLocationsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListGatheringsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListGatheringsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListGatheringsRequest& a, const ::tokuly::geo::v1::ListGatheringsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListGatheringsRequest& a, const ::tokuly::geo::v1::ListGatheringsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListGatheringsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListGatheringsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListGatheringsResponse& a, const ::tokuly::geo::v1::ListGatheringsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListGatheringsResponse& a, const ::tokuly::geo::v1::ListGatheringsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListImportsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListImportsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListImportsRequest& a, const ::tokuly::geo::v1::ListImportsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListImportsRequest& a, const ::tokuly::geo::v1::ListImportsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListImportsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListImportsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListImportsResponse& a, const ::tokuly::geo::v1::ListImportsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListImportsResponse& a, const ::tokuly::geo::v1::ListImportsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListLiveSharesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListLiveSharesRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListLiveSharesRequest& a, const ::tokuly::geo::v1::ListLiveSharesRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListLiveSharesRequest& a, const ::tokuly::geo::v1::ListLiveSharesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListLiveSharesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListLiveSharesResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListLiveSharesResponse& a, const ::tokuly::geo::v1::ListLiveSharesResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListLiveSharesResponse& a, const ::tokuly::geo::v1::ListLiveSharesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListMyPlacesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListMyPlacesRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListMyPlacesRequest& a, const ::tokuly::geo::v1::ListMyPlacesRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListMyPlacesRequest& a, const ::tokuly::geo::v1::ListMyPlacesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListMyPlacesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListMyPlacesResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListMyPlacesResponse& a, const ::tokuly::geo::v1::ListMyPlacesResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListMyPlacesResponse& a, const ::tokuly::geo::v1::ListMyPlacesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListNightsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListNightsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListNightsRequest& a, const ::tokuly::geo::v1::ListNightsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListNightsRequest& a, const ::tokuly::geo::v1::ListNightsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListNightsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListNightsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListNightsResponse& a, const ::tokuly::geo::v1::ListNightsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListNightsResponse& a, const ::tokuly::geo::v1::ListNightsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListPlaceAlertsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListPlaceAlertsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListPlaceAlertsRequest& a, const ::tokuly::geo::v1::ListPlaceAlertsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListPlaceAlertsRequest& a, const ::tokuly::geo::v1::ListPlaceAlertsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListPlaceAlertsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListPlaceAlertsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListPlaceAlertsResponse& a, const ::tokuly::geo::v1::ListPlaceAlertsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListPlaceAlertsResponse& a, const ::tokuly::geo::v1::ListPlaceAlertsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListPlaceSuggestionsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& a, const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& a, const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListPlaceSuggestionsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& a, const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& a, const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListSavedPlacesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListSavedPlacesRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListSavedPlacesRequest& a, const ::tokuly::geo::v1::ListSavedPlacesRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListSavedPlacesRequest& a, const ::tokuly::geo::v1::ListSavedPlacesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListSavedPlacesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListSavedPlacesResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListSavedPlacesResponse& a, const ::tokuly::geo::v1::ListSavedPlacesResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListSavedPlacesResponse& a, const ::tokuly::geo::v1::ListSavedPlacesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListVisitsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListVisitsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ListVisitsRequest& a, const ::tokuly::geo::v1::ListVisitsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ListVisitsRequest& a, const ::tokuly::geo::v1::ListVisitsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListVisitsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListVisitsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ListVisitsResponse& a, const ::tokuly::geo::v1::ListVisitsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ListVisitsResponse& a, const ::tokuly::geo::v1::ListVisitsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::LiveShare& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::LiveShare& out);
inline bool operator==(const ::tokuly::geo::v1::LiveShare& a, const ::tokuly::geo::v1::LiveShare& b);
inline bool operator!=(const ::tokuly::geo::v1::LiveShare& a, const ::tokuly::geo::v1::LiveShare& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::LocationSample& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::LocationSample& out);
inline bool operator==(const ::tokuly::geo::v1::LocationSample& a, const ::tokuly::geo::v1::LocationSample& b);
inline bool operator!=(const ::tokuly::geo::v1::LocationSample& a, const ::tokuly::geo::v1::LocationSample& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Night& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Night& out);
inline bool operator==(const ::tokuly::geo::v1::Night& a, const ::tokuly::geo::v1::Night& b);
inline bool operator!=(const ::tokuly::geo::v1::Night& a, const ::tokuly::geo::v1::Night& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Place& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Place& out);
inline bool operator==(const ::tokuly::geo::v1::Place& a, const ::tokuly::geo::v1::Place& b);
inline bool operator!=(const ::tokuly::geo::v1::Place& a, const ::tokuly::geo::v1::Place& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceAlert& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceAlert& out);
inline bool operator==(const ::tokuly::geo::v1::PlaceAlert& a, const ::tokuly::geo::v1::PlaceAlert& b);
inline bool operator!=(const ::tokuly::geo::v1::PlaceAlert& a, const ::tokuly::geo::v1::PlaceAlert& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceAlertFired& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceAlertFired& out);
inline bool operator==(const ::tokuly::geo::v1::PlaceAlertFired& a, const ::tokuly::geo::v1::PlaceAlertFired& b);
inline bool operator!=(const ::tokuly::geo::v1::PlaceAlertFired& a, const ::tokuly::geo::v1::PlaceAlertFired& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceRegular& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceRegular& out);
inline bool operator==(const ::tokuly::geo::v1::PlaceRegular& a, const ::tokuly::geo::v1::PlaceRegular& b);
inline bool operator!=(const ::tokuly::geo::v1::PlaceRegular& a, const ::tokuly::geo::v1::PlaceRegular& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceSearchResult& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceSearchResult& out);
inline bool operator==(const ::tokuly::geo::v1::PlaceSearchResult& a, const ::tokuly::geo::v1::PlaceSearchResult& b);
inline bool operator!=(const ::tokuly::geo::v1::PlaceSearchResult& a, const ::tokuly::geo::v1::PlaceSearchResult& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceSuggestion& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceSuggestion& out);
inline bool operator==(const ::tokuly::geo::v1::PlaceSuggestion& a, const ::tokuly::geo::v1::PlaceSuggestion& b);
inline bool operator!=(const ::tokuly::geo::v1::PlaceSuggestion& a, const ::tokuly::geo::v1::PlaceSuggestion& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Region& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Region& out);
inline bool operator==(const ::tokuly::geo::v1::Region& a, const ::tokuly::geo::v1::Region& b);
inline bool operator!=(const ::tokuly::geo::v1::Region& a, const ::tokuly::geo::v1::Region& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RegionStat& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RegionStat& out);
inline bool operator==(const ::tokuly::geo::v1::RegionStat& a, const ::tokuly::geo::v1::RegionStat& b);
inline bool operator!=(const ::tokuly::geo::v1::RegionStat& a, const ::tokuly::geo::v1::RegionStat& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ReportLocationsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ReportLocationsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ReportLocationsRequest& a, const ::tokuly::geo::v1::ReportLocationsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ReportLocationsRequest& a, const ::tokuly::geo::v1::ReportLocationsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ReportLocationsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ReportLocationsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ReportLocationsResponse& a, const ::tokuly::geo::v1::ReportLocationsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ReportLocationsResponse& a, const ::tokuly::geo::v1::ReportLocationsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ResolveSosRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ResolveSosRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ResolveSosRequest& a, const ::tokuly::geo::v1::ResolveSosRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ResolveSosRequest& a, const ::tokuly::geo::v1::ResolveSosRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ResolveSosResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ResolveSosResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ResolveSosResponse& a, const ::tokuly::geo::v1::ResolveSosResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ResolveSosResponse& a, const ::tokuly::geo::v1::ResolveSosResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RespondPlaceAlertRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RespondPlaceAlertRequest& out);
inline bool operator==(const ::tokuly::geo::v1::RespondPlaceAlertRequest& a, const ::tokuly::geo::v1::RespondPlaceAlertRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::RespondPlaceAlertRequest& a, const ::tokuly::geo::v1::RespondPlaceAlertRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RespondPlaceAlertResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RespondPlaceAlertResponse& out);
inline bool operator==(const ::tokuly::geo::v1::RespondPlaceAlertResponse& a, const ::tokuly::geo::v1::RespondPlaceAlertResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::RespondPlaceAlertResponse& a, const ::tokuly::geo::v1::RespondPlaceAlertResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ReverseGeocodeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ReverseGeocodeRequest& out);
inline bool operator==(const ::tokuly::geo::v1::ReverseGeocodeRequest& a, const ::tokuly::geo::v1::ReverseGeocodeRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::ReverseGeocodeRequest& a, const ::tokuly::geo::v1::ReverseGeocodeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ReverseGeocodeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ReverseGeocodeResponse& out);
inline bool operator==(const ::tokuly::geo::v1::ReverseGeocodeResponse& a, const ::tokuly::geo::v1::ReverseGeocodeResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::ReverseGeocodeResponse& a, const ::tokuly::geo::v1::ReverseGeocodeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RevokeLiveShareRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RevokeLiveShareRequest& out);
inline bool operator==(const ::tokuly::geo::v1::RevokeLiveShareRequest& a, const ::tokuly::geo::v1::RevokeLiveShareRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::RevokeLiveShareRequest& a, const ::tokuly::geo::v1::RevokeLiveShareRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RevokeLiveShareResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RevokeLiveShareResponse& out);
inline bool operator==(const ::tokuly::geo::v1::RevokeLiveShareResponse& a, const ::tokuly::geo::v1::RevokeLiveShareResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::RevokeLiveShareResponse& a, const ::tokuly::geo::v1::RevokeLiveShareResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RoutePoint& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RoutePoint& out);
inline bool operator==(const ::tokuly::geo::v1::RoutePoint& a, const ::tokuly::geo::v1::RoutePoint& b);
inline bool operator!=(const ::tokuly::geo::v1::RoutePoint& a, const ::tokuly::geo::v1::RoutePoint& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SavePlaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SavePlaceRequest& out);
inline bool operator==(const ::tokuly::geo::v1::SavePlaceRequest& a, const ::tokuly::geo::v1::SavePlaceRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::SavePlaceRequest& a, const ::tokuly::geo::v1::SavePlaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SavePlaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SavePlaceResponse& out);
inline bool operator==(const ::tokuly::geo::v1::SavePlaceResponse& a, const ::tokuly::geo::v1::SavePlaceResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::SavePlaceResponse& a, const ::tokuly::geo::v1::SavePlaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SearchPlacesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SearchPlacesRequest& out);
inline bool operator==(const ::tokuly::geo::v1::SearchPlacesRequest& a, const ::tokuly::geo::v1::SearchPlacesRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::SearchPlacesRequest& a, const ::tokuly::geo::v1::SearchPlacesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SearchPlacesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SearchPlacesResponse& out);
inline bool operator==(const ::tokuly::geo::v1::SearchPlacesResponse& a, const ::tokuly::geo::v1::SearchPlacesResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::SearchPlacesResponse& a, const ::tokuly::geo::v1::SearchPlacesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetDayMemoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetDayMemoRequest& out);
inline bool operator==(const ::tokuly::geo::v1::SetDayMemoRequest& a, const ::tokuly::geo::v1::SetDayMemoRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::SetDayMemoRequest& a, const ::tokuly::geo::v1::SetDayMemoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetDayMemoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetDayMemoResponse& out);
inline bool operator==(const ::tokuly::geo::v1::SetDayMemoResponse& a, const ::tokuly::geo::v1::SetDayMemoResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::SetDayMemoResponse& a, const ::tokuly::geo::v1::SetDayMemoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetGhostModeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetGhostModeRequest& out);
inline bool operator==(const ::tokuly::geo::v1::SetGhostModeRequest& a, const ::tokuly::geo::v1::SetGhostModeRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::SetGhostModeRequest& a, const ::tokuly::geo::v1::SetGhostModeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetGhostModeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetGhostModeResponse& out);
inline bool operator==(const ::tokuly::geo::v1::SetGhostModeResponse& a, const ::tokuly::geo::v1::SetGhostModeResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::SetGhostModeResponse& a, const ::tokuly::geo::v1::SetGhostModeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetImportSharedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetImportSharedRequest& out);
inline bool operator==(const ::tokuly::geo::v1::SetImportSharedRequest& a, const ::tokuly::geo::v1::SetImportSharedRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::SetImportSharedRequest& a, const ::tokuly::geo::v1::SetImportSharedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetImportSharedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetImportSharedResponse& out);
inline bool operator==(const ::tokuly::geo::v1::SetImportSharedResponse& a, const ::tokuly::geo::v1::SetImportSharedResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::SetImportSharedResponse& a, const ::tokuly::geo::v1::SetImportSharedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Sos& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Sos& out);
inline bool operator==(const ::tokuly::geo::v1::Sos& a, const ::tokuly::geo::v1::Sos& b);
inline bool operator!=(const ::tokuly::geo::v1::Sos& a, const ::tokuly::geo::v1::Sos& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StartImportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StartImportRequest& out);
inline bool operator==(const ::tokuly::geo::v1::StartImportRequest& a, const ::tokuly::geo::v1::StartImportRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::StartImportRequest& a, const ::tokuly::geo::v1::StartImportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StartImportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StartImportResponse& out);
inline bool operator==(const ::tokuly::geo::v1::StartImportResponse& a, const ::tokuly::geo::v1::StartImportResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::StartImportResponse& a, const ::tokuly::geo::v1::StartImportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StartTripRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StartTripRequest& out);
inline bool operator==(const ::tokuly::geo::v1::StartTripRequest& a, const ::tokuly::geo::v1::StartTripRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::StartTripRequest& a, const ::tokuly::geo::v1::StartTripRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StartTripResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StartTripResponse& out);
inline bool operator==(const ::tokuly::geo::v1::StartTripResponse& a, const ::tokuly::geo::v1::StartTripResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::StartTripResponse& a, const ::tokuly::geo::v1::StartTripResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StopSharingRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StopSharingRequest& out);
inline bool operator==(const ::tokuly::geo::v1::StopSharingRequest& a, const ::tokuly::geo::v1::StopSharingRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::StopSharingRequest& a, const ::tokuly::geo::v1::StopSharingRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StopSharingResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StopSharingResponse& out);
inline bool operator==(const ::tokuly::geo::v1::StopSharingResponse& a, const ::tokuly::geo::v1::StopSharingResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::StopSharingResponse& a, const ::tokuly::geo::v1::StopSharingResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::TriggerSosRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::TriggerSosRequest& out);
inline bool operator==(const ::tokuly::geo::v1::TriggerSosRequest& a, const ::tokuly::geo::v1::TriggerSosRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::TriggerSosRequest& a, const ::tokuly::geo::v1::TriggerSosRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::TriggerSosResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::TriggerSosResponse& out);
inline bool operator==(const ::tokuly::geo::v1::TriggerSosResponse& a, const ::tokuly::geo::v1::TriggerSosResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::TriggerSosResponse& a, const ::tokuly::geo::v1::TriggerSosResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Trip& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Trip& out);
inline bool operator==(const ::tokuly::geo::v1::Trip& a, const ::tokuly::geo::v1::Trip& b);
inline bool operator!=(const ::tokuly::geo::v1::Trip& a, const ::tokuly::geo::v1::Trip& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UndoImportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UndoImportRequest& out);
inline bool operator==(const ::tokuly::geo::v1::UndoImportRequest& a, const ::tokuly::geo::v1::UndoImportRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::UndoImportRequest& a, const ::tokuly::geo::v1::UndoImportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UndoImportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UndoImportResponse& out);
inline bool operator==(const ::tokuly::geo::v1::UndoImportResponse& a, const ::tokuly::geo::v1::UndoImportResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::UndoImportResponse& a, const ::tokuly::geo::v1::UndoImportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UnsavePlaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UnsavePlaceRequest& out);
inline bool operator==(const ::tokuly::geo::v1::UnsavePlaceRequest& a, const ::tokuly::geo::v1::UnsavePlaceRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::UnsavePlaceRequest& a, const ::tokuly::geo::v1::UnsavePlaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UnsavePlaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UnsavePlaceResponse& out);
inline bool operator==(const ::tokuly::geo::v1::UnsavePlaceResponse& a, const ::tokuly::geo::v1::UnsavePlaceResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::UnsavePlaceResponse& a, const ::tokuly::geo::v1::UnsavePlaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UpdatePlaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UpdatePlaceRequest& out);
inline bool operator==(const ::tokuly::geo::v1::UpdatePlaceRequest& a, const ::tokuly::geo::v1::UpdatePlaceRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::UpdatePlaceRequest& a, const ::tokuly::geo::v1::UpdatePlaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UpdatePlaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UpdatePlaceResponse& out);
inline bool operator==(const ::tokuly::geo::v1::UpdatePlaceResponse& a, const ::tokuly::geo::v1::UpdatePlaceResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::UpdatePlaceResponse& a, const ::tokuly::geo::v1::UpdatePlaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Visit& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Visit& out);
inline bool operator==(const ::tokuly::geo::v1::Visit& a, const ::tokuly::geo::v1::Visit& b);
inline bool operator!=(const ::tokuly::geo::v1::Visit& a, const ::tokuly::geo::v1::Visit& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::VisitEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::VisitEvent& out);
inline bool operator==(const ::tokuly::geo::v1::VisitEvent& a, const ::tokuly::geo::v1::VisitEvent& b);
inline bool operator!=(const ::tokuly::geo::v1::VisitEvent& a, const ::tokuly::geo::v1::VisitEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::WatchFriendLocationsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::WatchFriendLocationsRequest& out);
inline bool operator==(const ::tokuly::geo::v1::WatchFriendLocationsRequest& a, const ::tokuly::geo::v1::WatchFriendLocationsRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::WatchFriendLocationsRequest& a, const ::tokuly::geo::v1::WatchFriendLocationsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::WatchFriendLocationsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::WatchFriendLocationsResponse& out);
inline bool operator==(const ::tokuly::geo::v1::WatchFriendLocationsResponse& a, const ::tokuly::geo::v1::WatchFriendLocationsResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::WatchFriendLocationsResponse& a, const ::tokuly::geo::v1::WatchFriendLocationsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::WatchLiveShareRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::WatchLiveShareRequest& out);
inline bool operator==(const ::tokuly::geo::v1::WatchLiveShareRequest& a, const ::tokuly::geo::v1::WatchLiveShareRequest& b);
inline bool operator!=(const ::tokuly::geo::v1::WatchLiveShareRequest& a, const ::tokuly::geo::v1::WatchLiveShareRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::WatchLiveShareResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::WatchLiveShareResponse& out);
inline bool operator==(const ::tokuly::geo::v1::WatchLiveShareResponse& a, const ::tokuly::geo::v1::WatchLiveShareResponse& b);
inline bool operator!=(const ::tokuly::geo::v1::WatchLiveShareResponse& a, const ::tokuly::geo::v1::WatchLiveShareResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::Activity value) {
  switch (value) {
    case ::tokuly::geo::v1::Activity::ACTIVITY_UNSPECIFIED: return ::tokuly::Json("ACTIVITY_UNSPECIFIED");
    case ::tokuly::geo::v1::Activity::ACTIVITY_STILL: return ::tokuly::Json("ACTIVITY_STILL");
    case ::tokuly::geo::v1::Activity::ACTIVITY_WALKING: return ::tokuly::Json("ACTIVITY_WALKING");
    case ::tokuly::geo::v1::Activity::ACTIVITY_RUNNING: return ::tokuly::Json("ACTIVITY_RUNNING");
    case ::tokuly::geo::v1::Activity::ACTIVITY_CYCLING: return ::tokuly::Json("ACTIVITY_CYCLING");
    case ::tokuly::geo::v1::Activity::ACTIVITY_DRIVING: return ::tokuly::Json("ACTIVITY_DRIVING");
    case ::tokuly::geo::v1::Activity::ACTIVITY_TRAIN: return ::tokuly::Json("ACTIVITY_TRAIN");
    case ::tokuly::geo::v1::Activity::ACTIVITY_FLYING: return ::tokuly::Json("ACTIVITY_FLYING");
    case ::tokuly::geo::v1::Activity::ACTIVITY_BOAT: return ::tokuly::Json("ACTIVITY_BOAT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Activity& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ACTIVITY_UNSPECIFIED") { out = ::tokuly::geo::v1::Activity::ACTIVITY_UNSPECIFIED; return; }
    if (name == "ACTIVITY_STILL") { out = ::tokuly::geo::v1::Activity::ACTIVITY_STILL; return; }
    if (name == "ACTIVITY_WALKING") { out = ::tokuly::geo::v1::Activity::ACTIVITY_WALKING; return; }
    if (name == "ACTIVITY_RUNNING") { out = ::tokuly::geo::v1::Activity::ACTIVITY_RUNNING; return; }
    if (name == "ACTIVITY_CYCLING") { out = ::tokuly::geo::v1::Activity::ACTIVITY_CYCLING; return; }
    if (name == "ACTIVITY_DRIVING") { out = ::tokuly::geo::v1::Activity::ACTIVITY_DRIVING; return; }
    if (name == "ACTIVITY_TRAIN") { out = ::tokuly::geo::v1::Activity::ACTIVITY_TRAIN; return; }
    if (name == "ACTIVITY_FLYING") { out = ::tokuly::geo::v1::Activity::ACTIVITY_FLYING; return; }
    if (name == "ACTIVITY_BOAT") { out = ::tokuly::geo::v1::Activity::ACTIVITY_BOAT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::Activity>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::AlertStatus value) {
  switch (value) {
    case ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_UNSPECIFIED: return ::tokuly::Json("ALERT_STATUS_UNSPECIFIED");
    case ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_PENDING_APPROVAL: return ::tokuly::Json("ALERT_STATUS_PENDING_APPROVAL");
    case ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_ACTIVE: return ::tokuly::Json("ALERT_STATUS_ACTIVE");
    case ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_DECLINED: return ::tokuly::Json("ALERT_STATUS_DECLINED");
    case ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_FIRED: return ::tokuly::Json("ALERT_STATUS_FIRED");
    case ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_EXPIRED: return ::tokuly::Json("ALERT_STATUS_EXPIRED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::AlertStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ALERT_STATUS_UNSPECIFIED") { out = ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_UNSPECIFIED; return; }
    if (name == "ALERT_STATUS_PENDING_APPROVAL") { out = ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_PENDING_APPROVAL; return; }
    if (name == "ALERT_STATUS_ACTIVE") { out = ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_ACTIVE; return; }
    if (name == "ALERT_STATUS_DECLINED") { out = ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_DECLINED; return; }
    if (name == "ALERT_STATUS_FIRED") { out = ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_FIRED; return; }
    if (name == "ALERT_STATUS_EXPIRED") { out = ::tokuly::geo::v1::AlertStatus::ALERT_STATUS_EXPIRED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::AlertStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::AlertTrigger value) {
  switch (value) {
    case ::tokuly::geo::v1::AlertTrigger::ALERT_TRIGGER_UNSPECIFIED: return ::tokuly::Json("ALERT_TRIGGER_UNSPECIFIED");
    case ::tokuly::geo::v1::AlertTrigger::ALERT_TRIGGER_ARRIVE: return ::tokuly::Json("ALERT_TRIGGER_ARRIVE");
    case ::tokuly::geo::v1::AlertTrigger::ALERT_TRIGGER_LEAVE: return ::tokuly::Json("ALERT_TRIGGER_LEAVE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::AlertTrigger& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ALERT_TRIGGER_UNSPECIFIED") { out = ::tokuly::geo::v1::AlertTrigger::ALERT_TRIGGER_UNSPECIFIED; return; }
    if (name == "ALERT_TRIGGER_ARRIVE") { out = ::tokuly::geo::v1::AlertTrigger::ALERT_TRIGGER_ARRIVE; return; }
    if (name == "ALERT_TRIGGER_LEAVE") { out = ::tokuly::geo::v1::AlertTrigger::ALERT_TRIGGER_LEAVE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::AlertTrigger>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::GhostMode value) {
  switch (value) {
    case ::tokuly::geo::v1::GhostMode::GHOST_MODE_UNSPECIFIED: return ::tokuly::Json("GHOST_MODE_UNSPECIFIED");
    case ::tokuly::geo::v1::GhostMode::GHOST_MODE_PRECISE: return ::tokuly::Json("GHOST_MODE_PRECISE");
    case ::tokuly::geo::v1::GhostMode::GHOST_MODE_BLURRED: return ::tokuly::Json("GHOST_MODE_BLURRED");
    case ::tokuly::geo::v1::GhostMode::GHOST_MODE_FROZEN: return ::tokuly::Json("GHOST_MODE_FROZEN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GhostMode& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "GHOST_MODE_UNSPECIFIED") { out = ::tokuly::geo::v1::GhostMode::GHOST_MODE_UNSPECIFIED; return; }
    if (name == "GHOST_MODE_PRECISE") { out = ::tokuly::geo::v1::GhostMode::GHOST_MODE_PRECISE; return; }
    if (name == "GHOST_MODE_BLURRED") { out = ::tokuly::geo::v1::GhostMode::GHOST_MODE_BLURRED; return; }
    if (name == "GHOST_MODE_FROZEN") { out = ::tokuly::geo::v1::GhostMode::GHOST_MODE_FROZEN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::GhostMode>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::ImportFormat value) {
  switch (value) {
    case ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_UNSPECIFIED: return ::tokuly::Json("IMPORT_FORMAT_UNSPECIFIED");
    case ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_TAKEOUT_RECORDS: return ::tokuly::Json("IMPORT_FORMAT_TAKEOUT_RECORDS");
    case ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_TAKEOUT_SEMANTIC: return ::tokuly::Json("IMPORT_FORMAT_TAKEOUT_SEMANTIC");
    case ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_TIMELINE_ANDROID: return ::tokuly::Json("IMPORT_FORMAT_TIMELINE_ANDROID");
    case ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_TIMELINE_IOS: return ::tokuly::Json("IMPORT_FORMAT_TIMELINE_IOS");
    case ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_GPX: return ::tokuly::Json("IMPORT_FORMAT_GPX");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ImportFormat& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "IMPORT_FORMAT_UNSPECIFIED") { out = ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_UNSPECIFIED; return; }
    if (name == "IMPORT_FORMAT_TAKEOUT_RECORDS") { out = ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_TAKEOUT_RECORDS; return; }
    if (name == "IMPORT_FORMAT_TAKEOUT_SEMANTIC") { out = ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_TAKEOUT_SEMANTIC; return; }
    if (name == "IMPORT_FORMAT_TIMELINE_ANDROID") { out = ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_TIMELINE_ANDROID; return; }
    if (name == "IMPORT_FORMAT_TIMELINE_IOS") { out = ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_TIMELINE_IOS; return; }
    if (name == "IMPORT_FORMAT_GPX") { out = ::tokuly::geo::v1::ImportFormat::IMPORT_FORMAT_GPX; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::ImportFormat>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::ImportStatus value) {
  switch (value) {
    case ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_UNSPECIFIED: return ::tokuly::Json("IMPORT_STATUS_UNSPECIFIED");
    case ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_QUEUED: return ::tokuly::Json("IMPORT_STATUS_QUEUED");
    case ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_READING: return ::tokuly::Json("IMPORT_STATUS_READING");
    case ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_COMPLETED: return ::tokuly::Json("IMPORT_STATUS_COMPLETED");
    case ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_FAILED: return ::tokuly::Json("IMPORT_STATUS_FAILED");
    case ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_CANCELLED: return ::tokuly::Json("IMPORT_STATUS_CANCELLED");
    case ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_UNDONE: return ::tokuly::Json("IMPORT_STATUS_UNDONE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ImportStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "IMPORT_STATUS_UNSPECIFIED") { out = ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_UNSPECIFIED; return; }
    if (name == "IMPORT_STATUS_QUEUED") { out = ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_QUEUED; return; }
    if (name == "IMPORT_STATUS_READING") { out = ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_READING; return; }
    if (name == "IMPORT_STATUS_COMPLETED") { out = ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_COMPLETED; return; }
    if (name == "IMPORT_STATUS_FAILED") { out = ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_FAILED; return; }
    if (name == "IMPORT_STATUS_CANCELLED") { out = ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_CANCELLED; return; }
    if (name == "IMPORT_STATUS_UNDONE") { out = ::tokuly::geo::v1::ImportStatus::IMPORT_STATUS_UNDONE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::ImportStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::LeaderboardScope value) {
  switch (value) {
    case ::tokuly::geo::v1::LeaderboardScope::LEADERBOARD_SCOPE_UNSPECIFIED: return ::tokuly::Json("LEADERBOARD_SCOPE_UNSPECIFIED");
    case ::tokuly::geo::v1::LeaderboardScope::LEADERBOARD_SCOPE_FRIENDS: return ::tokuly::Json("LEADERBOARD_SCOPE_FRIENDS");
    case ::tokuly::geo::v1::LeaderboardScope::LEADERBOARD_SCOPE_GLOBAL: return ::tokuly::Json("LEADERBOARD_SCOPE_GLOBAL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::LeaderboardScope& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "LEADERBOARD_SCOPE_UNSPECIFIED") { out = ::tokuly::geo::v1::LeaderboardScope::LEADERBOARD_SCOPE_UNSPECIFIED; return; }
    if (name == "LEADERBOARD_SCOPE_FRIENDS") { out = ::tokuly::geo::v1::LeaderboardScope::LEADERBOARD_SCOPE_FRIENDS; return; }
    if (name == "LEADERBOARD_SCOPE_GLOBAL") { out = ::tokuly::geo::v1::LeaderboardScope::LEADERBOARD_SCOPE_GLOBAL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::LeaderboardScope>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::PlaceLabel value) {
  switch (value) {
    case ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_UNSPECIFIED: return ::tokuly::Json("PLACE_LABEL_UNSPECIFIED");
    case ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_HOME: return ::tokuly::Json("PLACE_LABEL_HOME");
    case ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_WORK: return ::tokuly::Json("PLACE_LABEL_WORK");
    case ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_SCHOOL: return ::tokuly::Json("PLACE_LABEL_SCHOOL");
    case ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_CUSTOM: return ::tokuly::Json("PLACE_LABEL_CUSTOM");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceLabel& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLACE_LABEL_UNSPECIFIED") { out = ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_UNSPECIFIED; return; }
    if (name == "PLACE_LABEL_HOME") { out = ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_HOME; return; }
    if (name == "PLACE_LABEL_WORK") { out = ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_WORK; return; }
    if (name == "PLACE_LABEL_SCHOOL") { out = ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_SCHOOL; return; }
    if (name == "PLACE_LABEL_CUSTOM") { out = ::tokuly::geo::v1::PlaceLabel::PLACE_LABEL_CUSTOM; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::PlaceLabel>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::PlaceSuggestionSource value) {
  switch (value) {
    case ::tokuly::geo::v1::PlaceSuggestionSource::PLACE_SUGGESTION_SOURCE_UNSPECIFIED: return ::tokuly::Json("PLACE_SUGGESTION_SOURCE_UNSPECIFIED");
    case ::tokuly::geo::v1::PlaceSuggestionSource::PLACE_SUGGESTION_SOURCE_STAYS: return ::tokuly::Json("PLACE_SUGGESTION_SOURCE_STAYS");
    case ::tokuly::geo::v1::PlaceSuggestionSource::PLACE_SUGGESTION_SOURCE_IMPORT: return ::tokuly::Json("PLACE_SUGGESTION_SOURCE_IMPORT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceSuggestionSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLACE_SUGGESTION_SOURCE_UNSPECIFIED") { out = ::tokuly::geo::v1::PlaceSuggestionSource::PLACE_SUGGESTION_SOURCE_UNSPECIFIED; return; }
    if (name == "PLACE_SUGGESTION_SOURCE_STAYS") { out = ::tokuly::geo::v1::PlaceSuggestionSource::PLACE_SUGGESTION_SOURCE_STAYS; return; }
    if (name == "PLACE_SUGGESTION_SOURCE_IMPORT") { out = ::tokuly::geo::v1::PlaceSuggestionSource::PLACE_SUGGESTION_SOURCE_IMPORT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::PlaceSuggestionSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::RegionKind value) {
  switch (value) {
    case ::tokuly::geo::v1::RegionKind::REGION_KIND_UNSPECIFIED: return ::tokuly::Json("REGION_KIND_UNSPECIFIED");
    case ::tokuly::geo::v1::RegionKind::REGION_KIND_WORLD: return ::tokuly::Json("REGION_KIND_WORLD");
    case ::tokuly::geo::v1::RegionKind::REGION_KIND_COUNTRY: return ::tokuly::Json("REGION_KIND_COUNTRY");
    case ::tokuly::geo::v1::RegionKind::REGION_KIND_ADMIN1: return ::tokuly::Json("REGION_KIND_ADMIN1");
    case ::tokuly::geo::v1::RegionKind::REGION_KIND_CITY: return ::tokuly::Json("REGION_KIND_CITY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RegionKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REGION_KIND_UNSPECIFIED") { out = ::tokuly::geo::v1::RegionKind::REGION_KIND_UNSPECIFIED; return; }
    if (name == "REGION_KIND_WORLD") { out = ::tokuly::geo::v1::RegionKind::REGION_KIND_WORLD; return; }
    if (name == "REGION_KIND_COUNTRY") { out = ::tokuly::geo::v1::RegionKind::REGION_KIND_COUNTRY; return; }
    if (name == "REGION_KIND_ADMIN1") { out = ::tokuly::geo::v1::RegionKind::REGION_KIND_ADMIN1; return; }
    if (name == "REGION_KIND_CITY") { out = ::tokuly::geo::v1::RegionKind::REGION_KIND_CITY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::RegionKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::TravelMode value) {
  switch (value) {
    case ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_UNSPECIFIED: return ::tokuly::Json("TRAVEL_MODE_UNSPECIFIED");
    case ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_WALK: return ::tokuly::Json("TRAVEL_MODE_WALK");
    case ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_BICYCLE: return ::tokuly::Json("TRAVEL_MODE_BICYCLE");
    case ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_DRIVE: return ::tokuly::Json("TRAVEL_MODE_DRIVE");
    case ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_TRANSIT: return ::tokuly::Json("TRAVEL_MODE_TRANSIT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::TravelMode& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TRAVEL_MODE_UNSPECIFIED") { out = ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_UNSPECIFIED; return; }
    if (name == "TRAVEL_MODE_WALK") { out = ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_WALK; return; }
    if (name == "TRAVEL_MODE_BICYCLE") { out = ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_BICYCLE; return; }
    if (name == "TRAVEL_MODE_DRIVE") { out = ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_DRIVE; return; }
    if (name == "TRAVEL_MODE_TRANSIT") { out = ::tokuly::geo::v1::TravelMode::TRAVEL_MODE_TRANSIT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::TravelMode>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::geo::v1::TripStatus value) {
  switch (value) {
    case ::tokuly::geo::v1::TripStatus::TRIP_STATUS_UNSPECIFIED: return ::tokuly::Json("TRIP_STATUS_UNSPECIFIED");
    case ::tokuly::geo::v1::TripStatus::TRIP_STATUS_ACTIVE: return ::tokuly::Json("TRIP_STATUS_ACTIVE");
    case ::tokuly::geo::v1::TripStatus::TRIP_STATUS_ARRIVED: return ::tokuly::Json("TRIP_STATUS_ARRIVED");
    case ::tokuly::geo::v1::TripStatus::TRIP_STATUS_CANCELLED: return ::tokuly::Json("TRIP_STATUS_CANCELLED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::TripStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TRIP_STATUS_UNSPECIFIED") { out = ::tokuly::geo::v1::TripStatus::TRIP_STATUS_UNSPECIFIED; return; }
    if (name == "TRIP_STATUS_ACTIVE") { out = ::tokuly::geo::v1::TripStatus::TRIP_STATUS_ACTIVE; return; }
    if (name == "TRIP_STATUS_ARRIVED") { out = ::tokuly::geo::v1::TripStatus::TRIP_STATUS_ARRIVED; return; }
    if (name == "TRIP_STATUS_CANCELLED") { out = ::tokuly::geo::v1::TripStatus::TRIP_STATUS_CANCELLED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::geo::v1::TripStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ActivityDistance& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.activity) != 0) obj["activity"] = toJsonValue(value.activity);
  if (value.distance_meters != 0) obj["distanceMeters"] = toJsonValue(value.distance_meters);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ActivityDistance& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("activity")) fromJsonValue(json["activity"], out.activity);
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
}
inline bool operator==(const ::tokuly::geo::v1::ActivityDistance& a, const ::tokuly::geo::v1::ActivityDistance& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ActivityDistance& a, const ::tokuly::geo::v1::ActivityDistance& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CancelImportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.import_id.empty()) obj["importId"] = toJsonValue(value.import_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CancelImportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("importId")) fromJsonValue(json["importId"], out.import_id);
}
inline bool operator==(const ::tokuly::geo::v1::CancelImportRequest& a, const ::tokuly::geo::v1::CancelImportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CancelImportRequest& a, const ::tokuly::geo::v1::CancelImportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CancelImportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.import) obj["import"] = toJsonValue(*value.import);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CancelImportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("import")) fromJsonValue(json["import"], out.import);
}
inline bool operator==(const ::tokuly::geo::v1::CancelImportResponse& a, const ::tokuly::geo::v1::CancelImportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CancelImportResponse& a, const ::tokuly::geo::v1::CancelImportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CheckInRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (!value.with_user_ids.empty()) obj["withUserIds"] = toJsonValue(value.with_user_ids);
  if (auto* alt = std::get_if<::tokuly::geo::v1::CheckInRequest::Oneof_where_place_id>(&value.where)) {
    obj["placeId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::CheckInRequest::Oneof_where_position>(&value.where)) {
    if (alt->value) obj["position"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CheckInRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("withUserIds")) fromJsonValue(json["withUserIds"], out.with_user_ids);
  if (json.contains("placeId")) {
    ::tokuly::geo::v1::CheckInRequest::Oneof_where_place_id alt;
    fromJsonValue(json["placeId"], alt.value);
    out.where = std::move(alt);
  }
  if (json.contains("position")) {
    auto tmp = std::make_unique<::tokuly::common::v1::LatLng>();
    fromJsonValue(json["position"], *tmp);
    out.where = ::tokuly::geo::v1::CheckInRequest::Oneof_where_position{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::geo::v1::CheckInRequest& a, const ::tokuly::geo::v1::CheckInRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CheckInRequest& a, const ::tokuly::geo::v1::CheckInRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CheckInResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.visit) obj["visit"] = toJsonValue(*value.visit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CheckInResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("visit")) fromJsonValue(json["visit"], out.visit);
}
inline bool operator==(const ::tokuly::geo::v1::CheckInResponse& a, const ::tokuly::geo::v1::CheckInResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CheckInResponse& a, const ::tokuly::geo::v1::CheckInResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreateLiveShareRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreateLiveShareRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
}
inline bool operator==(const ::tokuly::geo::v1::CreateLiveShareRequest& a, const ::tokuly::geo::v1::CreateLiveShareRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CreateLiveShareRequest& a, const ::tokuly::geo::v1::CreateLiveShareRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreateLiveShareResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.share) obj["share"] = toJsonValue(*value.share);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreateLiveShareResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("share")) fromJsonValue(json["share"], out.share);
}
inline bool operator==(const ::tokuly::geo::v1::CreateLiveShareResponse& a, const ::tokuly::geo::v1::CreateLiveShareResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CreateLiveShareResponse& a, const ::tokuly::geo::v1::CreateLiveShareResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreatePlaceAlertRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subject_user_id.empty()) obj["subjectUserId"] = toJsonValue(value.subject_user_id);
  if (value.radius_meters != 0) obj["radiusMeters"] = toJsonValue(value.radius_meters);
  if (!value.place_name.empty()) obj["placeName"] = toJsonValue(value.place_name);
  if (static_cast<int32_t>(value.trigger) != 0) obj["trigger"] = toJsonValue(value.trigger);
  if (value.recurring != 0) obj["recurring"] = toJsonValue(value.recurring);
  if (auto* alt = std::get_if<::tokuly::geo::v1::CreatePlaceAlertRequest::Oneof_where_place_id>(&value.where)) {
    obj["placeId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::CreatePlaceAlertRequest::Oneof_where_center>(&value.where)) {
    if (alt->value) obj["center"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::CreatePlaceAlertRequest::Oneof_where_subject_place_label>(&value.where)) {
    obj["subjectPlaceLabel"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreatePlaceAlertRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subjectUserId")) fromJsonValue(json["subjectUserId"], out.subject_user_id);
  if (json.contains("radiusMeters")) fromJsonValue(json["radiusMeters"], out.radius_meters);
  if (json.contains("placeName")) fromJsonValue(json["placeName"], out.place_name);
  if (json.contains("trigger")) fromJsonValue(json["trigger"], out.trigger);
  if (json.contains("recurring")) fromJsonValue(json["recurring"], out.recurring);
  if (json.contains("placeId")) {
    ::tokuly::geo::v1::CreatePlaceAlertRequest::Oneof_where_place_id alt;
    fromJsonValue(json["placeId"], alt.value);
    out.where = std::move(alt);
  }
  if (json.contains("center")) {
    auto tmp = std::make_unique<::tokuly::common::v1::LatLng>();
    fromJsonValue(json["center"], *tmp);
    out.where = ::tokuly::geo::v1::CreatePlaceAlertRequest::Oneof_where_center{std::move(tmp)};
  }
  if (json.contains("subjectPlaceLabel")) {
    ::tokuly::geo::v1::CreatePlaceAlertRequest::Oneof_where_subject_place_label alt;
    fromJsonValue(json["subjectPlaceLabel"], alt.value);
    out.where = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::geo::v1::CreatePlaceAlertRequest& a, const ::tokuly::geo::v1::CreatePlaceAlertRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CreatePlaceAlertRequest& a, const ::tokuly::geo::v1::CreatePlaceAlertRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreatePlaceAlertResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.alert) obj["alert"] = toJsonValue(*value.alert);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreatePlaceAlertResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("alert")) fromJsonValue(json["alert"], out.alert);
}
inline bool operator==(const ::tokuly::geo::v1::CreatePlaceAlertResponse& a, const ::tokuly::geo::v1::CreatePlaceAlertResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CreatePlaceAlertResponse& a, const ::tokuly::geo::v1::CreatePlaceAlertResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreatePlaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (static_cast<int32_t>(value.label) != 0) obj["label"] = toJsonValue(value.label);
  if (value.center) obj["center"] = toJsonValue(*value.center);
  if (value.radius_meters != 0) obj["radiusMeters"] = toJsonValue(value.radius_meters);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (!value.photo_asset_id.empty()) obj["photoAssetId"] = toJsonValue(value.photo_asset_id);
  if (!value.suggestion_id.empty()) obj["suggestionId"] = toJsonValue(value.suggestion_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreatePlaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
  if (json.contains("radiusMeters")) fromJsonValue(json["radiusMeters"], out.radius_meters);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("photoAssetId")) fromJsonValue(json["photoAssetId"], out.photo_asset_id);
  if (json.contains("suggestionId")) fromJsonValue(json["suggestionId"], out.suggestion_id);
}
inline bool operator==(const ::tokuly::geo::v1::CreatePlaceRequest& a, const ::tokuly::geo::v1::CreatePlaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CreatePlaceRequest& a, const ::tokuly::geo::v1::CreatePlaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::CreatePlaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.place) obj["place"] = toJsonValue(*value.place);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::CreatePlaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
}
inline bool operator==(const ::tokuly::geo::v1::CreatePlaceResponse& a, const ::tokuly::geo::v1::CreatePlaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::CreatePlaceResponse& a, const ::tokuly::geo::v1::CreatePlaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DayMemo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.photos.empty()) obj["photos"] = toJsonValue(value.photos);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DayMemo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("photos")) fromJsonValue(json["photos"], out.photos);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::geo::v1::DayMemo& a, const ::tokuly::geo::v1::DayMemo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DayMemo& a, const ::tokuly::geo::v1::DayMemo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DaySummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.distance_meters != 0) obj["distanceMeters"] = toJsonValue(value.distance_meters);
  if (value.visit_count != 0) obj["visitCount"] = toJsonValue(value.visit_count);
  if (value.new_cell_count != 0) obj["newCellCount"] = toJsonValue(value.new_cell_count);
  if (value.has_memo != 0) obj["hasMemo"] = toJsonValue(value.has_memo);
  if (value.thumbnail) obj["thumbnail"] = toJsonValue(*value.thumbnail);
  if (!value.top_locality.empty()) obj["topLocality"] = toJsonValue(value.top_locality);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DaySummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("visitCount")) fromJsonValue(json["visitCount"], out.visit_count);
  if (json.contains("newCellCount")) fromJsonValue(json["newCellCount"], out.new_cell_count);
  if (json.contains("hasMemo")) fromJsonValue(json["hasMemo"], out.has_memo);
  if (json.contains("thumbnail")) fromJsonValue(json["thumbnail"], out.thumbnail);
  if (json.contains("topLocality")) fromJsonValue(json["topLocality"], out.top_locality);
}
inline bool operator==(const ::tokuly::geo::v1::DaySummary& a, const ::tokuly::geo::v1::DaySummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DaySummary& a, const ::tokuly::geo::v1::DaySummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeleteHistoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  if (value.include_footprints != 0) obj["includeFootprints"] = toJsonValue(value.include_footprints);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeleteHistoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("includeFootprints")) fromJsonValue(json["includeFootprints"], out.include_footprints);
}
inline bool operator==(const ::tokuly::geo::v1::DeleteHistoryRequest& a, const ::tokuly::geo::v1::DeleteHistoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DeleteHistoryRequest& a, const ::tokuly::geo::v1::DeleteHistoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeleteHistoryResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeleteHistoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::DeleteHistoryResponse& a, const ::tokuly::geo::v1::DeleteHistoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DeleteHistoryResponse& a, const ::tokuly::geo::v1::DeleteHistoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeletePlaceAlertRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.alert_id.empty()) obj["alertId"] = toJsonValue(value.alert_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeletePlaceAlertRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("alertId")) fromJsonValue(json["alertId"], out.alert_id);
}
inline bool operator==(const ::tokuly::geo::v1::DeletePlaceAlertRequest& a, const ::tokuly::geo::v1::DeletePlaceAlertRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DeletePlaceAlertRequest& a, const ::tokuly::geo::v1::DeletePlaceAlertRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeletePlaceAlertResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeletePlaceAlertResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::DeletePlaceAlertResponse& a, const ::tokuly::geo::v1::DeletePlaceAlertResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DeletePlaceAlertResponse& a, const ::tokuly::geo::v1::DeletePlaceAlertResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeletePlaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.place_id.empty()) obj["placeId"] = toJsonValue(value.place_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeletePlaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("placeId")) fromJsonValue(json["placeId"], out.place_id);
}
inline bool operator==(const ::tokuly::geo::v1::DeletePlaceRequest& a, const ::tokuly::geo::v1::DeletePlaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DeletePlaceRequest& a, const ::tokuly::geo::v1::DeletePlaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DeletePlaceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DeletePlaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::DeletePlaceResponse& a, const ::tokuly::geo::v1::DeletePlaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DeletePlaceResponse& a, const ::tokuly::geo::v1::DeletePlaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Destination& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.resolved) obj["resolved"] = toJsonValue(*value.resolved);
  if (auto* alt = std::get_if<::tokuly::geo::v1::Destination::Oneof_target_user_id>(&value.target)) {
    obj["userId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::Destination::Oneof_target_place_id>(&value.target)) {
    obj["placeId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::Destination::Oneof_target_position>(&value.target)) {
    if (alt->value) obj["position"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Destination& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("resolved")) fromJsonValue(json["resolved"], out.resolved);
  if (json.contains("userId")) {
    ::tokuly::geo::v1::Destination::Oneof_target_user_id alt;
    fromJsonValue(json["userId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("placeId")) {
    ::tokuly::geo::v1::Destination::Oneof_target_place_id alt;
    fromJsonValue(json["placeId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("position")) {
    auto tmp = std::make_unique<::tokuly::common::v1::LatLng>();
    fromJsonValue(json["position"], *tmp);
    out.target = ::tokuly::geo::v1::Destination::Oneof_target_position{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::geo::v1::Destination& a, const ::tokuly::geo::v1::Destination& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Destination& a, const ::tokuly::geo::v1::Destination& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DirectionStep& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.instruction.empty()) obj["instruction"] = toJsonValue(value.instruction);
  if (value.distance_meters != 0) obj["distanceMeters"] = toJsonValue(value.distance_meters);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DirectionStep& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("instruction")) fromJsonValue(json["instruction"], out.instruction);
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
}
inline bool operator==(const ::tokuly::geo::v1::DirectionStep& a, const ::tokuly::geo::v1::DirectionStep& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DirectionStep& a, const ::tokuly::geo::v1::DirectionStep& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.suggestion_id.empty()) obj["suggestionId"] = toJsonValue(value.suggestion_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DismissPlaceSuggestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("suggestionId")) fromJsonValue(json["suggestionId"], out.suggestion_id);
}
inline bool operator==(const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& a, const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& a, const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::DismissPlaceSuggestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& a, const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& a, const ::tokuly::geo::v1::DismissPlaceSuggestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::EndTripRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.trip_id.empty()) obj["tripId"] = toJsonValue(value.trip_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::EndTripRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tripId")) fromJsonValue(json["tripId"], out.trip_id);
}
inline bool operator==(const ::tokuly::geo::v1::EndTripRequest& a, const ::tokuly::geo::v1::EndTripRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::EndTripRequest& a, const ::tokuly::geo::v1::EndTripRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::EndTripResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.trip) obj["trip"] = toJsonValue(*value.trip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::EndTripResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("trip")) fromJsonValue(json["trip"], out.trip);
}
inline bool operator==(const ::tokuly::geo::v1::EndTripResponse& a, const ::tokuly::geo::v1::EndTripResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::EndTripResponse& a, const ::tokuly::geo::v1::EndTripResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::FootprintProgress& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.new_cells.empty()) obj["newCells"] = toJsonValue(value.new_cells);
  if (value.total_cell_count != 0) obj["totalCellCount"] = toJsonValue(value.total_cell_count);
  if (value.new_region) obj["newRegion"] = toJsonValue(*value.new_region);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::FootprintProgress& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("newCells")) fromJsonValue(json["newCells"], out.new_cells);
  if (json.contains("totalCellCount")) fromJsonValue(json["totalCellCount"], out.total_cell_count);
  if (json.contains("newRegion")) fromJsonValue(json["newRegion"], out.new_region);
}
inline bool operator==(const ::tokuly::geo::v1::FootprintProgress& a, const ::tokuly::geo::v1::FootprintProgress& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::FootprintProgress& a, const ::tokuly::geo::v1::FootprintProgress& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::FriendLocation& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.position) obj["position"] = toJsonValue(*value.position);
  if (value.accuracy_meters != 0) obj["accuracyMeters"] = toJsonValue(value.accuracy_meters);
  if (value.speed_mps != 0) obj["speedMps"] = toJsonValue(value.speed_mps);
  if (value.heading_degrees != 0) obj["headingDegrees"] = toJsonValue(value.heading_degrees);
  if (value.recorded_at.seconds != 0 || value.recorded_at.nanos != 0) obj["recordedAt"] = toJsonValue(value.recorded_at);
  if (value.battery_percent) obj["batteryPercent"] = toJsonValue(*value.battery_percent);
  if (value.charging != 0) obj["charging"] = toJsonValue(value.charging);
  if (static_cast<int32_t>(value.activity) != 0) obj["activity"] = toJsonValue(value.activity);
  if (static_cast<int32_t>(value.precision) != 0) obj["precision"] = toJsonValue(value.precision);
  if (value.stationary_since.seconds != 0 || value.stationary_since.nanos != 0) obj["stationarySince"] = toJsonValue(value.stationary_since);
  if (static_cast<int32_t>(value.place_label) != 0) obj["placeLabel"] = toJsonValue(value.place_label);
  if (!value.place_name.empty()) obj["placeName"] = toJsonValue(value.place_name);
  if (!value.place_emoji.empty()) obj["placeEmoji"] = toJsonValue(value.place_emoji);
  if (!value.locality.empty()) obj["locality"] = toJsonValue(value.locality);
  if (!value.country_code.empty()) obj["countryCode"] = toJsonValue(value.country_code);
  if (value.online != 0) obj["online"] = toJsonValue(value.online);
  if (value.sleeping != 0) obj["sleeping"] = toJsonValue(value.sleeping);
  if (value.sleeping_since.seconds != 0 || value.sleeping_since.nanos != 0) obj["sleepingSince"] = toJsonValue(value.sleeping_since);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  if (value.temperature_celsius) obj["temperatureCelsius"] = toJsonValue(*value.temperature_celsius);
  if (!value.weather_icon.empty()) obj["weatherIcon"] = toJsonValue(value.weather_icon);
  if (value.status) obj["status"] = toJsonValue(*value.status);
  if (!value.trip_id.empty()) obj["tripId"] = toJsonValue(value.trip_id);
  if (value.sharing_paused != 0) obj["sharingPaused"] = toJsonValue(value.sharing_paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::FriendLocation& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("position")) fromJsonValue(json["position"], out.position);
  if (json.contains("accuracyMeters")) fromJsonValue(json["accuracyMeters"], out.accuracy_meters);
  if (json.contains("speedMps")) fromJsonValue(json["speedMps"], out.speed_mps);
  if (json.contains("headingDegrees")) fromJsonValue(json["headingDegrees"], out.heading_degrees);
  if (json.contains("recordedAt")) fromJsonValue(json["recordedAt"], out.recorded_at);
  if (json.contains("batteryPercent")) fromJsonValue(json["batteryPercent"], out.battery_percent);
  if (json.contains("charging")) fromJsonValue(json["charging"], out.charging);
  if (json.contains("activity")) fromJsonValue(json["activity"], out.activity);
  if (json.contains("precision")) fromJsonValue(json["precision"], out.precision);
  if (json.contains("stationarySince")) fromJsonValue(json["stationarySince"], out.stationary_since);
  if (json.contains("placeLabel")) fromJsonValue(json["placeLabel"], out.place_label);
  if (json.contains("placeName")) fromJsonValue(json["placeName"], out.place_name);
  if (json.contains("placeEmoji")) fromJsonValue(json["placeEmoji"], out.place_emoji);
  if (json.contains("locality")) fromJsonValue(json["locality"], out.locality);
  if (json.contains("countryCode")) fromJsonValue(json["countryCode"], out.country_code);
  if (json.contains("online")) fromJsonValue(json["online"], out.online);
  if (json.contains("sleeping")) fromJsonValue(json["sleeping"], out.sleeping);
  if (json.contains("sleepingSince")) fromJsonValue(json["sleepingSince"], out.sleeping_since);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
  if (json.contains("temperatureCelsius")) fromJsonValue(json["temperatureCelsius"], out.temperature_celsius);
  if (json.contains("weatherIcon")) fromJsonValue(json["weatherIcon"], out.weather_icon);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("tripId")) fromJsonValue(json["tripId"], out.trip_id);
  if (json.contains("sharingPaused")) fromJsonValue(json["sharingPaused"], out.sharing_paused);
}
inline bool operator==(const ::tokuly::geo::v1::FriendLocation& a, const ::tokuly::geo::v1::FriendLocation& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::FriendLocation& a, const ::tokuly::geo::v1::FriendLocation& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Gathering& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.center) obj["center"] = toJsonValue(*value.center);
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (!value.place_name.empty()) obj["placeName"] = toJsonValue(value.place_name);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.at_private_place != 0) obj["atPrivatePlace"] = toJsonValue(value.at_private_place);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Gathering& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("placeName")) fromJsonValue(json["placeName"], out.place_name);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("atPrivatePlace")) fromJsonValue(json["atPrivatePlace"], out.at_private_place);
}
inline bool operator==(const ::tokuly::geo::v1::Gathering& a, const ::tokuly::geo::v1::Gathering& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Gathering& a, const ::tokuly::geo::v1::Gathering& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GatheringMember& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.arrived_at.seconds != 0 || value.arrived_at.nanos != 0) obj["arrivedAt"] = toJsonValue(value.arrived_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GatheringMember& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("arrivedAt")) fromJsonValue(json["arrivedAt"], out.arrived_at);
}
inline bool operator==(const ::tokuly::geo::v1::GatheringMember& a, const ::tokuly::geo::v1::GatheringMember& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GatheringMember& a, const ::tokuly::geo::v1::GatheringMember& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GeoEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.removal_sequence != 0) obj["removalSequence"] = toJsonValue(value.removal_sequence);
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_location>(&value.event)) {
    if (alt->value) obj["location"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_location_removed_user_id>(&value.event)) {
    obj["locationRemovedUserId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_gathering_updated>(&value.event)) {
    if (alt->value) obj["gatheringUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_gathering_ended_id>(&value.event)) {
    obj["gatheringEndedId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_trip_updated>(&value.event)) {
    if (alt->value) obj["tripUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_place_alert_updated>(&value.event)) {
    if (alt->value) obj["placeAlertUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_place_alert_fired>(&value.event)) {
    if (alt->value) obj["placeAlertFired"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_sos_updated>(&value.event)) {
    if (alt->value) obj["sosUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_visit>(&value.event)) {
    if (alt->value) obj["visit"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::GeoEvent::Oneof_event_footprint_progress>(&value.event)) {
    if (alt->value) obj["footprintProgress"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GeoEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("removalSequence")) fromJsonValue(json["removalSequence"], out.removal_sequence);
  if (json.contains("location")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::FriendLocation>();
    fromJsonValue(json["location"], *tmp);
    out.event = ::tokuly::geo::v1::GeoEvent::Oneof_event_location{std::move(tmp)};
  }
  if (json.contains("locationRemovedUserId")) {
    ::tokuly::geo::v1::GeoEvent::Oneof_event_location_removed_user_id alt;
    fromJsonValue(json["locationRemovedUserId"], alt.value);
    out.event = std::move(alt);
  }
  if (json.contains("gatheringUpdated")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::Gathering>();
    fromJsonValue(json["gatheringUpdated"], *tmp);
    out.event = ::tokuly::geo::v1::GeoEvent::Oneof_event_gathering_updated{std::move(tmp)};
  }
  if (json.contains("gatheringEndedId")) {
    ::tokuly::geo::v1::GeoEvent::Oneof_event_gathering_ended_id alt;
    fromJsonValue(json["gatheringEndedId"], alt.value);
    out.event = std::move(alt);
  }
  if (json.contains("tripUpdated")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::Trip>();
    fromJsonValue(json["tripUpdated"], *tmp);
    out.event = ::tokuly::geo::v1::GeoEvent::Oneof_event_trip_updated{std::move(tmp)};
  }
  if (json.contains("placeAlertUpdated")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::PlaceAlert>();
    fromJsonValue(json["placeAlertUpdated"], *tmp);
    out.event = ::tokuly::geo::v1::GeoEvent::Oneof_event_place_alert_updated{std::move(tmp)};
  }
  if (json.contains("placeAlertFired")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::PlaceAlertFired>();
    fromJsonValue(json["placeAlertFired"], *tmp);
    out.event = ::tokuly::geo::v1::GeoEvent::Oneof_event_place_alert_fired{std::move(tmp)};
  }
  if (json.contains("sosUpdated")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::Sos>();
    fromJsonValue(json["sosUpdated"], *tmp);
    out.event = ::tokuly::geo::v1::GeoEvent::Oneof_event_sos_updated{std::move(tmp)};
  }
  if (json.contains("visit")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::VisitEvent>();
    fromJsonValue(json["visit"], *tmp);
    out.event = ::tokuly::geo::v1::GeoEvent::Oneof_event_visit{std::move(tmp)};
  }
  if (json.contains("footprintProgress")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::FootprintProgress>();
    fromJsonValue(json["footprintProgress"], *tmp);
    out.event = ::tokuly::geo::v1::GeoEvent::Oneof_event_footprint_progress{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::geo::v1::GeoEvent& a, const ::tokuly::geo::v1::GeoEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GeoEvent& a, const ::tokuly::geo::v1::GeoEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GeocodeResult& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.locality.empty()) obj["locality"] = toJsonValue(value.locality);
  if (!value.region.empty()) obj["region"] = toJsonValue(value.region);
  if (!value.country.empty()) obj["country"] = toJsonValue(value.country);
  if (!value.country_code.empty()) obj["countryCode"] = toJsonValue(value.country_code);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GeocodeResult& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("locality")) fromJsonValue(json["locality"], out.locality);
  if (json.contains("region")) fromJsonValue(json["region"], out.region);
  if (json.contains("country")) fromJsonValue(json["country"], out.country);
  if (json.contains("countryCode")) fromJsonValue(json["countryCode"], out.country_code);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
}
inline bool operator==(const ::tokuly::geo::v1::GeocodeResult& a, const ::tokuly::geo::v1::GeocodeResult& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GeocodeResult& a, const ::tokuly::geo::v1::GeocodeResult& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetActiveSosRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetActiveSosRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::GetActiveSosRequest& a, const ::tokuly::geo::v1::GetActiveSosRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetActiveSosRequest& a, const ::tokuly::geo::v1::GetActiveSosRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetActiveSosResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.mine) obj["mine"] = toJsonValue(*value.mine);
  if (!value.friends.empty()) obj["friends"] = toJsonValue(value.friends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetActiveSosResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mine")) fromJsonValue(json["mine"], out.mine);
  if (json.contains("friends")) fromJsonValue(json["friends"], out.friends);
}
inline bool operator==(const ::tokuly::geo::v1::GetActiveSosResponse& a, const ::tokuly::geo::v1::GetActiveSosResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetActiveSosResponse& a, const ::tokuly::geo::v1::GetActiveSosResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetCellsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.bounds) obj["bounds"] = toJsonValue(*value.bounds);
  if (value.zoom != 0) obj["zoom"] = toJsonValue(value.zoom);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetCellsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("bounds")) fromJsonValue(json["bounds"], out.bounds);
  if (json.contains("zoom")) fromJsonValue(json["zoom"], out.zoom);
}
inline bool operator==(const ::tokuly::geo::v1::GetCellsRequest& a, const ::tokuly::geo::v1::GetCellsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetCellsRequest& a, const ::tokuly::geo::v1::GetCellsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetCellsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.cells.empty()) obj["cells"] = toJsonValue(value.cells);
  if (value.resolution != 0) obj["resolution"] = toJsonValue(value.resolution);
  if (value.truncated != 0) obj["truncated"] = toJsonValue(value.truncated);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetCellsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("cells")) fromJsonValue(json["cells"], out.cells);
  if (json.contains("resolution")) fromJsonValue(json["resolution"], out.resolution);
  if (json.contains("truncated")) fromJsonValue(json["truncated"], out.truncated);
}
inline bool operator==(const ::tokuly::geo::v1::GetCellsResponse& a, const ::tokuly::geo::v1::GetCellsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetCellsResponse& a, const ::tokuly::geo::v1::GetCellsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetDayRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetDayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
}
inline bool operator==(const ::tokuly::geo::v1::GetDayRequest& a, const ::tokuly::geo::v1::GetDayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetDayRequest& a, const ::tokuly::geo::v1::GetDayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetDayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  if (!value.path_polyline.empty()) obj["pathPolyline"] = toJsonValue(value.path_polyline);
  if (!value.visits.empty()) obj["visits"] = toJsonValue(value.visits);
  if (!value.friends_met.empty()) obj["friendsMet"] = toJsonValue(value.friends_met);
  if (value.memo) obj["memo"] = toJsonValue(*value.memo);
  if (value.bounds) obj["bounds"] = toJsonValue(*value.bounds);
  if (value.max_speed_mps != 0) obj["maxSpeedMps"] = toJsonValue(value.max_speed_mps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetDayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("pathPolyline")) fromJsonValue(json["pathPolyline"], out.path_polyline);
  if (json.contains("visits")) fromJsonValue(json["visits"], out.visits);
  if (json.contains("friendsMet")) fromJsonValue(json["friendsMet"], out.friends_met);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("bounds")) fromJsonValue(json["bounds"], out.bounds);
  if (json.contains("maxSpeedMps")) fromJsonValue(json["maxSpeedMps"], out.max_speed_mps);
}
inline bool operator==(const ::tokuly::geo::v1::GetDayResponse& a, const ::tokuly::geo::v1::GetDayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetDayResponse& a, const ::tokuly::geo::v1::GetDayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetDirectionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.origin) obj["origin"] = toJsonValue(*value.origin);
  if (value.destination) obj["destination"] = toJsonValue(*value.destination);
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetDirectionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("origin")) fromJsonValue(json["origin"], out.origin);
  if (json.contains("destination")) fromJsonValue(json["destination"], out.destination);
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
}
inline bool operator==(const ::tokuly::geo::v1::GetDirectionsRequest& a, const ::tokuly::geo::v1::GetDirectionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetDirectionsRequest& a, const ::tokuly::geo::v1::GetDirectionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetDirectionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.distance_meters != 0) obj["distanceMeters"] = toJsonValue(value.distance_meters);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (!value.polyline.empty()) obj["polyline"] = toJsonValue(value.polyline);
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  if (!value.steps.empty()) obj["steps"] = toJsonValue(value.steps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetDirectionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("polyline")) fromJsonValue(json["polyline"], out.polyline);
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("steps")) fromJsonValue(json["steps"], out.steps);
}
inline bool operator==(const ::tokuly::geo::v1::GetDirectionsResponse& a, const ::tokuly::geo::v1::GetDirectionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetDirectionsResponse& a, const ::tokuly::geo::v1::GetDirectionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetFootprintStatsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.at) obj["at"] = toJsonValue(*value.at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetFootprintStatsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("at")) fromJsonValue(json["at"], out.at);
}
inline bool operator==(const ::tokuly::geo::v1::GetFootprintStatsRequest& a, const ::tokuly::geo::v1::GetFootprintStatsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetFootprintStatsRequest& a, const ::tokuly::geo::v1::GetFootprintStatsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetFootprintStatsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.world) obj["world"] = toJsonValue(*value.world);
  if (!value.regions.empty()) obj["regions"] = toJsonValue(value.regions);
  if (value.total_cell_count != 0) obj["totalCellCount"] = toJsonValue(value.total_cell_count);
  if (value.country_count != 0) obj["countryCount"] = toJsonValue(value.country_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetFootprintStatsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("world")) fromJsonValue(json["world"], out.world);
  if (json.contains("regions")) fromJsonValue(json["regions"], out.regions);
  if (json.contains("totalCellCount")) fromJsonValue(json["totalCellCount"], out.total_cell_count);
  if (json.contains("countryCount")) fromJsonValue(json["countryCount"], out.country_count);
}
inline bool operator==(const ::tokuly::geo::v1::GetFootprintStatsResponse& a, const ::tokuly::geo::v1::GetFootprintStatsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetFootprintStatsResponse& a, const ::tokuly::geo::v1::GetFootprintStatsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetGhostSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetGhostSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::GetGhostSettingsRequest& a, const ::tokuly::geo::v1::GetGhostSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetGhostSettingsRequest& a, const ::tokuly::geo::v1::GetGhostSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetGhostSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.everyone) obj["everyone"] = toJsonValue(*value.everyone);
  if (!value.overrides.empty()) obj["overrides"] = toJsonValue(value.overrides);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetGhostSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("everyone")) fromJsonValue(json["everyone"], out.everyone);
  if (json.contains("overrides")) fromJsonValue(json["overrides"], out.overrides);
}
inline bool operator==(const ::tokuly::geo::v1::GetGhostSettingsResponse& a, const ::tokuly::geo::v1::GetGhostSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetGhostSettingsResponse& a, const ::tokuly::geo::v1::GetGhostSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (value.value) obj["value"] = toJsonValue(*value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& a, const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& a, const ::tokuly::geo::v1::GetGhostSettingsResponse::OverridesEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetImportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.import_id.empty()) obj["importId"] = toJsonValue(value.import_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetImportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("importId")) fromJsonValue(json["importId"], out.import_id);
}
inline bool operator==(const ::tokuly::geo::v1::GetImportRequest& a, const ::tokuly::geo::v1::GetImportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetImportRequest& a, const ::tokuly::geo::v1::GetImportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetImportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.import) obj["import"] = toJsonValue(*value.import);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetImportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("import")) fromJsonValue(json["import"], out.import);
}
inline bool operator==(const ::tokuly::geo::v1::GetImportResponse& a, const ::tokuly::geo::v1::GetImportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetImportResponse& a, const ::tokuly::geo::v1::GetImportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetLeaderboardRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.region_id.empty()) obj["regionId"] = toJsonValue(value.region_id);
  if (static_cast<int32_t>(value.scope) != 0) obj["scope"] = toJsonValue(value.scope);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetLeaderboardRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("regionId")) fromJsonValue(json["regionId"], out.region_id);
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::geo::v1::GetLeaderboardRequest& a, const ::tokuly::geo::v1::GetLeaderboardRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetLeaderboardRequest& a, const ::tokuly::geo::v1::GetLeaderboardRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetLeaderboardResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.region) obj["region"] = toJsonValue(*value.region);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.me) obj["me"] = toJsonValue(*value.me);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetLeaderboardResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("region")) fromJsonValue(json["region"], out.region);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
}
inline bool operator==(const ::tokuly::geo::v1::GetLeaderboardResponse& a, const ::tokuly::geo::v1::GetLeaderboardResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetLeaderboardResponse& a, const ::tokuly::geo::v1::GetLeaderboardResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetLiveShareRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetLiveShareRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
}
inline bool operator==(const ::tokuly::geo::v1::GetLiveShareRequest& a, const ::tokuly::geo::v1::GetLiveShareRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetLiveShareRequest& a, const ::tokuly::geo::v1::GetLiveShareRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetLiveShareResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetLiveShareResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
}
inline bool operator==(const ::tokuly::geo::v1::GetLiveShareResponse& a, const ::tokuly::geo::v1::GetLiveShareResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetLiveShareResponse& a, const ::tokuly::geo::v1::GetLiveShareResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetMyLocationRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetMyLocationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::GetMyLocationRequest& a, const ::tokuly::geo::v1::GetMyLocationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetMyLocationRequest& a, const ::tokuly::geo::v1::GetMyLocationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetMyLocationResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (value.sharing != 0) obj["sharing"] = toJsonValue(value.sharing);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetMyLocationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("sharing")) fromJsonValue(json["sharing"], out.sharing);
}
inline bool operator==(const ::tokuly::geo::v1::GetMyLocationResponse& a, const ::tokuly::geo::v1::GetMyLocationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetMyLocationResponse& a, const ::tokuly::geo::v1::GetMyLocationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetPlaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.place_id.empty()) obj["placeId"] = toJsonValue(value.place_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetPlaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("placeId")) fromJsonValue(json["placeId"], out.place_id);
}
inline bool operator==(const ::tokuly::geo::v1::GetPlaceRequest& a, const ::tokuly::geo::v1::GetPlaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetPlaceRequest& a, const ::tokuly::geo::v1::GetPlaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetPlaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (!value.regulars.empty()) obj["regulars"] = toJsonValue(value.regulars);
  if (!value.friends_visited.empty()) obj["friendsVisited"] = toJsonValue(value.friends_visited);
  if (value.total_visit_count != 0) obj["totalVisitCount"] = toJsonValue(value.total_visit_count);
  if (!value.badges.empty()) obj["badges"] = toJsonValue(value.badges);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetPlaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("regulars")) fromJsonValue(json["regulars"], out.regulars);
  if (json.contains("friendsVisited")) fromJsonValue(json["friendsVisited"], out.friends_visited);
  if (json.contains("totalVisitCount")) fromJsonValue(json["totalVisitCount"], out.total_visit_count);
  if (json.contains("badges")) fromJsonValue(json["badges"], out.badges);
}
inline bool operator==(const ::tokuly::geo::v1::GetPlaceResponse& a, const ::tokuly::geo::v1::GetPlaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetPlaceResponse& a, const ::tokuly::geo::v1::GetPlaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetRecapRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.mark_seen != 0) obj["markSeen"] = toJsonValue(value.mark_seen);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetRecapRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("markSeen")) fromJsonValue(json["markSeen"], out.mark_seen);
}
inline bool operator==(const ::tokuly::geo::v1::GetRecapRequest& a, const ::tokuly::geo::v1::GetRecapRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetRecapRequest& a, const ::tokuly::geo::v1::GetRecapRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetRecapResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.since.seconds != 0 || value.since.nanos != 0) obj["since"] = toJsonValue(value.since);
  if (!value.new_cells.empty()) obj["newCells"] = toJsonValue(value.new_cells);
  if (value.new_cell_count != 0) obj["newCellCount"] = toJsonValue(value.new_cell_count);
  if (!value.regions.empty()) obj["regions"] = toJsonValue(value.regions);
  if (!value.new_regions.empty()) obj["newRegions"] = toJsonValue(value.new_regions);
  if (value.distance_meters != 0) obj["distanceMeters"] = toJsonValue(value.distance_meters);
  if (value.bounds) obj["bounds"] = toJsonValue(*value.bounds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetRecapResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("since")) fromJsonValue(json["since"], out.since);
  if (json.contains("newCells")) fromJsonValue(json["newCells"], out.new_cells);
  if (json.contains("newCellCount")) fromJsonValue(json["newCellCount"], out.new_cell_count);
  if (json.contains("regions")) fromJsonValue(json["regions"], out.regions);
  if (json.contains("newRegions")) fromJsonValue(json["newRegions"], out.new_regions);
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("bounds")) fromJsonValue(json["bounds"], out.bounds);
}
inline bool operator==(const ::tokuly::geo::v1::GetRecapResponse& a, const ::tokuly::geo::v1::GetRecapResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetRecapResponse& a, const ::tokuly::geo::v1::GetRecapResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetRouteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  if (value.max_points != 0) obj["maxPoints"] = toJsonValue(value.max_points);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetRouteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("maxPoints")) fromJsonValue(json["maxPoints"], out.max_points);
}
inline bool operator==(const ::tokuly::geo::v1::GetRouteRequest& a, const ::tokuly::geo::v1::GetRouteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetRouteRequest& a, const ::tokuly::geo::v1::GetRouteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetRouteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.points.empty()) obj["points"] = toJsonValue(value.points);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetRouteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("points")) fromJsonValue(json["points"], out.points);
}
inline bool operator==(const ::tokuly::geo::v1::GetRouteResponse& a, const ::tokuly::geo::v1::GetRouteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetRouteResponse& a, const ::tokuly::geo::v1::GetRouteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetStatsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetStatsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
}
inline bool operator==(const ::tokuly::geo::v1::GetStatsRequest& a, const ::tokuly::geo::v1::GetStatsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetStatsRequest& a, const ::tokuly::geo::v1::GetStatsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetStatsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.distance_meters != 0) obj["distanceMeters"] = toJsonValue(value.distance_meters);
  if (value.visit_count != 0) obj["visitCount"] = toJsonValue(value.visit_count);
  if (value.place_count != 0) obj["placeCount"] = toJsonValue(value.place_count);
  if (value.country_count != 0) obj["countryCount"] = toJsonValue(value.country_count);
  if (value.region_count != 0) obj["regionCount"] = toJsonValue(value.region_count);
  if (value.cell_count != 0) obj["cellCount"] = toJsonValue(value.cell_count);
  if (value.bump_count != 0) obj["bumpCount"] = toJsonValue(value.bump_count);
  if (value.nights_away != 0) obj["nightsAway"] = toJsonValue(value.nights_away);
  if (value.max_speed_mps != 0) obj["maxSpeedMps"] = toJsonValue(value.max_speed_mps);
  if (!value.by_activity.empty()) obj["byActivity"] = toJsonValue(value.by_activity);
  if (!value.country_codes.empty()) obj["countryCodes"] = toJsonValue(value.country_codes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetStatsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("visitCount")) fromJsonValue(json["visitCount"], out.visit_count);
  if (json.contains("placeCount")) fromJsonValue(json["placeCount"], out.place_count);
  if (json.contains("countryCount")) fromJsonValue(json["countryCount"], out.country_count);
  if (json.contains("regionCount")) fromJsonValue(json["regionCount"], out.region_count);
  if (json.contains("cellCount")) fromJsonValue(json["cellCount"], out.cell_count);
  if (json.contains("bumpCount")) fromJsonValue(json["bumpCount"], out.bump_count);
  if (json.contains("nightsAway")) fromJsonValue(json["nightsAway"], out.nights_away);
  if (json.contains("maxSpeedMps")) fromJsonValue(json["maxSpeedMps"], out.max_speed_mps);
  if (json.contains("byActivity")) fromJsonValue(json["byActivity"], out.by_activity);
  if (json.contains("countryCodes")) fromJsonValue(json["countryCodes"], out.country_codes);
}
inline bool operator==(const ::tokuly::geo::v1::GetStatsResponse& a, const ::tokuly::geo::v1::GetStatsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetStatsResponse& a, const ::tokuly::geo::v1::GetStatsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetTripRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.trip_id.empty()) obj["tripId"] = toJsonValue(value.trip_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetTripRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tripId")) fromJsonValue(json["tripId"], out.trip_id);
}
inline bool operator==(const ::tokuly::geo::v1::GetTripRequest& a, const ::tokuly::geo::v1::GetTripRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetTripRequest& a, const ::tokuly::geo::v1::GetTripRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GetTripResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.trip) obj["trip"] = toJsonValue(*value.trip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GetTripResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("trip")) fromJsonValue(json["trip"], out.trip);
}
inline bool operator==(const ::tokuly::geo::v1::GetTripResponse& a, const ::tokuly::geo::v1::GetTripResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GetTripResponse& a, const ::tokuly::geo::v1::GetTripResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::GhostSetting& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  if (value.since.seconds != 0 || value.since.nanos != 0) obj["since"] = toJsonValue(value.since);
  if (value.until.seconds != 0 || value.until.nanos != 0) obj["until"] = toJsonValue(value.until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::GhostSetting& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
  if (json.contains("since")) fromJsonValue(json["since"], out.since);
  if (json.contains("until")) fromJsonValue(json["until"], out.until);
}
inline bool operator==(const ::tokuly::geo::v1::GhostSetting& a, const ::tokuly::geo::v1::GhostSetting& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::GhostSetting& a, const ::tokuly::geo::v1::GhostSetting& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Import& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (!value.formats.empty()) obj["formats"] = toJsonValue(value.formats);
  if (value.shared != 0) obj["shared"] = toJsonValue(value.shared);
  if (!value.file_name.empty()) obj["fileName"] = toJsonValue(value.file_name);
  if (value.bytes_read != 0) obj["bytesRead"] = toJsonValue(value.bytes_read);
  if (value.bytes_total != 0) obj["bytesTotal"] = toJsonValue(value.bytes_total);
  if (value.points_read != 0) obj["pointsRead"] = toJsonValue(value.points_read);
  if (value.points_used != 0) obj["pointsUsed"] = toJsonValue(value.points_used);
  if (value.new_cell_count != 0) obj["newCellCount"] = toJsonValue(value.new_cell_count);
  if (value.new_country_count != 0) obj["newCountryCount"] = toJsonValue(value.new_country_count);
  if (value.new_admin1_count != 0) obj["newAdmin1Count"] = toJsonValue(value.new_admin1_count);
  if (value.suggestion_count != 0) obj["suggestionCount"] = toJsonValue(value.suggestion_count);
  if (value.oldest_at.seconds != 0 || value.oldest_at.nanos != 0) obj["oldestAt"] = toJsonValue(value.oldest_at);
  if (value.newest_at.seconds != 0 || value.newest_at.nanos != 0) obj["newestAt"] = toJsonValue(value.newest_at);
  if (!value.error.empty()) obj["error"] = toJsonValue(value.error);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.finished_at.seconds != 0 || value.finished_at.nanos != 0) obj["finishedAt"] = toJsonValue(value.finished_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Import& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("formats")) fromJsonValue(json["formats"], out.formats);
  if (json.contains("shared")) fromJsonValue(json["shared"], out.shared);
  if (json.contains("fileName")) fromJsonValue(json["fileName"], out.file_name);
  if (json.contains("bytesRead")) fromJsonValue(json["bytesRead"], out.bytes_read);
  if (json.contains("bytesTotal")) fromJsonValue(json["bytesTotal"], out.bytes_total);
  if (json.contains("pointsRead")) fromJsonValue(json["pointsRead"], out.points_read);
  if (json.contains("pointsUsed")) fromJsonValue(json["pointsUsed"], out.points_used);
  if (json.contains("newCellCount")) fromJsonValue(json["newCellCount"], out.new_cell_count);
  if (json.contains("newCountryCount")) fromJsonValue(json["newCountryCount"], out.new_country_count);
  if (json.contains("newAdmin1Count")) fromJsonValue(json["newAdmin1Count"], out.new_admin1_count);
  if (json.contains("suggestionCount")) fromJsonValue(json["suggestionCount"], out.suggestion_count);
  if (json.contains("oldestAt")) fromJsonValue(json["oldestAt"], out.oldest_at);
  if (json.contains("newestAt")) fromJsonValue(json["newestAt"], out.newest_at);
  if (json.contains("error")) fromJsonValue(json["error"], out.error);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("finishedAt")) fromJsonValue(json["finishedAt"], out.finished_at);
}
inline bool operator==(const ::tokuly::geo::v1::Import& a, const ::tokuly::geo::v1::Import& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Import& a, const ::tokuly::geo::v1::Import& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::LeaderboardEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.rank != 0) obj["rank"] = toJsonValue(value.rank);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.percent != 0) obj["percent"] = toJsonValue(value.percent);
  if (value.cell_count != 0) obj["cellCount"] = toJsonValue(value.cell_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::LeaderboardEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("percent")) fromJsonValue(json["percent"], out.percent);
  if (json.contains("cellCount")) fromJsonValue(json["cellCount"], out.cell_count);
}
inline bool operator==(const ::tokuly::geo::v1::LeaderboardEntry& a, const ::tokuly::geo::v1::LeaderboardEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::LeaderboardEntry& a, const ::tokuly::geo::v1::LeaderboardEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListActiveDaysRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.year != 0) obj["year"] = toJsonValue(value.year);
  if (value.month != 0) obj["month"] = toJsonValue(value.month);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListActiveDaysRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("year")) fromJsonValue(json["year"], out.year);
  if (json.contains("month")) fromJsonValue(json["month"], out.month);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
}
inline bool operator==(const ::tokuly::geo::v1::ListActiveDaysRequest& a, const ::tokuly::geo::v1::ListActiveDaysRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListActiveDaysRequest& a, const ::tokuly::geo::v1::ListActiveDaysRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListActiveDaysResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListActiveDaysResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
}
inline bool operator==(const ::tokuly::geo::v1::ListActiveDaysResponse& a, const ::tokuly::geo::v1::ListActiveDaysResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListActiveDaysResponse& a, const ::tokuly::geo::v1::ListActiveDaysResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListActiveTripsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListActiveTripsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::ListActiveTripsRequest& a, const ::tokuly::geo::v1::ListActiveTripsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListActiveTripsRequest& a, const ::tokuly::geo::v1::ListActiveTripsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListActiveTripsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.trips.empty()) obj["trips"] = toJsonValue(value.trips);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListActiveTripsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("trips")) fromJsonValue(json["trips"], out.trips);
}
inline bool operator==(const ::tokuly::geo::v1::ListActiveTripsResponse& a, const ::tokuly::geo::v1::ListActiveTripsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListActiveTripsResponse& a, const ::tokuly::geo::v1::ListActiveTripsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListFriendLocationsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListFriendLocationsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::ListFriendLocationsRequest& a, const ::tokuly::geo::v1::ListFriendLocationsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListFriendLocationsRequest& a, const ::tokuly::geo::v1::ListFriendLocationsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListFriendLocationsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.locations.empty()) obj["locations"] = toJsonValue(value.locations);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  if (value.removal_sequence != 0) obj["removalSequence"] = toJsonValue(value.removal_sequence);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListFriendLocationsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("locations")) fromJsonValue(json["locations"], out.locations);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
  if (json.contains("removalSequence")) fromJsonValue(json["removalSequence"], out.removal_sequence);
}
inline bool operator==(const ::tokuly::geo::v1::ListFriendLocationsResponse& a, const ::tokuly::geo::v1::ListFriendLocationsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListFriendLocationsResponse& a, const ::tokuly::geo::v1::ListFriendLocationsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListGatheringsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListGatheringsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::ListGatheringsRequest& a, const ::tokuly::geo::v1::ListGatheringsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListGatheringsRequest& a, const ::tokuly::geo::v1::ListGatheringsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListGatheringsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.gatherings.empty()) obj["gatherings"] = toJsonValue(value.gatherings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListGatheringsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("gatherings")) fromJsonValue(json["gatherings"], out.gatherings);
}
inline bool operator==(const ::tokuly::geo::v1::ListGatheringsResponse& a, const ::tokuly::geo::v1::ListGatheringsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListGatheringsResponse& a, const ::tokuly::geo::v1::ListGatheringsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListImportsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListImportsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::geo::v1::ListImportsRequest& a, const ::tokuly::geo::v1::ListImportsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListImportsRequest& a, const ::tokuly::geo::v1::ListImportsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListImportsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.imports.empty()) obj["imports"] = toJsonValue(value.imports);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListImportsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("imports")) fromJsonValue(json["imports"], out.imports);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::geo::v1::ListImportsResponse& a, const ::tokuly::geo::v1::ListImportsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListImportsResponse& a, const ::tokuly::geo::v1::ListImportsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListLiveSharesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListLiveSharesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::ListLiveSharesRequest& a, const ::tokuly::geo::v1::ListLiveSharesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListLiveSharesRequest& a, const ::tokuly::geo::v1::ListLiveSharesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListLiveSharesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shares.empty()) obj["shares"] = toJsonValue(value.shares);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListLiveSharesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shares")) fromJsonValue(json["shares"], out.shares);
}
inline bool operator==(const ::tokuly::geo::v1::ListLiveSharesResponse& a, const ::tokuly::geo::v1::ListLiveSharesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListLiveSharesResponse& a, const ::tokuly::geo::v1::ListLiveSharesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListMyPlacesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListMyPlacesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::ListMyPlacesRequest& a, const ::tokuly::geo::v1::ListMyPlacesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListMyPlacesRequest& a, const ::tokuly::geo::v1::ListMyPlacesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListMyPlacesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.places.empty()) obj["places"] = toJsonValue(value.places);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListMyPlacesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("places")) fromJsonValue(json["places"], out.places);
}
inline bool operator==(const ::tokuly::geo::v1::ListMyPlacesResponse& a, const ::tokuly::geo::v1::ListMyPlacesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListMyPlacesResponse& a, const ::tokuly::geo::v1::ListMyPlacesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListNightsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListNightsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::geo::v1::ListNightsRequest& a, const ::tokuly::geo::v1::ListNightsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListNightsRequest& a, const ::tokuly::geo::v1::ListNightsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListNightsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.nights.empty()) obj["nights"] = toJsonValue(value.nights);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListNightsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("nights")) fromJsonValue(json["nights"], out.nights);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::geo::v1::ListNightsResponse& a, const ::tokuly::geo::v1::ListNightsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListNightsResponse& a, const ::tokuly::geo::v1::ListNightsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListPlaceAlertsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListPlaceAlertsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::ListPlaceAlertsRequest& a, const ::tokuly::geo::v1::ListPlaceAlertsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListPlaceAlertsRequest& a, const ::tokuly::geo::v1::ListPlaceAlertsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListPlaceAlertsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.mine.empty()) obj["mine"] = toJsonValue(value.mine);
  if (!value.about_me.empty()) obj["aboutMe"] = toJsonValue(value.about_me);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListPlaceAlertsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mine")) fromJsonValue(json["mine"], out.mine);
  if (json.contains("aboutMe")) fromJsonValue(json["aboutMe"], out.about_me);
}
inline bool operator==(const ::tokuly::geo::v1::ListPlaceAlertsResponse& a, const ::tokuly::geo::v1::ListPlaceAlertsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListPlaceAlertsResponse& a, const ::tokuly::geo::v1::ListPlaceAlertsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListPlaceSuggestionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& a, const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& a, const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.suggestions.empty()) obj["suggestions"] = toJsonValue(value.suggestions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListPlaceSuggestionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("suggestions")) fromJsonValue(json["suggestions"], out.suggestions);
}
inline bool operator==(const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& a, const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& a, const ::tokuly::geo::v1::ListPlaceSuggestionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListSavedPlacesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListSavedPlacesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::geo::v1::ListSavedPlacesRequest& a, const ::tokuly::geo::v1::ListSavedPlacesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListSavedPlacesRequest& a, const ::tokuly::geo::v1::ListSavedPlacesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListSavedPlacesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.places.empty()) obj["places"] = toJsonValue(value.places);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListSavedPlacesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("places")) fromJsonValue(json["places"], out.places);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::geo::v1::ListSavedPlacesResponse& a, const ::tokuly::geo::v1::ListSavedPlacesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListSavedPlacesResponse& a, const ::tokuly::geo::v1::ListSavedPlacesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListVisitsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  if (!value.place_id.empty()) obj["placeId"] = toJsonValue(value.place_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListVisitsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("placeId")) fromJsonValue(json["placeId"], out.place_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::geo::v1::ListVisitsRequest& a, const ::tokuly::geo::v1::ListVisitsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListVisitsRequest& a, const ::tokuly::geo::v1::ListVisitsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ListVisitsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.visits.empty()) obj["visits"] = toJsonValue(value.visits);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ListVisitsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("visits")) fromJsonValue(json["visits"], out.visits);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::geo::v1::ListVisitsResponse& a, const ::tokuly::geo::v1::ListVisitsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ListVisitsResponse& a, const ::tokuly::geo::v1::ListVisitsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::LiveShare& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::LiveShare& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
}
inline bool operator==(const ::tokuly::geo::v1::LiveShare& a, const ::tokuly::geo::v1::LiveShare& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::LiveShare& a, const ::tokuly::geo::v1::LiveShare& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::LocationSample& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.position) obj["position"] = toJsonValue(*value.position);
  if (value.accuracy_meters != 0) obj["accuracyMeters"] = toJsonValue(value.accuracy_meters);
  if (value.altitude_meters) obj["altitudeMeters"] = toJsonValue(*value.altitude_meters);
  if (value.speed_mps) obj["speedMps"] = toJsonValue(*value.speed_mps);
  if (value.heading_degrees) obj["headingDegrees"] = toJsonValue(*value.heading_degrees);
  if (value.recorded_at.seconds != 0 || value.recorded_at.nanos != 0) obj["recordedAt"] = toJsonValue(value.recorded_at);
  if (value.battery_percent) obj["batteryPercent"] = toJsonValue(*value.battery_percent);
  if (value.charging) obj["charging"] = toJsonValue(*value.charging);
  if (static_cast<int32_t>(value.activity) != 0) obj["activity"] = toJsonValue(value.activity);
  if (value.mocked != 0) obj["mocked"] = toJsonValue(value.mocked);
  if (value.foreground != 0) obj["foreground"] = toJsonValue(value.foreground);
  if (value.sequence != 0) obj["sequence"] = toJsonValue(value.sequence);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::LocationSample& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("position")) fromJsonValue(json["position"], out.position);
  if (json.contains("accuracyMeters")) fromJsonValue(json["accuracyMeters"], out.accuracy_meters);
  if (json.contains("altitudeMeters")) fromJsonValue(json["altitudeMeters"], out.altitude_meters);
  if (json.contains("speedMps")) fromJsonValue(json["speedMps"], out.speed_mps);
  if (json.contains("headingDegrees")) fromJsonValue(json["headingDegrees"], out.heading_degrees);
  if (json.contains("recordedAt")) fromJsonValue(json["recordedAt"], out.recorded_at);
  if (json.contains("batteryPercent")) fromJsonValue(json["batteryPercent"], out.battery_percent);
  if (json.contains("charging")) fromJsonValue(json["charging"], out.charging);
  if (json.contains("activity")) fromJsonValue(json["activity"], out.activity);
  if (json.contains("mocked")) fromJsonValue(json["mocked"], out.mocked);
  if (json.contains("foreground")) fromJsonValue(json["foreground"], out.foreground);
  if (json.contains("sequence")) fromJsonValue(json["sequence"], out.sequence);
}
inline bool operator==(const ::tokuly::geo::v1::LocationSample& a, const ::tokuly::geo::v1::LocationSample& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::LocationSample& a, const ::tokuly::geo::v1::LocationSample& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Night& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.center) obj["center"] = toJsonValue(*value.center);
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  if (!value.with_friends.empty()) obj["withFriends"] = toJsonValue(value.with_friends);
  if (value.at_home != 0) obj["atHome"] = toJsonValue(value.at_home);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Night& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("withFriends")) fromJsonValue(json["withFriends"], out.with_friends);
  if (json.contains("atHome")) fromJsonValue(json["atHome"], out.at_home);
}
inline bool operator==(const ::tokuly::geo::v1::Night& a, const ::tokuly::geo::v1::Night& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Night& a, const ::tokuly::geo::v1::Night& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Place& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.owner_id.empty()) obj["ownerId"] = toJsonValue(value.owner_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (static_cast<int32_t>(value.label) != 0) obj["label"] = toJsonValue(value.label);
  if (value.center) obj["center"] = toJsonValue(*value.center);
  if (value.radius_meters != 0) obj["radiusMeters"] = toJsonValue(value.radius_meters);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (value.auto_detected != 0) obj["autoDetected"] = toJsonValue(value.auto_detected);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.my_visit_count != 0) obj["myVisitCount"] = toJsonValue(value.my_visit_count);
  if (value.my_last_visit_at.seconds != 0 || value.my_last_visit_at.nanos != 0) obj["myLastVisitAt"] = toJsonValue(value.my_last_visit_at);
  if (value.saved != 0) obj["saved"] = toJsonValue(value.saved);
  if (value.photo) obj["photo"] = toJsonValue(*value.photo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Place& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("ownerId")) fromJsonValue(json["ownerId"], out.owner_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
  if (json.contains("radiusMeters")) fromJsonValue(json["radiusMeters"], out.radius_meters);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("autoDetected")) fromJsonValue(json["autoDetected"], out.auto_detected);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("myVisitCount")) fromJsonValue(json["myVisitCount"], out.my_visit_count);
  if (json.contains("myLastVisitAt")) fromJsonValue(json["myLastVisitAt"], out.my_last_visit_at);
  if (json.contains("saved")) fromJsonValue(json["saved"], out.saved);
  if (json.contains("photo")) fromJsonValue(json["photo"], out.photo);
}
inline bool operator==(const ::tokuly::geo::v1::Place& a, const ::tokuly::geo::v1::Place& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Place& a, const ::tokuly::geo::v1::Place& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceAlert& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.place_name.empty()) obj["placeName"] = toJsonValue(value.place_name);
  if (value.center) obj["center"] = toJsonValue(*value.center);
  if (value.radius_meters != 0) obj["radiusMeters"] = toJsonValue(value.radius_meters);
  if (static_cast<int32_t>(value.trigger) != 0) obj["trigger"] = toJsonValue(value.trigger);
  if (value.recurring != 0) obj["recurring"] = toJsonValue(value.recurring);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.last_fired_at.seconds != 0 || value.last_fired_at.nanos != 0) obj["lastFiredAt"] = toJsonValue(value.last_fired_at);
  if (static_cast<int32_t>(value.subject_place_label) != 0) obj["subjectPlaceLabel"] = toJsonValue(value.subject_place_label);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceAlert& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("placeName")) fromJsonValue(json["placeName"], out.place_name);
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
  if (json.contains("radiusMeters")) fromJsonValue(json["radiusMeters"], out.radius_meters);
  if (json.contains("trigger")) fromJsonValue(json["trigger"], out.trigger);
  if (json.contains("recurring")) fromJsonValue(json["recurring"], out.recurring);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("lastFiredAt")) fromJsonValue(json["lastFiredAt"], out.last_fired_at);
  if (json.contains("subjectPlaceLabel")) fromJsonValue(json["subjectPlaceLabel"], out.subject_place_label);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::geo::v1::PlaceAlert& a, const ::tokuly::geo::v1::PlaceAlert& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::PlaceAlert& a, const ::tokuly::geo::v1::PlaceAlert& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceAlertFired& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.alert) obj["alert"] = toJsonValue(*value.alert);
  if (value.fired_at.seconds != 0 || value.fired_at.nanos != 0) obj["firedAt"] = toJsonValue(value.fired_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceAlertFired& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("alert")) fromJsonValue(json["alert"], out.alert);
  if (json.contains("firedAt")) fromJsonValue(json["firedAt"], out.fired_at);
}
inline bool operator==(const ::tokuly::geo::v1::PlaceAlertFired& a, const ::tokuly::geo::v1::PlaceAlertFired& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::PlaceAlertFired& a, const ::tokuly::geo::v1::PlaceAlertFired& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceRegular& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.visit_count != 0) obj["visitCount"] = toJsonValue(value.visit_count);
  if (value.rank != 0) obj["rank"] = toJsonValue(value.rank);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceRegular& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("visitCount")) fromJsonValue(json["visitCount"], out.visit_count);
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
}
inline bool operator==(const ::tokuly::geo::v1::PlaceRegular& a, const ::tokuly::geo::v1::PlaceRegular& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::PlaceRegular& a, const ::tokuly::geo::v1::PlaceRegular& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceSearchResult& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  if (value.position) obj["position"] = toJsonValue(*value.position);
  if (value.distance_meters) obj["distanceMeters"] = toJsonValue(*value.distance_meters);
  if (!value.friends_visited.empty()) obj["friendsVisited"] = toJsonValue(value.friends_visited);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceSearchResult& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
  if (json.contains("position")) fromJsonValue(json["position"], out.position);
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("friendsVisited")) fromJsonValue(json["friendsVisited"], out.friends_visited);
}
inline bool operator==(const ::tokuly::geo::v1::PlaceSearchResult& a, const ::tokuly::geo::v1::PlaceSearchResult& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::PlaceSearchResult& a, const ::tokuly::geo::v1::PlaceSearchResult& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::PlaceSuggestion& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.center) obj["center"] = toJsonValue(*value.center);
  if (!value.suggested_name.empty()) obj["suggestedName"] = toJsonValue(value.suggested_name);
  if (static_cast<int32_t>(value.suggested_label) != 0) obj["suggestedLabel"] = toJsonValue(value.suggested_label);
  if (value.visit_count != 0) obj["visitCount"] = toJsonValue(value.visit_count);
  if (value.total_seconds != 0) obj["totalSeconds"] = toJsonValue(value.total_seconds);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.import_id.empty()) obj["importId"] = toJsonValue(value.import_id);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::PlaceSuggestion& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
  if (json.contains("suggestedName")) fromJsonValue(json["suggestedName"], out.suggested_name);
  if (json.contains("suggestedLabel")) fromJsonValue(json["suggestedLabel"], out.suggested_label);
  if (json.contains("visitCount")) fromJsonValue(json["visitCount"], out.visit_count);
  if (json.contains("totalSeconds")) fromJsonValue(json["totalSeconds"], out.total_seconds);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("importId")) fromJsonValue(json["importId"], out.import_id);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
}
inline bool operator==(const ::tokuly::geo::v1::PlaceSuggestion& a, const ::tokuly::geo::v1::PlaceSuggestion& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::PlaceSuggestion& a, const ::tokuly::geo::v1::PlaceSuggestion& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Region& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.local_name.empty()) obj["localName"] = toJsonValue(value.local_name);
  if (!value.country_code.empty()) obj["countryCode"] = toJsonValue(value.country_code);
  if (value.area_km2 != 0) obj["areaKm2"] = toJsonValue(value.area_km2);
  if (value.center) obj["center"] = toJsonValue(*value.center);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Region& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("localName")) fromJsonValue(json["localName"], out.local_name);
  if (json.contains("countryCode")) fromJsonValue(json["countryCode"], out.country_code);
  if (json.contains("areaKm2")) fromJsonValue(json["areaKm2"], out.area_km2);
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
}
inline bool operator==(const ::tokuly::geo::v1::Region& a, const ::tokuly::geo::v1::Region& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Region& a, const ::tokuly::geo::v1::Region& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RegionStat& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.region) obj["region"] = toJsonValue(*value.region);
  if (value.percent != 0) obj["percent"] = toJsonValue(value.percent);
  if (value.cell_count != 0) obj["cellCount"] = toJsonValue(value.cell_count);
  if (value.explored_km2 != 0) obj["exploredKm2"] = toJsonValue(value.explored_km2);
  if (value.friend_rank != 0) obj["friendRank"] = toJsonValue(value.friend_rank);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RegionStat& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("region")) fromJsonValue(json["region"], out.region);
  if (json.contains("percent")) fromJsonValue(json["percent"], out.percent);
  if (json.contains("cellCount")) fromJsonValue(json["cellCount"], out.cell_count);
  if (json.contains("exploredKm2")) fromJsonValue(json["exploredKm2"], out.explored_km2);
  if (json.contains("friendRank")) fromJsonValue(json["friendRank"], out.friend_rank);
}
inline bool operator==(const ::tokuly::geo::v1::RegionStat& a, const ::tokuly::geo::v1::RegionStat& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::RegionStat& a, const ::tokuly::geo::v1::RegionStat& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ReportLocationsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.samples.empty()) obj["samples"] = toJsonValue(value.samples);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ReportLocationsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("samples")) fromJsonValue(json["samples"], out.samples);
}
inline bool operator==(const ::tokuly::geo::v1::ReportLocationsRequest& a, const ::tokuly::geo::v1::ReportLocationsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ReportLocationsRequest& a, const ::tokuly::geo::v1::ReportLocationsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ReportLocationsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.moving_interval_seconds != 0) obj["movingIntervalSeconds"] = toJsonValue(value.moving_interval_seconds);
  if (value.stationary_interval_seconds != 0) obj["stationaryIntervalSeconds"] = toJsonValue(value.stationary_interval_seconds);
  if (value.accepted_count != 0) obj["acceptedCount"] = toJsonValue(value.accepted_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ReportLocationsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("movingIntervalSeconds")) fromJsonValue(json["movingIntervalSeconds"], out.moving_interval_seconds);
  if (json.contains("stationaryIntervalSeconds")) fromJsonValue(json["stationaryIntervalSeconds"], out.stationary_interval_seconds);
  if (json.contains("acceptedCount")) fromJsonValue(json["acceptedCount"], out.accepted_count);
}
inline bool operator==(const ::tokuly::geo::v1::ReportLocationsResponse& a, const ::tokuly::geo::v1::ReportLocationsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ReportLocationsResponse& a, const ::tokuly::geo::v1::ReportLocationsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ResolveSosRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sos_id.empty()) obj["sosId"] = toJsonValue(value.sos_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ResolveSosRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sosId")) fromJsonValue(json["sosId"], out.sos_id);
}
inline bool operator==(const ::tokuly::geo::v1::ResolveSosRequest& a, const ::tokuly::geo::v1::ResolveSosRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ResolveSosRequest& a, const ::tokuly::geo::v1::ResolveSosRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ResolveSosResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ResolveSosResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::ResolveSosResponse& a, const ::tokuly::geo::v1::ResolveSosResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ResolveSosResponse& a, const ::tokuly::geo::v1::ResolveSosResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RespondPlaceAlertRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.alert_id.empty()) obj["alertId"] = toJsonValue(value.alert_id);
  if (value.approve != 0) obj["approve"] = toJsonValue(value.approve);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RespondPlaceAlertRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("alertId")) fromJsonValue(json["alertId"], out.alert_id);
  if (json.contains("approve")) fromJsonValue(json["approve"], out.approve);
}
inline bool operator==(const ::tokuly::geo::v1::RespondPlaceAlertRequest& a, const ::tokuly::geo::v1::RespondPlaceAlertRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::RespondPlaceAlertRequest& a, const ::tokuly::geo::v1::RespondPlaceAlertRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RespondPlaceAlertResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.alert) obj["alert"] = toJsonValue(*value.alert);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RespondPlaceAlertResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("alert")) fromJsonValue(json["alert"], out.alert);
}
inline bool operator==(const ::tokuly::geo::v1::RespondPlaceAlertResponse& a, const ::tokuly::geo::v1::RespondPlaceAlertResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::RespondPlaceAlertResponse& a, const ::tokuly::geo::v1::RespondPlaceAlertResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ReverseGeocodeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.position) obj["position"] = toJsonValue(*value.position);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ReverseGeocodeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("position")) fromJsonValue(json["position"], out.position);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
}
inline bool operator==(const ::tokuly::geo::v1::ReverseGeocodeRequest& a, const ::tokuly::geo::v1::ReverseGeocodeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ReverseGeocodeRequest& a, const ::tokuly::geo::v1::ReverseGeocodeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::ReverseGeocodeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.result) obj["result"] = toJsonValue(*value.result);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::ReverseGeocodeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("result")) fromJsonValue(json["result"], out.result);
}
inline bool operator==(const ::tokuly::geo::v1::ReverseGeocodeResponse& a, const ::tokuly::geo::v1::ReverseGeocodeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::ReverseGeocodeResponse& a, const ::tokuly::geo::v1::ReverseGeocodeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RevokeLiveShareRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.share_id.empty()) obj["shareId"] = toJsonValue(value.share_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RevokeLiveShareRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shareId")) fromJsonValue(json["shareId"], out.share_id);
}
inline bool operator==(const ::tokuly::geo::v1::RevokeLiveShareRequest& a, const ::tokuly::geo::v1::RevokeLiveShareRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::RevokeLiveShareRequest& a, const ::tokuly::geo::v1::RevokeLiveShareRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RevokeLiveShareResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RevokeLiveShareResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::RevokeLiveShareResponse& a, const ::tokuly::geo::v1::RevokeLiveShareResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::RevokeLiveShareResponse& a, const ::tokuly::geo::v1::RevokeLiveShareResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::RoutePoint& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.position) obj["position"] = toJsonValue(*value.position);
  if (value.recorded_at.seconds != 0 || value.recorded_at.nanos != 0) obj["recordedAt"] = toJsonValue(value.recorded_at);
  if (value.speed_mps != 0) obj["speedMps"] = toJsonValue(value.speed_mps);
  if (static_cast<int32_t>(value.activity) != 0) obj["activity"] = toJsonValue(value.activity);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::RoutePoint& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("position")) fromJsonValue(json["position"], out.position);
  if (json.contains("recordedAt")) fromJsonValue(json["recordedAt"], out.recorded_at);
  if (json.contains("speedMps")) fromJsonValue(json["speedMps"], out.speed_mps);
  if (json.contains("activity")) fromJsonValue(json["activity"], out.activity);
}
inline bool operator==(const ::tokuly::geo::v1::RoutePoint& a, const ::tokuly::geo::v1::RoutePoint& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::RoutePoint& a, const ::tokuly::geo::v1::RoutePoint& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SavePlaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.place_id.empty()) obj["placeId"] = toJsonValue(value.place_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SavePlaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("placeId")) fromJsonValue(json["placeId"], out.place_id);
}
inline bool operator==(const ::tokuly::geo::v1::SavePlaceRequest& a, const ::tokuly::geo::v1::SavePlaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SavePlaceRequest& a, const ::tokuly::geo::v1::SavePlaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SavePlaceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SavePlaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::SavePlaceResponse& a, const ::tokuly::geo::v1::SavePlaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SavePlaceResponse& a, const ::tokuly::geo::v1::SavePlaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SearchPlacesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.near) obj["near"] = toJsonValue(*value.near);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SearchPlacesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("near")) fromJsonValue(json["near"], out.near);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::geo::v1::SearchPlacesRequest& a, const ::tokuly::geo::v1::SearchPlacesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SearchPlacesRequest& a, const ::tokuly::geo::v1::SearchPlacesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SearchPlacesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.results.empty()) obj["results"] = toJsonValue(value.results);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SearchPlacesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("results")) fromJsonValue(json["results"], out.results);
}
inline bool operator==(const ::tokuly::geo::v1::SearchPlacesResponse& a, const ::tokuly::geo::v1::SearchPlacesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SearchPlacesResponse& a, const ::tokuly::geo::v1::SearchPlacesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetDayMemoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.photo_asset_ids.empty()) obj["photoAssetIds"] = toJsonValue(value.photo_asset_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetDayMemoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("photoAssetIds")) fromJsonValue(json["photoAssetIds"], out.photo_asset_ids);
}
inline bool operator==(const ::tokuly::geo::v1::SetDayMemoRequest& a, const ::tokuly::geo::v1::SetDayMemoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SetDayMemoRequest& a, const ::tokuly::geo::v1::SetDayMemoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetDayMemoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.memo) obj["memo"] = toJsonValue(*value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetDayMemoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::geo::v1::SetDayMemoResponse& a, const ::tokuly::geo::v1::SetDayMemoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SetDayMemoResponse& a, const ::tokuly::geo::v1::SetDayMemoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetGhostModeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetGhostModeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
}
inline bool operator==(const ::tokuly::geo::v1::SetGhostModeRequest& a, const ::tokuly::geo::v1::SetGhostModeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SetGhostModeRequest& a, const ::tokuly::geo::v1::SetGhostModeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetGhostModeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetGhostModeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::geo::v1::SetGhostModeResponse& a, const ::tokuly::geo::v1::SetGhostModeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SetGhostModeResponse& a, const ::tokuly::geo::v1::SetGhostModeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetImportSharedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.import_id.empty()) obj["importId"] = toJsonValue(value.import_id);
  if (value.shared != 0) obj["shared"] = toJsonValue(value.shared);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetImportSharedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("importId")) fromJsonValue(json["importId"], out.import_id);
  if (json.contains("shared")) fromJsonValue(json["shared"], out.shared);
}
inline bool operator==(const ::tokuly::geo::v1::SetImportSharedRequest& a, const ::tokuly::geo::v1::SetImportSharedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SetImportSharedRequest& a, const ::tokuly::geo::v1::SetImportSharedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::SetImportSharedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.import) obj["import"] = toJsonValue(*value.import);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::SetImportSharedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("import")) fromJsonValue(json["import"], out.import);
}
inline bool operator==(const ::tokuly::geo::v1::SetImportSharedResponse& a, const ::tokuly::geo::v1::SetImportSharedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::SetImportSharedResponse& a, const ::tokuly::geo::v1::SetImportSharedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Sos& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.resolved_at.seconds != 0 || value.resolved_at.nanos != 0) obj["resolvedAt"] = toJsonValue(value.resolved_at);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (!value.notified_user_ids.empty()) obj["notifiedUserIds"] = toJsonValue(value.notified_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Sos& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("resolvedAt")) fromJsonValue(json["resolvedAt"], out.resolved_at);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("notifiedUserIds")) fromJsonValue(json["notifiedUserIds"], out.notified_user_ids);
}
inline bool operator==(const ::tokuly::geo::v1::Sos& a, const ::tokuly::geo::v1::Sos& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Sos& a, const ::tokuly::geo::v1::Sos& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StartImportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (value.shared != 0) obj["shared"] = toJsonValue(value.shared);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StartImportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("shared")) fromJsonValue(json["shared"], out.shared);
}
inline bool operator==(const ::tokuly::geo::v1::StartImportRequest& a, const ::tokuly::geo::v1::StartImportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::StartImportRequest& a, const ::tokuly::geo::v1::StartImportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StartImportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.import) obj["import"] = toJsonValue(*value.import);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StartImportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("import")) fromJsonValue(json["import"], out.import);
}
inline bool operator==(const ::tokuly::geo::v1::StartImportResponse& a, const ::tokuly::geo::v1::StartImportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::StartImportResponse& a, const ::tokuly::geo::v1::StartImportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StartTripRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.destination) obj["destination"] = toJsonValue(*value.destination);
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  if (!value.share_with_user_ids.empty()) obj["shareWithUserIds"] = toJsonValue(value.share_with_user_ids);
  if (value.notify_on_arrival != 0) obj["notifyOnArrival"] = toJsonValue(value.notify_on_arrival);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StartTripRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("destination")) fromJsonValue(json["destination"], out.destination);
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
  if (json.contains("shareWithUserIds")) fromJsonValue(json["shareWithUserIds"], out.share_with_user_ids);
  if (json.contains("notifyOnArrival")) fromJsonValue(json["notifyOnArrival"], out.notify_on_arrival);
}
inline bool operator==(const ::tokuly::geo::v1::StartTripRequest& a, const ::tokuly::geo::v1::StartTripRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::StartTripRequest& a, const ::tokuly::geo::v1::StartTripRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StartTripResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.trip) obj["trip"] = toJsonValue(*value.trip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StartTripResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("trip")) fromJsonValue(json["trip"], out.trip);
}
inline bool operator==(const ::tokuly::geo::v1::StartTripResponse& a, const ::tokuly::geo::v1::StartTripResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::StartTripResponse& a, const ::tokuly::geo::v1::StartTripResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StopSharingRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stopped_at.seconds != 0 || value.stopped_at.nanos != 0) obj["stoppedAt"] = toJsonValue(value.stopped_at);
  if (value.sequence != 0) obj["sequence"] = toJsonValue(value.sequence);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StopSharingRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stoppedAt")) fromJsonValue(json["stoppedAt"], out.stopped_at);
  if (json.contains("sequence")) fromJsonValue(json["sequence"], out.sequence);
}
inline bool operator==(const ::tokuly::geo::v1::StopSharingRequest& a, const ::tokuly::geo::v1::StopSharingRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::StopSharingRequest& a, const ::tokuly::geo::v1::StopSharingRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::StopSharingResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::StopSharingResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::StopSharingResponse& a, const ::tokuly::geo::v1::StopSharingResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::StopSharingResponse& a, const ::tokuly::geo::v1::StopSharingResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::TriggerSosRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (!value.notify_user_ids.empty()) obj["notifyUserIds"] = toJsonValue(value.notify_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::TriggerSosRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("notifyUserIds")) fromJsonValue(json["notifyUserIds"], out.notify_user_ids);
}
inline bool operator==(const ::tokuly::geo::v1::TriggerSosRequest& a, const ::tokuly::geo::v1::TriggerSosRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::TriggerSosRequest& a, const ::tokuly::geo::v1::TriggerSosRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::TriggerSosResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.sos) obj["sos"] = toJsonValue(*value.sos);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::TriggerSosResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sos")) fromJsonValue(json["sos"], out.sos);
}
inline bool operator==(const ::tokuly::geo::v1::TriggerSosResponse& a, const ::tokuly::geo::v1::TriggerSosResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::TriggerSosResponse& a, const ::tokuly::geo::v1::TriggerSosResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Trip& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.destination) obj["destination"] = toJsonValue(*value.destination);
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.eta.seconds != 0 || value.eta.nanos != 0) obj["eta"] = toJsonValue(value.eta);
  if (value.distance_remaining_meters != 0) obj["distanceRemainingMeters"] = toJsonValue(value.distance_remaining_meters);
  if (!value.route_polyline.empty()) obj["routePolyline"] = toJsonValue(value.route_polyline);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  if (!value.shared_with_user_ids.empty()) obj["sharedWithUserIds"] = toJsonValue(value.shared_with_user_ids);
  if (value.notify_on_arrival != 0) obj["notifyOnArrival"] = toJsonValue(value.notify_on_arrival);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Trip& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("destination")) fromJsonValue(json["destination"], out.destination);
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("eta")) fromJsonValue(json["eta"], out.eta);
  if (json.contains("distanceRemainingMeters")) fromJsonValue(json["distanceRemainingMeters"], out.distance_remaining_meters);
  if (json.contains("routePolyline")) fromJsonValue(json["routePolyline"], out.route_polyline);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
  if (json.contains("sharedWithUserIds")) fromJsonValue(json["sharedWithUserIds"], out.shared_with_user_ids);
  if (json.contains("notifyOnArrival")) fromJsonValue(json["notifyOnArrival"], out.notify_on_arrival);
}
inline bool operator==(const ::tokuly::geo::v1::Trip& a, const ::tokuly::geo::v1::Trip& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Trip& a, const ::tokuly::geo::v1::Trip& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UndoImportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.import_id.empty()) obj["importId"] = toJsonValue(value.import_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UndoImportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("importId")) fromJsonValue(json["importId"], out.import_id);
}
inline bool operator==(const ::tokuly::geo::v1::UndoImportRequest& a, const ::tokuly::geo::v1::UndoImportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::UndoImportRequest& a, const ::tokuly::geo::v1::UndoImportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UndoImportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.import) obj["import"] = toJsonValue(*value.import);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UndoImportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("import")) fromJsonValue(json["import"], out.import);
}
inline bool operator==(const ::tokuly::geo::v1::UndoImportResponse& a, const ::tokuly::geo::v1::UndoImportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::UndoImportResponse& a, const ::tokuly::geo::v1::UndoImportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UnsavePlaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.place_id.empty()) obj["placeId"] = toJsonValue(value.place_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UnsavePlaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("placeId")) fromJsonValue(json["placeId"], out.place_id);
}
inline bool operator==(const ::tokuly::geo::v1::UnsavePlaceRequest& a, const ::tokuly::geo::v1::UnsavePlaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::UnsavePlaceRequest& a, const ::tokuly::geo::v1::UnsavePlaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UnsavePlaceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UnsavePlaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::UnsavePlaceResponse& a, const ::tokuly::geo::v1::UnsavePlaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::UnsavePlaceResponse& a, const ::tokuly::geo::v1::UnsavePlaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UpdatePlaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.place_id.empty()) obj["placeId"] = toJsonValue(value.place_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.label) obj["label"] = toJsonValue(*value.label);
  if (value.center) obj["center"] = toJsonValue(*value.center);
  if (value.radius_meters) obj["radiusMeters"] = toJsonValue(*value.radius_meters);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (value.photo_asset_id) obj["photoAssetId"] = toJsonValue(*value.photo_asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UpdatePlaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("placeId")) fromJsonValue(json["placeId"], out.place_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
  if (json.contains("radiusMeters")) fromJsonValue(json["radiusMeters"], out.radius_meters);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("photoAssetId")) fromJsonValue(json["photoAssetId"], out.photo_asset_id);
}
inline bool operator==(const ::tokuly::geo::v1::UpdatePlaceRequest& a, const ::tokuly::geo::v1::UpdatePlaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::UpdatePlaceRequest& a, const ::tokuly::geo::v1::UpdatePlaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::UpdatePlaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.place) obj["place"] = toJsonValue(*value.place);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::UpdatePlaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
}
inline bool operator==(const ::tokuly::geo::v1::UpdatePlaceResponse& a, const ::tokuly::geo::v1::UpdatePlaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::UpdatePlaceResponse& a, const ::tokuly::geo::v1::UpdatePlaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::Visit& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.center) obj["center"] = toJsonValue(*value.center);
  if (value.arrived_at.seconds != 0 || value.arrived_at.nanos != 0) obj["arrivedAt"] = toJsonValue(value.arrived_at);
  if (value.departed_at.seconds != 0 || value.departed_at.nanos != 0) obj["departedAt"] = toJsonValue(value.departed_at);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (!value.with_friends.empty()) obj["withFriends"] = toJsonValue(value.with_friends);
  if (value.check_in != 0) obj["checkIn"] = toJsonValue(value.check_in);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (!value.locality.empty()) obj["locality"] = toJsonValue(value.locality);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::Visit& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("center")) fromJsonValue(json["center"], out.center);
  if (json.contains("arrivedAt")) fromJsonValue(json["arrivedAt"], out.arrived_at);
  if (json.contains("departedAt")) fromJsonValue(json["departedAt"], out.departed_at);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("withFriends")) fromJsonValue(json["withFriends"], out.with_friends);
  if (json.contains("checkIn")) fromJsonValue(json["checkIn"], out.check_in);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("locality")) fromJsonValue(json["locality"], out.locality);
}
inline bool operator==(const ::tokuly::geo::v1::Visit& a, const ::tokuly::geo::v1::Visit& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::Visit& a, const ::tokuly::geo::v1::Visit& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::VisitEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.arrived != 0) obj["arrived"] = toJsonValue(value.arrived);
  if (static_cast<int32_t>(value.place_label) != 0) obj["placeLabel"] = toJsonValue(value.place_label);
  if (!value.place_name.empty()) obj["placeName"] = toJsonValue(value.place_name);
  if (value.at.seconds != 0 || value.at.nanos != 0) obj["at"] = toJsonValue(value.at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::VisitEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("arrived")) fromJsonValue(json["arrived"], out.arrived);
  if (json.contains("placeLabel")) fromJsonValue(json["placeLabel"], out.place_label);
  if (json.contains("placeName")) fromJsonValue(json["placeName"], out.place_name);
  if (json.contains("at")) fromJsonValue(json["at"], out.at);
}
inline bool operator==(const ::tokuly::geo::v1::VisitEvent& a, const ::tokuly::geo::v1::VisitEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::VisitEvent& a, const ::tokuly::geo::v1::VisitEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::WatchFriendLocationsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::WatchFriendLocationsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::geo::v1::WatchFriendLocationsRequest& a, const ::tokuly::geo::v1::WatchFriendLocationsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::WatchFriendLocationsRequest& a, const ::tokuly::geo::v1::WatchFriendLocationsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::WatchFriendLocationsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::geo::v1::WatchFriendLocationsResponse::Oneof_update_snapshot>(&value.update)) {
    if (alt->value) obj["snapshot"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::WatchFriendLocationsResponse::Oneof_update_location>(&value.update)) {
    if (alt->value) obj["location"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::geo::v1::WatchFriendLocationsResponse::Oneof_update_removed_user_id>(&value.update)) {
    obj["removedUserId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::WatchFriendLocationsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("snapshot")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::ListFriendLocationsResponse>();
    fromJsonValue(json["snapshot"], *tmp);
    out.update = ::tokuly::geo::v1::WatchFriendLocationsResponse::Oneof_update_snapshot{std::move(tmp)};
  }
  if (json.contains("location")) {
    auto tmp = std::make_unique<::tokuly::geo::v1::FriendLocation>();
    fromJsonValue(json["location"], *tmp);
    out.update = ::tokuly::geo::v1::WatchFriendLocationsResponse::Oneof_update_location{std::move(tmp)};
  }
  if (json.contains("removedUserId")) {
    ::tokuly::geo::v1::WatchFriendLocationsResponse::Oneof_update_removed_user_id alt;
    fromJsonValue(json["removedUserId"], alt.value);
    out.update = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::geo::v1::WatchFriendLocationsResponse& a, const ::tokuly::geo::v1::WatchFriendLocationsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::WatchFriendLocationsResponse& a, const ::tokuly::geo::v1::WatchFriendLocationsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::WatchLiveShareRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::WatchLiveShareRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
}
inline bool operator==(const ::tokuly::geo::v1::WatchLiveShareRequest& a, const ::tokuly::geo::v1::WatchLiveShareRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::WatchLiveShareRequest& a, const ::tokuly::geo::v1::WatchLiveShareRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::geo::v1::WatchLiveShareResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (value.ended != 0) obj["ended"] = toJsonValue(value.ended);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::geo::v1::WatchLiveShareResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("ended")) fromJsonValue(json["ended"], out.ended);
}
inline bool operator==(const ::tokuly::geo::v1::WatchLiveShareResponse& a, const ::tokuly::geo::v1::WatchLiveShareResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::geo::v1::WatchLiveShareResponse& a, const ::tokuly::geo::v1::WatchLiveShareResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace geo
}  // namespace tokuly

