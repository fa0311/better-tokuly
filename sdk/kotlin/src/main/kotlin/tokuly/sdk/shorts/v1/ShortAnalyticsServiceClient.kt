// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.shorts.v1

import tokuly.sdk.ConnectTransport
import tokuly.shorts.v1.Shorts

/** Typed client for `tokuly.shorts.v1.ShortAnalyticsService`.
 *
 * All 2 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ShortAnalyticsServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.shorts.v1.ShortAnalyticsService"
  }

  /** Connect unary RPC `tokuly.shorts.v1.ShortAnalyticsService/GetShortAnalytics`. */
  public suspend fun getShortAnalytics(
    request: Shorts.GetShortAnalyticsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.GetShortAnalyticsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortAnalyticsService/GetShortAnalytics",
    request = request,
    responseDefault = Shorts.GetShortAnalyticsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortAnalyticsService/GetChannelShortsAnalytics`. */
  public suspend fun getChannelShortsAnalytics(
    request: Shorts.GetChannelShortsAnalyticsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.GetChannelShortsAnalyticsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortAnalyticsService/GetChannelShortsAnalytics",
    request = request,
    responseDefault = Shorts.GetChannelShortsAnalyticsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
