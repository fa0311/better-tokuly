// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notes.v1

import tokuly.notes.v1.Notes
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notes.v1.AntennaService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AntennaServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notes.v1.AntennaService"
  }

  /** Connect unary RPC `tokuly.notes.v1.AntennaService/CreateAntenna`. */
  public suspend fun createAntenna(
    request: Notes.CreateAntennaRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.CreateAntennaResponse = transport.unary(
    path = "/tokuly.notes.v1.AntennaService/CreateAntenna",
    request = request,
    responseDefault = Notes.CreateAntennaResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.AntennaService/UpdateAntenna`. */
  public suspend fun updateAntenna(
    request: Notes.UpdateAntennaRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.UpdateAntennaResponse = transport.unary(
    path = "/tokuly.notes.v1.AntennaService/UpdateAntenna",
    request = request,
    responseDefault = Notes.UpdateAntennaResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.AntennaService/DeleteAntenna`. */
  public suspend fun deleteAntenna(
    request: Notes.DeleteAntennaRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.DeleteAntennaResponse = transport.unary(
    path = "/tokuly.notes.v1.AntennaService/DeleteAntenna",
    request = request,
    responseDefault = Notes.DeleteAntennaResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.AntennaService/GetAntenna`. */
  public suspend fun getAntenna(
    request: Notes.GetAntennaRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetAntennaResponse = transport.unary(
    path = "/tokuly.notes.v1.AntennaService/GetAntenna",
    request = request,
    responseDefault = Notes.GetAntennaResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.AntennaService/ListAntennas`. */
  public suspend fun listAntennas(
    request: Notes.ListAntennasRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.ListAntennasResponse = transport.unary(
    path = "/tokuly.notes.v1.AntennaService/ListAntennas",
    request = request,
    responseDefault = Notes.ListAntennasResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notes.v1.AntennaService/GetAntennaTimeline`. */
  public suspend fun getAntennaTimeline(
    request: Notes.GetAntennaTimelineRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notes.GetAntennaTimelineResponse = transport.unary(
    path = "/tokuly.notes.v1.AntennaService/GetAntennaTimeline",
    request = request,
    responseDefault = Notes.GetAntennaTimelineResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
