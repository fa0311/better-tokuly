// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/emoji/v1/emoji.proto), generator cpp-generate/1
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
namespace emoji {
namespace v1 {
struct AddEmojiRequest;
struct AddEmojiResponse;
struct AliasList;
struct ApproveEmojiRequest;
struct ApproveEmojiResponse;
struct BulkDeleteEmojiRequest;
struct BulkDeleteEmojiResponse;
struct BulkUpdateEmojiRequest;
struct BulkUpdateEmojiResponse;
struct CatalogChanged;
struct Category;
struct CheckNameRequest;
struct CheckNameResponse;
struct ClearRecentEmojiRequest;
struct ClearRecentEmojiResponse;
struct CreateCategoryRequest;
struct CreateCategoryResponse;
struct CustomEmoji;
struct DeleteCategoryRequest;
struct DeleteCategoryResponse;
struct DeleteEmojiRequest;
struct DeleteEmojiResponse;
struct DisableEmojiRequest;
struct DisableEmojiResponse;
struct EmojiDetail;
struct EmojiEvent;
struct EnableEmojiRequest;
struct EnableEmojiResponse;
struct Export;
struct GetCatalogChangesRequest;
struct GetCatalogChangesResponse;
struct GetCatalogRequest;
struct GetCatalogResponse;
struct GetDeckRequest;
struct GetDeckResponse;
struct GetEmojiRequest;
struct GetEmojiResponse;
struct GetExportRequest;
struct GetExportResponse;
struct GetImportRequest;
struct GetImportResponse;
struct GetSubmitterProfileRequest;
struct GetSubmitterProfileResponse;
struct Import;
struct ImportEntry;
struct ListAuthorEmojiRequest;
struct ListAuthorEmojiResponse;
struct ListCategoriesRequest;
struct ListCategoriesResponse;
struct ListEmojiRequest;
struct ListEmojiResponse;
struct ListExportsRequest;
struct ListExportsResponse;
struct ListImportsRequest;
struct ListImportsResponse;
struct ListMySubmissionsRequest;
struct ListMySubmissionsResponse;
struct ListNewestEmojiRequest;
struct ListNewestEmojiResponse;
struct ListPopularEmojiRequest;
struct ListPopularEmojiResponse;
struct ListRecentEmojiRequest;
struct ListRecentEmojiResponse;
struct ListReviewQueueRequest;
struct ListReviewQueueResponse;
struct ListTrustedSubmittersRequest;
struct ListTrustedSubmittersResponse;
struct PickerItem;
struct RecordUseRequest;
struct RecordUseResponse;
struct RejectEmojiRequest;
struct RejectEmojiResponse;
struct RenameCategoryRequest;
struct RenameCategoryResponse;
struct ReorderCategoriesRequest;
struct ReorderCategoriesResponse;
struct ResetDeckRequest;
struct ResetDeckResponse;
struct ReviewRecord;
struct SearchEmojiRequest;
struct SearchEmojiResponse;
struct SetDeckRequest;
struct SetDeckResponse;
struct SetSubmitterTrustedRequest;
struct SetSubmitterTrustedResponse;
struct StartExportRequest;
struct StartExportResponse;
struct StartImportRequest;
struct StartImportResponse;
struct SubmitEmojiRequest;
struct SubmitEmojiResponse;
struct SubmitterProfile;
struct TrustedSubmitter;
struct UpdateEmojiRequest;
struct UpdateEmojiResponse;
struct UpdateSubmissionRequest;
struct UpdateSubmissionResponse;
struct WithdrawSubmissionRequest;
struct WithdrawSubmissionResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class EmojiState : int32_t {
  EMOJI_STATE_UNSPECIFIED = 0,
  EMOJI_STATE_PENDING = 1,
  EMOJI_STATE_APPROVED = 2,
  EMOJI_STATE_REJECTED = 3,
  EMOJI_STATE_DISABLED = 4,
};

enum class ExportStatus : int32_t {
  EXPORT_STATUS_UNSPECIFIED = 0,
  EXPORT_STATUS_QUEUED = 1,
  EXPORT_STATUS_RUNNING = 2,
  EXPORT_STATUS_READY = 3,
  EXPORT_STATUS_FAILED = 4,
  EXPORT_STATUS_EXPIRED = 5,
};

enum class ImportConflictPolicy : int32_t {
  IMPORT_CONFLICT_POLICY_UNSPECIFIED = 0,
  IMPORT_CONFLICT_POLICY_SKIP = 1,
  IMPORT_CONFLICT_POLICY_RENAME = 2,
};

enum class ImportEntryStatus : int32_t {
  IMPORT_ENTRY_STATUS_UNSPECIFIED = 0,
  IMPORT_ENTRY_STATUS_PROCESSING = 1,
  IMPORT_ENTRY_STATUS_IMPORTED = 2,
  IMPORT_ENTRY_STATUS_RENAMED = 3,
  IMPORT_ENTRY_STATUS_SKIPPED = 4,
  IMPORT_ENTRY_STATUS_FAILED = 5,
};

enum class ImportStatus : int32_t {
  IMPORT_STATUS_UNSPECIFIED = 0,
  IMPORT_STATUS_QUEUED = 1,
  IMPORT_STATUS_RUNNING = 2,
  IMPORT_STATUS_COMPLETED = 3,
  IMPORT_STATUS_FAILED = 4,
};

enum class ReviewAction : int32_t {
  REVIEW_ACTION_UNSPECIFIED = 0,
  REVIEW_ACTION_SUBMITTED = 1,
  REVIEW_ACTION_APPROVED = 2,
  REVIEW_ACTION_REJECTED = 3,
  REVIEW_ACTION_DISABLED = 4,
  REVIEW_ACTION_ENABLED = 5,
  REVIEW_ACTION_ADDED = 6,
  REVIEW_ACTION_IMPORTED = 7,
  REVIEW_ACTION_EDITED = 8,
  REVIEW_ACTION_TAKEN_DOWN = 9,
};

struct AddEmojiRequest {
  std::string name{};
  std::string asset_id{};
  std::string category{};
  std::vector<std::string> aliases;
  std::string license{};
  bool sensitive{};
  bool local_only{};
  std::string author_id{};
};

struct AddEmojiResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct AliasList {
  std::vector<std::string> aliases;
};

struct ApproveEmojiRequest {
  std::string emoji_id{};
};

struct ApproveEmojiResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct BulkDeleteEmojiRequest {
  std::vector<std::string> emoji_ids;
};

struct BulkDeleteEmojiResponse {
  int32_t deleted_count{};
};

struct BulkUpdateEmojiRequest {
  std::vector<std::string> emoji_ids;
  struct Oneof_change_set_category { std::string value; };
  struct Oneof_change_add_aliases { std::unique_ptr<::tokuly::emoji::v1::AliasList> value; };
  struct Oneof_change_remove_aliases { std::unique_ptr<::tokuly::emoji::v1::AliasList> value; };
  struct Oneof_change_set_aliases { std::unique_ptr<::tokuly::emoji::v1::AliasList> value; };
  struct Oneof_change_set_license { std::string value; };
  struct Oneof_change_set_sensitive { bool value; };
  struct Oneof_change_set_local_only { bool value; };
  enum class ChangeCase { kNone = 0, kSetCategory, kAddAliases, kRemoveAliases, kSetAliases, kSetLicense, kSetSensitive, kSetLocalOnly };
  std::variant<std::monostate, Oneof_change_set_category, Oneof_change_add_aliases, Oneof_change_remove_aliases, Oneof_change_set_aliases, Oneof_change_set_license, Oneof_change_set_sensitive, Oneof_change_set_local_only> change;
  ChangeCase change_case() const {
    if (std::holds_alternative<Oneof_change_set_category>(change)) return ChangeCase::kSetCategory;
    if (std::holds_alternative<Oneof_change_add_aliases>(change)) return ChangeCase::kAddAliases;
    if (std::holds_alternative<Oneof_change_remove_aliases>(change)) return ChangeCase::kRemoveAliases;
    if (std::holds_alternative<Oneof_change_set_aliases>(change)) return ChangeCase::kSetAliases;
    if (std::holds_alternative<Oneof_change_set_license>(change)) return ChangeCase::kSetLicense;
    if (std::holds_alternative<Oneof_change_set_sensitive>(change)) return ChangeCase::kSetSensitive;
    if (std::holds_alternative<Oneof_change_set_local_only>(change)) return ChangeCase::kSetLocalOnly;
    return ChangeCase::kNone;
  }
};

struct BulkUpdateEmojiResponse {
  int32_t updated_count{};
};

struct CatalogChanged {
  int64_t version{};
};

struct Category {
  std::string name{};
  int32_t emoji_count{};
};

struct CheckNameRequest {
  std::string name{};
};

struct CheckNameResponse {
  bool available{};
  std::string name{};
  std::string reason{};
};

struct ClearRecentEmojiRequest {
};

struct ClearRecentEmojiResponse {
};

struct CreateCategoryRequest {
  std::string name{};
};

struct CreateCategoryResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Category>> categories;
};

struct CustomEmoji {
  std::string id{};
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  bool animated{};
  std::string category{};
  std::vector<std::string> aliases;
  bool sensitive{};
  bool local_only{};
  ::tokuly::Timestamp added_at{};
};

struct DeleteCategoryRequest {
  std::string name{};
  std::string move_to{};
};

struct DeleteCategoryResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Category>> categories;
};

struct DeleteEmojiRequest {
  std::string emoji_id{};
};

struct DeleteEmojiResponse {
};

struct DisableEmojiRequest {
  std::string emoji_id{};
  std::string reason{};
};

struct DisableEmojiResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct EmojiDetail {
  std::unique_ptr<::tokuly::emoji::v1::CustomEmoji> emoji;
  ::tokuly::emoji::v1::EmojiState state{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  std::string license{};
  int64_t use_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
  std::string review_note{};
  ::tokuly::Timestamp reviewed_at{};
  std::vector<std::unique_ptr<::tokuly::emoji::v1::ReviewRecord>> history;
  bool can_edit{};
};

struct EmojiEvent {
  struct Oneof_event_catalog_changed { std::unique_ptr<::tokuly::emoji::v1::CatalogChanged> value; };
  struct Oneof_event_submission_updated { std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> value; };
  struct Oneof_event_import_updated { std::unique_ptr<::tokuly::emoji::v1::Import> value; };
  struct Oneof_event_export_updated { std::unique_ptr<::tokuly::emoji::v1::Export> value; };
  enum class EventCase { kNone = 0, kCatalogChanged, kSubmissionUpdated, kImportUpdated, kExportUpdated };
  std::variant<std::monostate, Oneof_event_catalog_changed, Oneof_event_submission_updated, Oneof_event_import_updated, Oneof_event_export_updated> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_catalog_changed>(event)) return EventCase::kCatalogChanged;
    if (std::holds_alternative<Oneof_event_submission_updated>(event)) return EventCase::kSubmissionUpdated;
    if (std::holds_alternative<Oneof_event_import_updated>(event)) return EventCase::kImportUpdated;
    if (std::holds_alternative<Oneof_event_export_updated>(event)) return EventCase::kExportUpdated;
    return EventCase::kNone;
  }
};

struct EnableEmojiRequest {
  std::string emoji_id{};
};

struct EnableEmojiResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct Export {
  std::string id{};
  ::tokuly::emoji::v1::ExportStatus status{};
  bool by_category{};
  std::string category{};
  int32_t emoji_count{};
  int64_t size_bytes{};
  std::string download_url{};
  std::string error{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> requested_by;
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp completed_at{};
  ::tokuly::Timestamp expires_at{};
};

struct GetCatalogChangesRequest {
  int64_t since_version{};
};

struct GetCatalogChangesResponse {
  int64_t version{};
  bool full{};
  std::vector<std::unique_ptr<::tokuly::emoji::v1::CustomEmoji>> upserted;
  std::vector<std::string> removed_ids;
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Category>> categories;
};

struct GetCatalogRequest {
};

struct GetCatalogResponse {
  int64_t version{};
  std::vector<std::unique_ptr<::tokuly::emoji::v1::CustomEmoji>> emojis;
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Category>> categories;
};

struct GetDeckRequest {
};

struct GetDeckResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::PickerItem>> items;
  bool is_default{};
};

struct GetEmojiRequest {
  std::string emoji{};
};

struct GetEmojiResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct GetExportRequest {
  std::string export_id{};
};

struct GetExportResponse {
  std::unique_ptr<::tokuly::emoji::v1::Export> export_;
};

struct GetImportRequest {
  std::string import_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetImportResponse {
  std::unique_ptr<::tokuly::emoji::v1::Import> import;
  std::vector<std::unique_ptr<::tokuly::emoji::v1::ImportEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetSubmitterProfileRequest {
};

struct GetSubmitterProfileResponse {
  std::unique_ptr<::tokuly::emoji::v1::SubmitterProfile> profile;
};

struct Import {
  std::string id{};
  ::tokuly::emoji::v1::ImportStatus status{};
  ::tokuly::emoji::v1::ImportConflictPolicy on_conflict{};
  std::string category{};
  std::string source_host{};
  int32_t total_count{};
  int32_t imported_count{};
  int32_t skipped_count{};
  int32_t failed_count{};
  std::string error{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> requested_by;
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp completed_at{};
};

struct ImportEntry {
  std::string source_name{};
  std::string file_name{};
  ::tokuly::emoji::v1::ImportEntryStatus status{};
  std::string name{};
  std::string reason{};
  std::string emoji_id{};
};

struct ListAuthorEmojiRequest {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAuthorEmojiResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::CustomEmoji>> emojis;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListCategoriesRequest {
};

struct ListCategoriesResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Category>> categories;
  int32_t uncategorized_count{};
};

struct ListEmojiRequest {
  ::tokuly::emoji::v1::EmojiState state{};
  std::string query{};
  std::optional<std::string> category;
  std::string author_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListEmojiResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::EmojiDetail>> emojis;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListExportsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListExportsResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Export>> exports;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListImportsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListImportsResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Import>> imports;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMySubmissionsRequest {
  ::tokuly::emoji::v1::EmojiState state{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMySubmissionsResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::EmojiDetail>> emojis;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListNewestEmojiRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListNewestEmojiResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::CustomEmoji>> emojis;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPopularEmojiRequest {
  int32_t limit{};
};

struct ListPopularEmojiResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::CustomEmoji>> emojis;
};

struct ListRecentEmojiRequest {
  int32_t limit{};
};

struct ListRecentEmojiResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::PickerItem>> items;
};

struct ListReviewQueueRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListReviewQueueResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::EmojiDetail>> emojis;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t pending_count{};
};

struct ListTrustedSubmittersRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListTrustedSubmittersResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::TrustedSubmitter>> submitters;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct PickerItem {
  std::string emoji{};
  std::unique_ptr<::tokuly::emoji::v1::CustomEmoji> custom;
};

struct RecordUseRequest {
  std::vector<std::string> emojis;
};

struct RecordUseResponse {
};

struct RejectEmojiRequest {
  std::string emoji_id{};
  std::string reason{};
};

struct RejectEmojiResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct RenameCategoryRequest {
  std::string name{};
  std::string new_name{};
};

struct RenameCategoryResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Category>> categories;
};

struct ReorderCategoriesRequest {
  std::vector<std::string> names;
};

struct ReorderCategoriesResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::Category>> categories;
};

struct ResetDeckRequest {
};

struct ResetDeckResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::PickerItem>> items;
};

struct ReviewRecord {
  ::tokuly::emoji::v1::ReviewAction action{};
  std::string note{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> actor;
  ::tokuly::Timestamp created_at{};
};

struct SearchEmojiRequest {
  std::string query{};
  std::optional<std::string> category;
  int32_t limit{};
};

struct SearchEmojiResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::CustomEmoji>> emojis;
};

struct SetDeckRequest {
  std::vector<std::string> emojis;
};

struct SetDeckResponse {
  std::vector<std::unique_ptr<::tokuly::emoji::v1::PickerItem>> items;
};

struct SetSubmitterTrustedRequest {
  std::string user_id{};
  bool trusted{};
};

struct SetSubmitterTrustedResponse {
};

struct StartExportRequest {
  std::optional<std::string> category;
};

struct StartExportResponse {
  std::unique_ptr<::tokuly::emoji::v1::Export> export_;
};

struct StartImportRequest {
  std::string asset_id{};
  ::tokuly::emoji::v1::ImportConflictPolicy on_conflict{};
  std::string category{};
};

struct StartImportResponse {
  std::unique_ptr<::tokuly::emoji::v1::Import> import;
};

struct SubmitEmojiRequest {
  std::string name{};
  std::string asset_id{};
  std::string category{};
  std::vector<std::string> aliases;
  std::string license{};
  bool sensitive{};
};

struct SubmitEmojiResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct SubmitterProfile {
  bool trusted{};
  int32_t pending_count{};
  int32_t max_pending{};
  int32_t approved_count{};
  int64_t max_image_bytes{};
  int32_t min_image_edge{};
  int32_t max_aliases{};
};

struct TrustedSubmitter {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp trusted_at{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> trusted_by;
  int32_t approved_count{};
};

struct UpdateEmojiRequest {
  std::string emoji_id{};
  std::optional<std::string> name;
  std::optional<std::string> asset_id;
  std::optional<std::string> category;
  std::unique_ptr<::tokuly::emoji::v1::AliasList> aliases;
  std::optional<std::string> license;
  std::optional<bool> sensitive;
  std::optional<bool> local_only;
  std::optional<std::string> author_id;
};

struct UpdateEmojiResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct UpdateSubmissionRequest {
  std::string emoji_id{};
  std::optional<std::string> name;
  std::optional<std::string> asset_id;
  std::optional<std::string> category;
  std::unique_ptr<::tokuly::emoji::v1::AliasList> aliases;
  std::optional<std::string> license;
  std::optional<bool> sensitive;
};

struct UpdateSubmissionResponse {
  std::unique_ptr<::tokuly::emoji::v1::EmojiDetail> emoji;
};

struct WithdrawSubmissionRequest {
  std::string emoji_id{};
};

struct WithdrawSubmissionResponse {
};

inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::EmojiState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EmojiState& out);
inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ExportStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ExportStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ImportConflictPolicy value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ImportConflictPolicy& out);
inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ImportEntryStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ImportEntryStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ImportStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ImportStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ReviewAction value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ReviewAction& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::AddEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::AddEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::AddEmojiRequest& a, const ::tokuly::emoji::v1::AddEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::AddEmojiRequest& a, const ::tokuly::emoji::v1::AddEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::AddEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::AddEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::AddEmojiResponse& a, const ::tokuly::emoji::v1::AddEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::AddEmojiResponse& a, const ::tokuly::emoji::v1::AddEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::AliasList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::AliasList& out);
inline bool operator==(const ::tokuly::emoji::v1::AliasList& a, const ::tokuly::emoji::v1::AliasList& b);
inline bool operator!=(const ::tokuly::emoji::v1::AliasList& a, const ::tokuly::emoji::v1::AliasList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ApproveEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ApproveEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ApproveEmojiRequest& a, const ::tokuly::emoji::v1::ApproveEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ApproveEmojiRequest& a, const ::tokuly::emoji::v1::ApproveEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ApproveEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ApproveEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ApproveEmojiResponse& a, const ::tokuly::emoji::v1::ApproveEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ApproveEmojiResponse& a, const ::tokuly::emoji::v1::ApproveEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::BulkDeleteEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& a, const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& a, const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::BulkDeleteEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& a, const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& a, const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::BulkUpdateEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& a, const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& a, const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::BulkUpdateEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& a, const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& a, const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CatalogChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CatalogChanged& out);
inline bool operator==(const ::tokuly::emoji::v1::CatalogChanged& a, const ::tokuly::emoji::v1::CatalogChanged& b);
inline bool operator!=(const ::tokuly::emoji::v1::CatalogChanged& a, const ::tokuly::emoji::v1::CatalogChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::Category& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::Category& out);
inline bool operator==(const ::tokuly::emoji::v1::Category& a, const ::tokuly::emoji::v1::Category& b);
inline bool operator!=(const ::tokuly::emoji::v1::Category& a, const ::tokuly::emoji::v1::Category& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CheckNameRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CheckNameRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::CheckNameRequest& a, const ::tokuly::emoji::v1::CheckNameRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::CheckNameRequest& a, const ::tokuly::emoji::v1::CheckNameRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CheckNameResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CheckNameResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::CheckNameResponse& a, const ::tokuly::emoji::v1::CheckNameResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::CheckNameResponse& a, const ::tokuly::emoji::v1::CheckNameResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ClearRecentEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ClearRecentEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ClearRecentEmojiRequest& a, const ::tokuly::emoji::v1::ClearRecentEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ClearRecentEmojiRequest& a, const ::tokuly::emoji::v1::ClearRecentEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ClearRecentEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ClearRecentEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ClearRecentEmojiResponse& a, const ::tokuly::emoji::v1::ClearRecentEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ClearRecentEmojiResponse& a, const ::tokuly::emoji::v1::ClearRecentEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CreateCategoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CreateCategoryRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::CreateCategoryRequest& a, const ::tokuly::emoji::v1::CreateCategoryRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::CreateCategoryRequest& a, const ::tokuly::emoji::v1::CreateCategoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CreateCategoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CreateCategoryResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::CreateCategoryResponse& a, const ::tokuly::emoji::v1::CreateCategoryResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::CreateCategoryResponse& a, const ::tokuly::emoji::v1::CreateCategoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CustomEmoji& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CustomEmoji& out);
inline bool operator==(const ::tokuly::emoji::v1::CustomEmoji& a, const ::tokuly::emoji::v1::CustomEmoji& b);
inline bool operator!=(const ::tokuly::emoji::v1::CustomEmoji& a, const ::tokuly::emoji::v1::CustomEmoji& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DeleteCategoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DeleteCategoryRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::DeleteCategoryRequest& a, const ::tokuly::emoji::v1::DeleteCategoryRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::DeleteCategoryRequest& a, const ::tokuly::emoji::v1::DeleteCategoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DeleteCategoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DeleteCategoryResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::DeleteCategoryResponse& a, const ::tokuly::emoji::v1::DeleteCategoryResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::DeleteCategoryResponse& a, const ::tokuly::emoji::v1::DeleteCategoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DeleteEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DeleteEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::DeleteEmojiRequest& a, const ::tokuly::emoji::v1::DeleteEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::DeleteEmojiRequest& a, const ::tokuly::emoji::v1::DeleteEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DeleteEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DeleteEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::DeleteEmojiResponse& a, const ::tokuly::emoji::v1::DeleteEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::DeleteEmojiResponse& a, const ::tokuly::emoji::v1::DeleteEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DisableEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DisableEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::DisableEmojiRequest& a, const ::tokuly::emoji::v1::DisableEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::DisableEmojiRequest& a, const ::tokuly::emoji::v1::DisableEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DisableEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DisableEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::DisableEmojiResponse& a, const ::tokuly::emoji::v1::DisableEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::DisableEmojiResponse& a, const ::tokuly::emoji::v1::DisableEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::EmojiDetail& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EmojiDetail& out);
inline bool operator==(const ::tokuly::emoji::v1::EmojiDetail& a, const ::tokuly::emoji::v1::EmojiDetail& b);
inline bool operator!=(const ::tokuly::emoji::v1::EmojiDetail& a, const ::tokuly::emoji::v1::EmojiDetail& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::EmojiEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EmojiEvent& out);
inline bool operator==(const ::tokuly::emoji::v1::EmojiEvent& a, const ::tokuly::emoji::v1::EmojiEvent& b);
inline bool operator!=(const ::tokuly::emoji::v1::EmojiEvent& a, const ::tokuly::emoji::v1::EmojiEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::EnableEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EnableEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::EnableEmojiRequest& a, const ::tokuly::emoji::v1::EnableEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::EnableEmojiRequest& a, const ::tokuly::emoji::v1::EnableEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::EnableEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EnableEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::EnableEmojiResponse& a, const ::tokuly::emoji::v1::EnableEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::EnableEmojiResponse& a, const ::tokuly::emoji::v1::EnableEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::Export& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::Export& out);
inline bool operator==(const ::tokuly::emoji::v1::Export& a, const ::tokuly::emoji::v1::Export& b);
inline bool operator!=(const ::tokuly::emoji::v1::Export& a, const ::tokuly::emoji::v1::Export& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetCatalogChangesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetCatalogChangesRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::GetCatalogChangesRequest& a, const ::tokuly::emoji::v1::GetCatalogChangesRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetCatalogChangesRequest& a, const ::tokuly::emoji::v1::GetCatalogChangesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetCatalogChangesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetCatalogChangesResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::GetCatalogChangesResponse& a, const ::tokuly::emoji::v1::GetCatalogChangesResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetCatalogChangesResponse& a, const ::tokuly::emoji::v1::GetCatalogChangesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetCatalogRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetCatalogRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::GetCatalogRequest& a, const ::tokuly::emoji::v1::GetCatalogRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetCatalogRequest& a, const ::tokuly::emoji::v1::GetCatalogRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetCatalogResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetCatalogResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::GetCatalogResponse& a, const ::tokuly::emoji::v1::GetCatalogResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetCatalogResponse& a, const ::tokuly::emoji::v1::GetCatalogResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetDeckRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetDeckRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::GetDeckRequest& a, const ::tokuly::emoji::v1::GetDeckRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetDeckRequest& a, const ::tokuly::emoji::v1::GetDeckRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetDeckResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetDeckResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::GetDeckResponse& a, const ::tokuly::emoji::v1::GetDeckResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetDeckResponse& a, const ::tokuly::emoji::v1::GetDeckResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::GetEmojiRequest& a, const ::tokuly::emoji::v1::GetEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetEmojiRequest& a, const ::tokuly::emoji::v1::GetEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::GetEmojiResponse& a, const ::tokuly::emoji::v1::GetEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetEmojiResponse& a, const ::tokuly::emoji::v1::GetEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetExportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetExportRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::GetExportRequest& a, const ::tokuly::emoji::v1::GetExportRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetExportRequest& a, const ::tokuly::emoji::v1::GetExportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetExportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetExportResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::GetExportResponse& a, const ::tokuly::emoji::v1::GetExportResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetExportResponse& a, const ::tokuly::emoji::v1::GetExportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetImportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetImportRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::GetImportRequest& a, const ::tokuly::emoji::v1::GetImportRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetImportRequest& a, const ::tokuly::emoji::v1::GetImportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetImportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetImportResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::GetImportResponse& a, const ::tokuly::emoji::v1::GetImportResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetImportResponse& a, const ::tokuly::emoji::v1::GetImportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetSubmitterProfileRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetSubmitterProfileRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::GetSubmitterProfileRequest& a, const ::tokuly::emoji::v1::GetSubmitterProfileRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetSubmitterProfileRequest& a, const ::tokuly::emoji::v1::GetSubmitterProfileRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetSubmitterProfileResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetSubmitterProfileResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::GetSubmitterProfileResponse& a, const ::tokuly::emoji::v1::GetSubmitterProfileResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::GetSubmitterProfileResponse& a, const ::tokuly::emoji::v1::GetSubmitterProfileResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::Import& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::Import& out);
inline bool operator==(const ::tokuly::emoji::v1::Import& a, const ::tokuly::emoji::v1::Import& b);
inline bool operator!=(const ::tokuly::emoji::v1::Import& a, const ::tokuly::emoji::v1::Import& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ImportEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ImportEntry& out);
inline bool operator==(const ::tokuly::emoji::v1::ImportEntry& a, const ::tokuly::emoji::v1::ImportEntry& b);
inline bool operator!=(const ::tokuly::emoji::v1::ImportEntry& a, const ::tokuly::emoji::v1::ImportEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListAuthorEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListAuthorEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListAuthorEmojiRequest& a, const ::tokuly::emoji::v1::ListAuthorEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListAuthorEmojiRequest& a, const ::tokuly::emoji::v1::ListAuthorEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListAuthorEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListAuthorEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListAuthorEmojiResponse& a, const ::tokuly::emoji::v1::ListAuthorEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListAuthorEmojiResponse& a, const ::tokuly::emoji::v1::ListAuthorEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListCategoriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListCategoriesRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListCategoriesRequest& a, const ::tokuly::emoji::v1::ListCategoriesRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListCategoriesRequest& a, const ::tokuly::emoji::v1::ListCategoriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListCategoriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListCategoriesResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListCategoriesResponse& a, const ::tokuly::emoji::v1::ListCategoriesResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListCategoriesResponse& a, const ::tokuly::emoji::v1::ListCategoriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListEmojiRequest& a, const ::tokuly::emoji::v1::ListEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListEmojiRequest& a, const ::tokuly::emoji::v1::ListEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListEmojiResponse& a, const ::tokuly::emoji::v1::ListEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListEmojiResponse& a, const ::tokuly::emoji::v1::ListEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListExportsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListExportsRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListExportsRequest& a, const ::tokuly::emoji::v1::ListExportsRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListExportsRequest& a, const ::tokuly::emoji::v1::ListExportsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListExportsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListExportsResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListExportsResponse& a, const ::tokuly::emoji::v1::ListExportsResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListExportsResponse& a, const ::tokuly::emoji::v1::ListExportsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListImportsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListImportsRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListImportsRequest& a, const ::tokuly::emoji::v1::ListImportsRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListImportsRequest& a, const ::tokuly::emoji::v1::ListImportsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListImportsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListImportsResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListImportsResponse& a, const ::tokuly::emoji::v1::ListImportsResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListImportsResponse& a, const ::tokuly::emoji::v1::ListImportsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListMySubmissionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListMySubmissionsRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListMySubmissionsRequest& a, const ::tokuly::emoji::v1::ListMySubmissionsRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListMySubmissionsRequest& a, const ::tokuly::emoji::v1::ListMySubmissionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListMySubmissionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListMySubmissionsResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListMySubmissionsResponse& a, const ::tokuly::emoji::v1::ListMySubmissionsResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListMySubmissionsResponse& a, const ::tokuly::emoji::v1::ListMySubmissionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListNewestEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListNewestEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListNewestEmojiRequest& a, const ::tokuly::emoji::v1::ListNewestEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListNewestEmojiRequest& a, const ::tokuly::emoji::v1::ListNewestEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListNewestEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListNewestEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListNewestEmojiResponse& a, const ::tokuly::emoji::v1::ListNewestEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListNewestEmojiResponse& a, const ::tokuly::emoji::v1::ListNewestEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListPopularEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListPopularEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListPopularEmojiRequest& a, const ::tokuly::emoji::v1::ListPopularEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListPopularEmojiRequest& a, const ::tokuly::emoji::v1::ListPopularEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListPopularEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListPopularEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListPopularEmojiResponse& a, const ::tokuly::emoji::v1::ListPopularEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListPopularEmojiResponse& a, const ::tokuly::emoji::v1::ListPopularEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListRecentEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListRecentEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListRecentEmojiRequest& a, const ::tokuly::emoji::v1::ListRecentEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListRecentEmojiRequest& a, const ::tokuly::emoji::v1::ListRecentEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListRecentEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListRecentEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListRecentEmojiResponse& a, const ::tokuly::emoji::v1::ListRecentEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListRecentEmojiResponse& a, const ::tokuly::emoji::v1::ListRecentEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListReviewQueueRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListReviewQueueRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListReviewQueueRequest& a, const ::tokuly::emoji::v1::ListReviewQueueRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListReviewQueueRequest& a, const ::tokuly::emoji::v1::ListReviewQueueRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListReviewQueueResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListReviewQueueResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListReviewQueueResponse& a, const ::tokuly::emoji::v1::ListReviewQueueResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListReviewQueueResponse& a, const ::tokuly::emoji::v1::ListReviewQueueResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListTrustedSubmittersRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& a, const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& a, const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListTrustedSubmittersResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& a, const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& a, const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::PickerItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::PickerItem& out);
inline bool operator==(const ::tokuly::emoji::v1::PickerItem& a, const ::tokuly::emoji::v1::PickerItem& b);
inline bool operator!=(const ::tokuly::emoji::v1::PickerItem& a, const ::tokuly::emoji::v1::PickerItem& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RecordUseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RecordUseRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::RecordUseRequest& a, const ::tokuly::emoji::v1::RecordUseRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::RecordUseRequest& a, const ::tokuly::emoji::v1::RecordUseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RecordUseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RecordUseResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::RecordUseResponse& a, const ::tokuly::emoji::v1::RecordUseResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::RecordUseResponse& a, const ::tokuly::emoji::v1::RecordUseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RejectEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RejectEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::RejectEmojiRequest& a, const ::tokuly::emoji::v1::RejectEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::RejectEmojiRequest& a, const ::tokuly::emoji::v1::RejectEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RejectEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RejectEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::RejectEmojiResponse& a, const ::tokuly::emoji::v1::RejectEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::RejectEmojiResponse& a, const ::tokuly::emoji::v1::RejectEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RenameCategoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RenameCategoryRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::RenameCategoryRequest& a, const ::tokuly::emoji::v1::RenameCategoryRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::RenameCategoryRequest& a, const ::tokuly::emoji::v1::RenameCategoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RenameCategoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RenameCategoryResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::RenameCategoryResponse& a, const ::tokuly::emoji::v1::RenameCategoryResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::RenameCategoryResponse& a, const ::tokuly::emoji::v1::RenameCategoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ReorderCategoriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ReorderCategoriesRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ReorderCategoriesRequest& a, const ::tokuly::emoji::v1::ReorderCategoriesRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ReorderCategoriesRequest& a, const ::tokuly::emoji::v1::ReorderCategoriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ReorderCategoriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ReorderCategoriesResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ReorderCategoriesResponse& a, const ::tokuly::emoji::v1::ReorderCategoriesResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ReorderCategoriesResponse& a, const ::tokuly::emoji::v1::ReorderCategoriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ResetDeckRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ResetDeckRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::ResetDeckRequest& a, const ::tokuly::emoji::v1::ResetDeckRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::ResetDeckRequest& a, const ::tokuly::emoji::v1::ResetDeckRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ResetDeckResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ResetDeckResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::ResetDeckResponse& a, const ::tokuly::emoji::v1::ResetDeckResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::ResetDeckResponse& a, const ::tokuly::emoji::v1::ResetDeckResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ReviewRecord& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ReviewRecord& out);
inline bool operator==(const ::tokuly::emoji::v1::ReviewRecord& a, const ::tokuly::emoji::v1::ReviewRecord& b);
inline bool operator!=(const ::tokuly::emoji::v1::ReviewRecord& a, const ::tokuly::emoji::v1::ReviewRecord& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SearchEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SearchEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::SearchEmojiRequest& a, const ::tokuly::emoji::v1::SearchEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::SearchEmojiRequest& a, const ::tokuly::emoji::v1::SearchEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SearchEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SearchEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::SearchEmojiResponse& a, const ::tokuly::emoji::v1::SearchEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::SearchEmojiResponse& a, const ::tokuly::emoji::v1::SearchEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SetDeckRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SetDeckRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::SetDeckRequest& a, const ::tokuly::emoji::v1::SetDeckRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::SetDeckRequest& a, const ::tokuly::emoji::v1::SetDeckRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SetDeckResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SetDeckResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::SetDeckResponse& a, const ::tokuly::emoji::v1::SetDeckResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::SetDeckResponse& a, const ::tokuly::emoji::v1::SetDeckResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SetSubmitterTrustedRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& a, const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& a, const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SetSubmitterTrustedResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& a, const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& a, const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::StartExportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::StartExportRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::StartExportRequest& a, const ::tokuly::emoji::v1::StartExportRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::StartExportRequest& a, const ::tokuly::emoji::v1::StartExportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::StartExportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::StartExportResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::StartExportResponse& a, const ::tokuly::emoji::v1::StartExportResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::StartExportResponse& a, const ::tokuly::emoji::v1::StartExportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::StartImportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::StartImportRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::StartImportRequest& a, const ::tokuly::emoji::v1::StartImportRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::StartImportRequest& a, const ::tokuly::emoji::v1::StartImportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::StartImportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::StartImportResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::StartImportResponse& a, const ::tokuly::emoji::v1::StartImportResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::StartImportResponse& a, const ::tokuly::emoji::v1::StartImportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SubmitEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SubmitEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::SubmitEmojiRequest& a, const ::tokuly::emoji::v1::SubmitEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::SubmitEmojiRequest& a, const ::tokuly::emoji::v1::SubmitEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SubmitEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SubmitEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::SubmitEmojiResponse& a, const ::tokuly::emoji::v1::SubmitEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::SubmitEmojiResponse& a, const ::tokuly::emoji::v1::SubmitEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SubmitterProfile& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SubmitterProfile& out);
inline bool operator==(const ::tokuly::emoji::v1::SubmitterProfile& a, const ::tokuly::emoji::v1::SubmitterProfile& b);
inline bool operator!=(const ::tokuly::emoji::v1::SubmitterProfile& a, const ::tokuly::emoji::v1::SubmitterProfile& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::TrustedSubmitter& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::TrustedSubmitter& out);
inline bool operator==(const ::tokuly::emoji::v1::TrustedSubmitter& a, const ::tokuly::emoji::v1::TrustedSubmitter& b);
inline bool operator!=(const ::tokuly::emoji::v1::TrustedSubmitter& a, const ::tokuly::emoji::v1::TrustedSubmitter& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::UpdateEmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::UpdateEmojiRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::UpdateEmojiRequest& a, const ::tokuly::emoji::v1::UpdateEmojiRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::UpdateEmojiRequest& a, const ::tokuly::emoji::v1::UpdateEmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::UpdateEmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::UpdateEmojiResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::UpdateEmojiResponse& a, const ::tokuly::emoji::v1::UpdateEmojiResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::UpdateEmojiResponse& a, const ::tokuly::emoji::v1::UpdateEmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::UpdateSubmissionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::UpdateSubmissionRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::UpdateSubmissionRequest& a, const ::tokuly::emoji::v1::UpdateSubmissionRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::UpdateSubmissionRequest& a, const ::tokuly::emoji::v1::UpdateSubmissionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::UpdateSubmissionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::UpdateSubmissionResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::UpdateSubmissionResponse& a, const ::tokuly::emoji::v1::UpdateSubmissionResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::UpdateSubmissionResponse& a, const ::tokuly::emoji::v1::UpdateSubmissionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::WithdrawSubmissionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::WithdrawSubmissionRequest& out);
inline bool operator==(const ::tokuly::emoji::v1::WithdrawSubmissionRequest& a, const ::tokuly::emoji::v1::WithdrawSubmissionRequest& b);
inline bool operator!=(const ::tokuly::emoji::v1::WithdrawSubmissionRequest& a, const ::tokuly::emoji::v1::WithdrawSubmissionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::WithdrawSubmissionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::WithdrawSubmissionResponse& out);
inline bool operator==(const ::tokuly::emoji::v1::WithdrawSubmissionResponse& a, const ::tokuly::emoji::v1::WithdrawSubmissionResponse& b);
inline bool operator!=(const ::tokuly::emoji::v1::WithdrawSubmissionResponse& a, const ::tokuly::emoji::v1::WithdrawSubmissionResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::EmojiState value) {
  switch (value) {
    case ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_UNSPECIFIED: return ::tokuly::Json("EMOJI_STATE_UNSPECIFIED");
    case ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_PENDING: return ::tokuly::Json("EMOJI_STATE_PENDING");
    case ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_APPROVED: return ::tokuly::Json("EMOJI_STATE_APPROVED");
    case ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_REJECTED: return ::tokuly::Json("EMOJI_STATE_REJECTED");
    case ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_DISABLED: return ::tokuly::Json("EMOJI_STATE_DISABLED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EmojiState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "EMOJI_STATE_UNSPECIFIED") { out = ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_UNSPECIFIED; return; }
    if (name == "EMOJI_STATE_PENDING") { out = ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_PENDING; return; }
    if (name == "EMOJI_STATE_APPROVED") { out = ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_APPROVED; return; }
    if (name == "EMOJI_STATE_REJECTED") { out = ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_REJECTED; return; }
    if (name == "EMOJI_STATE_DISABLED") { out = ::tokuly::emoji::v1::EmojiState::EMOJI_STATE_DISABLED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::emoji::v1::EmojiState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ExportStatus value) {
  switch (value) {
    case ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_UNSPECIFIED: return ::tokuly::Json("EXPORT_STATUS_UNSPECIFIED");
    case ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_QUEUED: return ::tokuly::Json("EXPORT_STATUS_QUEUED");
    case ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_RUNNING: return ::tokuly::Json("EXPORT_STATUS_RUNNING");
    case ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_READY: return ::tokuly::Json("EXPORT_STATUS_READY");
    case ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_FAILED: return ::tokuly::Json("EXPORT_STATUS_FAILED");
    case ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_EXPIRED: return ::tokuly::Json("EXPORT_STATUS_EXPIRED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ExportStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "EXPORT_STATUS_UNSPECIFIED") { out = ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_UNSPECIFIED; return; }
    if (name == "EXPORT_STATUS_QUEUED") { out = ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_QUEUED; return; }
    if (name == "EXPORT_STATUS_RUNNING") { out = ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_RUNNING; return; }
    if (name == "EXPORT_STATUS_READY") { out = ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_READY; return; }
    if (name == "EXPORT_STATUS_FAILED") { out = ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_FAILED; return; }
    if (name == "EXPORT_STATUS_EXPIRED") { out = ::tokuly::emoji::v1::ExportStatus::EXPORT_STATUS_EXPIRED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::emoji::v1::ExportStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ImportConflictPolicy value) {
  switch (value) {
    case ::tokuly::emoji::v1::ImportConflictPolicy::IMPORT_CONFLICT_POLICY_UNSPECIFIED: return ::tokuly::Json("IMPORT_CONFLICT_POLICY_UNSPECIFIED");
    case ::tokuly::emoji::v1::ImportConflictPolicy::IMPORT_CONFLICT_POLICY_SKIP: return ::tokuly::Json("IMPORT_CONFLICT_POLICY_SKIP");
    case ::tokuly::emoji::v1::ImportConflictPolicy::IMPORT_CONFLICT_POLICY_RENAME: return ::tokuly::Json("IMPORT_CONFLICT_POLICY_RENAME");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ImportConflictPolicy& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "IMPORT_CONFLICT_POLICY_UNSPECIFIED") { out = ::tokuly::emoji::v1::ImportConflictPolicy::IMPORT_CONFLICT_POLICY_UNSPECIFIED; return; }
    if (name == "IMPORT_CONFLICT_POLICY_SKIP") { out = ::tokuly::emoji::v1::ImportConflictPolicy::IMPORT_CONFLICT_POLICY_SKIP; return; }
    if (name == "IMPORT_CONFLICT_POLICY_RENAME") { out = ::tokuly::emoji::v1::ImportConflictPolicy::IMPORT_CONFLICT_POLICY_RENAME; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::emoji::v1::ImportConflictPolicy>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ImportEntryStatus value) {
  switch (value) {
    case ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_UNSPECIFIED: return ::tokuly::Json("IMPORT_ENTRY_STATUS_UNSPECIFIED");
    case ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_PROCESSING: return ::tokuly::Json("IMPORT_ENTRY_STATUS_PROCESSING");
    case ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_IMPORTED: return ::tokuly::Json("IMPORT_ENTRY_STATUS_IMPORTED");
    case ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_RENAMED: return ::tokuly::Json("IMPORT_ENTRY_STATUS_RENAMED");
    case ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_SKIPPED: return ::tokuly::Json("IMPORT_ENTRY_STATUS_SKIPPED");
    case ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_FAILED: return ::tokuly::Json("IMPORT_ENTRY_STATUS_FAILED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ImportEntryStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "IMPORT_ENTRY_STATUS_UNSPECIFIED") { out = ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_UNSPECIFIED; return; }
    if (name == "IMPORT_ENTRY_STATUS_PROCESSING") { out = ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_PROCESSING; return; }
    if (name == "IMPORT_ENTRY_STATUS_IMPORTED") { out = ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_IMPORTED; return; }
    if (name == "IMPORT_ENTRY_STATUS_RENAMED") { out = ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_RENAMED; return; }
    if (name == "IMPORT_ENTRY_STATUS_SKIPPED") { out = ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_SKIPPED; return; }
    if (name == "IMPORT_ENTRY_STATUS_FAILED") { out = ::tokuly::emoji::v1::ImportEntryStatus::IMPORT_ENTRY_STATUS_FAILED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::emoji::v1::ImportEntryStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ImportStatus value) {
  switch (value) {
    case ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_UNSPECIFIED: return ::tokuly::Json("IMPORT_STATUS_UNSPECIFIED");
    case ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_QUEUED: return ::tokuly::Json("IMPORT_STATUS_QUEUED");
    case ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_RUNNING: return ::tokuly::Json("IMPORT_STATUS_RUNNING");
    case ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_COMPLETED: return ::tokuly::Json("IMPORT_STATUS_COMPLETED");
    case ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_FAILED: return ::tokuly::Json("IMPORT_STATUS_FAILED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ImportStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "IMPORT_STATUS_UNSPECIFIED") { out = ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_UNSPECIFIED; return; }
    if (name == "IMPORT_STATUS_QUEUED") { out = ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_QUEUED; return; }
    if (name == "IMPORT_STATUS_RUNNING") { out = ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_RUNNING; return; }
    if (name == "IMPORT_STATUS_COMPLETED") { out = ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_COMPLETED; return; }
    if (name == "IMPORT_STATUS_FAILED") { out = ::tokuly::emoji::v1::ImportStatus::IMPORT_STATUS_FAILED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::emoji::v1::ImportStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::emoji::v1::ReviewAction value) {
  switch (value) {
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_UNSPECIFIED: return ::tokuly::Json("REVIEW_ACTION_UNSPECIFIED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_SUBMITTED: return ::tokuly::Json("REVIEW_ACTION_SUBMITTED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_APPROVED: return ::tokuly::Json("REVIEW_ACTION_APPROVED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_REJECTED: return ::tokuly::Json("REVIEW_ACTION_REJECTED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_DISABLED: return ::tokuly::Json("REVIEW_ACTION_DISABLED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_ENABLED: return ::tokuly::Json("REVIEW_ACTION_ENABLED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_ADDED: return ::tokuly::Json("REVIEW_ACTION_ADDED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_IMPORTED: return ::tokuly::Json("REVIEW_ACTION_IMPORTED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_EDITED: return ::tokuly::Json("REVIEW_ACTION_EDITED");
    case ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_TAKEN_DOWN: return ::tokuly::Json("REVIEW_ACTION_TAKEN_DOWN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ReviewAction& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REVIEW_ACTION_UNSPECIFIED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_UNSPECIFIED; return; }
    if (name == "REVIEW_ACTION_SUBMITTED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_SUBMITTED; return; }
    if (name == "REVIEW_ACTION_APPROVED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_APPROVED; return; }
    if (name == "REVIEW_ACTION_REJECTED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_REJECTED; return; }
    if (name == "REVIEW_ACTION_DISABLED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_DISABLED; return; }
    if (name == "REVIEW_ACTION_ENABLED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_ENABLED; return; }
    if (name == "REVIEW_ACTION_ADDED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_ADDED; return; }
    if (name == "REVIEW_ACTION_IMPORTED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_IMPORTED; return; }
    if (name == "REVIEW_ACTION_EDITED") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_EDITED; return; }
    if (name == "REVIEW_ACTION_TAKEN_DOWN") { out = ::tokuly::emoji::v1::ReviewAction::REVIEW_ACTION_TAKEN_DOWN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::emoji::v1::ReviewAction>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::AddEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (!value.aliases.empty()) obj["aliases"] = toJsonValue(value.aliases);
  if (!value.license.empty()) obj["license"] = toJsonValue(value.license);
  if (value.sensitive != 0) obj["sensitive"] = toJsonValue(value.sensitive);
  if (value.local_only != 0) obj["localOnly"] = toJsonValue(value.local_only);
  if (!value.author_id.empty()) obj["authorId"] = toJsonValue(value.author_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::AddEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("aliases")) fromJsonValue(json["aliases"], out.aliases);
  if (json.contains("license")) fromJsonValue(json["license"], out.license);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
  if (json.contains("localOnly")) fromJsonValue(json["localOnly"], out.local_only);
  if (json.contains("authorId")) fromJsonValue(json["authorId"], out.author_id);
}
inline bool operator==(const ::tokuly::emoji::v1::AddEmojiRequest& a, const ::tokuly::emoji::v1::AddEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::AddEmojiRequest& a, const ::tokuly::emoji::v1::AddEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::AddEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::AddEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::AddEmojiResponse& a, const ::tokuly::emoji::v1::AddEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::AddEmojiResponse& a, const ::tokuly::emoji::v1::AddEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::AliasList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.aliases.empty()) obj["aliases"] = toJsonValue(value.aliases);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::AliasList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("aliases")) fromJsonValue(json["aliases"], out.aliases);
}
inline bool operator==(const ::tokuly::emoji::v1::AliasList& a, const ::tokuly::emoji::v1::AliasList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::AliasList& a, const ::tokuly::emoji::v1::AliasList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ApproveEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ApproveEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
}
inline bool operator==(const ::tokuly::emoji::v1::ApproveEmojiRequest& a, const ::tokuly::emoji::v1::ApproveEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ApproveEmojiRequest& a, const ::tokuly::emoji::v1::ApproveEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ApproveEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ApproveEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::ApproveEmojiResponse& a, const ::tokuly::emoji::v1::ApproveEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ApproveEmojiResponse& a, const ::tokuly::emoji::v1::ApproveEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_ids.empty()) obj["emojiIds"] = toJsonValue(value.emoji_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::BulkDeleteEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiIds")) fromJsonValue(json["emojiIds"], out.emoji_ids);
}
inline bool operator==(const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& a, const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& a, const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.deleted_count != 0) obj["deletedCount"] = toJsonValue(value.deleted_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::BulkDeleteEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deletedCount")) fromJsonValue(json["deletedCount"], out.deleted_count);
}
inline bool operator==(const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& a, const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& a, const ::tokuly::emoji::v1::BulkDeleteEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_ids.empty()) obj["emojiIds"] = toJsonValue(value.emoji_ids);
  if (auto* alt = std::get_if<::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_category>(&value.change)) {
    obj["setCategory"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_add_aliases>(&value.change)) {
    if (alt->value) obj["addAliases"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_remove_aliases>(&value.change)) {
    if (alt->value) obj["removeAliases"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_aliases>(&value.change)) {
    if (alt->value) obj["setAliases"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_license>(&value.change)) {
    obj["setLicense"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_sensitive>(&value.change)) {
    obj["setSensitive"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_local_only>(&value.change)) {
    obj["setLocalOnly"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::BulkUpdateEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiIds")) fromJsonValue(json["emojiIds"], out.emoji_ids);
  if (json.contains("setCategory")) {
    ::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_category alt;
    fromJsonValue(json["setCategory"], alt.value);
    out.change = std::move(alt);
  }
  if (json.contains("addAliases")) {
    auto tmp = std::make_unique<::tokuly::emoji::v1::AliasList>();
    fromJsonValue(json["addAliases"], *tmp);
    out.change = ::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_add_aliases{std::move(tmp)};
  }
  if (json.contains("removeAliases")) {
    auto tmp = std::make_unique<::tokuly::emoji::v1::AliasList>();
    fromJsonValue(json["removeAliases"], *tmp);
    out.change = ::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_remove_aliases{std::move(tmp)};
  }
  if (json.contains("setAliases")) {
    auto tmp = std::make_unique<::tokuly::emoji::v1::AliasList>();
    fromJsonValue(json["setAliases"], *tmp);
    out.change = ::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_aliases{std::move(tmp)};
  }
  if (json.contains("setLicense")) {
    ::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_license alt;
    fromJsonValue(json["setLicense"], alt.value);
    out.change = std::move(alt);
  }
  if (json.contains("setSensitive")) {
    ::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_sensitive alt;
    fromJsonValue(json["setSensitive"], alt.value);
    out.change = std::move(alt);
  }
  if (json.contains("setLocalOnly")) {
    ::tokuly::emoji::v1::BulkUpdateEmojiRequest::Oneof_change_set_local_only alt;
    fromJsonValue(json["setLocalOnly"], alt.value);
    out.change = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& a, const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& a, const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.updated_count != 0) obj["updatedCount"] = toJsonValue(value.updated_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::BulkUpdateEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("updatedCount")) fromJsonValue(json["updatedCount"], out.updated_count);
}
inline bool operator==(const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& a, const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& a, const ::tokuly::emoji::v1::BulkUpdateEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CatalogChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.version != 0) obj["version"] = toJsonValue(value.version);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CatalogChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("version")) fromJsonValue(json["version"], out.version);
}
inline bool operator==(const ::tokuly::emoji::v1::CatalogChanged& a, const ::tokuly::emoji::v1::CatalogChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::CatalogChanged& a, const ::tokuly::emoji::v1::CatalogChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::Category& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.emoji_count != 0) obj["emojiCount"] = toJsonValue(value.emoji_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::Category& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emojiCount")) fromJsonValue(json["emojiCount"], out.emoji_count);
}
inline bool operator==(const ::tokuly::emoji::v1::Category& a, const ::tokuly::emoji::v1::Category& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::Category& a, const ::tokuly::emoji::v1::Category& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CheckNameRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CheckNameRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
}
inline bool operator==(const ::tokuly::emoji::v1::CheckNameRequest& a, const ::tokuly::emoji::v1::CheckNameRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::CheckNameRequest& a, const ::tokuly::emoji::v1::CheckNameRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CheckNameResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CheckNameResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::emoji::v1::CheckNameResponse& a, const ::tokuly::emoji::v1::CheckNameResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::CheckNameResponse& a, const ::tokuly::emoji::v1::CheckNameResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ClearRecentEmojiRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ClearRecentEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::ClearRecentEmojiRequest& a, const ::tokuly::emoji::v1::ClearRecentEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ClearRecentEmojiRequest& a, const ::tokuly::emoji::v1::ClearRecentEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ClearRecentEmojiResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ClearRecentEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::ClearRecentEmojiResponse& a, const ::tokuly::emoji::v1::ClearRecentEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ClearRecentEmojiResponse& a, const ::tokuly::emoji::v1::ClearRecentEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CreateCategoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CreateCategoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
}
inline bool operator==(const ::tokuly::emoji::v1::CreateCategoryRequest& a, const ::tokuly::emoji::v1::CreateCategoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::CreateCategoryRequest& a, const ::tokuly::emoji::v1::CreateCategoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CreateCategoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CreateCategoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
}
inline bool operator==(const ::tokuly::emoji::v1::CreateCategoryResponse& a, const ::tokuly::emoji::v1::CreateCategoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::CreateCategoryResponse& a, const ::tokuly::emoji::v1::CreateCategoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::CustomEmoji& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.animated != 0) obj["animated"] = toJsonValue(value.animated);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (!value.aliases.empty()) obj["aliases"] = toJsonValue(value.aliases);
  if (value.sensitive != 0) obj["sensitive"] = toJsonValue(value.sensitive);
  if (value.local_only != 0) obj["localOnly"] = toJsonValue(value.local_only);
  if (value.added_at.seconds != 0 || value.added_at.nanos != 0) obj["addedAt"] = toJsonValue(value.added_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::CustomEmoji& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("animated")) fromJsonValue(json["animated"], out.animated);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("aliases")) fromJsonValue(json["aliases"], out.aliases);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
  if (json.contains("localOnly")) fromJsonValue(json["localOnly"], out.local_only);
  if (json.contains("addedAt")) fromJsonValue(json["addedAt"], out.added_at);
}
inline bool operator==(const ::tokuly::emoji::v1::CustomEmoji& a, const ::tokuly::emoji::v1::CustomEmoji& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::CustomEmoji& a, const ::tokuly::emoji::v1::CustomEmoji& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DeleteCategoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.move_to.empty()) obj["moveTo"] = toJsonValue(value.move_to);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DeleteCategoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("moveTo")) fromJsonValue(json["moveTo"], out.move_to);
}
inline bool operator==(const ::tokuly::emoji::v1::DeleteCategoryRequest& a, const ::tokuly::emoji::v1::DeleteCategoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::DeleteCategoryRequest& a, const ::tokuly::emoji::v1::DeleteCategoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DeleteCategoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DeleteCategoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
}
inline bool operator==(const ::tokuly::emoji::v1::DeleteCategoryResponse& a, const ::tokuly::emoji::v1::DeleteCategoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::DeleteCategoryResponse& a, const ::tokuly::emoji::v1::DeleteCategoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DeleteEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DeleteEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
}
inline bool operator==(const ::tokuly::emoji::v1::DeleteEmojiRequest& a, const ::tokuly::emoji::v1::DeleteEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::DeleteEmojiRequest& a, const ::tokuly::emoji::v1::DeleteEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DeleteEmojiResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DeleteEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::DeleteEmojiResponse& a, const ::tokuly::emoji::v1::DeleteEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::DeleteEmojiResponse& a, const ::tokuly::emoji::v1::DeleteEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DisableEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DisableEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::emoji::v1::DisableEmojiRequest& a, const ::tokuly::emoji::v1::DisableEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::DisableEmojiRequest& a, const ::tokuly::emoji::v1::DisableEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::DisableEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::DisableEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::DisableEmojiResponse& a, const ::tokuly::emoji::v1::DisableEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::DisableEmojiResponse& a, const ::tokuly::emoji::v1::DisableEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::EmojiDetail& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (!value.license.empty()) obj["license"] = toJsonValue(value.license);
  if (value.use_count != 0) obj["useCount"] = toJsonValue(value.use_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (!value.review_note.empty()) obj["reviewNote"] = toJsonValue(value.review_note);
  if (value.reviewed_at.seconds != 0 || value.reviewed_at.nanos != 0) obj["reviewedAt"] = toJsonValue(value.reviewed_at);
  if (!value.history.empty()) obj["history"] = toJsonValue(value.history);
  if (value.can_edit != 0) obj["canEdit"] = toJsonValue(value.can_edit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EmojiDetail& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("license")) fromJsonValue(json["license"], out.license);
  if (json.contains("useCount")) fromJsonValue(json["useCount"], out.use_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("reviewNote")) fromJsonValue(json["reviewNote"], out.review_note);
  if (json.contains("reviewedAt")) fromJsonValue(json["reviewedAt"], out.reviewed_at);
  if (json.contains("history")) fromJsonValue(json["history"], out.history);
  if (json.contains("canEdit")) fromJsonValue(json["canEdit"], out.can_edit);
}
inline bool operator==(const ::tokuly::emoji::v1::EmojiDetail& a, const ::tokuly::emoji::v1::EmojiDetail& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::EmojiDetail& a, const ::tokuly::emoji::v1::EmojiDetail& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::EmojiEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::emoji::v1::EmojiEvent::Oneof_event_catalog_changed>(&value.event)) {
    if (alt->value) obj["catalogChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::EmojiEvent::Oneof_event_submission_updated>(&value.event)) {
    if (alt->value) obj["submissionUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::EmojiEvent::Oneof_event_import_updated>(&value.event)) {
    if (alt->value) obj["importUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::emoji::v1::EmojiEvent::Oneof_event_export_updated>(&value.event)) {
    if (alt->value) obj["exportUpdated"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EmojiEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("catalogChanged")) {
    auto tmp = std::make_unique<::tokuly::emoji::v1::CatalogChanged>();
    fromJsonValue(json["catalogChanged"], *tmp);
    out.event = ::tokuly::emoji::v1::EmojiEvent::Oneof_event_catalog_changed{std::move(tmp)};
  }
  if (json.contains("submissionUpdated")) {
    auto tmp = std::make_unique<::tokuly::emoji::v1::EmojiDetail>();
    fromJsonValue(json["submissionUpdated"], *tmp);
    out.event = ::tokuly::emoji::v1::EmojiEvent::Oneof_event_submission_updated{std::move(tmp)};
  }
  if (json.contains("importUpdated")) {
    auto tmp = std::make_unique<::tokuly::emoji::v1::Import>();
    fromJsonValue(json["importUpdated"], *tmp);
    out.event = ::tokuly::emoji::v1::EmojiEvent::Oneof_event_import_updated{std::move(tmp)};
  }
  if (json.contains("exportUpdated")) {
    auto tmp = std::make_unique<::tokuly::emoji::v1::Export>();
    fromJsonValue(json["exportUpdated"], *tmp);
    out.event = ::tokuly::emoji::v1::EmojiEvent::Oneof_event_export_updated{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::emoji::v1::EmojiEvent& a, const ::tokuly::emoji::v1::EmojiEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::EmojiEvent& a, const ::tokuly::emoji::v1::EmojiEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::EnableEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EnableEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
}
inline bool operator==(const ::tokuly::emoji::v1::EnableEmojiRequest& a, const ::tokuly::emoji::v1::EnableEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::EnableEmojiRequest& a, const ::tokuly::emoji::v1::EnableEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::EnableEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::EnableEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::EnableEmojiResponse& a, const ::tokuly::emoji::v1::EnableEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::EnableEmojiResponse& a, const ::tokuly::emoji::v1::EnableEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::Export& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.by_category != 0) obj["byCategory"] = toJsonValue(value.by_category);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (value.emoji_count != 0) obj["emojiCount"] = toJsonValue(value.emoji_count);
  if (value.size_bytes != 0) obj["sizeBytes"] = toJsonValue(value.size_bytes);
  if (!value.download_url.empty()) obj["downloadUrl"] = toJsonValue(value.download_url);
  if (!value.error.empty()) obj["error"] = toJsonValue(value.error);
  if (value.requested_by) obj["requestedBy"] = toJsonValue(*value.requested_by);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.completed_at.seconds != 0 || value.completed_at.nanos != 0) obj["completedAt"] = toJsonValue(value.completed_at);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::Export& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("byCategory")) fromJsonValue(json["byCategory"], out.by_category);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("emojiCount")) fromJsonValue(json["emojiCount"], out.emoji_count);
  if (json.contains("sizeBytes")) fromJsonValue(json["sizeBytes"], out.size_bytes);
  if (json.contains("downloadUrl")) fromJsonValue(json["downloadUrl"], out.download_url);
  if (json.contains("error")) fromJsonValue(json["error"], out.error);
  if (json.contains("requestedBy")) fromJsonValue(json["requestedBy"], out.requested_by);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("completedAt")) fromJsonValue(json["completedAt"], out.completed_at);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::emoji::v1::Export& a, const ::tokuly::emoji::v1::Export& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::Export& a, const ::tokuly::emoji::v1::Export& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetCatalogChangesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.since_version != 0) obj["sinceVersion"] = toJsonValue(value.since_version);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetCatalogChangesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sinceVersion")) fromJsonValue(json["sinceVersion"], out.since_version);
}
inline bool operator==(const ::tokuly::emoji::v1::GetCatalogChangesRequest& a, const ::tokuly::emoji::v1::GetCatalogChangesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetCatalogChangesRequest& a, const ::tokuly::emoji::v1::GetCatalogChangesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetCatalogChangesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.version != 0) obj["version"] = toJsonValue(value.version);
  if (value.full != 0) obj["full"] = toJsonValue(value.full);
  if (!value.upserted.empty()) obj["upserted"] = toJsonValue(value.upserted);
  if (!value.removed_ids.empty()) obj["removedIds"] = toJsonValue(value.removed_ids);
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetCatalogChangesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("version")) fromJsonValue(json["version"], out.version);
  if (json.contains("full")) fromJsonValue(json["full"], out.full);
  if (json.contains("upserted")) fromJsonValue(json["upserted"], out.upserted);
  if (json.contains("removedIds")) fromJsonValue(json["removedIds"], out.removed_ids);
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
}
inline bool operator==(const ::tokuly::emoji::v1::GetCatalogChangesResponse& a, const ::tokuly::emoji::v1::GetCatalogChangesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetCatalogChangesResponse& a, const ::tokuly::emoji::v1::GetCatalogChangesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetCatalogRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetCatalogRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::GetCatalogRequest& a, const ::tokuly::emoji::v1::GetCatalogRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetCatalogRequest& a, const ::tokuly::emoji::v1::GetCatalogRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetCatalogResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.version != 0) obj["version"] = toJsonValue(value.version);
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetCatalogResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("version")) fromJsonValue(json["version"], out.version);
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
}
inline bool operator==(const ::tokuly::emoji::v1::GetCatalogResponse& a, const ::tokuly::emoji::v1::GetCatalogResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetCatalogResponse& a, const ::tokuly::emoji::v1::GetCatalogResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetDeckRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetDeckRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::GetDeckRequest& a, const ::tokuly::emoji::v1::GetDeckRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetDeckRequest& a, const ::tokuly::emoji::v1::GetDeckRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetDeckResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.is_default != 0) obj["isDefault"] = toJsonValue(value.is_default);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetDeckResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("isDefault")) fromJsonValue(json["isDefault"], out.is_default);
}
inline bool operator==(const ::tokuly::emoji::v1::GetDeckResponse& a, const ::tokuly::emoji::v1::GetDeckResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetDeckResponse& a, const ::tokuly::emoji::v1::GetDeckResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::GetEmojiRequest& a, const ::tokuly::emoji::v1::GetEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetEmojiRequest& a, const ::tokuly::emoji::v1::GetEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::GetEmojiResponse& a, const ::tokuly::emoji::v1::GetEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetEmojiResponse& a, const ::tokuly::emoji::v1::GetEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetExportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.export_id.empty()) obj["exportId"] = toJsonValue(value.export_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetExportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("exportId")) fromJsonValue(json["exportId"], out.export_id);
}
inline bool operator==(const ::tokuly::emoji::v1::GetExportRequest& a, const ::tokuly::emoji::v1::GetExportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetExportRequest& a, const ::tokuly::emoji::v1::GetExportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetExportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.export_) obj["export"] = toJsonValue(*value.export_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetExportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("export")) fromJsonValue(json["export"], out.export_);
}
inline bool operator==(const ::tokuly::emoji::v1::GetExportResponse& a, const ::tokuly::emoji::v1::GetExportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetExportResponse& a, const ::tokuly::emoji::v1::GetExportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetImportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.import_id.empty()) obj["importId"] = toJsonValue(value.import_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetImportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("importId")) fromJsonValue(json["importId"], out.import_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::GetImportRequest& a, const ::tokuly::emoji::v1::GetImportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetImportRequest& a, const ::tokuly::emoji::v1::GetImportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetImportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.import) obj["import"] = toJsonValue(*value.import);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetImportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("import")) fromJsonValue(json["import"], out.import);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::GetImportResponse& a, const ::tokuly::emoji::v1::GetImportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetImportResponse& a, const ::tokuly::emoji::v1::GetImportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetSubmitterProfileRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetSubmitterProfileRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::GetSubmitterProfileRequest& a, const ::tokuly::emoji::v1::GetSubmitterProfileRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetSubmitterProfileRequest& a, const ::tokuly::emoji::v1::GetSubmitterProfileRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::GetSubmitterProfileResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.profile) obj["profile"] = toJsonValue(*value.profile);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::GetSubmitterProfileResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("profile")) fromJsonValue(json["profile"], out.profile);
}
inline bool operator==(const ::tokuly::emoji::v1::GetSubmitterProfileResponse& a, const ::tokuly::emoji::v1::GetSubmitterProfileResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::GetSubmitterProfileResponse& a, const ::tokuly::emoji::v1::GetSubmitterProfileResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::Import& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (static_cast<int32_t>(value.on_conflict) != 0) obj["onConflict"] = toJsonValue(value.on_conflict);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (!value.source_host.empty()) obj["sourceHost"] = toJsonValue(value.source_host);
  if (value.total_count != 0) obj["totalCount"] = toJsonValue(value.total_count);
  if (value.imported_count != 0) obj["importedCount"] = toJsonValue(value.imported_count);
  if (value.skipped_count != 0) obj["skippedCount"] = toJsonValue(value.skipped_count);
  if (value.failed_count != 0) obj["failedCount"] = toJsonValue(value.failed_count);
  if (!value.error.empty()) obj["error"] = toJsonValue(value.error);
  if (value.requested_by) obj["requestedBy"] = toJsonValue(*value.requested_by);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.completed_at.seconds != 0 || value.completed_at.nanos != 0) obj["completedAt"] = toJsonValue(value.completed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::Import& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("onConflict")) fromJsonValue(json["onConflict"], out.on_conflict);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("sourceHost")) fromJsonValue(json["sourceHost"], out.source_host);
  if (json.contains("totalCount")) fromJsonValue(json["totalCount"], out.total_count);
  if (json.contains("importedCount")) fromJsonValue(json["importedCount"], out.imported_count);
  if (json.contains("skippedCount")) fromJsonValue(json["skippedCount"], out.skipped_count);
  if (json.contains("failedCount")) fromJsonValue(json["failedCount"], out.failed_count);
  if (json.contains("error")) fromJsonValue(json["error"], out.error);
  if (json.contains("requestedBy")) fromJsonValue(json["requestedBy"], out.requested_by);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("completedAt")) fromJsonValue(json["completedAt"], out.completed_at);
}
inline bool operator==(const ::tokuly::emoji::v1::Import& a, const ::tokuly::emoji::v1::Import& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::Import& a, const ::tokuly::emoji::v1::Import& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ImportEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.source_name.empty()) obj["sourceName"] = toJsonValue(value.source_name);
  if (!value.file_name.empty()) obj["fileName"] = toJsonValue(value.file_name);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ImportEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sourceName")) fromJsonValue(json["sourceName"], out.source_name);
  if (json.contains("fileName")) fromJsonValue(json["fileName"], out.file_name);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
}
inline bool operator==(const ::tokuly::emoji::v1::ImportEntry& a, const ::tokuly::emoji::v1::ImportEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ImportEntry& a, const ::tokuly::emoji::v1::ImportEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListAuthorEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListAuthorEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListAuthorEmojiRequest& a, const ::tokuly::emoji::v1::ListAuthorEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListAuthorEmojiRequest& a, const ::tokuly::emoji::v1::ListAuthorEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListAuthorEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListAuthorEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListAuthorEmojiResponse& a, const ::tokuly::emoji::v1::ListAuthorEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListAuthorEmojiResponse& a, const ::tokuly::emoji::v1::ListAuthorEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListCategoriesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListCategoriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::ListCategoriesRequest& a, const ::tokuly::emoji::v1::ListCategoriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListCategoriesRequest& a, const ::tokuly::emoji::v1::ListCategoriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListCategoriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  if (value.uncategorized_count != 0) obj["uncategorizedCount"] = toJsonValue(value.uncategorized_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListCategoriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
  if (json.contains("uncategorizedCount")) fromJsonValue(json["uncategorizedCount"], out.uncategorized_count);
}
inline bool operator==(const ::tokuly::emoji::v1::ListCategoriesResponse& a, const ::tokuly::emoji::v1::ListCategoriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListCategoriesResponse& a, const ::tokuly::emoji::v1::ListCategoriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (!value.author_id.empty()) obj["authorId"] = toJsonValue(value.author_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("authorId")) fromJsonValue(json["authorId"], out.author_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListEmojiRequest& a, const ::tokuly::emoji::v1::ListEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListEmojiRequest& a, const ::tokuly::emoji::v1::ListEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListEmojiResponse& a, const ::tokuly::emoji::v1::ListEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListEmojiResponse& a, const ::tokuly::emoji::v1::ListEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListExportsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListExportsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListExportsRequest& a, const ::tokuly::emoji::v1::ListExportsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListExportsRequest& a, const ::tokuly::emoji::v1::ListExportsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListExportsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.exports.empty()) obj["exports"] = toJsonValue(value.exports);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListExportsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("exports")) fromJsonValue(json["exports"], out.exports);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListExportsResponse& a, const ::tokuly::emoji::v1::ListExportsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListExportsResponse& a, const ::tokuly::emoji::v1::ListExportsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListImportsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListImportsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListImportsRequest& a, const ::tokuly::emoji::v1::ListImportsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListImportsRequest& a, const ::tokuly::emoji::v1::ListImportsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListImportsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.imports.empty()) obj["imports"] = toJsonValue(value.imports);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListImportsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("imports")) fromJsonValue(json["imports"], out.imports);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListImportsResponse& a, const ::tokuly::emoji::v1::ListImportsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListImportsResponse& a, const ::tokuly::emoji::v1::ListImportsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListMySubmissionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListMySubmissionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListMySubmissionsRequest& a, const ::tokuly::emoji::v1::ListMySubmissionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListMySubmissionsRequest& a, const ::tokuly::emoji::v1::ListMySubmissionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListMySubmissionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListMySubmissionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListMySubmissionsResponse& a, const ::tokuly::emoji::v1::ListMySubmissionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListMySubmissionsResponse& a, const ::tokuly::emoji::v1::ListMySubmissionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListNewestEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListNewestEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListNewestEmojiRequest& a, const ::tokuly::emoji::v1::ListNewestEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListNewestEmojiRequest& a, const ::tokuly::emoji::v1::ListNewestEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListNewestEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListNewestEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListNewestEmojiResponse& a, const ::tokuly::emoji::v1::ListNewestEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListNewestEmojiResponse& a, const ::tokuly::emoji::v1::ListNewestEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListPopularEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListPopularEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::emoji::v1::ListPopularEmojiRequest& a, const ::tokuly::emoji::v1::ListPopularEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListPopularEmojiRequest& a, const ::tokuly::emoji::v1::ListPopularEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListPopularEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListPopularEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
}
inline bool operator==(const ::tokuly::emoji::v1::ListPopularEmojiResponse& a, const ::tokuly::emoji::v1::ListPopularEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListPopularEmojiResponse& a, const ::tokuly::emoji::v1::ListPopularEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListRecentEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListRecentEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::emoji::v1::ListRecentEmojiRequest& a, const ::tokuly::emoji::v1::ListRecentEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListRecentEmojiRequest& a, const ::tokuly::emoji::v1::ListRecentEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListRecentEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListRecentEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
}
inline bool operator==(const ::tokuly::emoji::v1::ListRecentEmojiResponse& a, const ::tokuly::emoji::v1::ListRecentEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListRecentEmojiResponse& a, const ::tokuly::emoji::v1::ListRecentEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListReviewQueueRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListReviewQueueRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListReviewQueueRequest& a, const ::tokuly::emoji::v1::ListReviewQueueRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListReviewQueueRequest& a, const ::tokuly::emoji::v1::ListReviewQueueRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListReviewQueueResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.pending_count != 0) obj["pendingCount"] = toJsonValue(value.pending_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListReviewQueueResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("pendingCount")) fromJsonValue(json["pendingCount"], out.pending_count);
}
inline bool operator==(const ::tokuly::emoji::v1::ListReviewQueueResponse& a, const ::tokuly::emoji::v1::ListReviewQueueResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListReviewQueueResponse& a, const ::tokuly::emoji::v1::ListReviewQueueResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListTrustedSubmittersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& a, const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& a, const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.submitters.empty()) obj["submitters"] = toJsonValue(value.submitters);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ListTrustedSubmittersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("submitters")) fromJsonValue(json["submitters"], out.submitters);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& a, const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& a, const ::tokuly::emoji::v1::ListTrustedSubmittersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::PickerItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.custom) obj["custom"] = toJsonValue(*value.custom);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::PickerItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("custom")) fromJsonValue(json["custom"], out.custom);
}
inline bool operator==(const ::tokuly::emoji::v1::PickerItem& a, const ::tokuly::emoji::v1::PickerItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::PickerItem& a, const ::tokuly::emoji::v1::PickerItem& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RecordUseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RecordUseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
}
inline bool operator==(const ::tokuly::emoji::v1::RecordUseRequest& a, const ::tokuly::emoji::v1::RecordUseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::RecordUseRequest& a, const ::tokuly::emoji::v1::RecordUseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RecordUseResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RecordUseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::RecordUseResponse& a, const ::tokuly::emoji::v1::RecordUseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::RecordUseResponse& a, const ::tokuly::emoji::v1::RecordUseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RejectEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RejectEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::emoji::v1::RejectEmojiRequest& a, const ::tokuly::emoji::v1::RejectEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::RejectEmojiRequest& a, const ::tokuly::emoji::v1::RejectEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RejectEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RejectEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::RejectEmojiResponse& a, const ::tokuly::emoji::v1::RejectEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::RejectEmojiResponse& a, const ::tokuly::emoji::v1::RejectEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RenameCategoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.new_name.empty()) obj["newName"] = toJsonValue(value.new_name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RenameCategoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("newName")) fromJsonValue(json["newName"], out.new_name);
}
inline bool operator==(const ::tokuly::emoji::v1::RenameCategoryRequest& a, const ::tokuly::emoji::v1::RenameCategoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::RenameCategoryRequest& a, const ::tokuly::emoji::v1::RenameCategoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::RenameCategoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::RenameCategoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
}
inline bool operator==(const ::tokuly::emoji::v1::RenameCategoryResponse& a, const ::tokuly::emoji::v1::RenameCategoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::RenameCategoryResponse& a, const ::tokuly::emoji::v1::RenameCategoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ReorderCategoriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.names.empty()) obj["names"] = toJsonValue(value.names);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ReorderCategoriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("names")) fromJsonValue(json["names"], out.names);
}
inline bool operator==(const ::tokuly::emoji::v1::ReorderCategoriesRequest& a, const ::tokuly::emoji::v1::ReorderCategoriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ReorderCategoriesRequest& a, const ::tokuly::emoji::v1::ReorderCategoriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ReorderCategoriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ReorderCategoriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
}
inline bool operator==(const ::tokuly::emoji::v1::ReorderCategoriesResponse& a, const ::tokuly::emoji::v1::ReorderCategoriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ReorderCategoriesResponse& a, const ::tokuly::emoji::v1::ReorderCategoriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ResetDeckRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ResetDeckRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::ResetDeckRequest& a, const ::tokuly::emoji::v1::ResetDeckRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ResetDeckRequest& a, const ::tokuly::emoji::v1::ResetDeckRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ResetDeckResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ResetDeckResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
}
inline bool operator==(const ::tokuly::emoji::v1::ResetDeckResponse& a, const ::tokuly::emoji::v1::ResetDeckResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ResetDeckResponse& a, const ::tokuly::emoji::v1::ResetDeckResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::ReviewRecord& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.action) != 0) obj["action"] = toJsonValue(value.action);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.actor) obj["actor"] = toJsonValue(*value.actor);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::ReviewRecord& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("actor")) fromJsonValue(json["actor"], out.actor);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::emoji::v1::ReviewRecord& a, const ::tokuly::emoji::v1::ReviewRecord& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::ReviewRecord& a, const ::tokuly::emoji::v1::ReviewRecord& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SearchEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SearchEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::emoji::v1::SearchEmojiRequest& a, const ::tokuly::emoji::v1::SearchEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SearchEmojiRequest& a, const ::tokuly::emoji::v1::SearchEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SearchEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SearchEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
}
inline bool operator==(const ::tokuly::emoji::v1::SearchEmojiResponse& a, const ::tokuly::emoji::v1::SearchEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SearchEmojiResponse& a, const ::tokuly::emoji::v1::SearchEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SetDeckRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SetDeckRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
}
inline bool operator==(const ::tokuly::emoji::v1::SetDeckRequest& a, const ::tokuly::emoji::v1::SetDeckRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SetDeckRequest& a, const ::tokuly::emoji::v1::SetDeckRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SetDeckResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SetDeckResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
}
inline bool operator==(const ::tokuly::emoji::v1::SetDeckResponse& a, const ::tokuly::emoji::v1::SetDeckResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SetDeckResponse& a, const ::tokuly::emoji::v1::SetDeckResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.trusted != 0) obj["trusted"] = toJsonValue(value.trusted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SetSubmitterTrustedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("trusted")) fromJsonValue(json["trusted"], out.trusted);
}
inline bool operator==(const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& a, const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& a, const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SetSubmitterTrustedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& a, const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& a, const ::tokuly::emoji::v1::SetSubmitterTrustedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::StartExportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.category) obj["category"] = toJsonValue(*value.category);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::StartExportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
}
inline bool operator==(const ::tokuly::emoji::v1::StartExportRequest& a, const ::tokuly::emoji::v1::StartExportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::StartExportRequest& a, const ::tokuly::emoji::v1::StartExportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::StartExportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.export_) obj["export"] = toJsonValue(*value.export_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::StartExportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("export")) fromJsonValue(json["export"], out.export_);
}
inline bool operator==(const ::tokuly::emoji::v1::StartExportResponse& a, const ::tokuly::emoji::v1::StartExportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::StartExportResponse& a, const ::tokuly::emoji::v1::StartExportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::StartImportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (static_cast<int32_t>(value.on_conflict) != 0) obj["onConflict"] = toJsonValue(value.on_conflict);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::StartImportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("onConflict")) fromJsonValue(json["onConflict"], out.on_conflict);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
}
inline bool operator==(const ::tokuly::emoji::v1::StartImportRequest& a, const ::tokuly::emoji::v1::StartImportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::StartImportRequest& a, const ::tokuly::emoji::v1::StartImportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::StartImportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.import) obj["import"] = toJsonValue(*value.import);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::StartImportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("import")) fromJsonValue(json["import"], out.import);
}
inline bool operator==(const ::tokuly::emoji::v1::StartImportResponse& a, const ::tokuly::emoji::v1::StartImportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::StartImportResponse& a, const ::tokuly::emoji::v1::StartImportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SubmitEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (!value.aliases.empty()) obj["aliases"] = toJsonValue(value.aliases);
  if (!value.license.empty()) obj["license"] = toJsonValue(value.license);
  if (value.sensitive != 0) obj["sensitive"] = toJsonValue(value.sensitive);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SubmitEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("aliases")) fromJsonValue(json["aliases"], out.aliases);
  if (json.contains("license")) fromJsonValue(json["license"], out.license);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
}
inline bool operator==(const ::tokuly::emoji::v1::SubmitEmojiRequest& a, const ::tokuly::emoji::v1::SubmitEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SubmitEmojiRequest& a, const ::tokuly::emoji::v1::SubmitEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SubmitEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SubmitEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::SubmitEmojiResponse& a, const ::tokuly::emoji::v1::SubmitEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SubmitEmojiResponse& a, const ::tokuly::emoji::v1::SubmitEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::SubmitterProfile& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.trusted != 0) obj["trusted"] = toJsonValue(value.trusted);
  if (value.pending_count != 0) obj["pendingCount"] = toJsonValue(value.pending_count);
  if (value.max_pending != 0) obj["maxPending"] = toJsonValue(value.max_pending);
  if (value.approved_count != 0) obj["approvedCount"] = toJsonValue(value.approved_count);
  if (value.max_image_bytes != 0) obj["maxImageBytes"] = toJsonValue(value.max_image_bytes);
  if (value.min_image_edge != 0) obj["minImageEdge"] = toJsonValue(value.min_image_edge);
  if (value.max_aliases != 0) obj["maxAliases"] = toJsonValue(value.max_aliases);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::SubmitterProfile& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("trusted")) fromJsonValue(json["trusted"], out.trusted);
  if (json.contains("pendingCount")) fromJsonValue(json["pendingCount"], out.pending_count);
  if (json.contains("maxPending")) fromJsonValue(json["maxPending"], out.max_pending);
  if (json.contains("approvedCount")) fromJsonValue(json["approvedCount"], out.approved_count);
  if (json.contains("maxImageBytes")) fromJsonValue(json["maxImageBytes"], out.max_image_bytes);
  if (json.contains("minImageEdge")) fromJsonValue(json["minImageEdge"], out.min_image_edge);
  if (json.contains("maxAliases")) fromJsonValue(json["maxAliases"], out.max_aliases);
}
inline bool operator==(const ::tokuly::emoji::v1::SubmitterProfile& a, const ::tokuly::emoji::v1::SubmitterProfile& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::SubmitterProfile& a, const ::tokuly::emoji::v1::SubmitterProfile& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::TrustedSubmitter& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.trusted_at.seconds != 0 || value.trusted_at.nanos != 0) obj["trustedAt"] = toJsonValue(value.trusted_at);
  if (value.trusted_by) obj["trustedBy"] = toJsonValue(*value.trusted_by);
  if (value.approved_count != 0) obj["approvedCount"] = toJsonValue(value.approved_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::TrustedSubmitter& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("trustedAt")) fromJsonValue(json["trustedAt"], out.trusted_at);
  if (json.contains("trustedBy")) fromJsonValue(json["trustedBy"], out.trusted_by);
  if (json.contains("approvedCount")) fromJsonValue(json["approvedCount"], out.approved_count);
}
inline bool operator==(const ::tokuly::emoji::v1::TrustedSubmitter& a, const ::tokuly::emoji::v1::TrustedSubmitter& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::TrustedSubmitter& a, const ::tokuly::emoji::v1::TrustedSubmitter& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::UpdateEmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.asset_id) obj["assetId"] = toJsonValue(*value.asset_id);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (value.aliases) obj["aliases"] = toJsonValue(*value.aliases);
  if (value.license) obj["license"] = toJsonValue(*value.license);
  if (value.sensitive) obj["sensitive"] = toJsonValue(*value.sensitive);
  if (value.local_only) obj["localOnly"] = toJsonValue(*value.local_only);
  if (value.author_id) obj["authorId"] = toJsonValue(*value.author_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::UpdateEmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("aliases")) fromJsonValue(json["aliases"], out.aliases);
  if (json.contains("license")) fromJsonValue(json["license"], out.license);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
  if (json.contains("localOnly")) fromJsonValue(json["localOnly"], out.local_only);
  if (json.contains("authorId")) fromJsonValue(json["authorId"], out.author_id);
}
inline bool operator==(const ::tokuly::emoji::v1::UpdateEmojiRequest& a, const ::tokuly::emoji::v1::UpdateEmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::UpdateEmojiRequest& a, const ::tokuly::emoji::v1::UpdateEmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::UpdateEmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::UpdateEmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::UpdateEmojiResponse& a, const ::tokuly::emoji::v1::UpdateEmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::UpdateEmojiResponse& a, const ::tokuly::emoji::v1::UpdateEmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::UpdateSubmissionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.asset_id) obj["assetId"] = toJsonValue(*value.asset_id);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (value.aliases) obj["aliases"] = toJsonValue(*value.aliases);
  if (value.license) obj["license"] = toJsonValue(*value.license);
  if (value.sensitive) obj["sensitive"] = toJsonValue(*value.sensitive);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::UpdateSubmissionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("aliases")) fromJsonValue(json["aliases"], out.aliases);
  if (json.contains("license")) fromJsonValue(json["license"], out.license);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
}
inline bool operator==(const ::tokuly::emoji::v1::UpdateSubmissionRequest& a, const ::tokuly::emoji::v1::UpdateSubmissionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::UpdateSubmissionRequest& a, const ::tokuly::emoji::v1::UpdateSubmissionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::UpdateSubmissionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::UpdateSubmissionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::emoji::v1::UpdateSubmissionResponse& a, const ::tokuly::emoji::v1::UpdateSubmissionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::UpdateSubmissionResponse& a, const ::tokuly::emoji::v1::UpdateSubmissionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::WithdrawSubmissionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji_id.empty()) obj["emojiId"] = toJsonValue(value.emoji_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::WithdrawSubmissionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emojiId")) fromJsonValue(json["emojiId"], out.emoji_id);
}
inline bool operator==(const ::tokuly::emoji::v1::WithdrawSubmissionRequest& a, const ::tokuly::emoji::v1::WithdrawSubmissionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::WithdrawSubmissionRequest& a, const ::tokuly::emoji::v1::WithdrawSubmissionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::emoji::v1::WithdrawSubmissionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::emoji::v1::WithdrawSubmissionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::emoji::v1::WithdrawSubmissionResponse& a, const ::tokuly::emoji::v1::WithdrawSubmissionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::emoji::v1::WithdrawSubmissionResponse& a, const ::tokuly::emoji::v1::WithdrawSubmissionResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace emoji
}  // namespace tokuly

