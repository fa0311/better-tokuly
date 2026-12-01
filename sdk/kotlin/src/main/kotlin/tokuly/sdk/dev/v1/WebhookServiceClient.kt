// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.dev.v1

import tokuly.dev.v1.Dev
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.dev.v1.WebhookService`.
 *
 * All 11 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class WebhookServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.dev.v1.WebhookService"
  }

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/ListEventTypes`. */
  public suspend fun listEventTypes(
    request: Dev.ListEventTypesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListEventTypesResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/ListEventTypes",
    request = request,
    responseDefault = Dev.ListEventTypesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/CreateWebhook`. */
  public suspend fun createWebhook(
    request: Dev.CreateWebhookRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.CreateWebhookResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/CreateWebhook",
    request = request,
    responseDefault = Dev.CreateWebhookResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/UpdateWebhook`. */
  public suspend fun updateWebhook(
    request: Dev.UpdateWebhookRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.UpdateWebhookResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/UpdateWebhook",
    request = request,
    responseDefault = Dev.UpdateWebhookResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/GetWebhook`. */
  public suspend fun getWebhook(
    request: Dev.GetWebhookRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetWebhookResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/GetWebhook",
    request = request,
    responseDefault = Dev.GetWebhookResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/ListWebhooks`. */
  public suspend fun listWebhooks(
    request: Dev.ListWebhooksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListWebhooksResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/ListWebhooks",
    request = request,
    responseDefault = Dev.ListWebhooksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/DeleteWebhook`. */
  public suspend fun deleteWebhook(
    request: Dev.DeleteWebhookRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.DeleteWebhookResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/DeleteWebhook",
    request = request,
    responseDefault = Dev.DeleteWebhookResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/RotateWebhookSecret`. */
  public suspend fun rotateWebhookSecret(
    request: Dev.RotateWebhookSecretRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.RotateWebhookSecretResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/RotateWebhookSecret",
    request = request,
    responseDefault = Dev.RotateWebhookSecretResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/PingWebhook`. */
  public suspend fun pingWebhook(
    request: Dev.PingWebhookRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.PingWebhookResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/PingWebhook",
    request = request,
    responseDefault = Dev.PingWebhookResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/ListDeliveries`. */
  public suspend fun listDeliveries(
    request: Dev.ListDeliveriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListDeliveriesResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/ListDeliveries",
    request = request,
    responseDefault = Dev.ListDeliveriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/GetDelivery`. */
  public suspend fun getDelivery(
    request: Dev.GetDeliveryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetDeliveryResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/GetDelivery",
    request = request,
    responseDefault = Dev.GetDeliveryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.WebhookService/ReplayDelivery`. */
  public suspend fun replayDelivery(
    request: Dev.ReplayDeliveryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ReplayDeliveryResponse = transport.unary(
    path = "/tokuly.dev.v1.WebhookService/ReplayDelivery",
    request = request,
    responseDefault = Dev.ReplayDeliveryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
