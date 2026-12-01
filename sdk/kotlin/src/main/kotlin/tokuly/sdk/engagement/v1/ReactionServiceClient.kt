// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.engagement.v1

import tokuly.engagement.v1.Engagement
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.engagement.v1.ReactionService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ReactionServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.engagement.v1.ReactionService"
  }

  /** Connect unary RPC `tokuly.engagement.v1.ReactionService/SetReaction`. */
  public suspend fun setReaction(
    request: Engagement.SetReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.SetReactionResponse = transport.unary(
    path = "/tokuly.engagement.v1.ReactionService/SetReaction",
    request = request,
    responseDefault = Engagement.SetReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.ReactionService/RemoveReaction`. */
  public suspend fun removeReaction(
    request: Engagement.RemoveReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.RemoveReactionResponse = transport.unary(
    path = "/tokuly.engagement.v1.ReactionService/RemoveReaction",
    request = request,
    responseDefault = Engagement.RemoveReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.ReactionService/ListReactions`. */
  public suspend fun listReactions(
    request: Engagement.ListReactionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListReactionsResponse = transport.unary(
    path = "/tokuly.engagement.v1.ReactionService/ListReactions",
    request = request,
    responseDefault = Engagement.ListReactionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.ReactionService/ListMyReactions`. */
  public suspend fun listMyReactions(
    request: Engagement.ListMyReactionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.ListMyReactionsResponse = transport.unary(
    path = "/tokuly.engagement.v1.ReactionService/ListMyReactions",
    request = request,
    responseDefault = Engagement.ListMyReactionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.ReactionService/GetReactionSettings`. */
  public suspend fun getReactionSettings(
    request: Engagement.GetReactionSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.GetReactionSettingsResponse = transport.unary(
    path = "/tokuly.engagement.v1.ReactionService/GetReactionSettings",
    request = request,
    responseDefault = Engagement.GetReactionSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.engagement.v1.ReactionService/UpdateReactionSettings`. */
  public suspend fun updateReactionSettings(
    request: Engagement.UpdateReactionSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Engagement.UpdateReactionSettingsResponse = transport.unary(
    path = "/tokuly.engagement.v1.ReactionService/UpdateReactionSettings",
    request = request,
    responseDefault = Engagement.UpdateReactionSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
