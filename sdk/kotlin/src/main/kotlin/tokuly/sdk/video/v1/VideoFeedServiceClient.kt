// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.video.v1

import tokuly.sdk.ConnectTransport
import tokuly.video.v1.VideoOuterClass

/** Typed client for `tokuly.video.v1.VideoFeedService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class VideoFeedServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.video.v1.VideoFeedService"
  }

  /** Connect unary RPC `tokuly.video.v1.VideoFeedService/GetHomeFeed`. */
  public suspend fun getHomeFeed(
    request: VideoOuterClass.GetHomeFeedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetHomeFeedResponse = transport.unary(
    path = "/tokuly.video.v1.VideoFeedService/GetHomeFeed",
    request = request,
    responseDefault = VideoOuterClass.GetHomeFeedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoFeedService/GetSubscriptionsFeed`. */
  public suspend fun getSubscriptionsFeed(
    request: VideoOuterClass.GetSubscriptionsFeedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetSubscriptionsFeedResponse = transport.unary(
    path = "/tokuly.video.v1.VideoFeedService/GetSubscriptionsFeed",
    request = request,
    responseDefault = VideoOuterClass.GetSubscriptionsFeedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoFeedService/ListTrending`. */
  public suspend fun listTrending(
    request: VideoOuterClass.ListTrendingRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListTrendingResponse = transport.unary(
    path = "/tokuly.video.v1.VideoFeedService/ListTrending",
    request = request,
    responseDefault = VideoOuterClass.ListTrendingResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoFeedService/ListRelatedVideos`. */
  public suspend fun listRelatedVideos(
    request: VideoOuterClass.ListRelatedVideosRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListRelatedVideosResponse = transport.unary(
    path = "/tokuly.video.v1.VideoFeedService/ListRelatedVideos",
    request = request,
    responseDefault = VideoOuterClass.ListRelatedVideosResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoFeedService/MarkNotInterested`. */
  public suspend fun markNotInterested(
    request: VideoOuterClass.MarkNotInterestedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.MarkNotInterestedResponse = transport.unary(
    path = "/tokuly.video.v1.VideoFeedService/MarkNotInterested",
    request = request,
    responseDefault = VideoOuterClass.MarkNotInterestedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoFeedService/UndoNotInterested`. */
  public suspend fun undoNotInterested(
    request: VideoOuterClass.UndoNotInterestedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.UndoNotInterestedResponse = transport.unary(
    path = "/tokuly.video.v1.VideoFeedService/UndoNotInterested",
    request = request,
    responseDefault = VideoOuterClass.UndoNotInterestedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
