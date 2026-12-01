// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.engagement.v1

import tokuly.engagement.v1.Engagement
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.engagement.v1.EngagementService`.
 *
 * All 4 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class EngagementServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.engagement.v1.EngagementService"
  }

  /** Connect unary RPC `tokuly.engagement.v1.EngagementService/GetEngagement`. */
  public suspend fun getEngagement(
    request: Engagement.GetEngagementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.GetEngagementResponse = transport.unary(
    path = "/tokuly.engagement.v1.EngagementService/GetEngagement",
    request = request,
    responseDefault = Engagement.GetEngagementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.EngagementService/BatchGetEngagement`. */
  public suspend fun batchGetEngagement(
    request: Engagement.BatchGetEngagementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.BatchGetEngagementResponse = transport.unary(
    path = "/tokuly.engagement.v1.EngagementService/BatchGetEngagement",
    request = request,
    responseDefault = Engagement.BatchGetEngagementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.EngagementService/RecordShare`. */
  public suspend fun recordShare(
    request: Engagement.RecordShareRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.RecordShareResponse = transport.unary(
    path = "/tokuly.engagement.v1.EngagementService/RecordShare",
    request = request,
    responseDefault = Engagement.RecordShareResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.EngagementService/GetShareStats`. */
  public suspend fun getShareStats(
    request: Engagement.GetShareStatsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.GetShareStatsResponse = transport.unary(
    path = "/tokuly.engagement.v1.EngagementService/GetShareStats",
    request = request,
    responseDefault = Engagement.GetShareStatsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
