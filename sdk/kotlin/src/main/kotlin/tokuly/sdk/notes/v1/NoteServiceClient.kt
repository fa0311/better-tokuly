// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notes.v1

import tokuly.notes.v1.Notes
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notes.v1.NoteService`.
 *
 * All 32 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class NoteServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notes.v1.NoteService"
  }

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetNoteRules`. */
  public suspend fun getNoteRules(
    request: Notes.GetNoteRulesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetNoteRulesResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetNoteRules",
    request = request,
    responseDefault = Notes.GetNoteRulesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/AgreeToNoteRules`. */
  public suspend fun agreeToNoteRules(
    request: Notes.AgreeToNoteRulesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.AgreeToNoteRulesResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/AgreeToNoteRules",
    request = request,
    responseDefault = Notes.AgreeToNoteRulesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/CreateNote`. */
  public suspend fun createNote(
    request: Notes.CreateNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.CreateNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/CreateNote",
    request = request,
    responseDefault = Notes.CreateNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/DeleteNote`. */
  public suspend fun deleteNote(
    request: Notes.DeleteNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.DeleteNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/DeleteNote",
    request = request,
    responseDefault = Notes.DeleteNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/SetNoteVisibility`. */
  public suspend fun setNoteVisibility(
    request: Notes.SetNoteVisibilityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.SetNoteVisibilityResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/SetNoteVisibility",
    request = request,
    responseDefault = Notes.SetNoteVisibilityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/PinNote`. */
  public suspend fun pinNote(
    request: Notes.PinNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.PinNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/PinNote",
    request = request,
    responseDefault = Notes.PinNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/UnpinNote`. */
  public suspend fun unpinNote(
    request: Notes.UnpinNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UnpinNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/UnpinNote",
    request = request,
    responseDefault = Notes.UnpinNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/EditNote`. */
  public suspend fun editNote(
    request: Notes.EditNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.EditNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/EditNote",
    request = request,
    responseDefault = Notes.EditNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/ListNoteEdits`. */
  public suspend fun listNoteEdits(
    request: Notes.ListNoteEditsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListNoteEditsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/ListNoteEdits",
    request = request,
    responseDefault = Notes.ListNoteEditsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/RedraftNote`. */
  public suspend fun redraftNote(
    request: Notes.RedraftNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.RedraftNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/RedraftNote",
    request = request,
    responseDefault = Notes.RedraftNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/VotePoll`. */
  public suspend fun votePoll(
    request: Notes.VotePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.VotePollResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/VotePoll",
    request = request,
    responseDefault = Notes.VotePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetNoteAnalytics`. */
  public suspend fun getNoteAnalytics(
    request: Notes.GetNoteAnalyticsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetNoteAnalyticsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetNoteAnalytics",
    request = request,
    responseDefault = Notes.GetNoteAnalyticsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetNote`. */
  public suspend fun getNote(
    request: Notes.GetNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetNote",
    request = request,
    responseDefault = Notes.GetNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/BatchGetNotes`. */
  public suspend fun batchGetNotes(
    request: Notes.BatchGetNotesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.BatchGetNotesResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/BatchGetNotes",
    request = request,
    responseDefault = Notes.BatchGetNotesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetNoteThread`. */
  public suspend fun getNoteThread(
    request: Notes.GetNoteThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetNoteThreadResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetNoteThread",
    request = request,
    responseDefault = Notes.GetNoteThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/ListNoteQuotes`. */
  public suspend fun listNoteQuotes(
    request: Notes.ListNoteQuotesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListNoteQuotesResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/ListNoteQuotes",
    request = request,
    responseDefault = Notes.ListNoteQuotesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/RecordNoteViews`. */
  public suspend fun recordNoteViews(
    request: Notes.RecordNoteViewsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.RecordNoteViewsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/RecordNoteViews",
    request = request,
    responseDefault = Notes.RecordNoteViewsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/LikeNote`. */
  public suspend fun likeNote(
    request: Notes.LikeNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.LikeNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/LikeNote",
    request = request,
    responseDefault = Notes.LikeNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/UnlikeNote`. */
  public suspend fun unlikeNote(
    request: Notes.UnlikeNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UnlikeNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/UnlikeNote",
    request = request,
    responseDefault = Notes.UnlikeNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/RenoteNote`. */
  public suspend fun renoteNote(
    request: Notes.RenoteNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.RenoteNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/RenoteNote",
    request = request,
    responseDefault = Notes.RenoteNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/UndoRenote`. */
  public suspend fun undoRenote(
    request: Notes.UndoRenoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UndoRenoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/UndoRenote",
    request = request,
    responseDefault = Notes.UndoRenoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/ListNoteLikers`. */
  public suspend fun listNoteLikers(
    request: Notes.ListNoteLikersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListNoteLikersResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/ListNoteLikers",
    request = request,
    responseDefault = Notes.ListNoteLikersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/ListNoteRenoters`. */
  public suspend fun listNoteRenoters(
    request: Notes.ListNoteRenotersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListNoteRenotersResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/ListNoteRenoters",
    request = request,
    responseDefault = Notes.ListNoteRenotersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetHomeTimeline`. */
  public suspend fun getHomeTimeline(
    request: Notes.GetHomeTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetHomeTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetHomeTimeline",
    request = request,
    responseDefault = Notes.GetHomeTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetFollowingTimeline`. */
  public suspend fun getFollowingTimeline(
    request: Notes.GetFollowingTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetFollowingTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetFollowingTimeline",
    request = request,
    responseDefault = Notes.GetFollowingTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetGlobalTimeline`. */
  public suspend fun getGlobalTimeline(
    request: Notes.GetGlobalTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetGlobalTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetGlobalTimeline",
    request = request,
    responseDefault = Notes.GetGlobalTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetUserTimeline`. */
  public suspend fun getUserTimeline(
    request: Notes.GetUserTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetUserTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetUserTimeline",
    request = request,
    responseDefault = Notes.GetUserTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetHashtagTimeline`. */
  public suspend fun getHashtagTimeline(
    request: Notes.GetHashtagTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetHashtagTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetHashtagTimeline",
    request = request,
    responseDefault = Notes.GetHashtagTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/GetMentionsTimeline`. */
  public suspend fun getMentionsTimeline(
    request: Notes.GetMentionsTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetMentionsTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/GetMentionsTimeline",
    request = request,
    responseDefault = Notes.GetMentionsTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/ListTrendingHashtags`. */
  public suspend fun listTrendingHashtags(
    request: Notes.ListTrendingHashtagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListTrendingHashtagsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/ListTrendingHashtags",
    request = request,
    responseDefault = Notes.ListTrendingHashtagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/ListTrendingNotes`. */
  public suspend fun listTrendingNotes(
    request: Notes.ListTrendingNotesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListTrendingNotesResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/ListTrendingNotes",
    request = request,
    responseDefault = Notes.ListTrendingNotesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteService/SearchHashtags`. */
  public suspend fun searchHashtags(
    request: Notes.SearchHashtagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.SearchHashtagsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteService/SearchHashtags",
    request = request,
    responseDefault = Notes.SearchHashtagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
