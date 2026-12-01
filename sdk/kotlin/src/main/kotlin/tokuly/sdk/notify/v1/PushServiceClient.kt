// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notify.v1

import tokuly.notify.v1.Notify
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notify.v1.PushService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PushServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notify.v1.PushService"
  }

  /** Connect unary RPC `tokuly.notify.v1.PushService/GetPushConfig`. */
  public suspend fun getPushConfig(
    request: Notify.GetPushConfigRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.GetPushConfigResponse = transport.unary(
    path = "/tokuly.notify.v1.PushService/GetPushConfig",
    request = request,
    responseDefault = Notify.GetPushConfigResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PushService/RegisterDevice`. */
  public suspend fun registerDevice(
    request: Notify.RegisterDeviceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.RegisterDeviceResponse = transport.unary(
    path = "/tokuly.notify.v1.PushService/RegisterDevice",
    request = request,
    responseDefault = Notify.RegisterDeviceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PushService/UnregisterDevice`. */
  public suspend fun unregisterDevice(
    request: Notify.UnregisterDeviceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.UnregisterDeviceResponse = transport.unary(
    path = "/tokuly.notify.v1.PushService/UnregisterDevice",
    request = request,
    responseDefault = Notify.UnregisterDeviceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PushService/ListDevices`. */
  public suspend fun listDevices(
    request: Notify.ListDevicesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.ListDevicesResponse = transport.unary(
    path = "/tokuly.notify.v1.PushService/ListDevices",
    request = request,
    responseDefault = Notify.ListDevicesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PushService/SendTestPush`. */
  public suspend fun sendTestPush(
    request: Notify.SendTestPushRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.SendTestPushResponse = transport.unary(
    path = "/tokuly.notify.v1.PushService/SendTestPush",
    request = request,
    responseDefault = Notify.SendTestPushResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
