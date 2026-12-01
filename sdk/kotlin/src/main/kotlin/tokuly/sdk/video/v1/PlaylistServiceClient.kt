// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.video.v1

import tokuly.sdk.ConnectTransport
import tokuly.video.v1.VideoOuterClass

/** Typed client for `tokuly.video.v1.PlaylistService`.
 *
 * All 10 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PlaylistServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.video.v1.PlaylistService"
  }

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/CreatePlaylist`. */
  public suspend fun createPlaylist(
    request: VideoOuterClass.CreatePlaylistRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.CreatePlaylistResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/CreatePlaylist",
    request = request,
    responseDefault = VideoOuterClass.CreatePlaylistResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/UpdatePlaylist`. */
  public suspend fun updatePlaylist(
    request: VideoOuterClass.UpdatePlaylistRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.UpdatePlaylistResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/UpdatePlaylist",
    request = request,
    responseDefault = VideoOuterClass.UpdatePlaylistResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/DeletePlaylist`. */
  public suspend fun deletePlaylist(
    request: VideoOuterClass.DeletePlaylistRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.DeletePlaylistResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/DeletePlaylist",
    request = request,
    responseDefault = VideoOuterClass.DeletePlaylistResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/GetPlaylist`. */
  public suspend fun getPlaylist(
    request: VideoOuterClass.GetPlaylistRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetPlaylistResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/GetPlaylist",
    request = request,
    responseDefault = VideoOuterClass.GetPlaylistResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/ListMyPlaylists`. */
  public suspend fun listMyPlaylists(
    request: VideoOuterClass.ListMyPlaylistsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListMyPlaylistsResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/ListMyPlaylists",
    request = request,
    responseDefault = VideoOuterClass.ListMyPlaylistsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/ListChannelPlaylists`. */
  public suspend fun listChannelPlaylists(
    request: VideoOuterClass.ListChannelPlaylistsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListChannelPlaylistsResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/ListChannelPlaylists",
    request = request,
    responseDefault = VideoOuterClass.ListChannelPlaylistsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/ListPlaylistItems`. */
  public suspend fun listPlaylistItems(
    request: VideoOuterClass.ListPlaylistItemsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.ListPlaylistItemsResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/ListPlaylistItems",
    request = request,
    responseDefault = VideoOuterClass.ListPlaylistItemsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/AddPlaylistItem`. */
  public suspend fun addPlaylistItem(
    request: VideoOuterClass.AddPlaylistItemRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.AddPlaylistItemResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/AddPlaylistItem",
    request = request,
    responseDefault = VideoOuterClass.AddPlaylistItemResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/RemovePlaylistItem`. */
  public suspend fun removePlaylistItem(
    request: VideoOuterClass.RemovePlaylistItemRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.RemovePlaylistItemResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/RemovePlaylistItem",
    request = request,
    responseDefault = VideoOuterClass.RemovePlaylistItemResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.PlaylistService/MovePlaylistItem`. */
  public suspend fun movePlaylistItem(
    request: VideoOuterClass.MovePlaylistItemRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.MovePlaylistItemResponse = transport.unary(
    path = "/tokuly.video.v1.PlaylistService/MovePlaylistItem",
    request = request,
    responseDefault = VideoOuterClass.MovePlaylistItemResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
