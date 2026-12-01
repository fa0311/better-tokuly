// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.geo.v1

import tokuly.geo.v1.Geo
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.geo.v1.ImportService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ImportServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.geo.v1.ImportService"
  }

  /** Connect unary RPC `tokuly.geo.v1.ImportService/StartImport`. */
  public suspend fun startImport(
    request: Geo.StartImportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.StartImportResponse = transport.unary(
    path = "/tokuly.geo.v1.ImportService/StartImport",
    request = request,
    responseDefault = Geo.StartImportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.ImportService/GetImport`. */
  public suspend fun getImport(
    request: Geo.GetImportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.GetImportResponse = transport.unary(
    path = "/tokuly.geo.v1.ImportService/GetImport",
    request = request,
    responseDefault = Geo.GetImportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.ImportService/ListImports`. */
  public suspend fun listImports(
    request: Geo.ListImportsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.ListImportsResponse = transport.unary(
    path = "/tokuly.geo.v1.ImportService/ListImports",
    request = request,
    responseDefault = Geo.ListImportsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.ImportService/SetImportShared`. */
  public suspend fun setImportShared(
    request: Geo.SetImportSharedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.SetImportSharedResponse = transport.unary(
    path = "/tokuly.geo.v1.ImportService/SetImportShared",
    request = request,
    responseDefault = Geo.SetImportSharedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.ImportService/CancelImport`. */
  public suspend fun cancelImport(
    request: Geo.CancelImportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.CancelImportResponse = transport.unary(
    path = "/tokuly.geo.v1.ImportService/CancelImport",
    request = request,
    responseDefault = Geo.CancelImportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.geo.v1.ImportService/UndoImport`. */
  public suspend fun undoImport(
    request: Geo.UndoImportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Geo.UndoImportResponse = transport.unary(
    path = "/tokuly.geo.v1.ImportService/UndoImport",
    request = request,
    responseDefault = Geo.UndoImportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
