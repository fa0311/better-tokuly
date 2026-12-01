// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/wallet/v1/wallet.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_wallet.hpp"

namespace tokuly {
namespace wallet {
namespace v1 {
// tokuly.wallet.v1.EarningsService — 4 RPCs.
class EarningsServiceClient {
 public:
  explicit EarningsServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.wallet.v1.EarningsService"; }

  ::tokuly::wallet::v1::GetEarningsSummaryResponse getEarningsSummary(const ::tokuly::wallet::v1::GetEarningsSummaryRequest& request) {
    return client_.call<::tokuly::wallet::v1::GetEarningsSummaryRequest, ::tokuly::wallet::v1::GetEarningsSummaryResponse>("/tokuly.wallet.v1.EarningsService/GetEarningsSummary", request);
  }
  ::tokuly::wallet::v1::RequestPayoutResponse requestPayout(const ::tokuly::wallet::v1::RequestPayoutRequest& request) {
    return client_.call<::tokuly::wallet::v1::RequestPayoutRequest, ::tokuly::wallet::v1::RequestPayoutResponse>("/tokuly.wallet.v1.EarningsService/RequestPayout", request);
  }
  ::tokuly::wallet::v1::CancelPayoutRequestResponse cancelPayoutRequest(const ::tokuly::wallet::v1::CancelPayoutRequestRequest& request) {
    return client_.call<::tokuly::wallet::v1::CancelPayoutRequestRequest, ::tokuly::wallet::v1::CancelPayoutRequestResponse>("/tokuly.wallet.v1.EarningsService/CancelPayoutRequest", request);
  }
  ::tokuly::wallet::v1::ListPayoutRequestsResponse listPayoutRequests(const ::tokuly::wallet::v1::ListPayoutRequestsRequest& request) {
    return client_.call<::tokuly::wallet::v1::ListPayoutRequestsRequest, ::tokuly::wallet::v1::ListPayoutRequestsResponse>("/tokuly.wallet.v1.EarningsService/ListPayoutRequests", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace wallet
}  // namespace tokuly

namespace tokuly {
namespace wallet {
namespace v1 {
// tokuly.wallet.v1.WalletAdminService — 11 RPCs.
class WalletAdminServiceClient {
 public:
  explicit WalletAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.wallet.v1.WalletAdminService"; }

  ::tokuly::wallet::v1::ListPayoutQueueResponse listPayoutQueue(const ::tokuly::wallet::v1::ListPayoutQueueRequest& request) {
    return client_.call<::tokuly::wallet::v1::ListPayoutQueueRequest, ::tokuly::wallet::v1::ListPayoutQueueResponse>("/tokuly.wallet.v1.WalletAdminService/ListPayoutQueue", request);
  }
  ::tokuly::wallet::v1::GetPayoutRequestResponse getPayoutRequest(const ::tokuly::wallet::v1::GetPayoutRequestRequest& request) {
    return client_.call<::tokuly::wallet::v1::GetPayoutRequestRequest, ::tokuly::wallet::v1::GetPayoutRequestResponse>("/tokuly.wallet.v1.WalletAdminService/GetPayoutRequest", request);
  }
  ::tokuly::wallet::v1::ApprovePayoutResponse approvePayout(const ::tokuly::wallet::v1::ApprovePayoutRequest& request) {
    return client_.call<::tokuly::wallet::v1::ApprovePayoutRequest, ::tokuly::wallet::v1::ApprovePayoutResponse>("/tokuly.wallet.v1.WalletAdminService/ApprovePayout", request);
  }
  ::tokuly::wallet::v1::RejectPayoutResponse rejectPayout(const ::tokuly::wallet::v1::RejectPayoutRequest& request) {
    return client_.call<::tokuly::wallet::v1::RejectPayoutRequest, ::tokuly::wallet::v1::RejectPayoutResponse>("/tokuly.wallet.v1.WalletAdminService/RejectPayout", request);
  }
  ::tokuly::wallet::v1::MarkPayoutPaidResponse markPayoutPaid(const ::tokuly::wallet::v1::MarkPayoutPaidRequest& request) {
    return client_.call<::tokuly::wallet::v1::MarkPayoutPaidRequest, ::tokuly::wallet::v1::MarkPayoutPaidResponse>("/tokuly.wallet.v1.WalletAdminService/MarkPayoutPaid", request);
  }
  ::tokuly::wallet::v1::GetUserWalletResponse getUserWallet(const ::tokuly::wallet::v1::GetUserWalletRequest& request) {
    return client_.call<::tokuly::wallet::v1::GetUserWalletRequest, ::tokuly::wallet::v1::GetUserWalletResponse>("/tokuly.wallet.v1.WalletAdminService/GetUserWallet", request);
  }
  ::tokuly::wallet::v1::ListUserLedgerEntriesResponse listUserLedgerEntries(const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& request) {
    return client_.call<::tokuly::wallet::v1::ListUserLedgerEntriesRequest, ::tokuly::wallet::v1::ListUserLedgerEntriesResponse>("/tokuly.wallet.v1.WalletAdminService/ListUserLedgerEntries", request);
  }
  ::tokuly::wallet::v1::AdjustBalanceResponse adjustBalance(const ::tokuly::wallet::v1::AdjustBalanceRequest& request) {
    return client_.call<::tokuly::wallet::v1::AdjustBalanceRequest, ::tokuly::wallet::v1::AdjustBalanceResponse>("/tokuly.wallet.v1.WalletAdminService/AdjustBalance", request);
  }
  ::tokuly::wallet::v1::ListAdjustmentsResponse listAdjustments(const ::tokuly::wallet::v1::ListAdjustmentsRequest& request) {
    return client_.call<::tokuly::wallet::v1::ListAdjustmentsRequest, ::tokuly::wallet::v1::ListAdjustmentsResponse>("/tokuly.wallet.v1.WalletAdminService/ListAdjustments", request);
  }
  ::tokuly::wallet::v1::ListAllCoinPackagesResponse listAllCoinPackages(const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& request) {
    return client_.call<::tokuly::wallet::v1::ListAllCoinPackagesRequest, ::tokuly::wallet::v1::ListAllCoinPackagesResponse>("/tokuly.wallet.v1.WalletAdminService/ListAllCoinPackages", request);
  }
  ::tokuly::wallet::v1::SaveCoinPackageResponse saveCoinPackage(const ::tokuly::wallet::v1::SaveCoinPackageRequest& request) {
    return client_.call<::tokuly::wallet::v1::SaveCoinPackageRequest, ::tokuly::wallet::v1::SaveCoinPackageResponse>("/tokuly.wallet.v1.WalletAdminService/SaveCoinPackage", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace wallet
}  // namespace tokuly

namespace tokuly {
namespace wallet {
namespace v1 {
// tokuly.wallet.v1.WalletService — 12 RPCs.
class WalletServiceClient {
 public:
  explicit WalletServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.wallet.v1.WalletService"; }

  ::tokuly::wallet::v1::GetBalanceResponse getBalance(const ::tokuly::wallet::v1::GetBalanceRequest& request) {
    return client_.call<::tokuly::wallet::v1::GetBalanceRequest, ::tokuly::wallet::v1::GetBalanceResponse>("/tokuly.wallet.v1.WalletService/GetBalance", request);
  }
  ::tokuly::wallet::v1::ListLedgerEntriesResponse listLedgerEntries(const ::tokuly::wallet::v1::ListLedgerEntriesRequest& request) {
    return client_.call<::tokuly::wallet::v1::ListLedgerEntriesRequest, ::tokuly::wallet::v1::ListLedgerEntriesResponse>("/tokuly.wallet.v1.WalletService/ListLedgerEntries", request);
  }
  ::tokuly::wallet::v1::ListCoinPackagesResponse listCoinPackages(const ::tokuly::wallet::v1::ListCoinPackagesRequest& request) {
    return client_.call<::tokuly::wallet::v1::ListCoinPackagesRequest, ::tokuly::wallet::v1::ListCoinPackagesResponse>("/tokuly.wallet.v1.WalletService/ListCoinPackages", request);
  }
  ::tokuly::wallet::v1::StartPurchaseResponse startPurchase(const ::tokuly::wallet::v1::StartPurchaseRequest& request) {
    return client_.call<::tokuly::wallet::v1::StartPurchaseRequest, ::tokuly::wallet::v1::StartPurchaseResponse>("/tokuly.wallet.v1.WalletService/StartPurchase", request);
  }
  ::tokuly::wallet::v1::ConfirmPurchaseResponse confirmPurchase(const ::tokuly::wallet::v1::ConfirmPurchaseRequest& request) {
    return client_.call<::tokuly::wallet::v1::ConfirmPurchaseRequest, ::tokuly::wallet::v1::ConfirmPurchaseResponse>("/tokuly.wallet.v1.WalletService/ConfirmPurchase", request);
  }
  ::tokuly::wallet::v1::CancelPurchaseResponse cancelPurchase(const ::tokuly::wallet::v1::CancelPurchaseRequest& request) {
    return client_.call<::tokuly::wallet::v1::CancelPurchaseRequest, ::tokuly::wallet::v1::CancelPurchaseResponse>("/tokuly.wallet.v1.WalletService/CancelPurchase", request);
  }
  ::tokuly::wallet::v1::GetPurchaseResponse getPurchase(const ::tokuly::wallet::v1::GetPurchaseRequest& request) {
    return client_.call<::tokuly::wallet::v1::GetPurchaseRequest, ::tokuly::wallet::v1::GetPurchaseResponse>("/tokuly.wallet.v1.WalletService/GetPurchase", request);
  }
  ::tokuly::wallet::v1::ListPurchasesResponse listPurchases(const ::tokuly::wallet::v1::ListPurchasesRequest& request) {
    return client_.call<::tokuly::wallet::v1::ListPurchasesRequest, ::tokuly::wallet::v1::ListPurchasesResponse>("/tokuly.wallet.v1.WalletService/ListPurchases", request);
  }
  ::tokuly::wallet::v1::GetDailyBonusResponse getDailyBonus(const ::tokuly::wallet::v1::GetDailyBonusRequest& request) {
    return client_.call<::tokuly::wallet::v1::GetDailyBonusRequest, ::tokuly::wallet::v1::GetDailyBonusResponse>("/tokuly.wallet.v1.WalletService/GetDailyBonus", request);
  }
  ::tokuly::wallet::v1::ClaimDailyBonusResponse claimDailyBonus(const ::tokuly::wallet::v1::ClaimDailyBonusRequest& request) {
    return client_.call<::tokuly::wallet::v1::ClaimDailyBonusRequest, ::tokuly::wallet::v1::ClaimDailyBonusResponse>("/tokuly.wallet.v1.WalletService/ClaimDailyBonus", request);
  }
  ::tokuly::wallet::v1::GetSpendingLimitResponse getSpendingLimit(const ::tokuly::wallet::v1::GetSpendingLimitRequest& request) {
    return client_.call<::tokuly::wallet::v1::GetSpendingLimitRequest, ::tokuly::wallet::v1::GetSpendingLimitResponse>("/tokuly.wallet.v1.WalletService/GetSpendingLimit", request);
  }
  ::tokuly::wallet::v1::SetSpendingLimitResponse setSpendingLimit(const ::tokuly::wallet::v1::SetSpendingLimitRequest& request) {
    return client_.call<::tokuly::wallet::v1::SetSpendingLimitRequest, ::tokuly::wallet::v1::SetSpendingLimitResponse>("/tokuly.wallet.v1.WalletService/SetSpendingLimit", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace wallet
}  // namespace tokuly

