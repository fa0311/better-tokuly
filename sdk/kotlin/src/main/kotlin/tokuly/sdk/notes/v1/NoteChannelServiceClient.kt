// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notes.v1

import tokuly.notes.v1.Notes
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notes.v1.NoteChannelService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class NoteChannelServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notes.v1.NoteChannelService"
  }

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/CreateChannel`. */
  public suspend fun createChannel(
    request: Notes.CreateChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.CreateChannelResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/CreateChannel",
    request = request,
    responseDefault = Notes.CreateChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/UpdateChannel`. */
  public suspend fun updateChannel(
    request: Notes.UpdateChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UpdateChannelResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/UpdateChannel",
    request = request,
    responseDefault = Notes.UpdateChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/ArchiveChannel`. */
  public suspend fun archiveChannel(
    request: Notes.ArchiveChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ArchiveChannelResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/ArchiveChannel",
    request = request,
    responseDefault = Notes.ArchiveChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/GetChannel`. */
  public suspend fun getChannel(
    request: Notes.GetChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetChannelResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/GetChannel",
    request = request,
    responseDefault = Notes.GetChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/ListChannels`. */
  public suspend fun listChannels(
    request: Notes.ListChannelsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListChannelsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/ListChannels",
    request = request,
    responseDefault = Notes.ListChannelsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/FollowChannel`. */
  public suspend fun followChannel(
    request: Notes.FollowChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.FollowChannelResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/FollowChannel",
    request = request,
    responseDefault = Notes.FollowChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/UnfollowChannel`. */
  public suspend fun unfollowChannel(
    request: Notes.UnfollowChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UnfollowChannelResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/UnfollowChannel",
    request = request,
    responseDefault = Notes.UnfollowChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/AddChannelModerator`. */
  public suspend fun addChannelModerator(
    request: Notes.AddChannelModeratorRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.AddChannelModeratorResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/AddChannelModerator",
    request = request,
    responseDefault = Notes.AddChannelModeratorResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/RemoveChannelModerator`. */
  public suspend fun removeChannelModerator(
    request: Notes.RemoveChannelModeratorRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.RemoveChannelModeratorResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/RemoveChannelModerator",
    request = request,
    responseDefault = Notes.RemoveChannelModeratorResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/ListChannelModerators`. */
  public suspend fun listChannelModerators(
    request: Notes.ListChannelModeratorsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListChannelModeratorsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/ListChannelModerators",
    request = request,
    responseDefault = Notes.ListChannelModeratorsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/PinChannelNote`. */
  public suspend fun pinChannelNote(
    request: Notes.PinChannelNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.PinChannelNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/PinChannelNote",
    request = request,
    responseDefault = Notes.PinChannelNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/UnpinChannelNote`. */
  public suspend fun unpinChannelNote(
    request: Notes.UnpinChannelNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UnpinChannelNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/UnpinChannelNote",
    request = request,
    responseDefault = Notes.UnpinChannelNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/RemoveChannelNote`. */
  public suspend fun removeChannelNote(
    request: Notes.RemoveChannelNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.RemoveChannelNoteResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/RemoveChannelNote",
    request = request,
    responseDefault = Notes.RemoveChannelNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteChannelService/GetChannelTimeline`. */
  public suspend fun getChannelTimeline(
    request: Notes.GetChannelTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetChannelTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteChannelService/GetChannelTimeline",
    request = request,
    responseDefault = Notes.GetChannelTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
