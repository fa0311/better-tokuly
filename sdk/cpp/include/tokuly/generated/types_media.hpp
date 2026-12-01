// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/media/v1/media.proto), generator cpp-generate/1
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
namespace media {
namespace v1 {
struct AbortUploadRequest;
struct AbortUploadResponse;
struct Asset;
struct Attachment;
struct BatchGetAssetsRequest;
struct BatchGetAssetsResponse;
struct CompleteUploadRequest;
struct CompleteUploadResponse;
struct CompletedPart;
struct CreateUploadRequest;
struct CreateUploadResponse;
struct DeleteAssetRequest;
struct DeleteAssetResponse;
struct GetAssetRequest;
struct GetAssetResponse;
struct GetLinkPreviewRequest;
struct GetLinkPreviewResponse;
struct GetUploadPartsRequest;
struct GetUploadPartsResponse;
struct LinkPreview;
struct MediaEvent;
struct Rendition;
struct UploadPart;
struct VideoInfo;
struct WatchAssetRequest;
struct WatchAssetResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AssetKind : int32_t {
  ASSET_KIND_UNSPECIFIED = 0,
  ASSET_KIND_IMAGE = 1,
  ASSET_KIND_VIDEO = 2,
  ASSET_KIND_AUDIO = 3,
  ASSET_KIND_FILE = 4,
  ASSET_KIND_ANIMATION = 5,
};

enum class AssetPurpose : int32_t {
  ASSET_PURPOSE_UNSPECIFIED = 0,
  ASSET_PURPOSE_AVATAR = 1,
  ASSET_PURPOSE_AVATAR_VIDEO = 2,
  ASSET_PURPOSE_BANNER = 3,
  ASSET_PURPOSE_CHAT_IMAGE = 4,
  ASSET_PURPOSE_CHAT_VIDEO = 5,
  ASSET_PURPOSE_CHAT_AUDIO = 6,
  ASSET_PURPOSE_CHAT_FILE = 7,
  ASSET_PURPOSE_NOTE_IMAGE = 8,
  ASSET_PURPOSE_NOTE_VIDEO = 9,
  ASSET_PURPOSE_STORY = 10,
  ASSET_PURPOSE_STAMP = 11,
  ASSET_PURPOSE_VIDEO = 12,
  ASSET_PURPOSE_SHORT = 13,
  ASSET_PURPOSE_THUMBNAIL = 14,
  ASSET_PURPOSE_SUBTITLE = 15,
  ASSET_PURPOSE_PLACE_PHOTO = 16,
  ASSET_PURPOSE_DAY_MEMO = 17,
  ASSET_PURPOSE_CHANNEL_ICON = 18,
  ASSET_PURPOSE_CHANNEL_BANNER = 19,
  ASSET_PURPOSE_LIVE_ARCHIVE = 20,
  ASSET_PURPOSE_COMMENT_IMAGE = 21,
  ASSET_PURPOSE_CUSTOM_EMOJI = 22,
  ASSET_PURPOSE_COMMUNITY_ICON = 23,
  ASSET_PURPOSE_COMMUNITY_BANNER = 24,
  ASSET_PURPOSE_MOMENT = 25,
  ASSET_PURPOSE_REALMOJI = 26,
  ASSET_PURPOSE_LOCATION_IMPORT = 27,
};

enum class AssetStatus : int32_t {
  ASSET_STATUS_UNSPECIFIED = 0,
  ASSET_STATUS_UPLOADING = 1,
  ASSET_STATUS_PROCESSING = 2,
  ASSET_STATUS_READY = 3,
  ASSET_STATUS_FAILED = 4,
};

struct AbortUploadRequest {
  std::string upload_id{};
};

struct AbortUploadResponse {
};

struct Asset {
  std::string id{};
  std::string owner_id{};
  ::tokuly::media::v1::AssetPurpose purpose{};
  ::tokuly::media::v1::AssetKind kind{};
  ::tokuly::media::v1::AssetStatus status{};
  std::string content_type{};
  int64_t size_bytes{};
  std::string file_name{};
  ::tokuly::Timestamp created_at{};
  int32_t progress{};
  std::string error{};
  std::string url{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::unique_ptr<::tokuly::media::v1::VideoInfo> video;
  ::tokuly::Bytes waveform;
  int32_t max_duration_seconds{};
};

struct Attachment {
  std::string asset_id{};
  ::tokuly::media::v1::AssetKind kind{};
  std::string url{};
  std::string content_type{};
  int64_t size_bytes{};
  std::string file_name{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::unique_ptr<::tokuly::media::v1::VideoInfo> video;
  ::tokuly::Bytes waveform;
  ::tokuly::media::v1::AssetStatus status{};
};

struct BatchGetAssetsRequest {
  std::vector<std::string> asset_ids;
};

struct BatchGetAssetsResponse {
  std::vector<std::unique_ptr<::tokuly::media::v1::Asset>> assets;
};

struct CompleteUploadRequest {
  std::string upload_id{};
  std::vector<std::unique_ptr<::tokuly::media::v1::CompletedPart>> parts;
};

struct CompleteUploadResponse {
  std::unique_ptr<::tokuly::media::v1::Asset> asset;
};

struct CompletedPart {
  int32_t part_number{};
  std::string etag{};
};

struct CreateUploadRequest {
  ::tokuly::media::v1::AssetPurpose purpose{};
  std::string file_name{};
  std::string content_type{};
  int64_t size_bytes{};
  std::string sha256{};
};

struct CreateUploadResponse {
struct PutHeadersEntry {
  std::string key{};
  std::string value{};
};

  std::string asset_id{};
  std::string upload_id{};
  std::string put_url{};
  std::map<std::string, std::string> put_headers;
  int64_t part_size_bytes{};
  int32_t part_count{};
  ::tokuly::Timestamp expires_at{};
  int32_t max_duration_seconds{};
};

struct DeleteAssetRequest {
  std::string asset_id{};
};

struct DeleteAssetResponse {
};

struct GetAssetRequest {
  std::string asset_id{};
};

struct GetAssetResponse {
  std::unique_ptr<::tokuly::media::v1::Asset> asset;
};

struct GetLinkPreviewRequest {
  std::string url{};
};

struct GetLinkPreviewResponse {
  std::unique_ptr<::tokuly::media::v1::LinkPreview> preview;
};

struct GetUploadPartsRequest {
  std::string upload_id{};
  std::vector<int32_t> part_numbers;
};

struct GetUploadPartsResponse {
  std::vector<std::unique_ptr<::tokuly::media::v1::UploadPart>> parts;
  std::vector<int32_t> completed_part_numbers;
};

struct LinkPreview {
  std::string url{};
  std::string title{};
  std::string description{};
  std::string site_name{};
  std::string image_url{};
  std::string favicon_url{};
  std::string embed_provider{};
  std::string embed_id{};
  int32_t image_width{};
  int32_t image_height{};
};

struct MediaEvent {
  struct Oneof_event_asset_updated { std::unique_ptr<::tokuly::media::v1::Asset> value; };
  enum class EventCase { kNone = 0, kAssetUpdated };
  std::variant<std::monostate, Oneof_event_asset_updated> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_asset_updated>(event)) return EventCase::kAssetUpdated;
    return EventCase::kNone;
  }
};

struct Rendition {
  std::string name{};
  int32_t width{};
  int32_t height{};
  int32_t bitrate_kbps{};
  std::string codec{};
  std::string url{};
};

struct UploadPart {
  int32_t part_number{};
  std::string put_url{};
};

struct VideoInfo {
  double duration_seconds{};
  int32_t width{};
  int32_t height{};
  double frame_rate{};
  std::string hls_url{};
  std::string mp4_url{};
  std::unique_ptr<::tokuly::common::v1::Image> poster;
  std::string storyboard_url{};
  std::vector<std::unique_ptr<::tokuly::media::v1::Rendition>> renditions;
  bool has_audio{};
  std::string preview_url{};
  double loudness_lufs{};
};

struct WatchAssetRequest {
  std::string asset_id{};
};

struct WatchAssetResponse {
  std::unique_ptr<::tokuly::media::v1::Asset> asset;
};

inline ::tokuly::Json toJsonValue(::tokuly::media::v1::AssetKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AssetKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::media::v1::AssetPurpose value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AssetPurpose& out);
inline ::tokuly::Json toJsonValue(::tokuly::media::v1::AssetStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AssetStatus& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::AbortUploadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AbortUploadRequest& out);
inline bool operator==(const ::tokuly::media::v1::AbortUploadRequest& a, const ::tokuly::media::v1::AbortUploadRequest& b);
inline bool operator!=(const ::tokuly::media::v1::AbortUploadRequest& a, const ::tokuly::media::v1::AbortUploadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::AbortUploadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AbortUploadResponse& out);
inline bool operator==(const ::tokuly::media::v1::AbortUploadResponse& a, const ::tokuly::media::v1::AbortUploadResponse& b);
inline bool operator!=(const ::tokuly::media::v1::AbortUploadResponse& a, const ::tokuly::media::v1::AbortUploadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::Asset& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::Asset& out);
inline bool operator==(const ::tokuly::media::v1::Asset& a, const ::tokuly::media::v1::Asset& b);
inline bool operator!=(const ::tokuly::media::v1::Asset& a, const ::tokuly::media::v1::Asset& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::Attachment& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::Attachment& out);
inline bool operator==(const ::tokuly::media::v1::Attachment& a, const ::tokuly::media::v1::Attachment& b);
inline bool operator!=(const ::tokuly::media::v1::Attachment& a, const ::tokuly::media::v1::Attachment& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::BatchGetAssetsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::BatchGetAssetsRequest& out);
inline bool operator==(const ::tokuly::media::v1::BatchGetAssetsRequest& a, const ::tokuly::media::v1::BatchGetAssetsRequest& b);
inline bool operator!=(const ::tokuly::media::v1::BatchGetAssetsRequest& a, const ::tokuly::media::v1::BatchGetAssetsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::BatchGetAssetsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::BatchGetAssetsResponse& out);
inline bool operator==(const ::tokuly::media::v1::BatchGetAssetsResponse& a, const ::tokuly::media::v1::BatchGetAssetsResponse& b);
inline bool operator!=(const ::tokuly::media::v1::BatchGetAssetsResponse& a, const ::tokuly::media::v1::BatchGetAssetsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CompleteUploadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CompleteUploadRequest& out);
inline bool operator==(const ::tokuly::media::v1::CompleteUploadRequest& a, const ::tokuly::media::v1::CompleteUploadRequest& b);
inline bool operator!=(const ::tokuly::media::v1::CompleteUploadRequest& a, const ::tokuly::media::v1::CompleteUploadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CompleteUploadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CompleteUploadResponse& out);
inline bool operator==(const ::tokuly::media::v1::CompleteUploadResponse& a, const ::tokuly::media::v1::CompleteUploadResponse& b);
inline bool operator!=(const ::tokuly::media::v1::CompleteUploadResponse& a, const ::tokuly::media::v1::CompleteUploadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CompletedPart& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CompletedPart& out);
inline bool operator==(const ::tokuly::media::v1::CompletedPart& a, const ::tokuly::media::v1::CompletedPart& b);
inline bool operator!=(const ::tokuly::media::v1::CompletedPart& a, const ::tokuly::media::v1::CompletedPart& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CreateUploadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CreateUploadRequest& out);
inline bool operator==(const ::tokuly::media::v1::CreateUploadRequest& a, const ::tokuly::media::v1::CreateUploadRequest& b);
inline bool operator!=(const ::tokuly::media::v1::CreateUploadRequest& a, const ::tokuly::media::v1::CreateUploadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CreateUploadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CreateUploadResponse& out);
inline bool operator==(const ::tokuly::media::v1::CreateUploadResponse& a, const ::tokuly::media::v1::CreateUploadResponse& b);
inline bool operator!=(const ::tokuly::media::v1::CreateUploadResponse& a, const ::tokuly::media::v1::CreateUploadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& out);
inline bool operator==(const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& a, const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& b);
inline bool operator!=(const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& a, const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::DeleteAssetRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::DeleteAssetRequest& out);
inline bool operator==(const ::tokuly::media::v1::DeleteAssetRequest& a, const ::tokuly::media::v1::DeleteAssetRequest& b);
inline bool operator!=(const ::tokuly::media::v1::DeleteAssetRequest& a, const ::tokuly::media::v1::DeleteAssetRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::DeleteAssetResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::DeleteAssetResponse& out);
inline bool operator==(const ::tokuly::media::v1::DeleteAssetResponse& a, const ::tokuly::media::v1::DeleteAssetResponse& b);
inline bool operator!=(const ::tokuly::media::v1::DeleteAssetResponse& a, const ::tokuly::media::v1::DeleteAssetResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetAssetRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetAssetRequest& out);
inline bool operator==(const ::tokuly::media::v1::GetAssetRequest& a, const ::tokuly::media::v1::GetAssetRequest& b);
inline bool operator!=(const ::tokuly::media::v1::GetAssetRequest& a, const ::tokuly::media::v1::GetAssetRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetAssetResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetAssetResponse& out);
inline bool operator==(const ::tokuly::media::v1::GetAssetResponse& a, const ::tokuly::media::v1::GetAssetResponse& b);
inline bool operator!=(const ::tokuly::media::v1::GetAssetResponse& a, const ::tokuly::media::v1::GetAssetResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetLinkPreviewRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetLinkPreviewRequest& out);
inline bool operator==(const ::tokuly::media::v1::GetLinkPreviewRequest& a, const ::tokuly::media::v1::GetLinkPreviewRequest& b);
inline bool operator!=(const ::tokuly::media::v1::GetLinkPreviewRequest& a, const ::tokuly::media::v1::GetLinkPreviewRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetLinkPreviewResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetLinkPreviewResponse& out);
inline bool operator==(const ::tokuly::media::v1::GetLinkPreviewResponse& a, const ::tokuly::media::v1::GetLinkPreviewResponse& b);
inline bool operator!=(const ::tokuly::media::v1::GetLinkPreviewResponse& a, const ::tokuly::media::v1::GetLinkPreviewResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetUploadPartsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetUploadPartsRequest& out);
inline bool operator==(const ::tokuly::media::v1::GetUploadPartsRequest& a, const ::tokuly::media::v1::GetUploadPartsRequest& b);
inline bool operator!=(const ::tokuly::media::v1::GetUploadPartsRequest& a, const ::tokuly::media::v1::GetUploadPartsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetUploadPartsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetUploadPartsResponse& out);
inline bool operator==(const ::tokuly::media::v1::GetUploadPartsResponse& a, const ::tokuly::media::v1::GetUploadPartsResponse& b);
inline bool operator!=(const ::tokuly::media::v1::GetUploadPartsResponse& a, const ::tokuly::media::v1::GetUploadPartsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::LinkPreview& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::LinkPreview& out);
inline bool operator==(const ::tokuly::media::v1::LinkPreview& a, const ::tokuly::media::v1::LinkPreview& b);
inline bool operator!=(const ::tokuly::media::v1::LinkPreview& a, const ::tokuly::media::v1::LinkPreview& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::MediaEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::MediaEvent& out);
inline bool operator==(const ::tokuly::media::v1::MediaEvent& a, const ::tokuly::media::v1::MediaEvent& b);
inline bool operator!=(const ::tokuly::media::v1::MediaEvent& a, const ::tokuly::media::v1::MediaEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::Rendition& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::Rendition& out);
inline bool operator==(const ::tokuly::media::v1::Rendition& a, const ::tokuly::media::v1::Rendition& b);
inline bool operator!=(const ::tokuly::media::v1::Rendition& a, const ::tokuly::media::v1::Rendition& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::UploadPart& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::UploadPart& out);
inline bool operator==(const ::tokuly::media::v1::UploadPart& a, const ::tokuly::media::v1::UploadPart& b);
inline bool operator!=(const ::tokuly::media::v1::UploadPart& a, const ::tokuly::media::v1::UploadPart& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::VideoInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::VideoInfo& out);
inline bool operator==(const ::tokuly::media::v1::VideoInfo& a, const ::tokuly::media::v1::VideoInfo& b);
inline bool operator!=(const ::tokuly::media::v1::VideoInfo& a, const ::tokuly::media::v1::VideoInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::WatchAssetRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::WatchAssetRequest& out);
inline bool operator==(const ::tokuly::media::v1::WatchAssetRequest& a, const ::tokuly::media::v1::WatchAssetRequest& b);
inline bool operator!=(const ::tokuly::media::v1::WatchAssetRequest& a, const ::tokuly::media::v1::WatchAssetRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::WatchAssetResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::WatchAssetResponse& out);
inline bool operator==(const ::tokuly::media::v1::WatchAssetResponse& a, const ::tokuly::media::v1::WatchAssetResponse& b);
inline bool operator!=(const ::tokuly::media::v1::WatchAssetResponse& a, const ::tokuly::media::v1::WatchAssetResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::media::v1::AssetKind value) {
  switch (value) {
    case ::tokuly::media::v1::AssetKind::ASSET_KIND_UNSPECIFIED: return ::tokuly::Json("ASSET_KIND_UNSPECIFIED");
    case ::tokuly::media::v1::AssetKind::ASSET_KIND_IMAGE: return ::tokuly::Json("ASSET_KIND_IMAGE");
    case ::tokuly::media::v1::AssetKind::ASSET_KIND_VIDEO: return ::tokuly::Json("ASSET_KIND_VIDEO");
    case ::tokuly::media::v1::AssetKind::ASSET_KIND_AUDIO: return ::tokuly::Json("ASSET_KIND_AUDIO");
    case ::tokuly::media::v1::AssetKind::ASSET_KIND_FILE: return ::tokuly::Json("ASSET_KIND_FILE");
    case ::tokuly::media::v1::AssetKind::ASSET_KIND_ANIMATION: return ::tokuly::Json("ASSET_KIND_ANIMATION");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AssetKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ASSET_KIND_UNSPECIFIED") { out = ::tokuly::media::v1::AssetKind::ASSET_KIND_UNSPECIFIED; return; }
    if (name == "ASSET_KIND_IMAGE") { out = ::tokuly::media::v1::AssetKind::ASSET_KIND_IMAGE; return; }
    if (name == "ASSET_KIND_VIDEO") { out = ::tokuly::media::v1::AssetKind::ASSET_KIND_VIDEO; return; }
    if (name == "ASSET_KIND_AUDIO") { out = ::tokuly::media::v1::AssetKind::ASSET_KIND_AUDIO; return; }
    if (name == "ASSET_KIND_FILE") { out = ::tokuly::media::v1::AssetKind::ASSET_KIND_FILE; return; }
    if (name == "ASSET_KIND_ANIMATION") { out = ::tokuly::media::v1::AssetKind::ASSET_KIND_ANIMATION; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::media::v1::AssetKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::media::v1::AssetPurpose value) {
  switch (value) {
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_UNSPECIFIED: return ::tokuly::Json("ASSET_PURPOSE_UNSPECIFIED");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_AVATAR: return ::tokuly::Json("ASSET_PURPOSE_AVATAR");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_AVATAR_VIDEO: return ::tokuly::Json("ASSET_PURPOSE_AVATAR_VIDEO");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_BANNER: return ::tokuly::Json("ASSET_PURPOSE_BANNER");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE: return ::tokuly::Json("ASSET_PURPOSE_CHAT_IMAGE");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO: return ::tokuly::Json("ASSET_PURPOSE_CHAT_VIDEO");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHAT_AUDIO: return ::tokuly::Json("ASSET_PURPOSE_CHAT_AUDIO");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHAT_FILE: return ::tokuly::Json("ASSET_PURPOSE_CHAT_FILE");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE: return ::tokuly::Json("ASSET_PURPOSE_NOTE_IMAGE");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO: return ::tokuly::Json("ASSET_PURPOSE_NOTE_VIDEO");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_STORY: return ::tokuly::Json("ASSET_PURPOSE_STORY");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_STAMP: return ::tokuly::Json("ASSET_PURPOSE_STAMP");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_VIDEO: return ::tokuly::Json("ASSET_PURPOSE_VIDEO");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_SHORT: return ::tokuly::Json("ASSET_PURPOSE_SHORT");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_THUMBNAIL: return ::tokuly::Json("ASSET_PURPOSE_THUMBNAIL");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_SUBTITLE: return ::tokuly::Json("ASSET_PURPOSE_SUBTITLE");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_PLACE_PHOTO: return ::tokuly::Json("ASSET_PURPOSE_PLACE_PHOTO");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_DAY_MEMO: return ::tokuly::Json("ASSET_PURPOSE_DAY_MEMO");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHANNEL_ICON: return ::tokuly::Json("ASSET_PURPOSE_CHANNEL_ICON");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHANNEL_BANNER: return ::tokuly::Json("ASSET_PURPOSE_CHANNEL_BANNER");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE: return ::tokuly::Json("ASSET_PURPOSE_LIVE_ARCHIVE");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_COMMENT_IMAGE: return ::tokuly::Json("ASSET_PURPOSE_COMMENT_IMAGE");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CUSTOM_EMOJI: return ::tokuly::Json("ASSET_PURPOSE_CUSTOM_EMOJI");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_COMMUNITY_ICON: return ::tokuly::Json("ASSET_PURPOSE_COMMUNITY_ICON");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_COMMUNITY_BANNER: return ::tokuly::Json("ASSET_PURPOSE_COMMUNITY_BANNER");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_MOMENT: return ::tokuly::Json("ASSET_PURPOSE_MOMENT");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_REALMOJI: return ::tokuly::Json("ASSET_PURPOSE_REALMOJI");
    case ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_LOCATION_IMPORT: return ::tokuly::Json("ASSET_PURPOSE_LOCATION_IMPORT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AssetPurpose& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ASSET_PURPOSE_UNSPECIFIED") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_UNSPECIFIED; return; }
    if (name == "ASSET_PURPOSE_AVATAR") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_AVATAR; return; }
    if (name == "ASSET_PURPOSE_AVATAR_VIDEO") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_AVATAR_VIDEO; return; }
    if (name == "ASSET_PURPOSE_BANNER") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_BANNER; return; }
    if (name == "ASSET_PURPOSE_CHAT_IMAGE") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE; return; }
    if (name == "ASSET_PURPOSE_CHAT_VIDEO") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO; return; }
    if (name == "ASSET_PURPOSE_CHAT_AUDIO") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHAT_AUDIO; return; }
    if (name == "ASSET_PURPOSE_CHAT_FILE") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHAT_FILE; return; }
    if (name == "ASSET_PURPOSE_NOTE_IMAGE") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE; return; }
    if (name == "ASSET_PURPOSE_NOTE_VIDEO") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO; return; }
    if (name == "ASSET_PURPOSE_STORY") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_STORY; return; }
    if (name == "ASSET_PURPOSE_STAMP") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_STAMP; return; }
    if (name == "ASSET_PURPOSE_VIDEO") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_VIDEO; return; }
    if (name == "ASSET_PURPOSE_SHORT") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_SHORT; return; }
    if (name == "ASSET_PURPOSE_THUMBNAIL") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_THUMBNAIL; return; }
    if (name == "ASSET_PURPOSE_SUBTITLE") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_SUBTITLE; return; }
    if (name == "ASSET_PURPOSE_PLACE_PHOTO") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_PLACE_PHOTO; return; }
    if (name == "ASSET_PURPOSE_DAY_MEMO") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_DAY_MEMO; return; }
    if (name == "ASSET_PURPOSE_CHANNEL_ICON") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHANNEL_ICON; return; }
    if (name == "ASSET_PURPOSE_CHANNEL_BANNER") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CHANNEL_BANNER; return; }
    if (name == "ASSET_PURPOSE_LIVE_ARCHIVE") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_LIVE_ARCHIVE; return; }
    if (name == "ASSET_PURPOSE_COMMENT_IMAGE") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_COMMENT_IMAGE; return; }
    if (name == "ASSET_PURPOSE_CUSTOM_EMOJI") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_CUSTOM_EMOJI; return; }
    if (name == "ASSET_PURPOSE_COMMUNITY_ICON") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_COMMUNITY_ICON; return; }
    if (name == "ASSET_PURPOSE_COMMUNITY_BANNER") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_COMMUNITY_BANNER; return; }
    if (name == "ASSET_PURPOSE_MOMENT") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_MOMENT; return; }
    if (name == "ASSET_PURPOSE_REALMOJI") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_REALMOJI; return; }
    if (name == "ASSET_PURPOSE_LOCATION_IMPORT") { out = ::tokuly::media::v1::AssetPurpose::ASSET_PURPOSE_LOCATION_IMPORT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::media::v1::AssetPurpose>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::media::v1::AssetStatus value) {
  switch (value) {
    case ::tokuly::media::v1::AssetStatus::ASSET_STATUS_UNSPECIFIED: return ::tokuly::Json("ASSET_STATUS_UNSPECIFIED");
    case ::tokuly::media::v1::AssetStatus::ASSET_STATUS_UPLOADING: return ::tokuly::Json("ASSET_STATUS_UPLOADING");
    case ::tokuly::media::v1::AssetStatus::ASSET_STATUS_PROCESSING: return ::tokuly::Json("ASSET_STATUS_PROCESSING");
    case ::tokuly::media::v1::AssetStatus::ASSET_STATUS_READY: return ::tokuly::Json("ASSET_STATUS_READY");
    case ::tokuly::media::v1::AssetStatus::ASSET_STATUS_FAILED: return ::tokuly::Json("ASSET_STATUS_FAILED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AssetStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ASSET_STATUS_UNSPECIFIED") { out = ::tokuly::media::v1::AssetStatus::ASSET_STATUS_UNSPECIFIED; return; }
    if (name == "ASSET_STATUS_UPLOADING") { out = ::tokuly::media::v1::AssetStatus::ASSET_STATUS_UPLOADING; return; }
    if (name == "ASSET_STATUS_PROCESSING") { out = ::tokuly::media::v1::AssetStatus::ASSET_STATUS_PROCESSING; return; }
    if (name == "ASSET_STATUS_READY") { out = ::tokuly::media::v1::AssetStatus::ASSET_STATUS_READY; return; }
    if (name == "ASSET_STATUS_FAILED") { out = ::tokuly::media::v1::AssetStatus::ASSET_STATUS_FAILED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::media::v1::AssetStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::AbortUploadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.upload_id.empty()) obj["uploadId"] = toJsonValue(value.upload_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AbortUploadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("uploadId")) fromJsonValue(json["uploadId"], out.upload_id);
}
inline bool operator==(const ::tokuly::media::v1::AbortUploadRequest& a, const ::tokuly::media::v1::AbortUploadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::AbortUploadRequest& a, const ::tokuly::media::v1::AbortUploadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::AbortUploadResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::AbortUploadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::media::v1::AbortUploadResponse& a, const ::tokuly::media::v1::AbortUploadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::AbortUploadResponse& a, const ::tokuly::media::v1::AbortUploadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::Asset& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.owner_id.empty()) obj["ownerId"] = toJsonValue(value.owner_id);
  if (static_cast<int32_t>(value.purpose) != 0) obj["purpose"] = toJsonValue(value.purpose);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (!value.content_type.empty()) obj["contentType"] = toJsonValue(value.content_type);
  if (value.size_bytes != 0) obj["sizeBytes"] = toJsonValue(value.size_bytes);
  if (!value.file_name.empty()) obj["fileName"] = toJsonValue(value.file_name);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.progress != 0) obj["progress"] = toJsonValue(value.progress);
  if (!value.error.empty()) obj["error"] = toJsonValue(value.error);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.video) obj["video"] = toJsonValue(*value.video);
  if (!value.waveform.data.empty()) obj["waveform"] = toJsonValue(value.waveform);
  if (value.max_duration_seconds != 0) obj["maxDurationSeconds"] = toJsonValue(value.max_duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::Asset& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("ownerId")) fromJsonValue(json["ownerId"], out.owner_id);
  if (json.contains("purpose")) fromJsonValue(json["purpose"], out.purpose);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("contentType")) fromJsonValue(json["contentType"], out.content_type);
  if (json.contains("sizeBytes")) fromJsonValue(json["sizeBytes"], out.size_bytes);
  if (json.contains("fileName")) fromJsonValue(json["fileName"], out.file_name);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("progress")) fromJsonValue(json["progress"], out.progress);
  if (json.contains("error")) fromJsonValue(json["error"], out.error);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
  if (json.contains("waveform")) fromJsonValue(json["waveform"], out.waveform);
  if (json.contains("maxDurationSeconds")) fromJsonValue(json["maxDurationSeconds"], out.max_duration_seconds);
}
inline bool operator==(const ::tokuly::media::v1::Asset& a, const ::tokuly::media::v1::Asset& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::Asset& a, const ::tokuly::media::v1::Asset& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::Attachment& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.content_type.empty()) obj["contentType"] = toJsonValue(value.content_type);
  if (value.size_bytes != 0) obj["sizeBytes"] = toJsonValue(value.size_bytes);
  if (!value.file_name.empty()) obj["fileName"] = toJsonValue(value.file_name);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.video) obj["video"] = toJsonValue(*value.video);
  if (!value.waveform.data.empty()) obj["waveform"] = toJsonValue(value.waveform);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::Attachment& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("contentType")) fromJsonValue(json["contentType"], out.content_type);
  if (json.contains("sizeBytes")) fromJsonValue(json["sizeBytes"], out.size_bytes);
  if (json.contains("fileName")) fromJsonValue(json["fileName"], out.file_name);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
  if (json.contains("waveform")) fromJsonValue(json["waveform"], out.waveform);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
}
inline bool operator==(const ::tokuly::media::v1::Attachment& a, const ::tokuly::media::v1::Attachment& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::Attachment& a, const ::tokuly::media::v1::Attachment& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::BatchGetAssetsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_ids.empty()) obj["assetIds"] = toJsonValue(value.asset_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::BatchGetAssetsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetIds")) fromJsonValue(json["assetIds"], out.asset_ids);
}
inline bool operator==(const ::tokuly::media::v1::BatchGetAssetsRequest& a, const ::tokuly::media::v1::BatchGetAssetsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::BatchGetAssetsRequest& a, const ::tokuly::media::v1::BatchGetAssetsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::BatchGetAssetsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.assets.empty()) obj["assets"] = toJsonValue(value.assets);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::BatchGetAssetsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assets")) fromJsonValue(json["assets"], out.assets);
}
inline bool operator==(const ::tokuly::media::v1::BatchGetAssetsResponse& a, const ::tokuly::media::v1::BatchGetAssetsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::BatchGetAssetsResponse& a, const ::tokuly::media::v1::BatchGetAssetsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CompleteUploadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.upload_id.empty()) obj["uploadId"] = toJsonValue(value.upload_id);
  if (!value.parts.empty()) obj["parts"] = toJsonValue(value.parts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CompleteUploadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("uploadId")) fromJsonValue(json["uploadId"], out.upload_id);
  if (json.contains("parts")) fromJsonValue(json["parts"], out.parts);
}
inline bool operator==(const ::tokuly::media::v1::CompleteUploadRequest& a, const ::tokuly::media::v1::CompleteUploadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::CompleteUploadRequest& a, const ::tokuly::media::v1::CompleteUploadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CompleteUploadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.asset) obj["asset"] = toJsonValue(*value.asset);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CompleteUploadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("asset")) fromJsonValue(json["asset"], out.asset);
}
inline bool operator==(const ::tokuly::media::v1::CompleteUploadResponse& a, const ::tokuly::media::v1::CompleteUploadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::CompleteUploadResponse& a, const ::tokuly::media::v1::CompleteUploadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CompletedPart& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.part_number != 0) obj["partNumber"] = toJsonValue(value.part_number);
  if (!value.etag.empty()) obj["etag"] = toJsonValue(value.etag);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CompletedPart& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partNumber")) fromJsonValue(json["partNumber"], out.part_number);
  if (json.contains("etag")) fromJsonValue(json["etag"], out.etag);
}
inline bool operator==(const ::tokuly::media::v1::CompletedPart& a, const ::tokuly::media::v1::CompletedPart& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::CompletedPart& a, const ::tokuly::media::v1::CompletedPart& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CreateUploadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.purpose) != 0) obj["purpose"] = toJsonValue(value.purpose);
  if (!value.file_name.empty()) obj["fileName"] = toJsonValue(value.file_name);
  if (!value.content_type.empty()) obj["contentType"] = toJsonValue(value.content_type);
  if (value.size_bytes != 0) obj["sizeBytes"] = toJsonValue(value.size_bytes);
  if (!value.sha256.empty()) obj["sha256"] = toJsonValue(value.sha256);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CreateUploadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("purpose")) fromJsonValue(json["purpose"], out.purpose);
  if (json.contains("fileName")) fromJsonValue(json["fileName"], out.file_name);
  if (json.contains("contentType")) fromJsonValue(json["contentType"], out.content_type);
  if (json.contains("sizeBytes")) fromJsonValue(json["sizeBytes"], out.size_bytes);
  if (json.contains("sha256")) fromJsonValue(json["sha256"], out.sha256);
}
inline bool operator==(const ::tokuly::media::v1::CreateUploadRequest& a, const ::tokuly::media::v1::CreateUploadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::CreateUploadRequest& a, const ::tokuly::media::v1::CreateUploadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CreateUploadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.upload_id.empty()) obj["uploadId"] = toJsonValue(value.upload_id);
  if (!value.put_url.empty()) obj["putUrl"] = toJsonValue(value.put_url);
  if (!value.put_headers.empty()) obj["putHeaders"] = toJsonValue(value.put_headers);
  if (value.part_size_bytes != 0) obj["partSizeBytes"] = toJsonValue(value.part_size_bytes);
  if (value.part_count != 0) obj["partCount"] = toJsonValue(value.part_count);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.max_duration_seconds != 0) obj["maxDurationSeconds"] = toJsonValue(value.max_duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CreateUploadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("uploadId")) fromJsonValue(json["uploadId"], out.upload_id);
  if (json.contains("putUrl")) fromJsonValue(json["putUrl"], out.put_url);
  if (json.contains("putHeaders")) fromJsonValue(json["putHeaders"], out.put_headers);
  if (json.contains("partSizeBytes")) fromJsonValue(json["partSizeBytes"], out.part_size_bytes);
  if (json.contains("partCount")) fromJsonValue(json["partCount"], out.part_count);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("maxDurationSeconds")) fromJsonValue(json["maxDurationSeconds"], out.max_duration_seconds);
}
inline bool operator==(const ::tokuly::media::v1::CreateUploadResponse& a, const ::tokuly::media::v1::CreateUploadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::CreateUploadResponse& a, const ::tokuly::media::v1::CreateUploadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& a, const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& a, const ::tokuly::media::v1::CreateUploadResponse::PutHeadersEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::DeleteAssetRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::DeleteAssetRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
}
inline bool operator==(const ::tokuly::media::v1::DeleteAssetRequest& a, const ::tokuly::media::v1::DeleteAssetRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::DeleteAssetRequest& a, const ::tokuly::media::v1::DeleteAssetRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::DeleteAssetResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::DeleteAssetResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::media::v1::DeleteAssetResponse& a, const ::tokuly::media::v1::DeleteAssetResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::DeleteAssetResponse& a, const ::tokuly::media::v1::DeleteAssetResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetAssetRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetAssetRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
}
inline bool operator==(const ::tokuly::media::v1::GetAssetRequest& a, const ::tokuly::media::v1::GetAssetRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::GetAssetRequest& a, const ::tokuly::media::v1::GetAssetRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetAssetResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.asset) obj["asset"] = toJsonValue(*value.asset);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetAssetResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("asset")) fromJsonValue(json["asset"], out.asset);
}
inline bool operator==(const ::tokuly::media::v1::GetAssetResponse& a, const ::tokuly::media::v1::GetAssetResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::GetAssetResponse& a, const ::tokuly::media::v1::GetAssetResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetLinkPreviewRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetLinkPreviewRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
}
inline bool operator==(const ::tokuly::media::v1::GetLinkPreviewRequest& a, const ::tokuly::media::v1::GetLinkPreviewRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::GetLinkPreviewRequest& a, const ::tokuly::media::v1::GetLinkPreviewRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetLinkPreviewResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.preview) obj["preview"] = toJsonValue(*value.preview);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetLinkPreviewResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preview")) fromJsonValue(json["preview"], out.preview);
}
inline bool operator==(const ::tokuly::media::v1::GetLinkPreviewResponse& a, const ::tokuly::media::v1::GetLinkPreviewResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::GetLinkPreviewResponse& a, const ::tokuly::media::v1::GetLinkPreviewResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetUploadPartsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.upload_id.empty()) obj["uploadId"] = toJsonValue(value.upload_id);
  if (!value.part_numbers.empty()) obj["partNumbers"] = toJsonValue(value.part_numbers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetUploadPartsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("uploadId")) fromJsonValue(json["uploadId"], out.upload_id);
  if (json.contains("partNumbers")) fromJsonValue(json["partNumbers"], out.part_numbers);
}
inline bool operator==(const ::tokuly::media::v1::GetUploadPartsRequest& a, const ::tokuly::media::v1::GetUploadPartsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::GetUploadPartsRequest& a, const ::tokuly::media::v1::GetUploadPartsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::GetUploadPartsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.parts.empty()) obj["parts"] = toJsonValue(value.parts);
  if (!value.completed_part_numbers.empty()) obj["completedPartNumbers"] = toJsonValue(value.completed_part_numbers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::GetUploadPartsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("parts")) fromJsonValue(json["parts"], out.parts);
  if (json.contains("completedPartNumbers")) fromJsonValue(json["completedPartNumbers"], out.completed_part_numbers);
}
inline bool operator==(const ::tokuly::media::v1::GetUploadPartsResponse& a, const ::tokuly::media::v1::GetUploadPartsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::GetUploadPartsResponse& a, const ::tokuly::media::v1::GetUploadPartsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::LinkPreview& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.site_name.empty()) obj["siteName"] = toJsonValue(value.site_name);
  if (!value.image_url.empty()) obj["imageUrl"] = toJsonValue(value.image_url);
  if (!value.favicon_url.empty()) obj["faviconUrl"] = toJsonValue(value.favicon_url);
  if (!value.embed_provider.empty()) obj["embedProvider"] = toJsonValue(value.embed_provider);
  if (!value.embed_id.empty()) obj["embedId"] = toJsonValue(value.embed_id);
  if (value.image_width != 0) obj["imageWidth"] = toJsonValue(value.image_width);
  if (value.image_height != 0) obj["imageHeight"] = toJsonValue(value.image_height);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::LinkPreview& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("siteName")) fromJsonValue(json["siteName"], out.site_name);
  if (json.contains("imageUrl")) fromJsonValue(json["imageUrl"], out.image_url);
  if (json.contains("faviconUrl")) fromJsonValue(json["faviconUrl"], out.favicon_url);
  if (json.contains("embedProvider")) fromJsonValue(json["embedProvider"], out.embed_provider);
  if (json.contains("embedId")) fromJsonValue(json["embedId"], out.embed_id);
  if (json.contains("imageWidth")) fromJsonValue(json["imageWidth"], out.image_width);
  if (json.contains("imageHeight")) fromJsonValue(json["imageHeight"], out.image_height);
}
inline bool operator==(const ::tokuly::media::v1::LinkPreview& a, const ::tokuly::media::v1::LinkPreview& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::LinkPreview& a, const ::tokuly::media::v1::LinkPreview& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::MediaEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::media::v1::MediaEvent::Oneof_event_asset_updated>(&value.event)) {
    if (alt->value) obj["assetUpdated"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::MediaEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetUpdated")) {
    auto tmp = std::make_unique<::tokuly::media::v1::Asset>();
    fromJsonValue(json["assetUpdated"], *tmp);
    out.event = ::tokuly::media::v1::MediaEvent::Oneof_event_asset_updated{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::media::v1::MediaEvent& a, const ::tokuly::media::v1::MediaEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::MediaEvent& a, const ::tokuly::media::v1::MediaEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::Rendition& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.width != 0) obj["width"] = toJsonValue(value.width);
  if (value.height != 0) obj["height"] = toJsonValue(value.height);
  if (value.bitrate_kbps != 0) obj["bitrateKbps"] = toJsonValue(value.bitrate_kbps);
  if (!value.codec.empty()) obj["codec"] = toJsonValue(value.codec);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::Rendition& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("width")) fromJsonValue(json["width"], out.width);
  if (json.contains("height")) fromJsonValue(json["height"], out.height);
  if (json.contains("bitrateKbps")) fromJsonValue(json["bitrateKbps"], out.bitrate_kbps);
  if (json.contains("codec")) fromJsonValue(json["codec"], out.codec);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
}
inline bool operator==(const ::tokuly::media::v1::Rendition& a, const ::tokuly::media::v1::Rendition& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::Rendition& a, const ::tokuly::media::v1::Rendition& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::UploadPart& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.part_number != 0) obj["partNumber"] = toJsonValue(value.part_number);
  if (!value.put_url.empty()) obj["putUrl"] = toJsonValue(value.put_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::UploadPart& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partNumber")) fromJsonValue(json["partNumber"], out.part_number);
  if (json.contains("putUrl")) fromJsonValue(json["putUrl"], out.put_url);
}
inline bool operator==(const ::tokuly::media::v1::UploadPart& a, const ::tokuly::media::v1::UploadPart& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::UploadPart& a, const ::tokuly::media::v1::UploadPart& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::VideoInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (value.width != 0) obj["width"] = toJsonValue(value.width);
  if (value.height != 0) obj["height"] = toJsonValue(value.height);
  if (value.frame_rate != 0) obj["frameRate"] = toJsonValue(value.frame_rate);
  if (!value.hls_url.empty()) obj["hlsUrl"] = toJsonValue(value.hls_url);
  if (!value.mp4_url.empty()) obj["mp4Url"] = toJsonValue(value.mp4_url);
  if (value.poster) obj["poster"] = toJsonValue(*value.poster);
  if (!value.storyboard_url.empty()) obj["storyboardUrl"] = toJsonValue(value.storyboard_url);
  if (!value.renditions.empty()) obj["renditions"] = toJsonValue(value.renditions);
  if (value.has_audio != 0) obj["hasAudio"] = toJsonValue(value.has_audio);
  if (!value.preview_url.empty()) obj["previewUrl"] = toJsonValue(value.preview_url);
  if (value.loudness_lufs != 0) obj["loudnessLufs"] = toJsonValue(value.loudness_lufs);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::VideoInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("width")) fromJsonValue(json["width"], out.width);
  if (json.contains("height")) fromJsonValue(json["height"], out.height);
  if (json.contains("frameRate")) fromJsonValue(json["frameRate"], out.frame_rate);
  if (json.contains("hlsUrl")) fromJsonValue(json["hlsUrl"], out.hls_url);
  if (json.contains("mp4Url")) fromJsonValue(json["mp4Url"], out.mp4_url);
  if (json.contains("poster")) fromJsonValue(json["poster"], out.poster);
  if (json.contains("storyboardUrl")) fromJsonValue(json["storyboardUrl"], out.storyboard_url);
  if (json.contains("renditions")) fromJsonValue(json["renditions"], out.renditions);
  if (json.contains("hasAudio")) fromJsonValue(json["hasAudio"], out.has_audio);
  if (json.contains("previewUrl")) fromJsonValue(json["previewUrl"], out.preview_url);
  if (json.contains("loudnessLufs")) fromJsonValue(json["loudnessLufs"], out.loudness_lufs);
}
inline bool operator==(const ::tokuly::media::v1::VideoInfo& a, const ::tokuly::media::v1::VideoInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::VideoInfo& a, const ::tokuly::media::v1::VideoInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::WatchAssetRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::WatchAssetRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
}
inline bool operator==(const ::tokuly::media::v1::WatchAssetRequest& a, const ::tokuly::media::v1::WatchAssetRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::WatchAssetRequest& a, const ::tokuly::media::v1::WatchAssetRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::media::v1::WatchAssetResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.asset) obj["asset"] = toJsonValue(*value.asset);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::media::v1::WatchAssetResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("asset")) fromJsonValue(json["asset"], out.asset);
}
inline bool operator==(const ::tokuly::media::v1::WatchAssetResponse& a, const ::tokuly::media::v1::WatchAssetResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::media::v1::WatchAssetResponse& a, const ::tokuly::media::v1::WatchAssetResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace media
}  // namespace tokuly

