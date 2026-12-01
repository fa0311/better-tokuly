// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.geo.v1

import tokuly.geo.v1.Geo
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.geo.v1.SafetyService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class SafetyServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.geo.v1.SafetyService"
  }

  /** Connect unary RPC `tokuly.geo.v1.SafetyService/CreatePlaceAlert`. */
  public suspend fun createPlaceAlert(
    request: Geo.CreatePlaceAlertRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.CreatePlaceAlertResponse = transport.unary(
    path = "/tokuly.geo.v1.SafetyService/CreatePlaceAlert",
    request = request,
    responseDefault = Geo.CreatePlaceAlertResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.SafetyService/RespondPlaceAlert`. */
  public suspend fun respondPlaceAlert(
    request: Geo.RespondPlaceAlertRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.RespondPlaceAlertResponse = transport.unary(
    path = "/tokuly.geo.v1.SafetyService/RespondPlaceAlert",
    request = request,
    responseDefault = Geo.RespondPlaceAlertResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.SafetyService/ListPlaceAlerts`. */
  public suspend fun listPlaceAlerts(
    request: Geo.ListPlaceAlertsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListPlaceAlertsResponse = transport.unary(
    path = "/tokuly.geo.v1.SafetyService/ListPlaceAlerts",
    request = request,
    responseDefault = Geo.ListPlaceAlertsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.SafetyService/DeletePlaceAlert`. */
  public suspend fun deletePlaceAlert(
    request: Geo.DeletePlaceAlertRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.DeletePlaceAlertResponse = transport.unary(
    path = "/tokuly.geo.v1.SafetyService/DeletePlaceAlert",
    request = request,
    responseDefault = Geo.DeletePlaceAlertResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.SafetyService/TriggerSos`. */
  public suspend fun triggerSos(
    request: Geo.TriggerSosRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.TriggerSosResponse = transport.unary(
    path = "/tokuly.geo.v1.SafetyService/TriggerSos",
    request = request,
    responseDefault = Geo.TriggerSosResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.SafetyService/ResolveSos`. */
  public suspend fun resolveSos(
    request: Geo.ResolveSosRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ResolveSosResponse = transport.unary(
    path = "/tokuly.geo.v1.SafetyService/ResolveSos",
    request = request,
    responseDefault = Geo.ResolveSosResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.SafetyService/GetActiveSos`. */
  public suspend fun getActiveSos(
    request: Geo.GetActiveSosRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetActiveSosResponse = transport.unary(
    path = "/tokuly.geo.v1.SafetyService/GetActiveSos",
    request = request,
    responseDefault = Geo.GetActiveSosResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
