// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/shorts/v1/shorts.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_shorts.hpp"

namespace tokuly {
namespace shorts {
namespace v1 {
// tokuly.shorts.v1.ShortAnalyticsService — 2 RPCs.
class ShortAnalyticsServiceClient {
 public:
  explicit ShortAnalyticsServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.shorts.v1.ShortAnalyticsService"; }

  ::tokuly::shorts::v1::GetShortAnalyticsResponse getShortAnalytics(const ::tokuly::shorts::v1::GetShortAnalyticsRequest& request) {
    return client_.call<::tokuly::shorts::v1::GetShortAnalyticsRequest, ::tokuly::shorts::v1::GetShortAnalyticsResponse>("/tokuly.shorts.v1.ShortAnalyticsService/GetShortAnalytics", request);
  }
  ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse getChannelShortsAnalytics(const ::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest& request) {
    return client_.call<::tokuly::shorts::v1::GetChannelShortsAnalyticsRequest, ::tokuly::shorts::v1::GetChannelShortsAnalyticsResponse>("/tokuly.shorts.v1.ShortAnalyticsService/GetChannelShortsAnalytics", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace shorts
}  // namespace tokuly

namespace tokuly {
namespace shorts {
namespace v1 {
// tokuly.shorts.v1.ShortDiscoveryService — 9 RPCs.
class ShortDiscoveryServiceClient {
 public:
  explicit ShortDiscoveryServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.shorts.v1.ShortDiscoveryService"; }

  ::tokuly::shorts::v1::ListChannelShortsResponse listChannelShorts(const ::tokuly::shorts::v1::ListChannelShortsRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListChannelShortsRequest, ::tokuly::shorts::v1::ListChannelShortsResponse>("/tokuly.shorts.v1.ShortDiscoveryService/ListChannelShorts", request);
  }
  ::tokuly::shorts::v1::ListUserShortsResponse listUserShorts(const ::tokuly::shorts::v1::ListUserShortsRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListUserShortsRequest, ::tokuly::shorts::v1::ListUserShortsResponse>("/tokuly.shorts.v1.ShortDiscoveryService/ListUserShorts", request);
  }
  ::tokuly::shorts::v1::GetHashtagResponse getHashtag(const ::tokuly::shorts::v1::GetHashtagRequest& request) {
    return client_.call<::tokuly::shorts::v1::GetHashtagRequest, ::tokuly::shorts::v1::GetHashtagResponse>("/tokuly.shorts.v1.ShortDiscoveryService/GetHashtag", request);
  }
  ::tokuly::shorts::v1::ListHashtagShortsResponse listHashtagShorts(const ::tokuly::shorts::v1::ListHashtagShortsRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListHashtagShortsRequest, ::tokuly::shorts::v1::ListHashtagShortsResponse>("/tokuly.shorts.v1.ShortDiscoveryService/ListHashtagShorts", request);
  }
  ::tokuly::shorts::v1::ListTrendingHashtagsResponse listTrendingHashtags(const ::tokuly::shorts::v1::ListTrendingHashtagsRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListTrendingHashtagsRequest, ::tokuly::shorts::v1::ListTrendingHashtagsResponse>("/tokuly.shorts.v1.ShortDiscoveryService/ListTrendingHashtags", request);
  }
  ::tokuly::shorts::v1::SuggestHashtagsResponse suggestHashtags(const ::tokuly::shorts::v1::SuggestHashtagsRequest& request) {
    return client_.call<::tokuly::shorts::v1::SuggestHashtagsRequest, ::tokuly::shorts::v1::SuggestHashtagsResponse>("/tokuly.shorts.v1.ShortDiscoveryService/SuggestHashtags", request);
  }
  ::tokuly::shorts::v1::GetSoundResponse getSound(const ::tokuly::shorts::v1::GetSoundRequest& request) {
    return client_.call<::tokuly::shorts::v1::GetSoundRequest, ::tokuly::shorts::v1::GetSoundResponse>("/tokuly.shorts.v1.ShortDiscoveryService/GetSound", request);
  }
  ::tokuly::shorts::v1::ListSoundShortsResponse listSoundShorts(const ::tokuly::shorts::v1::ListSoundShortsRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListSoundShortsRequest, ::tokuly::shorts::v1::ListSoundShortsResponse>("/tokuly.shorts.v1.ShortDiscoveryService/ListSoundShorts", request);
  }
  ::tokuly::shorts::v1::SuggestSoundsResponse suggestSounds(const ::tokuly::shorts::v1::SuggestSoundsRequest& request) {
    return client_.call<::tokuly::shorts::v1::SuggestSoundsRequest, ::tokuly::shorts::v1::SuggestSoundsResponse>("/tokuly.shorts.v1.ShortDiscoveryService/SuggestSounds", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace shorts
}  // namespace tokuly

namespace tokuly {
namespace shorts {
namespace v1 {
// tokuly.shorts.v1.ShortFeedService — 6 RPCs.
class ShortFeedServiceClient {
 public:
  explicit ShortFeedServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.shorts.v1.ShortFeedService"; }

  ::tokuly::shorts::v1::GetForYouFeedResponse getForYouFeed(const ::tokuly::shorts::v1::GetForYouFeedRequest& request) {
    return client_.call<::tokuly::shorts::v1::GetForYouFeedRequest, ::tokuly::shorts::v1::GetForYouFeedResponse>("/tokuly.shorts.v1.ShortFeedService/GetForYouFeed", request);
  }
  ::tokuly::shorts::v1::GetFollowingFeedResponse getFollowingFeed(const ::tokuly::shorts::v1::GetFollowingFeedRequest& request) {
    return client_.call<::tokuly::shorts::v1::GetFollowingFeedRequest, ::tokuly::shorts::v1::GetFollowingFeedResponse>("/tokuly.shorts.v1.ShortFeedService/GetFollowingFeed", request);
  }
  ::tokuly::shorts::v1::GetFriendsFeedResponse getFriendsFeed(const ::tokuly::shorts::v1::GetFriendsFeedRequest& request) {
    return client_.call<::tokuly::shorts::v1::GetFriendsFeedRequest, ::tokuly::shorts::v1::GetFriendsFeedResponse>("/tokuly.shorts.v1.ShortFeedService/GetFriendsFeed", request);
  }
  ::tokuly::shorts::v1::ReportPlaybackResponse reportPlayback(const ::tokuly::shorts::v1::ReportPlaybackRequest& request) {
    return client_.call<::tokuly::shorts::v1::ReportPlaybackRequest, ::tokuly::shorts::v1::ReportPlaybackResponse>("/tokuly.shorts.v1.ShortFeedService/ReportPlayback", request);
  }
  ::tokuly::shorts::v1::MarkNotInterestedResponse markNotInterested(const ::tokuly::shorts::v1::MarkNotInterestedRequest& request) {
    return client_.call<::tokuly::shorts::v1::MarkNotInterestedRequest, ::tokuly::shorts::v1::MarkNotInterestedResponse>("/tokuly.shorts.v1.ShortFeedService/MarkNotInterested", request);
  }
  ::tokuly::shorts::v1::UndoNotInterestedResponse undoNotInterested(const ::tokuly::shorts::v1::UndoNotInterestedRequest& request) {
    return client_.call<::tokuly::shorts::v1::UndoNotInterestedRequest, ::tokuly::shorts::v1::UndoNotInterestedResponse>("/tokuly.shorts.v1.ShortFeedService/UndoNotInterested", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace shorts
}  // namespace tokuly

namespace tokuly {
namespace shorts {
namespace v1 {
// tokuly.shorts.v1.ShortService — 14 RPCs.
class ShortServiceClient {
 public:
  explicit ShortServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.shorts.v1.ShortService"; }

  ::tokuly::shorts::v1::CreateShortResponse createShort(const ::tokuly::shorts::v1::CreateShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::CreateShortRequest, ::tokuly::shorts::v1::CreateShortResponse>("/tokuly.shorts.v1.ShortService/CreateShort", request);
  }
  ::tokuly::shorts::v1::UpdateShortResponse updateShort(const ::tokuly::shorts::v1::UpdateShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::UpdateShortRequest, ::tokuly::shorts::v1::UpdateShortResponse>("/tokuly.shorts.v1.ShortService/UpdateShort", request);
  }
  ::tokuly::shorts::v1::DeleteShortResponse deleteShort(const ::tokuly::shorts::v1::DeleteShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::DeleteShortRequest, ::tokuly::shorts::v1::DeleteShortResponse>("/tokuly.shorts.v1.ShortService/DeleteShort", request);
  }
  ::tokuly::shorts::v1::GetShortResponse getShort(const ::tokuly::shorts::v1::GetShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::GetShortRequest, ::tokuly::shorts::v1::GetShortResponse>("/tokuly.shorts.v1.ShortService/GetShort", request);
  }
  ::tokuly::shorts::v1::BatchGetShortsResponse batchGetShorts(const ::tokuly::shorts::v1::BatchGetShortsRequest& request) {
    return client_.call<::tokuly::shorts::v1::BatchGetShortsRequest, ::tokuly::shorts::v1::BatchGetShortsResponse>("/tokuly.shorts.v1.ShortService/BatchGetShorts", request);
  }
  ::tokuly::shorts::v1::ListMyShortsResponse listMyShorts(const ::tokuly::shorts::v1::ListMyShortsRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListMyShortsRequest, ::tokuly::shorts::v1::ListMyShortsResponse>("/tokuly.shorts.v1.ShortService/ListMyShorts", request);
  }
  ::tokuly::shorts::v1::PinShortResponse pinShort(const ::tokuly::shorts::v1::PinShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::PinShortRequest, ::tokuly::shorts::v1::PinShortResponse>("/tokuly.shorts.v1.ShortService/PinShort", request);
  }
  ::tokuly::shorts::v1::UnpinShortResponse unpinShort(const ::tokuly::shorts::v1::UnpinShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::UnpinShortRequest, ::tokuly::shorts::v1::UnpinShortResponse>("/tokuly.shorts.v1.ShortService/UnpinShort", request);
  }
  ::tokuly::shorts::v1::SaveShortResponse saveShort(const ::tokuly::shorts::v1::SaveShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::SaveShortRequest, ::tokuly::shorts::v1::SaveShortResponse>("/tokuly.shorts.v1.ShortService/SaveShort", request);
  }
  ::tokuly::shorts::v1::UnsaveShortResponse unsaveShort(const ::tokuly::shorts::v1::UnsaveShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::UnsaveShortRequest, ::tokuly::shorts::v1::UnsaveShortResponse>("/tokuly.shorts.v1.ShortService/UnsaveShort", request);
  }
  ::tokuly::shorts::v1::ListSavedShortsResponse listSavedShorts(const ::tokuly::shorts::v1::ListSavedShortsRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListSavedShortsRequest, ::tokuly::shorts::v1::ListSavedShortsResponse>("/tokuly.shorts.v1.ShortService/ListSavedShorts", request);
  }
  ::tokuly::shorts::v1::ListLikedShortsResponse listLikedShorts(const ::tokuly::shorts::v1::ListLikedShortsRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListLikedShortsRequest, ::tokuly::shorts::v1::ListLikedShortsResponse>("/tokuly.shorts.v1.ShortService/ListLikedShorts", request);
  }
  ::tokuly::shorts::v1::ShareShortResponse shareShort(const ::tokuly::shorts::v1::ShareShortRequest& request) {
    return client_.call<::tokuly::shorts::v1::ShareShortRequest, ::tokuly::shorts::v1::ShareShortResponse>("/tokuly.shorts.v1.ShortService/ShareShort", request);
  }
  ::tokuly::shorts::v1::ListRemixesResponse listRemixes(const ::tokuly::shorts::v1::ListRemixesRequest& request) {
    return client_.call<::tokuly::shorts::v1::ListRemixesRequest, ::tokuly::shorts::v1::ListRemixesResponse>("/tokuly.shorts.v1.ShortService/ListRemixes", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace shorts
}  // namespace tokuly

