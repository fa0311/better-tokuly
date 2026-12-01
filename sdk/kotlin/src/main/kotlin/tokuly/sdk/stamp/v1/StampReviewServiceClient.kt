// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.stamp.v1

import tokuly.sdk.ConnectTransport
import tokuly.stamp.v1.StampOuterClass

/** Typed client for `tokuly.stamp.v1.StampReviewService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StampReviewServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.stamp.v1.StampReviewService"
  }

  /** Connect unary RPC `tokuly.stamp.v1.StampReviewService/ListReviewQueue`. */
  public suspend fun listReviewQueue(
    request: StampOuterClass.ListReviewQueueRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListReviewQueueResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampReviewService/ListReviewQueue",
    request = request,
    responseDefault = StampOuterClass.ListReviewQueueResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampReviewService/ApprovePack`. */
  public suspend fun approvePack(
    request: StampOuterClass.ApprovePackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ApprovePackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampReviewService/ApprovePack",
    request = request,
    responseDefault = StampOuterClass.ApprovePackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampReviewService/RejectPack`. */
  public suspend fun rejectPack(
    request: StampOuterClass.RejectPackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.RejectPackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampReviewService/RejectPack",
    request = request,
    responseDefault = StampOuterClass.RejectPackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampReviewService/SetCreatorTrusted`. */
  public suspend fun setCreatorTrusted(
    request: StampOuterClass.SetCreatorTrustedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.SetCreatorTrustedResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampReviewService/SetCreatorTrusted",
    request = request,
    responseDefault = StampOuterClass.SetCreatorTrustedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampReviewService/SetPackFeatured`. */
  public suspend fun setPackFeatured(
    request: StampOuterClass.SetPackFeaturedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.SetPackFeaturedResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampReviewService/SetPackFeatured",
    request = request,
    responseDefault = StampOuterClass.SetPackFeaturedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
