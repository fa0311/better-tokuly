// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.wallet.v1

import tokuly.sdk.ConnectTransport
import tokuly.wallet.v1.Wallet

/** Typed client for `tokuly.wallet.v1.WalletService`.
 *
 * All 12 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class WalletServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.wallet.v1.WalletService"
  }

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/GetBalance`. */
  public suspend fun getBalance(
    request: Wallet.GetBalanceRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.GetBalanceResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/GetBalance",
    request = request,
    responseDefault = Wallet.GetBalanceResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/ListLedgerEntries`. */
  public suspend fun listLedgerEntries(
    request: Wallet.ListLedgerEntriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ListLedgerEntriesResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/ListLedgerEntries",
    request = request,
    responseDefault = Wallet.ListLedgerEntriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/ListCoinPackages`. */
  public suspend fun listCoinPackages(
    request: Wallet.ListCoinPackagesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ListCoinPackagesResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/ListCoinPackages",
    request = request,
    responseDefault = Wallet.ListCoinPackagesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/StartPurchase`. */
  public suspend fun startPurchase(
    request: Wallet.StartPurchaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.StartPurchaseResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/StartPurchase",
    request = request,
    responseDefault = Wallet.StartPurchaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/ConfirmPurchase`. */
  public suspend fun confirmPurchase(
    request: Wallet.ConfirmPurchaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ConfirmPurchaseResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/ConfirmPurchase",
    request = request,
    responseDefault = Wallet.ConfirmPurchaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/CancelPurchase`. */
  public suspend fun cancelPurchase(
    request: Wallet.CancelPurchaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.CancelPurchaseResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/CancelPurchase",
    request = request,
    responseDefault = Wallet.CancelPurchaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/GetPurchase`. */
  public suspend fun getPurchase(
    request: Wallet.GetPurchaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.GetPurchaseResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/GetPurchase",
    request = request,
    responseDefault = Wallet.GetPurchaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/ListPurchases`. */
  public suspend fun listPurchases(
    request: Wallet.ListPurchasesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ListPurchasesResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/ListPurchases",
    request = request,
    responseDefault = Wallet.ListPurchasesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/GetDailyBonus`. */
  public suspend fun getDailyBonus(
    request: Wallet.GetDailyBonusRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.GetDailyBonusResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/GetDailyBonus",
    request = request,
    responseDefault = Wallet.GetDailyBonusResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/ClaimDailyBonus`. */
  public suspend fun claimDailyBonus(
    request: Wallet.ClaimDailyBonusRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.ClaimDailyBonusResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/ClaimDailyBonus",
    request = request,
    responseDefault = Wallet.ClaimDailyBonusResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/GetSpendingLimit`. */
  public suspend fun getSpendingLimit(
    request: Wallet.GetSpendingLimitRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.GetSpendingLimitResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/GetSpendingLimit",
    request = request,
    responseDefault = Wallet.GetSpendingLimitResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.wallet.v1.WalletService/SetSpendingLimit`. */
  public suspend fun setSpendingLimit(
    request: Wallet.SetSpendingLimitRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Wallet.SetSpendingLimitResponse = transport.unary(
    path = "/tokuly.wallet.v1.WalletService/SetSpendingLimit",
    request = request,
    responseDefault = Wallet.SetSpendingLimitResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
