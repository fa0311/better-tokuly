// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.chat.v1

import tokuly.chat.v1.Chat
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.chat.v1.AssistService`.
 *
 * All 11 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AssistServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.chat.v1.AssistService"
  }

  /** Connect unary RPC `tokuly.chat.v1.AssistService/RewriteDraft`. */
  public suspend fun rewriteDraft(
    request: Chat.RewriteDraftRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.RewriteDraftResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/RewriteDraft",
    request = request,
    responseDefault = Chat.RewriteDraftResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/SuggestReplies`. */
  public suspend fun suggestReplies(
    request: Chat.SuggestRepliesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SuggestRepliesResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/SuggestReplies",
    request = request,
    responseDefault = Chat.SuggestRepliesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/TranslateMessage`. */
  public suspend fun translateMessage(
    request: Chat.TranslateMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.TranslateMessageResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/TranslateMessage",
    request = request,
    responseDefault = Chat.TranslateMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/GetAssistSettings`. */
  public suspend fun getAssistSettings(
    request: Chat.GetAssistSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.GetAssistSettingsResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/GetAssistSettings",
    request = request,
    responseDefault = Chat.GetAssistSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/ChooseAssistProvider`. */
  public suspend fun chooseAssistProvider(
    request: Chat.ChooseAssistProviderRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ChooseAssistProviderResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/ChooseAssistProvider",
    request = request,
    responseDefault = Chat.ChooseAssistProviderResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/SetOwnApiKey`. */
  public suspend fun setOwnApiKey(
    request: Chat.SetOwnApiKeyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SetOwnApiKeyResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/SetOwnApiKey",
    request = request,
    responseDefault = Chat.SetOwnApiKeyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/RemoveOwnApiKey`. */
  public suspend fun removeOwnApiKey(
    request: Chat.RemoveOwnApiKeyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.RemoveOwnApiKeyResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/RemoveOwnApiKey",
    request = request,
    responseDefault = Chat.RemoveOwnApiKeyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/SetAiMessageConsent`. */
  public suspend fun setAiMessageConsent(
    request: Chat.SetAiMessageConsentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SetAiMessageConsentResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/SetAiMessageConsent",
    request = request,
    responseDefault = Chat.SetAiMessageConsentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/OpenBotConversation`. */
  public suspend fun openBotConversation(
    request: Chat.OpenBotConversationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.OpenBotConversationResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/OpenBotConversation",
    request = request,
    responseDefault = Chat.OpenBotConversationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/SetBotEnabled`. */
  public suspend fun setBotEnabled(
    request: Chat.SetBotEnabledRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SetBotEnabledResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/SetBotEnabled",
    request = request,
    responseDefault = Chat.SetBotEnabledResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.AssistService/SetBotToolAllowed`. */
  public suspend fun setBotToolAllowed(
    request: Chat.SetBotToolAllowedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SetBotToolAllowedResponse = transport.unary(
    path = "/tokuly.chat.v1.AssistService/SetBotToolAllowed",
    request = request,
    responseDefault = Chat.SetBotToolAllowedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
