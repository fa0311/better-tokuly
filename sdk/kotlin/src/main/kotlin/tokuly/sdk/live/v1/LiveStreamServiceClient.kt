// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.live.v1

import tokuly.live.v1.Live
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.live.v1.LiveStreamService`.
 *
 * All 19 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class LiveStreamServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.live.v1.LiveStreamService"
  }

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/CreateStream`. */
  public suspend fun createStream(
    request: Live.CreateStreamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.CreateStreamResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/CreateStream",
    request = request,
    responseDefault = Live.CreateStreamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/UpdateStream`. */
  public suspend fun updateStream(
    request: Live.UpdateStreamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.UpdateStreamResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/UpdateStream",
    request = request,
    responseDefault = Live.UpdateStreamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/DeleteStream`. */
  public suspend fun deleteStream(
    request: Live.DeleteStreamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.DeleteStreamResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/DeleteStream",
    request = request,
    responseDefault = Live.DeleteStreamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/GetStream`. */
  public suspend fun getStream(
    request: Live.GetStreamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetStreamResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/GetStream",
    request = request,
    responseDefault = Live.GetStreamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/ListChannelStreams`. */
  public suspend fun listChannelStreams(
    request: Live.ListChannelStreamsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListChannelStreamsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/ListChannelStreams",
    request = request,
    responseDefault = Live.ListChannelStreamsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/ListLiveStreams`. */
  public suspend fun listLiveStreams(
    request: Live.ListLiveStreamsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListLiveStreamsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/ListLiveStreams",
    request = request,
    responseDefault = Live.ListLiveStreamsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/ListUpcomingStreams`. */
  public suspend fun listUpcomingStreams(
    request: Live.ListUpcomingStreamsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListUpcomingStreamsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/ListUpcomingStreams",
    request = request,
    responseDefault = Live.ListUpcomingStreamsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/ListSubscribedStreams`. */
  public suspend fun listSubscribedStreams(
    request: Live.ListSubscribedStreamsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListSubscribedStreamsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/ListSubscribedStreams",
    request = request,
    responseDefault = Live.ListSubscribedStreamsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/ListFriendStreams`. */
  public suspend fun listFriendStreams(
    request: Live.ListFriendStreamsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListFriendStreamsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/ListFriendStreams",
    request = request,
    responseDefault = Live.ListFriendStreamsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/GetIngestInfo`. */
  public suspend fun getIngestInfo(
    request: Live.GetIngestInfoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetIngestInfoResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/GetIngestInfo",
    request = request,
    responseDefault = Live.GetIngestInfoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/RotateStreamKey`. */
  public suspend fun rotateStreamKey(
    request: Live.RotateStreamKeyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.RotateStreamKeyResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/RotateStreamKey",
    request = request,
    responseDefault = Live.RotateStreamKeyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/StartStream`. */
  public suspend fun startStream(
    request: Live.StartStreamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.StartStreamResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/StartStream",
    request = request,
    responseDefault = Live.StartStreamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/EndStream`. */
  public suspend fun endStream(
    request: Live.EndStreamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.EndStreamResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/EndStream",
    request = request,
    responseDefault = Live.EndStreamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/SetReminder`. */
  public suspend fun setReminder(
    request: Live.SetReminderRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.SetReminderResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/SetReminder",
    request = request,
    responseDefault = Live.SetReminderResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/ReportWatching`. */
  public suspend fun reportWatching(
    request: Live.ReportWatchingRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ReportWatchingResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/ReportWatching",
    request = request,
    responseDefault = Live.ReportWatchingResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/ListViewers`. */
  public suspend fun listViewers(
    request: Live.ListViewersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListViewersResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/ListViewers",
    request = request,
    responseDefault = Live.ListViewersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/RaidStream`. */
  public suspend fun raidStream(
    request: Live.RaidStreamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.RaidStreamResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/RaidStream",
    request = request,
    responseDefault = Live.RaidStreamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/GetRaidSettings`. */
  public suspend fun getRaidSettings(
    request: Live.GetRaidSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetRaidSettingsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/GetRaidSettings",
    request = request,
    responseDefault = Live.GetRaidSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveStreamService/SetRaidSettings`. */
  public suspend fun setRaidSettings(
    request: Live.SetRaidSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.SetRaidSettingsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveStreamService/SetRaidSettings",
    request = request,
    responseDefault = Live.SetRaidSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
