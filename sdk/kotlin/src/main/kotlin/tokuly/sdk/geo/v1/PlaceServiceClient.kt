// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.geo.v1

import tokuly.geo.v1.Geo
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.geo.v1.PlaceService`.
 *
 * All 13 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PlaceServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.geo.v1.PlaceService"
  }

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/ListMyPlaces`. */
  public suspend fun listMyPlaces(
    request: Geo.ListMyPlacesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListMyPlacesResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/ListMyPlaces",
    request = request,
    responseDefault = Geo.ListMyPlacesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/CreatePlace`. */
  public suspend fun createPlace(
    request: Geo.CreatePlaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.CreatePlaceResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/CreatePlace",
    request = request,
    responseDefault = Geo.CreatePlaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/UpdatePlace`. */
  public suspend fun updatePlace(
    request: Geo.UpdatePlaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.UpdatePlaceResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/UpdatePlace",
    request = request,
    responseDefault = Geo.UpdatePlaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/DeletePlace`. */
  public suspend fun deletePlace(
    request: Geo.DeletePlaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.DeletePlaceResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/DeletePlace",
    request = request,
    responseDefault = Geo.DeletePlaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/GetPlace`. */
  public suspend fun getPlace(
    request: Geo.GetPlaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetPlaceResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/GetPlace",
    request = request,
    responseDefault = Geo.GetPlaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/SearchPlaces`. */
  public suspend fun searchPlaces(
    request: Geo.SearchPlacesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.SearchPlacesResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/SearchPlaces",
    request = request,
    responseDefault = Geo.SearchPlacesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/ListPlaceSuggestions`. */
  public suspend fun listPlaceSuggestions(
    request: Geo.ListPlaceSuggestionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListPlaceSuggestionsResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/ListPlaceSuggestions",
    request = request,
    responseDefault = Geo.ListPlaceSuggestionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/DismissPlaceSuggestion`. */
  public suspend fun dismissPlaceSuggestion(
    request: Geo.DismissPlaceSuggestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.DismissPlaceSuggestionResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/DismissPlaceSuggestion",
    request = request,
    responseDefault = Geo.DismissPlaceSuggestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/SavePlace`. */
  public suspend fun savePlace(
    request: Geo.SavePlaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.SavePlaceResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/SavePlace",
    request = request,
    responseDefault = Geo.SavePlaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/UnsavePlace`. */
  public suspend fun unsavePlace(
    request: Geo.UnsavePlaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.UnsavePlaceResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/UnsavePlace",
    request = request,
    responseDefault = Geo.UnsavePlaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/ListSavedPlaces`. */
  public suspend fun listSavedPlaces(
    request: Geo.ListSavedPlacesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListSavedPlacesResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/ListSavedPlaces",
    request = request,
    responseDefault = Geo.ListSavedPlacesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/ReverseGeocode`. */
  public suspend fun reverseGeocode(
    request: Geo.ReverseGeocodeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ReverseGeocodeResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/ReverseGeocode",
    request = request,
    responseDefault = Geo.ReverseGeocodeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.PlaceService/CheckIn`. */
  public suspend fun checkIn(
    request: Geo.CheckInRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.CheckInResponse = transport.unary(
    path = "/tokuly.geo.v1.PlaceService/CheckIn",
    request = request,
    responseDefault = Geo.CheckInResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
