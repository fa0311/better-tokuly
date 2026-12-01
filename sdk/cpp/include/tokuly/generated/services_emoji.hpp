// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/emoji/v1/emoji.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_emoji.hpp"

namespace tokuly {
namespace emoji {
namespace v1 {
// tokuly.emoji.v1.EmojiAdminService — 23 RPCs.
class EmojiAdminServiceClient {
 public:
  explicit EmojiAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.emoji.v1.EmojiAdminService"; }

  ::tokuly::emoji::v1::ListReviewQueueResponse listReviewQueue(const ::tokuly::emoji::v1::ListReviewQueueRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListReviewQueueRequest, ::tokuly::emoji::v1::ListReviewQueueResponse>("/tokuly.emoji.v1.EmojiAdminService/ListReviewQueue", request);
  }
  ::tokuly::emoji::v1::ApproveEmojiResponse approveEmoji(const ::tokuly::emoji::v1::ApproveEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::ApproveEmojiRequest, ::tokuly::emoji::v1::ApproveEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/ApproveEmoji", request);
  }
  ::tokuly::emoji::v1::RejectEmojiResponse rejectEmoji(const ::tokuly::emoji::v1::RejectEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::RejectEmojiRequest, ::tokuly::emoji::v1::RejectEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/RejectEmoji", request);
  }
  ::tokuly::emoji::v1::ListEmojiResponse listEmoji(const ::tokuly::emoji::v1::ListEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListEmojiRequest, ::tokuly::emoji::v1::ListEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/ListEmoji", request);
  }
  ::tokuly::emoji::v1::AddEmojiResponse addEmoji(const ::tokuly::emoji::v1::AddEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::AddEmojiRequest, ::tokuly::emoji::v1::AddEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/AddEmoji", request);
  }
  ::tokuly::emoji::v1::UpdateEmojiResponse updateEmoji(const ::tokuly::emoji::v1::UpdateEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::UpdateEmojiRequest, ::tokuly::emoji::v1::UpdateEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/UpdateEmoji", request);
  }
  ::tokuly::emoji::v1::DisableEmojiResponse disableEmoji(const ::tokuly::emoji::v1::DisableEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::DisableEmojiRequest, ::tokuly::emoji::v1::DisableEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/DisableEmoji", request);
  }
  ::tokuly::emoji::v1::EnableEmojiResponse enableEmoji(const ::tokuly::emoji::v1::EnableEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::EnableEmojiRequest, ::tokuly::emoji::v1::EnableEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/EnableEmoji", request);
  }
  ::tokuly::emoji::v1::DeleteEmojiResponse deleteEmoji(const ::tokuly::emoji::v1::DeleteEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::DeleteEmojiRequest, ::tokuly::emoji::v1::DeleteEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/DeleteEmoji", request);
  }
  ::tokuly::emoji::v1::BulkUpdateEmojiResponse bulkUpdateEmoji(const ::tokuly::emoji::v1::BulkUpdateEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::BulkUpdateEmojiRequest, ::tokuly::emoji::v1::BulkUpdateEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/BulkUpdateEmoji", request);
  }
  ::tokuly::emoji::v1::BulkDeleteEmojiResponse bulkDeleteEmoji(const ::tokuly::emoji::v1::BulkDeleteEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::BulkDeleteEmojiRequest, ::tokuly::emoji::v1::BulkDeleteEmojiResponse>("/tokuly.emoji.v1.EmojiAdminService/BulkDeleteEmoji", request);
  }
  ::tokuly::emoji::v1::SetSubmitterTrustedResponse setSubmitterTrusted(const ::tokuly::emoji::v1::SetSubmitterTrustedRequest& request) {
    return client_.call<::tokuly::emoji::v1::SetSubmitterTrustedRequest, ::tokuly::emoji::v1::SetSubmitterTrustedResponse>("/tokuly.emoji.v1.EmojiAdminService/SetSubmitterTrusted", request);
  }
  ::tokuly::emoji::v1::ListTrustedSubmittersResponse listTrustedSubmitters(const ::tokuly::emoji::v1::ListTrustedSubmittersRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListTrustedSubmittersRequest, ::tokuly::emoji::v1::ListTrustedSubmittersResponse>("/tokuly.emoji.v1.EmojiAdminService/ListTrustedSubmitters", request);
  }
  ::tokuly::emoji::v1::CreateCategoryResponse createCategory(const ::tokuly::emoji::v1::CreateCategoryRequest& request) {
    return client_.call<::tokuly::emoji::v1::CreateCategoryRequest, ::tokuly::emoji::v1::CreateCategoryResponse>("/tokuly.emoji.v1.EmojiAdminService/CreateCategory", request);
  }
  ::tokuly::emoji::v1::RenameCategoryResponse renameCategory(const ::tokuly::emoji::v1::RenameCategoryRequest& request) {
    return client_.call<::tokuly::emoji::v1::RenameCategoryRequest, ::tokuly::emoji::v1::RenameCategoryResponse>("/tokuly.emoji.v1.EmojiAdminService/RenameCategory", request);
  }
  ::tokuly::emoji::v1::ReorderCategoriesResponse reorderCategories(const ::tokuly::emoji::v1::ReorderCategoriesRequest& request) {
    return client_.call<::tokuly::emoji::v1::ReorderCategoriesRequest, ::tokuly::emoji::v1::ReorderCategoriesResponse>("/tokuly.emoji.v1.EmojiAdminService/ReorderCategories", request);
  }
  ::tokuly::emoji::v1::DeleteCategoryResponse deleteCategory(const ::tokuly::emoji::v1::DeleteCategoryRequest& request) {
    return client_.call<::tokuly::emoji::v1::DeleteCategoryRequest, ::tokuly::emoji::v1::DeleteCategoryResponse>("/tokuly.emoji.v1.EmojiAdminService/DeleteCategory", request);
  }
  ::tokuly::emoji::v1::StartImportResponse startImport(const ::tokuly::emoji::v1::StartImportRequest& request) {
    return client_.call<::tokuly::emoji::v1::StartImportRequest, ::tokuly::emoji::v1::StartImportResponse>("/tokuly.emoji.v1.EmojiAdminService/StartImport", request);
  }
  ::tokuly::emoji::v1::GetImportResponse getImport(const ::tokuly::emoji::v1::GetImportRequest& request) {
    return client_.call<::tokuly::emoji::v1::GetImportRequest, ::tokuly::emoji::v1::GetImportResponse>("/tokuly.emoji.v1.EmojiAdminService/GetImport", request);
  }
  ::tokuly::emoji::v1::ListImportsResponse listImports(const ::tokuly::emoji::v1::ListImportsRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListImportsRequest, ::tokuly::emoji::v1::ListImportsResponse>("/tokuly.emoji.v1.EmojiAdminService/ListImports", request);
  }
  ::tokuly::emoji::v1::StartExportResponse startExport(const ::tokuly::emoji::v1::StartExportRequest& request) {
    return client_.call<::tokuly::emoji::v1::StartExportRequest, ::tokuly::emoji::v1::StartExportResponse>("/tokuly.emoji.v1.EmojiAdminService/StartExport", request);
  }
  ::tokuly::emoji::v1::GetExportResponse getExport(const ::tokuly::emoji::v1::GetExportRequest& request) {
    return client_.call<::tokuly::emoji::v1::GetExportRequest, ::tokuly::emoji::v1::GetExportResponse>("/tokuly.emoji.v1.EmojiAdminService/GetExport", request);
  }
  ::tokuly::emoji::v1::ListExportsResponse listExports(const ::tokuly::emoji::v1::ListExportsRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListExportsRequest, ::tokuly::emoji::v1::ListExportsResponse>("/tokuly.emoji.v1.EmojiAdminService/ListExports", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace emoji
}  // namespace tokuly

namespace tokuly {
namespace emoji {
namespace v1 {
// tokuly.emoji.v1.EmojiService — 14 RPCs.
class EmojiServiceClient {
 public:
  explicit EmojiServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.emoji.v1.EmojiService"; }

  ::tokuly::emoji::v1::GetCatalogResponse getCatalog(const ::tokuly::emoji::v1::GetCatalogRequest& request) {
    return client_.call<::tokuly::emoji::v1::GetCatalogRequest, ::tokuly::emoji::v1::GetCatalogResponse>("/tokuly.emoji.v1.EmojiService/GetCatalog", request);
  }
  ::tokuly::emoji::v1::GetCatalogChangesResponse getCatalogChanges(const ::tokuly::emoji::v1::GetCatalogChangesRequest& request) {
    return client_.call<::tokuly::emoji::v1::GetCatalogChangesRequest, ::tokuly::emoji::v1::GetCatalogChangesResponse>("/tokuly.emoji.v1.EmojiService/GetCatalogChanges", request);
  }
  ::tokuly::emoji::v1::SearchEmojiResponse searchEmoji(const ::tokuly::emoji::v1::SearchEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::SearchEmojiRequest, ::tokuly::emoji::v1::SearchEmojiResponse>("/tokuly.emoji.v1.EmojiService/SearchEmoji", request);
  }
  ::tokuly::emoji::v1::ListPopularEmojiResponse listPopularEmoji(const ::tokuly::emoji::v1::ListPopularEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListPopularEmojiRequest, ::tokuly::emoji::v1::ListPopularEmojiResponse>("/tokuly.emoji.v1.EmojiService/ListPopularEmoji", request);
  }
  ::tokuly::emoji::v1::ListNewestEmojiResponse listNewestEmoji(const ::tokuly::emoji::v1::ListNewestEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListNewestEmojiRequest, ::tokuly::emoji::v1::ListNewestEmojiResponse>("/tokuly.emoji.v1.EmojiService/ListNewestEmoji", request);
  }
  ::tokuly::emoji::v1::GetEmojiResponse getEmoji(const ::tokuly::emoji::v1::GetEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::GetEmojiRequest, ::tokuly::emoji::v1::GetEmojiResponse>("/tokuly.emoji.v1.EmojiService/GetEmoji", request);
  }
  ::tokuly::emoji::v1::ListCategoriesResponse listCategories(const ::tokuly::emoji::v1::ListCategoriesRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListCategoriesRequest, ::tokuly::emoji::v1::ListCategoriesResponse>("/tokuly.emoji.v1.EmojiService/ListCategories", request);
  }
  ::tokuly::emoji::v1::ListAuthorEmojiResponse listAuthorEmoji(const ::tokuly::emoji::v1::ListAuthorEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListAuthorEmojiRequest, ::tokuly::emoji::v1::ListAuthorEmojiResponse>("/tokuly.emoji.v1.EmojiService/ListAuthorEmoji", request);
  }
  ::tokuly::emoji::v1::GetDeckResponse getDeck(const ::tokuly::emoji::v1::GetDeckRequest& request) {
    return client_.call<::tokuly::emoji::v1::GetDeckRequest, ::tokuly::emoji::v1::GetDeckResponse>("/tokuly.emoji.v1.EmojiService/GetDeck", request);
  }
  ::tokuly::emoji::v1::SetDeckResponse setDeck(const ::tokuly::emoji::v1::SetDeckRequest& request) {
    return client_.call<::tokuly::emoji::v1::SetDeckRequest, ::tokuly::emoji::v1::SetDeckResponse>("/tokuly.emoji.v1.EmojiService/SetDeck", request);
  }
  ::tokuly::emoji::v1::ResetDeckResponse resetDeck(const ::tokuly::emoji::v1::ResetDeckRequest& request) {
    return client_.call<::tokuly::emoji::v1::ResetDeckRequest, ::tokuly::emoji::v1::ResetDeckResponse>("/tokuly.emoji.v1.EmojiService/ResetDeck", request);
  }
  ::tokuly::emoji::v1::RecordUseResponse recordUse(const ::tokuly::emoji::v1::RecordUseRequest& request) {
    return client_.call<::tokuly::emoji::v1::RecordUseRequest, ::tokuly::emoji::v1::RecordUseResponse>("/tokuly.emoji.v1.EmojiService/RecordUse", request);
  }
  ::tokuly::emoji::v1::ListRecentEmojiResponse listRecentEmoji(const ::tokuly::emoji::v1::ListRecentEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListRecentEmojiRequest, ::tokuly::emoji::v1::ListRecentEmojiResponse>("/tokuly.emoji.v1.EmojiService/ListRecentEmoji", request);
  }
  ::tokuly::emoji::v1::ClearRecentEmojiResponse clearRecentEmoji(const ::tokuly::emoji::v1::ClearRecentEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::ClearRecentEmojiRequest, ::tokuly::emoji::v1::ClearRecentEmojiResponse>("/tokuly.emoji.v1.EmojiService/ClearRecentEmoji", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace emoji
}  // namespace tokuly

namespace tokuly {
namespace emoji {
namespace v1 {
// tokuly.emoji.v1.EmojiSubmissionService — 6 RPCs.
class EmojiSubmissionServiceClient {
 public:
  explicit EmojiSubmissionServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.emoji.v1.EmojiSubmissionService"; }

  ::tokuly::emoji::v1::GetSubmitterProfileResponse getSubmitterProfile(const ::tokuly::emoji::v1::GetSubmitterProfileRequest& request) {
    return client_.call<::tokuly::emoji::v1::GetSubmitterProfileRequest, ::tokuly::emoji::v1::GetSubmitterProfileResponse>("/tokuly.emoji.v1.EmojiSubmissionService/GetSubmitterProfile", request);
  }
  ::tokuly::emoji::v1::CheckNameResponse checkName(const ::tokuly::emoji::v1::CheckNameRequest& request) {
    return client_.call<::tokuly::emoji::v1::CheckNameRequest, ::tokuly::emoji::v1::CheckNameResponse>("/tokuly.emoji.v1.EmojiSubmissionService/CheckName", request);
  }
  ::tokuly::emoji::v1::SubmitEmojiResponse submitEmoji(const ::tokuly::emoji::v1::SubmitEmojiRequest& request) {
    return client_.call<::tokuly::emoji::v1::SubmitEmojiRequest, ::tokuly::emoji::v1::SubmitEmojiResponse>("/tokuly.emoji.v1.EmojiSubmissionService/SubmitEmoji", request);
  }
  ::tokuly::emoji::v1::UpdateSubmissionResponse updateSubmission(const ::tokuly::emoji::v1::UpdateSubmissionRequest& request) {
    return client_.call<::tokuly::emoji::v1::UpdateSubmissionRequest, ::tokuly::emoji::v1::UpdateSubmissionResponse>("/tokuly.emoji.v1.EmojiSubmissionService/UpdateSubmission", request);
  }
  ::tokuly::emoji::v1::WithdrawSubmissionResponse withdrawSubmission(const ::tokuly::emoji::v1::WithdrawSubmissionRequest& request) {
    return client_.call<::tokuly::emoji::v1::WithdrawSubmissionRequest, ::tokuly::emoji::v1::WithdrawSubmissionResponse>("/tokuly.emoji.v1.EmojiSubmissionService/WithdrawSubmission", request);
  }
  ::tokuly::emoji::v1::ListMySubmissionsResponse listMySubmissions(const ::tokuly::emoji::v1::ListMySubmissionsRequest& request) {
    return client_.call<::tokuly::emoji::v1::ListMySubmissionsRequest, ::tokuly::emoji::v1::ListMySubmissionsResponse>("/tokuly.emoji.v1.EmojiSubmissionService/ListMySubmissions", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace emoji
}  // namespace tokuly

