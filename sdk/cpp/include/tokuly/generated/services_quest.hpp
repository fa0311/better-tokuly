// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/quest/v1/quest.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_quest.hpp"

namespace tokuly {
namespace quest {
namespace v1 {
// tokuly.quest.v1.BadgeService — 5 RPCs.
class BadgeServiceClient {
 public:
  explicit BadgeServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.quest.v1.BadgeService"; }

  ::tokuly::quest::v1::ListBadgeCatalogResponse listBadgeCatalog(const ::tokuly::quest::v1::ListBadgeCatalogRequest& request) {
    return client_.call<::tokuly::quest::v1::ListBadgeCatalogRequest, ::tokuly::quest::v1::ListBadgeCatalogResponse>("/tokuly.quest.v1.BadgeService/ListBadgeCatalog", request);
  }
  ::tokuly::quest::v1::GetBadgeResponse getBadge(const ::tokuly::quest::v1::GetBadgeRequest& request) {
    return client_.call<::tokuly::quest::v1::GetBadgeRequest, ::tokuly::quest::v1::GetBadgeResponse>("/tokuly.quest.v1.BadgeService/GetBadge", request);
  }
  ::tokuly::quest::v1::ListUserBadgesResponse listUserBadges(const ::tokuly::quest::v1::ListUserBadgesRequest& request) {
    return client_.call<::tokuly::quest::v1::ListUserBadgesRequest, ::tokuly::quest::v1::ListUserBadgesResponse>("/tokuly.quest.v1.BadgeService/ListUserBadges", request);
  }
  ::tokuly::quest::v1::SetShowcaseResponse setShowcase(const ::tokuly::quest::v1::SetShowcaseRequest& request) {
    return client_.call<::tokuly::quest::v1::SetShowcaseRequest, ::tokuly::quest::v1::SetShowcaseResponse>("/tokuly.quest.v1.BadgeService/SetShowcase", request);
  }
  ::tokuly::quest::v1::SetTitleResponse setTitle(const ::tokuly::quest::v1::SetTitleRequest& request) {
    return client_.call<::tokuly::quest::v1::SetTitleRequest, ::tokuly::quest::v1::SetTitleResponse>("/tokuly.quest.v1.BadgeService/SetTitle", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace quest
}  // namespace tokuly

namespace tokuly {
namespace quest {
namespace v1 {
// tokuly.quest.v1.LeaderboardService — 4 RPCs.
class LeaderboardServiceClient {
 public:
  explicit LeaderboardServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.quest.v1.LeaderboardService"; }

  ::tokuly::quest::v1::ListLeaderboardsResponse listLeaderboards(const ::tokuly::quest::v1::ListLeaderboardsRequest& request) {
    return client_.call<::tokuly::quest::v1::ListLeaderboardsRequest, ::tokuly::quest::v1::ListLeaderboardsResponse>("/tokuly.quest.v1.LeaderboardService/ListLeaderboards", request);
  }
  ::tokuly::quest::v1::GetLeaderboardResponse getLeaderboard(const ::tokuly::quest::v1::GetLeaderboardRequest& request) {
    return client_.call<::tokuly::quest::v1::GetLeaderboardRequest, ::tokuly::quest::v1::GetLeaderboardResponse>("/tokuly.quest.v1.LeaderboardService/GetLeaderboard", request);
  }
  ::tokuly::quest::v1::GetSeasonResponse getSeason(const ::tokuly::quest::v1::GetSeasonRequest& request) {
    return client_.call<::tokuly::quest::v1::GetSeasonRequest, ::tokuly::quest::v1::GetSeasonResponse>("/tokuly.quest.v1.LeaderboardService/GetSeason", request);
  }
  ::tokuly::quest::v1::ListSeasonResultsResponse listSeasonResults(const ::tokuly::quest::v1::ListSeasonResultsRequest& request) {
    return client_.call<::tokuly::quest::v1::ListSeasonResultsRequest, ::tokuly::quest::v1::ListSeasonResultsResponse>("/tokuly.quest.v1.LeaderboardService/ListSeasonResults", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace quest
}  // namespace tokuly

namespace tokuly {
namespace quest {
namespace v1 {
// tokuly.quest.v1.MissionService — 3 RPCs.
class MissionServiceClient {
 public:
  explicit MissionServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.quest.v1.MissionService"; }

  ::tokuly::quest::v1::ListMissionsResponse listMissions(const ::tokuly::quest::v1::ListMissionsRequest& request) {
    return client_.call<::tokuly::quest::v1::ListMissionsRequest, ::tokuly::quest::v1::ListMissionsResponse>("/tokuly.quest.v1.MissionService/ListMissions", request);
  }
  ::tokuly::quest::v1::ClaimMissionResponse claimMission(const ::tokuly::quest::v1::ClaimMissionRequest& request) {
    return client_.call<::tokuly::quest::v1::ClaimMissionRequest, ::tokuly::quest::v1::ClaimMissionResponse>("/tokuly.quest.v1.MissionService/ClaimMission", request);
  }
  ::tokuly::quest::v1::RerollMissionResponse rerollMission(const ::tokuly::quest::v1::RerollMissionRequest& request) {
    return client_.call<::tokuly::quest::v1::RerollMissionRequest, ::tokuly::quest::v1::RerollMissionResponse>("/tokuly.quest.v1.MissionService/RerollMission", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace quest
}  // namespace tokuly

namespace tokuly {
namespace quest {
namespace v1 {
// tokuly.quest.v1.QuestAdminService — 3 RPCs.
class QuestAdminServiceClient {
 public:
  explicit QuestAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.quest.v1.QuestAdminService"; }

  ::tokuly::quest::v1::AwardBadgeResponse awardBadge(const ::tokuly::quest::v1::AwardBadgeRequest& request) {
    return client_.call<::tokuly::quest::v1::AwardBadgeRequest, ::tokuly::quest::v1::AwardBadgeResponse>("/tokuly.quest.v1.QuestAdminService/AwardBadge", request);
  }
  ::tokuly::quest::v1::RevokeBadgeResponse revokeBadge(const ::tokuly::quest::v1::RevokeBadgeRequest& request) {
    return client_.call<::tokuly::quest::v1::RevokeBadgeRequest, ::tokuly::quest::v1::RevokeBadgeResponse>("/tokuly.quest.v1.QuestAdminService/RevokeBadge", request);
  }
  ::tokuly::quest::v1::ListBadgeActionsResponse listBadgeActions(const ::tokuly::quest::v1::ListBadgeActionsRequest& request) {
    return client_.call<::tokuly::quest::v1::ListBadgeActionsRequest, ::tokuly::quest::v1::ListBadgeActionsResponse>("/tokuly.quest.v1.QuestAdminService/ListBadgeActions", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace quest
}  // namespace tokuly

namespace tokuly {
namespace quest {
namespace v1 {
// tokuly.quest.v1.QuestService — 6 RPCs.
class QuestServiceClient {
 public:
  explicit QuestServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.quest.v1.QuestService"; }

  ::tokuly::quest::v1::GetProgressResponse getProgress(const ::tokuly::quest::v1::GetProgressRequest& request) {
    return client_.call<::tokuly::quest::v1::GetProgressRequest, ::tokuly::quest::v1::GetProgressResponse>("/tokuly.quest.v1.QuestService/GetProgress", request);
  }
  ::tokuly::quest::v1::ListXpHistoryResponse listXpHistory(const ::tokuly::quest::v1::ListXpHistoryRequest& request) {
    return client_.call<::tokuly::quest::v1::ListXpHistoryRequest, ::tokuly::quest::v1::ListXpHistoryResponse>("/tokuly.quest.v1.QuestService/ListXpHistory", request);
  }
  ::tokuly::quest::v1::ListEarningRulesResponse listEarningRules(const ::tokuly::quest::v1::ListEarningRulesRequest& request) {
    return client_.call<::tokuly::quest::v1::ListEarningRulesRequest, ::tokuly::quest::v1::ListEarningRulesResponse>("/tokuly.quest.v1.QuestService/ListEarningRules", request);
  }
  ::tokuly::quest::v1::GetProfileResponse getProfile(const ::tokuly::quest::v1::GetProfileRequest& request) {
    return client_.call<::tokuly::quest::v1::GetProfileRequest, ::tokuly::quest::v1::GetProfileResponse>("/tokuly.quest.v1.QuestService/GetProfile", request);
  }
  ::tokuly::quest::v1::GetPreferencesResponse getPreferences(const ::tokuly::quest::v1::GetPreferencesRequest& request) {
    return client_.call<::tokuly::quest::v1::GetPreferencesRequest, ::tokuly::quest::v1::GetPreferencesResponse>("/tokuly.quest.v1.QuestService/GetPreferences", request);
  }
  ::tokuly::quest::v1::UpdatePreferencesResponse updatePreferences(const ::tokuly::quest::v1::UpdatePreferencesRequest& request) {
    return client_.call<::tokuly::quest::v1::UpdatePreferencesRequest, ::tokuly::quest::v1::UpdatePreferencesResponse>("/tokuly.quest.v1.QuestService/UpdatePreferences", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace quest
}  // namespace tokuly

namespace tokuly {
namespace quest {
namespace v1 {
// tokuly.quest.v1.StreakService — 3 RPCs.
class StreakServiceClient {
 public:
  explicit StreakServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.quest.v1.StreakService"; }

  ::tokuly::quest::v1::ListStreaksResponse listStreaks(const ::tokuly::quest::v1::ListStreaksRequest& request) {
    return client_.call<::tokuly::quest::v1::ListStreaksRequest, ::tokuly::quest::v1::ListStreaksResponse>("/tokuly.quest.v1.StreakService/ListStreaks", request);
  }
  ::tokuly::quest::v1::GetStreakResponse getStreak(const ::tokuly::quest::v1::GetStreakRequest& request) {
    return client_.call<::tokuly::quest::v1::GetStreakRequest, ::tokuly::quest::v1::GetStreakResponse>("/tokuly.quest.v1.StreakService/GetStreak", request);
  }
  ::tokuly::quest::v1::RestoreStreakResponse restoreStreak(const ::tokuly::quest::v1::RestoreStreakRequest& request) {
    return client_.call<::tokuly::quest::v1::RestoreStreakRequest, ::tokuly::quest::v1::RestoreStreakResponse>("/tokuly.quest.v1.StreakService/RestoreStreak", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace quest
}  // namespace tokuly

