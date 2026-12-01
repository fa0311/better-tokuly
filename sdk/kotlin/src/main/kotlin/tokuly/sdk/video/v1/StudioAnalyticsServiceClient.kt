// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.video.v1

import tokuly.sdk.ConnectTransport
import tokuly.video.v1.VideoOuterClass

/** Typed client for `tokuly.video.v1.StudioAnalyticsService`.
 *
 * All 3 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StudioAnalyticsServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.video.v1.StudioAnalyticsService"
  }

  /** Connect unary RPC `tokuly.video.v1.StudioAnalyticsService/GetChannelAnalytics`. */
  public suspend fun getChannelAnalytics(
    request: VideoOuterClass.GetChannelAnalyticsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetChannelAnalyticsResponse = transport.unary(
    path = "/tokuly.video.v1.StudioAnalyticsService/GetChannelAnalytics",
    request = request,
    responseDefault = VideoOuterClass.GetChannelAnalyticsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.StudioAnalyticsService/GetVideoAnalytics`. */
  public suspend fun getVideoAnalytics(
    request: VideoOuterClass.GetVideoAnalyticsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetVideoAnalyticsResponse = transport.unary(
    path = "/tokuly.video.v1.StudioAnalyticsService/GetVideoAnalytics",
    request = request,
    responseDefault = VideoOuterClass.GetVideoAnalyticsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.StudioAnalyticsService/GetRealtimeAnalytics`. */
  public suspend fun getRealtimeAnalytics(
    request: VideoOuterClass.GetRealtimeAnalyticsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetRealtimeAnalyticsResponse = transport.unary(
    path = "/tokuly.video.v1.StudioAnalyticsService/GetRealtimeAnalytics",
    request = request,
    responseDefault = VideoOuterClass.GetRealtimeAnalyticsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
