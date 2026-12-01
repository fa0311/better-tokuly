// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/wallet/v1/wallet.proto), generator cpp-generate/1
#pragma once

#include <cstdint>
#include <map>
#include <memory>
#include <optional>
#include <string>
#include <variant>
#include <vector>

#include "tokuly/error.hpp"
#include "tokuly/json.hpp"
#include "tokuly/types.hpp"
#include "tokuly/generated/types_common.hpp"

namespace tokuly {
namespace wallet {
namespace v1 {
struct AdjustBalanceRequest;
struct AdjustBalanceResponse;
struct Adjustment;
struct ApprovePayoutRequest;
struct ApprovePayoutResponse;
struct Balance;
struct BalanceChanged;
struct CancelPayoutRequestRequest;
struct CancelPayoutRequestResponse;
struct CancelPurchaseRequest;
struct CancelPurchaseResponse;
struct ClaimDailyBonusRequest;
struct ClaimDailyBonusResponse;
struct CoinPackage;
struct ConfirmPurchaseRequest;
struct ConfirmPurchaseResponse;
struct DailyBonus;
struct EarningsByReason;
struct EarningsPoint;
struct EarningsTotals;
struct GetBalanceRequest;
struct GetBalanceResponse;
struct GetDailyBonusRequest;
struct GetDailyBonusResponse;
struct GetEarningsSummaryRequest;
struct GetEarningsSummaryResponse;
struct GetPayoutRequestRequest;
struct GetPayoutRequestResponse;
struct GetPurchaseRequest;
struct GetPurchaseResponse;
struct GetSpendingLimitRequest;
struct GetSpendingLimitResponse;
struct GetUserWalletRequest;
struct GetUserWalletResponse;
struct LedgerEntry;
struct ListAdjustmentsRequest;
struct ListAdjustmentsResponse;
struct ListAllCoinPackagesRequest;
struct ListAllCoinPackagesResponse;
struct ListCoinPackagesRequest;
struct ListCoinPackagesResponse;
struct ListLedgerEntriesRequest;
struct ListLedgerEntriesResponse;
struct ListPayoutQueueRequest;
struct ListPayoutQueueResponse;
struct ListPayoutRequestsRequest;
struct ListPayoutRequestsResponse;
struct ListPurchasesRequest;
struct ListPurchasesResponse;
struct ListUserLedgerEntriesRequest;
struct ListUserLedgerEntriesResponse;
struct MarkPayoutPaidRequest;
struct MarkPayoutPaidResponse;
struct PayoutRequest;
struct PayoutTerms;
struct Purchase;
struct RejectPayoutRequest;
struct RejectPayoutResponse;
struct RequestPayoutRequest;
struct RequestPayoutResponse;
struct SaveCoinPackageRequest;
struct SaveCoinPackageResponse;
struct SetSpendingLimitRequest;
struct SetSpendingLimitResponse;
struct SpendingLimit;
struct StartPurchaseRequest;
struct StartPurchaseResponse;
struct WalletEvent;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class EarningsBucket : int32_t {
  EARNINGS_BUCKET_UNSPECIFIED = 0,
  EARNINGS_BUCKET_DAY = 1,
  EARNINGS_BUCKET_WEEK = 2,
  EARNINGS_BUCKET_MONTH = 3,
};

enum class EntryKind : int32_t {
  ENTRY_KIND_UNSPECIFIED = 0,
  ENTRY_KIND_GRANT = 1,
  ENTRY_KIND_SPEND = 2,
  ENTRY_KIND_TRANSFER = 3,
  ENTRY_KIND_REFUND = 4,
  ENTRY_KIND_PAYOUT = 5,
  ENTRY_KIND_ADJUSTMENT = 6,
};

enum class LedgerAccount : int32_t {
  LEDGER_ACCOUNT_UNSPECIFIED = 0,
  LEDGER_ACCOUNT_COINS = 1,
  LEDGER_ACCOUNT_EARNINGS = 2,
};

enum class PackageBadge : int32_t {
  PACKAGE_BADGE_UNSPECIFIED = 0,
  PACKAGE_BADGE_POPULAR = 1,
  PACKAGE_BADGE_BEST_VALUE = 2,
  PACKAGE_BADGE_LIMITED = 3,
};

enum class PayoutMethod : int32_t {
  PAYOUT_METHOD_UNSPECIFIED = 0,
  PAYOUT_METHOD_BANK_TRANSFER = 1,
  PAYOUT_METHOD_PAYPAL = 2,
  PAYOUT_METHOD_GIFT_CARD = 3,
  PAYOUT_METHOD_OTHER = 4,
};

enum class PayoutStatus : int32_t {
  PAYOUT_STATUS_UNSPECIFIED = 0,
  PAYOUT_STATUS_PENDING = 1,
  PAYOUT_STATUS_APPROVED = 2,
  PAYOUT_STATUS_REJECTED = 3,
  PAYOUT_STATUS_PAID = 4,
  PAYOUT_STATUS_CANCELLED = 5,
};

enum class PurchaseStatus : int32_t {
  PURCHASE_STATUS_UNSPECIFIED = 0,
  PURCHASE_STATUS_PENDING = 1,
  PURCHASE_STATUS_COMPLETED = 2,
  PURCHASE_STATUS_FAILED = 3,
  PURCHASE_STATUS_CANCELLED = 4,
  PURCHASE_STATUS_EXPIRED = 5,
};

struct AdjustBalanceRequest {
  std::string user_id{};
  ::tokuly::wallet::v1::LedgerAccount account{};
  int64_t delta{};
  std::string reason{};
  std::string idempotency_key{};
};

struct AdjustBalanceResponse {
  std::unique_ptr<::tokuly::wallet::v1::Adjustment> adjustment;
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
};

struct Adjustment {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::common::v1::UserSummary> admin;
  ::tokuly::wallet::v1::LedgerAccount account{};
  int64_t delta{};
  std::string reason{};
  std::string entry_id{};
  ::tokuly::Timestamp created_at{};
};

struct ApprovePayoutRequest {
  std::string payout_id{};
  std::string review_note{};
};

struct ApprovePayoutResponse {
  std::unique_ptr<::tokuly::wallet::v1::PayoutRequest> payout;
};

struct Balance {
  int64_t coins{};
  int64_t earnings{};
  int64_t revision{};
};

struct BalanceChanged {
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
  std::unique_ptr<::tokuly::wallet::v1::LedgerEntry> entry;
};

struct CancelPayoutRequestRequest {
  std::string payout_id{};
};

struct CancelPayoutRequestResponse {
  std::unique_ptr<::tokuly::wallet::v1::PayoutRequest> payout;
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
};

struct CancelPurchaseRequest {
  std::string purchase_id{};
};

struct CancelPurchaseResponse {
  std::unique_ptr<::tokuly::wallet::v1::Purchase> purchase;
};

struct ClaimDailyBonusRequest {
};

struct ClaimDailyBonusResponse {
  int64_t coins{};
  std::unique_ptr<::tokuly::wallet::v1::DailyBonus> bonus;
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
};

struct CoinPackage {
  std::string id{};
  std::string sku{};
  int64_t coins{};
  int64_t bonus_coins{};
  int64_t price_minor{};
  std::string currency{};
  ::tokuly::wallet::v1::PackageBadge badge{};
  int32_t sort_order{};
  bool active{};
  ::tokuly::Timestamp available_from{};
  ::tokuly::Timestamp available_until{};
};

struct ConfirmPurchaseRequest {
  std::string purchase_id{};
  std::string provider_proof{};
};

struct ConfirmPurchaseResponse {
  std::unique_ptr<::tokuly::wallet::v1::Purchase> purchase;
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
};

struct DailyBonus {
  bool claimable{};
  int32_t streak{};
  int64_t next_coins{};
  int32_t next_cycle_day{};
  ::tokuly::Timestamp next_claim_at{};
  std::vector<int64_t> cycle;
  int32_t longest_streak{};
  int32_t total_claims{};
};

struct EarningsByReason {
  std::string reason{};
  std::string label{};
  std::unique_ptr<::tokuly::wallet::v1::EarningsTotals> totals;
};

struct EarningsPoint {
  ::tokuly::Timestamp period_start{};
  std::unique_ptr<::tokuly::wallet::v1::EarningsTotals> totals;
};

struct EarningsTotals {
  int64_t gross{};
  int64_t fee{};
  int64_t net{};
  int32_t count{};
};

struct GetBalanceRequest {
};

struct GetBalanceResponse {
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
};

struct GetDailyBonusRequest {
};

struct GetDailyBonusResponse {
  std::unique_ptr<::tokuly::wallet::v1::DailyBonus> bonus;
};

struct GetEarningsSummaryRequest {
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
  ::tokuly::wallet::v1::EarningsBucket bucket{};
};

struct GetEarningsSummaryResponse {
  int64_t available{};
  int64_t pending_payout{};
  int64_t lifetime_earned{};
  int64_t lifetime_paid_out{};
  std::unique_ptr<::tokuly::wallet::v1::EarningsTotals> period;
  std::vector<std::unique_ptr<::tokuly::wallet::v1::EarningsByReason>> by_reason;
  std::vector<std::unique_ptr<::tokuly::wallet::v1::EarningsPoint>> series;
  std::unique_ptr<::tokuly::wallet::v1::PayoutTerms> payout_terms;
};

struct GetPayoutRequestRequest {
  std::string payout_id{};
};

struct GetPayoutRequestResponse {
  std::unique_ptr<::tokuly::wallet::v1::PayoutRequest> payout;
};

struct GetPurchaseRequest {
  std::string purchase_id{};
};

struct GetPurchaseResponse {
  std::unique_ptr<::tokuly::wallet::v1::Purchase> purchase;
};

struct GetSpendingLimitRequest {
};

struct GetSpendingLimitResponse {
  std::unique_ptr<::tokuly::wallet::v1::SpendingLimit> limit;
};

struct GetUserWalletRequest {
  std::string user_id{};
};

struct GetUserWalletResponse {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
  int64_t pending_payout{};
  int64_t lifetime_earned{};
  int64_t lifetime_paid_out{};
  int64_t lifetime_purchased{};
};

struct LedgerEntry {
  std::string id{};
  ::tokuly::wallet::v1::EntryKind kind{};
  std::string reason{};
  std::string description{};
  int64_t coins_delta{};
  int64_t earnings_delta{};
  int64_t amount{};
  int64_t fee{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> counterpart;
  bool refunded{};
  std::string refund_of_entry_id{};
  std::string memo_json{};
  ::tokuly::Timestamp created_at{};
  bool counterpart_hidden{};
};

struct ListAdjustmentsRequest {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAdjustmentsResponse {
  std::vector<std::unique_ptr<::tokuly::wallet::v1::Adjustment>> adjustments;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListAllCoinPackagesRequest {
};

struct ListAllCoinPackagesResponse {
  std::vector<std::unique_ptr<::tokuly::wallet::v1::CoinPackage>> packages;
};

struct ListCoinPackagesRequest {
};

struct ListCoinPackagesResponse {
  std::vector<std::unique_ptr<::tokuly::wallet::v1::CoinPackage>> packages;
  std::vector<std::string> providers;
};

struct ListLedgerEntriesRequest {
  ::tokuly::wallet::v1::LedgerAccount account{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListLedgerEntriesResponse {
  std::vector<std::unique_ptr<::tokuly::wallet::v1::LedgerEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPayoutQueueRequest {
  ::tokuly::wallet::v1::PayoutStatus status{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPayoutQueueResponse {
  std::vector<std::unique_ptr<::tokuly::wallet::v1::PayoutRequest>> payouts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t pending_count{};
};

struct ListPayoutRequestsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPayoutRequestsResponse {
  std::vector<std::unique_ptr<::tokuly::wallet::v1::PayoutRequest>> payouts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPurchasesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPurchasesResponse {
  std::vector<std::unique_ptr<::tokuly::wallet::v1::Purchase>> purchases;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListUserLedgerEntriesRequest {
  std::string user_id{};
  ::tokuly::wallet::v1::LedgerAccount account{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListUserLedgerEntriesResponse {
  std::vector<std::unique_ptr<::tokuly::wallet::v1::LedgerEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct MarkPayoutPaidRequest {
  std::string payout_id{};
  std::string payment_reference{};
};

struct MarkPayoutPaidResponse {
  std::unique_ptr<::tokuly::wallet::v1::PayoutRequest> payout;
};

struct PayoutRequest {
  std::string id{};
  ::tokuly::wallet::v1::PayoutStatus status{};
  int64_t coins{};
  int64_t payout_minor{};
  std::string currency{};
  ::tokuly::wallet::v1::PayoutMethod method{};
  std::string destination{};
  std::string note{};
  std::string review_note{};
  std::string payment_reference{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp reviewed_at{};
  ::tokuly::Timestamp paid_at{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::common::v1::UserSummary> reviewer;
  bool user_suspended{};
};

struct PayoutTerms {
  int64_t min_coins{};
  std::string currency{};
  int64_t minor_per_100_coins{};
  int32_t platform_fee_percent{};
};

struct Purchase {
  std::string id{};
  ::tokuly::wallet::v1::PurchaseStatus status{};
  std::string package_id{};
  std::string sku{};
  int64_t coins{};
  int64_t bonus_coins{};
  int64_t price_minor{};
  std::string currency{};
  std::string provider{};
  std::string checkout_url{};
  std::string failure_reason{};
  std::string entry_id{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp completed_at{};
  ::tokuly::Timestamp expires_at{};
};

struct RejectPayoutRequest {
  std::string payout_id{};
  std::string review_note{};
};

struct RejectPayoutResponse {
  std::unique_ptr<::tokuly::wallet::v1::PayoutRequest> payout;
};

struct RequestPayoutRequest {
  int64_t coins{};
  ::tokuly::wallet::v1::PayoutMethod method{};
  std::string destination{};
  std::string note{};
  std::string idempotency_key{};
};

struct RequestPayoutResponse {
  std::unique_ptr<::tokuly::wallet::v1::PayoutRequest> payout;
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
};

struct SaveCoinPackageRequest {
  std::unique_ptr<::tokuly::wallet::v1::CoinPackage> package;
};

struct SaveCoinPackageResponse {
  std::unique_ptr<::tokuly::wallet::v1::CoinPackage> package;
};

struct SetSpendingLimitRequest {
  std::optional<int64_t> limit_yen;
};

struct SetSpendingLimitResponse {
  std::unique_ptr<::tokuly::wallet::v1::SpendingLimit> limit;
};

struct SpendingLimit {
  std::optional<int64_t> ceiling_yen;
  std::optional<int64_t> own_limit_yen;
  std::optional<int64_t> limit_yen;
  int64_t spent_yen{};
  std::optional<int64_t> remaining_yen;
  ::tokuly::Timestamp resets_at{};
};

struct StartPurchaseRequest {
  std::string package_id{};
  std::string provider{};
  std::string idempotency_key{};
};

struct StartPurchaseResponse {
  std::unique_ptr<::tokuly::wallet::v1::Purchase> purchase;
  std::unique_ptr<::tokuly::wallet::v1::Balance> balance;
};

struct WalletEvent {
  struct Oneof_event_balance_changed { std::unique_ptr<::tokuly::wallet::v1::BalanceChanged> value; };
  struct Oneof_event_purchase_updated { std::unique_ptr<::tokuly::wallet::v1::Purchase> value; };
  struct Oneof_event_payout_updated { std::unique_ptr<::tokuly::wallet::v1::PayoutRequest> value; };
  enum class EventCase { kNone = 0, kBalanceChanged, kPurchaseUpdated, kPayoutUpdated };
  std::variant<std::monostate, Oneof_event_balance_changed, Oneof_event_purchase_updated, Oneof_event_payout_updated> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_balance_changed>(event)) return EventCase::kBalanceChanged;
    if (std::holds_alternative<Oneof_event_purchase_updated>(event)) return EventCase::kPurchaseUpdated;
    if (std::holds_alternative<Oneof_event_payout_updated>(event)) return EventCase::kPayoutUpdated;
    return EventCase::kNone;
  }
};

inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::EarningsBucket value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EarningsBucket& out);
inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::EntryKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EntryKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::LedgerAccount value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::LedgerAccount& out);
inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::PackageBadge value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PackageBadge& out);
inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::PayoutMethod value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PayoutMethod& out);
inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::PayoutStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PayoutStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::PurchaseStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PurchaseStatus& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::AdjustBalanceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::AdjustBalanceRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::AdjustBalanceRequest& a, const ::tokuly::wallet::v1::AdjustBalanceRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::AdjustBalanceRequest& a, const ::tokuly::wallet::v1::AdjustBalanceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::AdjustBalanceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::AdjustBalanceResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::AdjustBalanceResponse& a, const ::tokuly::wallet::v1::AdjustBalanceResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::AdjustBalanceResponse& a, const ::tokuly::wallet::v1::AdjustBalanceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::Adjustment& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::Adjustment& out);
inline bool operator==(const ::tokuly::wallet::v1::Adjustment& a, const ::tokuly::wallet::v1::Adjustment& b);
inline bool operator!=(const ::tokuly::wallet::v1::Adjustment& a, const ::tokuly::wallet::v1::Adjustment& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ApprovePayoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ApprovePayoutRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ApprovePayoutRequest& a, const ::tokuly::wallet::v1::ApprovePayoutRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ApprovePayoutRequest& a, const ::tokuly::wallet::v1::ApprovePayoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ApprovePayoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ApprovePayoutResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ApprovePayoutResponse& a, const ::tokuly::wallet::v1::ApprovePayoutResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ApprovePayoutResponse& a, const ::tokuly::wallet::v1::ApprovePayoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::Balance& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::Balance& out);
inline bool operator==(const ::tokuly::wallet::v1::Balance& a, const ::tokuly::wallet::v1::Balance& b);
inline bool operator!=(const ::tokuly::wallet::v1::Balance& a, const ::tokuly::wallet::v1::Balance& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::BalanceChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::BalanceChanged& out);
inline bool operator==(const ::tokuly::wallet::v1::BalanceChanged& a, const ::tokuly::wallet::v1::BalanceChanged& b);
inline bool operator!=(const ::tokuly::wallet::v1::BalanceChanged& a, const ::tokuly::wallet::v1::BalanceChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CancelPayoutRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CancelPayoutRequestRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::CancelPayoutRequestRequest& a, const ::tokuly::wallet::v1::CancelPayoutRequestRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::CancelPayoutRequestRequest& a, const ::tokuly::wallet::v1::CancelPayoutRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CancelPayoutRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CancelPayoutRequestResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::CancelPayoutRequestResponse& a, const ::tokuly::wallet::v1::CancelPayoutRequestResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::CancelPayoutRequestResponse& a, const ::tokuly::wallet::v1::CancelPayoutRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CancelPurchaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CancelPurchaseRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::CancelPurchaseRequest& a, const ::tokuly::wallet::v1::CancelPurchaseRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::CancelPurchaseRequest& a, const ::tokuly::wallet::v1::CancelPurchaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CancelPurchaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CancelPurchaseResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::CancelPurchaseResponse& a, const ::tokuly::wallet::v1::CancelPurchaseResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::CancelPurchaseResponse& a, const ::tokuly::wallet::v1::CancelPurchaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ClaimDailyBonusRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ClaimDailyBonusRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ClaimDailyBonusRequest& a, const ::tokuly::wallet::v1::ClaimDailyBonusRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ClaimDailyBonusRequest& a, const ::tokuly::wallet::v1::ClaimDailyBonusRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ClaimDailyBonusResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ClaimDailyBonusResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ClaimDailyBonusResponse& a, const ::tokuly::wallet::v1::ClaimDailyBonusResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ClaimDailyBonusResponse& a, const ::tokuly::wallet::v1::ClaimDailyBonusResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CoinPackage& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CoinPackage& out);
inline bool operator==(const ::tokuly::wallet::v1::CoinPackage& a, const ::tokuly::wallet::v1::CoinPackage& b);
inline bool operator!=(const ::tokuly::wallet::v1::CoinPackage& a, const ::tokuly::wallet::v1::CoinPackage& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ConfirmPurchaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ConfirmPurchaseRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ConfirmPurchaseRequest& a, const ::tokuly::wallet::v1::ConfirmPurchaseRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ConfirmPurchaseRequest& a, const ::tokuly::wallet::v1::ConfirmPurchaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ConfirmPurchaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ConfirmPurchaseResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ConfirmPurchaseResponse& a, const ::tokuly::wallet::v1::ConfirmPurchaseResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ConfirmPurchaseResponse& a, const ::tokuly::wallet::v1::ConfirmPurchaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::DailyBonus& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::DailyBonus& out);
inline bool operator==(const ::tokuly::wallet::v1::DailyBonus& a, const ::tokuly::wallet::v1::DailyBonus& b);
inline bool operator!=(const ::tokuly::wallet::v1::DailyBonus& a, const ::tokuly::wallet::v1::DailyBonus& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::EarningsByReason& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EarningsByReason& out);
inline bool operator==(const ::tokuly::wallet::v1::EarningsByReason& a, const ::tokuly::wallet::v1::EarningsByReason& b);
inline bool operator!=(const ::tokuly::wallet::v1::EarningsByReason& a, const ::tokuly::wallet::v1::EarningsByReason& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::EarningsPoint& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EarningsPoint& out);
inline bool operator==(const ::tokuly::wallet::v1::EarningsPoint& a, const ::tokuly::wallet::v1::EarningsPoint& b);
inline bool operator!=(const ::tokuly::wallet::v1::EarningsPoint& a, const ::tokuly::wallet::v1::EarningsPoint& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::EarningsTotals& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EarningsTotals& out);
inline bool operator==(const ::tokuly::wallet::v1::EarningsTotals& a, const ::tokuly::wallet::v1::EarningsTotals& b);
inline bool operator!=(const ::tokuly::wallet::v1::EarningsTotals& a, const ::tokuly::wallet::v1::EarningsTotals& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetBalanceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetBalanceRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::GetBalanceRequest& a, const ::tokuly::wallet::v1::GetBalanceRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetBalanceRequest& a, const ::tokuly::wallet::v1::GetBalanceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetBalanceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetBalanceResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::GetBalanceResponse& a, const ::tokuly::wallet::v1::GetBalanceResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetBalanceResponse& a, const ::tokuly::wallet::v1::GetBalanceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetDailyBonusRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetDailyBonusRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::GetDailyBonusRequest& a, const ::tokuly::wallet::v1::GetDailyBonusRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetDailyBonusRequest& a, const ::tokuly::wallet::v1::GetDailyBonusRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetDailyBonusResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetDailyBonusResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::GetDailyBonusResponse& a, const ::tokuly::wallet::v1::GetDailyBonusResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetDailyBonusResponse& a, const ::tokuly::wallet::v1::GetDailyBonusResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetEarningsSummaryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetEarningsSummaryRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::GetEarningsSummaryRequest& a, const ::tokuly::wallet::v1::GetEarningsSummaryRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetEarningsSummaryRequest& a, const ::tokuly::wallet::v1::GetEarningsSummaryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetEarningsSummaryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetEarningsSummaryResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::GetEarningsSummaryResponse& a, const ::tokuly::wallet::v1::GetEarningsSummaryResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetEarningsSummaryResponse& a, const ::tokuly::wallet::v1::GetEarningsSummaryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetPayoutRequestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetPayoutRequestRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::GetPayoutRequestRequest& a, const ::tokuly::wallet::v1::GetPayoutRequestRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetPayoutRequestRequest& a, const ::tokuly::wallet::v1::GetPayoutRequestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetPayoutRequestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetPayoutRequestResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::GetPayoutRequestResponse& a, const ::tokuly::wallet::v1::GetPayoutRequestResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetPayoutRequestResponse& a, const ::tokuly::wallet::v1::GetPayoutRequestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetPurchaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetPurchaseRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::GetPurchaseRequest& a, const ::tokuly::wallet::v1::GetPurchaseRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetPurchaseRequest& a, const ::tokuly::wallet::v1::GetPurchaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetPurchaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetPurchaseResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::GetPurchaseResponse& a, const ::tokuly::wallet::v1::GetPurchaseResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetPurchaseResponse& a, const ::tokuly::wallet::v1::GetPurchaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetSpendingLimitRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetSpendingLimitRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::GetSpendingLimitRequest& a, const ::tokuly::wallet::v1::GetSpendingLimitRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetSpendingLimitRequest& a, const ::tokuly::wallet::v1::GetSpendingLimitRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetSpendingLimitResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetSpendingLimitResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::GetSpendingLimitResponse& a, const ::tokuly::wallet::v1::GetSpendingLimitResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetSpendingLimitResponse& a, const ::tokuly::wallet::v1::GetSpendingLimitResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetUserWalletRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetUserWalletRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::GetUserWalletRequest& a, const ::tokuly::wallet::v1::GetUserWalletRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetUserWalletRequest& a, const ::tokuly::wallet::v1::GetUserWalletRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetUserWalletResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetUserWalletResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::GetUserWalletResponse& a, const ::tokuly::wallet::v1::GetUserWalletResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::GetUserWalletResponse& a, const ::tokuly::wallet::v1::GetUserWalletResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::LedgerEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::LedgerEntry& out);
inline bool operator==(const ::tokuly::wallet::v1::LedgerEntry& a, const ::tokuly::wallet::v1::LedgerEntry& b);
inline bool operator!=(const ::tokuly::wallet::v1::LedgerEntry& a, const ::tokuly::wallet::v1::LedgerEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListAdjustmentsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListAdjustmentsRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ListAdjustmentsRequest& a, const ::tokuly::wallet::v1::ListAdjustmentsRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListAdjustmentsRequest& a, const ::tokuly::wallet::v1::ListAdjustmentsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListAdjustmentsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListAdjustmentsResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ListAdjustmentsResponse& a, const ::tokuly::wallet::v1::ListAdjustmentsResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListAdjustmentsResponse& a, const ::tokuly::wallet::v1::ListAdjustmentsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListAllCoinPackagesRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& a, const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& a, const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListAllCoinPackagesResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& a, const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& a, const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListCoinPackagesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListCoinPackagesRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ListCoinPackagesRequest& a, const ::tokuly::wallet::v1::ListCoinPackagesRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListCoinPackagesRequest& a, const ::tokuly::wallet::v1::ListCoinPackagesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListCoinPackagesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListCoinPackagesResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ListCoinPackagesResponse& a, const ::tokuly::wallet::v1::ListCoinPackagesResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListCoinPackagesResponse& a, const ::tokuly::wallet::v1::ListCoinPackagesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListLedgerEntriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListLedgerEntriesRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ListLedgerEntriesRequest& a, const ::tokuly::wallet::v1::ListLedgerEntriesRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListLedgerEntriesRequest& a, const ::tokuly::wallet::v1::ListLedgerEntriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListLedgerEntriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListLedgerEntriesResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ListLedgerEntriesResponse& a, const ::tokuly::wallet::v1::ListLedgerEntriesResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListLedgerEntriesResponse& a, const ::tokuly::wallet::v1::ListLedgerEntriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPayoutQueueRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPayoutQueueRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ListPayoutQueueRequest& a, const ::tokuly::wallet::v1::ListPayoutQueueRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListPayoutQueueRequest& a, const ::tokuly::wallet::v1::ListPayoutQueueRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPayoutQueueResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPayoutQueueResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ListPayoutQueueResponse& a, const ::tokuly::wallet::v1::ListPayoutQueueResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListPayoutQueueResponse& a, const ::tokuly::wallet::v1::ListPayoutQueueResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPayoutRequestsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPayoutRequestsRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ListPayoutRequestsRequest& a, const ::tokuly::wallet::v1::ListPayoutRequestsRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListPayoutRequestsRequest& a, const ::tokuly::wallet::v1::ListPayoutRequestsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPayoutRequestsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPayoutRequestsResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ListPayoutRequestsResponse& a, const ::tokuly::wallet::v1::ListPayoutRequestsResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListPayoutRequestsResponse& a, const ::tokuly::wallet::v1::ListPayoutRequestsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPurchasesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPurchasesRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ListPurchasesRequest& a, const ::tokuly::wallet::v1::ListPurchasesRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListPurchasesRequest& a, const ::tokuly::wallet::v1::ListPurchasesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPurchasesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPurchasesResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ListPurchasesResponse& a, const ::tokuly::wallet::v1::ListPurchasesResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListPurchasesResponse& a, const ::tokuly::wallet::v1::ListPurchasesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& a, const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& a, const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& a, const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& a, const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::MarkPayoutPaidRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::MarkPayoutPaidRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::MarkPayoutPaidRequest& a, const ::tokuly::wallet::v1::MarkPayoutPaidRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::MarkPayoutPaidRequest& a, const ::tokuly::wallet::v1::MarkPayoutPaidRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::MarkPayoutPaidResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::MarkPayoutPaidResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::MarkPayoutPaidResponse& a, const ::tokuly::wallet::v1::MarkPayoutPaidResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::MarkPayoutPaidResponse& a, const ::tokuly::wallet::v1::MarkPayoutPaidResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::PayoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PayoutRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::PayoutRequest& a, const ::tokuly::wallet::v1::PayoutRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::PayoutRequest& a, const ::tokuly::wallet::v1::PayoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::PayoutTerms& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PayoutTerms& out);
inline bool operator==(const ::tokuly::wallet::v1::PayoutTerms& a, const ::tokuly::wallet::v1::PayoutTerms& b);
inline bool operator!=(const ::tokuly::wallet::v1::PayoutTerms& a, const ::tokuly::wallet::v1::PayoutTerms& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::Purchase& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::Purchase& out);
inline bool operator==(const ::tokuly::wallet::v1::Purchase& a, const ::tokuly::wallet::v1::Purchase& b);
inline bool operator!=(const ::tokuly::wallet::v1::Purchase& a, const ::tokuly::wallet::v1::Purchase& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::RejectPayoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::RejectPayoutRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::RejectPayoutRequest& a, const ::tokuly::wallet::v1::RejectPayoutRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::RejectPayoutRequest& a, const ::tokuly::wallet::v1::RejectPayoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::RejectPayoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::RejectPayoutResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::RejectPayoutResponse& a, const ::tokuly::wallet::v1::RejectPayoutResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::RejectPayoutResponse& a, const ::tokuly::wallet::v1::RejectPayoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::RequestPayoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::RequestPayoutRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::RequestPayoutRequest& a, const ::tokuly::wallet::v1::RequestPayoutRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::RequestPayoutRequest& a, const ::tokuly::wallet::v1::RequestPayoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::RequestPayoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::RequestPayoutResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::RequestPayoutResponse& a, const ::tokuly::wallet::v1::RequestPayoutResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::RequestPayoutResponse& a, const ::tokuly::wallet::v1::RequestPayoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SaveCoinPackageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SaveCoinPackageRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::SaveCoinPackageRequest& a, const ::tokuly::wallet::v1::SaveCoinPackageRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::SaveCoinPackageRequest& a, const ::tokuly::wallet::v1::SaveCoinPackageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SaveCoinPackageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SaveCoinPackageResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::SaveCoinPackageResponse& a, const ::tokuly::wallet::v1::SaveCoinPackageResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::SaveCoinPackageResponse& a, const ::tokuly::wallet::v1::SaveCoinPackageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SetSpendingLimitRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SetSpendingLimitRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::SetSpendingLimitRequest& a, const ::tokuly::wallet::v1::SetSpendingLimitRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::SetSpendingLimitRequest& a, const ::tokuly::wallet::v1::SetSpendingLimitRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SetSpendingLimitResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SetSpendingLimitResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::SetSpendingLimitResponse& a, const ::tokuly::wallet::v1::SetSpendingLimitResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::SetSpendingLimitResponse& a, const ::tokuly::wallet::v1::SetSpendingLimitResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SpendingLimit& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SpendingLimit& out);
inline bool operator==(const ::tokuly::wallet::v1::SpendingLimit& a, const ::tokuly::wallet::v1::SpendingLimit& b);
inline bool operator!=(const ::tokuly::wallet::v1::SpendingLimit& a, const ::tokuly::wallet::v1::SpendingLimit& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::StartPurchaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::StartPurchaseRequest& out);
inline bool operator==(const ::tokuly::wallet::v1::StartPurchaseRequest& a, const ::tokuly::wallet::v1::StartPurchaseRequest& b);
inline bool operator!=(const ::tokuly::wallet::v1::StartPurchaseRequest& a, const ::tokuly::wallet::v1::StartPurchaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::StartPurchaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::StartPurchaseResponse& out);
inline bool operator==(const ::tokuly::wallet::v1::StartPurchaseResponse& a, const ::tokuly::wallet::v1::StartPurchaseResponse& b);
inline bool operator!=(const ::tokuly::wallet::v1::StartPurchaseResponse& a, const ::tokuly::wallet::v1::StartPurchaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::WalletEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::WalletEvent& out);
inline bool operator==(const ::tokuly::wallet::v1::WalletEvent& a, const ::tokuly::wallet::v1::WalletEvent& b);
inline bool operator!=(const ::tokuly::wallet::v1::WalletEvent& a, const ::tokuly::wallet::v1::WalletEvent& b);

inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::EarningsBucket value) {
  switch (value) {
    case ::tokuly::wallet::v1::EarningsBucket::EARNINGS_BUCKET_UNSPECIFIED: return ::tokuly::Json("EARNINGS_BUCKET_UNSPECIFIED");
    case ::tokuly::wallet::v1::EarningsBucket::EARNINGS_BUCKET_DAY: return ::tokuly::Json("EARNINGS_BUCKET_DAY");
    case ::tokuly::wallet::v1::EarningsBucket::EARNINGS_BUCKET_WEEK: return ::tokuly::Json("EARNINGS_BUCKET_WEEK");
    case ::tokuly::wallet::v1::EarningsBucket::EARNINGS_BUCKET_MONTH: return ::tokuly::Json("EARNINGS_BUCKET_MONTH");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EarningsBucket& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "EARNINGS_BUCKET_UNSPECIFIED") { out = ::tokuly::wallet::v1::EarningsBucket::EARNINGS_BUCKET_UNSPECIFIED; return; }
    if (name == "EARNINGS_BUCKET_DAY") { out = ::tokuly::wallet::v1::EarningsBucket::EARNINGS_BUCKET_DAY; return; }
    if (name == "EARNINGS_BUCKET_WEEK") { out = ::tokuly::wallet::v1::EarningsBucket::EARNINGS_BUCKET_WEEK; return; }
    if (name == "EARNINGS_BUCKET_MONTH") { out = ::tokuly::wallet::v1::EarningsBucket::EARNINGS_BUCKET_MONTH; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::wallet::v1::EarningsBucket>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::EntryKind value) {
  switch (value) {
    case ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_UNSPECIFIED: return ::tokuly::Json("ENTRY_KIND_UNSPECIFIED");
    case ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_GRANT: return ::tokuly::Json("ENTRY_KIND_GRANT");
    case ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_SPEND: return ::tokuly::Json("ENTRY_KIND_SPEND");
    case ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_TRANSFER: return ::tokuly::Json("ENTRY_KIND_TRANSFER");
    case ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_REFUND: return ::tokuly::Json("ENTRY_KIND_REFUND");
    case ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_PAYOUT: return ::tokuly::Json("ENTRY_KIND_PAYOUT");
    case ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_ADJUSTMENT: return ::tokuly::Json("ENTRY_KIND_ADJUSTMENT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EntryKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ENTRY_KIND_UNSPECIFIED") { out = ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_UNSPECIFIED; return; }
    if (name == "ENTRY_KIND_GRANT") { out = ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_GRANT; return; }
    if (name == "ENTRY_KIND_SPEND") { out = ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_SPEND; return; }
    if (name == "ENTRY_KIND_TRANSFER") { out = ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_TRANSFER; return; }
    if (name == "ENTRY_KIND_REFUND") { out = ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_REFUND; return; }
    if (name == "ENTRY_KIND_PAYOUT") { out = ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_PAYOUT; return; }
    if (name == "ENTRY_KIND_ADJUSTMENT") { out = ::tokuly::wallet::v1::EntryKind::ENTRY_KIND_ADJUSTMENT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::wallet::v1::EntryKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::LedgerAccount value) {
  switch (value) {
    case ::tokuly::wallet::v1::LedgerAccount::LEDGER_ACCOUNT_UNSPECIFIED: return ::tokuly::Json("LEDGER_ACCOUNT_UNSPECIFIED");
    case ::tokuly::wallet::v1::LedgerAccount::LEDGER_ACCOUNT_COINS: return ::tokuly::Json("LEDGER_ACCOUNT_COINS");
    case ::tokuly::wallet::v1::LedgerAccount::LEDGER_ACCOUNT_EARNINGS: return ::tokuly::Json("LEDGER_ACCOUNT_EARNINGS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::LedgerAccount& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "LEDGER_ACCOUNT_UNSPECIFIED") { out = ::tokuly::wallet::v1::LedgerAccount::LEDGER_ACCOUNT_UNSPECIFIED; return; }
    if (name == "LEDGER_ACCOUNT_COINS") { out = ::tokuly::wallet::v1::LedgerAccount::LEDGER_ACCOUNT_COINS; return; }
    if (name == "LEDGER_ACCOUNT_EARNINGS") { out = ::tokuly::wallet::v1::LedgerAccount::LEDGER_ACCOUNT_EARNINGS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::wallet::v1::LedgerAccount>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::PackageBadge value) {
  switch (value) {
    case ::tokuly::wallet::v1::PackageBadge::PACKAGE_BADGE_UNSPECIFIED: return ::tokuly::Json("PACKAGE_BADGE_UNSPECIFIED");
    case ::tokuly::wallet::v1::PackageBadge::PACKAGE_BADGE_POPULAR: return ::tokuly::Json("PACKAGE_BADGE_POPULAR");
    case ::tokuly::wallet::v1::PackageBadge::PACKAGE_BADGE_BEST_VALUE: return ::tokuly::Json("PACKAGE_BADGE_BEST_VALUE");
    case ::tokuly::wallet::v1::PackageBadge::PACKAGE_BADGE_LIMITED: return ::tokuly::Json("PACKAGE_BADGE_LIMITED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PackageBadge& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PACKAGE_BADGE_UNSPECIFIED") { out = ::tokuly::wallet::v1::PackageBadge::PACKAGE_BADGE_UNSPECIFIED; return; }
    if (name == "PACKAGE_BADGE_POPULAR") { out = ::tokuly::wallet::v1::PackageBadge::PACKAGE_BADGE_POPULAR; return; }
    if (name == "PACKAGE_BADGE_BEST_VALUE") { out = ::tokuly::wallet::v1::PackageBadge::PACKAGE_BADGE_BEST_VALUE; return; }
    if (name == "PACKAGE_BADGE_LIMITED") { out = ::tokuly::wallet::v1::PackageBadge::PACKAGE_BADGE_LIMITED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::wallet::v1::PackageBadge>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::PayoutMethod value) {
  switch (value) {
    case ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_UNSPECIFIED: return ::tokuly::Json("PAYOUT_METHOD_UNSPECIFIED");
    case ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_BANK_TRANSFER: return ::tokuly::Json("PAYOUT_METHOD_BANK_TRANSFER");
    case ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_PAYPAL: return ::tokuly::Json("PAYOUT_METHOD_PAYPAL");
    case ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_GIFT_CARD: return ::tokuly::Json("PAYOUT_METHOD_GIFT_CARD");
    case ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_OTHER: return ::tokuly::Json("PAYOUT_METHOD_OTHER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PayoutMethod& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PAYOUT_METHOD_UNSPECIFIED") { out = ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_UNSPECIFIED; return; }
    if (name == "PAYOUT_METHOD_BANK_TRANSFER") { out = ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_BANK_TRANSFER; return; }
    if (name == "PAYOUT_METHOD_PAYPAL") { out = ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_PAYPAL; return; }
    if (name == "PAYOUT_METHOD_GIFT_CARD") { out = ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_GIFT_CARD; return; }
    if (name == "PAYOUT_METHOD_OTHER") { out = ::tokuly::wallet::v1::PayoutMethod::PAYOUT_METHOD_OTHER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::wallet::v1::PayoutMethod>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::PayoutStatus value) {
  switch (value) {
    case ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_UNSPECIFIED: return ::tokuly::Json("PAYOUT_STATUS_UNSPECIFIED");
    case ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_PENDING: return ::tokuly::Json("PAYOUT_STATUS_PENDING");
    case ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_APPROVED: return ::tokuly::Json("PAYOUT_STATUS_APPROVED");
    case ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_REJECTED: return ::tokuly::Json("PAYOUT_STATUS_REJECTED");
    case ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_PAID: return ::tokuly::Json("PAYOUT_STATUS_PAID");
    case ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_CANCELLED: return ::tokuly::Json("PAYOUT_STATUS_CANCELLED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PayoutStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PAYOUT_STATUS_UNSPECIFIED") { out = ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_UNSPECIFIED; return; }
    if (name == "PAYOUT_STATUS_PENDING") { out = ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_PENDING; return; }
    if (name == "PAYOUT_STATUS_APPROVED") { out = ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_APPROVED; return; }
    if (name == "PAYOUT_STATUS_REJECTED") { out = ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_REJECTED; return; }
    if (name == "PAYOUT_STATUS_PAID") { out = ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_PAID; return; }
    if (name == "PAYOUT_STATUS_CANCELLED") { out = ::tokuly::wallet::v1::PayoutStatus::PAYOUT_STATUS_CANCELLED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::wallet::v1::PayoutStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::wallet::v1::PurchaseStatus value) {
  switch (value) {
    case ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_UNSPECIFIED: return ::tokuly::Json("PURCHASE_STATUS_UNSPECIFIED");
    case ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_PENDING: return ::tokuly::Json("PURCHASE_STATUS_PENDING");
    case ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_COMPLETED: return ::tokuly::Json("PURCHASE_STATUS_COMPLETED");
    case ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_FAILED: return ::tokuly::Json("PURCHASE_STATUS_FAILED");
    case ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_CANCELLED: return ::tokuly::Json("PURCHASE_STATUS_CANCELLED");
    case ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_EXPIRED: return ::tokuly::Json("PURCHASE_STATUS_EXPIRED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PurchaseStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PURCHASE_STATUS_UNSPECIFIED") { out = ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_UNSPECIFIED; return; }
    if (name == "PURCHASE_STATUS_PENDING") { out = ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_PENDING; return; }
    if (name == "PURCHASE_STATUS_COMPLETED") { out = ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_COMPLETED; return; }
    if (name == "PURCHASE_STATUS_FAILED") { out = ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_FAILED; return; }
    if (name == "PURCHASE_STATUS_CANCELLED") { out = ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_CANCELLED; return; }
    if (name == "PURCHASE_STATUS_EXPIRED") { out = ::tokuly::wallet::v1::PurchaseStatus::PURCHASE_STATUS_EXPIRED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::wallet::v1::PurchaseStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::AdjustBalanceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.account) != 0) obj["account"] = toJsonValue(value.account);
  if (value.delta != 0) obj["delta"] = toJsonValue(value.delta);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.idempotency_key.empty()) obj["idempotencyKey"] = toJsonValue(value.idempotency_key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::AdjustBalanceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("account")) fromJsonValue(json["account"], out.account);
  if (json.contains("delta")) fromJsonValue(json["delta"], out.delta);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("idempotencyKey")) fromJsonValue(json["idempotencyKey"], out.idempotency_key);
}
inline bool operator==(const ::tokuly::wallet::v1::AdjustBalanceRequest& a, const ::tokuly::wallet::v1::AdjustBalanceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::AdjustBalanceRequest& a, const ::tokuly::wallet::v1::AdjustBalanceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::AdjustBalanceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.adjustment) obj["adjustment"] = toJsonValue(*value.adjustment);
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::AdjustBalanceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("adjustment")) fromJsonValue(json["adjustment"], out.adjustment);
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
}
inline bool operator==(const ::tokuly::wallet::v1::AdjustBalanceResponse& a, const ::tokuly::wallet::v1::AdjustBalanceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::AdjustBalanceResponse& a, const ::tokuly::wallet::v1::AdjustBalanceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::Adjustment& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.admin) obj["admin"] = toJsonValue(*value.admin);
  if (static_cast<int32_t>(value.account) != 0) obj["account"] = toJsonValue(value.account);
  if (value.delta != 0) obj["delta"] = toJsonValue(value.delta);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.entry_id.empty()) obj["entryId"] = toJsonValue(value.entry_id);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::Adjustment& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("admin")) fromJsonValue(json["admin"], out.admin);
  if (json.contains("account")) fromJsonValue(json["account"], out.account);
  if (json.contains("delta")) fromJsonValue(json["delta"], out.delta);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("entryId")) fromJsonValue(json["entryId"], out.entry_id);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::wallet::v1::Adjustment& a, const ::tokuly::wallet::v1::Adjustment& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::Adjustment& a, const ::tokuly::wallet::v1::Adjustment& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ApprovePayoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.payout_id.empty()) obj["payoutId"] = toJsonValue(value.payout_id);
  if (!value.review_note.empty()) obj["reviewNote"] = toJsonValue(value.review_note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ApprovePayoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payoutId")) fromJsonValue(json["payoutId"], out.payout_id);
  if (json.contains("reviewNote")) fromJsonValue(json["reviewNote"], out.review_note);
}
inline bool operator==(const ::tokuly::wallet::v1::ApprovePayoutRequest& a, const ::tokuly::wallet::v1::ApprovePayoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ApprovePayoutRequest& a, const ::tokuly::wallet::v1::ApprovePayoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ApprovePayoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.payout) obj["payout"] = toJsonValue(*value.payout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ApprovePayoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payout")) fromJsonValue(json["payout"], out.payout);
}
inline bool operator==(const ::tokuly::wallet::v1::ApprovePayoutResponse& a, const ::tokuly::wallet::v1::ApprovePayoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ApprovePayoutResponse& a, const ::tokuly::wallet::v1::ApprovePayoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::Balance& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.earnings != 0) obj["earnings"] = toJsonValue(value.earnings);
  if (value.revision != 0) obj["revision"] = toJsonValue(value.revision);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::Balance& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("earnings")) fromJsonValue(json["earnings"], out.earnings);
  if (json.contains("revision")) fromJsonValue(json["revision"], out.revision);
}
inline bool operator==(const ::tokuly::wallet::v1::Balance& a, const ::tokuly::wallet::v1::Balance& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::Balance& a, const ::tokuly::wallet::v1::Balance& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::BalanceChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  if (value.entry) obj["entry"] = toJsonValue(*value.entry);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::BalanceChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
  if (json.contains("entry")) fromJsonValue(json["entry"], out.entry);
}
inline bool operator==(const ::tokuly::wallet::v1::BalanceChanged& a, const ::tokuly::wallet::v1::BalanceChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::BalanceChanged& a, const ::tokuly::wallet::v1::BalanceChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CancelPayoutRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.payout_id.empty()) obj["payoutId"] = toJsonValue(value.payout_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CancelPayoutRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payoutId")) fromJsonValue(json["payoutId"], out.payout_id);
}
inline bool operator==(const ::tokuly::wallet::v1::CancelPayoutRequestRequest& a, const ::tokuly::wallet::v1::CancelPayoutRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::CancelPayoutRequestRequest& a, const ::tokuly::wallet::v1::CancelPayoutRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CancelPayoutRequestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.payout) obj["payout"] = toJsonValue(*value.payout);
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CancelPayoutRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payout")) fromJsonValue(json["payout"], out.payout);
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
}
inline bool operator==(const ::tokuly::wallet::v1::CancelPayoutRequestResponse& a, const ::tokuly::wallet::v1::CancelPayoutRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::CancelPayoutRequestResponse& a, const ::tokuly::wallet::v1::CancelPayoutRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CancelPurchaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.purchase_id.empty()) obj["purchaseId"] = toJsonValue(value.purchase_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CancelPurchaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purchaseId")) fromJsonValue(json["purchaseId"], out.purchase_id);
}
inline bool operator==(const ::tokuly::wallet::v1::CancelPurchaseRequest& a, const ::tokuly::wallet::v1::CancelPurchaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::CancelPurchaseRequest& a, const ::tokuly::wallet::v1::CancelPurchaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CancelPurchaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.purchase) obj["purchase"] = toJsonValue(*value.purchase);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CancelPurchaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purchase")) fromJsonValue(json["purchase"], out.purchase);
}
inline bool operator==(const ::tokuly::wallet::v1::CancelPurchaseResponse& a, const ::tokuly::wallet::v1::CancelPurchaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::CancelPurchaseResponse& a, const ::tokuly::wallet::v1::CancelPurchaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ClaimDailyBonusRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ClaimDailyBonusRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::wallet::v1::ClaimDailyBonusRequest& a, const ::tokuly::wallet::v1::ClaimDailyBonusRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ClaimDailyBonusRequest& a, const ::tokuly::wallet::v1::ClaimDailyBonusRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ClaimDailyBonusResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.bonus) obj["bonus"] = toJsonValue(*value.bonus);
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ClaimDailyBonusResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("bonus")) fromJsonValue(json["bonus"], out.bonus);
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
}
inline bool operator==(const ::tokuly::wallet::v1::ClaimDailyBonusResponse& a, const ::tokuly::wallet::v1::ClaimDailyBonusResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ClaimDailyBonusResponse& a, const ::tokuly::wallet::v1::ClaimDailyBonusResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::CoinPackage& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.sku.empty()) obj["sku"] = toJsonValue(value.sku);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.bonus_coins != 0) obj["bonusCoins"] = toJsonValue(value.bonus_coins);
  if (value.price_minor != 0) obj["priceMinor"] = toJsonValue(value.price_minor);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (static_cast<int32_t>(value.badge) != 0) obj["badge"] = toJsonValue(value.badge);
  if (value.sort_order != 0) obj["sortOrder"] = toJsonValue(value.sort_order);
  if (value.active != 0) obj["active"] = toJsonValue(value.active);
  if (value.available_from.seconds != 0 || value.available_from.nanos != 0) obj["availableFrom"] = toJsonValue(value.available_from);
  if (value.available_until.seconds != 0 || value.available_until.nanos != 0) obj["availableUntil"] = toJsonValue(value.available_until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::CoinPackage& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("sku")) fromJsonValue(json["sku"], out.sku);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("bonusCoins")) fromJsonValue(json["bonusCoins"], out.bonus_coins);
  if (json.contains("priceMinor")) fromJsonValue(json["priceMinor"], out.price_minor);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("badge")) fromJsonValue(json["badge"], out.badge);
  if (json.contains("sortOrder")) fromJsonValue(json["sortOrder"], out.sort_order);
  if (json.contains("active")) fromJsonValue(json["active"], out.active);
  if (json.contains("availableFrom")) fromJsonValue(json["availableFrom"], out.available_from);
  if (json.contains("availableUntil")) fromJsonValue(json["availableUntil"], out.available_until);
}
inline bool operator==(const ::tokuly::wallet::v1::CoinPackage& a, const ::tokuly::wallet::v1::CoinPackage& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::CoinPackage& a, const ::tokuly::wallet::v1::CoinPackage& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ConfirmPurchaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.purchase_id.empty()) obj["purchaseId"] = toJsonValue(value.purchase_id);
  if (!value.provider_proof.empty()) obj["providerProof"] = toJsonValue(value.provider_proof);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ConfirmPurchaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purchaseId")) fromJsonValue(json["purchaseId"], out.purchase_id);
  if (json.contains("providerProof")) fromJsonValue(json["providerProof"], out.provider_proof);
}
inline bool operator==(const ::tokuly::wallet::v1::ConfirmPurchaseRequest& a, const ::tokuly::wallet::v1::ConfirmPurchaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ConfirmPurchaseRequest& a, const ::tokuly::wallet::v1::ConfirmPurchaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ConfirmPurchaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.purchase) obj["purchase"] = toJsonValue(*value.purchase);
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ConfirmPurchaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purchase")) fromJsonValue(json["purchase"], out.purchase);
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
}
inline bool operator==(const ::tokuly::wallet::v1::ConfirmPurchaseResponse& a, const ::tokuly::wallet::v1::ConfirmPurchaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ConfirmPurchaseResponse& a, const ::tokuly::wallet::v1::ConfirmPurchaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::DailyBonus& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.claimable != 0) obj["claimable"] = toJsonValue(value.claimable);
  if (value.streak != 0) obj["streak"] = toJsonValue(value.streak);
  if (value.next_coins != 0) obj["nextCoins"] = toJsonValue(value.next_coins);
  if (value.next_cycle_day != 0) obj["nextCycleDay"] = toJsonValue(value.next_cycle_day);
  if (value.next_claim_at.seconds != 0 || value.next_claim_at.nanos != 0) obj["nextClaimAt"] = toJsonValue(value.next_claim_at);
  if (!value.cycle.empty()) obj["cycle"] = toJsonValue(value.cycle);
  if (value.longest_streak != 0) obj["longestStreak"] = toJsonValue(value.longest_streak);
  if (value.total_claims != 0) obj["totalClaims"] = toJsonValue(value.total_claims);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::DailyBonus& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("claimable")) fromJsonValue(json["claimable"], out.claimable);
  if (json.contains("streak")) fromJsonValue(json["streak"], out.streak);
  if (json.contains("nextCoins")) fromJsonValue(json["nextCoins"], out.next_coins);
  if (json.contains("nextCycleDay")) fromJsonValue(json["nextCycleDay"], out.next_cycle_day);
  if (json.contains("nextClaimAt")) fromJsonValue(json["nextClaimAt"], out.next_claim_at);
  if (json.contains("cycle")) fromJsonValue(json["cycle"], out.cycle);
  if (json.contains("longestStreak")) fromJsonValue(json["longestStreak"], out.longest_streak);
  if (json.contains("totalClaims")) fromJsonValue(json["totalClaims"], out.total_claims);
}
inline bool operator==(const ::tokuly::wallet::v1::DailyBonus& a, const ::tokuly::wallet::v1::DailyBonus& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::DailyBonus& a, const ::tokuly::wallet::v1::DailyBonus& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::EarningsByReason& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (value.totals) obj["totals"] = toJsonValue(*value.totals);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EarningsByReason& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("totals")) fromJsonValue(json["totals"], out.totals);
}
inline bool operator==(const ::tokuly::wallet::v1::EarningsByReason& a, const ::tokuly::wallet::v1::EarningsByReason& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::EarningsByReason& a, const ::tokuly::wallet::v1::EarningsByReason& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::EarningsPoint& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.period_start.seconds != 0 || value.period_start.nanos != 0) obj["periodStart"] = toJsonValue(value.period_start);
  if (value.totals) obj["totals"] = toJsonValue(*value.totals);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EarningsPoint& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("periodStart")) fromJsonValue(json["periodStart"], out.period_start);
  if (json.contains("totals")) fromJsonValue(json["totals"], out.totals);
}
inline bool operator==(const ::tokuly::wallet::v1::EarningsPoint& a, const ::tokuly::wallet::v1::EarningsPoint& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::EarningsPoint& a, const ::tokuly::wallet::v1::EarningsPoint& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::EarningsTotals& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.gross != 0) obj["gross"] = toJsonValue(value.gross);
  if (value.fee != 0) obj["fee"] = toJsonValue(value.fee);
  if (value.net != 0) obj["net"] = toJsonValue(value.net);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::EarningsTotals& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("gross")) fromJsonValue(json["gross"], out.gross);
  if (json.contains("fee")) fromJsonValue(json["fee"], out.fee);
  if (json.contains("net")) fromJsonValue(json["net"], out.net);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::wallet::v1::EarningsTotals& a, const ::tokuly::wallet::v1::EarningsTotals& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::EarningsTotals& a, const ::tokuly::wallet::v1::EarningsTotals& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetBalanceRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetBalanceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::wallet::v1::GetBalanceRequest& a, const ::tokuly::wallet::v1::GetBalanceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetBalanceRequest& a, const ::tokuly::wallet::v1::GetBalanceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetBalanceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetBalanceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
}
inline bool operator==(const ::tokuly::wallet::v1::GetBalanceResponse& a, const ::tokuly::wallet::v1::GetBalanceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetBalanceResponse& a, const ::tokuly::wallet::v1::GetBalanceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetDailyBonusRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetDailyBonusRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::wallet::v1::GetDailyBonusRequest& a, const ::tokuly::wallet::v1::GetDailyBonusRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetDailyBonusRequest& a, const ::tokuly::wallet::v1::GetDailyBonusRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetDailyBonusResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.bonus) obj["bonus"] = toJsonValue(*value.bonus);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetDailyBonusResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bonus")) fromJsonValue(json["bonus"], out.bonus);
}
inline bool operator==(const ::tokuly::wallet::v1::GetDailyBonusResponse& a, const ::tokuly::wallet::v1::GetDailyBonusResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetDailyBonusResponse& a, const ::tokuly::wallet::v1::GetDailyBonusResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetEarningsSummaryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  if (static_cast<int32_t>(value.bucket) != 0) obj["bucket"] = toJsonValue(value.bucket);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetEarningsSummaryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("bucket")) fromJsonValue(json["bucket"], out.bucket);
}
inline bool operator==(const ::tokuly::wallet::v1::GetEarningsSummaryRequest& a, const ::tokuly::wallet::v1::GetEarningsSummaryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetEarningsSummaryRequest& a, const ::tokuly::wallet::v1::GetEarningsSummaryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetEarningsSummaryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  if (value.pending_payout != 0) obj["pendingPayout"] = toJsonValue(value.pending_payout);
  if (value.lifetime_earned != 0) obj["lifetimeEarned"] = toJsonValue(value.lifetime_earned);
  if (value.lifetime_paid_out != 0) obj["lifetimePaidOut"] = toJsonValue(value.lifetime_paid_out);
  if (value.period) obj["period"] = toJsonValue(*value.period);
  if (!value.by_reason.empty()) obj["byReason"] = toJsonValue(value.by_reason);
  if (!value.series.empty()) obj["series"] = toJsonValue(value.series);
  if (value.payout_terms) obj["payoutTerms"] = toJsonValue(*value.payout_terms);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetEarningsSummaryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
  if (json.contains("pendingPayout")) fromJsonValue(json["pendingPayout"], out.pending_payout);
  if (json.contains("lifetimeEarned")) fromJsonValue(json["lifetimeEarned"], out.lifetime_earned);
  if (json.contains("lifetimePaidOut")) fromJsonValue(json["lifetimePaidOut"], out.lifetime_paid_out);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("byReason")) fromJsonValue(json["byReason"], out.by_reason);
  if (json.contains("series")) fromJsonValue(json["series"], out.series);
  if (json.contains("payoutTerms")) fromJsonValue(json["payoutTerms"], out.payout_terms);
}
inline bool operator==(const ::tokuly::wallet::v1::GetEarningsSummaryResponse& a, const ::tokuly::wallet::v1::GetEarningsSummaryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetEarningsSummaryResponse& a, const ::tokuly::wallet::v1::GetEarningsSummaryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetPayoutRequestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.payout_id.empty()) obj["payoutId"] = toJsonValue(value.payout_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetPayoutRequestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payoutId")) fromJsonValue(json["payoutId"], out.payout_id);
}
inline bool operator==(const ::tokuly::wallet::v1::GetPayoutRequestRequest& a, const ::tokuly::wallet::v1::GetPayoutRequestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetPayoutRequestRequest& a, const ::tokuly::wallet::v1::GetPayoutRequestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetPayoutRequestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.payout) obj["payout"] = toJsonValue(*value.payout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetPayoutRequestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payout")) fromJsonValue(json["payout"], out.payout);
}
inline bool operator==(const ::tokuly::wallet::v1::GetPayoutRequestResponse& a, const ::tokuly::wallet::v1::GetPayoutRequestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetPayoutRequestResponse& a, const ::tokuly::wallet::v1::GetPayoutRequestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetPurchaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.purchase_id.empty()) obj["purchaseId"] = toJsonValue(value.purchase_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetPurchaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purchaseId")) fromJsonValue(json["purchaseId"], out.purchase_id);
}
inline bool operator==(const ::tokuly::wallet::v1::GetPurchaseRequest& a, const ::tokuly::wallet::v1::GetPurchaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetPurchaseRequest& a, const ::tokuly::wallet::v1::GetPurchaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetPurchaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.purchase) obj["purchase"] = toJsonValue(*value.purchase);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetPurchaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purchase")) fromJsonValue(json["purchase"], out.purchase);
}
inline bool operator==(const ::tokuly::wallet::v1::GetPurchaseResponse& a, const ::tokuly::wallet::v1::GetPurchaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetPurchaseResponse& a, const ::tokuly::wallet::v1::GetPurchaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetSpendingLimitRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetSpendingLimitRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::wallet::v1::GetSpendingLimitRequest& a, const ::tokuly::wallet::v1::GetSpendingLimitRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetSpendingLimitRequest& a, const ::tokuly::wallet::v1::GetSpendingLimitRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetSpendingLimitResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit) obj["limit"] = toJsonValue(*value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetSpendingLimitResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::wallet::v1::GetSpendingLimitResponse& a, const ::tokuly::wallet::v1::GetSpendingLimitResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetSpendingLimitResponse& a, const ::tokuly::wallet::v1::GetSpendingLimitResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetUserWalletRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetUserWalletRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::wallet::v1::GetUserWalletRequest& a, const ::tokuly::wallet::v1::GetUserWalletRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetUserWalletRequest& a, const ::tokuly::wallet::v1::GetUserWalletRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::GetUserWalletResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  if (value.pending_payout != 0) obj["pendingPayout"] = toJsonValue(value.pending_payout);
  if (value.lifetime_earned != 0) obj["lifetimeEarned"] = toJsonValue(value.lifetime_earned);
  if (value.lifetime_paid_out != 0) obj["lifetimePaidOut"] = toJsonValue(value.lifetime_paid_out);
  if (value.lifetime_purchased != 0) obj["lifetimePurchased"] = toJsonValue(value.lifetime_purchased);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::GetUserWalletResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
  if (json.contains("pendingPayout")) fromJsonValue(json["pendingPayout"], out.pending_payout);
  if (json.contains("lifetimeEarned")) fromJsonValue(json["lifetimeEarned"], out.lifetime_earned);
  if (json.contains("lifetimePaidOut")) fromJsonValue(json["lifetimePaidOut"], out.lifetime_paid_out);
  if (json.contains("lifetimePurchased")) fromJsonValue(json["lifetimePurchased"], out.lifetime_purchased);
}
inline bool operator==(const ::tokuly::wallet::v1::GetUserWalletResponse& a, const ::tokuly::wallet::v1::GetUserWalletResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::GetUserWalletResponse& a, const ::tokuly::wallet::v1::GetUserWalletResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::LedgerEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.coins_delta != 0) obj["coinsDelta"] = toJsonValue(value.coins_delta);
  if (value.earnings_delta != 0) obj["earningsDelta"] = toJsonValue(value.earnings_delta);
  if (value.amount != 0) obj["amount"] = toJsonValue(value.amount);
  if (value.fee != 0) obj["fee"] = toJsonValue(value.fee);
  if (value.counterpart) obj["counterpart"] = toJsonValue(*value.counterpart);
  if (value.refunded != 0) obj["refunded"] = toJsonValue(value.refunded);
  if (!value.refund_of_entry_id.empty()) obj["refundOfEntryId"] = toJsonValue(value.refund_of_entry_id);
  if (!value.memo_json.empty()) obj["memoJson"] = toJsonValue(value.memo_json);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.counterpart_hidden != 0) obj["counterpartHidden"] = toJsonValue(value.counterpart_hidden);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::LedgerEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("coinsDelta")) fromJsonValue(json["coinsDelta"], out.coins_delta);
  if (json.contains("earningsDelta")) fromJsonValue(json["earningsDelta"], out.earnings_delta);
  if (json.contains("amount")) fromJsonValue(json["amount"], out.amount);
  if (json.contains("fee")) fromJsonValue(json["fee"], out.fee);
  if (json.contains("counterpart")) fromJsonValue(json["counterpart"], out.counterpart);
  if (json.contains("refunded")) fromJsonValue(json["refunded"], out.refunded);
  if (json.contains("refundOfEntryId")) fromJsonValue(json["refundOfEntryId"], out.refund_of_entry_id);
  if (json.contains("memoJson")) fromJsonValue(json["memoJson"], out.memo_json);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("counterpartHidden")) fromJsonValue(json["counterpartHidden"], out.counterpart_hidden);
}
inline bool operator==(const ::tokuly::wallet::v1::LedgerEntry& a, const ::tokuly::wallet::v1::LedgerEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::LedgerEntry& a, const ::tokuly::wallet::v1::LedgerEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListAdjustmentsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListAdjustmentsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListAdjustmentsRequest& a, const ::tokuly::wallet::v1::ListAdjustmentsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListAdjustmentsRequest& a, const ::tokuly::wallet::v1::ListAdjustmentsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListAdjustmentsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.adjustments.empty()) obj["adjustments"] = toJsonValue(value.adjustments);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListAdjustmentsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("adjustments")) fromJsonValue(json["adjustments"], out.adjustments);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListAdjustmentsResponse& a, const ::tokuly::wallet::v1::ListAdjustmentsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListAdjustmentsResponse& a, const ::tokuly::wallet::v1::ListAdjustmentsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListAllCoinPackagesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& a, const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& a, const ::tokuly::wallet::v1::ListAllCoinPackagesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.packages.empty()) obj["packages"] = toJsonValue(value.packages);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListAllCoinPackagesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packages")) fromJsonValue(json["packages"], out.packages);
}
inline bool operator==(const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& a, const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& a, const ::tokuly::wallet::v1::ListAllCoinPackagesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListCoinPackagesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListCoinPackagesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::wallet::v1::ListCoinPackagesRequest& a, const ::tokuly::wallet::v1::ListCoinPackagesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListCoinPackagesRequest& a, const ::tokuly::wallet::v1::ListCoinPackagesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListCoinPackagesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.packages.empty()) obj["packages"] = toJsonValue(value.packages);
  if (!value.providers.empty()) obj["providers"] = toJsonValue(value.providers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListCoinPackagesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packages")) fromJsonValue(json["packages"], out.packages);
  if (json.contains("providers")) fromJsonValue(json["providers"], out.providers);
}
inline bool operator==(const ::tokuly::wallet::v1::ListCoinPackagesResponse& a, const ::tokuly::wallet::v1::ListCoinPackagesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListCoinPackagesResponse& a, const ::tokuly::wallet::v1::ListCoinPackagesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListLedgerEntriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.account) != 0) obj["account"] = toJsonValue(value.account);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListLedgerEntriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("account")) fromJsonValue(json["account"], out.account);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListLedgerEntriesRequest& a, const ::tokuly::wallet::v1::ListLedgerEntriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListLedgerEntriesRequest& a, const ::tokuly::wallet::v1::ListLedgerEntriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListLedgerEntriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListLedgerEntriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListLedgerEntriesResponse& a, const ::tokuly::wallet::v1::ListLedgerEntriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListLedgerEntriesResponse& a, const ::tokuly::wallet::v1::ListLedgerEntriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPayoutQueueRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPayoutQueueRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListPayoutQueueRequest& a, const ::tokuly::wallet::v1::ListPayoutQueueRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListPayoutQueueRequest& a, const ::tokuly::wallet::v1::ListPayoutQueueRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPayoutQueueResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.payouts.empty()) obj["payouts"] = toJsonValue(value.payouts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.pending_count != 0) obj["pendingCount"] = toJsonValue(value.pending_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPayoutQueueResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payouts")) fromJsonValue(json["payouts"], out.payouts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("pendingCount")) fromJsonValue(json["pendingCount"], out.pending_count);
}
inline bool operator==(const ::tokuly::wallet::v1::ListPayoutQueueResponse& a, const ::tokuly::wallet::v1::ListPayoutQueueResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListPayoutQueueResponse& a, const ::tokuly::wallet::v1::ListPayoutQueueResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPayoutRequestsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPayoutRequestsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListPayoutRequestsRequest& a, const ::tokuly::wallet::v1::ListPayoutRequestsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListPayoutRequestsRequest& a, const ::tokuly::wallet::v1::ListPayoutRequestsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPayoutRequestsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.payouts.empty()) obj["payouts"] = toJsonValue(value.payouts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPayoutRequestsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payouts")) fromJsonValue(json["payouts"], out.payouts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListPayoutRequestsResponse& a, const ::tokuly::wallet::v1::ListPayoutRequestsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListPayoutRequestsResponse& a, const ::tokuly::wallet::v1::ListPayoutRequestsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPurchasesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPurchasesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListPurchasesRequest& a, const ::tokuly::wallet::v1::ListPurchasesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListPurchasesRequest& a, const ::tokuly::wallet::v1::ListPurchasesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListPurchasesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.purchases.empty()) obj["purchases"] = toJsonValue(value.purchases);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListPurchasesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purchases")) fromJsonValue(json["purchases"], out.purchases);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListPurchasesResponse& a, const ::tokuly::wallet::v1::ListPurchasesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListPurchasesResponse& a, const ::tokuly::wallet::v1::ListPurchasesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.account) != 0) obj["account"] = toJsonValue(value.account);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("account")) fromJsonValue(json["account"], out.account);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& a, const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& a, const ::tokuly::wallet::v1::ListUserLedgerEntriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& a, const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& a, const ::tokuly::wallet::v1::ListUserLedgerEntriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::MarkPayoutPaidRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.payout_id.empty()) obj["payoutId"] = toJsonValue(value.payout_id);
  if (!value.payment_reference.empty()) obj["paymentReference"] = toJsonValue(value.payment_reference);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::MarkPayoutPaidRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payoutId")) fromJsonValue(json["payoutId"], out.payout_id);
  if (json.contains("paymentReference")) fromJsonValue(json["paymentReference"], out.payment_reference);
}
inline bool operator==(const ::tokuly::wallet::v1::MarkPayoutPaidRequest& a, const ::tokuly::wallet::v1::MarkPayoutPaidRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::MarkPayoutPaidRequest& a, const ::tokuly::wallet::v1::MarkPayoutPaidRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::MarkPayoutPaidResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.payout) obj["payout"] = toJsonValue(*value.payout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::MarkPayoutPaidResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payout")) fromJsonValue(json["payout"], out.payout);
}
inline bool operator==(const ::tokuly::wallet::v1::MarkPayoutPaidResponse& a, const ::tokuly::wallet::v1::MarkPayoutPaidResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::MarkPayoutPaidResponse& a, const ::tokuly::wallet::v1::MarkPayoutPaidResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::PayoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.payout_minor != 0) obj["payoutMinor"] = toJsonValue(value.payout_minor);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (static_cast<int32_t>(value.method) != 0) obj["method"] = toJsonValue(value.method);
  if (!value.destination.empty()) obj["destination"] = toJsonValue(value.destination);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (!value.review_note.empty()) obj["reviewNote"] = toJsonValue(value.review_note);
  if (!value.payment_reference.empty()) obj["paymentReference"] = toJsonValue(value.payment_reference);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.reviewed_at.seconds != 0 || value.reviewed_at.nanos != 0) obj["reviewedAt"] = toJsonValue(value.reviewed_at);
  if (value.paid_at.seconds != 0 || value.paid_at.nanos != 0) obj["paidAt"] = toJsonValue(value.paid_at);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.reviewer) obj["reviewer"] = toJsonValue(*value.reviewer);
  if (value.user_suspended != 0) obj["userSuspended"] = toJsonValue(value.user_suspended);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PayoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("payoutMinor")) fromJsonValue(json["payoutMinor"], out.payout_minor);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("method")) fromJsonValue(json["method"], out.method);
  if (json.contains("destination")) fromJsonValue(json["destination"], out.destination);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("reviewNote")) fromJsonValue(json["reviewNote"], out.review_note);
  if (json.contains("paymentReference")) fromJsonValue(json["paymentReference"], out.payment_reference);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("reviewedAt")) fromJsonValue(json["reviewedAt"], out.reviewed_at);
  if (json.contains("paidAt")) fromJsonValue(json["paidAt"], out.paid_at);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("reviewer")) fromJsonValue(json["reviewer"], out.reviewer);
  if (json.contains("userSuspended")) fromJsonValue(json["userSuspended"], out.user_suspended);
}
inline bool operator==(const ::tokuly::wallet::v1::PayoutRequest& a, const ::tokuly::wallet::v1::PayoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::PayoutRequest& a, const ::tokuly::wallet::v1::PayoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::PayoutTerms& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.min_coins != 0) obj["minCoins"] = toJsonValue(value.min_coins);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (value.minor_per_100_coins != 0) obj["minorPer100Coins"] = toJsonValue(value.minor_per_100_coins);
  if (value.platform_fee_percent != 0) obj["platformFeePercent"] = toJsonValue(value.platform_fee_percent);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::PayoutTerms& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("minCoins")) fromJsonValue(json["minCoins"], out.min_coins);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("minorPer100Coins")) fromJsonValue(json["minorPer100Coins"], out.minor_per_100_coins);
  if (json.contains("platformFeePercent")) fromJsonValue(json["platformFeePercent"], out.platform_fee_percent);
}
inline bool operator==(const ::tokuly::wallet::v1::PayoutTerms& a, const ::tokuly::wallet::v1::PayoutTerms& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::PayoutTerms& a, const ::tokuly::wallet::v1::PayoutTerms& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::Purchase& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (!value.package_id.empty()) obj["packageId"] = toJsonValue(value.package_id);
  if (!value.sku.empty()) obj["sku"] = toJsonValue(value.sku);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.bonus_coins != 0) obj["bonusCoins"] = toJsonValue(value.bonus_coins);
  if (value.price_minor != 0) obj["priceMinor"] = toJsonValue(value.price_minor);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  if (!value.checkout_url.empty()) obj["checkoutUrl"] = toJsonValue(value.checkout_url);
  if (!value.failure_reason.empty()) obj["failureReason"] = toJsonValue(value.failure_reason);
  if (!value.entry_id.empty()) obj["entryId"] = toJsonValue(value.entry_id);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.completed_at.seconds != 0 || value.completed_at.nanos != 0) obj["completedAt"] = toJsonValue(value.completed_at);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::Purchase& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("packageId")) fromJsonValue(json["packageId"], out.package_id);
  if (json.contains("sku")) fromJsonValue(json["sku"], out.sku);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("bonusCoins")) fromJsonValue(json["bonusCoins"], out.bonus_coins);
  if (json.contains("priceMinor")) fromJsonValue(json["priceMinor"], out.price_minor);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("checkoutUrl")) fromJsonValue(json["checkoutUrl"], out.checkout_url);
  if (json.contains("failureReason")) fromJsonValue(json["failureReason"], out.failure_reason);
  if (json.contains("entryId")) fromJsonValue(json["entryId"], out.entry_id);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("completedAt")) fromJsonValue(json["completedAt"], out.completed_at);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::wallet::v1::Purchase& a, const ::tokuly::wallet::v1::Purchase& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::Purchase& a, const ::tokuly::wallet::v1::Purchase& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::RejectPayoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.payout_id.empty()) obj["payoutId"] = toJsonValue(value.payout_id);
  if (!value.review_note.empty()) obj["reviewNote"] = toJsonValue(value.review_note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::RejectPayoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payoutId")) fromJsonValue(json["payoutId"], out.payout_id);
  if (json.contains("reviewNote")) fromJsonValue(json["reviewNote"], out.review_note);
}
inline bool operator==(const ::tokuly::wallet::v1::RejectPayoutRequest& a, const ::tokuly::wallet::v1::RejectPayoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::RejectPayoutRequest& a, const ::tokuly::wallet::v1::RejectPayoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::RejectPayoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.payout) obj["payout"] = toJsonValue(*value.payout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::RejectPayoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payout")) fromJsonValue(json["payout"], out.payout);
}
inline bool operator==(const ::tokuly::wallet::v1::RejectPayoutResponse& a, const ::tokuly::wallet::v1::RejectPayoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::RejectPayoutResponse& a, const ::tokuly::wallet::v1::RejectPayoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::RequestPayoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (static_cast<int32_t>(value.method) != 0) obj["method"] = toJsonValue(value.method);
  if (!value.destination.empty()) obj["destination"] = toJsonValue(value.destination);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (!value.idempotency_key.empty()) obj["idempotencyKey"] = toJsonValue(value.idempotency_key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::RequestPayoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("method")) fromJsonValue(json["method"], out.method);
  if (json.contains("destination")) fromJsonValue(json["destination"], out.destination);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("idempotencyKey")) fromJsonValue(json["idempotencyKey"], out.idempotency_key);
}
inline bool operator==(const ::tokuly::wallet::v1::RequestPayoutRequest& a, const ::tokuly::wallet::v1::RequestPayoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::RequestPayoutRequest& a, const ::tokuly::wallet::v1::RequestPayoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::RequestPayoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.payout) obj["payout"] = toJsonValue(*value.payout);
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::RequestPayoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("payout")) fromJsonValue(json["payout"], out.payout);
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
}
inline bool operator==(const ::tokuly::wallet::v1::RequestPayoutResponse& a, const ::tokuly::wallet::v1::RequestPayoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::RequestPayoutResponse& a, const ::tokuly::wallet::v1::RequestPayoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SaveCoinPackageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.package) obj["package"] = toJsonValue(*value.package);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SaveCoinPackageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("package")) fromJsonValue(json["package"], out.package);
}
inline bool operator==(const ::tokuly::wallet::v1::SaveCoinPackageRequest& a, const ::tokuly::wallet::v1::SaveCoinPackageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::SaveCoinPackageRequest& a, const ::tokuly::wallet::v1::SaveCoinPackageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SaveCoinPackageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.package) obj["package"] = toJsonValue(*value.package);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SaveCoinPackageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("package")) fromJsonValue(json["package"], out.package);
}
inline bool operator==(const ::tokuly::wallet::v1::SaveCoinPackageResponse& a, const ::tokuly::wallet::v1::SaveCoinPackageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::SaveCoinPackageResponse& a, const ::tokuly::wallet::v1::SaveCoinPackageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SetSpendingLimitRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit_yen) obj["limitYen"] = toJsonValue(*value.limit_yen);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SetSpendingLimitRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limitYen")) fromJsonValue(json["limitYen"], out.limit_yen);
}
inline bool operator==(const ::tokuly::wallet::v1::SetSpendingLimitRequest& a, const ::tokuly::wallet::v1::SetSpendingLimitRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::SetSpendingLimitRequest& a, const ::tokuly::wallet::v1::SetSpendingLimitRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SetSpendingLimitResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit) obj["limit"] = toJsonValue(*value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SetSpendingLimitResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::wallet::v1::SetSpendingLimitResponse& a, const ::tokuly::wallet::v1::SetSpendingLimitResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::SetSpendingLimitResponse& a, const ::tokuly::wallet::v1::SetSpendingLimitResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::SpendingLimit& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.ceiling_yen) obj["ceilingYen"] = toJsonValue(*value.ceiling_yen);
  if (value.own_limit_yen) obj["ownLimitYen"] = toJsonValue(*value.own_limit_yen);
  if (value.limit_yen) obj["limitYen"] = toJsonValue(*value.limit_yen);
  if (value.spent_yen != 0) obj["spentYen"] = toJsonValue(value.spent_yen);
  if (value.remaining_yen) obj["remainingYen"] = toJsonValue(*value.remaining_yen);
  if (value.resets_at.seconds != 0 || value.resets_at.nanos != 0) obj["resetsAt"] = toJsonValue(value.resets_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::SpendingLimit& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("ceilingYen")) fromJsonValue(json["ceilingYen"], out.ceiling_yen);
  if (json.contains("ownLimitYen")) fromJsonValue(json["ownLimitYen"], out.own_limit_yen);
  if (json.contains("limitYen")) fromJsonValue(json["limitYen"], out.limit_yen);
  if (json.contains("spentYen")) fromJsonValue(json["spentYen"], out.spent_yen);
  if (json.contains("remainingYen")) fromJsonValue(json["remainingYen"], out.remaining_yen);
  if (json.contains("resetsAt")) fromJsonValue(json["resetsAt"], out.resets_at);
}
inline bool operator==(const ::tokuly::wallet::v1::SpendingLimit& a, const ::tokuly::wallet::v1::SpendingLimit& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::SpendingLimit& a, const ::tokuly::wallet::v1::SpendingLimit& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::StartPurchaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.package_id.empty()) obj["packageId"] = toJsonValue(value.package_id);
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  if (!value.idempotency_key.empty()) obj["idempotencyKey"] = toJsonValue(value.idempotency_key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::StartPurchaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packageId")) fromJsonValue(json["packageId"], out.package_id);
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("idempotencyKey")) fromJsonValue(json["idempotencyKey"], out.idempotency_key);
}
inline bool operator==(const ::tokuly::wallet::v1::StartPurchaseRequest& a, const ::tokuly::wallet::v1::StartPurchaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::StartPurchaseRequest& a, const ::tokuly::wallet::v1::StartPurchaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::StartPurchaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.purchase) obj["purchase"] = toJsonValue(*value.purchase);
  if (value.balance) obj["balance"] = toJsonValue(*value.balance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::StartPurchaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purchase")) fromJsonValue(json["purchase"], out.purchase);
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
}
inline bool operator==(const ::tokuly::wallet::v1::StartPurchaseResponse& a, const ::tokuly::wallet::v1::StartPurchaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::StartPurchaseResponse& a, const ::tokuly::wallet::v1::StartPurchaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::wallet::v1::WalletEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::wallet::v1::WalletEvent::Oneof_event_balance_changed>(&value.event)) {
    if (alt->value) obj["balanceChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::wallet::v1::WalletEvent::Oneof_event_purchase_updated>(&value.event)) {
    if (alt->value) obj["purchaseUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::wallet::v1::WalletEvent::Oneof_event_payout_updated>(&value.event)) {
    if (alt->value) obj["payoutUpdated"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::wallet::v1::WalletEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("balanceChanged")) {
    auto tmp = std::make_unique<::tokuly::wallet::v1::BalanceChanged>();
    fromJsonValue(json["balanceChanged"], *tmp);
    out.event = ::tokuly::wallet::v1::WalletEvent::Oneof_event_balance_changed{std::move(tmp)};
  }
  if (json.contains("purchaseUpdated")) {
    auto tmp = std::make_unique<::tokuly::wallet::v1::Purchase>();
    fromJsonValue(json["purchaseUpdated"], *tmp);
    out.event = ::tokuly::wallet::v1::WalletEvent::Oneof_event_purchase_updated{std::move(tmp)};
  }
  if (json.contains("payoutUpdated")) {
    auto tmp = std::make_unique<::tokuly::wallet::v1::PayoutRequest>();
    fromJsonValue(json["payoutUpdated"], *tmp);
    out.event = ::tokuly::wallet::v1::WalletEvent::Oneof_event_payout_updated{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::wallet::v1::WalletEvent& a, const ::tokuly::wallet::v1::WalletEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::wallet::v1::WalletEvent& a, const ::tokuly::wallet::v1::WalletEvent& b) { return !(a == b); }

}  // namespace v1
}  // namespace wallet
}  // namespace tokuly

