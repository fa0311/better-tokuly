// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.dev.v1

import tokuly.dev.v1.Dev
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.dev.v1.ReferenceService`.
 *
 * All 2 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ReferenceServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.dev.v1.ReferenceService"
  }

  /** Connect unary RPC `tokuly.dev.v1.ReferenceService/ListServices`. */
  public suspend fun listServices(
    request: Dev.ListServicesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListServicesResponse = transport.unary(
    path = "/tokuly.dev.v1.ReferenceService/ListServices",
    request = request,
    responseDefault = Dev.ListServicesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.ReferenceService/GetMethod`. */
  public suspend fun getMethod(
    request: Dev.GetMethodRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetMethodResponse = transport.unary(
    path = "/tokuly.dev.v1.ReferenceService/GetMethod",
    request = request,
    responseDefault = Dev.GetMethodResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
