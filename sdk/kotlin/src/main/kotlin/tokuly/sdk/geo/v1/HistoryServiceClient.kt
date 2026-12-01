// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.geo.v1

import tokuly.geo.v1.Geo
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.geo.v1.HistoryService`.
 *
 * All 8 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class HistoryServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.geo.v1.HistoryService"
  }

  /** Connect unary RPC `tokuly.geo.v1.HistoryService/ListVisits`. */
  public suspend fun listVisits(
    request: Geo.ListVisitsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListVisitsResponse = transport.unary(
    path = "/tokuly.geo.v1.HistoryService/ListVisits",
    request = request,
    responseDefault = Geo.ListVisitsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.HistoryService/ListActiveDays`. */
  public suspend fun listActiveDays(
    request: Geo.ListActiveDaysRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListActiveDaysResponse = transport.unary(
    path = "/tokuly.geo.v1.HistoryService/ListActiveDays",
    request = request,
    responseDefault = Geo.ListActiveDaysResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.HistoryService/GetDay`. */
  public suspend fun getDay(
    request: Geo.GetDayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetDayResponse = transport.unary(
    path = "/tokuly.geo.v1.HistoryService/GetDay",
    request = request,
    responseDefault = Geo.GetDayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.HistoryService/GetRoute`. */
  public suspend fun getRoute(
    request: Geo.GetRouteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetRouteResponse = transport.unary(
    path = "/tokuly.geo.v1.HistoryService/GetRoute",
    request = request,
    responseDefault = Geo.GetRouteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.HistoryService/SetDayMemo`. */
  public suspend fun setDayMemo(
    request: Geo.SetDayMemoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.SetDayMemoResponse = transport.unary(
    path = "/tokuly.geo.v1.HistoryService/SetDayMemo",
    request = request,
    responseDefault = Geo.SetDayMemoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.HistoryService/ListNights`. */
  public suspend fun listNights(
    request: Geo.ListNightsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListNightsResponse = transport.unary(
    path = "/tokuly.geo.v1.HistoryService/ListNights",
    request = request,
    responseDefault = Geo.ListNightsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.HistoryService/GetStats`. */
  public suspend fun getStats(
    request: Geo.GetStatsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetStatsResponse = transport.unary(
    path = "/tokuly.geo.v1.HistoryService/GetStats",
    request = request,
    responseDefault = Geo.GetStatsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.HistoryService/DeleteHistory`. */
  public suspend fun deleteHistory(
    request: Geo.DeleteHistoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.DeleteHistoryResponse = transport.unary(
    path = "/tokuly.geo.v1.HistoryService/DeleteHistory",
    request = request,
    responseDefault = Geo.DeleteHistoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
