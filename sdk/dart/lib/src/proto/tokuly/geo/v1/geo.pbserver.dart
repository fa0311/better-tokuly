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

import 'package:protobuf/protobuf.dart' as $pb;

import 'geo.pb.dart' as $3;
import 'geo.pbjson.dart';

export 'geo.pb.dart';

abstract class LocationServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ReportLocationsResponse> reportLocations(
      $pb.ServerContext ctx, $3.ReportLocationsRequest request);
  $async.Future<$3.StopSharingResponse> stopSharing(
      $pb.ServerContext ctx, $3.StopSharingRequest request);
  $async.Future<$3.ListFriendLocationsResponse> listFriendLocations(
      $pb.ServerContext ctx, $3.ListFriendLocationsRequest request);
  $async.Future<$3.WatchFriendLocationsResponse> watchFriendLocations(
      $pb.ServerContext ctx, $3.WatchFriendLocationsRequest request);
  $async.Future<$3.GetMyLocationResponse> getMyLocation(
      $pb.ServerContext ctx, $3.GetMyLocationRequest request);
  $async.Future<$3.GetGhostSettingsResponse> getGhostSettings(
      $pb.ServerContext ctx, $3.GetGhostSettingsRequest request);
  $async.Future<$3.SetGhostModeResponse> setGhostMode(
      $pb.ServerContext ctx, $3.SetGhostModeRequest request);
  $async.Future<$3.ListGatheringsResponse> listGatherings(
      $pb.ServerContext ctx, $3.ListGatheringsRequest request);
  $async.Future<$3.CreateLiveShareResponse> createLiveShare(
      $pb.ServerContext ctx, $3.CreateLiveShareRequest request);
  $async.Future<$3.ListLiveSharesResponse> listLiveShares(
      $pb.ServerContext ctx, $3.ListLiveSharesRequest request);
  $async.Future<$3.RevokeLiveShareResponse> revokeLiveShare(
      $pb.ServerContext ctx, $3.RevokeLiveShareRequest request);
  $async.Future<$3.GetLiveShareResponse> getLiveShare(
      $pb.ServerContext ctx, $3.GetLiveShareRequest request);
  $async.Future<$3.WatchLiveShareResponse> watchLiveShare(
      $pb.ServerContext ctx, $3.WatchLiveShareRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ReportLocations':
        return $3.ReportLocationsRequest();
      case 'StopSharing':
        return $3.StopSharingRequest();
      case 'ListFriendLocations':
        return $3.ListFriendLocationsRequest();
      case 'WatchFriendLocations':
        return $3.WatchFriendLocationsRequest();
      case 'GetMyLocation':
        return $3.GetMyLocationRequest();
      case 'GetGhostSettings':
        return $3.GetGhostSettingsRequest();
      case 'SetGhostMode':
        return $3.SetGhostModeRequest();
      case 'ListGatherings':
        return $3.ListGatheringsRequest();
      case 'CreateLiveShare':
        return $3.CreateLiveShareRequest();
      case 'ListLiveShares':
        return $3.ListLiveSharesRequest();
      case 'RevokeLiveShare':
        return $3.RevokeLiveShareRequest();
      case 'GetLiveShare':
        return $3.GetLiveShareRequest();
      case 'WatchLiveShare':
        return $3.WatchLiveShareRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ReportLocations':
        return reportLocations(ctx, request as $3.ReportLocationsRequest);
      case 'StopSharing':
        return stopSharing(ctx, request as $3.StopSharingRequest);
      case 'ListFriendLocations':
        return listFriendLocations(
            ctx, request as $3.ListFriendLocationsRequest);
      case 'WatchFriendLocations':
        return watchFriendLocations(
            ctx, request as $3.WatchFriendLocationsRequest);
      case 'GetMyLocation':
        return getMyLocation(ctx, request as $3.GetMyLocationRequest);
      case 'GetGhostSettings':
        return getGhostSettings(ctx, request as $3.GetGhostSettingsRequest);
      case 'SetGhostMode':
        return setGhostMode(ctx, request as $3.SetGhostModeRequest);
      case 'ListGatherings':
        return listGatherings(ctx, request as $3.ListGatheringsRequest);
      case 'CreateLiveShare':
        return createLiveShare(ctx, request as $3.CreateLiveShareRequest);
      case 'ListLiveShares':
        return listLiveShares(ctx, request as $3.ListLiveSharesRequest);
      case 'RevokeLiveShare':
        return revokeLiveShare(ctx, request as $3.RevokeLiveShareRequest);
      case 'GetLiveShare':
        return getLiveShare(ctx, request as $3.GetLiveShareRequest);
      case 'WatchLiveShare':
        return watchLiveShare(ctx, request as $3.WatchLiveShareRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => LocationServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => LocationServiceBase$messageJson;
}

abstract class PlaceServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ListMyPlacesResponse> listMyPlaces(
      $pb.ServerContext ctx, $3.ListMyPlacesRequest request);
  $async.Future<$3.CreatePlaceResponse> createPlace(
      $pb.ServerContext ctx, $3.CreatePlaceRequest request);
  $async.Future<$3.UpdatePlaceResponse> updatePlace(
      $pb.ServerContext ctx, $3.UpdatePlaceRequest request);
  $async.Future<$3.DeletePlaceResponse> deletePlace(
      $pb.ServerContext ctx, $3.DeletePlaceRequest request);
  $async.Future<$3.GetPlaceResponse> getPlace(
      $pb.ServerContext ctx, $3.GetPlaceRequest request);
  $async.Future<$3.SearchPlacesResponse> searchPlaces(
      $pb.ServerContext ctx, $3.SearchPlacesRequest request);
  $async.Future<$3.ListPlaceSuggestionsResponse> listPlaceSuggestions(
      $pb.ServerContext ctx, $3.ListPlaceSuggestionsRequest request);
  $async.Future<$3.DismissPlaceSuggestionResponse> dismissPlaceSuggestion(
      $pb.ServerContext ctx, $3.DismissPlaceSuggestionRequest request);
  $async.Future<$3.SavePlaceResponse> savePlace(
      $pb.ServerContext ctx, $3.SavePlaceRequest request);
  $async.Future<$3.UnsavePlaceResponse> unsavePlace(
      $pb.ServerContext ctx, $3.UnsavePlaceRequest request);
  $async.Future<$3.ListSavedPlacesResponse> listSavedPlaces(
      $pb.ServerContext ctx, $3.ListSavedPlacesRequest request);
  $async.Future<$3.ReverseGeocodeResponse> reverseGeocode(
      $pb.ServerContext ctx, $3.ReverseGeocodeRequest request);
  $async.Future<$3.CheckInResponse> checkIn(
      $pb.ServerContext ctx, $3.CheckInRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListMyPlaces':
        return $3.ListMyPlacesRequest();
      case 'CreatePlace':
        return $3.CreatePlaceRequest();
      case 'UpdatePlace':
        return $3.UpdatePlaceRequest();
      case 'DeletePlace':
        return $3.DeletePlaceRequest();
      case 'GetPlace':
        return $3.GetPlaceRequest();
      case 'SearchPlaces':
        return $3.SearchPlacesRequest();
      case 'ListPlaceSuggestions':
        return $3.ListPlaceSuggestionsRequest();
      case 'DismissPlaceSuggestion':
        return $3.DismissPlaceSuggestionRequest();
      case 'SavePlace':
        return $3.SavePlaceRequest();
      case 'UnsavePlace':
        return $3.UnsavePlaceRequest();
      case 'ListSavedPlaces':
        return $3.ListSavedPlacesRequest();
      case 'ReverseGeocode':
        return $3.ReverseGeocodeRequest();
      case 'CheckIn':
        return $3.CheckInRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListMyPlaces':
        return listMyPlaces(ctx, request as $3.ListMyPlacesRequest);
      case 'CreatePlace':
        return createPlace(ctx, request as $3.CreatePlaceRequest);
      case 'UpdatePlace':
        return updatePlace(ctx, request as $3.UpdatePlaceRequest);
      case 'DeletePlace':
        return deletePlace(ctx, request as $3.DeletePlaceRequest);
      case 'GetPlace':
        return getPlace(ctx, request as $3.GetPlaceRequest);
      case 'SearchPlaces':
        return searchPlaces(ctx, request as $3.SearchPlacesRequest);
      case 'ListPlaceSuggestions':
        return listPlaceSuggestions(
            ctx, request as $3.ListPlaceSuggestionsRequest);
      case 'DismissPlaceSuggestion':
        return dismissPlaceSuggestion(
            ctx, request as $3.DismissPlaceSuggestionRequest);
      case 'SavePlace':
        return savePlace(ctx, request as $3.SavePlaceRequest);
      case 'UnsavePlace':
        return unsavePlace(ctx, request as $3.UnsavePlaceRequest);
      case 'ListSavedPlaces':
        return listSavedPlaces(ctx, request as $3.ListSavedPlacesRequest);
      case 'ReverseGeocode':
        return reverseGeocode(ctx, request as $3.ReverseGeocodeRequest);
      case 'CheckIn':
        return checkIn(ctx, request as $3.CheckInRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => PlaceServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PlaceServiceBase$messageJson;
}

abstract class HistoryServiceBase extends $pb.GeneratedService {
  $async.Future<$3.ListVisitsResponse> listVisits(
      $pb.ServerContext ctx, $3.ListVisitsRequest request);
  $async.Future<$3.ListActiveDaysResponse> listActiveDays(
      $pb.ServerContext ctx, $3.ListActiveDaysRequest request);
  $async.Future<$3.GetDayResponse> getDay(
      $pb.ServerContext ctx, $3.GetDayRequest request);
  $async.Future<$3.GetRouteResponse> getRoute(
      $pb.ServerContext ctx, $3.GetRouteRequest request);
  $async.Future<$3.SetDayMemoResponse> setDayMemo(
      $pb.ServerContext ctx, $3.SetDayMemoRequest request);
  $async.Future<$3.ListNightsResponse> listNights(
      $pb.ServerContext ctx, $3.ListNightsRequest request);
  $async.Future<$3.GetStatsResponse> getStats(
      $pb.ServerContext ctx, $3.GetStatsRequest request);
  $async.Future<$3.DeleteHistoryResponse> deleteHistory(
      $pb.ServerContext ctx, $3.DeleteHistoryRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListVisits':
        return $3.ListVisitsRequest();
      case 'ListActiveDays':
        return $3.ListActiveDaysRequest();
      case 'GetDay':
        return $3.GetDayRequest();
      case 'GetRoute':
        return $3.GetRouteRequest();
      case 'SetDayMemo':
        return $3.SetDayMemoRequest();
      case 'ListNights':
        return $3.ListNightsRequest();
      case 'GetStats':
        return $3.GetStatsRequest();
      case 'DeleteHistory':
        return $3.DeleteHistoryRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListVisits':
        return listVisits(ctx, request as $3.ListVisitsRequest);
      case 'ListActiveDays':
        return listActiveDays(ctx, request as $3.ListActiveDaysRequest);
      case 'GetDay':
        return getDay(ctx, request as $3.GetDayRequest);
      case 'GetRoute':
        return getRoute(ctx, request as $3.GetRouteRequest);
      case 'SetDayMemo':
        return setDayMemo(ctx, request as $3.SetDayMemoRequest);
      case 'ListNights':
        return listNights(ctx, request as $3.ListNightsRequest);
      case 'GetStats':
        return getStats(ctx, request as $3.GetStatsRequest);
      case 'DeleteHistory':
        return deleteHistory(ctx, request as $3.DeleteHistoryRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => HistoryServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => HistoryServiceBase$messageJson;
}

abstract class FootprintServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetCellsResponse> getCells(
      $pb.ServerContext ctx, $3.GetCellsRequest request);
  $async.Future<$3.GetFootprintStatsResponse> getStats(
      $pb.ServerContext ctx, $3.GetFootprintStatsRequest request);
  $async.Future<$3.GetLeaderboardResponse> getLeaderboard(
      $pb.ServerContext ctx, $3.GetLeaderboardRequest request);
  $async.Future<$3.GetRecapResponse> getRecap(
      $pb.ServerContext ctx, $3.GetRecapRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetCells':
        return $3.GetCellsRequest();
      case 'GetStats':
        return $3.GetFootprintStatsRequest();
      case 'GetLeaderboard':
        return $3.GetLeaderboardRequest();
      case 'GetRecap':
        return $3.GetRecapRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetCells':
        return getCells(ctx, request as $3.GetCellsRequest);
      case 'GetStats':
        return getStats(ctx, request as $3.GetFootprintStatsRequest);
      case 'GetLeaderboard':
        return getLeaderboard(ctx, request as $3.GetLeaderboardRequest);
      case 'GetRecap':
        return getRecap(ctx, request as $3.GetRecapRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => FootprintServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => FootprintServiceBase$messageJson;
}

abstract class ImportServiceBase extends $pb.GeneratedService {
  $async.Future<$3.StartImportResponse> startImport(
      $pb.ServerContext ctx, $3.StartImportRequest request);
  $async.Future<$3.GetImportResponse> getImport(
      $pb.ServerContext ctx, $3.GetImportRequest request);
  $async.Future<$3.ListImportsResponse> listImports(
      $pb.ServerContext ctx, $3.ListImportsRequest request);
  $async.Future<$3.SetImportSharedResponse> setImportShared(
      $pb.ServerContext ctx, $3.SetImportSharedRequest request);
  $async.Future<$3.CancelImportResponse> cancelImport(
      $pb.ServerContext ctx, $3.CancelImportRequest request);
  $async.Future<$3.UndoImportResponse> undoImport(
      $pb.ServerContext ctx, $3.UndoImportRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'StartImport':
        return $3.StartImportRequest();
      case 'GetImport':
        return $3.GetImportRequest();
      case 'ListImports':
        return $3.ListImportsRequest();
      case 'SetImportShared':
        return $3.SetImportSharedRequest();
      case 'CancelImport':
        return $3.CancelImportRequest();
      case 'UndoImport':
        return $3.UndoImportRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'StartImport':
        return startImport(ctx, request as $3.StartImportRequest);
      case 'GetImport':
        return getImport(ctx, request as $3.GetImportRequest);
      case 'ListImports':
        return listImports(ctx, request as $3.ListImportsRequest);
      case 'SetImportShared':
        return setImportShared(ctx, request as $3.SetImportSharedRequest);
      case 'CancelImport':
        return cancelImport(ctx, request as $3.CancelImportRequest);
      case 'UndoImport':
        return undoImport(ctx, request as $3.UndoImportRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ImportServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ImportServiceBase$messageJson;
}

abstract class TripServiceBase extends $pb.GeneratedService {
  $async.Future<$3.StartTripResponse> startTrip(
      $pb.ServerContext ctx, $3.StartTripRequest request);
  $async.Future<$3.EndTripResponse> endTrip(
      $pb.ServerContext ctx, $3.EndTripRequest request);
  $async.Future<$3.GetTripResponse> getTrip(
      $pb.ServerContext ctx, $3.GetTripRequest request);
  $async.Future<$3.ListActiveTripsResponse> listActiveTrips(
      $pb.ServerContext ctx, $3.ListActiveTripsRequest request);
  $async.Future<$3.GetDirectionsResponse> getDirections(
      $pb.ServerContext ctx, $3.GetDirectionsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'StartTrip':
        return $3.StartTripRequest();
      case 'EndTrip':
        return $3.EndTripRequest();
      case 'GetTrip':
        return $3.GetTripRequest();
      case 'ListActiveTrips':
        return $3.ListActiveTripsRequest();
      case 'GetDirections':
        return $3.GetDirectionsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'StartTrip':
        return startTrip(ctx, request as $3.StartTripRequest);
      case 'EndTrip':
        return endTrip(ctx, request as $3.EndTripRequest);
      case 'GetTrip':
        return getTrip(ctx, request as $3.GetTripRequest);
      case 'ListActiveTrips':
        return listActiveTrips(ctx, request as $3.ListActiveTripsRequest);
      case 'GetDirections':
        return getDirections(ctx, request as $3.GetDirectionsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => TripServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => TripServiceBase$messageJson;
}

abstract class SafetyServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreatePlaceAlertResponse> createPlaceAlert(
      $pb.ServerContext ctx, $3.CreatePlaceAlertRequest request);
  $async.Future<$3.RespondPlaceAlertResponse> respondPlaceAlert(
      $pb.ServerContext ctx, $3.RespondPlaceAlertRequest request);
  $async.Future<$3.ListPlaceAlertsResponse> listPlaceAlerts(
      $pb.ServerContext ctx, $3.ListPlaceAlertsRequest request);
  $async.Future<$3.DeletePlaceAlertResponse> deletePlaceAlert(
      $pb.ServerContext ctx, $3.DeletePlaceAlertRequest request);
  $async.Future<$3.TriggerSosResponse> triggerSos(
      $pb.ServerContext ctx, $3.TriggerSosRequest request);
  $async.Future<$3.ResolveSosResponse> resolveSos(
      $pb.ServerContext ctx, $3.ResolveSosRequest request);
  $async.Future<$3.GetActiveSosResponse> getActiveSos(
      $pb.ServerContext ctx, $3.GetActiveSosRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreatePlaceAlert':
        return $3.CreatePlaceAlertRequest();
      case 'RespondPlaceAlert':
        return $3.RespondPlaceAlertRequest();
      case 'ListPlaceAlerts':
        return $3.ListPlaceAlertsRequest();
      case 'DeletePlaceAlert':
        return $3.DeletePlaceAlertRequest();
      case 'TriggerSos':
        return $3.TriggerSosRequest();
      case 'ResolveSos':
        return $3.ResolveSosRequest();
      case 'GetActiveSos':
        return $3.GetActiveSosRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreatePlaceAlert':
        return createPlaceAlert(ctx, request as $3.CreatePlaceAlertRequest);
      case 'RespondPlaceAlert':
        return respondPlaceAlert(ctx, request as $3.RespondPlaceAlertRequest);
      case 'ListPlaceAlerts':
        return listPlaceAlerts(ctx, request as $3.ListPlaceAlertsRequest);
      case 'DeletePlaceAlert':
        return deletePlaceAlert(ctx, request as $3.DeletePlaceAlertRequest);
      case 'TriggerSos':
        return triggerSos(ctx, request as $3.TriggerSosRequest);
      case 'ResolveSos':
        return resolveSos(ctx, request as $3.ResolveSosRequest);
      case 'GetActiveSos':
        return getActiveSos(ctx, request as $3.GetActiveSosRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => SafetyServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => SafetyServiceBase$messageJson;
}
