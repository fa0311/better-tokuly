// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/live/v1/live.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_live.hpp"

namespace tokuly {
namespace live {
namespace v1 {
// tokuly.live.v1.ClipService — 5 RPCs.
class ClipServiceClient {
 public:
  explicit ClipServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.live.v1.ClipService"; }

  ::tokuly::live::v1::CreateClipResponse createClip(const ::tokuly::live::v1::CreateClipRequest& request) {
    return client_.call<::tokuly::live::v1::CreateClipRequest, ::tokuly::live::v1::CreateClipResponse>("/tokuly.live.v1.ClipService/CreateClip", request);
  }
  ::tokuly::live::v1::GetClipResponse getClip(const ::tokuly::live::v1::GetClipRequest& request) {
    return client_.call<::tokuly::live::v1::GetClipRequest, ::tokuly::live::v1::GetClipResponse>("/tokuly.live.v1.ClipService/GetClip", request);
  }
  ::tokuly::live::v1::UpdateClipResponse updateClip(const ::tokuly::live::v1::UpdateClipRequest& request) {
    return client_.call<::tokuly::live::v1::UpdateClipRequest, ::tokuly::live::v1::UpdateClipResponse>("/tokuly.live.v1.ClipService/UpdateClip", request);
  }
  ::tokuly::live::v1::DeleteClipResponse deleteClip(const ::tokuly::live::v1::DeleteClipRequest& request) {
    return client_.call<::tokuly::live::v1::DeleteClipRequest, ::tokuly::live::v1::DeleteClipResponse>("/tokuly.live.v1.ClipService/DeleteClip", request);
  }
  ::tokuly::live::v1::ListClipsResponse listClips(const ::tokuly::live::v1::ListClipsRequest& request) {
    return client_.call<::tokuly::live::v1::ListClipsRequest, ::tokuly::live::v1::ListClipsResponse>("/tokuly.live.v1.ClipService/ListClips", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace live
}  // namespace tokuly

namespace tokuly {
namespace live {
namespace v1 {
// tokuly.live.v1.LiveAnalyticsService — 3 RPCs.
class LiveAnalyticsServiceClient {
 public:
  explicit LiveAnalyticsServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.live.v1.LiveAnalyticsService"; }

  ::tokuly::live::v1::GetRealtimeStatsResponse getRealtimeStats(const ::tokuly::live::v1::GetRealtimeStatsRequest& request) {
    return client_.call<::tokuly::live::v1::GetRealtimeStatsRequest, ::tokuly::live::v1::GetRealtimeStatsResponse>("/tokuly.live.v1.LiveAnalyticsService/GetRealtimeStats", request);
  }
  ::tokuly::live::v1::GetStreamAnalyticsResponse getStreamAnalytics(const ::tokuly::live::v1::GetStreamAnalyticsRequest& request) {
    return client_.call<::tokuly::live::v1::GetStreamAnalyticsRequest, ::tokuly::live::v1::GetStreamAnalyticsResponse>("/tokuly.live.v1.LiveAnalyticsService/GetStreamAnalytics", request);
  }
  ::tokuly::live::v1::ListStreamReportsResponse listStreamReports(const ::tokuly::live::v1::ListStreamReportsRequest& request) {
    return client_.call<::tokuly::live::v1::ListStreamReportsRequest, ::tokuly::live::v1::ListStreamReportsResponse>("/tokuly.live.v1.LiveAnalyticsService/ListStreamReports", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace live
}  // namespace tokuly

namespace tokuly {
namespace live {
namespace v1 {
// tokuly.live.v1.LiveChatService — 15 RPCs.
class LiveChatServiceClient {
 public:
  explicit LiveChatServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.live.v1.LiveChatService"; }

  ::tokuly::live::v1::SendChatMessageResponse sendChatMessage(const ::tokuly::live::v1::SendChatMessageRequest& request) {
    return client_.call<::tokuly::live::v1::SendChatMessageRequest, ::tokuly::live::v1::SendChatMessageResponse>("/tokuly.live.v1.LiveChatService/SendChatMessage", request);
  }
  ::tokuly::live::v1::ListChatMessagesResponse listChatMessages(const ::tokuly::live::v1::ListChatMessagesRequest& request) {
    return client_.call<::tokuly::live::v1::ListChatMessagesRequest, ::tokuly::live::v1::ListChatMessagesResponse>("/tokuly.live.v1.LiveChatService/ListChatMessages", request);
  }
  ::tokuly::live::v1::ListChatReplayResponse listChatReplay(const ::tokuly::live::v1::ListChatReplayRequest& request) {
    return client_.call<::tokuly::live::v1::ListChatReplayRequest, ::tokuly::live::v1::ListChatReplayResponse>("/tokuly.live.v1.LiveChatService/ListChatReplay", request);
  }
  ::tokuly::live::v1::DeleteChatMessageResponse deleteChatMessage(const ::tokuly::live::v1::DeleteChatMessageRequest& request) {
    return client_.call<::tokuly::live::v1::DeleteChatMessageRequest, ::tokuly::live::v1::DeleteChatMessageResponse>("/tokuly.live.v1.LiveChatService/DeleteChatMessage", request);
  }
  ::tokuly::live::v1::PinChatMessageResponse pinChatMessage(const ::tokuly::live::v1::PinChatMessageRequest& request) {
    return client_.call<::tokuly::live::v1::PinChatMessageRequest, ::tokuly::live::v1::PinChatMessageResponse>("/tokuly.live.v1.LiveChatService/PinChatMessage", request);
  }
  ::tokuly::live::v1::UnpinChatMessageResponse unpinChatMessage(const ::tokuly::live::v1::UnpinChatMessageRequest& request) {
    return client_.call<::tokuly::live::v1::UnpinChatMessageRequest, ::tokuly::live::v1::UnpinChatMessageResponse>("/tokuly.live.v1.LiveChatService/UnpinChatMessage", request);
  }
  ::tokuly::live::v1::UpdateChatSettingsResponse updateChatSettings(const ::tokuly::live::v1::UpdateChatSettingsRequest& request) {
    return client_.call<::tokuly::live::v1::UpdateChatSettingsRequest, ::tokuly::live::v1::UpdateChatSettingsResponse>("/tokuly.live.v1.LiveChatService/UpdateChatSettings", request);
  }
  ::tokuly::live::v1::GetBannedWordsResponse getBannedWords(const ::tokuly::live::v1::GetBannedWordsRequest& request) {
    return client_.call<::tokuly::live::v1::GetBannedWordsRequest, ::tokuly::live::v1::GetBannedWordsResponse>("/tokuly.live.v1.LiveChatService/GetBannedWords", request);
  }
  ::tokuly::live::v1::SetBannedWordsResponse setBannedWords(const ::tokuly::live::v1::SetBannedWordsRequest& request) {
    return client_.call<::tokuly::live::v1::SetBannedWordsRequest, ::tokuly::live::v1::SetBannedWordsResponse>("/tokuly.live.v1.LiveChatService/SetBannedWords", request);
  }
  ::tokuly::live::v1::RestrictChatUserResponse restrictChatUser(const ::tokuly::live::v1::RestrictChatUserRequest& request) {
    return client_.call<::tokuly::live::v1::RestrictChatUserRequest, ::tokuly::live::v1::RestrictChatUserResponse>("/tokuly.live.v1.LiveChatService/RestrictChatUser", request);
  }
  ::tokuly::live::v1::UnrestrictChatUserResponse unrestrictChatUser(const ::tokuly::live::v1::UnrestrictChatUserRequest& request) {
    return client_.call<::tokuly::live::v1::UnrestrictChatUserRequest, ::tokuly::live::v1::UnrestrictChatUserResponse>("/tokuly.live.v1.LiveChatService/UnrestrictChatUser", request);
  }
  ::tokuly::live::v1::ListChatRestrictionsResponse listChatRestrictions(const ::tokuly::live::v1::ListChatRestrictionsRequest& request) {
    return client_.call<::tokuly::live::v1::ListChatRestrictionsRequest, ::tokuly::live::v1::ListChatRestrictionsResponse>("/tokuly.live.v1.LiveChatService/ListChatRestrictions", request);
  }
  ::tokuly::live::v1::AddModeratorResponse addModerator(const ::tokuly::live::v1::AddModeratorRequest& request) {
    return client_.call<::tokuly::live::v1::AddModeratorRequest, ::tokuly::live::v1::AddModeratorResponse>("/tokuly.live.v1.LiveChatService/AddModerator", request);
  }
  ::tokuly::live::v1::RemoveModeratorResponse removeModerator(const ::tokuly::live::v1::RemoveModeratorRequest& request) {
    return client_.call<::tokuly::live::v1::RemoveModeratorRequest, ::tokuly::live::v1::RemoveModeratorResponse>("/tokuly.live.v1.LiveChatService/RemoveModerator", request);
  }
  ::tokuly::live::v1::ListModeratorsResponse listModerators(const ::tokuly::live::v1::ListModeratorsRequest& request) {
    return client_.call<::tokuly::live::v1::ListModeratorsRequest, ::tokuly::live::v1::ListModeratorsResponse>("/tokuly.live.v1.LiveChatService/ListModerators", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace live
}  // namespace tokuly

namespace tokuly {
namespace live {
namespace v1 {
// tokuly.live.v1.LiveGiftService — 5 RPCs.
class LiveGiftServiceClient {
 public:
  explicit LiveGiftServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.live.v1.LiveGiftService"; }

  ::tokuly::live::v1::GetGiftTiersResponse getGiftTiers(const ::tokuly::live::v1::GetGiftTiersRequest& request) {
    return client_.call<::tokuly::live::v1::GetGiftTiersRequest, ::tokuly::live::v1::GetGiftTiersResponse>("/tokuly.live.v1.LiveGiftService/GetGiftTiers", request);
  }
  ::tokuly::live::v1::SendGiftResponse sendGift(const ::tokuly::live::v1::SendGiftRequest& request) {
    return client_.call<::tokuly::live::v1::SendGiftRequest, ::tokuly::live::v1::SendGiftResponse>("/tokuly.live.v1.LiveGiftService/SendGift", request);
  }
  ::tokuly::live::v1::ListSentGiftsResponse listSentGifts(const ::tokuly::live::v1::ListSentGiftsRequest& request) {
    return client_.call<::tokuly::live::v1::ListSentGiftsRequest, ::tokuly::live::v1::ListSentGiftsResponse>("/tokuly.live.v1.LiveGiftService/ListSentGifts", request);
  }
  ::tokuly::live::v1::ListReceivedGiftsResponse listReceivedGifts(const ::tokuly::live::v1::ListReceivedGiftsRequest& request) {
    return client_.call<::tokuly::live::v1::ListReceivedGiftsRequest, ::tokuly::live::v1::ListReceivedGiftsResponse>("/tokuly.live.v1.LiveGiftService/ListReceivedGifts", request);
  }
  ::tokuly::live::v1::ListTopSupportersResponse listTopSupporters(const ::tokuly::live::v1::ListTopSupportersRequest& request) {
    return client_.call<::tokuly::live::v1::ListTopSupportersRequest, ::tokuly::live::v1::ListTopSupportersResponse>("/tokuly.live.v1.LiveGiftService/ListTopSupporters", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace live
}  // namespace tokuly

namespace tokuly {
namespace live {
namespace v1 {
// tokuly.live.v1.LivePollService — 4 RPCs.
class LivePollServiceClient {
 public:
  explicit LivePollServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.live.v1.LivePollService"; }

  ::tokuly::live::v1::CreatePollResponse createPoll(const ::tokuly::live::v1::CreatePollRequest& request) {
    return client_.call<::tokuly::live::v1::CreatePollRequest, ::tokuly::live::v1::CreatePollResponse>("/tokuly.live.v1.LivePollService/CreatePoll", request);
  }
  ::tokuly::live::v1::VotePollResponse votePoll(const ::tokuly::live::v1::VotePollRequest& request) {
    return client_.call<::tokuly::live::v1::VotePollRequest, ::tokuly::live::v1::VotePollResponse>("/tokuly.live.v1.LivePollService/VotePoll", request);
  }
  ::tokuly::live::v1::EndPollResponse endPoll(const ::tokuly::live::v1::EndPollRequest& request) {
    return client_.call<::tokuly::live::v1::EndPollRequest, ::tokuly::live::v1::EndPollResponse>("/tokuly.live.v1.LivePollService/EndPoll", request);
  }
  ::tokuly::live::v1::ListPollsResponse listPolls(const ::tokuly::live::v1::ListPollsRequest& request) {
    return client_.call<::tokuly::live::v1::ListPollsRequest, ::tokuly::live::v1::ListPollsResponse>("/tokuly.live.v1.LivePollService/ListPolls", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace live
}  // namespace tokuly

namespace tokuly {
namespace live {
namespace v1 {
// tokuly.live.v1.LiveStreamService — 19 RPCs.
class LiveStreamServiceClient {
 public:
  explicit LiveStreamServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.live.v1.LiveStreamService"; }

  ::tokuly::live::v1::CreateStreamResponse createStream(const ::tokuly::live::v1::CreateStreamRequest& request) {
    return client_.call<::tokuly::live::v1::CreateStreamRequest, ::tokuly::live::v1::CreateStreamResponse>("/tokuly.live.v1.LiveStreamService/CreateStream", request);
  }
  ::tokuly::live::v1::UpdateStreamResponse updateStream(const ::tokuly::live::v1::UpdateStreamRequest& request) {
    return client_.call<::tokuly::live::v1::UpdateStreamRequest, ::tokuly::live::v1::UpdateStreamResponse>("/tokuly.live.v1.LiveStreamService/UpdateStream", request);
  }
  ::tokuly::live::v1::DeleteStreamResponse deleteStream(const ::tokuly::live::v1::DeleteStreamRequest& request) {
    return client_.call<::tokuly::live::v1::DeleteStreamRequest, ::tokuly::live::v1::DeleteStreamResponse>("/tokuly.live.v1.LiveStreamService/DeleteStream", request);
  }
  ::tokuly::live::v1::GetStreamResponse getStream(const ::tokuly::live::v1::GetStreamRequest& request) {
    return client_.call<::tokuly::live::v1::GetStreamRequest, ::tokuly::live::v1::GetStreamResponse>("/tokuly.live.v1.LiveStreamService/GetStream", request);
  }
  ::tokuly::live::v1::ListChannelStreamsResponse listChannelStreams(const ::tokuly::live::v1::ListChannelStreamsRequest& request) {
    return client_.call<::tokuly::live::v1::ListChannelStreamsRequest, ::tokuly::live::v1::ListChannelStreamsResponse>("/tokuly.live.v1.LiveStreamService/ListChannelStreams", request);
  }
  ::tokuly::live::v1::ListLiveStreamsResponse listLiveStreams(const ::tokuly::live::v1::ListLiveStreamsRequest& request) {
    return client_.call<::tokuly::live::v1::ListLiveStreamsRequest, ::tokuly::live::v1::ListLiveStreamsResponse>("/tokuly.live.v1.LiveStreamService/ListLiveStreams", request);
  }
  ::tokuly::live::v1::ListUpcomingStreamsResponse listUpcomingStreams(const ::tokuly::live::v1::ListUpcomingStreamsRequest& request) {
    return client_.call<::tokuly::live::v1::ListUpcomingStreamsRequest, ::tokuly::live::v1::ListUpcomingStreamsResponse>("/tokuly.live.v1.LiveStreamService/ListUpcomingStreams", request);
  }
  ::tokuly::live::v1::ListSubscribedStreamsResponse listSubscribedStreams(const ::tokuly::live::v1::ListSubscribedStreamsRequest& request) {
    return client_.call<::tokuly::live::v1::ListSubscribedStreamsRequest, ::tokuly::live::v1::ListSubscribedStreamsResponse>("/tokuly.live.v1.LiveStreamService/ListSubscribedStreams", request);
  }
  ::tokuly::live::v1::ListFriendStreamsResponse listFriendStreams(const ::tokuly::live::v1::ListFriendStreamsRequest& request) {
    return client_.call<::tokuly::live::v1::ListFriendStreamsRequest, ::tokuly::live::v1::ListFriendStreamsResponse>("/tokuly.live.v1.LiveStreamService/ListFriendStreams", request);
  }
  ::tokuly::live::v1::GetIngestInfoResponse getIngestInfo(const ::tokuly::live::v1::GetIngestInfoRequest& request) {
    return client_.call<::tokuly::live::v1::GetIngestInfoRequest, ::tokuly::live::v1::GetIngestInfoResponse>("/tokuly.live.v1.LiveStreamService/GetIngestInfo", request);
  }
  ::tokuly::live::v1::RotateStreamKeyResponse rotateStreamKey(const ::tokuly::live::v1::RotateStreamKeyRequest& request) {
    return client_.call<::tokuly::live::v1::RotateStreamKeyRequest, ::tokuly::live::v1::RotateStreamKeyResponse>("/tokuly.live.v1.LiveStreamService/RotateStreamKey", request);
  }
  ::tokuly::live::v1::StartStreamResponse startStream(const ::tokuly::live::v1::StartStreamRequest& request) {
    return client_.call<::tokuly::live::v1::StartStreamRequest, ::tokuly::live::v1::StartStreamResponse>("/tokuly.live.v1.LiveStreamService/StartStream", request);
  }
  ::tokuly::live::v1::EndStreamResponse endStream(const ::tokuly::live::v1::EndStreamRequest& request) {
    return client_.call<::tokuly::live::v1::EndStreamRequest, ::tokuly::live::v1::EndStreamResponse>("/tokuly.live.v1.LiveStreamService/EndStream", request);
  }
  ::tokuly::live::v1::SetReminderResponse setReminder(const ::tokuly::live::v1::SetReminderRequest& request) {
    return client_.call<::tokuly::live::v1::SetReminderRequest, ::tokuly::live::v1::SetReminderResponse>("/tokuly.live.v1.LiveStreamService/SetReminder", request);
  }
  ::tokuly::live::v1::ReportWatchingResponse reportWatching(const ::tokuly::live::v1::ReportWatchingRequest& request) {
    return client_.call<::tokuly::live::v1::ReportWatchingRequest, ::tokuly::live::v1::ReportWatchingResponse>("/tokuly.live.v1.LiveStreamService/ReportWatching", request);
  }
  ::tokuly::live::v1::ListViewersResponse listViewers(const ::tokuly::live::v1::ListViewersRequest& request) {
    return client_.call<::tokuly::live::v1::ListViewersRequest, ::tokuly::live::v1::ListViewersResponse>("/tokuly.live.v1.LiveStreamService/ListViewers", request);
  }
  ::tokuly::live::v1::RaidStreamResponse raidStream(const ::tokuly::live::v1::RaidStreamRequest& request) {
    return client_.call<::tokuly::live::v1::RaidStreamRequest, ::tokuly::live::v1::RaidStreamResponse>("/tokuly.live.v1.LiveStreamService/RaidStream", request);
  }
  ::tokuly::live::v1::GetRaidSettingsResponse getRaidSettings(const ::tokuly::live::v1::GetRaidSettingsRequest& request) {
    return client_.call<::tokuly::live::v1::GetRaidSettingsRequest, ::tokuly::live::v1::GetRaidSettingsResponse>("/tokuly.live.v1.LiveStreamService/GetRaidSettings", request);
  }
  ::tokuly::live::v1::SetRaidSettingsResponse setRaidSettings(const ::tokuly::live::v1::SetRaidSettingsRequest& request) {
    return client_.call<::tokuly::live::v1::SetRaidSettingsRequest, ::tokuly::live::v1::SetRaidSettingsResponse>("/tokuly.live.v1.LiveStreamService/SetRaidSettings", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace live
}  // namespace tokuly

namespace tokuly {
namespace live {
namespace v1 {
// tokuly.live.v1.OverlayService — 8 RPCs.
class OverlayServiceClient {
 public:
  explicit OverlayServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.live.v1.OverlayService"; }

  ::tokuly::live::v1::ListOverlayPresetsResponse listOverlayPresets(const ::tokuly::live::v1::ListOverlayPresetsRequest& request) {
    return client_.call<::tokuly::live::v1::ListOverlayPresetsRequest, ::tokuly::live::v1::ListOverlayPresetsResponse>("/tokuly.live.v1.OverlayService/ListOverlayPresets", request);
  }
  ::tokuly::live::v1::ListOverlaysResponse listOverlays(const ::tokuly::live::v1::ListOverlaysRequest& request) {
    return client_.call<::tokuly::live::v1::ListOverlaysRequest, ::tokuly::live::v1::ListOverlaysResponse>("/tokuly.live.v1.OverlayService/ListOverlays", request);
  }
  ::tokuly::live::v1::CreateOverlayResponse createOverlay(const ::tokuly::live::v1::CreateOverlayRequest& request) {
    return client_.call<::tokuly::live::v1::CreateOverlayRequest, ::tokuly::live::v1::CreateOverlayResponse>("/tokuly.live.v1.OverlayService/CreateOverlay", request);
  }
  ::tokuly::live::v1::UpdateOverlayResponse updateOverlay(const ::tokuly::live::v1::UpdateOverlayRequest& request) {
    return client_.call<::tokuly::live::v1::UpdateOverlayRequest, ::tokuly::live::v1::UpdateOverlayResponse>("/tokuly.live.v1.OverlayService/UpdateOverlay", request);
  }
  ::tokuly::live::v1::DeleteOverlayResponse deleteOverlay(const ::tokuly::live::v1::DeleteOverlayRequest& request) {
    return client_.call<::tokuly::live::v1::DeleteOverlayRequest, ::tokuly::live::v1::DeleteOverlayResponse>("/tokuly.live.v1.OverlayService/DeleteOverlay", request);
  }
  ::tokuly::live::v1::RotateOverlayTokenResponse rotateOverlayToken(const ::tokuly::live::v1::RotateOverlayTokenRequest& request) {
    return client_.call<::tokuly::live::v1::RotateOverlayTokenRequest, ::tokuly::live::v1::RotateOverlayTokenResponse>("/tokuly.live.v1.OverlayService/RotateOverlayToken", request);
  }
  ::tokuly::live::v1::GetOverlayResponse getOverlay(const ::tokuly::live::v1::GetOverlayRequest& request) {
    return client_.call<::tokuly::live::v1::GetOverlayRequest, ::tokuly::live::v1::GetOverlayResponse>("/tokuly.live.v1.OverlayService/GetOverlay", request);
  }
  ::tokuly::live::v1::SendTestAlertResponse sendTestAlert(const ::tokuly::live::v1::SendTestAlertRequest& request) {
    return client_.call<::tokuly::live::v1::SendTestAlertRequest, ::tokuly::live::v1::SendTestAlertResponse>("/tokuly.live.v1.OverlayService/SendTestAlert", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace live
}  // namespace tokuly

