// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.shorts.v1

import tokuly.sdk.ConnectTransport
import tokuly.shorts.v1.Shorts

/** Typed client for `tokuly.shorts.v1.ShortFeedService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ShortFeedServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.shorts.v1.ShortFeedService"
  }

  /** Connect unary RPC `tokuly.shorts.v1.ShortFeedService/GetForYouFeed`. */
  public suspend fun getForYouFeed(
    request: Shorts.GetForYouFeedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.GetForYouFeedResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortFeedService/GetForYouFeed",
    request = request,
    responseDefault = Shorts.GetForYouFeedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortFeedService/GetFollowingFeed`. */
  public suspend fun getFollowingFeed(
    request: Shorts.GetFollowingFeedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.GetFollowingFeedResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortFeedService/GetFollowingFeed",
    request = request,
    responseDefault = Shorts.GetFollowingFeedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortFeedService/GetFriendsFeed`. */
  public suspend fun getFriendsFeed(
    request: Shorts.GetFriendsFeedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.GetFriendsFeedResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortFeedService/GetFriendsFeed",
    request = request,
    responseDefault = Shorts.GetFriendsFeedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortFeedService/ReportPlayback`. */
  public suspend fun reportPlayback(
    request: Shorts.ReportPlaybackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ReportPlaybackResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortFeedService/ReportPlayback",
    request = request,
    responseDefault = Shorts.ReportPlaybackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortFeedService/MarkNotInterested`. */
  public suspend fun markNotInterested(
    request: Shorts.MarkNotInterestedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.MarkNotInterestedResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortFeedService/MarkNotInterested",
    request = request,
    responseDefault = Shorts.MarkNotInterestedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortFeedService/UndoNotInterested`. */
  public suspend fun undoNotInterested(
    request: Shorts.UndoNotInterestedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.UndoNotInterestedResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortFeedService/UndoNotInterested",
    request = request,
    responseDefault = Shorts.UndoNotInterestedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
