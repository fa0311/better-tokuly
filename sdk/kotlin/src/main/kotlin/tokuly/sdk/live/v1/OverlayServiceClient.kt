// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.live.v1

import tokuly.live.v1.Live
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.live.v1.OverlayService`.
 *
 * All 8 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class OverlayServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.live.v1.OverlayService"
  }

  /** Connect unary RPC `tokuly.live.v1.OverlayService/ListOverlayPresets`. */
  public suspend fun listOverlayPresets(
    request: Live.ListOverlayPresetsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListOverlayPresetsResponse = transport.unary(
    path = "/tokuly.live.v1.OverlayService/ListOverlayPresets",
    request = request,
    responseDefault = Live.ListOverlayPresetsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.OverlayService/ListOverlays`. */
  public suspend fun listOverlays(
    request: Live.ListOverlaysRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListOverlaysResponse = transport.unary(
    path = "/tokuly.live.v1.OverlayService/ListOverlays",
    request = request,
    responseDefault = Live.ListOverlaysResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.OverlayService/CreateOverlay`. */
  public suspend fun createOverlay(
    request: Live.CreateOverlayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.CreateOverlayResponse = transport.unary(
    path = "/tokuly.live.v1.OverlayService/CreateOverlay",
    request = request,
    responseDefault = Live.CreateOverlayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.OverlayService/UpdateOverlay`. */
  public suspend fun updateOverlay(
    request: Live.UpdateOverlayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.UpdateOverlayResponse = transport.unary(
    path = "/tokuly.live.v1.OverlayService/UpdateOverlay",
    request = request,
    responseDefault = Live.UpdateOverlayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.OverlayService/DeleteOverlay`. */
  public suspend fun deleteOverlay(
    request: Live.DeleteOverlayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.DeleteOverlayResponse = transport.unary(
    path = "/tokuly.live.v1.OverlayService/DeleteOverlay",
    request = request,
    responseDefault = Live.DeleteOverlayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.OverlayService/RotateOverlayToken`. */
  public suspend fun rotateOverlayToken(
    request: Live.RotateOverlayTokenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.RotateOverlayTokenResponse = transport.unary(
    path = "/tokuly.live.v1.OverlayService/RotateOverlayToken",
    request = request,
    responseDefault = Live.RotateOverlayTokenResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.OverlayService/GetOverlay`. */
  public suspend fun getOverlay(
    request: Live.GetOverlayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetOverlayResponse = transport.unary(
    path = "/tokuly.live.v1.OverlayService/GetOverlay",
    request = request,
    responseDefault = Live.GetOverlayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.OverlayService/SendTestAlert`. */
  public suspend fun sendTestAlert(
    request: Live.SendTestAlertRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.SendTestAlertResponse = transport.unary(
    path = "/tokuly.live.v1.OverlayService/SendTestAlert",
    request = request,
    responseDefault = Live.SendTestAlertResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
