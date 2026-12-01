// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.live.v1

import tokuly.live.v1.Live
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.live.v1.LiveChatService`.
 *
 * All 15 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class LiveChatServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.live.v1.LiveChatService"
  }

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/SendChatMessage`. */
  public suspend fun sendChatMessage(
    request: Live.SendChatMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.SendChatMessageResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/SendChatMessage",
    request = request,
    responseDefault = Live.SendChatMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/ListChatMessages`. */
  public suspend fun listChatMessages(
    request: Live.ListChatMessagesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListChatMessagesResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/ListChatMessages",
    request = request,
    responseDefault = Live.ListChatMessagesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/ListChatReplay`. */
  public suspend fun listChatReplay(
    request: Live.ListChatReplayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListChatReplayResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/ListChatReplay",
    request = request,
    responseDefault = Live.ListChatReplayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/DeleteChatMessage`. */
  public suspend fun deleteChatMessage(
    request: Live.DeleteChatMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.DeleteChatMessageResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/DeleteChatMessage",
    request = request,
    responseDefault = Live.DeleteChatMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/PinChatMessage`. */
  public suspend fun pinChatMessage(
    request: Live.PinChatMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.PinChatMessageResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/PinChatMessage",
    request = request,
    responseDefault = Live.PinChatMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/UnpinChatMessage`. */
  public suspend fun unpinChatMessage(
    request: Live.UnpinChatMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.UnpinChatMessageResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/UnpinChatMessage",
    request = request,
    responseDefault = Live.UnpinChatMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/UpdateChatSettings`. */
  public suspend fun updateChatSettings(
    request: Live.UpdateChatSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.UpdateChatSettingsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/UpdateChatSettings",
    request = request,
    responseDefault = Live.UpdateChatSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/GetBannedWords`. */
  public suspend fun getBannedWords(
    request: Live.GetBannedWordsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetBannedWordsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/GetBannedWords",
    request = request,
    responseDefault = Live.GetBannedWordsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/SetBannedWords`. */
  public suspend fun setBannedWords(
    request: Live.SetBannedWordsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.SetBannedWordsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/SetBannedWords",
    request = request,
    responseDefault = Live.SetBannedWordsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/RestrictChatUser`. */
  public suspend fun restrictChatUser(
    request: Live.RestrictChatUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.RestrictChatUserResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/RestrictChatUser",
    request = request,
    responseDefault = Live.RestrictChatUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/UnrestrictChatUser`. */
  public suspend fun unrestrictChatUser(
    request: Live.UnrestrictChatUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.UnrestrictChatUserResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/UnrestrictChatUser",
    request = request,
    responseDefault = Live.UnrestrictChatUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/ListChatRestrictions`. */
  public suspend fun listChatRestrictions(
    request: Live.ListChatRestrictionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListChatRestrictionsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/ListChatRestrictions",
    request = request,
    responseDefault = Live.ListChatRestrictionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/AddModerator`. */
  public suspend fun addModerator(
    request: Live.AddModeratorRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.AddModeratorResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/AddModerator",
    request = request,
    responseDefault = Live.AddModeratorResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/RemoveModerator`. */
  public suspend fun removeModerator(
    request: Live.RemoveModeratorRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.RemoveModeratorResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/RemoveModerator",
    request = request,
    responseDefault = Live.RemoveModeratorResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveChatService/ListModerators`. */
  public suspend fun listModerators(
    request: Live.ListModeratorsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListModeratorsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveChatService/ListModerators",
    request = request,
    responseDefault = Live.ListModeratorsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
