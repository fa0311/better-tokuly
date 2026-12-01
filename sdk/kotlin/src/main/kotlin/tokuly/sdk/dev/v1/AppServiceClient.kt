// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.dev.v1

import tokuly.dev.v1.Dev
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.dev.v1.AppService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AppServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.dev.v1.AppService"
  }

  /** Connect unary RPC `tokuly.dev.v1.AppService/CreateApp`. */
  public suspend fun createApp(
    request: Dev.CreateAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.CreateAppResponse = transport.unary(
    path = "/tokuly.dev.v1.AppService/CreateApp",
    request = request,
    responseDefault = Dev.CreateAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AppService/UpdateApp`. */
  public suspend fun updateApp(
    request: Dev.UpdateAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.UpdateAppResponse = transport.unary(
    path = "/tokuly.dev.v1.AppService/UpdateApp",
    request = request,
    responseDefault = Dev.UpdateAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AppService/GetApp`. */
  public suspend fun getApp(
    request: Dev.GetAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetAppResponse = transport.unary(
    path = "/tokuly.dev.v1.AppService/GetApp",
    request = request,
    responseDefault = Dev.GetAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AppService/ListApps`. */
  public suspend fun listApps(
    request: Dev.ListAppsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListAppsResponse = transport.unary(
    path = "/tokuly.dev.v1.AppService/ListApps",
    request = request,
    responseDefault = Dev.ListAppsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AppService/DeleteApp`. */
  public suspend fun deleteApp(
    request: Dev.DeleteAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.DeleteAppResponse = transport.unary(
    path = "/tokuly.dev.v1.AppService/DeleteApp",
    request = request,
    responseDefault = Dev.DeleteAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AppService/RotateClientSecret`. */
  public suspend fun rotateClientSecret(
    request: Dev.RotateClientSecretRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.RotateClientSecretResponse = transport.unary(
    path = "/tokuly.dev.v1.AppService/RotateClientSecret",
    request = request,
    responseDefault = Dev.RotateClientSecretResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AppService/ListAppUsers`. */
  public suspend fun listAppUsers(
    request: Dev.ListAppUsersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListAppUsersResponse = transport.unary(
    path = "/tokuly.dev.v1.AppService/ListAppUsers",
    request = request,
    responseDefault = Dev.ListAppUsersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
