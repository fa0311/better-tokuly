// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.feed.v1

import tokuly.feed.v1.Feed
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.feed.v1.MapStoryService`.
 *
 * All 3 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MapStoryServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.feed.v1.MapStoryService"
  }

  /** Connect unary RPC `tokuly.feed.v1.MapStoryService/ListMapStories`. */
  public suspend fun listMapStories(
    request: Feed.ListMapStoriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListMapStoriesResponse = transport.unary(
    path = "/tokuly.feed.v1.MapStoryService/ListMapStories",
    request = request,
    responseDefault = Feed.ListMapStoriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.MapStoryService/GetMapStoryTray`. */
  public suspend fun getMapStoryTray(
    request: Feed.GetMapStoryTrayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.GetMapStoryTrayResponse = transport.unary(
    path = "/tokuly.feed.v1.MapStoryService/GetMapStoryTray",
    request = request,
    responseDefault = Feed.GetMapStoryTrayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.MapStoryService/MarkMapStorySeen`. */
  public suspend fun markMapStorySeen(
    request: Feed.MarkMapStorySeenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.MarkMapStorySeenResponse = transport.unary(
    path = "/tokuly.feed.v1.MapStoryService/MarkMapStorySeen",
    request = request,
    responseDefault = Feed.MarkMapStorySeenResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
