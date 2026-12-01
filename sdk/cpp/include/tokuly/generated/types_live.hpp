// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/live/v1/live.proto), generator cpp-generate/1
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
#include "tokuly/generated/types_video.hpp"

namespace tokuly {
namespace live {
namespace v1 {
struct AddModeratorRequest;
struct AddModeratorResponse;
struct Alert;
struct AlertBoxSettings;
struct ChatBoxSettings;
struct ChatGift;
struct ChatMessage;
struct ChatMessageDeleted;
struct ChatNotice;
struct ChatPinChanged;
struct ChatRestriction;
struct ChatRestrictionChanged;
struct ChatSettings;
struct ChatSettingsChanged;
struct ChatUserCleared;
struct Clip;
struct CreateClipRequest;
struct CreateClipResponse;
struct CreateOverlayRequest;
struct CreateOverlayResponse;
struct CreatePollRequest;
struct CreatePollResponse;
struct CreateStreamRequest;
struct CreateStreamResponse;
struct DeleteChatMessageRequest;
struct DeleteChatMessageResponse;
struct DeleteClipRequest;
struct DeleteClipResponse;
struct DeleteOverlayRequest;
struct DeleteOverlayResponse;
struct DeleteStreamRequest;
struct DeleteStreamResponse;
struct EncoderState;
struct EndPollRequest;
struct EndPollResponse;
struct EndStreamRequest;
struct EndStreamResponse;
struct GetBannedWordsRequest;
struct GetBannedWordsResponse;
struct GetClipRequest;
struct GetClipResponse;
struct GetGiftTiersRequest;
struct GetGiftTiersResponse;
struct GetIngestInfoRequest;
struct GetIngestInfoResponse;
struct GetOverlayRequest;
struct GetOverlayResponse;
struct GetRaidSettingsRequest;
struct GetRaidSettingsResponse;
struct GetRealtimeStatsRequest;
struct GetRealtimeStatsResponse;
struct GetStreamAnalyticsRequest;
struct GetStreamAnalyticsResponse;
struct GetStreamRequest;
struct GetStreamResponse;
struct Gift;
struct GiftTier;
struct GoalProgress;
struct GoalSettings;
struct IngestInfo;
struct ListChannelStreamsRequest;
struct ListChannelStreamsResponse;
struct ListChatMessagesRequest;
struct ListChatMessagesResponse;
struct ListChatReplayRequest;
struct ListChatReplayResponse;
struct ListChatRestrictionsRequest;
struct ListChatRestrictionsResponse;
struct ListClipsRequest;
struct ListClipsResponse;
struct ListFriendStreamsRequest;
struct ListFriendStreamsResponse;
struct ListLiveStreamsRequest;
struct ListLiveStreamsResponse;
struct ListModeratorsRequest;
struct ListModeratorsResponse;
struct ListOverlayPresetsRequest;
struct ListOverlayPresetsResponse;
struct ListOverlaysRequest;
struct ListOverlaysResponse;
struct ListPollsRequest;
struct ListPollsResponse;
struct ListReceivedGiftsRequest;
struct ListReceivedGiftsResponse;
struct ListSentGiftsRequest;
struct ListSentGiftsResponse;
struct ListStreamReportsRequest;
struct ListStreamReportsResponse;
struct ListSubscribedStreamsRequest;
struct ListSubscribedStreamsResponse;
struct ListTopSupportersRequest;
struct ListTopSupportersResponse;
struct ListUpcomingStreamsRequest;
struct ListUpcomingStreamsResponse;
struct ListViewersRequest;
struct ListViewersResponse;
struct LiveEvent;
struct Moderator;
struct Overlay;
struct OverlayChanged;
struct OverlayPreset;
struct OverlaySettings;
struct PinChatMessageRequest;
struct PinChatMessageResponse;
struct Playback;
struct Poll;
struct PollOption;
struct PollWidgetSettings;
struct Raid;
struct RaidSettings;
struct RaidStreamRequest;
struct RaidStreamResponse;
struct RealtimeStats;
struct RemoveModeratorRequest;
struct RemoveModeratorResponse;
struct ReportWatchingRequest;
struct ReportWatchingResponse;
struct RestrictChatUserRequest;
struct RestrictChatUserResponse;
struct RotateOverlayTokenRequest;
struct RotateOverlayTokenResponse;
struct RotateStreamKeyRequest;
struct RotateStreamKeyResponse;
struct SendChatMessageRequest;
struct SendChatMessageResponse;
struct SendGiftRequest;
struct SendGiftResponse;
struct SendTestAlertRequest;
struct SendTestAlertResponse;
struct SetBannedWordsRequest;
struct SetBannedWordsResponse;
struct SetRaidSettingsRequest;
struct SetRaidSettingsResponse;
struct SetReminderRequest;
struct SetReminderResponse;
struct StartStreamRequest;
struct StartStreamResponse;
struct Stream;
struct StreamAnalytics;
struct StreamReport;
struct StreamStats;
struct StreamStudioInfo;
struct StreamSummary;
struct StreamViewerState;
struct Supporter;
struct TagList;
struct UnpinChatMessageRequest;
struct UnpinChatMessageResponse;
struct UnrestrictChatUserRequest;
struct UnrestrictChatUserResponse;
struct UpdateChatSettingsRequest;
struct UpdateChatSettingsResponse;
struct UpdateClipRequest;
struct UpdateClipResponse;
struct UpdateOverlayRequest;
struct UpdateOverlayResponse;
struct UpdateStreamRequest;
struct UpdateStreamResponse;
struct Viewer;
struct ViewerSample;
struct VotePollRequest;
struct VotePollResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AlertKind : int32_t {
  ALERT_KIND_UNSPECIFIED = 0,
  ALERT_KIND_GIFT = 1,
  ALERT_KIND_SUBSCRIBER = 2,
  ALERT_KIND_RAID = 3,
};

enum class ArchiveStatus : int32_t {
  ARCHIVE_STATUS_UNSPECIFIED = 0,
  ARCHIVE_STATUS_NONE = 1,
  ARCHIVE_STATUS_PENDING = 2,
  ARCHIVE_STATUS_PROCESSING = 3,
  ARCHIVE_STATUS_READY = 4,
  ARCHIVE_STATUS_FAILED = 5,
};

enum class ChatAudience : int32_t {
  CHAT_AUDIENCE_UNSPECIFIED = 0,
  CHAT_AUDIENCE_EVERYONE = 1,
  CHAT_AUDIENCE_MEMBERS = 2,
  CHAT_AUDIENCE_SUBSCRIBERS = 3,
};

enum class ChatMessageKind : int32_t {
  CHAT_MESSAGE_KIND_UNSPECIFIED = 0,
  CHAT_MESSAGE_KIND_TEXT = 1,
  CHAT_MESSAGE_KIND_STAMP = 2,
  CHAT_MESSAGE_KIND_GIFT = 3,
  CHAT_MESSAGE_KIND_NOTICE = 4,
};

enum class ChatNoticeKind : int32_t {
  CHAT_NOTICE_KIND_UNSPECIFIED = 0,
  CHAT_NOTICE_KIND_RAID = 1,
};

enum class ChatRole : int32_t {
  CHAT_ROLE_UNSPECIFIED = 0,
  CHAT_ROLE_VIEWER = 1,
  CHAT_ROLE_SUBSCRIBER = 2,
  CHAT_ROLE_MODERATOR = 3,
  CHAT_ROLE_OWNER = 4,
};

enum class ClipStatus : int32_t {
  CLIP_STATUS_UNSPECIFIED = 0,
  CLIP_STATUS_PROCESSING = 1,
  CLIP_STATUS_READY = 2,
  CLIP_STATUS_FAILED = 3,
};

enum class EndReason : int32_t {
  END_REASON_UNSPECIFIED = 0,
  END_REASON_STREAMER = 1,
  END_REASON_ENCODER_GONE = 2,
  END_REASON_TOO_LONG = 3,
  END_REASON_RAID = 4,
  END_REASON_REMOVED = 5,
};

enum class GoalKind : int32_t {
  GOAL_KIND_UNSPECIFIED = 0,
  GOAL_KIND_COINS = 1,
  GOAL_KIND_SUBSCRIBERS = 2,
};

enum class LinkPolicy : int32_t {
  LINK_POLICY_UNSPECIFIED = 0,
  LINK_POLICY_ALLOW = 1,
  LINK_POLICY_BLOCK = 2,
};

enum class OverlayKind : int32_t {
  OVERLAY_KIND_UNSPECIFIED = 0,
  OVERLAY_KIND_CHAT_BOX = 1,
  OVERLAY_KIND_ALERT_BOX = 2,
  OVERLAY_KIND_GOAL = 3,
  OVERLAY_KIND_POLL = 4,
};

enum class RaidPolicy : int32_t {
  RAID_POLICY_UNSPECIFIED = 0,
  RAID_POLICY_EVERYONE = 1,
  RAID_POLICY_FRIENDS = 2,
  RAID_POLICY_NOBODY = 3,
};

enum class StreamStatus : int32_t {
  STREAM_STATUS_UNSPECIFIED = 0,
  STREAM_STATUS_UPCOMING = 1,
  STREAM_STATUS_LIVE = 2,
  STREAM_STATUS_ENDED = 3,
};

struct AddModeratorRequest {
  std::string channel_id{};
  std::string user_id{};
};

struct AddModeratorResponse {
  std::unique_ptr<::tokuly::live::v1::Moderator> moderator;
};

struct Alert {
  ::tokuly::live::v1::AlertKind kind{};
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> avatar;
  int64_t coins{};
  int32_t tier{};
  std::string message{};
  int64_t viewer_count{};
  bool test{};
};

struct AlertBoxSettings {
  bool hide_gifts{};
  int64_t min_gift_coins{};
  bool hide_subscribers{};
  bool hide_raids{};
  int32_t duration_seconds{};
  std::string gift_template{};
  std::string subscriber_template{};
  std::string raid_template{};
};

struct ChatBoxSettings {
  int32_t max_messages{};
  int32_t fade_seconds{};
  bool hide_avatars{};
  bool hide_badges{};
  bool hide_stamps{};
  bool hide_gifts{};
};

struct ChatGift {
  std::string gift_id{};
  int64_t coins{};
  int32_t tier{};
  ::tokuly::Timestamp highlighted_until{};
};

struct ChatMessage {
  std::string id{};
  std::string stream_id{};
  ::tokuly::live::v1::ChatMessageKind kind{};
  std::unique_ptr<::tokuly::common::v1::Author> author;
  ::tokuly::live::v1::ChatRole role{};
  std::string text{};
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  std::unique_ptr<::tokuly::live::v1::ChatGift> gift;
  std::unique_ptr<::tokuly::live::v1::ChatNotice> notice;
  int64_t offset_ms{};
  ::tokuly::Timestamp created_at{};
};

struct ChatMessageDeleted {
  std::string stream_id{};
  std::string message_id{};
};

struct ChatNotice {
  ::tokuly::live::v1::ChatNoticeKind kind{};
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  int64_t viewer_count{};
};

struct ChatPinChanged {
  std::string stream_id{};
  std::unique_ptr<::tokuly::live::v1::ChatMessage> message;
};

struct ChatRestriction {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp expires_at{};
  std::string reason{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> moderator;
  ::tokuly::Timestamp created_at{};
};

struct ChatRestrictionChanged {
  std::string channel_id{};
  bool restricted{};
  ::tokuly::Timestamp expires_at{};
};

struct ChatSettings {
  bool enabled{};
  int32_t slow_mode_seconds{};
  ::tokuly::live::v1::ChatAudience audience{};
  int32_t min_account_age_minutes{};
  ::tokuly::live::v1::LinkPolicy link_policy{};
  bool stamps_enabled{};
};

struct ChatSettingsChanged {
  std::string stream_id{};
  std::unique_ptr<::tokuly::live::v1::ChatSettings> chat;
};

struct ChatUserCleared {
  std::string stream_id{};
  std::string user_id{};
};

struct Clip {
  std::string id{};
  std::string short_id{};
  std::string title{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> creator;
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  std::string stream_id{};
  std::string video_id{};
  std::string source_title{};
  double start_seconds{};
  double duration_seconds{};
  ::tokuly::live::v1::ClipStatus status{};
  std::unique_ptr<::tokuly::media::v1::VideoInfo> playback;
  std::unique_ptr<::tokuly::common::v1::Image> thumbnail;
  ::tokuly::common::v1::Visibility visibility{};
  int64_t like_count{};
  ::tokuly::Timestamp created_at{};
  bool can_delete{};
  std::string asset_id{};
};

struct CreateClipRequest {
  std::string stream_id{};
  std::string video_id{};
  std::string title{};
  double start_seconds{};
  double duration_seconds{};
};

struct CreateClipResponse {
  std::unique_ptr<::tokuly::live::v1::Clip> clip;
};

struct CreateOverlayRequest {
  std::string channel_id{};
  ::tokuly::live::v1::OverlayKind kind{};
  std::string name{};
  std::string preset{};
  std::string custom_css{};
  std::unique_ptr<::tokuly::live::v1::OverlaySettings> settings;
};

struct CreateOverlayResponse {
  std::unique_ptr<::tokuly::live::v1::Overlay> overlay;
};

struct CreatePollRequest {
  std::string stream_id{};
  std::string question{};
  std::vector<std::string> options;
  int32_t duration_seconds{};
};

struct CreatePollResponse {
  std::unique_ptr<::tokuly::live::v1::Poll> poll;
};

struct CreateStreamRequest {
  std::string channel_id{};
  std::string title{};
  std::string description{};
  std::vector<std::string> tags;
  ::tokuly::video::v1::VideoCategory category{};
  std::string game{};
  std::string thumbnail_asset_id{};
  ::tokuly::common::v1::Visibility visibility{};
  ::tokuly::Timestamp scheduled_at{};
  std::optional<bool> low_latency;
  std::optional<bool> dvr_enabled;
  std::optional<bool> auto_archive;
  std::optional<bool> auto_start;
  std::optional<bool> gifts_enabled;
  std::unique_ptr<::tokuly::live::v1::ChatSettings> chat;
  std::string circle_id{};
};

struct CreateStreamResponse {
  std::unique_ptr<::tokuly::live::v1::Stream> stream;
};

struct DeleteChatMessageRequest {
  std::string message_id{};
};

struct DeleteChatMessageResponse {
};

struct DeleteClipRequest {
  std::string clip_id{};
};

struct DeleteClipResponse {
};

struct DeleteOverlayRequest {
  std::string overlay_id{};
};

struct DeleteOverlayResponse {
};

struct DeleteStreamRequest {
  std::string stream_id{};
};

struct DeleteStreamResponse {
};

struct EncoderState {
  std::string stream_id{};
  bool connected{};
  std::string protocol{};
};

struct EndPollRequest {
  std::string poll_id{};
};

struct EndPollResponse {
  std::unique_ptr<::tokuly::live::v1::Poll> poll;
};

struct EndStreamRequest {
  std::string stream_id{};
};

struct EndStreamResponse {
  std::unique_ptr<::tokuly::live::v1::Stream> stream;
};

struct GetBannedWordsRequest {
  std::string channel_id{};
};

struct GetBannedWordsResponse {
  std::vector<std::string> words;
};

struct GetClipRequest {
  std::string clip_id{};
};

struct GetClipResponse {
  std::unique_ptr<::tokuly::live::v1::Clip> clip;
};

struct GetGiftTiersRequest {
};

struct GetGiftTiersResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::GiftTier>> tiers;
  int64_t min_coins{};
  int64_t max_coins{};
  int32_t platform_fee_percent{};
};

struct GetIngestInfoRequest {
  std::string stream_id{};
};

struct GetIngestInfoResponse {
  std::unique_ptr<::tokuly::live::v1::IngestInfo> ingest;
};

struct GetOverlayRequest {
  std::string token{};
};

struct GetOverlayResponse {
  std::unique_ptr<::tokuly::live::v1::Overlay> overlay;
  std::string css{};
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  std::unique_ptr<::tokuly::live::v1::StreamSummary> stream;
  std::string realtime_topic{};
  std::vector<std::unique_ptr<::tokuly::live::v1::ChatMessage>> recent_messages;
  std::unique_ptr<::tokuly::live::v1::GoalProgress> goal;
  std::unique_ptr<::tokuly::live::v1::Poll> poll;
};

struct GetRaidSettingsRequest {
  std::string channel_id{};
};

struct GetRaidSettingsResponse {
  std::unique_ptr<::tokuly::live::v1::RaidSettings> settings;
};

struct GetRealtimeStatsRequest {
  std::string stream_id{};
};

struct GetRealtimeStatsResponse {
  std::unique_ptr<::tokuly::live::v1::RealtimeStats> stats;
};

struct GetStreamAnalyticsRequest {
  std::string stream_id{};
};

struct GetStreamAnalyticsResponse {
  std::unique_ptr<::tokuly::live::v1::StreamAnalytics> analytics;
};

struct GetStreamRequest {
  std::string stream_id{};
};

struct GetStreamResponse {
  std::unique_ptr<::tokuly::live::v1::Stream> stream;
};

struct Gift {
  std::string id{};
  std::string stream_id{};
  std::string stream_title{};
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  std::unique_ptr<::tokuly::common::v1::UserSummary> sender;
  int64_t coins{};
  int32_t tier{};
  std::string message{};
  ::tokuly::Timestamp created_at{};
  int64_t offset_ms{};
  int64_t net_coins{};
};

struct GiftTier {
  int32_t level{};
  int64_t min_coins{};
  std::string color{};
  std::string background_color{};
  std::string text_color{};
  std::vector<std::string> gradient_colors;
  int32_t max_message_length{};
  int32_t highlight_seconds{};
};

struct GoalProgress {
  std::string overlay_id{};
  ::tokuly::live::v1::GoalKind kind{};
  std::string title{};
  int64_t current{};
  int64_t target{};
};

struct GoalSettings {
  ::tokuly::live::v1::GoalKind kind{};
  std::string title{};
  int64_t target{};
  ::tokuly::Timestamp started_at{};
  bool hide_numbers{};
};

struct IngestInfo {
  std::string stream_name{};
  std::string stream_key{};
  std::string rtmp_server_url{};
  std::string rtmp_stream_key{};
  std::string rtmp_url{};
  std::string srt_url{};
  std::string whip_url{};
  std::string whip_bearer_token{};
  ::tokuly::Timestamp key_rotated_at{};
};

struct ListChannelStreamsRequest {
  std::string channel_id{};
  ::tokuly::live::v1::StreamStatus status{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListChannelStreamsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::StreamSummary>> streams;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListChatMessagesRequest {
  std::string stream_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListChatMessagesResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::ChatMessage>> messages;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListChatReplayRequest {
  std::string stream_id{};
  std::string video_id{};
  int64_t from_offset_ms{};
  int64_t to_offset_ms{};
};

struct ListChatReplayResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::ChatMessage>> messages;
  bool truncated{};
};

struct ListChatRestrictionsRequest {
  std::string channel_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListChatRestrictionsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::ChatRestriction>> restrictions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListClipsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  struct Oneof_filter_stream_id { std::string value; };
  struct Oneof_filter_video_id { std::string value; };
  struct Oneof_filter_channel_id { std::string value; };
  struct Oneof_filter_creator_id { std::string value; };
  enum class FilterCase { kNone = 0, kStreamId, kVideoId, kChannelId, kCreatorId };
  std::variant<std::monostate, Oneof_filter_stream_id, Oneof_filter_video_id, Oneof_filter_channel_id, Oneof_filter_creator_id> filter;
  FilterCase filter_case() const {
    if (std::holds_alternative<Oneof_filter_stream_id>(filter)) return FilterCase::kStreamId;
    if (std::holds_alternative<Oneof_filter_video_id>(filter)) return FilterCase::kVideoId;
    if (std::holds_alternative<Oneof_filter_channel_id>(filter)) return FilterCase::kChannelId;
    if (std::holds_alternative<Oneof_filter_creator_id>(filter)) return FilterCase::kCreatorId;
    return FilterCase::kNone;
  }
};

struct ListClipsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::Clip>> clips;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFriendStreamsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFriendStreamsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::StreamSummary>> streams;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListLiveStreamsRequest {
  ::tokuly::video::v1::VideoCategory category{};
  std::string game{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListLiveStreamsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::StreamSummary>> streams;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListModeratorsRequest {
  std::string channel_id{};
};

struct ListModeratorsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::Moderator>> moderators;
};

struct ListOverlayPresetsRequest {
};

struct ListOverlayPresetsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::OverlayPreset>> presets;
};

struct ListOverlaysRequest {
  std::string channel_id{};
};

struct ListOverlaysResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::Overlay>> overlays;
};

struct ListPollsRequest {
  std::string stream_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPollsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::Poll>> polls;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListReceivedGiftsRequest {
  std::string channel_id{};
  std::string stream_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListReceivedGiftsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::Gift>> gifts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int64_t total_coins{};
  int64_t total_net_coins{};
};

struct ListSentGiftsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSentGiftsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::Gift>> gifts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListStreamReportsRequest {
  std::string channel_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListStreamReportsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::StreamReport>> reports;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListSubscribedStreamsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSubscribedStreamsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::StreamSummary>> streams;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListTopSupportersRequest {
  std::string stream_id{};
  int32_t limit{};
};

struct ListTopSupportersResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::Supporter>> supporters;
};

struct ListUpcomingStreamsRequest {
  ::tokuly::video::v1::VideoCategory category{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListUpcomingStreamsResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::StreamSummary>> streams;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListViewersRequest {
  std::string stream_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListViewersResponse {
  std::vector<std::unique_ptr<::tokuly::live::v1::Viewer>> viewers;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int64_t viewer_count{};
  int64_t signed_in_count{};
};

struct LiveEvent {
  struct Oneof_event_stream_updated { std::unique_ptr<::tokuly::live::v1::StreamSummary> value; };
  struct Oneof_event_stats { std::unique_ptr<::tokuly::live::v1::StreamStats> value; };
  struct Oneof_event_chat_message { std::unique_ptr<::tokuly::live::v1::ChatMessage> value; };
  struct Oneof_event_chat_message_deleted { std::unique_ptr<::tokuly::live::v1::ChatMessageDeleted> value; };
  struct Oneof_event_chat_user_cleared { std::unique_ptr<::tokuly::live::v1::ChatUserCleared> value; };
  struct Oneof_event_chat_pin_changed { std::unique_ptr<::tokuly::live::v1::ChatPinChanged> value; };
  struct Oneof_event_chat_settings_changed { std::unique_ptr<::tokuly::live::v1::ChatSettingsChanged> value; };
  struct Oneof_event_chat_restriction_changed { std::unique_ptr<::tokuly::live::v1::ChatRestrictionChanged> value; };
  struct Oneof_event_poll_updated { std::unique_ptr<::tokuly::live::v1::Poll> value; };
  struct Oneof_event_raid { std::unique_ptr<::tokuly::live::v1::Raid> value; };
  struct Oneof_event_encoder_state { std::unique_ptr<::tokuly::live::v1::EncoderState> value; };
  struct Oneof_event_clip_updated { std::unique_ptr<::tokuly::live::v1::Clip> value; };
  struct Oneof_event_alert { std::unique_ptr<::tokuly::live::v1::Alert> value; };
  struct Oneof_event_goal_progress { std::unique_ptr<::tokuly::live::v1::GoalProgress> value; };
  struct Oneof_event_overlay_changed { std::unique_ptr<::tokuly::live::v1::OverlayChanged> value; };
  enum class EventCase { kNone = 0, kStreamUpdated, kStats, kChatMessage, kChatMessageDeleted, kChatUserCleared, kChatPinChanged, kChatSettingsChanged, kChatRestrictionChanged, kPollUpdated, kRaid, kEncoderState, kClipUpdated, kAlert, kGoalProgress, kOverlayChanged };
  std::variant<std::monostate, Oneof_event_stream_updated, Oneof_event_stats, Oneof_event_chat_message, Oneof_event_chat_message_deleted, Oneof_event_chat_user_cleared, Oneof_event_chat_pin_changed, Oneof_event_chat_settings_changed, Oneof_event_chat_restriction_changed, Oneof_event_poll_updated, Oneof_event_raid, Oneof_event_encoder_state, Oneof_event_clip_updated, Oneof_event_alert, Oneof_event_goal_progress, Oneof_event_overlay_changed> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_stream_updated>(event)) return EventCase::kStreamUpdated;
    if (std::holds_alternative<Oneof_event_stats>(event)) return EventCase::kStats;
    if (std::holds_alternative<Oneof_event_chat_message>(event)) return EventCase::kChatMessage;
    if (std::holds_alternative<Oneof_event_chat_message_deleted>(event)) return EventCase::kChatMessageDeleted;
    if (std::holds_alternative<Oneof_event_chat_user_cleared>(event)) return EventCase::kChatUserCleared;
    if (std::holds_alternative<Oneof_event_chat_pin_changed>(event)) return EventCase::kChatPinChanged;
    if (std::holds_alternative<Oneof_event_chat_settings_changed>(event)) return EventCase::kChatSettingsChanged;
    if (std::holds_alternative<Oneof_event_chat_restriction_changed>(event)) return EventCase::kChatRestrictionChanged;
    if (std::holds_alternative<Oneof_event_poll_updated>(event)) return EventCase::kPollUpdated;
    if (std::holds_alternative<Oneof_event_raid>(event)) return EventCase::kRaid;
    if (std::holds_alternative<Oneof_event_encoder_state>(event)) return EventCase::kEncoderState;
    if (std::holds_alternative<Oneof_event_clip_updated>(event)) return EventCase::kClipUpdated;
    if (std::holds_alternative<Oneof_event_alert>(event)) return EventCase::kAlert;
    if (std::holds_alternative<Oneof_event_goal_progress>(event)) return EventCase::kGoalProgress;
    if (std::holds_alternative<Oneof_event_overlay_changed>(event)) return EventCase::kOverlayChanged;
    return EventCase::kNone;
  }
};

struct Moderator {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp appointed_at{};
};

struct Overlay {
  std::string id{};
  std::string channel_id{};
  ::tokuly::live::v1::OverlayKind kind{};
  std::string name{};
  std::string preset{};
  std::string custom_css{};
  std::unique_ptr<::tokuly::live::v1::OverlaySettings> settings;
  std::string token{};
  std::string url{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct OverlayChanged {
  std::string overlay_id{};
  bool revoked{};
};

struct OverlayPreset {
  std::string id{};
  ::tokuly::live::v1::OverlayKind kind{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> name;
  std::string css{};
};

struct OverlaySettings {
  struct Oneof_widget_chat_box { std::unique_ptr<::tokuly::live::v1::ChatBoxSettings> value; };
  struct Oneof_widget_alert_box { std::unique_ptr<::tokuly::live::v1::AlertBoxSettings> value; };
  struct Oneof_widget_goal { std::unique_ptr<::tokuly::live::v1::GoalSettings> value; };
  struct Oneof_widget_poll { std::unique_ptr<::tokuly::live::v1::PollWidgetSettings> value; };
  enum class WidgetCase { kNone = 0, kChatBox, kAlertBox, kGoal, kPoll };
  std::variant<std::monostate, Oneof_widget_chat_box, Oneof_widget_alert_box, Oneof_widget_goal, Oneof_widget_poll> widget;
  WidgetCase widget_case() const {
    if (std::holds_alternative<Oneof_widget_chat_box>(widget)) return WidgetCase::kChatBox;
    if (std::holds_alternative<Oneof_widget_alert_box>(widget)) return WidgetCase::kAlertBox;
    if (std::holds_alternative<Oneof_widget_goal>(widget)) return WidgetCase::kGoal;
    if (std::holds_alternative<Oneof_widget_poll>(widget)) return WidgetCase::kPoll;
    return WidgetCase::kNone;
  }
};

struct PinChatMessageRequest {
  std::string message_id{};
};

struct PinChatMessageResponse {
  std::unique_ptr<::tokuly::live::v1::ChatMessage> message;
};

struct Playback {
  std::string hls_url{};
  std::string whep_url{};
  std::string dvr_list_url{};
  std::string dvr_get_url{};
  int32_t dvr_window_seconds{};
  std::string token{};
  ::tokuly::Timestamp expires_at{};
};

struct Poll {
  std::string id{};
  std::string stream_id{};
  std::string question{};
  std::vector<std::unique_ptr<::tokuly::live::v1::PollOption>> options;
  int64_t total_votes{};
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp ends_at{};
  ::tokuly::Timestamp ended_at{};
  int32_t viewer_choice{};
};

struct PollOption {
  std::string text{};
  int64_t vote_count{};
};

struct PollWidgetSettings {
  bool hide_when_idle{};
  bool hide_vote_counts{};
};

struct Raid {
  std::string stream_id{};
  std::unique_ptr<::tokuly::live::v1::StreamSummary> target;
  int64_t viewer_count{};
};

struct RaidSettings {
  ::tokuly::live::v1::RaidPolicy accept_from{};
  int32_t max_per_hour{};
};

struct RaidStreamRequest {
  std::string stream_id{};
  std::string target_stream_id{};
};

struct RaidStreamResponse {
  std::unique_ptr<::tokuly::live::v1::Stream> stream;
  std::unique_ptr<::tokuly::live::v1::StreamSummary> target;
  int64_t viewer_count{};
};

struct RealtimeStats {
  ::tokuly::live::v1::StreamStatus status{};
  bool encoder_connected{};
  int64_t viewers{};
  int64_t peak_viewers{};
  int64_t uptime_seconds{};
  int64_t like_count{};
  int64_t chat_message_count{};
  int64_t chat_messages_per_minute{};
  int64_t gift_coins{};
  int64_t gift_count{};
  int64_t new_subscribers{};
  std::vector<std::unique_ptr<::tokuly::live::v1::ViewerSample>> viewer_samples;
};

struct RemoveModeratorRequest {
  std::string channel_id{};
  std::string user_id{};
};

struct RemoveModeratorResponse {
};

struct ReportWatchingRequest {
  std::string stream_id{};
  std::string client_id{};
};

struct ReportWatchingResponse {
  int64_t viewer_count{};
  int64_t like_count{};
  ::tokuly::live::v1::StreamStatus status{};
  int32_t report_interval_seconds{};
  std::unique_ptr<::tokuly::live::v1::Playback> playback;
};

struct RestrictChatUserRequest {
  std::string channel_id{};
  std::string user_id{};
  int32_t duration_seconds{};
  std::string reason{};
  bool delete_messages{};
};

struct RestrictChatUserResponse {
  std::unique_ptr<::tokuly::live::v1::ChatRestriction> restriction;
};

struct RotateOverlayTokenRequest {
  std::string overlay_id{};
};

struct RotateOverlayTokenResponse {
  std::unique_ptr<::tokuly::live::v1::Overlay> overlay;
};

struct RotateStreamKeyRequest {
  std::string stream_id{};
};

struct RotateStreamKeyResponse {
  std::unique_ptr<::tokuly::live::v1::IngestInfo> ingest;
};

struct SendChatMessageRequest {
  std::string stream_id{};
  std::string text{};
  std::string stamp_id{};
};

struct SendChatMessageResponse {
  std::unique_ptr<::tokuly::live::v1::ChatMessage> message;
};

struct SendGiftRequest {
  std::string stream_id{};
  int64_t coins{};
  std::string message{};
  std::string idempotency_key{};
};

struct SendGiftResponse {
  std::unique_ptr<::tokuly::live::v1::Gift> gift;
  std::unique_ptr<::tokuly::live::v1::ChatMessage> message;
  int64_t balance{};
};

struct SendTestAlertRequest {
  std::string channel_id{};
  ::tokuly::live::v1::AlertKind kind{};
};

struct SendTestAlertResponse {
  int32_t overlay_count{};
};

struct SetBannedWordsRequest {
  std::string channel_id{};
  std::vector<std::string> words;
};

struct SetBannedWordsResponse {
  std::vector<std::string> words;
};

struct SetRaidSettingsRequest {
  std::string channel_id{};
  ::tokuly::live::v1::RaidPolicy accept_from{};
};

struct SetRaidSettingsResponse {
  std::unique_ptr<::tokuly::live::v1::RaidSettings> settings;
};

struct SetReminderRequest {
  std::string stream_id{};
  bool enabled{};
};

struct SetReminderResponse {
  bool enabled{};
};

struct StartStreamRequest {
  std::string stream_id{};
};

struct StartStreamResponse {
  std::unique_ptr<::tokuly::live::v1::Stream> stream;
};

struct Stream {
  std::unique_ptr<::tokuly::live::v1::StreamSummary> summary;
  std::string description{};
  std::vector<std::string> tags;
  bool dvr_enabled{};
  bool auto_archive{};
  bool gifts_enabled{};
  std::unique_ptr<::tokuly::live::v1::ChatSettings> chat;
  std::unique_ptr<::tokuly::live::v1::Playback> playback;
  std::unique_ptr<::tokuly::live::v1::ChatMessage> pinned_message;
  std::vector<std::unique_ptr<::tokuly::live::v1::ChatMessage>> highlighted_gifts;
  std::unique_ptr<::tokuly::live::v1::Poll> active_poll;
  ::tokuly::live::v1::ArchiveStatus archive_status{};
  std::string archive_video_id{};
  std::string raid_target_stream_id{};
  std::unique_ptr<::tokuly::live::v1::StreamViewerState> viewer;
  std::unique_ptr<::tokuly::live::v1::StreamStudioInfo> studio;
  std::string realtime_topic{};
  int32_t report_interval_seconds{};
};

struct StreamAnalytics {
  std::unique_ptr<::tokuly::live::v1::StreamReport> report;
  int64_t unique_viewers{};
  int64_t watch_seconds{};
  double average_watch_seconds{};
  int64_t unique_chatters{};
  std::vector<std::unique_ptr<::tokuly::live::v1::ViewerSample>> viewer_samples;
  std::vector<std::unique_ptr<::tokuly::live::v1::Supporter>> top_supporters;
};

struct StreamReport {
  std::unique_ptr<::tokuly::live::v1::StreamSummary> stream;
  int64_t duration_seconds{};
  int64_t peak_viewers{};
  double average_viewers{};
  int64_t chat_message_count{};
  int64_t new_subscribers{};
  int64_t gift_coins{};
  int64_t gift_net_coins{};
  int64_t gift_count{};
  int64_t like_count{};
};

struct StreamStats {
  std::string stream_id{};
  int64_t viewer_count{};
  int64_t peak_viewer_count{};
  int64_t like_count{};
};

struct StreamStudioInfo {
  bool encoder_connected{};
  std::string encoder_protocol{};
  bool auto_start{};
  int64_t gift_coins{};
  int64_t gift_count{};
  int64_t chat_message_count{};
  int64_t new_subscribers{};
  std::string archive_error{};
  ::tokuly::live::v1::EndReason end_reason{};
  std::string circle_id{};
  bool gifts_age_restricted{};
};

struct StreamSummary {
  std::string id{};
  std::string short_id{};
  std::string title{};
  std::unique_ptr<::tokuly::common::v1::Image> thumbnail;
  std::unique_ptr<::tokuly::common::v1::ChannelSummary> channel;
  ::tokuly::live::v1::StreamStatus status{};
  ::tokuly::common::v1::Visibility visibility{};
  ::tokuly::video::v1::VideoCategory category{};
  std::string game{};
  int64_t viewer_count{};
  int64_t peak_viewer_count{};
  int64_t like_count{};
  ::tokuly::Timestamp scheduled_at{};
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp ended_at{};
  bool low_latency{};
  ::tokuly::Timestamp created_at{};
};

struct StreamViewerState {
  bool is_owner{};
  bool is_moderator{};
  bool reminder_set{};
  bool subscribed{};
  bool can_chat{};
  std::string chat_block_reason{};
  ::tokuly::Timestamp chat_blocked_until{};
};

struct Supporter {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int64_t coins{};
  int64_t gift_count{};
};

struct TagList {
  std::vector<std::string> tags;
};

struct UnpinChatMessageRequest {
  std::string stream_id{};
};

struct UnpinChatMessageResponse {
};

struct UnrestrictChatUserRequest {
  std::string channel_id{};
  std::string user_id{};
};

struct UnrestrictChatUserResponse {
};

struct UpdateChatSettingsRequest {
  std::string stream_id{};
  std::unique_ptr<::tokuly::live::v1::ChatSettings> chat;
};

struct UpdateChatSettingsResponse {
  std::unique_ptr<::tokuly::live::v1::ChatSettings> chat;
};

struct UpdateClipRequest {
  std::string clip_id{};
  std::string title{};
};

struct UpdateClipResponse {
  std::unique_ptr<::tokuly::live::v1::Clip> clip;
};

struct UpdateOverlayRequest {
  std::string overlay_id{};
  std::optional<std::string> name;
  std::optional<std::string> preset;
  std::optional<std::string> custom_css;
  std::unique_ptr<::tokuly::live::v1::OverlaySettings> settings;
  bool reset_goal{};
};

struct UpdateOverlayResponse {
  std::unique_ptr<::tokuly::live::v1::Overlay> overlay;
};

struct UpdateStreamRequest {
  std::string stream_id{};
  std::optional<std::string> title;
  std::optional<std::string> description;
  std::unique_ptr<::tokuly::live::v1::TagList> tags;
  std::optional<::tokuly::video::v1::VideoCategory> category;
  std::optional<std::string> game;
  std::optional<std::string> thumbnail_asset_id;
  std::optional<::tokuly::common::v1::Visibility> visibility;
  ::tokuly::Timestamp scheduled_at{};
  bool clear_schedule{};
  std::optional<bool> low_latency;
  std::optional<bool> dvr_enabled;
  std::optional<bool> auto_archive;
  std::optional<bool> auto_start;
  std::optional<bool> gifts_enabled;
  std::string circle_id{};
};

struct UpdateStreamResponse {
  std::unique_ptr<::tokuly::live::v1::Stream> stream;
};

struct Viewer {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::live::v1::ChatRole role{};
  ::tokuly::Timestamp last_seen_at{};
};

struct ViewerSample {
  ::tokuly::Timestamp at{};
  int64_t viewers{};
};

struct VotePollRequest {
  std::string poll_id{};
  int32_t option{};
};

struct VotePollResponse {
  std::unique_ptr<::tokuly::live::v1::Poll> poll;
};

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::AlertKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::AlertKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ArchiveStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ArchiveStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ChatAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ChatMessageKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatMessageKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ChatNoticeKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatNoticeKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ChatRole value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatRole& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ClipStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ClipStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::EndReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::GoalKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GoalKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::LinkPolicy value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::LinkPolicy& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::OverlayKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::OverlayKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::RaidPolicy value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RaidPolicy& out);
inline ::tokuly::Json toJsonValue(::tokuly::live::v1::StreamStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamStatus& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::AddModeratorRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::AddModeratorRequest& out);
inline bool operator==(const ::tokuly::live::v1::AddModeratorRequest& a, const ::tokuly::live::v1::AddModeratorRequest& b);
inline bool operator!=(const ::tokuly::live::v1::AddModeratorRequest& a, const ::tokuly::live::v1::AddModeratorRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::AddModeratorResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::AddModeratorResponse& out);
inline bool operator==(const ::tokuly::live::v1::AddModeratorResponse& a, const ::tokuly::live::v1::AddModeratorResponse& b);
inline bool operator!=(const ::tokuly::live::v1::AddModeratorResponse& a, const ::tokuly::live::v1::AddModeratorResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Alert& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Alert& out);
inline bool operator==(const ::tokuly::live::v1::Alert& a, const ::tokuly::live::v1::Alert& b);
inline bool operator!=(const ::tokuly::live::v1::Alert& a, const ::tokuly::live::v1::Alert& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::AlertBoxSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::AlertBoxSettings& out);
inline bool operator==(const ::tokuly::live::v1::AlertBoxSettings& a, const ::tokuly::live::v1::AlertBoxSettings& b);
inline bool operator!=(const ::tokuly::live::v1::AlertBoxSettings& a, const ::tokuly::live::v1::AlertBoxSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatBoxSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatBoxSettings& out);
inline bool operator==(const ::tokuly::live::v1::ChatBoxSettings& a, const ::tokuly::live::v1::ChatBoxSettings& b);
inline bool operator!=(const ::tokuly::live::v1::ChatBoxSettings& a, const ::tokuly::live::v1::ChatBoxSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatGift& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatGift& out);
inline bool operator==(const ::tokuly::live::v1::ChatGift& a, const ::tokuly::live::v1::ChatGift& b);
inline bool operator!=(const ::tokuly::live::v1::ChatGift& a, const ::tokuly::live::v1::ChatGift& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatMessage& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatMessage& out);
inline bool operator==(const ::tokuly::live::v1::ChatMessage& a, const ::tokuly::live::v1::ChatMessage& b);
inline bool operator!=(const ::tokuly::live::v1::ChatMessage& a, const ::tokuly::live::v1::ChatMessage& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatMessageDeleted& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatMessageDeleted& out);
inline bool operator==(const ::tokuly::live::v1::ChatMessageDeleted& a, const ::tokuly::live::v1::ChatMessageDeleted& b);
inline bool operator!=(const ::tokuly::live::v1::ChatMessageDeleted& a, const ::tokuly::live::v1::ChatMessageDeleted& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatNotice& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatNotice& out);
inline bool operator==(const ::tokuly::live::v1::ChatNotice& a, const ::tokuly::live::v1::ChatNotice& b);
inline bool operator!=(const ::tokuly::live::v1::ChatNotice& a, const ::tokuly::live::v1::ChatNotice& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatPinChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatPinChanged& out);
inline bool operator==(const ::tokuly::live::v1::ChatPinChanged& a, const ::tokuly::live::v1::ChatPinChanged& b);
inline bool operator!=(const ::tokuly::live::v1::ChatPinChanged& a, const ::tokuly::live::v1::ChatPinChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatRestriction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatRestriction& out);
inline bool operator==(const ::tokuly::live::v1::ChatRestriction& a, const ::tokuly::live::v1::ChatRestriction& b);
inline bool operator!=(const ::tokuly::live::v1::ChatRestriction& a, const ::tokuly::live::v1::ChatRestriction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatRestrictionChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatRestrictionChanged& out);
inline bool operator==(const ::tokuly::live::v1::ChatRestrictionChanged& a, const ::tokuly::live::v1::ChatRestrictionChanged& b);
inline bool operator!=(const ::tokuly::live::v1::ChatRestrictionChanged& a, const ::tokuly::live::v1::ChatRestrictionChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatSettings& out);
inline bool operator==(const ::tokuly::live::v1::ChatSettings& a, const ::tokuly::live::v1::ChatSettings& b);
inline bool operator!=(const ::tokuly::live::v1::ChatSettings& a, const ::tokuly::live::v1::ChatSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatSettingsChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatSettingsChanged& out);
inline bool operator==(const ::tokuly::live::v1::ChatSettingsChanged& a, const ::tokuly::live::v1::ChatSettingsChanged& b);
inline bool operator!=(const ::tokuly::live::v1::ChatSettingsChanged& a, const ::tokuly::live::v1::ChatSettingsChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatUserCleared& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatUserCleared& out);
inline bool operator==(const ::tokuly::live::v1::ChatUserCleared& a, const ::tokuly::live::v1::ChatUserCleared& b);
inline bool operator!=(const ::tokuly::live::v1::ChatUserCleared& a, const ::tokuly::live::v1::ChatUserCleared& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Clip& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Clip& out);
inline bool operator==(const ::tokuly::live::v1::Clip& a, const ::tokuly::live::v1::Clip& b);
inline bool operator!=(const ::tokuly::live::v1::Clip& a, const ::tokuly::live::v1::Clip& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateClipRequest& out);
inline bool operator==(const ::tokuly::live::v1::CreateClipRequest& a, const ::tokuly::live::v1::CreateClipRequest& b);
inline bool operator!=(const ::tokuly::live::v1::CreateClipRequest& a, const ::tokuly::live::v1::CreateClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateClipResponse& out);
inline bool operator==(const ::tokuly::live::v1::CreateClipResponse& a, const ::tokuly::live::v1::CreateClipResponse& b);
inline bool operator!=(const ::tokuly::live::v1::CreateClipResponse& a, const ::tokuly::live::v1::CreateClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateOverlayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateOverlayRequest& out);
inline bool operator==(const ::tokuly::live::v1::CreateOverlayRequest& a, const ::tokuly::live::v1::CreateOverlayRequest& b);
inline bool operator!=(const ::tokuly::live::v1::CreateOverlayRequest& a, const ::tokuly::live::v1::CreateOverlayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateOverlayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateOverlayResponse& out);
inline bool operator==(const ::tokuly::live::v1::CreateOverlayResponse& a, const ::tokuly::live::v1::CreateOverlayResponse& b);
inline bool operator!=(const ::tokuly::live::v1::CreateOverlayResponse& a, const ::tokuly::live::v1::CreateOverlayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreatePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreatePollRequest& out);
inline bool operator==(const ::tokuly::live::v1::CreatePollRequest& a, const ::tokuly::live::v1::CreatePollRequest& b);
inline bool operator!=(const ::tokuly::live::v1::CreatePollRequest& a, const ::tokuly::live::v1::CreatePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreatePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreatePollResponse& out);
inline bool operator==(const ::tokuly::live::v1::CreatePollResponse& a, const ::tokuly::live::v1::CreatePollResponse& b);
inline bool operator!=(const ::tokuly::live::v1::CreatePollResponse& a, const ::tokuly::live::v1::CreatePollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateStreamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateStreamRequest& out);
inline bool operator==(const ::tokuly::live::v1::CreateStreamRequest& a, const ::tokuly::live::v1::CreateStreamRequest& b);
inline bool operator!=(const ::tokuly::live::v1::CreateStreamRequest& a, const ::tokuly::live::v1::CreateStreamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateStreamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateStreamResponse& out);
inline bool operator==(const ::tokuly::live::v1::CreateStreamResponse& a, const ::tokuly::live::v1::CreateStreamResponse& b);
inline bool operator!=(const ::tokuly::live::v1::CreateStreamResponse& a, const ::tokuly::live::v1::CreateStreamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteChatMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteChatMessageRequest& out);
inline bool operator==(const ::tokuly::live::v1::DeleteChatMessageRequest& a, const ::tokuly::live::v1::DeleteChatMessageRequest& b);
inline bool operator!=(const ::tokuly::live::v1::DeleteChatMessageRequest& a, const ::tokuly::live::v1::DeleteChatMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteChatMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteChatMessageResponse& out);
inline bool operator==(const ::tokuly::live::v1::DeleteChatMessageResponse& a, const ::tokuly::live::v1::DeleteChatMessageResponse& b);
inline bool operator!=(const ::tokuly::live::v1::DeleteChatMessageResponse& a, const ::tokuly::live::v1::DeleteChatMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteClipRequest& out);
inline bool operator==(const ::tokuly::live::v1::DeleteClipRequest& a, const ::tokuly::live::v1::DeleteClipRequest& b);
inline bool operator!=(const ::tokuly::live::v1::DeleteClipRequest& a, const ::tokuly::live::v1::DeleteClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteClipResponse& out);
inline bool operator==(const ::tokuly::live::v1::DeleteClipResponse& a, const ::tokuly::live::v1::DeleteClipResponse& b);
inline bool operator!=(const ::tokuly::live::v1::DeleteClipResponse& a, const ::tokuly::live::v1::DeleteClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteOverlayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteOverlayRequest& out);
inline bool operator==(const ::tokuly::live::v1::DeleteOverlayRequest& a, const ::tokuly::live::v1::DeleteOverlayRequest& b);
inline bool operator!=(const ::tokuly::live::v1::DeleteOverlayRequest& a, const ::tokuly::live::v1::DeleteOverlayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteOverlayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteOverlayResponse& out);
inline bool operator==(const ::tokuly::live::v1::DeleteOverlayResponse& a, const ::tokuly::live::v1::DeleteOverlayResponse& b);
inline bool operator!=(const ::tokuly::live::v1::DeleteOverlayResponse& a, const ::tokuly::live::v1::DeleteOverlayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteStreamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteStreamRequest& out);
inline bool operator==(const ::tokuly::live::v1::DeleteStreamRequest& a, const ::tokuly::live::v1::DeleteStreamRequest& b);
inline bool operator!=(const ::tokuly::live::v1::DeleteStreamRequest& a, const ::tokuly::live::v1::DeleteStreamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteStreamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteStreamResponse& out);
inline bool operator==(const ::tokuly::live::v1::DeleteStreamResponse& a, const ::tokuly::live::v1::DeleteStreamResponse& b);
inline bool operator!=(const ::tokuly::live::v1::DeleteStreamResponse& a, const ::tokuly::live::v1::DeleteStreamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EncoderState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EncoderState& out);
inline bool operator==(const ::tokuly::live::v1::EncoderState& a, const ::tokuly::live::v1::EncoderState& b);
inline bool operator!=(const ::tokuly::live::v1::EncoderState& a, const ::tokuly::live::v1::EncoderState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EndPollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndPollRequest& out);
inline bool operator==(const ::tokuly::live::v1::EndPollRequest& a, const ::tokuly::live::v1::EndPollRequest& b);
inline bool operator!=(const ::tokuly::live::v1::EndPollRequest& a, const ::tokuly::live::v1::EndPollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EndPollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndPollResponse& out);
inline bool operator==(const ::tokuly::live::v1::EndPollResponse& a, const ::tokuly::live::v1::EndPollResponse& b);
inline bool operator!=(const ::tokuly::live::v1::EndPollResponse& a, const ::tokuly::live::v1::EndPollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EndStreamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndStreamRequest& out);
inline bool operator==(const ::tokuly::live::v1::EndStreamRequest& a, const ::tokuly::live::v1::EndStreamRequest& b);
inline bool operator!=(const ::tokuly::live::v1::EndStreamRequest& a, const ::tokuly::live::v1::EndStreamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EndStreamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndStreamResponse& out);
inline bool operator==(const ::tokuly::live::v1::EndStreamResponse& a, const ::tokuly::live::v1::EndStreamResponse& b);
inline bool operator!=(const ::tokuly::live::v1::EndStreamResponse& a, const ::tokuly::live::v1::EndStreamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetBannedWordsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetBannedWordsRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetBannedWordsRequest& a, const ::tokuly::live::v1::GetBannedWordsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetBannedWordsRequest& a, const ::tokuly::live::v1::GetBannedWordsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetBannedWordsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetBannedWordsResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetBannedWordsResponse& a, const ::tokuly::live::v1::GetBannedWordsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetBannedWordsResponse& a, const ::tokuly::live::v1::GetBannedWordsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetClipRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetClipRequest& a, const ::tokuly::live::v1::GetClipRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetClipRequest& a, const ::tokuly::live::v1::GetClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetClipResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetClipResponse& a, const ::tokuly::live::v1::GetClipResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetClipResponse& a, const ::tokuly::live::v1::GetClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetGiftTiersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetGiftTiersRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetGiftTiersRequest& a, const ::tokuly::live::v1::GetGiftTiersRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetGiftTiersRequest& a, const ::tokuly::live::v1::GetGiftTiersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetGiftTiersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetGiftTiersResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetGiftTiersResponse& a, const ::tokuly::live::v1::GetGiftTiersResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetGiftTiersResponse& a, const ::tokuly::live::v1::GetGiftTiersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetIngestInfoRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetIngestInfoRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetIngestInfoRequest& a, const ::tokuly::live::v1::GetIngestInfoRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetIngestInfoRequest& a, const ::tokuly::live::v1::GetIngestInfoRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetIngestInfoResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetIngestInfoResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetIngestInfoResponse& a, const ::tokuly::live::v1::GetIngestInfoResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetIngestInfoResponse& a, const ::tokuly::live::v1::GetIngestInfoResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetOverlayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetOverlayRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetOverlayRequest& a, const ::tokuly::live::v1::GetOverlayRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetOverlayRequest& a, const ::tokuly::live::v1::GetOverlayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetOverlayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetOverlayResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetOverlayResponse& a, const ::tokuly::live::v1::GetOverlayResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetOverlayResponse& a, const ::tokuly::live::v1::GetOverlayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetRaidSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetRaidSettingsRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetRaidSettingsRequest& a, const ::tokuly::live::v1::GetRaidSettingsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetRaidSettingsRequest& a, const ::tokuly::live::v1::GetRaidSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetRaidSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetRaidSettingsResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetRaidSettingsResponse& a, const ::tokuly::live::v1::GetRaidSettingsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetRaidSettingsResponse& a, const ::tokuly::live::v1::GetRaidSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetRealtimeStatsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetRealtimeStatsRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetRealtimeStatsRequest& a, const ::tokuly::live::v1::GetRealtimeStatsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetRealtimeStatsRequest& a, const ::tokuly::live::v1::GetRealtimeStatsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetRealtimeStatsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetRealtimeStatsResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetRealtimeStatsResponse& a, const ::tokuly::live::v1::GetRealtimeStatsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetRealtimeStatsResponse& a, const ::tokuly::live::v1::GetRealtimeStatsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetStreamAnalyticsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetStreamAnalyticsRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetStreamAnalyticsRequest& a, const ::tokuly::live::v1::GetStreamAnalyticsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetStreamAnalyticsRequest& a, const ::tokuly::live::v1::GetStreamAnalyticsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetStreamAnalyticsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetStreamAnalyticsResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetStreamAnalyticsResponse& a, const ::tokuly::live::v1::GetStreamAnalyticsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetStreamAnalyticsResponse& a, const ::tokuly::live::v1::GetStreamAnalyticsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetStreamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetStreamRequest& out);
inline bool operator==(const ::tokuly::live::v1::GetStreamRequest& a, const ::tokuly::live::v1::GetStreamRequest& b);
inline bool operator!=(const ::tokuly::live::v1::GetStreamRequest& a, const ::tokuly::live::v1::GetStreamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetStreamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetStreamResponse& out);
inline bool operator==(const ::tokuly::live::v1::GetStreamResponse& a, const ::tokuly::live::v1::GetStreamResponse& b);
inline bool operator!=(const ::tokuly::live::v1::GetStreamResponse& a, const ::tokuly::live::v1::GetStreamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Gift& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Gift& out);
inline bool operator==(const ::tokuly::live::v1::Gift& a, const ::tokuly::live::v1::Gift& b);
inline bool operator!=(const ::tokuly::live::v1::Gift& a, const ::tokuly::live::v1::Gift& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GiftTier& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GiftTier& out);
inline bool operator==(const ::tokuly::live::v1::GiftTier& a, const ::tokuly::live::v1::GiftTier& b);
inline bool operator!=(const ::tokuly::live::v1::GiftTier& a, const ::tokuly::live::v1::GiftTier& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GoalProgress& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GoalProgress& out);
inline bool operator==(const ::tokuly::live::v1::GoalProgress& a, const ::tokuly::live::v1::GoalProgress& b);
inline bool operator!=(const ::tokuly::live::v1::GoalProgress& a, const ::tokuly::live::v1::GoalProgress& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GoalSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GoalSettings& out);
inline bool operator==(const ::tokuly::live::v1::GoalSettings& a, const ::tokuly::live::v1::GoalSettings& b);
inline bool operator!=(const ::tokuly::live::v1::GoalSettings& a, const ::tokuly::live::v1::GoalSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::IngestInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::IngestInfo& out);
inline bool operator==(const ::tokuly::live::v1::IngestInfo& a, const ::tokuly::live::v1::IngestInfo& b);
inline bool operator!=(const ::tokuly::live::v1::IngestInfo& a, const ::tokuly::live::v1::IngestInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChannelStreamsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChannelStreamsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListChannelStreamsRequest& a, const ::tokuly::live::v1::ListChannelStreamsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListChannelStreamsRequest& a, const ::tokuly::live::v1::ListChannelStreamsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChannelStreamsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChannelStreamsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListChannelStreamsResponse& a, const ::tokuly::live::v1::ListChannelStreamsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListChannelStreamsResponse& a, const ::tokuly::live::v1::ListChannelStreamsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatMessagesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatMessagesRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListChatMessagesRequest& a, const ::tokuly::live::v1::ListChatMessagesRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListChatMessagesRequest& a, const ::tokuly::live::v1::ListChatMessagesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatMessagesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatMessagesResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListChatMessagesResponse& a, const ::tokuly::live::v1::ListChatMessagesResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListChatMessagesResponse& a, const ::tokuly::live::v1::ListChatMessagesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatReplayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatReplayRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListChatReplayRequest& a, const ::tokuly::live::v1::ListChatReplayRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListChatReplayRequest& a, const ::tokuly::live::v1::ListChatReplayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatReplayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatReplayResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListChatReplayResponse& a, const ::tokuly::live::v1::ListChatReplayResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListChatReplayResponse& a, const ::tokuly::live::v1::ListChatReplayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatRestrictionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatRestrictionsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListChatRestrictionsRequest& a, const ::tokuly::live::v1::ListChatRestrictionsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListChatRestrictionsRequest& a, const ::tokuly::live::v1::ListChatRestrictionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatRestrictionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatRestrictionsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListChatRestrictionsResponse& a, const ::tokuly::live::v1::ListChatRestrictionsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListChatRestrictionsResponse& a, const ::tokuly::live::v1::ListChatRestrictionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListClipsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListClipsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListClipsRequest& a, const ::tokuly::live::v1::ListClipsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListClipsRequest& a, const ::tokuly::live::v1::ListClipsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListClipsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListClipsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListClipsResponse& a, const ::tokuly::live::v1::ListClipsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListClipsResponse& a, const ::tokuly::live::v1::ListClipsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListFriendStreamsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListFriendStreamsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListFriendStreamsRequest& a, const ::tokuly::live::v1::ListFriendStreamsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListFriendStreamsRequest& a, const ::tokuly::live::v1::ListFriendStreamsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListFriendStreamsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListFriendStreamsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListFriendStreamsResponse& a, const ::tokuly::live::v1::ListFriendStreamsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListFriendStreamsResponse& a, const ::tokuly::live::v1::ListFriendStreamsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListLiveStreamsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListLiveStreamsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListLiveStreamsRequest& a, const ::tokuly::live::v1::ListLiveStreamsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListLiveStreamsRequest& a, const ::tokuly::live::v1::ListLiveStreamsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListLiveStreamsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListLiveStreamsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListLiveStreamsResponse& a, const ::tokuly::live::v1::ListLiveStreamsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListLiveStreamsResponse& a, const ::tokuly::live::v1::ListLiveStreamsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListModeratorsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListModeratorsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListModeratorsRequest& a, const ::tokuly::live::v1::ListModeratorsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListModeratorsRequest& a, const ::tokuly::live::v1::ListModeratorsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListModeratorsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListModeratorsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListModeratorsResponse& a, const ::tokuly::live::v1::ListModeratorsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListModeratorsResponse& a, const ::tokuly::live::v1::ListModeratorsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListOverlayPresetsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListOverlayPresetsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListOverlayPresetsRequest& a, const ::tokuly::live::v1::ListOverlayPresetsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListOverlayPresetsRequest& a, const ::tokuly::live::v1::ListOverlayPresetsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListOverlayPresetsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListOverlayPresetsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListOverlayPresetsResponse& a, const ::tokuly::live::v1::ListOverlayPresetsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListOverlayPresetsResponse& a, const ::tokuly::live::v1::ListOverlayPresetsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListOverlaysRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListOverlaysRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListOverlaysRequest& a, const ::tokuly::live::v1::ListOverlaysRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListOverlaysRequest& a, const ::tokuly::live::v1::ListOverlaysRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListOverlaysResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListOverlaysResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListOverlaysResponse& a, const ::tokuly::live::v1::ListOverlaysResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListOverlaysResponse& a, const ::tokuly::live::v1::ListOverlaysResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListPollsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListPollsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListPollsRequest& a, const ::tokuly::live::v1::ListPollsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListPollsRequest& a, const ::tokuly::live::v1::ListPollsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListPollsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListPollsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListPollsResponse& a, const ::tokuly::live::v1::ListPollsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListPollsResponse& a, const ::tokuly::live::v1::ListPollsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListReceivedGiftsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListReceivedGiftsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListReceivedGiftsRequest& a, const ::tokuly::live::v1::ListReceivedGiftsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListReceivedGiftsRequest& a, const ::tokuly::live::v1::ListReceivedGiftsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListReceivedGiftsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListReceivedGiftsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListReceivedGiftsResponse& a, const ::tokuly::live::v1::ListReceivedGiftsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListReceivedGiftsResponse& a, const ::tokuly::live::v1::ListReceivedGiftsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListSentGiftsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListSentGiftsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListSentGiftsRequest& a, const ::tokuly::live::v1::ListSentGiftsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListSentGiftsRequest& a, const ::tokuly::live::v1::ListSentGiftsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListSentGiftsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListSentGiftsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListSentGiftsResponse& a, const ::tokuly::live::v1::ListSentGiftsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListSentGiftsResponse& a, const ::tokuly::live::v1::ListSentGiftsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListStreamReportsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListStreamReportsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListStreamReportsRequest& a, const ::tokuly::live::v1::ListStreamReportsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListStreamReportsRequest& a, const ::tokuly::live::v1::ListStreamReportsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListStreamReportsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListStreamReportsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListStreamReportsResponse& a, const ::tokuly::live::v1::ListStreamReportsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListStreamReportsResponse& a, const ::tokuly::live::v1::ListStreamReportsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListSubscribedStreamsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListSubscribedStreamsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListSubscribedStreamsRequest& a, const ::tokuly::live::v1::ListSubscribedStreamsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListSubscribedStreamsRequest& a, const ::tokuly::live::v1::ListSubscribedStreamsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListSubscribedStreamsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListSubscribedStreamsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListSubscribedStreamsResponse& a, const ::tokuly::live::v1::ListSubscribedStreamsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListSubscribedStreamsResponse& a, const ::tokuly::live::v1::ListSubscribedStreamsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListTopSupportersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListTopSupportersRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListTopSupportersRequest& a, const ::tokuly::live::v1::ListTopSupportersRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListTopSupportersRequest& a, const ::tokuly::live::v1::ListTopSupportersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListTopSupportersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListTopSupportersResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListTopSupportersResponse& a, const ::tokuly::live::v1::ListTopSupportersResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListTopSupportersResponse& a, const ::tokuly::live::v1::ListTopSupportersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListUpcomingStreamsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListUpcomingStreamsRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListUpcomingStreamsRequest& a, const ::tokuly::live::v1::ListUpcomingStreamsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListUpcomingStreamsRequest& a, const ::tokuly::live::v1::ListUpcomingStreamsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListUpcomingStreamsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListUpcomingStreamsResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListUpcomingStreamsResponse& a, const ::tokuly::live::v1::ListUpcomingStreamsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListUpcomingStreamsResponse& a, const ::tokuly::live::v1::ListUpcomingStreamsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListViewersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListViewersRequest& out);
inline bool operator==(const ::tokuly::live::v1::ListViewersRequest& a, const ::tokuly::live::v1::ListViewersRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ListViewersRequest& a, const ::tokuly::live::v1::ListViewersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListViewersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListViewersResponse& out);
inline bool operator==(const ::tokuly::live::v1::ListViewersResponse& a, const ::tokuly::live::v1::ListViewersResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ListViewersResponse& a, const ::tokuly::live::v1::ListViewersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::LiveEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::LiveEvent& out);
inline bool operator==(const ::tokuly::live::v1::LiveEvent& a, const ::tokuly::live::v1::LiveEvent& b);
inline bool operator!=(const ::tokuly::live::v1::LiveEvent& a, const ::tokuly::live::v1::LiveEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Moderator& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Moderator& out);
inline bool operator==(const ::tokuly::live::v1::Moderator& a, const ::tokuly::live::v1::Moderator& b);
inline bool operator!=(const ::tokuly::live::v1::Moderator& a, const ::tokuly::live::v1::Moderator& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Overlay& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Overlay& out);
inline bool operator==(const ::tokuly::live::v1::Overlay& a, const ::tokuly::live::v1::Overlay& b);
inline bool operator!=(const ::tokuly::live::v1::Overlay& a, const ::tokuly::live::v1::Overlay& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::OverlayChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::OverlayChanged& out);
inline bool operator==(const ::tokuly::live::v1::OverlayChanged& a, const ::tokuly::live::v1::OverlayChanged& b);
inline bool operator!=(const ::tokuly::live::v1::OverlayChanged& a, const ::tokuly::live::v1::OverlayChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::OverlayPreset& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::OverlayPreset& out);
inline bool operator==(const ::tokuly::live::v1::OverlayPreset& a, const ::tokuly::live::v1::OverlayPreset& b);
inline bool operator!=(const ::tokuly::live::v1::OverlayPreset& a, const ::tokuly::live::v1::OverlayPreset& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::OverlaySettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::OverlaySettings& out);
inline bool operator==(const ::tokuly::live::v1::OverlaySettings& a, const ::tokuly::live::v1::OverlaySettings& b);
inline bool operator!=(const ::tokuly::live::v1::OverlaySettings& a, const ::tokuly::live::v1::OverlaySettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::PinChatMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::PinChatMessageRequest& out);
inline bool operator==(const ::tokuly::live::v1::PinChatMessageRequest& a, const ::tokuly::live::v1::PinChatMessageRequest& b);
inline bool operator!=(const ::tokuly::live::v1::PinChatMessageRequest& a, const ::tokuly::live::v1::PinChatMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::PinChatMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::PinChatMessageResponse& out);
inline bool operator==(const ::tokuly::live::v1::PinChatMessageResponse& a, const ::tokuly::live::v1::PinChatMessageResponse& b);
inline bool operator!=(const ::tokuly::live::v1::PinChatMessageResponse& a, const ::tokuly::live::v1::PinChatMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Playback& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Playback& out);
inline bool operator==(const ::tokuly::live::v1::Playback& a, const ::tokuly::live::v1::Playback& b);
inline bool operator!=(const ::tokuly::live::v1::Playback& a, const ::tokuly::live::v1::Playback& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Poll& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Poll& out);
inline bool operator==(const ::tokuly::live::v1::Poll& a, const ::tokuly::live::v1::Poll& b);
inline bool operator!=(const ::tokuly::live::v1::Poll& a, const ::tokuly::live::v1::Poll& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::PollOption& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::PollOption& out);
inline bool operator==(const ::tokuly::live::v1::PollOption& a, const ::tokuly::live::v1::PollOption& b);
inline bool operator!=(const ::tokuly::live::v1::PollOption& a, const ::tokuly::live::v1::PollOption& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::PollWidgetSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::PollWidgetSettings& out);
inline bool operator==(const ::tokuly::live::v1::PollWidgetSettings& a, const ::tokuly::live::v1::PollWidgetSettings& b);
inline bool operator!=(const ::tokuly::live::v1::PollWidgetSettings& a, const ::tokuly::live::v1::PollWidgetSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Raid& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Raid& out);
inline bool operator==(const ::tokuly::live::v1::Raid& a, const ::tokuly::live::v1::Raid& b);
inline bool operator!=(const ::tokuly::live::v1::Raid& a, const ::tokuly::live::v1::Raid& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RaidSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RaidSettings& out);
inline bool operator==(const ::tokuly::live::v1::RaidSettings& a, const ::tokuly::live::v1::RaidSettings& b);
inline bool operator!=(const ::tokuly::live::v1::RaidSettings& a, const ::tokuly::live::v1::RaidSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RaidStreamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RaidStreamRequest& out);
inline bool operator==(const ::tokuly::live::v1::RaidStreamRequest& a, const ::tokuly::live::v1::RaidStreamRequest& b);
inline bool operator!=(const ::tokuly::live::v1::RaidStreamRequest& a, const ::tokuly::live::v1::RaidStreamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RaidStreamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RaidStreamResponse& out);
inline bool operator==(const ::tokuly::live::v1::RaidStreamResponse& a, const ::tokuly::live::v1::RaidStreamResponse& b);
inline bool operator!=(const ::tokuly::live::v1::RaidStreamResponse& a, const ::tokuly::live::v1::RaidStreamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RealtimeStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RealtimeStats& out);
inline bool operator==(const ::tokuly::live::v1::RealtimeStats& a, const ::tokuly::live::v1::RealtimeStats& b);
inline bool operator!=(const ::tokuly::live::v1::RealtimeStats& a, const ::tokuly::live::v1::RealtimeStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RemoveModeratorRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RemoveModeratorRequest& out);
inline bool operator==(const ::tokuly::live::v1::RemoveModeratorRequest& a, const ::tokuly::live::v1::RemoveModeratorRequest& b);
inline bool operator!=(const ::tokuly::live::v1::RemoveModeratorRequest& a, const ::tokuly::live::v1::RemoveModeratorRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RemoveModeratorResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RemoveModeratorResponse& out);
inline bool operator==(const ::tokuly::live::v1::RemoveModeratorResponse& a, const ::tokuly::live::v1::RemoveModeratorResponse& b);
inline bool operator!=(const ::tokuly::live::v1::RemoveModeratorResponse& a, const ::tokuly::live::v1::RemoveModeratorResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ReportWatchingRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ReportWatchingRequest& out);
inline bool operator==(const ::tokuly::live::v1::ReportWatchingRequest& a, const ::tokuly::live::v1::ReportWatchingRequest& b);
inline bool operator!=(const ::tokuly::live::v1::ReportWatchingRequest& a, const ::tokuly::live::v1::ReportWatchingRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ReportWatchingResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ReportWatchingResponse& out);
inline bool operator==(const ::tokuly::live::v1::ReportWatchingResponse& a, const ::tokuly::live::v1::ReportWatchingResponse& b);
inline bool operator!=(const ::tokuly::live::v1::ReportWatchingResponse& a, const ::tokuly::live::v1::ReportWatchingResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RestrictChatUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RestrictChatUserRequest& out);
inline bool operator==(const ::tokuly::live::v1::RestrictChatUserRequest& a, const ::tokuly::live::v1::RestrictChatUserRequest& b);
inline bool operator!=(const ::tokuly::live::v1::RestrictChatUserRequest& a, const ::tokuly::live::v1::RestrictChatUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RestrictChatUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RestrictChatUserResponse& out);
inline bool operator==(const ::tokuly::live::v1::RestrictChatUserResponse& a, const ::tokuly::live::v1::RestrictChatUserResponse& b);
inline bool operator!=(const ::tokuly::live::v1::RestrictChatUserResponse& a, const ::tokuly::live::v1::RestrictChatUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RotateOverlayTokenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RotateOverlayTokenRequest& out);
inline bool operator==(const ::tokuly::live::v1::RotateOverlayTokenRequest& a, const ::tokuly::live::v1::RotateOverlayTokenRequest& b);
inline bool operator!=(const ::tokuly::live::v1::RotateOverlayTokenRequest& a, const ::tokuly::live::v1::RotateOverlayTokenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RotateOverlayTokenResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RotateOverlayTokenResponse& out);
inline bool operator==(const ::tokuly::live::v1::RotateOverlayTokenResponse& a, const ::tokuly::live::v1::RotateOverlayTokenResponse& b);
inline bool operator!=(const ::tokuly::live::v1::RotateOverlayTokenResponse& a, const ::tokuly::live::v1::RotateOverlayTokenResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RotateStreamKeyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RotateStreamKeyRequest& out);
inline bool operator==(const ::tokuly::live::v1::RotateStreamKeyRequest& a, const ::tokuly::live::v1::RotateStreamKeyRequest& b);
inline bool operator!=(const ::tokuly::live::v1::RotateStreamKeyRequest& a, const ::tokuly::live::v1::RotateStreamKeyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RotateStreamKeyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RotateStreamKeyResponse& out);
inline bool operator==(const ::tokuly::live::v1::RotateStreamKeyResponse& a, const ::tokuly::live::v1::RotateStreamKeyResponse& b);
inline bool operator!=(const ::tokuly::live::v1::RotateStreamKeyResponse& a, const ::tokuly::live::v1::RotateStreamKeyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendChatMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendChatMessageRequest& out);
inline bool operator==(const ::tokuly::live::v1::SendChatMessageRequest& a, const ::tokuly::live::v1::SendChatMessageRequest& b);
inline bool operator!=(const ::tokuly::live::v1::SendChatMessageRequest& a, const ::tokuly::live::v1::SendChatMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendChatMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendChatMessageResponse& out);
inline bool operator==(const ::tokuly::live::v1::SendChatMessageResponse& a, const ::tokuly::live::v1::SendChatMessageResponse& b);
inline bool operator!=(const ::tokuly::live::v1::SendChatMessageResponse& a, const ::tokuly::live::v1::SendChatMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendGiftRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendGiftRequest& out);
inline bool operator==(const ::tokuly::live::v1::SendGiftRequest& a, const ::tokuly::live::v1::SendGiftRequest& b);
inline bool operator!=(const ::tokuly::live::v1::SendGiftRequest& a, const ::tokuly::live::v1::SendGiftRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendGiftResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendGiftResponse& out);
inline bool operator==(const ::tokuly::live::v1::SendGiftResponse& a, const ::tokuly::live::v1::SendGiftResponse& b);
inline bool operator!=(const ::tokuly::live::v1::SendGiftResponse& a, const ::tokuly::live::v1::SendGiftResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendTestAlertRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendTestAlertRequest& out);
inline bool operator==(const ::tokuly::live::v1::SendTestAlertRequest& a, const ::tokuly::live::v1::SendTestAlertRequest& b);
inline bool operator!=(const ::tokuly::live::v1::SendTestAlertRequest& a, const ::tokuly::live::v1::SendTestAlertRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendTestAlertResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendTestAlertResponse& out);
inline bool operator==(const ::tokuly::live::v1::SendTestAlertResponse& a, const ::tokuly::live::v1::SendTestAlertResponse& b);
inline bool operator!=(const ::tokuly::live::v1::SendTestAlertResponse& a, const ::tokuly::live::v1::SendTestAlertResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetBannedWordsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetBannedWordsRequest& out);
inline bool operator==(const ::tokuly::live::v1::SetBannedWordsRequest& a, const ::tokuly::live::v1::SetBannedWordsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::SetBannedWordsRequest& a, const ::tokuly::live::v1::SetBannedWordsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetBannedWordsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetBannedWordsResponse& out);
inline bool operator==(const ::tokuly::live::v1::SetBannedWordsResponse& a, const ::tokuly::live::v1::SetBannedWordsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::SetBannedWordsResponse& a, const ::tokuly::live::v1::SetBannedWordsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetRaidSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetRaidSettingsRequest& out);
inline bool operator==(const ::tokuly::live::v1::SetRaidSettingsRequest& a, const ::tokuly::live::v1::SetRaidSettingsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::SetRaidSettingsRequest& a, const ::tokuly::live::v1::SetRaidSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetRaidSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetRaidSettingsResponse& out);
inline bool operator==(const ::tokuly::live::v1::SetRaidSettingsResponse& a, const ::tokuly::live::v1::SetRaidSettingsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::SetRaidSettingsResponse& a, const ::tokuly::live::v1::SetRaidSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetReminderRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetReminderRequest& out);
inline bool operator==(const ::tokuly::live::v1::SetReminderRequest& a, const ::tokuly::live::v1::SetReminderRequest& b);
inline bool operator!=(const ::tokuly::live::v1::SetReminderRequest& a, const ::tokuly::live::v1::SetReminderRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetReminderResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetReminderResponse& out);
inline bool operator==(const ::tokuly::live::v1::SetReminderResponse& a, const ::tokuly::live::v1::SetReminderResponse& b);
inline bool operator!=(const ::tokuly::live::v1::SetReminderResponse& a, const ::tokuly::live::v1::SetReminderResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StartStreamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StartStreamRequest& out);
inline bool operator==(const ::tokuly::live::v1::StartStreamRequest& a, const ::tokuly::live::v1::StartStreamRequest& b);
inline bool operator!=(const ::tokuly::live::v1::StartStreamRequest& a, const ::tokuly::live::v1::StartStreamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StartStreamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StartStreamResponse& out);
inline bool operator==(const ::tokuly::live::v1::StartStreamResponse& a, const ::tokuly::live::v1::StartStreamResponse& b);
inline bool operator!=(const ::tokuly::live::v1::StartStreamResponse& a, const ::tokuly::live::v1::StartStreamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Stream& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Stream& out);
inline bool operator==(const ::tokuly::live::v1::Stream& a, const ::tokuly::live::v1::Stream& b);
inline bool operator!=(const ::tokuly::live::v1::Stream& a, const ::tokuly::live::v1::Stream& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamAnalytics& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamAnalytics& out);
inline bool operator==(const ::tokuly::live::v1::StreamAnalytics& a, const ::tokuly::live::v1::StreamAnalytics& b);
inline bool operator!=(const ::tokuly::live::v1::StreamAnalytics& a, const ::tokuly::live::v1::StreamAnalytics& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamReport& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamReport& out);
inline bool operator==(const ::tokuly::live::v1::StreamReport& a, const ::tokuly::live::v1::StreamReport& b);
inline bool operator!=(const ::tokuly::live::v1::StreamReport& a, const ::tokuly::live::v1::StreamReport& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamStats& out);
inline bool operator==(const ::tokuly::live::v1::StreamStats& a, const ::tokuly::live::v1::StreamStats& b);
inline bool operator!=(const ::tokuly::live::v1::StreamStats& a, const ::tokuly::live::v1::StreamStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamStudioInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamStudioInfo& out);
inline bool operator==(const ::tokuly::live::v1::StreamStudioInfo& a, const ::tokuly::live::v1::StreamStudioInfo& b);
inline bool operator!=(const ::tokuly::live::v1::StreamStudioInfo& a, const ::tokuly::live::v1::StreamStudioInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamSummary& out);
inline bool operator==(const ::tokuly::live::v1::StreamSummary& a, const ::tokuly::live::v1::StreamSummary& b);
inline bool operator!=(const ::tokuly::live::v1::StreamSummary& a, const ::tokuly::live::v1::StreamSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamViewerState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamViewerState& out);
inline bool operator==(const ::tokuly::live::v1::StreamViewerState& a, const ::tokuly::live::v1::StreamViewerState& b);
inline bool operator!=(const ::tokuly::live::v1::StreamViewerState& a, const ::tokuly::live::v1::StreamViewerState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Supporter& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Supporter& out);
inline bool operator==(const ::tokuly::live::v1::Supporter& a, const ::tokuly::live::v1::Supporter& b);
inline bool operator!=(const ::tokuly::live::v1::Supporter& a, const ::tokuly::live::v1::Supporter& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::TagList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::TagList& out);
inline bool operator==(const ::tokuly::live::v1::TagList& a, const ::tokuly::live::v1::TagList& b);
inline bool operator!=(const ::tokuly::live::v1::TagList& a, const ::tokuly::live::v1::TagList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UnpinChatMessageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UnpinChatMessageRequest& out);
inline bool operator==(const ::tokuly::live::v1::UnpinChatMessageRequest& a, const ::tokuly::live::v1::UnpinChatMessageRequest& b);
inline bool operator!=(const ::tokuly::live::v1::UnpinChatMessageRequest& a, const ::tokuly::live::v1::UnpinChatMessageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UnpinChatMessageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UnpinChatMessageResponse& out);
inline bool operator==(const ::tokuly::live::v1::UnpinChatMessageResponse& a, const ::tokuly::live::v1::UnpinChatMessageResponse& b);
inline bool operator!=(const ::tokuly::live::v1::UnpinChatMessageResponse& a, const ::tokuly::live::v1::UnpinChatMessageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UnrestrictChatUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UnrestrictChatUserRequest& out);
inline bool operator==(const ::tokuly::live::v1::UnrestrictChatUserRequest& a, const ::tokuly::live::v1::UnrestrictChatUserRequest& b);
inline bool operator!=(const ::tokuly::live::v1::UnrestrictChatUserRequest& a, const ::tokuly::live::v1::UnrestrictChatUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UnrestrictChatUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UnrestrictChatUserResponse& out);
inline bool operator==(const ::tokuly::live::v1::UnrestrictChatUserResponse& a, const ::tokuly::live::v1::UnrestrictChatUserResponse& b);
inline bool operator!=(const ::tokuly::live::v1::UnrestrictChatUserResponse& a, const ::tokuly::live::v1::UnrestrictChatUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateChatSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateChatSettingsRequest& out);
inline bool operator==(const ::tokuly::live::v1::UpdateChatSettingsRequest& a, const ::tokuly::live::v1::UpdateChatSettingsRequest& b);
inline bool operator!=(const ::tokuly::live::v1::UpdateChatSettingsRequest& a, const ::tokuly::live::v1::UpdateChatSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateChatSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateChatSettingsResponse& out);
inline bool operator==(const ::tokuly::live::v1::UpdateChatSettingsResponse& a, const ::tokuly::live::v1::UpdateChatSettingsResponse& b);
inline bool operator!=(const ::tokuly::live::v1::UpdateChatSettingsResponse& a, const ::tokuly::live::v1::UpdateChatSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateClipRequest& out);
inline bool operator==(const ::tokuly::live::v1::UpdateClipRequest& a, const ::tokuly::live::v1::UpdateClipRequest& b);
inline bool operator!=(const ::tokuly::live::v1::UpdateClipRequest& a, const ::tokuly::live::v1::UpdateClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateClipResponse& out);
inline bool operator==(const ::tokuly::live::v1::UpdateClipResponse& a, const ::tokuly::live::v1::UpdateClipResponse& b);
inline bool operator!=(const ::tokuly::live::v1::UpdateClipResponse& a, const ::tokuly::live::v1::UpdateClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateOverlayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateOverlayRequest& out);
inline bool operator==(const ::tokuly::live::v1::UpdateOverlayRequest& a, const ::tokuly::live::v1::UpdateOverlayRequest& b);
inline bool operator!=(const ::tokuly::live::v1::UpdateOverlayRequest& a, const ::tokuly::live::v1::UpdateOverlayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateOverlayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateOverlayResponse& out);
inline bool operator==(const ::tokuly::live::v1::UpdateOverlayResponse& a, const ::tokuly::live::v1::UpdateOverlayResponse& b);
inline bool operator!=(const ::tokuly::live::v1::UpdateOverlayResponse& a, const ::tokuly::live::v1::UpdateOverlayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateStreamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateStreamRequest& out);
inline bool operator==(const ::tokuly::live::v1::UpdateStreamRequest& a, const ::tokuly::live::v1::UpdateStreamRequest& b);
inline bool operator!=(const ::tokuly::live::v1::UpdateStreamRequest& a, const ::tokuly::live::v1::UpdateStreamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateStreamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateStreamResponse& out);
inline bool operator==(const ::tokuly::live::v1::UpdateStreamResponse& a, const ::tokuly::live::v1::UpdateStreamResponse& b);
inline bool operator!=(const ::tokuly::live::v1::UpdateStreamResponse& a, const ::tokuly::live::v1::UpdateStreamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Viewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Viewer& out);
inline bool operator==(const ::tokuly::live::v1::Viewer& a, const ::tokuly::live::v1::Viewer& b);
inline bool operator!=(const ::tokuly::live::v1::Viewer& a, const ::tokuly::live::v1::Viewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ViewerSample& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ViewerSample& out);
inline bool operator==(const ::tokuly::live::v1::ViewerSample& a, const ::tokuly::live::v1::ViewerSample& b);
inline bool operator!=(const ::tokuly::live::v1::ViewerSample& a, const ::tokuly::live::v1::ViewerSample& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::VotePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::VotePollRequest& out);
inline bool operator==(const ::tokuly::live::v1::VotePollRequest& a, const ::tokuly::live::v1::VotePollRequest& b);
inline bool operator!=(const ::tokuly::live::v1::VotePollRequest& a, const ::tokuly::live::v1::VotePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::VotePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::VotePollResponse& out);
inline bool operator==(const ::tokuly::live::v1::VotePollResponse& a, const ::tokuly::live::v1::VotePollResponse& b);
inline bool operator!=(const ::tokuly::live::v1::VotePollResponse& a, const ::tokuly::live::v1::VotePollResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::AlertKind value) {
  switch (value) {
    case ::tokuly::live::v1::AlertKind::ALERT_KIND_UNSPECIFIED: return ::tokuly::Json("ALERT_KIND_UNSPECIFIED");
    case ::tokuly::live::v1::AlertKind::ALERT_KIND_GIFT: return ::tokuly::Json("ALERT_KIND_GIFT");
    case ::tokuly::live::v1::AlertKind::ALERT_KIND_SUBSCRIBER: return ::tokuly::Json("ALERT_KIND_SUBSCRIBER");
    case ::tokuly::live::v1::AlertKind::ALERT_KIND_RAID: return ::tokuly::Json("ALERT_KIND_RAID");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::AlertKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ALERT_KIND_UNSPECIFIED") { out = ::tokuly::live::v1::AlertKind::ALERT_KIND_UNSPECIFIED; return; }
    if (name == "ALERT_KIND_GIFT") { out = ::tokuly::live::v1::AlertKind::ALERT_KIND_GIFT; return; }
    if (name == "ALERT_KIND_SUBSCRIBER") { out = ::tokuly::live::v1::AlertKind::ALERT_KIND_SUBSCRIBER; return; }
    if (name == "ALERT_KIND_RAID") { out = ::tokuly::live::v1::AlertKind::ALERT_KIND_RAID; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::AlertKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ArchiveStatus value) {
  switch (value) {
    case ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_UNSPECIFIED: return ::tokuly::Json("ARCHIVE_STATUS_UNSPECIFIED");
    case ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_NONE: return ::tokuly::Json("ARCHIVE_STATUS_NONE");
    case ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_PENDING: return ::tokuly::Json("ARCHIVE_STATUS_PENDING");
    case ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_PROCESSING: return ::tokuly::Json("ARCHIVE_STATUS_PROCESSING");
    case ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_READY: return ::tokuly::Json("ARCHIVE_STATUS_READY");
    case ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_FAILED: return ::tokuly::Json("ARCHIVE_STATUS_FAILED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ArchiveStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ARCHIVE_STATUS_UNSPECIFIED") { out = ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_UNSPECIFIED; return; }
    if (name == "ARCHIVE_STATUS_NONE") { out = ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_NONE; return; }
    if (name == "ARCHIVE_STATUS_PENDING") { out = ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_PENDING; return; }
    if (name == "ARCHIVE_STATUS_PROCESSING") { out = ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_PROCESSING; return; }
    if (name == "ARCHIVE_STATUS_READY") { out = ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_READY; return; }
    if (name == "ARCHIVE_STATUS_FAILED") { out = ::tokuly::live::v1::ArchiveStatus::ARCHIVE_STATUS_FAILED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::ArchiveStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ChatAudience value) {
  switch (value) {
    case ::tokuly::live::v1::ChatAudience::CHAT_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("CHAT_AUDIENCE_UNSPECIFIED");
    case ::tokuly::live::v1::ChatAudience::CHAT_AUDIENCE_EVERYONE: return ::tokuly::Json("CHAT_AUDIENCE_EVERYONE");
    case ::tokuly::live::v1::ChatAudience::CHAT_AUDIENCE_MEMBERS: return ::tokuly::Json("CHAT_AUDIENCE_MEMBERS");
    case ::tokuly::live::v1::ChatAudience::CHAT_AUDIENCE_SUBSCRIBERS: return ::tokuly::Json("CHAT_AUDIENCE_SUBSCRIBERS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHAT_AUDIENCE_UNSPECIFIED") { out = ::tokuly::live::v1::ChatAudience::CHAT_AUDIENCE_UNSPECIFIED; return; }
    if (name == "CHAT_AUDIENCE_EVERYONE") { out = ::tokuly::live::v1::ChatAudience::CHAT_AUDIENCE_EVERYONE; return; }
    if (name == "CHAT_AUDIENCE_MEMBERS") { out = ::tokuly::live::v1::ChatAudience::CHAT_AUDIENCE_MEMBERS; return; }
    if (name == "CHAT_AUDIENCE_SUBSCRIBERS") { out = ::tokuly::live::v1::ChatAudience::CHAT_AUDIENCE_SUBSCRIBERS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::ChatAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ChatMessageKind value) {
  switch (value) {
    case ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_UNSPECIFIED: return ::tokuly::Json("CHAT_MESSAGE_KIND_UNSPECIFIED");
    case ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_TEXT: return ::tokuly::Json("CHAT_MESSAGE_KIND_TEXT");
    case ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_STAMP: return ::tokuly::Json("CHAT_MESSAGE_KIND_STAMP");
    case ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_GIFT: return ::tokuly::Json("CHAT_MESSAGE_KIND_GIFT");
    case ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_NOTICE: return ::tokuly::Json("CHAT_MESSAGE_KIND_NOTICE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatMessageKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHAT_MESSAGE_KIND_UNSPECIFIED") { out = ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_UNSPECIFIED; return; }
    if (name == "CHAT_MESSAGE_KIND_TEXT") { out = ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_TEXT; return; }
    if (name == "CHAT_MESSAGE_KIND_STAMP") { out = ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_STAMP; return; }
    if (name == "CHAT_MESSAGE_KIND_GIFT") { out = ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_GIFT; return; }
    if (name == "CHAT_MESSAGE_KIND_NOTICE") { out = ::tokuly::live::v1::ChatMessageKind::CHAT_MESSAGE_KIND_NOTICE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::ChatMessageKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ChatNoticeKind value) {
  switch (value) {
    case ::tokuly::live::v1::ChatNoticeKind::CHAT_NOTICE_KIND_UNSPECIFIED: return ::tokuly::Json("CHAT_NOTICE_KIND_UNSPECIFIED");
    case ::tokuly::live::v1::ChatNoticeKind::CHAT_NOTICE_KIND_RAID: return ::tokuly::Json("CHAT_NOTICE_KIND_RAID");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatNoticeKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHAT_NOTICE_KIND_UNSPECIFIED") { out = ::tokuly::live::v1::ChatNoticeKind::CHAT_NOTICE_KIND_UNSPECIFIED; return; }
    if (name == "CHAT_NOTICE_KIND_RAID") { out = ::tokuly::live::v1::ChatNoticeKind::CHAT_NOTICE_KIND_RAID; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::ChatNoticeKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ChatRole value) {
  switch (value) {
    case ::tokuly::live::v1::ChatRole::CHAT_ROLE_UNSPECIFIED: return ::tokuly::Json("CHAT_ROLE_UNSPECIFIED");
    case ::tokuly::live::v1::ChatRole::CHAT_ROLE_VIEWER: return ::tokuly::Json("CHAT_ROLE_VIEWER");
    case ::tokuly::live::v1::ChatRole::CHAT_ROLE_SUBSCRIBER: return ::tokuly::Json("CHAT_ROLE_SUBSCRIBER");
    case ::tokuly::live::v1::ChatRole::CHAT_ROLE_MODERATOR: return ::tokuly::Json("CHAT_ROLE_MODERATOR");
    case ::tokuly::live::v1::ChatRole::CHAT_ROLE_OWNER: return ::tokuly::Json("CHAT_ROLE_OWNER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatRole& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHAT_ROLE_UNSPECIFIED") { out = ::tokuly::live::v1::ChatRole::CHAT_ROLE_UNSPECIFIED; return; }
    if (name == "CHAT_ROLE_VIEWER") { out = ::tokuly::live::v1::ChatRole::CHAT_ROLE_VIEWER; return; }
    if (name == "CHAT_ROLE_SUBSCRIBER") { out = ::tokuly::live::v1::ChatRole::CHAT_ROLE_SUBSCRIBER; return; }
    if (name == "CHAT_ROLE_MODERATOR") { out = ::tokuly::live::v1::ChatRole::CHAT_ROLE_MODERATOR; return; }
    if (name == "CHAT_ROLE_OWNER") { out = ::tokuly::live::v1::ChatRole::CHAT_ROLE_OWNER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::ChatRole>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::ClipStatus value) {
  switch (value) {
    case ::tokuly::live::v1::ClipStatus::CLIP_STATUS_UNSPECIFIED: return ::tokuly::Json("CLIP_STATUS_UNSPECIFIED");
    case ::tokuly::live::v1::ClipStatus::CLIP_STATUS_PROCESSING: return ::tokuly::Json("CLIP_STATUS_PROCESSING");
    case ::tokuly::live::v1::ClipStatus::CLIP_STATUS_READY: return ::tokuly::Json("CLIP_STATUS_READY");
    case ::tokuly::live::v1::ClipStatus::CLIP_STATUS_FAILED: return ::tokuly::Json("CLIP_STATUS_FAILED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ClipStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CLIP_STATUS_UNSPECIFIED") { out = ::tokuly::live::v1::ClipStatus::CLIP_STATUS_UNSPECIFIED; return; }
    if (name == "CLIP_STATUS_PROCESSING") { out = ::tokuly::live::v1::ClipStatus::CLIP_STATUS_PROCESSING; return; }
    if (name == "CLIP_STATUS_READY") { out = ::tokuly::live::v1::ClipStatus::CLIP_STATUS_READY; return; }
    if (name == "CLIP_STATUS_FAILED") { out = ::tokuly::live::v1::ClipStatus::CLIP_STATUS_FAILED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::ClipStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::EndReason value) {
  switch (value) {
    case ::tokuly::live::v1::EndReason::END_REASON_UNSPECIFIED: return ::tokuly::Json("END_REASON_UNSPECIFIED");
    case ::tokuly::live::v1::EndReason::END_REASON_STREAMER: return ::tokuly::Json("END_REASON_STREAMER");
    case ::tokuly::live::v1::EndReason::END_REASON_ENCODER_GONE: return ::tokuly::Json("END_REASON_ENCODER_GONE");
    case ::tokuly::live::v1::EndReason::END_REASON_TOO_LONG: return ::tokuly::Json("END_REASON_TOO_LONG");
    case ::tokuly::live::v1::EndReason::END_REASON_RAID: return ::tokuly::Json("END_REASON_RAID");
    case ::tokuly::live::v1::EndReason::END_REASON_REMOVED: return ::tokuly::Json("END_REASON_REMOVED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "END_REASON_UNSPECIFIED") { out = ::tokuly::live::v1::EndReason::END_REASON_UNSPECIFIED; return; }
    if (name == "END_REASON_STREAMER") { out = ::tokuly::live::v1::EndReason::END_REASON_STREAMER; return; }
    if (name == "END_REASON_ENCODER_GONE") { out = ::tokuly::live::v1::EndReason::END_REASON_ENCODER_GONE; return; }
    if (name == "END_REASON_TOO_LONG") { out = ::tokuly::live::v1::EndReason::END_REASON_TOO_LONG; return; }
    if (name == "END_REASON_RAID") { out = ::tokuly::live::v1::EndReason::END_REASON_RAID; return; }
    if (name == "END_REASON_REMOVED") { out = ::tokuly::live::v1::EndReason::END_REASON_REMOVED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::EndReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::GoalKind value) {
  switch (value) {
    case ::tokuly::live::v1::GoalKind::GOAL_KIND_UNSPECIFIED: return ::tokuly::Json("GOAL_KIND_UNSPECIFIED");
    case ::tokuly::live::v1::GoalKind::GOAL_KIND_COINS: return ::tokuly::Json("GOAL_KIND_COINS");
    case ::tokuly::live::v1::GoalKind::GOAL_KIND_SUBSCRIBERS: return ::tokuly::Json("GOAL_KIND_SUBSCRIBERS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GoalKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "GOAL_KIND_UNSPECIFIED") { out = ::tokuly::live::v1::GoalKind::GOAL_KIND_UNSPECIFIED; return; }
    if (name == "GOAL_KIND_COINS") { out = ::tokuly::live::v1::GoalKind::GOAL_KIND_COINS; return; }
    if (name == "GOAL_KIND_SUBSCRIBERS") { out = ::tokuly::live::v1::GoalKind::GOAL_KIND_SUBSCRIBERS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::GoalKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::LinkPolicy value) {
  switch (value) {
    case ::tokuly::live::v1::LinkPolicy::LINK_POLICY_UNSPECIFIED: return ::tokuly::Json("LINK_POLICY_UNSPECIFIED");
    case ::tokuly::live::v1::LinkPolicy::LINK_POLICY_ALLOW: return ::tokuly::Json("LINK_POLICY_ALLOW");
    case ::tokuly::live::v1::LinkPolicy::LINK_POLICY_BLOCK: return ::tokuly::Json("LINK_POLICY_BLOCK");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::LinkPolicy& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "LINK_POLICY_UNSPECIFIED") { out = ::tokuly::live::v1::LinkPolicy::LINK_POLICY_UNSPECIFIED; return; }
    if (name == "LINK_POLICY_ALLOW") { out = ::tokuly::live::v1::LinkPolicy::LINK_POLICY_ALLOW; return; }
    if (name == "LINK_POLICY_BLOCK") { out = ::tokuly::live::v1::LinkPolicy::LINK_POLICY_BLOCK; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::LinkPolicy>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::OverlayKind value) {
  switch (value) {
    case ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_UNSPECIFIED: return ::tokuly::Json("OVERLAY_KIND_UNSPECIFIED");
    case ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_CHAT_BOX: return ::tokuly::Json("OVERLAY_KIND_CHAT_BOX");
    case ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_ALERT_BOX: return ::tokuly::Json("OVERLAY_KIND_ALERT_BOX");
    case ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_GOAL: return ::tokuly::Json("OVERLAY_KIND_GOAL");
    case ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_POLL: return ::tokuly::Json("OVERLAY_KIND_POLL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::OverlayKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "OVERLAY_KIND_UNSPECIFIED") { out = ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_UNSPECIFIED; return; }
    if (name == "OVERLAY_KIND_CHAT_BOX") { out = ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_CHAT_BOX; return; }
    if (name == "OVERLAY_KIND_ALERT_BOX") { out = ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_ALERT_BOX; return; }
    if (name == "OVERLAY_KIND_GOAL") { out = ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_GOAL; return; }
    if (name == "OVERLAY_KIND_POLL") { out = ::tokuly::live::v1::OverlayKind::OVERLAY_KIND_POLL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::OverlayKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::RaidPolicy value) {
  switch (value) {
    case ::tokuly::live::v1::RaidPolicy::RAID_POLICY_UNSPECIFIED: return ::tokuly::Json("RAID_POLICY_UNSPECIFIED");
    case ::tokuly::live::v1::RaidPolicy::RAID_POLICY_EVERYONE: return ::tokuly::Json("RAID_POLICY_EVERYONE");
    case ::tokuly::live::v1::RaidPolicy::RAID_POLICY_FRIENDS: return ::tokuly::Json("RAID_POLICY_FRIENDS");
    case ::tokuly::live::v1::RaidPolicy::RAID_POLICY_NOBODY: return ::tokuly::Json("RAID_POLICY_NOBODY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RaidPolicy& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RAID_POLICY_UNSPECIFIED") { out = ::tokuly::live::v1::RaidPolicy::RAID_POLICY_UNSPECIFIED; return; }
    if (name == "RAID_POLICY_EVERYONE") { out = ::tokuly::live::v1::RaidPolicy::RAID_POLICY_EVERYONE; return; }
    if (name == "RAID_POLICY_FRIENDS") { out = ::tokuly::live::v1::RaidPolicy::RAID_POLICY_FRIENDS; return; }
    if (name == "RAID_POLICY_NOBODY") { out = ::tokuly::live::v1::RaidPolicy::RAID_POLICY_NOBODY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::RaidPolicy>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::live::v1::StreamStatus value) {
  switch (value) {
    case ::tokuly::live::v1::StreamStatus::STREAM_STATUS_UNSPECIFIED: return ::tokuly::Json("STREAM_STATUS_UNSPECIFIED");
    case ::tokuly::live::v1::StreamStatus::STREAM_STATUS_UPCOMING: return ::tokuly::Json("STREAM_STATUS_UPCOMING");
    case ::tokuly::live::v1::StreamStatus::STREAM_STATUS_LIVE: return ::tokuly::Json("STREAM_STATUS_LIVE");
    case ::tokuly::live::v1::StreamStatus::STREAM_STATUS_ENDED: return ::tokuly::Json("STREAM_STATUS_ENDED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STREAM_STATUS_UNSPECIFIED") { out = ::tokuly::live::v1::StreamStatus::STREAM_STATUS_UNSPECIFIED; return; }
    if (name == "STREAM_STATUS_UPCOMING") { out = ::tokuly::live::v1::StreamStatus::STREAM_STATUS_UPCOMING; return; }
    if (name == "STREAM_STATUS_LIVE") { out = ::tokuly::live::v1::StreamStatus::STREAM_STATUS_LIVE; return; }
    if (name == "STREAM_STATUS_ENDED") { out = ::tokuly::live::v1::StreamStatus::STREAM_STATUS_ENDED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::live::v1::StreamStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::AddModeratorRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::AddModeratorRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::live::v1::AddModeratorRequest& a, const ::tokuly::live::v1::AddModeratorRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::AddModeratorRequest& a, const ::tokuly::live::v1::AddModeratorRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::AddModeratorResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.moderator) obj["moderator"] = toJsonValue(*value.moderator);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::AddModeratorResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moderator")) fromJsonValue(json["moderator"], out.moderator);
}
inline bool operator==(const ::tokuly::live::v1::AddModeratorResponse& a, const ::tokuly::live::v1::AddModeratorResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::AddModeratorResponse& a, const ::tokuly::live::v1::AddModeratorResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Alert& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.avatar) obj["avatar"] = toJsonValue(*value.avatar);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.tier != 0) obj["tier"] = toJsonValue(value.tier);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  if (value.test != 0) obj["test"] = toJsonValue(value.test);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Alert& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("avatar")) fromJsonValue(json["avatar"], out.avatar);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("tier")) fromJsonValue(json["tier"], out.tier);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
  if (json.contains("test")) fromJsonValue(json["test"], out.test);
}
inline bool operator==(const ::tokuly::live::v1::Alert& a, const ::tokuly::live::v1::Alert& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Alert& a, const ::tokuly::live::v1::Alert& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::AlertBoxSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hide_gifts != 0) obj["hideGifts"] = toJsonValue(value.hide_gifts);
  if (value.min_gift_coins != 0) obj["minGiftCoins"] = toJsonValue(value.min_gift_coins);
  if (value.hide_subscribers != 0) obj["hideSubscribers"] = toJsonValue(value.hide_subscribers);
  if (value.hide_raids != 0) obj["hideRaids"] = toJsonValue(value.hide_raids);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (!value.gift_template.empty()) obj["giftTemplate"] = toJsonValue(value.gift_template);
  if (!value.subscriber_template.empty()) obj["subscriberTemplate"] = toJsonValue(value.subscriber_template);
  if (!value.raid_template.empty()) obj["raidTemplate"] = toJsonValue(value.raid_template);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::AlertBoxSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hideGifts")) fromJsonValue(json["hideGifts"], out.hide_gifts);
  if (json.contains("minGiftCoins")) fromJsonValue(json["minGiftCoins"], out.min_gift_coins);
  if (json.contains("hideSubscribers")) fromJsonValue(json["hideSubscribers"], out.hide_subscribers);
  if (json.contains("hideRaids")) fromJsonValue(json["hideRaids"], out.hide_raids);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("giftTemplate")) fromJsonValue(json["giftTemplate"], out.gift_template);
  if (json.contains("subscriberTemplate")) fromJsonValue(json["subscriberTemplate"], out.subscriber_template);
  if (json.contains("raidTemplate")) fromJsonValue(json["raidTemplate"], out.raid_template);
}
inline bool operator==(const ::tokuly::live::v1::AlertBoxSettings& a, const ::tokuly::live::v1::AlertBoxSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::AlertBoxSettings& a, const ::tokuly::live::v1::AlertBoxSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatBoxSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.max_messages != 0) obj["maxMessages"] = toJsonValue(value.max_messages);
  if (value.fade_seconds != 0) obj["fadeSeconds"] = toJsonValue(value.fade_seconds);
  if (value.hide_avatars != 0) obj["hideAvatars"] = toJsonValue(value.hide_avatars);
  if (value.hide_badges != 0) obj["hideBadges"] = toJsonValue(value.hide_badges);
  if (value.hide_stamps != 0) obj["hideStamps"] = toJsonValue(value.hide_stamps);
  if (value.hide_gifts != 0) obj["hideGifts"] = toJsonValue(value.hide_gifts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatBoxSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("maxMessages")) fromJsonValue(json["maxMessages"], out.max_messages);
  if (json.contains("fadeSeconds")) fromJsonValue(json["fadeSeconds"], out.fade_seconds);
  if (json.contains("hideAvatars")) fromJsonValue(json["hideAvatars"], out.hide_avatars);
  if (json.contains("hideBadges")) fromJsonValue(json["hideBadges"], out.hide_badges);
  if (json.contains("hideStamps")) fromJsonValue(json["hideStamps"], out.hide_stamps);
  if (json.contains("hideGifts")) fromJsonValue(json["hideGifts"], out.hide_gifts);
}
inline bool operator==(const ::tokuly::live::v1::ChatBoxSettings& a, const ::tokuly::live::v1::ChatBoxSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatBoxSettings& a, const ::tokuly::live::v1::ChatBoxSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatGift& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.gift_id.empty()) obj["giftId"] = toJsonValue(value.gift_id);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.tier != 0) obj["tier"] = toJsonValue(value.tier);
  if (value.highlighted_until.seconds != 0 || value.highlighted_until.nanos != 0) obj["highlightedUntil"] = toJsonValue(value.highlighted_until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatGift& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("giftId")) fromJsonValue(json["giftId"], out.gift_id);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("tier")) fromJsonValue(json["tier"], out.tier);
  if (json.contains("highlightedUntil")) fromJsonValue(json["highlightedUntil"], out.highlighted_until);
}
inline bool operator==(const ::tokuly::live::v1::ChatGift& a, const ::tokuly::live::v1::ChatGift& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatGift& a, const ::tokuly::live::v1::ChatGift& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatMessage& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.gift) obj["gift"] = toJsonValue(*value.gift);
  if (value.notice) obj["notice"] = toJsonValue(*value.notice);
  if (value.offset_ms != 0) obj["offsetMs"] = toJsonValue(value.offset_ms);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatMessage& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("gift")) fromJsonValue(json["gift"], out.gift);
  if (json.contains("notice")) fromJsonValue(json["notice"], out.notice);
  if (json.contains("offsetMs")) fromJsonValue(json["offsetMs"], out.offset_ms);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::live::v1::ChatMessage& a, const ::tokuly::live::v1::ChatMessage& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatMessage& a, const ::tokuly::live::v1::ChatMessage& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatMessageDeleted& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatMessageDeleted& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::live::v1::ChatMessageDeleted& a, const ::tokuly::live::v1::ChatMessageDeleted& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatMessageDeleted& a, const ::tokuly::live::v1::ChatMessageDeleted& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatNotice& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatNotice& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
}
inline bool operator==(const ::tokuly::live::v1::ChatNotice& a, const ::tokuly::live::v1::ChatNotice& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatNotice& a, const ::tokuly::live::v1::ChatNotice& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatPinChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatPinChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::live::v1::ChatPinChanged& a, const ::tokuly::live::v1::ChatPinChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatPinChanged& a, const ::tokuly::live::v1::ChatPinChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatRestriction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.moderator) obj["moderator"] = toJsonValue(*value.moderator);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatRestriction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("moderator")) fromJsonValue(json["moderator"], out.moderator);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::live::v1::ChatRestriction& a, const ::tokuly::live::v1::ChatRestriction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatRestriction& a, const ::tokuly::live::v1::ChatRestriction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatRestrictionChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.restricted != 0) obj["restricted"] = toJsonValue(value.restricted);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatRestrictionChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("restricted")) fromJsonValue(json["restricted"], out.restricted);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::live::v1::ChatRestrictionChanged& a, const ::tokuly::live::v1::ChatRestrictionChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatRestrictionChanged& a, const ::tokuly::live::v1::ChatRestrictionChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (value.slow_mode_seconds != 0) obj["slowModeSeconds"] = toJsonValue(value.slow_mode_seconds);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.min_account_age_minutes != 0) obj["minAccountAgeMinutes"] = toJsonValue(value.min_account_age_minutes);
  if (static_cast<int32_t>(value.link_policy) != 0) obj["linkPolicy"] = toJsonValue(value.link_policy);
  if (value.stamps_enabled != 0) obj["stampsEnabled"] = toJsonValue(value.stamps_enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("slowModeSeconds")) fromJsonValue(json["slowModeSeconds"], out.slow_mode_seconds);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("minAccountAgeMinutes")) fromJsonValue(json["minAccountAgeMinutes"], out.min_account_age_minutes);
  if (json.contains("linkPolicy")) fromJsonValue(json["linkPolicy"], out.link_policy);
  if (json.contains("stampsEnabled")) fromJsonValue(json["stampsEnabled"], out.stamps_enabled);
}
inline bool operator==(const ::tokuly::live::v1::ChatSettings& a, const ::tokuly::live::v1::ChatSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatSettings& a, const ::tokuly::live::v1::ChatSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatSettingsChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.chat) obj["chat"] = toJsonValue(*value.chat);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatSettingsChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("chat")) fromJsonValue(json["chat"], out.chat);
}
inline bool operator==(const ::tokuly::live::v1::ChatSettingsChanged& a, const ::tokuly::live::v1::ChatSettingsChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatSettingsChanged& a, const ::tokuly::live::v1::ChatSettingsChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ChatUserCleared& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ChatUserCleared& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::live::v1::ChatUserCleared& a, const ::tokuly::live::v1::ChatUserCleared& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ChatUserCleared& a, const ::tokuly::live::v1::ChatUserCleared& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Clip& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.creator) obj["creator"] = toJsonValue(*value.creator);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (!value.source_title.empty()) obj["sourceTitle"] = toJsonValue(value.source_title);
  if (value.start_seconds != 0) obj["startSeconds"] = toJsonValue(value.start_seconds);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.playback) obj["playback"] = toJsonValue(*value.playback);
  if (value.thumbnail) obj["thumbnail"] = toJsonValue(*value.thumbnail);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.can_delete != 0) obj["canDelete"] = toJsonValue(value.can_delete);
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Clip& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("creator")) fromJsonValue(json["creator"], out.creator);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("sourceTitle")) fromJsonValue(json["sourceTitle"], out.source_title);
  if (json.contains("startSeconds")) fromJsonValue(json["startSeconds"], out.start_seconds);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("playback")) fromJsonValue(json["playback"], out.playback);
  if (json.contains("thumbnail")) fromJsonValue(json["thumbnail"], out.thumbnail);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("canDelete")) fromJsonValue(json["canDelete"], out.can_delete);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
}
inline bool operator==(const ::tokuly::live::v1::Clip& a, const ::tokuly::live::v1::Clip& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Clip& a, const ::tokuly::live::v1::Clip& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.start_seconds != 0) obj["startSeconds"] = toJsonValue(value.start_seconds);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("startSeconds")) fromJsonValue(json["startSeconds"], out.start_seconds);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
}
inline bool operator==(const ::tokuly::live::v1::CreateClipRequest& a, const ::tokuly::live::v1::CreateClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::CreateClipRequest& a, const ::tokuly::live::v1::CreateClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateClipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clip) obj["clip"] = toJsonValue(*value.clip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clip")) fromJsonValue(json["clip"], out.clip);
}
inline bool operator==(const ::tokuly::live::v1::CreateClipResponse& a, const ::tokuly::live::v1::CreateClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::CreateClipResponse& a, const ::tokuly::live::v1::CreateClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateOverlayRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.preset.empty()) obj["preset"] = toJsonValue(value.preset);
  if (!value.custom_css.empty()) obj["customCss"] = toJsonValue(value.custom_css);
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateOverlayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("preset")) fromJsonValue(json["preset"], out.preset);
  if (json.contains("customCss")) fromJsonValue(json["customCss"], out.custom_css);
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::live::v1::CreateOverlayRequest& a, const ::tokuly::live::v1::CreateOverlayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::CreateOverlayRequest& a, const ::tokuly::live::v1::CreateOverlayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateOverlayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.overlay) obj["overlay"] = toJsonValue(*value.overlay);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateOverlayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlay")) fromJsonValue(json["overlay"], out.overlay);
}
inline bool operator==(const ::tokuly::live::v1::CreateOverlayResponse& a, const ::tokuly::live::v1::CreateOverlayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::CreateOverlayResponse& a, const ::tokuly::live::v1::CreateOverlayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreatePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.question.empty()) obj["question"] = toJsonValue(value.question);
  if (!value.options.empty()) obj["options"] = toJsonValue(value.options);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreatePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("options")) fromJsonValue(json["options"], out.options);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
}
inline bool operator==(const ::tokuly::live::v1::CreatePollRequest& a, const ::tokuly::live::v1::CreatePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::CreatePollRequest& a, const ::tokuly::live::v1::CreatePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreatePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreatePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::live::v1::CreatePollResponse& a, const ::tokuly::live::v1::CreatePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::CreatePollResponse& a, const ::tokuly::live::v1::CreatePollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateStreamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.game.empty()) obj["game"] = toJsonValue(value.game);
  if (!value.thumbnail_asset_id.empty()) obj["thumbnailAssetId"] = toJsonValue(value.thumbnail_asset_id);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  if (value.low_latency) obj["lowLatency"] = toJsonValue(*value.low_latency);
  if (value.dvr_enabled) obj["dvrEnabled"] = toJsonValue(*value.dvr_enabled);
  if (value.auto_archive) obj["autoArchive"] = toJsonValue(*value.auto_archive);
  if (value.auto_start) obj["autoStart"] = toJsonValue(*value.auto_start);
  if (value.gifts_enabled) obj["giftsEnabled"] = toJsonValue(*value.gifts_enabled);
  if (value.chat) obj["chat"] = toJsonValue(*value.chat);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateStreamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("game")) fromJsonValue(json["game"], out.game);
  if (json.contains("thumbnailAssetId")) fromJsonValue(json["thumbnailAssetId"], out.thumbnail_asset_id);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
  if (json.contains("lowLatency")) fromJsonValue(json["lowLatency"], out.low_latency);
  if (json.contains("dvrEnabled")) fromJsonValue(json["dvrEnabled"], out.dvr_enabled);
  if (json.contains("autoArchive")) fromJsonValue(json["autoArchive"], out.auto_archive);
  if (json.contains("autoStart")) fromJsonValue(json["autoStart"], out.auto_start);
  if (json.contains("giftsEnabled")) fromJsonValue(json["giftsEnabled"], out.gifts_enabled);
  if (json.contains("chat")) fromJsonValue(json["chat"], out.chat);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::live::v1::CreateStreamRequest& a, const ::tokuly::live::v1::CreateStreamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::CreateStreamRequest& a, const ::tokuly::live::v1::CreateStreamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::CreateStreamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stream) obj["stream"] = toJsonValue(*value.stream);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::CreateStreamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stream")) fromJsonValue(json["stream"], out.stream);
}
inline bool operator==(const ::tokuly::live::v1::CreateStreamResponse& a, const ::tokuly::live::v1::CreateStreamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::CreateStreamResponse& a, const ::tokuly::live::v1::CreateStreamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteChatMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteChatMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::live::v1::DeleteChatMessageRequest& a, const ::tokuly::live::v1::DeleteChatMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::DeleteChatMessageRequest& a, const ::tokuly::live::v1::DeleteChatMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteChatMessageResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteChatMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::DeleteChatMessageResponse& a, const ::tokuly::live::v1::DeleteChatMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::DeleteChatMessageResponse& a, const ::tokuly::live::v1::DeleteChatMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
}
inline bool operator==(const ::tokuly::live::v1::DeleteClipRequest& a, const ::tokuly::live::v1::DeleteClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::DeleteClipRequest& a, const ::tokuly::live::v1::DeleteClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteClipResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::DeleteClipResponse& a, const ::tokuly::live::v1::DeleteClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::DeleteClipResponse& a, const ::tokuly::live::v1::DeleteClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteOverlayRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.overlay_id.empty()) obj["overlayId"] = toJsonValue(value.overlay_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteOverlayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlayId")) fromJsonValue(json["overlayId"], out.overlay_id);
}
inline bool operator==(const ::tokuly::live::v1::DeleteOverlayRequest& a, const ::tokuly::live::v1::DeleteOverlayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::DeleteOverlayRequest& a, const ::tokuly::live::v1::DeleteOverlayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteOverlayResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteOverlayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::DeleteOverlayResponse& a, const ::tokuly::live::v1::DeleteOverlayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::DeleteOverlayResponse& a, const ::tokuly::live::v1::DeleteOverlayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteStreamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteStreamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::DeleteStreamRequest& a, const ::tokuly::live::v1::DeleteStreamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::DeleteStreamRequest& a, const ::tokuly::live::v1::DeleteStreamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::DeleteStreamResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::DeleteStreamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::DeleteStreamResponse& a, const ::tokuly::live::v1::DeleteStreamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::DeleteStreamResponse& a, const ::tokuly::live::v1::DeleteStreamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EncoderState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.connected != 0) obj["connected"] = toJsonValue(value.connected);
  if (!value.protocol.empty()) obj["protocol"] = toJsonValue(value.protocol);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EncoderState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("connected")) fromJsonValue(json["connected"], out.connected);
  if (json.contains("protocol")) fromJsonValue(json["protocol"], out.protocol);
}
inline bool operator==(const ::tokuly::live::v1::EncoderState& a, const ::tokuly::live::v1::EncoderState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::EncoderState& a, const ::tokuly::live::v1::EncoderState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EndPollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndPollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::live::v1::EndPollRequest& a, const ::tokuly::live::v1::EndPollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::EndPollRequest& a, const ::tokuly::live::v1::EndPollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EndPollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndPollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::live::v1::EndPollResponse& a, const ::tokuly::live::v1::EndPollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::EndPollResponse& a, const ::tokuly::live::v1::EndPollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EndStreamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndStreamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::EndStreamRequest& a, const ::tokuly::live::v1::EndStreamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::EndStreamRequest& a, const ::tokuly::live::v1::EndStreamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::EndStreamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stream) obj["stream"] = toJsonValue(*value.stream);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::EndStreamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stream")) fromJsonValue(json["stream"], out.stream);
}
inline bool operator==(const ::tokuly::live::v1::EndStreamResponse& a, const ::tokuly::live::v1::EndStreamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::EndStreamResponse& a, const ::tokuly::live::v1::EndStreamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetBannedWordsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetBannedWordsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::live::v1::GetBannedWordsRequest& a, const ::tokuly::live::v1::GetBannedWordsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetBannedWordsRequest& a, const ::tokuly::live::v1::GetBannedWordsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetBannedWordsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetBannedWordsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
}
inline bool operator==(const ::tokuly::live::v1::GetBannedWordsResponse& a, const ::tokuly::live::v1::GetBannedWordsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetBannedWordsResponse& a, const ::tokuly::live::v1::GetBannedWordsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
}
inline bool operator==(const ::tokuly::live::v1::GetClipRequest& a, const ::tokuly::live::v1::GetClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetClipRequest& a, const ::tokuly::live::v1::GetClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetClipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clip) obj["clip"] = toJsonValue(*value.clip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clip")) fromJsonValue(json["clip"], out.clip);
}
inline bool operator==(const ::tokuly::live::v1::GetClipResponse& a, const ::tokuly::live::v1::GetClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetClipResponse& a, const ::tokuly::live::v1::GetClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetGiftTiersRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetGiftTiersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::GetGiftTiersRequest& a, const ::tokuly::live::v1::GetGiftTiersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetGiftTiersRequest& a, const ::tokuly::live::v1::GetGiftTiersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetGiftTiersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tiers.empty()) obj["tiers"] = toJsonValue(value.tiers);
  if (value.min_coins != 0) obj["minCoins"] = toJsonValue(value.min_coins);
  if (value.max_coins != 0) obj["maxCoins"] = toJsonValue(value.max_coins);
  if (value.platform_fee_percent != 0) obj["platformFeePercent"] = toJsonValue(value.platform_fee_percent);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetGiftTiersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tiers")) fromJsonValue(json["tiers"], out.tiers);
  if (json.contains("minCoins")) fromJsonValue(json["minCoins"], out.min_coins);
  if (json.contains("maxCoins")) fromJsonValue(json["maxCoins"], out.max_coins);
  if (json.contains("platformFeePercent")) fromJsonValue(json["platformFeePercent"], out.platform_fee_percent);
}
inline bool operator==(const ::tokuly::live::v1::GetGiftTiersResponse& a, const ::tokuly::live::v1::GetGiftTiersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetGiftTiersResponse& a, const ::tokuly::live::v1::GetGiftTiersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetIngestInfoRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetIngestInfoRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::GetIngestInfoRequest& a, const ::tokuly::live::v1::GetIngestInfoRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetIngestInfoRequest& a, const ::tokuly::live::v1::GetIngestInfoRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetIngestInfoResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.ingest) obj["ingest"] = toJsonValue(*value.ingest);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetIngestInfoResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("ingest")) fromJsonValue(json["ingest"], out.ingest);
}
inline bool operator==(const ::tokuly::live::v1::GetIngestInfoResponse& a, const ::tokuly::live::v1::GetIngestInfoResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetIngestInfoResponse& a, const ::tokuly::live::v1::GetIngestInfoResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetOverlayRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetOverlayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
}
inline bool operator==(const ::tokuly::live::v1::GetOverlayRequest& a, const ::tokuly::live::v1::GetOverlayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetOverlayRequest& a, const ::tokuly::live::v1::GetOverlayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetOverlayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.overlay) obj["overlay"] = toJsonValue(*value.overlay);
  if (!value.css.empty()) obj["css"] = toJsonValue(value.css);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (value.stream) obj["stream"] = toJsonValue(*value.stream);
  if (!value.realtime_topic.empty()) obj["realtimeTopic"] = toJsonValue(value.realtime_topic);
  if (!value.recent_messages.empty()) obj["recentMessages"] = toJsonValue(value.recent_messages);
  if (value.goal) obj["goal"] = toJsonValue(*value.goal);
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetOverlayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlay")) fromJsonValue(json["overlay"], out.overlay);
  if (json.contains("css")) fromJsonValue(json["css"], out.css);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("stream")) fromJsonValue(json["stream"], out.stream);
  if (json.contains("realtimeTopic")) fromJsonValue(json["realtimeTopic"], out.realtime_topic);
  if (json.contains("recentMessages")) fromJsonValue(json["recentMessages"], out.recent_messages);
  if (json.contains("goal")) fromJsonValue(json["goal"], out.goal);
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::live::v1::GetOverlayResponse& a, const ::tokuly::live::v1::GetOverlayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetOverlayResponse& a, const ::tokuly::live::v1::GetOverlayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetRaidSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetRaidSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::live::v1::GetRaidSettingsRequest& a, const ::tokuly::live::v1::GetRaidSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetRaidSettingsRequest& a, const ::tokuly::live::v1::GetRaidSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetRaidSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetRaidSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::live::v1::GetRaidSettingsResponse& a, const ::tokuly::live::v1::GetRaidSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetRaidSettingsResponse& a, const ::tokuly::live::v1::GetRaidSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetRealtimeStatsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetRealtimeStatsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::GetRealtimeStatsRequest& a, const ::tokuly::live::v1::GetRealtimeStatsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetRealtimeStatsRequest& a, const ::tokuly::live::v1::GetRealtimeStatsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetRealtimeStatsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stats) obj["stats"] = toJsonValue(*value.stats);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetRealtimeStatsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stats")) fromJsonValue(json["stats"], out.stats);
}
inline bool operator==(const ::tokuly::live::v1::GetRealtimeStatsResponse& a, const ::tokuly::live::v1::GetRealtimeStatsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetRealtimeStatsResponse& a, const ::tokuly::live::v1::GetRealtimeStatsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetStreamAnalyticsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetStreamAnalyticsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::GetStreamAnalyticsRequest& a, const ::tokuly::live::v1::GetStreamAnalyticsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetStreamAnalyticsRequest& a, const ::tokuly::live::v1::GetStreamAnalyticsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetStreamAnalyticsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.analytics) obj["analytics"] = toJsonValue(*value.analytics);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetStreamAnalyticsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("analytics")) fromJsonValue(json["analytics"], out.analytics);
}
inline bool operator==(const ::tokuly::live::v1::GetStreamAnalyticsResponse& a, const ::tokuly::live::v1::GetStreamAnalyticsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetStreamAnalyticsResponse& a, const ::tokuly::live::v1::GetStreamAnalyticsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetStreamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetStreamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::GetStreamRequest& a, const ::tokuly::live::v1::GetStreamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetStreamRequest& a, const ::tokuly::live::v1::GetStreamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GetStreamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stream) obj["stream"] = toJsonValue(*value.stream);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GetStreamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stream")) fromJsonValue(json["stream"], out.stream);
}
inline bool operator==(const ::tokuly::live::v1::GetStreamResponse& a, const ::tokuly::live::v1::GetStreamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GetStreamResponse& a, const ::tokuly::live::v1::GetStreamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Gift& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.stream_title.empty()) obj["streamTitle"] = toJsonValue(value.stream_title);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (value.sender) obj["sender"] = toJsonValue(*value.sender);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.tier != 0) obj["tier"] = toJsonValue(value.tier);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.offset_ms != 0) obj["offsetMs"] = toJsonValue(value.offset_ms);
  if (value.net_coins != 0) obj["netCoins"] = toJsonValue(value.net_coins);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Gift& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("streamTitle")) fromJsonValue(json["streamTitle"], out.stream_title);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("sender")) fromJsonValue(json["sender"], out.sender);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("tier")) fromJsonValue(json["tier"], out.tier);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("offsetMs")) fromJsonValue(json["offsetMs"], out.offset_ms);
  if (json.contains("netCoins")) fromJsonValue(json["netCoins"], out.net_coins);
}
inline bool operator==(const ::tokuly::live::v1::Gift& a, const ::tokuly::live::v1::Gift& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Gift& a, const ::tokuly::live::v1::Gift& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GiftTier& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.level != 0) obj["level"] = toJsonValue(value.level);
  if (value.min_coins != 0) obj["minCoins"] = toJsonValue(value.min_coins);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (!value.background_color.empty()) obj["backgroundColor"] = toJsonValue(value.background_color);
  if (!value.text_color.empty()) obj["textColor"] = toJsonValue(value.text_color);
  if (!value.gradient_colors.empty()) obj["gradientColors"] = toJsonValue(value.gradient_colors);
  if (value.max_message_length != 0) obj["maxMessageLength"] = toJsonValue(value.max_message_length);
  if (value.highlight_seconds != 0) obj["highlightSeconds"] = toJsonValue(value.highlight_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GiftTier& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("level")) fromJsonValue(json["level"], out.level);
  if (json.contains("minCoins")) fromJsonValue(json["minCoins"], out.min_coins);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("backgroundColor")) fromJsonValue(json["backgroundColor"], out.background_color);
  if (json.contains("textColor")) fromJsonValue(json["textColor"], out.text_color);
  if (json.contains("gradientColors")) fromJsonValue(json["gradientColors"], out.gradient_colors);
  if (json.contains("maxMessageLength")) fromJsonValue(json["maxMessageLength"], out.max_message_length);
  if (json.contains("highlightSeconds")) fromJsonValue(json["highlightSeconds"], out.highlight_seconds);
}
inline bool operator==(const ::tokuly::live::v1::GiftTier& a, const ::tokuly::live::v1::GiftTier& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GiftTier& a, const ::tokuly::live::v1::GiftTier& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GoalProgress& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.overlay_id.empty()) obj["overlayId"] = toJsonValue(value.overlay_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.current != 0) obj["current"] = toJsonValue(value.current);
  if (value.target != 0) obj["target"] = toJsonValue(value.target);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GoalProgress& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlayId")) fromJsonValue(json["overlayId"], out.overlay_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("current")) fromJsonValue(json["current"], out.current);
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
}
inline bool operator==(const ::tokuly::live::v1::GoalProgress& a, const ::tokuly::live::v1::GoalProgress& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GoalProgress& a, const ::tokuly::live::v1::GoalProgress& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::GoalSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.target != 0) obj["target"] = toJsonValue(value.target);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.hide_numbers != 0) obj["hideNumbers"] = toJsonValue(value.hide_numbers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::GoalSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("hideNumbers")) fromJsonValue(json["hideNumbers"], out.hide_numbers);
}
inline bool operator==(const ::tokuly::live::v1::GoalSettings& a, const ::tokuly::live::v1::GoalSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::GoalSettings& a, const ::tokuly::live::v1::GoalSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::IngestInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_name.empty()) obj["streamName"] = toJsonValue(value.stream_name);
  if (!value.stream_key.empty()) obj["streamKey"] = toJsonValue(value.stream_key);
  if (!value.rtmp_server_url.empty()) obj["rtmpServerUrl"] = toJsonValue(value.rtmp_server_url);
  if (!value.rtmp_stream_key.empty()) obj["rtmpStreamKey"] = toJsonValue(value.rtmp_stream_key);
  if (!value.rtmp_url.empty()) obj["rtmpUrl"] = toJsonValue(value.rtmp_url);
  if (!value.srt_url.empty()) obj["srtUrl"] = toJsonValue(value.srt_url);
  if (!value.whip_url.empty()) obj["whipUrl"] = toJsonValue(value.whip_url);
  if (!value.whip_bearer_token.empty()) obj["whipBearerToken"] = toJsonValue(value.whip_bearer_token);
  if (value.key_rotated_at.seconds != 0 || value.key_rotated_at.nanos != 0) obj["keyRotatedAt"] = toJsonValue(value.key_rotated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::IngestInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamName")) fromJsonValue(json["streamName"], out.stream_name);
  if (json.contains("streamKey")) fromJsonValue(json["streamKey"], out.stream_key);
  if (json.contains("rtmpServerUrl")) fromJsonValue(json["rtmpServerUrl"], out.rtmp_server_url);
  if (json.contains("rtmpStreamKey")) fromJsonValue(json["rtmpStreamKey"], out.rtmp_stream_key);
  if (json.contains("rtmpUrl")) fromJsonValue(json["rtmpUrl"], out.rtmp_url);
  if (json.contains("srtUrl")) fromJsonValue(json["srtUrl"], out.srt_url);
  if (json.contains("whipUrl")) fromJsonValue(json["whipUrl"], out.whip_url);
  if (json.contains("whipBearerToken")) fromJsonValue(json["whipBearerToken"], out.whip_bearer_token);
  if (json.contains("keyRotatedAt")) fromJsonValue(json["keyRotatedAt"], out.key_rotated_at);
}
inline bool operator==(const ::tokuly::live::v1::IngestInfo& a, const ::tokuly::live::v1::IngestInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::IngestInfo& a, const ::tokuly::live::v1::IngestInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChannelStreamsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChannelStreamsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListChannelStreamsRequest& a, const ::tokuly::live::v1::ListChannelStreamsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListChannelStreamsRequest& a, const ::tokuly::live::v1::ListChannelStreamsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChannelStreamsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.streams.empty()) obj["streams"] = toJsonValue(value.streams);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChannelStreamsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streams")) fromJsonValue(json["streams"], out.streams);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListChannelStreamsResponse& a, const ::tokuly::live::v1::ListChannelStreamsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListChannelStreamsResponse& a, const ::tokuly::live::v1::ListChannelStreamsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatMessagesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatMessagesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListChatMessagesRequest& a, const ::tokuly::live::v1::ListChatMessagesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListChatMessagesRequest& a, const ::tokuly::live::v1::ListChatMessagesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatMessagesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.messages.empty()) obj["messages"] = toJsonValue(value.messages);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatMessagesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messages")) fromJsonValue(json["messages"], out.messages);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListChatMessagesResponse& a, const ::tokuly::live::v1::ListChatMessagesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListChatMessagesResponse& a, const ::tokuly::live::v1::ListChatMessagesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatReplayRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.video_id.empty()) obj["videoId"] = toJsonValue(value.video_id);
  if (value.from_offset_ms != 0) obj["fromOffsetMs"] = toJsonValue(value.from_offset_ms);
  if (value.to_offset_ms != 0) obj["toOffsetMs"] = toJsonValue(value.to_offset_ms);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatReplayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("videoId")) fromJsonValue(json["videoId"], out.video_id);
  if (json.contains("fromOffsetMs")) fromJsonValue(json["fromOffsetMs"], out.from_offset_ms);
  if (json.contains("toOffsetMs")) fromJsonValue(json["toOffsetMs"], out.to_offset_ms);
}
inline bool operator==(const ::tokuly::live::v1::ListChatReplayRequest& a, const ::tokuly::live::v1::ListChatReplayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListChatReplayRequest& a, const ::tokuly::live::v1::ListChatReplayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatReplayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.messages.empty()) obj["messages"] = toJsonValue(value.messages);
  if (value.truncated != 0) obj["truncated"] = toJsonValue(value.truncated);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatReplayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messages")) fromJsonValue(json["messages"], out.messages);
  if (json.contains("truncated")) fromJsonValue(json["truncated"], out.truncated);
}
inline bool operator==(const ::tokuly::live::v1::ListChatReplayResponse& a, const ::tokuly::live::v1::ListChatReplayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListChatReplayResponse& a, const ::tokuly::live::v1::ListChatReplayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatRestrictionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatRestrictionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListChatRestrictionsRequest& a, const ::tokuly::live::v1::ListChatRestrictionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListChatRestrictionsRequest& a, const ::tokuly::live::v1::ListChatRestrictionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListChatRestrictionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.restrictions.empty()) obj["restrictions"] = toJsonValue(value.restrictions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListChatRestrictionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("restrictions")) fromJsonValue(json["restrictions"], out.restrictions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListChatRestrictionsResponse& a, const ::tokuly::live::v1::ListChatRestrictionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListChatRestrictionsResponse& a, const ::tokuly::live::v1::ListChatRestrictionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListClipsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (auto* alt = std::get_if<::tokuly::live::v1::ListClipsRequest::Oneof_filter_stream_id>(&value.filter)) {
    obj["streamId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::ListClipsRequest::Oneof_filter_video_id>(&value.filter)) {
    obj["videoId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::ListClipsRequest::Oneof_filter_channel_id>(&value.filter)) {
    obj["channelId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::ListClipsRequest::Oneof_filter_creator_id>(&value.filter)) {
    obj["creatorId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListClipsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("streamId")) {
    ::tokuly::live::v1::ListClipsRequest::Oneof_filter_stream_id alt;
    fromJsonValue(json["streamId"], alt.value);
    out.filter = std::move(alt);
  }
  if (json.contains("videoId")) {
    ::tokuly::live::v1::ListClipsRequest::Oneof_filter_video_id alt;
    fromJsonValue(json["videoId"], alt.value);
    out.filter = std::move(alt);
  }
  if (json.contains("channelId")) {
    ::tokuly::live::v1::ListClipsRequest::Oneof_filter_channel_id alt;
    fromJsonValue(json["channelId"], alt.value);
    out.filter = std::move(alt);
  }
  if (json.contains("creatorId")) {
    ::tokuly::live::v1::ListClipsRequest::Oneof_filter_creator_id alt;
    fromJsonValue(json["creatorId"], alt.value);
    out.filter = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::live::v1::ListClipsRequest& a, const ::tokuly::live::v1::ListClipsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListClipsRequest& a, const ::tokuly::live::v1::ListClipsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListClipsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clips.empty()) obj["clips"] = toJsonValue(value.clips);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListClipsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clips")) fromJsonValue(json["clips"], out.clips);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListClipsResponse& a, const ::tokuly::live::v1::ListClipsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListClipsResponse& a, const ::tokuly::live::v1::ListClipsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListFriendStreamsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListFriendStreamsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListFriendStreamsRequest& a, const ::tokuly::live::v1::ListFriendStreamsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListFriendStreamsRequest& a, const ::tokuly::live::v1::ListFriendStreamsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListFriendStreamsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.streams.empty()) obj["streams"] = toJsonValue(value.streams);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListFriendStreamsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streams")) fromJsonValue(json["streams"], out.streams);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListFriendStreamsResponse& a, const ::tokuly::live::v1::ListFriendStreamsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListFriendStreamsResponse& a, const ::tokuly::live::v1::ListFriendStreamsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListLiveStreamsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.game.empty()) obj["game"] = toJsonValue(value.game);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListLiveStreamsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("game")) fromJsonValue(json["game"], out.game);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListLiveStreamsRequest& a, const ::tokuly::live::v1::ListLiveStreamsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListLiveStreamsRequest& a, const ::tokuly::live::v1::ListLiveStreamsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListLiveStreamsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.streams.empty()) obj["streams"] = toJsonValue(value.streams);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListLiveStreamsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streams")) fromJsonValue(json["streams"], out.streams);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListLiveStreamsResponse& a, const ::tokuly::live::v1::ListLiveStreamsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListLiveStreamsResponse& a, const ::tokuly::live::v1::ListLiveStreamsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListModeratorsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListModeratorsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::live::v1::ListModeratorsRequest& a, const ::tokuly::live::v1::ListModeratorsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListModeratorsRequest& a, const ::tokuly::live::v1::ListModeratorsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListModeratorsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moderators.empty()) obj["moderators"] = toJsonValue(value.moderators);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListModeratorsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moderators")) fromJsonValue(json["moderators"], out.moderators);
}
inline bool operator==(const ::tokuly::live::v1::ListModeratorsResponse& a, const ::tokuly::live::v1::ListModeratorsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListModeratorsResponse& a, const ::tokuly::live::v1::ListModeratorsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListOverlayPresetsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListOverlayPresetsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::ListOverlayPresetsRequest& a, const ::tokuly::live::v1::ListOverlayPresetsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListOverlayPresetsRequest& a, const ::tokuly::live::v1::ListOverlayPresetsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListOverlayPresetsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.presets.empty()) obj["presets"] = toJsonValue(value.presets);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListOverlayPresetsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("presets")) fromJsonValue(json["presets"], out.presets);
}
inline bool operator==(const ::tokuly::live::v1::ListOverlayPresetsResponse& a, const ::tokuly::live::v1::ListOverlayPresetsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListOverlayPresetsResponse& a, const ::tokuly::live::v1::ListOverlayPresetsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListOverlaysRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListOverlaysRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::live::v1::ListOverlaysRequest& a, const ::tokuly::live::v1::ListOverlaysRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListOverlaysRequest& a, const ::tokuly::live::v1::ListOverlaysRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListOverlaysResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.overlays.empty()) obj["overlays"] = toJsonValue(value.overlays);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListOverlaysResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlays")) fromJsonValue(json["overlays"], out.overlays);
}
inline bool operator==(const ::tokuly::live::v1::ListOverlaysResponse& a, const ::tokuly::live::v1::ListOverlaysResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListOverlaysResponse& a, const ::tokuly::live::v1::ListOverlaysResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListPollsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListPollsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListPollsRequest& a, const ::tokuly::live::v1::ListPollsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListPollsRequest& a, const ::tokuly::live::v1::ListPollsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListPollsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.polls.empty()) obj["polls"] = toJsonValue(value.polls);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListPollsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("polls")) fromJsonValue(json["polls"], out.polls);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListPollsResponse& a, const ::tokuly::live::v1::ListPollsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListPollsResponse& a, const ::tokuly::live::v1::ListPollsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListReceivedGiftsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListReceivedGiftsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListReceivedGiftsRequest& a, const ::tokuly::live::v1::ListReceivedGiftsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListReceivedGiftsRequest& a, const ::tokuly::live::v1::ListReceivedGiftsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListReceivedGiftsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.gifts.empty()) obj["gifts"] = toJsonValue(value.gifts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.total_coins != 0) obj["totalCoins"] = toJsonValue(value.total_coins);
  if (value.total_net_coins != 0) obj["totalNetCoins"] = toJsonValue(value.total_net_coins);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListReceivedGiftsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("gifts")) fromJsonValue(json["gifts"], out.gifts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("totalCoins")) fromJsonValue(json["totalCoins"], out.total_coins);
  if (json.contains("totalNetCoins")) fromJsonValue(json["totalNetCoins"], out.total_net_coins);
}
inline bool operator==(const ::tokuly::live::v1::ListReceivedGiftsResponse& a, const ::tokuly::live::v1::ListReceivedGiftsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListReceivedGiftsResponse& a, const ::tokuly::live::v1::ListReceivedGiftsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListSentGiftsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListSentGiftsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListSentGiftsRequest& a, const ::tokuly::live::v1::ListSentGiftsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListSentGiftsRequest& a, const ::tokuly::live::v1::ListSentGiftsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListSentGiftsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.gifts.empty()) obj["gifts"] = toJsonValue(value.gifts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListSentGiftsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("gifts")) fromJsonValue(json["gifts"], out.gifts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListSentGiftsResponse& a, const ::tokuly::live::v1::ListSentGiftsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListSentGiftsResponse& a, const ::tokuly::live::v1::ListSentGiftsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListStreamReportsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListStreamReportsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListStreamReportsRequest& a, const ::tokuly::live::v1::ListStreamReportsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListStreamReportsRequest& a, const ::tokuly::live::v1::ListStreamReportsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListStreamReportsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reports.empty()) obj["reports"] = toJsonValue(value.reports);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListStreamReportsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reports")) fromJsonValue(json["reports"], out.reports);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListStreamReportsResponse& a, const ::tokuly::live::v1::ListStreamReportsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListStreamReportsResponse& a, const ::tokuly::live::v1::ListStreamReportsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListSubscribedStreamsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListSubscribedStreamsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListSubscribedStreamsRequest& a, const ::tokuly::live::v1::ListSubscribedStreamsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListSubscribedStreamsRequest& a, const ::tokuly::live::v1::ListSubscribedStreamsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListSubscribedStreamsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.streams.empty()) obj["streams"] = toJsonValue(value.streams);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListSubscribedStreamsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streams")) fromJsonValue(json["streams"], out.streams);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListSubscribedStreamsResponse& a, const ::tokuly::live::v1::ListSubscribedStreamsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListSubscribedStreamsResponse& a, const ::tokuly::live::v1::ListSubscribedStreamsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListTopSupportersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListTopSupportersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::live::v1::ListTopSupportersRequest& a, const ::tokuly::live::v1::ListTopSupportersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListTopSupportersRequest& a, const ::tokuly::live::v1::ListTopSupportersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListTopSupportersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.supporters.empty()) obj["supporters"] = toJsonValue(value.supporters);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListTopSupportersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("supporters")) fromJsonValue(json["supporters"], out.supporters);
}
inline bool operator==(const ::tokuly::live::v1::ListTopSupportersResponse& a, const ::tokuly::live::v1::ListTopSupportersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListTopSupportersResponse& a, const ::tokuly::live::v1::ListTopSupportersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListUpcomingStreamsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListUpcomingStreamsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListUpcomingStreamsRequest& a, const ::tokuly::live::v1::ListUpcomingStreamsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListUpcomingStreamsRequest& a, const ::tokuly::live::v1::ListUpcomingStreamsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListUpcomingStreamsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.streams.empty()) obj["streams"] = toJsonValue(value.streams);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListUpcomingStreamsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streams")) fromJsonValue(json["streams"], out.streams);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListUpcomingStreamsResponse& a, const ::tokuly::live::v1::ListUpcomingStreamsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListUpcomingStreamsResponse& a, const ::tokuly::live::v1::ListUpcomingStreamsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListViewersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListViewersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::live::v1::ListViewersRequest& a, const ::tokuly::live::v1::ListViewersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListViewersRequest& a, const ::tokuly::live::v1::ListViewersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ListViewersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.viewers.empty()) obj["viewers"] = toJsonValue(value.viewers);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  if (value.signed_in_count != 0) obj["signedInCount"] = toJsonValue(value.signed_in_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ListViewersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("viewers")) fromJsonValue(json["viewers"], out.viewers);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
  if (json.contains("signedInCount")) fromJsonValue(json["signedInCount"], out.signed_in_count);
}
inline bool operator==(const ::tokuly::live::v1::ListViewersResponse& a, const ::tokuly::live::v1::ListViewersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ListViewersResponse& a, const ::tokuly::live::v1::ListViewersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::LiveEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_stream_updated>(&value.event)) {
    if (alt->value) obj["streamUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_stats>(&value.event)) {
    if (alt->value) obj["stats"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_chat_message>(&value.event)) {
    if (alt->value) obj["chatMessage"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_chat_message_deleted>(&value.event)) {
    if (alt->value) obj["chatMessageDeleted"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_chat_user_cleared>(&value.event)) {
    if (alt->value) obj["chatUserCleared"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_chat_pin_changed>(&value.event)) {
    if (alt->value) obj["chatPinChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_chat_settings_changed>(&value.event)) {
    if (alt->value) obj["chatSettingsChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_chat_restriction_changed>(&value.event)) {
    if (alt->value) obj["chatRestrictionChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_poll_updated>(&value.event)) {
    if (alt->value) obj["pollUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_raid>(&value.event)) {
    if (alt->value) obj["raid"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_encoder_state>(&value.event)) {
    if (alt->value) obj["encoderState"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_clip_updated>(&value.event)) {
    if (alt->value) obj["clipUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_alert>(&value.event)) {
    if (alt->value) obj["alert"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_goal_progress>(&value.event)) {
    if (alt->value) obj["goalProgress"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::LiveEvent::Oneof_event_overlay_changed>(&value.event)) {
    if (alt->value) obj["overlayChanged"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::LiveEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamUpdated")) {
    auto tmp = std::make_unique<::tokuly::live::v1::StreamSummary>();
    fromJsonValue(json["streamUpdated"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_stream_updated{std::move(tmp)};
  }
  if (json.contains("stats")) {
    auto tmp = std::make_unique<::tokuly::live::v1::StreamStats>();
    fromJsonValue(json["stats"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_stats{std::move(tmp)};
  }
  if (json.contains("chatMessage")) {
    auto tmp = std::make_unique<::tokuly::live::v1::ChatMessage>();
    fromJsonValue(json["chatMessage"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_chat_message{std::move(tmp)};
  }
  if (json.contains("chatMessageDeleted")) {
    auto tmp = std::make_unique<::tokuly::live::v1::ChatMessageDeleted>();
    fromJsonValue(json["chatMessageDeleted"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_chat_message_deleted{std::move(tmp)};
  }
  if (json.contains("chatUserCleared")) {
    auto tmp = std::make_unique<::tokuly::live::v1::ChatUserCleared>();
    fromJsonValue(json["chatUserCleared"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_chat_user_cleared{std::move(tmp)};
  }
  if (json.contains("chatPinChanged")) {
    auto tmp = std::make_unique<::tokuly::live::v1::ChatPinChanged>();
    fromJsonValue(json["chatPinChanged"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_chat_pin_changed{std::move(tmp)};
  }
  if (json.contains("chatSettingsChanged")) {
    auto tmp = std::make_unique<::tokuly::live::v1::ChatSettingsChanged>();
    fromJsonValue(json["chatSettingsChanged"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_chat_settings_changed{std::move(tmp)};
  }
  if (json.contains("chatRestrictionChanged")) {
    auto tmp = std::make_unique<::tokuly::live::v1::ChatRestrictionChanged>();
    fromJsonValue(json["chatRestrictionChanged"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_chat_restriction_changed{std::move(tmp)};
  }
  if (json.contains("pollUpdated")) {
    auto tmp = std::make_unique<::tokuly::live::v1::Poll>();
    fromJsonValue(json["pollUpdated"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_poll_updated{std::move(tmp)};
  }
  if (json.contains("raid")) {
    auto tmp = std::make_unique<::tokuly::live::v1::Raid>();
    fromJsonValue(json["raid"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_raid{std::move(tmp)};
  }
  if (json.contains("encoderState")) {
    auto tmp = std::make_unique<::tokuly::live::v1::EncoderState>();
    fromJsonValue(json["encoderState"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_encoder_state{std::move(tmp)};
  }
  if (json.contains("clipUpdated")) {
    auto tmp = std::make_unique<::tokuly::live::v1::Clip>();
    fromJsonValue(json["clipUpdated"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_clip_updated{std::move(tmp)};
  }
  if (json.contains("alert")) {
    auto tmp = std::make_unique<::tokuly::live::v1::Alert>();
    fromJsonValue(json["alert"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_alert{std::move(tmp)};
  }
  if (json.contains("goalProgress")) {
    auto tmp = std::make_unique<::tokuly::live::v1::GoalProgress>();
    fromJsonValue(json["goalProgress"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_goal_progress{std::move(tmp)};
  }
  if (json.contains("overlayChanged")) {
    auto tmp = std::make_unique<::tokuly::live::v1::OverlayChanged>();
    fromJsonValue(json["overlayChanged"], *tmp);
    out.event = ::tokuly::live::v1::LiveEvent::Oneof_event_overlay_changed{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::live::v1::LiveEvent& a, const ::tokuly::live::v1::LiveEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::LiveEvent& a, const ::tokuly::live::v1::LiveEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Moderator& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.appointed_at.seconds != 0 || value.appointed_at.nanos != 0) obj["appointedAt"] = toJsonValue(value.appointed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Moderator& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("appointedAt")) fromJsonValue(json["appointedAt"], out.appointed_at);
}
inline bool operator==(const ::tokuly::live::v1::Moderator& a, const ::tokuly::live::v1::Moderator& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Moderator& a, const ::tokuly::live::v1::Moderator& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Overlay& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.preset.empty()) obj["preset"] = toJsonValue(value.preset);
  if (!value.custom_css.empty()) obj["customCss"] = toJsonValue(value.custom_css);
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Overlay& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("preset")) fromJsonValue(json["preset"], out.preset);
  if (json.contains("customCss")) fromJsonValue(json["customCss"], out.custom_css);
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::live::v1::Overlay& a, const ::tokuly::live::v1::Overlay& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Overlay& a, const ::tokuly::live::v1::Overlay& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::OverlayChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.overlay_id.empty()) obj["overlayId"] = toJsonValue(value.overlay_id);
  if (value.revoked != 0) obj["revoked"] = toJsonValue(value.revoked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::OverlayChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlayId")) fromJsonValue(json["overlayId"], out.overlay_id);
  if (json.contains("revoked")) fromJsonValue(json["revoked"], out.revoked);
}
inline bool operator==(const ::tokuly::live::v1::OverlayChanged& a, const ::tokuly::live::v1::OverlayChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::OverlayChanged& a, const ::tokuly::live::v1::OverlayChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::OverlayPreset& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (!value.css.empty()) obj["css"] = toJsonValue(value.css);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::OverlayPreset& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("css")) fromJsonValue(json["css"], out.css);
}
inline bool operator==(const ::tokuly::live::v1::OverlayPreset& a, const ::tokuly::live::v1::OverlayPreset& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::OverlayPreset& a, const ::tokuly::live::v1::OverlayPreset& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::OverlaySettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::live::v1::OverlaySettings::Oneof_widget_chat_box>(&value.widget)) {
    if (alt->value) obj["chatBox"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::OverlaySettings::Oneof_widget_alert_box>(&value.widget)) {
    if (alt->value) obj["alertBox"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::OverlaySettings::Oneof_widget_goal>(&value.widget)) {
    if (alt->value) obj["goal"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::live::v1::OverlaySettings::Oneof_widget_poll>(&value.widget)) {
    if (alt->value) obj["poll"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::OverlaySettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("chatBox")) {
    auto tmp = std::make_unique<::tokuly::live::v1::ChatBoxSettings>();
    fromJsonValue(json["chatBox"], *tmp);
    out.widget = ::tokuly::live::v1::OverlaySettings::Oneof_widget_chat_box{std::move(tmp)};
  }
  if (json.contains("alertBox")) {
    auto tmp = std::make_unique<::tokuly::live::v1::AlertBoxSettings>();
    fromJsonValue(json["alertBox"], *tmp);
    out.widget = ::tokuly::live::v1::OverlaySettings::Oneof_widget_alert_box{std::move(tmp)};
  }
  if (json.contains("goal")) {
    auto tmp = std::make_unique<::tokuly::live::v1::GoalSettings>();
    fromJsonValue(json["goal"], *tmp);
    out.widget = ::tokuly::live::v1::OverlaySettings::Oneof_widget_goal{std::move(tmp)};
  }
  if (json.contains("poll")) {
    auto tmp = std::make_unique<::tokuly::live::v1::PollWidgetSettings>();
    fromJsonValue(json["poll"], *tmp);
    out.widget = ::tokuly::live::v1::OverlaySettings::Oneof_widget_poll{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::live::v1::OverlaySettings& a, const ::tokuly::live::v1::OverlaySettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::OverlaySettings& a, const ::tokuly::live::v1::OverlaySettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::PinChatMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.message_id.empty()) obj["messageId"] = toJsonValue(value.message_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::PinChatMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("messageId")) fromJsonValue(json["messageId"], out.message_id);
}
inline bool operator==(const ::tokuly::live::v1::PinChatMessageRequest& a, const ::tokuly::live::v1::PinChatMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::PinChatMessageRequest& a, const ::tokuly::live::v1::PinChatMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::PinChatMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::PinChatMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::live::v1::PinChatMessageResponse& a, const ::tokuly::live::v1::PinChatMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::PinChatMessageResponse& a, const ::tokuly::live::v1::PinChatMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Playback& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hls_url.empty()) obj["hlsUrl"] = toJsonValue(value.hls_url);
  if (!value.whep_url.empty()) obj["whepUrl"] = toJsonValue(value.whep_url);
  if (!value.dvr_list_url.empty()) obj["dvrListUrl"] = toJsonValue(value.dvr_list_url);
  if (!value.dvr_get_url.empty()) obj["dvrGetUrl"] = toJsonValue(value.dvr_get_url);
  if (value.dvr_window_seconds != 0) obj["dvrWindowSeconds"] = toJsonValue(value.dvr_window_seconds);
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Playback& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hlsUrl")) fromJsonValue(json["hlsUrl"], out.hls_url);
  if (json.contains("whepUrl")) fromJsonValue(json["whepUrl"], out.whep_url);
  if (json.contains("dvrListUrl")) fromJsonValue(json["dvrListUrl"], out.dvr_list_url);
  if (json.contains("dvrGetUrl")) fromJsonValue(json["dvrGetUrl"], out.dvr_get_url);
  if (json.contains("dvrWindowSeconds")) fromJsonValue(json["dvrWindowSeconds"], out.dvr_window_seconds);
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::live::v1::Playback& a, const ::tokuly::live::v1::Playback& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Playback& a, const ::tokuly::live::v1::Playback& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Poll& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.question.empty()) obj["question"] = toJsonValue(value.question);
  if (!value.options.empty()) obj["options"] = toJsonValue(value.options);
  if (value.total_votes != 0) obj["totalVotes"] = toJsonValue(value.total_votes);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  if (value.viewer_choice != 0) obj["viewerChoice"] = toJsonValue(value.viewer_choice);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Poll& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("options")) fromJsonValue(json["options"], out.options);
  if (json.contains("totalVotes")) fromJsonValue(json["totalVotes"], out.total_votes);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
  if (json.contains("viewerChoice")) fromJsonValue(json["viewerChoice"], out.viewer_choice);
}
inline bool operator==(const ::tokuly::live::v1::Poll& a, const ::tokuly::live::v1::Poll& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Poll& a, const ::tokuly::live::v1::Poll& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::PollOption& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.vote_count != 0) obj["voteCount"] = toJsonValue(value.vote_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::PollOption& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("voteCount")) fromJsonValue(json["voteCount"], out.vote_count);
}
inline bool operator==(const ::tokuly::live::v1::PollOption& a, const ::tokuly::live::v1::PollOption& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::PollOption& a, const ::tokuly::live::v1::PollOption& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::PollWidgetSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hide_when_idle != 0) obj["hideWhenIdle"] = toJsonValue(value.hide_when_idle);
  if (value.hide_vote_counts != 0) obj["hideVoteCounts"] = toJsonValue(value.hide_vote_counts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::PollWidgetSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hideWhenIdle")) fromJsonValue(json["hideWhenIdle"], out.hide_when_idle);
  if (json.contains("hideVoteCounts")) fromJsonValue(json["hideVoteCounts"], out.hide_vote_counts);
}
inline bool operator==(const ::tokuly::live::v1::PollWidgetSettings& a, const ::tokuly::live::v1::PollWidgetSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::PollWidgetSettings& a, const ::tokuly::live::v1::PollWidgetSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Raid& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.target) obj["target"] = toJsonValue(*value.target);
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Raid& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
}
inline bool operator==(const ::tokuly::live::v1::Raid& a, const ::tokuly::live::v1::Raid& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Raid& a, const ::tokuly::live::v1::Raid& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RaidSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.accept_from) != 0) obj["acceptFrom"] = toJsonValue(value.accept_from);
  if (value.max_per_hour != 0) obj["maxPerHour"] = toJsonValue(value.max_per_hour);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RaidSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("acceptFrom")) fromJsonValue(json["acceptFrom"], out.accept_from);
  if (json.contains("maxPerHour")) fromJsonValue(json["maxPerHour"], out.max_per_hour);
}
inline bool operator==(const ::tokuly::live::v1::RaidSettings& a, const ::tokuly::live::v1::RaidSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RaidSettings& a, const ::tokuly::live::v1::RaidSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RaidStreamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.target_stream_id.empty()) obj["targetStreamId"] = toJsonValue(value.target_stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RaidStreamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("targetStreamId")) fromJsonValue(json["targetStreamId"], out.target_stream_id);
}
inline bool operator==(const ::tokuly::live::v1::RaidStreamRequest& a, const ::tokuly::live::v1::RaidStreamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RaidStreamRequest& a, const ::tokuly::live::v1::RaidStreamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RaidStreamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stream) obj["stream"] = toJsonValue(*value.stream);
  if (value.target) obj["target"] = toJsonValue(*value.target);
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RaidStreamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stream")) fromJsonValue(json["stream"], out.stream);
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
}
inline bool operator==(const ::tokuly::live::v1::RaidStreamResponse& a, const ::tokuly::live::v1::RaidStreamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RaidStreamResponse& a, const ::tokuly::live::v1::RaidStreamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RealtimeStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.encoder_connected != 0) obj["encoderConnected"] = toJsonValue(value.encoder_connected);
  if (value.viewers != 0) obj["viewers"] = toJsonValue(value.viewers);
  if (value.peak_viewers != 0) obj["peakViewers"] = toJsonValue(value.peak_viewers);
  if (value.uptime_seconds != 0) obj["uptimeSeconds"] = toJsonValue(value.uptime_seconds);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.chat_message_count != 0) obj["chatMessageCount"] = toJsonValue(value.chat_message_count);
  if (value.chat_messages_per_minute != 0) obj["chatMessagesPerMinute"] = toJsonValue(value.chat_messages_per_minute);
  if (value.gift_coins != 0) obj["giftCoins"] = toJsonValue(value.gift_coins);
  if (value.gift_count != 0) obj["giftCount"] = toJsonValue(value.gift_count);
  if (value.new_subscribers != 0) obj["newSubscribers"] = toJsonValue(value.new_subscribers);
  if (!value.viewer_samples.empty()) obj["viewerSamples"] = toJsonValue(value.viewer_samples);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RealtimeStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("encoderConnected")) fromJsonValue(json["encoderConnected"], out.encoder_connected);
  if (json.contains("viewers")) fromJsonValue(json["viewers"], out.viewers);
  if (json.contains("peakViewers")) fromJsonValue(json["peakViewers"], out.peak_viewers);
  if (json.contains("uptimeSeconds")) fromJsonValue(json["uptimeSeconds"], out.uptime_seconds);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("chatMessageCount")) fromJsonValue(json["chatMessageCount"], out.chat_message_count);
  if (json.contains("chatMessagesPerMinute")) fromJsonValue(json["chatMessagesPerMinute"], out.chat_messages_per_minute);
  if (json.contains("giftCoins")) fromJsonValue(json["giftCoins"], out.gift_coins);
  if (json.contains("giftCount")) fromJsonValue(json["giftCount"], out.gift_count);
  if (json.contains("newSubscribers")) fromJsonValue(json["newSubscribers"], out.new_subscribers);
  if (json.contains("viewerSamples")) fromJsonValue(json["viewerSamples"], out.viewer_samples);
}
inline bool operator==(const ::tokuly::live::v1::RealtimeStats& a, const ::tokuly::live::v1::RealtimeStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RealtimeStats& a, const ::tokuly::live::v1::RealtimeStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RemoveModeratorRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RemoveModeratorRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::live::v1::RemoveModeratorRequest& a, const ::tokuly::live::v1::RemoveModeratorRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RemoveModeratorRequest& a, const ::tokuly::live::v1::RemoveModeratorRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RemoveModeratorResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RemoveModeratorResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::RemoveModeratorResponse& a, const ::tokuly::live::v1::RemoveModeratorResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RemoveModeratorResponse& a, const ::tokuly::live::v1::RemoveModeratorResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ReportWatchingRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.client_id.empty()) obj["clientId"] = toJsonValue(value.client_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ReportWatchingRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("clientId")) fromJsonValue(json["clientId"], out.client_id);
}
inline bool operator==(const ::tokuly::live::v1::ReportWatchingRequest& a, const ::tokuly::live::v1::ReportWatchingRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ReportWatchingRequest& a, const ::tokuly::live::v1::ReportWatchingRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ReportWatchingResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.report_interval_seconds != 0) obj["reportIntervalSeconds"] = toJsonValue(value.report_interval_seconds);
  if (value.playback) obj["playback"] = toJsonValue(*value.playback);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ReportWatchingResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("reportIntervalSeconds")) fromJsonValue(json["reportIntervalSeconds"], out.report_interval_seconds);
  if (json.contains("playback")) fromJsonValue(json["playback"], out.playback);
}
inline bool operator==(const ::tokuly::live::v1::ReportWatchingResponse& a, const ::tokuly::live::v1::ReportWatchingResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ReportWatchingResponse& a, const ::tokuly::live::v1::ReportWatchingResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RestrictChatUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.delete_messages != 0) obj["deleteMessages"] = toJsonValue(value.delete_messages);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RestrictChatUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("deleteMessages")) fromJsonValue(json["deleteMessages"], out.delete_messages);
}
inline bool operator==(const ::tokuly::live::v1::RestrictChatUserRequest& a, const ::tokuly::live::v1::RestrictChatUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RestrictChatUserRequest& a, const ::tokuly::live::v1::RestrictChatUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RestrictChatUserResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.restriction) obj["restriction"] = toJsonValue(*value.restriction);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RestrictChatUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("restriction")) fromJsonValue(json["restriction"], out.restriction);
}
inline bool operator==(const ::tokuly::live::v1::RestrictChatUserResponse& a, const ::tokuly::live::v1::RestrictChatUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RestrictChatUserResponse& a, const ::tokuly::live::v1::RestrictChatUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RotateOverlayTokenRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.overlay_id.empty()) obj["overlayId"] = toJsonValue(value.overlay_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RotateOverlayTokenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlayId")) fromJsonValue(json["overlayId"], out.overlay_id);
}
inline bool operator==(const ::tokuly::live::v1::RotateOverlayTokenRequest& a, const ::tokuly::live::v1::RotateOverlayTokenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RotateOverlayTokenRequest& a, const ::tokuly::live::v1::RotateOverlayTokenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RotateOverlayTokenResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.overlay) obj["overlay"] = toJsonValue(*value.overlay);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RotateOverlayTokenResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlay")) fromJsonValue(json["overlay"], out.overlay);
}
inline bool operator==(const ::tokuly::live::v1::RotateOverlayTokenResponse& a, const ::tokuly::live::v1::RotateOverlayTokenResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RotateOverlayTokenResponse& a, const ::tokuly::live::v1::RotateOverlayTokenResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RotateStreamKeyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RotateStreamKeyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::RotateStreamKeyRequest& a, const ::tokuly::live::v1::RotateStreamKeyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RotateStreamKeyRequest& a, const ::tokuly::live::v1::RotateStreamKeyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::RotateStreamKeyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.ingest) obj["ingest"] = toJsonValue(*value.ingest);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::RotateStreamKeyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("ingest")) fromJsonValue(json["ingest"], out.ingest);
}
inline bool operator==(const ::tokuly::live::v1::RotateStreamKeyResponse& a, const ::tokuly::live::v1::RotateStreamKeyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::RotateStreamKeyResponse& a, const ::tokuly::live::v1::RotateStreamKeyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendChatMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendChatMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
}
inline bool operator==(const ::tokuly::live::v1::SendChatMessageRequest& a, const ::tokuly::live::v1::SendChatMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SendChatMessageRequest& a, const ::tokuly::live::v1::SendChatMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendChatMessageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.message) obj["message"] = toJsonValue(*value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendChatMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::live::v1::SendChatMessageResponse& a, const ::tokuly::live::v1::SendChatMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SendChatMessageResponse& a, const ::tokuly::live::v1::SendChatMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendGiftRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (!value.idempotency_key.empty()) obj["idempotencyKey"] = toJsonValue(value.idempotency_key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendGiftRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("idempotencyKey")) fromJsonValue(json["idempotencyKey"], out.idempotency_key);
}
inline bool operator==(const ::tokuly::live::v1::SendGiftRequest& a, const ::tokuly::live::v1::SendGiftRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SendGiftRequest& a, const ::tokuly::live::v1::SendGiftRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendGiftResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.gift) obj["gift"] = toJsonValue(*value.gift);
  if (value.message) obj["message"] = toJsonValue(*value.message);
  if (value.balance != 0) obj["balance"] = toJsonValue(value.balance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendGiftResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("gift")) fromJsonValue(json["gift"], out.gift);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("balance")) fromJsonValue(json["balance"], out.balance);
}
inline bool operator==(const ::tokuly::live::v1::SendGiftResponse& a, const ::tokuly::live::v1::SendGiftResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SendGiftResponse& a, const ::tokuly::live::v1::SendGiftResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendTestAlertRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendTestAlertRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
}
inline bool operator==(const ::tokuly::live::v1::SendTestAlertRequest& a, const ::tokuly::live::v1::SendTestAlertRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SendTestAlertRequest& a, const ::tokuly::live::v1::SendTestAlertRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SendTestAlertResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.overlay_count != 0) obj["overlayCount"] = toJsonValue(value.overlay_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SendTestAlertResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlayCount")) fromJsonValue(json["overlayCount"], out.overlay_count);
}
inline bool operator==(const ::tokuly::live::v1::SendTestAlertResponse& a, const ::tokuly::live::v1::SendTestAlertResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SendTestAlertResponse& a, const ::tokuly::live::v1::SendTestAlertResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetBannedWordsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetBannedWordsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
}
inline bool operator==(const ::tokuly::live::v1::SetBannedWordsRequest& a, const ::tokuly::live::v1::SetBannedWordsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SetBannedWordsRequest& a, const ::tokuly::live::v1::SetBannedWordsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetBannedWordsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetBannedWordsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
}
inline bool operator==(const ::tokuly::live::v1::SetBannedWordsResponse& a, const ::tokuly::live::v1::SetBannedWordsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SetBannedWordsResponse& a, const ::tokuly::live::v1::SetBannedWordsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetRaidSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (static_cast<int32_t>(value.accept_from) != 0) obj["acceptFrom"] = toJsonValue(value.accept_from);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetRaidSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("acceptFrom")) fromJsonValue(json["acceptFrom"], out.accept_from);
}
inline bool operator==(const ::tokuly::live::v1::SetRaidSettingsRequest& a, const ::tokuly::live::v1::SetRaidSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SetRaidSettingsRequest& a, const ::tokuly::live::v1::SetRaidSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetRaidSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetRaidSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::live::v1::SetRaidSettingsResponse& a, const ::tokuly::live::v1::SetRaidSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SetRaidSettingsResponse& a, const ::tokuly::live::v1::SetRaidSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetReminderRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetReminderRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
}
inline bool operator==(const ::tokuly::live::v1::SetReminderRequest& a, const ::tokuly::live::v1::SetReminderRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SetReminderRequest& a, const ::tokuly::live::v1::SetReminderRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::SetReminderResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::SetReminderResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
}
inline bool operator==(const ::tokuly::live::v1::SetReminderResponse& a, const ::tokuly::live::v1::SetReminderResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::SetReminderResponse& a, const ::tokuly::live::v1::SetReminderResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StartStreamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StartStreamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::StartStreamRequest& a, const ::tokuly::live::v1::StartStreamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::StartStreamRequest& a, const ::tokuly::live::v1::StartStreamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StartStreamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stream) obj["stream"] = toJsonValue(*value.stream);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StartStreamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stream")) fromJsonValue(json["stream"], out.stream);
}
inline bool operator==(const ::tokuly::live::v1::StartStreamResponse& a, const ::tokuly::live::v1::StartStreamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::StartStreamResponse& a, const ::tokuly::live::v1::StartStreamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Stream& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (value.dvr_enabled != 0) obj["dvrEnabled"] = toJsonValue(value.dvr_enabled);
  if (value.auto_archive != 0) obj["autoArchive"] = toJsonValue(value.auto_archive);
  if (value.gifts_enabled != 0) obj["giftsEnabled"] = toJsonValue(value.gifts_enabled);
  if (value.chat) obj["chat"] = toJsonValue(*value.chat);
  if (value.playback) obj["playback"] = toJsonValue(*value.playback);
  if (value.pinned_message) obj["pinnedMessage"] = toJsonValue(*value.pinned_message);
  if (!value.highlighted_gifts.empty()) obj["highlightedGifts"] = toJsonValue(value.highlighted_gifts);
  if (value.active_poll) obj["activePoll"] = toJsonValue(*value.active_poll);
  if (static_cast<int32_t>(value.archive_status) != 0) obj["archiveStatus"] = toJsonValue(value.archive_status);
  if (!value.archive_video_id.empty()) obj["archiveVideoId"] = toJsonValue(value.archive_video_id);
  if (!value.raid_target_stream_id.empty()) obj["raidTargetStreamId"] = toJsonValue(value.raid_target_stream_id);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  if (value.studio) obj["studio"] = toJsonValue(*value.studio);
  if (!value.realtime_topic.empty()) obj["realtimeTopic"] = toJsonValue(value.realtime_topic);
  if (value.report_interval_seconds != 0) obj["reportIntervalSeconds"] = toJsonValue(value.report_interval_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Stream& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("dvrEnabled")) fromJsonValue(json["dvrEnabled"], out.dvr_enabled);
  if (json.contains("autoArchive")) fromJsonValue(json["autoArchive"], out.auto_archive);
  if (json.contains("giftsEnabled")) fromJsonValue(json["giftsEnabled"], out.gifts_enabled);
  if (json.contains("chat")) fromJsonValue(json["chat"], out.chat);
  if (json.contains("playback")) fromJsonValue(json["playback"], out.playback);
  if (json.contains("pinnedMessage")) fromJsonValue(json["pinnedMessage"], out.pinned_message);
  if (json.contains("highlightedGifts")) fromJsonValue(json["highlightedGifts"], out.highlighted_gifts);
  if (json.contains("activePoll")) fromJsonValue(json["activePoll"], out.active_poll);
  if (json.contains("archiveStatus")) fromJsonValue(json["archiveStatus"], out.archive_status);
  if (json.contains("archiveVideoId")) fromJsonValue(json["archiveVideoId"], out.archive_video_id);
  if (json.contains("raidTargetStreamId")) fromJsonValue(json["raidTargetStreamId"], out.raid_target_stream_id);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
  if (json.contains("studio")) fromJsonValue(json["studio"], out.studio);
  if (json.contains("realtimeTopic")) fromJsonValue(json["realtimeTopic"], out.realtime_topic);
  if (json.contains("reportIntervalSeconds")) fromJsonValue(json["reportIntervalSeconds"], out.report_interval_seconds);
}
inline bool operator==(const ::tokuly::live::v1::Stream& a, const ::tokuly::live::v1::Stream& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Stream& a, const ::tokuly::live::v1::Stream& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamAnalytics& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.report) obj["report"] = toJsonValue(*value.report);
  if (value.unique_viewers != 0) obj["uniqueViewers"] = toJsonValue(value.unique_viewers);
  if (value.watch_seconds != 0) obj["watchSeconds"] = toJsonValue(value.watch_seconds);
  if (value.average_watch_seconds != 0) obj["averageWatchSeconds"] = toJsonValue(value.average_watch_seconds);
  if (value.unique_chatters != 0) obj["uniqueChatters"] = toJsonValue(value.unique_chatters);
  if (!value.viewer_samples.empty()) obj["viewerSamples"] = toJsonValue(value.viewer_samples);
  if (!value.top_supporters.empty()) obj["topSupporters"] = toJsonValue(value.top_supporters);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamAnalytics& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("report")) fromJsonValue(json["report"], out.report);
  if (json.contains("uniqueViewers")) fromJsonValue(json["uniqueViewers"], out.unique_viewers);
  if (json.contains("watchSeconds")) fromJsonValue(json["watchSeconds"], out.watch_seconds);
  if (json.contains("averageWatchSeconds")) fromJsonValue(json["averageWatchSeconds"], out.average_watch_seconds);
  if (json.contains("uniqueChatters")) fromJsonValue(json["uniqueChatters"], out.unique_chatters);
  if (json.contains("viewerSamples")) fromJsonValue(json["viewerSamples"], out.viewer_samples);
  if (json.contains("topSupporters")) fromJsonValue(json["topSupporters"], out.top_supporters);
}
inline bool operator==(const ::tokuly::live::v1::StreamAnalytics& a, const ::tokuly::live::v1::StreamAnalytics& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::StreamAnalytics& a, const ::tokuly::live::v1::StreamAnalytics& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamReport& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stream) obj["stream"] = toJsonValue(*value.stream);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (value.peak_viewers != 0) obj["peakViewers"] = toJsonValue(value.peak_viewers);
  if (value.average_viewers != 0) obj["averageViewers"] = toJsonValue(value.average_viewers);
  if (value.chat_message_count != 0) obj["chatMessageCount"] = toJsonValue(value.chat_message_count);
  if (value.new_subscribers != 0) obj["newSubscribers"] = toJsonValue(value.new_subscribers);
  if (value.gift_coins != 0) obj["giftCoins"] = toJsonValue(value.gift_coins);
  if (value.gift_net_coins != 0) obj["giftNetCoins"] = toJsonValue(value.gift_net_coins);
  if (value.gift_count != 0) obj["giftCount"] = toJsonValue(value.gift_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamReport& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stream")) fromJsonValue(json["stream"], out.stream);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("peakViewers")) fromJsonValue(json["peakViewers"], out.peak_viewers);
  if (json.contains("averageViewers")) fromJsonValue(json["averageViewers"], out.average_viewers);
  if (json.contains("chatMessageCount")) fromJsonValue(json["chatMessageCount"], out.chat_message_count);
  if (json.contains("newSubscribers")) fromJsonValue(json["newSubscribers"], out.new_subscribers);
  if (json.contains("giftCoins")) fromJsonValue(json["giftCoins"], out.gift_coins);
  if (json.contains("giftNetCoins")) fromJsonValue(json["giftNetCoins"], out.gift_net_coins);
  if (json.contains("giftCount")) fromJsonValue(json["giftCount"], out.gift_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
}
inline bool operator==(const ::tokuly::live::v1::StreamReport& a, const ::tokuly::live::v1::StreamReport& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::StreamReport& a, const ::tokuly::live::v1::StreamReport& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  if (value.peak_viewer_count != 0) obj["peakViewerCount"] = toJsonValue(value.peak_viewer_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
  if (json.contains("peakViewerCount")) fromJsonValue(json["peakViewerCount"], out.peak_viewer_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
}
inline bool operator==(const ::tokuly::live::v1::StreamStats& a, const ::tokuly::live::v1::StreamStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::StreamStats& a, const ::tokuly::live::v1::StreamStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamStudioInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.encoder_connected != 0) obj["encoderConnected"] = toJsonValue(value.encoder_connected);
  if (!value.encoder_protocol.empty()) obj["encoderProtocol"] = toJsonValue(value.encoder_protocol);
  if (value.auto_start != 0) obj["autoStart"] = toJsonValue(value.auto_start);
  if (value.gift_coins != 0) obj["giftCoins"] = toJsonValue(value.gift_coins);
  if (value.gift_count != 0) obj["giftCount"] = toJsonValue(value.gift_count);
  if (value.chat_message_count != 0) obj["chatMessageCount"] = toJsonValue(value.chat_message_count);
  if (value.new_subscribers != 0) obj["newSubscribers"] = toJsonValue(value.new_subscribers);
  if (!value.archive_error.empty()) obj["archiveError"] = toJsonValue(value.archive_error);
  if (static_cast<int32_t>(value.end_reason) != 0) obj["endReason"] = toJsonValue(value.end_reason);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (value.gifts_age_restricted != 0) obj["giftsAgeRestricted"] = toJsonValue(value.gifts_age_restricted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamStudioInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("encoderConnected")) fromJsonValue(json["encoderConnected"], out.encoder_connected);
  if (json.contains("encoderProtocol")) fromJsonValue(json["encoderProtocol"], out.encoder_protocol);
  if (json.contains("autoStart")) fromJsonValue(json["autoStart"], out.auto_start);
  if (json.contains("giftCoins")) fromJsonValue(json["giftCoins"], out.gift_coins);
  if (json.contains("giftCount")) fromJsonValue(json["giftCount"], out.gift_count);
  if (json.contains("chatMessageCount")) fromJsonValue(json["chatMessageCount"], out.chat_message_count);
  if (json.contains("newSubscribers")) fromJsonValue(json["newSubscribers"], out.new_subscribers);
  if (json.contains("archiveError")) fromJsonValue(json["archiveError"], out.archive_error);
  if (json.contains("endReason")) fromJsonValue(json["endReason"], out.end_reason);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("giftsAgeRestricted")) fromJsonValue(json["giftsAgeRestricted"], out.gifts_age_restricted);
}
inline bool operator==(const ::tokuly::live::v1::StreamStudioInfo& a, const ::tokuly::live::v1::StreamStudioInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::StreamStudioInfo& a, const ::tokuly::live::v1::StreamStudioInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.thumbnail) obj["thumbnail"] = toJsonValue(*value.thumbnail);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.game.empty()) obj["game"] = toJsonValue(value.game);
  if (value.viewer_count != 0) obj["viewerCount"] = toJsonValue(value.viewer_count);
  if (value.peak_viewer_count != 0) obj["peakViewerCount"] = toJsonValue(value.peak_viewer_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  if (value.low_latency != 0) obj["lowLatency"] = toJsonValue(value.low_latency);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("thumbnail")) fromJsonValue(json["thumbnail"], out.thumbnail);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("game")) fromJsonValue(json["game"], out.game);
  if (json.contains("viewerCount")) fromJsonValue(json["viewerCount"], out.viewer_count);
  if (json.contains("peakViewerCount")) fromJsonValue(json["peakViewerCount"], out.peak_viewer_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
  if (json.contains("lowLatency")) fromJsonValue(json["lowLatency"], out.low_latency);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::live::v1::StreamSummary& a, const ::tokuly::live::v1::StreamSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::StreamSummary& a, const ::tokuly::live::v1::StreamSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::StreamViewerState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.is_owner != 0) obj["isOwner"] = toJsonValue(value.is_owner);
  if (value.is_moderator != 0) obj["isModerator"] = toJsonValue(value.is_moderator);
  if (value.reminder_set != 0) obj["reminderSet"] = toJsonValue(value.reminder_set);
  if (value.subscribed != 0) obj["subscribed"] = toJsonValue(value.subscribed);
  if (value.can_chat != 0) obj["canChat"] = toJsonValue(value.can_chat);
  if (!value.chat_block_reason.empty()) obj["chatBlockReason"] = toJsonValue(value.chat_block_reason);
  if (value.chat_blocked_until.seconds != 0 || value.chat_blocked_until.nanos != 0) obj["chatBlockedUntil"] = toJsonValue(value.chat_blocked_until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::StreamViewerState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("isOwner")) fromJsonValue(json["isOwner"], out.is_owner);
  if (json.contains("isModerator")) fromJsonValue(json["isModerator"], out.is_moderator);
  if (json.contains("reminderSet")) fromJsonValue(json["reminderSet"], out.reminder_set);
  if (json.contains("subscribed")) fromJsonValue(json["subscribed"], out.subscribed);
  if (json.contains("canChat")) fromJsonValue(json["canChat"], out.can_chat);
  if (json.contains("chatBlockReason")) fromJsonValue(json["chatBlockReason"], out.chat_block_reason);
  if (json.contains("chatBlockedUntil")) fromJsonValue(json["chatBlockedUntil"], out.chat_blocked_until);
}
inline bool operator==(const ::tokuly::live::v1::StreamViewerState& a, const ::tokuly::live::v1::StreamViewerState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::StreamViewerState& a, const ::tokuly::live::v1::StreamViewerState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Supporter& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.gift_count != 0) obj["giftCount"] = toJsonValue(value.gift_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Supporter& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("giftCount")) fromJsonValue(json["giftCount"], out.gift_count);
}
inline bool operator==(const ::tokuly::live::v1::Supporter& a, const ::tokuly::live::v1::Supporter& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Supporter& a, const ::tokuly::live::v1::Supporter& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::TagList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::TagList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::live::v1::TagList& a, const ::tokuly::live::v1::TagList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::TagList& a, const ::tokuly::live::v1::TagList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UnpinChatMessageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UnpinChatMessageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
}
inline bool operator==(const ::tokuly::live::v1::UnpinChatMessageRequest& a, const ::tokuly::live::v1::UnpinChatMessageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UnpinChatMessageRequest& a, const ::tokuly::live::v1::UnpinChatMessageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UnpinChatMessageResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UnpinChatMessageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::UnpinChatMessageResponse& a, const ::tokuly::live::v1::UnpinChatMessageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UnpinChatMessageResponse& a, const ::tokuly::live::v1::UnpinChatMessageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UnrestrictChatUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UnrestrictChatUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::live::v1::UnrestrictChatUserRequest& a, const ::tokuly::live::v1::UnrestrictChatUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UnrestrictChatUserRequest& a, const ::tokuly::live::v1::UnrestrictChatUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UnrestrictChatUserResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UnrestrictChatUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::live::v1::UnrestrictChatUserResponse& a, const ::tokuly::live::v1::UnrestrictChatUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UnrestrictChatUserResponse& a, const ::tokuly::live::v1::UnrestrictChatUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateChatSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.chat) obj["chat"] = toJsonValue(*value.chat);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateChatSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("chat")) fromJsonValue(json["chat"], out.chat);
}
inline bool operator==(const ::tokuly::live::v1::UpdateChatSettingsRequest& a, const ::tokuly::live::v1::UpdateChatSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UpdateChatSettingsRequest& a, const ::tokuly::live::v1::UpdateChatSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateChatSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.chat) obj["chat"] = toJsonValue(*value.chat);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateChatSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("chat")) fromJsonValue(json["chat"], out.chat);
}
inline bool operator==(const ::tokuly::live::v1::UpdateChatSettingsResponse& a, const ::tokuly::live::v1::UpdateChatSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UpdateChatSettingsResponse& a, const ::tokuly::live::v1::UpdateChatSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
}
inline bool operator==(const ::tokuly::live::v1::UpdateClipRequest& a, const ::tokuly::live::v1::UpdateClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UpdateClipRequest& a, const ::tokuly::live::v1::UpdateClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateClipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clip) obj["clip"] = toJsonValue(*value.clip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clip")) fromJsonValue(json["clip"], out.clip);
}
inline bool operator==(const ::tokuly::live::v1::UpdateClipResponse& a, const ::tokuly::live::v1::UpdateClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UpdateClipResponse& a, const ::tokuly::live::v1::UpdateClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateOverlayRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.overlay_id.empty()) obj["overlayId"] = toJsonValue(value.overlay_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.preset) obj["preset"] = toJsonValue(*value.preset);
  if (value.custom_css) obj["customCss"] = toJsonValue(*value.custom_css);
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  if (value.reset_goal != 0) obj["resetGoal"] = toJsonValue(value.reset_goal);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateOverlayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlayId")) fromJsonValue(json["overlayId"], out.overlay_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("preset")) fromJsonValue(json["preset"], out.preset);
  if (json.contains("customCss")) fromJsonValue(json["customCss"], out.custom_css);
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
  if (json.contains("resetGoal")) fromJsonValue(json["resetGoal"], out.reset_goal);
}
inline bool operator==(const ::tokuly::live::v1::UpdateOverlayRequest& a, const ::tokuly::live::v1::UpdateOverlayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UpdateOverlayRequest& a, const ::tokuly::live::v1::UpdateOverlayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateOverlayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.overlay) obj["overlay"] = toJsonValue(*value.overlay);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateOverlayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("overlay")) fromJsonValue(json["overlay"], out.overlay);
}
inline bool operator==(const ::tokuly::live::v1::UpdateOverlayResponse& a, const ::tokuly::live::v1::UpdateOverlayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UpdateOverlayResponse& a, const ::tokuly::live::v1::UpdateOverlayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateStreamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stream_id.empty()) obj["streamId"] = toJsonValue(value.stream_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.tags) obj["tags"] = toJsonValue(*value.tags);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (value.game) obj["game"] = toJsonValue(*value.game);
  if (value.thumbnail_asset_id) obj["thumbnailAssetId"] = toJsonValue(*value.thumbnail_asset_id);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  if (value.clear_schedule != 0) obj["clearSchedule"] = toJsonValue(value.clear_schedule);
  if (value.low_latency) obj["lowLatency"] = toJsonValue(*value.low_latency);
  if (value.dvr_enabled) obj["dvrEnabled"] = toJsonValue(*value.dvr_enabled);
  if (value.auto_archive) obj["autoArchive"] = toJsonValue(*value.auto_archive);
  if (value.auto_start) obj["autoStart"] = toJsonValue(*value.auto_start);
  if (value.gifts_enabled) obj["giftsEnabled"] = toJsonValue(*value.gifts_enabled);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateStreamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streamId")) fromJsonValue(json["streamId"], out.stream_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("game")) fromJsonValue(json["game"], out.game);
  if (json.contains("thumbnailAssetId")) fromJsonValue(json["thumbnailAssetId"], out.thumbnail_asset_id);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
  if (json.contains("clearSchedule")) fromJsonValue(json["clearSchedule"], out.clear_schedule);
  if (json.contains("lowLatency")) fromJsonValue(json["lowLatency"], out.low_latency);
  if (json.contains("dvrEnabled")) fromJsonValue(json["dvrEnabled"], out.dvr_enabled);
  if (json.contains("autoArchive")) fromJsonValue(json["autoArchive"], out.auto_archive);
  if (json.contains("autoStart")) fromJsonValue(json["autoStart"], out.auto_start);
  if (json.contains("giftsEnabled")) fromJsonValue(json["giftsEnabled"], out.gifts_enabled);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
}
inline bool operator==(const ::tokuly::live::v1::UpdateStreamRequest& a, const ::tokuly::live::v1::UpdateStreamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UpdateStreamRequest& a, const ::tokuly::live::v1::UpdateStreamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::UpdateStreamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.stream) obj["stream"] = toJsonValue(*value.stream);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::UpdateStreamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stream")) fromJsonValue(json["stream"], out.stream);
}
inline bool operator==(const ::tokuly::live::v1::UpdateStreamResponse& a, const ::tokuly::live::v1::UpdateStreamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::UpdateStreamResponse& a, const ::tokuly::live::v1::UpdateStreamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::Viewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.last_seen_at.seconds != 0 || value.last_seen_at.nanos != 0) obj["lastSeenAt"] = toJsonValue(value.last_seen_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::Viewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("lastSeenAt")) fromJsonValue(json["lastSeenAt"], out.last_seen_at);
}
inline bool operator==(const ::tokuly::live::v1::Viewer& a, const ::tokuly::live::v1::Viewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::Viewer& a, const ::tokuly::live::v1::Viewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::ViewerSample& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.at.seconds != 0 || value.at.nanos != 0) obj["at"] = toJsonValue(value.at);
  if (value.viewers != 0) obj["viewers"] = toJsonValue(value.viewers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::ViewerSample& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("at")) fromJsonValue(json["at"], out.at);
  if (json.contains("viewers")) fromJsonValue(json["viewers"], out.viewers);
}
inline bool operator==(const ::tokuly::live::v1::ViewerSample& a, const ::tokuly::live::v1::ViewerSample& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::ViewerSample& a, const ::tokuly::live::v1::ViewerSample& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::VotePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (value.option != 0) obj["option"] = toJsonValue(value.option);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::VotePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("option")) fromJsonValue(json["option"], out.option);
}
inline bool operator==(const ::tokuly::live::v1::VotePollRequest& a, const ::tokuly::live::v1::VotePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::VotePollRequest& a, const ::tokuly::live::v1::VotePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::live::v1::VotePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::live::v1::VotePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::live::v1::VotePollResponse& a, const ::tokuly::live::v1::VotePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::live::v1::VotePollResponse& a, const ::tokuly::live::v1::VotePollResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace live
}  // namespace tokuly

