// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notes.v1

import tokuly.notes.v1.Notes
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notes.v1.NoteMuteService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class NoteMuteServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notes.v1.NoteMuteService"
  }

  /** Connect unary RPC `tokuly.notes.v1.NoteMuteService/GetMuteSettings`. */
  public suspend fun getMuteSettings(
    request: Notes.GetMuteSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetMuteSettingsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteMuteService/GetMuteSettings",
    request = request,
    responseDefault = Notes.GetMuteSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteMuteService/UpdateMutedWords`. */
  public suspend fun updateMutedWords(
    request: Notes.UpdateMutedWordsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UpdateMutedWordsResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteMuteService/UpdateMutedWords",
    request = request,
    responseDefault = Notes.UpdateMutedWordsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteMuteService/MuteThread`. */
  public suspend fun muteThread(
    request: Notes.MuteThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.MuteThreadResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteMuteService/MuteThread",
    request = request,
    responseDefault = Notes.MuteThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteMuteService/UnmuteThread`. */
  public suspend fun unmuteThread(
    request: Notes.UnmuteThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UnmuteThreadResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteMuteService/UnmuteThread",
    request = request,
    responseDefault = Notes.UnmuteThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteMuteService/HideRenotesFrom`. */
  public suspend fun hideRenotesFrom(
    request: Notes.HideRenotesFromRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.HideRenotesFromResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteMuteService/HideRenotesFrom",
    request = request,
    responseDefault = Notes.HideRenotesFromResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.NoteMuteService/ShowRenotesFrom`. */
  public suspend fun showRenotesFrom(
    request: Notes.ShowRenotesFromRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ShowRenotesFromResponse = transport.unary(
    path = "/tokuly.notes.v1.NoteMuteService/ShowRenotesFrom",
    request = request,
    responseDefault = Notes.ShowRenotesFromResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
