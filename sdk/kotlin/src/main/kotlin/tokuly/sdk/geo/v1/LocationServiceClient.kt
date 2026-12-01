// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.geo.v1

import kotlinx.coroutines.flow.Flow
import tokuly.geo.v1.Geo
import tokuly.sdk.ConnectTransport
import tokuly.sdk.StreamEnd

/** Typed client for `tokuly.geo.v1.LocationService`.
 *
 * All 13 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class LocationServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.geo.v1.LocationService"
  }

  /** Connect unary RPC `tokuly.geo.v1.LocationService/ReportLocations`. */
  public suspend fun reportLocations(
    request: Geo.ReportLocationsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ReportLocationsResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/ReportLocations",
    request = request,
    responseDefault = Geo.ReportLocationsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/StopSharing`. */
  public suspend fun stopSharing(
    request: Geo.StopSharingRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.StopSharingResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/StopSharing",
    request = request,
    responseDefault = Geo.StopSharingResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/ListFriendLocations`. */
  public suspend fun listFriendLocations(
    request: Geo.ListFriendLocationsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListFriendLocationsResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/ListFriendLocations",
    request = request,
    responseDefault = Geo.ListFriendLocationsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect server-streaming RPC `tokuly.geo.v1.LocationService/WatchFriendLocations`. */
  public fun watchFriendLocations(
    request: Geo.WatchFriendLocationsRequest,
    onEnd: ((StreamEnd) -> Unit)? = null,
  ): Flow<Geo.WatchFriendLocationsResponse> = transport.serverStream(
    path = "/tokuly.geo.v1.LocationService/WatchFriendLocations",
    request = request,
    responseDefault = Geo.WatchFriendLocationsResponse.getDefaultInstance(),
    onEnd = onEnd,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/GetMyLocation`. */
  public suspend fun getMyLocation(
    request: Geo.GetMyLocationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetMyLocationResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/GetMyLocation",
    request = request,
    responseDefault = Geo.GetMyLocationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/GetGhostSettings`. */
  public suspend fun getGhostSettings(
    request: Geo.GetGhostSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetGhostSettingsResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/GetGhostSettings",
    request = request,
    responseDefault = Geo.GetGhostSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/SetGhostMode`. */
  public suspend fun setGhostMode(
    request: Geo.SetGhostModeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.SetGhostModeResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/SetGhostMode",
    request = request,
    responseDefault = Geo.SetGhostModeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/ListGatherings`. */
  public suspend fun listGatherings(
    request: Geo.ListGatheringsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListGatheringsResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/ListGatherings",
    request = request,
    responseDefault = Geo.ListGatheringsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/CreateLiveShare`. */
  public suspend fun createLiveShare(
    request: Geo.CreateLiveShareRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.CreateLiveShareResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/CreateLiveShare",
    request = request,
    responseDefault = Geo.CreateLiveShareResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/ListLiveShares`. */
  public suspend fun listLiveShares(
    request: Geo.ListLiveSharesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListLiveSharesResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/ListLiveShares",
    request = request,
    responseDefault = Geo.ListLiveSharesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/RevokeLiveShare`. */
  public suspend fun revokeLiveShare(
    request: Geo.RevokeLiveShareRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.RevokeLiveShareResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/RevokeLiveShare",
    request = request,
    responseDefault = Geo.RevokeLiveShareResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.LocationService/GetLiveShare`. */
  public suspend fun getLiveShare(
    request: Geo.GetLiveShareRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetLiveShareResponse = transport.unary(
    path = "/tokuly.geo.v1.LocationService/GetLiveShare",
    request = request,
    responseDefault = Geo.GetLiveShareResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect server-streaming RPC `tokuly.geo.v1.LocationService/WatchLiveShare`. */
  public fun watchLiveShare(
    request: Geo.WatchLiveShareRequest,
    onEnd: ((StreamEnd) -> Unit)? = null,
  ): Flow<Geo.WatchLiveShareResponse> = transport.serverStream(
    path = "/tokuly.geo.v1.LocationService/WatchLiveShare",
    request = request,
    responseDefault = Geo.WatchLiveShareResponse.getDefaultInstance(),
    onEnd = onEnd,
  )
}
