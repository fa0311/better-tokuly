// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.ask.v1

import tokuly.ask.v1.Ask
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.ask.v1.ComplimentService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ComplimentServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.ask.v1.ComplimentService"
  }

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/GetRound`. */
  public suspend fun getRound(
    request: Ask.GetRoundRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.GetRoundResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/GetRound",
    request = request,
    responseDefault = Ask.GetRoundResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/Vote`. */
  public suspend fun vote(
    request: Ask.VoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.VoteResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/Vote",
    request = request,
    responseDefault = Ask.VoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/SkipPoll`. */
  public suspend fun skipPoll(
    request: Ask.SkipPollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.SkipPollResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/SkipPoll",
    request = request,
    responseDefault = Ask.SkipPollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/ShufflePoll`. */
  public suspend fun shufflePoll(
    request: Ask.ShufflePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ShufflePollResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/ShufflePoll",
    request = request,
    responseDefault = Ask.ShufflePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/ListFlames`. */
  public suspend fun listFlames(
    request: Ask.ListFlamesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.ListFlamesResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/ListFlames",
    request = request,
    responseDefault = Ask.ListFlamesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/GetFlameSummary`. */
  public suspend fun getFlameSummary(
    request: Ask.GetFlameSummaryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.GetFlameSummaryResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/GetFlameSummary",
    request = request,
    responseDefault = Ask.GetFlameSummaryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/MarkFlamesSeen`. */
  public suspend fun markFlamesSeen(
    request: Ask.MarkFlamesSeenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.MarkFlamesSeenResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/MarkFlamesSeen",
    request = request,
    responseDefault = Ask.MarkFlamesSeenResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/BuyHint`. */
  public suspend fun buyHint(
    request: Ask.BuyHintRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.BuyHintResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/BuyHint",
    request = request,
    responseDefault = Ask.BuyHintResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.ask.v1.ComplimentService/GetTopFlames`. */
  public suspend fun getTopFlames(
    request: Ask.GetTopFlamesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Ask.GetTopFlamesResponse = transport.unary(
    path = "/tokuly.ask.v1.ComplimentService/GetTopFlames",
    request = request,
    responseDefault = Ask.GetTopFlamesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
