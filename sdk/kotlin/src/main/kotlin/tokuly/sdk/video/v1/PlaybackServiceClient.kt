// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.video.v1

import tokuly.sdk.ConnectTransport
import tokuly.video.v1.VideoOuterClass

/** Typed client for `tokuly.video.v1.PlaybackService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PlaybackServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.video.v1.PlaybackService"
  }

  /** Connect unary RPC `tokuly.video.v1.PlaybackService/StartPlayback`. */
  public suspend fun startPlayback(
    request: VideoOuterClass.StartPlaybackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.StartPlaybackResponse = transport.unary(
    path = "/tokuly.video.v1.PlaybackService/StartPlayback",
    request = request,
    responseDefault = VideoOuterClass.StartPlaybackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaybackService/ReportPlayback`. */
  public suspend fun reportPlayback(
    request: VideoOuterClass.ReportPlaybackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ReportPlaybackResponse = transport.unary(
    path = "/tokuly.video.v1.PlaybackService/ReportPlayback",
    request = request,
    responseDefault = VideoOuterClass.ReportPlaybackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaybackService/ListWatchHistory`. */
  public suspend fun listWatchHistory(
    request: VideoOuterClass.ListWatchHistoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListWatchHistoryResponse = transport.unary(
    path = "/tokuly.video.v1.PlaybackService/ListWatchHistory",
    request = request,
    responseDefault = VideoOuterClass.ListWatchHistoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaybackService/RemoveWatchHistoryItem`. */
  public suspend fun removeWatchHistoryItem(
    request: VideoOuterClass.RemoveWatchHistoryItemRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.RemoveWatchHistoryItemResponse = transport.unary(
    path = "/tokuly.video.v1.PlaybackService/RemoveWatchHistoryItem",
    request = request,
    responseDefault = VideoOuterClass.RemoveWatchHistoryItemResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaybackService/ClearWatchHistory`. */
  public suspend fun clearWatchHistory(
    request: VideoOuterClass.ClearWatchHistoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ClearWatchHistoryResponse = transport.unary(
    path = "/tokuly.video.v1.PlaybackService/ClearWatchHistory",
    request = request,
    responseDefault = VideoOuterClass.ClearWatchHistoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaybackService/GetWatchHistorySettings`. */
  public suspend fun getWatchHistorySettings(
    request: VideoOuterClass.GetWatchHistorySettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetWatchHistorySettingsResponse = transport.unary(
    path = "/tokuly.video.v1.PlaybackService/GetWatchHistorySettings",
    request = request,
    responseDefault = VideoOuterClass.GetWatchHistorySettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaybackService/SetWatchHistoryPaused`. */
  public suspend fun setWatchHistoryPaused(
    request: VideoOuterClass.SetWatchHistoryPausedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.SetWatchHistoryPausedResponse = transport.unary(
    path = "/tokuly.video.v1.PlaybackService/SetWatchHistoryPaused",
    request = request,
    responseDefault = VideoOuterClass.SetWatchHistoryPausedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
