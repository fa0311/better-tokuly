// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notify.v1

import tokuly.notify.v1.Notify
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notify.v1.InboxService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class InboxServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notify.v1.InboxService"
  }

  /** Connect unary RPC `tokuly.notify.v1.InboxService/ListNotifications`. */
  public suspend fun listNotifications(
    request: Notify.ListNotificationsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.ListNotificationsResponse = transport.unary(
    path = "/tokuly.notify.v1.InboxService/ListNotifications",
    request = request,
    responseDefault = Notify.ListNotificationsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.InboxService/GetUnreadCount`. */
  public suspend fun getUnreadCount(
    request: Notify.GetUnreadCountRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.GetUnreadCountResponse = transport.unary(
    path = "/tokuly.notify.v1.InboxService/GetUnreadCount",
    request = request,
    responseDefault = Notify.GetUnreadCountResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.InboxService/MarkRead`. */
  public suspend fun markRead(
    request: Notify.MarkReadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.MarkReadResponse = transport.unary(
    path = "/tokuly.notify.v1.InboxService/MarkRead",
    request = request,
    responseDefault = Notify.MarkReadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.InboxService/DeleteNotifications`. */
  public suspend fun deleteNotifications(
    request: Notify.DeleteNotificationsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.DeleteNotificationsResponse = transport.unary(
    path = "/tokuly.notify.v1.InboxService/DeleteNotifications",
    request = request,
    responseDefault = Notify.DeleteNotificationsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.InboxService/ClearNotifications`. */
  public suspend fun clearNotifications(
    request: Notify.ClearNotificationsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.ClearNotificationsResponse = transport.unary(
    path = "/tokuly.notify.v1.InboxService/ClearNotifications",
    request = request,
    responseDefault = Notify.ClearNotificationsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
