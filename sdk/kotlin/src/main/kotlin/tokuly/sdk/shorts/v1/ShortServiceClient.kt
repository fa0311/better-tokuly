// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.shorts.v1

import tokuly.sdk.ConnectTransport
import tokuly.shorts.v1.Shorts

/** Typed client for `tokuly.shorts.v1.ShortService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ShortServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.shorts.v1.ShortService"
  }

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/CreateShort`. */
  public suspend fun createShort(
    request: Shorts.CreateShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.CreateShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/CreateShort",
    request = request,
    responseDefault = Shorts.CreateShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/UpdateShort`. */
  public suspend fun updateShort(
    request: Shorts.UpdateShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.UpdateShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/UpdateShort",
    request = request,
    responseDefault = Shorts.UpdateShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/DeleteShort`. */
  public suspend fun deleteShort(
    request: Shorts.DeleteShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.DeleteShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/DeleteShort",
    request = request,
    responseDefault = Shorts.DeleteShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/GetShort`. */
  public suspend fun getShort(
    request: Shorts.GetShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.GetShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/GetShort",
    request = request,
    responseDefault = Shorts.GetShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/BatchGetShorts`. */
  public suspend fun batchGetShorts(
    request: Shorts.BatchGetShortsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.BatchGetShortsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/BatchGetShorts",
    request = request,
    responseDefault = Shorts.BatchGetShortsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/ListMyShorts`. */
  public suspend fun listMyShorts(
    request: Shorts.ListMyShortsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListMyShortsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/ListMyShorts",
    request = request,
    responseDefault = Shorts.ListMyShortsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/PinShort`. */
  public suspend fun pinShort(
    request: Shorts.PinShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.PinShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/PinShort",
    request = request,
    responseDefault = Shorts.PinShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/UnpinShort`. */
  public suspend fun unpinShort(
    request: Shorts.UnpinShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.UnpinShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/UnpinShort",
    request = request,
    responseDefault = Shorts.UnpinShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/SaveShort`. */
  public suspend fun saveShort(
    request: Shorts.SaveShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.SaveShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/SaveShort",
    request = request,
    responseDefault = Shorts.SaveShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/UnsaveShort`. */
  public suspend fun unsaveShort(
    request: Shorts.UnsaveShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.UnsaveShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/UnsaveShort",
    request = request,
    responseDefault = Shorts.UnsaveShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/ListSavedShorts`. */
  public suspend fun listSavedShorts(
    request: Shorts.ListSavedShortsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListSavedShortsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/ListSavedShorts",
    request = request,
    responseDefault = Shorts.ListSavedShortsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/ListLikedShorts`. */
  public suspend fun listLikedShorts(
    request: Shorts.ListLikedShortsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListLikedShortsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/ListLikedShorts",
    request = request,
    responseDefault = Shorts.ListLikedShortsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/ShareShort`. */
  public suspend fun shareShort(
    request: Shorts.ShareShortRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ShareShortResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/ShareShort",
    request = request,
    responseDefault = Shorts.ShareShortResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortService/ListRemixes`. */
  public suspend fun listRemixes(
    request: Shorts.ListRemixesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListRemixesResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortService/ListRemixes",
    request = request,
    responseDefault = Shorts.ListRemixesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
