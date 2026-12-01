// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.spaces.v1

import tokuly.sdk.ConnectTransport
import tokuly.spaces.v1.Spaces

/** Typed client for `tokuly.spaces.v1.SpaceService`.
 *
 * All 32 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class SpaceServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.spaces.v1.SpaceService"
  }

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/GetSpacesConfig`. */
  public suspend fun getSpacesConfig(
    request: Spaces.GetSpacesConfigRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.GetSpacesConfigResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/GetSpacesConfig",
    request = request,
    responseDefault = Spaces.GetSpacesConfigResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/CreateSpace`. */
  public suspend fun createSpace(
    request: Spaces.CreateSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.CreateSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/CreateSpace",
    request = request,
    responseDefault = Spaces.CreateSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/UpdateSpace`. */
  public suspend fun updateSpace(
    request: Spaces.UpdateSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.UpdateSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/UpdateSpace",
    request = request,
    responseDefault = Spaces.UpdateSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/StartSpace`. */
  public suspend fun startSpace(
    request: Spaces.StartSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.StartSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/StartSpace",
    request = request,
    responseDefault = Spaces.StartSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/CancelSpace`. */
  public suspend fun cancelSpace(
    request: Spaces.CancelSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.CancelSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/CancelSpace",
    request = request,
    responseDefault = Spaces.CancelSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/EndSpace`. */
  public suspend fun endSpace(
    request: Spaces.EndSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.EndSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/EndSpace",
    request = request,
    responseDefault = Spaces.EndSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/DeleteSpace`. */
  public suspend fun deleteSpace(
    request: Spaces.DeleteSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.DeleteSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/DeleteSpace",
    request = request,
    responseDefault = Spaces.DeleteSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/GetSpace`. */
  public suspend fun getSpace(
    request: Spaces.GetSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.GetSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/GetSpace",
    request = request,
    responseDefault = Spaces.GetSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/JoinSpace`. */
  public suspend fun joinSpace(
    request: Spaces.JoinSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.JoinSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/JoinSpace",
    request = request,
    responseDefault = Spaces.JoinSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/LeaveSpace`. */
  public suspend fun leaveSpace(
    request: Spaces.LeaveSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.LeaveSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/LeaveSpace",
    request = request,
    responseDefault = Spaces.LeaveSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/ListParticipants`. */
  public suspend fun listParticipants(
    request: Spaces.ListParticipantsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListParticipantsResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/ListParticipants",
    request = request,
    responseDefault = Spaces.ListParticipantsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/SetHandRaised`. */
  public suspend fun setHandRaised(
    request: Spaces.SetHandRaisedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.SetHandRaisedResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/SetHandRaised",
    request = request,
    responseDefault = Spaces.SetHandRaisedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/InviteToStage`. */
  public suspend fun inviteToStage(
    request: Spaces.InviteToStageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.InviteToStageResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/InviteToStage",
    request = request,
    responseDefault = Spaces.InviteToStageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/RespondToStageInvite`. */
  public suspend fun respondToStageInvite(
    request: Spaces.RespondToStageInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.RespondToStageInviteResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/RespondToStageInvite",
    request = request,
    responseDefault = Spaces.RespondToStageInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/MoveToAudience`. */
  public suspend fun moveToAudience(
    request: Spaces.MoveToAudienceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.MoveToAudienceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/MoveToAudience",
    request = request,
    responseDefault = Spaces.MoveToAudienceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/SetCohost`. */
  public suspend fun setCohost(
    request: Spaces.SetCohostRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.SetCohostResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/SetCohost",
    request = request,
    responseDefault = Spaces.SetCohostResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/TransferHost`. */
  public suspend fun transferHost(
    request: Spaces.TransferHostRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.TransferHostResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/TransferHost",
    request = request,
    responseDefault = Spaces.TransferHostResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/MuteSpeaker`. */
  public suspend fun muteSpeaker(
    request: Spaces.MuteSpeakerRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.MuteSpeakerResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/MuteSpeaker",
    request = request,
    responseDefault = Spaces.MuteSpeakerResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/RemoveParticipant`. */
  public suspend fun removeParticipant(
    request: Spaces.RemoveParticipantRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.RemoveParticipantResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/RemoveParticipant",
    request = request,
    responseDefault = Spaces.RemoveParticipantResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/UnbanUser`. */
  public suspend fun unbanUser(
    request: Spaces.UnbanUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.UnbanUserResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/UnbanUser",
    request = request,
    responseDefault = Spaces.UnbanUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/ListBans`. */
  public suspend fun listBans(
    request: Spaces.ListBansRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListBansResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/ListBans",
    request = request,
    responseDefault = Spaces.ListBansResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/SendReaction`. */
  public suspend fun sendReaction(
    request: Spaces.SendReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.SendReactionResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/SendReaction",
    request = request,
    responseDefault = Spaces.SendReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/SetPin`. */
  public suspend fun setPin(
    request: Spaces.SetPinRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.SetPinResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/SetPin",
    request = request,
    responseDefault = Spaces.SetPinResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/InviteToSpace`. */
  public suspend fun inviteToSpace(
    request: Spaces.InviteToSpaceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.InviteToSpaceResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/InviteToSpace",
    request = request,
    responseDefault = Spaces.InviteToSpaceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/RevokeSpaceInvite`. */
  public suspend fun revokeSpaceInvite(
    request: Spaces.RevokeSpaceInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.RevokeSpaceInviteResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/RevokeSpaceInvite",
    request = request,
    responseDefault = Spaces.RevokeSpaceInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/ListSpaceInvites`. */
  public suspend fun listSpaceInvites(
    request: Spaces.ListSpaceInvitesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListSpaceInvitesResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/ListSpaceInvites",
    request = request,
    responseDefault = Spaces.ListSpaceInvitesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/SetReminder`. */
  public suspend fun setReminder(
    request: Spaces.SetReminderRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.SetReminderResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/SetReminder",
    request = request,
    responseDefault = Spaces.SetReminderResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/ListLiveSpaces`. */
  public suspend fun listLiveSpaces(
    request: Spaces.ListLiveSpacesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListLiveSpacesResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/ListLiveSpaces",
    request = request,
    responseDefault = Spaces.ListLiveSpacesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/ListUpcomingSpaces`. */
  public suspend fun listUpcomingSpaces(
    request: Spaces.ListUpcomingSpacesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListUpcomingSpacesResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/ListUpcomingSpaces",
    request = request,
    responseDefault = Spaces.ListUpcomingSpacesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/ListMySpaces`. */
  public suspend fun listMySpaces(
    request: Spaces.ListMySpacesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListMySpacesResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/ListMySpaces",
    request = request,
    responseDefault = Spaces.ListMySpacesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/ListPopularTags`. */
  public suspend fun listPopularTags(
    request: Spaces.ListPopularTagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListPopularTagsResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/ListPopularTags",
    request = request,
    responseDefault = Spaces.ListPopularTagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.SpaceService/ListFriendsInRooms`. */
  public suspend fun listFriendsInRooms(
    request: Spaces.ListFriendsInRoomsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListFriendsInRoomsResponse = transport.unary(
    path = "/tokuly.spaces.v1.SpaceService/ListFriendsInRooms",
    request = request,
    responseDefault = Spaces.ListFriendsInRoomsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
