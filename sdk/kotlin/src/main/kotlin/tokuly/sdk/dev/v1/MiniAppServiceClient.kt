// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.dev.v1

import tokuly.dev.v1.Dev
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.dev.v1.MiniAppService`.
 *
 * All 12 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MiniAppServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.dev.v1.MiniAppService"
  }

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/ListMiniAppScopes`. */
  public suspend fun listMiniAppScopes(
    request: Dev.ListMiniAppScopesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListMiniAppScopesResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/ListMiniAppScopes",
    request = request,
    responseDefault = Dev.ListMiniAppScopesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/GetMiniAppReview`. */
  public suspend fun getMiniAppReview(
    request: Dev.GetMiniAppReviewRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetMiniAppReviewResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/GetMiniAppReview",
    request = request,
    responseDefault = Dev.GetMiniAppReviewResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/SetMiniAppManifest`. */
  public suspend fun setMiniAppManifest(
    request: Dev.SetMiniAppManifestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.SetMiniAppManifestResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/SetMiniAppManifest",
    request = request,
    responseDefault = Dev.SetMiniAppManifestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/SubmitMiniApp`. */
  public suspend fun submitMiniApp(
    request: Dev.SubmitMiniAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.SubmitMiniAppResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/SubmitMiniApp",
    request = request,
    responseDefault = Dev.SubmitMiniAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/DeleteMiniApp`. */
  public suspend fun deleteMiniApp(
    request: Dev.DeleteMiniAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.DeleteMiniAppResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/DeleteMiniApp",
    request = request,
    responseDefault = Dev.DeleteMiniAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/GetMiniApp`. */
  public suspend fun getMiniApp(
    request: Dev.GetMiniAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetMiniAppResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/GetMiniApp",
    request = request,
    responseDefault = Dev.GetMiniAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/ListMiniApps`. */
  public suspend fun listMiniApps(
    request: Dev.ListMiniAppsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListMiniAppsResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/ListMiniApps",
    request = request,
    responseDefault = Dev.ListMiniAppsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/GrantMiniApp`. */
  public suspend fun grantMiniApp(
    request: Dev.GrantMiniAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GrantMiniAppResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/GrantMiniApp",
    request = request,
    responseDefault = Dev.GrantMiniAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/RevokeMiniAppGrant`. */
  public suspend fun revokeMiniAppGrant(
    request: Dev.RevokeMiniAppGrantRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.RevokeMiniAppGrantResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/RevokeMiniAppGrant",
    request = request,
    responseDefault = Dev.RevokeMiniAppGrantResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/GetMiniAppPeople`. */
  public suspend fun getMiniAppPeople(
    request: Dev.GetMiniAppPeopleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetMiniAppPeopleResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/GetMiniAppPeople",
    request = request,
    responseDefault = Dev.GetMiniAppPeopleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/CheckMiniAppFriends`. */
  public suspend fun checkMiniAppFriends(
    request: Dev.CheckMiniAppFriendsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.CheckMiniAppFriendsResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/CheckMiniAppFriends",
    request = request,
    responseDefault = Dev.CheckMiniAppFriendsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppService/StartMiniAppSignIn`. */
  public suspend fun startMiniAppSignIn(
    request: Dev.StartMiniAppSignInRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.StartMiniAppSignInResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppService/StartMiniAppSignIn",
    request = request,
    responseDefault = Dev.StartMiniAppSignInResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
