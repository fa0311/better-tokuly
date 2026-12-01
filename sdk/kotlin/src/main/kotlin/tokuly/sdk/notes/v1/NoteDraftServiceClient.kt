// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notes.v1

import tokuly.notes.v1.Notes
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notes.v1.NoteDraftService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class NoteDraftServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notes.v1.NoteDraftService"
  }

  /** Connect unary RPC `tokuly.notes.v1.NoteDraftService/SaveDraft`. */
  public suspend fun saveDraft(
    request: Notes.SaveDraftRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.SaveDraftResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteDraftService/SaveDraft",
    request = request,
    responseDefault = Notes.SaveDraftResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteDraftService/GetDraft`. */
  public suspend fun getDraft(
    request: Notes.GetDraftRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetDraftResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteDraftService/GetDraft",
    request = request,
    responseDefault = Notes.GetDraftResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteDraftService/ListDrafts`. */
  public suspend fun listDrafts(
    request: Notes.ListDraftsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListDraftsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteDraftService/ListDrafts",
    request = request,
    responseDefault = Notes.ListDraftsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteDraftService/DeleteDraft`. */
  public suspend fun deleteDraft(
    request: Notes.DeleteDraftRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.DeleteDraftResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteDraftService/DeleteDraft",
    request = request,
    responseDefault = Notes.DeleteDraftResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteDraftService/PublishDraft`. */
  public suspend fun publishDraft(
    request: Notes.PublishDraftRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.PublishDraftResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteDraftService/PublishDraft",
    request = request,
    responseDefault = Notes.PublishDraftResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
