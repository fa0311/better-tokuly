// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.video.v1

import tokuly.sdk.ConnectTransport
import tokuly.video.v1.VideoOuterClass

/** Typed client for `tokuly.video.v1.VideoService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class VideoServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.video.v1.VideoService"
  }

  /** Connect unary RPC `tokuly.video.v1.VideoService/CreateVideo`. */
  public suspend fun createVideo(
    request: VideoOuterClass.CreateVideoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.CreateVideoResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/CreateVideo",
    request = request,
    responseDefault = VideoOuterClass.CreateVideoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/UpdateVideo`. */
  public suspend fun updateVideo(
    request: VideoOuterClass.UpdateVideoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.UpdateVideoResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/UpdateVideo",
    request = request,
    responseDefault = VideoOuterClass.UpdateVideoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/PublishVideo`. */
  public suspend fun publishVideo(
    request: VideoOuterClass.PublishVideoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.PublishVideoResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/PublishVideo",
    request = request,
    responseDefault = VideoOuterClass.PublishVideoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/UnpublishVideo`. */
  public suspend fun unpublishVideo(
    request: VideoOuterClass.UnpublishVideoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.UnpublishVideoResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/UnpublishVideo",
    request = request,
    responseDefault = VideoOuterClass.UnpublishVideoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/DeleteVideo`. */
  public suspend fun deleteVideo(
    request: VideoOuterClass.DeleteVideoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.DeleteVideoResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/DeleteVideo",
    request = request,
    responseDefault = VideoOuterClass.DeleteVideoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/GetVideo`. */
  public suspend fun getVideo(
    request: VideoOuterClass.GetVideoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetVideoResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/GetVideo",
    request = request,
    responseDefault = VideoOuterClass.GetVideoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/BatchGetVideos`. */
  public suspend fun batchGetVideos(
    request: VideoOuterClass.BatchGetVideosRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.BatchGetVideosResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/BatchGetVideos",
    request = request,
    responseDefault = VideoOuterClass.BatchGetVideosResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/ListStudioVideos`. */
  public suspend fun listStudioVideos(
    request: VideoOuterClass.ListStudioVideosRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListStudioVideosResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/ListStudioVideos",
    request = request,
    responseDefault = VideoOuterClass.ListStudioVideosResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/RateVideo`. */
  public suspend fun rateVideo(
    request: VideoOuterClass.RateVideoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.RateVideoResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/RateVideo",
    request = request,
    responseDefault = VideoOuterClass.RateVideoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/SuggestGames`. */
  public suspend fun suggestGames(
    request: VideoOuterClass.SuggestGamesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.SuggestGamesResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/SuggestGames",
    request = request,
    responseDefault = VideoOuterClass.SuggestGamesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/AddSubtitle`. */
  public suspend fun addSubtitle(
    request: VideoOuterClass.AddSubtitleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.AddSubtitleResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/AddSubtitle",
    request = request,
    responseDefault = VideoOuterClass.AddSubtitleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/UpdateSubtitle`. */
  public suspend fun updateSubtitle(
    request: VideoOuterClass.UpdateSubtitleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.UpdateSubtitleResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/UpdateSubtitle",
    request = request,
    responseDefault = VideoOuterClass.UpdateSubtitleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/DeleteSubtitle`. */
  public suspend fun deleteSubtitle(
    request: VideoOuterClass.DeleteSubtitleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.DeleteSubtitleResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/DeleteSubtitle",
    request = request,
    responseDefault = VideoOuterClass.DeleteSubtitleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.VideoService/ListSubtitles`. */
  public suspend fun listSubtitles(
    request: VideoOuterClass.ListSubtitlesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListSubtitlesResponse = transport.unary(
    path = "/tokuly.video.v1.VideoService/ListSubtitles",
    request = request,
    responseDefault = VideoOuterClass.ListSubtitlesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
