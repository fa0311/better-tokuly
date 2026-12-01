// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/media/v1/media.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_media.hpp"

namespace tokuly {
namespace media {
namespace v1 {
// tokuly.media.v1.MediaService — 9 RPCs.
class MediaServiceClient {
 public:
  explicit MediaServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.media.v1.MediaService"; }

  ::tokuly::media::v1::CreateUploadResponse createUpload(const ::tokuly::media::v1::CreateUploadRequest& request) {
    return client_.call<::tokuly::media::v1::CreateUploadRequest, ::tokuly::media::v1::CreateUploadResponse>("/tokuly.media.v1.MediaService/CreateUpload", request);
  }
  ::tokuly::media::v1::GetUploadPartsResponse getUploadParts(const ::tokuly::media::v1::GetUploadPartsRequest& request) {
    return client_.call<::tokuly::media::v1::GetUploadPartsRequest, ::tokuly::media::v1::GetUploadPartsResponse>("/tokuly.media.v1.MediaService/GetUploadParts", request);
  }
  ::tokuly::media::v1::CompleteUploadResponse completeUpload(const ::tokuly::media::v1::CompleteUploadRequest& request) {
    return client_.call<::tokuly::media::v1::CompleteUploadRequest, ::tokuly::media::v1::CompleteUploadResponse>("/tokuly.media.v1.MediaService/CompleteUpload", request);
  }
  ::tokuly::media::v1::AbortUploadResponse abortUpload(const ::tokuly::media::v1::AbortUploadRequest& request) {
    return client_.call<::tokuly::media::v1::AbortUploadRequest, ::tokuly::media::v1::AbortUploadResponse>("/tokuly.media.v1.MediaService/AbortUpload", request);
  }
  ::tokuly::media::v1::GetAssetResponse getAsset(const ::tokuly::media::v1::GetAssetRequest& request) {
    return client_.call<::tokuly::media::v1::GetAssetRequest, ::tokuly::media::v1::GetAssetResponse>("/tokuly.media.v1.MediaService/GetAsset", request);
  }
  ::tokuly::media::v1::BatchGetAssetsResponse batchGetAssets(const ::tokuly::media::v1::BatchGetAssetsRequest& request) {
    return client_.call<::tokuly::media::v1::BatchGetAssetsRequest, ::tokuly::media::v1::BatchGetAssetsResponse>("/tokuly.media.v1.MediaService/BatchGetAssets", request);
  }
  template <typename Callback>
  void watchAsset(const ::tokuly::media::v1::WatchAssetRequest& request, Callback&& on_message) {
    client_.call_streaming<::tokuly::media::v1::WatchAssetRequest, ::tokuly::media::v1::WatchAssetResponse>("/tokuly.media.v1.MediaService/WatchAsset", request,
        std::forward<Callback>(on_message));
  }
  std::vector<::tokuly::media::v1::WatchAssetResponse> watchAsset_all(const ::tokuly::media::v1::WatchAssetRequest& request) {
    return client_.call_streaming_collect<::tokuly::media::v1::WatchAssetRequest, ::tokuly::media::v1::WatchAssetResponse>("/tokuly.media.v1.MediaService/WatchAsset", request);
  }
  ::tokuly::media::v1::DeleteAssetResponse deleteAsset(const ::tokuly::media::v1::DeleteAssetRequest& request) {
    return client_.call<::tokuly::media::v1::DeleteAssetRequest, ::tokuly::media::v1::DeleteAssetResponse>("/tokuly.media.v1.MediaService/DeleteAsset", request);
  }
  ::tokuly::media::v1::GetLinkPreviewResponse getLinkPreview(const ::tokuly::media::v1::GetLinkPreviewRequest& request) {
    return client_.call<::tokuly::media::v1::GetLinkPreviewRequest, ::tokuly::media::v1::GetLinkPreviewResponse>("/tokuly.media.v1.MediaService/GetLinkPreview", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace media
}  // namespace tokuly

