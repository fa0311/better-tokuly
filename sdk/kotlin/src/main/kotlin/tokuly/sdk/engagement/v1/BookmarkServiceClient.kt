// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.engagement.v1

import tokuly.engagement.v1.Engagement
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.engagement.v1.BookmarkService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class BookmarkServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.engagement.v1.BookmarkService"
  }

  /** Connect unary RPC `tokuly.engagement.v1.BookmarkService/AddBookmark`. */
  public suspend fun addBookmark(
    request: Engagement.AddBookmarkRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.AddBookmarkResponse = transport.unary(
    path = "/tokuly.engagement.v1.BookmarkService/AddBookmark",
    request = request,
    responseDefault = Engagement.AddBookmarkResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.BookmarkService/RemoveBookmark`. */
  public suspend fun removeBookmark(
    request: Engagement.RemoveBookmarkRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.RemoveBookmarkResponse = transport.unary(
    path = "/tokuly.engagement.v1.BookmarkService/RemoveBookmark",
    request = request,
    responseDefault = Engagement.RemoveBookmarkResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.BookmarkService/ListBookmarks`. */
  public suspend fun listBookmarks(
    request: Engagement.ListBookmarksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListBookmarksResponse = transport.unary(
    path = "/tokuly.engagement.v1.BookmarkService/ListBookmarks",
    request = request,
    responseDefault = Engagement.ListBookmarksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.BookmarkService/ListCollections`. */
  public suspend fun listCollections(
    request: Engagement.ListCollectionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListCollectionsResponse = transport.unary(
    path = "/tokuly.engagement.v1.BookmarkService/ListCollections",
    request = request,
    responseDefault = Engagement.ListCollectionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.BookmarkService/CreateCollection`. */
  public suspend fun createCollection(
    request: Engagement.CreateCollectionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.CreateCollectionResponse = transport.unary(
    path = "/tokuly.engagement.v1.BookmarkService/CreateCollection",
    request = request,
    responseDefault = Engagement.CreateCollectionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.BookmarkService/UpdateCollection`. */
  public suspend fun updateCollection(
    request: Engagement.UpdateCollectionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.UpdateCollectionResponse = transport.unary(
    path = "/tokuly.engagement.v1.BookmarkService/UpdateCollection",
    request = request,
    responseDefault = Engagement.UpdateCollectionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.BookmarkService/DeleteCollection`. */
  public suspend fun deleteCollection(
    request: Engagement.DeleteCollectionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.DeleteCollectionResponse = transport.unary(
    path = "/tokuly.engagement.v1.BookmarkService/DeleteCollection",
    request = request,
    responseDefault = Engagement.DeleteCollectionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
