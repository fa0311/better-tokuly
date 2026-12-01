// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.community.v1

import tokuly.community.v1.CommunityOuterClass
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.community.v1.CommunityDiscoveryService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CommunityDiscoveryServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.community.v1.CommunityDiscoveryService"
  }

  /** Connect unary RPC `tokuly.community.v1.CommunityDiscoveryService/ListDirectory`. */
  public suspend fun listDirectory(
    request: CommunityOuterClass.ListDirectoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListDirectoryResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityDiscoveryService/ListDirectory",
    request = request,
    responseDefault = CommunityOuterClass.ListDirectoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityDiscoveryService/ListTrending`. */
  public suspend fun listTrending(
    request: CommunityOuterClass.ListTrendingRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListTrendingResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityDiscoveryService/ListTrending",
    request = request,
    responseDefault = CommunityOuterClass.ListTrendingResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityDiscoveryService/ListFriendsCommunities`. */
  public suspend fun listFriendsCommunities(
    request: CommunityOuterClass.ListFriendsCommunitiesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListFriendsCommunitiesResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityDiscoveryService/ListFriendsCommunities",
    request = request,
    responseDefault = CommunityOuterClass.ListFriendsCommunitiesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityDiscoveryService/ListSchoolCommunities`. */
  public suspend fun listSchoolCommunities(
    request: CommunityOuterClass.ListSchoolCommunitiesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListSchoolCommunitiesResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityDiscoveryService/ListSchoolCommunities",
    request = request,
    responseDefault = CommunityOuterClass.ListSchoolCommunitiesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityDiscoveryService/ListPopularTags`. */
  public suspend fun listPopularTags(
    request: CommunityOuterClass.ListPopularTagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListPopularTagsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityDiscoveryService/ListPopularTags",
    request = request,
    responseDefault = CommunityOuterClass.ListPopularTagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
