// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/stamp/v1/stamp.proto), generator cpp-generate/1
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
namespace stamp {
namespace v1 {
struct AddStampsRequest;
struct AddStampsResponse;
struct ApprovePackRequest;
struct ApprovePackResponse;
struct ClearRecentStampsRequest;
struct ClearRecentStampsResponse;
struct ContextSends;
struct CreatePackRequest;
struct CreatePackResponse;
struct CreatePersonalStampRequest;
struct CreatePersonalStampResponse;
struct CreatorProfile;
struct CutOutSubjectRequest;
struct CutOutSubjectResponse;
struct DailyPackStats;
struct DeletePackRequest;
struct DeletePackResponse;
struct DeletePersonalStampRequest;
struct DeletePersonalStampResponse;
struct FavoriteStampRequest;
struct FavoriteStampResponse;
struct GetCreatorProfileRequest;
struct GetCreatorProfileResponse;
struct GetLibraryRequest;
struct GetLibraryResponse;
struct GetPackRequest;
struct GetPackResponse;
struct GetPackStatsRequest;
struct GetPackStatsResponse;
struct GetStampRequest;
struct GetStampResponse;
struct GetStoreHomeRequest;
struct GetStoreHomeResponse;
struct InstallPackRequest;
struct InstallPackResponse;
struct KeywordList;
struct ListCreatorPacksRequest;
struct ListCreatorPacksResponse;
struct ListFavoriteStampsRequest;
struct ListFavoriteStampsResponse;
struct ListInstalledPacksRequest;
struct ListInstalledPacksResponse;
struct ListMyPacksRequest;
struct ListMyPacksResponse;
struct ListPersonalStampsRequest;
struct ListPersonalStampsResponse;
struct ListPopularTagsRequest;
struct ListPopularTagsResponse;
struct ListPurchasedPacksRequest;
struct ListPurchasedPacksResponse;
struct ListRecentStampsRequest;
struct ListRecentStampsResponse;
struct ListReviewQueueRequest;
struct ListReviewQueueResponse;
struct ListStorePacksRequest;
struct ListStorePacksResponse;
struct ListUsageLogRequest;
struct ListUsageLogResponse;
struct NewStamp;
struct Pack;
struct PackReview;
struct PackSummary;
struct PackViewerState;
struct PurchasePackRequest;
struct PurchasePackResponse;
struct RejectPackRequest;
struct RejectPackResponse;
struct RemoveStampRequest;
struct RemoveStampResponse;
struct ReorderInstalledPacksRequest;
struct ReorderInstalledPacksResponse;
struct ReorderPersonalStampsRequest;
struct ReorderPersonalStampsResponse;
struct ReorderStampsRequest;
struct ReorderStampsResponse;
struct ReviewItem;
struct ReviewRecord;
struct SaveStampRequest;
struct SaveStampResponse;
struct SearchLibraryStampsRequest;
struct SearchLibraryStampsResponse;
struct SearchPacksRequest;
struct SearchPacksResponse;
struct SetCreatorTrustedRequest;
struct SetCreatorTrustedResponse;
struct SetPackFeaturedRequest;
struct SetPackFeaturedResponse;
struct Stamp;
struct StampSends;
struct SubmitPackRequest;
struct SubmitPackResponse;
struct TagCount;
struct TagList;
struct UnfavoriteStampRequest;
struct UnfavoriteStampResponse;
struct UninstallPackRequest;
struct UninstallPackResponse;
struct UnpublishPackRequest;
struct UnpublishPackResponse;
struct UpdatePackRequest;
struct UpdatePackResponse;
struct UpdatePersonalStampRequest;
struct UpdatePersonalStampResponse;
struct UpdateStampRequest;
struct UpdateStampResponse;
struct UsageEntry;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class PackStatus : int32_t {
  PACK_STATUS_UNSPECIFIED = 0,
  PACK_STATUS_DRAFT = 1,
  PACK_STATUS_IN_REVIEW = 2,
  PACK_STATUS_PUBLISHED = 3,
  PACK_STATUS_REJECTED = 4,
  PACK_STATUS_REMOVED = 5,
};

enum class PriceFilter : int32_t {
  PRICE_FILTER_UNSPECIFIED = 0,
  PRICE_FILTER_FREE = 1,
  PRICE_FILTER_PAID = 2,
};

enum class RecentOrder : int32_t {
  RECENT_ORDER_UNSPECIFIED = 0,
  RECENT_ORDER_LAST_USED = 1,
  RECENT_ORDER_MOST_USED = 2,
};

enum class ReviewDecision : int32_t {
  REVIEW_DECISION_UNSPECIFIED = 0,
  REVIEW_DECISION_APPROVED = 1,
  REVIEW_DECISION_REJECTED = 2,
  REVIEW_DECISION_REMOVED = 3,
};

enum class SaveOutcome : int32_t {
  SAVE_OUTCOME_UNSPECIFIED = 0,
  SAVE_OUTCOME_PACK_INSTALLED = 1,
  SAVE_OUTCOME_SAVED_AS_PERSONAL = 2,
  SAVE_OUTCOME_ALREADY_IN_LIBRARY = 3,
  SAVE_OUTCOME_PURCHASE_REQUIRED = 4,
};

enum class StoreSection : int32_t {
  STORE_SECTION_UNSPECIFIED = 0,
  STORE_SECTION_FEATURED = 1,
  STORE_SECTION_NEW = 2,
  STORE_SECTION_POPULAR = 3,
  STORE_SECTION_OFFICIAL = 4,
};

enum class UsageContext : int32_t {
  USAGE_CONTEXT_UNSPECIFIED = 0,
  USAGE_CONTEXT_CHAT = 1,
  USAGE_CONTEXT_LIVE_CHAT = 2,
  USAGE_CONTEXT_COMMENT = 3,
  USAGE_CONTEXT_NOTE = 4,
  USAGE_CONTEXT_MAP = 5,
};

struct AddStampsRequest {
  std::string pack_id{};
  std::vector<std::unique_ptr<::tokuly::stamp::v1::NewStamp>> stamps;
};

struct AddStampsResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct ApprovePackRequest {
  std::string pack_id{};
};

struct ApprovePackResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct ClearRecentStampsRequest {
  std::string stamp_id{};
};

struct ClearRecentStampsResponse {
};

struct ContextSends {
  ::tokuly::stamp::v1::UsageContext context{};
  int64_t sends{};
};

struct CreatePackRequest {
  std::string name{};
  std::string description{};
  std::vector<std::string> tags;
  int32_t price{};
  bool official{};
};

struct CreatePackResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct CreatePersonalStampRequest {
  std::string asset_id{};
  std::string name{};
  std::string emoji{};
  std::vector<std::string> keywords;
};

struct CreatePersonalStampResponse {
  std::unique_ptr<::tokuly::stamp::v1::Stamp> stamp;
};

struct CreatorProfile {
  bool trusted{};
  int32_t pack_count{};
  int32_t published_pack_count{};
  int64_t install_count{};
  int64_t send_count{};
  int64_t sale_count{};
  int64_t earnings{};
  int32_t fee_percent{};
  int32_t max_packs{};
  int32_t max_stamps_per_pack{};
  int32_t min_price{};
  int32_t max_price{};
};

struct CutOutSubjectRequest {
  ::tokuly::Bytes image;
};

struct CutOutSubjectResponse {
  ::tokuly::Bytes mask;
};

struct DailyPackStats {
  std::string date{};
  int64_t sends{};
  int64_t installs{};
  int64_t sales{};
  int64_t earnings{};
};

struct DeletePackRequest {
  std::string pack_id{};
};

struct DeletePackResponse {
};

struct DeletePersonalStampRequest {
  std::string stamp_id{};
};

struct DeletePersonalStampResponse {
};

struct FavoriteStampRequest {
  std::string stamp_id{};
};

struct FavoriteStampResponse {
};

struct GetCreatorProfileRequest {
};

struct GetCreatorProfileResponse {
  std::unique_ptr<::tokuly::stamp::v1::CreatorProfile> profile;
};

struct GetLibraryRequest {
};

struct GetLibraryResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> installed;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::Stamp>> recents;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::Stamp>> favorites;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::Stamp>> personal;
  bool more_installed{};
  bool more_favorites{};
  bool more_personal{};
};

struct GetPackRequest {
  std::string pack_id{};
};

struct GetPackResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct GetPackStatsRequest {
  std::string pack_id{};
  int32_t days{};
};

struct GetPackStatsResponse {
  int64_t install_count{};
  int64_t send_count{};
  int64_t sale_count{};
  int64_t earnings{};
  int64_t like_count{};
  std::vector<std::unique_ptr<::tokuly::stamp::v1::DailyPackStats>> daily;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::ContextSends>> contexts;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::StampSends>> top_stamps;
};

struct GetStampRequest {
  std::string stamp_id{};
};

struct GetStampResponse {
  std::unique_ptr<::tokuly::stamp::v1::Stamp> stamp;
  std::unique_ptr<::tokuly::stamp::v1::PackSummary> pack;
  bool can_save{};
};

struct GetStoreHomeRequest {
};

struct GetStoreHomeResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> featured;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> popular;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> newest;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::TagCount>> tags;
};

struct InstallPackRequest {
  std::string pack_id{};
};

struct InstallPackResponse {
  std::unique_ptr<::tokuly::stamp::v1::PackSummary> pack;
};

struct KeywordList {
  std::vector<std::string> keywords;
};

struct ListCreatorPacksRequest {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListCreatorPacksResponse {
  std::unique_ptr<::tokuly::common::v1::UserSummary> creator;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> packs;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFavoriteStampsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFavoriteStampsResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::Stamp>> stamps;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListInstalledPacksRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListInstalledPacksResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> packs;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMyPacksRequest {
  ::tokuly::stamp::v1::PackStatus status{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  bool official{};
};

struct ListMyPacksResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> packs;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPersonalStampsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPersonalStampsResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::Stamp>> stamps;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPopularTagsRequest {
  int32_t limit{};
};

struct ListPopularTagsResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::TagCount>> tags;
};

struct ListPurchasedPacksRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPurchasedPacksResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> packs;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListRecentStampsRequest {
  ::tokuly::stamp::v1::RecentOrder order{};
  int32_t limit{};
};

struct ListRecentStampsResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::Stamp>> stamps;
};

struct ListReviewQueueRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListReviewQueueResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::ReviewItem>> items;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t pending_count{};
};

struct ListStorePacksRequest {
  ::tokuly::stamp::v1::StoreSection section{};
  std::string tag{};
  ::tokuly::stamp::v1::PriceFilter price{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListStorePacksResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> packs;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListUsageLogRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListUsageLogResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::UsageEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct NewStamp {
  std::string asset_id{};
  std::string name{};
  std::string emoji{};
  std::vector<std::string> keywords;
};

struct Pack {
  std::unique_ptr<::tokuly::stamp::v1::PackSummary> summary;
  std::string description{};
  std::vector<std::unique_ptr<::tokuly::stamp::v1::Stamp>> stamps;
  std::string cover_stamp_id{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
  std::unique_ptr<::tokuly::stamp::v1::PackReview> review;
};

struct PackReview {
  ::tokuly::Timestamp submitted_at{};
  ::tokuly::Timestamp reviewed_at{};
  std::string note{};
  int32_t pending_stamp_count{};
  bool needs_review{};
};

struct PackSummary {
  std::string id{};
  std::string short_id{};
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> cover;
  std::unique_ptr<::tokuly::common::v1::UserSummary> creator;
  bool official{};
  int32_t price{};
  int32_t stamp_count{};
  bool animated{};
  std::vector<std::string> tags;
  ::tokuly::stamp::v1::PackStatus status{};
  bool featured{};
  int64_t install_count{};
  int64_t send_count{};
  int64_t like_count{};
  int64_t comment_count{};
  ::tokuly::Timestamp published_at{};
  std::vector<std::unique_ptr<::tokuly::common::v1::StampRef>> previews;
  std::unique_ptr<::tokuly::stamp::v1::PackViewerState> viewer;
};

struct PackViewerState {
  bool installed{};
  bool owned{};
  bool can_manage{};
  bool usable{};
};

struct PurchasePackRequest {
  std::string pack_id{};
  int32_t expected_price{};
};

struct PurchasePackResponse {
  std::unique_ptr<::tokuly::stamp::v1::PackSummary> pack;
  int32_t charged{};
};

struct RejectPackRequest {
  std::string pack_id{};
  std::string reason{};
};

struct RejectPackResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct RemoveStampRequest {
  std::string stamp_id{};
};

struct RemoveStampResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct ReorderInstalledPacksRequest {
  std::vector<std::string> pack_ids;
};

struct ReorderInstalledPacksResponse {
};

struct ReorderPersonalStampsRequest {
  std::vector<std::string> stamp_ids;
};

struct ReorderPersonalStampsResponse {
};

struct ReorderStampsRequest {
  std::string pack_id{};
  std::vector<std::string> stamp_ids;
};

struct ReorderStampsResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct ReviewItem {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
  std::vector<std::unique_ptr<::tokuly::stamp::v1::ReviewRecord>> history;
};

struct ReviewRecord {
  ::tokuly::stamp::v1::ReviewDecision decision{};
  std::string note{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> moderator;
  ::tokuly::Timestamp decided_at{};
};

struct SaveStampRequest {
  std::string stamp_id{};
};

struct SaveStampResponse {
  ::tokuly::stamp::v1::SaveOutcome outcome{};
  std::unique_ptr<::tokuly::stamp::v1::Stamp> stamp;
  std::unique_ptr<::tokuly::stamp::v1::PackSummary> pack;
};

struct SearchLibraryStampsRequest {
  std::string query{};
  int32_t limit{};
};

struct SearchLibraryStampsResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::Stamp>> stamps;
};

struct SearchPacksRequest {
  std::string query{};
  ::tokuly::stamp::v1::PriceFilter price{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct SearchPacksResponse {
  std::vector<std::unique_ptr<::tokuly::stamp::v1::PackSummary>> packs;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct SetCreatorTrustedRequest {
  std::string user_id{};
  bool trusted{};
};

struct SetCreatorTrustedResponse {
};

struct SetPackFeaturedRequest {
  std::string pack_id{};
  bool featured{};
};

struct SetPackFeaturedResponse {
  std::unique_ptr<::tokuly::stamp::v1::PackSummary> pack;
};

struct Stamp {
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp_ref;
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::string emoji{};
  std::vector<std::string> keywords;
  bool personal{};
  bool favorited{};
  bool usable{};
  bool pending_review{};
  ::tokuly::Timestamp created_at{};
};

struct StampSends {
  std::unique_ptr<::tokuly::stamp::v1::Stamp> stamp;
  int64_t sends{};
};

struct SubmitPackRequest {
  std::string pack_id{};
};

struct SubmitPackResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct TagCount {
  std::string tag{};
  int32_t pack_count{};
};

struct TagList {
  std::vector<std::string> tags;
};

struct UnfavoriteStampRequest {
  std::string stamp_id{};
};

struct UnfavoriteStampResponse {
};

struct UninstallPackRequest {
  std::string pack_id{};
};

struct UninstallPackResponse {
};

struct UnpublishPackRequest {
  std::string pack_id{};
};

struct UnpublishPackResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct UpdatePackRequest {
  std::string pack_id{};
  std::optional<std::string> name;
  std::optional<std::string> description;
  std::unique_ptr<::tokuly::stamp::v1::TagList> tags;
  std::optional<int32_t> price;
  std::optional<std::string> cover_stamp_id;
};

struct UpdatePackResponse {
  std::unique_ptr<::tokuly::stamp::v1::Pack> pack;
};

struct UpdatePersonalStampRequest {
  std::string stamp_id{};
  std::optional<std::string> name;
  std::optional<std::string> emoji;
  std::unique_ptr<::tokuly::stamp::v1::KeywordList> keywords;
};

struct UpdatePersonalStampResponse {
  std::unique_ptr<::tokuly::stamp::v1::Stamp> stamp;
};

struct UpdateStampRequest {
  std::string stamp_id{};
  std::optional<std::string> name;
  std::optional<std::string> emoji;
  std::unique_ptr<::tokuly::stamp::v1::KeywordList> keywords;
};

struct UpdateStampResponse {
  std::unique_ptr<::tokuly::stamp::v1::Stamp> stamp;
};

struct UsageEntry {
  std::string id{};
  std::unique_ptr<::tokuly::stamp::v1::Stamp> stamp;
  ::tokuly::stamp::v1::UsageContext context{};
  ::tokuly::Timestamp sent_at{};
};

inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::PackStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PackStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::PriceFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PriceFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::RecentOrder value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RecentOrder& out);
inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::ReviewDecision value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReviewDecision& out);
inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::SaveOutcome value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SaveOutcome& out);
inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::StoreSection value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::StoreSection& out);
inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::UsageContext value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UsageContext& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::AddStampsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::AddStampsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::AddStampsRequest& a, const ::tokuly::stamp::v1::AddStampsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::AddStampsRequest& a, const ::tokuly::stamp::v1::AddStampsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::AddStampsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::AddStampsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::AddStampsResponse& a, const ::tokuly::stamp::v1::AddStampsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::AddStampsResponse& a, const ::tokuly::stamp::v1::AddStampsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ApprovePackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ApprovePackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ApprovePackRequest& a, const ::tokuly::stamp::v1::ApprovePackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ApprovePackRequest& a, const ::tokuly::stamp::v1::ApprovePackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ApprovePackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ApprovePackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ApprovePackResponse& a, const ::tokuly::stamp::v1::ApprovePackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ApprovePackResponse& a, const ::tokuly::stamp::v1::ApprovePackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ClearRecentStampsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ClearRecentStampsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ClearRecentStampsRequest& a, const ::tokuly::stamp::v1::ClearRecentStampsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ClearRecentStampsRequest& a, const ::tokuly::stamp::v1::ClearRecentStampsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ClearRecentStampsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ClearRecentStampsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ClearRecentStampsResponse& a, const ::tokuly::stamp::v1::ClearRecentStampsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ClearRecentStampsResponse& a, const ::tokuly::stamp::v1::ClearRecentStampsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ContextSends& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ContextSends& out);
inline bool operator==(const ::tokuly::stamp::v1::ContextSends& a, const ::tokuly::stamp::v1::ContextSends& b);
inline bool operator!=(const ::tokuly::stamp::v1::ContextSends& a, const ::tokuly::stamp::v1::ContextSends& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatePackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatePackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::CreatePackRequest& a, const ::tokuly::stamp::v1::CreatePackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::CreatePackRequest& a, const ::tokuly::stamp::v1::CreatePackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatePackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatePackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::CreatePackResponse& a, const ::tokuly::stamp::v1::CreatePackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::CreatePackResponse& a, const ::tokuly::stamp::v1::CreatePackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatePersonalStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatePersonalStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::CreatePersonalStampRequest& a, const ::tokuly::stamp::v1::CreatePersonalStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::CreatePersonalStampRequest& a, const ::tokuly::stamp::v1::CreatePersonalStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatePersonalStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatePersonalStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::CreatePersonalStampResponse& a, const ::tokuly::stamp::v1::CreatePersonalStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::CreatePersonalStampResponse& a, const ::tokuly::stamp::v1::CreatePersonalStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatorProfile& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatorProfile& out);
inline bool operator==(const ::tokuly::stamp::v1::CreatorProfile& a, const ::tokuly::stamp::v1::CreatorProfile& b);
inline bool operator!=(const ::tokuly::stamp::v1::CreatorProfile& a, const ::tokuly::stamp::v1::CreatorProfile& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CutOutSubjectRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CutOutSubjectRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::CutOutSubjectRequest& a, const ::tokuly::stamp::v1::CutOutSubjectRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::CutOutSubjectRequest& a, const ::tokuly::stamp::v1::CutOutSubjectRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CutOutSubjectResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CutOutSubjectResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::CutOutSubjectResponse& a, const ::tokuly::stamp::v1::CutOutSubjectResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::CutOutSubjectResponse& a, const ::tokuly::stamp::v1::CutOutSubjectResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DailyPackStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DailyPackStats& out);
inline bool operator==(const ::tokuly::stamp::v1::DailyPackStats& a, const ::tokuly::stamp::v1::DailyPackStats& b);
inline bool operator!=(const ::tokuly::stamp::v1::DailyPackStats& a, const ::tokuly::stamp::v1::DailyPackStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DeletePackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DeletePackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::DeletePackRequest& a, const ::tokuly::stamp::v1::DeletePackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::DeletePackRequest& a, const ::tokuly::stamp::v1::DeletePackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DeletePackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DeletePackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::DeletePackResponse& a, const ::tokuly::stamp::v1::DeletePackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::DeletePackResponse& a, const ::tokuly::stamp::v1::DeletePackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DeletePersonalStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DeletePersonalStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::DeletePersonalStampRequest& a, const ::tokuly::stamp::v1::DeletePersonalStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::DeletePersonalStampRequest& a, const ::tokuly::stamp::v1::DeletePersonalStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DeletePersonalStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DeletePersonalStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::DeletePersonalStampResponse& a, const ::tokuly::stamp::v1::DeletePersonalStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::DeletePersonalStampResponse& a, const ::tokuly::stamp::v1::DeletePersonalStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::FavoriteStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::FavoriteStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::FavoriteStampRequest& a, const ::tokuly::stamp::v1::FavoriteStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::FavoriteStampRequest& a, const ::tokuly::stamp::v1::FavoriteStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::FavoriteStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::FavoriteStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::FavoriteStampResponse& a, const ::tokuly::stamp::v1::FavoriteStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::FavoriteStampResponse& a, const ::tokuly::stamp::v1::FavoriteStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetCreatorProfileRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetCreatorProfileRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::GetCreatorProfileRequest& a, const ::tokuly::stamp::v1::GetCreatorProfileRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetCreatorProfileRequest& a, const ::tokuly::stamp::v1::GetCreatorProfileRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetCreatorProfileResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetCreatorProfileResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::GetCreatorProfileResponse& a, const ::tokuly::stamp::v1::GetCreatorProfileResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetCreatorProfileResponse& a, const ::tokuly::stamp::v1::GetCreatorProfileResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetLibraryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetLibraryRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::GetLibraryRequest& a, const ::tokuly::stamp::v1::GetLibraryRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetLibraryRequest& a, const ::tokuly::stamp::v1::GetLibraryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetLibraryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetLibraryResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::GetLibraryResponse& a, const ::tokuly::stamp::v1::GetLibraryResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetLibraryResponse& a, const ::tokuly::stamp::v1::GetLibraryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetPackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetPackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::GetPackRequest& a, const ::tokuly::stamp::v1::GetPackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetPackRequest& a, const ::tokuly::stamp::v1::GetPackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetPackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetPackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::GetPackResponse& a, const ::tokuly::stamp::v1::GetPackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetPackResponse& a, const ::tokuly::stamp::v1::GetPackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetPackStatsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetPackStatsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::GetPackStatsRequest& a, const ::tokuly::stamp::v1::GetPackStatsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetPackStatsRequest& a, const ::tokuly::stamp::v1::GetPackStatsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetPackStatsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetPackStatsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::GetPackStatsResponse& a, const ::tokuly::stamp::v1::GetPackStatsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetPackStatsResponse& a, const ::tokuly::stamp::v1::GetPackStatsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::GetStampRequest& a, const ::tokuly::stamp::v1::GetStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetStampRequest& a, const ::tokuly::stamp::v1::GetStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::GetStampResponse& a, const ::tokuly::stamp::v1::GetStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetStampResponse& a, const ::tokuly::stamp::v1::GetStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetStoreHomeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetStoreHomeRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::GetStoreHomeRequest& a, const ::tokuly::stamp::v1::GetStoreHomeRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetStoreHomeRequest& a, const ::tokuly::stamp::v1::GetStoreHomeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetStoreHomeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetStoreHomeResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::GetStoreHomeResponse& a, const ::tokuly::stamp::v1::GetStoreHomeResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::GetStoreHomeResponse& a, const ::tokuly::stamp::v1::GetStoreHomeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::InstallPackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::InstallPackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::InstallPackRequest& a, const ::tokuly::stamp::v1::InstallPackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::InstallPackRequest& a, const ::tokuly::stamp::v1::InstallPackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::InstallPackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::InstallPackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::InstallPackResponse& a, const ::tokuly::stamp::v1::InstallPackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::InstallPackResponse& a, const ::tokuly::stamp::v1::InstallPackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::KeywordList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::KeywordList& out);
inline bool operator==(const ::tokuly::stamp::v1::KeywordList& a, const ::tokuly::stamp::v1::KeywordList& b);
inline bool operator!=(const ::tokuly::stamp::v1::KeywordList& a, const ::tokuly::stamp::v1::KeywordList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListCreatorPacksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListCreatorPacksRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListCreatorPacksRequest& a, const ::tokuly::stamp::v1::ListCreatorPacksRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListCreatorPacksRequest& a, const ::tokuly::stamp::v1::ListCreatorPacksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListCreatorPacksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListCreatorPacksResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListCreatorPacksResponse& a, const ::tokuly::stamp::v1::ListCreatorPacksResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListCreatorPacksResponse& a, const ::tokuly::stamp::v1::ListCreatorPacksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListFavoriteStampsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListFavoriteStampsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListFavoriteStampsRequest& a, const ::tokuly::stamp::v1::ListFavoriteStampsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListFavoriteStampsRequest& a, const ::tokuly::stamp::v1::ListFavoriteStampsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListFavoriteStampsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListFavoriteStampsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListFavoriteStampsResponse& a, const ::tokuly::stamp::v1::ListFavoriteStampsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListFavoriteStampsResponse& a, const ::tokuly::stamp::v1::ListFavoriteStampsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListInstalledPacksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListInstalledPacksRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListInstalledPacksRequest& a, const ::tokuly::stamp::v1::ListInstalledPacksRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListInstalledPacksRequest& a, const ::tokuly::stamp::v1::ListInstalledPacksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListInstalledPacksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListInstalledPacksResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListInstalledPacksResponse& a, const ::tokuly::stamp::v1::ListInstalledPacksResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListInstalledPacksResponse& a, const ::tokuly::stamp::v1::ListInstalledPacksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListMyPacksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListMyPacksRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListMyPacksRequest& a, const ::tokuly::stamp::v1::ListMyPacksRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListMyPacksRequest& a, const ::tokuly::stamp::v1::ListMyPacksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListMyPacksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListMyPacksResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListMyPacksResponse& a, const ::tokuly::stamp::v1::ListMyPacksResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListMyPacksResponse& a, const ::tokuly::stamp::v1::ListMyPacksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPersonalStampsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPersonalStampsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListPersonalStampsRequest& a, const ::tokuly::stamp::v1::ListPersonalStampsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListPersonalStampsRequest& a, const ::tokuly::stamp::v1::ListPersonalStampsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPersonalStampsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPersonalStampsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListPersonalStampsResponse& a, const ::tokuly::stamp::v1::ListPersonalStampsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListPersonalStampsResponse& a, const ::tokuly::stamp::v1::ListPersonalStampsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPopularTagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPopularTagsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListPopularTagsRequest& a, const ::tokuly::stamp::v1::ListPopularTagsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListPopularTagsRequest& a, const ::tokuly::stamp::v1::ListPopularTagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPopularTagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPopularTagsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListPopularTagsResponse& a, const ::tokuly::stamp::v1::ListPopularTagsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListPopularTagsResponse& a, const ::tokuly::stamp::v1::ListPopularTagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPurchasedPacksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPurchasedPacksRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListPurchasedPacksRequest& a, const ::tokuly::stamp::v1::ListPurchasedPacksRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListPurchasedPacksRequest& a, const ::tokuly::stamp::v1::ListPurchasedPacksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPurchasedPacksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPurchasedPacksResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListPurchasedPacksResponse& a, const ::tokuly::stamp::v1::ListPurchasedPacksResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListPurchasedPacksResponse& a, const ::tokuly::stamp::v1::ListPurchasedPacksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListRecentStampsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListRecentStampsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListRecentStampsRequest& a, const ::tokuly::stamp::v1::ListRecentStampsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListRecentStampsRequest& a, const ::tokuly::stamp::v1::ListRecentStampsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListRecentStampsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListRecentStampsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListRecentStampsResponse& a, const ::tokuly::stamp::v1::ListRecentStampsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListRecentStampsResponse& a, const ::tokuly::stamp::v1::ListRecentStampsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListReviewQueueRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListReviewQueueRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListReviewQueueRequest& a, const ::tokuly::stamp::v1::ListReviewQueueRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListReviewQueueRequest& a, const ::tokuly::stamp::v1::ListReviewQueueRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListReviewQueueResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListReviewQueueResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListReviewQueueResponse& a, const ::tokuly::stamp::v1::ListReviewQueueResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListReviewQueueResponse& a, const ::tokuly::stamp::v1::ListReviewQueueResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListStorePacksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListStorePacksRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListStorePacksRequest& a, const ::tokuly::stamp::v1::ListStorePacksRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListStorePacksRequest& a, const ::tokuly::stamp::v1::ListStorePacksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListStorePacksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListStorePacksResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListStorePacksResponse& a, const ::tokuly::stamp::v1::ListStorePacksResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListStorePacksResponse& a, const ::tokuly::stamp::v1::ListStorePacksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListUsageLogRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListUsageLogRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ListUsageLogRequest& a, const ::tokuly::stamp::v1::ListUsageLogRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListUsageLogRequest& a, const ::tokuly::stamp::v1::ListUsageLogRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListUsageLogResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListUsageLogResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ListUsageLogResponse& a, const ::tokuly::stamp::v1::ListUsageLogResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ListUsageLogResponse& a, const ::tokuly::stamp::v1::ListUsageLogResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::NewStamp& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::NewStamp& out);
inline bool operator==(const ::tokuly::stamp::v1::NewStamp& a, const ::tokuly::stamp::v1::NewStamp& b);
inline bool operator!=(const ::tokuly::stamp::v1::NewStamp& a, const ::tokuly::stamp::v1::NewStamp& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::Pack& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::Pack& out);
inline bool operator==(const ::tokuly::stamp::v1::Pack& a, const ::tokuly::stamp::v1::Pack& b);
inline bool operator!=(const ::tokuly::stamp::v1::Pack& a, const ::tokuly::stamp::v1::Pack& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PackReview& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PackReview& out);
inline bool operator==(const ::tokuly::stamp::v1::PackReview& a, const ::tokuly::stamp::v1::PackReview& b);
inline bool operator!=(const ::tokuly::stamp::v1::PackReview& a, const ::tokuly::stamp::v1::PackReview& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PackSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PackSummary& out);
inline bool operator==(const ::tokuly::stamp::v1::PackSummary& a, const ::tokuly::stamp::v1::PackSummary& b);
inline bool operator!=(const ::tokuly::stamp::v1::PackSummary& a, const ::tokuly::stamp::v1::PackSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PackViewerState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PackViewerState& out);
inline bool operator==(const ::tokuly::stamp::v1::PackViewerState& a, const ::tokuly::stamp::v1::PackViewerState& b);
inline bool operator!=(const ::tokuly::stamp::v1::PackViewerState& a, const ::tokuly::stamp::v1::PackViewerState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PurchasePackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PurchasePackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::PurchasePackRequest& a, const ::tokuly::stamp::v1::PurchasePackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::PurchasePackRequest& a, const ::tokuly::stamp::v1::PurchasePackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PurchasePackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PurchasePackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::PurchasePackResponse& a, const ::tokuly::stamp::v1::PurchasePackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::PurchasePackResponse& a, const ::tokuly::stamp::v1::PurchasePackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::RejectPackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RejectPackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::RejectPackRequest& a, const ::tokuly::stamp::v1::RejectPackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::RejectPackRequest& a, const ::tokuly::stamp::v1::RejectPackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::RejectPackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RejectPackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::RejectPackResponse& a, const ::tokuly::stamp::v1::RejectPackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::RejectPackResponse& a, const ::tokuly::stamp::v1::RejectPackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::RemoveStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RemoveStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::RemoveStampRequest& a, const ::tokuly::stamp::v1::RemoveStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::RemoveStampRequest& a, const ::tokuly::stamp::v1::RemoveStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::RemoveStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RemoveStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::RemoveStampResponse& a, const ::tokuly::stamp::v1::RemoveStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::RemoveStampResponse& a, const ::tokuly::stamp::v1::RemoveStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderInstalledPacksRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& a, const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& a, const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderInstalledPacksResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& a, const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& a, const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderPersonalStampsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& a, const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& a, const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderPersonalStampsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& a, const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& a, const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderStampsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderStampsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::ReorderStampsRequest& a, const ::tokuly::stamp::v1::ReorderStampsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::ReorderStampsRequest& a, const ::tokuly::stamp::v1::ReorderStampsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderStampsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderStampsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::ReorderStampsResponse& a, const ::tokuly::stamp::v1::ReorderStampsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::ReorderStampsResponse& a, const ::tokuly::stamp::v1::ReorderStampsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReviewItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReviewItem& out);
inline bool operator==(const ::tokuly::stamp::v1::ReviewItem& a, const ::tokuly::stamp::v1::ReviewItem& b);
inline bool operator!=(const ::tokuly::stamp::v1::ReviewItem& a, const ::tokuly::stamp::v1::ReviewItem& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReviewRecord& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReviewRecord& out);
inline bool operator==(const ::tokuly::stamp::v1::ReviewRecord& a, const ::tokuly::stamp::v1::ReviewRecord& b);
inline bool operator!=(const ::tokuly::stamp::v1::ReviewRecord& a, const ::tokuly::stamp::v1::ReviewRecord& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SaveStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SaveStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::SaveStampRequest& a, const ::tokuly::stamp::v1::SaveStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::SaveStampRequest& a, const ::tokuly::stamp::v1::SaveStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SaveStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SaveStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::SaveStampResponse& a, const ::tokuly::stamp::v1::SaveStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::SaveStampResponse& a, const ::tokuly::stamp::v1::SaveStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SearchLibraryStampsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SearchLibraryStampsRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::SearchLibraryStampsRequest& a, const ::tokuly::stamp::v1::SearchLibraryStampsRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::SearchLibraryStampsRequest& a, const ::tokuly::stamp::v1::SearchLibraryStampsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SearchLibraryStampsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SearchLibraryStampsResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::SearchLibraryStampsResponse& a, const ::tokuly::stamp::v1::SearchLibraryStampsResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::SearchLibraryStampsResponse& a, const ::tokuly::stamp::v1::SearchLibraryStampsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SearchPacksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SearchPacksRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::SearchPacksRequest& a, const ::tokuly::stamp::v1::SearchPacksRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::SearchPacksRequest& a, const ::tokuly::stamp::v1::SearchPacksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SearchPacksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SearchPacksResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::SearchPacksResponse& a, const ::tokuly::stamp::v1::SearchPacksResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::SearchPacksResponse& a, const ::tokuly::stamp::v1::SearchPacksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SetCreatorTrustedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SetCreatorTrustedRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::SetCreatorTrustedRequest& a, const ::tokuly::stamp::v1::SetCreatorTrustedRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::SetCreatorTrustedRequest& a, const ::tokuly::stamp::v1::SetCreatorTrustedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SetCreatorTrustedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SetCreatorTrustedResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::SetCreatorTrustedResponse& a, const ::tokuly::stamp::v1::SetCreatorTrustedResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::SetCreatorTrustedResponse& a, const ::tokuly::stamp::v1::SetCreatorTrustedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SetPackFeaturedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SetPackFeaturedRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::SetPackFeaturedRequest& a, const ::tokuly::stamp::v1::SetPackFeaturedRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::SetPackFeaturedRequest& a, const ::tokuly::stamp::v1::SetPackFeaturedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SetPackFeaturedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SetPackFeaturedResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::SetPackFeaturedResponse& a, const ::tokuly::stamp::v1::SetPackFeaturedResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::SetPackFeaturedResponse& a, const ::tokuly::stamp::v1::SetPackFeaturedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::Stamp& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::Stamp& out);
inline bool operator==(const ::tokuly::stamp::v1::Stamp& a, const ::tokuly::stamp::v1::Stamp& b);
inline bool operator!=(const ::tokuly::stamp::v1::Stamp& a, const ::tokuly::stamp::v1::Stamp& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::StampSends& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::StampSends& out);
inline bool operator==(const ::tokuly::stamp::v1::StampSends& a, const ::tokuly::stamp::v1::StampSends& b);
inline bool operator!=(const ::tokuly::stamp::v1::StampSends& a, const ::tokuly::stamp::v1::StampSends& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SubmitPackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SubmitPackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::SubmitPackRequest& a, const ::tokuly::stamp::v1::SubmitPackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::SubmitPackRequest& a, const ::tokuly::stamp::v1::SubmitPackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SubmitPackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SubmitPackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::SubmitPackResponse& a, const ::tokuly::stamp::v1::SubmitPackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::SubmitPackResponse& a, const ::tokuly::stamp::v1::SubmitPackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::TagCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::TagCount& out);
inline bool operator==(const ::tokuly::stamp::v1::TagCount& a, const ::tokuly::stamp::v1::TagCount& b);
inline bool operator!=(const ::tokuly::stamp::v1::TagCount& a, const ::tokuly::stamp::v1::TagCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::TagList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::TagList& out);
inline bool operator==(const ::tokuly::stamp::v1::TagList& a, const ::tokuly::stamp::v1::TagList& b);
inline bool operator!=(const ::tokuly::stamp::v1::TagList& a, const ::tokuly::stamp::v1::TagList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UnfavoriteStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UnfavoriteStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::UnfavoriteStampRequest& a, const ::tokuly::stamp::v1::UnfavoriteStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::UnfavoriteStampRequest& a, const ::tokuly::stamp::v1::UnfavoriteStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UnfavoriteStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UnfavoriteStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::UnfavoriteStampResponse& a, const ::tokuly::stamp::v1::UnfavoriteStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::UnfavoriteStampResponse& a, const ::tokuly::stamp::v1::UnfavoriteStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UninstallPackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UninstallPackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::UninstallPackRequest& a, const ::tokuly::stamp::v1::UninstallPackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::UninstallPackRequest& a, const ::tokuly::stamp::v1::UninstallPackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UninstallPackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UninstallPackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::UninstallPackResponse& a, const ::tokuly::stamp::v1::UninstallPackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::UninstallPackResponse& a, const ::tokuly::stamp::v1::UninstallPackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UnpublishPackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UnpublishPackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::UnpublishPackRequest& a, const ::tokuly::stamp::v1::UnpublishPackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::UnpublishPackRequest& a, const ::tokuly::stamp::v1::UnpublishPackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UnpublishPackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UnpublishPackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::UnpublishPackResponse& a, const ::tokuly::stamp::v1::UnpublishPackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::UnpublishPackResponse& a, const ::tokuly::stamp::v1::UnpublishPackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdatePackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdatePackRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::UpdatePackRequest& a, const ::tokuly::stamp::v1::UpdatePackRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::UpdatePackRequest& a, const ::tokuly::stamp::v1::UpdatePackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdatePackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdatePackResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::UpdatePackResponse& a, const ::tokuly::stamp::v1::UpdatePackResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::UpdatePackResponse& a, const ::tokuly::stamp::v1::UpdatePackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdatePersonalStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdatePersonalStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::UpdatePersonalStampRequest& a, const ::tokuly::stamp::v1::UpdatePersonalStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::UpdatePersonalStampRequest& a, const ::tokuly::stamp::v1::UpdatePersonalStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdatePersonalStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdatePersonalStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::UpdatePersonalStampResponse& a, const ::tokuly::stamp::v1::UpdatePersonalStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::UpdatePersonalStampResponse& a, const ::tokuly::stamp::v1::UpdatePersonalStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdateStampRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdateStampRequest& out);
inline bool operator==(const ::tokuly::stamp::v1::UpdateStampRequest& a, const ::tokuly::stamp::v1::UpdateStampRequest& b);
inline bool operator!=(const ::tokuly::stamp::v1::UpdateStampRequest& a, const ::tokuly::stamp::v1::UpdateStampRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdateStampResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdateStampResponse& out);
inline bool operator==(const ::tokuly::stamp::v1::UpdateStampResponse& a, const ::tokuly::stamp::v1::UpdateStampResponse& b);
inline bool operator!=(const ::tokuly::stamp::v1::UpdateStampResponse& a, const ::tokuly::stamp::v1::UpdateStampResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UsageEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UsageEntry& out);
inline bool operator==(const ::tokuly::stamp::v1::UsageEntry& a, const ::tokuly::stamp::v1::UsageEntry& b);
inline bool operator!=(const ::tokuly::stamp::v1::UsageEntry& a, const ::tokuly::stamp::v1::UsageEntry& b);

inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::PackStatus value) {
  switch (value) {
    case ::tokuly::stamp::v1::PackStatus::PACK_STATUS_UNSPECIFIED: return ::tokuly::Json("PACK_STATUS_UNSPECIFIED");
    case ::tokuly::stamp::v1::PackStatus::PACK_STATUS_DRAFT: return ::tokuly::Json("PACK_STATUS_DRAFT");
    case ::tokuly::stamp::v1::PackStatus::PACK_STATUS_IN_REVIEW: return ::tokuly::Json("PACK_STATUS_IN_REVIEW");
    case ::tokuly::stamp::v1::PackStatus::PACK_STATUS_PUBLISHED: return ::tokuly::Json("PACK_STATUS_PUBLISHED");
    case ::tokuly::stamp::v1::PackStatus::PACK_STATUS_REJECTED: return ::tokuly::Json("PACK_STATUS_REJECTED");
    case ::tokuly::stamp::v1::PackStatus::PACK_STATUS_REMOVED: return ::tokuly::Json("PACK_STATUS_REMOVED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PackStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PACK_STATUS_UNSPECIFIED") { out = ::tokuly::stamp::v1::PackStatus::PACK_STATUS_UNSPECIFIED; return; }
    if (name == "PACK_STATUS_DRAFT") { out = ::tokuly::stamp::v1::PackStatus::PACK_STATUS_DRAFT; return; }
    if (name == "PACK_STATUS_IN_REVIEW") { out = ::tokuly::stamp::v1::PackStatus::PACK_STATUS_IN_REVIEW; return; }
    if (name == "PACK_STATUS_PUBLISHED") { out = ::tokuly::stamp::v1::PackStatus::PACK_STATUS_PUBLISHED; return; }
    if (name == "PACK_STATUS_REJECTED") { out = ::tokuly::stamp::v1::PackStatus::PACK_STATUS_REJECTED; return; }
    if (name == "PACK_STATUS_REMOVED") { out = ::tokuly::stamp::v1::PackStatus::PACK_STATUS_REMOVED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::stamp::v1::PackStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::PriceFilter value) {
  switch (value) {
    case ::tokuly::stamp::v1::PriceFilter::PRICE_FILTER_UNSPECIFIED: return ::tokuly::Json("PRICE_FILTER_UNSPECIFIED");
    case ::tokuly::stamp::v1::PriceFilter::PRICE_FILTER_FREE: return ::tokuly::Json("PRICE_FILTER_FREE");
    case ::tokuly::stamp::v1::PriceFilter::PRICE_FILTER_PAID: return ::tokuly::Json("PRICE_FILTER_PAID");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PriceFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PRICE_FILTER_UNSPECIFIED") { out = ::tokuly::stamp::v1::PriceFilter::PRICE_FILTER_UNSPECIFIED; return; }
    if (name == "PRICE_FILTER_FREE") { out = ::tokuly::stamp::v1::PriceFilter::PRICE_FILTER_FREE; return; }
    if (name == "PRICE_FILTER_PAID") { out = ::tokuly::stamp::v1::PriceFilter::PRICE_FILTER_PAID; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::stamp::v1::PriceFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::RecentOrder value) {
  switch (value) {
    case ::tokuly::stamp::v1::RecentOrder::RECENT_ORDER_UNSPECIFIED: return ::tokuly::Json("RECENT_ORDER_UNSPECIFIED");
    case ::tokuly::stamp::v1::RecentOrder::RECENT_ORDER_LAST_USED: return ::tokuly::Json("RECENT_ORDER_LAST_USED");
    case ::tokuly::stamp::v1::RecentOrder::RECENT_ORDER_MOST_USED: return ::tokuly::Json("RECENT_ORDER_MOST_USED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RecentOrder& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RECENT_ORDER_UNSPECIFIED") { out = ::tokuly::stamp::v1::RecentOrder::RECENT_ORDER_UNSPECIFIED; return; }
    if (name == "RECENT_ORDER_LAST_USED") { out = ::tokuly::stamp::v1::RecentOrder::RECENT_ORDER_LAST_USED; return; }
    if (name == "RECENT_ORDER_MOST_USED") { out = ::tokuly::stamp::v1::RecentOrder::RECENT_ORDER_MOST_USED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::stamp::v1::RecentOrder>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::ReviewDecision value) {
  switch (value) {
    case ::tokuly::stamp::v1::ReviewDecision::REVIEW_DECISION_UNSPECIFIED: return ::tokuly::Json("REVIEW_DECISION_UNSPECIFIED");
    case ::tokuly::stamp::v1::ReviewDecision::REVIEW_DECISION_APPROVED: return ::tokuly::Json("REVIEW_DECISION_APPROVED");
    case ::tokuly::stamp::v1::ReviewDecision::REVIEW_DECISION_REJECTED: return ::tokuly::Json("REVIEW_DECISION_REJECTED");
    case ::tokuly::stamp::v1::ReviewDecision::REVIEW_DECISION_REMOVED: return ::tokuly::Json("REVIEW_DECISION_REMOVED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReviewDecision& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REVIEW_DECISION_UNSPECIFIED") { out = ::tokuly::stamp::v1::ReviewDecision::REVIEW_DECISION_UNSPECIFIED; return; }
    if (name == "REVIEW_DECISION_APPROVED") { out = ::tokuly::stamp::v1::ReviewDecision::REVIEW_DECISION_APPROVED; return; }
    if (name == "REVIEW_DECISION_REJECTED") { out = ::tokuly::stamp::v1::ReviewDecision::REVIEW_DECISION_REJECTED; return; }
    if (name == "REVIEW_DECISION_REMOVED") { out = ::tokuly::stamp::v1::ReviewDecision::REVIEW_DECISION_REMOVED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::stamp::v1::ReviewDecision>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::SaveOutcome value) {
  switch (value) {
    case ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_UNSPECIFIED: return ::tokuly::Json("SAVE_OUTCOME_UNSPECIFIED");
    case ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_PACK_INSTALLED: return ::tokuly::Json("SAVE_OUTCOME_PACK_INSTALLED");
    case ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_SAVED_AS_PERSONAL: return ::tokuly::Json("SAVE_OUTCOME_SAVED_AS_PERSONAL");
    case ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_ALREADY_IN_LIBRARY: return ::tokuly::Json("SAVE_OUTCOME_ALREADY_IN_LIBRARY");
    case ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_PURCHASE_REQUIRED: return ::tokuly::Json("SAVE_OUTCOME_PURCHASE_REQUIRED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SaveOutcome& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SAVE_OUTCOME_UNSPECIFIED") { out = ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_UNSPECIFIED; return; }
    if (name == "SAVE_OUTCOME_PACK_INSTALLED") { out = ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_PACK_INSTALLED; return; }
    if (name == "SAVE_OUTCOME_SAVED_AS_PERSONAL") { out = ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_SAVED_AS_PERSONAL; return; }
    if (name == "SAVE_OUTCOME_ALREADY_IN_LIBRARY") { out = ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_ALREADY_IN_LIBRARY; return; }
    if (name == "SAVE_OUTCOME_PURCHASE_REQUIRED") { out = ::tokuly::stamp::v1::SaveOutcome::SAVE_OUTCOME_PURCHASE_REQUIRED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::stamp::v1::SaveOutcome>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::StoreSection value) {
  switch (value) {
    case ::tokuly::stamp::v1::StoreSection::STORE_SECTION_UNSPECIFIED: return ::tokuly::Json("STORE_SECTION_UNSPECIFIED");
    case ::tokuly::stamp::v1::StoreSection::STORE_SECTION_FEATURED: return ::tokuly::Json("STORE_SECTION_FEATURED");
    case ::tokuly::stamp::v1::StoreSection::STORE_SECTION_NEW: return ::tokuly::Json("STORE_SECTION_NEW");
    case ::tokuly::stamp::v1::StoreSection::STORE_SECTION_POPULAR: return ::tokuly::Json("STORE_SECTION_POPULAR");
    case ::tokuly::stamp::v1::StoreSection::STORE_SECTION_OFFICIAL: return ::tokuly::Json("STORE_SECTION_OFFICIAL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::StoreSection& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STORE_SECTION_UNSPECIFIED") { out = ::tokuly::stamp::v1::StoreSection::STORE_SECTION_UNSPECIFIED; return; }
    if (name == "STORE_SECTION_FEATURED") { out = ::tokuly::stamp::v1::StoreSection::STORE_SECTION_FEATURED; return; }
    if (name == "STORE_SECTION_NEW") { out = ::tokuly::stamp::v1::StoreSection::STORE_SECTION_NEW; return; }
    if (name == "STORE_SECTION_POPULAR") { out = ::tokuly::stamp::v1::StoreSection::STORE_SECTION_POPULAR; return; }
    if (name == "STORE_SECTION_OFFICIAL") { out = ::tokuly::stamp::v1::StoreSection::STORE_SECTION_OFFICIAL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::stamp::v1::StoreSection>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::stamp::v1::UsageContext value) {
  switch (value) {
    case ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_UNSPECIFIED: return ::tokuly::Json("USAGE_CONTEXT_UNSPECIFIED");
    case ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_CHAT: return ::tokuly::Json("USAGE_CONTEXT_CHAT");
    case ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_LIVE_CHAT: return ::tokuly::Json("USAGE_CONTEXT_LIVE_CHAT");
    case ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_COMMENT: return ::tokuly::Json("USAGE_CONTEXT_COMMENT");
    case ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_NOTE: return ::tokuly::Json("USAGE_CONTEXT_NOTE");
    case ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_MAP: return ::tokuly::Json("USAGE_CONTEXT_MAP");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UsageContext& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "USAGE_CONTEXT_UNSPECIFIED") { out = ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_UNSPECIFIED; return; }
    if (name == "USAGE_CONTEXT_CHAT") { out = ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_CHAT; return; }
    if (name == "USAGE_CONTEXT_LIVE_CHAT") { out = ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_LIVE_CHAT; return; }
    if (name == "USAGE_CONTEXT_COMMENT") { out = ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_COMMENT; return; }
    if (name == "USAGE_CONTEXT_NOTE") { out = ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_NOTE; return; }
    if (name == "USAGE_CONTEXT_MAP") { out = ::tokuly::stamp::v1::UsageContext::USAGE_CONTEXT_MAP; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::stamp::v1::UsageContext>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::AddStampsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  if (!value.stamps.empty()) obj["stamps"] = toJsonValue(value.stamps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::AddStampsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
  if (json.contains("stamps")) fromJsonValue(json["stamps"], out.stamps);
}
inline bool operator==(const ::tokuly::stamp::v1::AddStampsRequest& a, const ::tokuly::stamp::v1::AddStampsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::AddStampsRequest& a, const ::tokuly::stamp::v1::AddStampsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::AddStampsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::AddStampsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::AddStampsResponse& a, const ::tokuly::stamp::v1::AddStampsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::AddStampsResponse& a, const ::tokuly::stamp::v1::AddStampsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ApprovePackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ApprovePackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
}
inline bool operator==(const ::tokuly::stamp::v1::ApprovePackRequest& a, const ::tokuly::stamp::v1::ApprovePackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ApprovePackRequest& a, const ::tokuly::stamp::v1::ApprovePackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ApprovePackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ApprovePackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::ApprovePackResponse& a, const ::tokuly::stamp::v1::ApprovePackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ApprovePackResponse& a, const ::tokuly::stamp::v1::ApprovePackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ClearRecentStampsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ClearRecentStampsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::stamp::v1::ClearRecentStampsRequest& a, const ::tokuly::stamp::v1::ClearRecentStampsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ClearRecentStampsRequest& a, const ::tokuly::stamp::v1::ClearRecentStampsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ClearRecentStampsResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ClearRecentStampsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::ClearRecentStampsResponse& a, const ::tokuly::stamp::v1::ClearRecentStampsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ClearRecentStampsResponse& a, const ::tokuly::stamp::v1::ClearRecentStampsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ContextSends& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.context) != 0) obj["context"] = toJsonValue(value.context);
  if (value.sends != 0) obj["sends"] = toJsonValue(value.sends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ContextSends& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("context")) fromJsonValue(json["context"], out.context);
  if (json.contains("sends")) fromJsonValue(json["sends"], out.sends);
}
inline bool operator==(const ::tokuly::stamp::v1::ContextSends& a, const ::tokuly::stamp::v1::ContextSends& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ContextSends& a, const ::tokuly::stamp::v1::ContextSends& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatePackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (value.price != 0) obj["price"] = toJsonValue(value.price);
  if (value.official != 0) obj["official"] = toJsonValue(value.official);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatePackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("price")) fromJsonValue(json["price"], out.price);
  if (json.contains("official")) fromJsonValue(json["official"], out.official);
}
inline bool operator==(const ::tokuly::stamp::v1::CreatePackRequest& a, const ::tokuly::stamp::v1::CreatePackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::CreatePackRequest& a, const ::tokuly::stamp::v1::CreatePackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatePackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatePackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::CreatePackResponse& a, const ::tokuly::stamp::v1::CreatePackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::CreatePackResponse& a, const ::tokuly::stamp::v1::CreatePackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatePersonalStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.keywords.empty()) obj["keywords"] = toJsonValue(value.keywords);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatePersonalStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("keywords")) fromJsonValue(json["keywords"], out.keywords);
}
inline bool operator==(const ::tokuly::stamp::v1::CreatePersonalStampRequest& a, const ::tokuly::stamp::v1::CreatePersonalStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::CreatePersonalStampRequest& a, const ::tokuly::stamp::v1::CreatePersonalStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatePersonalStampResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatePersonalStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
}
inline bool operator==(const ::tokuly::stamp::v1::CreatePersonalStampResponse& a, const ::tokuly::stamp::v1::CreatePersonalStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::CreatePersonalStampResponse& a, const ::tokuly::stamp::v1::CreatePersonalStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CreatorProfile& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.trusted != 0) obj["trusted"] = toJsonValue(value.trusted);
  if (value.pack_count != 0) obj["packCount"] = toJsonValue(value.pack_count);
  if (value.published_pack_count != 0) obj["publishedPackCount"] = toJsonValue(value.published_pack_count);
  if (value.install_count != 0) obj["installCount"] = toJsonValue(value.install_count);
  if (value.send_count != 0) obj["sendCount"] = toJsonValue(value.send_count);
  if (value.sale_count != 0) obj["saleCount"] = toJsonValue(value.sale_count);
  if (value.earnings != 0) obj["earnings"] = toJsonValue(value.earnings);
  if (value.fee_percent != 0) obj["feePercent"] = toJsonValue(value.fee_percent);
  if (value.max_packs != 0) obj["maxPacks"] = toJsonValue(value.max_packs);
  if (value.max_stamps_per_pack != 0) obj["maxStampsPerPack"] = toJsonValue(value.max_stamps_per_pack);
  if (value.min_price != 0) obj["minPrice"] = toJsonValue(value.min_price);
  if (value.max_price != 0) obj["maxPrice"] = toJsonValue(value.max_price);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CreatorProfile& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("trusted")) fromJsonValue(json["trusted"], out.trusted);
  if (json.contains("packCount")) fromJsonValue(json["packCount"], out.pack_count);
  if (json.contains("publishedPackCount")) fromJsonValue(json["publishedPackCount"], out.published_pack_count);
  if (json.contains("installCount")) fromJsonValue(json["installCount"], out.install_count);
  if (json.contains("sendCount")) fromJsonValue(json["sendCount"], out.send_count);
  if (json.contains("saleCount")) fromJsonValue(json["saleCount"], out.sale_count);
  if (json.contains("earnings")) fromJsonValue(json["earnings"], out.earnings);
  if (json.contains("feePercent")) fromJsonValue(json["feePercent"], out.fee_percent);
  if (json.contains("maxPacks")) fromJsonValue(json["maxPacks"], out.max_packs);
  if (json.contains("maxStampsPerPack")) fromJsonValue(json["maxStampsPerPack"], out.max_stamps_per_pack);
  if (json.contains("minPrice")) fromJsonValue(json["minPrice"], out.min_price);
  if (json.contains("maxPrice")) fromJsonValue(json["maxPrice"], out.max_price);
}
inline bool operator==(const ::tokuly::stamp::v1::CreatorProfile& a, const ::tokuly::stamp::v1::CreatorProfile& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::CreatorProfile& a, const ::tokuly::stamp::v1::CreatorProfile& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CutOutSubjectRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.image.data.empty()) obj["image"] = toJsonValue(value.image);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CutOutSubjectRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
}
inline bool operator==(const ::tokuly::stamp::v1::CutOutSubjectRequest& a, const ::tokuly::stamp::v1::CutOutSubjectRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::CutOutSubjectRequest& a, const ::tokuly::stamp::v1::CutOutSubjectRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::CutOutSubjectResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.mask.data.empty()) obj["mask"] = toJsonValue(value.mask);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::CutOutSubjectResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mask")) fromJsonValue(json["mask"], out.mask);
}
inline bool operator==(const ::tokuly::stamp::v1::CutOutSubjectResponse& a, const ::tokuly::stamp::v1::CutOutSubjectResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::CutOutSubjectResponse& a, const ::tokuly::stamp::v1::CutOutSubjectResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DailyPackStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.sends != 0) obj["sends"] = toJsonValue(value.sends);
  if (value.installs != 0) obj["installs"] = toJsonValue(value.installs);
  if (value.sales != 0) obj["sales"] = toJsonValue(value.sales);
  if (value.earnings != 0) obj["earnings"] = toJsonValue(value.earnings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DailyPackStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("sends")) fromJsonValue(json["sends"], out.sends);
  if (json.contains("installs")) fromJsonValue(json["installs"], out.installs);
  if (json.contains("sales")) fromJsonValue(json["sales"], out.sales);
  if (json.contains("earnings")) fromJsonValue(json["earnings"], out.earnings);
}
inline bool operator==(const ::tokuly::stamp::v1::DailyPackStats& a, const ::tokuly::stamp::v1::DailyPackStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::DailyPackStats& a, const ::tokuly::stamp::v1::DailyPackStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DeletePackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DeletePackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
}
inline bool operator==(const ::tokuly::stamp::v1::DeletePackRequest& a, const ::tokuly::stamp::v1::DeletePackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::DeletePackRequest& a, const ::tokuly::stamp::v1::DeletePackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DeletePackResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DeletePackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::DeletePackResponse& a, const ::tokuly::stamp::v1::DeletePackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::DeletePackResponse& a, const ::tokuly::stamp::v1::DeletePackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DeletePersonalStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DeletePersonalStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::stamp::v1::DeletePersonalStampRequest& a, const ::tokuly::stamp::v1::DeletePersonalStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::DeletePersonalStampRequest& a, const ::tokuly::stamp::v1::DeletePersonalStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::DeletePersonalStampResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::DeletePersonalStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::DeletePersonalStampResponse& a, const ::tokuly::stamp::v1::DeletePersonalStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::DeletePersonalStampResponse& a, const ::tokuly::stamp::v1::DeletePersonalStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::FavoriteStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::FavoriteStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::stamp::v1::FavoriteStampRequest& a, const ::tokuly::stamp::v1::FavoriteStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::FavoriteStampRequest& a, const ::tokuly::stamp::v1::FavoriteStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::FavoriteStampResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::FavoriteStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::FavoriteStampResponse& a, const ::tokuly::stamp::v1::FavoriteStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::FavoriteStampResponse& a, const ::tokuly::stamp::v1::FavoriteStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetCreatorProfileRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetCreatorProfileRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::GetCreatorProfileRequest& a, const ::tokuly::stamp::v1::GetCreatorProfileRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetCreatorProfileRequest& a, const ::tokuly::stamp::v1::GetCreatorProfileRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetCreatorProfileResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.profile) obj["profile"] = toJsonValue(*value.profile);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetCreatorProfileResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("profile")) fromJsonValue(json["profile"], out.profile);
}
inline bool operator==(const ::tokuly::stamp::v1::GetCreatorProfileResponse& a, const ::tokuly::stamp::v1::GetCreatorProfileResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetCreatorProfileResponse& a, const ::tokuly::stamp::v1::GetCreatorProfileResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetLibraryRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetLibraryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::GetLibraryRequest& a, const ::tokuly::stamp::v1::GetLibraryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetLibraryRequest& a, const ::tokuly::stamp::v1::GetLibraryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetLibraryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.installed.empty()) obj["installed"] = toJsonValue(value.installed);
  if (!value.recents.empty()) obj["recents"] = toJsonValue(value.recents);
  if (!value.favorites.empty()) obj["favorites"] = toJsonValue(value.favorites);
  if (!value.personal.empty()) obj["personal"] = toJsonValue(value.personal);
  if (value.more_installed != 0) obj["moreInstalled"] = toJsonValue(value.more_installed);
  if (value.more_favorites != 0) obj["moreFavorites"] = toJsonValue(value.more_favorites);
  if (value.more_personal != 0) obj["morePersonal"] = toJsonValue(value.more_personal);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetLibraryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("installed")) fromJsonValue(json["installed"], out.installed);
  if (json.contains("recents")) fromJsonValue(json["recents"], out.recents);
  if (json.contains("favorites")) fromJsonValue(json["favorites"], out.favorites);
  if (json.contains("personal")) fromJsonValue(json["personal"], out.personal);
  if (json.contains("moreInstalled")) fromJsonValue(json["moreInstalled"], out.more_installed);
  if (json.contains("moreFavorites")) fromJsonValue(json["moreFavorites"], out.more_favorites);
  if (json.contains("morePersonal")) fromJsonValue(json["morePersonal"], out.more_personal);
}
inline bool operator==(const ::tokuly::stamp::v1::GetLibraryResponse& a, const ::tokuly::stamp::v1::GetLibraryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetLibraryResponse& a, const ::tokuly::stamp::v1::GetLibraryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetPackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetPackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
}
inline bool operator==(const ::tokuly::stamp::v1::GetPackRequest& a, const ::tokuly::stamp::v1::GetPackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetPackRequest& a, const ::tokuly::stamp::v1::GetPackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetPackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetPackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::GetPackResponse& a, const ::tokuly::stamp::v1::GetPackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetPackResponse& a, const ::tokuly::stamp::v1::GetPackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetPackStatsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  if (value.days != 0) obj["days"] = toJsonValue(value.days);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetPackStatsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
}
inline bool operator==(const ::tokuly::stamp::v1::GetPackStatsRequest& a, const ::tokuly::stamp::v1::GetPackStatsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetPackStatsRequest& a, const ::tokuly::stamp::v1::GetPackStatsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetPackStatsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.install_count != 0) obj["installCount"] = toJsonValue(value.install_count);
  if (value.send_count != 0) obj["sendCount"] = toJsonValue(value.send_count);
  if (value.sale_count != 0) obj["saleCount"] = toJsonValue(value.sale_count);
  if (value.earnings != 0) obj["earnings"] = toJsonValue(value.earnings);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (!value.daily.empty()) obj["daily"] = toJsonValue(value.daily);
  if (!value.contexts.empty()) obj["contexts"] = toJsonValue(value.contexts);
  if (!value.top_stamps.empty()) obj["topStamps"] = toJsonValue(value.top_stamps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetPackStatsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("installCount")) fromJsonValue(json["installCount"], out.install_count);
  if (json.contains("sendCount")) fromJsonValue(json["sendCount"], out.send_count);
  if (json.contains("saleCount")) fromJsonValue(json["saleCount"], out.sale_count);
  if (json.contains("earnings")) fromJsonValue(json["earnings"], out.earnings);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("daily")) fromJsonValue(json["daily"], out.daily);
  if (json.contains("contexts")) fromJsonValue(json["contexts"], out.contexts);
  if (json.contains("topStamps")) fromJsonValue(json["topStamps"], out.top_stamps);
}
inline bool operator==(const ::tokuly::stamp::v1::GetPackStatsResponse& a, const ::tokuly::stamp::v1::GetPackStatsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetPackStatsResponse& a, const ::tokuly::stamp::v1::GetPackStatsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::stamp::v1::GetStampRequest& a, const ::tokuly::stamp::v1::GetStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetStampRequest& a, const ::tokuly::stamp::v1::GetStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetStampResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  if (value.can_save != 0) obj["canSave"] = toJsonValue(value.can_save);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
  if (json.contains("canSave")) fromJsonValue(json["canSave"], out.can_save);
}
inline bool operator==(const ::tokuly::stamp::v1::GetStampResponse& a, const ::tokuly::stamp::v1::GetStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetStampResponse& a, const ::tokuly::stamp::v1::GetStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetStoreHomeRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetStoreHomeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::GetStoreHomeRequest& a, const ::tokuly::stamp::v1::GetStoreHomeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetStoreHomeRequest& a, const ::tokuly::stamp::v1::GetStoreHomeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::GetStoreHomeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.featured.empty()) obj["featured"] = toJsonValue(value.featured);
  if (!value.popular.empty()) obj["popular"] = toJsonValue(value.popular);
  if (!value.newest.empty()) obj["newest"] = toJsonValue(value.newest);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::GetStoreHomeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("featured")) fromJsonValue(json["featured"], out.featured);
  if (json.contains("popular")) fromJsonValue(json["popular"], out.popular);
  if (json.contains("newest")) fromJsonValue(json["newest"], out.newest);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::stamp::v1::GetStoreHomeResponse& a, const ::tokuly::stamp::v1::GetStoreHomeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::GetStoreHomeResponse& a, const ::tokuly::stamp::v1::GetStoreHomeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::InstallPackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::InstallPackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
}
inline bool operator==(const ::tokuly::stamp::v1::InstallPackRequest& a, const ::tokuly::stamp::v1::InstallPackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::InstallPackRequest& a, const ::tokuly::stamp::v1::InstallPackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::InstallPackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::InstallPackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::InstallPackResponse& a, const ::tokuly::stamp::v1::InstallPackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::InstallPackResponse& a, const ::tokuly::stamp::v1::InstallPackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::KeywordList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.keywords.empty()) obj["keywords"] = toJsonValue(value.keywords);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::KeywordList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("keywords")) fromJsonValue(json["keywords"], out.keywords);
}
inline bool operator==(const ::tokuly::stamp::v1::KeywordList& a, const ::tokuly::stamp::v1::KeywordList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::KeywordList& a, const ::tokuly::stamp::v1::KeywordList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListCreatorPacksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListCreatorPacksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListCreatorPacksRequest& a, const ::tokuly::stamp::v1::ListCreatorPacksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListCreatorPacksRequest& a, const ::tokuly::stamp::v1::ListCreatorPacksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListCreatorPacksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.creator) obj["creator"] = toJsonValue(*value.creator);
  if (!value.packs.empty()) obj["packs"] = toJsonValue(value.packs);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListCreatorPacksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("creator")) fromJsonValue(json["creator"], out.creator);
  if (json.contains("packs")) fromJsonValue(json["packs"], out.packs);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListCreatorPacksResponse& a, const ::tokuly::stamp::v1::ListCreatorPacksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListCreatorPacksResponse& a, const ::tokuly::stamp::v1::ListCreatorPacksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListFavoriteStampsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListFavoriteStampsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListFavoriteStampsRequest& a, const ::tokuly::stamp::v1::ListFavoriteStampsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListFavoriteStampsRequest& a, const ::tokuly::stamp::v1::ListFavoriteStampsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListFavoriteStampsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamps.empty()) obj["stamps"] = toJsonValue(value.stamps);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListFavoriteStampsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamps")) fromJsonValue(json["stamps"], out.stamps);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListFavoriteStampsResponse& a, const ::tokuly::stamp::v1::ListFavoriteStampsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListFavoriteStampsResponse& a, const ::tokuly::stamp::v1::ListFavoriteStampsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListInstalledPacksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListInstalledPacksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListInstalledPacksRequest& a, const ::tokuly::stamp::v1::ListInstalledPacksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListInstalledPacksRequest& a, const ::tokuly::stamp::v1::ListInstalledPacksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListInstalledPacksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.packs.empty()) obj["packs"] = toJsonValue(value.packs);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListInstalledPacksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packs")) fromJsonValue(json["packs"], out.packs);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListInstalledPacksResponse& a, const ::tokuly::stamp::v1::ListInstalledPacksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListInstalledPacksResponse& a, const ::tokuly::stamp::v1::ListInstalledPacksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListMyPacksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.official != 0) obj["official"] = toJsonValue(value.official);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListMyPacksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("official")) fromJsonValue(json["official"], out.official);
}
inline bool operator==(const ::tokuly::stamp::v1::ListMyPacksRequest& a, const ::tokuly::stamp::v1::ListMyPacksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListMyPacksRequest& a, const ::tokuly::stamp::v1::ListMyPacksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListMyPacksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.packs.empty()) obj["packs"] = toJsonValue(value.packs);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListMyPacksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packs")) fromJsonValue(json["packs"], out.packs);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListMyPacksResponse& a, const ::tokuly::stamp::v1::ListMyPacksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListMyPacksResponse& a, const ::tokuly::stamp::v1::ListMyPacksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPersonalStampsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPersonalStampsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListPersonalStampsRequest& a, const ::tokuly::stamp::v1::ListPersonalStampsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListPersonalStampsRequest& a, const ::tokuly::stamp::v1::ListPersonalStampsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPersonalStampsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamps.empty()) obj["stamps"] = toJsonValue(value.stamps);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPersonalStampsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamps")) fromJsonValue(json["stamps"], out.stamps);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListPersonalStampsResponse& a, const ::tokuly::stamp::v1::ListPersonalStampsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListPersonalStampsResponse& a, const ::tokuly::stamp::v1::ListPersonalStampsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPopularTagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPopularTagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::stamp::v1::ListPopularTagsRequest& a, const ::tokuly::stamp::v1::ListPopularTagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListPopularTagsRequest& a, const ::tokuly::stamp::v1::ListPopularTagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPopularTagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPopularTagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::stamp::v1::ListPopularTagsResponse& a, const ::tokuly::stamp::v1::ListPopularTagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListPopularTagsResponse& a, const ::tokuly::stamp::v1::ListPopularTagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPurchasedPacksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPurchasedPacksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListPurchasedPacksRequest& a, const ::tokuly::stamp::v1::ListPurchasedPacksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListPurchasedPacksRequest& a, const ::tokuly::stamp::v1::ListPurchasedPacksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListPurchasedPacksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.packs.empty()) obj["packs"] = toJsonValue(value.packs);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListPurchasedPacksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packs")) fromJsonValue(json["packs"], out.packs);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListPurchasedPacksResponse& a, const ::tokuly::stamp::v1::ListPurchasedPacksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListPurchasedPacksResponse& a, const ::tokuly::stamp::v1::ListPurchasedPacksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListRecentStampsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.order) != 0) obj["order"] = toJsonValue(value.order);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListRecentStampsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("order")) fromJsonValue(json["order"], out.order);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::stamp::v1::ListRecentStampsRequest& a, const ::tokuly::stamp::v1::ListRecentStampsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListRecentStampsRequest& a, const ::tokuly::stamp::v1::ListRecentStampsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListRecentStampsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamps.empty()) obj["stamps"] = toJsonValue(value.stamps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListRecentStampsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamps")) fromJsonValue(json["stamps"], out.stamps);
}
inline bool operator==(const ::tokuly::stamp::v1::ListRecentStampsResponse& a, const ::tokuly::stamp::v1::ListRecentStampsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListRecentStampsResponse& a, const ::tokuly::stamp::v1::ListRecentStampsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListReviewQueueRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListReviewQueueRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListReviewQueueRequest& a, const ::tokuly::stamp::v1::ListReviewQueueRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListReviewQueueRequest& a, const ::tokuly::stamp::v1::ListReviewQueueRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListReviewQueueResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.pending_count != 0) obj["pendingCount"] = toJsonValue(value.pending_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListReviewQueueResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("pendingCount")) fromJsonValue(json["pendingCount"], out.pending_count);
}
inline bool operator==(const ::tokuly::stamp::v1::ListReviewQueueResponse& a, const ::tokuly::stamp::v1::ListReviewQueueResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListReviewQueueResponse& a, const ::tokuly::stamp::v1::ListReviewQueueResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListStorePacksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.section) != 0) obj["section"] = toJsonValue(value.section);
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (static_cast<int32_t>(value.price) != 0) obj["price"] = toJsonValue(value.price);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListStorePacksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("section")) fromJsonValue(json["section"], out.section);
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("price")) fromJsonValue(json["price"], out.price);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListStorePacksRequest& a, const ::tokuly::stamp::v1::ListStorePacksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListStorePacksRequest& a, const ::tokuly::stamp::v1::ListStorePacksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListStorePacksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.packs.empty()) obj["packs"] = toJsonValue(value.packs);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListStorePacksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packs")) fromJsonValue(json["packs"], out.packs);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListStorePacksResponse& a, const ::tokuly::stamp::v1::ListStorePacksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListStorePacksResponse& a, const ::tokuly::stamp::v1::ListStorePacksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListUsageLogRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListUsageLogRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListUsageLogRequest& a, const ::tokuly::stamp::v1::ListUsageLogRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListUsageLogRequest& a, const ::tokuly::stamp::v1::ListUsageLogRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ListUsageLogResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ListUsageLogResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::ListUsageLogResponse& a, const ::tokuly::stamp::v1::ListUsageLogResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ListUsageLogResponse& a, const ::tokuly::stamp::v1::ListUsageLogResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::NewStamp& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.keywords.empty()) obj["keywords"] = toJsonValue(value.keywords);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::NewStamp& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("keywords")) fromJsonValue(json["keywords"], out.keywords);
}
inline bool operator==(const ::tokuly::stamp::v1::NewStamp& a, const ::tokuly::stamp::v1::NewStamp& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::NewStamp& a, const ::tokuly::stamp::v1::NewStamp& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::Pack& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.stamps.empty()) obj["stamps"] = toJsonValue(value.stamps);
  if (!value.cover_stamp_id.empty()) obj["coverStampId"] = toJsonValue(value.cover_stamp_id);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.review) obj["review"] = toJsonValue(*value.review);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::Pack& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("stamps")) fromJsonValue(json["stamps"], out.stamps);
  if (json.contains("coverStampId")) fromJsonValue(json["coverStampId"], out.cover_stamp_id);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("review")) fromJsonValue(json["review"], out.review);
}
inline bool operator==(const ::tokuly::stamp::v1::Pack& a, const ::tokuly::stamp::v1::Pack& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::Pack& a, const ::tokuly::stamp::v1::Pack& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PackReview& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.submitted_at.seconds != 0 || value.submitted_at.nanos != 0) obj["submittedAt"] = toJsonValue(value.submitted_at);
  if (value.reviewed_at.seconds != 0 || value.reviewed_at.nanos != 0) obj["reviewedAt"] = toJsonValue(value.reviewed_at);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.pending_stamp_count != 0) obj["pendingStampCount"] = toJsonValue(value.pending_stamp_count);
  if (value.needs_review != 0) obj["needsReview"] = toJsonValue(value.needs_review);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PackReview& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("submittedAt")) fromJsonValue(json["submittedAt"], out.submitted_at);
  if (json.contains("reviewedAt")) fromJsonValue(json["reviewedAt"], out.reviewed_at);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("pendingStampCount")) fromJsonValue(json["pendingStampCount"], out.pending_stamp_count);
  if (json.contains("needsReview")) fromJsonValue(json["needsReview"], out.needs_review);
}
inline bool operator==(const ::tokuly::stamp::v1::PackReview& a, const ::tokuly::stamp::v1::PackReview& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::PackReview& a, const ::tokuly::stamp::v1::PackReview& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PackSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  if (value.creator) obj["creator"] = toJsonValue(*value.creator);
  if (value.official != 0) obj["official"] = toJsonValue(value.official);
  if (value.price != 0) obj["price"] = toJsonValue(value.price);
  if (value.stamp_count != 0) obj["stampCount"] = toJsonValue(value.stamp_count);
  if (value.animated != 0) obj["animated"] = toJsonValue(value.animated);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.featured != 0) obj["featured"] = toJsonValue(value.featured);
  if (value.install_count != 0) obj["installCount"] = toJsonValue(value.install_count);
  if (value.send_count != 0) obj["sendCount"] = toJsonValue(value.send_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (value.published_at.seconds != 0 || value.published_at.nanos != 0) obj["publishedAt"] = toJsonValue(value.published_at);
  if (!value.previews.empty()) obj["previews"] = toJsonValue(value.previews);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PackSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
  if (json.contains("creator")) fromJsonValue(json["creator"], out.creator);
  if (json.contains("official")) fromJsonValue(json["official"], out.official);
  if (json.contains("price")) fromJsonValue(json["price"], out.price);
  if (json.contains("stampCount")) fromJsonValue(json["stampCount"], out.stamp_count);
  if (json.contains("animated")) fromJsonValue(json["animated"], out.animated);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("featured")) fromJsonValue(json["featured"], out.featured);
  if (json.contains("installCount")) fromJsonValue(json["installCount"], out.install_count);
  if (json.contains("sendCount")) fromJsonValue(json["sendCount"], out.send_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("publishedAt")) fromJsonValue(json["publishedAt"], out.published_at);
  if (json.contains("previews")) fromJsonValue(json["previews"], out.previews);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::stamp::v1::PackSummary& a, const ::tokuly::stamp::v1::PackSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::PackSummary& a, const ::tokuly::stamp::v1::PackSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PackViewerState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.installed != 0) obj["installed"] = toJsonValue(value.installed);
  if (value.owned != 0) obj["owned"] = toJsonValue(value.owned);
  if (value.can_manage != 0) obj["canManage"] = toJsonValue(value.can_manage);
  if (value.usable != 0) obj["usable"] = toJsonValue(value.usable);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PackViewerState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("installed")) fromJsonValue(json["installed"], out.installed);
  if (json.contains("owned")) fromJsonValue(json["owned"], out.owned);
  if (json.contains("canManage")) fromJsonValue(json["canManage"], out.can_manage);
  if (json.contains("usable")) fromJsonValue(json["usable"], out.usable);
}
inline bool operator==(const ::tokuly::stamp::v1::PackViewerState& a, const ::tokuly::stamp::v1::PackViewerState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::PackViewerState& a, const ::tokuly::stamp::v1::PackViewerState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PurchasePackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  if (value.expected_price != 0) obj["expectedPrice"] = toJsonValue(value.expected_price);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PurchasePackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
  if (json.contains("expectedPrice")) fromJsonValue(json["expectedPrice"], out.expected_price);
}
inline bool operator==(const ::tokuly::stamp::v1::PurchasePackRequest& a, const ::tokuly::stamp::v1::PurchasePackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::PurchasePackRequest& a, const ::tokuly::stamp::v1::PurchasePackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::PurchasePackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  if (value.charged != 0) obj["charged"] = toJsonValue(value.charged);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::PurchasePackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
  if (json.contains("charged")) fromJsonValue(json["charged"], out.charged);
}
inline bool operator==(const ::tokuly::stamp::v1::PurchasePackResponse& a, const ::tokuly::stamp::v1::PurchasePackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::PurchasePackResponse& a, const ::tokuly::stamp::v1::PurchasePackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::RejectPackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RejectPackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::stamp::v1::RejectPackRequest& a, const ::tokuly::stamp::v1::RejectPackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::RejectPackRequest& a, const ::tokuly::stamp::v1::RejectPackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::RejectPackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RejectPackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::RejectPackResponse& a, const ::tokuly::stamp::v1::RejectPackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::RejectPackResponse& a, const ::tokuly::stamp::v1::RejectPackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::RemoveStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RemoveStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::stamp::v1::RemoveStampRequest& a, const ::tokuly::stamp::v1::RemoveStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::RemoveStampRequest& a, const ::tokuly::stamp::v1::RemoveStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::RemoveStampResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::RemoveStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::RemoveStampResponse& a, const ::tokuly::stamp::v1::RemoveStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::RemoveStampResponse& a, const ::tokuly::stamp::v1::RemoveStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_ids.empty()) obj["packIds"] = toJsonValue(value.pack_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderInstalledPacksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packIds")) fromJsonValue(json["packIds"], out.pack_ids);
}
inline bool operator==(const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& a, const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& a, const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderInstalledPacksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& a, const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& a, const ::tokuly::stamp::v1::ReorderInstalledPacksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_ids.empty()) obj["stampIds"] = toJsonValue(value.stamp_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderPersonalStampsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampIds")) fromJsonValue(json["stampIds"], out.stamp_ids);
}
inline bool operator==(const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& a, const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& a, const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderPersonalStampsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& a, const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& a, const ::tokuly::stamp::v1::ReorderPersonalStampsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderStampsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  if (!value.stamp_ids.empty()) obj["stampIds"] = toJsonValue(value.stamp_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderStampsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
  if (json.contains("stampIds")) fromJsonValue(json["stampIds"], out.stamp_ids);
}
inline bool operator==(const ::tokuly::stamp::v1::ReorderStampsRequest& a, const ::tokuly::stamp::v1::ReorderStampsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ReorderStampsRequest& a, const ::tokuly::stamp::v1::ReorderStampsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReorderStampsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReorderStampsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::ReorderStampsResponse& a, const ::tokuly::stamp::v1::ReorderStampsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ReorderStampsResponse& a, const ::tokuly::stamp::v1::ReorderStampsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReviewItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  if (!value.history.empty()) obj["history"] = toJsonValue(value.history);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReviewItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
  if (json.contains("history")) fromJsonValue(json["history"], out.history);
}
inline bool operator==(const ::tokuly::stamp::v1::ReviewItem& a, const ::tokuly::stamp::v1::ReviewItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ReviewItem& a, const ::tokuly::stamp::v1::ReviewItem& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::ReviewRecord& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.decision) != 0) obj["decision"] = toJsonValue(value.decision);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.moderator) obj["moderator"] = toJsonValue(*value.moderator);
  if (value.decided_at.seconds != 0 || value.decided_at.nanos != 0) obj["decidedAt"] = toJsonValue(value.decided_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::ReviewRecord& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("decision")) fromJsonValue(json["decision"], out.decision);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("moderator")) fromJsonValue(json["moderator"], out.moderator);
  if (json.contains("decidedAt")) fromJsonValue(json["decidedAt"], out.decided_at);
}
inline bool operator==(const ::tokuly::stamp::v1::ReviewRecord& a, const ::tokuly::stamp::v1::ReviewRecord& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::ReviewRecord& a, const ::tokuly::stamp::v1::ReviewRecord& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SaveStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SaveStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::stamp::v1::SaveStampRequest& a, const ::tokuly::stamp::v1::SaveStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SaveStampRequest& a, const ::tokuly::stamp::v1::SaveStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SaveStampResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.outcome) != 0) obj["outcome"] = toJsonValue(value.outcome);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SaveStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("outcome")) fromJsonValue(json["outcome"], out.outcome);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::SaveStampResponse& a, const ::tokuly::stamp::v1::SaveStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SaveStampResponse& a, const ::tokuly::stamp::v1::SaveStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SearchLibraryStampsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SearchLibraryStampsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::stamp::v1::SearchLibraryStampsRequest& a, const ::tokuly::stamp::v1::SearchLibraryStampsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SearchLibraryStampsRequest& a, const ::tokuly::stamp::v1::SearchLibraryStampsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SearchLibraryStampsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamps.empty()) obj["stamps"] = toJsonValue(value.stamps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SearchLibraryStampsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamps")) fromJsonValue(json["stamps"], out.stamps);
}
inline bool operator==(const ::tokuly::stamp::v1::SearchLibraryStampsResponse& a, const ::tokuly::stamp::v1::SearchLibraryStampsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SearchLibraryStampsResponse& a, const ::tokuly::stamp::v1::SearchLibraryStampsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SearchPacksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (static_cast<int32_t>(value.price) != 0) obj["price"] = toJsonValue(value.price);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SearchPacksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("price")) fromJsonValue(json["price"], out.price);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::SearchPacksRequest& a, const ::tokuly::stamp::v1::SearchPacksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SearchPacksRequest& a, const ::tokuly::stamp::v1::SearchPacksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SearchPacksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.packs.empty()) obj["packs"] = toJsonValue(value.packs);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SearchPacksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packs")) fromJsonValue(json["packs"], out.packs);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::stamp::v1::SearchPacksResponse& a, const ::tokuly::stamp::v1::SearchPacksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SearchPacksResponse& a, const ::tokuly::stamp::v1::SearchPacksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SetCreatorTrustedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.trusted != 0) obj["trusted"] = toJsonValue(value.trusted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SetCreatorTrustedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("trusted")) fromJsonValue(json["trusted"], out.trusted);
}
inline bool operator==(const ::tokuly::stamp::v1::SetCreatorTrustedRequest& a, const ::tokuly::stamp::v1::SetCreatorTrustedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SetCreatorTrustedRequest& a, const ::tokuly::stamp::v1::SetCreatorTrustedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SetCreatorTrustedResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SetCreatorTrustedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::SetCreatorTrustedResponse& a, const ::tokuly::stamp::v1::SetCreatorTrustedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SetCreatorTrustedResponse& a, const ::tokuly::stamp::v1::SetCreatorTrustedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SetPackFeaturedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  if (value.featured != 0) obj["featured"] = toJsonValue(value.featured);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SetPackFeaturedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
  if (json.contains("featured")) fromJsonValue(json["featured"], out.featured);
}
inline bool operator==(const ::tokuly::stamp::v1::SetPackFeaturedRequest& a, const ::tokuly::stamp::v1::SetPackFeaturedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SetPackFeaturedRequest& a, const ::tokuly::stamp::v1::SetPackFeaturedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SetPackFeaturedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SetPackFeaturedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::SetPackFeaturedResponse& a, const ::tokuly::stamp::v1::SetPackFeaturedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SetPackFeaturedResponse& a, const ::tokuly::stamp::v1::SetPackFeaturedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::Stamp& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stamp_ref) obj["stampRef"] = toJsonValue(*value.stamp_ref);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.keywords.empty()) obj["keywords"] = toJsonValue(value.keywords);
  if (value.personal != 0) obj["personal"] = toJsonValue(value.personal);
  if (value.favorited != 0) obj["favorited"] = toJsonValue(value.favorited);
  if (value.usable != 0) obj["usable"] = toJsonValue(value.usable);
  if (value.pending_review != 0) obj["pendingReview"] = toJsonValue(value.pending_review);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::Stamp& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampRef")) fromJsonValue(json["stampRef"], out.stamp_ref);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("keywords")) fromJsonValue(json["keywords"], out.keywords);
  if (json.contains("personal")) fromJsonValue(json["personal"], out.personal);
  if (json.contains("favorited")) fromJsonValue(json["favorited"], out.favorited);
  if (json.contains("usable")) fromJsonValue(json["usable"], out.usable);
  if (json.contains("pendingReview")) fromJsonValue(json["pendingReview"], out.pending_review);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::stamp::v1::Stamp& a, const ::tokuly::stamp::v1::Stamp& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::Stamp& a, const ::tokuly::stamp::v1::Stamp& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::StampSends& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.sends != 0) obj["sends"] = toJsonValue(value.sends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::StampSends& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("sends")) fromJsonValue(json["sends"], out.sends);
}
inline bool operator==(const ::tokuly::stamp::v1::StampSends& a, const ::tokuly::stamp::v1::StampSends& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::StampSends& a, const ::tokuly::stamp::v1::StampSends& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SubmitPackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SubmitPackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
}
inline bool operator==(const ::tokuly::stamp::v1::SubmitPackRequest& a, const ::tokuly::stamp::v1::SubmitPackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SubmitPackRequest& a, const ::tokuly::stamp::v1::SubmitPackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::SubmitPackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::SubmitPackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::SubmitPackResponse& a, const ::tokuly::stamp::v1::SubmitPackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::SubmitPackResponse& a, const ::tokuly::stamp::v1::SubmitPackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::TagCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.pack_count != 0) obj["packCount"] = toJsonValue(value.pack_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::TagCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("packCount")) fromJsonValue(json["packCount"], out.pack_count);
}
inline bool operator==(const ::tokuly::stamp::v1::TagCount& a, const ::tokuly::stamp::v1::TagCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::TagCount& a, const ::tokuly::stamp::v1::TagCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::TagList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::TagList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::stamp::v1::TagList& a, const ::tokuly::stamp::v1::TagList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::TagList& a, const ::tokuly::stamp::v1::TagList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UnfavoriteStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UnfavoriteStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::stamp::v1::UnfavoriteStampRequest& a, const ::tokuly::stamp::v1::UnfavoriteStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UnfavoriteStampRequest& a, const ::tokuly::stamp::v1::UnfavoriteStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UnfavoriteStampResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UnfavoriteStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::UnfavoriteStampResponse& a, const ::tokuly::stamp::v1::UnfavoriteStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UnfavoriteStampResponse& a, const ::tokuly::stamp::v1::UnfavoriteStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UninstallPackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UninstallPackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
}
inline bool operator==(const ::tokuly::stamp::v1::UninstallPackRequest& a, const ::tokuly::stamp::v1::UninstallPackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UninstallPackRequest& a, const ::tokuly::stamp::v1::UninstallPackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UninstallPackResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UninstallPackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::stamp::v1::UninstallPackResponse& a, const ::tokuly::stamp::v1::UninstallPackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UninstallPackResponse& a, const ::tokuly::stamp::v1::UninstallPackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UnpublishPackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UnpublishPackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
}
inline bool operator==(const ::tokuly::stamp::v1::UnpublishPackRequest& a, const ::tokuly::stamp::v1::UnpublishPackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UnpublishPackRequest& a, const ::tokuly::stamp::v1::UnpublishPackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UnpublishPackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UnpublishPackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::UnpublishPackResponse& a, const ::tokuly::stamp::v1::UnpublishPackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UnpublishPackResponse& a, const ::tokuly::stamp::v1::UnpublishPackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdatePackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.tags) obj["tags"] = toJsonValue(*value.tags);
  if (value.price) obj["price"] = toJsonValue(*value.price);
  if (value.cover_stamp_id) obj["coverStampId"] = toJsonValue(*value.cover_stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdatePackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("price")) fromJsonValue(json["price"], out.price);
  if (json.contains("coverStampId")) fromJsonValue(json["coverStampId"], out.cover_stamp_id);
}
inline bool operator==(const ::tokuly::stamp::v1::UpdatePackRequest& a, const ::tokuly::stamp::v1::UpdatePackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UpdatePackRequest& a, const ::tokuly::stamp::v1::UpdatePackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdatePackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.pack) obj["pack"] = toJsonValue(*value.pack);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdatePackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pack")) fromJsonValue(json["pack"], out.pack);
}
inline bool operator==(const ::tokuly::stamp::v1::UpdatePackResponse& a, const ::tokuly::stamp::v1::UpdatePackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UpdatePackResponse& a, const ::tokuly::stamp::v1::UpdatePackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdatePersonalStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.keywords) obj["keywords"] = toJsonValue(*value.keywords);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdatePersonalStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("keywords")) fromJsonValue(json["keywords"], out.keywords);
}
inline bool operator==(const ::tokuly::stamp::v1::UpdatePersonalStampRequest& a, const ::tokuly::stamp::v1::UpdatePersonalStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UpdatePersonalStampRequest& a, const ::tokuly::stamp::v1::UpdatePersonalStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdatePersonalStampResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdatePersonalStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
}
inline bool operator==(const ::tokuly::stamp::v1::UpdatePersonalStampResponse& a, const ::tokuly::stamp::v1::UpdatePersonalStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UpdatePersonalStampResponse& a, const ::tokuly::stamp::v1::UpdatePersonalStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdateStampRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.keywords) obj["keywords"] = toJsonValue(*value.keywords);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdateStampRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("keywords")) fromJsonValue(json["keywords"], out.keywords);
}
inline bool operator==(const ::tokuly::stamp::v1::UpdateStampRequest& a, const ::tokuly::stamp::v1::UpdateStampRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UpdateStampRequest& a, const ::tokuly::stamp::v1::UpdateStampRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UpdateStampResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UpdateStampResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
}
inline bool operator==(const ::tokuly::stamp::v1::UpdateStampResponse& a, const ::tokuly::stamp::v1::UpdateStampResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UpdateStampResponse& a, const ::tokuly::stamp::v1::UpdateStampResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::stamp::v1::UsageEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (static_cast<int32_t>(value.context) != 0) obj["context"] = toJsonValue(value.context);
  if (value.sent_at.seconds != 0 || value.sent_at.nanos != 0) obj["sentAt"] = toJsonValue(value.sent_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::stamp::v1::UsageEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("context")) fromJsonValue(json["context"], out.context);
  if (json.contains("sentAt")) fromJsonValue(json["sentAt"], out.sent_at);
}
inline bool operator==(const ::tokuly::stamp::v1::UsageEntry& a, const ::tokuly::stamp::v1::UsageEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::stamp::v1::UsageEntry& a, const ::tokuly::stamp::v1::UsageEntry& b) { return !(a == b); }

}  // namespace v1
}  // namespace stamp
}  // namespace tokuly

