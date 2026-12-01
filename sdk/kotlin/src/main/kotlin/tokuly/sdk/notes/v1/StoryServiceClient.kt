// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notes.v1

import tokuly.notes.v1.Notes
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notes.v1.StoryService`.
 *
 * All 17 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StoryServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notes.v1.StoryService"
  }

  /** Connect unary RPC `tokuly.notes.v1.StoryService/CreateStory`. */
  public suspend fun createStory(
    request: Notes.CreateStoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.CreateStoryResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/CreateStory",
    request = request,
    responseDefault = Notes.CreateStoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/DeleteStory`. */
  public suspend fun deleteStory(
    request: Notes.DeleteStoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.DeleteStoryResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/DeleteStory",
    request = request,
    responseDefault = Notes.DeleteStoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/GetStory`. */
  public suspend fun getStory(
    request: Notes.GetStoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetStoryResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/GetStory",
    request = request,
    responseDefault = Notes.GetStoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/GetStoryTray`. */
  public suspend fun getStoryTray(
    request: Notes.GetStoryTrayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetStoryTrayResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/GetStoryTray",
    request = request,
    responseDefault = Notes.GetStoryTrayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/ListUserStories`. */
  public suspend fun listUserStories(
    request: Notes.ListUserStoriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListUserStoriesResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/ListUserStories",
    request = request,
    responseDefault = Notes.ListUserStoriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/MarkStoryViewed`. */
  public suspend fun markStoryViewed(
    request: Notes.MarkStoryViewedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.MarkStoryViewedResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/MarkStoryViewed",
    request = request,
    responseDefault = Notes.MarkStoryViewedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/ListStoryViewers`. */
  public suspend fun listStoryViewers(
    request: Notes.ListStoryViewersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListStoryViewersResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/ListStoryViewers",
    request = request,
    responseDefault = Notes.ListStoryViewersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/ReactToStory`. */
  public suspend fun reactToStory(
    request: Notes.ReactToStoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ReactToStoryResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/ReactToStory",
    request = request,
    responseDefault = Notes.ReactToStoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/RemoveStoryReaction`. */
  public suspend fun removeStoryReaction(
    request: Notes.RemoveStoryReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.RemoveStoryReactionResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/RemoveStoryReaction",
    request = request,
    responseDefault = Notes.RemoveStoryReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/GetStoryCalendar`. */
  public suspend fun getStoryCalendar(
    request: Notes.GetStoryCalendarRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetStoryCalendarResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/GetStoryCalendar",
    request = request,
    responseDefault = Notes.GetStoryCalendarResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/ListArchivedStories`. */
  public suspend fun listArchivedStories(
    request: Notes.ListArchivedStoriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListArchivedStoriesResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/ListArchivedStories",
    request = request,
    responseDefault = Notes.ListArchivedStoriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/CreateHighlight`. */
  public suspend fun createHighlight(
    request: Notes.CreateHighlightRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.CreateHighlightResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/CreateHighlight",
    request = request,
    responseDefault = Notes.CreateHighlightResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/UpdateHighlight`. */
  public suspend fun updateHighlight(
    request: Notes.UpdateHighlightRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UpdateHighlightResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/UpdateHighlight",
    request = request,
    responseDefault = Notes.UpdateHighlightResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/DeleteHighlight`. */
  public suspend fun deleteHighlight(
    request: Notes.DeleteHighlightRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.DeleteHighlightResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/DeleteHighlight",
    request = request,
    responseDefault = Notes.DeleteHighlightResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/ReorderHighlights`. */
  public suspend fun reorderHighlights(
    request: Notes.ReorderHighlightsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ReorderHighlightsResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/ReorderHighlights",
    request = request,
    responseDefault = Notes.ReorderHighlightsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/ListHighlights`. */
  public suspend fun listHighlights(
    request: Notes.ListHighlightsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListHighlightsResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/ListHighlights",
    request = request,
    responseDefault = Notes.ListHighlightsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.StoryService/GetHighlight`. */
  public suspend fun getHighlight(
    request: Notes.GetHighlightRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetHighlightResponse = transport.unary(
    path = "/tokuly.notes.v1.StoryService/GetHighlight",
    request = request,
    responseDefault = Notes.GetHighlightResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
