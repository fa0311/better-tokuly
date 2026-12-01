// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.moments.v1

import tokuly.moments.v1.Moments
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.moments.v1.MomentAdminService`.
 *
 * All 2 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MomentAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.moments.v1.MomentAdminService"
  }

  /** Connect unary RPC `tokuly.moments.v1.MomentAdminService/ListPromptRegions`. */
  public suspend fun listPromptRegions(
    request: Moments.ListPromptRegionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.ListPromptRegionsResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentAdminService/ListPromptRegions",
    request = request,
    responseDefault = Moments.ListPromptRegionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentAdminService/SendPromptNow`. */
  public suspend fun sendPromptNow(
    request: Moments.SendPromptNowRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.SendPromptNowResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentAdminService/SendPromptNow",
    request = request,
    responseDefault = Moments.SendPromptNowResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
