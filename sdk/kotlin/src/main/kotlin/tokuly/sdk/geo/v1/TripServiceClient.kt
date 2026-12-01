// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.geo.v1

import tokuly.geo.v1.Geo
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.geo.v1.TripService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class TripServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.geo.v1.TripService"
  }

  /** Connect unary RPC `tokuly.geo.v1.TripService/StartTrip`. */
  public suspend fun startTrip(
    request: Geo.StartTripRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.StartTripResponse = transport.unary(
    path = "/tokuly.geo.v1.TripService/StartTrip",
    request = request,
    responseDefault = Geo.StartTripResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.TripService/EndTrip`. */
  public suspend fun endTrip(
    request: Geo.EndTripRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.EndTripResponse = transport.unary(
    path = "/tokuly.geo.v1.TripService/EndTrip",
    request = request,
    responseDefault = Geo.EndTripResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.TripService/GetTrip`. */
  public suspend fun getTrip(
    request: Geo.GetTripRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetTripResponse = transport.unary(
    path = "/tokuly.geo.v1.TripService/GetTrip",
    request = request,
    responseDefault = Geo.GetTripResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.TripService/ListActiveTrips`. */
  public suspend fun listActiveTrips(
    request: Geo.ListActiveTripsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListActiveTripsResponse = transport.unary(
    path = "/tokuly.geo.v1.TripService/ListActiveTrips",
    request = request,
    responseDefault = Geo.ListActiveTripsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.TripService/GetDirections`. */
  public suspend fun getDirections(
    request: Geo.GetDirectionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetDirectionsResponse = transport.unary(
    path = "/tokuly.geo.v1.TripService/GetDirections",
    request = request,
    responseDefault = Geo.GetDirectionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
