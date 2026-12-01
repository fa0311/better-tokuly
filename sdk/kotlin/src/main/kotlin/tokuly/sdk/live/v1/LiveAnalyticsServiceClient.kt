// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.live.v1

import tokuly.live.v1.Live
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.live.v1.LiveAnalyticsService`.
 *
 * All 3 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class LiveAnalyticsServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.live.v1.LiveAnalyticsService"
  }

  /** Connect unary RPC `tokuly.live.v1.LiveAnalyticsService/GetRealtimeStats`. */
  public suspend fun getRealtimeStats(
    request: Live.GetRealtimeStatsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetRealtimeStatsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveAnalyticsService/GetRealtimeStats",
    request = request,
    responseDefault = Live.GetRealtimeStatsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveAnalyticsService/GetStreamAnalytics`. */
  public suspend fun getStreamAnalytics(
    request: Live.GetStreamAnalyticsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetStreamAnalyticsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveAnalyticsService/GetStreamAnalytics",
    request = request,
    responseDefault = Live.GetStreamAnalyticsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveAnalyticsService/ListStreamReports`. */
  public suspend fun listStreamReports(
    request: Live.ListStreamReportsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListStreamReportsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveAnalyticsService/ListStreamReports",
    request = request,
    responseDefault = Live.ListStreamReportsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
