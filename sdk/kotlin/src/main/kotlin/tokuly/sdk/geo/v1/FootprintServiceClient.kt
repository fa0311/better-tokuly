// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.geo.v1

import tokuly.geo.v1.Geo
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.geo.v1.FootprintService`.
 *
 * All 4 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class FootprintServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.geo.v1.FootprintService"
  }

  /** Connect unary RPC `tokuly.geo.v1.FootprintService/GetCells`. */
  public suspend fun getCells(
    request: Geo.GetCellsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetCellsResponse = transport.unary(
    path = "/tokuly.geo.v1.FootprintService/GetCells",
    request = request,
    responseDefault = Geo.GetCellsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.FootprintService/GetStats`. */
  public suspend fun getStats(
    request: Geo.GetFootprintStatsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetFootprintStatsResponse = transport.unary(
    path = "/tokuly.geo.v1.FootprintService/GetStats",
    request = request,
    responseDefault = Geo.GetFootprintStatsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.FootprintService/GetLeaderboard`. */
  public suspend fun getLeaderboard(
    request: Geo.GetLeaderboardRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetLeaderboardResponse = transport.unary(
    path = "/tokuly.geo.v1.FootprintService/GetLeaderboard",
    request = request,
    responseDefault = Geo.GetLeaderboardResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.FootprintService/GetRecap`. */
  public suspend fun getRecap(
    request: Geo.GetRecapRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetRecapResponse = transport.unary(
    path = "/tokuly.geo.v1.FootprintService/GetRecap",
    request = request,
    responseDefault = Geo.GetRecapResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
