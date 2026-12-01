// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.shorts.v1

import tokuly.sdk.ConnectTransport
import tokuly.shorts.v1.Shorts

/** Typed client for `tokuly.shorts.v1.ShortDiscoveryService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ShortDiscoveryServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.shorts.v1.ShortDiscoveryService"
  }

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/ListChannelShorts`. */
  public suspend fun listChannelShorts(
    request: Shorts.ListChannelShortsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListChannelShortsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/ListChannelShorts",
    request = request,
    responseDefault = Shorts.ListChannelShortsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/ListUserShorts`. */
  public suspend fun listUserShorts(
    request: Shorts.ListUserShortsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListUserShortsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/ListUserShorts",
    request = request,
    responseDefault = Shorts.ListUserShortsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/GetHashtag`. */
  public suspend fun getHashtag(
    request: Shorts.GetHashtagRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.GetHashtagResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/GetHashtag",
    request = request,
    responseDefault = Shorts.GetHashtagResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/ListHashtagShorts`. */
  public suspend fun listHashtagShorts(
    request: Shorts.ListHashtagShortsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListHashtagShortsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/ListHashtagShorts",
    request = request,
    responseDefault = Shorts.ListHashtagShortsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/ListTrendingHashtags`. */
  public suspend fun listTrendingHashtags(
    request: Shorts.ListTrendingHashtagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListTrendingHashtagsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/ListTrendingHashtags",
    request = request,
    responseDefault = Shorts.ListTrendingHashtagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/SuggestHashtags`. */
  public suspend fun suggestHashtags(
    request: Shorts.SuggestHashtagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.SuggestHashtagsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/SuggestHashtags",
    request = request,
    responseDefault = Shorts.SuggestHashtagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/GetSound`. */
  public suspend fun getSound(
    request: Shorts.GetSoundRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.GetSoundResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/GetSound",
    request = request,
    responseDefault = Shorts.GetSoundResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/ListSoundShorts`. */
  public suspend fun listSoundShorts(
    request: Shorts.ListSoundShortsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.ListSoundShortsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/ListSoundShorts",
    request = request,
    responseDefault = Shorts.ListSoundShortsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.shorts.v1.ShortDiscoveryService/SuggestSounds`. */
  public suspend fun suggestSounds(
    request: Shorts.SuggestSoundsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Shorts.SuggestSoundsResponse = transport.unary(
    path = "/tokuly.shorts.v1.ShortDiscoveryService/SuggestSounds",
    request = request,
    responseDefault = Shorts.SuggestSoundsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
