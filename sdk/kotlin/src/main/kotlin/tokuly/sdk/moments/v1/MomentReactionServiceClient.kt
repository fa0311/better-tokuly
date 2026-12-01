// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.moments.v1

import tokuly.moments.v1.Moments
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.moments.v1.MomentReactionService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MomentReactionServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.moments.v1.MomentReactionService"
  }

  /** Connect unary RPC `tokuly.moments.v1.MomentReactionService/React`. */
  public suspend fun react(
    request: Moments.ReactRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.ReactResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentReactionService/React",
    request = request,
    responseDefault = Moments.ReactResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentReactionService/RemoveReaction`. */
  public suspend fun removeReaction(
    request: Moments.RemoveReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.RemoveReactionResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentReactionService/RemoveReaction",
    request = request,
    responseDefault = Moments.RemoveReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentReactionService/ListReactions`. */
  public suspend fun listReactions(
    request: Moments.ListReactionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.ListReactionsResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentReactionService/ListReactions",
    request = request,
    responseDefault = Moments.ListReactionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentReactionService/ListRealmojis`. */
  public suspend fun listRealmojis(
    request: Moments.ListRealmojisRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.ListRealmojisResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentReactionService/ListRealmojis",
    request = request,
    responseDefault = Moments.ListRealmojisResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentReactionService/SetRealmoji`. */
  public suspend fun setRealmoji(
    request: Moments.SetRealmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.SetRealmojiResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentReactionService/SetRealmoji",
    request = request,
    responseDefault = Moments.SetRealmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentReactionService/DeleteRealmoji`. */
  public suspend fun deleteRealmoji(
    request: Moments.DeleteRealmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.DeleteRealmojiResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentReactionService/DeleteRealmoji",
    request = request,
    responseDefault = Moments.DeleteRealmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
