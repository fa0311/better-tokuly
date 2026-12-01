// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.wallet.v1

import tokuly.sdk.ConnectTransport
import tokuly.wallet.v1.Wallet

/** Typed client for `tokuly.wallet.v1.WalletAdminService`.
 *
 * All 11 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class WalletAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.wallet.v1.WalletAdminService"
  }

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/ListPayoutQueue`. */
  public suspend fun listPayoutQueue(
    request: Wallet.ListPayoutQueueRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ListPayoutQueueResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/ListPayoutQueue",
    request = request,
    responseDefault = Wallet.ListPayoutQueueResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/GetPayoutRequest`. */
  public suspend fun getPayoutRequest(
    request: Wallet.GetPayoutRequestRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.GetPayoutRequestResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/GetPayoutRequest",
    request = request,
    responseDefault = Wallet.GetPayoutRequestResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/ApprovePayout`. */
  public suspend fun approvePayout(
    request: Wallet.ApprovePayoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ApprovePayoutResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/ApprovePayout",
    request = request,
    responseDefault = Wallet.ApprovePayoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/RejectPayout`. */
  public suspend fun rejectPayout(
    request: Wallet.RejectPayoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.RejectPayoutResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/RejectPayout",
    request = request,
    responseDefault = Wallet.RejectPayoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/MarkPayoutPaid`. */
  public suspend fun markPayoutPaid(
    request: Wallet.MarkPayoutPaidRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.MarkPayoutPaidResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/MarkPayoutPaid",
    request = request,
    responseDefault = Wallet.MarkPayoutPaidResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/GetUserWallet`. */
  public suspend fun getUserWallet(
    request: Wallet.GetUserWalletRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.GetUserWalletResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/GetUserWallet",
    request = request,
    responseDefault = Wallet.GetUserWalletResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/ListUserLedgerEntries`. */
  public suspend fun listUserLedgerEntries(
    request: Wallet.ListUserLedgerEntriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ListUserLedgerEntriesResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/ListUserLedgerEntries",
    request = request,
    responseDefault = Wallet.ListUserLedgerEntriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/AdjustBalance`. */
  public suspend fun adjustBalance(
    request: Wallet.AdjustBalanceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.AdjustBalanceResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/AdjustBalance",
    request = request,
    responseDefault = Wallet.AdjustBalanceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/ListAdjustments`. */
  public suspend fun listAdjustments(
    request: Wallet.ListAdjustmentsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ListAdjustmentsResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/ListAdjustments",
    request = request,
    responseDefault = Wallet.ListAdjustmentsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/ListAllCoinPackages`. */
  public suspend fun listAllCoinPackages(
    request: Wallet.ListAllCoinPackagesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ListAllCoinPackagesResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/ListAllCoinPackages",
    request = request,
    responseDefault = Wallet.ListAllCoinPackagesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletAdminService/SaveCoinPackage`. */
  public suspend fun saveCoinPackage(
    request: Wallet.SaveCoinPackageRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.SaveCoinPackageResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletAdminService/SaveCoinPackage",
    request = request,
    responseDefault = Wallet.SaveCoinPackageResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
