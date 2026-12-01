// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.identity.v1

import tokuly.identity.v1.Identity
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.identity.v1.ProfileService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ProfileServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.identity.v1.ProfileService"
  }

  /** Connect unary RPC `tokuly.identity.v1.ProfileService/GetProfile`. */
  public suspend fun getProfile(
    request: Identity.GetProfileRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.GetProfileResponse = transport.unary(
    path = "/tokuly.identity.v1.ProfileService/GetProfile",
    request = request,
    responseDefault = Identity.GetProfileResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.ProfileService/BatchGetUsers`. */
  public suspend fun batchGetUsers(
    request: Identity.BatchGetUsersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.BatchGetUsersResponse = transport.unary(
    path = "/tokuly.identity.v1.ProfileService/BatchGetUsers",
    request = request,
    responseDefault = Identity.BatchGetUsersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.ProfileService/SearchUsers`. */
  public suspend fun searchUsers(
    request: Identity.SearchUsersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.SearchUsersResponse = transport.unary(
    path = "/tokuly.identity.v1.ProfileService/SearchUsers",
    request = request,
    responseDefault = Identity.SearchUsersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.ProfileService/RecordProfileView`. */
  public suspend fun recordProfileView(
    request: Identity.RecordProfileViewRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.RecordProfileViewResponse = transport.unary(
    path = "/tokuly.identity.v1.ProfileService/RecordProfileView",
    request = request,
    responseDefault = Identity.RecordProfileViewResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.ProfileService/GetProfileViews`. */
  public suspend fun getProfileViews(
    request: Identity.GetProfileViewsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.GetProfileViewsResponse = transport.unary(
    path = "/tokuly.identity.v1.ProfileService/GetProfileViews",
    request = request,
    responseDefault = Identity.GetProfileViewsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.ProfileService/ListProfilePrompts`. */
  public suspend fun listProfilePrompts(
    request: Identity.ListProfilePromptsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ListProfilePromptsResponse = transport.unary(
    path = "/tokuly.identity.v1.ProfileService/ListProfilePrompts",
    request = request,
    responseDefault = Identity.ListProfilePromptsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.ProfileService/SuggestProfileTags`. */
  public suspend fun suggestProfileTags(
    request: Identity.SuggestProfileTagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.SuggestProfileTagsResponse = transport.unary(
    path = "/tokuly.identity.v1.ProfileService/SuggestProfileTags",
    request = request,
    responseDefault = Identity.SuggestProfileTagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
