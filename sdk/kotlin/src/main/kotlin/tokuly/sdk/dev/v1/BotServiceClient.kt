// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.dev.v1

import tokuly.dev.v1.Dev
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.dev.v1.BotService`.
 *
 * All 13 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class BotServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.dev.v1.BotService"
  }

  /** Connect unary RPC `tokuly.dev.v1.BotService/CreateBot`. */
  public suspend fun createBot(
    request: Dev.CreateBotRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.CreateBotResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/CreateBot",
    request = request,
    responseDefault = Dev.CreateBotResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/GetBot`. */
  public suspend fun getBot(
    request: Dev.GetBotRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.GetBotResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/GetBot",
    request = request,
    responseDefault = Dev.GetBotResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/ListBots`. */
  public suspend fun listBots(
    request: Dev.ListBotsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListBotsResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/ListBots",
    request = request,
    responseDefault = Dev.ListBotsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/UpdateBot`. */
  public suspend fun updateBot(
    request: Dev.UpdateBotRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.UpdateBotResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/UpdateBot",
    request = request,
    responseDefault = Dev.UpdateBotResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/SetBotDisabled`. */
  public suspend fun setBotDisabled(
    request: Dev.SetBotDisabledRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.SetBotDisabledResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/SetBotDisabled",
    request = request,
    responseDefault = Dev.SetBotDisabledResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/DeleteBot`. */
  public suspend fun deleteBot(
    request: Dev.DeleteBotRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.DeleteBotResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/DeleteBot",
    request = request,
    responseDefault = Dev.DeleteBotResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/CreateBotToken`. */
  public suspend fun createBotToken(
    request: Dev.CreateBotTokenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.CreateBotTokenResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/CreateBotToken",
    request = request,
    responseDefault = Dev.CreateBotTokenResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/ListBotTokens`. */
  public suspend fun listBotTokens(
    request: Dev.ListBotTokensRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListBotTokensResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/ListBotTokens",
    request = request,
    responseDefault = Dev.ListBotTokensResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/RevokeBotToken`. */
  public suspend fun revokeBotToken(
    request: Dev.RevokeBotTokenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.RevokeBotTokenResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/RevokeBotToken",
    request = request,
    responseDefault = Dev.RevokeBotTokenResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/OfferBotTransfer`. */
  public suspend fun offerBotTransfer(
    request: Dev.OfferBotTransferRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.OfferBotTransferResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/OfferBotTransfer",
    request = request,
    responseDefault = Dev.OfferBotTransferResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/ListBotTransfers`. */
  public suspend fun listBotTransfers(
    request: Dev.ListBotTransfersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.ListBotTransfersResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/ListBotTransfers",
    request = request,
    responseDefault = Dev.ListBotTransfersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/AcceptBotTransfer`. */
  public suspend fun acceptBotTransfer(
    request: Dev.AcceptBotTransferRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.AcceptBotTransferResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/AcceptBotTransfer",
    request = request,
    responseDefault = Dev.AcceptBotTransferResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.dev.v1.BotService/CancelBotTransfer`. */
  public suspend fun cancelBotTransfer(
    request: Dev.CancelBotTransferRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Dev.CancelBotTransferResponse = transport.unary(
    path = "/tokuly.dev.v1.BotService/CancelBotTransfer",
    request = request,
    responseDefault = Dev.CancelBotTransferResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
