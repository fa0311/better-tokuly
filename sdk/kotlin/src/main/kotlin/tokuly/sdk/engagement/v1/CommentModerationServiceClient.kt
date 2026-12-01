// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.engagement.v1

import tokuly.engagement.v1.Engagement
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.engagement.v1.CommentModerationService`.
 *
 * All 8 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CommentModerationServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.engagement.v1.CommentModerationService"
  }

  /** Connect unary RPC `tokuly.engagement.v1.CommentModerationService/ListReceivedComments`. */
  public suspend fun listReceivedComments(
    request: Engagement.ListReceivedCommentsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListReceivedCommentsResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentModerationService/ListReceivedComments",
    request = request,
    responseDefault = Engagement.ListReceivedCommentsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentModerationService/ApproveComment`. */
  public suspend fun approveComment(
    request: Engagement.ApproveCommentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ApproveCommentResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentModerationService/ApproveComment",
    request = request,
    responseDefault = Engagement.ApproveCommentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentModerationService/HideComment`. */
  public suspend fun hideComment(
    request: Engagement.HideCommentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.HideCommentResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentModerationService/HideComment",
    request = request,
    responseDefault = Engagement.HideCommentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentModerationService/GetModerationSettings`. */
  public suspend fun getModerationSettings(
    request: Engagement.GetModerationSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.GetModerationSettingsResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentModerationService/GetModerationSettings",
    request = request,
    responseDefault = Engagement.GetModerationSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentModerationService/UpdateModerationSettings`. */
  public suspend fun updateModerationSettings(
    request: Engagement.UpdateModerationSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.UpdateModerationSettingsResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentModerationService/UpdateModerationSettings",
    request = request,
    responseDefault = Engagement.UpdateModerationSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentModerationService/BlockCommenter`. */
  public suspend fun blockCommenter(
    request: Engagement.BlockCommenterRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.BlockCommenterResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentModerationService/BlockCommenter",
    request = request,
    responseDefault = Engagement.BlockCommenterResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentModerationService/UnblockCommenter`. */
  public suspend fun unblockCommenter(
    request: Engagement.UnblockCommenterRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.UnblockCommenterResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentModerationService/UnblockCommenter",
    request = request,
    responseDefault = Engagement.UnblockCommenterResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentModerationService/ListBlockedCommenters`. */
  public suspend fun listBlockedCommenters(
    request: Engagement.ListBlockedCommentersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListBlockedCommentersResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentModerationService/ListBlockedCommenters",
    request = request,
    responseDefault = Engagement.ListBlockedCommentersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
