// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.engagement.v1

import tokuly.engagement.v1.Engagement
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.engagement.v1.CommentService`.
 *
 * All 10 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CommentServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.engagement.v1.CommentService"
  }

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/ListComments`. */
  public suspend fun listComments(
    request: Engagement.ListCommentsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListCommentsResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/ListComments",
    request = request,
    responseDefault = Engagement.ListCommentsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/ListReplies`. */
  public suspend fun listReplies(
    request: Engagement.ListRepliesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListRepliesResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/ListReplies",
    request = request,
    responseDefault = Engagement.ListRepliesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/GetComment`. */
  public suspend fun getComment(
    request: Engagement.GetCommentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.GetCommentResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/GetComment",
    request = request,
    responseDefault = Engagement.GetCommentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/CreateComment`. */
  public suspend fun createComment(
    request: Engagement.CreateCommentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.CreateCommentResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/CreateComment",
    request = request,
    responseDefault = Engagement.CreateCommentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/UpdateComment`. */
  public suspend fun updateComment(
    request: Engagement.UpdateCommentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.UpdateCommentResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/UpdateComment",
    request = request,
    responseDefault = Engagement.UpdateCommentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/DeleteComment`. */
  public suspend fun deleteComment(
    request: Engagement.DeleteCommentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.DeleteCommentResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/DeleteComment",
    request = request,
    responseDefault = Engagement.DeleteCommentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/PinComment`. */
  public suspend fun pinComment(
    request: Engagement.PinCommentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.PinCommentResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/PinComment",
    request = request,
    responseDefault = Engagement.PinCommentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/UnpinComment`. */
  public suspend fun unpinComment(
    request: Engagement.UnpinCommentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.UnpinCommentResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/UnpinComment",
    request = request,
    responseDefault = Engagement.UnpinCommentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/SetCommentHeart`. */
  public suspend fun setCommentHeart(
    request: Engagement.SetCommentHeartRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.SetCommentHeartResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/SetCommentHeart",
    request = request,
    responseDefault = Engagement.SetCommentHeartResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.CommentService/ListMyComments`. */
  public suspend fun listMyComments(
    request: Engagement.ListMyCommentsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListMyCommentsResponse = transport.unary(
    path = "/tokuly.engagement.v1.CommentService/ListMyComments",
    request = request,
    responseDefault = Engagement.ListMyCommentsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
