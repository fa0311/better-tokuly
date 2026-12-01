// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.wallet.v1

import tokuly.sdk.ConnectTransport
import tokuly.wallet.v1.Wallet

/** Typed client for `tokuly.wallet.v1.EarningsService`.
 *
 * All 4 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class EarningsServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.wallet.v1.EarningsService"
  }

  /** Connect unary RPC `tokuly.wallet.v1.EarningsService/GetEarningsSummary`. */
  public suspend fun getEarningsSummary(
    request: Wallet.GetEarningsSummaryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.GetEarningsSummaryResponse = transport.unary(
    path = "/tokuly.wallet.v1.EarningsService/GetEarningsSummary",
    request = request,
    responseDefault = Wallet.GetEarningsSummaryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.EarningsService/RequestPayout`. */
  public suspend fun requestPayout(
    request: Wallet.RequestPayoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.RequestPayoutResponse = transport.unary(
    path = "/tokuly.wallet.v1.EarningsService/RequestPayout",
    request = request,
    responseDefault = Wallet.RequestPayoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.EarningsService/CancelPayoutRequest`. */
  public suspend fun cancelPayoutRequest(
    request: Wallet.CancelPayoutRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.CancelPayoutRequestResponse = transport.unary(
    path = "/tokuly.wallet.v1.EarningsService/CancelPayoutRequest",
    request = request,
    responseDefault = Wallet.CancelPayoutRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.EarningsService/ListPayoutRequests`. */
  public suspend fun listPayoutRequests(
    request: Wallet.ListPayoutRequestsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ListPayoutRequestsResponse = transport.unary(
    path = "/tokuly.wallet.v1.EarningsService/ListPayoutRequests",
    request = request,
    responseDefault = Wallet.ListPayoutRequestsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
