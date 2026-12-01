// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.social.v1

import kotlinx.coroutines.flow.Flow
import tokuly.sdk.ConnectTransport
import tokuly.sdk.StreamEnd
import tokuly.social.v1.Social

/** Typed client for `tokuly.social.v1.FriendService`.
 *
 * All 20 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class FriendServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.social.v1.FriendService"
  }

  /** Connect unary RPC `tokuly.social.v1.FriendService/SendFriendRequest`. */
  public suspend fun sendFriendRequest(
    request: Social.SendFriendRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.SendFriendRequestResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/SendFriendRequest",
    request = request,
    responseDefault = Social.SendFriendRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/CancelFriendRequest`. */
  public suspend fun cancelFriendRequest(
    request: Social.CancelFriendRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.CancelFriendRequestResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/CancelFriendRequest",
    request = request,
    responseDefault = Social.CancelFriendRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/RespondFriendRequest`. */
  public suspend fun respondFriendRequest(
    request: Social.RespondFriendRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.RespondFriendRequestResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/RespondFriendRequest",
    request = request,
    responseDefault = Social.RespondFriendRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/ListFriendRequests`. */
  public suspend fun listFriendRequests(
    request: Social.ListFriendRequestsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListFriendRequestsResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/ListFriendRequests",
    request = request,
    responseDefault = Social.ListFriendRequestsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/ListFriends`. */
  public suspend fun listFriends(
    request: Social.ListFriendsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListFriendsResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/ListFriends",
    request = request,
    responseDefault = Social.ListFriendsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/RemoveFriend`. */
  public suspend fun removeFriend(
    request: Social.RemoveFriendRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.RemoveFriendResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/RemoveFriend",
    request = request,
    responseDefault = Social.RemoveFriendResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/GetFriendship`. */
  public suspend fun getFriendship(
    request: Social.GetFriendshipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.GetFriendshipResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/GetFriendship",
    request = request,
    responseDefault = Social.GetFriendshipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/UpdateFriendPrefs`. */
  public suspend fun updateFriendPrefs(
    request: Social.UpdateFriendPrefsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.UpdateFriendPrefsResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/UpdateFriendPrefs",
    request = request,
    responseDefault = Social.UpdateFriendPrefsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/ListBestFriends`. */
  public suspend fun listBestFriends(
    request: Social.ListBestFriendsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListBestFriendsResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/ListBestFriends",
    request = request,
    responseDefault = Social.ListBestFriendsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/ListSuggestions`. */
  public suspend fun listSuggestions(
    request: Social.ListSuggestionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListSuggestionsResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/ListSuggestions",
    request = request,
    responseDefault = Social.ListSuggestionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/DismissSuggestion`. */
  public suspend fun dismissSuggestion(
    request: Social.DismissSuggestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.DismissSuggestionResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/DismissSuggestion",
    request = request,
    responseDefault = Social.DismissSuggestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/MatchContacts`. */
  public suspend fun matchContacts(
    request: Social.MatchContactsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.MatchContactsResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/MatchContacts",
    request = request,
    responseDefault = Social.MatchContactsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/BlockUser`. */
  public suspend fun blockUser(
    request: Social.BlockUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.BlockUserResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/BlockUser",
    request = request,
    responseDefault = Social.BlockUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/UnblockUser`. */
  public suspend fun unblockUser(
    request: Social.UnblockUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.UnblockUserResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/UnblockUser",
    request = request,
    responseDefault = Social.UnblockUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/ListBlockedUsers`. */
  public suspend fun listBlockedUsers(
    request: Social.ListBlockedUsersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListBlockedUsersResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/ListBlockedUsers",
    request = request,
    responseDefault = Social.ListBlockedUsersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/GetMyInvite`. */
  public suspend fun getMyInvite(
    request: Social.GetMyInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.GetMyInviteResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/GetMyInvite",
    request = request,
    responseDefault = Social.GetMyInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/ResetMyInvite`. */
  public suspend fun resetMyInvite(
    request: Social.ResetMyInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ResetMyInviteResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/ResetMyInvite",
    request = request,
    responseDefault = Social.ResetMyInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/ResolveInvite`. */
  public suspend fun resolveInvite(
    request: Social.ResolveInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ResolveInviteResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/ResolveInvite",
    request = request,
    responseDefault = Social.ResolveInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.FriendService/ListIntros`. */
  public suspend fun listIntros(
    request: Social.ListIntrosRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListIntrosResponse = transport.unary(
    path = "/tokuly.social.v1.FriendService/ListIntros",
    request = request,
    responseDefault = Social.ListIntrosResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect server-streaming RPC `tokuly.social.v1.FriendService/DiscoverNearby`. */
  public fun discoverNearby(
    request: Social.DiscoverNearbyRequest,
    onEnd: ((StreamEnd) -> Unit)? = null,
  ): Flow<Social.DiscoverNearbyResponse> = transport.serverStream(
    path = "/tokuly.social.v1.FriendService/DiscoverNearby",
    request = request,
    responseDefault = Social.DiscoverNearbyResponse.getDefaultInstance(),
    onEnd = onEnd,
  )
}
