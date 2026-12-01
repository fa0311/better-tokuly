// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.search.v1

import tokuly.sdk.ConnectTransport
import tokuly.search.v1.Search

/** Typed client for `tokuly.search.v1.SearchAdminService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class SearchAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.search.v1.SearchAdminService"
  }

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/GetIndexStats`. */
  public suspend fun getIndexStats(
    request: Search.GetIndexStatsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.GetIndexStatsResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/GetIndexStats",
    request = request,
    responseDefault = Search.GetIndexStatsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/Reindex`. */
  public suspend fun reindex(
    request: Search.ReindexRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.ReindexResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/Reindex",
    request = request,
    responseDefault = Search.ReindexResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/DeleteDocument`. */
  public suspend fun deleteDocument(
    request: Search.DeleteDocumentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.DeleteDocumentResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/DeleteDocument",
    request = request,
    responseDefault = Search.DeleteDocumentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/ListBlockedTerms`. */
  public suspend fun listBlockedTerms(
    request: Search.ListBlockedTermsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.ListBlockedTermsResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/ListBlockedTerms",
    request = request,
    responseDefault = Search.ListBlockedTermsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/AddBlockedTerm`. */
  public suspend fun addBlockedTerm(
    request: Search.AddBlockedTermRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.AddBlockedTermResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/AddBlockedTerm",
    request = request,
    responseDefault = Search.AddBlockedTermResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/RemoveBlockedTerm`. */
  public suspend fun removeBlockedTerm(
    request: Search.RemoveBlockedTermRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.RemoveBlockedTermResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/RemoveBlockedTerm",
    request = request,
    responseDefault = Search.RemoveBlockedTermResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/ListSynonymGroups`. */
  public suspend fun listSynonymGroups(
    request: Search.ListSynonymGroupsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.ListSynonymGroupsResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/ListSynonymGroups",
    request = request,
    responseDefault = Search.ListSynonymGroupsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/SaveSynonymGroup`. */
  public suspend fun saveSynonymGroup(
    request: Search.SaveSynonymGroupRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.SaveSynonymGroupResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/SaveSynonymGroup",
    request = request,
    responseDefault = Search.SaveSynonymGroupResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.search.v1.SearchAdminService/DeleteSynonymGroup`. */
  public suspend fun deleteSynonymGroup(
    request: Search.DeleteSynonymGroupRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Search.DeleteSynonymGroupResponse = transport.unary(
    path = "/tokuly.search.v1.SearchAdminService/DeleteSynonymGroup",
    request = request,
    responseDefault = Search.DeleteSynonymGroupResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
