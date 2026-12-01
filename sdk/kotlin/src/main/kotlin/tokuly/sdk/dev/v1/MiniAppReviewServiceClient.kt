// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.dev.v1

import tokuly.dev.v1.Dev
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.dev.v1.MiniAppReviewService`.
 *
 * All 2 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MiniAppReviewServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.dev.v1.MiniAppReviewService"
  }

  /** Connect unary RPC `tokuly.dev.v1.MiniAppReviewService/ListMiniAppReviews`. */
  public suspend fun listMiniAppReviews(
    request: Dev.ListMiniAppReviewsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListMiniAppReviewsResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppReviewService/ListMiniAppReviews",
    request = request,
    responseDefault = Dev.ListMiniAppReviewsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp`. */
  public suspend fun reviewMiniApp(
    request: Dev.ReviewMiniAppRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ReviewMiniAppResponse = transport.unary(
    path = "/tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp",
    request = request,
    responseDefault = Dev.ReviewMiniAppResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
