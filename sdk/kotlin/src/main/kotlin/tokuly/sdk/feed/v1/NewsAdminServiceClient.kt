// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.feed.v1

import tokuly.feed.v1.Feed
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.feed.v1.NewsAdminService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class NewsAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.feed.v1.NewsAdminService"
  }

  /** Connect unary RPC `tokuly.feed.v1.NewsAdminService/ListManagedNewsSources`. */
  public suspend fun listManagedNewsSources(
    request: Feed.ListManagedNewsSourcesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListManagedNewsSourcesResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsAdminService/ListManagedNewsSources",
    request = request,
    responseDefault = Feed.ListManagedNewsSourcesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsAdminService/CreateNewsSource`. */
  public suspend fun createNewsSource(
    request: Feed.CreateNewsSourceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.CreateNewsSourceResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsAdminService/CreateNewsSource",
    request = request,
    responseDefault = Feed.CreateNewsSourceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsAdminService/UpdateNewsSource`. */
  public suspend fun updateNewsSource(
    request: Feed.UpdateNewsSourceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.UpdateNewsSourceResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsAdminService/UpdateNewsSource",
    request = request,
    responseDefault = Feed.UpdateNewsSourceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsAdminService/DeleteNewsSource`. */
  public suspend fun deleteNewsSource(
    request: Feed.DeleteNewsSourceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.DeleteNewsSourceResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsAdminService/DeleteNewsSource",
    request = request,
    responseDefault = Feed.DeleteNewsSourceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsAdminService/RefreshNewsSources`. */
  public suspend fun refreshNewsSources(
    request: Feed.RefreshNewsSourcesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.RefreshNewsSourcesResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsAdminService/RefreshNewsSources",
    request = request,
    responseDefault = Feed.RefreshNewsSourcesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsAdminService/RemoveNewsArticle`. */
  public suspend fun removeNewsArticle(
    request: Feed.RemoveNewsArticleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.RemoveNewsArticleResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsAdminService/RemoveNewsArticle",
    request = request,
    responseDefault = Feed.RemoveNewsArticleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
