// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.ask.v1

import tokuly.ask.v1.Ask
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.ask.v1.PromptService`.
 *
 * All 12 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PromptServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.ask.v1.PromptService"
  }

  /** Connect unary RPC `tokuly.ask.v1.PromptService/CreatePrompt`. */
  public suspend fun createPrompt(
    request: Ask.CreatePromptRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.CreatePromptResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/CreatePrompt",
    request = request,
    responseDefault = Ask.CreatePromptResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/ClosePrompt`. */
  public suspend fun closePrompt(
    request: Ask.ClosePromptRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ClosePromptResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/ClosePrompt",
    request = request,
    responseDefault = Ask.ClosePromptResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/DeletePrompt`. */
  public suspend fun deletePrompt(
    request: Ask.DeletePromptRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.DeletePromptResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/DeletePrompt",
    request = request,
    responseDefault = Ask.DeletePromptResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/GetPrompt`. */
  public suspend fun getPrompt(
    request: Ask.GetPromptRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.GetPromptResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/GetPrompt",
    request = request,
    responseDefault = Ask.GetPromptResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/ListPrompts`. */
  public suspend fun listPrompts(
    request: Ask.ListPromptsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListPromptsResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/ListPrompts",
    request = request,
    responseDefault = Ask.ListPromptsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/ListFriendPrompts`. */
  public suspend fun listFriendPrompts(
    request: Ask.ListFriendPromptsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListFriendPromptsResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/ListFriendPrompts",
    request = request,
    responseDefault = Ask.ListFriendPromptsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/RespondToPrompt`. */
  public suspend fun respondToPrompt(
    request: Ask.RespondToPromptRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.RespondToPromptResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/RespondToPrompt",
    request = request,
    responseDefault = Ask.RespondToPromptResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/ListPromptResponses`. */
  public suspend fun listPromptResponses(
    request: Ask.ListPromptResponsesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListPromptResponsesResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/ListPromptResponses",
    request = request,
    responseDefault = Ask.ListPromptResponsesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/ListPublishedResponses`. */
  public suspend fun listPublishedResponses(
    request: Ask.ListPublishedResponsesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListPublishedResponsesResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/ListPublishedResponses",
    request = request,
    responseDefault = Ask.ListPublishedResponsesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/SetResponsePublished`. */
  public suspend fun setResponsePublished(
    request: Ask.SetResponsePublishedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.SetResponsePublishedResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/SetResponsePublished",
    request = request,
    responseDefault = Ask.SetResponsePublishedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/ReleaseResponse`. */
  public suspend fun releaseResponse(
    request: Ask.ReleaseResponseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ReleaseResponseResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/ReleaseResponse",
    request = request,
    responseDefault = Ask.ReleaseResponseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.PromptService/DeleteResponse`. */
  public suspend fun deleteResponse(
    request: Ask.DeleteResponseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.DeleteResponseResponse = transport.unary(
    path = "/tokuly.ask.v1.PromptService/DeleteResponse",
    request = request,
    responseDefault = Ask.DeleteResponseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
