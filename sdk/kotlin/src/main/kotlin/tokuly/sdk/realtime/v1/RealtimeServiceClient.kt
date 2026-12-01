// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.realtime.v1

import tokuly.realtime.v1.Realtime
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.realtime.v1.RealtimeService`.
 *
 * All 1 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class RealtimeServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.realtime.v1.RealtimeService"
  }

  /** Connect unary RPC `tokuly.realtime.v1.RealtimeService/GetEndpoints`. */
  public suspend fun getEndpoints(
    request: Realtime.GetEndpointsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Realtime.GetEndpointsResponse = transport.unary(
    path = "/tokuly.realtime.v1.RealtimeService/GetEndpoints",
    request = request,
    responseDefault = Realtime.GetEndpointsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
