// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.chat.v1

import tokuly.chat.v1.Chat
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.chat.v1.CallService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CallServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.chat.v1.CallService"
  }

  /** Connect unary RPC `tokuly.chat.v1.CallService/StartCall`. */
  public suspend fun startCall(
    request: Chat.StartCallRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.StartCallResponse = transport.unary(
    path = "/tokuly.chat.v1.CallService/StartCall",
    request = request,
    responseDefault = Chat.StartCallResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.CallService/JoinCall`. */
  public suspend fun joinCall(
    request: Chat.JoinCallRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.JoinCallResponse = transport.unary(
    path = "/tokuly.chat.v1.CallService/JoinCall",
    request = request,
    responseDefault = Chat.JoinCallResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.CallService/DeclineCall`. */
  public suspend fun declineCall(
    request: Chat.DeclineCallRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.DeclineCallResponse = transport.unary(
    path = "/tokuly.chat.v1.CallService/DeclineCall",
    request = request,
    responseDefault = Chat.DeclineCallResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.CallService/LeaveCall`. */
  public suspend fun leaveCall(
    request: Chat.LeaveCallRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.LeaveCallResponse = transport.unary(
    path = "/tokuly.chat.v1.CallService/LeaveCall",
    request = request,
    responseDefault = Chat.LeaveCallResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.CallService/GetCall`. */
  public suspend fun getCall(
    request: Chat.GetCallRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.GetCallResponse = transport.unary(
    path = "/tokuly.chat.v1.CallService/GetCall",
    request = request,
    responseDefault = Chat.GetCallResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.CallService/ListCalls`. */
  public suspend fun listCalls(
    request: Chat.ListCallsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ListCallsResponse = transport.unary(
    path = "/tokuly.chat.v1.CallService/ListCalls",
    request = request,
    responseDefault = Chat.ListCallsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
