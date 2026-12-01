// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.video.v1

import tokuly.sdk.ConnectTransport
import tokuly.video.v1.VideoOuterClass

/** Typed client for `tokuly.video.v1.ChannelService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ChannelServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.video.v1.ChannelService"
  }

  /** Connect unary RPC `tokuly.video.v1.ChannelService/CreateChannel`. */
  public suspend fun createChannel(
    request: VideoOuterClass.CreateChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.CreateChannelResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/CreateChannel",
    request = request,
    responseDefault = VideoOuterClass.CreateChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/UpdateChannel`. */
  public suspend fun updateChannel(
    request: VideoOuterClass.UpdateChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.UpdateChannelResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/UpdateChannel",
    request = request,
    responseDefault = VideoOuterClass.UpdateChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/DeleteChannel`. */
  public suspend fun deleteChannel(
    request: VideoOuterClass.DeleteChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.DeleteChannelResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/DeleteChannel",
    request = request,
    responseDefault = VideoOuterClass.DeleteChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/ListMyChannels`. */
  public suspend fun listMyChannels(
    request: VideoOuterClass.ListMyChannelsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListMyChannelsResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/ListMyChannels",
    request = request,
    responseDefault = VideoOuterClass.ListMyChannelsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/SetDefaultChannel`. */
  public suspend fun setDefaultChannel(
    request: VideoOuterClass.SetDefaultChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.SetDefaultChannelResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/SetDefaultChannel",
    request = request,
    responseDefault = VideoOuterClass.SetDefaultChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/CheckChannelHandle`. */
  public suspend fun checkChannelHandle(
    request: VideoOuterClass.CheckChannelHandleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.CheckChannelHandleResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/CheckChannelHandle",
    request = request,
    responseDefault = VideoOuterClass.CheckChannelHandleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/GetChannel`. */
  public suspend fun getChannel(
    request: VideoOuterClass.GetChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetChannelResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/GetChannel",
    request = request,
    responseDefault = VideoOuterClass.GetChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/GetChannelPage`. */
  public suspend fun getChannelPage(
    request: VideoOuterClass.GetChannelPageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetChannelPageResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/GetChannelPage",
    request = request,
    responseDefault = VideoOuterClass.GetChannelPageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/ListChannelVideos`. */
  public suspend fun listChannelVideos(
    request: VideoOuterClass.ListChannelVideosRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListChannelVideosResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/ListChannelVideos",
    request = request,
    responseDefault = VideoOuterClass.ListChannelVideosResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/Subscribe`. */
  public suspend fun subscribe(
    request: VideoOuterClass.SubscribeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.SubscribeResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/Subscribe",
    request = request,
    responseDefault = VideoOuterClass.SubscribeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/Unsubscribe`. */
  public suspend fun unsubscribe(
    request: VideoOuterClass.UnsubscribeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.UnsubscribeResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/Unsubscribe",
    request = request,
    responseDefault = VideoOuterClass.UnsubscribeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/ListSubscriptions`. */
  public suspend fun listSubscriptions(
    request: VideoOuterClass.ListSubscriptionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListSubscriptionsResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/ListSubscriptions",
    request = request,
    responseDefault = VideoOuterClass.ListSubscriptionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/ListSubscribers`. */
  public suspend fun listSubscribers(
    request: VideoOuterClass.ListSubscribersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListSubscribersResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/ListSubscribers",
    request = request,
    responseDefault = VideoOuterClass.ListSubscribersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.ChannelService/ListRecommendedChannels`. */
  public suspend fun listRecommendedChannels(
    request: VideoOuterClass.ListRecommendedChannelsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListRecommendedChannelsResponse = transport.unary(
    path = "/tokuly.video.v1.ChannelService/ListRecommendedChannels",
    request = request,
    responseDefault = VideoOuterClass.ListRecommendedChannelsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
