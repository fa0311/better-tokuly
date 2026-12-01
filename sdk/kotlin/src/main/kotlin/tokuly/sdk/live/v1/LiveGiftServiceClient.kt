// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.live.v1

import tokuly.live.v1.Live
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.live.v1.LiveGiftService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class LiveGiftServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.live.v1.LiveGiftService"
  }

  /** Connect unary RPC `tokuly.live.v1.LiveGiftService/GetGiftTiers`. */
  public suspend fun getGiftTiers(
    request: Live.GetGiftTiersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.GetGiftTiersResponse = transport.unary(
    path = "/tokuly.live.v1.LiveGiftService/GetGiftTiers",
    request = request,
    responseDefault = Live.GetGiftTiersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveGiftService/SendGift`. */
  public suspend fun sendGift(
    request: Live.SendGiftRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.SendGiftResponse = transport.unary(
    path = "/tokuly.live.v1.LiveGiftService/SendGift",
    request = request,
    responseDefault = Live.SendGiftResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveGiftService/ListSentGifts`. */
  public suspend fun listSentGifts(
    request: Live.ListSentGiftsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListSentGiftsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveGiftService/ListSentGifts",
    request = request,
    responseDefault = Live.ListSentGiftsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveGiftService/ListReceivedGifts`. */
  public suspend fun listReceivedGifts(
    request: Live.ListReceivedGiftsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListReceivedGiftsResponse = transport.unary(
    path = "/tokuly.live.v1.LiveGiftService/ListReceivedGifts",
    request = request,
    responseDefault = Live.ListReceivedGiftsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.live.v1.LiveGiftService/ListTopSupporters`. */
  public suspend fun listTopSupporters(
    request: Live.ListTopSupportersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Live.ListTopSupportersResponse = transport.unary(
    path = "/tokuly.live.v1.LiveGiftService/ListTopSupporters",
    request = request,
    responseDefault = Live.ListTopSupportersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
