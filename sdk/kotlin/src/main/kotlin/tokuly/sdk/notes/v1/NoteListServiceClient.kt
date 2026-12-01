// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notes.v1

import tokuly.notes.v1.Notes
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notes.v1.NoteListService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class NoteListServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notes.v1.NoteListService"
  }

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/CreateList`. */
  public suspend fun createList(
    request: Notes.CreateListRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.CreateListResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/CreateList",
    request = request,
    responseDefault = Notes.CreateListResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/UpdateList`. */
  public suspend fun updateList(
    request: Notes.UpdateListRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UpdateListResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/UpdateList",
    request = request,
    responseDefault = Notes.UpdateListResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/DeleteList`. */
  public suspend fun deleteList(
    request: Notes.DeleteListRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.DeleteListResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/DeleteList",
    request = request,
    responseDefault = Notes.DeleteListResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/GetList`. */
  public suspend fun getList(
    request: Notes.GetListRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetListResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/GetList",
    request = request,
    responseDefault = Notes.GetListResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/ListLists`. */
  public suspend fun listLists(
    request: Notes.ListListsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListListsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/ListLists",
    request = request,
    responseDefault = Notes.ListListsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/ListFollowedLists`. */
  public suspend fun listFollowedLists(
    request: Notes.ListFollowedListsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListFollowedListsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/ListFollowedLists",
    request = request,
    responseDefault = Notes.ListFollowedListsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/ListListsContainingMe`. */
  public suspend fun listListsContainingMe(
    request: Notes.ListListsContainingMeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListListsContainingMeResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/ListListsContainingMe",
    request = request,
    responseDefault = Notes.ListListsContainingMeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/AddListMembers`. */
  public suspend fun addListMembers(
    request: Notes.AddListMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.AddListMembersResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/AddListMembers",
    request = request,
    responseDefault = Notes.AddListMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/RemoveListMembers`. */
  public suspend fun removeListMembers(
    request: Notes.RemoveListMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.RemoveListMembersResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/RemoveListMembers",
    request = request,
    responseDefault = Notes.RemoveListMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/ListListMembers`. */
  public suspend fun listListMembers(
    request: Notes.ListListMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListListMembersResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/ListListMembers",
    request = request,
    responseDefault = Notes.ListListMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/LeaveList`. */
  public suspend fun leaveList(
    request: Notes.LeaveListRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.LeaveListResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/LeaveList",
    request = request,
    responseDefault = Notes.LeaveListResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/FollowList`. */
  public suspend fun followList(
    request: Notes.FollowListRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.FollowListResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/FollowList",
    request = request,
    responseDefault = Notes.FollowListResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/UnfollowList`. */
  public suspend fun unfollowList(
    request: Notes.UnfollowListRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UnfollowListResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/UnfollowList",
    request = request,
    responseDefault = Notes.UnfollowListResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteListService/GetListTimeline`. */
  public suspend fun getListTimeline(
    request: Notes.GetListTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetListTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteListService/GetListTimeline",
    request = request,
    responseDefault = Notes.GetListTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
