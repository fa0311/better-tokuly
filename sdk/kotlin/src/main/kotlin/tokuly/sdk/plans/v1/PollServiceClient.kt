// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.plans.v1

import tokuly.plans.v1.Plans
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.plans.v1.PollService`.
 *
 * All 13 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PollServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.plans.v1.PollService"
  }

  /** Connect unary RPC `tokuly.plans.v1.PollService/CreatePoll`. */
  public suspend fun createPoll(
    request: Plans.CreatePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.CreatePollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/CreatePoll",
    request = request,
    responseDefault = Plans.CreatePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/GetPoll`. */
  public suspend fun getPoll(
    request: Plans.GetPollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.GetPollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/GetPoll",
    request = request,
    responseDefault = Plans.GetPollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/UpdatePoll`. */
  public suspend fun updatePoll(
    request: Plans.UpdatePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.UpdatePollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/UpdatePoll",
    request = request,
    responseDefault = Plans.UpdatePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/ListPolls`. */
  public suspend fun listPolls(
    request: Plans.ListPollsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListPollsResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/ListPolls",
    request = request,
    responseDefault = Plans.ListPollsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/InviteToPoll`. */
  public suspend fun inviteToPoll(
    request: Plans.InviteToPollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.InviteToPollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/InviteToPoll",
    request = request,
    responseDefault = Plans.InviteToPollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/AnswerPoll`. */
  public suspend fun answerPoll(
    request: Plans.AnswerPollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.AnswerPollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/AnswerPoll",
    request = request,
    responseDefault = Plans.AnswerPollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/ClosePoll`. */
  public suspend fun closePoll(
    request: Plans.ClosePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ClosePollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/ClosePoll",
    request = request,
    responseDefault = Plans.ClosePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/ReopenPoll`. */
  public suspend fun reopenPoll(
    request: Plans.ReopenPollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ReopenPollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/ReopenPoll",
    request = request,
    responseDefault = Plans.ReopenPollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/FinalizePoll`. */
  public suspend fun finalizePoll(
    request: Plans.FinalizePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.FinalizePollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/FinalizePoll",
    request = request,
    responseDefault = Plans.FinalizePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/DeletePoll`. */
  public suspend fun deletePoll(
    request: Plans.DeletePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.DeletePollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/DeletePoll",
    request = request,
    responseDefault = Plans.DeletePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/LeavePoll`. */
  public suspend fun leavePoll(
    request: Plans.LeavePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.LeavePollResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/LeavePoll",
    request = request,
    responseDefault = Plans.LeavePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/RemovePollParticipant`. */
  public suspend fun removePollParticipant(
    request: Plans.RemovePollParticipantRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.RemovePollParticipantResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/RemovePollParticipant",
    request = request,
    responseDefault = Plans.RemovePollParticipantResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.PollService/RemindPollParticipants`. */
  public suspend fun remindPollParticipants(
    request: Plans.RemindPollParticipantsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.RemindPollParticipantsResponse = transport.unary(
    path = "/tokuly.plans.v1.PollService/RemindPollParticipants",
    request = request,
    responseDefault = Plans.RemindPollParticipantsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
