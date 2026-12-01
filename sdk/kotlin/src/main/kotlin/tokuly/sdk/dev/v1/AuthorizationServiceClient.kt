// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.dev.v1

import tokuly.dev.v1.Dev
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.dev.v1.AuthorizationService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AuthorizationServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.dev.v1.AuthorizationService"
  }

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/GetPublicApp`. */
  public suspend fun getPublicApp(
    request: Dev.GetPublicAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetPublicAppResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/GetPublicApp",
    request = request,
    responseDefault = Dev.GetPublicAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/GetConsent`. */
  public suspend fun getConsent(
    request: Dev.GetConsentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetConsentResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/GetConsent",
    request = request,
    responseDefault = Dev.GetConsentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/ApproveAuthorization`. */
  public suspend fun approveAuthorization(
    request: Dev.ApproveAuthorizationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ApproveAuthorizationResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/ApproveAuthorization",
    request = request,
    responseDefault = Dev.ApproveAuthorizationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/DenyAuthorization`. */
  public suspend fun denyAuthorization(
    request: Dev.DenyAuthorizationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.DenyAuthorizationResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/DenyAuthorization",
    request = request,
    responseDefault = Dev.DenyAuthorizationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/GetDeviceConsent`. */
  public suspend fun getDeviceConsent(
    request: Dev.GetDeviceConsentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetDeviceConsentResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/GetDeviceConsent",
    request = request,
    responseDefault = Dev.GetDeviceConsentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/ApproveDevice`. */
  public suspend fun approveDevice(
    request: Dev.ApproveDeviceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ApproveDeviceResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/ApproveDevice",
    request = request,
    responseDefault = Dev.ApproveDeviceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/DenyDevice`. */
  public suspend fun denyDevice(
    request: Dev.DenyDeviceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.DenyDeviceResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/DenyDevice",
    request = request,
    responseDefault = Dev.DenyDeviceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/ListAuthorizedApps`. */
  public suspend fun listAuthorizedApps(
    request: Dev.ListAuthorizedAppsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListAuthorizedAppsResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/ListAuthorizedApps",
    request = request,
    responseDefault = Dev.ListAuthorizedAppsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.AuthorizationService/RevokeAuthorizedApp`. */
  public suspend fun revokeAuthorizedApp(
    request: Dev.RevokeAuthorizedAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.RevokeAuthorizedAppResponse = transport.unary(
    path = "/tokuly.dev.v1.AuthorizationService/RevokeAuthorizedApp",
    request = request,
    responseDefault = Dev.RevokeAuthorizedAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
