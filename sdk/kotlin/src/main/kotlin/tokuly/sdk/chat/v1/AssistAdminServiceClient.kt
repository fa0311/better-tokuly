// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.chat.v1

import tokuly.chat.v1.Chat
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.chat.v1.AssistAdminService`.
 *
 * All 3 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AssistAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.chat.v1.AssistAdminService"
  }

  /** Connect unary RPC `tokuly.chat.v1.AssistAdminService/GetAssistInstance`. */
  public suspend fun getAssistInstance(
    request: Chat.GetAssistInstanceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.GetAssistInstanceResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistAdminService/GetAssistInstance",
    request = request,
    responseDefault = Chat.GetAssistInstanceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistAdminService/UpdateAssistProvider`. */
  public suspend fun updateAssistProvider(
    request: Chat.UpdateAssistProviderRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.UpdateAssistProviderResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistAdminService/UpdateAssistProvider",
    request = request,
    responseDefault = Chat.UpdateAssistProviderResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistAdminService/SetDefaultAssistProvider`. */
  public suspend fun setDefaultAssistProvider(
    request: Chat.SetDefaultAssistProviderRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SetDefaultAssistProviderResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistAdminService/SetDefaultAssistProvider",
    request = request,
    responseDefault = Chat.SetDefaultAssistProviderResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
