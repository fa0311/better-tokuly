// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/shorts/v1/shorts.proto), generator cpp-generate/1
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
#include "tokuly/generated/types_media.hpp"

namespace tokuly {
namespace shorts {
namespace v1 {
struct BatchGetShortsRequest;
struct BatchGetShortsResponse;
struct CoverInput;
struct CreateShortRequest;
struct CreateShortResponse;
struct DailyShortAnalytics;
struct DateRange;
struct DeleteShortRequest;
struct DeleteShortResponse;
struct ExternalTrack;
struct FeedItem;
struct GetChannelShortsAnalyticsRequest;
struct GetChannelShortsAnalyticsResponse;
struct GetFollowingFeedRequest;
struct GetFollowingFeedResponse;
struct GetForYouFeedRequest;
struct GetForYouFeedResponse;
struct GetFriendsFeedRequest;
struct GetFriendsFeedResponse;
struct GetHashtagRequest;
struct GetHashtagResponse;
struct GetShortAnalyticsRequest;
struct GetShortAnalyticsResponse;
struct GetShortRequest;
struct GetShortResponse;
struct GetSoundRequest;
struct GetSoundResponse;
struct Hashtag;
struct ListChannelShortsRequest;
struct ListChannelShortsResponse;
struct ListHashtagShortsRequest;
struct ListHashtagShortsResponse;
struct ListLikedShortsRequest;
struct ListLikedShortsResponse;
struct ListMyShortsRequest;
struct ListMyShortsResponse;
struct ListRemixesRequest;
struct ListRemixesResponse;
struct ListSavedShortsRequest;
struct ListSavedShortsResponse;
struct ListSoundShortsRequest;
struct ListSoundShortsResponse;
struct ListTrendingHashtagsRequest;
struct ListTrendingHashtagsResponse;
struct ListUserShortsRequest;
struct ListUserShortsResponse;
struct MarkNotInterestedRequest;
struct MarkNotInterestedResponse;
struct Mention;
struct PinShortRequest;
struct PinShortResponse;
struct PlaybackReport;
struct PlaybackSourceStats;
struct RemixInput;
struct RemixSource;
struct ReportPlaybackRequest;
struct ReportPlaybackResponse;
struct SaveShortRequest;
struct SaveShortResponse;
struct ShareShortRequest;
struct ShareShortResponse;
struct Short;
struct ShortAnalyticsTotals;
struct ShortStats;
struct ShortStudioInfo;
struct ShortViewerState;
struct Sound;
struct SoundInput;
struct SuggestHashtagsRequest;
struct SuggestHashtagsResponse;
struct SuggestSoundsRequest;
struct SuggestSoundsResponse;
struct UndoNotInterestedRequest;
struct UndoNotInterestedResponse;
struct UnpinShortRequest;
struct UnpinShortResponse;
struct UnsaveShortRequest;
struct UnsaveShortResponse;
struct UpdateShortRequest;
struct UpdateShortResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class ChannelShortSort : int32_t {
  CHANNEL_SHORT_SORT_UNSPECIFIED = 0,
  CHANNEL_SHORT_SORT_LATEST = 1,
  CHANNEL_SHORT_SORT_POPULAR = 2,
};

enum class CoverKind : int32_t {
  COVER_KIND_UNSPECIFIED = 0,
  COVER_KIND_POSTER = 1,
  COVER_KIND_FRAME = 2,
  COVER_KIND_IMAGE = 3,
};

enum class FeedReason : int32_t {
  FEED_REASON_UNSPECIFIED = 0,
  FEED_REASON_FRIEND = 1,
  FEED_REASON_FOLLOWING = 2,
  FEED_REASON_HASHTAG = 3,
  FEED_REASON_TRENDING = 4,
  FEED_REASON_NEW = 5,
};

enum class HashtagSort : int32_t {
  HASHTAG_SORT_UNSPECIFIED = 0,
  HASHTAG_SORT_TOP = 1,
  HASHTAG_SORT_RECENT = 2,
};

enum class PlaybackSource : int32_t {
  PLAYBACK_SOURCE_UNSPECIFIED = 0,
  PLAYBACK_SOURCE_FOR_YOU = 1,
  PLAYBACK_SOURCE_FOLLOWING = 2,
  PLAYBACK_SOURCE_FRIENDS = 3,
  PLAYBACK_SOURCE_PROFILE = 4,
  PLAYBACK_SOURCE_HASHTAG = 5,
  PLAYBACK_SOURCE_SHARE_LINK = 6,
  PLAYBACK_SOURCE_SOUND = 7,
  PLAYBACK_SOURCE_SEARCH = 8,
  PLAYBACK_SOURCE_NOTIFICATION = 9,
  PLAYBACK_SOURCE_OTHER = 10,
};

enum class RemixKind : int32_t {
  REMIX_KIND_UNSPECIFIED = 0,
  REMIX_KIND_REMIX = 1,
  REMIX_KIND_DUET = 2,
};

enum class ShareTarget : int32_t {
  SHARE_TARGET_UNSPECIFIED = 0,
  SHARE_TARGET_COPY_LINK = 1,
  SHARE_TARGET_CHAT = 2,
  SHARE_TARGET_NOTE = 3,
  SHARE_TARGET_SYSTEM = 4,
  SHARE_TARGET_QR_CODE = 5,
  SHARE_TARGET_OTHER = 6,
};

enum class ShortStatus : int32_t {
  SHORT_STATUS_UNSPECIFIED = 0,
  SHORT_STATUS_PROCESSING = 1,
  SHORT_STATUS_PUBLISHED = 2,
  SHORT_STATUS_FAILED = 3,
  SHORT_STATUS_WITHDRAWN = 4,
};

enum class SoundKind : int32_t {
  SOUND_KIND_UNSPECIFIED = 0,
  SOUND_KIND_ORIGINAL = 1,
  SOUND_KIND_EXTERNAL = 2,
};

struct BatchGetShortsRequest {
  std::vector<std::string> short_ids;
};

struct BatchGetShortsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
};

struct CoverInput {
  struct Oneof_cover_offset_ms { int32_t value; };
  struct Oneof_cover_asset_id { std::string value; };
  struct Oneof_cover_poster { bool value; };
  enum class CoverCase { kNone = 0, kOffsetMs, kAssetId, kPoster };
  std::variant<std::monostate, Oneof_cover_offset_ms, Oneof_cover_asset_id, Oneof_cover_poster> cover;
  CoverCase cover_case() const {
    if (std::holds_alternative<Oneof_cover_offset_ms>(cover)) return CoverCase::kOffsetMs;
    if (std::holds_alternative<Oneof_cover_asset_id>(cover)) return CoverCase::kAssetId;
    if (std::holds_alternative<Oneof_cover_poster>(cover)) return CoverCase::kPoster;
    return CoverCase::kNone;
  }
};

struct CreateShortRequest {
  std::string channel_id{};
  std::string asset_id{};
  std::string caption{};
  ::tokuly::common::v1::Visibility visibility{};
  std::optional<bool> comments_enabled;
  std::optional<bool> allow_remix;
  std::optional<bool> allow_duet;
  std::unique_ptr<::tokuly::shorts::v1::CoverInput> cover;
  std::unique_ptr<::tokuly::shorts::v1::SoundInput> sound;
  std::unique_ptr<::tokuly::common::v1::SubjectRef> source;
  std::unique_ptr<::tokuly::shorts::v1::RemixInput> remix;
  std::optional<bool> notify_subscribers;
  std::string circle_id{};
};

struct CreateShortResponse {
  std::unique_ptr<::tokuly::shorts::v1::Short> short_;
};

struct DailyShortAnalytics {
  std::string date{};
  int64_t views{};
  int64_t unique_viewers{};
  double average_watch_ratio{};
  int64_t loops{};
  int64_t likes{};
  int64_t comments{};
  int64_t shares{};
  int64_t saves{};
  int64_t followers_gained{};
  double watch_time_seconds{};
  int64_t plays{};
};

struct DateRange {
  std::string start_date{};
  std::string end_date{};
};

struct DeleteShortRequest {
  std::string short_id{};
};

struct DeleteShortResponse {
};

struct ExternalTrack {
  std::string title{};
  std::string artist{};
};

struct FeedItem {
  std::unique_ptr<::tokuly::shorts::v1::Short> short_;
  ::tokuly::shorts::v1::FeedReason reason{};
  std::string hashtag{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> friend_;
  bool repeat{};
};

struct GetChannelShortsAnalyticsRequest {
  std::string channel_id{};
  std::unique_ptr<::tokuly::shorts::v1::DateRange> range;
};

struct GetChannelShortsAnalyticsResponse {
  std::unique_ptr<::tokuly::shorts::v1::ShortAnalyticsTotals> totals;
  std::vector<std::unique_ptr<::tokuly::shorts::v1::DailyShortAnalytics>> daily;
  std::vector<std::unique_ptr<::tokuly::shorts::v1::PlaybackSourceStats>> traffic_sources;
  std::vector<std::unique_ptr<::tokuly::shorts::v1::ShortStats>> top_shorts;
  int64_t short_count{};
};

struct GetFollowingFeedRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  bool skip_seen{};
};

struct GetFollowingFeedResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::FeedItem>> items;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetForYouFeedRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetForYouFeedResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::FeedItem>> items;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetFriendsFeedRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  bool skip_seen{};
};

struct GetFriendsFeedResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::FeedItem>> items;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetHashtagRequest {
  std::string tag{};
};

struct GetHashtagResponse {
  std::unique_ptr<::tokuly::shorts::v1::Hashtag> hashtag;
};

struct GetShortAnalyticsRequest {
  std::string short_id{};
  std::unique_ptr<::tokuly::shorts::v1::DateRange> range;
};

struct GetShortAnalyticsResponse {
  std::unique_ptr<::tokuly::shorts::v1::ShortAnalyticsTotals> totals;
  std::vector<std::unique_ptr<::tokuly::shorts::v1::DailyShortAnalytics>> daily;
  std::vector<std::unique_ptr<::tokuly::shorts::v1::PlaybackSourceStats>> traffic_sources;
};

struct GetShortRequest {
  std::string short_id{};
};

struct GetShortResponse {
  std::unique_ptr<::tokuly::shorts::v1::Short> short_;
};

struct GetSoundRequest {
  std::string sound_id{};
};

struct GetSoundResponse {
  std::unique_ptr<::tokuly::shorts::v1::Sound> sound;
};

struct Hashtag {
  std::string tag{};
  int64_t short_count{};
  int64_t view_count{};
  int32_t trending_rank{};
};

struct ListChannelShortsRequest {
  std::string channel_id{};
  ::tokuly::shorts::v1::ChannelShortSort sort{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListChannelShortsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListHashtagShortsRequest {
  std::string tag{};
  ::tokuly::shorts::v1::HashtagSort sort{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListHashtagShortsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListLikedShortsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListLikedShortsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMyShortsRequest {
  std::string channel_id{};
  ::tokuly::shorts::v1::ShortStatus status{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMyShortsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListRemixesRequest {
  std::string short_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListRemixesResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListSavedShortsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSavedShortsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListSoundShortsRequest {
  std::string sound_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSoundShortsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListTrendingHashtagsRequest {
  int32_t limit{};
};

struct ListTrendingHashtagsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Hashtag>> hashtags;
};

struct ListUserShortsRequest {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListUserShortsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Short>> shorts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct MarkNotInterestedRequest {
  std::string short_id{};
};

struct MarkNotInterestedResponse {
};

struct Mention {
  std::string handle{};
  std::string user_id{};
};

struct PinShortRequest {
  std::string short_id{};
};

struct PinShortResponse {
  std::unique_ptr<::tokuly::shorts::v1::Short> short_;
};

struct PlaybackReport {
  std::string short_id{};
  ::tokuly::shorts::v1::PlaybackSource source{};
  int64_t watched_ms{};
  int32_t completions{};
};

struct PlaybackSourceStats {
  ::tokuly::shorts::v1::PlaybackSource source{};
  int64_t views{};
};

struct RemixInput {
  std::string short_id{};
  ::tokuly::shorts::v1::RemixKind kind{};
};

struct RemixSource {
  ::tokuly::shorts::v1::RemixKind kind{};
  std::string short_id{};
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  std::unique_ptr<::tokuly::common::v1::Image> cover;
};

struct ReportPlaybackRequest {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::PlaybackReport>> reports;
};

struct ReportPlaybackResponse {
  int32_t accepted{};
  int32_t views_counted{};
};

struct SaveShortRequest {
  std::string short_id{};
};

struct SaveShortResponse {
  int64_t save_count{};
};

struct ShareShortRequest {
  std::string short_id{};
  ::tokuly::shorts::v1::ShareTarget target{};
};

struct ShareShortResponse {
  std::string url{};
  int64_t share_count{};
};

struct Short {
  std::string id{};
  std::string short_id{};
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  std::string caption{};
  std::vector<std::string> hashtags;
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Mention>> mentions;
  std::unique_ptr<::tokuly::common::v1::Image> cover;
  ::tokuly::shorts::v1::CoverKind cover_kind{};
  std::unique_ptr<::tokuly::media::v1::VideoInfo> playback;
  double duration_seconds{};
  int32_t width{};
  int32_t height{};
  ::tokuly::common::v1::Visibility visibility{};
  ::tokuly::shorts::v1::ShortStatus status{};
  bool comments_enabled{};
  bool allow_remix{};
  bool allow_duet{};
  std::unique_ptr<::tokuly::shorts::v1::Sound> sound;
  std::unique_ptr<::tokuly::shorts::v1::RemixSource> remix_of;
  std::unique_ptr<::tokuly::common::v1::SubjectRef> source;
  int64_t view_count{};
  int64_t like_count{};
  int64_t comment_count{};
  int64_t share_count{};
  int64_t save_count{};
  bool pinned{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp published_at{};
  std::unique_ptr<::tokuly::shorts::v1::ShortViewerState> viewer;
  std::unique_ptr<::tokuly::shorts::v1::ShortStudioInfo> studio;
  std::string share_url{};
  int64_t remix_count{};
};

struct ShortAnalyticsTotals {
  int64_t views{};
  int64_t unique_viewers{};
  double average_watch_ratio{};
  int64_t loops{};
  int64_t likes{};
  int64_t comments{};
  int64_t shares{};
  int64_t saves{};
  int64_t followers_gained{};
  double watch_time_seconds{};
  int64_t plays{};
};

struct ShortStats {
  std::unique_ptr<::tokuly::shorts::v1::Short> short_;
  int64_t views{};
};

struct ShortStudioInfo {
  std::string asset_id{};
  std::string processing_error{};
  int32_t cover_offset_ms{};
  bool cover_pending{};
  bool notify_subscribers{};
  std::string circle_id{};
};

struct ShortViewerState {
  bool is_owner{};
  bool liked{};
  bool saved{};
  bool subscribed{};
  bool seen{};
  bool not_interested{};
};

struct Sound {
  std::string id{};
  ::tokuly::shorts::v1::SoundKind kind{};
  std::string title{};
  std::string artist{};
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  std::string origin_short_id{};
  int64_t use_count{};
  std::unique_ptr<::tokuly::common::v1::Image> cover;
  bool reusable{};
};

struct SoundInput {
  struct Oneof_sound_sound_id { std::string value; };
  struct Oneof_sound_external { std::unique_ptr<::tokuly::shorts::v1::ExternalTrack> value; };
  struct Oneof_sound_original_title { std::string value; };
  enum class SoundCase { kNone = 0, kSoundId, kExternal, kOriginalTitle };
  std::variant<std::monostate, Oneof_sound_sound_id, Oneof_sound_external, Oneof_sound_original_title> sound;
  SoundCase sound_case() const {
    if (std::holds_alternative<Oneof_sound_sound_id>(sound)) return SoundCase::kSoundId;
    if (std::holds_alternative<Oneof_sound_external>(sound)) return SoundCase::kExternal;
    if (std::holds_alternative<Oneof_sound_original_title>(sound)) return SoundCase::kOriginalTitle;
    return SoundCase::kNone;
  }
};

struct SuggestHashtagsRequest {
  std::string prefix{};
  int32_t limit{};
};

struct SuggestHashtagsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Hashtag>> hashtags;
};

struct SuggestSoundsRequest {
  std::string query{};
  int32_t limit{};
};

struct SuggestSoundsResponse {
  std::vector<std::unique_ptr<::tokuly::shorts::v1::Sound>> sounds;
};

struct UndoNotInterestedRequest {
  std::string short_id{};
};

struct UndoNotInterestedResponse {
};

struct UnpinShortRequest {
  std::string short_id{};
};

struct UnpinShortResponse {
  std::unique_ptr<::tokuly::shorts::v1::Short> short_;
};

struct UnsaveShortRequest {
  std::string short_id{};
};

struct UnsaveShortResponse {
  int64_t save_count{};
};

struct UpdateShortRequest {
  std::string short_id{};
  std::optional<std::string> caption;
  std::optional<::tokuly::common::v1::Visibility> visibility;
  std::optional<bool> comments_enabled;
  std::optional<bool> allow_remix;
  std::optional<bool> allow_duet;
  std::unique_ptr<::tokuly::shorts::v1::CoverInput> cover;
  std::string circle_id{};
};

struct UpdateShortResponse {
  std::unique_ptr<::tokuly::shorts::v1::Short> short_;
};

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::ChannelShortSort value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ChannelShortSort& out);
inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::CoverKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::CoverKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::FeedReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::FeedReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::HashtagSort value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::HashtagSort& out);
inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::PlaybackSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PlaybackSource& out);
inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::RemixKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::RemixKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::ShareTarget value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShareTarget& out);
inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::ShortStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::SoundKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SoundKind& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::BatchGetShortsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::BatchGetShortsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::BatchGetShortsRequest& a, const ::tokuly::shorts::v1::BatchGetShortsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::BatchGetShortsRequest& a, const ::tokuly::shorts::v1::BatchGetShortsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::BatchGetShortsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::BatchGetShortsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::BatchGetShortsResponse& a, const ::tokuly::shorts::v1::BatchGetShortsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::BatchGetShortsResponse& a, const ::tokuly::shorts::v1::BatchGetShortsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::CoverInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::CoverInput& out);
inline bool operator==(const ::tokuly::shorts::v1::CoverInput& a, const ::tokuly::shorts::v1::CoverInput& b);
inline bool operator!=(const ::tokuly::shorts::v1::CoverInput& a, const ::tokuly::shorts::v1::CoverInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::CreateShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::CreateShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::CreateShortRequest& a, const ::tokuly::shorts::v1::CreateShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::CreateShortRequest& a, const ::tokuly::shorts::v1::CreateShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::CreateShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::CreateShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::CreateShortResponse& a, const ::tokuly::shorts::v1::CreateShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::CreateShortResponse& a, const ::tokuly::shorts::v1::CreateShortResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::DailyShortAnalytics& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::DailyShortAnalytics& out);
inline bool operator==(const ::tokuly::shorts::v1::DailyShortAnalytics& a, const ::tokuly::shorts::v1::DailyShortAnalytics& b);
inline bool operator!=(const ::tokuly::shorts::v1::DailyShortAnalytics& a, const ::tokuly::shorts::v1::DailyShortAnalytics& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::DateRange& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::DateRange& out);
inline bool operator==(const ::tokuly::shorts::v1::DateRange& a, const ::tokuly::shorts::v1::DateRange& b);
inline bool operator!=(const ::tokuly::shorts::v1::DateRange& a, const ::tokuly::shorts::v1::DateRange& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::DeleteShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::DeleteShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::DeleteShortRequest& a, const ::tokuly::shorts::v1::DeleteShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::DeleteShortRequest& a, const ::tokuly::shorts::v1::DeleteShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::DeleteShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::DeleteShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::DeleteShortResponse& a, const ::tokuly::shorts::v1::DeleteShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::DeleteShortResponse& a, const ::tokuly::shorts::v1::DeleteShortResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ExternalTrack& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ExternalTrack& out);
inline bool operator==(const ::tokuly::shorts::v1::ExternalTrack& a, const ::tokuly::shorts::v1::ExternalTrack& b);
inline bool operator!=(const ::tokuly::shorts::v1::ExternalTrack& a, const ::tokuly::shorts::v1::ExternalTrack& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::FeedItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::FeedItem& out);
inline bool operator==(const ::tokuly::shorts::v1::FeedItem& a, const ::tokuly::shorts::v1::FeedItem& b);
inline bool operator!=(const ::tokuly::shorts::v1::FeedItem& a, const ::tokuly::shorts::v1::FeedItem& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& a, const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& a, const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& a, const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& a, const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetFollowingFeedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetFollowingFeedRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::GetFollowingFeedRequest& a, const ::tokuly::shorts::v1::GetFollowingFeedRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetFollowingFeedRequest& a, const ::tokuly::shorts::v1::GetFollowingFeedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetFollowingFeedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetFollowingFeedResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::GetFollowingFeedResponse& a, const ::tokuly::shorts::v1::GetFollowingFeedResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetFollowingFeedResponse& a, const ::tokuly::shorts::v1::GetFollowingFeedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetForYouFeedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetForYouFeedRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::GetForYouFeedRequest& a, const ::tokuly::shorts::v1::GetForYouFeedRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetForYouFeedRequest& a, const ::tokuly::shorts::v1::GetForYouFeedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetForYouFeedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetForYouFeedResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::GetForYouFeedResponse& a, const ::tokuly::shorts::v1::GetForYouFeedResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetForYouFeedResponse& a, const ::tokuly::shorts::v1::GetForYouFeedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetFriendsFeedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetFriendsFeedRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::GetFriendsFeedRequest& a, const ::tokuly::shorts::v1::GetFriendsFeedRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetFriendsFeedRequest& a, const ::tokuly::shorts::v1::GetFriendsFeedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetFriendsFeedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetFriendsFeedResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::GetFriendsFeedResponse& a, const ::tokuly::shorts::v1::GetFriendsFeedResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetFriendsFeedResponse& a, const ::tokuly::shorts::v1::GetFriendsFeedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetHashtagRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetHashtagRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::GetHashtagRequest& a, const ::tokuly::shorts::v1::GetHashtagRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetHashtagRequest& a, const ::tokuly::shorts::v1::GetHashtagRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetHashtagResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetHashtagResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::GetHashtagResponse& a, const ::tokuly::shorts::v1::GetHashtagResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetHashtagResponse& a, const ::tokuly::shorts::v1::GetHashtagResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetShortAnalyticsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetShortAnalyticsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::GetShortAnalyticsRequest& a, const ::tokuly::shorts::v1::GetShortAnalyticsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetShortAnalyticsRequest& a, const ::tokuly::shorts::v1::GetShortAnalyticsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetShortAnalyticsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetShortAnalyticsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::GetShortAnalyticsResponse& a, const ::tokuly::shorts::v1::GetShortAnalyticsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetShortAnalyticsResponse& a, const ::tokuly::shorts::v1::GetShortAnalyticsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::GetShortRequest& a, const ::tokuly::shorts::v1::GetShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetShortRequest& a, const ::tokuly::shorts::v1::GetShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::GetShortResponse& a, const ::tokuly::shorts::v1::GetShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetShortResponse& a, const ::tokuly::shorts::v1::GetShortResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetSoundRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetSoundRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::GetSoundRequest& a, const ::tokuly::shorts::v1::GetSoundRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetSoundRequest& a, const ::tokuly::shorts::v1::GetSoundRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetSoundResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetSoundResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::GetSoundResponse& a, const ::tokuly::shorts::v1::GetSoundResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::GetSoundResponse& a, const ::tokuly::shorts::v1::GetSoundResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::Hashtag& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::Hashtag& out);
inline bool operator==(const ::tokuly::shorts::v1::Hashtag& a, const ::tokuly::shorts::v1::Hashtag& b);
inline bool operator!=(const ::tokuly::shorts::v1::Hashtag& a, const ::tokuly::shorts::v1::Hashtag& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListChannelShortsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListChannelShortsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListChannelShortsRequest& a, const ::tokuly::shorts::v1::ListChannelShortsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListChannelShortsRequest& a, const ::tokuly::shorts::v1::ListChannelShortsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListChannelShortsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListChannelShortsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListChannelShortsResponse& a, const ::tokuly::shorts::v1::ListChannelShortsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListChannelShortsResponse& a, const ::tokuly::shorts::v1::ListChannelShortsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListHashtagShortsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListHashtagShortsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListHashtagShortsRequest& a, const ::tokuly::shorts::v1::ListHashtagShortsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListHashtagShortsRequest& a, const ::tokuly::shorts::v1::ListHashtagShortsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListHashtagShortsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListHashtagShortsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListHashtagShortsResponse& a, const ::tokuly::shorts::v1::ListHashtagShortsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListHashtagShortsResponse& a, const ::tokuly::shorts::v1::ListHashtagShortsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListLikedShortsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListLikedShortsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListLikedShortsRequest& a, const ::tokuly::shorts::v1::ListLikedShortsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListLikedShortsRequest& a, const ::tokuly::shorts::v1::ListLikedShortsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListLikedShortsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListLikedShortsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListLikedShortsResponse& a, const ::tokuly::shorts::v1::ListLikedShortsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListLikedShortsResponse& a, const ::tokuly::shorts::v1::ListLikedShortsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListMyShortsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListMyShortsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListMyShortsRequest& a, const ::tokuly::shorts::v1::ListMyShortsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListMyShortsRequest& a, const ::tokuly::shorts::v1::ListMyShortsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListMyShortsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListMyShortsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListMyShortsResponse& a, const ::tokuly::shorts::v1::ListMyShortsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListMyShortsResponse& a, const ::tokuly::shorts::v1::ListMyShortsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListRemixesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListRemixesRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListRemixesRequest& a, const ::tokuly::shorts::v1::ListRemixesRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListRemixesRequest& a, const ::tokuly::shorts::v1::ListRemixesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListRemixesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListRemixesResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListRemixesResponse& a, const ::tokuly::shorts::v1::ListRemixesResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListRemixesResponse& a, const ::tokuly::shorts::v1::ListRemixesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListSavedShortsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListSavedShortsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListSavedShortsRequest& a, const ::tokuly::shorts::v1::ListSavedShortsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListSavedShortsRequest& a, const ::tokuly::shorts::v1::ListSavedShortsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListSavedShortsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListSavedShortsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListSavedShortsResponse& a, const ::tokuly::shorts::v1::ListSavedShortsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListSavedShortsResponse& a, const ::tokuly::shorts::v1::ListSavedShortsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListSoundShortsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListSoundShortsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListSoundShortsRequest& a, const ::tokuly::shorts::v1::ListSoundShortsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListSoundShortsRequest& a, const ::tokuly::shorts::v1::ListSoundShortsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListSoundShortsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListSoundShortsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListSoundShortsResponse& a, const ::tokuly::shorts::v1::ListSoundShortsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListSoundShortsResponse& a, const ::tokuly::shorts::v1::ListSoundShortsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListTrendingHashtagsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& a, const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& a, const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListTrendingHashtagsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& a, const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& a, const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListUserShortsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListUserShortsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ListUserShortsRequest& a, const ::tokuly::shorts::v1::ListUserShortsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListUserShortsRequest& a, const ::tokuly::shorts::v1::ListUserShortsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListUserShortsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListUserShortsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ListUserShortsResponse& a, const ::tokuly::shorts::v1::ListUserShortsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ListUserShortsResponse& a, const ::tokuly::shorts::v1::ListUserShortsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::MarkNotInterestedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::MarkNotInterestedRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::MarkNotInterestedRequest& a, const ::tokuly::shorts::v1::MarkNotInterestedRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::MarkNotInterestedRequest& a, const ::tokuly::shorts::v1::MarkNotInterestedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::MarkNotInterestedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::MarkNotInterestedResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::MarkNotInterestedResponse& a, const ::tokuly::shorts::v1::MarkNotInterestedResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::MarkNotInterestedResponse& a, const ::tokuly::shorts::v1::MarkNotInterestedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::Mention& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::Mention& out);
inline bool operator==(const ::tokuly::shorts::v1::Mention& a, const ::tokuly::shorts::v1::Mention& b);
inline bool operator!=(const ::tokuly::shorts::v1::Mention& a, const ::tokuly::shorts::v1::Mention& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::PinShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PinShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::PinShortRequest& a, const ::tokuly::shorts::v1::PinShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::PinShortRequest& a, const ::tokuly::shorts::v1::PinShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::PinShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PinShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::PinShortResponse& a, const ::tokuly::shorts::v1::PinShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::PinShortResponse& a, const ::tokuly::shorts::v1::PinShortResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::PlaybackReport& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PlaybackReport& out);
inline bool operator==(const ::tokuly::shorts::v1::PlaybackReport& a, const ::tokuly::shorts::v1::PlaybackReport& b);
inline bool operator!=(const ::tokuly::shorts::v1::PlaybackReport& a, const ::tokuly::shorts::v1::PlaybackReport& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::PlaybackSourceStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PlaybackSourceStats& out);
inline bool operator==(const ::tokuly::shorts::v1::PlaybackSourceStats& a, const ::tokuly::shorts::v1::PlaybackSourceStats& b);
inline bool operator!=(const ::tokuly::shorts::v1::PlaybackSourceStats& a, const ::tokuly::shorts::v1::PlaybackSourceStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::RemixInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::RemixInput& out);
inline bool operator==(const ::tokuly::shorts::v1::RemixInput& a, const ::tokuly::shorts::v1::RemixInput& b);
inline bool operator!=(const ::tokuly::shorts::v1::RemixInput& a, const ::tokuly::shorts::v1::RemixInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::RemixSource& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::RemixSource& out);
inline bool operator==(const ::tokuly::shorts::v1::RemixSource& a, const ::tokuly::shorts::v1::RemixSource& b);
inline bool operator!=(const ::tokuly::shorts::v1::RemixSource& a, const ::tokuly::shorts::v1::RemixSource& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ReportPlaybackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ReportPlaybackRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ReportPlaybackRequest& a, const ::tokuly::shorts::v1::ReportPlaybackRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ReportPlaybackRequest& a, const ::tokuly::shorts::v1::ReportPlaybackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ReportPlaybackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ReportPlaybackResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ReportPlaybackResponse& a, const ::tokuly::shorts::v1::ReportPlaybackResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ReportPlaybackResponse& a, const ::tokuly::shorts::v1::ReportPlaybackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SaveShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SaveShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::SaveShortRequest& a, const ::tokuly::shorts::v1::SaveShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::SaveShortRequest& a, const ::tokuly::shorts::v1::SaveShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SaveShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SaveShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::SaveShortResponse& a, const ::tokuly::shorts::v1::SaveShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::SaveShortResponse& a, const ::tokuly::shorts::v1::SaveShortResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShareShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShareShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::ShareShortRequest& a, const ::tokuly::shorts::v1::ShareShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::ShareShortRequest& a, const ::tokuly::shorts::v1::ShareShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShareShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShareShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::ShareShortResponse& a, const ::tokuly::shorts::v1::ShareShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::ShareShortResponse& a, const ::tokuly::shorts::v1::ShareShortResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::Short& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::Short& out);
inline bool operator==(const ::tokuly::shorts::v1::Short& a, const ::tokuly::shorts::v1::Short& b);
inline bool operator!=(const ::tokuly::shorts::v1::Short& a, const ::tokuly::shorts::v1::Short& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShortAnalyticsTotals& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortAnalyticsTotals& out);
inline bool operator==(const ::tokuly::shorts::v1::ShortAnalyticsTotals& a, const ::tokuly::shorts::v1::ShortAnalyticsTotals& b);
inline bool operator!=(const ::tokuly::shorts::v1::ShortAnalyticsTotals& a, const ::tokuly::shorts::v1::ShortAnalyticsTotals& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShortStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortStats& out);
inline bool operator==(const ::tokuly::shorts::v1::ShortStats& a, const ::tokuly::shorts::v1::ShortStats& b);
inline bool operator!=(const ::tokuly::shorts::v1::ShortStats& a, const ::tokuly::shorts::v1::ShortStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShortStudioInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortStudioInfo& out);
inline bool operator==(const ::tokuly::shorts::v1::ShortStudioInfo& a, const ::tokuly::shorts::v1::ShortStudioInfo& b);
inline bool operator!=(const ::tokuly::shorts::v1::ShortStudioInfo& a, const ::tokuly::shorts::v1::ShortStudioInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShortViewerState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortViewerState& out);
inline bool operator==(const ::tokuly::shorts::v1::ShortViewerState& a, const ::tokuly::shorts::v1::ShortViewerState& b);
inline bool operator!=(const ::tokuly::shorts::v1::ShortViewerState& a, const ::tokuly::shorts::v1::ShortViewerState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::Sound& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::Sound& out);
inline bool operator==(const ::tokuly::shorts::v1::Sound& a, const ::tokuly::shorts::v1::Sound& b);
inline bool operator!=(const ::tokuly::shorts::v1::Sound& a, const ::tokuly::shorts::v1::Sound& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SoundInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SoundInput& out);
inline bool operator==(const ::tokuly::shorts::v1::SoundInput& a, const ::tokuly::shorts::v1::SoundInput& b);
inline bool operator!=(const ::tokuly::shorts::v1::SoundInput& a, const ::tokuly::shorts::v1::SoundInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SuggestHashtagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SuggestHashtagsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::SuggestHashtagsRequest& a, const ::tokuly::shorts::v1::SuggestHashtagsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::SuggestHashtagsRequest& a, const ::tokuly::shorts::v1::SuggestHashtagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SuggestHashtagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SuggestHashtagsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::SuggestHashtagsResponse& a, const ::tokuly::shorts::v1::SuggestHashtagsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::SuggestHashtagsResponse& a, const ::tokuly::shorts::v1::SuggestHashtagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SuggestSoundsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SuggestSoundsRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::SuggestSoundsRequest& a, const ::tokuly::shorts::v1::SuggestSoundsRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::SuggestSoundsRequest& a, const ::tokuly::shorts::v1::SuggestSoundsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SuggestSoundsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SuggestSoundsResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::SuggestSoundsResponse& a, const ::tokuly::shorts::v1::SuggestSoundsResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::SuggestSoundsResponse& a, const ::tokuly::shorts::v1::SuggestSoundsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UndoNotInterestedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UndoNotInterestedRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::UndoNotInterestedRequest& a, const ::tokuly::shorts::v1::UndoNotInterestedRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::UndoNotInterestedRequest& a, const ::tokuly::shorts::v1::UndoNotInterestedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UndoNotInterestedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UndoNotInterestedResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::UndoNotInterestedResponse& a, const ::tokuly::shorts::v1::UndoNotInterestedResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::UndoNotInterestedResponse& a, const ::tokuly::shorts::v1::UndoNotInterestedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UnpinShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UnpinShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::UnpinShortRequest& a, const ::tokuly::shorts::v1::UnpinShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::UnpinShortRequest& a, const ::tokuly::shorts::v1::UnpinShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UnpinShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UnpinShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::UnpinShortResponse& a, const ::tokuly::shorts::v1::UnpinShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::UnpinShortResponse& a, const ::tokuly::shorts::v1::UnpinShortResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UnsaveShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UnsaveShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::UnsaveShortRequest& a, const ::tokuly::shorts::v1::UnsaveShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::UnsaveShortRequest& a, const ::tokuly::shorts::v1::UnsaveShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UnsaveShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UnsaveShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::UnsaveShortResponse& a, const ::tokuly::shorts::v1::UnsaveShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::UnsaveShortResponse& a, const ::tokuly::shorts::v1::UnsaveShortResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UpdateShortRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UpdateShortRequest& out);
inline bool operator==(const ::tokuly::shorts::v1::UpdateShortRequest& a, const ::tokuly::shorts::v1::UpdateShortRequest& b);
inline bool operator!=(const ::tokuly::shorts::v1::UpdateShortRequest& a, const ::tokuly::shorts::v1::UpdateShortRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UpdateShortResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UpdateShortResponse& out);
inline bool operator==(const ::tokuly::shorts::v1::UpdateShortResponse& a, const ::tokuly::shorts::v1::UpdateShortResponse& b);
inline bool operator!=(const ::tokuly::shorts::v1::UpdateShortResponse& a, const ::tokuly::shorts::v1::UpdateShortResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::ChannelShortSort value) {
  switch (value) {
    case ::tokuly::shorts::v1::ChannelShortSort::CHANNEL_SHORT_SORT_UNSPECIFIED: return ::tokuly::Json("CHANNEL_SHORT_SORT_UNSPECIFIED");
    case ::tokuly::shorts::v1::ChannelShortSort::CHANNEL_SHORT_SORT_LATEST: return ::tokuly::Json("CHANNEL_SHORT_SORT_LATEST");
    case ::tokuly::shorts::v1::ChannelShortSort::CHANNEL_SHORT_SORT_POPULAR: return ::tokuly::Json("CHANNEL_SHORT_SORT_POPULAR");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ChannelShortSort& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHANNEL_SHORT_SORT_UNSPECIFIED") { out = ::tokuly::shorts::v1::ChannelShortSort::CHANNEL_SHORT_SORT_UNSPECIFIED; return; }
    if (name == "CHANNEL_SHORT_SORT_LATEST") { out = ::tokuly::shorts::v1::ChannelShortSort::CHANNEL_SHORT_SORT_LATEST; return; }
    if (name == "CHANNEL_SHORT_SORT_POPULAR") { out = ::tokuly::shorts::v1::ChannelShortSort::CHANNEL_SHORT_SORT_POPULAR; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::ChannelShortSort>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::CoverKind value) {
  switch (value) {
    case ::tokuly::shorts::v1::CoverKind::COVER_KIND_UNSPECIFIED: return ::tokuly::Json("COVER_KIND_UNSPECIFIED");
    case ::tokuly::shorts::v1::CoverKind::COVER_KIND_POSTER: return ::tokuly::Json("COVER_KIND_POSTER");
    case ::tokuly::shorts::v1::CoverKind::COVER_KIND_FRAME: return ::tokuly::Json("COVER_KIND_FRAME");
    case ::tokuly::shorts::v1::CoverKind::COVER_KIND_IMAGE: return ::tokuly::Json("COVER_KIND_IMAGE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::CoverKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "COVER_KIND_UNSPECIFIED") { out = ::tokuly::shorts::v1::CoverKind::COVER_KIND_UNSPECIFIED; return; }
    if (name == "COVER_KIND_POSTER") { out = ::tokuly::shorts::v1::CoverKind::COVER_KIND_POSTER; return; }
    if (name == "COVER_KIND_FRAME") { out = ::tokuly::shorts::v1::CoverKind::COVER_KIND_FRAME; return; }
    if (name == "COVER_KIND_IMAGE") { out = ::tokuly::shorts::v1::CoverKind::COVER_KIND_IMAGE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::CoverKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::FeedReason value) {
  switch (value) {
    case ::tokuly::shorts::v1::FeedReason::FEED_REASON_UNSPECIFIED: return ::tokuly::Json("FEED_REASON_UNSPECIFIED");
    case ::tokuly::shorts::v1::FeedReason::FEED_REASON_FRIEND: return ::tokuly::Json("FEED_REASON_FRIEND");
    case ::tokuly::shorts::v1::FeedReason::FEED_REASON_FOLLOWING: return ::tokuly::Json("FEED_REASON_FOLLOWING");
    case ::tokuly::shorts::v1::FeedReason::FEED_REASON_HASHTAG: return ::tokuly::Json("FEED_REASON_HASHTAG");
    case ::tokuly::shorts::v1::FeedReason::FEED_REASON_TRENDING: return ::tokuly::Json("FEED_REASON_TRENDING");
    case ::tokuly::shorts::v1::FeedReason::FEED_REASON_NEW: return ::tokuly::Json("FEED_REASON_NEW");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::FeedReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FEED_REASON_UNSPECIFIED") { out = ::tokuly::shorts::v1::FeedReason::FEED_REASON_UNSPECIFIED; return; }
    if (name == "FEED_REASON_FRIEND") { out = ::tokuly::shorts::v1::FeedReason::FEED_REASON_FRIEND; return; }
    if (name == "FEED_REASON_FOLLOWING") { out = ::tokuly::shorts::v1::FeedReason::FEED_REASON_FOLLOWING; return; }
    if (name == "FEED_REASON_HASHTAG") { out = ::tokuly::shorts::v1::FeedReason::FEED_REASON_HASHTAG; return; }
    if (name == "FEED_REASON_TRENDING") { out = ::tokuly::shorts::v1::FeedReason::FEED_REASON_TRENDING; return; }
    if (name == "FEED_REASON_NEW") { out = ::tokuly::shorts::v1::FeedReason::FEED_REASON_NEW; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::FeedReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::HashtagSort value) {
  switch (value) {
    case ::tokuly::shorts::v1::HashtagSort::HASHTAG_SORT_UNSPECIFIED: return ::tokuly::Json("HASHTAG_SORT_UNSPECIFIED");
    case ::tokuly::shorts::v1::HashtagSort::HASHTAG_SORT_TOP: return ::tokuly::Json("HASHTAG_SORT_TOP");
    case ::tokuly::shorts::v1::HashtagSort::HASHTAG_SORT_RECENT: return ::tokuly::Json("HASHTAG_SORT_RECENT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::HashtagSort& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "HASHTAG_SORT_UNSPECIFIED") { out = ::tokuly::shorts::v1::HashtagSort::HASHTAG_SORT_UNSPECIFIED; return; }
    if (name == "HASHTAG_SORT_TOP") { out = ::tokuly::shorts::v1::HashtagSort::HASHTAG_SORT_TOP; return; }
    if (name == "HASHTAG_SORT_RECENT") { out = ::tokuly::shorts::v1::HashtagSort::HASHTAG_SORT_RECENT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::HashtagSort>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::PlaybackSource value) {
  switch (value) {
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_UNSPECIFIED: return ::tokuly::Json("PLAYBACK_SOURCE_UNSPECIFIED");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_FOR_YOU: return ::tokuly::Json("PLAYBACK_SOURCE_FOR_YOU");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_FOLLOWING: return ::tokuly::Json("PLAYBACK_SOURCE_FOLLOWING");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_FRIENDS: return ::tokuly::Json("PLAYBACK_SOURCE_FRIENDS");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_PROFILE: return ::tokuly::Json("PLAYBACK_SOURCE_PROFILE");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_HASHTAG: return ::tokuly::Json("PLAYBACK_SOURCE_HASHTAG");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_SHARE_LINK: return ::tokuly::Json("PLAYBACK_SOURCE_SHARE_LINK");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_SOUND: return ::tokuly::Json("PLAYBACK_SOURCE_SOUND");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_SEARCH: return ::tokuly::Json("PLAYBACK_SOURCE_SEARCH");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_NOTIFICATION: return ::tokuly::Json("PLAYBACK_SOURCE_NOTIFICATION");
    case ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_OTHER: return ::tokuly::Json("PLAYBACK_SOURCE_OTHER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PlaybackSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLAYBACK_SOURCE_UNSPECIFIED") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_UNSPECIFIED; return; }
    if (name == "PLAYBACK_SOURCE_FOR_YOU") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_FOR_YOU; return; }
    if (name == "PLAYBACK_SOURCE_FOLLOWING") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_FOLLOWING; return; }
    if (name == "PLAYBACK_SOURCE_FRIENDS") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_FRIENDS; return; }
    if (name == "PLAYBACK_SOURCE_PROFILE") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_PROFILE; return; }
    if (name == "PLAYBACK_SOURCE_HASHTAG") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_HASHTAG; return; }
    if (name == "PLAYBACK_SOURCE_SHARE_LINK") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_SHARE_LINK; return; }
    if (name == "PLAYBACK_SOURCE_SOUND") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_SOUND; return; }
    if (name == "PLAYBACK_SOURCE_SEARCH") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_SEARCH; return; }
    if (name == "PLAYBACK_SOURCE_NOTIFICATION") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_NOTIFICATION; return; }
    if (name == "PLAYBACK_SOURCE_OTHER") { out = ::tokuly::shorts::v1::PlaybackSource::PLAYBACK_SOURCE_OTHER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::PlaybackSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::RemixKind value) {
  switch (value) {
    case ::tokuly::shorts::v1::RemixKind::REMIX_KIND_UNSPECIFIED: return ::tokuly::Json("REMIX_KIND_UNSPECIFIED");
    case ::tokuly::shorts::v1::RemixKind::REMIX_KIND_REMIX: return ::tokuly::Json("REMIX_KIND_REMIX");
    case ::tokuly::shorts::v1::RemixKind::REMIX_KIND_DUET: return ::tokuly::Json("REMIX_KIND_DUET");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::RemixKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REMIX_KIND_UNSPECIFIED") { out = ::tokuly::shorts::v1::RemixKind::REMIX_KIND_UNSPECIFIED; return; }
    if (name == "REMIX_KIND_REMIX") { out = ::tokuly::shorts::v1::RemixKind::REMIX_KIND_REMIX; return; }
    if (name == "REMIX_KIND_DUET") { out = ::tokuly::shorts::v1::RemixKind::REMIX_KIND_DUET; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::RemixKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::ShareTarget value) {
  switch (value) {
    case ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_UNSPECIFIED: return ::tokuly::Json("SHARE_TARGET_UNSPECIFIED");
    case ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_COPY_LINK: return ::tokuly::Json("SHARE_TARGET_COPY_LINK");
    case ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_CHAT: return ::tokuly::Json("SHARE_TARGET_CHAT");
    case ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_NOTE: return ::tokuly::Json("SHARE_TARGET_NOTE");
    case ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_SYSTEM: return ::tokuly::Json("SHARE_TARGET_SYSTEM");
    case ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_QR_CODE: return ::tokuly::Json("SHARE_TARGET_QR_CODE");
    case ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_OTHER: return ::tokuly::Json("SHARE_TARGET_OTHER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShareTarget& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SHARE_TARGET_UNSPECIFIED") { out = ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_UNSPECIFIED; return; }
    if (name == "SHARE_TARGET_COPY_LINK") { out = ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_COPY_LINK; return; }
    if (name == "SHARE_TARGET_CHAT") { out = ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_CHAT; return; }
    if (name == "SHARE_TARGET_NOTE") { out = ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_NOTE; return; }
    if (name == "SHARE_TARGET_SYSTEM") { out = ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_SYSTEM; return; }
    if (name == "SHARE_TARGET_QR_CODE") { out = ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_QR_CODE; return; }
    if (name == "SHARE_TARGET_OTHER") { out = ::tokuly::shorts::v1::ShareTarget::SHARE_TARGET_OTHER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::ShareTarget>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::ShortStatus value) {
  switch (value) {
    case ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_UNSPECIFIED: return ::tokuly::Json("SHORT_STATUS_UNSPECIFIED");
    case ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_PROCESSING: return ::tokuly::Json("SHORT_STATUS_PROCESSING");
    case ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_PUBLISHED: return ::tokuly::Json("SHORT_STATUS_PUBLISHED");
    case ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_FAILED: return ::tokuly::Json("SHORT_STATUS_FAILED");
    case ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_WITHDRAWN: return ::tokuly::Json("SHORT_STATUS_WITHDRAWN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SHORT_STATUS_UNSPECIFIED") { out = ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_UNSPECIFIED; return; }
    if (name == "SHORT_STATUS_PROCESSING") { out = ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_PROCESSING; return; }
    if (name == "SHORT_STATUS_PUBLISHED") { out = ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_PUBLISHED; return; }
    if (name == "SHORT_STATUS_FAILED") { out = ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_FAILED; return; }
    if (name == "SHORT_STATUS_WITHDRAWN") { out = ::tokuly::shorts::v1::ShortStatus::SHORT_STATUS_WITHDRAWN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::ShortStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::shorts::v1::SoundKind value) {
  switch (value) {
    case ::tokuly::shorts::v1::SoundKind::SOUND_KIND_UNSPECIFIED: return ::tokuly::Json("SOUND_KIND_UNSPECIFIED");
    case ::tokuly::shorts::v1::SoundKind::SOUND_KIND_ORIGINAL: return ::tokuly::Json("SOUND_KIND_ORIGINAL");
    case ::tokuly::shorts::v1::SoundKind::SOUND_KIND_EXTERNAL: return ::tokuly::Json("SOUND_KIND_EXTERNAL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SoundKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SOUND_KIND_UNSPECIFIED") { out = ::tokuly::shorts::v1::SoundKind::SOUND_KIND_UNSPECIFIED; return; }
    if (name == "SOUND_KIND_ORIGINAL") { out = ::tokuly::shorts::v1::SoundKind::SOUND_KIND_ORIGINAL; return; }
    if (name == "SOUND_KIND_EXTERNAL") { out = ::tokuly::shorts::v1::SoundKind::SOUND_KIND_EXTERNAL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::shorts::v1::SoundKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::BatchGetShortsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_ids.empty()) obj["shortIds"] = toJsonValue(value.short_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::BatchGetShortsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortIds")) fromJsonValue(json["shortIds"], out.short_ids);
}
inline bool operator==(const ::tokuly::shorts::v1::BatchGetShortsRequest& a, const ::tokuly::shorts::v1::BatchGetShortsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::BatchGetShortsRequest& a, const ::tokuly::shorts::v1::BatchGetShortsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::BatchGetShortsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::BatchGetShortsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
}
inline bool operator==(const ::tokuly::shorts::v1::BatchGetShortsResponse& a, const ::tokuly::shorts::v1::BatchGetShortsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::BatchGetShortsResponse& a, const ::tokuly::shorts::v1::BatchGetShortsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::CoverInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::shorts::v1::CoverInput::Oneof_cover_offset_ms>(&value.cover)) {
    obj["offsetMs"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::shorts::v1::CoverInput::Oneof_cover_asset_id>(&value.cover)) {
    obj["assetId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::shorts::v1::CoverInput::Oneof_cover_poster>(&value.cover)) {
    obj["poster"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::CoverInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("offsetMs")) {
    ::tokuly::shorts::v1::CoverInput::Oneof_cover_offset_ms alt;
    fromJsonValue(json["offsetMs"], alt.value);
    out.cover = std::move(alt);
  }
  if (json.contains("assetId")) {
    ::tokuly::shorts::v1::CoverInput::Oneof_cover_asset_id alt;
    fromJsonValue(json["assetId"], alt.value);
    out.cover = std::move(alt);
  }
  if (json.contains("poster")) {
    ::tokuly::shorts::v1::CoverInput::Oneof_cover_poster alt;
    fromJsonValue(json["poster"], alt.value);
    out.cover = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::shorts::v1::CoverInput& a, const ::tokuly::shorts::v1::CoverInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::CoverInput& a, const ::tokuly::shorts::v1::CoverInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::CreateShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.caption.empty()) obj["caption"] = toJsonValue(value.caption);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (value.comments_enabled) obj["commentsEnabled"] = toJsonValue(*value.comments_enabled);
  if (value.allow_remix) obj["allowRemix"] = toJsonValue(*value.allow_remix);
  if (value.allow_duet) obj["allowDuet"] = toJsonValue(*value.allow_duet);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  if (value.sound) obj["sound"] = toJsonValue(*value.sound);
  if (value.source) obj["source"] = toJsonValue(*value.source);
  if (value.remix) obj["remix"] = toJsonValue(*value.remix);
  if (value.notify_subscribers) obj["notifySubscribers"] = toJsonValue(*value.notify_subscribers);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::CreateShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("caption")) fromJsonValue(json["caption"], out.caption);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("commentsEnabled")) fromJsonValue(json["commentsEnabled"], out.comments_enabled);
  if (json.contains("allowRemix")) fromJsonValue(json["allowRemix"], out.allow_remix);
  if (json.contains("allowDuet")) fromJsonValue(json["allowDuet"], out.allow_duet);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
  if (json.contains("sound")) fromJsonValue(json["sound"], out.sound);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("remix")) fromJsonValue(json["remix"], out.remix);
  if (json.contains("notifySubscribers")) fromJsonValue(json["notifySubscribers"], out.notify_subscribers);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::shorts::v1::CreateShortRequest& a, const ::tokuly::shorts::v1::CreateShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::CreateShortRequest& a, const ::tokuly::shorts::v1::CreateShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::CreateShortResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.short_) obj["short"] = toJsonValue(*value.short_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::CreateShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("short")) fromJsonValue(json["short"], out.short_);
}
inline bool operator==(const ::tokuly::shorts::v1::CreateShortResponse& a, const ::tokuly::shorts::v1::CreateShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::CreateShortResponse& a, const ::tokuly::shorts::v1::CreateShortResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::DailyShortAnalytics& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.views != 0) obj["views"] = toJsonValue(value.views);
  if (value.unique_viewers != 0) obj["uniqueViewers"] = toJsonValue(value.unique_viewers);
  if (value.average_watch_ratio != 0) obj["averageWatchRatio"] = toJsonValue(value.average_watch_ratio);
  if (value.loops != 0) obj["loops"] = toJsonValue(value.loops);
  if (value.likes != 0) obj["likes"] = toJsonValue(value.likes);
  if (value.comments != 0) obj["comments"] = toJsonValue(value.comments);
  if (value.shares != 0) obj["shares"] = toJsonValue(value.shares);
  if (value.saves != 0) obj["saves"] = toJsonValue(value.saves);
  if (value.followers_gained != 0) obj["followersGained"] = toJsonValue(value.followers_gained);
  if (value.watch_time_seconds != 0) obj["watchTimeSeconds"] = toJsonValue(value.watch_time_seconds);
  if (value.plays != 0) obj["plays"] = toJsonValue(value.plays);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::DailyShortAnalytics& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("views")) fromJsonValue(json["views"], out.views);
  if (json.contains("uniqueViewers")) fromJsonValue(json["uniqueViewers"], out.unique_viewers);
  if (json.contains("averageWatchRatio")) fromJsonValue(json["averageWatchRatio"], out.average_watch_ratio);
  if (json.contains("loops")) fromJsonValue(json["loops"], out.loops);
  if (json.contains("likes")) fromJsonValue(json["likes"], out.likes);
  if (json.contains("comments")) fromJsonValue(json["comments"], out.comments);
  if (json.contains("shares")) fromJsonValue(json["shares"], out.shares);
  if (json.contains("saves")) fromJsonValue(json["saves"], out.saves);
  if (json.contains("followersGained")) fromJsonValue(json["followersGained"], out.followers_gained);
  if (json.contains("watchTimeSeconds")) fromJsonValue(json["watchTimeSeconds"], out.watch_time_seconds);
  if (json.contains("plays")) fromJsonValue(json["plays"], out.plays);
}
inline bool operator==(const ::tokuly::shorts::v1::DailyShortAnalytics& a, const ::tokuly::shorts::v1::DailyShortAnalytics& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::DailyShortAnalytics& a, const ::tokuly::shorts::v1::DailyShortAnalytics& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::DateRange& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::DateRange& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
}
inline bool operator==(const ::tokuly::shorts::v1::DateRange& a, const ::tokuly::shorts::v1::DateRange& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::DateRange& a, const ::tokuly::shorts::v1::DateRange& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::DeleteShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::DeleteShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
}
inline bool operator==(const ::tokuly::shorts::v1::DeleteShortRequest& a, const ::tokuly::shorts::v1::DeleteShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::DeleteShortRequest& a, const ::tokuly::shorts::v1::DeleteShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::DeleteShortResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::DeleteShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::shorts::v1::DeleteShortResponse& a, const ::tokuly::shorts::v1::DeleteShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::DeleteShortResponse& a, const ::tokuly::shorts::v1::DeleteShortResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ExternalTrack& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.artist.empty()) obj["artist"] = toJsonValue(value.artist);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ExternalTrack& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("artist")) fromJsonValue(json["artist"], out.artist);
}
inline bool operator==(const ::tokuly::shorts::v1::ExternalTrack& a, const ::tokuly::shorts::v1::ExternalTrack& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ExternalTrack& a, const ::tokuly::shorts::v1::ExternalTrack& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::FeedItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.short_) obj["short"] = toJsonValue(*value.short_);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  if (!value.hashtag.empty()) obj["hashtag"] = toJsonValue(value.hashtag);
  if (value.friend_) obj["friend"] = toJsonValue(*value.friend_);
  if (value.repeat != 0) obj["repeat"] = toJsonValue(value.repeat);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::FeedItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("short")) fromJsonValue(json["short"], out.short_);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("hashtag")) fromJsonValue(json["hashtag"], out.hashtag);
  if (json.contains("friend")) fromJsonValue(json["friend"], out.friend_);
  if (json.contains("repeat")) fromJsonValue(json["repeat"], out.repeat);
}
inline bool operator==(const ::tokuly::shorts::v1::FeedItem& a, const ::tokuly::shorts::v1::FeedItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::FeedItem& a, const ::tokuly::shorts::v1::FeedItem& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.range) obj["range"] = toJsonValue(*value.range);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("range")) fromJsonValue(json["range"], out.range);
}
inline bool operator==(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& a, const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& a, const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.totals) obj["totals"] = toJsonValue(*value.totals);
  if (!value.daily.empty()) obj["daily"] = toJsonValue(value.daily);
  if (!value.traffic_sources.empty()) obj["trafficSources"] = toJsonValue(value.traffic_sources);
  if (!value.top_shorts.empty()) obj["topShorts"] = toJsonValue(value.top_shorts);
  if (value.short_count != 0) obj["shortCount"] = toJsonValue(value.short_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("totals")) fromJsonValue(json["totals"], out.totals);
  if (json.contains("daily")) fromJsonValue(json["daily"], out.daily);
  if (json.contains("trafficSources")) fromJsonValue(json["trafficSources"], out.traffic_sources);
  if (json.contains("topShorts")) fromJsonValue(json["topShorts"], out.top_shorts);
  if (json.contains("shortCount")) fromJsonValue(json["shortCount"], out.short_count);
}
inline bool operator==(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& a, const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& a, const ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetFollowingFeedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.skip_seen != 0) obj["skipSeen"] = toJsonValue(value.skip_seen);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetFollowingFeedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("skipSeen")) fromJsonValue(json["skipSeen"], out.skip_seen);
}
inline bool operator==(const ::tokuly::shorts::v1::GetFollowingFeedRequest& a, const ::tokuly::shorts::v1::GetFollowingFeedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetFollowingFeedRequest& a, const ::tokuly::shorts::v1::GetFollowingFeedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetFollowingFeedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetFollowingFeedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::GetFollowingFeedResponse& a, const ::tokuly::shorts::v1::GetFollowingFeedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetFollowingFeedResponse& a, const ::tokuly::shorts::v1::GetFollowingFeedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetForYouFeedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetForYouFeedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::GetForYouFeedRequest& a, const ::tokuly::shorts::v1::GetForYouFeedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetForYouFeedRequest& a, const ::tokuly::shorts::v1::GetForYouFeedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetForYouFeedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetForYouFeedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::GetForYouFeedResponse& a, const ::tokuly::shorts::v1::GetForYouFeedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetForYouFeedResponse& a, const ::tokuly::shorts::v1::GetForYouFeedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetFriendsFeedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.skip_seen != 0) obj["skipSeen"] = toJsonValue(value.skip_seen);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetFriendsFeedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("skipSeen")) fromJsonValue(json["skipSeen"], out.skip_seen);
}
inline bool operator==(const ::tokuly::shorts::v1::GetFriendsFeedRequest& a, const ::tokuly::shorts::v1::GetFriendsFeedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetFriendsFeedRequest& a, const ::tokuly::shorts::v1::GetFriendsFeedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetFriendsFeedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetFriendsFeedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::GetFriendsFeedResponse& a, const ::tokuly::shorts::v1::GetFriendsFeedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetFriendsFeedResponse& a, const ::tokuly::shorts::v1::GetFriendsFeedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetHashtagRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetHashtagRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
}
inline bool operator==(const ::tokuly::shorts::v1::GetHashtagRequest& a, const ::tokuly::shorts::v1::GetHashtagRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetHashtagRequest& a, const ::tokuly::shorts::v1::GetHashtagRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetHashtagResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hashtag) obj["hashtag"] = toJsonValue(*value.hashtag);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetHashtagResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hashtag")) fromJsonValue(json["hashtag"], out.hashtag);
}
inline bool operator==(const ::tokuly::shorts::v1::GetHashtagResponse& a, const ::tokuly::shorts::v1::GetHashtagResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetHashtagResponse& a, const ::tokuly::shorts::v1::GetHashtagResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetShortAnalyticsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (value.range) obj["range"] = toJsonValue(*value.range);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetShortAnalyticsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("range")) fromJsonValue(json["range"], out.range);
}
inline bool operator==(const ::tokuly::shorts::v1::GetShortAnalyticsRequest& a, const ::tokuly::shorts::v1::GetShortAnalyticsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetShortAnalyticsRequest& a, const ::tokuly::shorts::v1::GetShortAnalyticsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetShortAnalyticsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.totals) obj["totals"] = toJsonValue(*value.totals);
  if (!value.daily.empty()) obj["daily"] = toJsonValue(value.daily);
  if (!value.traffic_sources.empty()) obj["trafficSources"] = toJsonValue(value.traffic_sources);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetShortAnalyticsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("totals")) fromJsonValue(json["totals"], out.totals);
  if (json.contains("daily")) fromJsonValue(json["daily"], out.daily);
  if (json.contains("trafficSources")) fromJsonValue(json["trafficSources"], out.traffic_sources);
}
inline bool operator==(const ::tokuly::shorts::v1::GetShortAnalyticsResponse& a, const ::tokuly::shorts::v1::GetShortAnalyticsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetShortAnalyticsResponse& a, const ::tokuly::shorts::v1::GetShortAnalyticsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
}
inline bool operator==(const ::tokuly::shorts::v1::GetShortRequest& a, const ::tokuly::shorts::v1::GetShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetShortRequest& a, const ::tokuly::shorts::v1::GetShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetShortResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.short_) obj["short"] = toJsonValue(*value.short_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("short")) fromJsonValue(json["short"], out.short_);
}
inline bool operator==(const ::tokuly::shorts::v1::GetShortResponse& a, const ::tokuly::shorts::v1::GetShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetShortResponse& a, const ::tokuly::shorts::v1::GetShortResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetSoundRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sound_id.empty()) obj["soundId"] = toJsonValue(value.sound_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetSoundRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("soundId")) fromJsonValue(json["soundId"], out.sound_id);
}
inline bool operator==(const ::tokuly::shorts::v1::GetSoundRequest& a, const ::tokuly::shorts::v1::GetSoundRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetSoundRequest& a, const ::tokuly::shorts::v1::GetSoundRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::GetSoundResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.sound) obj["sound"] = toJsonValue(*value.sound);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::GetSoundResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sound")) fromJsonValue(json["sound"], out.sound);
}
inline bool operator==(const ::tokuly::shorts::v1::GetSoundResponse& a, const ::tokuly::shorts::v1::GetSoundResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::GetSoundResponse& a, const ::tokuly::shorts::v1::GetSoundResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::Hashtag& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.short_count != 0) obj["shortCount"] = toJsonValue(value.short_count);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  if (value.trending_rank != 0) obj["trendingRank"] = toJsonValue(value.trending_rank);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::Hashtag& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("shortCount")) fromJsonValue(json["shortCount"], out.short_count);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
  if (json.contains("trendingRank")) fromJsonValue(json["trendingRank"], out.trending_rank);
}
inline bool operator==(const ::tokuly::shorts::v1::Hashtag& a, const ::tokuly::shorts::v1::Hashtag& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::Hashtag& a, const ::tokuly::shorts::v1::Hashtag& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListChannelShortsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.sort) != 0) obj["sort"] = toJsonValue(value.sort);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListChannelShortsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("sort")) fromJsonValue(json["sort"], out.sort);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListChannelShortsRequest& a, const ::tokuly::shorts::v1::ListChannelShortsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListChannelShortsRequest& a, const ::tokuly::shorts::v1::ListChannelShortsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListChannelShortsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListChannelShortsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListChannelShortsResponse& a, const ::tokuly::shorts::v1::ListChannelShortsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListChannelShortsResponse& a, const ::tokuly::shorts::v1::ListChannelShortsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListHashtagShortsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (static_cast<int32_t>(value.sort) != 0) obj["sort"] = toJsonValue(value.sort);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListHashtagShortsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("sort")) fromJsonValue(json["sort"], out.sort);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListHashtagShortsRequest& a, const ::tokuly::shorts::v1::ListHashtagShortsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListHashtagShortsRequest& a, const ::tokuly::shorts::v1::ListHashtagShortsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListHashtagShortsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListHashtagShortsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListHashtagShortsResponse& a, const ::tokuly::shorts::v1::ListHashtagShortsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListHashtagShortsResponse& a, const ::tokuly::shorts::v1::ListHashtagShortsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListLikedShortsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListLikedShortsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListLikedShortsRequest& a, const ::tokuly::shorts::v1::ListLikedShortsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListLikedShortsRequest& a, const ::tokuly::shorts::v1::ListLikedShortsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListLikedShortsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListLikedShortsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListLikedShortsResponse& a, const ::tokuly::shorts::v1::ListLikedShortsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListLikedShortsResponse& a, const ::tokuly::shorts::v1::ListLikedShortsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListMyShortsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListMyShortsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListMyShortsRequest& a, const ::tokuly::shorts::v1::ListMyShortsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListMyShortsRequest& a, const ::tokuly::shorts::v1::ListMyShortsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListMyShortsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListMyShortsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListMyShortsResponse& a, const ::tokuly::shorts::v1::ListMyShortsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListMyShortsResponse& a, const ::tokuly::shorts::v1::ListMyShortsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListRemixesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListRemixesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListRemixesRequest& a, const ::tokuly::shorts::v1::ListRemixesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListRemixesRequest& a, const ::tokuly::shorts::v1::ListRemixesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListRemixesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListRemixesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListRemixesResponse& a, const ::tokuly::shorts::v1::ListRemixesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListRemixesResponse& a, const ::tokuly::shorts::v1::ListRemixesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListSavedShortsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListSavedShortsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListSavedShortsRequest& a, const ::tokuly::shorts::v1::ListSavedShortsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListSavedShortsRequest& a, const ::tokuly::shorts::v1::ListSavedShortsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListSavedShortsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListSavedShortsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListSavedShortsResponse& a, const ::tokuly::shorts::v1::ListSavedShortsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListSavedShortsResponse& a, const ::tokuly::shorts::v1::ListSavedShortsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListSoundShortsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sound_id.empty()) obj["soundId"] = toJsonValue(value.sound_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListSoundShortsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("soundId")) fromJsonValue(json["soundId"], out.sound_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListSoundShortsRequest& a, const ::tokuly::shorts::v1::ListSoundShortsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListSoundShortsRequest& a, const ::tokuly::shorts::v1::ListSoundShortsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListSoundShortsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListSoundShortsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListSoundShortsResponse& a, const ::tokuly::shorts::v1::ListSoundShortsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListSoundShortsResponse& a, const ::tokuly::shorts::v1::ListSoundShortsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListTrendingHashtagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& a, const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& a, const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hashtags.empty()) obj["hashtags"] = toJsonValue(value.hashtags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListTrendingHashtagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hashtags")) fromJsonValue(json["hashtags"], out.hashtags);
}
inline bool operator==(const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& a, const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& a, const ::tokuly::shorts::v1::ListTrendingHashtagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListUserShortsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListUserShortsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListUserShortsRequest& a, const ::tokuly::shorts::v1::ListUserShortsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListUserShortsRequest& a, const ::tokuly::shorts::v1::ListUserShortsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ListUserShortsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.shorts.empty()) obj["shorts"] = toJsonValue(value.shorts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ListUserShortsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shorts")) fromJsonValue(json["shorts"], out.shorts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::shorts::v1::ListUserShortsResponse& a, const ::tokuly::shorts::v1::ListUserShortsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ListUserShortsResponse& a, const ::tokuly::shorts::v1::ListUserShortsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::MarkNotInterestedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::MarkNotInterestedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
}
inline bool operator==(const ::tokuly::shorts::v1::MarkNotInterestedRequest& a, const ::tokuly::shorts::v1::MarkNotInterestedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::MarkNotInterestedRequest& a, const ::tokuly::shorts::v1::MarkNotInterestedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::MarkNotInterestedResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::MarkNotInterestedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::shorts::v1::MarkNotInterestedResponse& a, const ::tokuly::shorts::v1::MarkNotInterestedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::MarkNotInterestedResponse& a, const ::tokuly::shorts::v1::MarkNotInterestedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::Mention& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::Mention& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::shorts::v1::Mention& a, const ::tokuly::shorts::v1::Mention& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::Mention& a, const ::tokuly::shorts::v1::Mention& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::PinShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PinShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
}
inline bool operator==(const ::tokuly::shorts::v1::PinShortRequest& a, const ::tokuly::shorts::v1::PinShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::PinShortRequest& a, const ::tokuly::shorts::v1::PinShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::PinShortResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.short_) obj["short"] = toJsonValue(*value.short_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PinShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("short")) fromJsonValue(json["short"], out.short_);
}
inline bool operator==(const ::tokuly::shorts::v1::PinShortResponse& a, const ::tokuly::shorts::v1::PinShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::PinShortResponse& a, const ::tokuly::shorts::v1::PinShortResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::PlaybackReport& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (value.watched_ms != 0) obj["watchedMs"] = toJsonValue(value.watched_ms);
  if (value.completions != 0) obj["completions"] = toJsonValue(value.completions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PlaybackReport& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("watchedMs")) fromJsonValue(json["watchedMs"], out.watched_ms);
  if (json.contains("completions")) fromJsonValue(json["completions"], out.completions);
}
inline bool operator==(const ::tokuly::shorts::v1::PlaybackReport& a, const ::tokuly::shorts::v1::PlaybackReport& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::PlaybackReport& a, const ::tokuly::shorts::v1::PlaybackReport& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::PlaybackSourceStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (value.views != 0) obj["views"] = toJsonValue(value.views);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::PlaybackSourceStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("views")) fromJsonValue(json["views"], out.views);
}
inline bool operator==(const ::tokuly::shorts::v1::PlaybackSourceStats& a, const ::tokuly::shorts::v1::PlaybackSourceStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::PlaybackSourceStats& a, const ::tokuly::shorts::v1::PlaybackSourceStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::RemixInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::RemixInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
}
inline bool operator==(const ::tokuly::shorts::v1::RemixInput& a, const ::tokuly::shorts::v1::RemixInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::RemixInput& a, const ::tokuly::shorts::v1::RemixInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::RemixSource& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::RemixSource& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
}
inline bool operator==(const ::tokuly::shorts::v1::RemixSource& a, const ::tokuly::shorts::v1::RemixSource& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::RemixSource& a, const ::tokuly::shorts::v1::RemixSource& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ReportPlaybackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reports.empty()) obj["reports"] = toJsonValue(value.reports);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ReportPlaybackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reports")) fromJsonValue(json["reports"], out.reports);
}
inline bool operator==(const ::tokuly::shorts::v1::ReportPlaybackRequest& a, const ::tokuly::shorts::v1::ReportPlaybackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ReportPlaybackRequest& a, const ::tokuly::shorts::v1::ReportPlaybackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ReportPlaybackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.accepted != 0) obj["accepted"] = toJsonValue(value.accepted);
  if (value.views_counted != 0) obj["viewsCounted"] = toJsonValue(value.views_counted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ReportPlaybackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("accepted")) fromJsonValue(json["accepted"], out.accepted);
  if (json.contains("viewsCounted")) fromJsonValue(json["viewsCounted"], out.views_counted);
}
inline bool operator==(const ::tokuly::shorts::v1::ReportPlaybackResponse& a, const ::tokuly::shorts::v1::ReportPlaybackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ReportPlaybackResponse& a, const ::tokuly::shorts::v1::ReportPlaybackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SaveShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SaveShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
}
inline bool operator==(const ::tokuly::shorts::v1::SaveShortRequest& a, const ::tokuly::shorts::v1::SaveShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::SaveShortRequest& a, const ::tokuly::shorts::v1::SaveShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SaveShortResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.save_count != 0) obj["saveCount"] = toJsonValue(value.save_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SaveShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("saveCount")) fromJsonValue(json["saveCount"], out.save_count);
}
inline bool operator==(const ::tokuly::shorts::v1::SaveShortResponse& a, const ::tokuly::shorts::v1::SaveShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::SaveShortResponse& a, const ::tokuly::shorts::v1::SaveShortResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShareShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (static_cast<int32_t>(value.target) != 0) obj["target"] = toJsonValue(value.target);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShareShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
}
inline bool operator==(const ::tokuly::shorts::v1::ShareShortRequest& a, const ::tokuly::shorts::v1::ShareShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ShareShortRequest& a, const ::tokuly::shorts::v1::ShareShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShareShortResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.share_count != 0) obj["shareCount"] = toJsonValue(value.share_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShareShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("shareCount")) fromJsonValue(json["shareCount"], out.share_count);
}
inline bool operator==(const ::tokuly::shorts::v1::ShareShortResponse& a, const ::tokuly::shorts::v1::ShareShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ShareShortResponse& a, const ::tokuly::shorts::v1::ShareShortResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::Short& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (!value.caption.empty()) obj["caption"] = toJsonValue(value.caption);
  if (!value.hashtags.empty()) obj["hashtags"] = toJsonValue(value.hashtags);
  if (!value.mentions.empty()) obj["mentions"] = toJsonValue(value.mentions);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  if (static_cast<int32_t>(value.cover_kind) != 0) obj["coverKind"] = toJsonValue(value.cover_kind);
  if (value.playback) obj["playback"] = toJsonValue(*value.playback);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (value.width != 0) obj["width"] = toJsonValue(value.width);
  if (value.height != 0) obj["height"] = toJsonValue(value.height);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.comments_enabled != 0) obj["commentsEnabled"] = toJsonValue(value.comments_enabled);
  if (value.allow_remix != 0) obj["allowRemix"] = toJsonValue(value.allow_remix);
  if (value.allow_duet != 0) obj["allowDuet"] = toJsonValue(value.allow_duet);
  if (value.sound) obj["sound"] = toJsonValue(*value.sound);
  if (value.remix_of) obj["remixOf"] = toJsonValue(*value.remix_of);
  if (value.source) obj["source"] = toJsonValue(*value.source);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (value.share_count != 0) obj["shareCount"] = toJsonValue(value.share_count);
  if (value.save_count != 0) obj["saveCount"] = toJsonValue(value.save_count);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.published_at.seconds != 0 || value.published_at.nanos != 0) obj["publishedAt"] = toJsonValue(value.published_at);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  if (value.studio) obj["studio"] = toJsonValue(*value.studio);
  if (!value.share_url.empty()) obj["shareUrl"] = toJsonValue(value.share_url);
  if (value.remix_count != 0) obj["remixCount"] = toJsonValue(value.remix_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::Short& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("caption")) fromJsonValue(json["caption"], out.caption);
  if (json.contains("hashtags")) fromJsonValue(json["hashtags"], out.hashtags);
  if (json.contains("mentions")) fromJsonValue(json["mentions"], out.mentions);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
  if (json.contains("coverKind")) fromJsonValue(json["coverKind"], out.cover_kind);
  if (json.contains("playback")) fromJsonValue(json["playback"], out.playback);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("width")) fromJsonValue(json["width"], out.width);
  if (json.contains("height")) fromJsonValue(json["height"], out.height);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("commentsEnabled")) fromJsonValue(json["commentsEnabled"], out.comments_enabled);
  if (json.contains("allowRemix")) fromJsonValue(json["allowRemix"], out.allow_remix);
  if (json.contains("allowDuet")) fromJsonValue(json["allowDuet"], out.allow_duet);
  if (json.contains("sound")) fromJsonValue(json["sound"], out.sound);
  if (json.contains("remixOf")) fromJsonValue(json["remixOf"], out.remix_of);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("shareCount")) fromJsonValue(json["shareCount"], out.share_count);
  if (json.contains("saveCount")) fromJsonValue(json["saveCount"], out.save_count);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("publishedAt")) fromJsonValue(json["publishedAt"], out.published_at);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
  if (json.contains("studio")) fromJsonValue(json["studio"], out.studio);
  if (json.contains("shareUrl")) fromJsonValue(json["shareUrl"], out.share_url);
  if (json.contains("remixCount")) fromJsonValue(json["remixCount"], out.remix_count);
}
inline bool operator==(const ::tokuly::shorts::v1::Short& a, const ::tokuly::shorts::v1::Short& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::Short& a, const ::tokuly::shorts::v1::Short& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShortAnalyticsTotals& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.views != 0) obj["views"] = toJsonValue(value.views);
  if (value.unique_viewers != 0) obj["uniqueViewers"] = toJsonValue(value.unique_viewers);
  if (value.average_watch_ratio != 0) obj["averageWatchRatio"] = toJsonValue(value.average_watch_ratio);
  if (value.loops != 0) obj["loops"] = toJsonValue(value.loops);
  if (value.likes != 0) obj["likes"] = toJsonValue(value.likes);
  if (value.comments != 0) obj["comments"] = toJsonValue(value.comments);
  if (value.shares != 0) obj["shares"] = toJsonValue(value.shares);
  if (value.saves != 0) obj["saves"] = toJsonValue(value.saves);
  if (value.followers_gained != 0) obj["followersGained"] = toJsonValue(value.followers_gained);
  if (value.watch_time_seconds != 0) obj["watchTimeSeconds"] = toJsonValue(value.watch_time_seconds);
  if (value.plays != 0) obj["plays"] = toJsonValue(value.plays);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortAnalyticsTotals& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("views")) fromJsonValue(json["views"], out.views);
  if (json.contains("uniqueViewers")) fromJsonValue(json["uniqueViewers"], out.unique_viewers);
  if (json.contains("averageWatchRatio")) fromJsonValue(json["averageWatchRatio"], out.average_watch_ratio);
  if (json.contains("loops")) fromJsonValue(json["loops"], out.loops);
  if (json.contains("likes")) fromJsonValue(json["likes"], out.likes);
  if (json.contains("comments")) fromJsonValue(json["comments"], out.comments);
  if (json.contains("shares")) fromJsonValue(json["shares"], out.shares);
  if (json.contains("saves")) fromJsonValue(json["saves"], out.saves);
  if (json.contains("followersGained")) fromJsonValue(json["followersGained"], out.followers_gained);
  if (json.contains("watchTimeSeconds")) fromJsonValue(json["watchTimeSeconds"], out.watch_time_seconds);
  if (json.contains("plays")) fromJsonValue(json["plays"], out.plays);
}
inline bool operator==(const ::tokuly::shorts::v1::ShortAnalyticsTotals& a, const ::tokuly::shorts::v1::ShortAnalyticsTotals& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ShortAnalyticsTotals& a, const ::tokuly::shorts::v1::ShortAnalyticsTotals& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShortStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.short_) obj["short"] = toJsonValue(*value.short_);
  if (value.views != 0) obj["views"] = toJsonValue(value.views);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("short")) fromJsonValue(json["short"], out.short_);
  if (json.contains("views")) fromJsonValue(json["views"], out.views);
}
inline bool operator==(const ::tokuly::shorts::v1::ShortStats& a, const ::tokuly::shorts::v1::ShortStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ShortStats& a, const ::tokuly::shorts::v1::ShortStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShortStudioInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.processing_error.empty()) obj["processingError"] = toJsonValue(value.processing_error);
  if (value.cover_offset_ms != 0) obj["coverOffsetMs"] = toJsonValue(value.cover_offset_ms);
  if (value.cover_pending != 0) obj["coverPending"] = toJsonValue(value.cover_pending);
  if (value.notify_subscribers != 0) obj["notifySubscribers"] = toJsonValue(value.notify_subscribers);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortStudioInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("processingError")) fromJsonValue(json["processingError"], out.processing_error);
  if (json.contains("coverOffsetMs")) fromJsonValue(json["coverOffsetMs"], out.cover_offset_ms);
  if (json.contains("coverPending")) fromJsonValue(json["coverPending"], out.cover_pending);
  if (json.contains("notifySubscribers")) fromJsonValue(json["notifySubscribers"], out.notify_subscribers);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::shorts::v1::ShortStudioInfo& a, const ::tokuly::shorts::v1::ShortStudioInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ShortStudioInfo& a, const ::tokuly::shorts::v1::ShortStudioInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::ShortViewerState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.is_owner != 0) obj["isOwner"] = toJsonValue(value.is_owner);
  if (value.liked != 0) obj["liked"] = toJsonValue(value.liked);
  if (value.saved != 0) obj["saved"] = toJsonValue(value.saved);
  if (value.subscribed != 0) obj["subscribed"] = toJsonValue(value.subscribed);
  if (value.seen != 0) obj["seen"] = toJsonValue(value.seen);
  if (value.not_interested != 0) obj["notInterested"] = toJsonValue(value.not_interested);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::ShortViewerState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("isOwner")) fromJsonValue(json["isOwner"], out.is_owner);
  if (json.contains("liked")) fromJsonValue(json["liked"], out.liked);
  if (json.contains("saved")) fromJsonValue(json["saved"], out.saved);
  if (json.contains("subscribed")) fromJsonValue(json["subscribed"], out.subscribed);
  if (json.contains("seen")) fromJsonValue(json["seen"], out.seen);
  if (json.contains("notInterested")) fromJsonValue(json["notInterested"], out.not_interested);
}
inline bool operator==(const ::tokuly::shorts::v1::ShortViewerState& a, const ::tokuly::shorts::v1::ShortViewerState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::ShortViewerState& a, const ::tokuly::shorts::v1::ShortViewerState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::Sound& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.artist.empty()) obj["artist"] = toJsonValue(value.artist);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (!value.origin_short_id.empty()) obj["originShortId"] = toJsonValue(value.origin_short_id);
  if (value.use_count != 0) obj["useCount"] = toJsonValue(value.use_count);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  if (value.reusable != 0) obj["reusable"] = toJsonValue(value.reusable);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::Sound& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("artist")) fromJsonValue(json["artist"], out.artist);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("originShortId")) fromJsonValue(json["originShortId"], out.origin_short_id);
  if (json.contains("useCount")) fromJsonValue(json["useCount"], out.use_count);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
  if (json.contains("reusable")) fromJsonValue(json["reusable"], out.reusable);
}
inline bool operator==(const ::tokuly::shorts::v1::Sound& a, const ::tokuly::shorts::v1::Sound& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::Sound& a, const ::tokuly::shorts::v1::Sound& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SoundInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::shorts::v1::SoundInput::Oneof_sound_sound_id>(&value.sound)) {
    obj["soundId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::shorts::v1::SoundInput::Oneof_sound_external>(&value.sound)) {
    if (alt->value) obj["external"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::shorts::v1::SoundInput::Oneof_sound_original_title>(&value.sound)) {
    obj["originalTitle"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SoundInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("soundId")) {
    ::tokuly::shorts::v1::SoundInput::Oneof_sound_sound_id alt;
    fromJsonValue(json["soundId"], alt.value);
    out.sound = std::move(alt);
  }
  if (json.contains("external")) {
    auto tmp = std::make_unique<::tokuly::shorts::v1::ExternalTrack>();
    fromJsonValue(json["external"], *tmp);
    out.sound = ::tokuly::shorts::v1::SoundInput::Oneof_sound_external{std::move(tmp)};
  }
  if (json.contains("originalTitle")) {
    ::tokuly::shorts::v1::SoundInput::Oneof_sound_original_title alt;
    fromJsonValue(json["originalTitle"], alt.value);
    out.sound = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::shorts::v1::SoundInput& a, const ::tokuly::shorts::v1::SoundInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::SoundInput& a, const ::tokuly::shorts::v1::SoundInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SuggestHashtagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prefix.empty()) obj["prefix"] = toJsonValue(value.prefix);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SuggestHashtagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prefix")) fromJsonValue(json["prefix"], out.prefix);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::shorts::v1::SuggestHashtagsRequest& a, const ::tokuly::shorts::v1::SuggestHashtagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::SuggestHashtagsRequest& a, const ::tokuly::shorts::v1::SuggestHashtagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SuggestHashtagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hashtags.empty()) obj["hashtags"] = toJsonValue(value.hashtags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SuggestHashtagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hashtags")) fromJsonValue(json["hashtags"], out.hashtags);
}
inline bool operator==(const ::tokuly::shorts::v1::SuggestHashtagsResponse& a, const ::tokuly::shorts::v1::SuggestHashtagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::SuggestHashtagsResponse& a, const ::tokuly::shorts::v1::SuggestHashtagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SuggestSoundsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SuggestSoundsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::shorts::v1::SuggestSoundsRequest& a, const ::tokuly::shorts::v1::SuggestSoundsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::SuggestSoundsRequest& a, const ::tokuly::shorts::v1::SuggestSoundsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::SuggestSoundsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sounds.empty()) obj["sounds"] = toJsonValue(value.sounds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::SuggestSoundsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sounds")) fromJsonValue(json["sounds"], out.sounds);
}
inline bool operator==(const ::tokuly::shorts::v1::SuggestSoundsResponse& a, const ::tokuly::shorts::v1::SuggestSoundsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::SuggestSoundsResponse& a, const ::tokuly::shorts::v1::SuggestSoundsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UndoNotInterestedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UndoNotInterestedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
}
inline bool operator==(const ::tokuly::shorts::v1::UndoNotInterestedRequest& a, const ::tokuly::shorts::v1::UndoNotInterestedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::UndoNotInterestedRequest& a, const ::tokuly::shorts::v1::UndoNotInterestedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UndoNotInterestedResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UndoNotInterestedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::shorts::v1::UndoNotInterestedResponse& a, const ::tokuly::shorts::v1::UndoNotInterestedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::UndoNotInterestedResponse& a, const ::tokuly::shorts::v1::UndoNotInterestedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UnpinShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UnpinShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
}
inline bool operator==(const ::tokuly::shorts::v1::UnpinShortRequest& a, const ::tokuly::shorts::v1::UnpinShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::UnpinShortRequest& a, const ::tokuly::shorts::v1::UnpinShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UnpinShortResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.short_) obj["short"] = toJsonValue(*value.short_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UnpinShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("short")) fromJsonValue(json["short"], out.short_);
}
inline bool operator==(const ::tokuly::shorts::v1::UnpinShortResponse& a, const ::tokuly::shorts::v1::UnpinShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::UnpinShortResponse& a, const ::tokuly::shorts::v1::UnpinShortResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UnsaveShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UnsaveShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
}
inline bool operator==(const ::tokuly::shorts::v1::UnsaveShortRequest& a, const ::tokuly::shorts::v1::UnsaveShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::UnsaveShortRequest& a, const ::tokuly::shorts::v1::UnsaveShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UnsaveShortResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.save_count != 0) obj["saveCount"] = toJsonValue(value.save_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UnsaveShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("saveCount")) fromJsonValue(json["saveCount"], out.save_count);
}
inline bool operator==(const ::tokuly::shorts::v1::UnsaveShortResponse& a, const ::tokuly::shorts::v1::UnsaveShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::UnsaveShortResponse& a, const ::tokuly::shorts::v1::UnsaveShortResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UpdateShortRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (value.caption) obj["caption"] = toJsonValue(*value.caption);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  if (value.comments_enabled) obj["commentsEnabled"] = toJsonValue(*value.comments_enabled);
  if (value.allow_remix) obj["allowRemix"] = toJsonValue(*value.allow_remix);
  if (value.allow_duet) obj["allowDuet"] = toJsonValue(*value.allow_duet);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UpdateShortRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("caption")) fromJsonValue(json["caption"], out.caption);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("commentsEnabled")) fromJsonValue(json["commentsEnabled"], out.comments_enabled);
  if (json.contains("allowRemix")) fromJsonValue(json["allowRemix"], out.allow_remix);
  if (json.contains("allowDuet")) fromJsonValue(json["allowDuet"], out.allow_duet);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::shorts::v1::UpdateShortRequest& a, const ::tokuly::shorts::v1::UpdateShortRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::UpdateShortRequest& a, const ::tokuly::shorts::v1::UpdateShortRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::shorts::v1::UpdateShortResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.short_) obj["short"] = toJsonValue(*value.short_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::shorts::v1::UpdateShortResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("short")) fromJsonValue(json["short"], out.short_);
}
inline bool operator==(const ::tokuly::shorts::v1::UpdateShortResponse& a, const ::tokuly::shorts::v1::UpdateShortResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::shorts::v1::UpdateShortResponse& a, const ::tokuly::shorts::v1::UpdateShortResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace shorts
}  // namespace tokuly

