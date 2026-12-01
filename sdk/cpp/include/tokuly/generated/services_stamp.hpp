// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/stamp/v1/stamp.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_stamp.hpp"

namespace tokuly {
namespace stamp {
namespace v1 {
// tokuly.stamp.v1.StampLibraryService — 21 RPCs.
class StampLibraryServiceClient {
 public:
  explicit StampLibraryServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.stamp.v1.StampLibraryService"; }

  ::tokuly::stamp::v1::GetLibraryResponse getLibrary(const ::tokuly::stamp::v1::GetLibraryRequest& request) {
    return client_.call<::tokuly::stamp::v1::GetLibraryRequest, ::tokuly::stamp::v1::GetLibraryResponse>("/tokuly.stamp.v1.StampLibraryService/GetLibrary", request);
  }
  ::tokuly::stamp::v1::ListInstalledPacksResponse listInstalledPacks(const ::tokuly::stamp::v1::ListInstalledPacksRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListInstalledPacksRequest, ::tokuly::stamp::v1::ListInstalledPacksResponse>("/tokuly.stamp.v1.StampLibraryService/ListInstalledPacks", request);
  }
  ::tokuly::stamp::v1::InstallPackResponse installPack(const ::tokuly::stamp::v1::InstallPackRequest& request) {
    return client_.call<::tokuly::stamp::v1::InstallPackRequest, ::tokuly::stamp::v1::InstallPackResponse>("/tokuly.stamp.v1.StampLibraryService/InstallPack", request);
  }
  ::tokuly::stamp::v1::UninstallPackResponse uninstallPack(const ::tokuly::stamp::v1::UninstallPackRequest& request) {
    return client_.call<::tokuly::stamp::v1::UninstallPackRequest, ::tokuly::stamp::v1::UninstallPackResponse>("/tokuly.stamp.v1.StampLibraryService/UninstallPack", request);
  }
  ::tokuly::stamp::v1::ReorderInstalledPacksResponse reorderInstalledPacks(const ::tokuly::stamp::v1::ReorderInstalledPacksRequest& request) {
    return client_.call<::tokuly::stamp::v1::ReorderInstalledPacksRequest, ::tokuly::stamp::v1::ReorderInstalledPacksResponse>("/tokuly.stamp.v1.StampLibraryService/ReorderInstalledPacks", request);
  }
  ::tokuly::stamp::v1::PurchasePackResponse purchasePack(const ::tokuly::stamp::v1::PurchasePackRequest& request) {
    return client_.call<::tokuly::stamp::v1::PurchasePackRequest, ::tokuly::stamp::v1::PurchasePackResponse>("/tokuly.stamp.v1.StampLibraryService/PurchasePack", request);
  }
  ::tokuly::stamp::v1::ListPurchasedPacksResponse listPurchasedPacks(const ::tokuly::stamp::v1::ListPurchasedPacksRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListPurchasedPacksRequest, ::tokuly::stamp::v1::ListPurchasedPacksResponse>("/tokuly.stamp.v1.StampLibraryService/ListPurchasedPacks", request);
  }
  ::tokuly::stamp::v1::ListFavoriteStampsResponse listFavoriteStamps(const ::tokuly::stamp::v1::ListFavoriteStampsRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListFavoriteStampsRequest, ::tokuly::stamp::v1::ListFavoriteStampsResponse>("/tokuly.stamp.v1.StampLibraryService/ListFavoriteStamps", request);
  }
  ::tokuly::stamp::v1::FavoriteStampResponse favoriteStamp(const ::tokuly::stamp::v1::FavoriteStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::FavoriteStampRequest, ::tokuly::stamp::v1::FavoriteStampResponse>("/tokuly.stamp.v1.StampLibraryService/FavoriteStamp", request);
  }
  ::tokuly::stamp::v1::UnfavoriteStampResponse unfavoriteStamp(const ::tokuly::stamp::v1::UnfavoriteStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::UnfavoriteStampRequest, ::tokuly::stamp::v1::UnfavoriteStampResponse>("/tokuly.stamp.v1.StampLibraryService/UnfavoriteStamp", request);
  }
  ::tokuly::stamp::v1::ListRecentStampsResponse listRecentStamps(const ::tokuly::stamp::v1::ListRecentStampsRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListRecentStampsRequest, ::tokuly::stamp::v1::ListRecentStampsResponse>("/tokuly.stamp.v1.StampLibraryService/ListRecentStamps", request);
  }
  ::tokuly::stamp::v1::ClearRecentStampsResponse clearRecentStamps(const ::tokuly::stamp::v1::ClearRecentStampsRequest& request) {
    return client_.call<::tokuly::stamp::v1::ClearRecentStampsRequest, ::tokuly::stamp::v1::ClearRecentStampsResponse>("/tokuly.stamp.v1.StampLibraryService/ClearRecentStamps", request);
  }
  ::tokuly::stamp::v1::SaveStampResponse saveStamp(const ::tokuly::stamp::v1::SaveStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::SaveStampRequest, ::tokuly::stamp::v1::SaveStampResponse>("/tokuly.stamp.v1.StampLibraryService/SaveStamp", request);
  }
  ::tokuly::stamp::v1::CutOutSubjectResponse cutOutSubject(const ::tokuly::stamp::v1::CutOutSubjectRequest& request) {
    return client_.call<::tokuly::stamp::v1::CutOutSubjectRequest, ::tokuly::stamp::v1::CutOutSubjectResponse>("/tokuly.stamp.v1.StampLibraryService/CutOutSubject", request);
  }
  ::tokuly::stamp::v1::CreatePersonalStampResponse createPersonalStamp(const ::tokuly::stamp::v1::CreatePersonalStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::CreatePersonalStampRequest, ::tokuly::stamp::v1::CreatePersonalStampResponse>("/tokuly.stamp.v1.StampLibraryService/CreatePersonalStamp", request);
  }
  ::tokuly::stamp::v1::ListPersonalStampsResponse listPersonalStamps(const ::tokuly::stamp::v1::ListPersonalStampsRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListPersonalStampsRequest, ::tokuly::stamp::v1::ListPersonalStampsResponse>("/tokuly.stamp.v1.StampLibraryService/ListPersonalStamps", request);
  }
  ::tokuly::stamp::v1::UpdatePersonalStampResponse updatePersonalStamp(const ::tokuly::stamp::v1::UpdatePersonalStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::UpdatePersonalStampRequest, ::tokuly::stamp::v1::UpdatePersonalStampResponse>("/tokuly.stamp.v1.StampLibraryService/UpdatePersonalStamp", request);
  }
  ::tokuly::stamp::v1::DeletePersonalStampResponse deletePersonalStamp(const ::tokuly::stamp::v1::DeletePersonalStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::DeletePersonalStampRequest, ::tokuly::stamp::v1::DeletePersonalStampResponse>("/tokuly.stamp.v1.StampLibraryService/DeletePersonalStamp", request);
  }
  ::tokuly::stamp::v1::ReorderPersonalStampsResponse reorderPersonalStamps(const ::tokuly::stamp::v1::ReorderPersonalStampsRequest& request) {
    return client_.call<::tokuly::stamp::v1::ReorderPersonalStampsRequest, ::tokuly::stamp::v1::ReorderPersonalStampsResponse>("/tokuly.stamp.v1.StampLibraryService/ReorderPersonalStamps", request);
  }
  ::tokuly::stamp::v1::SearchLibraryStampsResponse searchLibraryStamps(const ::tokuly::stamp::v1::SearchLibraryStampsRequest& request) {
    return client_.call<::tokuly::stamp::v1::SearchLibraryStampsRequest, ::tokuly::stamp::v1::SearchLibraryStampsResponse>("/tokuly.stamp.v1.StampLibraryService/SearchLibraryStamps", request);
  }
  ::tokuly::stamp::v1::ListUsageLogResponse listUsageLog(const ::tokuly::stamp::v1::ListUsageLogRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListUsageLogRequest, ::tokuly::stamp::v1::ListUsageLogResponse>("/tokuly.stamp.v1.StampLibraryService/ListUsageLog", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace stamp
}  // namespace tokuly

namespace tokuly {
namespace stamp {
namespace v1 {
// tokuly.stamp.v1.StampReviewService — 5 RPCs.
class StampReviewServiceClient {
 public:
  explicit StampReviewServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.stamp.v1.StampReviewService"; }

  ::tokuly::stamp::v1::ListReviewQueueResponse listReviewQueue(const ::tokuly::stamp::v1::ListReviewQueueRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListReviewQueueRequest, ::tokuly::stamp::v1::ListReviewQueueResponse>("/tokuly.stamp.v1.StampReviewService/ListReviewQueue", request);
  }
  ::tokuly::stamp::v1::ApprovePackResponse approvePack(const ::tokuly::stamp::v1::ApprovePackRequest& request) {
    return client_.call<::tokuly::stamp::v1::ApprovePackRequest, ::tokuly::stamp::v1::ApprovePackResponse>("/tokuly.stamp.v1.StampReviewService/ApprovePack", request);
  }
  ::tokuly::stamp::v1::RejectPackResponse rejectPack(const ::tokuly::stamp::v1::RejectPackRequest& request) {
    return client_.call<::tokuly::stamp::v1::RejectPackRequest, ::tokuly::stamp::v1::RejectPackResponse>("/tokuly.stamp.v1.StampReviewService/RejectPack", request);
  }
  ::tokuly::stamp::v1::SetCreatorTrustedResponse setCreatorTrusted(const ::tokuly::stamp::v1::SetCreatorTrustedRequest& request) {
    return client_.call<::tokuly::stamp::v1::SetCreatorTrustedRequest, ::tokuly::stamp::v1::SetCreatorTrustedResponse>("/tokuly.stamp.v1.StampReviewService/SetCreatorTrusted", request);
  }
  ::tokuly::stamp::v1::SetPackFeaturedResponse setPackFeatured(const ::tokuly::stamp::v1::SetPackFeaturedRequest& request) {
    return client_.call<::tokuly::stamp::v1::SetPackFeaturedRequest, ::tokuly::stamp::v1::SetPackFeaturedResponse>("/tokuly.stamp.v1.StampReviewService/SetPackFeatured", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace stamp
}  // namespace tokuly

namespace tokuly {
namespace stamp {
namespace v1 {
// tokuly.stamp.v1.StampStoreService — 7 RPCs.
class StampStoreServiceClient {
 public:
  explicit StampStoreServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.stamp.v1.StampStoreService"; }

  ::tokuly::stamp::v1::GetStoreHomeResponse getStoreHome(const ::tokuly::stamp::v1::GetStoreHomeRequest& request) {
    return client_.call<::tokuly::stamp::v1::GetStoreHomeRequest, ::tokuly::stamp::v1::GetStoreHomeResponse>("/tokuly.stamp.v1.StampStoreService/GetStoreHome", request);
  }
  ::tokuly::stamp::v1::ListStorePacksResponse listStorePacks(const ::tokuly::stamp::v1::ListStorePacksRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListStorePacksRequest, ::tokuly::stamp::v1::ListStorePacksResponse>("/tokuly.stamp.v1.StampStoreService/ListStorePacks", request);
  }
  ::tokuly::stamp::v1::SearchPacksResponse searchPacks(const ::tokuly::stamp::v1::SearchPacksRequest& request) {
    return client_.call<::tokuly::stamp::v1::SearchPacksRequest, ::tokuly::stamp::v1::SearchPacksResponse>("/tokuly.stamp.v1.StampStoreService/SearchPacks", request);
  }
  ::tokuly::stamp::v1::ListPopularTagsResponse listPopularTags(const ::tokuly::stamp::v1::ListPopularTagsRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListPopularTagsRequest, ::tokuly::stamp::v1::ListPopularTagsResponse>("/tokuly.stamp.v1.StampStoreService/ListPopularTags", request);
  }
  ::tokuly::stamp::v1::ListCreatorPacksResponse listCreatorPacks(const ::tokuly::stamp::v1::ListCreatorPacksRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListCreatorPacksRequest, ::tokuly::stamp::v1::ListCreatorPacksResponse>("/tokuly.stamp.v1.StampStoreService/ListCreatorPacks", request);
  }
  ::tokuly::stamp::v1::GetPackResponse getPack(const ::tokuly::stamp::v1::GetPackRequest& request) {
    return client_.call<::tokuly::stamp::v1::GetPackRequest, ::tokuly::stamp::v1::GetPackResponse>("/tokuly.stamp.v1.StampStoreService/GetPack", request);
  }
  ::tokuly::stamp::v1::GetStampResponse getStamp(const ::tokuly::stamp::v1::GetStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::GetStampRequest, ::tokuly::stamp::v1::GetStampResponse>("/tokuly.stamp.v1.StampStoreService/GetStamp", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace stamp
}  // namespace tokuly

namespace tokuly {
namespace stamp {
namespace v1 {
// tokuly.stamp.v1.StampStudioService — 12 RPCs.
class StampStudioServiceClient {
 public:
  explicit StampStudioServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.stamp.v1.StampStudioService"; }

  ::tokuly::stamp::v1::GetCreatorProfileResponse getCreatorProfile(const ::tokuly::stamp::v1::GetCreatorProfileRequest& request) {
    return client_.call<::tokuly::stamp::v1::GetCreatorProfileRequest, ::tokuly::stamp::v1::GetCreatorProfileResponse>("/tokuly.stamp.v1.StampStudioService/GetCreatorProfile", request);
  }
  ::tokuly::stamp::v1::ListMyPacksResponse listMyPacks(const ::tokuly::stamp::v1::ListMyPacksRequest& request) {
    return client_.call<::tokuly::stamp::v1::ListMyPacksRequest, ::tokuly::stamp::v1::ListMyPacksResponse>("/tokuly.stamp.v1.StampStudioService/ListMyPacks", request);
  }
  ::tokuly::stamp::v1::CreatePackResponse createPack(const ::tokuly::stamp::v1::CreatePackRequest& request) {
    return client_.call<::tokuly::stamp::v1::CreatePackRequest, ::tokuly::stamp::v1::CreatePackResponse>("/tokuly.stamp.v1.StampStudioService/CreatePack", request);
  }
  ::tokuly::stamp::v1::UpdatePackResponse updatePack(const ::tokuly::stamp::v1::UpdatePackRequest& request) {
    return client_.call<::tokuly::stamp::v1::UpdatePackRequest, ::tokuly::stamp::v1::UpdatePackResponse>("/tokuly.stamp.v1.StampStudioService/UpdatePack", request);
  }
  ::tokuly::stamp::v1::DeletePackResponse deletePack(const ::tokuly::stamp::v1::DeletePackRequest& request) {
    return client_.call<::tokuly::stamp::v1::DeletePackRequest, ::tokuly::stamp::v1::DeletePackResponse>("/tokuly.stamp.v1.StampStudioService/DeletePack", request);
  }
  ::tokuly::stamp::v1::AddStampsResponse addStamps(const ::tokuly::stamp::v1::AddStampsRequest& request) {
    return client_.call<::tokuly::stamp::v1::AddStampsRequest, ::tokuly::stamp::v1::AddStampsResponse>("/tokuly.stamp.v1.StampStudioService/AddStamps", request);
  }
  ::tokuly::stamp::v1::UpdateStampResponse updateStamp(const ::tokuly::stamp::v1::UpdateStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::UpdateStampRequest, ::tokuly::stamp::v1::UpdateStampResponse>("/tokuly.stamp.v1.StampStudioService/UpdateStamp", request);
  }
  ::tokuly::stamp::v1::RemoveStampResponse removeStamp(const ::tokuly::stamp::v1::RemoveStampRequest& request) {
    return client_.call<::tokuly::stamp::v1::RemoveStampRequest, ::tokuly::stamp::v1::RemoveStampResponse>("/tokuly.stamp.v1.StampStudioService/RemoveStamp", request);
  }
  ::tokuly::stamp::v1::ReorderStampsResponse reorderStamps(const ::tokuly::stamp::v1::ReorderStampsRequest& request) {
    return client_.call<::tokuly::stamp::v1::ReorderStampsRequest, ::tokuly::stamp::v1::ReorderStampsResponse>("/tokuly.stamp.v1.StampStudioService/ReorderStamps", request);
  }
  ::tokuly::stamp::v1::SubmitPackResponse submitPack(const ::tokuly::stamp::v1::SubmitPackRequest& request) {
    return client_.call<::tokuly::stamp::v1::SubmitPackRequest, ::tokuly::stamp::v1::SubmitPackResponse>("/tokuly.stamp.v1.StampStudioService/SubmitPack", request);
  }
  ::tokuly::stamp::v1::UnpublishPackResponse unpublishPack(const ::tokuly::stamp::v1::UnpublishPackRequest& request) {
    return client_.call<::tokuly::stamp::v1::UnpublishPackRequest, ::tokuly::stamp::v1::UnpublishPackResponse>("/tokuly.stamp.v1.StampStudioService/UnpublishPack", request);
  }
  ::tokuly::stamp::v1::GetPackStatsResponse getPackStats(const ::tokuly::stamp::v1::GetPackStatsRequest& request) {
    return client_.call<::tokuly::stamp::v1::GetPackStatsRequest, ::tokuly::stamp::v1::GetPackStatsResponse>("/tokuly.stamp.v1.StampStudioService/GetPackStats", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace stamp
}  // namespace tokuly

