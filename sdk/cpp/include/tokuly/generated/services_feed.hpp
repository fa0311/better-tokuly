// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/feed/v1/feed.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_feed.hpp"

namespace tokuly {
namespace feed {
namespace v1 {
// tokuly.feed.v1.ActivityService — 7 RPCs.
class ActivityServiceClient {
 public:
  explicit ActivityServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.feed.v1.ActivityService"; }

  ::tokuly::feed::v1::ListMyActivityResponse listMyActivity(const ::tokuly::feed::v1::ListMyActivityRequest& request) {
    return client_.call<::tokuly::feed::v1::ListMyActivityRequest, ::tokuly::feed::v1::ListMyActivityResponse>("/tokuly.feed.v1.ActivityService/ListMyActivity", request);
  }
  ::tokuly::feed::v1::DeleteActivityResponse deleteActivity(const ::tokuly::feed::v1::DeleteActivityRequest& request) {
    return client_.call<::tokuly::feed::v1::DeleteActivityRequest, ::tokuly::feed::v1::DeleteActivityResponse>("/tokuly.feed.v1.ActivityService/DeleteActivity", request);
  }
  ::tokuly::feed::v1::ClearActivityResponse clearActivity(const ::tokuly::feed::v1::ClearActivityRequest& request) {
    return client_.call<::tokuly::feed::v1::ClearActivityRequest, ::tokuly::feed::v1::ClearActivityResponse>("/tokuly.feed.v1.ActivityService/ClearActivity", request);
  }
  ::tokuly::feed::v1::ListUserActivityResponse listUserActivity(const ::tokuly::feed::v1::ListUserActivityRequest& request) {
    return client_.call<::tokuly::feed::v1::ListUserActivityRequest, ::tokuly::feed::v1::ListUserActivityResponse>("/tokuly.feed.v1.ActivityService/ListUserActivity", request);
  }
  ::tokuly::feed::v1::ListFriendsActivityResponse listFriendsActivity(const ::tokuly::feed::v1::ListFriendsActivityRequest& request) {
    return client_.call<::tokuly::feed::v1::ListFriendsActivityRequest, ::tokuly::feed::v1::ListFriendsActivityResponse>("/tokuly.feed.v1.ActivityService/ListFriendsActivity", request);
  }
  ::tokuly::feed::v1::GetActivityPreferencesResponse getActivityPreferences(const ::tokuly::feed::v1::GetActivityPreferencesRequest& request) {
    return client_.call<::tokuly::feed::v1::GetActivityPreferencesRequest, ::tokuly::feed::v1::GetActivityPreferencesResponse>("/tokuly.feed.v1.ActivityService/GetActivityPreferences", request);
  }
  ::tokuly::feed::v1::SetActivityKindVisibilityResponse setActivityKindVisibility(const ::tokuly::feed::v1::SetActivityKindVisibilityRequest& request) {
    return client_.call<::tokuly::feed::v1::SetActivityKindVisibilityRequest, ::tokuly::feed::v1::SetActivityKindVisibilityResponse>("/tokuly.feed.v1.ActivityService/SetActivityKindVisibility", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace feed
}  // namespace tokuly

namespace tokuly {
namespace feed {
namespace v1 {
// tokuly.feed.v1.HomeFeedService — 1 RPCs.
class HomeFeedServiceClient {
 public:
  explicit HomeFeedServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.feed.v1.HomeFeedService"; }

  ::tokuly::feed::v1::ListHomeFeedResponse listHomeFeed(const ::tokuly::feed::v1::ListHomeFeedRequest& request) {
    return client_.call<::tokuly::feed::v1::ListHomeFeedRequest, ::tokuly::feed::v1::ListHomeFeedResponse>("/tokuly.feed.v1.HomeFeedService/ListHomeFeed", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace feed
}  // namespace tokuly

namespace tokuly {
namespace feed {
namespace v1 {
// tokuly.feed.v1.MapStoryService — 3 RPCs.
class MapStoryServiceClient {
 public:
  explicit MapStoryServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.feed.v1.MapStoryService"; }

  ::tokuly::feed::v1::ListMapStoriesResponse listMapStories(const ::tokuly::feed::v1::ListMapStoriesRequest& request) {
    return client_.call<::tokuly::feed::v1::ListMapStoriesRequest, ::tokuly::feed::v1::ListMapStoriesResponse>("/tokuly.feed.v1.MapStoryService/ListMapStories", request);
  }
  ::tokuly::feed::v1::GetMapStoryTrayResponse getMapStoryTray(const ::tokuly::feed::v1::GetMapStoryTrayRequest& request) {
    return client_.call<::tokuly::feed::v1::GetMapStoryTrayRequest, ::tokuly::feed::v1::GetMapStoryTrayResponse>("/tokuly.feed.v1.MapStoryService/GetMapStoryTray", request);
  }
  ::tokuly::feed::v1::MarkMapStorySeenResponse markMapStorySeen(const ::tokuly::feed::v1::MarkMapStorySeenRequest& request) {
    return client_.call<::tokuly::feed::v1::MarkMapStorySeenRequest, ::tokuly::feed::v1::MarkMapStorySeenResponse>("/tokuly.feed.v1.MapStoryService/MarkMapStorySeen", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace feed
}  // namespace tokuly

namespace tokuly {
namespace feed {
namespace v1 {
// tokuly.feed.v1.NewsAdminService — 6 RPCs.
class NewsAdminServiceClient {
 public:
  explicit NewsAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.feed.v1.NewsAdminService"; }

  ::tokuly::feed::v1::ListManagedNewsSourcesResponse listManagedNewsSources(const ::tokuly::feed::v1::ListManagedNewsSourcesRequest& request) {
    return client_.call<::tokuly::feed::v1::ListManagedNewsSourcesRequest, ::tokuly::feed::v1::ListManagedNewsSourcesResponse>("/tokuly.feed.v1.NewsAdminService/ListManagedNewsSources", request);
  }
  ::tokuly::feed::v1::CreateNewsSourceResponse createNewsSource(const ::tokuly::feed::v1::CreateNewsSourceRequest& request) {
    return client_.call<::tokuly::feed::v1::CreateNewsSourceRequest, ::tokuly::feed::v1::CreateNewsSourceResponse>("/tokuly.feed.v1.NewsAdminService/CreateNewsSource", request);
  }
  ::tokuly::feed::v1::UpdateNewsSourceResponse updateNewsSource(const ::tokuly::feed::v1::UpdateNewsSourceRequest& request) {
    return client_.call<::tokuly::feed::v1::UpdateNewsSourceRequest, ::tokuly::feed::v1::UpdateNewsSourceResponse>("/tokuly.feed.v1.NewsAdminService/UpdateNewsSource", request);
  }
  ::tokuly::feed::v1::DeleteNewsSourceResponse deleteNewsSource(const ::tokuly::feed::v1::DeleteNewsSourceRequest& request) {
    return client_.call<::tokuly::feed::v1::DeleteNewsSourceRequest, ::tokuly::feed::v1::DeleteNewsSourceResponse>("/tokuly.feed.v1.NewsAdminService/DeleteNewsSource", request);
  }
  ::tokuly::feed::v1::RefreshNewsSourcesResponse refreshNewsSources(const ::tokuly::feed::v1::RefreshNewsSourcesRequest& request) {
    return client_.call<::tokuly::feed::v1::RefreshNewsSourcesRequest, ::tokuly::feed::v1::RefreshNewsSourcesResponse>("/tokuly.feed.v1.NewsAdminService/RefreshNewsSources", request);
  }
  ::tokuly::feed::v1::RemoveNewsArticleResponse removeNewsArticle(const ::tokuly::feed::v1::RemoveNewsArticleRequest& request) {
    return client_.call<::tokuly::feed::v1::RemoveNewsArticleRequest, ::tokuly::feed::v1::RemoveNewsArticleResponse>("/tokuly.feed.v1.NewsAdminService/RemoveNewsArticle", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace feed
}  // namespace tokuly

namespace tokuly {
namespace feed {
namespace v1 {
// tokuly.feed.v1.NewsService — 9 RPCs.
class NewsServiceClient {
 public:
  explicit NewsServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.feed.v1.NewsService"; }

  ::tokuly::feed::v1::ListNewsResponse listNews(const ::tokuly::feed::v1::ListNewsRequest& request) {
    return client_.call<::tokuly::feed::v1::ListNewsRequest, ::tokuly::feed::v1::ListNewsResponse>("/tokuly.feed.v1.NewsService/ListNews", request);
  }
  ::tokuly::feed::v1::GetNewsArticleResponse getNewsArticle(const ::tokuly::feed::v1::GetNewsArticleRequest& request) {
    return client_.call<::tokuly::feed::v1::GetNewsArticleRequest, ::tokuly::feed::v1::GetNewsArticleResponse>("/tokuly.feed.v1.NewsService/GetNewsArticle", request);
  }
  ::tokuly::feed::v1::RecordNewsClickResponse recordNewsClick(const ::tokuly::feed::v1::RecordNewsClickRequest& request) {
    return client_.call<::tokuly::feed::v1::RecordNewsClickRequest, ::tokuly::feed::v1::RecordNewsClickResponse>("/tokuly.feed.v1.NewsService/RecordNewsClick", request);
  }
  ::tokuly::feed::v1::SendNewsFeedbackResponse sendNewsFeedback(const ::tokuly::feed::v1::SendNewsFeedbackRequest& request) {
    return client_.call<::tokuly::feed::v1::SendNewsFeedbackRequest, ::tokuly::feed::v1::SendNewsFeedbackResponse>("/tokuly.feed.v1.NewsService/SendNewsFeedback", request);
  }
  ::tokuly::feed::v1::ListNewsTagsResponse listNewsTags(const ::tokuly::feed::v1::ListNewsTagsRequest& request) {
    return client_.call<::tokuly::feed::v1::ListNewsTagsRequest, ::tokuly::feed::v1::ListNewsTagsResponse>("/tokuly.feed.v1.NewsService/ListNewsTags", request);
  }
  ::tokuly::feed::v1::ResetNewsInterestsResponse resetNewsInterests(const ::tokuly::feed::v1::ResetNewsInterestsRequest& request) {
    return client_.call<::tokuly::feed::v1::ResetNewsInterestsRequest, ::tokuly::feed::v1::ResetNewsInterestsResponse>("/tokuly.feed.v1.NewsService/ResetNewsInterests", request);
  }
  ::tokuly::feed::v1::ListNewsSourcesResponse listNewsSources(const ::tokuly::feed::v1::ListNewsSourcesRequest& request) {
    return client_.call<::tokuly::feed::v1::ListNewsSourcesRequest, ::tokuly::feed::v1::ListNewsSourcesResponse>("/tokuly.feed.v1.NewsService/ListNewsSources", request);
  }
  ::tokuly::feed::v1::GetNewsTrainingConsentResponse getNewsTrainingConsent(const ::tokuly::feed::v1::GetNewsTrainingConsentRequest& request) {
    return client_.call<::tokuly::feed::v1::GetNewsTrainingConsentRequest, ::tokuly::feed::v1::GetNewsTrainingConsentResponse>("/tokuly.feed.v1.NewsService/GetNewsTrainingConsent", request);
  }
  ::tokuly::feed::v1::SetNewsTrainingConsentResponse setNewsTrainingConsent(const ::tokuly::feed::v1::SetNewsTrainingConsentRequest& request) {
    return client_.call<::tokuly::feed::v1::SetNewsTrainingConsentRequest, ::tokuly::feed::v1::SetNewsTrainingConsentResponse>("/tokuly.feed.v1.NewsService/SetNewsTrainingConsent", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace feed
}  // namespace tokuly

namespace tokuly {
namespace feed {
namespace v1 {
// tokuly.feed.v1.RecapService — 1 RPCs.
class RecapServiceClient {
 public:
  explicit RecapServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.feed.v1.RecapService"; }

  ::tokuly::feed::v1::GetRecapResponse getRecap(const ::tokuly::feed::v1::GetRecapRequest& request) {
    return client_.call<::tokuly::feed::v1::GetRecapRequest, ::tokuly::feed::v1::GetRecapResponse>("/tokuly.feed.v1.RecapService/GetRecap", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace feed
}  // namespace tokuly

