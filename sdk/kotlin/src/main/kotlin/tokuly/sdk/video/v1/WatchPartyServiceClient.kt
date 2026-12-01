// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.video.v1

import tokuly.sdk.ConnectTransport
import tokuly.video.v1.VideoOuterClass

/** Typed client for `tokuly.video.v1.WatchPartyService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class WatchPartyServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.video.v1.WatchPartyService"
  }

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/CreateParty`. */
  public suspend fun createParty(
    request: VideoOuterClass.CreatePartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.CreatePartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/CreateParty",
    request = request,
    responseDefault = VideoOuterClass.CreatePartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/PreviewParty`. */
  public suspend fun previewParty(
    request: VideoOuterClass.PreviewPartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.PreviewPartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/PreviewParty",
    request = request,
    responseDefault = VideoOuterClass.PreviewPartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/JoinParty`. */
  public suspend fun joinParty(
    request: VideoOuterClass.JoinPartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.JoinPartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/JoinParty",
    request = request,
    responseDefault = VideoOuterClass.JoinPartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/GetParty`. */
  public suspend fun getParty(
    request: VideoOuterClass.GetPartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.GetPartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/GetParty",
    request = request,
    responseDefault = VideoOuterClass.GetPartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/HeartbeatParty`. */
  public suspend fun heartbeatParty(
    request: VideoOuterClass.HeartbeatPartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.HeartbeatPartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/HeartbeatParty",
    request = request,
    responseDefault = VideoOuterClass.HeartbeatPartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/LeaveParty`. */
  public suspend fun leaveParty(
    request: VideoOuterClass.LeavePartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.LeavePartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/LeaveParty",
    request = request,
    responseDefault = VideoOuterClass.LeavePartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/SetPartyPlayback`. */
  public suspend fun setPartyPlayback(
    request: VideoOuterClass.SetPartyPlaybackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.SetPartyPlaybackResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/SetPartyPlayback",
    request = request,
    responseDefault = VideoOuterClass.SetPartyPlaybackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/SetPartyVideo`. */
  public suspend fun setPartyVideo(
    request: VideoOuterClass.SetPartyVideoRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.SetPartyVideoResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/SetPartyVideo",
    request = request,
    responseDefault = VideoOuterClass.SetPartyVideoResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/SetPartyMemberRole`. */
  public suspend fun setPartyMemberRole(
    request: VideoOuterClass.SetPartyMemberRoleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.SetPartyMemberRoleResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/SetPartyMemberRole",
    request = request,
    responseDefault = VideoOuterClass.SetPartyMemberRoleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/RemovePartyMember`. */
  public suspend fun removePartyMember(
    request: VideoOuterClass.RemovePartyMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.RemovePartyMemberResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/RemovePartyMember",
    request = request,
    responseDefault = VideoOuterClass.RemovePartyMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/UpdateParty`. */
  public suspend fun updateParty(
    request: VideoOuterClass.UpdatePartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.UpdatePartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/UpdateParty",
    request = request,
    responseDefault = VideoOuterClass.UpdatePartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/SendPartyMessage`. */
  public suspend fun sendPartyMessage(
    request: VideoOuterClass.SendPartyMessageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.SendPartyMessageResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/SendPartyMessage",
    request = request,
    responseDefault = VideoOuterClass.SendPartyMessageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/InviteToParty`. */
  public suspend fun inviteToParty(
    request: VideoOuterClass.InviteToPartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.InviteToPartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/InviteToParty",
    request = request,
    responseDefault = VideoOuterClass.InviteToPartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.video.v1.WatchPartyService/EndParty`. */
  public suspend fun endParty(
    request: VideoOuterClass.EndPartyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): VideoOuterClass.EndPartyResponse = transport.unary(
    path = "/tokuly.video.v1.WatchPartyService/EndParty",
    request = request,
    responseDefault = VideoOuterClass.EndPartyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
