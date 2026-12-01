// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.chat.v1

import tokuly.chat.v1.Chat
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.chat.v1.MessageService`.
 *
 * All 16 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MessageServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.chat.v1.MessageService"
  }

  /** Connect unary RPC `tokuly.chat.v1.MessageService/SendMessage`. */
  public suspend fun sendMessage(
    request: Chat.SendMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SendMessageResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/SendMessage",
    request = request,
    responseDefault = Chat.SendMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/SendHello`. */
  public suspend fun sendHello(
    request: Chat.SendHelloRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SendHelloResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/SendHello",
    request = request,
    responseDefault = Chat.SendHelloResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/EditMessage`. */
  public suspend fun editMessage(
    request: Chat.EditMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.EditMessageResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/EditMessage",
    request = request,
    responseDefault = Chat.EditMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/DeleteMessage`. */
  public suspend fun deleteMessage(
    request: Chat.DeleteMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.DeleteMessageResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/DeleteMessage",
    request = request,
    responseDefault = Chat.DeleteMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/GetMessage`. */
  public suspend fun getMessage(
    request: Chat.GetMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.GetMessageResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/GetMessage",
    request = request,
    responseDefault = Chat.GetMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/ListMessages`. */
  public suspend fun listMessages(
    request: Chat.ListMessagesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ListMessagesResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/ListMessages",
    request = request,
    responseDefault = Chat.ListMessagesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/SearchMessages`. */
  public suspend fun searchMessages(
    request: Chat.SearchMessagesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SearchMessagesResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/SearchMessages",
    request = request,
    responseDefault = Chat.SearchMessagesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/ForwardMessages`. */
  public suspend fun forwardMessages(
    request: Chat.ForwardMessagesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ForwardMessagesResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/ForwardMessages",
    request = request,
    responseDefault = Chat.ForwardMessagesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/AddReaction`. */
  public suspend fun addReaction(
    request: Chat.AddReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.AddReactionResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/AddReaction",
    request = request,
    responseDefault = Chat.AddReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/RemoveReaction`. */
  public suspend fun removeReaction(
    request: Chat.RemoveReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.RemoveReactionResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/RemoveReaction",
    request = request,
    responseDefault = Chat.RemoveReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/ListReactions`. */
  public suspend fun listReactions(
    request: Chat.ListReactionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ListReactionsResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/ListReactions",
    request = request,
    responseDefault = Chat.ListReactionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/PinMessage`. */
  public suspend fun pinMessage(
    request: Chat.PinMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.PinMessageResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/PinMessage",
    request = request,
    responseDefault = Chat.PinMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/UnpinMessage`. */
  public suspend fun unpinMessage(
    request: Chat.UnpinMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.UnpinMessageResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/UnpinMessage",
    request = request,
    responseDefault = Chat.UnpinMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/ListPinnedMessages`. */
  public suspend fun listPinnedMessages(
    request: Chat.ListPinnedMessagesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ListPinnedMessagesResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/ListPinnedMessages",
    request = request,
    responseDefault = Chat.ListPinnedMessagesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/ListReadReceipts`. */
  public suspend fun listReadReceipts(
    request: Chat.ListReadReceiptsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ListReadReceiptsResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/ListReadReceipts",
    request = request,
    responseDefault = Chat.ListReadReceiptsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.MessageService/ListSharedMedia`. */
  public suspend fun listSharedMedia(
    request: Chat.ListSharedMediaRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ListSharedMediaResponse = transport.unary(
    path = "/tokuly.chat.v1.MessageService/ListSharedMedia",
    request = request,
    responseDefault = Chat.ListSharedMediaResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
