// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.feed.v1

import tokuly.feed.v1.Feed
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.feed.v1.HomeFeedService`.
 *
 * All 1 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class HomeFeedServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.feed.v1.HomeFeedService"
  }

  /** Connect unary RPC `tokuly.feed.v1.HomeFeedService/ListHomeFeed`. */
  public suspend fun listHomeFeed(
    request: Feed.ListHomeFeedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListHomeFeedResponse = transport.unary(
    path = "/tokuly.feed.v1.HomeFeedService/ListHomeFeed",
    request = request,
    responseDefault = Feed.ListHomeFeedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
