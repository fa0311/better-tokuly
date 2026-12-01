// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.ask.v1

import tokuly.ask.v1.Ask
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.ask.v1.AskModerationService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AskModerationServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.ask.v1.AskModerationService"
  }

  /** Connect unary RPC `tokuly.ask.v1.AskModerationService/InspectQuestion`. */
  public suspend fun inspectQuestion(
    request: Ask.InspectQuestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.InspectQuestionResponse = transport.unary(
    path = "/tokuly.ask.v1.AskModerationService/InspectQuestion",
    request = request,
    responseDefault = Ask.InspectQuestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.AskModerationService/InspectPromptResponse`. */
  public suspend fun inspectPromptResponse(
    request: Ask.InspectPromptResponseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.InspectPromptResponseResponse = transport.unary(
    path = "/tokuly.ask.v1.AskModerationService/InspectPromptResponse",
    request = request,
    responseDefault = Ask.InspectPromptResponseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.AskModerationService/InspectFlame`. */
  public suspend fun inspectFlame(
    request: Ask.InspectFlameRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.InspectFlameResponse = transport.unary(
    path = "/tokuly.ask.v1.AskModerationService/InspectFlame",
    request = request,
    responseDefault = Ask.InspectFlameResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.AskModerationService/ListPollQuestions`. */
  public suspend fun listPollQuestions(
    request: Ask.ListPollQuestionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListPollQuestionsResponse = transport.unary(
    path = "/tokuly.ask.v1.AskModerationService/ListPollQuestions",
    request = request,
    responseDefault = Ask.ListPollQuestionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.AskModerationService/AddPollQuestion`. */
  public suspend fun addPollQuestion(
    request: Ask.AddPollQuestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.AddPollQuestionResponse = transport.unary(
    path = "/tokuly.ask.v1.AskModerationService/AddPollQuestion",
    request = request,
    responseDefault = Ask.AddPollQuestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.AskModerationService/SetPollQuestionEnabled`. */
  public suspend fun setPollQuestionEnabled(
    request: Ask.SetPollQuestionEnabledRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.SetPollQuestionEnabledResponse = transport.unary(
    path = "/tokuly.ask.v1.AskModerationService/SetPollQuestionEnabled",
    request = request,
    responseDefault = Ask.SetPollQuestionEnabledResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
