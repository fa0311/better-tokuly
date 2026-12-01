// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.engagement.v1

import tokuly.engagement.v1.Engagement
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.engagement.v1.ReportService`.
 *
 * All 2 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ReportServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.engagement.v1.ReportService"
  }

  /** Connect unary RPC `tokuly.engagement.v1.ReportService/CreateReport`. */
  public suspend fun createReport(
    request: Engagement.CreateReportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.CreateReportResponse = transport.unary(
    path = "/tokuly.engagement.v1.ReportService/CreateReport",
    request = request,
    responseDefault = Engagement.CreateReportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.ReportService/ListMyReports`. */
  public suspend fun listMyReports(
    request: Engagement.ListMyReportsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListMyReportsResponse = transport.unary(
    path = "/tokuly.engagement.v1.ReportService/ListMyReports",
    request = request,
    responseDefault = Engagement.ListMyReportsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
