// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.social.v1

import tokuly.sdk.ConnectTransport
import tokuly.social.v1.Social

/** Typed client for `tokuly.social.v1.FollowService`.
 *
 * All 13 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class FollowServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.social.v1.FollowService"
  }

  /** Connect unary RPC `tokuly.social.v1.FollowService/Follow`. */
  public suspend fun follow(
    request: Social.FollowRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.FollowResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/Follow",
    request = request,
    responseDefault = Social.FollowResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/Unfollow`. */
  public suspend fun unfollow(
    request: Social.UnfollowRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.UnfollowResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/Unfollow",
    request = request,
    responseDefault = Social.UnfollowResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/RemoveFollower`. */
  public suspend fun removeFollower(
    request: Social.RemoveFollowerRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.RemoveFollowerResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/RemoveFollower",
    request = request,
    responseDefault = Social.RemoveFollowerResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/ListFollowRequests`. */
  public suspend fun listFollowRequests(
    request: Social.ListFollowRequestsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListFollowRequestsResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/ListFollowRequests",
    request = request,
    responseDefault = Social.ListFollowRequestsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/RespondFollowRequest`. */
  public suspend fun respondFollowRequest(
    request: Social.RespondFollowRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.RespondFollowRequestResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/RespondFollowRequest",
    request = request,
    responseDefault = Social.RespondFollowRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/CancelFollowRequest`. */
  public suspend fun cancelFollowRequest(
    request: Social.CancelFollowRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.CancelFollowRequestResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/CancelFollowRequest",
    request = request,
    responseDefault = Social.CancelFollowRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/ListFollows`. */
  public suspend fun listFollows(
    request: Social.ListFollowsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListFollowsResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/ListFollows",
    request = request,
    responseDefault = Social.ListFollowsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/GetFollowSummary`. */
  public suspend fun getFollowSummary(
    request: Social.GetFollowSummaryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.GetFollowSummaryResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/GetFollowSummary",
    request = request,
    responseDefault = Social.GetFollowSummaryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/UpdateFollowPrefs`. */
  public suspend fun updateFollowPrefs(
    request: Social.UpdateFollowPrefsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.UpdateFollowPrefsResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/UpdateFollowPrefs",
    request = request,
    responseDefault = Social.UpdateFollowPrefsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/GetFollowSettings`. */
  public suspend fun getFollowSettings(
    request: Social.GetFollowSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.GetFollowSettingsResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/GetFollowSettings",
    request = request,
    responseDefault = Social.GetFollowSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/UpdateFollowSettings`. */
  public suspend fun updateFollowSettings(
    request: Social.UpdateFollowSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.UpdateFollowSettingsResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/UpdateFollowSettings",
    request = request,
    responseDefault = Social.UpdateFollowSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/ListFollowSuggestions`. */
  public suspend fun listFollowSuggestions(
    request: Social.ListFollowSuggestionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListFollowSuggestionsResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/ListFollowSuggestions",
    request = request,
    responseDefault = Social.ListFollowSuggestionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FollowService/DismissFollowSuggestion`. */
  public suspend fun dismissFollowSuggestion(
    request: Social.DismissFollowSuggestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.DismissFollowSuggestionResponse = transport.unary(
    path = "/tokuly.social.v1.FollowService/DismissFollowSuggestion",
    request = request,
    responseDefault = Social.DismissFollowSuggestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
