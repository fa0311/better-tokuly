// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.admin.v1

import tokuly.admin.v1.Admin
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.admin.v1.ServerSettingsService`.
 *
 * All 4 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ServerSettingsServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.admin.v1.ServerSettingsService"
  }

  /** Connect unary RPC `tokuly.admin.v1.ServerSettingsService/ListServerSettings`. */
  public suspend fun listServerSettings(
    request: Admin.ListServerSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListServerSettingsResponse = transport.unary(
    path = "/tokuly.admin.v1.ServerSettingsService/ListServerSettings",
    request = request,
    responseDefault = Admin.ListServerSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ServerSettingsService/UpdateServerSetting`. */
  public suspend fun updateServerSetting(
    request: Admin.UpdateServerSettingRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.UpdateServerSettingResponse = transport.unary(
    path = "/tokuly.admin.v1.ServerSettingsService/UpdateServerSetting",
    request = request,
    responseDefault = Admin.UpdateServerSettingResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ServerSettingsService/ExportServerSettings`. */
  public suspend fun exportServerSettings(
    request: Admin.ExportServerSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ExportServerSettingsResponse = transport.unary(
    path = "/tokuly.admin.v1.ServerSettingsService/ExportServerSettings",
    request = request,
    responseDefault = Admin.ExportServerSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ServerSettingsService/ListServerSettingChanges`. */
  public suspend fun listServerSettingChanges(
    request: Admin.ListServerSettingChangesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListServerSettingChangesResponse = transport.unary(
    path = "/tokuly.admin.v1.ServerSettingsService/ListServerSettingChanges",
    request = request,
    responseDefault = Admin.ListServerSettingChangesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
