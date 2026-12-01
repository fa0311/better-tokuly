// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.search.v1

import tokuly.sdk.ConnectTransport
import tokuly.search.v1.Search

/** Typed client for `tokuly.search.v1.SearchService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class SearchServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.search.v1.SearchService"
  }

  /** Connect unary RPC `tokuly.search.v1.SearchService/Search`. */
  public suspend fun search(
    request: Search.SearchRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.SearchResponse = transport.unary(
    path = "/tokuly.search.v1.SearchService/Search",
    request = request,
    responseDefault = Search.SearchResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchService/Suggest`. */
  public suspend fun suggest(
    request: Search.SuggestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.SuggestResponse = transport.unary(
    path = "/tokuly.search.v1.SearchService/Suggest",
    request = request,
    responseDefault = Search.SuggestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchService/GetTrending`. */
  public suspend fun getTrending(
    request: Search.GetTrendingRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.GetTrendingResponse = transport.unary(
    path = "/tokuly.search.v1.SearchService/GetTrending",
    request = request,
    responseDefault = Search.GetTrendingResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchService/ListRecentSearches`. */
  public suspend fun listRecentSearches(
    request: Search.ListRecentSearchesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.ListRecentSearchesResponse = transport.unary(
    path = "/tokuly.search.v1.SearchService/ListRecentSearches",
    request = request,
    responseDefault = Search.ListRecentSearchesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchService/DeleteRecentSearch`. */
  public suspend fun deleteRecentSearch(
    request: Search.DeleteRecentSearchRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.DeleteRecentSearchResponse = transport.unary(
    path = "/tokuly.search.v1.SearchService/DeleteRecentSearch",
    request = request,
    responseDefault = Search.DeleteRecentSearchResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchService/ClearRecentSearches`. */
  public suspend fun clearRecentSearches(
    request: Search.ClearRecentSearchesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.ClearRecentSearchesResponse = transport.unary(
    path = "/tokuly.search.v1.SearchService/ClearRecentSearches",
    request = request,
    responseDefault = Search.ClearRecentSearchesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchService/SetHistoryPaused`. */
  public suspend fun setHistoryPaused(
    request: Search.SetHistoryPausedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.SetHistoryPausedResponse = transport.unary(
    path = "/tokuly.search.v1.SearchService/SetHistoryPaused",
    request = request,
    responseDefault = Search.SetHistoryPausedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
