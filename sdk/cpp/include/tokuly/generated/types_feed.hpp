// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/feed/v1/feed.proto), generator cpp-generate/1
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
namespace feed {
namespace v1 {
struct Activity;
struct ActivityCard;
struct ActivityKindPreference;
struct ClearActivityRequest;
struct ClearActivityResponse;
struct CreateNewsSourceRequest;
struct CreateNewsSourceResponse;
struct DeleteActivityRequest;
struct DeleteActivityResponse;
struct DeleteNewsSourceRequest;
struct DeleteNewsSourceResponse;
struct GetActivityPreferencesRequest;
struct GetActivityPreferencesResponse;
struct GetMapStoryTrayRequest;
struct GetMapStoryTrayResponse;
struct GetNewsArticleRequest;
struct GetNewsArticleResponse;
struct GetNewsTrainingConsentRequest;
struct GetNewsTrainingConsentResponse;
struct GetRecapRequest;
struct GetRecapResponse;
struct ListFriendsActivityRequest;
struct ListFriendsActivityResponse;
struct ListHomeFeedRequest;
struct ListHomeFeedResponse;
struct ListManagedNewsSourcesRequest;
struct ListManagedNewsSourcesResponse;
struct ListMapStoriesRequest;
struct ListMapStoriesResponse;
struct ListMyActivityRequest;
struct ListMyActivityResponse;
struct ListNewsRequest;
struct ListNewsResponse;
struct ListNewsSourcesRequest;
struct ListNewsSourcesResponse;
struct ListNewsTagsRequest;
struct ListNewsTagsResponse;
struct ListUserActivityRequest;
struct ListUserActivityResponse;
struct ManagedNewsSource;
struct MapStoryItem;
struct MapStoryReel;
struct MapStoryTrayEntry;
struct MarkMapStorySeenRequest;
struct MarkMapStorySeenResponse;
struct NewsArticle;
struct NewsInterest;
struct NewsSource;
struct NewsTagCount;
struct NewsTagList;
struct NewsTrainingConsent;
struct Recap;
struct RecapDay;
struct RecapFriend;
struct RecapHighlight;
struct RecapKindCount;
struct RecordNewsClickRequest;
struct RecordNewsClickResponse;
struct RefreshNewsSourcesRequest;
struct RefreshNewsSourcesResponse;
struct RemoveNewsArticleRequest;
struct RemoveNewsArticleResponse;
struct ResetNewsInterestsRequest;
struct ResetNewsInterestsResponse;
struct SendNewsFeedbackRequest;
struct SendNewsFeedbackResponse;
struct SetActivityKindVisibilityRequest;
struct SetActivityKindVisibilityResponse;
struct SetNewsTrainingConsentRequest;
struct SetNewsTrainingConsentResponse;
struct UpdateNewsSourceRequest;
struct UpdateNewsSourceResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class ActivityAudience : int32_t {
  ACTIVITY_AUDIENCE_UNSPECIFIED = 0,
  ACTIVITY_AUDIENCE_PRIVATE = 1,
  ACTIVITY_AUDIENCE_FRIENDS = 2,
  ACTIVITY_AUDIENCE_PUBLIC = 3,
};

enum class ActivityCardType : int32_t {
  ACTIVITY_CARD_TYPE_UNSPECIFIED = 0,
  ACTIVITY_CARD_TYPE_NOTE = 1,
  ACTIVITY_CARD_TYPE_STORY = 2,
  ACTIVITY_CARD_TYPE_VIDEO = 3,
  ACTIVITY_CARD_TYPE_SHORT = 4,
  ACTIVITY_CARD_TYPE_LIVE = 5,
  ACTIVITY_CARD_TYPE_CLIP = 6,
  ACTIVITY_CARD_TYPE_PLAYLIST = 7,
  ACTIVITY_CARD_TYPE_BUMP = 8,
  ACTIVITY_CARD_TYPE_FRIENDSHIP = 9,
  ACTIVITY_CARD_TYPE_PLACE = 10,
  ACTIVITY_CARD_TYPE_REGION = 11,
  ACTIVITY_CARD_TYPE_STAMP_PACK = 12,
  ACTIVITY_CARD_TYPE_CHANNEL = 13,
  ACTIVITY_CARD_TYPE_JOINED = 14,
};

enum class NewsFeedback : int32_t {
  NEWS_FEEDBACK_UNSPECIFIED = 0,
  NEWS_FEEDBACK_MORE = 1,
  NEWS_FEEDBACK_LESS = 2,
};

enum class NewsOrder : int32_t {
  NEWS_ORDER_UNSPECIFIED = 0,
  NEWS_ORDER_RECOMMENDED = 1,
  NEWS_ORDER_LATEST = 2,
};

enum class RecapHighlightType : int32_t {
  RECAP_HIGHLIGHT_TYPE_UNSPECIFIED = 0,
  RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY = 1,
  RECAP_HIGHLIGHT_TYPE_TOP_KIND = 2,
  RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND = 3,
  RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS = 4,
  RECAP_HIGHLIGHT_TYPE_PLACES = 5,
  RECAP_HIGHLIGHT_TYPE_REGIONS = 6,
  RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY = 7,
};

enum class RecapPeriod : int32_t {
  RECAP_PERIOD_UNSPECIFIED = 0,
  RECAP_PERIOD_MONTH = 1,
  RECAP_PERIOD_YEAR = 2,
};

struct Activity {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> actor;
  std::string kind{};
  std::string kind_label{};
  ::tokuly::feed::v1::ActivityAudience audience{};
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> with_users;
  std::string summary{};
  std::string path{};
  std::string image_url{};
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
  std::string data_json{};
  ::tokuly::Timestamp occurred_at{};
  bool hidden_from_others{};
};

struct ActivityCard {
  ::tokuly::feed::v1::ActivityCardType type{};
  std::unique_ptr<::tokuly::feed::v1::Activity> activity;
  int32_t count{};
  std::vector<std::unique_ptr<::tokuly::feed::v1::Activity>> more;
};

struct ActivityKindPreference {
  std::string kind{};
  std::string label{};
  bool visible_to_others{};
  int32_t entry_count{};
};

struct ClearActivityRequest {
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
  std::string kind_prefix{};
  bool everything{};
};

struct ClearActivityResponse {
  int32_t deleted_count{};
};

struct CreateNewsSourceRequest {
  std::string feed_url{};
  std::string name{};
  std::string site_url{};
  std::string language{};
  std::vector<std::string> default_tags;
  bool disabled{};
};

struct CreateNewsSourceResponse {
  std::unique_ptr<::tokuly::feed::v1::ManagedNewsSource> source;
};

struct DeleteActivityRequest {
  std::string activity_id{};
};

struct DeleteActivityResponse {
};

struct DeleteNewsSourceRequest {
  std::string source_id{};
};

struct DeleteNewsSourceResponse {
};

struct GetActivityPreferencesRequest {
};

struct GetActivityPreferencesResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::ActivityKindPreference>> kinds;
};

struct GetMapStoryTrayRequest {
};

struct GetMapStoryTrayResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::MapStoryTrayEntry>> entries;
  int32_t unseen_reel_count{};
};

struct GetNewsArticleRequest {
  std::string article_id{};
};

struct GetNewsArticleResponse {
  std::unique_ptr<::tokuly::feed::v1::NewsArticle> article;
};

struct GetNewsTrainingConsentRequest {
};

struct GetNewsTrainingConsentResponse {
  std::unique_ptr<::tokuly::feed::v1::NewsTrainingConsent> consent;
};

struct GetRecapRequest {
  ::tokuly::feed::v1::RecapPeriod period{};
  std::string anchor_date{};
};

struct GetRecapResponse {
  std::unique_ptr<::tokuly::feed::v1::Recap> recap;
};

struct ListFriendsActivityRequest {
  std::string kind_prefix{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFriendsActivityResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::ActivityCard>> cards;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListHomeFeedRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListHomeFeedResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::ActivityCard>> cards;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListManagedNewsSourcesRequest {
};

struct ListManagedNewsSourcesResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::ManagedNewsSource>> sources;
};

struct ListMapStoriesRequest {
  std::string user_id{};
};

struct ListMapStoriesResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::MapStoryReel>> reels;
  std::unique_ptr<::tokuly::feed::v1::MapStoryReel> my_reel;
  int32_t window_hours{};
};

struct ListMyActivityRequest {
  std::string kind_prefix{};
  ::tokuly::Timestamp from{};
  ::tokuly::Timestamp to{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMyActivityResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::Activity>> activities;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListNewsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  ::tokuly::feed::v1::NewsOrder order{};
  std::string tag{};
  std::string source_id{};
  std::string language{};
};

struct ListNewsResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::NewsArticle>> articles;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  bool recommended{};
};

struct ListNewsSourcesRequest {
};

struct ListNewsSourcesResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::NewsSource>> sources;
};

struct ListNewsTagsRequest {
  int32_t limit{};
};

struct ListNewsTagsResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::NewsInterest>> interests;
  std::vector<std::unique_ptr<::tokuly::feed::v1::NewsInterest>> avoided;
  std::vector<std::unique_ptr<::tokuly::feed::v1::NewsTagCount>> popular;
};

struct ListUserActivityRequest {
  std::string user_id{};
  std::string kind_prefix{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListUserActivityResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::Activity>> activities;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ManagedNewsSource {
  std::string id{};
  std::string name{};
  std::string feed_url{};
  std::string site_url{};
  std::string favicon_url{};
  std::string language{};
  std::vector<std::string> default_tags;
  bool enabled{};
  bool from_config{};
  ::tokuly::Timestamp last_fetched_at{};
  ::tokuly::Timestamp last_success_at{};
  std::string last_error{};
  int32_t consecutive_failures{};
  ::tokuly::Timestamp next_fetch_at{};
  int32_t article_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
  bool configured{};
};

struct MapStoryItem {
  std::unique_ptr<::tokuly::feed::v1::Activity> activity;
  bool seen{};
};

struct MapStoryReel {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::vector<std::unique_ptr<::tokuly::feed::v1::MapStoryItem>> items;
  int32_t unseen_count{};
  ::tokuly::Timestamp latest_at{};
  std::unique_ptr<::tokuly::common::v1::LatLng> latest_location;
};

struct MapStoryTrayEntry {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int32_t item_count{};
  int32_t unseen_count{};
  ::tokuly::Timestamp latest_at{};
  std::unique_ptr<::tokuly::common::v1::LatLng> latest_location;
  std::string preview_image_url{};
};

struct MarkMapStorySeenRequest {
  std::vector<std::string> activity_ids;
};

struct MarkMapStorySeenResponse {
  int32_t marked_count{};
};

struct NewsArticle {
  std::string id{};
  std::string title{};
  std::string url{};
  std::string summary{};
  std::string image_url{};
  std::unique_ptr<::tokuly::feed::v1::NewsSource> source;
  std::vector<std::string> tags;
  ::tokuly::Timestamp published_at{};
  bool random_pick{};
  bool clicked{};
  ::tokuly::feed::v1::NewsFeedback feedback{};
  std::string path{};
  int64_t click_count{};
  int64_t like_count{};
  int64_t comment_count{};
};

struct NewsInterest {
  std::string tag{};
  double score{};
};

struct NewsSource {
  std::string id{};
  std::string name{};
  std::string site_url{};
  std::string favicon_url{};
  std::string language{};
};

struct NewsTagCount {
  std::string tag{};
  int32_t article_count{};
};

struct NewsTagList {
  std::vector<std::string> tags;
};

struct NewsTrainingConsent {
  bool enabled{};
  bool available{};
};

struct Recap {
  ::tokuly::feed::v1::RecapPeriod period{};
  std::string title{};
  std::string start_date{};
  std::string end_date{};
  std::string time_zone{};
  bool complete{};
  int32_t activity_count{};
  int32_t active_day_count{};
  std::vector<std::unique_ptr<::tokuly::feed::v1::RecapKindCount>> kinds;
  int32_t bump_count{};
  std::unique_ptr<::tokuly::feed::v1::RecapFriend> most_bumped_friend;
  std::vector<std::unique_ptr<::tokuly::feed::v1::RecapFriend>> top_bump_friends;
  int32_t new_friend_count{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> new_friends;
  int32_t place_count{};
  std::vector<std::string> place_names;
  int32_t region_count{};
  std::vector<std::string> region_names;
  int32_t area_count{};
  std::unique_ptr<::tokuly::feed::v1::RecapDay> busiest_day;
  std::vector<std::unique_ptr<::tokuly::feed::v1::RecapDay>> days;
  std::vector<std::unique_ptr<::tokuly::feed::v1::RecapHighlight>> highlights;
  ::tokuly::Timestamp generated_at{};
};

struct RecapDay {
  std::string date{};
  int32_t count{};
};

struct RecapFriend {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int32_t count{};
};

struct RecapHighlight {
  ::tokuly::feed::v1::RecapHighlightType type{};
  std::string text{};
  int32_t value{};
};

struct RecapKindCount {
  std::string kind{};
  std::string label{};
  int32_t count{};
};

struct RecordNewsClickRequest {
  std::string article_id{};
};

struct RecordNewsClickResponse {
};

struct RefreshNewsSourcesRequest {
  std::string source_id{};
};

struct RefreshNewsSourcesResponse {
  int32_t queued_count{};
};

struct RemoveNewsArticleRequest {
  std::string article_id{};
};

struct RemoveNewsArticleResponse {
};

struct ResetNewsInterestsRequest {
  bool clear_history{};
};

struct ResetNewsInterestsResponse {
};

struct SendNewsFeedbackRequest {
  std::string article_id{};
  ::tokuly::feed::v1::NewsFeedback feedback{};
};

struct SendNewsFeedbackResponse {
};

struct SetActivityKindVisibilityRequest {
  std::string kind{};
  bool visible_to_others{};
};

struct SetActivityKindVisibilityResponse {
  std::vector<std::unique_ptr<::tokuly::feed::v1::ActivityKindPreference>> kinds;
};

struct SetNewsTrainingConsentRequest {
  std::optional<bool> enabled;
};

struct SetNewsTrainingConsentResponse {
  std::unique_ptr<::tokuly::feed::v1::NewsTrainingConsent> consent;
};

struct UpdateNewsSourceRequest {
  std::string source_id{};
  std::optional<std::string> name;
  std::optional<std::string> feed_url;
  std::optional<std::string> site_url;
  std::optional<std::string> language;
  std::unique_ptr<::tokuly::feed::v1::NewsTagList> default_tags;
  std::optional<bool> enabled;
};

struct UpdateNewsSourceResponse {
  std::unique_ptr<::tokuly::feed::v1::ManagedNewsSource> source;
};

inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::ActivityAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ActivityAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::ActivityCardType value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ActivityCardType& out);
inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::NewsFeedback value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsFeedback& out);
inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::NewsOrder value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsOrder& out);
inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::RecapHighlightType value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapHighlightType& out);
inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::RecapPeriod value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapPeriod& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::Activity& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::Activity& out);
inline bool operator==(const ::tokuly::feed::v1::Activity& a, const ::tokuly::feed::v1::Activity& b);
inline bool operator!=(const ::tokuly::feed::v1::Activity& a, const ::tokuly::feed::v1::Activity& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ActivityCard& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ActivityCard& out);
inline bool operator==(const ::tokuly::feed::v1::ActivityCard& a, const ::tokuly::feed::v1::ActivityCard& b);
inline bool operator!=(const ::tokuly::feed::v1::ActivityCard& a, const ::tokuly::feed::v1::ActivityCard& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ActivityKindPreference& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ActivityKindPreference& out);
inline bool operator==(const ::tokuly::feed::v1::ActivityKindPreference& a, const ::tokuly::feed::v1::ActivityKindPreference& b);
inline bool operator!=(const ::tokuly::feed::v1::ActivityKindPreference& a, const ::tokuly::feed::v1::ActivityKindPreference& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ClearActivityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ClearActivityRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ClearActivityRequest& a, const ::tokuly::feed::v1::ClearActivityRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ClearActivityRequest& a, const ::tokuly::feed::v1::ClearActivityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ClearActivityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ClearActivityResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ClearActivityResponse& a, const ::tokuly::feed::v1::ClearActivityResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ClearActivityResponse& a, const ::tokuly::feed::v1::ClearActivityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::CreateNewsSourceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::CreateNewsSourceRequest& out);
inline bool operator==(const ::tokuly::feed::v1::CreateNewsSourceRequest& a, const ::tokuly::feed::v1::CreateNewsSourceRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::CreateNewsSourceRequest& a, const ::tokuly::feed::v1::CreateNewsSourceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::CreateNewsSourceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::CreateNewsSourceResponse& out);
inline bool operator==(const ::tokuly::feed::v1::CreateNewsSourceResponse& a, const ::tokuly::feed::v1::CreateNewsSourceResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::CreateNewsSourceResponse& a, const ::tokuly::feed::v1::CreateNewsSourceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::DeleteActivityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::DeleteActivityRequest& out);
inline bool operator==(const ::tokuly::feed::v1::DeleteActivityRequest& a, const ::tokuly::feed::v1::DeleteActivityRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::DeleteActivityRequest& a, const ::tokuly::feed::v1::DeleteActivityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::DeleteActivityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::DeleteActivityResponse& out);
inline bool operator==(const ::tokuly::feed::v1::DeleteActivityResponse& a, const ::tokuly::feed::v1::DeleteActivityResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::DeleteActivityResponse& a, const ::tokuly::feed::v1::DeleteActivityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::DeleteNewsSourceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::DeleteNewsSourceRequest& out);
inline bool operator==(const ::tokuly::feed::v1::DeleteNewsSourceRequest& a, const ::tokuly::feed::v1::DeleteNewsSourceRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::DeleteNewsSourceRequest& a, const ::tokuly::feed::v1::DeleteNewsSourceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::DeleteNewsSourceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::DeleteNewsSourceResponse& out);
inline bool operator==(const ::tokuly::feed::v1::DeleteNewsSourceResponse& a, const ::tokuly::feed::v1::DeleteNewsSourceResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::DeleteNewsSourceResponse& a, const ::tokuly::feed::v1::DeleteNewsSourceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetActivityPreferencesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetActivityPreferencesRequest& out);
inline bool operator==(const ::tokuly::feed::v1::GetActivityPreferencesRequest& a, const ::tokuly::feed::v1::GetActivityPreferencesRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::GetActivityPreferencesRequest& a, const ::tokuly::feed::v1::GetActivityPreferencesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetActivityPreferencesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetActivityPreferencesResponse& out);
inline bool operator==(const ::tokuly::feed::v1::GetActivityPreferencesResponse& a, const ::tokuly::feed::v1::GetActivityPreferencesResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::GetActivityPreferencesResponse& a, const ::tokuly::feed::v1::GetActivityPreferencesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetMapStoryTrayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetMapStoryTrayRequest& out);
inline bool operator==(const ::tokuly::feed::v1::GetMapStoryTrayRequest& a, const ::tokuly::feed::v1::GetMapStoryTrayRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::GetMapStoryTrayRequest& a, const ::tokuly::feed::v1::GetMapStoryTrayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetMapStoryTrayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetMapStoryTrayResponse& out);
inline bool operator==(const ::tokuly::feed::v1::GetMapStoryTrayResponse& a, const ::tokuly::feed::v1::GetMapStoryTrayResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::GetMapStoryTrayResponse& a, const ::tokuly::feed::v1::GetMapStoryTrayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetNewsArticleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetNewsArticleRequest& out);
inline bool operator==(const ::tokuly::feed::v1::GetNewsArticleRequest& a, const ::tokuly::feed::v1::GetNewsArticleRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::GetNewsArticleRequest& a, const ::tokuly::feed::v1::GetNewsArticleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetNewsArticleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetNewsArticleResponse& out);
inline bool operator==(const ::tokuly::feed::v1::GetNewsArticleResponse& a, const ::tokuly::feed::v1::GetNewsArticleResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::GetNewsArticleResponse& a, const ::tokuly::feed::v1::GetNewsArticleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetNewsTrainingConsentRequest& out);
inline bool operator==(const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& a, const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& a, const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetNewsTrainingConsentResponse& out);
inline bool operator==(const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& a, const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& a, const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetRecapRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetRecapRequest& out);
inline bool operator==(const ::tokuly::feed::v1::GetRecapRequest& a, const ::tokuly::feed::v1::GetRecapRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::GetRecapRequest& a, const ::tokuly::feed::v1::GetRecapRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetRecapResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetRecapResponse& out);
inline bool operator==(const ::tokuly::feed::v1::GetRecapResponse& a, const ::tokuly::feed::v1::GetRecapResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::GetRecapResponse& a, const ::tokuly::feed::v1::GetRecapResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListFriendsActivityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListFriendsActivityRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListFriendsActivityRequest& a, const ::tokuly::feed::v1::ListFriendsActivityRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListFriendsActivityRequest& a, const ::tokuly::feed::v1::ListFriendsActivityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListFriendsActivityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListFriendsActivityResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListFriendsActivityResponse& a, const ::tokuly::feed::v1::ListFriendsActivityResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListFriendsActivityResponse& a, const ::tokuly::feed::v1::ListFriendsActivityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListHomeFeedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListHomeFeedRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListHomeFeedRequest& a, const ::tokuly::feed::v1::ListHomeFeedRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListHomeFeedRequest& a, const ::tokuly::feed::v1::ListHomeFeedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListHomeFeedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListHomeFeedResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListHomeFeedResponse& a, const ::tokuly::feed::v1::ListHomeFeedResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListHomeFeedResponse& a, const ::tokuly::feed::v1::ListHomeFeedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListManagedNewsSourcesRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& a, const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& a, const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListManagedNewsSourcesResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& a, const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& a, const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListMapStoriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListMapStoriesRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListMapStoriesRequest& a, const ::tokuly::feed::v1::ListMapStoriesRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListMapStoriesRequest& a, const ::tokuly::feed::v1::ListMapStoriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListMapStoriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListMapStoriesResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListMapStoriesResponse& a, const ::tokuly::feed::v1::ListMapStoriesResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListMapStoriesResponse& a, const ::tokuly::feed::v1::ListMapStoriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListMyActivityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListMyActivityRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListMyActivityRequest& a, const ::tokuly::feed::v1::ListMyActivityRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListMyActivityRequest& a, const ::tokuly::feed::v1::ListMyActivityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListMyActivityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListMyActivityResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListMyActivityResponse& a, const ::tokuly::feed::v1::ListMyActivityResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListMyActivityResponse& a, const ::tokuly::feed::v1::ListMyActivityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListNewsRequest& a, const ::tokuly::feed::v1::ListNewsRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListNewsRequest& a, const ::tokuly::feed::v1::ListNewsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListNewsResponse& a, const ::tokuly::feed::v1::ListNewsResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListNewsResponse& a, const ::tokuly::feed::v1::ListNewsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsSourcesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsSourcesRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListNewsSourcesRequest& a, const ::tokuly::feed::v1::ListNewsSourcesRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListNewsSourcesRequest& a, const ::tokuly::feed::v1::ListNewsSourcesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsSourcesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsSourcesResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListNewsSourcesResponse& a, const ::tokuly::feed::v1::ListNewsSourcesResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListNewsSourcesResponse& a, const ::tokuly::feed::v1::ListNewsSourcesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsTagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsTagsRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListNewsTagsRequest& a, const ::tokuly::feed::v1::ListNewsTagsRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListNewsTagsRequest& a, const ::tokuly::feed::v1::ListNewsTagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsTagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsTagsResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListNewsTagsResponse& a, const ::tokuly::feed::v1::ListNewsTagsResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListNewsTagsResponse& a, const ::tokuly::feed::v1::ListNewsTagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListUserActivityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListUserActivityRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ListUserActivityRequest& a, const ::tokuly::feed::v1::ListUserActivityRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ListUserActivityRequest& a, const ::tokuly::feed::v1::ListUserActivityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListUserActivityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListUserActivityResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ListUserActivityResponse& a, const ::tokuly::feed::v1::ListUserActivityResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ListUserActivityResponse& a, const ::tokuly::feed::v1::ListUserActivityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ManagedNewsSource& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ManagedNewsSource& out);
inline bool operator==(const ::tokuly::feed::v1::ManagedNewsSource& a, const ::tokuly::feed::v1::ManagedNewsSource& b);
inline bool operator!=(const ::tokuly::feed::v1::ManagedNewsSource& a, const ::tokuly::feed::v1::ManagedNewsSource& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MapStoryItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MapStoryItem& out);
inline bool operator==(const ::tokuly::feed::v1::MapStoryItem& a, const ::tokuly::feed::v1::MapStoryItem& b);
inline bool operator!=(const ::tokuly::feed::v1::MapStoryItem& a, const ::tokuly::feed::v1::MapStoryItem& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MapStoryReel& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MapStoryReel& out);
inline bool operator==(const ::tokuly::feed::v1::MapStoryReel& a, const ::tokuly::feed::v1::MapStoryReel& b);
inline bool operator!=(const ::tokuly::feed::v1::MapStoryReel& a, const ::tokuly::feed::v1::MapStoryReel& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MapStoryTrayEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MapStoryTrayEntry& out);
inline bool operator==(const ::tokuly::feed::v1::MapStoryTrayEntry& a, const ::tokuly::feed::v1::MapStoryTrayEntry& b);
inline bool operator!=(const ::tokuly::feed::v1::MapStoryTrayEntry& a, const ::tokuly::feed::v1::MapStoryTrayEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MarkMapStorySeenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MarkMapStorySeenRequest& out);
inline bool operator==(const ::tokuly::feed::v1::MarkMapStorySeenRequest& a, const ::tokuly::feed::v1::MarkMapStorySeenRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::MarkMapStorySeenRequest& a, const ::tokuly::feed::v1::MarkMapStorySeenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MarkMapStorySeenResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MarkMapStorySeenResponse& out);
inline bool operator==(const ::tokuly::feed::v1::MarkMapStorySeenResponse& a, const ::tokuly::feed::v1::MarkMapStorySeenResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::MarkMapStorySeenResponse& a, const ::tokuly::feed::v1::MarkMapStorySeenResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsArticle& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsArticle& out);
inline bool operator==(const ::tokuly::feed::v1::NewsArticle& a, const ::tokuly::feed::v1::NewsArticle& b);
inline bool operator!=(const ::tokuly::feed::v1::NewsArticle& a, const ::tokuly::feed::v1::NewsArticle& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsInterest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsInterest& out);
inline bool operator==(const ::tokuly::feed::v1::NewsInterest& a, const ::tokuly::feed::v1::NewsInterest& b);
inline bool operator!=(const ::tokuly::feed::v1::NewsInterest& a, const ::tokuly::feed::v1::NewsInterest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsSource& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsSource& out);
inline bool operator==(const ::tokuly::feed::v1::NewsSource& a, const ::tokuly::feed::v1::NewsSource& b);
inline bool operator!=(const ::tokuly::feed::v1::NewsSource& a, const ::tokuly::feed::v1::NewsSource& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsTagCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsTagCount& out);
inline bool operator==(const ::tokuly::feed::v1::NewsTagCount& a, const ::tokuly::feed::v1::NewsTagCount& b);
inline bool operator!=(const ::tokuly::feed::v1::NewsTagCount& a, const ::tokuly::feed::v1::NewsTagCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsTagList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsTagList& out);
inline bool operator==(const ::tokuly::feed::v1::NewsTagList& a, const ::tokuly::feed::v1::NewsTagList& b);
inline bool operator!=(const ::tokuly::feed::v1::NewsTagList& a, const ::tokuly::feed::v1::NewsTagList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsTrainingConsent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsTrainingConsent& out);
inline bool operator==(const ::tokuly::feed::v1::NewsTrainingConsent& a, const ::tokuly::feed::v1::NewsTrainingConsent& b);
inline bool operator!=(const ::tokuly::feed::v1::NewsTrainingConsent& a, const ::tokuly::feed::v1::NewsTrainingConsent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::Recap& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::Recap& out);
inline bool operator==(const ::tokuly::feed::v1::Recap& a, const ::tokuly::feed::v1::Recap& b);
inline bool operator!=(const ::tokuly::feed::v1::Recap& a, const ::tokuly::feed::v1::Recap& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecapDay& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapDay& out);
inline bool operator==(const ::tokuly::feed::v1::RecapDay& a, const ::tokuly::feed::v1::RecapDay& b);
inline bool operator!=(const ::tokuly::feed::v1::RecapDay& a, const ::tokuly::feed::v1::RecapDay& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecapFriend& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapFriend& out);
inline bool operator==(const ::tokuly::feed::v1::RecapFriend& a, const ::tokuly::feed::v1::RecapFriend& b);
inline bool operator!=(const ::tokuly::feed::v1::RecapFriend& a, const ::tokuly::feed::v1::RecapFriend& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecapHighlight& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapHighlight& out);
inline bool operator==(const ::tokuly::feed::v1::RecapHighlight& a, const ::tokuly::feed::v1::RecapHighlight& b);
inline bool operator!=(const ::tokuly::feed::v1::RecapHighlight& a, const ::tokuly::feed::v1::RecapHighlight& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecapKindCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapKindCount& out);
inline bool operator==(const ::tokuly::feed::v1::RecapKindCount& a, const ::tokuly::feed::v1::RecapKindCount& b);
inline bool operator!=(const ::tokuly::feed::v1::RecapKindCount& a, const ::tokuly::feed::v1::RecapKindCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecordNewsClickRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecordNewsClickRequest& out);
inline bool operator==(const ::tokuly::feed::v1::RecordNewsClickRequest& a, const ::tokuly::feed::v1::RecordNewsClickRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::RecordNewsClickRequest& a, const ::tokuly::feed::v1::RecordNewsClickRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecordNewsClickResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecordNewsClickResponse& out);
inline bool operator==(const ::tokuly::feed::v1::RecordNewsClickResponse& a, const ::tokuly::feed::v1::RecordNewsClickResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::RecordNewsClickResponse& a, const ::tokuly::feed::v1::RecordNewsClickResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RefreshNewsSourcesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RefreshNewsSourcesRequest& out);
inline bool operator==(const ::tokuly::feed::v1::RefreshNewsSourcesRequest& a, const ::tokuly::feed::v1::RefreshNewsSourcesRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::RefreshNewsSourcesRequest& a, const ::tokuly::feed::v1::RefreshNewsSourcesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RefreshNewsSourcesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RefreshNewsSourcesResponse& out);
inline bool operator==(const ::tokuly::feed::v1::RefreshNewsSourcesResponse& a, const ::tokuly::feed::v1::RefreshNewsSourcesResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::RefreshNewsSourcesResponse& a, const ::tokuly::feed::v1::RefreshNewsSourcesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RemoveNewsArticleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RemoveNewsArticleRequest& out);
inline bool operator==(const ::tokuly::feed::v1::RemoveNewsArticleRequest& a, const ::tokuly::feed::v1::RemoveNewsArticleRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::RemoveNewsArticleRequest& a, const ::tokuly::feed::v1::RemoveNewsArticleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RemoveNewsArticleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RemoveNewsArticleResponse& out);
inline bool operator==(const ::tokuly::feed::v1::RemoveNewsArticleResponse& a, const ::tokuly::feed::v1::RemoveNewsArticleResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::RemoveNewsArticleResponse& a, const ::tokuly::feed::v1::RemoveNewsArticleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ResetNewsInterestsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ResetNewsInterestsRequest& out);
inline bool operator==(const ::tokuly::feed::v1::ResetNewsInterestsRequest& a, const ::tokuly::feed::v1::ResetNewsInterestsRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::ResetNewsInterestsRequest& a, const ::tokuly::feed::v1::ResetNewsInterestsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ResetNewsInterestsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ResetNewsInterestsResponse& out);
inline bool operator==(const ::tokuly::feed::v1::ResetNewsInterestsResponse& a, const ::tokuly::feed::v1::ResetNewsInterestsResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::ResetNewsInterestsResponse& a, const ::tokuly::feed::v1::ResetNewsInterestsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SendNewsFeedbackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SendNewsFeedbackRequest& out);
inline bool operator==(const ::tokuly::feed::v1::SendNewsFeedbackRequest& a, const ::tokuly::feed::v1::SendNewsFeedbackRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::SendNewsFeedbackRequest& a, const ::tokuly::feed::v1::SendNewsFeedbackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SendNewsFeedbackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SendNewsFeedbackResponse& out);
inline bool operator==(const ::tokuly::feed::v1::SendNewsFeedbackResponse& a, const ::tokuly::feed::v1::SendNewsFeedbackResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::SendNewsFeedbackResponse& a, const ::tokuly::feed::v1::SendNewsFeedbackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SetActivityKindVisibilityRequest& out);
inline bool operator==(const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& a, const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& a, const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SetActivityKindVisibilityResponse& out);
inline bool operator==(const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& a, const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& a, const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SetNewsTrainingConsentRequest& out);
inline bool operator==(const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& a, const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& a, const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SetNewsTrainingConsentResponse& out);
inline bool operator==(const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& a, const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& a, const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::UpdateNewsSourceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::UpdateNewsSourceRequest& out);
inline bool operator==(const ::tokuly::feed::v1::UpdateNewsSourceRequest& a, const ::tokuly::feed::v1::UpdateNewsSourceRequest& b);
inline bool operator!=(const ::tokuly::feed::v1::UpdateNewsSourceRequest& a, const ::tokuly::feed::v1::UpdateNewsSourceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::UpdateNewsSourceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::UpdateNewsSourceResponse& out);
inline bool operator==(const ::tokuly::feed::v1::UpdateNewsSourceResponse& a, const ::tokuly::feed::v1::UpdateNewsSourceResponse& b);
inline bool operator!=(const ::tokuly::feed::v1::UpdateNewsSourceResponse& a, const ::tokuly::feed::v1::UpdateNewsSourceResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::ActivityAudience value) {
  switch (value) {
    case ::tokuly::feed::v1::ActivityAudience::ACTIVITY_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("ACTIVITY_AUDIENCE_UNSPECIFIED");
    case ::tokuly::feed::v1::ActivityAudience::ACTIVITY_AUDIENCE_PRIVATE: return ::tokuly::Json("ACTIVITY_AUDIENCE_PRIVATE");
    case ::tokuly::feed::v1::ActivityAudience::ACTIVITY_AUDIENCE_FRIENDS: return ::tokuly::Json("ACTIVITY_AUDIENCE_FRIENDS");
    case ::tokuly::feed::v1::ActivityAudience::ACTIVITY_AUDIENCE_PUBLIC: return ::tokuly::Json("ACTIVITY_AUDIENCE_PUBLIC");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ActivityAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ACTIVITY_AUDIENCE_UNSPECIFIED") { out = ::tokuly::feed::v1::ActivityAudience::ACTIVITY_AUDIENCE_UNSPECIFIED; return; }
    if (name == "ACTIVITY_AUDIENCE_PRIVATE") { out = ::tokuly::feed::v1::ActivityAudience::ACTIVITY_AUDIENCE_PRIVATE; return; }
    if (name == "ACTIVITY_AUDIENCE_FRIENDS") { out = ::tokuly::feed::v1::ActivityAudience::ACTIVITY_AUDIENCE_FRIENDS; return; }
    if (name == "ACTIVITY_AUDIENCE_PUBLIC") { out = ::tokuly::feed::v1::ActivityAudience::ACTIVITY_AUDIENCE_PUBLIC; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::feed::v1::ActivityAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::ActivityCardType value) {
  switch (value) {
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_UNSPECIFIED: return ::tokuly::Json("ACTIVITY_CARD_TYPE_UNSPECIFIED");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_NOTE: return ::tokuly::Json("ACTIVITY_CARD_TYPE_NOTE");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_STORY: return ::tokuly::Json("ACTIVITY_CARD_TYPE_STORY");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_VIDEO: return ::tokuly::Json("ACTIVITY_CARD_TYPE_VIDEO");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_SHORT: return ::tokuly::Json("ACTIVITY_CARD_TYPE_SHORT");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_LIVE: return ::tokuly::Json("ACTIVITY_CARD_TYPE_LIVE");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_CLIP: return ::tokuly::Json("ACTIVITY_CARD_TYPE_CLIP");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_PLAYLIST: return ::tokuly::Json("ACTIVITY_CARD_TYPE_PLAYLIST");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_BUMP: return ::tokuly::Json("ACTIVITY_CARD_TYPE_BUMP");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_FRIENDSHIP: return ::tokuly::Json("ACTIVITY_CARD_TYPE_FRIENDSHIP");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_PLACE: return ::tokuly::Json("ACTIVITY_CARD_TYPE_PLACE");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_REGION: return ::tokuly::Json("ACTIVITY_CARD_TYPE_REGION");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_STAMP_PACK: return ::tokuly::Json("ACTIVITY_CARD_TYPE_STAMP_PACK");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_CHANNEL: return ::tokuly::Json("ACTIVITY_CARD_TYPE_CHANNEL");
    case ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_JOINED: return ::tokuly::Json("ACTIVITY_CARD_TYPE_JOINED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ActivityCardType& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ACTIVITY_CARD_TYPE_UNSPECIFIED") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_UNSPECIFIED; return; }
    if (name == "ACTIVITY_CARD_TYPE_NOTE") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_NOTE; return; }
    if (name == "ACTIVITY_CARD_TYPE_STORY") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_STORY; return; }
    if (name == "ACTIVITY_CARD_TYPE_VIDEO") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_VIDEO; return; }
    if (name == "ACTIVITY_CARD_TYPE_SHORT") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_SHORT; return; }
    if (name == "ACTIVITY_CARD_TYPE_LIVE") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_LIVE; return; }
    if (name == "ACTIVITY_CARD_TYPE_CLIP") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_CLIP; return; }
    if (name == "ACTIVITY_CARD_TYPE_PLAYLIST") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_PLAYLIST; return; }
    if (name == "ACTIVITY_CARD_TYPE_BUMP") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_BUMP; return; }
    if (name == "ACTIVITY_CARD_TYPE_FRIENDSHIP") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_FRIENDSHIP; return; }
    if (name == "ACTIVITY_CARD_TYPE_PLACE") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_PLACE; return; }
    if (name == "ACTIVITY_CARD_TYPE_REGION") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_REGION; return; }
    if (name == "ACTIVITY_CARD_TYPE_STAMP_PACK") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_STAMP_PACK; return; }
    if (name == "ACTIVITY_CARD_TYPE_CHANNEL") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_CHANNEL; return; }
    if (name == "ACTIVITY_CARD_TYPE_JOINED") { out = ::tokuly::feed::v1::ActivityCardType::ACTIVITY_CARD_TYPE_JOINED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::feed::v1::ActivityCardType>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::NewsFeedback value) {
  switch (value) {
    case ::tokuly::feed::v1::NewsFeedback::NEWS_FEEDBACK_UNSPECIFIED: return ::tokuly::Json("NEWS_FEEDBACK_UNSPECIFIED");
    case ::tokuly::feed::v1::NewsFeedback::NEWS_FEEDBACK_MORE: return ::tokuly::Json("NEWS_FEEDBACK_MORE");
    case ::tokuly::feed::v1::NewsFeedback::NEWS_FEEDBACK_LESS: return ::tokuly::Json("NEWS_FEEDBACK_LESS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsFeedback& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "NEWS_FEEDBACK_UNSPECIFIED") { out = ::tokuly::feed::v1::NewsFeedback::NEWS_FEEDBACK_UNSPECIFIED; return; }
    if (name == "NEWS_FEEDBACK_MORE") { out = ::tokuly::feed::v1::NewsFeedback::NEWS_FEEDBACK_MORE; return; }
    if (name == "NEWS_FEEDBACK_LESS") { out = ::tokuly::feed::v1::NewsFeedback::NEWS_FEEDBACK_LESS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::feed::v1::NewsFeedback>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::NewsOrder value) {
  switch (value) {
    case ::tokuly::feed::v1::NewsOrder::NEWS_ORDER_UNSPECIFIED: return ::tokuly::Json("NEWS_ORDER_UNSPECIFIED");
    case ::tokuly::feed::v1::NewsOrder::NEWS_ORDER_RECOMMENDED: return ::tokuly::Json("NEWS_ORDER_RECOMMENDED");
    case ::tokuly::feed::v1::NewsOrder::NEWS_ORDER_LATEST: return ::tokuly::Json("NEWS_ORDER_LATEST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsOrder& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "NEWS_ORDER_UNSPECIFIED") { out = ::tokuly::feed::v1::NewsOrder::NEWS_ORDER_UNSPECIFIED; return; }
    if (name == "NEWS_ORDER_RECOMMENDED") { out = ::tokuly::feed::v1::NewsOrder::NEWS_ORDER_RECOMMENDED; return; }
    if (name == "NEWS_ORDER_LATEST") { out = ::tokuly::feed::v1::NewsOrder::NEWS_ORDER_LATEST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::feed::v1::NewsOrder>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::RecapHighlightType value) {
  switch (value) {
    case ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_UNSPECIFIED: return ::tokuly::Json("RECAP_HIGHLIGHT_TYPE_UNSPECIFIED");
    case ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY: return ::tokuly::Json("RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY");
    case ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_TOP_KIND: return ::tokuly::Json("RECAP_HIGHLIGHT_TYPE_TOP_KIND");
    case ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND: return ::tokuly::Json("RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND");
    case ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS: return ::tokuly::Json("RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS");
    case ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_PLACES: return ::tokuly::Json("RECAP_HIGHLIGHT_TYPE_PLACES");
    case ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_REGIONS: return ::tokuly::Json("RECAP_HIGHLIGHT_TYPE_REGIONS");
    case ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY: return ::tokuly::Json("RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapHighlightType& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RECAP_HIGHLIGHT_TYPE_UNSPECIFIED") { out = ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_UNSPECIFIED; return; }
    if (name == "RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY") { out = ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY; return; }
    if (name == "RECAP_HIGHLIGHT_TYPE_TOP_KIND") { out = ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_TOP_KIND; return; }
    if (name == "RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND") { out = ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND; return; }
    if (name == "RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS") { out = ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS; return; }
    if (name == "RECAP_HIGHLIGHT_TYPE_PLACES") { out = ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_PLACES; return; }
    if (name == "RECAP_HIGHLIGHT_TYPE_REGIONS") { out = ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_REGIONS; return; }
    if (name == "RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY") { out = ::tokuly::feed::v1::RecapHighlightType::RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::feed::v1::RecapHighlightType>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::feed::v1::RecapPeriod value) {
  switch (value) {
    case ::tokuly::feed::v1::RecapPeriod::RECAP_PERIOD_UNSPECIFIED: return ::tokuly::Json("RECAP_PERIOD_UNSPECIFIED");
    case ::tokuly::feed::v1::RecapPeriod::RECAP_PERIOD_MONTH: return ::tokuly::Json("RECAP_PERIOD_MONTH");
    case ::tokuly::feed::v1::RecapPeriod::RECAP_PERIOD_YEAR: return ::tokuly::Json("RECAP_PERIOD_YEAR");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapPeriod& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RECAP_PERIOD_UNSPECIFIED") { out = ::tokuly::feed::v1::RecapPeriod::RECAP_PERIOD_UNSPECIFIED; return; }
    if (name == "RECAP_PERIOD_MONTH") { out = ::tokuly::feed::v1::RecapPeriod::RECAP_PERIOD_MONTH; return; }
    if (name == "RECAP_PERIOD_YEAR") { out = ::tokuly::feed::v1::RecapPeriod::RECAP_PERIOD_YEAR; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::feed::v1::RecapPeriod>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::Activity& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.actor) obj["actor"] = toJsonValue(*value.actor);
  if (!value.kind.empty()) obj["kind"] = toJsonValue(value.kind);
  if (!value.kind_label.empty()) obj["kindLabel"] = toJsonValue(value.kind_label);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.with_users.empty()) obj["withUsers"] = toJsonValue(value.with_users);
  if (!value.summary.empty()) obj["summary"] = toJsonValue(value.summary);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (!value.image_url.empty()) obj["imageUrl"] = toJsonValue(value.image_url);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (!value.data_json.empty()) obj["dataJson"] = toJsonValue(value.data_json);
  if (value.occurred_at.seconds != 0 || value.occurred_at.nanos != 0) obj["occurredAt"] = toJsonValue(value.occurred_at);
  if (value.hidden_from_others != 0) obj["hiddenFromOthers"] = toJsonValue(value.hidden_from_others);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::Activity& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("actor")) fromJsonValue(json["actor"], out.actor);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("kindLabel")) fromJsonValue(json["kindLabel"], out.kind_label);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("withUsers")) fromJsonValue(json["withUsers"], out.with_users);
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("imageUrl")) fromJsonValue(json["imageUrl"], out.image_url);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("dataJson")) fromJsonValue(json["dataJson"], out.data_json);
  if (json.contains("occurredAt")) fromJsonValue(json["occurredAt"], out.occurred_at);
  if (json.contains("hiddenFromOthers")) fromJsonValue(json["hiddenFromOthers"], out.hidden_from_others);
}
inline bool operator==(const ::tokuly::feed::v1::Activity& a, const ::tokuly::feed::v1::Activity& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::Activity& a, const ::tokuly::feed::v1::Activity& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ActivityCard& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.type) != 0) obj["type"] = toJsonValue(value.type);
  if (value.activity) obj["activity"] = toJsonValue(*value.activity);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  if (!value.more.empty()) obj["more"] = toJsonValue(value.more);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ActivityCard& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("type")) fromJsonValue(json["type"], out.type);
  if (json.contains("activity")) fromJsonValue(json["activity"], out.activity);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
  if (json.contains("more")) fromJsonValue(json["more"], out.more);
}
inline bool operator==(const ::tokuly::feed::v1::ActivityCard& a, const ::tokuly::feed::v1::ActivityCard& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ActivityCard& a, const ::tokuly::feed::v1::ActivityCard& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ActivityKindPreference& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.kind.empty()) obj["kind"] = toJsonValue(value.kind);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (value.visible_to_others != 0) obj["visibleToOthers"] = toJsonValue(value.visible_to_others);
  if (value.entry_count != 0) obj["entryCount"] = toJsonValue(value.entry_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ActivityKindPreference& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("visibleToOthers")) fromJsonValue(json["visibleToOthers"], out.visible_to_others);
  if (json.contains("entryCount")) fromJsonValue(json["entryCount"], out.entry_count);
}
inline bool operator==(const ::tokuly::feed::v1::ActivityKindPreference& a, const ::tokuly::feed::v1::ActivityKindPreference& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ActivityKindPreference& a, const ::tokuly::feed::v1::ActivityKindPreference& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ClearActivityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  if (!value.kind_prefix.empty()) obj["kindPrefix"] = toJsonValue(value.kind_prefix);
  if (value.everything != 0) obj["everything"] = toJsonValue(value.everything);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ClearActivityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("kindPrefix")) fromJsonValue(json["kindPrefix"], out.kind_prefix);
  if (json.contains("everything")) fromJsonValue(json["everything"], out.everything);
}
inline bool operator==(const ::tokuly::feed::v1::ClearActivityRequest& a, const ::tokuly::feed::v1::ClearActivityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ClearActivityRequest& a, const ::tokuly::feed::v1::ClearActivityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ClearActivityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.deleted_count != 0) obj["deletedCount"] = toJsonValue(value.deleted_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ClearActivityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deletedCount")) fromJsonValue(json["deletedCount"], out.deleted_count);
}
inline bool operator==(const ::tokuly::feed::v1::ClearActivityResponse& a, const ::tokuly::feed::v1::ClearActivityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ClearActivityResponse& a, const ::tokuly::feed::v1::ClearActivityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::CreateNewsSourceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.feed_url.empty()) obj["feedUrl"] = toJsonValue(value.feed_url);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.site_url.empty()) obj["siteUrl"] = toJsonValue(value.site_url);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (!value.default_tags.empty()) obj["defaultTags"] = toJsonValue(value.default_tags);
  if (value.disabled != 0) obj["disabled"] = toJsonValue(value.disabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::CreateNewsSourceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("feedUrl")) fromJsonValue(json["feedUrl"], out.feed_url);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("siteUrl")) fromJsonValue(json["siteUrl"], out.site_url);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("defaultTags")) fromJsonValue(json["defaultTags"], out.default_tags);
  if (json.contains("disabled")) fromJsonValue(json["disabled"], out.disabled);
}
inline bool operator==(const ::tokuly::feed::v1::CreateNewsSourceRequest& a, const ::tokuly::feed::v1::CreateNewsSourceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::CreateNewsSourceRequest& a, const ::tokuly::feed::v1::CreateNewsSourceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::CreateNewsSourceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.source) obj["source"] = toJsonValue(*value.source);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::CreateNewsSourceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
}
inline bool operator==(const ::tokuly::feed::v1::CreateNewsSourceResponse& a, const ::tokuly::feed::v1::CreateNewsSourceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::CreateNewsSourceResponse& a, const ::tokuly::feed::v1::CreateNewsSourceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::DeleteActivityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.activity_id.empty()) obj["activityId"] = toJsonValue(value.activity_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::DeleteActivityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("activityId")) fromJsonValue(json["activityId"], out.activity_id);
}
inline bool operator==(const ::tokuly::feed::v1::DeleteActivityRequest& a, const ::tokuly::feed::v1::DeleteActivityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::DeleteActivityRequest& a, const ::tokuly::feed::v1::DeleteActivityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::DeleteActivityResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::DeleteActivityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::DeleteActivityResponse& a, const ::tokuly::feed::v1::DeleteActivityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::DeleteActivityResponse& a, const ::tokuly::feed::v1::DeleteActivityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::DeleteNewsSourceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.source_id.empty()) obj["sourceId"] = toJsonValue(value.source_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::DeleteNewsSourceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sourceId")) fromJsonValue(json["sourceId"], out.source_id);
}
inline bool operator==(const ::tokuly::feed::v1::DeleteNewsSourceRequest& a, const ::tokuly::feed::v1::DeleteNewsSourceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::DeleteNewsSourceRequest& a, const ::tokuly::feed::v1::DeleteNewsSourceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::DeleteNewsSourceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::DeleteNewsSourceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::DeleteNewsSourceResponse& a, const ::tokuly::feed::v1::DeleteNewsSourceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::DeleteNewsSourceResponse& a, const ::tokuly::feed::v1::DeleteNewsSourceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetActivityPreferencesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetActivityPreferencesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::GetActivityPreferencesRequest& a, const ::tokuly::feed::v1::GetActivityPreferencesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetActivityPreferencesRequest& a, const ::tokuly::feed::v1::GetActivityPreferencesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetActivityPreferencesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.kinds.empty()) obj["kinds"] = toJsonValue(value.kinds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetActivityPreferencesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kinds")) fromJsonValue(json["kinds"], out.kinds);
}
inline bool operator==(const ::tokuly::feed::v1::GetActivityPreferencesResponse& a, const ::tokuly::feed::v1::GetActivityPreferencesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetActivityPreferencesResponse& a, const ::tokuly::feed::v1::GetActivityPreferencesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetMapStoryTrayRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetMapStoryTrayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::GetMapStoryTrayRequest& a, const ::tokuly::feed::v1::GetMapStoryTrayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetMapStoryTrayRequest& a, const ::tokuly::feed::v1::GetMapStoryTrayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetMapStoryTrayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.unseen_reel_count != 0) obj["unseenReelCount"] = toJsonValue(value.unseen_reel_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetMapStoryTrayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("unseenReelCount")) fromJsonValue(json["unseenReelCount"], out.unseen_reel_count);
}
inline bool operator==(const ::tokuly::feed::v1::GetMapStoryTrayResponse& a, const ::tokuly::feed::v1::GetMapStoryTrayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetMapStoryTrayResponse& a, const ::tokuly::feed::v1::GetMapStoryTrayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetNewsArticleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.article_id.empty()) obj["articleId"] = toJsonValue(value.article_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetNewsArticleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("articleId")) fromJsonValue(json["articleId"], out.article_id);
}
inline bool operator==(const ::tokuly::feed::v1::GetNewsArticleRequest& a, const ::tokuly::feed::v1::GetNewsArticleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetNewsArticleRequest& a, const ::tokuly::feed::v1::GetNewsArticleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetNewsArticleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.article) obj["article"] = toJsonValue(*value.article);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetNewsArticleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("article")) fromJsonValue(json["article"], out.article);
}
inline bool operator==(const ::tokuly::feed::v1::GetNewsArticleResponse& a, const ::tokuly::feed::v1::GetNewsArticleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetNewsArticleResponse& a, const ::tokuly::feed::v1::GetNewsArticleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetNewsTrainingConsentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& a, const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& a, const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.consent) obj["consent"] = toJsonValue(*value.consent);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetNewsTrainingConsentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("consent")) fromJsonValue(json["consent"], out.consent);
}
inline bool operator==(const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& a, const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& a, const ::tokuly::feed::v1::GetNewsTrainingConsentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetRecapRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.period) != 0) obj["period"] = toJsonValue(value.period);
  if (!value.anchor_date.empty()) obj["anchorDate"] = toJsonValue(value.anchor_date);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetRecapRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("anchorDate")) fromJsonValue(json["anchorDate"], out.anchor_date);
}
inline bool operator==(const ::tokuly::feed::v1::GetRecapRequest& a, const ::tokuly::feed::v1::GetRecapRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetRecapRequest& a, const ::tokuly::feed::v1::GetRecapRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::GetRecapResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.recap) obj["recap"] = toJsonValue(*value.recap);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::GetRecapResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("recap")) fromJsonValue(json["recap"], out.recap);
}
inline bool operator==(const ::tokuly::feed::v1::GetRecapResponse& a, const ::tokuly::feed::v1::GetRecapResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::GetRecapResponse& a, const ::tokuly::feed::v1::GetRecapResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListFriendsActivityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.kind_prefix.empty()) obj["kindPrefix"] = toJsonValue(value.kind_prefix);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListFriendsActivityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kindPrefix")) fromJsonValue(json["kindPrefix"], out.kind_prefix);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::feed::v1::ListFriendsActivityRequest& a, const ::tokuly::feed::v1::ListFriendsActivityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListFriendsActivityRequest& a, const ::tokuly::feed::v1::ListFriendsActivityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListFriendsActivityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.cards.empty()) obj["cards"] = toJsonValue(value.cards);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListFriendsActivityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("cards")) fromJsonValue(json["cards"], out.cards);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::feed::v1::ListFriendsActivityResponse& a, const ::tokuly::feed::v1::ListFriendsActivityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListFriendsActivityResponse& a, const ::tokuly::feed::v1::ListFriendsActivityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListHomeFeedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListHomeFeedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::feed::v1::ListHomeFeedRequest& a, const ::tokuly::feed::v1::ListHomeFeedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListHomeFeedRequest& a, const ::tokuly::feed::v1::ListHomeFeedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListHomeFeedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.cards.empty()) obj["cards"] = toJsonValue(value.cards);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListHomeFeedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("cards")) fromJsonValue(json["cards"], out.cards);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::feed::v1::ListHomeFeedResponse& a, const ::tokuly::feed::v1::ListHomeFeedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListHomeFeedResponse& a, const ::tokuly::feed::v1::ListHomeFeedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListManagedNewsSourcesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& a, const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& a, const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sources.empty()) obj["sources"] = toJsonValue(value.sources);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListManagedNewsSourcesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sources")) fromJsonValue(json["sources"], out.sources);
}
inline bool operator==(const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& a, const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& a, const ::tokuly::feed::v1::ListManagedNewsSourcesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListMapStoriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListMapStoriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::feed::v1::ListMapStoriesRequest& a, const ::tokuly::feed::v1::ListMapStoriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListMapStoriesRequest& a, const ::tokuly::feed::v1::ListMapStoriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListMapStoriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reels.empty()) obj["reels"] = toJsonValue(value.reels);
  if (value.my_reel) obj["myReel"] = toJsonValue(*value.my_reel);
  if (value.window_hours != 0) obj["windowHours"] = toJsonValue(value.window_hours);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListMapStoriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reels")) fromJsonValue(json["reels"], out.reels);
  if (json.contains("myReel")) fromJsonValue(json["myReel"], out.my_reel);
  if (json.contains("windowHours")) fromJsonValue(json["windowHours"], out.window_hours);
}
inline bool operator==(const ::tokuly::feed::v1::ListMapStoriesResponse& a, const ::tokuly::feed::v1::ListMapStoriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListMapStoriesResponse& a, const ::tokuly::feed::v1::ListMapStoriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListMyActivityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.kind_prefix.empty()) obj["kindPrefix"] = toJsonValue(value.kind_prefix);
  if (value.from.seconds != 0 || value.from.nanos != 0) obj["from"] = toJsonValue(value.from);
  if (value.to.seconds != 0 || value.to.nanos != 0) obj["to"] = toJsonValue(value.to);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListMyActivityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kindPrefix")) fromJsonValue(json["kindPrefix"], out.kind_prefix);
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::feed::v1::ListMyActivityRequest& a, const ::tokuly::feed::v1::ListMyActivityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListMyActivityRequest& a, const ::tokuly::feed::v1::ListMyActivityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListMyActivityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.activities.empty()) obj["activities"] = toJsonValue(value.activities);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListMyActivityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("activities")) fromJsonValue(json["activities"], out.activities);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::feed::v1::ListMyActivityResponse& a, const ::tokuly::feed::v1::ListMyActivityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListMyActivityResponse& a, const ::tokuly::feed::v1::ListMyActivityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (static_cast<int32_t>(value.order) != 0) obj["order"] = toJsonValue(value.order);
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (!value.source_id.empty()) obj["sourceId"] = toJsonValue(value.source_id);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("order")) fromJsonValue(json["order"], out.order);
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("sourceId")) fromJsonValue(json["sourceId"], out.source_id);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
}
inline bool operator==(const ::tokuly::feed::v1::ListNewsRequest& a, const ::tokuly::feed::v1::ListNewsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListNewsRequest& a, const ::tokuly::feed::v1::ListNewsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.articles.empty()) obj["articles"] = toJsonValue(value.articles);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.recommended != 0) obj["recommended"] = toJsonValue(value.recommended);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("articles")) fromJsonValue(json["articles"], out.articles);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("recommended")) fromJsonValue(json["recommended"], out.recommended);
}
inline bool operator==(const ::tokuly::feed::v1::ListNewsResponse& a, const ::tokuly::feed::v1::ListNewsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListNewsResponse& a, const ::tokuly::feed::v1::ListNewsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsSourcesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsSourcesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::ListNewsSourcesRequest& a, const ::tokuly::feed::v1::ListNewsSourcesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListNewsSourcesRequest& a, const ::tokuly::feed::v1::ListNewsSourcesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsSourcesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sources.empty()) obj["sources"] = toJsonValue(value.sources);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsSourcesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sources")) fromJsonValue(json["sources"], out.sources);
}
inline bool operator==(const ::tokuly::feed::v1::ListNewsSourcesResponse& a, const ::tokuly::feed::v1::ListNewsSourcesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListNewsSourcesResponse& a, const ::tokuly::feed::v1::ListNewsSourcesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsTagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsTagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::feed::v1::ListNewsTagsRequest& a, const ::tokuly::feed::v1::ListNewsTagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListNewsTagsRequest& a, const ::tokuly::feed::v1::ListNewsTagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListNewsTagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.interests.empty()) obj["interests"] = toJsonValue(value.interests);
  if (!value.avoided.empty()) obj["avoided"] = toJsonValue(value.avoided);
  if (!value.popular.empty()) obj["popular"] = toJsonValue(value.popular);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListNewsTagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("interests")) fromJsonValue(json["interests"], out.interests);
  if (json.contains("avoided")) fromJsonValue(json["avoided"], out.avoided);
  if (json.contains("popular")) fromJsonValue(json["popular"], out.popular);
}
inline bool operator==(const ::tokuly::feed::v1::ListNewsTagsResponse& a, const ::tokuly::feed::v1::ListNewsTagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListNewsTagsResponse& a, const ::tokuly::feed::v1::ListNewsTagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListUserActivityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.kind_prefix.empty()) obj["kindPrefix"] = toJsonValue(value.kind_prefix);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListUserActivityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("kindPrefix")) fromJsonValue(json["kindPrefix"], out.kind_prefix);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::feed::v1::ListUserActivityRequest& a, const ::tokuly::feed::v1::ListUserActivityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListUserActivityRequest& a, const ::tokuly::feed::v1::ListUserActivityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ListUserActivityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.activities.empty()) obj["activities"] = toJsonValue(value.activities);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ListUserActivityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("activities")) fromJsonValue(json["activities"], out.activities);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::feed::v1::ListUserActivityResponse& a, const ::tokuly::feed::v1::ListUserActivityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ListUserActivityResponse& a, const ::tokuly::feed::v1::ListUserActivityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ManagedNewsSource& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.feed_url.empty()) obj["feedUrl"] = toJsonValue(value.feed_url);
  if (!value.site_url.empty()) obj["siteUrl"] = toJsonValue(value.site_url);
  if (!value.favicon_url.empty()) obj["faviconUrl"] = toJsonValue(value.favicon_url);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (!value.default_tags.empty()) obj["defaultTags"] = toJsonValue(value.default_tags);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (value.from_config != 0) obj["fromConfig"] = toJsonValue(value.from_config);
  if (value.last_fetched_at.seconds != 0 || value.last_fetched_at.nanos != 0) obj["lastFetchedAt"] = toJsonValue(value.last_fetched_at);
  if (value.last_success_at.seconds != 0 || value.last_success_at.nanos != 0) obj["lastSuccessAt"] = toJsonValue(value.last_success_at);
  if (!value.last_error.empty()) obj["lastError"] = toJsonValue(value.last_error);
  if (value.consecutive_failures != 0) obj["consecutiveFailures"] = toJsonValue(value.consecutive_failures);
  if (value.next_fetch_at.seconds != 0 || value.next_fetch_at.nanos != 0) obj["nextFetchAt"] = toJsonValue(value.next_fetch_at);
  if (value.article_count != 0) obj["articleCount"] = toJsonValue(value.article_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.configured != 0) obj["configured"] = toJsonValue(value.configured);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ManagedNewsSource& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("feedUrl")) fromJsonValue(json["feedUrl"], out.feed_url);
  if (json.contains("siteUrl")) fromJsonValue(json["siteUrl"], out.site_url);
  if (json.contains("faviconUrl")) fromJsonValue(json["faviconUrl"], out.favicon_url);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("defaultTags")) fromJsonValue(json["defaultTags"], out.default_tags);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("fromConfig")) fromJsonValue(json["fromConfig"], out.from_config);
  if (json.contains("lastFetchedAt")) fromJsonValue(json["lastFetchedAt"], out.last_fetched_at);
  if (json.contains("lastSuccessAt")) fromJsonValue(json["lastSuccessAt"], out.last_success_at);
  if (json.contains("lastError")) fromJsonValue(json["lastError"], out.last_error);
  if (json.contains("consecutiveFailures")) fromJsonValue(json["consecutiveFailures"], out.consecutive_failures);
  if (json.contains("nextFetchAt")) fromJsonValue(json["nextFetchAt"], out.next_fetch_at);
  if (json.contains("articleCount")) fromJsonValue(json["articleCount"], out.article_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("configured")) fromJsonValue(json["configured"], out.configured);
}
inline bool operator==(const ::tokuly::feed::v1::ManagedNewsSource& a, const ::tokuly::feed::v1::ManagedNewsSource& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ManagedNewsSource& a, const ::tokuly::feed::v1::ManagedNewsSource& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MapStoryItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.activity) obj["activity"] = toJsonValue(*value.activity);
  if (value.seen != 0) obj["seen"] = toJsonValue(value.seen);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MapStoryItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("activity")) fromJsonValue(json["activity"], out.activity);
  if (json.contains("seen")) fromJsonValue(json["seen"], out.seen);
}
inline bool operator==(const ::tokuly::feed::v1::MapStoryItem& a, const ::tokuly::feed::v1::MapStoryItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::MapStoryItem& a, const ::tokuly::feed::v1::MapStoryItem& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MapStoryReel& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.unseen_count != 0) obj["unseenCount"] = toJsonValue(value.unseen_count);
  if (value.latest_at.seconds != 0 || value.latest_at.nanos != 0) obj["latestAt"] = toJsonValue(value.latest_at);
  if (value.latest_location) obj["latestLocation"] = toJsonValue(*value.latest_location);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MapStoryReel& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("unseenCount")) fromJsonValue(json["unseenCount"], out.unseen_count);
  if (json.contains("latestAt")) fromJsonValue(json["latestAt"], out.latest_at);
  if (json.contains("latestLocation")) fromJsonValue(json["latestLocation"], out.latest_location);
}
inline bool operator==(const ::tokuly::feed::v1::MapStoryReel& a, const ::tokuly::feed::v1::MapStoryReel& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::MapStoryReel& a, const ::tokuly::feed::v1::MapStoryReel& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MapStoryTrayEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.item_count != 0) obj["itemCount"] = toJsonValue(value.item_count);
  if (value.unseen_count != 0) obj["unseenCount"] = toJsonValue(value.unseen_count);
  if (value.latest_at.seconds != 0 || value.latest_at.nanos != 0) obj["latestAt"] = toJsonValue(value.latest_at);
  if (value.latest_location) obj["latestLocation"] = toJsonValue(*value.latest_location);
  if (!value.preview_image_url.empty()) obj["previewImageUrl"] = toJsonValue(value.preview_image_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MapStoryTrayEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("itemCount")) fromJsonValue(json["itemCount"], out.item_count);
  if (json.contains("unseenCount")) fromJsonValue(json["unseenCount"], out.unseen_count);
  if (json.contains("latestAt")) fromJsonValue(json["latestAt"], out.latest_at);
  if (json.contains("latestLocation")) fromJsonValue(json["latestLocation"], out.latest_location);
  if (json.contains("previewImageUrl")) fromJsonValue(json["previewImageUrl"], out.preview_image_url);
}
inline bool operator==(const ::tokuly::feed::v1::MapStoryTrayEntry& a, const ::tokuly::feed::v1::MapStoryTrayEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::MapStoryTrayEntry& a, const ::tokuly::feed::v1::MapStoryTrayEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MarkMapStorySeenRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.activity_ids.empty()) obj["activityIds"] = toJsonValue(value.activity_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MarkMapStorySeenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("activityIds")) fromJsonValue(json["activityIds"], out.activity_ids);
}
inline bool operator==(const ::tokuly::feed::v1::MarkMapStorySeenRequest& a, const ::tokuly::feed::v1::MarkMapStorySeenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::MarkMapStorySeenRequest& a, const ::tokuly::feed::v1::MarkMapStorySeenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::MarkMapStorySeenResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.marked_count != 0) obj["markedCount"] = toJsonValue(value.marked_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::MarkMapStorySeenResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("markedCount")) fromJsonValue(json["markedCount"], out.marked_count);
}
inline bool operator==(const ::tokuly::feed::v1::MarkMapStorySeenResponse& a, const ::tokuly::feed::v1::MarkMapStorySeenResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::MarkMapStorySeenResponse& a, const ::tokuly::feed::v1::MarkMapStorySeenResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsArticle& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.summary.empty()) obj["summary"] = toJsonValue(value.summary);
  if (!value.image_url.empty()) obj["imageUrl"] = toJsonValue(value.image_url);
  if (value.source) obj["source"] = toJsonValue(*value.source);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (value.published_at.seconds != 0 || value.published_at.nanos != 0) obj["publishedAt"] = toJsonValue(value.published_at);
  if (value.random_pick != 0) obj["randomPick"] = toJsonValue(value.random_pick);
  if (value.clicked != 0) obj["clicked"] = toJsonValue(value.clicked);
  if (static_cast<int32_t>(value.feedback) != 0) obj["feedback"] = toJsonValue(value.feedback);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (value.click_count != 0) obj["clickCount"] = toJsonValue(value.click_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsArticle& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("imageUrl")) fromJsonValue(json["imageUrl"], out.image_url);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("publishedAt")) fromJsonValue(json["publishedAt"], out.published_at);
  if (json.contains("randomPick")) fromJsonValue(json["randomPick"], out.random_pick);
  if (json.contains("clicked")) fromJsonValue(json["clicked"], out.clicked);
  if (json.contains("feedback")) fromJsonValue(json["feedback"], out.feedback);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("clickCount")) fromJsonValue(json["clickCount"], out.click_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
}
inline bool operator==(const ::tokuly::feed::v1::NewsArticle& a, const ::tokuly::feed::v1::NewsArticle& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::NewsArticle& a, const ::tokuly::feed::v1::NewsArticle& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsInterest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.score != 0) obj["score"] = toJsonValue(value.score);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsInterest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("score")) fromJsonValue(json["score"], out.score);
}
inline bool operator==(const ::tokuly::feed::v1::NewsInterest& a, const ::tokuly::feed::v1::NewsInterest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::NewsInterest& a, const ::tokuly::feed::v1::NewsInterest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsSource& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.site_url.empty()) obj["siteUrl"] = toJsonValue(value.site_url);
  if (!value.favicon_url.empty()) obj["faviconUrl"] = toJsonValue(value.favicon_url);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsSource& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("siteUrl")) fromJsonValue(json["siteUrl"], out.site_url);
  if (json.contains("faviconUrl")) fromJsonValue(json["faviconUrl"], out.favicon_url);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
}
inline bool operator==(const ::tokuly::feed::v1::NewsSource& a, const ::tokuly::feed::v1::NewsSource& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::NewsSource& a, const ::tokuly::feed::v1::NewsSource& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsTagCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.article_count != 0) obj["articleCount"] = toJsonValue(value.article_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsTagCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("articleCount")) fromJsonValue(json["articleCount"], out.article_count);
}
inline bool operator==(const ::tokuly::feed::v1::NewsTagCount& a, const ::tokuly::feed::v1::NewsTagCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::NewsTagCount& a, const ::tokuly::feed::v1::NewsTagCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsTagList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsTagList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::feed::v1::NewsTagList& a, const ::tokuly::feed::v1::NewsTagList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::NewsTagList& a, const ::tokuly::feed::v1::NewsTagList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::NewsTrainingConsent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::NewsTrainingConsent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
}
inline bool operator==(const ::tokuly::feed::v1::NewsTrainingConsent& a, const ::tokuly::feed::v1::NewsTrainingConsent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::NewsTrainingConsent& a, const ::tokuly::feed::v1::NewsTrainingConsent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::Recap& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.period) != 0) obj["period"] = toJsonValue(value.period);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  if (value.complete != 0) obj["complete"] = toJsonValue(value.complete);
  if (value.activity_count != 0) obj["activityCount"] = toJsonValue(value.activity_count);
  if (value.active_day_count != 0) obj["activeDayCount"] = toJsonValue(value.active_day_count);
  if (!value.kinds.empty()) obj["kinds"] = toJsonValue(value.kinds);
  if (value.bump_count != 0) obj["bumpCount"] = toJsonValue(value.bump_count);
  if (value.most_bumped_friend) obj["mostBumpedFriend"] = toJsonValue(*value.most_bumped_friend);
  if (!value.top_bump_friends.empty()) obj["topBumpFriends"] = toJsonValue(value.top_bump_friends);
  if (value.new_friend_count != 0) obj["newFriendCount"] = toJsonValue(value.new_friend_count);
  if (!value.new_friends.empty()) obj["newFriends"] = toJsonValue(value.new_friends);
  if (value.place_count != 0) obj["placeCount"] = toJsonValue(value.place_count);
  if (!value.place_names.empty()) obj["placeNames"] = toJsonValue(value.place_names);
  if (value.region_count != 0) obj["regionCount"] = toJsonValue(value.region_count);
  if (!value.region_names.empty()) obj["regionNames"] = toJsonValue(value.region_names);
  if (value.area_count != 0) obj["areaCount"] = toJsonValue(value.area_count);
  if (value.busiest_day) obj["busiestDay"] = toJsonValue(*value.busiest_day);
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  if (!value.highlights.empty()) obj["highlights"] = toJsonValue(value.highlights);
  if (value.generated_at.seconds != 0 || value.generated_at.nanos != 0) obj["generatedAt"] = toJsonValue(value.generated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::Recap& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
  if (json.contains("complete")) fromJsonValue(json["complete"], out.complete);
  if (json.contains("activityCount")) fromJsonValue(json["activityCount"], out.activity_count);
  if (json.contains("activeDayCount")) fromJsonValue(json["activeDayCount"], out.active_day_count);
  if (json.contains("kinds")) fromJsonValue(json["kinds"], out.kinds);
  if (json.contains("bumpCount")) fromJsonValue(json["bumpCount"], out.bump_count);
  if (json.contains("mostBumpedFriend")) fromJsonValue(json["mostBumpedFriend"], out.most_bumped_friend);
  if (json.contains("topBumpFriends")) fromJsonValue(json["topBumpFriends"], out.top_bump_friends);
  if (json.contains("newFriendCount")) fromJsonValue(json["newFriendCount"], out.new_friend_count);
  if (json.contains("newFriends")) fromJsonValue(json["newFriends"], out.new_friends);
  if (json.contains("placeCount")) fromJsonValue(json["placeCount"], out.place_count);
  if (json.contains("placeNames")) fromJsonValue(json["placeNames"], out.place_names);
  if (json.contains("regionCount")) fromJsonValue(json["regionCount"], out.region_count);
  if (json.contains("regionNames")) fromJsonValue(json["regionNames"], out.region_names);
  if (json.contains("areaCount")) fromJsonValue(json["areaCount"], out.area_count);
  if (json.contains("busiestDay")) fromJsonValue(json["busiestDay"], out.busiest_day);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("highlights")) fromJsonValue(json["highlights"], out.highlights);
  if (json.contains("generatedAt")) fromJsonValue(json["generatedAt"], out.generated_at);
}
inline bool operator==(const ::tokuly::feed::v1::Recap& a, const ::tokuly::feed::v1::Recap& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::Recap& a, const ::tokuly::feed::v1::Recap& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecapDay& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapDay& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::feed::v1::RecapDay& a, const ::tokuly::feed::v1::RecapDay& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RecapDay& a, const ::tokuly::feed::v1::RecapDay& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecapFriend& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapFriend& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::feed::v1::RecapFriend& a, const ::tokuly::feed::v1::RecapFriend& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RecapFriend& a, const ::tokuly::feed::v1::RecapFriend& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecapHighlight& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.type) != 0) obj["type"] = toJsonValue(value.type);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.value != 0) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapHighlight& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("type")) fromJsonValue(json["type"], out.type);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::feed::v1::RecapHighlight& a, const ::tokuly::feed::v1::RecapHighlight& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RecapHighlight& a, const ::tokuly::feed::v1::RecapHighlight& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecapKindCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.kind.empty()) obj["kind"] = toJsonValue(value.kind);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecapKindCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::feed::v1::RecapKindCount& a, const ::tokuly::feed::v1::RecapKindCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RecapKindCount& a, const ::tokuly::feed::v1::RecapKindCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecordNewsClickRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.article_id.empty()) obj["articleId"] = toJsonValue(value.article_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecordNewsClickRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("articleId")) fromJsonValue(json["articleId"], out.article_id);
}
inline bool operator==(const ::tokuly::feed::v1::RecordNewsClickRequest& a, const ::tokuly::feed::v1::RecordNewsClickRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RecordNewsClickRequest& a, const ::tokuly::feed::v1::RecordNewsClickRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RecordNewsClickResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RecordNewsClickResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::RecordNewsClickResponse& a, const ::tokuly::feed::v1::RecordNewsClickResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RecordNewsClickResponse& a, const ::tokuly::feed::v1::RecordNewsClickResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RefreshNewsSourcesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.source_id.empty()) obj["sourceId"] = toJsonValue(value.source_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RefreshNewsSourcesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sourceId")) fromJsonValue(json["sourceId"], out.source_id);
}
inline bool operator==(const ::tokuly::feed::v1::RefreshNewsSourcesRequest& a, const ::tokuly::feed::v1::RefreshNewsSourcesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RefreshNewsSourcesRequest& a, const ::tokuly::feed::v1::RefreshNewsSourcesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RefreshNewsSourcesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.queued_count != 0) obj["queuedCount"] = toJsonValue(value.queued_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RefreshNewsSourcesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("queuedCount")) fromJsonValue(json["queuedCount"], out.queued_count);
}
inline bool operator==(const ::tokuly::feed::v1::RefreshNewsSourcesResponse& a, const ::tokuly::feed::v1::RefreshNewsSourcesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RefreshNewsSourcesResponse& a, const ::tokuly::feed::v1::RefreshNewsSourcesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RemoveNewsArticleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.article_id.empty()) obj["articleId"] = toJsonValue(value.article_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RemoveNewsArticleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("articleId")) fromJsonValue(json["articleId"], out.article_id);
}
inline bool operator==(const ::tokuly::feed::v1::RemoveNewsArticleRequest& a, const ::tokuly::feed::v1::RemoveNewsArticleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RemoveNewsArticleRequest& a, const ::tokuly::feed::v1::RemoveNewsArticleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::RemoveNewsArticleResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::RemoveNewsArticleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::RemoveNewsArticleResponse& a, const ::tokuly::feed::v1::RemoveNewsArticleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::RemoveNewsArticleResponse& a, const ::tokuly::feed::v1::RemoveNewsArticleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ResetNewsInterestsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clear_history != 0) obj["clearHistory"] = toJsonValue(value.clear_history);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ResetNewsInterestsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clearHistory")) fromJsonValue(json["clearHistory"], out.clear_history);
}
inline bool operator==(const ::tokuly::feed::v1::ResetNewsInterestsRequest& a, const ::tokuly::feed::v1::ResetNewsInterestsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ResetNewsInterestsRequest& a, const ::tokuly::feed::v1::ResetNewsInterestsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::ResetNewsInterestsResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::ResetNewsInterestsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::ResetNewsInterestsResponse& a, const ::tokuly::feed::v1::ResetNewsInterestsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::ResetNewsInterestsResponse& a, const ::tokuly::feed::v1::ResetNewsInterestsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SendNewsFeedbackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.article_id.empty()) obj["articleId"] = toJsonValue(value.article_id);
  if (static_cast<int32_t>(value.feedback) != 0) obj["feedback"] = toJsonValue(value.feedback);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SendNewsFeedbackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("articleId")) fromJsonValue(json["articleId"], out.article_id);
  if (json.contains("feedback")) fromJsonValue(json["feedback"], out.feedback);
}
inline bool operator==(const ::tokuly::feed::v1::SendNewsFeedbackRequest& a, const ::tokuly::feed::v1::SendNewsFeedbackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::SendNewsFeedbackRequest& a, const ::tokuly::feed::v1::SendNewsFeedbackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SendNewsFeedbackResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SendNewsFeedbackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::feed::v1::SendNewsFeedbackResponse& a, const ::tokuly::feed::v1::SendNewsFeedbackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::SendNewsFeedbackResponse& a, const ::tokuly::feed::v1::SendNewsFeedbackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.kind.empty()) obj["kind"] = toJsonValue(value.kind);
  if (value.visible_to_others != 0) obj["visibleToOthers"] = toJsonValue(value.visible_to_others);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SetActivityKindVisibilityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("visibleToOthers")) fromJsonValue(json["visibleToOthers"], out.visible_to_others);
}
inline bool operator==(const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& a, const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& a, const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.kinds.empty()) obj["kinds"] = toJsonValue(value.kinds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SetActivityKindVisibilityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kinds")) fromJsonValue(json["kinds"], out.kinds);
}
inline bool operator==(const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& a, const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& a, const ::tokuly::feed::v1::SetActivityKindVisibilityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled) obj["enabled"] = toJsonValue(*value.enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SetNewsTrainingConsentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
}
inline bool operator==(const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& a, const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& a, const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.consent) obj["consent"] = toJsonValue(*value.consent);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::SetNewsTrainingConsentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("consent")) fromJsonValue(json["consent"], out.consent);
}
inline bool operator==(const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& a, const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& a, const ::tokuly::feed::v1::SetNewsTrainingConsentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::UpdateNewsSourceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.source_id.empty()) obj["sourceId"] = toJsonValue(value.source_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.feed_url) obj["feedUrl"] = toJsonValue(*value.feed_url);
  if (value.site_url) obj["siteUrl"] = toJsonValue(*value.site_url);
  if (value.language) obj["language"] = toJsonValue(*value.language);
  if (value.default_tags) obj["defaultTags"] = toJsonValue(*value.default_tags);
  if (value.enabled) obj["enabled"] = toJsonValue(*value.enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::UpdateNewsSourceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sourceId")) fromJsonValue(json["sourceId"], out.source_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("feedUrl")) fromJsonValue(json["feedUrl"], out.feed_url);
  if (json.contains("siteUrl")) fromJsonValue(json["siteUrl"], out.site_url);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("defaultTags")) fromJsonValue(json["defaultTags"], out.default_tags);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
}
inline bool operator==(const ::tokuly::feed::v1::UpdateNewsSourceRequest& a, const ::tokuly::feed::v1::UpdateNewsSourceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::UpdateNewsSourceRequest& a, const ::tokuly::feed::v1::UpdateNewsSourceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::feed::v1::UpdateNewsSourceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.source) obj["source"] = toJsonValue(*value.source);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::feed::v1::UpdateNewsSourceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
}
inline bool operator==(const ::tokuly::feed::v1::UpdateNewsSourceResponse& a, const ::tokuly::feed::v1::UpdateNewsSourceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::feed::v1::UpdateNewsSourceResponse& a, const ::tokuly::feed::v1::UpdateNewsSourceResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace feed
}  // namespace tokuly

