// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.emoji.v1

import tokuly.emoji.v1.Emoji
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.emoji.v1.EmojiSubmissionService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class EmojiSubmissionServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.emoji.v1.EmojiSubmissionService"
  }

  /** Connect unary RPC `tokuly.emoji.v1.EmojiSubmissionService/GetSubmitterProfile`. */
  public suspend fun getSubmitterProfile(
    request: Emoji.GetSubmitterProfileRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.GetSubmitterProfileResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiSubmissionService/GetSubmitterProfile",
    request = request,
    responseDefault = Emoji.GetSubmitterProfileResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiSubmissionService/CheckName`. */
  public suspend fun checkName(
    request: Emoji.CheckNameRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.CheckNameResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiSubmissionService/CheckName",
    request = request,
    responseDefault = Emoji.CheckNameResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiSubmissionService/SubmitEmoji`. */
  public suspend fun submitEmoji(
    request: Emoji.SubmitEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.SubmitEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiSubmissionService/SubmitEmoji",
    request = request,
    responseDefault = Emoji.SubmitEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiSubmissionService/UpdateSubmission`. */
  public suspend fun updateSubmission(
    request: Emoji.UpdateSubmissionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.UpdateSubmissionResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiSubmissionService/UpdateSubmission",
    request = request,
    responseDefault = Emoji.UpdateSubmissionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiSubmissionService/WithdrawSubmission`. */
  public suspend fun withdrawSubmission(
    request: Emoji.WithdrawSubmissionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.WithdrawSubmissionResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiSubmissionService/WithdrawSubmission",
    request = request,
    responseDefault = Emoji.WithdrawSubmissionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiSubmissionService/ListMySubmissions`. */
  public suspend fun listMySubmissions(
    request: Emoji.ListMySubmissionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListMySubmissionsResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiSubmissionService/ListMySubmissions",
    request = request,
    responseDefault = Emoji.ListMySubmissionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
