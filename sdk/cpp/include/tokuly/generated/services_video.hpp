// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/video/v1/video.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_video.hpp"

namespace tokuly {
namespace video {
namespace v1 {
// tokuly.video.v1.ChannelService — 14 RPCs.
class ChannelServiceClient {
 public:
  explicit ChannelServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.video.v1.ChannelService"; }

  ::tokuly::video::v1::CreateChannelResponse createChannel(const ::tokuly::video::v1::CreateChannelRequest& request) {
    return client_.call<::tokuly::video::v1::CreateChannelRequest, ::tokuly::video::v1::CreateChannelResponse>("/tokuly.video.v1.ChannelService/CreateChannel", request);
  }
  ::tokuly::video::v1::UpdateChannelResponse updateChannel(const ::tokuly::video::v1::UpdateChannelRequest& request) {
    return client_.call<::tokuly::video::v1::UpdateChannelRequest, ::tokuly::video::v1::UpdateChannelResponse>("/tokuly.video.v1.ChannelService/UpdateChannel", request);
  }
  ::tokuly::video::v1::DeleteChannelResponse deleteChannel(const ::tokuly::video::v1::DeleteChannelRequest& request) {
    return client_.call<::tokuly::video::v1::DeleteChannelRequest, ::tokuly::video::v1::DeleteChannelResponse>("/tokuly.video.v1.ChannelService/DeleteChannel", request);
  }
  ::tokuly::video::v1::ListMyChannelsResponse listMyChannels(const ::tokuly::video::v1::ListMyChannelsRequest& request) {
    return client_.call<::tokuly::video::v1::ListMyChannelsRequest, ::tokuly::video::v1::ListMyChannelsResponse>("/tokuly.video.v1.ChannelService/ListMyChannels", request);
  }
  ::tokuly::video::v1::SetDefaultChannelResponse setDefaultChannel(const ::tokuly::video::v1::SetDefaultChannelRequest& request) {
    return client_.call<::tokuly::video::v1::SetDefaultChannelRequest, ::tokuly::video::v1::SetDefaultChannelResponse>("/tokuly.video.v1.ChannelService/SetDefaultChannel", request);
  }
  ::tokuly::video::v1::CheckChannelHandleResponse checkChannelHandle(const ::tokuly::video::v1::CheckChannelHandleRequest& request) {
    return client_.call<::tokuly::video::v1::CheckChannelHandleRequest, ::tokuly::video::v1::CheckChannelHandleResponse>("/tokuly.video.v1.ChannelService/CheckChannelHandle", request);
  }
  ::tokuly::video::v1::GetChannelResponse getChannel(const ::tokuly::video::v1::GetChannelRequest& request) {
    return client_.call<::tokuly::video::v1::GetChannelRequest, ::tokuly::video::v1::GetChannelResponse>("/tokuly.video.v1.ChannelService/GetChannel", request);
  }
  ::tokuly::video::v1::GetChannelPageResponse getChannelPage(const ::tokuly::video::v1::GetChannelPageRequest& request) {
    return client_.call<::tokuly::video::v1::GetChannelPageRequest, ::tokuly::video::v1::GetChannelPageResponse>("/tokuly.video.v1.ChannelService/GetChannelPage", request);
  }
  ::tokuly::video::v1::ListChannelVideosResponse listChannelVideos(const ::tokuly::video::v1::ListChannelVideosRequest& request) {
    return client_.call<::tokuly::video::v1::ListChannelVideosRequest, ::tokuly::video::v1::ListChannelVideosResponse>("/tokuly.video.v1.ChannelService/ListChannelVideos", request);
  }
  ::tokuly::video::v1::SubscribeResponse subscribe(const ::tokuly::video::v1::SubscribeRequest& request) {
    return client_.call<::tokuly::video::v1::SubscribeRequest, ::tokuly::video::v1::SubscribeResponse>("/tokuly.video.v1.ChannelService/Subscribe", request);
  }
  ::tokuly::video::v1::UnsubscribeResponse unsubscribe(const ::tokuly::video::v1::UnsubscribeRequest& request) {
    return client_.call<::tokuly::video::v1::UnsubscribeRequest, ::tokuly::video::v1::UnsubscribeResponse>("/tokuly.video.v1.ChannelService/Unsubscribe", request);
  }
  ::tokuly::video::v1::ListSubscriptionsResponse listSubscriptions(const ::tokuly::video::v1::ListSubscriptionsRequest& request) {
    return client_.call<::tokuly::video::v1::ListSubscriptionsRequest, ::tokuly::video::v1::ListSubscriptionsResponse>("/tokuly.video.v1.ChannelService/ListSubscriptions", request);
  }
  ::tokuly::video::v1::ListSubscribersResponse listSubscribers(const ::tokuly::video::v1::ListSubscribersRequest& request) {
    return client_.call<::tokuly::video::v1::ListSubscribersRequest, ::tokuly::video::v1::ListSubscribersResponse>("/tokuly.video.v1.ChannelService/ListSubscribers", request);
  }
  ::tokuly::video::v1::ListRecommendedChannelsResponse listRecommendedChannels(const ::tokuly::video::v1::ListRecommendedChannelsRequest& request) {
    return client_.call<::tokuly::video::v1::ListRecommendedChannelsRequest, ::tokuly::video::v1::ListRecommendedChannelsResponse>("/tokuly.video.v1.ChannelService/ListRecommendedChannels", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace video
}  // namespace tokuly

namespace tokuly {
namespace video {
namespace v1 {
// tokuly.video.v1.PlaybackService — 7 RPCs.
class PlaybackServiceClient {
 public:
  explicit PlaybackServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.video.v1.PlaybackService"; }

  ::tokuly::video::v1::StartPlaybackResponse startPlayback(const ::tokuly::video::v1::StartPlaybackRequest& request) {
    return client_.call<::tokuly::video::v1::StartPlaybackRequest, ::tokuly::video::v1::StartPlaybackResponse>("/tokuly.video.v1.PlaybackService/StartPlayback", request);
  }
  ::tokuly::video::v1::ReportPlaybackResponse reportPlayback(const ::tokuly::video::v1::ReportPlaybackRequest& request) {
    return client_.call<::tokuly::video::v1::ReportPlaybackRequest, ::tokuly::video::v1::ReportPlaybackResponse>("/tokuly.video.v1.PlaybackService/ReportPlayback", request);
  }
  ::tokuly::video::v1::ListWatchHistoryResponse listWatchHistory(const ::tokuly::video::v1::ListWatchHistoryRequest& request) {
    return client_.call<::tokuly::video::v1::ListWatchHistoryRequest, ::tokuly::video::v1::ListWatchHistoryResponse>("/tokuly.video.v1.PlaybackService/ListWatchHistory", request);
  }
  ::tokuly::video::v1::RemoveWatchHistoryItemResponse removeWatchHistoryItem(const ::tokuly::video::v1::RemoveWatchHistoryItemRequest& request) {
    return client_.call<::tokuly::video::v1::RemoveWatchHistoryItemRequest, ::tokuly::video::v1::RemoveWatchHistoryItemResponse>("/tokuly.video.v1.PlaybackService/RemoveWatchHistoryItem", request);
  }
  ::tokuly::video::v1::ClearWatchHistoryResponse clearWatchHistory(const ::tokuly::video::v1::ClearWatchHistoryRequest& request) {
    return client_.call<::tokuly::video::v1::ClearWatchHistoryRequest, ::tokuly::video::v1::ClearWatchHistoryResponse>("/tokuly.video.v1.PlaybackService/ClearWatchHistory", request);
  }
  ::tokuly::video::v1::GetWatchHistorySettingsResponse getWatchHistorySettings(const ::tokuly::video::v1::GetWatchHistorySettingsRequest& request) {
    return client_.call<::tokuly::video::v1::GetWatchHistorySettingsRequest, ::tokuly::video::v1::GetWatchHistorySettingsResponse>("/tokuly.video.v1.PlaybackService/GetWatchHistorySettings", request);
  }
  ::tokuly::video::v1::SetWatchHistoryPausedResponse setWatchHistoryPaused(const ::tokuly::video::v1::SetWatchHistoryPausedRequest& request) {
    return client_.call<::tokuly::video::v1::SetWatchHistoryPausedRequest, ::tokuly::video::v1::SetWatchHistoryPausedResponse>("/tokuly.video.v1.PlaybackService/SetWatchHistoryPaused", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace video
}  // namespace tokuly

namespace tokuly {
namespace video {
namespace v1 {
// tokuly.video.v1.PlaylistService — 10 RPCs.
class PlaylistServiceClient {
 public:
  explicit PlaylistServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.video.v1.PlaylistService"; }

  ::tokuly::video::v1::CreatePlaylistResponse createPlaylist(const ::tokuly::video::v1::CreatePlaylistRequest& request) {
    return client_.call<::tokuly::video::v1::CreatePlaylistRequest, ::tokuly::video::v1::CreatePlaylistResponse>("/tokuly.video.v1.PlaylistService/CreatePlaylist", request);
  }
  ::tokuly::video::v1::UpdatePlaylistResponse updatePlaylist(const ::tokuly::video::v1::UpdatePlaylistRequest& request) {
    return client_.call<::tokuly::video::v1::UpdatePlaylistRequest, ::tokuly::video::v1::UpdatePlaylistResponse>("/tokuly.video.v1.PlaylistService/UpdatePlaylist", request);
  }
  ::tokuly::video::v1::DeletePlaylistResponse deletePlaylist(const ::tokuly::video::v1::DeletePlaylistRequest& request) {
    return client_.call<::tokuly::video::v1::DeletePlaylistRequest, ::tokuly::video::v1::DeletePlaylistResponse>("/tokuly.video.v1.PlaylistService/DeletePlaylist", request);
  }
  ::tokuly::video::v1::GetPlaylistResponse getPlaylist(const ::tokuly::video::v1::GetPlaylistRequest& request) {
    return client_.call<::tokuly::video::v1::GetPlaylistRequest, ::tokuly::video::v1::GetPlaylistResponse>("/tokuly.video.v1.PlaylistService/GetPlaylist", request);
  }
  ::tokuly::video::v1::ListMyPlaylistsResponse listMyPlaylists(const ::tokuly::video::v1::ListMyPlaylistsRequest& request) {
    return client_.call<::tokuly::video::v1::ListMyPlaylistsRequest, ::tokuly::video::v1::ListMyPlaylistsResponse>("/tokuly.video.v1.PlaylistService/ListMyPlaylists", request);
  }
  ::tokuly::video::v1::ListChannelPlaylistsResponse listChannelPlaylists(const ::tokuly::video::v1::ListChannelPlaylistsRequest& request) {
    return client_.call<::tokuly::video::v1::ListChannelPlaylistsRequest, ::tokuly::video::v1::ListChannelPlaylistsResponse>("/tokuly.video.v1.PlaylistService/ListChannelPlaylists", request);
  }
  ::tokuly::video::v1::ListPlaylistItemsResponse listPlaylistItems(const ::tokuly::video::v1::ListPlaylistItemsRequest& request) {
    return client_.call<::tokuly::video::v1::ListPlaylistItemsRequest, ::tokuly::video::v1::ListPlaylistItemsResponse>("/tokuly.video.v1.PlaylistService/ListPlaylistItems", request);
  }
  ::tokuly::video::v1::AddPlaylistItemResponse addPlaylistItem(const ::tokuly::video::v1::AddPlaylistItemRequest& request) {
    return client_.call<::tokuly::video::v1::AddPlaylistItemRequest, ::tokuly::video::v1::AddPlaylistItemResponse>("/tokuly.video.v1.PlaylistService/AddPlaylistItem", request);
  }
  ::tokuly::video::v1::RemovePlaylistItemResponse removePlaylistItem(const ::tokuly::video::v1::RemovePlaylistItemRequest& request) {
    return client_.call<::tokuly::video::v1::RemovePlaylistItemRequest, ::tokuly::video::v1::RemovePlaylistItemResponse>("/tokuly.video.v1.PlaylistService/RemovePlaylistItem", request);
  }
  ::tokuly::video::v1::MovePlaylistItemResponse movePlaylistItem(const ::tokuly::video::v1::MovePlaylistItemRequest& request) {
    return client_.call<::tokuly::video::v1::MovePlaylistItemRequest, ::tokuly::video::v1::MovePlaylistItemResponse>("/tokuly.video.v1.PlaylistService/MovePlaylistItem", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace video
}  // namespace tokuly

namespace tokuly {
namespace video {
namespace v1 {
// tokuly.video.v1.StudioAnalyticsService — 3 RPCs.
class StudioAnalyticsServiceClient {
 public:
  explicit StudioAnalyticsServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.video.v1.StudioAnalyticsService"; }

  ::tokuly::video::v1::GetChannelAnalyticsResponse getChannelAnalytics(const ::tokuly::video::v1::GetChannelAnalyticsRequest& request) {
    return client_.call<::tokuly::video::v1::GetChannelAnalyticsRequest, ::tokuly::video::v1::GetChannelAnalyticsResponse>("/tokuly.video.v1.StudioAnalyticsService/GetChannelAnalytics", request);
  }
  ::tokuly::video::v1::GetVideoAnalyticsResponse getVideoAnalytics(const ::tokuly::video::v1::GetVideoAnalyticsRequest& request) {
    return client_.call<::tokuly::video::v1::GetVideoAnalyticsRequest, ::tokuly::video::v1::GetVideoAnalyticsResponse>("/tokuly.video.v1.StudioAnalyticsService/GetVideoAnalytics", request);
  }
  ::tokuly::video::v1::GetRealtimeAnalyticsResponse getRealtimeAnalytics(const ::tokuly::video::v1::GetRealtimeAnalyticsRequest& request) {
    return client_.call<::tokuly::video::v1::GetRealtimeAnalyticsRequest, ::tokuly::video::v1::GetRealtimeAnalyticsResponse>("/tokuly.video.v1.StudioAnalyticsService/GetRealtimeAnalytics", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace video
}  // namespace tokuly

namespace tokuly {
namespace video {
namespace v1 {
// tokuly.video.v1.VideoFeedService — 6 RPCs.
class VideoFeedServiceClient {
 public:
  explicit VideoFeedServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.video.v1.VideoFeedService"; }

  ::tokuly::video::v1::GetHomeFeedResponse getHomeFeed(const ::tokuly::video::v1::GetHomeFeedRequest& request) {
    return client_.call<::tokuly::video::v1::GetHomeFeedRequest, ::tokuly::video::v1::GetHomeFeedResponse>("/tokuly.video.v1.VideoFeedService/GetHomeFeed", request);
  }
  ::tokuly::video::v1::GetSubscriptionsFeedResponse getSubscriptionsFeed(const ::tokuly::video::v1::GetSubscriptionsFeedRequest& request) {
    return client_.call<::tokuly::video::v1::GetSubscriptionsFeedRequest, ::tokuly::video::v1::GetSubscriptionsFeedResponse>("/tokuly.video.v1.VideoFeedService/GetSubscriptionsFeed", request);
  }
  ::tokuly::video::v1::ListTrendingResponse listTrending(const ::tokuly::video::v1::ListTrendingRequest& request) {
    return client_.call<::tokuly::video::v1::ListTrendingRequest, ::tokuly::video::v1::ListTrendingResponse>("/tokuly.video.v1.VideoFeedService/ListTrending", request);
  }
  ::tokuly::video::v1::ListRelatedVideosResponse listRelatedVideos(const ::tokuly::video::v1::ListRelatedVideosRequest& request) {
    return client_.call<::tokuly::video::v1::ListRelatedVideosRequest, ::tokuly::video::v1::ListRelatedVideosResponse>("/tokuly.video.v1.VideoFeedService/ListRelatedVideos", request);
  }
  ::tokuly::video::v1::MarkNotInterestedResponse markNotInterested(const ::tokuly::video::v1::MarkNotInterestedRequest& request) {
    return client_.call<::tokuly::video::v1::MarkNotInterestedRequest, ::tokuly::video::v1::MarkNotInterestedResponse>("/tokuly.video.v1.VideoFeedService/MarkNotInterested", request);
  }
  ::tokuly::video::v1::UndoNotInterestedResponse undoNotInterested(const ::tokuly::video::v1::UndoNotInterestedRequest& request) {
    return client_.call<::tokuly::video::v1::UndoNotInterestedRequest, ::tokuly::video::v1::UndoNotInterestedResponse>("/tokuly.video.v1.VideoFeedService/UndoNotInterested", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace video
}  // namespace tokuly

namespace tokuly {
namespace video {
namespace v1 {
// tokuly.video.v1.VideoService — 14 RPCs.
class VideoServiceClient {
 public:
  explicit VideoServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.video.v1.VideoService"; }

  ::tokuly::video::v1::CreateVideoResponse createVideo(const ::tokuly::video::v1::CreateVideoRequest& request) {
    return client_.call<::tokuly::video::v1::CreateVideoRequest, ::tokuly::video::v1::CreateVideoResponse>("/tokuly.video.v1.VideoService/CreateVideo", request);
  }
  ::tokuly::video::v1::UpdateVideoResponse updateVideo(const ::tokuly::video::v1::UpdateVideoRequest& request) {
    return client_.call<::tokuly::video::v1::UpdateVideoRequest, ::tokuly::video::v1::UpdateVideoResponse>("/tokuly.video.v1.VideoService/UpdateVideo", request);
  }
  ::tokuly::video::v1::PublishVideoResponse publishVideo(const ::tokuly::video::v1::PublishVideoRequest& request) {
    return client_.call<::tokuly::video::v1::PublishVideoRequest, ::tokuly::video::v1::PublishVideoResponse>("/tokuly.video.v1.VideoService/PublishVideo", request);
  }
  ::tokuly::video::v1::UnpublishVideoResponse unpublishVideo(const ::tokuly::video::v1::UnpublishVideoRequest& request) {
    return client_.call<::tokuly::video::v1::UnpublishVideoRequest, ::tokuly::video::v1::UnpublishVideoResponse>("/tokuly.video.v1.VideoService/UnpublishVideo", request);
  }
  ::tokuly::video::v1::DeleteVideoResponse deleteVideo(const ::tokuly::video::v1::DeleteVideoRequest& request) {
    return client_.call<::tokuly::video::v1::DeleteVideoRequest, ::tokuly::video::v1::DeleteVideoResponse>("/tokuly.video.v1.VideoService/DeleteVideo", request);
  }
  ::tokuly::video::v1::GetVideoResponse getVideo(const ::tokuly::video::v1::GetVideoRequest& request) {
    return client_.call<::tokuly::video::v1::GetVideoRequest, ::tokuly::video::v1::GetVideoResponse>("/tokuly.video.v1.VideoService/GetVideo", request);
  }
  ::tokuly::video::v1::BatchGetVideosResponse batchGetVideos(const ::tokuly::video::v1::BatchGetVideosRequest& request) {
    return client_.call<::tokuly::video::v1::BatchGetVideosRequest, ::tokuly::video::v1::BatchGetVideosResponse>("/tokuly.video.v1.VideoService/BatchGetVideos", request);
  }
  ::tokuly::video::v1::ListStudioVideosResponse listStudioVideos(const ::tokuly::video::v1::ListStudioVideosRequest& request) {
    return client_.call<::tokuly::video::v1::ListStudioVideosRequest, ::tokuly::video::v1::ListStudioVideosResponse>("/tokuly.video.v1.VideoService/ListStudioVideos", request);
  }
  ::tokuly::video::v1::RateVideoResponse rateVideo(const ::tokuly::video::v1::RateVideoRequest& request) {
    return client_.call<::tokuly::video::v1::RateVideoRequest, ::tokuly::video::v1::RateVideoResponse>("/tokuly.video.v1.VideoService/RateVideo", request);
  }
  ::tokuly::video::v1::SuggestGamesResponse suggestGames(const ::tokuly::video::v1::SuggestGamesRequest& request) {
    return client_.call<::tokuly::video::v1::SuggestGamesRequest, ::tokuly::video::v1::SuggestGamesResponse>("/tokuly.video.v1.VideoService/SuggestGames", request);
  }
  ::tokuly::video::v1::AddSubtitleResponse addSubtitle(const ::tokuly::video::v1::AddSubtitleRequest& request) {
    return client_.call<::tokuly::video::v1::AddSubtitleRequest, ::tokuly::video::v1::AddSubtitleResponse>("/tokuly.video.v1.VideoService/AddSubtitle", request);
  }
  ::tokuly::video::v1::UpdateSubtitleResponse updateSubtitle(const ::tokuly::video::v1::UpdateSubtitleRequest& request) {
    return client_.call<::tokuly::video::v1::UpdateSubtitleRequest, ::tokuly::video::v1::UpdateSubtitleResponse>("/tokuly.video.v1.VideoService/UpdateSubtitle", request);
  }
  ::tokuly::video::v1::DeleteSubtitleResponse deleteSubtitle(const ::tokuly::video::v1::DeleteSubtitleRequest& request) {
    return client_.call<::tokuly::video::v1::DeleteSubtitleRequest, ::tokuly::video::v1::DeleteSubtitleResponse>("/tokuly.video.v1.VideoService/DeleteSubtitle", request);
  }
  ::tokuly::video::v1::ListSubtitlesResponse listSubtitles(const ::tokuly::video::v1::ListSubtitlesRequest& request) {
    return client_.call<::tokuly::video::v1::ListSubtitlesRequest, ::tokuly::video::v1::ListSubtitlesResponse>("/tokuly.video.v1.VideoService/ListSubtitles", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace video
}  // namespace tokuly

namespace tokuly {
namespace video {
namespace v1 {
// tokuly.video.v1.WatchPartyService — 14 RPCs.
class WatchPartyServiceClient {
 public:
  explicit WatchPartyServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.video.v1.WatchPartyService"; }

  ::tokuly::video::v1::CreatePartyResponse createParty(const ::tokuly::video::v1::CreatePartyRequest& request) {
    return client_.call<::tokuly::video::v1::CreatePartyRequest, ::tokuly::video::v1::CreatePartyResponse>("/tokuly.video.v1.WatchPartyService/CreateParty", request);
  }
  ::tokuly::video::v1::PreviewPartyResponse previewParty(const ::tokuly::video::v1::PreviewPartyRequest& request) {
    return client_.call<::tokuly::video::v1::PreviewPartyRequest, ::tokuly::video::v1::PreviewPartyResponse>("/tokuly.video.v1.WatchPartyService/PreviewParty", request);
  }
  ::tokuly::video::v1::JoinPartyResponse joinParty(const ::tokuly::video::v1::JoinPartyRequest& request) {
    return client_.call<::tokuly::video::v1::JoinPartyRequest, ::tokuly::video::v1::JoinPartyResponse>("/tokuly.video.v1.WatchPartyService/JoinParty", request);
  }
  ::tokuly::video::v1::GetPartyResponse getParty(const ::tokuly::video::v1::GetPartyRequest& request) {
    return client_.call<::tokuly::video::v1::GetPartyRequest, ::tokuly::video::v1::GetPartyResponse>("/tokuly.video.v1.WatchPartyService/GetParty", request);
  }
  ::tokuly::video::v1::HeartbeatPartyResponse heartbeatParty(const ::tokuly::video::v1::HeartbeatPartyRequest& request) {
    return client_.call<::tokuly::video::v1::HeartbeatPartyRequest, ::tokuly::video::v1::HeartbeatPartyResponse>("/tokuly.video.v1.WatchPartyService/HeartbeatParty", request);
  }
  ::tokuly::video::v1::LeavePartyResponse leaveParty(const ::tokuly::video::v1::LeavePartyRequest& request) {
    return client_.call<::tokuly::video::v1::LeavePartyRequest, ::tokuly::video::v1::LeavePartyResponse>("/tokuly.video.v1.WatchPartyService/LeaveParty", request);
  }
  ::tokuly::video::v1::SetPartyPlaybackResponse setPartyPlayback(const ::tokuly::video::v1::SetPartyPlaybackRequest& request) {
    return client_.call<::tokuly::video::v1::SetPartyPlaybackRequest, ::tokuly::video::v1::SetPartyPlaybackResponse>("/tokuly.video.v1.WatchPartyService/SetPartyPlayback", request);
  }
  ::tokuly::video::v1::SetPartyVideoResponse setPartyVideo(const ::tokuly::video::v1::SetPartyVideoRequest& request) {
    return client_.call<::tokuly::video::v1::SetPartyVideoRequest, ::tokuly::video::v1::SetPartyVideoResponse>("/tokuly.video.v1.WatchPartyService/SetPartyVideo", request);
  }
  ::tokuly::video::v1::SetPartyMemberRoleResponse setPartyMemberRole(const ::tokuly::video::v1::SetPartyMemberRoleRequest& request) {
    return client_.call<::tokuly::video::v1::SetPartyMemberRoleRequest, ::tokuly::video::v1::SetPartyMemberRoleResponse>("/tokuly.video.v1.WatchPartyService/SetPartyMemberRole", request);
  }
  ::tokuly::video::v1::RemovePartyMemberResponse removePartyMember(const ::tokuly::video::v1::RemovePartyMemberRequest& request) {
    return client_.call<::tokuly::video::v1::RemovePartyMemberRequest, ::tokuly::video::v1::RemovePartyMemberResponse>("/tokuly.video.v1.WatchPartyService/RemovePartyMember", request);
  }
  ::tokuly::video::v1::UpdatePartyResponse updateParty(const ::tokuly::video::v1::UpdatePartyRequest& request) {
    return client_.call<::tokuly::video::v1::UpdatePartyRequest, ::tokuly::video::v1::UpdatePartyResponse>("/tokuly.video.v1.WatchPartyService/UpdateParty", request);
  }
  ::tokuly::video::v1::SendPartyMessageResponse sendPartyMessage(const ::tokuly::video::v1::SendPartyMessageRequest& request) {
    return client_.call<::tokuly::video::v1::SendPartyMessageRequest, ::tokuly::video::v1::SendPartyMessageResponse>("/tokuly.video.v1.WatchPartyService/SendPartyMessage", request);
  }
  ::tokuly::video::v1::InviteToPartyResponse inviteToParty(const ::tokuly::video::v1::InviteToPartyRequest& request) {
    return client_.call<::tokuly::video::v1::InviteToPartyRequest, ::tokuly::video::v1::InviteToPartyResponse>("/tokuly.video.v1.WatchPartyService/InviteToParty", request);
  }
  ::tokuly::video::v1::EndPartyResponse endParty(const ::tokuly::video::v1::EndPartyRequest& request) {
    return client_.call<::tokuly::video::v1::EndPartyRequest, ::tokuly::video::v1::EndPartyResponse>("/tokuly.video.v1.WatchPartyService/EndParty", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace video
}  // namespace tokuly

