// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/common/v1/common.proto), generator cpp-generate/1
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

namespace tokuly {
namespace common {
namespace v1 {
struct AudienceRef;
struct Author;
struct BoundingBox;
struct ChannelSummary;
struct Image;
struct ImageVariant;
struct LatLng;
struct LocalizedText;
struct PageInfo;
struct PageRequest;
struct StampRef;
struct SubjectRef;
struct Timestamps;
struct UserSummary;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class Platform : int32_t {
  PLATFORM_UNSPECIFIED = 0,
  PLATFORM_WEB = 1,
  PLATFORM_IOS = 2,
  PLATFORM_ANDROID = 3,
  PLATFORM_DESKTOP = 4,
};

enum class StampFormat : int32_t {
  STAMP_FORMAT_UNSPECIFIED = 0,
  STAMP_FORMAT_STATIC = 1,
  STAMP_FORMAT_ANIMATED = 2,
  STAMP_FORMAT_LOTTIE = 3,
};

enum class SubjectType : int32_t {
  SUBJECT_TYPE_UNSPECIFIED = 0,
  SUBJECT_TYPE_USER = 1,
  SUBJECT_TYPE_CHANNEL = 2,
  SUBJECT_TYPE_NOTE = 3,
  SUBJECT_TYPE_STORY = 4,
  SUBJECT_TYPE_VIDEO = 5,
  SUBJECT_TYPE_SHORT = 6,
  SUBJECT_TYPE_LIVE_STREAM = 7,
  SUBJECT_TYPE_CLIP = 8,
  SUBJECT_TYPE_PLAYLIST = 9,
  SUBJECT_TYPE_COMMENT = 10,
  SUBJECT_TYPE_CHAT_MESSAGE = 11,
  SUBJECT_TYPE_LIVE_CHAT_MESSAGE = 12,
  SUBJECT_TYPE_STAMP_PACK = 13,
  SUBJECT_TYPE_STAMP = 14,
  SUBJECT_TYPE_PLACE = 15,
  SUBJECT_TYPE_NEWS_ARTICLE = 16,
  SUBJECT_TYPE_CUSTOM_EMOJI = 17,
  SUBJECT_TYPE_QUESTION = 18,
  SUBJECT_TYPE_PLAN = 19,
  SUBJECT_TYPE_SPACE = 20,
  SUBJECT_TYPE_COMMUNITY = 21,
  SUBJECT_TYPE_COMMUNITY_THREAD = 22,
  SUBJECT_TYPE_COMMUNITY_REPLY = 23,
  SUBJECT_TYPE_COMMUNITY_EVENT = 24,
  SUBJECT_TYPE_STUDY_ROOM = 25,
  SUBJECT_TYPE_APP = 26,
  SUBJECT_TYPE_MOMENT = 27,
  SUBJECT_TYPE_MOMENT_REACTION = 28,
  SUBJECT_TYPE_REMOTE_ACCOUNT = 29,
};

enum class Visibility : int32_t {
  VISIBILITY_UNSPECIFIED = 0,
  VISIBILITY_PUBLIC = 1,
  VISIBILITY_NO_FEED = 2,
  VISIBILITY_UNLISTED = 3,
  VISIBILITY_FRIENDS = 4,
  VISIBILITY_PRIVATE = 5,
  VISIBILITY_FOLLOWERS = 6,
  VISIBILITY_CLOSE_FRIENDS = 7,
  VISIBILITY_CIRCLE = 8,
};

struct AudienceRef {
  ::tokuly::common::v1::Visibility visibility{};
  std::string circle_id{};
};

struct Author {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
};

struct BoundingBox {
  std::unique_ptr<::tokuly::common::v1::LatLng> south_west;
  std::unique_ptr<::tokuly::common::v1::LatLng> north_east;
};

struct ChannelSummary {
  std::string id{};
  std::string handle{};
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> icon;
  bool verified{};
  int64_t subscriber_count{};
};

struct Image {
  std::string asset_id{};
  std::string url{};
  int32_t width{};
  int32_t height{};
  std::string thumbhash{};
  std::string dominant_color{};
  std::vector<std::unique_ptr<::tokuly::common::v1::ImageVariant>> variants;
};

struct ImageVariant {
  int32_t size{};
  std::string url{};
};

struct LatLng {
  double lat{};
  double lng{};
};

struct LocalizedText {
  std::string ja{};
  std::string en{};
};

struct PageInfo {
  std::string next_cursor{};
  bool has_more{};
};

struct PageRequest {
  int32_t limit{};
  std::string cursor{};
};

struct StampRef {
  std::string id{};
  std::string pack_id{};
  std::string name{};
  std::string image_url{};
  std::string animation_url{};
  ::tokuly::common::v1::StampFormat format{};
  int32_t width{};
  int32_t height{};
};

struct SubjectRef {
  ::tokuly::common::v1::SubjectType type{};
  std::string id{};
};

struct Timestamps {
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct UserSummary {
  std::string id{};
  std::string handle{};
  std::string display_name{};
  std::unique_ptr<::tokuly::common::v1::Image> avatar;
  std::string avatar_video_url{};
  bool verified{};
  bool deleted{};
  bool bot{};
};

inline ::tokuly::Json toJsonValue(::tokuly::common::v1::Platform value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Platform& out);
inline ::tokuly::Json toJsonValue(::tokuly::common::v1::StampFormat value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::StampFormat& out);
inline ::tokuly::Json toJsonValue(::tokuly::common::v1::SubjectType value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::SubjectType& out);
inline ::tokuly::Json toJsonValue(::tokuly::common::v1::Visibility value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Visibility& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::AudienceRef& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::AudienceRef& out);
inline bool operator==(const ::tokuly::common::v1::AudienceRef& a, const ::tokuly::common::v1::AudienceRef& b);
inline bool operator!=(const ::tokuly::common::v1::AudienceRef& a, const ::tokuly::common::v1::AudienceRef& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::Author& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Author& out);
inline bool operator==(const ::tokuly::common::v1::Author& a, const ::tokuly::common::v1::Author& b);
inline bool operator!=(const ::tokuly::common::v1::Author& a, const ::tokuly::common::v1::Author& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::BoundingBox& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::BoundingBox& out);
inline bool operator==(const ::tokuly::common::v1::BoundingBox& a, const ::tokuly::common::v1::BoundingBox& b);
inline bool operator!=(const ::tokuly::common::v1::BoundingBox& a, const ::tokuly::common::v1::BoundingBox& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::ChannelSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::ChannelSummary& out);
inline bool operator==(const ::tokuly::common::v1::ChannelSummary& a, const ::tokuly::common::v1::ChannelSummary& b);
inline bool operator!=(const ::tokuly::common::v1::ChannelSummary& a, const ::tokuly::common::v1::ChannelSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::Image& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Image& out);
inline bool operator==(const ::tokuly::common::v1::Image& a, const ::tokuly::common::v1::Image& b);
inline bool operator!=(const ::tokuly::common::v1::Image& a, const ::tokuly::common::v1::Image& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::ImageVariant& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::ImageVariant& out);
inline bool operator==(const ::tokuly::common::v1::ImageVariant& a, const ::tokuly::common::v1::ImageVariant& b);
inline bool operator!=(const ::tokuly::common::v1::ImageVariant& a, const ::tokuly::common::v1::ImageVariant& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::LatLng& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::LatLng& out);
inline bool operator==(const ::tokuly::common::v1::LatLng& a, const ::tokuly::common::v1::LatLng& b);
inline bool operator!=(const ::tokuly::common::v1::LatLng& a, const ::tokuly::common::v1::LatLng& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::LocalizedText& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::LocalizedText& out);
inline bool operator==(const ::tokuly::common::v1::LocalizedText& a, const ::tokuly::common::v1::LocalizedText& b);
inline bool operator!=(const ::tokuly::common::v1::LocalizedText& a, const ::tokuly::common::v1::LocalizedText& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::PageInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::PageInfo& out);
inline bool operator==(const ::tokuly::common::v1::PageInfo& a, const ::tokuly::common::v1::PageInfo& b);
inline bool operator!=(const ::tokuly::common::v1::PageInfo& a, const ::tokuly::common::v1::PageInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::PageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::PageRequest& out);
inline bool operator==(const ::tokuly::common::v1::PageRequest& a, const ::tokuly::common::v1::PageRequest& b);
inline bool operator!=(const ::tokuly::common::v1::PageRequest& a, const ::tokuly::common::v1::PageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::StampRef& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::StampRef& out);
inline bool operator==(const ::tokuly::common::v1::StampRef& a, const ::tokuly::common::v1::StampRef& b);
inline bool operator!=(const ::tokuly::common::v1::StampRef& a, const ::tokuly::common::v1::StampRef& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::SubjectRef& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::SubjectRef& out);
inline bool operator==(const ::tokuly::common::v1::SubjectRef& a, const ::tokuly::common::v1::SubjectRef& b);
inline bool operator!=(const ::tokuly::common::v1::SubjectRef& a, const ::tokuly::common::v1::SubjectRef& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::Timestamps& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Timestamps& out);
inline bool operator==(const ::tokuly::common::v1::Timestamps& a, const ::tokuly::common::v1::Timestamps& b);
inline bool operator!=(const ::tokuly::common::v1::Timestamps& a, const ::tokuly::common::v1::Timestamps& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::UserSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::UserSummary& out);
inline bool operator==(const ::tokuly::common::v1::UserSummary& a, const ::tokuly::common::v1::UserSummary& b);
inline bool operator!=(const ::tokuly::common::v1::UserSummary& a, const ::tokuly::common::v1::UserSummary& b);

inline ::tokuly::Json toJsonValue(::tokuly::common::v1::Platform value) {
  switch (value) {
    case ::tokuly::common::v1::Platform::PLATFORM_UNSPECIFIED: return ::tokuly::Json("PLATFORM_UNSPECIFIED");
    case ::tokuly::common::v1::Platform::PLATFORM_WEB: return ::tokuly::Json("PLATFORM_WEB");
    case ::tokuly::common::v1::Platform::PLATFORM_IOS: return ::tokuly::Json("PLATFORM_IOS");
    case ::tokuly::common::v1::Platform::PLATFORM_ANDROID: return ::tokuly::Json("PLATFORM_ANDROID");
    case ::tokuly::common::v1::Platform::PLATFORM_DESKTOP: return ::tokuly::Json("PLATFORM_DESKTOP");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Platform& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLATFORM_UNSPECIFIED") { out = ::tokuly::common::v1::Platform::PLATFORM_UNSPECIFIED; return; }
    if (name == "PLATFORM_WEB") { out = ::tokuly::common::v1::Platform::PLATFORM_WEB; return; }
    if (name == "PLATFORM_IOS") { out = ::tokuly::common::v1::Platform::PLATFORM_IOS; return; }
    if (name == "PLATFORM_ANDROID") { out = ::tokuly::common::v1::Platform::PLATFORM_ANDROID; return; }
    if (name == "PLATFORM_DESKTOP") { out = ::tokuly::common::v1::Platform::PLATFORM_DESKTOP; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::common::v1::Platform>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::common::v1::StampFormat value) {
  switch (value) {
    case ::tokuly::common::v1::StampFormat::STAMP_FORMAT_UNSPECIFIED: return ::tokuly::Json("STAMP_FORMAT_UNSPECIFIED");
    case ::tokuly::common::v1::StampFormat::STAMP_FORMAT_STATIC: return ::tokuly::Json("STAMP_FORMAT_STATIC");
    case ::tokuly::common::v1::StampFormat::STAMP_FORMAT_ANIMATED: return ::tokuly::Json("STAMP_FORMAT_ANIMATED");
    case ::tokuly::common::v1::StampFormat::STAMP_FORMAT_LOTTIE: return ::tokuly::Json("STAMP_FORMAT_LOTTIE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::StampFormat& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STAMP_FORMAT_UNSPECIFIED") { out = ::tokuly::common::v1::StampFormat::STAMP_FORMAT_UNSPECIFIED; return; }
    if (name == "STAMP_FORMAT_STATIC") { out = ::tokuly::common::v1::StampFormat::STAMP_FORMAT_STATIC; return; }
    if (name == "STAMP_FORMAT_ANIMATED") { out = ::tokuly::common::v1::StampFormat::STAMP_FORMAT_ANIMATED; return; }
    if (name == "STAMP_FORMAT_LOTTIE") { out = ::tokuly::common::v1::StampFormat::STAMP_FORMAT_LOTTIE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::common::v1::StampFormat>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::common::v1::SubjectType value) {
  switch (value) {
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_UNSPECIFIED: return ::tokuly::Json("SUBJECT_TYPE_UNSPECIFIED");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_USER: return ::tokuly::Json("SUBJECT_TYPE_USER");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_CHANNEL: return ::tokuly::Json("SUBJECT_TYPE_CHANNEL");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_NOTE: return ::tokuly::Json("SUBJECT_TYPE_NOTE");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_STORY: return ::tokuly::Json("SUBJECT_TYPE_STORY");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_VIDEO: return ::tokuly::Json("SUBJECT_TYPE_VIDEO");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_SHORT: return ::tokuly::Json("SUBJECT_TYPE_SHORT");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_LIVE_STREAM: return ::tokuly::Json("SUBJECT_TYPE_LIVE_STREAM");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_CLIP: return ::tokuly::Json("SUBJECT_TYPE_CLIP");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_PLAYLIST: return ::tokuly::Json("SUBJECT_TYPE_PLAYLIST");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMENT: return ::tokuly::Json("SUBJECT_TYPE_COMMENT");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_CHAT_MESSAGE: return ::tokuly::Json("SUBJECT_TYPE_CHAT_MESSAGE");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_LIVE_CHAT_MESSAGE: return ::tokuly::Json("SUBJECT_TYPE_LIVE_CHAT_MESSAGE");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_STAMP_PACK: return ::tokuly::Json("SUBJECT_TYPE_STAMP_PACK");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_STAMP: return ::tokuly::Json("SUBJECT_TYPE_STAMP");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_PLACE: return ::tokuly::Json("SUBJECT_TYPE_PLACE");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_NEWS_ARTICLE: return ::tokuly::Json("SUBJECT_TYPE_NEWS_ARTICLE");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_CUSTOM_EMOJI: return ::tokuly::Json("SUBJECT_TYPE_CUSTOM_EMOJI");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_QUESTION: return ::tokuly::Json("SUBJECT_TYPE_QUESTION");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_PLAN: return ::tokuly::Json("SUBJECT_TYPE_PLAN");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_SPACE: return ::tokuly::Json("SUBJECT_TYPE_SPACE");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMUNITY: return ::tokuly::Json("SUBJECT_TYPE_COMMUNITY");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD: return ::tokuly::Json("SUBJECT_TYPE_COMMUNITY_THREAD");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY: return ::tokuly::Json("SUBJECT_TYPE_COMMUNITY_REPLY");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMUNITY_EVENT: return ::tokuly::Json("SUBJECT_TYPE_COMMUNITY_EVENT");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_STUDY_ROOM: return ::tokuly::Json("SUBJECT_TYPE_STUDY_ROOM");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_APP: return ::tokuly::Json("SUBJECT_TYPE_APP");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_MOMENT: return ::tokuly::Json("SUBJECT_TYPE_MOMENT");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_MOMENT_REACTION: return ::tokuly::Json("SUBJECT_TYPE_MOMENT_REACTION");
    case ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_REMOTE_ACCOUNT: return ::tokuly::Json("SUBJECT_TYPE_REMOTE_ACCOUNT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::SubjectType& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SUBJECT_TYPE_UNSPECIFIED") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_UNSPECIFIED; return; }
    if (name == "SUBJECT_TYPE_USER") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_USER; return; }
    if (name == "SUBJECT_TYPE_CHANNEL") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_CHANNEL; return; }
    if (name == "SUBJECT_TYPE_NOTE") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_NOTE; return; }
    if (name == "SUBJECT_TYPE_STORY") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_STORY; return; }
    if (name == "SUBJECT_TYPE_VIDEO") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_VIDEO; return; }
    if (name == "SUBJECT_TYPE_SHORT") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_SHORT; return; }
    if (name == "SUBJECT_TYPE_LIVE_STREAM") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_LIVE_STREAM; return; }
    if (name == "SUBJECT_TYPE_CLIP") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_CLIP; return; }
    if (name == "SUBJECT_TYPE_PLAYLIST") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_PLAYLIST; return; }
    if (name == "SUBJECT_TYPE_COMMENT") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMENT; return; }
    if (name == "SUBJECT_TYPE_CHAT_MESSAGE") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_CHAT_MESSAGE; return; }
    if (name == "SUBJECT_TYPE_LIVE_CHAT_MESSAGE") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_LIVE_CHAT_MESSAGE; return; }
    if (name == "SUBJECT_TYPE_STAMP_PACK") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_STAMP_PACK; return; }
    if (name == "SUBJECT_TYPE_STAMP") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_STAMP; return; }
    if (name == "SUBJECT_TYPE_PLACE") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_PLACE; return; }
    if (name == "SUBJECT_TYPE_NEWS_ARTICLE") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_NEWS_ARTICLE; return; }
    if (name == "SUBJECT_TYPE_CUSTOM_EMOJI") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_CUSTOM_EMOJI; return; }
    if (name == "SUBJECT_TYPE_QUESTION") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_QUESTION; return; }
    if (name == "SUBJECT_TYPE_PLAN") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_PLAN; return; }
    if (name == "SUBJECT_TYPE_SPACE") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_SPACE; return; }
    if (name == "SUBJECT_TYPE_COMMUNITY") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMUNITY; return; }
    if (name == "SUBJECT_TYPE_COMMUNITY_THREAD") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD; return; }
    if (name == "SUBJECT_TYPE_COMMUNITY_REPLY") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY; return; }
    if (name == "SUBJECT_TYPE_COMMUNITY_EVENT") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_COMMUNITY_EVENT; return; }
    if (name == "SUBJECT_TYPE_STUDY_ROOM") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_STUDY_ROOM; return; }
    if (name == "SUBJECT_TYPE_APP") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_APP; return; }
    if (name == "SUBJECT_TYPE_MOMENT") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_MOMENT; return; }
    if (name == "SUBJECT_TYPE_MOMENT_REACTION") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_MOMENT_REACTION; return; }
    if (name == "SUBJECT_TYPE_REMOTE_ACCOUNT") { out = ::tokuly::common::v1::SubjectType::SUBJECT_TYPE_REMOTE_ACCOUNT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::common::v1::SubjectType>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::common::v1::Visibility value) {
  switch (value) {
    case ::tokuly::common::v1::Visibility::VISIBILITY_UNSPECIFIED: return ::tokuly::Json("VISIBILITY_UNSPECIFIED");
    case ::tokuly::common::v1::Visibility::VISIBILITY_PUBLIC: return ::tokuly::Json("VISIBILITY_PUBLIC");
    case ::tokuly::common::v1::Visibility::VISIBILITY_NO_FEED: return ::tokuly::Json("VISIBILITY_NO_FEED");
    case ::tokuly::common::v1::Visibility::VISIBILITY_UNLISTED: return ::tokuly::Json("VISIBILITY_UNLISTED");
    case ::tokuly::common::v1::Visibility::VISIBILITY_FRIENDS: return ::tokuly::Json("VISIBILITY_FRIENDS");
    case ::tokuly::common::v1::Visibility::VISIBILITY_PRIVATE: return ::tokuly::Json("VISIBILITY_PRIVATE");
    case ::tokuly::common::v1::Visibility::VISIBILITY_FOLLOWERS: return ::tokuly::Json("VISIBILITY_FOLLOWERS");
    case ::tokuly::common::v1::Visibility::VISIBILITY_CLOSE_FRIENDS: return ::tokuly::Json("VISIBILITY_CLOSE_FRIENDS");
    case ::tokuly::common::v1::Visibility::VISIBILITY_CIRCLE: return ::tokuly::Json("VISIBILITY_CIRCLE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Visibility& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "VISIBILITY_UNSPECIFIED") { out = ::tokuly::common::v1::Visibility::VISIBILITY_UNSPECIFIED; return; }
    if (name == "VISIBILITY_PUBLIC") { out = ::tokuly::common::v1::Visibility::VISIBILITY_PUBLIC; return; }
    if (name == "VISIBILITY_NO_FEED") { out = ::tokuly::common::v1::Visibility::VISIBILITY_NO_FEED; return; }
    if (name == "VISIBILITY_UNLISTED") { out = ::tokuly::common::v1::Visibility::VISIBILITY_UNLISTED; return; }
    if (name == "VISIBILITY_FRIENDS") { out = ::tokuly::common::v1::Visibility::VISIBILITY_FRIENDS; return; }
    if (name == "VISIBILITY_PRIVATE") { out = ::tokuly::common::v1::Visibility::VISIBILITY_PRIVATE; return; }
    if (name == "VISIBILITY_FOLLOWERS") { out = ::tokuly::common::v1::Visibility::VISIBILITY_FOLLOWERS; return; }
    if (name == "VISIBILITY_CLOSE_FRIENDS") { out = ::tokuly::common::v1::Visibility::VISIBILITY_CLOSE_FRIENDS; return; }
    if (name == "VISIBILITY_CIRCLE") { out = ::tokuly::common::v1::Visibility::VISIBILITY_CIRCLE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::common::v1::Visibility>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::AudienceRef& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::AudienceRef& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::common::v1::AudienceRef& a, const ::tokuly::common::v1::AudienceRef& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::AudienceRef& a, const ::tokuly::common::v1::AudienceRef& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::Author& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Author& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::common::v1::Author& a, const ::tokuly::common::v1::Author& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::Author& a, const ::tokuly::common::v1::Author& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::BoundingBox& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.south_west) obj["southWest"] = toJsonValue(*value.south_west);
  if (value.north_east) obj["northEast"] = toJsonValue(*value.north_east);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::BoundingBox& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("southWest")) fromJsonValue(json["southWest"], out.south_west);
  if (json.contains("northEast")) fromJsonValue(json["northEast"], out.north_east);
}
inline bool operator==(const ::tokuly::common::v1::BoundingBox& a, const ::tokuly::common::v1::BoundingBox& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::BoundingBox& a, const ::tokuly::common::v1::BoundingBox& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::ChannelSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.icon) obj["icon"] = toJsonValue(*value.icon);
  if (value.verified != 0) obj["verified"] = toJsonValue(value.verified);
  if (value.subscriber_count != 0) obj["subscriberCount"] = toJsonValue(value.subscriber_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::ChannelSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("icon")) fromJsonValue(json["icon"], out.icon);
  if (json.contains("verified")) fromJsonValue(json["verified"], out.verified);
  if (json.contains("subscriberCount")) fromJsonValue(json["subscriberCount"], out.subscriber_count);
}
inline bool operator==(const ::tokuly::common::v1::ChannelSummary& a, const ::tokuly::common::v1::ChannelSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::ChannelSummary& a, const ::tokuly::common::v1::ChannelSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::Image& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.width != 0) obj["width"] = toJsonValue(value.width);
  if (value.height != 0) obj["height"] = toJsonValue(value.height);
  if (!value.thumbhash.empty()) obj["thumbhash"] = toJsonValue(value.thumbhash);
  if (!value.dominant_color.empty()) obj["dominantColor"] = toJsonValue(value.dominant_color);
  if (!value.variants.empty()) obj["variants"] = toJsonValue(value.variants);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Image& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("width")) fromJsonValue(json["width"], out.width);
  if (json.contains("height")) fromJsonValue(json["height"], out.height);
  if (json.contains("thumbhash")) fromJsonValue(json["thumbhash"], out.thumbhash);
  if (json.contains("dominantColor")) fromJsonValue(json["dominantColor"], out.dominant_color);
  if (json.contains("variants")) fromJsonValue(json["variants"], out.variants);
}
inline bool operator==(const ::tokuly::common::v1::Image& a, const ::tokuly::common::v1::Image& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::Image& a, const ::tokuly::common::v1::Image& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::ImageVariant& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.size != 0) obj["size"] = toJsonValue(value.size);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::ImageVariant& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("size")) fromJsonValue(json["size"], out.size);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
}
inline bool operator==(const ::tokuly::common::v1::ImageVariant& a, const ::tokuly::common::v1::ImageVariant& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::ImageVariant& a, const ::tokuly::common::v1::ImageVariant& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::LatLng& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.lat != 0) obj["lat"] = toJsonValue(value.lat);
  if (value.lng != 0) obj["lng"] = toJsonValue(value.lng);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::LatLng& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("lat")) fromJsonValue(json["lat"], out.lat);
  if (json.contains("lng")) fromJsonValue(json["lng"], out.lng);
}
inline bool operator==(const ::tokuly::common::v1::LatLng& a, const ::tokuly::common::v1::LatLng& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::LatLng& a, const ::tokuly::common::v1::LatLng& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::LocalizedText& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.ja.empty()) obj["ja"] = toJsonValue(value.ja);
  if (!value.en.empty()) obj["en"] = toJsonValue(value.en);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::LocalizedText& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("ja")) fromJsonValue(json["ja"], out.ja);
  if (json.contains("en")) fromJsonValue(json["en"], out.en);
}
inline bool operator==(const ::tokuly::common::v1::LocalizedText& a, const ::tokuly::common::v1::LocalizedText& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::LocalizedText& a, const ::tokuly::common::v1::LocalizedText& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::PageInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.next_cursor.empty()) obj["nextCursor"] = toJsonValue(value.next_cursor);
  if (value.has_more != 0) obj["hasMore"] = toJsonValue(value.has_more);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::PageInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("nextCursor")) fromJsonValue(json["nextCursor"], out.next_cursor);
  if (json.contains("hasMore")) fromJsonValue(json["hasMore"], out.has_more);
}
inline bool operator==(const ::tokuly::common::v1::PageInfo& a, const ::tokuly::common::v1::PageInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::PageInfo& a, const ::tokuly::common::v1::PageInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::PageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  if (!value.cursor.empty()) obj["cursor"] = toJsonValue(value.cursor);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::PageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
  if (json.contains("cursor")) fromJsonValue(json["cursor"], out.cursor);
}
inline bool operator==(const ::tokuly::common::v1::PageRequest& a, const ::tokuly::common::v1::PageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::PageRequest& a, const ::tokuly::common::v1::PageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::StampRef& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.pack_id.empty()) obj["packId"] = toJsonValue(value.pack_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.image_url.empty()) obj["imageUrl"] = toJsonValue(value.image_url);
  if (!value.animation_url.empty()) obj["animationUrl"] = toJsonValue(value.animation_url);
  if (static_cast<int32_t>(value.format) != 0) obj["format"] = toJsonValue(value.format);
  if (value.width != 0) obj["width"] = toJsonValue(value.width);
  if (value.height != 0) obj["height"] = toJsonValue(value.height);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::StampRef& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("packId")) fromJsonValue(json["packId"], out.pack_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("imageUrl")) fromJsonValue(json["imageUrl"], out.image_url);
  if (json.contains("animationUrl")) fromJsonValue(json["animationUrl"], out.animation_url);
  if (json.contains("format")) fromJsonValue(json["format"], out.format);
  if (json.contains("width")) fromJsonValue(json["width"], out.width);
  if (json.contains("height")) fromJsonValue(json["height"], out.height);
}
inline bool operator==(const ::tokuly::common::v1::StampRef& a, const ::tokuly::common::v1::StampRef& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::StampRef& a, const ::tokuly::common::v1::StampRef& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::SubjectRef& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.type) != 0) obj["type"] = toJsonValue(value.type);
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::SubjectRef& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("type")) fromJsonValue(json["type"], out.type);
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
}
inline bool operator==(const ::tokuly::common::v1::SubjectRef& a, const ::tokuly::common::v1::SubjectRef& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::SubjectRef& a, const ::tokuly::common::v1::SubjectRef& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::Timestamps& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::Timestamps& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::common::v1::Timestamps& a, const ::tokuly::common::v1::Timestamps& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::Timestamps& a, const ::tokuly::common::v1::Timestamps& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::UserSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.display_name.empty()) obj["displayName"] = toJsonValue(value.display_name);
  if (value.avatar) obj["avatar"] = toJsonValue(*value.avatar);
  if (!value.avatar_video_url.empty()) obj["avatarVideoUrl"] = toJsonValue(value.avatar_video_url);
  if (value.verified != 0) obj["verified"] = toJsonValue(value.verified);
  if (value.deleted != 0) obj["deleted"] = toJsonValue(value.deleted);
  if (value.bot != 0) obj["bot"] = toJsonValue(value.bot);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::UserSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("displayName")) fromJsonValue(json["displayName"], out.display_name);
  if (json.contains("avatar")) fromJsonValue(json["avatar"], out.avatar);
  if (json.contains("avatarVideoUrl")) fromJsonValue(json["avatarVideoUrl"], out.avatar_video_url);
  if (json.contains("verified")) fromJsonValue(json["verified"], out.verified);
  if (json.contains("deleted")) fromJsonValue(json["deleted"], out.deleted);
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
}
inline bool operator==(const ::tokuly::common::v1::UserSummary& a, const ::tokuly::common::v1::UserSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::UserSummary& a, const ::tokuly::common::v1::UserSummary& b) { return !(a == b); }

}  // namespace v1
}  // namespace common
}  // namespace tokuly

