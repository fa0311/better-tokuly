// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.dev.v1

import tokuly.dev.v1.Dev
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.dev.v1.TokenService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class TokenServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.dev.v1.TokenService"
  }

  /** Connect unary RPC `tokuly.dev.v1.TokenService/ListScopes`. */
  public suspend fun listScopes(
    request: Dev.ListScopesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListScopesResponse = transport.unary(
    path = "/tokuly.dev.v1.TokenService/ListScopes",
    request = request,
    responseDefault = Dev.ListScopesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.TokenService/CreateToken`. */
  public suspend fun createToken(
    request: Dev.CreateTokenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.CreateTokenResponse = transport.unary(
    path = "/tokuly.dev.v1.TokenService/CreateToken",
    request = request,
    responseDefault = Dev.CreateTokenResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.TokenService/ListTokens`. */
  public suspend fun listTokens(
    request: Dev.ListTokensRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListTokensResponse = transport.unary(
    path = "/tokuly.dev.v1.TokenService/ListTokens",
    request = request,
    responseDefault = Dev.ListTokensResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.TokenService/RevokeToken`. */
  public suspend fun revokeToken(
    request: Dev.RevokeTokenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.RevokeTokenResponse = transport.unary(
    path = "/tokuly.dev.v1.TokenService/RevokeToken",
    request = request,
    responseDefault = Dev.RevokeTokenResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.TokenService/GetCurrentToken`. */
  public suspend fun getCurrentToken(
    request: Dev.GetCurrentTokenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetCurrentTokenResponse = transport.unary(
    path = "/tokuly.dev.v1.TokenService/GetCurrentToken",
    request = request,
    responseDefault = Dev.GetCurrentTokenResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
