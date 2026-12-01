// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.community.v1

import tokuly.community.v1.CommunityOuterClass
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.community.v1.CommunityService`.
 *
 * All 21 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CommunityServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.community.v1.CommunityService"
  }

  /** Connect unary RPC `tokuly.community.v1.CommunityService/CreateCommunity`. */
  public suspend fun createCommunity(
    request: CommunityOuterClass.CreateCommunityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CreateCommunityResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/CreateCommunity",
    request = request,
    responseDefault = CommunityOuterClass.CreateCommunityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/GetCommunity`. */
  public suspend fun getCommunity(
    request: CommunityOuterClass.GetCommunityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.GetCommunityResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/GetCommunity",
    request = request,
    responseDefault = CommunityOuterClass.GetCommunityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/UpdateCommunity`. */
  public suspend fun updateCommunity(
    request: CommunityOuterClass.UpdateCommunityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.UpdateCommunityResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/UpdateCommunity",
    request = request,
    responseDefault = CommunityOuterClass.UpdateCommunityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/DeleteCommunity`. */
  public suspend fun deleteCommunity(
    request: CommunityOuterClass.DeleteCommunityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.DeleteCommunityResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/DeleteCommunity",
    request = request,
    responseDefault = CommunityOuterClass.DeleteCommunityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/CheckHandle`. */
  public suspend fun checkHandle(
    request: CommunityOuterClass.CheckHandleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CheckHandleResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/CheckHandle",
    request = request,
    responseDefault = CommunityOuterClass.CheckHandleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/TransferOwnership`. */
  public suspend fun transferOwnership(
    request: CommunityOuterClass.TransferOwnershipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.TransferOwnershipResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/TransferOwnership",
    request = request,
    responseDefault = CommunityOuterClass.TransferOwnershipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/ListMyCommunities`. */
  public suspend fun listMyCommunities(
    request: CommunityOuterClass.ListMyCommunitiesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListMyCommunitiesResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/ListMyCommunities",
    request = request,
    responseDefault = CommunityOuterClass.ListMyCommunitiesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/ListUserCommunities`. */
  public suspend fun listUserCommunities(
    request: CommunityOuterClass.ListUserCommunitiesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListUserCommunitiesResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/ListUserCommunities",
    request = request,
    responseDefault = CommunityOuterClass.ListUserCommunitiesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/JoinCommunity`. */
  public suspend fun joinCommunity(
    request: CommunityOuterClass.JoinCommunityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.JoinCommunityResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/JoinCommunity",
    request = request,
    responseDefault = CommunityOuterClass.JoinCommunityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/PreviewInvite`. */
  public suspend fun previewInvite(
    request: CommunityOuterClass.PreviewInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.PreviewInviteResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/PreviewInvite",
    request = request,
    responseDefault = CommunityOuterClass.PreviewInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/LeaveCommunity`. */
  public suspend fun leaveCommunity(
    request: CommunityOuterClass.LeaveCommunityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.LeaveCommunityResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/LeaveCommunity",
    request = request,
    responseDefault = CommunityOuterClass.LeaveCommunityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/CancelJoinRequest`. */
  public suspend fun cancelJoinRequest(
    request: CommunityOuterClass.CancelJoinRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CancelJoinRequestResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/CancelJoinRequest",
    request = request,
    responseDefault = CommunityOuterClass.CancelJoinRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/ListJoinRequests`. */
  public suspend fun listJoinRequests(
    request: CommunityOuterClass.ListJoinRequestsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListJoinRequestsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/ListJoinRequests",
    request = request,
    responseDefault = CommunityOuterClass.ListJoinRequestsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/RespondJoinRequest`. */
  public suspend fun respondJoinRequest(
    request: CommunityOuterClass.RespondJoinRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.RespondJoinRequestResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/RespondJoinRequest",
    request = request,
    responseDefault = CommunityOuterClass.RespondJoinRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/ListMembers`. */
  public suspend fun listMembers(
    request: CommunityOuterClass.ListMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListMembersResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/ListMembers",
    request = request,
    responseDefault = CommunityOuterClass.ListMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/GetMember`. */
  public suspend fun getMember(
    request: CommunityOuterClass.GetMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.GetMemberResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/GetMember",
    request = request,
    responseDefault = CommunityOuterClass.GetMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/SetMemberRole`. */
  public suspend fun setMemberRole(
    request: CommunityOuterClass.SetMemberRoleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.SetMemberRoleResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/SetMemberRole",
    request = request,
    responseDefault = CommunityOuterClass.SetMemberRoleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/UpdateMembership`. */
  public suspend fun updateMembership(
    request: CommunityOuterClass.UpdateMembershipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.UpdateMembershipResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/UpdateMembership",
    request = request,
    responseDefault = CommunityOuterClass.UpdateMembershipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/CreateInvite`. */
  public suspend fun createInvite(
    request: CommunityOuterClass.CreateInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CreateInviteResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/CreateInvite",
    request = request,
    responseDefault = CommunityOuterClass.CreateInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/ListInvites`. */
  public suspend fun listInvites(
    request: CommunityOuterClass.ListInvitesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListInvitesResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/ListInvites",
    request = request,
    responseDefault = CommunityOuterClass.ListInvitesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityService/RevokeInvite`. */
  public suspend fun revokeInvite(
    request: CommunityOuterClass.RevokeInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.RevokeInviteResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityService/RevokeInvite",
    request = request,
    responseDefault = CommunityOuterClass.RevokeInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
