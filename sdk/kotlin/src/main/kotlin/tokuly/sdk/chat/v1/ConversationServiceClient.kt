// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.chat.v1

import tokuly.chat.v1.Chat
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.chat.v1.ConversationService`.
 *
 * All 16 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ConversationServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.chat.v1.ConversationService"
  }

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/GetCapabilities`. */
  public suspend fun getCapabilities(
    request: Chat.GetCapabilitiesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.GetCapabilitiesResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/GetCapabilities",
    request = request,
    responseDefault = Chat.GetCapabilitiesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/OpenDirect`. */
  public suspend fun openDirect(
    request: Chat.OpenDirectRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.OpenDirectResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/OpenDirect",
    request = request,
    responseDefault = Chat.OpenDirectResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/CreateGroup`. */
  public suspend fun createGroup(
    request: Chat.CreateGroupRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.CreateGroupResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/CreateGroup",
    request = request,
    responseDefault = Chat.CreateGroupResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/GetConversation`. */
  public suspend fun getConversation(
    request: Chat.GetConversationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.GetConversationResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/GetConversation",
    request = request,
    responseDefault = Chat.GetConversationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/ListConversations`. */
  public suspend fun listConversations(
    request: Chat.ListConversationsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ListConversationsResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/ListConversations",
    request = request,
    responseDefault = Chat.ListConversationsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/UpdateGroup`. */
  public suspend fun updateGroup(
    request: Chat.UpdateGroupRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.UpdateGroupResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/UpdateGroup",
    request = request,
    responseDefault = Chat.UpdateGroupResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/ListMembers`. */
  public suspend fun listMembers(
    request: Chat.ListMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.ListMembersResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/ListMembers",
    request = request,
    responseDefault = Chat.ListMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/AddMembers`. */
  public suspend fun addMembers(
    request: Chat.AddMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.AddMembersResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/AddMembers",
    request = request,
    responseDefault = Chat.AddMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/RemoveMember`. */
  public suspend fun removeMember(
    request: Chat.RemoveMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.RemoveMemberResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/RemoveMember",
    request = request,
    responseDefault = Chat.RemoveMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/SetMemberRole`. */
  public suspend fun setMemberRole(
    request: Chat.SetMemberRoleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.SetMemberRoleResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/SetMemberRole",
    request = request,
    responseDefault = Chat.SetMemberRoleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/LeaveConversation`. */
  public suspend fun leaveConversation(
    request: Chat.LeaveConversationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.LeaveConversationResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/LeaveConversation",
    request = request,
    responseDefault = Chat.LeaveConversationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/UpdatePreferences`. */
  public suspend fun updatePreferences(
    request: Chat.UpdatePreferencesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.UpdatePreferencesResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/UpdatePreferences",
    request = request,
    responseDefault = Chat.UpdatePreferencesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/HideConversation`. */
  public suspend fun hideConversation(
    request: Chat.HideConversationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.HideConversationResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/HideConversation",
    request = request,
    responseDefault = Chat.HideConversationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/RespondToRequest`. */
  public suspend fun respondToRequest(
    request: Chat.RespondToRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.RespondToRequestResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/RespondToRequest",
    request = request,
    responseDefault = Chat.RespondToRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/MarkRead`. */
  public suspend fun markRead(
    request: Chat.MarkReadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.MarkReadResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/MarkRead",
    request = request,
    responseDefault = Chat.MarkReadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.chat.v1.ConversationService/GetUnreadCounts`. */
  public suspend fun getUnreadCounts(
    request: Chat.GetUnreadCountsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Chat.GetUnreadCountsResponse = transport.unary(
    path = "/tokuly.chat.v1.ConversationService/GetUnreadCounts",
    request = request,
    responseDefault = Chat.GetUnreadCountsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
