// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notes.v1

import tokuly.notes.v1.Notes
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notes.v1.ClipService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ClipServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notes.v1.ClipService"
  }

  /** Connect unary RPC `tokuly.notes.v1.ClipService/CreateClip`. */
  public suspend fun createClip(
    request: Notes.CreateClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.CreateClipResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/CreateClip",
    request = request,
    responseDefault = Notes.CreateClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.ClipService/UpdateClip`. */
  public suspend fun updateClip(
    request: Notes.UpdateClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UpdateClipResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/UpdateClip",
    request = request,
    responseDefault = Notes.UpdateClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.ClipService/DeleteClip`. */
  public suspend fun deleteClip(
    request: Notes.DeleteClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.DeleteClipResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/DeleteClip",
    request = request,
    responseDefault = Notes.DeleteClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.ClipService/GetClip`. */
  public suspend fun getClip(
    request: Notes.GetClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetClipResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/GetClip",
    request = request,
    responseDefault = Notes.GetClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.ClipService/ListClips`. */
  public suspend fun listClips(
    request: Notes.ListClipsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListClipsResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/ListClips",
    request = request,
    responseDefault = Notes.ListClipsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.ClipService/AddNoteToClip`. */
  public suspend fun addNoteToClip(
    request: Notes.AddNoteToClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.AddNoteToClipResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/AddNoteToClip",
    request = request,
    responseDefault = Notes.AddNoteToClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.ClipService/RemoveNoteFromClip`. */
  public suspend fun removeNoteFromClip(
    request: Notes.RemoveNoteFromClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.RemoveNoteFromClipResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/RemoveNoteFromClip",
    request = request,
    responseDefault = Notes.RemoveNoteFromClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.ClipService/GetClipNotes`. */
  public suspend fun getClipNotes(
    request: Notes.GetClipNotesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetClipNotesResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/GetClipNotes",
    request = request,
    responseDefault = Notes.GetClipNotesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.ClipService/ListNoteClips`. */
  public suspend fun listNoteClips(
    request: Notes.ListNoteClipsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListNoteClipsResponse = transport.unary(
    path = "/tokuly.notes.v1.ClipService/ListNoteClips",
    request = request,
    responseDefault = Notes.ListNoteClipsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
