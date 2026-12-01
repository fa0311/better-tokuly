// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.chat.v1

import tokuly.chat.v1.Chat
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.chat.v1.PovService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PovServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.chat.v1.PovService"
  }

  /** Connect unary RPC `tokuly.chat.v1.PovService/RequestPov`. */
  public suspend fun requestPov(
    request: Chat.RequestPovRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.RequestPovResponse = transport.unary(
    path = "/tokuly.chat.v1.PovService/RequestPov",
    request = request,
    responseDefault = Chat.RequestPovResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.PovService/AnswerPov`. */
  public suspend fun answerPov(
    request: Chat.AnswerPovRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.AnswerPovResponse = transport.unary(
    path = "/tokuly.chat.v1.PovService/AnswerPov",
    request = request,
    responseDefault = Chat.AnswerPovResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.PovService/DeclinePov`. */
  public suspend fun declinePov(
    request: Chat.DeclinePovRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.DeclinePovResponse = transport.unary(
    path = "/tokuly.chat.v1.PovService/DeclinePov",
    request = request,
    responseDefault = Chat.DeclinePovResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.PovService/CancelPov`. */
  public suspend fun cancelPov(
    request: Chat.CancelPovRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.CancelPovResponse = transport.unary(
    path = "/tokuly.chat.v1.PovService/CancelPov",
    request = request,
    responseDefault = Chat.CancelPovResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.PovService/SavePov`. */
  public suspend fun savePov(
    request: Chat.SavePovRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SavePovResponse = transport.unary(
    path = "/tokuly.chat.v1.PovService/SavePov",
    request = request,
    responseDefault = Chat.SavePovResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
