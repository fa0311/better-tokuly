// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/geo/v1/geo.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_geo.hpp"

namespace tokuly {
namespace geo {
namespace v1 {
// tokuly.geo.v1.FootprintService — 4 RPCs.
class FootprintServiceClient {
 public:
  explicit FootprintServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.geo.v1.FootprintService"; }

  ::tokuly::geo::v1::GetCellsResponse getCells(const ::tokuly::geo::v1::GetCellsRequest& request) {
    return client_.call<::tokuly::geo::v1::GetCellsRequest, ::tokuly::geo::v1::GetCellsResponse>("/tokuly.geo.v1.FootprintService/GetCells", request);
  }
  ::tokuly::geo::v1::GetFootprintStatsResponse getStats(const ::tokuly::geo::v1::GetFootprintStatsRequest& request) {
    return client_.call<::tokuly::geo::v1::GetFootprintStatsRequest, ::tokuly::geo::v1::GetFootprintStatsResponse>("/tokuly.geo.v1.FootprintService/GetStats", request);
  }
  ::tokuly::geo::v1::GetLeaderboardResponse getLeaderboard(const ::tokuly::geo::v1::GetLeaderboardRequest& request) {
    return client_.call<::tokuly::geo::v1::GetLeaderboardRequest, ::tokuly::geo::v1::GetLeaderboardResponse>("/tokuly.geo.v1.FootprintService/GetLeaderboard", request);
  }
  ::tokuly::geo::v1::GetRecapResponse getRecap(const ::tokuly::geo::v1::GetRecapRequest& request) {
    return client_.call<::tokuly::geo::v1::GetRecapRequest, ::tokuly::geo::v1::GetRecapResponse>("/tokuly.geo.v1.FootprintService/GetRecap", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace geo
}  // namespace tokuly

namespace tokuly {
namespace geo {
namespace v1 {
// tokuly.geo.v1.HistoryService — 8 RPCs.
class HistoryServiceClient {
 public:
  explicit HistoryServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.geo.v1.HistoryService"; }

  ::tokuly::geo::v1::ListVisitsResponse listVisits(const ::tokuly::geo::v1::ListVisitsRequest& request) {
    return client_.call<::tokuly::geo::v1::ListVisitsRequest, ::tokuly::geo::v1::ListVisitsResponse>("/tokuly.geo.v1.HistoryService/ListVisits", request);
  }
  ::tokuly::geo::v1::ListActiveDaysResponse listActiveDays(const ::tokuly::geo::v1::ListActiveDaysRequest& request) {
    return client_.call<::tokuly::geo::v1::ListActiveDaysRequest, ::tokuly::geo::v1::ListActiveDaysResponse>("/tokuly.geo.v1.HistoryService/ListActiveDays", request);
  }
  ::tokuly::geo::v1::GetDayResponse getDay(const ::tokuly::geo::v1::GetDayRequest& request) {
    return client_.call<::tokuly::geo::v1::GetDayRequest, ::tokuly::geo::v1::GetDayResponse>("/tokuly.geo.v1.HistoryService/GetDay", request);
  }
  ::tokuly::geo::v1::GetRouteResponse getRoute(const ::tokuly::geo::v1::GetRouteRequest& request) {
    return client_.call<::tokuly::geo::v1::GetRouteRequest, ::tokuly::geo::v1::GetRouteResponse>("/tokuly.geo.v1.HistoryService/GetRoute", request);
  }
  ::tokuly::geo::v1::SetDayMemoResponse setDayMemo(const ::tokuly::geo::v1::SetDayMemoRequest& request) {
    return client_.call<::tokuly::geo::v1::SetDayMemoRequest, ::tokuly::geo::v1::SetDayMemoResponse>("/tokuly.geo.v1.HistoryService/SetDayMemo", request);
  }
  ::tokuly::geo::v1::ListNightsResponse listNights(const ::tokuly::geo::v1::ListNightsRequest& request) {
    return client_.call<::tokuly::geo::v1::ListNightsRequest, ::tokuly::geo::v1::ListNightsResponse>("/tokuly.geo.v1.HistoryService/ListNights", request);
  }
  ::tokuly::geo::v1::GetStatsResponse getStats(const ::tokuly::geo::v1::GetStatsRequest& request) {
    return client_.call<::tokuly::geo::v1::GetStatsRequest, ::tokuly::geo::v1::GetStatsResponse>("/tokuly.geo.v1.HistoryService/GetStats", request);
  }
  ::tokuly::geo::v1::DeleteHistoryResponse deleteHistory(const ::tokuly::geo::v1::DeleteHistoryRequest& request) {
    return client_.call<::tokuly::geo::v1::DeleteHistoryRequest, ::tokuly::geo::v1::DeleteHistoryResponse>("/tokuly.geo.v1.HistoryService/DeleteHistory", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace geo
}  // namespace tokuly

namespace tokuly {
namespace geo {
namespace v1 {
// tokuly.geo.v1.ImportService — 6 RPCs.
class ImportServiceClient {
 public:
  explicit ImportServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.geo.v1.ImportService"; }

  ::tokuly::geo::v1::StartImportResponse startImport(const ::tokuly::geo::v1::StartImportRequest& request) {
    return client_.call<::tokuly::geo::v1::StartImportRequest, ::tokuly::geo::v1::StartImportResponse>("/tokuly.geo.v1.ImportService/StartImport", request);
  }
  ::tokuly::geo::v1::GetImportResponse getImport(const ::tokuly::geo::v1::GetImportRequest& request) {
    return client_.call<::tokuly::geo::v1::GetImportRequest, ::tokuly::geo::v1::GetImportResponse>("/tokuly.geo.v1.ImportService/GetImport", request);
  }
  ::tokuly::geo::v1::ListImportsResponse listImports(const ::tokuly::geo::v1::ListImportsRequest& request) {
    return client_.call<::tokuly::geo::v1::ListImportsRequest, ::tokuly::geo::v1::ListImportsResponse>("/tokuly.geo.v1.ImportService/ListImports", request);
  }
  ::tokuly::geo::v1::SetImportSharedResponse setImportShared(const ::tokuly::geo::v1::SetImportSharedRequest& request) {
    return client_.call<::tokuly::geo::v1::SetImportSharedRequest, ::tokuly::geo::v1::SetImportSharedResponse>("/tokuly.geo.v1.ImportService/SetImportShared", request);
  }
  ::tokuly::geo::v1::CancelImportResponse cancelImport(const ::tokuly::geo::v1::CancelImportRequest& request) {
    return client_.call<::tokuly::geo::v1::CancelImportRequest, ::tokuly::geo::v1::CancelImportResponse>("/tokuly.geo.v1.ImportService/CancelImport", request);
  }
  ::tokuly::geo::v1::UndoImportResponse undoImport(const ::tokuly::geo::v1::UndoImportRequest& request) {
    return client_.call<::tokuly::geo::v1::UndoImportRequest, ::tokuly::geo::v1::UndoImportResponse>("/tokuly.geo.v1.ImportService/UndoImport", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace geo
}  // namespace tokuly

namespace tokuly {
namespace geo {
namespace v1 {
// tokuly.geo.v1.LocationService — 13 RPCs.
class LocationServiceClient {
 public:
  explicit LocationServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.geo.v1.LocationService"; }

  ::tokuly::geo::v1::ReportLocationsResponse reportLocations(const ::tokuly::geo::v1::ReportLocationsRequest& request) {
    return client_.call<::tokuly::geo::v1::ReportLocationsRequest, ::tokuly::geo::v1::ReportLocationsResponse>("/tokuly.geo.v1.LocationService/ReportLocations", request);
  }
  ::tokuly::geo::v1::StopSharingResponse stopSharing(const ::tokuly::geo::v1::StopSharingRequest& request) {
    return client_.call<::tokuly::geo::v1::StopSharingRequest, ::tokuly::geo::v1::StopSharingResponse>("/tokuly.geo.v1.LocationService/StopSharing", request);
  }
  ::tokuly::geo::v1::ListFriendLocationsResponse listFriendLocations(const ::tokuly::geo::v1::ListFriendLocationsRequest& request) {
    return client_.call<::tokuly::geo::v1::ListFriendLocationsRequest, ::tokuly::geo::v1::ListFriendLocationsResponse>("/tokuly.geo.v1.LocationService/ListFriendLocations", request);
  }
  template <typename Callback>
  void watchFriendLocations(const ::tokuly::geo::v1::WatchFriendLocationsRequest& request, Callback&& on_message) {
    client_.call_streaming<::tokuly::geo::v1::WatchFriendLocationsRequest, ::tokuly::geo::v1::WatchFriendLocationsResponse>("/tokuly.geo.v1.LocationService/WatchFriendLocations", request,
        std::forward<Callback>(on_message));
  }
  std::vector<::tokuly::geo::v1::WatchFriendLocationsResponse> watchFriendLocations_all(const ::tokuly::geo::v1::WatchFriendLocationsRequest& request) {
    return client_.call_streaming_collect<::tokuly::geo::v1::WatchFriendLocationsRequest, ::tokuly::geo::v1::WatchFriendLocationsResponse>("/tokuly.geo.v1.LocationService/WatchFriendLocations", request);
  }
  ::tokuly::geo::v1::GetMyLocationResponse getMyLocation(const ::tokuly::geo::v1::GetMyLocationRequest& request) {
    return client_.call<::tokuly::geo::v1::GetMyLocationRequest, ::tokuly::geo::v1::GetMyLocationResponse>("/tokuly.geo.v1.LocationService/GetMyLocation", request);
  }
  ::tokuly::geo::v1::GetGhostSettingsResponse getGhostSettings(const ::tokuly::geo::v1::GetGhostSettingsRequest& request) {
    return client_.call<::tokuly::geo::v1::GetGhostSettingsRequest, ::tokuly::geo::v1::GetGhostSettingsResponse>("/tokuly.geo.v1.LocationService/GetGhostSettings", request);
  }
  ::tokuly::geo::v1::SetGhostModeResponse setGhostMode(const ::tokuly::geo::v1::SetGhostModeRequest& request) {
    return client_.call<::tokuly::geo::v1::SetGhostModeRequest, ::tokuly::geo::v1::SetGhostModeResponse>("/tokuly.geo.v1.LocationService/SetGhostMode", request);
  }
  ::tokuly::geo::v1::ListGatheringsResponse listGatherings(const ::tokuly::geo::v1::ListGatheringsRequest& request) {
    return client_.call<::tokuly::geo::v1::ListGatheringsRequest, ::tokuly::geo::v1::ListGatheringsResponse>("/tokuly.geo.v1.LocationService/ListGatherings", request);
  }
  ::tokuly::geo::v1::CreateLiveShareResponse createLiveShare(const ::tokuly::geo::v1::CreateLiveShareRequest& request) {
    return client_.call<::tokuly::geo::v1::CreateLiveShareRequest, ::tokuly::geo::v1::CreateLiveShareResponse>("/tokuly.geo.v1.LocationService/CreateLiveShare", request);
  }
  ::tokuly::geo::v1::ListLiveSharesResponse listLiveShares(const ::tokuly::geo::v1::ListLiveSharesRequest& request) {
    return client_.call<::tokuly::geo::v1::ListLiveSharesRequest, ::tokuly::geo::v1::ListLiveSharesResponse>("/tokuly.geo.v1.LocationService/ListLiveShares", request);
  }
  ::tokuly::geo::v1::RevokeLiveShareResponse revokeLiveShare(const ::tokuly::geo::v1::RevokeLiveShareRequest& request) {
    return client_.call<::tokuly::geo::v1::RevokeLiveShareRequest, ::tokuly::geo::v1::RevokeLiveShareResponse>("/tokuly.geo.v1.LocationService/RevokeLiveShare", request);
  }
  ::tokuly::geo::v1::GetLiveShareResponse getLiveShare(const ::tokuly::geo::v1::GetLiveShareRequest& request) {
    return client_.call<::tokuly::geo::v1::GetLiveShareRequest, ::tokuly::geo::v1::GetLiveShareResponse>("/tokuly.geo.v1.LocationService/GetLiveShare", request);
  }
  template <typename Callback>
  void watchLiveShare(const ::tokuly::geo::v1::WatchLiveShareRequest& request, Callback&& on_message) {
    client_.call_streaming<::tokuly::geo::v1::WatchLiveShareRequest, ::tokuly::geo::v1::WatchLiveShareResponse>("/tokuly.geo.v1.LocationService/WatchLiveShare", request,
        std::forward<Callback>(on_message));
  }
  std::vector<::tokuly::geo::v1::WatchLiveShareResponse> watchLiveShare_all(const ::tokuly::geo::v1::WatchLiveShareRequest& request) {
    return client_.call_streaming_collect<::tokuly::geo::v1::WatchLiveShareRequest, ::tokuly::geo::v1::WatchLiveShareResponse>("/tokuly.geo.v1.LocationService/WatchLiveShare", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace geo
}  // namespace tokuly

namespace tokuly {
namespace geo {
namespace v1 {
// tokuly.geo.v1.PlaceService — 13 RPCs.
class PlaceServiceClient {
 public:
  explicit PlaceServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.geo.v1.PlaceService"; }

  ::tokuly::geo::v1::ListMyPlacesResponse listMyPlaces(const ::tokuly::geo::v1::ListMyPlacesRequest& request) {
    return client_.call<::tokuly::geo::v1::ListMyPlacesRequest, ::tokuly::geo::v1::ListMyPlacesResponse>("/tokuly.geo.v1.PlaceService/ListMyPlaces", request);
  }
  ::tokuly::geo::v1::CreatePlaceResponse createPlace(const ::tokuly::geo::v1::CreatePlaceRequest& request) {
    return client_.call<::tokuly::geo::v1::CreatePlaceRequest, ::tokuly::geo::v1::CreatePlaceResponse>("/tokuly.geo.v1.PlaceService/CreatePlace", request);
  }
  ::tokuly::geo::v1::UpdatePlaceResponse updatePlace(const ::tokuly::geo::v1::UpdatePlaceRequest& request) {
    return client_.call<::tokuly::geo::v1::UpdatePlaceRequest, ::tokuly::geo::v1::UpdatePlaceResponse>("/tokuly.geo.v1.PlaceService/UpdatePlace", request);
  }
  ::tokuly::geo::v1::DeletePlaceResponse deletePlace(const ::tokuly::geo::v1::DeletePlaceRequest& request) {
    return client_.call<::tokuly::geo::v1::DeletePlaceRequest, ::tokuly::geo::v1::DeletePlaceResponse>("/tokuly.geo.v1.PlaceService/DeletePlace", request);
  }
  ::tokuly::geo::v1::GetPlaceResponse getPlace(const ::tokuly::geo::v1::GetPlaceRequest& request) {
    return client_.call<::tokuly::geo::v1::GetPlaceRequest, ::tokuly::geo::v1::GetPlaceResponse>("/tokuly.geo.v1.PlaceService/GetPlace", request);
  }
  ::tokuly::geo::v1::SearchPlacesResponse searchPlaces(const ::tokuly::geo::v1::SearchPlacesRequest& request) {
    return client_.call<::tokuly::geo::v1::SearchPlacesRequest, ::tokuly::geo::v1::SearchPlacesResponse>("/tokuly.geo.v1.PlaceService/SearchPlaces", request);
  }
  ::tokuly::geo::v1::ListPlaceSuggestionsResponse listPlaceSuggestions(const ::tokuly::geo::v1::ListPlaceSuggestionsRequest& request) {
    return client_.call<::tokuly::geo::v1::ListPlaceSuggestionsRequest, ::tokuly::geo::v1::ListPlaceSuggestionsResponse>("/tokuly.geo.v1.PlaceService/ListPlaceSuggestions", request);
  }
  ::tokuly::geo::v1::DismissPlaceSuggestionResponse dismissPlaceSuggestion(const ::tokuly::geo::v1::DismissPlaceSuggestionRequest& request) {
    return client_.call<::tokuly::geo::v1::DismissPlaceSuggestionRequest, ::tokuly::geo::v1::DismissPlaceSuggestionResponse>("/tokuly.geo.v1.PlaceService/DismissPlaceSuggestion", request);
  }
  ::tokuly::geo::v1::SavePlaceResponse savePlace(const ::tokuly::geo::v1::SavePlaceRequest& request) {
    return client_.call<::tokuly::geo::v1::SavePlaceRequest, ::tokuly::geo::v1::SavePlaceResponse>("/tokuly.geo.v1.PlaceService/SavePlace", request);
  }
  ::tokuly::geo::v1::UnsavePlaceResponse unsavePlace(const ::tokuly::geo::v1::UnsavePlaceRequest& request) {
    return client_.call<::tokuly::geo::v1::UnsavePlaceRequest, ::tokuly::geo::v1::UnsavePlaceResponse>("/tokuly.geo.v1.PlaceService/UnsavePlace", request);
  }
  ::tokuly::geo::v1::ListSavedPlacesResponse listSavedPlaces(const ::tokuly::geo::v1::ListSavedPlacesRequest& request) {
    return client_.call<::tokuly::geo::v1::ListSavedPlacesRequest, ::tokuly::geo::v1::ListSavedPlacesResponse>("/tokuly.geo.v1.PlaceService/ListSavedPlaces", request);
  }
  ::tokuly::geo::v1::ReverseGeocodeResponse reverseGeocode(const ::tokuly::geo::v1::ReverseGeocodeRequest& request) {
    return client_.call<::tokuly::geo::v1::ReverseGeocodeRequest, ::tokuly::geo::v1::ReverseGeocodeResponse>("/tokuly.geo.v1.PlaceService/ReverseGeocode", request);
  }
  ::tokuly::geo::v1::CheckInResponse checkIn(const ::tokuly::geo::v1::CheckInRequest& request) {
    return client_.call<::tokuly::geo::v1::CheckInRequest, ::tokuly::geo::v1::CheckInResponse>("/tokuly.geo.v1.PlaceService/CheckIn", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace geo
}  // namespace tokuly

namespace tokuly {
namespace geo {
namespace v1 {
// tokuly.geo.v1.SafetyService — 7 RPCs.
class SafetyServiceClient {
 public:
  explicit SafetyServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.geo.v1.SafetyService"; }

  ::tokuly::geo::v1::CreatePlaceAlertResponse createPlaceAlert(const ::tokuly::geo::v1::CreatePlaceAlertRequest& request) {
    return client_.call<::tokuly::geo::v1::CreatePlaceAlertRequest, ::tokuly::geo::v1::CreatePlaceAlertResponse>("/tokuly.geo.v1.SafetyService/CreatePlaceAlert", request);
  }
  ::tokuly::geo::v1::RespondPlaceAlertResponse respondPlaceAlert(const ::tokuly::geo::v1::RespondPlaceAlertRequest& request) {
    return client_.call<::tokuly::geo::v1::RespondPlaceAlertRequest, ::tokuly::geo::v1::RespondPlaceAlertResponse>("/tokuly.geo.v1.SafetyService/RespondPlaceAlert", request);
  }
  ::tokuly::geo::v1::ListPlaceAlertsResponse listPlaceAlerts(const ::tokuly::geo::v1::ListPlaceAlertsRequest& request) {
    return client_.call<::tokuly::geo::v1::ListPlaceAlertsRequest, ::tokuly::geo::v1::ListPlaceAlertsResponse>("/tokuly.geo.v1.SafetyService/ListPlaceAlerts", request);
  }
  ::tokuly::geo::v1::DeletePlaceAlertResponse deletePlaceAlert(const ::tokuly::geo::v1::DeletePlaceAlertRequest& request) {
    return client_.call<::tokuly::geo::v1::DeletePlaceAlertRequest, ::tokuly::geo::v1::DeletePlaceAlertResponse>("/tokuly.geo.v1.SafetyService/DeletePlaceAlert", request);
  }
  ::tokuly::geo::v1::TriggerSosResponse triggerSos(const ::tokuly::geo::v1::TriggerSosRequest& request) {
    return client_.call<::tokuly::geo::v1::TriggerSosRequest, ::tokuly::geo::v1::TriggerSosResponse>("/tokuly.geo.v1.SafetyService/TriggerSos", request);
  }
  ::tokuly::geo::v1::ResolveSosResponse resolveSos(const ::tokuly::geo::v1::ResolveSosRequest& request) {
    return client_.call<::tokuly::geo::v1::ResolveSosRequest, ::tokuly::geo::v1::ResolveSosResponse>("/tokuly.geo.v1.SafetyService/ResolveSos", request);
  }
  ::tokuly::geo::v1::GetActiveSosResponse getActiveSos(const ::tokuly::geo::v1::GetActiveSosRequest& request) {
    return client_.call<::tokuly::geo::v1::GetActiveSosRequest, ::tokuly::geo::v1::GetActiveSosResponse>("/tokuly.geo.v1.SafetyService/GetActiveSos", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace geo
}  // namespace tokuly

namespace tokuly {
namespace geo {
namespace v1 {
// tokuly.geo.v1.TripService — 5 RPCs.
class TripServiceClient {
 public:
  explicit TripServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.geo.v1.TripService"; }

  ::tokuly::geo::v1::StartTripResponse startTrip(const ::tokuly::geo::v1::StartTripRequest& request) {
    return client_.call<::tokuly::geo::v1::StartTripRequest, ::tokuly::geo::v1::StartTripResponse>("/tokuly.geo.v1.TripService/StartTrip", request);
  }
  ::tokuly::geo::v1::EndTripResponse endTrip(const ::tokuly::geo::v1::EndTripRequest& request) {
    return client_.call<::tokuly::geo::v1::EndTripRequest, ::tokuly::geo::v1::EndTripResponse>("/tokuly.geo.v1.TripService/EndTrip", request);
  }
  ::tokuly::geo::v1::GetTripResponse getTrip(const ::tokuly::geo::v1::GetTripRequest& request) {
    return client_.call<::tokuly::geo::v1::GetTripRequest, ::tokuly::geo::v1::GetTripResponse>("/tokuly.geo.v1.TripService/GetTrip", request);
  }
  ::tokuly::geo::v1::ListActiveTripsResponse listActiveTrips(const ::tokuly::geo::v1::ListActiveTripsRequest& request) {
    return client_.call<::tokuly::geo::v1::ListActiveTripsRequest, ::tokuly::geo::v1::ListActiveTripsResponse>("/tokuly.geo.v1.TripService/ListActiveTrips", request);
  }
  ::tokuly::geo::v1::GetDirectionsResponse getDirections(const ::tokuly::geo::v1::GetDirectionsRequest& request) {
    return client_.call<::tokuly::geo::v1::GetDirectionsRequest, ::tokuly::geo::v1::GetDirectionsResponse>("/tokuly.geo.v1.TripService/GetDirections", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace geo
}  // namespace tokuly

