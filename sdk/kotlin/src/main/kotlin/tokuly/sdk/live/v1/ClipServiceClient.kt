// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.live.v1

import tokuly.live.v1.Live
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.live.v1.ClipService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ClipServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.live.v1.ClipService"
  }

  /** Connect unary RPC `tokuly.live.v1.ClipService/CreateClip`. */
  public suspend fun createClip(
    request: Live.CreateClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.CreateClipResponse = transport.unary(
    path = "/tokuly.live.v1.ClipService/CreateClip",
    request = request,
    responseDefault = Live.CreateClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.ClipService/GetClip`. */
  public suspend fun getClip(
    request: Live.GetClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetClipResponse = transport.unary(
    path = "/tokuly.live.v1.ClipService/GetClip",
    request = request,
    responseDefault = Live.GetClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.ClipService/UpdateClip`. */
  public suspend fun updateClip(
    request: Live.UpdateClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.UpdateClipResponse = transport.unary(
    path = "/tokuly.live.v1.ClipService/UpdateClip",
    request = request,
    responseDefault = Live.UpdateClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.ClipService/DeleteClip`. */
  public suspend fun deleteClip(
    request: Live.DeleteClipRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.DeleteClipResponse = transport.unary(
    path = "/tokuly.live.v1.ClipService/DeleteClip",
    request = request,
    responseDefault = Live.DeleteClipResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.ClipService/ListClips`. */
  public suspend fun listClips(
    request: Live.ListClipsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListClipsResponse = transport.unary(
    path = "/tokuly.live.v1.ClipService/ListClips",
    request = request,
    responseDefault = Live.ListClipsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
