// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.live.v1

import tokuly.live.v1.Live
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.live.v1.LivePollService`.
 *
 * All 4 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class LivePollServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.live.v1.LivePollService"
  }

  /** Connect unary RPC `tokuly.live.v1.LivePollService/CreatePoll`. */
  public suspend fun createPoll(
    request: Live.CreatePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.CreatePollResponse = transport.unary(
    path = "/tokuly.live.v1.LivePollService/CreatePoll",
    request = request,
    responseDefault = Live.CreatePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LivePollService/VotePoll`. */
  public suspend fun votePoll(
    request: Live.VotePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.VotePollResponse = transport.unary(
    path = "/tokuly.live.v1.LivePollService/VotePoll",
    request = request,
    responseDefault = Live.VotePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LivePollService/EndPoll`. */
  public suspend fun endPoll(
    request: Live.EndPollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.EndPollResponse = transport.unary(
    path = "/tokuly.live.v1.LivePollService/EndPoll",
    request = request,
    responseDefault = Live.EndPollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LivePollService/ListPolls`. */
  public suspend fun listPolls(
    request: Live.ListPollsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListPollsResponse = transport.unary(
    path = "/tokuly.live.v1.LivePollService/ListPolls",
    request = request,
    responseDefault = Live.ListPollsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
