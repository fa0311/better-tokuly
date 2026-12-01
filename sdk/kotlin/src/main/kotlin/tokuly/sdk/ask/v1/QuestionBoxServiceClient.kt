// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.ask.v1

import tokuly.ask.v1.Ask
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.ask.v1.QuestionBoxService`.
 *
 * All 19 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class QuestionBoxServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.ask.v1.QuestionBoxService"
  }

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/GetSettings`. */
  public suspend fun getSettings(
    request: Ask.GetSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.GetSettingsResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/GetSettings",
    request = request,
    responseDefault = Ask.GetSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/UpdateSettings`. */
  public suspend fun updateSettings(
    request: Ask.UpdateSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.UpdateSettingsResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/UpdateSettings",
    request = request,
    responseDefault = Ask.UpdateSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/GetBox`. */
  public suspend fun getBox(
    request: Ask.GetBoxRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.GetBoxResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/GetBox",
    request = request,
    responseDefault = Ask.GetBoxResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/AskQuestion`. */
  public suspend fun askQuestion(
    request: Ask.AskQuestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.AskQuestionResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/AskQuestion",
    request = request,
    responseDefault = Ask.AskQuestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/ListAskedQuestions`. */
  public suspend fun listAskedQuestions(
    request: Ask.ListAskedQuestionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListAskedQuestionsResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/ListAskedQuestions",
    request = request,
    responseDefault = Ask.ListAskedQuestionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/WithdrawQuestion`. */
  public suspend fun withdrawQuestion(
    request: Ask.WithdrawQuestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.WithdrawQuestionResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/WithdrawQuestion",
    request = request,
    responseDefault = Ask.WithdrawQuestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/ListInbox`. */
  public suspend fun listInbox(
    request: Ask.ListInboxRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListInboxResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/ListInbox",
    request = request,
    responseDefault = Ask.ListInboxResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/GetInboxCounts`. */
  public suspend fun getInboxCounts(
    request: Ask.GetInboxCountsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.GetInboxCountsResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/GetInboxCounts",
    request = request,
    responseDefault = Ask.GetInboxCountsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/MarkQuestionsRead`. */
  public suspend fun markQuestionsRead(
    request: Ask.MarkQuestionsReadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.MarkQuestionsReadResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/MarkQuestionsRead",
    request = request,
    responseDefault = Ask.MarkQuestionsReadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/MoveQuestion`. */
  public suspend fun moveQuestion(
    request: Ask.MoveQuestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.MoveQuestionResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/MoveQuestion",
    request = request,
    responseDefault = Ask.MoveQuestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/DeleteQuestion`. */
  public suspend fun deleteQuestion(
    request: Ask.DeleteQuestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.DeleteQuestionResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/DeleteQuestion",
    request = request,
    responseDefault = Ask.DeleteQuestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/AnswerQuestion`. */
  public suspend fun answerQuestion(
    request: Ask.AnswerQuestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.AnswerQuestionResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/AnswerQuestion",
    request = request,
    responseDefault = Ask.AnswerQuestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/UpdateAnswer`. */
  public suspend fun updateAnswer(
    request: Ask.UpdateAnswerRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.UpdateAnswerResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/UpdateAnswer",
    request = request,
    responseDefault = Ask.UpdateAnswerResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/DeleteAnswer`. */
  public suspend fun deleteAnswer(
    request: Ask.DeleteAnswerRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.DeleteAnswerResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/DeleteAnswer",
    request = request,
    responseDefault = Ask.DeleteAnswerResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/ListAnswers`. */
  public suspend fun listAnswers(
    request: Ask.ListAnswersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListAnswersResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/ListAnswers",
    request = request,
    responseDefault = Ask.ListAnswersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/GetQuestion`. */
  public suspend fun getQuestion(
    request: Ask.GetQuestionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.GetQuestionResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/GetQuestion",
    request = request,
    responseDefault = Ask.GetQuestionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/BlockSender`. */
  public suspend fun blockSender(
    request: Ask.BlockSenderRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.BlockSenderResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/BlockSender",
    request = request,
    responseDefault = Ask.BlockSenderResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/ListSenderBlocks`. */
  public suspend fun listSenderBlocks(
    request: Ask.ListSenderBlocksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListSenderBlocksResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/ListSenderBlocks",
    request = request,
    responseDefault = Ask.ListSenderBlocksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.QuestionBoxService/UnblockSender`. */
  public suspend fun unblockSender(
    request: Ask.UnblockSenderRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.UnblockSenderResponse = transport.unary(
    path = "/tokuly.ask.v1.QuestionBoxService/UnblockSender",
    request = request,
    responseDefault = Ask.UnblockSenderResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
