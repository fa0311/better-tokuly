// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/video/v1/video.proto), generator cpp-generate/1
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
namespace video {
namespace v1 {
struct AddPlaylistItemRequest;
struct AddPlaylistItemResponse;
struct AddSubtitleRequest;
struct AddSubtitleResponse;
struct AnalyticsTotals;
struct BatchGetVideosRequest;
struct BatchGetVideosResponse;
struct Channel;
struct ChannelLink;
struct ChannelLinkList;
struct ChannelSection;
struct ChannelViewerState;
struct Chapter;
struct ChapterList;
struct CheckChannelHandleRequest;
struct CheckChannelHandleResponse;
struct ClearWatchHistoryRequest;
struct ClearWatchHistoryResponse;
struct CreateChannelRequest;
struct CreateChannelResponse;
struct CreatePartyRequest;
struct CreatePartyResponse;
struct CreatePlaylistRequest;
struct CreatePlaylistResponse;
struct CreateVideoRequest;
struct CreateVideoResponse;
struct DailyAnalytics;
struct DateRange;
struct DeleteChannelRequest;
struct DeleteChannelResponse;
struct DeletePlaylistRequest;
struct DeletePlaylistResponse;
struct DeleteSubtitleRequest;
struct DeleteSubtitleResponse;
struct DeleteVideoRequest;
struct DeleteVideoResponse;
struct EndPartyRequest;
struct EndPartyResponse;
struct GetChannelAnalyticsRequest;
struct GetChannelAnalyticsResponse;
struct GetChannelPageRequest;
struct GetChannelPageResponse;
struct GetChannelRequest;
struct GetChannelResponse;
struct GetHomeFeedRequest;
struct GetHomeFeedResponse;
struct GetPartyRequest;
struct GetPartyResponse;
struct GetPlaylistRequest;
struct GetPlaylistResponse;
struct GetRealtimeAnalyticsRequest;
struct GetRealtimeAnalyticsResponse;
struct GetSubscriptionsFeedRequest;
struct GetSubscriptionsFeedResponse;
struct GetVideoAnalyticsRequest;
struct GetVideoAnalyticsResponse;
struct GetVideoRequest;
struct GetVideoResponse;
struct GetWatchHistorySettingsRequest;
struct GetWatchHistorySettingsResponse;
struct HeartbeatPartyRequest;
struct HeartbeatPartyResponse;
struct InviteToPartyRequest;
struct InviteToPartyResponse;
struct JoinPartyRequest;
struct JoinPartyResponse;
struct LeavePartyRequest;
struct LeavePartyResponse;
struct ListChannelPlaylistsRequest;
struct ListChannelPlaylistsResponse;
struct ListChannelVideosRequest;
struct ListChannelVideosResponse;
struct ListMyChannelsRequest;
struct ListMyChannelsResponse;
struct ListMyPlaylistsRequest;
struct ListMyPlaylistsResponse;
struct ListPlaylistItemsRequest;
struct ListPlaylistItemsResponse;
struct ListRecommendedChannelsRequest;
struct ListRecommendedChannelsResponse;
struct ListRelatedVideosRequest;
struct ListRelatedVideosResponse;
struct ListStudioVideosRequest;
struct ListStudioVideosResponse;
struct ListSubscribersRequest;
struct ListSubscribersResponse;
struct ListSubscriptionsRequest;
struct ListSubscriptionsResponse;
struct ListSubtitlesRequest;
struct ListSubtitlesResponse;
struct ListTrendingRequest;
struct ListTrendingResponse;
struct ListWatchHistoryRequest;
struct ListWatchHistoryResponse;
struct MarkNotInterestedRequest;
struct MarkNotInterestedResponse;
struct MovePlaylistItemRequest;
struct MovePlaylistItemResponse;
struct Party;
struct PartyEnded;
struct PartyMember;
struct PartyMemberLeft;
struct PartyMessage;
struct PartyPlayback;
struct PartySession;
struct Playlist;
struct PlaylistItem;
struct PreviewPartyRequest;
struct PreviewPartyResponse;
struct PublishVideoRequest;
struct PublishVideoResponse;
struct RateVideoRequest;
struct RateVideoResponse;
struct RemovePartyMemberRequest;
struct RemovePartyMemberResponse;
struct RemovePlaylistItemRequest;
struct RemovePlaylistItemResponse;
struct RemoveWatchHistoryItemRequest;
struct RemoveWatchHistoryItemResponse;
struct ReportPlaybackRequest;
struct ReportPlaybackResponse;
struct SendPartyMessageRequest;
struct SendPartyMessageResponse;
struct SetDefaultChannelRequest;
struct SetDefaultChannelResponse;
struct SetPartyMemberRoleRequest;
struct SetPartyMemberRoleResponse;
struct SetPartyPlaybackRequest;
struct SetPartyPlaybackResponse;
struct SetPartyVideoRequest;
struct SetPartyVideoResponse;
struct SetWatchHistoryPausedRequest;
struct SetWatchHistoryPausedResponse;
struct StartPlaybackRequest;
struct StartPlaybackResponse;
struct SubscribeRequest;
struct SubscribeResponse;
struct Subscriber;
struct Subscription;
struct SubtitleTrack;
struct SuggestGamesRequest;
struct SuggestGamesResponse;
struct TagList;
struct TrafficSourceStats;
struct UndoNotInterestedRequest;
struct UndoNotInterestedResponse;
struct UnpublishVideoRequest;
struct UnpublishVideoResponse;
struct UnsubscribeRequest;
struct UnsubscribeResponse;
struct UpdateChannelRequest;
struct UpdateChannelResponse;
struct UpdatePartyRequest;
struct UpdatePartyResponse;
struct UpdatePlaylistRequest;
struct UpdatePlaylistResponse;
struct UpdateSubtitleRequest;
struct UpdateSubtitleResponse;
struct UpdateVideoRequest;
struct UpdateVideoResponse;
struct Video;
struct VideoEvent;
struct VideoStats;
struct VideoStudioInfo;
struct VideoSummary;
struct VideoViewerState;
struct WatchHistoryItem;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class ChannelSectionKind : int32_t {
  CHANNEL_SECTION_KIND_UNSPECIFIED = 0,
  CHANNEL_SECTION_KIND_TRAILER = 1,
  CHANNEL_SECTION_KIND_LATEST = 2,
  CHANNEL_SECTION_KIND_POPULAR = 3,
  CHANNEL_SECTION_KIND_LIVE_ARCHIVES = 4,
  CHANNEL_SECTION_KIND_PLAYLISTS = 5,
};

enum class ChannelVideoSort : int32_t {
  CHANNEL_VIDEO_SORT_UNSPECIFIED = 0,
  CHANNEL_VIDEO_SORT_NEWEST = 1,
  CHANNEL_VIDEO_SORT_POPULAR = 2,
  CHANNEL_VIDEO_SORT_OLDEST = 3,
};

enum class NotificationLevel : int32_t {
  NOTIFICATION_LEVEL_UNSPECIFIED = 0,
  NOTIFICATION_LEVEL_NONE = 1,
  NOTIFICATION_LEVEL_PERSONALIZED = 2,
  NOTIFICATION_LEVEL_ALL = 3,
};

enum class PartyEndReason : int32_t {
  PARTY_END_REASON_UNSPECIFIED = 0,
  PARTY_END_REASON_ENDED_BY_HOST = 1,
  PARTY_END_REASON_EMPTY = 2,
  PARTY_END_REASON_EXPIRED = 3,
  PARTY_END_REASON_VIDEO_UNAVAILABLE = 4,
};

enum class PartyLeaveReason : int32_t {
  PARTY_LEAVE_REASON_UNSPECIFIED = 0,
  PARTY_LEAVE_REASON_LEFT = 1,
  PARTY_LEAVE_REASON_REMOVED = 2,
  PARTY_LEAVE_REASON_TIMED_OUT = 3,
};

enum class PartyRole : int32_t {
  PARTY_ROLE_UNSPECIFIED = 0,
  PARTY_ROLE_HOST = 1,
  PARTY_ROLE_COHOST = 2,
  PARTY_ROLE_MEMBER = 3,
};

enum class PlaybackBlock : int32_t {
  PLAYBACK_BLOCK_UNSPECIFIED = 0,
  PLAYBACK_BLOCK_SIGN_IN_REQUIRED = 1,
  PLAYBACK_BLOCK_AGE_RESTRICTED = 2,
  PLAYBACK_BLOCK_NOT_READY = 3,
};

enum class PlaylistKind : int32_t {
  PLAYLIST_KIND_UNSPECIFIED = 0,
  PLAYLIST_KIND_CUSTOM = 1,
  PLAYLIST_KIND_WATCH_LATER = 2,
  PLAYLIST_KIND_LIKED = 3,
};

enum class ProcessingState : int32_t {
  PROCESSING_STATE_UNSPECIFIED = 0,
  PROCESSING_STATE_PROCESSING = 1,
  PROCESSING_STATE_READY = 2,
  PROCESSING_STATE_FAILED = 3,
};

enum class Rating : int32_t {
  RATING_UNSPECIFIED = 0,
  RATING_NONE = 1,
  RATING_LIKE = 2,
  RATING_DISLIKE = 3,
};

enum class SubtitleFormat : int32_t {
  SUBTITLE_FORMAT_UNSPECIFIED = 0,
  SUBTITLE_FORMAT_VTT = 1,
  SUBTITLE_FORMAT_SRT = 2,
};

enum class TrafficSource : int32_t {
  TRAFFIC_SOURCE_UNSPECIFIED = 0,
  TRAFFIC_SOURCE_DIRECT = 1,
  TRAFFIC_SOURCE_HOME = 2,
  TRAFFIC_SOURCE_SUBSCRIPTIONS = 3,
  TRAFFIC_SOURCE_TRENDING = 4,
  TRAFFIC_SOURCE_RELATED = 5,
  TRAFFIC_SOURCE_SEARCH = 6,
  TRAFFIC_SOURCE_CHANNEL = 7,
  TRAFFIC_SOURCE_PLAYLIST = 8,
  TRAFFIC_SOURCE_NOTIFICATION = 9,
  TRAFFIC_SOURCE_FRIENDS = 10,
  TRAFFIC_SOURCE_WATCH_PARTY = 11,
  TRAFFIC_SOURCE_EXTERNAL = 12,
  TRAFFIC_SOURCE_HISTORY = 13,
};

enum class VideoCategory : int32_t {
  VIDEO_CATEGORY_UNSPECIFIED = 0,
  VIDEO_CATEGORY_GAMING = 1,
  VIDEO_CATEGORY_TALK = 2,
  VIDEO_CATEGORY_MUSIC = 3,
  VIDEO_CATEGORY_ENTERTAINMENT = 4,
  VIDEO_CATEGORY_DAILY_LIFE = 5,
  VIDEO_CATEGORY_TRAVEL = 6,
  VIDEO_CATEGORY_FOOD = 7,
  VIDEO_CATEGORY_SPORTS = 8,
  VIDEO_CATEGORY_EDUCATION = 9,
  VIDEO_CATEGORY_TECH = 10,
  VIDEO_CATEGORY_ART = 11,
  VIDEO_CATEGORY_PETS = 12,
  VIDEO_CATEGORY_NEWS = 13,
  VIDEO_CATEGORY_OTHER = 14,
};

enum class VideoOrigin : int32_t {
  VIDEO_ORIGIN_UNSPECIFIED = 0,
  VIDEO_ORIGIN_UPLOAD = 1,
  VIDEO_ORIGIN_LIVE_ARCHIVE = 2,
};

enum class VideoStatus : int32_t {
  VIDEO_STATUS_UNSPECIFIED = 0,
  VIDEO_STATUS_DRAFT = 1,
  VIDEO_STATUS_SCHEDULED = 2,
  VIDEO_STATUS_PUBLISHED = 3,
};

struct AddPlaylistItemRequest {
  std::string playlist_id{};
  std::string video_id{};
};

struct AddPlaylistItemResponse {
  std::unique_ptr<::tokuly::video::v1::Playlist> playlist;
};

struct AddSubtitleRequest {
  std::string video_id{};
  std::string language{};
  std::string label{};
  bool is_default{};
  struct Oneof_source_asset_id { std::string value; };
  struct Oneof_source_content { std::string value; };
  enum class SourceCase { kNone = 0, kAssetId, kContent };
  std::variant<std::monostate, Oneof_source_asset_id, Oneof_source_content> source;
  SourceCase source_case() const {
    if (std::holds_alternative<Oneof_source_asset_id>(source)) return SourceCase::kAssetId;
    if (std::holds_alternative<Oneof_source_content>(source)) return SourceCase::kContent;
    return SourceCase::kNone;
  }
};

struct AddSubtitleResponse {
  std::unique_ptr<::tokuly::video::v1::SubtitleTrack> subtitle;
};

struct AnalyticsTotals {
  int64_t views{};
  int64_t unique_viewers{};
  double watch_time_seconds{};
  double average_view_duration_seconds{};
  int64_t subscribers_gained{};
  int64_t subscribers_lost{};
  int64_t likes{};
  int64_t dislikes{};
};

struct BatchGetVideosRequest {
  std::vector<std::string> video_ids;
};

struct BatchGetVideosResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoSummary>> videos;
};

struct Channel {
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> summary;
  std::string description{};
  std::unique_ptr<::tokuly::common::v1::Image> banner;
  std::vector<std::unique_ptr<::tokuly::video::v1::ChannelLink>> links;
  int64_t video_count{};
  int64_t view_count{};
  ::tokuly::Timestamp created_at{};
  std::string trailer_video_id{};
  std::unique_ptr<::tokuly::video::v1::ChannelViewerState> viewer;
};

struct ChannelLink {
  std::string title{};
  std::string url{};
};

struct ChannelLinkList {
  std::vector<std::unique_ptr<::tokuly::video::v1::ChannelLink>> links;
};

struct ChannelSection {
  ::tokuly::video::v1::ChannelSectionKind kind{};
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoSummary>> videos;
  std::vector<std::unique_ptr<::tokuly::video::v1::Playlist>> playlists;
};

struct ChannelViewerState {
  bool is_owner{};
  bool subscribed{};
  ::tokuly::video::v1::NotificationLevel notification_level{};
  ::tokuly::Timestamp subscribed_at{};
  bool is_default{};
};

struct Chapter {
  double start_seconds{};
  std::string title{};
};

struct ChapterList {
  std::vector<std::unique_ptr<::tokuly::video::v1::Chapter>> chapters;
};

struct CheckChannelHandleRequest {
  std::string handle{};
};

struct CheckChannelHandleResponse {
  bool available{};
  std::string normalized{};
  std::string reason{};
};

struct ClearWatchHistoryRequest {
};

struct ClearWatchHistoryResponse {
};

struct CreateChannelRequest {
  std::string handle{};
  std::string name{};
  std::string description{};
  std::string icon_asset_id{};
  std::string banner_asset_id{};
  std::vector<std::unique_ptr<::tokuly::video::v1::ChannelLink>> links;
};

struct CreateChannelResponse {
  std::unique_ptr<::tokuly::video::v1::Channel> channel;
};

struct CreatePartyRequest {
  std::string video_id{};
  std::string playlist_id{};
  std::optional<bool> allow_guests;
  double position_seconds{};
};

struct CreatePartyResponse {
  std::unique_ptr<::tokuly::video::v1::PartySession> session;
};

struct CreatePlaylistRequest {
  std::string title{};
  std::string description{};
  ::tokuly::common::v1::Visibility visibility{};
  std::string channel_id{};
  std::string video_id{};
};

struct CreatePlaylistResponse {
  std::unique_ptr<::tokuly::video::v1::Playlist> playlist;
};

struct CreateVideoRequest {
  std::string channel_id{};
  std::string asset_id{};
  std::string title{};
  std::string description{};
  std::vector<std::string> tags;
  ::tokuly::video::v1::VideoCategory category{};
  std::string game{};
  ::tokuly::common::v1::Visibility visibility{};
  bool age_restricted{};
  std::optional<bool> comments_enabled;
  std::optional<bool> notify_subscribers;
  std::string thumbnail_asset_id{};
  std::vector<std::unique_ptr<::tokuly::video::v1::Chapter>> chapters;
  bool allow_link{};
  std::string circle_id{};
};

struct CreateVideoResponse {
  std::unique_ptr<::tokuly::video::v1::Video> video;
};

struct DailyAnalytics {
  std::string date{};
  int64_t views{};
  int64_t unique_viewers{};
  double watch_time_seconds{};
  int64_t subscribers_gained{};
  int64_t subscribers_lost{};
};

struct DateRange {
  std::string start_date{};
  std::string end_date{};
  std::string time_zone{};
};

struct DeleteChannelRequest {
  std::string channel_id{};
};

struct DeleteChannelResponse {
};

struct DeletePlaylistRequest {
  std::string playlist_id{};
};

struct DeletePlaylistResponse {
};

struct DeleteSubtitleRequest {
  std::string subtitle_id{};
};

struct DeleteSubtitleResponse {
};

struct DeleteVideoRequest {
  std::string video_id{};
};

struct DeleteVideoResponse {
};

struct EndPartyRequest {
  std::string party_id{};
};

struct EndPartyResponse {
};

struct GetChannelAnalyticsRequest {
  std::string channel_id{};
  std::unique_ptr<::tokuly::video::v1::DateRange> range;
};

struct GetChannelAnalyticsResponse {
  std::unique_ptr<::tokuly::video::v1::AnalyticsTotals> totals;
  std::vector<std::unique_ptr<::tokuly::video::v1::DailyAnalytics>> daily;
  std::vector<std::unique_ptr<::tokuly::video::v1::TrafficSourceStats>> traffic_sources;
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoStats>> top_videos;
  int64_t subscriber_count{};
};

struct GetChannelPageRequest {
  std::string channel_id{};
};

struct GetChannelPageResponse {
  std::unique_ptr<::tokuly::video::v1::Channel> channel;
  std::vector<std::unique_ptr<::tokuly::video::v1::ChannelSection>> sections;
};

struct GetChannelRequest {
  std::string channel_id{};
};

struct GetChannelResponse {
  std::unique_ptr<::tokuly::video::v1::Channel> channel;
};

struct GetHomeFeedRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetHomeFeedResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoSummary>> videos;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetPartyRequest {
  std::string party_id{};
  std::string guest_token{};
};

struct GetPartyResponse {
  std::unique_ptr<::tokuly::video::v1::PartySession> session;
};

struct GetPlaylistRequest {
  std::string playlist_id{};
};

struct GetPlaylistResponse {
  std::unique_ptr<::tokuly::video::v1::Playlist> playlist;
};

struct GetRealtimeAnalyticsRequest {
  struct Oneof_target_channel_id { std::string value; };
  struct Oneof_target_video_id { std::string value; };
  enum class TargetCase { kNone = 0, kChannelId, kVideoId };
  std::variant<std::monostate, Oneof_target_channel_id, Oneof_target_video_id> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_channel_id>(target)) return TargetCase::kChannelId;
    if (std::holds_alternative<Oneof_target_video_id>(target)) return TargetCase::kVideoId;
    return TargetCase::kNone;
  }
};

struct GetRealtimeAnalyticsResponse {
  std::vector<int64_t> views_per_hour;
  std::vector<int64_t> views_per_minute;
  int64_t views_last_48_hours{};
  int64_t views_last_60_minutes{};
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoStats>> top_videos;
};

struct GetSubscriptionsFeedRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetSubscriptionsFeedResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoSummary>> videos;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetVideoAnalyticsRequest {
  std::string video_id{};
  std::unique_ptr<::tokuly::video::v1::DateRange> range;
};

struct GetVideoAnalyticsResponse {
  std::unique_ptr<::tokuly::video::v1::AnalyticsTotals> totals;
  std::vector<std::unique_ptr<::tokuly::video::v1::DailyAnalytics>> daily;
  std::vector<std::unique_ptr<::tokuly::video::v1::TrafficSourceStats>> traffic_sources;
  std::vector<double> retention;
};

struct GetVideoRequest {
  std::string video_id{};
};

struct GetVideoResponse {
  std::unique_ptr<::tokuly::video::v1::Video> video;
};

struct GetWatchHistorySettingsRequest {
};

struct GetWatchHistorySettingsResponse {
  bool paused{};
};

struct HeartbeatPartyRequest {
  std::string party_id{};
  std::string guest_token{};
};

struct HeartbeatPartyResponse {
  std::unique_ptr<::tokuly::video::v1::PartyPlayback> playback;
  ::tokuly::Timestamp server_time{};
  int32_t member_count{};
};

struct InviteToPartyRequest {
  std::string party_id{};
  std::vector<std::string> user_ids;
};

struct InviteToPartyResponse {
};

struct JoinPartyRequest {
  std::string code{};
  std::string guest_name{};
  std::string guest_token{};
};

struct JoinPartyResponse {
  std::unique_ptr<::tokuly::video::v1::PartySession> session;
};

struct LeavePartyRequest {
  std::string party_id{};
  std::string guest_token{};
};

struct LeavePartyResponse {
};

struct ListChannelPlaylistsRequest {
  std::string channel_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListChannelPlaylistsResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::Playlist>> playlists;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListChannelVideosRequest {
  std::string channel_id{};
  ::tokuly::video::v1::ChannelVideoSort sort{};
  ::tokuly::video::v1::VideoOrigin origin{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListChannelVideosResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoSummary>> videos;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMyChannelsRequest {
};

struct ListMyChannelsResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::Channel>> channels;
  int32_t max_channels{};
};

struct ListMyPlaylistsRequest {
  std::string contains_video_id{};
};

struct ListMyPlaylistsResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::Playlist>> playlists;
};

struct ListPlaylistItemsRequest {
  std::string playlist_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPlaylistItemsResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::PlaylistItem>> items;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListRecommendedChannelsRequest {
  int32_t limit{};
};

struct ListRecommendedChannelsResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::ChannelSummary>> channels;
};

struct ListRelatedVideosRequest {
  std::string video_id{};
  int32_t limit{};
};

struct ListRelatedVideosResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoSummary>> videos;
};

struct ListStudioVideosRequest {
  std::string channel_id{};
  ::tokuly::video::v1::VideoStatus status{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListStudioVideosResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoSummary>> videos;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListSubscribersRequest {
  std::string channel_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSubscribersResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::Subscriber>> subscribers;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int64_t subscriber_count{};
};

struct ListSubscriptionsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSubscriptionsResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::Subscription>> subscriptions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListSubtitlesRequest {
  std::string video_id{};
};

struct ListSubtitlesResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::SubtitleTrack>> subtitles;
};

struct ListTrendingRequest {
  ::tokuly::video::v1::VideoCategory category{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListTrendingResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::VideoSummary>> videos;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListWatchHistoryRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListWatchHistoryResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::WatchHistoryItem>> items;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  bool paused{};
};

struct MarkNotInterestedRequest {
  struct Oneof_target_video_id { std::string value; };
  struct Oneof_target_channel_id { std::string value; };
  enum class TargetCase { kNone = 0, kVideoId, kChannelId };
  std::variant<std::monostate, Oneof_target_video_id, Oneof_target_channel_id> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_video_id>(target)) return TargetCase::kVideoId;
    if (std::holds_alternative<Oneof_target_channel_id>(target)) return TargetCase::kChannelId;
    return TargetCase::kNone;
  }
};

struct MarkNotInterestedResponse {
};

struct MovePlaylistItemRequest {
  std::string playlist_id{};
  std::string video_id{};
  std::string after_video_id{};
};

struct MovePlaylistItemResponse {
};

struct Party {
  std::string id{};
  std::string code{};
  std::string invite_url{};
  std::unique_ptr<::tokuly::video::v1::VideoSummary> video;
  std::string playlist_id{};
  std::unique_ptr<::tokuly::video::v1::PartyPlayback> playback;
  bool allow_guests{};
  int32_t member_count{};
  int32_t max_members{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp ended_at{};
};

struct PartyEnded {
  std::string party_id{};
  ::tokuly::video::v1::PartyEndReason reason{};
};

struct PartyMember {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string name{};
  ::tokuly::video::v1::PartyRole role{};
  bool is_guest{};
  ::tokuly::Timestamp joined_at{};
};

struct PartyMemberLeft {
  std::string member_id{};
  ::tokuly::video::v1::PartyLeaveReason reason{};
  int32_t member_count{};
};

struct PartyMessage {
  std::string id{};
  std::unique_ptr<::tokuly::video::v1::PartyMember> sender;
  std::string text{};
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  ::tokuly::Timestamp sent_at{};
};

struct PartyPlayback {
  bool playing{};
  double position_seconds{};
  double rate{};
  ::tokuly::Timestamp updated_at{};
  int64_t sequence{};
  std::string changed_by_member_id{};
};

struct PartySession {
  std::unique_ptr<::tokuly::video::v1::Party> party;
  std::unique_ptr<::tokuly::video::v1::PartyMember> self;
  std::vector<std::unique_ptr<::tokuly::video::v1::PartyMember>> members;
  std::vector<std::unique_ptr<::tokuly::video::v1::PartyMessage>> recent_messages;
  std::string realtime_topic{};
  ::tokuly::Timestamp server_time{};
  std::string guest_token{};
};

struct Playlist {
  std::string id{};
  std::string short_id{};
  ::tokuly::video::v1::PlaylistKind kind{};
  std::string title{};
  std::string description{};
  ::tokuly::common::v1::Visibility visibility{};
  int32_t item_count{};
  std::unique_ptr<::tokuly::common::v1::Image> thumbnail;
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  int64_t like_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
  bool is_owner{};
  bool contains_video{};
};

struct PlaylistItem {
  std::unique_ptr<::tokuly::video::v1::VideoSummary> video;
  ::tokuly::Timestamp added_at{};
};

struct PreviewPartyRequest {
  std::string code{};
};

struct PreviewPartyResponse {
  std::unique_ptr<::tokuly::video::v1::Party> party;
  std::unique_ptr<::tokuly::video::v1::PartyMember> host;
};

struct PublishVideoRequest {
  std::string video_id{};
  ::tokuly::Timestamp publish_at{};
  std::optional<::tokuly::common::v1::Visibility> visibility;
  std::string circle_id{};
};

struct PublishVideoResponse {
  std::unique_ptr<::tokuly::video::v1::Video> video;
};

struct RateVideoRequest {
  std::string video_id{};
  ::tokuly::video::v1::Rating rating{};
};

struct RateVideoResponse {
  ::tokuly::video::v1::Rating rating{};
  int64_t like_count{};
};

struct RemovePartyMemberRequest {
  std::string party_id{};
  std::string member_id{};
};

struct RemovePartyMemberResponse {
};

struct RemovePlaylistItemRequest {
  std::string playlist_id{};
  std::string video_id{};
};

struct RemovePlaylistItemResponse {
  std::unique_ptr<::tokuly::video::v1::Playlist> playlist;
};

struct RemoveWatchHistoryItemRequest {
  std::string video_id{};
};

struct RemoveWatchHistoryItemResponse {
};

struct ReportPlaybackRequest {
  std::string session_id{};
  double position_seconds{};
  bool playing{};
  bool ended{};
};

struct ReportPlaybackResponse {
  bool view_counted{};
  int64_t view_count{};
};

struct SendPartyMessageRequest {
  std::string party_id{};
  std::string guest_token{};
  std::string text{};
  std::string stamp_id{};
};

struct SendPartyMessageResponse {
  std::unique_ptr<::tokuly::video::v1::PartyMessage> message;
};

struct SetDefaultChannelRequest {
  std::string channel_id{};
};

struct SetDefaultChannelResponse {
  std::unique_ptr<::tokuly::video::v1::Channel> channel;
};

struct SetPartyMemberRoleRequest {
  std::string party_id{};
  std::string member_id{};
  ::tokuly::video::v1::PartyRole role{};
};

struct SetPartyMemberRoleResponse {
  std::vector<std::unique_ptr<::tokuly::video::v1::PartyMember>> members;
};

struct SetPartyPlaybackRequest {
  std::string party_id{};
  bool playing{};
  double position_seconds{};
  double rate{};
};

struct SetPartyPlaybackResponse {
  std::unique_ptr<::tokuly::video::v1::PartyPlayback> playback;
  ::tokuly::Timestamp server_time{};
};

struct SetPartyVideoRequest {
  std::string party_id{};
  std::string video_id{};
  std::optional<std::string> playlist_id;
};

struct SetPartyVideoResponse {
  std::unique_ptr<::tokuly::video::v1::Party> party;
};

struct SetWatchHistoryPausedRequest {
  bool paused{};
};

struct SetWatchHistoryPausedResponse {
  bool paused{};
};

struct StartPlaybackRequest {
  std::string video_id{};
  ::tokuly::video::v1::TrafficSource source{};
  double position_seconds{};
};

struct StartPlaybackResponse {
  std::string session_id{};
  double resume_position_seconds{};
  double min_view_seconds{};
  int32_t report_interval_seconds{};
  int64_t view_count{};
};

struct SubscribeRequest {
  std::string channel_id{};
  ::tokuly::video::v1::NotificationLevel notification_level{};
  std::string source_video_id{};
};

struct SubscribeResponse {
  std::unique_ptr<::tokuly::video::v1::Channel> channel;
};

struct Subscriber {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp subscribed_at{};
};

struct Subscription {
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  ::tokuly::video::v1::NotificationLevel notification_level{};
  ::tokuly::Timestamp subscribed_at{};
};

struct SubtitleTrack {
  std::string id{};
  std::string language{};
  std::string label{};
  std::string url{};
  bool is_default{};
  ::tokuly::video::v1::SubtitleFormat original_format{};
  int32_t cue_count{};
  ::tokuly::Timestamp created_at{};
};

struct SuggestGamesRequest {
  std::string query{};
  int32_t limit{};
};

struct SuggestGamesResponse {
  std::vector<std::string> games;
};

struct TagList {
  std::vector<std::string> tags;
};

struct TrafficSourceStats {
  ::tokuly::video::v1::TrafficSource source{};
  int64_t views{};
  double watch_time_seconds{};
};

struct UndoNotInterestedRequest {
  struct Oneof_target_video_id { std::string value; };
  struct Oneof_target_channel_id { std::string value; };
  enum class TargetCase { kNone = 0, kVideoId, kChannelId };
  std::variant<std::monostate, Oneof_target_video_id, Oneof_target_channel_id> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_video_id>(target)) return TargetCase::kVideoId;
    if (std::holds_alternative<Oneof_target_channel_id>(target)) return TargetCase::kChannelId;
    return TargetCase::kNone;
  }
};

struct UndoNotInterestedResponse {
};

struct UnpublishVideoRequest {
  std::string video_id{};
};

struct UnpublishVideoResponse {
  std::unique_ptr<::tokuly::video::v1::Video> video;
};

struct UnsubscribeRequest {
  std::string channel_id{};
};

struct UnsubscribeResponse {
  std::unique_ptr<::tokuly::video::v1::Channel> channel;
};

struct UpdateChannelRequest {
  std::string channel_id{};
  std::optional<std::string> handle;
  std::optional<std::string> name;
  std::optional<std::string> description;
  std::optional<std::string> icon_asset_id;
  std::optional<std::string> banner_asset_id;
  std::unique_ptr<::tokuly::video::v1::ChannelLinkList> links;
  std::optional<std::string> trailer_video_id;
};

struct UpdateChannelResponse {
  std::unique_ptr<::tokuly::video::v1::Channel> channel;
};

struct UpdatePartyRequest {
  std::string party_id{};
  std::optional<bool> allow_guests;
};

struct UpdatePartyResponse {
  std::unique_ptr<::tokuly::video::v1::Party> party;
};

struct UpdatePlaylistRequest {
  std::string playlist_id{};
  std::optional<std::string> title;
  std::optional<std::string> description;
  std::optional<::tokuly::common::v1::Visibility> visibility;
  std::optional<std::string> channel_id;
};

struct UpdatePlaylistResponse {
  std::unique_ptr<::tokuly::video::v1::Playlist> playlist;
};

struct UpdateSubtitleRequest {
  std::string subtitle_id{};
  std::optional<std::string> language;
  std::optional<std::string> label;
  std::optional<bool> is_default;
  struct Oneof_source_asset_id { std::string value; };
  struct Oneof_source_content { std::string value; };
  enum class SourceCase { kNone = 0, kAssetId, kContent };
  std::variant<std::monostate, Oneof_source_asset_id, Oneof_source_content> source;
  SourceCase source_case() const {
    if (std::holds_alternative<Oneof_source_asset_id>(source)) return SourceCase::kAssetId;
    if (std::holds_alternative<Oneof_source_content>(source)) return SourceCase::kContent;
    return SourceCase::kNone;
  }
};

struct UpdateSubtitleResponse {
  std::unique_ptr<::tokuly::video::v1::SubtitleTrack> subtitle;
};

struct UpdateVideoRequest {
  std::string video_id{};
  std::optional<std::string> title;
  std::optional<std::string> description;
  std::unique_ptr<::tokuly::video::v1::TagList> tags;
  std::optional<::tokuly::video::v1::VideoCategory> category;
  std::optional<std::string> game;
  std::optional<::tokuly::common::v1::Visibility> visibility;
  std::optional<bool> age_restricted;
  std::optional<bool> comments_enabled;
  std::optional<bool> notify_subscribers;
  std::optional<std::string> thumbnail_asset_id;
  std::unique_ptr<::tokuly::video::v1::ChapterList> chapters;
  std::optional<bool> allow_link;
  std::string circle_id{};
};

struct UpdateVideoResponse {
  std::unique_ptr<::tokuly::video::v1::Video> video;
};

struct Video {
  std::unique_ptr<::tokuly::video::v1::VideoSummary> summary;
  std::string description{};
  std::vector<std::string> tags;
  std::string game{};
  std::vector<std::unique_ptr<::tokuly::video::v1::Chapter>> chapters;
  bool comments_enabled{};
  std::unique_ptr<::tokuly::media::v1::VideoInfo> playback;
  ::tokuly::video::v1::PlaybackBlock playback_block{};
  std::vector<std::unique_ptr<::tokuly::video::v1::SubtitleTrack>> subtitles;
  std::unique_ptr<::tokuly::video::v1::VideoViewerState> viewer;
  std::unique_ptr<::tokuly::video::v1::VideoStudioInfo> studio;
  bool allow_link{};
};

struct VideoEvent {
  struct Oneof_event_video_updated { std::unique_ptr<::tokuly::video::v1::VideoSummary> value; };
  struct Oneof_event_party_playback { std::unique_ptr<::tokuly::video::v1::PartyPlayback> value; };
  struct Oneof_event_party_member_joined { std::unique_ptr<::tokuly::video::v1::PartyMember> value; };
  struct Oneof_event_party_member_left { std::unique_ptr<::tokuly::video::v1::PartyMemberLeft> value; };
  struct Oneof_event_party_member_updated { std::unique_ptr<::tokuly::video::v1::PartyMember> value; };
  struct Oneof_event_party_message { std::unique_ptr<::tokuly::video::v1::PartyMessage> value; };
  struct Oneof_event_party_updated { std::unique_ptr<::tokuly::video::v1::Party> value; };
  struct Oneof_event_party_ended { std::unique_ptr<::tokuly::video::v1::PartyEnded> value; };
  enum class EventCase { kNone = 0, kVideoUpdated, kPartyPlayback, kPartyMemberJoined, kPartyMemberLeft, kPartyMemberUpdated, kPartyMessage, kPartyUpdated, kPartyEnded };
  std::variant<std::monostate, Oneof_event_video_updated, Oneof_event_party_playback, Oneof_event_party_member_joined, Oneof_event_party_member_left, Oneof_event_party_member_updated, Oneof_event_party_message, Oneof_event_party_updated, Oneof_event_party_ended> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_video_updated>(event)) return EventCase::kVideoUpdated;
    if (std::holds_alternative<Oneof_event_party_playback>(event)) return EventCase::kPartyPlayback;
    if (std::holds_alternative<Oneof_event_party_member_joined>(event)) return EventCase::kPartyMemberJoined;
    if (std::holds_alternative<Oneof_event_party_member_left>(event)) return EventCase::kPartyMemberLeft;
    if (std::holds_alternative<Oneof_event_party_member_updated>(event)) return EventCase::kPartyMemberUpdated;
    if (std::holds_alternative<Oneof_event_party_message>(event)) return EventCase::kPartyMessage;
    if (std::holds_alternative<Oneof_event_party_updated>(event)) return EventCase::kPartyUpdated;
    if (std::holds_alternative<Oneof_event_party_ended>(event)) return EventCase::kPartyEnded;
    return EventCase::kNone;
  }
};

struct VideoStats {
  std::unique_ptr<::tokuly::video::v1::VideoSummary> video;
  int64_t views{};
  double watch_time_seconds{};
};

struct VideoStudioInfo {
  std::string asset_id{};
  std::string processing_error{};
  bool has_custom_thumbnail{};
  bool notify_subscribers{};
  int64_t dislike_count{};
  std::string origin_id{};
  std::string circle_id{};
};

struct VideoSummary {
  std::string id{};
  std::string short_id{};
  std::string title{};
  std::unique_ptr<::tokuly::common::v1::Image> thumbnail;
  double duration_seconds{};
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  int64_t view_count{};
  int64_t like_count{};
  int64_t comment_count{};
  ::tokuly::Timestamp published_at{};
  ::tokuly::common::v1::Visibility visibility{};
  ::tokuly::video::v1::VideoStatus status{};
  ::tokuly::video::v1::ProcessingState processing{};
  std::string preview_url{};
  bool age_restricted{};
  ::tokuly::video::v1::VideoOrigin origin{};
  ::tokuly::video::v1::VideoCategory category{};
  double resume_position_seconds{};
  bool watched{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp scheduled_at{};
};

struct VideoViewerState {
  bool is_owner{};
  ::tokuly::video::v1::Rating rating{};
  bool in_watch_later{};
  bool subscribed{};
  ::tokuly::video::v1::NotificationLevel notification_level{};
};

struct WatchHistoryItem {
  std::unique_ptr<::tokuly::video::v1::VideoSummary> video;
  ::tokuly::Timestamp last_watched_at{};
  double watched_seconds{};
};

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::ChannelSectionKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelSectionKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::ChannelVideoSort value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelVideoSort& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::NotificationLevel value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::NotificationLevel& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PartyEndReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyEndReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PartyLeaveReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyLeaveReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PartyRole value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyRole& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PlaybackBlock value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PlaybackBlock& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PlaylistKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PlaylistKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::ProcessingState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ProcessingState& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::Rating value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Rating& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::SubtitleFormat value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SubtitleFormat& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::TrafficSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::TrafficSource& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::VideoCategory value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoCategory& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::VideoOrigin value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoOrigin& out);
inline ::tokuly::Json toJsonValue(::tokuly::video::v1::VideoStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoStatus& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AddPlaylistItemRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AddPlaylistItemRequest& out);
inline bool operator==(const ::tokuly::video::v1::AddPlaylistItemRequest& a, const ::tokuly::video::v1::AddPlaylistItemRequest& b);
inline bool operator!=(const ::tokuly::video::v1::AddPlaylistItemRequest& a, const ::tokuly::video::v1::AddPlaylistItemRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AddPlaylistItemResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AddPlaylistItemResponse& out);
inline bool operator==(const ::tokuly::video::v1::AddPlaylistItemResponse& a, const ::tokuly::video::v1::AddPlaylistItemResponse& b);
inline bool operator!=(const ::tokuly::video::v1::AddPlaylistItemResponse& a, const ::tokuly::video::v1::AddPlaylistItemResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AddSubtitleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AddSubtitleRequest& out);
inline bool operator==(const ::tokuly::video::v1::AddSubtitleRequest& a, const ::tokuly::video::v1::AddSubtitleRequest& b);
inline bool operator!=(const ::tokuly::video::v1::AddSubtitleRequest& a, const ::tokuly::video::v1::AddSubtitleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AddSubtitleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AddSubtitleResponse& out);
inline bool operator==(const ::tokuly::video::v1::AddSubtitleResponse& a, const ::tokuly::video::v1::AddSubtitleResponse& b);
inline bool operator!=(const ::tokuly::video::v1::AddSubtitleResponse& a, const ::tokuly::video::v1::AddSubtitleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AnalyticsTotals& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AnalyticsTotals& out);
inline bool operator==(const ::tokuly::video::v1::AnalyticsTotals& a, const ::tokuly::video::v1::AnalyticsTotals& b);
inline bool operator!=(const ::tokuly::video::v1::AnalyticsTotals& a, const ::tokuly::video::v1::AnalyticsTotals& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::BatchGetVideosRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::BatchGetVideosRequest& out);
inline bool operator==(const ::tokuly::video::v1::BatchGetVideosRequest& a, const ::tokuly::video::v1::BatchGetVideosRequest& b);
inline bool operator!=(const ::tokuly::video::v1::BatchGetVideosRequest& a, const ::tokuly::video::v1::BatchGetVideosRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::BatchGetVideosResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::BatchGetVideosResponse& out);
inline bool operator==(const ::tokuly::video::v1::BatchGetVideosResponse& a, const ::tokuly::video::v1::BatchGetVideosResponse& b);
inline bool operator!=(const ::tokuly::video::v1::BatchGetVideosResponse& a, const ::tokuly::video::v1::BatchGetVideosResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Channel& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Channel& out);
inline bool operator==(const ::tokuly::video::v1::Channel& a, const ::tokuly::video::v1::Channel& b);
inline bool operator!=(const ::tokuly::video::v1::Channel& a, const ::tokuly::video::v1::Channel& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChannelLink& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelLink& out);
inline bool operator==(const ::tokuly::video::v1::ChannelLink& a, const ::tokuly::video::v1::ChannelLink& b);
inline bool operator!=(const ::tokuly::video::v1::ChannelLink& a, const ::tokuly::video::v1::ChannelLink& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChannelLinkList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelLinkList& out);
inline bool operator==(const ::tokuly::video::v1::ChannelLinkList& a, const ::tokuly::video::v1::ChannelLinkList& b);
inline bool operator!=(const ::tokuly::video::v1::ChannelLinkList& a, const ::tokuly::video::v1::ChannelLinkList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChannelSection& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelSection& out);
inline bool operator==(const ::tokuly::video::v1::ChannelSection& a, const ::tokuly::video::v1::ChannelSection& b);
inline bool operator!=(const ::tokuly::video::v1::ChannelSection& a, const ::tokuly::video::v1::ChannelSection& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChannelViewerState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelViewerState& out);
inline bool operator==(const ::tokuly::video::v1::ChannelViewerState& a, const ::tokuly::video::v1::ChannelViewerState& b);
inline bool operator!=(const ::tokuly::video::v1::ChannelViewerState& a, const ::tokuly::video::v1::ChannelViewerState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Chapter& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Chapter& out);
inline bool operator==(const ::tokuly::video::v1::Chapter& a, const ::tokuly::video::v1::Chapter& b);
inline bool operator!=(const ::tokuly::video::v1::Chapter& a, const ::tokuly::video::v1::Chapter& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChapterList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChapterList& out);
inline bool operator==(const ::tokuly::video::v1::ChapterList& a, const ::tokuly::video::v1::ChapterList& b);
inline bool operator!=(const ::tokuly::video::v1::ChapterList& a, const ::tokuly::video::v1::ChapterList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CheckChannelHandleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CheckChannelHandleRequest& out);
inline bool operator==(const ::tokuly::video::v1::CheckChannelHandleRequest& a, const ::tokuly::video::v1::CheckChannelHandleRequest& b);
inline bool operator!=(const ::tokuly::video::v1::CheckChannelHandleRequest& a, const ::tokuly::video::v1::CheckChannelHandleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CheckChannelHandleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CheckChannelHandleResponse& out);
inline bool operator==(const ::tokuly::video::v1::CheckChannelHandleResponse& a, const ::tokuly::video::v1::CheckChannelHandleResponse& b);
inline bool operator!=(const ::tokuly::video::v1::CheckChannelHandleResponse& a, const ::tokuly::video::v1::CheckChannelHandleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ClearWatchHistoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ClearWatchHistoryRequest& out);
inline bool operator==(const ::tokuly::video::v1::ClearWatchHistoryRequest& a, const ::tokuly::video::v1::ClearWatchHistoryRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ClearWatchHistoryRequest& a, const ::tokuly::video::v1::ClearWatchHistoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ClearWatchHistoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ClearWatchHistoryResponse& out);
inline bool operator==(const ::tokuly::video::v1::ClearWatchHistoryResponse& a, const ::tokuly::video::v1::ClearWatchHistoryResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ClearWatchHistoryResponse& a, const ::tokuly::video::v1::ClearWatchHistoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreateChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreateChannelRequest& out);
inline bool operator==(const ::tokuly::video::v1::CreateChannelRequest& a, const ::tokuly::video::v1::CreateChannelRequest& b);
inline bool operator!=(const ::tokuly::video::v1::CreateChannelRequest& a, const ::tokuly::video::v1::CreateChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreateChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreateChannelResponse& out);
inline bool operator==(const ::tokuly::video::v1::CreateChannelResponse& a, const ::tokuly::video::v1::CreateChannelResponse& b);
inline bool operator!=(const ::tokuly::video::v1::CreateChannelResponse& a, const ::tokuly::video::v1::CreateChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreatePartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreatePartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::CreatePartyRequest& a, const ::tokuly::video::v1::CreatePartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::CreatePartyRequest& a, const ::tokuly::video::v1::CreatePartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreatePartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreatePartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::CreatePartyResponse& a, const ::tokuly::video::v1::CreatePartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::CreatePartyResponse& a, const ::tokuly::video::v1::CreatePartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreatePlaylistRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreatePlaylistRequest& out);
inline bool operator==(const ::tokuly::video::v1::CreatePlaylistRequest& a, const ::tokuly::video::v1::CreatePlaylistRequest& b);
inline bool operator!=(const ::tokuly::video::v1::CreatePlaylistRequest& a, const ::tokuly::video::v1::CreatePlaylistRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreatePlaylistResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreatePlaylistResponse& out);
inline bool operator==(const ::tokuly::video::v1::CreatePlaylistResponse& a, const ::tokuly::video::v1::CreatePlaylistResponse& b);
inline bool operator!=(const ::tokuly::video::v1::CreatePlaylistResponse& a, const ::tokuly::video::v1::CreatePlaylistResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreateVideoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreateVideoRequest& out);
inline bool operator==(const ::tokuly::video::v1::CreateVideoRequest& a, const ::tokuly::video::v1::CreateVideoRequest& b);
inline bool operator!=(const ::tokuly::video::v1::CreateVideoRequest& a, const ::tokuly::video::v1::CreateVideoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreateVideoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreateVideoResponse& out);
inline bool operator==(const ::tokuly::video::v1::CreateVideoResponse& a, const ::tokuly::video::v1::CreateVideoResponse& b);
inline bool operator!=(const ::tokuly::video::v1::CreateVideoResponse& a, const ::tokuly::video::v1::CreateVideoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DailyAnalytics& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DailyAnalytics& out);
inline bool operator==(const ::tokuly::video::v1::DailyAnalytics& a, const ::tokuly::video::v1::DailyAnalytics& b);
inline bool operator!=(const ::tokuly::video::v1::DailyAnalytics& a, const ::tokuly::video::v1::DailyAnalytics& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DateRange& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DateRange& out);
inline bool operator==(const ::tokuly::video::v1::DateRange& a, const ::tokuly::video::v1::DateRange& b);
inline bool operator!=(const ::tokuly::video::v1::DateRange& a, const ::tokuly::video::v1::DateRange& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteChannelRequest& out);
inline bool operator==(const ::tokuly::video::v1::DeleteChannelRequest& a, const ::tokuly::video::v1::DeleteChannelRequest& b);
inline bool operator!=(const ::tokuly::video::v1::DeleteChannelRequest& a, const ::tokuly::video::v1::DeleteChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteChannelResponse& out);
inline bool operator==(const ::tokuly::video::v1::DeleteChannelResponse& a, const ::tokuly::video::v1::DeleteChannelResponse& b);
inline bool operator!=(const ::tokuly::video::v1::DeleteChannelResponse& a, const ::tokuly::video::v1::DeleteChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeletePlaylistRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeletePlaylistRequest& out);
inline bool operator==(const ::tokuly::video::v1::DeletePlaylistRequest& a, const ::tokuly::video::v1::DeletePlaylistRequest& b);
inline bool operator!=(const ::tokuly::video::v1::DeletePlaylistRequest& a, const ::tokuly::video::v1::DeletePlaylistRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeletePlaylistResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeletePlaylistResponse& out);
inline bool operator==(const ::tokuly::video::v1::DeletePlaylistResponse& a, const ::tokuly::video::v1::DeletePlaylistResponse& b);
inline bool operator!=(const ::tokuly::video::v1::DeletePlaylistResponse& a, const ::tokuly::video::v1::DeletePlaylistResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteSubtitleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteSubtitleRequest& out);
inline bool operator==(const ::tokuly::video::v1::DeleteSubtitleRequest& a, const ::tokuly::video::v1::DeleteSubtitleRequest& b);
inline bool operator!=(const ::tokuly::video::v1::DeleteSubtitleRequest& a, const ::tokuly::video::v1::DeleteSubtitleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteSubtitleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteSubtitleResponse& out);
inline bool operator==(const ::tokuly::video::v1::DeleteSubtitleResponse& a, const ::tokuly::video::v1::DeleteSubtitleResponse& b);
inline bool operator!=(const ::tokuly::video::v1::DeleteSubtitleResponse& a, const ::tokuly::video::v1::DeleteSubtitleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteVideoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteVideoRequest& out);
inline bool operator==(const ::tokuly::video::v1::DeleteVideoRequest& a, const ::tokuly::video::v1::DeleteVideoRequest& b);
inline bool operator!=(const ::tokuly::video::v1::DeleteVideoRequest& a, const ::tokuly::video::v1::DeleteVideoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteVideoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteVideoResponse& out);
inline bool operator==(const ::tokuly::video::v1::DeleteVideoResponse& a, const ::tokuly::video::v1::DeleteVideoResponse& b);
inline bool operator!=(const ::tokuly::video::v1::DeleteVideoResponse& a, const ::tokuly::video::v1::DeleteVideoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::EndPartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::EndPartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::EndPartyRequest& a, const ::tokuly::video::v1::EndPartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::EndPartyRequest& a, const ::tokuly::video::v1::EndPartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::EndPartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::EndPartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::EndPartyResponse& a, const ::tokuly::video::v1::EndPartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::EndPartyResponse& a, const ::tokuly::video::v1::EndPartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelAnalyticsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelAnalyticsRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetChannelAnalyticsRequest& a, const ::tokuly::video::v1::GetChannelAnalyticsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetChannelAnalyticsRequest& a, const ::tokuly::video::v1::GetChannelAnalyticsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelAnalyticsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelAnalyticsResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetChannelAnalyticsResponse& a, const ::tokuly::video::v1::GetChannelAnalyticsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetChannelAnalyticsResponse& a, const ::tokuly::video::v1::GetChannelAnalyticsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelPageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelPageRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetChannelPageRequest& a, const ::tokuly::video::v1::GetChannelPageRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetChannelPageRequest& a, const ::tokuly::video::v1::GetChannelPageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelPageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelPageResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetChannelPageResponse& a, const ::tokuly::video::v1::GetChannelPageResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetChannelPageResponse& a, const ::tokuly::video::v1::GetChannelPageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetChannelRequest& a, const ::tokuly::video::v1::GetChannelRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetChannelRequest& a, const ::tokuly::video::v1::GetChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetChannelResponse& a, const ::tokuly::video::v1::GetChannelResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetChannelResponse& a, const ::tokuly::video::v1::GetChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetHomeFeedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetHomeFeedRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetHomeFeedRequest& a, const ::tokuly::video::v1::GetHomeFeedRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetHomeFeedRequest& a, const ::tokuly::video::v1::GetHomeFeedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetHomeFeedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetHomeFeedResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetHomeFeedResponse& a, const ::tokuly::video::v1::GetHomeFeedResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetHomeFeedResponse& a, const ::tokuly::video::v1::GetHomeFeedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetPartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetPartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetPartyRequest& a, const ::tokuly::video::v1::GetPartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetPartyRequest& a, const ::tokuly::video::v1::GetPartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetPartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetPartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetPartyResponse& a, const ::tokuly::video::v1::GetPartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetPartyResponse& a, const ::tokuly::video::v1::GetPartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetPlaylistRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetPlaylistRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetPlaylistRequest& a, const ::tokuly::video::v1::GetPlaylistRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetPlaylistRequest& a, const ::tokuly::video::v1::GetPlaylistRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetPlaylistResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetPlaylistResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetPlaylistResponse& a, const ::tokuly::video::v1::GetPlaylistResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetPlaylistResponse& a, const ::tokuly::video::v1::GetPlaylistResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetRealtimeAnalyticsRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& a, const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& a, const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetRealtimeAnalyticsResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& a, const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& a, const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetSubscriptionsFeedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetSubscriptionsFeedRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetSubscriptionsFeedRequest& a, const ::tokuly::video::v1::GetSubscriptionsFeedRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetSubscriptionsFeedRequest& a, const ::tokuly::video::v1::GetSubscriptionsFeedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetSubscriptionsFeedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetSubscriptionsFeedResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetSubscriptionsFeedResponse& a, const ::tokuly::video::v1::GetSubscriptionsFeedResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetSubscriptionsFeedResponse& a, const ::tokuly::video::v1::GetSubscriptionsFeedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetVideoAnalyticsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetVideoAnalyticsRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetVideoAnalyticsRequest& a, const ::tokuly::video::v1::GetVideoAnalyticsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetVideoAnalyticsRequest& a, const ::tokuly::video::v1::GetVideoAnalyticsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetVideoAnalyticsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetVideoAnalyticsResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetVideoAnalyticsResponse& a, const ::tokuly::video::v1::GetVideoAnalyticsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetVideoAnalyticsResponse& a, const ::tokuly::video::v1::GetVideoAnalyticsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetVideoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetVideoRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetVideoRequest& a, const ::tokuly::video::v1::GetVideoRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetVideoRequest& a, const ::tokuly::video::v1::GetVideoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetVideoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetVideoResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetVideoResponse& a, const ::tokuly::video::v1::GetVideoResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetVideoResponse& a, const ::tokuly::video::v1::GetVideoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetWatchHistorySettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetWatchHistorySettingsRequest& out);
inline bool operator==(const ::tokuly::video::v1::GetWatchHistorySettingsRequest& a, const ::tokuly::video::v1::GetWatchHistorySettingsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::GetWatchHistorySettingsRequest& a, const ::tokuly::video::v1::GetWatchHistorySettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetWatchHistorySettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetWatchHistorySettingsResponse& out);
inline bool operator==(const ::tokuly::video::v1::GetWatchHistorySettingsResponse& a, const ::tokuly::video::v1::GetWatchHistorySettingsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::GetWatchHistorySettingsResponse& a, const ::tokuly::video::v1::GetWatchHistorySettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::HeartbeatPartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::HeartbeatPartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::HeartbeatPartyRequest& a, const ::tokuly::video::v1::HeartbeatPartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::HeartbeatPartyRequest& a, const ::tokuly::video::v1::HeartbeatPartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::HeartbeatPartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::HeartbeatPartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::HeartbeatPartyResponse& a, const ::tokuly::video::v1::HeartbeatPartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::HeartbeatPartyResponse& a, const ::tokuly::video::v1::HeartbeatPartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::InviteToPartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::InviteToPartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::InviteToPartyRequest& a, const ::tokuly::video::v1::InviteToPartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::InviteToPartyRequest& a, const ::tokuly::video::v1::InviteToPartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::InviteToPartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::InviteToPartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::InviteToPartyResponse& a, const ::tokuly::video::v1::InviteToPartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::InviteToPartyResponse& a, const ::tokuly::video::v1::InviteToPartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::JoinPartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::JoinPartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::JoinPartyRequest& a, const ::tokuly::video::v1::JoinPartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::JoinPartyRequest& a, const ::tokuly::video::v1::JoinPartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::JoinPartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::JoinPartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::JoinPartyResponse& a, const ::tokuly::video::v1::JoinPartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::JoinPartyResponse& a, const ::tokuly::video::v1::JoinPartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::LeavePartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::LeavePartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::LeavePartyRequest& a, const ::tokuly::video::v1::LeavePartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::LeavePartyRequest& a, const ::tokuly::video::v1::LeavePartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::LeavePartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::LeavePartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::LeavePartyResponse& a, const ::tokuly::video::v1::LeavePartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::LeavePartyResponse& a, const ::tokuly::video::v1::LeavePartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListChannelPlaylistsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListChannelPlaylistsRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListChannelPlaylistsRequest& a, const ::tokuly::video::v1::ListChannelPlaylistsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListChannelPlaylistsRequest& a, const ::tokuly::video::v1::ListChannelPlaylistsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListChannelPlaylistsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListChannelPlaylistsResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListChannelPlaylistsResponse& a, const ::tokuly::video::v1::ListChannelPlaylistsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListChannelPlaylistsResponse& a, const ::tokuly::video::v1::ListChannelPlaylistsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListChannelVideosRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListChannelVideosRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListChannelVideosRequest& a, const ::tokuly::video::v1::ListChannelVideosRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListChannelVideosRequest& a, const ::tokuly::video::v1::ListChannelVideosRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListChannelVideosResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListChannelVideosResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListChannelVideosResponse& a, const ::tokuly::video::v1::ListChannelVideosResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListChannelVideosResponse& a, const ::tokuly::video::v1::ListChannelVideosResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListMyChannelsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListMyChannelsRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListMyChannelsRequest& a, const ::tokuly::video::v1::ListMyChannelsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListMyChannelsRequest& a, const ::tokuly::video::v1::ListMyChannelsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListMyChannelsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListMyChannelsResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListMyChannelsResponse& a, const ::tokuly::video::v1::ListMyChannelsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListMyChannelsResponse& a, const ::tokuly::video::v1::ListMyChannelsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListMyPlaylistsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListMyPlaylistsRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListMyPlaylistsRequest& a, const ::tokuly::video::v1::ListMyPlaylistsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListMyPlaylistsRequest& a, const ::tokuly::video::v1::ListMyPlaylistsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListMyPlaylistsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListMyPlaylistsResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListMyPlaylistsResponse& a, const ::tokuly::video::v1::ListMyPlaylistsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListMyPlaylistsResponse& a, const ::tokuly::video::v1::ListMyPlaylistsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListPlaylistItemsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListPlaylistItemsRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListPlaylistItemsRequest& a, const ::tokuly::video::v1::ListPlaylistItemsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListPlaylistItemsRequest& a, const ::tokuly::video::v1::ListPlaylistItemsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListPlaylistItemsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListPlaylistItemsResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListPlaylistItemsResponse& a, const ::tokuly::video::v1::ListPlaylistItemsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListPlaylistItemsResponse& a, const ::tokuly::video::v1::ListPlaylistItemsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListRecommendedChannelsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListRecommendedChannelsRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListRecommendedChannelsRequest& a, const ::tokuly::video::v1::ListRecommendedChannelsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListRecommendedChannelsRequest& a, const ::tokuly::video::v1::ListRecommendedChannelsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListRecommendedChannelsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListRecommendedChannelsResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListRecommendedChannelsResponse& a, const ::tokuly::video::v1::ListRecommendedChannelsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListRecommendedChannelsResponse& a, const ::tokuly::video::v1::ListRecommendedChannelsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListRelatedVideosRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListRelatedVideosRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListRelatedVideosRequest& a, const ::tokuly::video::v1::ListRelatedVideosRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListRelatedVideosRequest& a, const ::tokuly::video::v1::ListRelatedVideosRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListRelatedVideosResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListRelatedVideosResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListRelatedVideosResponse& a, const ::tokuly::video::v1::ListRelatedVideosResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListRelatedVideosResponse& a, const ::tokuly::video::v1::ListRelatedVideosResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListStudioVideosRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListStudioVideosRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListStudioVideosRequest& a, const ::tokuly::video::v1::ListStudioVideosRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListStudioVideosRequest& a, const ::tokuly::video::v1::ListStudioVideosRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListStudioVideosResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListStudioVideosResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListStudioVideosResponse& a, const ::tokuly::video::v1::ListStudioVideosResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListStudioVideosResponse& a, const ::tokuly::video::v1::ListStudioVideosResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubscribersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubscribersRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListSubscribersRequest& a, const ::tokuly::video::v1::ListSubscribersRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListSubscribersRequest& a, const ::tokuly::video::v1::ListSubscribersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubscribersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubscribersResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListSubscribersResponse& a, const ::tokuly::video::v1::ListSubscribersResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListSubscribersResponse& a, const ::tokuly::video::v1::ListSubscribersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubscriptionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubscriptionsRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListSubscriptionsRequest& a, const ::tokuly::video::v1::ListSubscriptionsRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListSubscriptionsRequest& a, const ::tokuly::video::v1::ListSubscriptionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubscriptionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubscriptionsResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListSubscriptionsResponse& a, const ::tokuly::video::v1::ListSubscriptionsResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListSubscriptionsResponse& a, const ::tokuly::video::v1::ListSubscriptionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubtitlesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubtitlesRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListSubtitlesRequest& a, const ::tokuly::video::v1::ListSubtitlesRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListSubtitlesRequest& a, const ::tokuly::video::v1::ListSubtitlesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubtitlesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubtitlesResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListSubtitlesResponse& a, const ::tokuly::video::v1::ListSubtitlesResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListSubtitlesResponse& a, const ::tokuly::video::v1::ListSubtitlesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListTrendingRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListTrendingRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListTrendingRequest& a, const ::tokuly::video::v1::ListTrendingRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListTrendingRequest& a, const ::tokuly::video::v1::ListTrendingRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListTrendingResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListTrendingResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListTrendingResponse& a, const ::tokuly::video::v1::ListTrendingResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListTrendingResponse& a, const ::tokuly::video::v1::ListTrendingResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListWatchHistoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListWatchHistoryRequest& out);
inline bool operator==(const ::tokuly::video::v1::ListWatchHistoryRequest& a, const ::tokuly::video::v1::ListWatchHistoryRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ListWatchHistoryRequest& a, const ::tokuly::video::v1::ListWatchHistoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListWatchHistoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListWatchHistoryResponse& out);
inline bool operator==(const ::tokuly::video::v1::ListWatchHistoryResponse& a, const ::tokuly::video::v1::ListWatchHistoryResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ListWatchHistoryResponse& a, const ::tokuly::video::v1::ListWatchHistoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::MarkNotInterestedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::MarkNotInterestedRequest& out);
inline bool operator==(const ::tokuly::video::v1::MarkNotInterestedRequest& a, const ::tokuly::video::v1::MarkNotInterestedRequest& b);
inline bool operator!=(const ::tokuly::video::v1::MarkNotInterestedRequest& a, const ::tokuly::video::v1::MarkNotInterestedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::MarkNotInterestedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::MarkNotInterestedResponse& out);
inline bool operator==(const ::tokuly::video::v1::MarkNotInterestedResponse& a, const ::tokuly::video::v1::MarkNotInterestedResponse& b);
inline bool operator!=(const ::tokuly::video::v1::MarkNotInterestedResponse& a, const ::tokuly::video::v1::MarkNotInterestedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::MovePlaylistItemRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::MovePlaylistItemRequest& out);
inline bool operator==(const ::tokuly::video::v1::MovePlaylistItemRequest& a, const ::tokuly::video::v1::MovePlaylistItemRequest& b);
inline bool operator!=(const ::tokuly::video::v1::MovePlaylistItemRequest& a, const ::tokuly::video::v1::MovePlaylistItemRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::MovePlaylistItemResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::MovePlaylistItemResponse& out);
inline bool operator==(const ::tokuly::video::v1::MovePlaylistItemResponse& a, const ::tokuly::video::v1::MovePlaylistItemResponse& b);
inline bool operator!=(const ::tokuly::video::v1::MovePlaylistItemResponse& a, const ::tokuly::video::v1::MovePlaylistItemResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Party& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Party& out);
inline bool operator==(const ::tokuly::video::v1::Party& a, const ::tokuly::video::v1::Party& b);
inline bool operator!=(const ::tokuly::video::v1::Party& a, const ::tokuly::video::v1::Party& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyEnded& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyEnded& out);
inline bool operator==(const ::tokuly::video::v1::PartyEnded& a, const ::tokuly::video::v1::PartyEnded& b);
inline bool operator!=(const ::tokuly::video::v1::PartyEnded& a, const ::tokuly::video::v1::PartyEnded& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyMember& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyMember& out);
inline bool operator==(const ::tokuly::video::v1::PartyMember& a, const ::tokuly::video::v1::PartyMember& b);
inline bool operator!=(const ::tokuly::video::v1::PartyMember& a, const ::tokuly::video::v1::PartyMember& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyMemberLeft& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyMemberLeft& out);
inline bool operator==(const ::tokuly::video::v1::PartyMemberLeft& a, const ::tokuly::video::v1::PartyMemberLeft& b);
inline bool operator!=(const ::tokuly::video::v1::PartyMemberLeft& a, const ::tokuly::video::v1::PartyMemberLeft& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyMessage& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyMessage& out);
inline bool operator==(const ::tokuly::video::v1::PartyMessage& a, const ::tokuly::video::v1::PartyMessage& b);
inline bool operator!=(const ::tokuly::video::v1::PartyMessage& a, const ::tokuly::video::v1::PartyMessage& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyPlayback& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyPlayback& out);
inline bool operator==(const ::tokuly::video::v1::PartyPlayback& a, const ::tokuly::video::v1::PartyPlayback& b);
inline bool operator!=(const ::tokuly::video::v1::PartyPlayback& a, const ::tokuly::video::v1::PartyPlayback& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartySession& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartySession& out);
inline bool operator==(const ::tokuly::video::v1::PartySession& a, const ::tokuly::video::v1::PartySession& b);
inline bool operator!=(const ::tokuly::video::v1::PartySession& a, const ::tokuly::video::v1::PartySession& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Playlist& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Playlist& out);
inline bool operator==(const ::tokuly::video::v1::Playlist& a, const ::tokuly::video::v1::Playlist& b);
inline bool operator!=(const ::tokuly::video::v1::Playlist& a, const ::tokuly::video::v1::Playlist& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PlaylistItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PlaylistItem& out);
inline bool operator==(const ::tokuly::video::v1::PlaylistItem& a, const ::tokuly::video::v1::PlaylistItem& b);
inline bool operator!=(const ::tokuly::video::v1::PlaylistItem& a, const ::tokuly::video::v1::PlaylistItem& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PreviewPartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PreviewPartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::PreviewPartyRequest& a, const ::tokuly::video::v1::PreviewPartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::PreviewPartyRequest& a, const ::tokuly::video::v1::PreviewPartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PreviewPartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PreviewPartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::PreviewPartyResponse& a, const ::tokuly::video::v1::PreviewPartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::PreviewPartyResponse& a, const ::tokuly::video::v1::PreviewPartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PublishVideoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PublishVideoRequest& out);
inline bool operator==(const ::tokuly::video::v1::PublishVideoRequest& a, const ::tokuly::video::v1::PublishVideoRequest& b);
inline bool operator!=(const ::tokuly::video::v1::PublishVideoRequest& a, const ::tokuly::video::v1::PublishVideoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PublishVideoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PublishVideoResponse& out);
inline bool operator==(const ::tokuly::video::v1::PublishVideoResponse& a, const ::tokuly::video::v1::PublishVideoResponse& b);
inline bool operator!=(const ::tokuly::video::v1::PublishVideoResponse& a, const ::tokuly::video::v1::PublishVideoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RateVideoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RateVideoRequest& out);
inline bool operator==(const ::tokuly::video::v1::RateVideoRequest& a, const ::tokuly::video::v1::RateVideoRequest& b);
inline bool operator!=(const ::tokuly::video::v1::RateVideoRequest& a, const ::tokuly::video::v1::RateVideoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RateVideoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RateVideoResponse& out);
inline bool operator==(const ::tokuly::video::v1::RateVideoResponse& a, const ::tokuly::video::v1::RateVideoResponse& b);
inline bool operator!=(const ::tokuly::video::v1::RateVideoResponse& a, const ::tokuly::video::v1::RateVideoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemovePartyMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemovePartyMemberRequest& out);
inline bool operator==(const ::tokuly::video::v1::RemovePartyMemberRequest& a, const ::tokuly::video::v1::RemovePartyMemberRequest& b);
inline bool operator!=(const ::tokuly::video::v1::RemovePartyMemberRequest& a, const ::tokuly::video::v1::RemovePartyMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemovePartyMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemovePartyMemberResponse& out);
inline bool operator==(const ::tokuly::video::v1::RemovePartyMemberResponse& a, const ::tokuly::video::v1::RemovePartyMemberResponse& b);
inline bool operator!=(const ::tokuly::video::v1::RemovePartyMemberResponse& a, const ::tokuly::video::v1::RemovePartyMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemovePlaylistItemRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemovePlaylistItemRequest& out);
inline bool operator==(const ::tokuly::video::v1::RemovePlaylistItemRequest& a, const ::tokuly::video::v1::RemovePlaylistItemRequest& b);
inline bool operator!=(const ::tokuly::video::v1::RemovePlaylistItemRequest& a, const ::tokuly::video::v1::RemovePlaylistItemRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemovePlaylistItemResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemovePlaylistItemResponse& out);
inline bool operator==(const ::tokuly::video::v1::RemovePlaylistItemResponse& a, const ::tokuly::video::v1::RemovePlaylistItemResponse& b);
inline bool operator!=(const ::tokuly::video::v1::RemovePlaylistItemResponse& a, const ::tokuly::video::v1::RemovePlaylistItemResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemoveWatchHistoryItemRequest& out);
inline bool operator==(const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& a, const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& b);
inline bool operator!=(const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& a, const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemoveWatchHistoryItemResponse& out);
inline bool operator==(const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& a, const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& b);
inline bool operator!=(const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& a, const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ReportPlaybackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ReportPlaybackRequest& out);
inline bool operator==(const ::tokuly::video::v1::ReportPlaybackRequest& a, const ::tokuly::video::v1::ReportPlaybackRequest& b);
inline bool operator!=(const ::tokuly::video::v1::ReportPlaybackRequest& a, const ::tokuly::video::v1::ReportPlaybackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ReportPlaybackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ReportPlaybackResponse& out);
inline bool operator==(const ::tokuly::video::v1::ReportPlaybackResponse& a, const ::tokuly::video::v1::ReportPlaybackResponse& b);
inline bool operator!=(const ::tokuly::video::v1::ReportPlaybackResponse& a, const ::tokuly::video::v1::ReportPlaybackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SendPartyMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SendPartyMessageRequest& out);
inline bool operator==(const ::tokuly::video::v1::SendPartyMessageRequest& a, const ::tokuly::video::v1::SendPartyMessageRequest& b);
inline bool operator!=(const ::tokuly::video::v1::SendPartyMessageRequest& a, const ::tokuly::video::v1::SendPartyMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SendPartyMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SendPartyMessageResponse& out);
inline bool operator==(const ::tokuly::video::v1::SendPartyMessageResponse& a, const ::tokuly::video::v1::SendPartyMessageResponse& b);
inline bool operator!=(const ::tokuly::video::v1::SendPartyMessageResponse& a, const ::tokuly::video::v1::SendPartyMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetDefaultChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetDefaultChannelRequest& out);
inline bool operator==(const ::tokuly::video::v1::SetDefaultChannelRequest& a, const ::tokuly::video::v1::SetDefaultChannelRequest& b);
inline bool operator!=(const ::tokuly::video::v1::SetDefaultChannelRequest& a, const ::tokuly::video::v1::SetDefaultChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetDefaultChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetDefaultChannelResponse& out);
inline bool operator==(const ::tokuly::video::v1::SetDefaultChannelResponse& a, const ::tokuly::video::v1::SetDefaultChannelResponse& b);
inline bool operator!=(const ::tokuly::video::v1::SetDefaultChannelResponse& a, const ::tokuly::video::v1::SetDefaultChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyMemberRoleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyMemberRoleRequest& out);
inline bool operator==(const ::tokuly::video::v1::SetPartyMemberRoleRequest& a, const ::tokuly::video::v1::SetPartyMemberRoleRequest& b);
inline bool operator!=(const ::tokuly::video::v1::SetPartyMemberRoleRequest& a, const ::tokuly::video::v1::SetPartyMemberRoleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyMemberRoleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyMemberRoleResponse& out);
inline bool operator==(const ::tokuly::video::v1::SetPartyMemberRoleResponse& a, const ::tokuly::video::v1::SetPartyMemberRoleResponse& b);
inline bool operator!=(const ::tokuly::video::v1::SetPartyMemberRoleResponse& a, const ::tokuly::video::v1::SetPartyMemberRoleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyPlaybackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyPlaybackRequest& out);
inline bool operator==(const ::tokuly::video::v1::SetPartyPlaybackRequest& a, const ::tokuly::video::v1::SetPartyPlaybackRequest& b);
inline bool operator!=(const ::tokuly::video::v1::SetPartyPlaybackRequest& a, const ::tokuly::video::v1::SetPartyPlaybackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyPlaybackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyPlaybackResponse& out);
inline bool operator==(const ::tokuly::video::v1::SetPartyPlaybackResponse& a, const ::tokuly::video::v1::SetPartyPlaybackResponse& b);
inline bool operator!=(const ::tokuly::video::v1::SetPartyPlaybackResponse& a, const ::tokuly::video::v1::SetPartyPlaybackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyVideoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyVideoRequest& out);
inline bool operator==(const ::tokuly::video::v1::SetPartyVideoRequest& a, const ::tokuly::video::v1::SetPartyVideoRequest& b);
inline bool operator!=(const ::tokuly::video::v1::SetPartyVideoRequest& a, const ::tokuly::video::v1::SetPartyVideoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyVideoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyVideoResponse& out);
inline bool operator==(const ::tokuly::video::v1::SetPartyVideoResponse& a, const ::tokuly::video::v1::SetPartyVideoResponse& b);
inline bool operator!=(const ::tokuly::video::v1::SetPartyVideoResponse& a, const ::tokuly::video::v1::SetPartyVideoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetWatchHistoryPausedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetWatchHistoryPausedRequest& out);
inline bool operator==(const ::tokuly::video::v1::SetWatchHistoryPausedRequest& a, const ::tokuly::video::v1::SetWatchHistoryPausedRequest& b);
inline bool operator!=(const ::tokuly::video::v1::SetWatchHistoryPausedRequest& a, const ::tokuly::video::v1::SetWatchHistoryPausedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetWatchHistoryPausedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetWatchHistoryPausedResponse& out);
inline bool operator==(const ::tokuly::video::v1::SetWatchHistoryPausedResponse& a, const ::tokuly::video::v1::SetWatchHistoryPausedResponse& b);
inline bool operator!=(const ::tokuly::video::v1::SetWatchHistoryPausedResponse& a, const ::tokuly::video::v1::SetWatchHistoryPausedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::StartPlaybackRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::StartPlaybackRequest& out);
inline bool operator==(const ::tokuly::video::v1::StartPlaybackRequest& a, const ::tokuly::video::v1::StartPlaybackRequest& b);
inline bool operator!=(const ::tokuly::video::v1::StartPlaybackRequest& a, const ::tokuly::video::v1::StartPlaybackRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::StartPlaybackResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::StartPlaybackResponse& out);
inline bool operator==(const ::tokuly::video::v1::StartPlaybackResponse& a, const ::tokuly::video::v1::StartPlaybackResponse& b);
inline bool operator!=(const ::tokuly::video::v1::StartPlaybackResponse& a, const ::tokuly::video::v1::StartPlaybackResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SubscribeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SubscribeRequest& out);
inline bool operator==(const ::tokuly::video::v1::SubscribeRequest& a, const ::tokuly::video::v1::SubscribeRequest& b);
inline bool operator!=(const ::tokuly::video::v1::SubscribeRequest& a, const ::tokuly::video::v1::SubscribeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SubscribeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SubscribeResponse& out);
inline bool operator==(const ::tokuly::video::v1::SubscribeResponse& a, const ::tokuly::video::v1::SubscribeResponse& b);
inline bool operator!=(const ::tokuly::video::v1::SubscribeResponse& a, const ::tokuly::video::v1::SubscribeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Subscriber& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Subscriber& out);
inline bool operator==(const ::tokuly::video::v1::Subscriber& a, const ::tokuly::video::v1::Subscriber& b);
inline bool operator!=(const ::tokuly::video::v1::Subscriber& a, const ::tokuly::video::v1::Subscriber& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Subscription& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Subscription& out);
inline bool operator==(const ::tokuly::video::v1::Subscription& a, const ::tokuly::video::v1::Subscription& b);
inline bool operator!=(const ::tokuly::video::v1::Subscription& a, const ::tokuly::video::v1::Subscription& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SubtitleTrack& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SubtitleTrack& out);
inline bool operator==(const ::tokuly::video::v1::SubtitleTrack& a, const ::tokuly::video::v1::SubtitleTrack& b);
inline bool operator!=(const ::tokuly::video::v1::SubtitleTrack& a, const ::tokuly::video::v1::SubtitleTrack& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SuggestGamesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SuggestGamesRequest& out);
inline bool operator==(const ::tokuly::video::v1::SuggestGamesRequest& a, const ::tokuly::video::v1::SuggestGamesRequest& b);
inline bool operator!=(const ::tokuly::video::v1::SuggestGamesRequest& a, const ::tokuly::video::v1::SuggestGamesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SuggestGamesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SuggestGamesResponse& out);
inline bool operator==(const ::tokuly::video::v1::SuggestGamesResponse& a, const ::tokuly::video::v1::SuggestGamesResponse& b);
inline bool operator!=(const ::tokuly::video::v1::SuggestGamesResponse& a, const ::tokuly::video::v1::SuggestGamesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::TagList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::TagList& out);
inline bool operator==(const ::tokuly::video::v1::TagList& a, const ::tokuly::video::v1::TagList& b);
inline bool operator!=(const ::tokuly::video::v1::TagList& a, const ::tokuly::video::v1::TagList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::TrafficSourceStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::TrafficSourceStats& out);
inline bool operator==(const ::tokuly::video::v1::TrafficSourceStats& a, const ::tokuly::video::v1::TrafficSourceStats& b);
inline bool operator!=(const ::tokuly::video::v1::TrafficSourceStats& a, const ::tokuly::video::v1::TrafficSourceStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UndoNotInterestedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UndoNotInterestedRequest& out);
inline bool operator==(const ::tokuly::video::v1::UndoNotInterestedRequest& a, const ::tokuly::video::v1::UndoNotInterestedRequest& b);
inline bool operator!=(const ::tokuly::video::v1::UndoNotInterestedRequest& a, const ::tokuly::video::v1::UndoNotInterestedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UndoNotInterestedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UndoNotInterestedResponse& out);
inline bool operator==(const ::tokuly::video::v1::UndoNotInterestedResponse& a, const ::tokuly::video::v1::UndoNotInterestedResponse& b);
inline bool operator!=(const ::tokuly::video::v1::UndoNotInterestedResponse& a, const ::tokuly::video::v1::UndoNotInterestedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UnpublishVideoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UnpublishVideoRequest& out);
inline bool operator==(const ::tokuly::video::v1::UnpublishVideoRequest& a, const ::tokuly::video::v1::UnpublishVideoRequest& b);
inline bool operator!=(const ::tokuly::video::v1::UnpublishVideoRequest& a, const ::tokuly::video::v1::UnpublishVideoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UnpublishVideoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UnpublishVideoResponse& out);
inline bool operator==(const ::tokuly::video::v1::UnpublishVideoResponse& a, const ::tokuly::video::v1::UnpublishVideoResponse& b);
inline bool operator!=(const ::tokuly::video::v1::UnpublishVideoResponse& a, const ::tokuly::video::v1::UnpublishVideoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UnsubscribeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UnsubscribeRequest& out);
inline bool operator==(const ::tokuly::video::v1::UnsubscribeRequest& a, const ::tokuly::video::v1::UnsubscribeRequest& b);
inline bool operator!=(const ::tokuly::video::v1::UnsubscribeRequest& a, const ::tokuly::video::v1::UnsubscribeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UnsubscribeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UnsubscribeResponse& out);
inline bool operator==(const ::tokuly::video::v1::UnsubscribeResponse& a, const ::tokuly::video::v1::UnsubscribeResponse& b);
inline bool operator!=(const ::tokuly::video::v1::UnsubscribeResponse& a, const ::tokuly::video::v1::UnsubscribeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateChannelRequest& out);
inline bool operator==(const ::tokuly::video::v1::UpdateChannelRequest& a, const ::tokuly::video::v1::UpdateChannelRequest& b);
inline bool operator!=(const ::tokuly::video::v1::UpdateChannelRequest& a, const ::tokuly::video::v1::UpdateChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateChannelResponse& out);
inline bool operator==(const ::tokuly::video::v1::UpdateChannelResponse& a, const ::tokuly::video::v1::UpdateChannelResponse& b);
inline bool operator!=(const ::tokuly::video::v1::UpdateChannelResponse& a, const ::tokuly::video::v1::UpdateChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdatePartyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdatePartyRequest& out);
inline bool operator==(const ::tokuly::video::v1::UpdatePartyRequest& a, const ::tokuly::video::v1::UpdatePartyRequest& b);
inline bool operator!=(const ::tokuly::video::v1::UpdatePartyRequest& a, const ::tokuly::video::v1::UpdatePartyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdatePartyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdatePartyResponse& out);
inline bool operator==(const ::tokuly::video::v1::UpdatePartyResponse& a, const ::tokuly::video::v1::UpdatePartyResponse& b);
inline bool operator!=(const ::tokuly::video::v1::UpdatePartyResponse& a, const ::tokuly::video::v1::UpdatePartyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdatePlaylistRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdatePlaylistRequest& out);
inline bool operator==(const ::tokuly::video::v1::UpdatePlaylistRequest& a, const ::tokuly::video::v1::UpdatePlaylistRequest& b);
inline bool operator!=(const ::tokuly::video::v1::UpdatePlaylistRequest& a, const ::tokuly::video::v1::UpdatePlaylistRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdatePlaylistResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdatePlaylistResponse& out);
inline bool operator==(const ::tokuly::video::v1::UpdatePlaylistResponse& a, const ::tokuly::video::v1::UpdatePlaylistResponse& b);
inline bool operator!=(const ::tokuly::video::v1::UpdatePlaylistResponse& a, const ::tokuly::video::v1::UpdatePlaylistResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateSubtitleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateSubtitleRequest& out);
inline bool operator==(const ::tokuly::video::v1::UpdateSubtitleRequest& a, const ::tokuly::video::v1::UpdateSubtitleRequest& b);
inline bool operator!=(const ::tokuly::video::v1::UpdateSubtitleRequest& a, const ::tokuly::video::v1::UpdateSubtitleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateSubtitleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateSubtitleResponse& out);
inline bool operator==(const ::tokuly::video::v1::UpdateSubtitleResponse& a, const ::tokuly::video::v1::UpdateSubtitleResponse& b);
inline bool operator!=(const ::tokuly::video::v1::UpdateSubtitleResponse& a, const ::tokuly::video::v1::UpdateSubtitleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateVideoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateVideoRequest& out);
inline bool operator==(const ::tokuly::video::v1::UpdateVideoRequest& a, const ::tokuly::video::v1::UpdateVideoRequest& b);
inline bool operator!=(const ::tokuly::video::v1::UpdateVideoRequest& a, const ::tokuly::video::v1::UpdateVideoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateVideoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateVideoResponse& out);
inline bool operator==(const ::tokuly::video::v1::UpdateVideoResponse& a, const ::tokuly::video::v1::UpdateVideoResponse& b);
inline bool operator!=(const ::tokuly::video::v1::UpdateVideoResponse& a, const ::tokuly::video::v1::UpdateVideoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Video& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Video& out);
inline bool operator==(const ::tokuly::video::v1::Video& a, const ::tokuly::video::v1::Video& b);
inline bool operator!=(const ::tokuly::video::v1::Video& a, const ::tokuly::video::v1::Video& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoEvent& out);
inline bool operator==(const ::tokuly::video::v1::VideoEvent& a, const ::tokuly::video::v1::VideoEvent& b);
inline bool operator!=(const ::tokuly::video::v1::VideoEvent& a, const ::tokuly::video::v1::VideoEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoStats& out);
inline bool operator==(const ::tokuly::video::v1::VideoStats& a, const ::tokuly::video::v1::VideoStats& b);
inline bool operator!=(const ::tokuly::video::v1::VideoStats& a, const ::tokuly::video::v1::VideoStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoStudioInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoStudioInfo& out);
inline bool operator==(const ::tokuly::video::v1::VideoStudioInfo& a, const ::tokuly::video::v1::VideoStudioInfo& b);
inline bool operator!=(const ::tokuly::video::v1::VideoStudioInfo& a, const ::tokuly::video::v1::VideoStudioInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoSummary& out);
inline bool operator==(const ::tokuly::video::v1::VideoSummary& a, const ::tokuly::video::v1::VideoSummary& b);
inline bool operator!=(const ::tokuly::video::v1::VideoSummary& a, const ::tokuly::video::v1::VideoSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoViewerState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoViewerState& out);
inline bool operator==(const ::tokuly::video::v1::VideoViewerState& a, const ::tokuly::video::v1::VideoViewerState& b);
inline bool operator!=(const ::tokuly::video::v1::VideoViewerState& a, const ::tokuly::video::v1::VideoViewerState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::WatchHistoryItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::WatchHistoryItem& out);
inline bool operator==(const ::tokuly::video::v1::WatchHistoryItem& a, const ::tokuly::video::v1::WatchHistoryItem& b);
inline bool operator!=(const ::tokuly::video::v1::WatchHistoryItem& a, const ::tokuly::video::v1::WatchHistoryItem& b);

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::ChannelSectionKind value) {
  switch (value) {
    case ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_UNSPECIFIED: return ::tokuly::Json("CHANNEL_SECTION_KIND_UNSPECIFIED");
    case ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_TRAILER: return ::tokuly::Json("CHANNEL_SECTION_KIND_TRAILER");
    case ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_LATEST: return ::tokuly::Json("CHANNEL_SECTION_KIND_LATEST");
    case ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_POPULAR: return ::tokuly::Json("CHANNEL_SECTION_KIND_POPULAR");
    case ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_LIVE_ARCHIVES: return ::tokuly::Json("CHANNEL_SECTION_KIND_LIVE_ARCHIVES");
    case ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_PLAYLISTS: return ::tokuly::Json("CHANNEL_SECTION_KIND_PLAYLISTS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelSectionKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHANNEL_SECTION_KIND_UNSPECIFIED") { out = ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_UNSPECIFIED; return; }
    if (name == "CHANNEL_SECTION_KIND_TRAILER") { out = ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_TRAILER; return; }
    if (name == "CHANNEL_SECTION_KIND_LATEST") { out = ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_LATEST; return; }
    if (name == "CHANNEL_SECTION_KIND_POPULAR") { out = ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_POPULAR; return; }
    if (name == "CHANNEL_SECTION_KIND_LIVE_ARCHIVES") { out = ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_LIVE_ARCHIVES; return; }
    if (name == "CHANNEL_SECTION_KIND_PLAYLISTS") { out = ::tokuly::video::v1::ChannelSectionKind::CHANNEL_SECTION_KIND_PLAYLISTS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::ChannelSectionKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::ChannelVideoSort value) {
  switch (value) {
    case ::tokuly::video::v1::ChannelVideoSort::CHANNEL_VIDEO_SORT_UNSPECIFIED: return ::tokuly::Json("CHANNEL_VIDEO_SORT_UNSPECIFIED");
    case ::tokuly::video::v1::ChannelVideoSort::CHANNEL_VIDEO_SORT_NEWEST: return ::tokuly::Json("CHANNEL_VIDEO_SORT_NEWEST");
    case ::tokuly::video::v1::ChannelVideoSort::CHANNEL_VIDEO_SORT_POPULAR: return ::tokuly::Json("CHANNEL_VIDEO_SORT_POPULAR");
    case ::tokuly::video::v1::ChannelVideoSort::CHANNEL_VIDEO_SORT_OLDEST: return ::tokuly::Json("CHANNEL_VIDEO_SORT_OLDEST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelVideoSort& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHANNEL_VIDEO_SORT_UNSPECIFIED") { out = ::tokuly::video::v1::ChannelVideoSort::CHANNEL_VIDEO_SORT_UNSPECIFIED; return; }
    if (name == "CHANNEL_VIDEO_SORT_NEWEST") { out = ::tokuly::video::v1::ChannelVideoSort::CHANNEL_VIDEO_SORT_NEWEST; return; }
    if (name == "CHANNEL_VIDEO_SORT_POPULAR") { out = ::tokuly::video::v1::ChannelVideoSort::CHANNEL_VIDEO_SORT_POPULAR; return; }
    if (name == "CHANNEL_VIDEO_SORT_OLDEST") { out = ::tokuly::video::v1::ChannelVideoSort::CHANNEL_VIDEO_SORT_OLDEST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::ChannelVideoSort>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::NotificationLevel value) {
  switch (value) {
    case ::tokuly::video::v1::NotificationLevel::NOTIFICATION_LEVEL_UNSPECIFIED: return ::tokuly::Json("NOTIFICATION_LEVEL_UNSPECIFIED");
    case ::tokuly::video::v1::NotificationLevel::NOTIFICATION_LEVEL_NONE: return ::tokuly::Json("NOTIFICATION_LEVEL_NONE");
    case ::tokuly::video::v1::NotificationLevel::NOTIFICATION_LEVEL_PERSONALIZED: return ::tokuly::Json("NOTIFICATION_LEVEL_PERSONALIZED");
    case ::tokuly::video::v1::NotificationLevel::NOTIFICATION_LEVEL_ALL: return ::tokuly::Json("NOTIFICATION_LEVEL_ALL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::NotificationLevel& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "NOTIFICATION_LEVEL_UNSPECIFIED") { out = ::tokuly::video::v1::NotificationLevel::NOTIFICATION_LEVEL_UNSPECIFIED; return; }
    if (name == "NOTIFICATION_LEVEL_NONE") { out = ::tokuly::video::v1::NotificationLevel::NOTIFICATION_LEVEL_NONE; return; }
    if (name == "NOTIFICATION_LEVEL_PERSONALIZED") { out = ::tokuly::video::v1::NotificationLevel::NOTIFICATION_LEVEL_PERSONALIZED; return; }
    if (name == "NOTIFICATION_LEVEL_ALL") { out = ::tokuly::video::v1::NotificationLevel::NOTIFICATION_LEVEL_ALL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::NotificationLevel>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PartyEndReason value) {
  switch (value) {
    case ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_UNSPECIFIED: return ::tokuly::Json("PARTY_END_REASON_UNSPECIFIED");
    case ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_ENDED_BY_HOST: return ::tokuly::Json("PARTY_END_REASON_ENDED_BY_HOST");
    case ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_EMPTY: return ::tokuly::Json("PARTY_END_REASON_EMPTY");
    case ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_EXPIRED: return ::tokuly::Json("PARTY_END_REASON_EXPIRED");
    case ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_VIDEO_UNAVAILABLE: return ::tokuly::Json("PARTY_END_REASON_VIDEO_UNAVAILABLE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyEndReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PARTY_END_REASON_UNSPECIFIED") { out = ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_UNSPECIFIED; return; }
    if (name == "PARTY_END_REASON_ENDED_BY_HOST") { out = ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_ENDED_BY_HOST; return; }
    if (name == "PARTY_END_REASON_EMPTY") { out = ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_EMPTY; return; }
    if (name == "PARTY_END_REASON_EXPIRED") { out = ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_EXPIRED; return; }
    if (name == "PARTY_END_REASON_VIDEO_UNAVAILABLE") { out = ::tokuly::video::v1::PartyEndReason::PARTY_END_REASON_VIDEO_UNAVAILABLE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::PartyEndReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PartyLeaveReason value) {
  switch (value) {
    case ::tokuly::video::v1::PartyLeaveReason::PARTY_LEAVE_REASON_UNSPECIFIED: return ::tokuly::Json("PARTY_LEAVE_REASON_UNSPECIFIED");
    case ::tokuly::video::v1::PartyLeaveReason::PARTY_LEAVE_REASON_LEFT: return ::tokuly::Json("PARTY_LEAVE_REASON_LEFT");
    case ::tokuly::video::v1::PartyLeaveReason::PARTY_LEAVE_REASON_REMOVED: return ::tokuly::Json("PARTY_LEAVE_REASON_REMOVED");
    case ::tokuly::video::v1::PartyLeaveReason::PARTY_LEAVE_REASON_TIMED_OUT: return ::tokuly::Json("PARTY_LEAVE_REASON_TIMED_OUT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyLeaveReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PARTY_LEAVE_REASON_UNSPECIFIED") { out = ::tokuly::video::v1::PartyLeaveReason::PARTY_LEAVE_REASON_UNSPECIFIED; return; }
    if (name == "PARTY_LEAVE_REASON_LEFT") { out = ::tokuly::video::v1::PartyLeaveReason::PARTY_LEAVE_REASON_LEFT; return; }
    if (name == "PARTY_LEAVE_REASON_REMOVED") { out = ::tokuly::video::v1::PartyLeaveReason::PARTY_LEAVE_REASON_REMOVED; return; }
    if (name == "PARTY_LEAVE_REASON_TIMED_OUT") { out = ::tokuly::video::v1::PartyLeaveReason::PARTY_LEAVE_REASON_TIMED_OUT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::PartyLeaveReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PartyRole value) {
  switch (value) {
    case ::tokuly::video::v1::PartyRole::PARTY_ROLE_UNSPECIFIED: return ::tokuly::Json("PARTY_ROLE_UNSPECIFIED");
    case ::tokuly::video::v1::PartyRole::PARTY_ROLE_HOST: return ::tokuly::Json("PARTY_ROLE_HOST");
    case ::tokuly::video::v1::PartyRole::PARTY_ROLE_COHOST: return ::tokuly::Json("PARTY_ROLE_COHOST");
    case ::tokuly::video::v1::PartyRole::PARTY_ROLE_MEMBER: return ::tokuly::Json("PARTY_ROLE_MEMBER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyRole& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PARTY_ROLE_UNSPECIFIED") { out = ::tokuly::video::v1::PartyRole::PARTY_ROLE_UNSPECIFIED; return; }
    if (name == "PARTY_ROLE_HOST") { out = ::tokuly::video::v1::PartyRole::PARTY_ROLE_HOST; return; }
    if (name == "PARTY_ROLE_COHOST") { out = ::tokuly::video::v1::PartyRole::PARTY_ROLE_COHOST; return; }
    if (name == "PARTY_ROLE_MEMBER") { out = ::tokuly::video::v1::PartyRole::PARTY_ROLE_MEMBER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::PartyRole>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PlaybackBlock value) {
  switch (value) {
    case ::tokuly::video::v1::PlaybackBlock::PLAYBACK_BLOCK_UNSPECIFIED: return ::tokuly::Json("PLAYBACK_BLOCK_UNSPECIFIED");
    case ::tokuly::video::v1::PlaybackBlock::PLAYBACK_BLOCK_SIGN_IN_REQUIRED: return ::tokuly::Json("PLAYBACK_BLOCK_SIGN_IN_REQUIRED");
    case ::tokuly::video::v1::PlaybackBlock::PLAYBACK_BLOCK_AGE_RESTRICTED: return ::tokuly::Json("PLAYBACK_BLOCK_AGE_RESTRICTED");
    case ::tokuly::video::v1::PlaybackBlock::PLAYBACK_BLOCK_NOT_READY: return ::tokuly::Json("PLAYBACK_BLOCK_NOT_READY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PlaybackBlock& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLAYBACK_BLOCK_UNSPECIFIED") { out = ::tokuly::video::v1::PlaybackBlock::PLAYBACK_BLOCK_UNSPECIFIED; return; }
    if (name == "PLAYBACK_BLOCK_SIGN_IN_REQUIRED") { out = ::tokuly::video::v1::PlaybackBlock::PLAYBACK_BLOCK_SIGN_IN_REQUIRED; return; }
    if (name == "PLAYBACK_BLOCK_AGE_RESTRICTED") { out = ::tokuly::video::v1::PlaybackBlock::PLAYBACK_BLOCK_AGE_RESTRICTED; return; }
    if (name == "PLAYBACK_BLOCK_NOT_READY") { out = ::tokuly::video::v1::PlaybackBlock::PLAYBACK_BLOCK_NOT_READY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::PlaybackBlock>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::PlaylistKind value) {
  switch (value) {
    case ::tokuly::video::v1::PlaylistKind::PLAYLIST_KIND_UNSPECIFIED: return ::tokuly::Json("PLAYLIST_KIND_UNSPECIFIED");
    case ::tokuly::video::v1::PlaylistKind::PLAYLIST_KIND_CUSTOM: return ::tokuly::Json("PLAYLIST_KIND_CUSTOM");
    case ::tokuly::video::v1::PlaylistKind::PLAYLIST_KIND_WATCH_LATER: return ::tokuly::Json("PLAYLIST_KIND_WATCH_LATER");
    case ::tokuly::video::v1::PlaylistKind::PLAYLIST_KIND_LIKED: return ::tokuly::Json("PLAYLIST_KIND_LIKED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PlaylistKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLAYLIST_KIND_UNSPECIFIED") { out = ::tokuly::video::v1::PlaylistKind::PLAYLIST_KIND_UNSPECIFIED; return; }
    if (name == "PLAYLIST_KIND_CUSTOM") { out = ::tokuly::video::v1::PlaylistKind::PLAYLIST_KIND_CUSTOM; return; }
    if (name == "PLAYLIST_KIND_WATCH_LATER") { out = ::tokuly::video::v1::PlaylistKind::PLAYLIST_KIND_WATCH_LATER; return; }
    if (name == "PLAYLIST_KIND_LIKED") { out = ::tokuly::video::v1::PlaylistKind::PLAYLIST_KIND_LIKED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::PlaylistKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::ProcessingState value) {
  switch (value) {
    case ::tokuly::video::v1::ProcessingState::PROCESSING_STATE_UNSPECIFIED: return ::tokuly::Json("PROCESSING_STATE_UNSPECIFIED");
    case ::tokuly::video::v1::ProcessingState::PROCESSING_STATE_PROCESSING: return ::tokuly::Json("PROCESSING_STATE_PROCESSING");
    case ::tokuly::video::v1::ProcessingState::PROCESSING_STATE_READY: return ::tokuly::Json("PROCESSING_STATE_READY");
    case ::tokuly::video::v1::ProcessingState::PROCESSING_STATE_FAILED: return ::tokuly::Json("PROCESSING_STATE_FAILED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ProcessingState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PROCESSING_STATE_UNSPECIFIED") { out = ::tokuly::video::v1::ProcessingState::PROCESSING_STATE_UNSPECIFIED; return; }
    if (name == "PROCESSING_STATE_PROCESSING") { out = ::tokuly::video::v1::ProcessingState::PROCESSING_STATE_PROCESSING; return; }
    if (name == "PROCESSING_STATE_READY") { out = ::tokuly::video::v1::ProcessingState::PROCESSING_STATE_READY; return; }
    if (name == "PROCESSING_STATE_FAILED") { out = ::tokuly::video::v1::ProcessingState::PROCESSING_STATE_FAILED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::ProcessingState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::Rating value) {
  switch (value) {
    case ::tokuly::video::v1::Rating::RATING_UNSPECIFIED: return ::tokuly::Json("RATING_UNSPECIFIED");
    case ::tokuly::video::v1::Rating::RATING_NONE: return ::tokuly::Json("RATING_NONE");
    case ::tokuly::video::v1::Rating::RATING_LIKE: return ::tokuly::Json("RATING_LIKE");
    case ::tokuly::video::v1::Rating::RATING_DISLIKE: return ::tokuly::Json("RATING_DISLIKE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Rating& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RATING_UNSPECIFIED") { out = ::tokuly::video::v1::Rating::RATING_UNSPECIFIED; return; }
    if (name == "RATING_NONE") { out = ::tokuly::video::v1::Rating::RATING_NONE; return; }
    if (name == "RATING_LIKE") { out = ::tokuly::video::v1::Rating::RATING_LIKE; return; }
    if (name == "RATING_DISLIKE") { out = ::tokuly::video::v1::Rating::RATING_DISLIKE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::Rating>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::SubtitleFormat value) {
  switch (value) {
    case ::tokuly::video::v1::SubtitleFormat::SUBTITLE_FORMAT_UNSPECIFIED: return ::tokuly::Json("SUBTITLE_FORMAT_UNSPECIFIED");
    case ::tokuly::video::v1::SubtitleFormat::SUBTITLE_FORMAT_VTT: return ::tokuly::Json("SUBTITLE_FORMAT_VTT");
    case ::tokuly::video::v1::SubtitleFormat::SUBTITLE_FORMAT_SRT: return ::tokuly::Json("SUBTITLE_FORMAT_SRT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SubtitleFormat& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SUBTITLE_FORMAT_UNSPECIFIED") { out = ::tokuly::video::v1::SubtitleFormat::SUBTITLE_FORMAT_UNSPECIFIED; return; }
    if (name == "SUBTITLE_FORMAT_VTT") { out = ::tokuly::video::v1::SubtitleFormat::SUBTITLE_FORMAT_VTT; return; }
    if (name == "SUBTITLE_FORMAT_SRT") { out = ::tokuly::video::v1::SubtitleFormat::SUBTITLE_FORMAT_SRT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::SubtitleFormat>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::TrafficSource value) {
  switch (value) {
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_UNSPECIFIED: return ::tokuly::Json("TRAFFIC_SOURCE_UNSPECIFIED");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_DIRECT: return ::tokuly::Json("TRAFFIC_SOURCE_DIRECT");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_HOME: return ::tokuly::Json("TRAFFIC_SOURCE_HOME");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_SUBSCRIPTIONS: return ::tokuly::Json("TRAFFIC_SOURCE_SUBSCRIPTIONS");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_TRENDING: return ::tokuly::Json("TRAFFIC_SOURCE_TRENDING");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_RELATED: return ::tokuly::Json("TRAFFIC_SOURCE_RELATED");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_SEARCH: return ::tokuly::Json("TRAFFIC_SOURCE_SEARCH");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_CHANNEL: return ::tokuly::Json("TRAFFIC_SOURCE_CHANNEL");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_PLAYLIST: return ::tokuly::Json("TRAFFIC_SOURCE_PLAYLIST");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_NOTIFICATION: return ::tokuly::Json("TRAFFIC_SOURCE_NOTIFICATION");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_FRIENDS: return ::tokuly::Json("TRAFFIC_SOURCE_FRIENDS");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_WATCH_PARTY: return ::tokuly::Json("TRAFFIC_SOURCE_WATCH_PARTY");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_EXTERNAL: return ::tokuly::Json("TRAFFIC_SOURCE_EXTERNAL");
    case ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_HISTORY: return ::tokuly::Json("TRAFFIC_SOURCE_HISTORY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::TrafficSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TRAFFIC_SOURCE_UNSPECIFIED") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_UNSPECIFIED; return; }
    if (name == "TRAFFIC_SOURCE_DIRECT") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_DIRECT; return; }
    if (name == "TRAFFIC_SOURCE_HOME") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_HOME; return; }
    if (name == "TRAFFIC_SOURCE_SUBSCRIPTIONS") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_SUBSCRIPTIONS; return; }
    if (name == "TRAFFIC_SOURCE_TRENDING") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_TRENDING; return; }
    if (name == "TRAFFIC_SOURCE_RELATED") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_RELATED; return; }
    if (name == "TRAFFIC_SOURCE_SEARCH") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_SEARCH; return; }
    if (name == "TRAFFIC_SOURCE_CHANNEL") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_CHANNEL; return; }
    if (name == "TRAFFIC_SOURCE_PLAYLIST") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_PLAYLIST; return; }
    if (name == "TRAFFIC_SOURCE_NOTIFICATION") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_NOTIFICATION; return; }
    if (name == "TRAFFIC_SOURCE_FRIENDS") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_FRIENDS; return; }
    if (name == "TRAFFIC_SOURCE_WATCH_PARTY") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_WATCH_PARTY; return; }
    if (name == "TRAFFIC_SOURCE_EXTERNAL") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_EXTERNAL; return; }
    if (name == "TRAFFIC_SOURCE_HISTORY") { out = ::tokuly::video::v1::TrafficSource::TRAFFIC_SOURCE_HISTORY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::TrafficSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::VideoCategory value) {
  switch (value) {
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_UNSPECIFIED: return ::tokuly::Json("VIDEO_CATEGORY_UNSPECIFIED");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_GAMING: return ::tokuly::Json("VIDEO_CATEGORY_GAMING");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_TALK: return ::tokuly::Json("VIDEO_CATEGORY_TALK");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_MUSIC: return ::tokuly::Json("VIDEO_CATEGORY_MUSIC");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_ENTERTAINMENT: return ::tokuly::Json("VIDEO_CATEGORY_ENTERTAINMENT");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_DAILY_LIFE: return ::tokuly::Json("VIDEO_CATEGORY_DAILY_LIFE");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_TRAVEL: return ::tokuly::Json("VIDEO_CATEGORY_TRAVEL");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_FOOD: return ::tokuly::Json("VIDEO_CATEGORY_FOOD");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_SPORTS: return ::tokuly::Json("VIDEO_CATEGORY_SPORTS");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_EDUCATION: return ::tokuly::Json("VIDEO_CATEGORY_EDUCATION");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_TECH: return ::tokuly::Json("VIDEO_CATEGORY_TECH");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_ART: return ::tokuly::Json("VIDEO_CATEGORY_ART");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_PETS: return ::tokuly::Json("VIDEO_CATEGORY_PETS");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_NEWS: return ::tokuly::Json("VIDEO_CATEGORY_NEWS");
    case ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_OTHER: return ::tokuly::Json("VIDEO_CATEGORY_OTHER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoCategory& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "VIDEO_CATEGORY_UNSPECIFIED") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_UNSPECIFIED; return; }
    if (name == "VIDEO_CATEGORY_GAMING") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_GAMING; return; }
    if (name == "VIDEO_CATEGORY_TALK") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_TALK; return; }
    if (name == "VIDEO_CATEGORY_MUSIC") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_MUSIC; return; }
    if (name == "VIDEO_CATEGORY_ENTERTAINMENT") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_ENTERTAINMENT; return; }
    if (name == "VIDEO_CATEGORY_DAILY_LIFE") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_DAILY_LIFE; return; }
    if (name == "VIDEO_CATEGORY_TRAVEL") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_TRAVEL; return; }
    if (name == "VIDEO_CATEGORY_FOOD") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_FOOD; return; }
    if (name == "VIDEO_CATEGORY_SPORTS") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_SPORTS; return; }
    if (name == "VIDEO_CATEGORY_EDUCATION") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_EDUCATION; return; }
    if (name == "VIDEO_CATEGORY_TECH") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_TECH; return; }
    if (name == "VIDEO_CATEGORY_ART") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_ART; return; }
    if (name == "VIDEO_CATEGORY_PETS") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_PETS; return; }
    if (name == "VIDEO_CATEGORY_NEWS") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_NEWS; return; }
    if (name == "VIDEO_CATEGORY_OTHER") { out = ::tokuly::video::v1::VideoCategory::VIDEO_CATEGORY_OTHER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::VideoCategory>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::VideoOrigin value) {
  switch (value) {
    case ::tokuly::video::v1::VideoOrigin::VIDEO_ORIGIN_UNSPECIFIED: return ::tokuly::Json("VIDEO_ORIGIN_UNSPECIFIED");
    case ::tokuly::video::v1::VideoOrigin::VIDEO_ORIGIN_UPLOAD: return ::tokuly::Json("VIDEO_ORIGIN_UPLOAD");
    case ::tokuly::video::v1::VideoOrigin::VIDEO_ORIGIN_LIVE_ARCHIVE: return ::tokuly::Json("VIDEO_ORIGIN_LIVE_ARCHIVE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoOrigin& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "VIDEO_ORIGIN_UNSPECIFIED") { out = ::tokuly::video::v1::VideoOrigin::VIDEO_ORIGIN_UNSPECIFIED; return; }
    if (name == "VIDEO_ORIGIN_UPLOAD") { out = ::tokuly::video::v1::VideoOrigin::VIDEO_ORIGIN_UPLOAD; return; }
    if (name == "VIDEO_ORIGIN_LIVE_ARCHIVE") { out = ::tokuly::video::v1::VideoOrigin::VIDEO_ORIGIN_LIVE_ARCHIVE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::VideoOrigin>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::video::v1::VideoStatus value) {
  switch (value) {
    case ::tokuly::video::v1::VideoStatus::VIDEO_STATUS_UNSPECIFIED: return ::tokuly::Json("VIDEO_STATUS_UNSPECIFIED");
    case ::tokuly::video::v1::VideoStatus::VIDEO_STATUS_DRAFT: return ::tokuly::Json("VIDEO_STATUS_DRAFT");
    case ::tokuly::video::v1::VideoStatus::VIDEO_STATUS_SCHEDULED: return ::tokuly::Json("VIDEO_STATUS_SCHEDULED");
    case ::tokuly::video::v1::VideoStatus::VIDEO_STATUS_PUBLISHED: return ::tokuly::Json("VIDEO_STATUS_PUBLISHED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "VIDEO_STATUS_UNSPECIFIED") { out = ::tokuly::video::v1::VideoStatus::VIDEO_STATUS_UNSPECIFIED; return; }
    if (name == "VIDEO_STATUS_DRAFT") { out = ::tokuly::video::v1::VideoStatus::VIDEO_STATUS_DRAFT; return; }
    if (name == "VIDEO_STATUS_SCHEDULED") { out = ::tokuly::video::v1::VideoStatus::VIDEO_STATUS_SCHEDULED; return; }
    if (name == "VIDEO_STATUS_PUBLISHED") { out = ::tokuly::video::v1::VideoStatus::VIDEO_STATUS_PUBLISHED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::video::v1::VideoStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AddPlaylistItemRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AddPlaylistItemRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
}
inline bool operator==(const ::tokuly::video::v1::AddPlaylistItemRequest& a, const ::tokuly::video::v1::AddPlaylistItemRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::AddPlaylistItemRequest& a, const ::tokuly::video::v1::AddPlaylistItemRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AddPlaylistItemResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.playlist) obj["playlist"] = toJsonValue(*value.playlist);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AddPlaylistItemResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlist")) fromJsonValue(json["playlist"], out.playlist);
}
inline bool operator==(const ::tokuly::video::v1::AddPlaylistItemResponse& a, const ::tokuly::video::v1::AddPlaylistItemResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::AddPlaylistItemResponse& a, const ::tokuly::video::v1::AddPlaylistItemResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AddSubtitleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (value.is_default != 0) obj["isDefault"] = toJsonValue(value.is_default);
  if (auto* alt = std::get_if<::tokuly::video::v1::AddSubtitleRequest::Oneof_source_asset_id>(&value.source)) {
    obj["assetId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::AddSubtitleRequest::Oneof_source_content>(&value.source)) {
    obj["content"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AddSubtitleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("isDefault")) fromJsonValue(json["isDefault"], out.is_default);
  if (json.contains("assetId")) {
    ::tokuly::video::v1::AddSubtitleRequest::Oneof_source_asset_id alt;
    fromJsonValue(json["assetId"], alt.value);
    out.source = std::move(alt);
  }
  if (json.contains("content")) {
    ::tokuly::video::v1::AddSubtitleRequest::Oneof_source_content alt;
    fromJsonValue(json["content"], alt.value);
    out.source = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::video::v1::AddSubtitleRequest& a, const ::tokuly::video::v1::AddSubtitleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::AddSubtitleRequest& a, const ::tokuly::video::v1::AddSubtitleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AddSubtitleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subtitle) obj["subtitle"] = toJsonValue(*value.subtitle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AddSubtitleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subtitle")) fromJsonValue(json["subtitle"], out.subtitle);
}
inline bool operator==(const ::tokuly::video::v1::AddSubtitleResponse& a, const ::tokuly::video::v1::AddSubtitleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::AddSubtitleResponse& a, const ::tokuly::video::v1::AddSubtitleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::AnalyticsTotals& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.views != 0) obj["views"] = toJsonValue(value.views);
  if (value.unique_viewers != 0) obj["uniqueViewers"] = toJsonValue(value.unique_viewers);
  if (value.watch_time_seconds != 0) obj["watchTimeSeconds"] = toJsonValue(value.watch_time_seconds);
  if (value.average_view_duration_seconds != 0) obj["averageViewDurationSeconds"] = toJsonValue(value.average_view_duration_seconds);
  if (value.subscribers_gained != 0) obj["subscribersGained"] = toJsonValue(value.subscribers_gained);
  if (value.subscribers_lost != 0) obj["subscribersLost"] = toJsonValue(value.subscribers_lost);
  if (value.likes != 0) obj["likes"] = toJsonValue(value.likes);
  if (value.dislikes != 0) obj["dislikes"] = toJsonValue(value.dislikes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::AnalyticsTotals& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("views")) fromJsonValue(json["views"], out.views);
  if (json.contains("uniqueViewers")) fromJsonValue(json["uniqueViewers"], out.unique_viewers);
  if (json.contains("watchTimeSeconds")) fromJsonValue(json["watchTimeSeconds"], out.watch_time_seconds);
  if (json.contains("averageViewDurationSeconds")) fromJsonValue(json["averageViewDurationSeconds"], out.average_view_duration_seconds);
  if (json.contains("subscribersGained")) fromJsonValue(json["subscribersGained"], out.subscribers_gained);
  if (json.contains("subscribersLost")) fromJsonValue(json["subscribersLost"], out.subscribers_lost);
  if (json.contains("likes")) fromJsonValue(json["likes"], out.likes);
  if (json.contains("dislikes")) fromJsonValue(json["dislikes"], out.dislikes);
}
inline bool operator==(const ::tokuly::video::v1::AnalyticsTotals& a, const ::tokuly::video::v1::AnalyticsTotals& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::AnalyticsTotals& a, const ::tokuly::video::v1::AnalyticsTotals& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::BatchGetVideosRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_ids.empty()) obj["videoIds"] = toJsonValue(value.video_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::BatchGetVideosRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoIds")) fromJsonValue(json["videoIds"], out.video_ids);
}
inline bool operator==(const ::tokuly::video::v1::BatchGetVideosRequest& a, const ::tokuly::video::v1::BatchGetVideosRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::BatchGetVideosRequest& a, const ::tokuly::video::v1::BatchGetVideosRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::BatchGetVideosResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.videos.empty()) obj["videos"] = toJsonValue(value.videos);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::BatchGetVideosResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videos")) fromJsonValue(json["videos"], out.videos);
}
inline bool operator==(const ::tokuly::video::v1::BatchGetVideosResponse& a, const ::tokuly::video::v1::BatchGetVideosResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::BatchGetVideosResponse& a, const ::tokuly::video::v1::BatchGetVideosResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Channel& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.banner) obj["banner"] = toJsonValue(*value.banner);
  if (!value.links.empty()) obj["links"] = toJsonValue(value.links);
  if (value.video_count != 0) obj["videoCount"] = toJsonValue(value.video_count);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (!value.trailer_video_id.empty()) obj["trailerVideoId"] = toJsonValue(value.trailer_video_id);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Channel& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("banner")) fromJsonValue(json["banner"], out.banner);
  if (json.contains("links")) fromJsonValue(json["links"], out.links);
  if (json.contains("videoCount")) fromJsonValue(json["videoCount"], out.video_count);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("trailerVideoId")) fromJsonValue(json["trailerVideoId"], out.trailer_video_id);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::video::v1::Channel& a, const ::tokuly::video::v1::Channel& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::Channel& a, const ::tokuly::video::v1::Channel& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChannelLink& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelLink& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
}
inline bool operator==(const ::tokuly::video::v1::ChannelLink& a, const ::tokuly::video::v1::ChannelLink& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ChannelLink& a, const ::tokuly::video::v1::ChannelLink& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChannelLinkList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.links.empty()) obj["links"] = toJsonValue(value.links);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelLinkList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("links")) fromJsonValue(json["links"], out.links);
}
inline bool operator==(const ::tokuly::video::v1::ChannelLinkList& a, const ::tokuly::video::v1::ChannelLinkList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ChannelLinkList& a, const ::tokuly::video::v1::ChannelLinkList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChannelSection& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.videos.empty()) obj["videos"] = toJsonValue(value.videos);
  if (!value.playlists.empty()) obj["playlists"] = toJsonValue(value.playlists);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelSection& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("videos")) fromJsonValue(json["videos"], out.videos);
  if (json.contains("playlists")) fromJsonValue(json["playlists"], out.playlists);
}
inline bool operator==(const ::tokuly::video::v1::ChannelSection& a, const ::tokuly::video::v1::ChannelSection& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ChannelSection& a, const ::tokuly::video::v1::ChannelSection& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChannelViewerState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.is_owner != 0) obj["isOwner"] = toJsonValue(value.is_owner);
  if (value.subscribed != 0) obj["subscribed"] = toJsonValue(value.subscribed);
  if (static_cast<int32_t>(value.notification_level) != 0) obj["notificationLevel"] = toJsonValue(value.notification_level);
  if (value.subscribed_at.seconds != 0 || value.subscribed_at.nanos != 0) obj["subscribedAt"] = toJsonValue(value.subscribed_at);
  if (value.is_default != 0) obj["isDefault"] = toJsonValue(value.is_default);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChannelViewerState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("isOwner")) fromJsonValue(json["isOwner"], out.is_owner);
  if (json.contains("subscribed")) fromJsonValue(json["subscribed"], out.subscribed);
  if (json.contains("notificationLevel")) fromJsonValue(json["notificationLevel"], out.notification_level);
  if (json.contains("subscribedAt")) fromJsonValue(json["subscribedAt"], out.subscribed_at);
  if (json.contains("isDefault")) fromJsonValue(json["isDefault"], out.is_default);
}
inline bool operator==(const ::tokuly::video::v1::ChannelViewerState& a, const ::tokuly::video::v1::ChannelViewerState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ChannelViewerState& a, const ::tokuly::video::v1::ChannelViewerState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Chapter& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.start_seconds != 0) obj["startSeconds"] = toJsonValue(value.start_seconds);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Chapter& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("startSeconds")) fromJsonValue(json["startSeconds"], out.start_seconds);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
}
inline bool operator==(const ::tokuly::video::v1::Chapter& a, const ::tokuly::video::v1::Chapter& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::Chapter& a, const ::tokuly::video::v1::Chapter& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ChapterList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.chapters.empty()) obj["chapters"] = toJsonValue(value.chapters);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ChapterList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("chapters")) fromJsonValue(json["chapters"], out.chapters);
}
inline bool operator==(const ::tokuly::video::v1::ChapterList& a, const ::tokuly::video::v1::ChapterList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ChapterList& a, const ::tokuly::video::v1::ChapterList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CheckChannelHandleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CheckChannelHandleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
}
inline bool operator==(const ::tokuly::video::v1::CheckChannelHandleRequest& a, const ::tokuly::video::v1::CheckChannelHandleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CheckChannelHandleRequest& a, const ::tokuly::video::v1::CheckChannelHandleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CheckChannelHandleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  if (!value.normalized.empty()) obj["normalized"] = toJsonValue(value.normalized);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CheckChannelHandleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
  if (json.contains("normalized")) fromJsonValue(json["normalized"], out.normalized);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::video::v1::CheckChannelHandleResponse& a, const ::tokuly::video::v1::CheckChannelHandleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CheckChannelHandleResponse& a, const ::tokuly::video::v1::CheckChannelHandleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ClearWatchHistoryRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ClearWatchHistoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::ClearWatchHistoryRequest& a, const ::tokuly::video::v1::ClearWatchHistoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ClearWatchHistoryRequest& a, const ::tokuly::video::v1::ClearWatchHistoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ClearWatchHistoryResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ClearWatchHistoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::ClearWatchHistoryResponse& a, const ::tokuly::video::v1::ClearWatchHistoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ClearWatchHistoryResponse& a, const ::tokuly::video::v1::ClearWatchHistoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreateChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.icon_asset_id.empty()) obj["iconAssetId"] = toJsonValue(value.icon_asset_id);
  if (!value.banner_asset_id.empty()) obj["bannerAssetId"] = toJsonValue(value.banner_asset_id);
  if (!value.links.empty()) obj["links"] = toJsonValue(value.links);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreateChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
  if (json.contains("bannerAssetId")) fromJsonValue(json["bannerAssetId"], out.banner_asset_id);
  if (json.contains("links")) fromJsonValue(json["links"], out.links);
}
inline bool operator==(const ::tokuly::video::v1::CreateChannelRequest& a, const ::tokuly::video::v1::CreateChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CreateChannelRequest& a, const ::tokuly::video::v1::CreateChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreateChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreateChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::video::v1::CreateChannelResponse& a, const ::tokuly::video::v1::CreateChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CreateChannelResponse& a, const ::tokuly::video::v1::CreateChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreatePartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  if (value.allow_guests) obj["allowGuests"] = toJsonValue(*value.allow_guests);
  if (value.position_seconds != 0) obj["positionSeconds"] = toJsonValue(value.position_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreatePartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
  if (json.contains("allowGuests")) fromJsonValue(json["allowGuests"], out.allow_guests);
  if (json.contains("positionSeconds")) fromJsonValue(json["positionSeconds"], out.position_seconds);
}
inline bool operator==(const ::tokuly::video::v1::CreatePartyRequest& a, const ::tokuly::video::v1::CreatePartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CreatePartyRequest& a, const ::tokuly::video::v1::CreatePartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreatePartyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreatePartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::video::v1::CreatePartyResponse& a, const ::tokuly::video::v1::CreatePartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CreatePartyResponse& a, const ::tokuly::video::v1::CreatePartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreatePlaylistRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreatePlaylistRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
}
inline bool operator==(const ::tokuly::video::v1::CreatePlaylistRequest& a, const ::tokuly::video::v1::CreatePlaylistRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CreatePlaylistRequest& a, const ::tokuly::video::v1::CreatePlaylistRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreatePlaylistResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.playlist) obj["playlist"] = toJsonValue(*value.playlist);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreatePlaylistResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlist")) fromJsonValue(json["playlist"], out.playlist);
}
inline bool operator==(const ::tokuly::video::v1::CreatePlaylistResponse& a, const ::tokuly::video::v1::CreatePlaylistResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CreatePlaylistResponse& a, const ::tokuly::video::v1::CreatePlaylistResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreateVideoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.game.empty()) obj["game"] = toJsonValue(value.game);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (value.age_restricted != 0) obj["ageRestricted"] = toJsonValue(value.age_restricted);
  if (value.comments_enabled) obj["commentsEnabled"] = toJsonValue(*value.comments_enabled);
  if (value.notify_subscribers) obj["notifySubscribers"] = toJsonValue(*value.notify_subscribers);
  if (!value.thumbnail_asset_id.empty()) obj["thumbnailAssetId"] = toJsonValue(value.thumbnail_asset_id);
  if (!value.chapters.empty()) obj["chapters"] = toJsonValue(value.chapters);
  if (value.allow_link != 0) obj["allowLink"] = toJsonValue(value.allow_link);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreateVideoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("game")) fromJsonValue(json["game"], out.game);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("ageRestricted")) fromJsonValue(json["ageRestricted"], out.age_restricted);
  if (json.contains("commentsEnabled")) fromJsonValue(json["commentsEnabled"], out.comments_enabled);
  if (json.contains("notifySubscribers")) fromJsonValue(json["notifySubscribers"], out.notify_subscribers);
  if (json.contains("thumbnailAssetId")) fromJsonValue(json["thumbnailAssetId"], out.thumbnail_asset_id);
  if (json.contains("chapters")) fromJsonValue(json["chapters"], out.chapters);
  if (json.contains("allowLink")) fromJsonValue(json["allowLink"], out.allow_link);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::video::v1::CreateVideoRequest& a, const ::tokuly::video::v1::CreateVideoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CreateVideoRequest& a, const ::tokuly::video::v1::CreateVideoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::CreateVideoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.video) obj["video"] = toJsonValue(*value.video);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::CreateVideoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
}
inline bool operator==(const ::tokuly::video::v1::CreateVideoResponse& a, const ::tokuly::video::v1::CreateVideoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::CreateVideoResponse& a, const ::tokuly::video::v1::CreateVideoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DailyAnalytics& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.views != 0) obj["views"] = toJsonValue(value.views);
  if (value.unique_viewers != 0) obj["uniqueViewers"] = toJsonValue(value.unique_viewers);
  if (value.watch_time_seconds != 0) obj["watchTimeSeconds"] = toJsonValue(value.watch_time_seconds);
  if (value.subscribers_gained != 0) obj["subscribersGained"] = toJsonValue(value.subscribers_gained);
  if (value.subscribers_lost != 0) obj["subscribersLost"] = toJsonValue(value.subscribers_lost);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DailyAnalytics& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("views")) fromJsonValue(json["views"], out.views);
  if (json.contains("uniqueViewers")) fromJsonValue(json["uniqueViewers"], out.unique_viewers);
  if (json.contains("watchTimeSeconds")) fromJsonValue(json["watchTimeSeconds"], out.watch_time_seconds);
  if (json.contains("subscribersGained")) fromJsonValue(json["subscribersGained"], out.subscribers_gained);
  if (json.contains("subscribersLost")) fromJsonValue(json["subscribersLost"], out.subscribers_lost);
}
inline bool operator==(const ::tokuly::video::v1::DailyAnalytics& a, const ::tokuly::video::v1::DailyAnalytics& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DailyAnalytics& a, const ::tokuly::video::v1::DailyAnalytics& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DateRange& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DateRange& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
}
inline bool operator==(const ::tokuly::video::v1::DateRange& a, const ::tokuly::video::v1::DateRange& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DateRange& a, const ::tokuly::video::v1::DateRange& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::video::v1::DeleteChannelRequest& a, const ::tokuly::video::v1::DeleteChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DeleteChannelRequest& a, const ::tokuly::video::v1::DeleteChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteChannelResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::DeleteChannelResponse& a, const ::tokuly::video::v1::DeleteChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DeleteChannelResponse& a, const ::tokuly::video::v1::DeleteChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeletePlaylistRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeletePlaylistRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
}
inline bool operator==(const ::tokuly::video::v1::DeletePlaylistRequest& a, const ::tokuly::video::v1::DeletePlaylistRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DeletePlaylistRequest& a, const ::tokuly::video::v1::DeletePlaylistRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeletePlaylistResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeletePlaylistResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::DeletePlaylistResponse& a, const ::tokuly::video::v1::DeletePlaylistResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DeletePlaylistResponse& a, const ::tokuly::video::v1::DeletePlaylistResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteSubtitleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subtitle_id.empty()) obj["subtitleId"] = toJsonValue(value.subtitle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteSubtitleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subtitleId")) fromJsonValue(json["subtitleId"], out.subtitle_id);
}
inline bool operator==(const ::tokuly::video::v1::DeleteSubtitleRequest& a, const ::tokuly::video::v1::DeleteSubtitleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DeleteSubtitleRequest& a, const ::tokuly::video::v1::DeleteSubtitleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteSubtitleResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteSubtitleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::DeleteSubtitleResponse& a, const ::tokuly::video::v1::DeleteSubtitleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DeleteSubtitleResponse& a, const ::tokuly::video::v1::DeleteSubtitleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteVideoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteVideoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
}
inline bool operator==(const ::tokuly::video::v1::DeleteVideoRequest& a, const ::tokuly::video::v1::DeleteVideoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DeleteVideoRequest& a, const ::tokuly::video::v1::DeleteVideoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::DeleteVideoResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::DeleteVideoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::DeleteVideoResponse& a, const ::tokuly::video::v1::DeleteVideoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::DeleteVideoResponse& a, const ::tokuly::video::v1::DeleteVideoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::EndPartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::EndPartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
}
inline bool operator==(const ::tokuly::video::v1::EndPartyRequest& a, const ::tokuly::video::v1::EndPartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::EndPartyRequest& a, const ::tokuly::video::v1::EndPartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::EndPartyResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::EndPartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::EndPartyResponse& a, const ::tokuly::video::v1::EndPartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::EndPartyResponse& a, const ::tokuly::video::v1::EndPartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelAnalyticsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.range) obj["range"] = toJsonValue(*value.range);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelAnalyticsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("range")) fromJsonValue(json["range"], out.range);
}
inline bool operator==(const ::tokuly::video::v1::GetChannelAnalyticsRequest& a, const ::tokuly::video::v1::GetChannelAnalyticsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetChannelAnalyticsRequest& a, const ::tokuly::video::v1::GetChannelAnalyticsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelAnalyticsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.totals) obj["totals"] = toJsonValue(*value.totals);
  if (!value.daily.empty()) obj["daily"] = toJsonValue(value.daily);
  if (!value.traffic_sources.empty()) obj["trafficSources"] = toJsonValue(value.traffic_sources);
  if (!value.top_videos.empty()) obj["topVideos"] = toJsonValue(value.top_videos);
  if (value.subscriber_count != 0) obj["subscriberCount"] = toJsonValue(value.subscriber_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelAnalyticsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("totals")) fromJsonValue(json["totals"], out.totals);
  if (json.contains("daily")) fromJsonValue(json["daily"], out.daily);
  if (json.contains("trafficSources")) fromJsonValue(json["trafficSources"], out.traffic_sources);
  if (json.contains("topVideos")) fromJsonValue(json["topVideos"], out.top_videos);
  if (json.contains("subscriberCount")) fromJsonValue(json["subscriberCount"], out.subscriber_count);
}
inline bool operator==(const ::tokuly::video::v1::GetChannelAnalyticsResponse& a, const ::tokuly::video::v1::GetChannelAnalyticsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetChannelAnalyticsResponse& a, const ::tokuly::video::v1::GetChannelAnalyticsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelPageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelPageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::video::v1::GetChannelPageRequest& a, const ::tokuly::video::v1::GetChannelPageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetChannelPageRequest& a, const ::tokuly::video::v1::GetChannelPageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelPageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (!value.sections.empty()) obj["sections"] = toJsonValue(value.sections);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelPageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("sections")) fromJsonValue(json["sections"], out.sections);
}
inline bool operator==(const ::tokuly::video::v1::GetChannelPageResponse& a, const ::tokuly::video::v1::GetChannelPageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetChannelPageResponse& a, const ::tokuly::video::v1::GetChannelPageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::video::v1::GetChannelRequest& a, const ::tokuly::video::v1::GetChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetChannelRequest& a, const ::tokuly::video::v1::GetChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::video::v1::GetChannelResponse& a, const ::tokuly::video::v1::GetChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetChannelResponse& a, const ::tokuly::video::v1::GetChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetHomeFeedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetHomeFeedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::GetHomeFeedRequest& a, const ::tokuly::video::v1::GetHomeFeedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetHomeFeedRequest& a, const ::tokuly::video::v1::GetHomeFeedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetHomeFeedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.videos.empty()) obj["videos"] = toJsonValue(value.videos);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetHomeFeedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videos")) fromJsonValue(json["videos"], out.videos);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::GetHomeFeedResponse& a, const ::tokuly::video::v1::GetHomeFeedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetHomeFeedResponse& a, const ::tokuly::video::v1::GetHomeFeedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetPartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (!value.guest_token.empty()) obj["guestToken"] = toJsonValue(value.guest_token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetPartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("guestToken")) fromJsonValue(json["guestToken"], out.guest_token);
}
inline bool operator==(const ::tokuly::video::v1::GetPartyRequest& a, const ::tokuly::video::v1::GetPartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetPartyRequest& a, const ::tokuly::video::v1::GetPartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetPartyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetPartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::video::v1::GetPartyResponse& a, const ::tokuly::video::v1::GetPartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetPartyResponse& a, const ::tokuly::video::v1::GetPartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetPlaylistRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetPlaylistRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
}
inline bool operator==(const ::tokuly::video::v1::GetPlaylistRequest& a, const ::tokuly::video::v1::GetPlaylistRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetPlaylistRequest& a, const ::tokuly::video::v1::GetPlaylistRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetPlaylistResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.playlist) obj["playlist"] = toJsonValue(*value.playlist);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetPlaylistResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlist")) fromJsonValue(json["playlist"], out.playlist);
}
inline bool operator==(const ::tokuly::video::v1::GetPlaylistResponse& a, const ::tokuly::video::v1::GetPlaylistResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetPlaylistResponse& a, const ::tokuly::video::v1::GetPlaylistResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::video::v1::GetRealtimeAnalyticsRequest::Oneof_target_channel_id>(&value.target)) {
    obj["channelId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::GetRealtimeAnalyticsRequest::Oneof_target_video_id>(&value.target)) {
    obj["videoId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetRealtimeAnalyticsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) {
    ::tokuly::video::v1::GetRealtimeAnalyticsRequest::Oneof_target_channel_id alt;
    fromJsonValue(json["channelId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("videoId")) {
    ::tokuly::video::v1::GetRealtimeAnalyticsRequest::Oneof_target_video_id alt;
    fromJsonValue(json["videoId"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& a, const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& a, const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.views_per_hour.empty()) obj["viewsPerHour"] = toJsonValue(value.views_per_hour);
  if (!value.views_per_minute.empty()) obj["viewsPerMinute"] = toJsonValue(value.views_per_minute);
  if (value.views_last_48_hours != 0) obj["viewsLast48Hours"] = toJsonValue(value.views_last_48_hours);
  if (value.views_last_60_minutes != 0) obj["viewsLast60Minutes"] = toJsonValue(value.views_last_60_minutes);
  if (!value.top_videos.empty()) obj["topVideos"] = toJsonValue(value.top_videos);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetRealtimeAnalyticsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("viewsPerHour")) fromJsonValue(json["viewsPerHour"], out.views_per_hour);
  if (json.contains("viewsPerMinute")) fromJsonValue(json["viewsPerMinute"], out.views_per_minute);
  if (json.contains("viewsLast48Hours")) fromJsonValue(json["viewsLast48Hours"], out.views_last_48_hours);
  if (json.contains("viewsLast60Minutes")) fromJsonValue(json["viewsLast60Minutes"], out.views_last_60_minutes);
  if (json.contains("topVideos")) fromJsonValue(json["topVideos"], out.top_videos);
}
inline bool operator==(const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& a, const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& a, const ::tokuly::video::v1::GetRealtimeAnalyticsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetSubscriptionsFeedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetSubscriptionsFeedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::GetSubscriptionsFeedRequest& a, const ::tokuly::video::v1::GetSubscriptionsFeedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetSubscriptionsFeedRequest& a, const ::tokuly::video::v1::GetSubscriptionsFeedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetSubscriptionsFeedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.videos.empty()) obj["videos"] = toJsonValue(value.videos);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetSubscriptionsFeedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videos")) fromJsonValue(json["videos"], out.videos);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::GetSubscriptionsFeedResponse& a, const ::tokuly::video::v1::GetSubscriptionsFeedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetSubscriptionsFeedResponse& a, const ::tokuly::video::v1::GetSubscriptionsFeedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetVideoAnalyticsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (value.range) obj["range"] = toJsonValue(*value.range);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetVideoAnalyticsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("range")) fromJsonValue(json["range"], out.range);
}
inline bool operator==(const ::tokuly::video::v1::GetVideoAnalyticsRequest& a, const ::tokuly::video::v1::GetVideoAnalyticsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetVideoAnalyticsRequest& a, const ::tokuly::video::v1::GetVideoAnalyticsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetVideoAnalyticsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.totals) obj["totals"] = toJsonValue(*value.totals);
  if (!value.daily.empty()) obj["daily"] = toJsonValue(value.daily);
  if (!value.traffic_sources.empty()) obj["trafficSources"] = toJsonValue(value.traffic_sources);
  if (!value.retention.empty()) obj["retention"] = toJsonValue(value.retention);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetVideoAnalyticsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("totals")) fromJsonValue(json["totals"], out.totals);
  if (json.contains("daily")) fromJsonValue(json["daily"], out.daily);
  if (json.contains("trafficSources")) fromJsonValue(json["trafficSources"], out.traffic_sources);
  if (json.contains("retention")) fromJsonValue(json["retention"], out.retention);
}
inline bool operator==(const ::tokuly::video::v1::GetVideoAnalyticsResponse& a, const ::tokuly::video::v1::GetVideoAnalyticsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetVideoAnalyticsResponse& a, const ::tokuly::video::v1::GetVideoAnalyticsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetVideoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetVideoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
}
inline bool operator==(const ::tokuly::video::v1::GetVideoRequest& a, const ::tokuly::video::v1::GetVideoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetVideoRequest& a, const ::tokuly::video::v1::GetVideoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetVideoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.video) obj["video"] = toJsonValue(*value.video);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetVideoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
}
inline bool operator==(const ::tokuly::video::v1::GetVideoResponse& a, const ::tokuly::video::v1::GetVideoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetVideoResponse& a, const ::tokuly::video::v1::GetVideoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetWatchHistorySettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetWatchHistorySettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::GetWatchHistorySettingsRequest& a, const ::tokuly::video::v1::GetWatchHistorySettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetWatchHistorySettingsRequest& a, const ::tokuly::video::v1::GetWatchHistorySettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::GetWatchHistorySettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.paused != 0) obj["paused"] = toJsonValue(value.paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::GetWatchHistorySettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("paused")) fromJsonValue(json["paused"], out.paused);
}
inline bool operator==(const ::tokuly::video::v1::GetWatchHistorySettingsResponse& a, const ::tokuly::video::v1::GetWatchHistorySettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::GetWatchHistorySettingsResponse& a, const ::tokuly::video::v1::GetWatchHistorySettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::HeartbeatPartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (!value.guest_token.empty()) obj["guestToken"] = toJsonValue(value.guest_token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::HeartbeatPartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("guestToken")) fromJsonValue(json["guestToken"], out.guest_token);
}
inline bool operator==(const ::tokuly::video::v1::HeartbeatPartyRequest& a, const ::tokuly::video::v1::HeartbeatPartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::HeartbeatPartyRequest& a, const ::tokuly::video::v1::HeartbeatPartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::HeartbeatPartyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.playback) obj["playback"] = toJsonValue(*value.playback);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::HeartbeatPartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playback")) fromJsonValue(json["playback"], out.playback);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
}
inline bool operator==(const ::tokuly::video::v1::HeartbeatPartyResponse& a, const ::tokuly::video::v1::HeartbeatPartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::HeartbeatPartyResponse& a, const ::tokuly::video::v1::HeartbeatPartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::InviteToPartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::InviteToPartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::video::v1::InviteToPartyRequest& a, const ::tokuly::video::v1::InviteToPartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::InviteToPartyRequest& a, const ::tokuly::video::v1::InviteToPartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::InviteToPartyResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::InviteToPartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::InviteToPartyResponse& a, const ::tokuly::video::v1::InviteToPartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::InviteToPartyResponse& a, const ::tokuly::video::v1::InviteToPartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::JoinPartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  if (!value.guest_name.empty()) obj["guestName"] = toJsonValue(value.guest_name);
  if (!value.guest_token.empty()) obj["guestToken"] = toJsonValue(value.guest_token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::JoinPartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
  if (json.contains("guestName")) fromJsonValue(json["guestName"], out.guest_name);
  if (json.contains("guestToken")) fromJsonValue(json["guestToken"], out.guest_token);
}
inline bool operator==(const ::tokuly::video::v1::JoinPartyRequest& a, const ::tokuly::video::v1::JoinPartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::JoinPartyRequest& a, const ::tokuly::video::v1::JoinPartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::JoinPartyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::JoinPartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::video::v1::JoinPartyResponse& a, const ::tokuly::video::v1::JoinPartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::JoinPartyResponse& a, const ::tokuly::video::v1::JoinPartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::LeavePartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (!value.guest_token.empty()) obj["guestToken"] = toJsonValue(value.guest_token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::LeavePartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("guestToken")) fromJsonValue(json["guestToken"], out.guest_token);
}
inline bool operator==(const ::tokuly::video::v1::LeavePartyRequest& a, const ::tokuly::video::v1::LeavePartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::LeavePartyRequest& a, const ::tokuly::video::v1::LeavePartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::LeavePartyResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::LeavePartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::LeavePartyResponse& a, const ::tokuly::video::v1::LeavePartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::LeavePartyResponse& a, const ::tokuly::video::v1::LeavePartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListChannelPlaylistsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListChannelPlaylistsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListChannelPlaylistsRequest& a, const ::tokuly::video::v1::ListChannelPlaylistsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListChannelPlaylistsRequest& a, const ::tokuly::video::v1::ListChannelPlaylistsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListChannelPlaylistsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlists.empty()) obj["playlists"] = toJsonValue(value.playlists);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListChannelPlaylistsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlists")) fromJsonValue(json["playlists"], out.playlists);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListChannelPlaylistsResponse& a, const ::tokuly::video::v1::ListChannelPlaylistsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListChannelPlaylistsResponse& a, const ::tokuly::video::v1::ListChannelPlaylistsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListChannelVideosRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.sort) != 0) obj["sort"] = toJsonValue(value.sort);
  if (static_cast<int32_t>(value.origin) != 0) obj["origin"] = toJsonValue(value.origin);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListChannelVideosRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("sort")) fromJsonValue(json["sort"], out.sort);
  if (json.contains("origin")) fromJsonValue(json["origin"], out.origin);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListChannelVideosRequest& a, const ::tokuly::video::v1::ListChannelVideosRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListChannelVideosRequest& a, const ::tokuly::video::v1::ListChannelVideosRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListChannelVideosResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.videos.empty()) obj["videos"] = toJsonValue(value.videos);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListChannelVideosResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videos")) fromJsonValue(json["videos"], out.videos);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListChannelVideosResponse& a, const ::tokuly::video::v1::ListChannelVideosResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListChannelVideosResponse& a, const ::tokuly::video::v1::ListChannelVideosResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListMyChannelsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListMyChannelsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::ListMyChannelsRequest& a, const ::tokuly::video::v1::ListMyChannelsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListMyChannelsRequest& a, const ::tokuly::video::v1::ListMyChannelsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListMyChannelsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channels.empty()) obj["channels"] = toJsonValue(value.channels);
  if (value.max_channels != 0) obj["maxChannels"] = toJsonValue(value.max_channels);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListMyChannelsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channels")) fromJsonValue(json["channels"], out.channels);
  if (json.contains("maxChannels")) fromJsonValue(json["maxChannels"], out.max_channels);
}
inline bool operator==(const ::tokuly::video::v1::ListMyChannelsResponse& a, const ::tokuly::video::v1::ListMyChannelsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListMyChannelsResponse& a, const ::tokuly::video::v1::ListMyChannelsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListMyPlaylistsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.contains_video_id.empty()) obj["containsVideoId"] = toJsonValue(value.contains_video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListMyPlaylistsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("containsVideoId")) fromJsonValue(json["containsVideoId"], out.contains_video_id);
}
inline bool operator==(const ::tokuly::video::v1::ListMyPlaylistsRequest& a, const ::tokuly::video::v1::ListMyPlaylistsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListMyPlaylistsRequest& a, const ::tokuly::video::v1::ListMyPlaylistsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListMyPlaylistsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlists.empty()) obj["playlists"] = toJsonValue(value.playlists);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListMyPlaylistsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlists")) fromJsonValue(json["playlists"], out.playlists);
}
inline bool operator==(const ::tokuly::video::v1::ListMyPlaylistsResponse& a, const ::tokuly::video::v1::ListMyPlaylistsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListMyPlaylistsResponse& a, const ::tokuly::video::v1::ListMyPlaylistsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListPlaylistItemsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListPlaylistItemsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListPlaylistItemsRequest& a, const ::tokuly::video::v1::ListPlaylistItemsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListPlaylistItemsRequest& a, const ::tokuly::video::v1::ListPlaylistItemsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListPlaylistItemsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListPlaylistItemsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListPlaylistItemsResponse& a, const ::tokuly::video::v1::ListPlaylistItemsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListPlaylistItemsResponse& a, const ::tokuly::video::v1::ListPlaylistItemsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListRecommendedChannelsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListRecommendedChannelsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::video::v1::ListRecommendedChannelsRequest& a, const ::tokuly::video::v1::ListRecommendedChannelsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListRecommendedChannelsRequest& a, const ::tokuly::video::v1::ListRecommendedChannelsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListRecommendedChannelsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channels.empty()) obj["channels"] = toJsonValue(value.channels);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListRecommendedChannelsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channels")) fromJsonValue(json["channels"], out.channels);
}
inline bool operator==(const ::tokuly::video::v1::ListRecommendedChannelsResponse& a, const ::tokuly::video::v1::ListRecommendedChannelsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListRecommendedChannelsResponse& a, const ::tokuly::video::v1::ListRecommendedChannelsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListRelatedVideosRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListRelatedVideosRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::video::v1::ListRelatedVideosRequest& a, const ::tokuly::video::v1::ListRelatedVideosRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListRelatedVideosRequest& a, const ::tokuly::video::v1::ListRelatedVideosRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListRelatedVideosResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.videos.empty()) obj["videos"] = toJsonValue(value.videos);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListRelatedVideosResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videos")) fromJsonValue(json["videos"], out.videos);
}
inline bool operator==(const ::tokuly::video::v1::ListRelatedVideosResponse& a, const ::tokuly::video::v1::ListRelatedVideosResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListRelatedVideosResponse& a, const ::tokuly::video::v1::ListRelatedVideosResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListStudioVideosRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListStudioVideosRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListStudioVideosRequest& a, const ::tokuly::video::v1::ListStudioVideosRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListStudioVideosRequest& a, const ::tokuly::video::v1::ListStudioVideosRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListStudioVideosResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.videos.empty()) obj["videos"] = toJsonValue(value.videos);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListStudioVideosResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videos")) fromJsonValue(json["videos"], out.videos);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListStudioVideosResponse& a, const ::tokuly::video::v1::ListStudioVideosResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListStudioVideosResponse& a, const ::tokuly::video::v1::ListStudioVideosResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubscribersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubscribersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListSubscribersRequest& a, const ::tokuly::video::v1::ListSubscribersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListSubscribersRequest& a, const ::tokuly::video::v1::ListSubscribersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubscribersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subscribers.empty()) obj["subscribers"] = toJsonValue(value.subscribers);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.subscriber_count != 0) obj["subscriberCount"] = toJsonValue(value.subscriber_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubscribersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subscribers")) fromJsonValue(json["subscribers"], out.subscribers);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("subscriberCount")) fromJsonValue(json["subscriberCount"], out.subscriber_count);
}
inline bool operator==(const ::tokuly::video::v1::ListSubscribersResponse& a, const ::tokuly::video::v1::ListSubscribersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListSubscribersResponse& a, const ::tokuly::video::v1::ListSubscribersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubscriptionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubscriptionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListSubscriptionsRequest& a, const ::tokuly::video::v1::ListSubscriptionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListSubscriptionsRequest& a, const ::tokuly::video::v1::ListSubscriptionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubscriptionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subscriptions.empty()) obj["subscriptions"] = toJsonValue(value.subscriptions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubscriptionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subscriptions")) fromJsonValue(json["subscriptions"], out.subscriptions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListSubscriptionsResponse& a, const ::tokuly::video::v1::ListSubscriptionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListSubscriptionsResponse& a, const ::tokuly::video::v1::ListSubscriptionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubtitlesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubtitlesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
}
inline bool operator==(const ::tokuly::video::v1::ListSubtitlesRequest& a, const ::tokuly::video::v1::ListSubtitlesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListSubtitlesRequest& a, const ::tokuly::video::v1::ListSubtitlesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListSubtitlesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subtitles.empty()) obj["subtitles"] = toJsonValue(value.subtitles);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListSubtitlesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subtitles")) fromJsonValue(json["subtitles"], out.subtitles);
}
inline bool operator==(const ::tokuly::video::v1::ListSubtitlesResponse& a, const ::tokuly::video::v1::ListSubtitlesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListSubtitlesResponse& a, const ::tokuly::video::v1::ListSubtitlesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListTrendingRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListTrendingRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListTrendingRequest& a, const ::tokuly::video::v1::ListTrendingRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListTrendingRequest& a, const ::tokuly::video::v1::ListTrendingRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListTrendingResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.videos.empty()) obj["videos"] = toJsonValue(value.videos);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListTrendingResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videos")) fromJsonValue(json["videos"], out.videos);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListTrendingResponse& a, const ::tokuly::video::v1::ListTrendingResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListTrendingResponse& a, const ::tokuly::video::v1::ListTrendingResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListWatchHistoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListWatchHistoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::video::v1::ListWatchHistoryRequest& a, const ::tokuly::video::v1::ListWatchHistoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListWatchHistoryRequest& a, const ::tokuly::video::v1::ListWatchHistoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ListWatchHistoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.paused != 0) obj["paused"] = toJsonValue(value.paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ListWatchHistoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("paused")) fromJsonValue(json["paused"], out.paused);
}
inline bool operator==(const ::tokuly::video::v1::ListWatchHistoryResponse& a, const ::tokuly::video::v1::ListWatchHistoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ListWatchHistoryResponse& a, const ::tokuly::video::v1::ListWatchHistoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::MarkNotInterestedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::video::v1::MarkNotInterestedRequest::Oneof_target_video_id>(&value.target)) {
    obj["videoId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::MarkNotInterestedRequest::Oneof_target_channel_id>(&value.target)) {
    obj["channelId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::MarkNotInterestedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) {
    ::tokuly::video::v1::MarkNotInterestedRequest::Oneof_target_video_id alt;
    fromJsonValue(json["videoId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("channelId")) {
    ::tokuly::video::v1::MarkNotInterestedRequest::Oneof_target_channel_id alt;
    fromJsonValue(json["channelId"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::video::v1::MarkNotInterestedRequest& a, const ::tokuly::video::v1::MarkNotInterestedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::MarkNotInterestedRequest& a, const ::tokuly::video::v1::MarkNotInterestedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::MarkNotInterestedResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::MarkNotInterestedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::MarkNotInterestedResponse& a, const ::tokuly::video::v1::MarkNotInterestedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::MarkNotInterestedResponse& a, const ::tokuly::video::v1::MarkNotInterestedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::MovePlaylistItemRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (!value.after_video_id.empty()) obj["afterVideoId"] = toJsonValue(value.after_video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::MovePlaylistItemRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("afterVideoId")) fromJsonValue(json["afterVideoId"], out.after_video_id);
}
inline bool operator==(const ::tokuly::video::v1::MovePlaylistItemRequest& a, const ::tokuly::video::v1::MovePlaylistItemRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::MovePlaylistItemRequest& a, const ::tokuly::video::v1::MovePlaylistItemRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::MovePlaylistItemResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::MovePlaylistItemResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::MovePlaylistItemResponse& a, const ::tokuly::video::v1::MovePlaylistItemResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::MovePlaylistItemResponse& a, const ::tokuly::video::v1::MovePlaylistItemResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Party& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  if (!value.invite_url.empty()) obj["inviteUrl"] = toJsonValue(value.invite_url);
  if (value.video) obj["video"] = toJsonValue(*value.video);
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  if (value.playback) obj["playback"] = toJsonValue(*value.playback);
  if (value.allow_guests != 0) obj["allowGuests"] = toJsonValue(value.allow_guests);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  if (value.max_members != 0) obj["maxMembers"] = toJsonValue(value.max_members);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Party& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
  if (json.contains("inviteUrl")) fromJsonValue(json["inviteUrl"], out.invite_url);
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
  if (json.contains("playback")) fromJsonValue(json["playback"], out.playback);
  if (json.contains("allowGuests")) fromJsonValue(json["allowGuests"], out.allow_guests);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
  if (json.contains("maxMembers")) fromJsonValue(json["maxMembers"], out.max_members);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
}
inline bool operator==(const ::tokuly::video::v1::Party& a, const ::tokuly::video::v1::Party& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::Party& a, const ::tokuly::video::v1::Party& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyEnded& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyEnded& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::video::v1::PartyEnded& a, const ::tokuly::video::v1::PartyEnded& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PartyEnded& a, const ::tokuly::video::v1::PartyEnded& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyMember& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.is_guest != 0) obj["isGuest"] = toJsonValue(value.is_guest);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyMember& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("isGuest")) fromJsonValue(json["isGuest"], out.is_guest);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
}
inline bool operator==(const ::tokuly::video::v1::PartyMember& a, const ::tokuly::video::v1::PartyMember& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PartyMember& a, const ::tokuly::video::v1::PartyMember& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyMemberLeft& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.member_id.empty()) obj["memberId"] = toJsonValue(value.member_id);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyMemberLeft& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("memberId")) fromJsonValue(json["memberId"], out.member_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
}
inline bool operator==(const ::tokuly::video::v1::PartyMemberLeft& a, const ::tokuly::video::v1::PartyMemberLeft& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PartyMemberLeft& a, const ::tokuly::video::v1::PartyMemberLeft& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyMessage& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.sender) obj["sender"] = toJsonValue(*value.sender);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.sent_at.seconds != 0 || value.sent_at.nanos != 0) obj["sentAt"] = toJsonValue(value.sent_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyMessage& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("sender")) fromJsonValue(json["sender"], out.sender);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("sentAt")) fromJsonValue(json["sentAt"], out.sent_at);
}
inline bool operator==(const ::tokuly::video::v1::PartyMessage& a, const ::tokuly::video::v1::PartyMessage& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PartyMessage& a, const ::tokuly::video::v1::PartyMessage& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartyPlayback& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.playing != 0) obj["playing"] = toJsonValue(value.playing);
  if (value.position_seconds != 0) obj["positionSeconds"] = toJsonValue(value.position_seconds);
  if (value.rate != 0) obj["rate"] = toJsonValue(value.rate);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.sequence != 0) obj["sequence"] = toJsonValue(value.sequence);
  if (!value.changed_by_member_id.empty()) obj["changedByMemberId"] = toJsonValue(value.changed_by_member_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartyPlayback& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playing")) fromJsonValue(json["playing"], out.playing);
  if (json.contains("positionSeconds")) fromJsonValue(json["positionSeconds"], out.position_seconds);
  if (json.contains("rate")) fromJsonValue(json["rate"], out.rate);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("sequence")) fromJsonValue(json["sequence"], out.sequence);
  if (json.contains("changedByMemberId")) fromJsonValue(json["changedByMemberId"], out.changed_by_member_id);
}
inline bool operator==(const ::tokuly::video::v1::PartyPlayback& a, const ::tokuly::video::v1::PartyPlayback& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PartyPlayback& a, const ::tokuly::video::v1::PartyPlayback& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PartySession& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.party) obj["party"] = toJsonValue(*value.party);
  if (value.self) obj["self"] = toJsonValue(*value.self);
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (!value.recent_messages.empty()) obj["recentMessages"] = toJsonValue(value.recent_messages);
  if (!value.realtime_topic.empty()) obj["realtimeTopic"] = toJsonValue(value.realtime_topic);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  if (!value.guest_token.empty()) obj["guestToken"] = toJsonValue(value.guest_token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PartySession& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("party")) fromJsonValue(json["party"], out.party);
  if (json.contains("self")) fromJsonValue(json["self"], out.self);
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("recentMessages")) fromJsonValue(json["recentMessages"], out.recent_messages);
  if (json.contains("realtimeTopic")) fromJsonValue(json["realtimeTopic"], out.realtime_topic);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
  if (json.contains("guestToken")) fromJsonValue(json["guestToken"], out.guest_token);
}
inline bool operator==(const ::tokuly::video::v1::PartySession& a, const ::tokuly::video::v1::PartySession& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PartySession& a, const ::tokuly::video::v1::PartySession& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Playlist& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (value.item_count != 0) obj["itemCount"] = toJsonValue(value.item_count);
  if (value.thumbnail) obj["thumbnail"] = toJsonValue(*value.thumbnail);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.is_owner != 0) obj["isOwner"] = toJsonValue(value.is_owner);
  if (value.contains_video != 0) obj["containsVideo"] = toJsonValue(value.contains_video);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Playlist& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("itemCount")) fromJsonValue(json["itemCount"], out.item_count);
  if (json.contains("thumbnail")) fromJsonValue(json["thumbnail"], out.thumbnail);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("isOwner")) fromJsonValue(json["isOwner"], out.is_owner);
  if (json.contains("containsVideo")) fromJsonValue(json["containsVideo"], out.contains_video);
}
inline bool operator==(const ::tokuly::video::v1::Playlist& a, const ::tokuly::video::v1::Playlist& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::Playlist& a, const ::tokuly::video::v1::Playlist& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PlaylistItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.video) obj["video"] = toJsonValue(*value.video);
  if (value.added_at.seconds != 0 || value.added_at.nanos != 0) obj["addedAt"] = toJsonValue(value.added_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PlaylistItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
  if (json.contains("addedAt")) fromJsonValue(json["addedAt"], out.added_at);
}
inline bool operator==(const ::tokuly::video::v1::PlaylistItem& a, const ::tokuly::video::v1::PlaylistItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PlaylistItem& a, const ::tokuly::video::v1::PlaylistItem& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PreviewPartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PreviewPartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
}
inline bool operator==(const ::tokuly::video::v1::PreviewPartyRequest& a, const ::tokuly::video::v1::PreviewPartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PreviewPartyRequest& a, const ::tokuly::video::v1::PreviewPartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PreviewPartyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.party) obj["party"] = toJsonValue(*value.party);
  if (value.host) obj["host"] = toJsonValue(*value.host);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PreviewPartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("party")) fromJsonValue(json["party"], out.party);
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
}
inline bool operator==(const ::tokuly::video::v1::PreviewPartyResponse& a, const ::tokuly::video::v1::PreviewPartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PreviewPartyResponse& a, const ::tokuly::video::v1::PreviewPartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PublishVideoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (value.publish_at.seconds != 0 || value.publish_at.nanos != 0) obj["publishAt"] = toJsonValue(value.publish_at);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PublishVideoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("publishAt")) fromJsonValue(json["publishAt"], out.publish_at);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::video::v1::PublishVideoRequest& a, const ::tokuly::video::v1::PublishVideoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PublishVideoRequest& a, const ::tokuly::video::v1::PublishVideoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::PublishVideoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.video) obj["video"] = toJsonValue(*value.video);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::PublishVideoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
}
inline bool operator==(const ::tokuly::video::v1::PublishVideoResponse& a, const ::tokuly::video::v1::PublishVideoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::PublishVideoResponse& a, const ::tokuly::video::v1::PublishVideoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RateVideoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (static_cast<int32_t>(value.rating) != 0) obj["rating"] = toJsonValue(value.rating);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RateVideoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("rating")) fromJsonValue(json["rating"], out.rating);
}
inline bool operator==(const ::tokuly::video::v1::RateVideoRequest& a, const ::tokuly::video::v1::RateVideoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::RateVideoRequest& a, const ::tokuly::video::v1::RateVideoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RateVideoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.rating) != 0) obj["rating"] = toJsonValue(value.rating);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RateVideoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("rating")) fromJsonValue(json["rating"], out.rating);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
}
inline bool operator==(const ::tokuly::video::v1::RateVideoResponse& a, const ::tokuly::video::v1::RateVideoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::RateVideoResponse& a, const ::tokuly::video::v1::RateVideoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemovePartyMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (!value.member_id.empty()) obj["memberId"] = toJsonValue(value.member_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemovePartyMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("memberId")) fromJsonValue(json["memberId"], out.member_id);
}
inline bool operator==(const ::tokuly::video::v1::RemovePartyMemberRequest& a, const ::tokuly::video::v1::RemovePartyMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::RemovePartyMemberRequest& a, const ::tokuly::video::v1::RemovePartyMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemovePartyMemberResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemovePartyMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::RemovePartyMemberResponse& a, const ::tokuly::video::v1::RemovePartyMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::RemovePartyMemberResponse& a, const ::tokuly::video::v1::RemovePartyMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemovePlaylistItemRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemovePlaylistItemRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
}
inline bool operator==(const ::tokuly::video::v1::RemovePlaylistItemRequest& a, const ::tokuly::video::v1::RemovePlaylistItemRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::RemovePlaylistItemRequest& a, const ::tokuly::video::v1::RemovePlaylistItemRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemovePlaylistItemResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.playlist) obj["playlist"] = toJsonValue(*value.playlist);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemovePlaylistItemResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlist")) fromJsonValue(json["playlist"], out.playlist);
}
inline bool operator==(const ::tokuly::video::v1::RemovePlaylistItemResponse& a, const ::tokuly::video::v1::RemovePlaylistItemResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::RemovePlaylistItemResponse& a, const ::tokuly::video::v1::RemovePlaylistItemResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemoveWatchHistoryItemRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
}
inline bool operator==(const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& a, const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& a, const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::RemoveWatchHistoryItemResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& a, const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& a, const ::tokuly::video::v1::RemoveWatchHistoryItemResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ReportPlaybackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (value.position_seconds != 0) obj["positionSeconds"] = toJsonValue(value.position_seconds);
  if (value.playing != 0) obj["playing"] = toJsonValue(value.playing);
  if (value.ended != 0) obj["ended"] = toJsonValue(value.ended);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ReportPlaybackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("positionSeconds")) fromJsonValue(json["positionSeconds"], out.position_seconds);
  if (json.contains("playing")) fromJsonValue(json["playing"], out.playing);
  if (json.contains("ended")) fromJsonValue(json["ended"], out.ended);
}
inline bool operator==(const ::tokuly::video::v1::ReportPlaybackRequest& a, const ::tokuly::video::v1::ReportPlaybackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ReportPlaybackRequest& a, const ::tokuly::video::v1::ReportPlaybackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::ReportPlaybackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.view_counted != 0) obj["viewCounted"] = toJsonValue(value.view_counted);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::ReportPlaybackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("viewCounted")) fromJsonValue(json["viewCounted"], out.view_counted);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
}
inline bool operator==(const ::tokuly::video::v1::ReportPlaybackResponse& a, const ::tokuly::video::v1::ReportPlaybackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::ReportPlaybackResponse& a, const ::tokuly::video::v1::ReportPlaybackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SendPartyMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (!value.guest_token.empty()) obj["guestToken"] = toJsonValue(value.guest_token);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SendPartyMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("guestToken")) fromJsonValue(json["guestToken"], out.guest_token);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::video::v1::SendPartyMessageRequest& a, const ::tokuly::video::v1::SendPartyMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SendPartyMessageRequest& a, const ::tokuly::video::v1::SendPartyMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SendPartyMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SendPartyMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::video::v1::SendPartyMessageResponse& a, const ::tokuly::video::v1::SendPartyMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SendPartyMessageResponse& a, const ::tokuly::video::v1::SendPartyMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetDefaultChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetDefaultChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::video::v1::SetDefaultChannelRequest& a, const ::tokuly::video::v1::SetDefaultChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetDefaultChannelRequest& a, const ::tokuly::video::v1::SetDefaultChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetDefaultChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetDefaultChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::video::v1::SetDefaultChannelResponse& a, const ::tokuly::video::v1::SetDefaultChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetDefaultChannelResponse& a, const ::tokuly::video::v1::SetDefaultChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyMemberRoleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (!value.member_id.empty()) obj["memberId"] = toJsonValue(value.member_id);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyMemberRoleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("memberId")) fromJsonValue(json["memberId"], out.member_id);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
}
inline bool operator==(const ::tokuly::video::v1::SetPartyMemberRoleRequest& a, const ::tokuly::video::v1::SetPartyMemberRoleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetPartyMemberRoleRequest& a, const ::tokuly::video::v1::SetPartyMemberRoleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyMemberRoleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyMemberRoleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
}
inline bool operator==(const ::tokuly::video::v1::SetPartyMemberRoleResponse& a, const ::tokuly::video::v1::SetPartyMemberRoleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetPartyMemberRoleResponse& a, const ::tokuly::video::v1::SetPartyMemberRoleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyPlaybackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (value.playing != 0) obj["playing"] = toJsonValue(value.playing);
  if (value.position_seconds != 0) obj["positionSeconds"] = toJsonValue(value.position_seconds);
  if (value.rate != 0) obj["rate"] = toJsonValue(value.rate);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyPlaybackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("playing")) fromJsonValue(json["playing"], out.playing);
  if (json.contains("positionSeconds")) fromJsonValue(json["positionSeconds"], out.position_seconds);
  if (json.contains("rate")) fromJsonValue(json["rate"], out.rate);
}
inline bool operator==(const ::tokuly::video::v1::SetPartyPlaybackRequest& a, const ::tokuly::video::v1::SetPartyPlaybackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetPartyPlaybackRequest& a, const ::tokuly::video::v1::SetPartyPlaybackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyPlaybackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.playback) obj["playback"] = toJsonValue(*value.playback);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyPlaybackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playback")) fromJsonValue(json["playback"], out.playback);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
}
inline bool operator==(const ::tokuly::video::v1::SetPartyPlaybackResponse& a, const ::tokuly::video::v1::SetPartyPlaybackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetPartyPlaybackResponse& a, const ::tokuly::video::v1::SetPartyPlaybackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyVideoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (value.playlist_id) obj["playlistId"] = toJsonValue(*value.playlist_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyVideoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
}
inline bool operator==(const ::tokuly::video::v1::SetPartyVideoRequest& a, const ::tokuly::video::v1::SetPartyVideoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetPartyVideoRequest& a, const ::tokuly::video::v1::SetPartyVideoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetPartyVideoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.party) obj["party"] = toJsonValue(*value.party);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetPartyVideoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("party")) fromJsonValue(json["party"], out.party);
}
inline bool operator==(const ::tokuly::video::v1::SetPartyVideoResponse& a, const ::tokuly::video::v1::SetPartyVideoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetPartyVideoResponse& a, const ::tokuly::video::v1::SetPartyVideoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetWatchHistoryPausedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.paused != 0) obj["paused"] = toJsonValue(value.paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetWatchHistoryPausedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("paused")) fromJsonValue(json["paused"], out.paused);
}
inline bool operator==(const ::tokuly::video::v1::SetWatchHistoryPausedRequest& a, const ::tokuly::video::v1::SetWatchHistoryPausedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetWatchHistoryPausedRequest& a, const ::tokuly::video::v1::SetWatchHistoryPausedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SetWatchHistoryPausedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.paused != 0) obj["paused"] = toJsonValue(value.paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SetWatchHistoryPausedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("paused")) fromJsonValue(json["paused"], out.paused);
}
inline bool operator==(const ::tokuly::video::v1::SetWatchHistoryPausedResponse& a, const ::tokuly::video::v1::SetWatchHistoryPausedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SetWatchHistoryPausedResponse& a, const ::tokuly::video::v1::SetWatchHistoryPausedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::StartPlaybackRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (value.position_seconds != 0) obj["positionSeconds"] = toJsonValue(value.position_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::StartPlaybackRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("positionSeconds")) fromJsonValue(json["positionSeconds"], out.position_seconds);
}
inline bool operator==(const ::tokuly::video::v1::StartPlaybackRequest& a, const ::tokuly::video::v1::StartPlaybackRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::StartPlaybackRequest& a, const ::tokuly::video::v1::StartPlaybackRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::StartPlaybackResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (value.resume_position_seconds != 0) obj["resumePositionSeconds"] = toJsonValue(value.resume_position_seconds);
  if (value.min_view_seconds != 0) obj["minViewSeconds"] = toJsonValue(value.min_view_seconds);
  if (value.report_interval_seconds != 0) obj["reportIntervalSeconds"] = toJsonValue(value.report_interval_seconds);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::StartPlaybackResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("resumePositionSeconds")) fromJsonValue(json["resumePositionSeconds"], out.resume_position_seconds);
  if (json.contains("minViewSeconds")) fromJsonValue(json["minViewSeconds"], out.min_view_seconds);
  if (json.contains("reportIntervalSeconds")) fromJsonValue(json["reportIntervalSeconds"], out.report_interval_seconds);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
}
inline bool operator==(const ::tokuly::video::v1::StartPlaybackResponse& a, const ::tokuly::video::v1::StartPlaybackResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::StartPlaybackResponse& a, const ::tokuly::video::v1::StartPlaybackResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SubscribeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.notification_level) != 0) obj["notificationLevel"] = toJsonValue(value.notification_level);
  if (!value.source_video_id.empty()) obj["sourceVideoId"] = toJsonValue(value.source_video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SubscribeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("notificationLevel")) fromJsonValue(json["notificationLevel"], out.notification_level);
  if (json.contains("sourceVideoId")) fromJsonValue(json["sourceVideoId"], out.source_video_id);
}
inline bool operator==(const ::tokuly::video::v1::SubscribeRequest& a, const ::tokuly::video::v1::SubscribeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SubscribeRequest& a, const ::tokuly::video::v1::SubscribeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SubscribeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SubscribeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::video::v1::SubscribeResponse& a, const ::tokuly::video::v1::SubscribeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SubscribeResponse& a, const ::tokuly::video::v1::SubscribeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Subscriber& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.subscribed_at.seconds != 0 || value.subscribed_at.nanos != 0) obj["subscribedAt"] = toJsonValue(value.subscribed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Subscriber& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("subscribedAt")) fromJsonValue(json["subscribedAt"], out.subscribed_at);
}
inline bool operator==(const ::tokuly::video::v1::Subscriber& a, const ::tokuly::video::v1::Subscriber& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::Subscriber& a, const ::tokuly::video::v1::Subscriber& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Subscription& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (static_cast<int32_t>(value.notification_level) != 0) obj["notificationLevel"] = toJsonValue(value.notification_level);
  if (value.subscribed_at.seconds != 0 || value.subscribed_at.nanos != 0) obj["subscribedAt"] = toJsonValue(value.subscribed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Subscription& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("notificationLevel")) fromJsonValue(json["notificationLevel"], out.notification_level);
  if (json.contains("subscribedAt")) fromJsonValue(json["subscribedAt"], out.subscribed_at);
}
inline bool operator==(const ::tokuly::video::v1::Subscription& a, const ::tokuly::video::v1::Subscription& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::Subscription& a, const ::tokuly::video::v1::Subscription& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SubtitleTrack& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.is_default != 0) obj["isDefault"] = toJsonValue(value.is_default);
  if (static_cast<int32_t>(value.original_format) != 0) obj["originalFormat"] = toJsonValue(value.original_format);
  if (value.cue_count != 0) obj["cueCount"] = toJsonValue(value.cue_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SubtitleTrack& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("isDefault")) fromJsonValue(json["isDefault"], out.is_default);
  if (json.contains("originalFormat")) fromJsonValue(json["originalFormat"], out.original_format);
  if (json.contains("cueCount")) fromJsonValue(json["cueCount"], out.cue_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::video::v1::SubtitleTrack& a, const ::tokuly::video::v1::SubtitleTrack& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SubtitleTrack& a, const ::tokuly::video::v1::SubtitleTrack& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SuggestGamesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SuggestGamesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::video::v1::SuggestGamesRequest& a, const ::tokuly::video::v1::SuggestGamesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SuggestGamesRequest& a, const ::tokuly::video::v1::SuggestGamesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::SuggestGamesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.games.empty()) obj["games"] = toJsonValue(value.games);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::SuggestGamesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("games")) fromJsonValue(json["games"], out.games);
}
inline bool operator==(const ::tokuly::video::v1::SuggestGamesResponse& a, const ::tokuly::video::v1::SuggestGamesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::SuggestGamesResponse& a, const ::tokuly::video::v1::SuggestGamesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::TagList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::TagList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::video::v1::TagList& a, const ::tokuly::video::v1::TagList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::TagList& a, const ::tokuly::video::v1::TagList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::TrafficSourceStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (value.views != 0) obj["views"] = toJsonValue(value.views);
  if (value.watch_time_seconds != 0) obj["watchTimeSeconds"] = toJsonValue(value.watch_time_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::TrafficSourceStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("views")) fromJsonValue(json["views"], out.views);
  if (json.contains("watchTimeSeconds")) fromJsonValue(json["watchTimeSeconds"], out.watch_time_seconds);
}
inline bool operator==(const ::tokuly::video::v1::TrafficSourceStats& a, const ::tokuly::video::v1::TrafficSourceStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::TrafficSourceStats& a, const ::tokuly::video::v1::TrafficSourceStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UndoNotInterestedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::video::v1::UndoNotInterestedRequest::Oneof_target_video_id>(&value.target)) {
    obj["videoId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::UndoNotInterestedRequest::Oneof_target_channel_id>(&value.target)) {
    obj["channelId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UndoNotInterestedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) {
    ::tokuly::video::v1::UndoNotInterestedRequest::Oneof_target_video_id alt;
    fromJsonValue(json["videoId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("channelId")) {
    ::tokuly::video::v1::UndoNotInterestedRequest::Oneof_target_channel_id alt;
    fromJsonValue(json["channelId"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::video::v1::UndoNotInterestedRequest& a, const ::tokuly::video::v1::UndoNotInterestedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UndoNotInterestedRequest& a, const ::tokuly::video::v1::UndoNotInterestedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UndoNotInterestedResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UndoNotInterestedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::video::v1::UndoNotInterestedResponse& a, const ::tokuly::video::v1::UndoNotInterestedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UndoNotInterestedResponse& a, const ::tokuly::video::v1::UndoNotInterestedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UnpublishVideoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UnpublishVideoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
}
inline bool operator==(const ::tokuly::video::v1::UnpublishVideoRequest& a, const ::tokuly::video::v1::UnpublishVideoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UnpublishVideoRequest& a, const ::tokuly::video::v1::UnpublishVideoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UnpublishVideoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.video) obj["video"] = toJsonValue(*value.video);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UnpublishVideoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
}
inline bool operator==(const ::tokuly::video::v1::UnpublishVideoResponse& a, const ::tokuly::video::v1::UnpublishVideoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UnpublishVideoResponse& a, const ::tokuly::video::v1::UnpublishVideoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UnsubscribeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UnsubscribeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::video::v1::UnsubscribeRequest& a, const ::tokuly::video::v1::UnsubscribeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UnsubscribeRequest& a, const ::tokuly::video::v1::UnsubscribeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UnsubscribeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UnsubscribeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::video::v1::UnsubscribeResponse& a, const ::tokuly::video::v1::UnsubscribeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UnsubscribeResponse& a, const ::tokuly::video::v1::UnsubscribeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.handle) obj["handle"] = toJsonValue(*value.handle);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.icon_asset_id) obj["iconAssetId"] = toJsonValue(*value.icon_asset_id);
  if (value.banner_asset_id) obj["bannerAssetId"] = toJsonValue(*value.banner_asset_id);
  if (value.links) obj["links"] = toJsonValue(*value.links);
  if (value.trailer_video_id) obj["trailerVideoId"] = toJsonValue(*value.trailer_video_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
  if (json.contains("bannerAssetId")) fromJsonValue(json["bannerAssetId"], out.banner_asset_id);
  if (json.contains("links")) fromJsonValue(json["links"], out.links);
  if (json.contains("trailerVideoId")) fromJsonValue(json["trailerVideoId"], out.trailer_video_id);
}
inline bool operator==(const ::tokuly::video::v1::UpdateChannelRequest& a, const ::tokuly::video::v1::UpdateChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdateChannelRequest& a, const ::tokuly::video::v1::UpdateChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::video::v1::UpdateChannelResponse& a, const ::tokuly::video::v1::UpdateChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdateChannelResponse& a, const ::tokuly::video::v1::UpdateChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdatePartyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.party_id.empty()) obj["partyId"] = toJsonValue(value.party_id);
  if (value.allow_guests) obj["allowGuests"] = toJsonValue(*value.allow_guests);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdatePartyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("partyId")) fromJsonValue(json["partyId"], out.party_id);
  if (json.contains("allowGuests")) fromJsonValue(json["allowGuests"], out.allow_guests);
}
inline bool operator==(const ::tokuly::video::v1::UpdatePartyRequest& a, const ::tokuly::video::v1::UpdatePartyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdatePartyRequest& a, const ::tokuly::video::v1::UpdatePartyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdatePartyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.party) obj["party"] = toJsonValue(*value.party);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdatePartyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("party")) fromJsonValue(json["party"], out.party);
}
inline bool operator==(const ::tokuly::video::v1::UpdatePartyResponse& a, const ::tokuly::video::v1::UpdatePartyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdatePartyResponse& a, const ::tokuly::video::v1::UpdatePartyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdatePlaylistRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.playlist_id.empty()) obj["playlistId"] = toJsonValue(value.playlist_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  if (value.channel_id) obj["channelId"] = toJsonValue(*value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdatePlaylistRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlistId")) fromJsonValue(json["playlistId"], out.playlist_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::video::v1::UpdatePlaylistRequest& a, const ::tokuly::video::v1::UpdatePlaylistRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdatePlaylistRequest& a, const ::tokuly::video::v1::UpdatePlaylistRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdatePlaylistResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.playlist) obj["playlist"] = toJsonValue(*value.playlist);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdatePlaylistResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("playlist")) fromJsonValue(json["playlist"], out.playlist);
}
inline bool operator==(const ::tokuly::video::v1::UpdatePlaylistResponse& a, const ::tokuly::video::v1::UpdatePlaylistResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdatePlaylistResponse& a, const ::tokuly::video::v1::UpdatePlaylistResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateSubtitleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subtitle_id.empty()) obj["subtitleId"] = toJsonValue(value.subtitle_id);
  if (value.language) obj["language"] = toJsonValue(*value.language);
  if (value.label) obj["label"] = toJsonValue(*value.label);
  if (value.is_default) obj["isDefault"] = toJsonValue(*value.is_default);
  if (auto* alt = std::get_if<::tokuly::video::v1::UpdateSubtitleRequest::Oneof_source_asset_id>(&value.source)) {
    obj["assetId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::UpdateSubtitleRequest::Oneof_source_content>(&value.source)) {
    obj["content"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateSubtitleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subtitleId")) fromJsonValue(json["subtitleId"], out.subtitle_id);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("isDefault")) fromJsonValue(json["isDefault"], out.is_default);
  if (json.contains("assetId")) {
    ::tokuly::video::v1::UpdateSubtitleRequest::Oneof_source_asset_id alt;
    fromJsonValue(json["assetId"], alt.value);
    out.source = std::move(alt);
  }
  if (json.contains("content")) {
    ::tokuly::video::v1::UpdateSubtitleRequest::Oneof_source_content alt;
    fromJsonValue(json["content"], alt.value);
    out.source = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::video::v1::UpdateSubtitleRequest& a, const ::tokuly::video::v1::UpdateSubtitleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdateSubtitleRequest& a, const ::tokuly::video::v1::UpdateSubtitleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateSubtitleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subtitle) obj["subtitle"] = toJsonValue(*value.subtitle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateSubtitleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subtitle")) fromJsonValue(json["subtitle"], out.subtitle);
}
inline bool operator==(const ::tokuly::video::v1::UpdateSubtitleResponse& a, const ::tokuly::video::v1::UpdateSubtitleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdateSubtitleResponse& a, const ::tokuly::video::v1::UpdateSubtitleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateVideoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.tags) obj["tags"] = toJsonValue(*value.tags);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (value.game) obj["game"] = toJsonValue(*value.game);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  if (value.age_restricted) obj["ageRestricted"] = toJsonValue(*value.age_restricted);
  if (value.comments_enabled) obj["commentsEnabled"] = toJsonValue(*value.comments_enabled);
  if (value.notify_subscribers) obj["notifySubscribers"] = toJsonValue(*value.notify_subscribers);
  if (value.thumbnail_asset_id) obj["thumbnailAssetId"] = toJsonValue(*value.thumbnail_asset_id);
  if (value.chapters) obj["chapters"] = toJsonValue(*value.chapters);
  if (value.allow_link) obj["allowLink"] = toJsonValue(*value.allow_link);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateVideoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("game")) fromJsonValue(json["game"], out.game);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("ageRestricted")) fromJsonValue(json["ageRestricted"], out.age_restricted);
  if (json.contains("commentsEnabled")) fromJsonValue(json["commentsEnabled"], out.comments_enabled);
  if (json.contains("notifySubscribers")) fromJsonValue(json["notifySubscribers"], out.notify_subscribers);
  if (json.contains("thumbnailAssetId")) fromJsonValue(json["thumbnailAssetId"], out.thumbnail_asset_id);
  if (json.contains("chapters")) fromJsonValue(json["chapters"], out.chapters);
  if (json.contains("allowLink")) fromJsonValue(json["allowLink"], out.allow_link);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::video::v1::UpdateVideoRequest& a, const ::tokuly::video::v1::UpdateVideoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdateVideoRequest& a, const ::tokuly::video::v1::UpdateVideoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::UpdateVideoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.video) obj["video"] = toJsonValue(*value.video);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::UpdateVideoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
}
inline bool operator==(const ::tokuly::video::v1::UpdateVideoResponse& a, const ::tokuly::video::v1::UpdateVideoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::UpdateVideoResponse& a, const ::tokuly::video::v1::UpdateVideoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::Video& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (!value.game.empty()) obj["game"] = toJsonValue(value.game);
  if (!value.chapters.empty()) obj["chapters"] = toJsonValue(value.chapters);
  if (value.comments_enabled != 0) obj["commentsEnabled"] = toJsonValue(value.comments_enabled);
  if (value.playback) obj["playback"] = toJsonValue(*value.playback);
  if (static_cast<int32_t>(value.playback_block) != 0) obj["playbackBlock"] = toJsonValue(value.playback_block);
  if (!value.subtitles.empty()) obj["subtitles"] = toJsonValue(value.subtitles);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  if (value.studio) obj["studio"] = toJsonValue(*value.studio);
  if (value.allow_link != 0) obj["allowLink"] = toJsonValue(value.allow_link);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::Video& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("game")) fromJsonValue(json["game"], out.game);
  if (json.contains("chapters")) fromJsonValue(json["chapters"], out.chapters);
  if (json.contains("commentsEnabled")) fromJsonValue(json["commentsEnabled"], out.comments_enabled);
  if (json.contains("playback")) fromJsonValue(json["playback"], out.playback);
  if (json.contains("playbackBlock")) fromJsonValue(json["playbackBlock"], out.playback_block);
  if (json.contains("subtitles")) fromJsonValue(json["subtitles"], out.subtitles);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
  if (json.contains("studio")) fromJsonValue(json["studio"], out.studio);
  if (json.contains("allowLink")) fromJsonValue(json["allowLink"], out.allow_link);
}
inline bool operator==(const ::tokuly::video::v1::Video& a, const ::tokuly::video::v1::Video& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::Video& a, const ::tokuly::video::v1::Video& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::video::v1::VideoEvent::Oneof_event_video_updated>(&value.event)) {
    if (alt->value) obj["videoUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::VideoEvent::Oneof_event_party_playback>(&value.event)) {
    if (alt->value) obj["partyPlayback"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::VideoEvent::Oneof_event_party_member_joined>(&value.event)) {
    if (alt->value) obj["partyMemberJoined"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::VideoEvent::Oneof_event_party_member_left>(&value.event)) {
    if (alt->value) obj["partyMemberLeft"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::VideoEvent::Oneof_event_party_member_updated>(&value.event)) {
    if (alt->value) obj["partyMemberUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::VideoEvent::Oneof_event_party_message>(&value.event)) {
    if (alt->value) obj["partyMessage"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::VideoEvent::Oneof_event_party_updated>(&value.event)) {
    if (alt->value) obj["partyUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::video::v1::VideoEvent::Oneof_event_party_ended>(&value.event)) {
    if (alt->value) obj["partyEnded"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("videoUpdated")) {
    auto tmp = std::make_unique<::tokuly::video::v1::VideoSummary>();
    fromJsonValue(json["videoUpdated"], *tmp);
    out.event = ::tokuly::video::v1::VideoEvent::Oneof_event_video_updated{std::move(tmp)};
  }
  if (json.contains("partyPlayback")) {
    auto tmp = std::make_unique<::tokuly::video::v1::PartyPlayback>();
    fromJsonValue(json["partyPlayback"], *tmp);
    out.event = ::tokuly::video::v1::VideoEvent::Oneof_event_party_playback{std::move(tmp)};
  }
  if (json.contains("partyMemberJoined")) {
    auto tmp = std::make_unique<::tokuly::video::v1::PartyMember>();
    fromJsonValue(json["partyMemberJoined"], *tmp);
    out.event = ::tokuly::video::v1::VideoEvent::Oneof_event_party_member_joined{std::move(tmp)};
  }
  if (json.contains("partyMemberLeft")) {
    auto tmp = std::make_unique<::tokuly::video::v1::PartyMemberLeft>();
    fromJsonValue(json["partyMemberLeft"], *tmp);
    out.event = ::tokuly::video::v1::VideoEvent::Oneof_event_party_member_left{std::move(tmp)};
  }
  if (json.contains("partyMemberUpdated")) {
    auto tmp = std::make_unique<::tokuly::video::v1::PartyMember>();
    fromJsonValue(json["partyMemberUpdated"], *tmp);
    out.event = ::tokuly::video::v1::VideoEvent::Oneof_event_party_member_updated{std::move(tmp)};
  }
  if (json.contains("partyMessage")) {
    auto tmp = std::make_unique<::tokuly::video::v1::PartyMessage>();
    fromJsonValue(json["partyMessage"], *tmp);
    out.event = ::tokuly::video::v1::VideoEvent::Oneof_event_party_message{std::move(tmp)};
  }
  if (json.contains("partyUpdated")) {
    auto tmp = std::make_unique<::tokuly::video::v1::Party>();
    fromJsonValue(json["partyUpdated"], *tmp);
    out.event = ::tokuly::video::v1::VideoEvent::Oneof_event_party_updated{std::move(tmp)};
  }
  if (json.contains("partyEnded")) {
    auto tmp = std::make_unique<::tokuly::video::v1::PartyEnded>();
    fromJsonValue(json["partyEnded"], *tmp);
    out.event = ::tokuly::video::v1::VideoEvent::Oneof_event_party_ended{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::video::v1::VideoEvent& a, const ::tokuly::video::v1::VideoEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::VideoEvent& a, const ::tokuly::video::v1::VideoEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.video) obj["video"] = toJsonValue(*value.video);
  if (value.views != 0) obj["views"] = toJsonValue(value.views);
  if (value.watch_time_seconds != 0) obj["watchTimeSeconds"] = toJsonValue(value.watch_time_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
  if (json.contains("views")) fromJsonValue(json["views"], out.views);
  if (json.contains("watchTimeSeconds")) fromJsonValue(json["watchTimeSeconds"], out.watch_time_seconds);
}
inline bool operator==(const ::tokuly::video::v1::VideoStats& a, const ::tokuly::video::v1::VideoStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::VideoStats& a, const ::tokuly::video::v1::VideoStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoStudioInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.processing_error.empty()) obj["processingError"] = toJsonValue(value.processing_error);
  if (value.has_custom_thumbnail != 0) obj["hasCustomThumbnail"] = toJsonValue(value.has_custom_thumbnail);
  if (value.notify_subscribers != 0) obj["notifySubscribers"] = toJsonValue(value.notify_subscribers);
  if (value.dislike_count != 0) obj["dislikeCount"] = toJsonValue(value.dislike_count);
  if (!value.origin_id.empty()) obj["originId"] = toJsonValue(value.origin_id);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoStudioInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("processingError")) fromJsonValue(json["processingError"], out.processing_error);
  if (json.contains("hasCustomThumbnail")) fromJsonValue(json["hasCustomThumbnail"], out.has_custom_thumbnail);
  if (json.contains("notifySubscribers")) fromJsonValue(json["notifySubscribers"], out.notify_subscribers);
  if (json.contains("dislikeCount")) fromJsonValue(json["dislikeCount"], out.dislike_count);
  if (json.contains("originId")) fromJsonValue(json["originId"], out.origin_id);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::video::v1::VideoStudioInfo& a, const ::tokuly::video::v1::VideoStudioInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::VideoStudioInfo& a, const ::tokuly::video::v1::VideoStudioInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.thumbnail) obj["thumbnail"] = toJsonValue(*value.thumbnail);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (value.published_at.seconds != 0 || value.published_at.nanos != 0) obj["publishedAt"] = toJsonValue(value.published_at);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (static_cast<int32_t>(value.processing) != 0) obj["processing"] = toJsonValue(value.processing);
  if (!value.preview_url.empty()) obj["previewUrl"] = toJsonValue(value.preview_url);
  if (value.age_restricted != 0) obj["ageRestricted"] = toJsonValue(value.age_restricted);
  if (static_cast<int32_t>(value.origin) != 0) obj["origin"] = toJsonValue(value.origin);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (value.resume_position_seconds != 0) obj["resumePositionSeconds"] = toJsonValue(value.resume_position_seconds);
  if (value.watched != 0) obj["watched"] = toJsonValue(value.watched);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("thumbnail")) fromJsonValue(json["thumbnail"], out.thumbnail);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("publishedAt")) fromJsonValue(json["publishedAt"], out.published_at);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("processing")) fromJsonValue(json["processing"], out.processing);
  if (json.contains("previewUrl")) fromJsonValue(json["previewUrl"], out.preview_url);
  if (json.contains("ageRestricted")) fromJsonValue(json["ageRestricted"], out.age_restricted);
  if (json.contains("origin")) fromJsonValue(json["origin"], out.origin);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("resumePositionSeconds")) fromJsonValue(json["resumePositionSeconds"], out.resume_position_seconds);
  if (json.contains("watched")) fromJsonValue(json["watched"], out.watched);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
}
inline bool operator==(const ::tokuly::video::v1::VideoSummary& a, const ::tokuly::video::v1::VideoSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::VideoSummary& a, const ::tokuly::video::v1::VideoSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::VideoViewerState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.is_owner != 0) obj["isOwner"] = toJsonValue(value.is_owner);
  if (static_cast<int32_t>(value.rating) != 0) obj["rating"] = toJsonValue(value.rating);
  if (value.in_watch_later != 0) obj["inWatchLater"] = toJsonValue(value.in_watch_later);
  if (value.subscribed != 0) obj["subscribed"] = toJsonValue(value.subscribed);
  if (static_cast<int32_t>(value.notification_level) != 0) obj["notificationLevel"] = toJsonValue(value.notification_level);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::VideoViewerState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("isOwner")) fromJsonValue(json["isOwner"], out.is_owner);
  if (json.contains("rating")) fromJsonValue(json["rating"], out.rating);
  if (json.contains("inWatchLater")) fromJsonValue(json["inWatchLater"], out.in_watch_later);
  if (json.contains("subscribed")) fromJsonValue(json["subscribed"], out.subscribed);
  if (json.contains("notificationLevel")) fromJsonValue(json["notificationLevel"], out.notification_level);
}
inline bool operator==(const ::tokuly::video::v1::VideoViewerState& a, const ::tokuly::video::v1::VideoViewerState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::VideoViewerState& a, const ::tokuly::video::v1::VideoViewerState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::video::v1::WatchHistoryItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.video) obj["video"] = toJsonValue(*value.video);
  if (value.last_watched_at.seconds != 0 || value.last_watched_at.nanos != 0) obj["lastWatchedAt"] = toJsonValue(value.last_watched_at);
  if (value.watched_seconds != 0) obj["watchedSeconds"] = toJsonValue(value.watched_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::video::v1::WatchHistoryItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("video")) fromJsonValue(json["video"], out.video);
  if (json.contains("lastWatchedAt")) fromJsonValue(json["lastWatchedAt"], out.last_watched_at);
  if (json.contains("watchedSeconds")) fromJsonValue(json["watchedSeconds"], out.watched_seconds);
}
inline bool operator==(const ::tokuly::video::v1::WatchHistoryItem& a, const ::tokuly::video::v1::WatchHistoryItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::video::v1::WatchHistoryItem& a, const ::tokuly::video::v1::WatchHistoryItem& b) { return !(a == b); }

}  // namespace v1
}  // namespace video
}  // namespace tokuly

