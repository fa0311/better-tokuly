// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.federation.v1

import tokuly.federation.v1.Federation
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.federation.v1.FederationService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class FederationServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.federation.v1.FederationService"
  }

  /** Connect unary RPC `tokuly.federation.v1.FederationService/GetFederationSettings`. */
  public suspend fun getFederationSettings(
    request: Federation.GetFederationSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.GetFederationSettingsResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/GetFederationSettings",
    request = request,
    responseDefault = Federation.GetFederationSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/UpdateFederationSettings`. */
  public suspend fun updateFederationSettings(
    request: Federation.UpdateFederationSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.UpdateFederationSettingsResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/UpdateFederationSettings",
    request = request,
    responseDefault = Federation.UpdateFederationSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/RotateFederationKey`. */
  public suspend fun rotateFederationKey(
    request: Federation.RotateFederationKeyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.RotateFederationKeyResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/RotateFederationKey",
    request = request,
    responseDefault = Federation.RotateFederationKeyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/ListRemoteFollowers`. */
  public suspend fun listRemoteFollowers(
    request: Federation.ListRemoteFollowersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.ListRemoteFollowersResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/ListRemoteFollowers",
    request = request,
    responseDefault = Federation.ListRemoteFollowersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/RemoveRemoteFollower`. */
  public suspend fun removeRemoteFollower(
    request: Federation.RemoveRemoteFollowerRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.RemoveRemoteFollowerResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/RemoveRemoteFollower",
    request = request,
    responseDefault = Federation.RemoveRemoteFollowerResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/LookUpRemoteAccount`. */
  public suspend fun lookUpRemoteAccount(
    request: Federation.LookUpRemoteAccountRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.LookUpRemoteAccountResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/LookUpRemoteAccount",
    request = request,
    responseDefault = Federation.LookUpRemoteAccountResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/FollowRemoteAccount`. */
  public suspend fun followRemoteAccount(
    request: Federation.FollowRemoteAccountRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.FollowRemoteAccountResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/FollowRemoteAccount",
    request = request,
    responseDefault = Federation.FollowRemoteAccountResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/UnfollowRemoteAccount`. */
  public suspend fun unfollowRemoteAccount(
    request: Federation.UnfollowRemoteAccountRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.UnfollowRemoteAccountResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/UnfollowRemoteAccount",
    request = request,
    responseDefault = Federation.UnfollowRemoteAccountResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/ListRemoteFollowing`. */
  public suspend fun listRemoteFollowing(
    request: Federation.ListRemoteFollowingRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.ListRemoteFollowingResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/ListRemoteFollowing",
    request = request,
    responseDefault = Federation.ListRemoteFollowingResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/BlockRemoteAccount`. */
  public suspend fun blockRemoteAccount(
    request: Federation.BlockRemoteAccountRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.BlockRemoteAccountResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/BlockRemoteAccount",
    request = request,
    responseDefault = Federation.BlockRemoteAccountResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/UnblockRemoteAccount`. */
  public suspend fun unblockRemoteAccount(
    request: Federation.UnblockRemoteAccountRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.UnblockRemoteAccountResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/UnblockRemoteAccount",
    request = request,
    responseDefault = Federation.UnblockRemoteAccountResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/HideRemoteServer`. */
  public suspend fun hideRemoteServer(
    request: Federation.HideRemoteServerRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.HideRemoteServerResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/HideRemoteServer",
    request = request,
    responseDefault = Federation.HideRemoteServerResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/UnhideRemoteServer`. */
  public suspend fun unhideRemoteServer(
    request: Federation.UnhideRemoteServerRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.UnhideRemoteServerResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/UnhideRemoteServer",
    request = request,
    responseDefault = Federation.UnhideRemoteServerResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationService/ListHiddenRemoteServers`. */
  public suspend fun listHiddenRemoteServers(
    request: Federation.ListHiddenRemoteServersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.ListHiddenRemoteServersResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationService/ListHiddenRemoteServers",
    request = request,
    responseDefault = Federation.ListHiddenRemoteServersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
