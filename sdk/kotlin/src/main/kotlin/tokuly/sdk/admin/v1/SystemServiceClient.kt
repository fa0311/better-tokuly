// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.admin.v1

import tokuly.admin.v1.Admin
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.admin.v1.SystemService`.
 *
 * All 4 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class SystemServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.admin.v1.SystemService"
  }

  /** Connect unary RPC `tokuly.admin.v1.SystemService/GetServerStats`. */
  public suspend fun getServerStats(
    request: Admin.GetServerStatsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.GetServerStatsResponse = transport.unary(
    path = "/tokuly.admin.v1.SystemService/GetServerStats",
    request = request,
    responseDefault = Admin.GetServerStatsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.SystemService/ListAuditLog`. */
  public suspend fun listAuditLog(
    request: Admin.ListAuditLogRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListAuditLogResponse = transport.unary(
    path = "/tokuly.admin.v1.SystemService/ListAuditLog",
    request = request,
    responseDefault = Admin.ListAuditLogResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.SystemService/ListDeadLetters`. */
  public suspend fun listDeadLetters(
    request: Admin.ListDeadLettersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListDeadLettersResponse = transport.unary(
    path = "/tokuly.admin.v1.SystemService/ListDeadLetters",
    request = request,
    responseDefault = Admin.ListDeadLettersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.SystemService/RedriveDeadLetters`. */
  public suspend fun redriveDeadLetters(
    request: Admin.RedriveDeadLettersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.RedriveDeadLettersResponse = transport.unary(
    path = "/tokuly.admin.v1.SystemService/RedriveDeadLetters",
    request = request,
    responseDefault = Admin.RedriveDeadLettersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
