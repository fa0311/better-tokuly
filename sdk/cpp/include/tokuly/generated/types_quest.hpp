// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/quest/v1/quest.proto), generator cpp-generate/1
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
namespace quest {
namespace v1 {
struct AwardBadgeRequest;
struct AwardBadgeResponse;
struct Badge;
struct BadgeAction;
struct BadgeFamily;
struct ClaimMissionRequest;
struct ClaimMissionResponse;
struct DailyBonus;
struct EarningRule;
struct GetBadgeRequest;
struct GetBadgeResponse;
struct GetLeaderboardRequest;
struct GetLeaderboardResponse;
struct GetPreferencesRequest;
struct GetPreferencesResponse;
struct GetProfileRequest;
struct GetProfileResponse;
struct GetProgressRequest;
struct GetProgressResponse;
struct GetSeasonRequest;
struct GetSeasonResponse;
struct GetStreakRequest;
struct GetStreakResponse;
struct Leaderboard;
struct LeaderboardEntry;
struct LevelCurve;
struct LevelProgress;
struct LevelUp;
struct ListBadgeActionsRequest;
struct ListBadgeActionsResponse;
struct ListBadgeCatalogRequest;
struct ListBadgeCatalogResponse;
struct ListEarningRulesRequest;
struct ListEarningRulesResponse;
struct ListLeaderboardsRequest;
struct ListLeaderboardsResponse;
struct ListMissionsRequest;
struct ListMissionsResponse;
struct ListSeasonResultsRequest;
struct ListSeasonResultsResponse;
struct ListStreaksRequest;
struct ListStreaksResponse;
struct ListUserBadgesRequest;
struct ListUserBadgesResponse;
struct ListXpHistoryRequest;
struct ListXpHistoryResponse;
struct Mission;
struct Preferences;
struct Progress;
struct QuestEvent;
struct QuestProfile;
struct RerollMissionRequest;
struct RerollMissionResponse;
struct RestoreOffer;
struct RestoreStreakRequest;
struct RestoreStreakResponse;
struct RevokeBadgeRequest;
struct RevokeBadgeResponse;
struct Reward;
struct Season;
struct SetShowcaseRequest;
struct SetShowcaseResponse;
struct SetTitleRequest;
struct SetTitleResponse;
struct SourceProgress;
struct Streak;
struct StreakChanged;
struct Title;
struct UpdatePreferencesRequest;
struct UpdatePreferencesResponse;
struct XpDay;
struct XpDaySource;
struct XpGained;
struct XpSource;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class BadgeActionKind : int32_t {
  BADGE_ACTION_KIND_UNSPECIFIED = 0,
  BADGE_ACTION_KIND_AWARDED = 1,
  BADGE_ACTION_KIND_REVOKED = 2,
};

enum class BadgeRarity : int32_t {
  BADGE_RARITY_UNSPECIFIED = 0,
  BADGE_RARITY_COMMON = 1,
  BADGE_RARITY_UNCOMMON = 2,
  BADGE_RARITY_RARE = 3,
  BADGE_RARITY_EPIC = 4,
  BADGE_RARITY_LEGENDARY = 5,
};

enum class BadgeTier : int32_t {
  BADGE_TIER_UNSPECIFIED = 0,
  BADGE_TIER_BRONZE = 1,
  BADGE_TIER_SILVER = 2,
  BADGE_TIER_GOLD = 3,
};

enum class LeaderboardPeriod : int32_t {
  LEADERBOARD_PERIOD_UNSPECIFIED = 0,
  LEADERBOARD_PERIOD_WEEK = 1,
  LEADERBOARD_PERIOD_SEASON = 2,
  LEADERBOARD_PERIOD_ALL_TIME = 3,
};

enum class MissionDifficulty : int32_t {
  MISSION_DIFFICULTY_UNSPECIFIED = 0,
  MISSION_DIFFICULTY_EASY = 1,
  MISSION_DIFFICULTY_NORMAL = 2,
  MISSION_DIFFICULTY_HARD = 3,
};

enum class MissionPeriod : int32_t {
  MISSION_PERIOD_UNSPECIFIED = 0,
  MISSION_PERIOD_DAILY = 1,
  MISSION_PERIOD_WEEKLY = 2,
};

enum class MissionState : int32_t {
  MISSION_STATE_UNSPECIFIED = 0,
  MISSION_STATE_ACTIVE = 1,
  MISSION_STATE_COMPLETED = 2,
  MISSION_STATE_CLAIMED = 3,
  MISSION_STATE_EXPIRED = 4,
};

enum class StreakChange : int32_t {
  STREAK_CHANGE_UNSPECIFIED = 0,
  STREAK_CHANGE_EXTENDED = 1,
  STREAK_CHANGE_MILESTONE = 2,
  STREAK_CHANGE_EXPIRING = 3,
  STREAK_CHANGE_LOST = 4,
  STREAK_CHANGE_RESTORED = 5,
  STREAK_CHANGE_ENDED = 6,
};

enum class StreakState : int32_t {
  STREAK_STATE_UNSPECIFIED = 0,
  STREAK_STATE_NONE = 1,
  STREAK_STATE_ACTIVE = 2,
  STREAK_STATE_EXPIRING = 3,
  STREAK_STATE_LOST = 4,
};

enum class StreakTurn : int32_t {
  STREAK_TURN_UNSPECIFIED = 0,
  STREAK_TURN_NONE = 1,
  STREAK_TURN_MINE = 2,
  STREAK_TURN_THEIRS = 3,
  STREAK_TURN_BOTH = 4,
};

struct AwardBadgeRequest {
  std::string user_id{};
  std::string badge_key{};
  std::string reason{};
};

struct AwardBadgeResponse {
  bool awarded{};
  std::unique_ptr<::tokuly::quest::v1::Badge> badge;
};

struct Badge {
  std::string key{};
  std::string family{};
  std::string line{};
  ::tokuly::quest::v1::BadgeTier tier{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> name;
  std::unique_ptr<::tokuly::common::v1::LocalizedText> description;
  std::string emoji{};
  bool secret{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> title;
  ::tokuly::quest::v1::BadgeRarity rarity{};
  double owner_share{};
  bool owned{};
  ::tokuly::Timestamp earned_at{};
  int64_t progress{};
  int64_t target{};
  int32_t times{};
};

struct BadgeAction {
  std::string id{};
  std::string staff_id{};
  std::string user_id{};
  std::string badge_key{};
  ::tokuly::quest::v1::BadgeActionKind kind{};
  std::string reason{};
  bool changed{};
  ::tokuly::Timestamp created_at{};
};

struct BadgeFamily {
  std::string key{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> name;
  std::string emoji{};
  std::vector<std::unique_ptr<::tokuly::quest::v1::Badge>> badges;
  int32_t owned_count{};
};

struct ClaimMissionRequest {
  std::string mission_id{};
};

struct ClaimMissionResponse {
  std::unique_ptr<::tokuly::quest::v1::Mission> mission;
  std::unique_ptr<::tokuly::quest::v1::Reward> reward;
  std::unique_ptr<::tokuly::quest::v1::Reward> bonus;
  bool granted{};
  std::unique_ptr<::tokuly::quest::v1::Progress> progress;
  std::unique_ptr<::tokuly::quest::v1::DailyBonus> daily_bonus;
};

struct DailyBonus {
  std::unique_ptr<::tokuly::quest::v1::Reward> reward;
  int32_t claimed{};
  int32_t required{};
  bool granted{};
};

struct EarningRule {
  std::string key{};
  std::string source{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> text;
  int32_t xp{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> per_unit;
  bool counts_for_streak{};
  bool live{};
};

struct GetBadgeRequest {
  std::string key{};
};

struct GetBadgeResponse {
  std::unique_ptr<::tokuly::quest::v1::Badge> badge;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> friend_owners;
  int32_t friend_owner_count{};
};

struct GetLeaderboardRequest {
  std::string board{};
  ::tokuly::quest::v1::LeaderboardPeriod period{};
  int32_t limit{};
};

struct GetLeaderboardResponse {
  std::unique_ptr<::tokuly::quest::v1::Leaderboard> board;
  ::tokuly::quest::v1::LeaderboardPeriod period{};
  std::string period_start{};
  std::string period_end{};
  std::vector<std::unique_ptr<::tokuly::quest::v1::LeaderboardEntry>> entries;
  std::unique_ptr<::tokuly::quest::v1::LeaderboardEntry> me;
  int32_t ranked_count{};
};

struct GetPreferencesRequest {
};

struct GetPreferencesResponse {
  std::unique_ptr<::tokuly::quest::v1::Preferences> preferences;
};

struct GetProfileRequest {
  std::string user_id{};
};

struct GetProfileResponse {
  std::unique_ptr<::tokuly::quest::v1::QuestProfile> profile;
};

struct GetProgressRequest {
};

struct GetProgressResponse {
  std::unique_ptr<::tokuly::quest::v1::Progress> progress;
};

struct GetSeasonRequest {
};

struct GetSeasonResponse {
  std::unique_ptr<::tokuly::quest::v1::Season> season;
};

struct GetStreakRequest {
  std::string user_id{};
};

struct GetStreakResponse {
  std::unique_ptr<::tokuly::quest::v1::Streak> streak;
  std::unique_ptr<::tokuly::quest::v1::RestoreOffer> restore;
};

struct Leaderboard {
  std::string key{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> name;
  std::string emoji{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> unit;
  std::vector<::tokuly::quest::v1::LeaderboardPeriod> periods;
};

struct LeaderboardEntry {
  int32_t rank{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int64_t value{};
  bool me{};
  int32_t level{};
  std::unique_ptr<::tokuly::quest::v1::Title> title;
};

struct LevelCurve {
  int32_t first_level_xp{};
  int32_t step_xp{};
  std::vector<int64_t> thresholds;
  int32_t level_up_coins{};
  int32_t milestone_level_coins{};
};

struct LevelProgress {
  int32_t level{};
  int64_t total_xp{};
  int64_t xp_into_level{};
  int64_t xp_for_next_level{};
};

struct LevelUp {
  int32_t level{};
  int32_t coins{};
  std::unique_ptr<::tokuly::quest::v1::LevelProgress> progress;
};

struct ListBadgeActionsRequest {
  std::string user_id{};
  int32_t limit{};
};

struct ListBadgeActionsResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::BadgeAction>> actions;
};

struct ListBadgeCatalogRequest {
};

struct ListBadgeCatalogResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::BadgeFamily>> families;
  int32_t owned_count{};
  int32_t total_count{};
};

struct ListEarningRulesRequest {
};

struct ListEarningRulesResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::XpSource>> sources;
  std::vector<std::unique_ptr<::tokuly::quest::v1::EarningRule>> rules;
  std::unique_ptr<::tokuly::quest::v1::LevelCurve> curve;
};

struct ListLeaderboardsRequest {
};

struct ListLeaderboardsResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::Leaderboard>> boards;
};

struct ListMissionsRequest {
};

struct ListMissionsResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::Mission>> daily;
  std::unique_ptr<::tokuly::quest::v1::Mission> weekly;
  std::unique_ptr<::tokuly::quest::v1::DailyBonus> daily_bonus;
  int32_t rerolls_left{};
  std::vector<std::unique_ptr<::tokuly::quest::v1::Mission>> unclaimed;
  ::tokuly::Timestamp daily_resets_at{};
  ::tokuly::Timestamp weekly_resets_at{};
};

struct ListSeasonResultsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSeasonResultsResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::Season>> seasons;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListStreaksRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListStreaksResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::Streak>> streaks;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::unique_ptr<::tokuly::quest::v1::RestoreOffer> restore;
};

struct ListUserBadgesRequest {
  std::string user_id{};
};

struct ListUserBadgesResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::Badge>> badges;
  std::vector<std::unique_ptr<::tokuly::quest::v1::Badge>> showcase;
  std::unique_ptr<::tokuly::quest::v1::Title> title;
  bool hidden{};
};

struct ListXpHistoryRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListXpHistoryResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::XpDay>> days;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct Mission {
  std::string id{};
  std::string key{};
  ::tokuly::quest::v1::MissionPeriod period{};
  ::tokuly::quest::v1::MissionDifficulty difficulty{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> title;
  std::unique_ptr<::tokuly::common::v1::LocalizedText> description;
  std::string emoji{};
  int64_t progress{};
  int64_t target{};
  ::tokuly::quest::v1::MissionState state{};
  std::unique_ptr<::tokuly::quest::v1::Reward> reward;
  std::string period_start{};
  ::tokuly::Timestamp ends_at{};
  ::tokuly::Timestamp completed_at{};
  ::tokuly::Timestamp claimed_at{};
  bool rerolled{};
  std::string path{};
};

struct Preferences {
  bool show_on_leaderboards{};
  bool show_on_profile{};
  bool streak_reminders{};
};

struct Progress {
  std::unique_ptr<::tokuly::quest::v1::LevelProgress> level;
  int32_t xp_today{};
  std::vector<std::unique_ptr<::tokuly::quest::v1::SourceProgress>> sources;
  std::string today{};
  std::string time_zone{};
  ::tokuly::Timestamp day_resets_at{};
  std::unique_ptr<::tokuly::quest::v1::Title> title;
  int32_t badge_count{};
  int32_t active_days{};
};

struct QuestEvent {
  struct Oneof_event_xp_gained { std::unique_ptr<::tokuly::quest::v1::XpGained> value; };
  struct Oneof_event_level_up { std::unique_ptr<::tokuly::quest::v1::LevelUp> value; };
  struct Oneof_event_badge_unlocked { std::unique_ptr<::tokuly::quest::v1::Badge> value; };
  struct Oneof_event_mission_completed { std::unique_ptr<::tokuly::quest::v1::Mission> value; };
  struct Oneof_event_streak_changed { std::unique_ptr<::tokuly::quest::v1::StreakChanged> value; };
  enum class EventCase { kNone = 0, kXpGained, kLevelUp, kBadgeUnlocked, kMissionCompleted, kStreakChanged };
  std::variant<std::monostate, Oneof_event_xp_gained, Oneof_event_level_up, Oneof_event_badge_unlocked, Oneof_event_mission_completed, Oneof_event_streak_changed> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_xp_gained>(event)) return EventCase::kXpGained;
    if (std::holds_alternative<Oneof_event_level_up>(event)) return EventCase::kLevelUp;
    if (std::holds_alternative<Oneof_event_badge_unlocked>(event)) return EventCase::kBadgeUnlocked;
    if (std::holds_alternative<Oneof_event_mission_completed>(event)) return EventCase::kMissionCompleted;
    if (std::holds_alternative<Oneof_event_streak_changed>(event)) return EventCase::kStreakChanged;
    return EventCase::kNone;
  }
};

struct QuestProfile {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int32_t level{};
  std::unique_ptr<::tokuly::quest::v1::Title> title;
  std::vector<std::unique_ptr<::tokuly::quest::v1::Badge>> showcase;
  int32_t badge_count{};
  std::unique_ptr<::tokuly::quest::v1::Streak> streak;
  bool hidden{};
};

struct RerollMissionRequest {
  std::string mission_id{};
};

struct RerollMissionResponse {
  std::unique_ptr<::tokuly::quest::v1::Mission> mission;
  int32_t rerolls_left{};
};

struct RestoreOffer {
  int32_t cost_coins{};
  bool available{};
  std::string available_again_on{};
};

struct RestoreStreakRequest {
  std::string user_id{};
};

struct RestoreStreakResponse {
  std::unique_ptr<::tokuly::quest::v1::Streak> streak;
  int32_t coins_spent{};
};

struct RevokeBadgeRequest {
  std::string user_id{};
  std::string badge_key{};
  std::string reason{};
};

struct RevokeBadgeResponse {
  bool revoked{};
};

struct Reward {
  int32_t coins{};
  int32_t xp{};
  std::unique_ptr<::tokuly::quest::v1::Badge> badge;
};

struct Season {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> name;
  std::string starts_on{};
  std::string ends_on{};
  int64_t xp{};
  int32_t rank{};
  int32_t group_size{};
  int32_t badge_rank{};
  std::unique_ptr<::tokuly::quest::v1::Badge> badge;
  bool final{};
  bool badge_won{};
  ::tokuly::Timestamp ends_at{};
};

struct SetShowcaseRequest {
  std::vector<std::string> badge_keys;
};

struct SetShowcaseResponse {
  std::vector<std::unique_ptr<::tokuly::quest::v1::Badge>> showcase;
};

struct SetTitleRequest {
  std::string badge_key{};
};

struct SetTitleResponse {
  std::unique_ptr<::tokuly::quest::v1::Title> title;
};

struct SourceProgress {
  std::unique_ptr<::tokuly::quest::v1::XpSource> source;
  int32_t xp_today{};
  bool capped{};
};

struct Streak {
  std::unique_ptr<::tokuly::common::v1::UserSummary> friend_;
  int32_t days{};
  int32_t best_days{};
  ::tokuly::quest::v1::StreakState state{};
  ::tokuly::quest::v1::StreakTurn waiting_on{};
  ::tokuly::Timestamp expires_at{};
  int32_t next_milestone{};
  std::string started_on{};
  int32_t lost_days{};
  ::tokuly::Timestamp lost_at{};
  ::tokuly::Timestamp restorable_until{};
};

struct StreakChanged {
  std::unique_ptr<::tokuly::quest::v1::Streak> streak;
  ::tokuly::quest::v1::StreakChange change{};
};

struct Title {
  std::string badge_key{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> text;
};

struct UpdatePreferencesRequest {
  std::optional<bool> show_on_leaderboards;
  std::optional<bool> show_on_profile;
  std::optional<bool> streak_reminders;
};

struct UpdatePreferencesResponse {
  std::unique_ptr<::tokuly::quest::v1::Preferences> preferences;
};

struct XpDay {
  std::string date{};
  int32_t xp{};
  std::vector<std::unique_ptr<::tokuly::quest::v1::XpDaySource>> sources;
};

struct XpDaySource {
  std::string source{};
  int32_t xp{};
};

struct XpGained {
  int32_t xp{};
  std::vector<std::unique_ptr<::tokuly::quest::v1::XpDaySource>> sources;
  std::unique_ptr<::tokuly::quest::v1::LevelProgress> level;
  int32_t xp_today{};
};

struct XpSource {
  std::string key{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> name;
  std::string emoji{};
  int32_t daily_cap{};
};

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::BadgeActionKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeActionKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::BadgeRarity value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeRarity& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::BadgeTier value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeTier& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::LeaderboardPeriod value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LeaderboardPeriod& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::MissionDifficulty value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::MissionDifficulty& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::MissionPeriod value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::MissionPeriod& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::MissionState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::MissionState& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::StreakChange value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::StreakChange& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::StreakState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::StreakState& out);
inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::StreakTurn value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::StreakTurn& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::AwardBadgeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::AwardBadgeRequest& out);
inline bool operator==(const ::tokuly::quest::v1::AwardBadgeRequest& a, const ::tokuly::quest::v1::AwardBadgeRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::AwardBadgeRequest& a, const ::tokuly::quest::v1::AwardBadgeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::AwardBadgeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::AwardBadgeResponse& out);
inline bool operator==(const ::tokuly::quest::v1::AwardBadgeResponse& a, const ::tokuly::quest::v1::AwardBadgeResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::AwardBadgeResponse& a, const ::tokuly::quest::v1::AwardBadgeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Badge& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Badge& out);
inline bool operator==(const ::tokuly::quest::v1::Badge& a, const ::tokuly::quest::v1::Badge& b);
inline bool operator!=(const ::tokuly::quest::v1::Badge& a, const ::tokuly::quest::v1::Badge& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::BadgeAction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeAction& out);
inline bool operator==(const ::tokuly::quest::v1::BadgeAction& a, const ::tokuly::quest::v1::BadgeAction& b);
inline bool operator!=(const ::tokuly::quest::v1::BadgeAction& a, const ::tokuly::quest::v1::BadgeAction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::BadgeFamily& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeFamily& out);
inline bool operator==(const ::tokuly::quest::v1::BadgeFamily& a, const ::tokuly::quest::v1::BadgeFamily& b);
inline bool operator!=(const ::tokuly::quest::v1::BadgeFamily& a, const ::tokuly::quest::v1::BadgeFamily& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ClaimMissionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ClaimMissionRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ClaimMissionRequest& a, const ::tokuly::quest::v1::ClaimMissionRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ClaimMissionRequest& a, const ::tokuly::quest::v1::ClaimMissionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ClaimMissionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ClaimMissionResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ClaimMissionResponse& a, const ::tokuly::quest::v1::ClaimMissionResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ClaimMissionResponse& a, const ::tokuly::quest::v1::ClaimMissionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::DailyBonus& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::DailyBonus& out);
inline bool operator==(const ::tokuly::quest::v1::DailyBonus& a, const ::tokuly::quest::v1::DailyBonus& b);
inline bool operator!=(const ::tokuly::quest::v1::DailyBonus& a, const ::tokuly::quest::v1::DailyBonus& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::EarningRule& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::EarningRule& out);
inline bool operator==(const ::tokuly::quest::v1::EarningRule& a, const ::tokuly::quest::v1::EarningRule& b);
inline bool operator!=(const ::tokuly::quest::v1::EarningRule& a, const ::tokuly::quest::v1::EarningRule& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetBadgeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetBadgeRequest& out);
inline bool operator==(const ::tokuly::quest::v1::GetBadgeRequest& a, const ::tokuly::quest::v1::GetBadgeRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::GetBadgeRequest& a, const ::tokuly::quest::v1::GetBadgeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetBadgeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetBadgeResponse& out);
inline bool operator==(const ::tokuly::quest::v1::GetBadgeResponse& a, const ::tokuly::quest::v1::GetBadgeResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::GetBadgeResponse& a, const ::tokuly::quest::v1::GetBadgeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetLeaderboardRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetLeaderboardRequest& out);
inline bool operator==(const ::tokuly::quest::v1::GetLeaderboardRequest& a, const ::tokuly::quest::v1::GetLeaderboardRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::GetLeaderboardRequest& a, const ::tokuly::quest::v1::GetLeaderboardRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetLeaderboardResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetLeaderboardResponse& out);
inline bool operator==(const ::tokuly::quest::v1::GetLeaderboardResponse& a, const ::tokuly::quest::v1::GetLeaderboardResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::GetLeaderboardResponse& a, const ::tokuly::quest::v1::GetLeaderboardResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetPreferencesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetPreferencesRequest& out);
inline bool operator==(const ::tokuly::quest::v1::GetPreferencesRequest& a, const ::tokuly::quest::v1::GetPreferencesRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::GetPreferencesRequest& a, const ::tokuly::quest::v1::GetPreferencesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetPreferencesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetPreferencesResponse& out);
inline bool operator==(const ::tokuly::quest::v1::GetPreferencesResponse& a, const ::tokuly::quest::v1::GetPreferencesResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::GetPreferencesResponse& a, const ::tokuly::quest::v1::GetPreferencesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetProfileRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetProfileRequest& out);
inline bool operator==(const ::tokuly::quest::v1::GetProfileRequest& a, const ::tokuly::quest::v1::GetProfileRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::GetProfileRequest& a, const ::tokuly::quest::v1::GetProfileRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetProfileResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetProfileResponse& out);
inline bool operator==(const ::tokuly::quest::v1::GetProfileResponse& a, const ::tokuly::quest::v1::GetProfileResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::GetProfileResponse& a, const ::tokuly::quest::v1::GetProfileResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetProgressRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetProgressRequest& out);
inline bool operator==(const ::tokuly::quest::v1::GetProgressRequest& a, const ::tokuly::quest::v1::GetProgressRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::GetProgressRequest& a, const ::tokuly::quest::v1::GetProgressRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetProgressResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetProgressResponse& out);
inline bool operator==(const ::tokuly::quest::v1::GetProgressResponse& a, const ::tokuly::quest::v1::GetProgressResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::GetProgressResponse& a, const ::tokuly::quest::v1::GetProgressResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetSeasonRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetSeasonRequest& out);
inline bool operator==(const ::tokuly::quest::v1::GetSeasonRequest& a, const ::tokuly::quest::v1::GetSeasonRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::GetSeasonRequest& a, const ::tokuly::quest::v1::GetSeasonRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetSeasonResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetSeasonResponse& out);
inline bool operator==(const ::tokuly::quest::v1::GetSeasonResponse& a, const ::tokuly::quest::v1::GetSeasonResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::GetSeasonResponse& a, const ::tokuly::quest::v1::GetSeasonResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetStreakRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetStreakRequest& out);
inline bool operator==(const ::tokuly::quest::v1::GetStreakRequest& a, const ::tokuly::quest::v1::GetStreakRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::GetStreakRequest& a, const ::tokuly::quest::v1::GetStreakRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetStreakResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetStreakResponse& out);
inline bool operator==(const ::tokuly::quest::v1::GetStreakResponse& a, const ::tokuly::quest::v1::GetStreakResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::GetStreakResponse& a, const ::tokuly::quest::v1::GetStreakResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Leaderboard& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Leaderboard& out);
inline bool operator==(const ::tokuly::quest::v1::Leaderboard& a, const ::tokuly::quest::v1::Leaderboard& b);
inline bool operator!=(const ::tokuly::quest::v1::Leaderboard& a, const ::tokuly::quest::v1::Leaderboard& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::LeaderboardEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LeaderboardEntry& out);
inline bool operator==(const ::tokuly::quest::v1::LeaderboardEntry& a, const ::tokuly::quest::v1::LeaderboardEntry& b);
inline bool operator!=(const ::tokuly::quest::v1::LeaderboardEntry& a, const ::tokuly::quest::v1::LeaderboardEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::LevelCurve& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LevelCurve& out);
inline bool operator==(const ::tokuly::quest::v1::LevelCurve& a, const ::tokuly::quest::v1::LevelCurve& b);
inline bool operator!=(const ::tokuly::quest::v1::LevelCurve& a, const ::tokuly::quest::v1::LevelCurve& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::LevelProgress& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LevelProgress& out);
inline bool operator==(const ::tokuly::quest::v1::LevelProgress& a, const ::tokuly::quest::v1::LevelProgress& b);
inline bool operator!=(const ::tokuly::quest::v1::LevelProgress& a, const ::tokuly::quest::v1::LevelProgress& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::LevelUp& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LevelUp& out);
inline bool operator==(const ::tokuly::quest::v1::LevelUp& a, const ::tokuly::quest::v1::LevelUp& b);
inline bool operator!=(const ::tokuly::quest::v1::LevelUp& a, const ::tokuly::quest::v1::LevelUp& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListBadgeActionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListBadgeActionsRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListBadgeActionsRequest& a, const ::tokuly::quest::v1::ListBadgeActionsRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListBadgeActionsRequest& a, const ::tokuly::quest::v1::ListBadgeActionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListBadgeActionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListBadgeActionsResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListBadgeActionsResponse& a, const ::tokuly::quest::v1::ListBadgeActionsResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListBadgeActionsResponse& a, const ::tokuly::quest::v1::ListBadgeActionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListBadgeCatalogRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListBadgeCatalogRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListBadgeCatalogRequest& a, const ::tokuly::quest::v1::ListBadgeCatalogRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListBadgeCatalogRequest& a, const ::tokuly::quest::v1::ListBadgeCatalogRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListBadgeCatalogResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListBadgeCatalogResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListBadgeCatalogResponse& a, const ::tokuly::quest::v1::ListBadgeCatalogResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListBadgeCatalogResponse& a, const ::tokuly::quest::v1::ListBadgeCatalogResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListEarningRulesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListEarningRulesRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListEarningRulesRequest& a, const ::tokuly::quest::v1::ListEarningRulesRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListEarningRulesRequest& a, const ::tokuly::quest::v1::ListEarningRulesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListEarningRulesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListEarningRulesResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListEarningRulesResponse& a, const ::tokuly::quest::v1::ListEarningRulesResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListEarningRulesResponse& a, const ::tokuly::quest::v1::ListEarningRulesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListLeaderboardsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListLeaderboardsRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListLeaderboardsRequest& a, const ::tokuly::quest::v1::ListLeaderboardsRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListLeaderboardsRequest& a, const ::tokuly::quest::v1::ListLeaderboardsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListLeaderboardsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListLeaderboardsResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListLeaderboardsResponse& a, const ::tokuly::quest::v1::ListLeaderboardsResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListLeaderboardsResponse& a, const ::tokuly::quest::v1::ListLeaderboardsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListMissionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListMissionsRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListMissionsRequest& a, const ::tokuly::quest::v1::ListMissionsRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListMissionsRequest& a, const ::tokuly::quest::v1::ListMissionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListMissionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListMissionsResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListMissionsResponse& a, const ::tokuly::quest::v1::ListMissionsResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListMissionsResponse& a, const ::tokuly::quest::v1::ListMissionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListSeasonResultsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListSeasonResultsRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListSeasonResultsRequest& a, const ::tokuly::quest::v1::ListSeasonResultsRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListSeasonResultsRequest& a, const ::tokuly::quest::v1::ListSeasonResultsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListSeasonResultsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListSeasonResultsResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListSeasonResultsResponse& a, const ::tokuly::quest::v1::ListSeasonResultsResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListSeasonResultsResponse& a, const ::tokuly::quest::v1::ListSeasonResultsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListStreaksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListStreaksRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListStreaksRequest& a, const ::tokuly::quest::v1::ListStreaksRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListStreaksRequest& a, const ::tokuly::quest::v1::ListStreaksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListStreaksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListStreaksResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListStreaksResponse& a, const ::tokuly::quest::v1::ListStreaksResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListStreaksResponse& a, const ::tokuly::quest::v1::ListStreaksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListUserBadgesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListUserBadgesRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListUserBadgesRequest& a, const ::tokuly::quest::v1::ListUserBadgesRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListUserBadgesRequest& a, const ::tokuly::quest::v1::ListUserBadgesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListUserBadgesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListUserBadgesResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListUserBadgesResponse& a, const ::tokuly::quest::v1::ListUserBadgesResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListUserBadgesResponse& a, const ::tokuly::quest::v1::ListUserBadgesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListXpHistoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListXpHistoryRequest& out);
inline bool operator==(const ::tokuly::quest::v1::ListXpHistoryRequest& a, const ::tokuly::quest::v1::ListXpHistoryRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::ListXpHistoryRequest& a, const ::tokuly::quest::v1::ListXpHistoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListXpHistoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListXpHistoryResponse& out);
inline bool operator==(const ::tokuly::quest::v1::ListXpHistoryResponse& a, const ::tokuly::quest::v1::ListXpHistoryResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::ListXpHistoryResponse& a, const ::tokuly::quest::v1::ListXpHistoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Mission& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Mission& out);
inline bool operator==(const ::tokuly::quest::v1::Mission& a, const ::tokuly::quest::v1::Mission& b);
inline bool operator!=(const ::tokuly::quest::v1::Mission& a, const ::tokuly::quest::v1::Mission& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Preferences& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Preferences& out);
inline bool operator==(const ::tokuly::quest::v1::Preferences& a, const ::tokuly::quest::v1::Preferences& b);
inline bool operator!=(const ::tokuly::quest::v1::Preferences& a, const ::tokuly::quest::v1::Preferences& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Progress& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Progress& out);
inline bool operator==(const ::tokuly::quest::v1::Progress& a, const ::tokuly::quest::v1::Progress& b);
inline bool operator!=(const ::tokuly::quest::v1::Progress& a, const ::tokuly::quest::v1::Progress& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::QuestEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::QuestEvent& out);
inline bool operator==(const ::tokuly::quest::v1::QuestEvent& a, const ::tokuly::quest::v1::QuestEvent& b);
inline bool operator!=(const ::tokuly::quest::v1::QuestEvent& a, const ::tokuly::quest::v1::QuestEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::QuestProfile& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::QuestProfile& out);
inline bool operator==(const ::tokuly::quest::v1::QuestProfile& a, const ::tokuly::quest::v1::QuestProfile& b);
inline bool operator!=(const ::tokuly::quest::v1::QuestProfile& a, const ::tokuly::quest::v1::QuestProfile& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RerollMissionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RerollMissionRequest& out);
inline bool operator==(const ::tokuly::quest::v1::RerollMissionRequest& a, const ::tokuly::quest::v1::RerollMissionRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::RerollMissionRequest& a, const ::tokuly::quest::v1::RerollMissionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RerollMissionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RerollMissionResponse& out);
inline bool operator==(const ::tokuly::quest::v1::RerollMissionResponse& a, const ::tokuly::quest::v1::RerollMissionResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::RerollMissionResponse& a, const ::tokuly::quest::v1::RerollMissionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RestoreOffer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RestoreOffer& out);
inline bool operator==(const ::tokuly::quest::v1::RestoreOffer& a, const ::tokuly::quest::v1::RestoreOffer& b);
inline bool operator!=(const ::tokuly::quest::v1::RestoreOffer& a, const ::tokuly::quest::v1::RestoreOffer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RestoreStreakRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RestoreStreakRequest& out);
inline bool operator==(const ::tokuly::quest::v1::RestoreStreakRequest& a, const ::tokuly::quest::v1::RestoreStreakRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::RestoreStreakRequest& a, const ::tokuly::quest::v1::RestoreStreakRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RestoreStreakResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RestoreStreakResponse& out);
inline bool operator==(const ::tokuly::quest::v1::RestoreStreakResponse& a, const ::tokuly::quest::v1::RestoreStreakResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::RestoreStreakResponse& a, const ::tokuly::quest::v1::RestoreStreakResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RevokeBadgeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RevokeBadgeRequest& out);
inline bool operator==(const ::tokuly::quest::v1::RevokeBadgeRequest& a, const ::tokuly::quest::v1::RevokeBadgeRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::RevokeBadgeRequest& a, const ::tokuly::quest::v1::RevokeBadgeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RevokeBadgeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RevokeBadgeResponse& out);
inline bool operator==(const ::tokuly::quest::v1::RevokeBadgeResponse& a, const ::tokuly::quest::v1::RevokeBadgeResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::RevokeBadgeResponse& a, const ::tokuly::quest::v1::RevokeBadgeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Reward& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Reward& out);
inline bool operator==(const ::tokuly::quest::v1::Reward& a, const ::tokuly::quest::v1::Reward& b);
inline bool operator!=(const ::tokuly::quest::v1::Reward& a, const ::tokuly::quest::v1::Reward& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Season& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Season& out);
inline bool operator==(const ::tokuly::quest::v1::Season& a, const ::tokuly::quest::v1::Season& b);
inline bool operator!=(const ::tokuly::quest::v1::Season& a, const ::tokuly::quest::v1::Season& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SetShowcaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SetShowcaseRequest& out);
inline bool operator==(const ::tokuly::quest::v1::SetShowcaseRequest& a, const ::tokuly::quest::v1::SetShowcaseRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::SetShowcaseRequest& a, const ::tokuly::quest::v1::SetShowcaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SetShowcaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SetShowcaseResponse& out);
inline bool operator==(const ::tokuly::quest::v1::SetShowcaseResponse& a, const ::tokuly::quest::v1::SetShowcaseResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::SetShowcaseResponse& a, const ::tokuly::quest::v1::SetShowcaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SetTitleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SetTitleRequest& out);
inline bool operator==(const ::tokuly::quest::v1::SetTitleRequest& a, const ::tokuly::quest::v1::SetTitleRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::SetTitleRequest& a, const ::tokuly::quest::v1::SetTitleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SetTitleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SetTitleResponse& out);
inline bool operator==(const ::tokuly::quest::v1::SetTitleResponse& a, const ::tokuly::quest::v1::SetTitleResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::SetTitleResponse& a, const ::tokuly::quest::v1::SetTitleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SourceProgress& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SourceProgress& out);
inline bool operator==(const ::tokuly::quest::v1::SourceProgress& a, const ::tokuly::quest::v1::SourceProgress& b);
inline bool operator!=(const ::tokuly::quest::v1::SourceProgress& a, const ::tokuly::quest::v1::SourceProgress& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Streak& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Streak& out);
inline bool operator==(const ::tokuly::quest::v1::Streak& a, const ::tokuly::quest::v1::Streak& b);
inline bool operator!=(const ::tokuly::quest::v1::Streak& a, const ::tokuly::quest::v1::Streak& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::StreakChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::StreakChanged& out);
inline bool operator==(const ::tokuly::quest::v1::StreakChanged& a, const ::tokuly::quest::v1::StreakChanged& b);
inline bool operator!=(const ::tokuly::quest::v1::StreakChanged& a, const ::tokuly::quest::v1::StreakChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Title& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Title& out);
inline bool operator==(const ::tokuly::quest::v1::Title& a, const ::tokuly::quest::v1::Title& b);
inline bool operator!=(const ::tokuly::quest::v1::Title& a, const ::tokuly::quest::v1::Title& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::UpdatePreferencesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::UpdatePreferencesRequest& out);
inline bool operator==(const ::tokuly::quest::v1::UpdatePreferencesRequest& a, const ::tokuly::quest::v1::UpdatePreferencesRequest& b);
inline bool operator!=(const ::tokuly::quest::v1::UpdatePreferencesRequest& a, const ::tokuly::quest::v1::UpdatePreferencesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::UpdatePreferencesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::UpdatePreferencesResponse& out);
inline bool operator==(const ::tokuly::quest::v1::UpdatePreferencesResponse& a, const ::tokuly::quest::v1::UpdatePreferencesResponse& b);
inline bool operator!=(const ::tokuly::quest::v1::UpdatePreferencesResponse& a, const ::tokuly::quest::v1::UpdatePreferencesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::XpDay& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::XpDay& out);
inline bool operator==(const ::tokuly::quest::v1::XpDay& a, const ::tokuly::quest::v1::XpDay& b);
inline bool operator!=(const ::tokuly::quest::v1::XpDay& a, const ::tokuly::quest::v1::XpDay& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::XpDaySource& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::XpDaySource& out);
inline bool operator==(const ::tokuly::quest::v1::XpDaySource& a, const ::tokuly::quest::v1::XpDaySource& b);
inline bool operator!=(const ::tokuly::quest::v1::XpDaySource& a, const ::tokuly::quest::v1::XpDaySource& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::XpGained& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::XpGained& out);
inline bool operator==(const ::tokuly::quest::v1::XpGained& a, const ::tokuly::quest::v1::XpGained& b);
inline bool operator!=(const ::tokuly::quest::v1::XpGained& a, const ::tokuly::quest::v1::XpGained& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::XpSource& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::XpSource& out);
inline bool operator==(const ::tokuly::quest::v1::XpSource& a, const ::tokuly::quest::v1::XpSource& b);
inline bool operator!=(const ::tokuly::quest::v1::XpSource& a, const ::tokuly::quest::v1::XpSource& b);

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::BadgeActionKind value) {
  switch (value) {
    case ::tokuly::quest::v1::BadgeActionKind::BADGE_ACTION_KIND_UNSPECIFIED: return ::tokuly::Json("BADGE_ACTION_KIND_UNSPECIFIED");
    case ::tokuly::quest::v1::BadgeActionKind::BADGE_ACTION_KIND_AWARDED: return ::tokuly::Json("BADGE_ACTION_KIND_AWARDED");
    case ::tokuly::quest::v1::BadgeActionKind::BADGE_ACTION_KIND_REVOKED: return ::tokuly::Json("BADGE_ACTION_KIND_REVOKED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeActionKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "BADGE_ACTION_KIND_UNSPECIFIED") { out = ::tokuly::quest::v1::BadgeActionKind::BADGE_ACTION_KIND_UNSPECIFIED; return; }
    if (name == "BADGE_ACTION_KIND_AWARDED") { out = ::tokuly::quest::v1::BadgeActionKind::BADGE_ACTION_KIND_AWARDED; return; }
    if (name == "BADGE_ACTION_KIND_REVOKED") { out = ::tokuly::quest::v1::BadgeActionKind::BADGE_ACTION_KIND_REVOKED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::BadgeActionKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::BadgeRarity value) {
  switch (value) {
    case ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_UNSPECIFIED: return ::tokuly::Json("BADGE_RARITY_UNSPECIFIED");
    case ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_COMMON: return ::tokuly::Json("BADGE_RARITY_COMMON");
    case ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_UNCOMMON: return ::tokuly::Json("BADGE_RARITY_UNCOMMON");
    case ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_RARE: return ::tokuly::Json("BADGE_RARITY_RARE");
    case ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_EPIC: return ::tokuly::Json("BADGE_RARITY_EPIC");
    case ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_LEGENDARY: return ::tokuly::Json("BADGE_RARITY_LEGENDARY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeRarity& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "BADGE_RARITY_UNSPECIFIED") { out = ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_UNSPECIFIED; return; }
    if (name == "BADGE_RARITY_COMMON") { out = ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_COMMON; return; }
    if (name == "BADGE_RARITY_UNCOMMON") { out = ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_UNCOMMON; return; }
    if (name == "BADGE_RARITY_RARE") { out = ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_RARE; return; }
    if (name == "BADGE_RARITY_EPIC") { out = ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_EPIC; return; }
    if (name == "BADGE_RARITY_LEGENDARY") { out = ::tokuly::quest::v1::BadgeRarity::BADGE_RARITY_LEGENDARY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::BadgeRarity>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::BadgeTier value) {
  switch (value) {
    case ::tokuly::quest::v1::BadgeTier::BADGE_TIER_UNSPECIFIED: return ::tokuly::Json("BADGE_TIER_UNSPECIFIED");
    case ::tokuly::quest::v1::BadgeTier::BADGE_TIER_BRONZE: return ::tokuly::Json("BADGE_TIER_BRONZE");
    case ::tokuly::quest::v1::BadgeTier::BADGE_TIER_SILVER: return ::tokuly::Json("BADGE_TIER_SILVER");
    case ::tokuly::quest::v1::BadgeTier::BADGE_TIER_GOLD: return ::tokuly::Json("BADGE_TIER_GOLD");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeTier& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "BADGE_TIER_UNSPECIFIED") { out = ::tokuly::quest::v1::BadgeTier::BADGE_TIER_UNSPECIFIED; return; }
    if (name == "BADGE_TIER_BRONZE") { out = ::tokuly::quest::v1::BadgeTier::BADGE_TIER_BRONZE; return; }
    if (name == "BADGE_TIER_SILVER") { out = ::tokuly::quest::v1::BadgeTier::BADGE_TIER_SILVER; return; }
    if (name == "BADGE_TIER_GOLD") { out = ::tokuly::quest::v1::BadgeTier::BADGE_TIER_GOLD; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::BadgeTier>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::LeaderboardPeriod value) {
  switch (value) {
    case ::tokuly::quest::v1::LeaderboardPeriod::LEADERBOARD_PERIOD_UNSPECIFIED: return ::tokuly::Json("LEADERBOARD_PERIOD_UNSPECIFIED");
    case ::tokuly::quest::v1::LeaderboardPeriod::LEADERBOARD_PERIOD_WEEK: return ::tokuly::Json("LEADERBOARD_PERIOD_WEEK");
    case ::tokuly::quest::v1::LeaderboardPeriod::LEADERBOARD_PERIOD_SEASON: return ::tokuly::Json("LEADERBOARD_PERIOD_SEASON");
    case ::tokuly::quest::v1::LeaderboardPeriod::LEADERBOARD_PERIOD_ALL_TIME: return ::tokuly::Json("LEADERBOARD_PERIOD_ALL_TIME");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LeaderboardPeriod& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "LEADERBOARD_PERIOD_UNSPECIFIED") { out = ::tokuly::quest::v1::LeaderboardPeriod::LEADERBOARD_PERIOD_UNSPECIFIED; return; }
    if (name == "LEADERBOARD_PERIOD_WEEK") { out = ::tokuly::quest::v1::LeaderboardPeriod::LEADERBOARD_PERIOD_WEEK; return; }
    if (name == "LEADERBOARD_PERIOD_SEASON") { out = ::tokuly::quest::v1::LeaderboardPeriod::LEADERBOARD_PERIOD_SEASON; return; }
    if (name == "LEADERBOARD_PERIOD_ALL_TIME") { out = ::tokuly::quest::v1::LeaderboardPeriod::LEADERBOARD_PERIOD_ALL_TIME; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::LeaderboardPeriod>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::MissionDifficulty value) {
  switch (value) {
    case ::tokuly::quest::v1::MissionDifficulty::MISSION_DIFFICULTY_UNSPECIFIED: return ::tokuly::Json("MISSION_DIFFICULTY_UNSPECIFIED");
    case ::tokuly::quest::v1::MissionDifficulty::MISSION_DIFFICULTY_EASY: return ::tokuly::Json("MISSION_DIFFICULTY_EASY");
    case ::tokuly::quest::v1::MissionDifficulty::MISSION_DIFFICULTY_NORMAL: return ::tokuly::Json("MISSION_DIFFICULTY_NORMAL");
    case ::tokuly::quest::v1::MissionDifficulty::MISSION_DIFFICULTY_HARD: return ::tokuly::Json("MISSION_DIFFICULTY_HARD");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::MissionDifficulty& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MISSION_DIFFICULTY_UNSPECIFIED") { out = ::tokuly::quest::v1::MissionDifficulty::MISSION_DIFFICULTY_UNSPECIFIED; return; }
    if (name == "MISSION_DIFFICULTY_EASY") { out = ::tokuly::quest::v1::MissionDifficulty::MISSION_DIFFICULTY_EASY; return; }
    if (name == "MISSION_DIFFICULTY_NORMAL") { out = ::tokuly::quest::v1::MissionDifficulty::MISSION_DIFFICULTY_NORMAL; return; }
    if (name == "MISSION_DIFFICULTY_HARD") { out = ::tokuly::quest::v1::MissionDifficulty::MISSION_DIFFICULTY_HARD; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::MissionDifficulty>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::MissionPeriod value) {
  switch (value) {
    case ::tokuly::quest::v1::MissionPeriod::MISSION_PERIOD_UNSPECIFIED: return ::tokuly::Json("MISSION_PERIOD_UNSPECIFIED");
    case ::tokuly::quest::v1::MissionPeriod::MISSION_PERIOD_DAILY: return ::tokuly::Json("MISSION_PERIOD_DAILY");
    case ::tokuly::quest::v1::MissionPeriod::MISSION_PERIOD_WEEKLY: return ::tokuly::Json("MISSION_PERIOD_WEEKLY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::MissionPeriod& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MISSION_PERIOD_UNSPECIFIED") { out = ::tokuly::quest::v1::MissionPeriod::MISSION_PERIOD_UNSPECIFIED; return; }
    if (name == "MISSION_PERIOD_DAILY") { out = ::tokuly::quest::v1::MissionPeriod::MISSION_PERIOD_DAILY; return; }
    if (name == "MISSION_PERIOD_WEEKLY") { out = ::tokuly::quest::v1::MissionPeriod::MISSION_PERIOD_WEEKLY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::MissionPeriod>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::MissionState value) {
  switch (value) {
    case ::tokuly::quest::v1::MissionState::MISSION_STATE_UNSPECIFIED: return ::tokuly::Json("MISSION_STATE_UNSPECIFIED");
    case ::tokuly::quest::v1::MissionState::MISSION_STATE_ACTIVE: return ::tokuly::Json("MISSION_STATE_ACTIVE");
    case ::tokuly::quest::v1::MissionState::MISSION_STATE_COMPLETED: return ::tokuly::Json("MISSION_STATE_COMPLETED");
    case ::tokuly::quest::v1::MissionState::MISSION_STATE_CLAIMED: return ::tokuly::Json("MISSION_STATE_CLAIMED");
    case ::tokuly::quest::v1::MissionState::MISSION_STATE_EXPIRED: return ::tokuly::Json("MISSION_STATE_EXPIRED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::MissionState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MISSION_STATE_UNSPECIFIED") { out = ::tokuly::quest::v1::MissionState::MISSION_STATE_UNSPECIFIED; return; }
    if (name == "MISSION_STATE_ACTIVE") { out = ::tokuly::quest::v1::MissionState::MISSION_STATE_ACTIVE; return; }
    if (name == "MISSION_STATE_COMPLETED") { out = ::tokuly::quest::v1::MissionState::MISSION_STATE_COMPLETED; return; }
    if (name == "MISSION_STATE_CLAIMED") { out = ::tokuly::quest::v1::MissionState::MISSION_STATE_CLAIMED; return; }
    if (name == "MISSION_STATE_EXPIRED") { out = ::tokuly::quest::v1::MissionState::MISSION_STATE_EXPIRED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::MissionState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::StreakChange value) {
  switch (value) {
    case ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_UNSPECIFIED: return ::tokuly::Json("STREAK_CHANGE_UNSPECIFIED");
    case ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_EXTENDED: return ::tokuly::Json("STREAK_CHANGE_EXTENDED");
    case ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_MILESTONE: return ::tokuly::Json("STREAK_CHANGE_MILESTONE");
    case ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_EXPIRING: return ::tokuly::Json("STREAK_CHANGE_EXPIRING");
    case ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_LOST: return ::tokuly::Json("STREAK_CHANGE_LOST");
    case ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_RESTORED: return ::tokuly::Json("STREAK_CHANGE_RESTORED");
    case ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_ENDED: return ::tokuly::Json("STREAK_CHANGE_ENDED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::StreakChange& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STREAK_CHANGE_UNSPECIFIED") { out = ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_UNSPECIFIED; return; }
    if (name == "STREAK_CHANGE_EXTENDED") { out = ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_EXTENDED; return; }
    if (name == "STREAK_CHANGE_MILESTONE") { out = ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_MILESTONE; return; }
    if (name == "STREAK_CHANGE_EXPIRING") { out = ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_EXPIRING; return; }
    if (name == "STREAK_CHANGE_LOST") { out = ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_LOST; return; }
    if (name == "STREAK_CHANGE_RESTORED") { out = ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_RESTORED; return; }
    if (name == "STREAK_CHANGE_ENDED") { out = ::tokuly::quest::v1::StreakChange::STREAK_CHANGE_ENDED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::StreakChange>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::StreakState value) {
  switch (value) {
    case ::tokuly::quest::v1::StreakState::STREAK_STATE_UNSPECIFIED: return ::tokuly::Json("STREAK_STATE_UNSPECIFIED");
    case ::tokuly::quest::v1::StreakState::STREAK_STATE_NONE: return ::tokuly::Json("STREAK_STATE_NONE");
    case ::tokuly::quest::v1::StreakState::STREAK_STATE_ACTIVE: return ::tokuly::Json("STREAK_STATE_ACTIVE");
    case ::tokuly::quest::v1::StreakState::STREAK_STATE_EXPIRING: return ::tokuly::Json("STREAK_STATE_EXPIRING");
    case ::tokuly::quest::v1::StreakState::STREAK_STATE_LOST: return ::tokuly::Json("STREAK_STATE_LOST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::StreakState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STREAK_STATE_UNSPECIFIED") { out = ::tokuly::quest::v1::StreakState::STREAK_STATE_UNSPECIFIED; return; }
    if (name == "STREAK_STATE_NONE") { out = ::tokuly::quest::v1::StreakState::STREAK_STATE_NONE; return; }
    if (name == "STREAK_STATE_ACTIVE") { out = ::tokuly::quest::v1::StreakState::STREAK_STATE_ACTIVE; return; }
    if (name == "STREAK_STATE_EXPIRING") { out = ::tokuly::quest::v1::StreakState::STREAK_STATE_EXPIRING; return; }
    if (name == "STREAK_STATE_LOST") { out = ::tokuly::quest::v1::StreakState::STREAK_STATE_LOST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::StreakState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::quest::v1::StreakTurn value) {
  switch (value) {
    case ::tokuly::quest::v1::StreakTurn::STREAK_TURN_UNSPECIFIED: return ::tokuly::Json("STREAK_TURN_UNSPECIFIED");
    case ::tokuly::quest::v1::StreakTurn::STREAK_TURN_NONE: return ::tokuly::Json("STREAK_TURN_NONE");
    case ::tokuly::quest::v1::StreakTurn::STREAK_TURN_MINE: return ::tokuly::Json("STREAK_TURN_MINE");
    case ::tokuly::quest::v1::StreakTurn::STREAK_TURN_THEIRS: return ::tokuly::Json("STREAK_TURN_THEIRS");
    case ::tokuly::quest::v1::StreakTurn::STREAK_TURN_BOTH: return ::tokuly::Json("STREAK_TURN_BOTH");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::StreakTurn& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STREAK_TURN_UNSPECIFIED") { out = ::tokuly::quest::v1::StreakTurn::STREAK_TURN_UNSPECIFIED; return; }
    if (name == "STREAK_TURN_NONE") { out = ::tokuly::quest::v1::StreakTurn::STREAK_TURN_NONE; return; }
    if (name == "STREAK_TURN_MINE") { out = ::tokuly::quest::v1::StreakTurn::STREAK_TURN_MINE; return; }
    if (name == "STREAK_TURN_THEIRS") { out = ::tokuly::quest::v1::StreakTurn::STREAK_TURN_THEIRS; return; }
    if (name == "STREAK_TURN_BOTH") { out = ::tokuly::quest::v1::StreakTurn::STREAK_TURN_BOTH; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::quest::v1::StreakTurn>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::AwardBadgeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.badge_key.empty()) obj["badgeKey"] = toJsonValue(value.badge_key);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::AwardBadgeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("badgeKey")) fromJsonValue(json["badgeKey"], out.badge_key);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::quest::v1::AwardBadgeRequest& a, const ::tokuly::quest::v1::AwardBadgeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::AwardBadgeRequest& a, const ::tokuly::quest::v1::AwardBadgeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::AwardBadgeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.awarded != 0) obj["awarded"] = toJsonValue(value.awarded);
  if (value.badge) obj["badge"] = toJsonValue(*value.badge);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::AwardBadgeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("awarded")) fromJsonValue(json["awarded"], out.awarded);
  if (json.contains("badge")) fromJsonValue(json["badge"], out.badge);
}
inline bool operator==(const ::tokuly::quest::v1::AwardBadgeResponse& a, const ::tokuly::quest::v1::AwardBadgeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::AwardBadgeResponse& a, const ::tokuly::quest::v1::AwardBadgeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Badge& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.family.empty()) obj["family"] = toJsonValue(value.family);
  if (!value.line.empty()) obj["line"] = toJsonValue(value.line);
  if (static_cast<int32_t>(value.tier) != 0) obj["tier"] = toJsonValue(value.tier);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.secret != 0) obj["secret"] = toJsonValue(value.secret);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (static_cast<int32_t>(value.rarity) != 0) obj["rarity"] = toJsonValue(value.rarity);
  if (value.owner_share != 0) obj["ownerShare"] = toJsonValue(value.owner_share);
  if (value.owned != 0) obj["owned"] = toJsonValue(value.owned);
  if (value.earned_at.seconds != 0 || value.earned_at.nanos != 0) obj["earnedAt"] = toJsonValue(value.earned_at);
  if (value.progress != 0) obj["progress"] = toJsonValue(value.progress);
  if (value.target != 0) obj["target"] = toJsonValue(value.target);
  if (value.times != 0) obj["times"] = toJsonValue(value.times);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Badge& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("family")) fromJsonValue(json["family"], out.family);
  if (json.contains("line")) fromJsonValue(json["line"], out.line);
  if (json.contains("tier")) fromJsonValue(json["tier"], out.tier);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("secret")) fromJsonValue(json["secret"], out.secret);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("rarity")) fromJsonValue(json["rarity"], out.rarity);
  if (json.contains("ownerShare")) fromJsonValue(json["ownerShare"], out.owner_share);
  if (json.contains("owned")) fromJsonValue(json["owned"], out.owned);
  if (json.contains("earnedAt")) fromJsonValue(json["earnedAt"], out.earned_at);
  if (json.contains("progress")) fromJsonValue(json["progress"], out.progress);
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
  if (json.contains("times")) fromJsonValue(json["times"], out.times);
}
inline bool operator==(const ::tokuly::quest::v1::Badge& a, const ::tokuly::quest::v1::Badge& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Badge& a, const ::tokuly::quest::v1::Badge& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::BadgeAction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.staff_id.empty()) obj["staffId"] = toJsonValue(value.staff_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.badge_key.empty()) obj["badgeKey"] = toJsonValue(value.badge_key);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.changed != 0) obj["changed"] = toJsonValue(value.changed);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeAction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("staffId")) fromJsonValue(json["staffId"], out.staff_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("badgeKey")) fromJsonValue(json["badgeKey"], out.badge_key);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("changed")) fromJsonValue(json["changed"], out.changed);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::quest::v1::BadgeAction& a, const ::tokuly::quest::v1::BadgeAction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::BadgeAction& a, const ::tokuly::quest::v1::BadgeAction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::BadgeFamily& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.badges.empty()) obj["badges"] = toJsonValue(value.badges);
  if (value.owned_count != 0) obj["ownedCount"] = toJsonValue(value.owned_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::BadgeFamily& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("badges")) fromJsonValue(json["badges"], out.badges);
  if (json.contains("ownedCount")) fromJsonValue(json["ownedCount"], out.owned_count);
}
inline bool operator==(const ::tokuly::quest::v1::BadgeFamily& a, const ::tokuly::quest::v1::BadgeFamily& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::BadgeFamily& a, const ::tokuly::quest::v1::BadgeFamily& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ClaimMissionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.mission_id.empty()) obj["missionId"] = toJsonValue(value.mission_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ClaimMissionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("missionId")) fromJsonValue(json["missionId"], out.mission_id);
}
inline bool operator==(const ::tokuly::quest::v1::ClaimMissionRequest& a, const ::tokuly::quest::v1::ClaimMissionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ClaimMissionRequest& a, const ::tokuly::quest::v1::ClaimMissionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ClaimMissionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.mission) obj["mission"] = toJsonValue(*value.mission);
  if (value.reward) obj["reward"] = toJsonValue(*value.reward);
  if (value.bonus) obj["bonus"] = toJsonValue(*value.bonus);
  if (value.granted != 0) obj["granted"] = toJsonValue(value.granted);
  if (value.progress) obj["progress"] = toJsonValue(*value.progress);
  if (value.daily_bonus) obj["dailyBonus"] = toJsonValue(*value.daily_bonus);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ClaimMissionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mission")) fromJsonValue(json["mission"], out.mission);
  if (json.contains("reward")) fromJsonValue(json["reward"], out.reward);
  if (json.contains("bonus")) fromJsonValue(json["bonus"], out.bonus);
  if (json.contains("granted")) fromJsonValue(json["granted"], out.granted);
  if (json.contains("progress")) fromJsonValue(json["progress"], out.progress);
  if (json.contains("dailyBonus")) fromJsonValue(json["dailyBonus"], out.daily_bonus);
}
inline bool operator==(const ::tokuly::quest::v1::ClaimMissionResponse& a, const ::tokuly::quest::v1::ClaimMissionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ClaimMissionResponse& a, const ::tokuly::quest::v1::ClaimMissionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::DailyBonus& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reward) obj["reward"] = toJsonValue(*value.reward);
  if (value.claimed != 0) obj["claimed"] = toJsonValue(value.claimed);
  if (value.required != 0) obj["required"] = toJsonValue(value.required);
  if (value.granted != 0) obj["granted"] = toJsonValue(value.granted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::DailyBonus& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reward")) fromJsonValue(json["reward"], out.reward);
  if (json.contains("claimed")) fromJsonValue(json["claimed"], out.claimed);
  if (json.contains("required")) fromJsonValue(json["required"], out.required);
  if (json.contains("granted")) fromJsonValue(json["granted"], out.granted);
}
inline bool operator==(const ::tokuly::quest::v1::DailyBonus& a, const ::tokuly::quest::v1::DailyBonus& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::DailyBonus& a, const ::tokuly::quest::v1::DailyBonus& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::EarningRule& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.source.empty()) obj["source"] = toJsonValue(value.source);
  if (value.text) obj["text"] = toJsonValue(*value.text);
  if (value.xp != 0) obj["xp"] = toJsonValue(value.xp);
  if (value.per_unit) obj["perUnit"] = toJsonValue(*value.per_unit);
  if (value.counts_for_streak != 0) obj["countsForStreak"] = toJsonValue(value.counts_for_streak);
  if (value.live != 0) obj["live"] = toJsonValue(value.live);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::EarningRule& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("xp")) fromJsonValue(json["xp"], out.xp);
  if (json.contains("perUnit")) fromJsonValue(json["perUnit"], out.per_unit);
  if (json.contains("countsForStreak")) fromJsonValue(json["countsForStreak"], out.counts_for_streak);
  if (json.contains("live")) fromJsonValue(json["live"], out.live);
}
inline bool operator==(const ::tokuly::quest::v1::EarningRule& a, const ::tokuly::quest::v1::EarningRule& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::EarningRule& a, const ::tokuly::quest::v1::EarningRule& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetBadgeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetBadgeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
}
inline bool operator==(const ::tokuly::quest::v1::GetBadgeRequest& a, const ::tokuly::quest::v1::GetBadgeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetBadgeRequest& a, const ::tokuly::quest::v1::GetBadgeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetBadgeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.badge) obj["badge"] = toJsonValue(*value.badge);
  if (!value.friend_owners.empty()) obj["friendOwners"] = toJsonValue(value.friend_owners);
  if (value.friend_owner_count != 0) obj["friendOwnerCount"] = toJsonValue(value.friend_owner_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetBadgeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("badge")) fromJsonValue(json["badge"], out.badge);
  if (json.contains("friendOwners")) fromJsonValue(json["friendOwners"], out.friend_owners);
  if (json.contains("friendOwnerCount")) fromJsonValue(json["friendOwnerCount"], out.friend_owner_count);
}
inline bool operator==(const ::tokuly::quest::v1::GetBadgeResponse& a, const ::tokuly::quest::v1::GetBadgeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetBadgeResponse& a, const ::tokuly::quest::v1::GetBadgeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetLeaderboardRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.board.empty()) obj["board"] = toJsonValue(value.board);
  if (static_cast<int32_t>(value.period) != 0) obj["period"] = toJsonValue(value.period);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetLeaderboardRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("board")) fromJsonValue(json["board"], out.board);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::quest::v1::GetLeaderboardRequest& a, const ::tokuly::quest::v1::GetLeaderboardRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetLeaderboardRequest& a, const ::tokuly::quest::v1::GetLeaderboardRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetLeaderboardResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.board) obj["board"] = toJsonValue(*value.board);
  if (static_cast<int32_t>(value.period) != 0) obj["period"] = toJsonValue(value.period);
  if (!value.period_start.empty()) obj["periodStart"] = toJsonValue(value.period_start);
  if (!value.period_end.empty()) obj["periodEnd"] = toJsonValue(value.period_end);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.me) obj["me"] = toJsonValue(*value.me);
  if (value.ranked_count != 0) obj["rankedCount"] = toJsonValue(value.ranked_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetLeaderboardResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("board")) fromJsonValue(json["board"], out.board);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("periodStart")) fromJsonValue(json["periodStart"], out.period_start);
  if (json.contains("periodEnd")) fromJsonValue(json["periodEnd"], out.period_end);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
  if (json.contains("rankedCount")) fromJsonValue(json["rankedCount"], out.ranked_count);
}
inline bool operator==(const ::tokuly::quest::v1::GetLeaderboardResponse& a, const ::tokuly::quest::v1::GetLeaderboardResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetLeaderboardResponse& a, const ::tokuly::quest::v1::GetLeaderboardResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetPreferencesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetPreferencesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::quest::v1::GetPreferencesRequest& a, const ::tokuly::quest::v1::GetPreferencesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetPreferencesRequest& a, const ::tokuly::quest::v1::GetPreferencesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetPreferencesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.preferences) obj["preferences"] = toJsonValue(*value.preferences);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetPreferencesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preferences")) fromJsonValue(json["preferences"], out.preferences);
}
inline bool operator==(const ::tokuly::quest::v1::GetPreferencesResponse& a, const ::tokuly::quest::v1::GetPreferencesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetPreferencesResponse& a, const ::tokuly::quest::v1::GetPreferencesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetProfileRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetProfileRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::quest::v1::GetProfileRequest& a, const ::tokuly::quest::v1::GetProfileRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetProfileRequest& a, const ::tokuly::quest::v1::GetProfileRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetProfileResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.profile) obj["profile"] = toJsonValue(*value.profile);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetProfileResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("profile")) fromJsonValue(json["profile"], out.profile);
}
inline bool operator==(const ::tokuly::quest::v1::GetProfileResponse& a, const ::tokuly::quest::v1::GetProfileResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetProfileResponse& a, const ::tokuly::quest::v1::GetProfileResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetProgressRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetProgressRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::quest::v1::GetProgressRequest& a, const ::tokuly::quest::v1::GetProgressRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetProgressRequest& a, const ::tokuly::quest::v1::GetProgressRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetProgressResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.progress) obj["progress"] = toJsonValue(*value.progress);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetProgressResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("progress")) fromJsonValue(json["progress"], out.progress);
}
inline bool operator==(const ::tokuly::quest::v1::GetProgressResponse& a, const ::tokuly::quest::v1::GetProgressResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetProgressResponse& a, const ::tokuly::quest::v1::GetProgressResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetSeasonRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetSeasonRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::quest::v1::GetSeasonRequest& a, const ::tokuly::quest::v1::GetSeasonRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetSeasonRequest& a, const ::tokuly::quest::v1::GetSeasonRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetSeasonResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.season) obj["season"] = toJsonValue(*value.season);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetSeasonResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("season")) fromJsonValue(json["season"], out.season);
}
inline bool operator==(const ::tokuly::quest::v1::GetSeasonResponse& a, const ::tokuly::quest::v1::GetSeasonResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetSeasonResponse& a, const ::tokuly::quest::v1::GetSeasonResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetStreakRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetStreakRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::quest::v1::GetStreakRequest& a, const ::tokuly::quest::v1::GetStreakRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetStreakRequest& a, const ::tokuly::quest::v1::GetStreakRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::GetStreakResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.streak) obj["streak"] = toJsonValue(*value.streak);
  if (value.restore) obj["restore"] = toJsonValue(*value.restore);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::GetStreakResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streak")) fromJsonValue(json["streak"], out.streak);
  if (json.contains("restore")) fromJsonValue(json["restore"], out.restore);
}
inline bool operator==(const ::tokuly::quest::v1::GetStreakResponse& a, const ::tokuly::quest::v1::GetStreakResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::GetStreakResponse& a, const ::tokuly::quest::v1::GetStreakResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Leaderboard& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.unit) obj["unit"] = toJsonValue(*value.unit);
  if (!value.periods.empty()) obj["periods"] = toJsonValue(value.periods);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Leaderboard& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("unit")) fromJsonValue(json["unit"], out.unit);
  if (json.contains("periods")) fromJsonValue(json["periods"], out.periods);
}
inline bool operator==(const ::tokuly::quest::v1::Leaderboard& a, const ::tokuly::quest::v1::Leaderboard& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Leaderboard& a, const ::tokuly::quest::v1::Leaderboard& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::LeaderboardEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.rank != 0) obj["rank"] = toJsonValue(value.rank);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.value != 0) obj["value"] = toJsonValue(value.value);
  if (value.me != 0) obj["me"] = toJsonValue(value.me);
  if (value.level != 0) obj["level"] = toJsonValue(value.level);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LeaderboardEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
  if (json.contains("level")) fromJsonValue(json["level"], out.level);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
}
inline bool operator==(const ::tokuly::quest::v1::LeaderboardEntry& a, const ::tokuly::quest::v1::LeaderboardEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::LeaderboardEntry& a, const ::tokuly::quest::v1::LeaderboardEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::LevelCurve& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.first_level_xp != 0) obj["firstLevelXp"] = toJsonValue(value.first_level_xp);
  if (value.step_xp != 0) obj["stepXp"] = toJsonValue(value.step_xp);
  if (!value.thresholds.empty()) obj["thresholds"] = toJsonValue(value.thresholds);
  if (value.level_up_coins != 0) obj["levelUpCoins"] = toJsonValue(value.level_up_coins);
  if (value.milestone_level_coins != 0) obj["milestoneLevelCoins"] = toJsonValue(value.milestone_level_coins);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LevelCurve& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("firstLevelXp")) fromJsonValue(json["firstLevelXp"], out.first_level_xp);
  if (json.contains("stepXp")) fromJsonValue(json["stepXp"], out.step_xp);
  if (json.contains("thresholds")) fromJsonValue(json["thresholds"], out.thresholds);
  if (json.contains("levelUpCoins")) fromJsonValue(json["levelUpCoins"], out.level_up_coins);
  if (json.contains("milestoneLevelCoins")) fromJsonValue(json["milestoneLevelCoins"], out.milestone_level_coins);
}
inline bool operator==(const ::tokuly::quest::v1::LevelCurve& a, const ::tokuly::quest::v1::LevelCurve& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::LevelCurve& a, const ::tokuly::quest::v1::LevelCurve& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::LevelProgress& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.level != 0) obj["level"] = toJsonValue(value.level);
  if (value.total_xp != 0) obj["totalXp"] = toJsonValue(value.total_xp);
  if (value.xp_into_level != 0) obj["xpIntoLevel"] = toJsonValue(value.xp_into_level);
  if (value.xp_for_next_level != 0) obj["xpForNextLevel"] = toJsonValue(value.xp_for_next_level);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LevelProgress& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("level")) fromJsonValue(json["level"], out.level);
  if (json.contains("totalXp")) fromJsonValue(json["totalXp"], out.total_xp);
  if (json.contains("xpIntoLevel")) fromJsonValue(json["xpIntoLevel"], out.xp_into_level);
  if (json.contains("xpForNextLevel")) fromJsonValue(json["xpForNextLevel"], out.xp_for_next_level);
}
inline bool operator==(const ::tokuly::quest::v1::LevelProgress& a, const ::tokuly::quest::v1::LevelProgress& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::LevelProgress& a, const ::tokuly::quest::v1::LevelProgress& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::LevelUp& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.level != 0) obj["level"] = toJsonValue(value.level);
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.progress) obj["progress"] = toJsonValue(*value.progress);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::LevelUp& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("level")) fromJsonValue(json["level"], out.level);
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("progress")) fromJsonValue(json["progress"], out.progress);
}
inline bool operator==(const ::tokuly::quest::v1::LevelUp& a, const ::tokuly::quest::v1::LevelUp& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::LevelUp& a, const ::tokuly::quest::v1::LevelUp& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListBadgeActionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListBadgeActionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::quest::v1::ListBadgeActionsRequest& a, const ::tokuly::quest::v1::ListBadgeActionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListBadgeActionsRequest& a, const ::tokuly::quest::v1::ListBadgeActionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListBadgeActionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actions.empty()) obj["actions"] = toJsonValue(value.actions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListBadgeActionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actions")) fromJsonValue(json["actions"], out.actions);
}
inline bool operator==(const ::tokuly::quest::v1::ListBadgeActionsResponse& a, const ::tokuly::quest::v1::ListBadgeActionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListBadgeActionsResponse& a, const ::tokuly::quest::v1::ListBadgeActionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListBadgeCatalogRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListBadgeCatalogRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::quest::v1::ListBadgeCatalogRequest& a, const ::tokuly::quest::v1::ListBadgeCatalogRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListBadgeCatalogRequest& a, const ::tokuly::quest::v1::ListBadgeCatalogRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListBadgeCatalogResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.families.empty()) obj["families"] = toJsonValue(value.families);
  if (value.owned_count != 0) obj["ownedCount"] = toJsonValue(value.owned_count);
  if (value.total_count != 0) obj["totalCount"] = toJsonValue(value.total_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListBadgeCatalogResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("families")) fromJsonValue(json["families"], out.families);
  if (json.contains("ownedCount")) fromJsonValue(json["ownedCount"], out.owned_count);
  if (json.contains("totalCount")) fromJsonValue(json["totalCount"], out.total_count);
}
inline bool operator==(const ::tokuly::quest::v1::ListBadgeCatalogResponse& a, const ::tokuly::quest::v1::ListBadgeCatalogResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListBadgeCatalogResponse& a, const ::tokuly::quest::v1::ListBadgeCatalogResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListEarningRulesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListEarningRulesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::quest::v1::ListEarningRulesRequest& a, const ::tokuly::quest::v1::ListEarningRulesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListEarningRulesRequest& a, const ::tokuly::quest::v1::ListEarningRulesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListEarningRulesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sources.empty()) obj["sources"] = toJsonValue(value.sources);
  if (!value.rules.empty()) obj["rules"] = toJsonValue(value.rules);
  if (value.curve) obj["curve"] = toJsonValue(*value.curve);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListEarningRulesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sources")) fromJsonValue(json["sources"], out.sources);
  if (json.contains("rules")) fromJsonValue(json["rules"], out.rules);
  if (json.contains("curve")) fromJsonValue(json["curve"], out.curve);
}
inline bool operator==(const ::tokuly::quest::v1::ListEarningRulesResponse& a, const ::tokuly::quest::v1::ListEarningRulesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListEarningRulesResponse& a, const ::tokuly::quest::v1::ListEarningRulesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListLeaderboardsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListLeaderboardsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::quest::v1::ListLeaderboardsRequest& a, const ::tokuly::quest::v1::ListLeaderboardsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListLeaderboardsRequest& a, const ::tokuly::quest::v1::ListLeaderboardsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListLeaderboardsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.boards.empty()) obj["boards"] = toJsonValue(value.boards);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListLeaderboardsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("boards")) fromJsonValue(json["boards"], out.boards);
}
inline bool operator==(const ::tokuly::quest::v1::ListLeaderboardsResponse& a, const ::tokuly::quest::v1::ListLeaderboardsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListLeaderboardsResponse& a, const ::tokuly::quest::v1::ListLeaderboardsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListMissionsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListMissionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::quest::v1::ListMissionsRequest& a, const ::tokuly::quest::v1::ListMissionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListMissionsRequest& a, const ::tokuly::quest::v1::ListMissionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListMissionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.daily.empty()) obj["daily"] = toJsonValue(value.daily);
  if (value.weekly) obj["weekly"] = toJsonValue(*value.weekly);
  if (value.daily_bonus) obj["dailyBonus"] = toJsonValue(*value.daily_bonus);
  if (value.rerolls_left != 0) obj["rerollsLeft"] = toJsonValue(value.rerolls_left);
  if (!value.unclaimed.empty()) obj["unclaimed"] = toJsonValue(value.unclaimed);
  if (value.daily_resets_at.seconds != 0 || value.daily_resets_at.nanos != 0) obj["dailyResetsAt"] = toJsonValue(value.daily_resets_at);
  if (value.weekly_resets_at.seconds != 0 || value.weekly_resets_at.nanos != 0) obj["weeklyResetsAt"] = toJsonValue(value.weekly_resets_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListMissionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("daily")) fromJsonValue(json["daily"], out.daily);
  if (json.contains("weekly")) fromJsonValue(json["weekly"], out.weekly);
  if (json.contains("dailyBonus")) fromJsonValue(json["dailyBonus"], out.daily_bonus);
  if (json.contains("rerollsLeft")) fromJsonValue(json["rerollsLeft"], out.rerolls_left);
  if (json.contains("unclaimed")) fromJsonValue(json["unclaimed"], out.unclaimed);
  if (json.contains("dailyResetsAt")) fromJsonValue(json["dailyResetsAt"], out.daily_resets_at);
  if (json.contains("weeklyResetsAt")) fromJsonValue(json["weeklyResetsAt"], out.weekly_resets_at);
}
inline bool operator==(const ::tokuly::quest::v1::ListMissionsResponse& a, const ::tokuly::quest::v1::ListMissionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListMissionsResponse& a, const ::tokuly::quest::v1::ListMissionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListSeasonResultsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListSeasonResultsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::quest::v1::ListSeasonResultsRequest& a, const ::tokuly::quest::v1::ListSeasonResultsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListSeasonResultsRequest& a, const ::tokuly::quest::v1::ListSeasonResultsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListSeasonResultsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.seasons.empty()) obj["seasons"] = toJsonValue(value.seasons);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListSeasonResultsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("seasons")) fromJsonValue(json["seasons"], out.seasons);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::quest::v1::ListSeasonResultsResponse& a, const ::tokuly::quest::v1::ListSeasonResultsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListSeasonResultsResponse& a, const ::tokuly::quest::v1::ListSeasonResultsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListStreaksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListStreaksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::quest::v1::ListStreaksRequest& a, const ::tokuly::quest::v1::ListStreaksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListStreaksRequest& a, const ::tokuly::quest::v1::ListStreaksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListStreaksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.streaks.empty()) obj["streaks"] = toJsonValue(value.streaks);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.restore) obj["restore"] = toJsonValue(*value.restore);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListStreaksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streaks")) fromJsonValue(json["streaks"], out.streaks);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("restore")) fromJsonValue(json["restore"], out.restore);
}
inline bool operator==(const ::tokuly::quest::v1::ListStreaksResponse& a, const ::tokuly::quest::v1::ListStreaksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListStreaksResponse& a, const ::tokuly::quest::v1::ListStreaksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListUserBadgesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListUserBadgesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::quest::v1::ListUserBadgesRequest& a, const ::tokuly::quest::v1::ListUserBadgesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListUserBadgesRequest& a, const ::tokuly::quest::v1::ListUserBadgesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListUserBadgesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.badges.empty()) obj["badges"] = toJsonValue(value.badges);
  if (!value.showcase.empty()) obj["showcase"] = toJsonValue(value.showcase);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.hidden != 0) obj["hidden"] = toJsonValue(value.hidden);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListUserBadgesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("badges")) fromJsonValue(json["badges"], out.badges);
  if (json.contains("showcase")) fromJsonValue(json["showcase"], out.showcase);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("hidden")) fromJsonValue(json["hidden"], out.hidden);
}
inline bool operator==(const ::tokuly::quest::v1::ListUserBadgesResponse& a, const ::tokuly::quest::v1::ListUserBadgesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListUserBadgesResponse& a, const ::tokuly::quest::v1::ListUserBadgesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListXpHistoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListXpHistoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::quest::v1::ListXpHistoryRequest& a, const ::tokuly::quest::v1::ListXpHistoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListXpHistoryRequest& a, const ::tokuly::quest::v1::ListXpHistoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::ListXpHistoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::ListXpHistoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::quest::v1::ListXpHistoryResponse& a, const ::tokuly::quest::v1::ListXpHistoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::ListXpHistoryResponse& a, const ::tokuly::quest::v1::ListXpHistoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Mission& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (static_cast<int32_t>(value.period) != 0) obj["period"] = toJsonValue(value.period);
  if (static_cast<int32_t>(value.difficulty) != 0) obj["difficulty"] = toJsonValue(value.difficulty);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.progress != 0) obj["progress"] = toJsonValue(value.progress);
  if (value.target != 0) obj["target"] = toJsonValue(value.target);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.reward) obj["reward"] = toJsonValue(*value.reward);
  if (!value.period_start.empty()) obj["periodStart"] = toJsonValue(value.period_start);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (value.completed_at.seconds != 0 || value.completed_at.nanos != 0) obj["completedAt"] = toJsonValue(value.completed_at);
  if (value.claimed_at.seconds != 0 || value.claimed_at.nanos != 0) obj["claimedAt"] = toJsonValue(value.claimed_at);
  if (value.rerolled != 0) obj["rerolled"] = toJsonValue(value.rerolled);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Mission& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("difficulty")) fromJsonValue(json["difficulty"], out.difficulty);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("progress")) fromJsonValue(json["progress"], out.progress);
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("reward")) fromJsonValue(json["reward"], out.reward);
  if (json.contains("periodStart")) fromJsonValue(json["periodStart"], out.period_start);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("completedAt")) fromJsonValue(json["completedAt"], out.completed_at);
  if (json.contains("claimedAt")) fromJsonValue(json["claimedAt"], out.claimed_at);
  if (json.contains("rerolled")) fromJsonValue(json["rerolled"], out.rerolled);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
}
inline bool operator==(const ::tokuly::quest::v1::Mission& a, const ::tokuly::quest::v1::Mission& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Mission& a, const ::tokuly::quest::v1::Mission& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Preferences& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.show_on_leaderboards != 0) obj["showOnLeaderboards"] = toJsonValue(value.show_on_leaderboards);
  if (value.show_on_profile != 0) obj["showOnProfile"] = toJsonValue(value.show_on_profile);
  if (value.streak_reminders != 0) obj["streakReminders"] = toJsonValue(value.streak_reminders);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Preferences& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("showOnLeaderboards")) fromJsonValue(json["showOnLeaderboards"], out.show_on_leaderboards);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
  if (json.contains("streakReminders")) fromJsonValue(json["streakReminders"], out.streak_reminders);
}
inline bool operator==(const ::tokuly::quest::v1::Preferences& a, const ::tokuly::quest::v1::Preferences& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Preferences& a, const ::tokuly::quest::v1::Preferences& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Progress& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.level) obj["level"] = toJsonValue(*value.level);
  if (value.xp_today != 0) obj["xpToday"] = toJsonValue(value.xp_today);
  if (!value.sources.empty()) obj["sources"] = toJsonValue(value.sources);
  if (!value.today.empty()) obj["today"] = toJsonValue(value.today);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  if (value.day_resets_at.seconds != 0 || value.day_resets_at.nanos != 0) obj["dayResetsAt"] = toJsonValue(value.day_resets_at);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.badge_count != 0) obj["badgeCount"] = toJsonValue(value.badge_count);
  if (value.active_days != 0) obj["activeDays"] = toJsonValue(value.active_days);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Progress& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("level")) fromJsonValue(json["level"], out.level);
  if (json.contains("xpToday")) fromJsonValue(json["xpToday"], out.xp_today);
  if (json.contains("sources")) fromJsonValue(json["sources"], out.sources);
  if (json.contains("today")) fromJsonValue(json["today"], out.today);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
  if (json.contains("dayResetsAt")) fromJsonValue(json["dayResetsAt"], out.day_resets_at);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("badgeCount")) fromJsonValue(json["badgeCount"], out.badge_count);
  if (json.contains("activeDays")) fromJsonValue(json["activeDays"], out.active_days);
}
inline bool operator==(const ::tokuly::quest::v1::Progress& a, const ::tokuly::quest::v1::Progress& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Progress& a, const ::tokuly::quest::v1::Progress& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::QuestEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::quest::v1::QuestEvent::Oneof_event_xp_gained>(&value.event)) {
    if (alt->value) obj["xpGained"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::quest::v1::QuestEvent::Oneof_event_level_up>(&value.event)) {
    if (alt->value) obj["levelUp"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::quest::v1::QuestEvent::Oneof_event_badge_unlocked>(&value.event)) {
    if (alt->value) obj["badgeUnlocked"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::quest::v1::QuestEvent::Oneof_event_mission_completed>(&value.event)) {
    if (alt->value) obj["missionCompleted"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::quest::v1::QuestEvent::Oneof_event_streak_changed>(&value.event)) {
    if (alt->value) obj["streakChanged"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::QuestEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("xpGained")) {
    auto tmp = std::make_unique<::tokuly::quest::v1::XpGained>();
    fromJsonValue(json["xpGained"], *tmp);
    out.event = ::tokuly::quest::v1::QuestEvent::Oneof_event_xp_gained{std::move(tmp)};
  }
  if (json.contains("levelUp")) {
    auto tmp = std::make_unique<::tokuly::quest::v1::LevelUp>();
    fromJsonValue(json["levelUp"], *tmp);
    out.event = ::tokuly::quest::v1::QuestEvent::Oneof_event_level_up{std::move(tmp)};
  }
  if (json.contains("badgeUnlocked")) {
    auto tmp = std::make_unique<::tokuly::quest::v1::Badge>();
    fromJsonValue(json["badgeUnlocked"], *tmp);
    out.event = ::tokuly::quest::v1::QuestEvent::Oneof_event_badge_unlocked{std::move(tmp)};
  }
  if (json.contains("missionCompleted")) {
    auto tmp = std::make_unique<::tokuly::quest::v1::Mission>();
    fromJsonValue(json["missionCompleted"], *tmp);
    out.event = ::tokuly::quest::v1::QuestEvent::Oneof_event_mission_completed{std::move(tmp)};
  }
  if (json.contains("streakChanged")) {
    auto tmp = std::make_unique<::tokuly::quest::v1::StreakChanged>();
    fromJsonValue(json["streakChanged"], *tmp);
    out.event = ::tokuly::quest::v1::QuestEvent::Oneof_event_streak_changed{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::quest::v1::QuestEvent& a, const ::tokuly::quest::v1::QuestEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::QuestEvent& a, const ::tokuly::quest::v1::QuestEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::QuestProfile& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.level != 0) obj["level"] = toJsonValue(value.level);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (!value.showcase.empty()) obj["showcase"] = toJsonValue(value.showcase);
  if (value.badge_count != 0) obj["badgeCount"] = toJsonValue(value.badge_count);
  if (value.streak) obj["streak"] = toJsonValue(*value.streak);
  if (value.hidden != 0) obj["hidden"] = toJsonValue(value.hidden);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::QuestProfile& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("level")) fromJsonValue(json["level"], out.level);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("showcase")) fromJsonValue(json["showcase"], out.showcase);
  if (json.contains("badgeCount")) fromJsonValue(json["badgeCount"], out.badge_count);
  if (json.contains("streak")) fromJsonValue(json["streak"], out.streak);
  if (json.contains("hidden")) fromJsonValue(json["hidden"], out.hidden);
}
inline bool operator==(const ::tokuly::quest::v1::QuestProfile& a, const ::tokuly::quest::v1::QuestProfile& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::QuestProfile& a, const ::tokuly::quest::v1::QuestProfile& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RerollMissionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.mission_id.empty()) obj["missionId"] = toJsonValue(value.mission_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RerollMissionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("missionId")) fromJsonValue(json["missionId"], out.mission_id);
}
inline bool operator==(const ::tokuly::quest::v1::RerollMissionRequest& a, const ::tokuly::quest::v1::RerollMissionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::RerollMissionRequest& a, const ::tokuly::quest::v1::RerollMissionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RerollMissionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.mission) obj["mission"] = toJsonValue(*value.mission);
  if (value.rerolls_left != 0) obj["rerollsLeft"] = toJsonValue(value.rerolls_left);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RerollMissionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mission")) fromJsonValue(json["mission"], out.mission);
  if (json.contains("rerollsLeft")) fromJsonValue(json["rerollsLeft"], out.rerolls_left);
}
inline bool operator==(const ::tokuly::quest::v1::RerollMissionResponse& a, const ::tokuly::quest::v1::RerollMissionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::RerollMissionResponse& a, const ::tokuly::quest::v1::RerollMissionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RestoreOffer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.cost_coins != 0) obj["costCoins"] = toJsonValue(value.cost_coins);
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  if (!value.available_again_on.empty()) obj["availableAgainOn"] = toJsonValue(value.available_again_on);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RestoreOffer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("costCoins")) fromJsonValue(json["costCoins"], out.cost_coins);
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
  if (json.contains("availableAgainOn")) fromJsonValue(json["availableAgainOn"], out.available_again_on);
}
inline bool operator==(const ::tokuly::quest::v1::RestoreOffer& a, const ::tokuly::quest::v1::RestoreOffer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::RestoreOffer& a, const ::tokuly::quest::v1::RestoreOffer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RestoreStreakRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RestoreStreakRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::quest::v1::RestoreStreakRequest& a, const ::tokuly::quest::v1::RestoreStreakRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::RestoreStreakRequest& a, const ::tokuly::quest::v1::RestoreStreakRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RestoreStreakResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.streak) obj["streak"] = toJsonValue(*value.streak);
  if (value.coins_spent != 0) obj["coinsSpent"] = toJsonValue(value.coins_spent);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RestoreStreakResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streak")) fromJsonValue(json["streak"], out.streak);
  if (json.contains("coinsSpent")) fromJsonValue(json["coinsSpent"], out.coins_spent);
}
inline bool operator==(const ::tokuly::quest::v1::RestoreStreakResponse& a, const ::tokuly::quest::v1::RestoreStreakResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::RestoreStreakResponse& a, const ::tokuly::quest::v1::RestoreStreakResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RevokeBadgeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.badge_key.empty()) obj["badgeKey"] = toJsonValue(value.badge_key);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RevokeBadgeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("badgeKey")) fromJsonValue(json["badgeKey"], out.badge_key);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::quest::v1::RevokeBadgeRequest& a, const ::tokuly::quest::v1::RevokeBadgeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::RevokeBadgeRequest& a, const ::tokuly::quest::v1::RevokeBadgeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::RevokeBadgeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.revoked != 0) obj["revoked"] = toJsonValue(value.revoked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::RevokeBadgeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("revoked")) fromJsonValue(json["revoked"], out.revoked);
}
inline bool operator==(const ::tokuly::quest::v1::RevokeBadgeResponse& a, const ::tokuly::quest::v1::RevokeBadgeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::RevokeBadgeResponse& a, const ::tokuly::quest::v1::RevokeBadgeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Reward& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.coins != 0) obj["coins"] = toJsonValue(value.coins);
  if (value.xp != 0) obj["xp"] = toJsonValue(value.xp);
  if (value.badge) obj["badge"] = toJsonValue(*value.badge);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Reward& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("coins")) fromJsonValue(json["coins"], out.coins);
  if (json.contains("xp")) fromJsonValue(json["xp"], out.xp);
  if (json.contains("badge")) fromJsonValue(json["badge"], out.badge);
}
inline bool operator==(const ::tokuly::quest::v1::Reward& a, const ::tokuly::quest::v1::Reward& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Reward& a, const ::tokuly::quest::v1::Reward& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Season& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (!value.starts_on.empty()) obj["startsOn"] = toJsonValue(value.starts_on);
  if (!value.ends_on.empty()) obj["endsOn"] = toJsonValue(value.ends_on);
  if (value.xp != 0) obj["xp"] = toJsonValue(value.xp);
  if (value.rank != 0) obj["rank"] = toJsonValue(value.rank);
  if (value.group_size != 0) obj["groupSize"] = toJsonValue(value.group_size);
  if (value.badge_rank != 0) obj["badgeRank"] = toJsonValue(value.badge_rank);
  if (value.badge) obj["badge"] = toJsonValue(*value.badge);
  if (value.final != 0) obj["final"] = toJsonValue(value.final);
  if (value.badge_won != 0) obj["badgeWon"] = toJsonValue(value.badge_won);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Season& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("startsOn")) fromJsonValue(json["startsOn"], out.starts_on);
  if (json.contains("endsOn")) fromJsonValue(json["endsOn"], out.ends_on);
  if (json.contains("xp")) fromJsonValue(json["xp"], out.xp);
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
  if (json.contains("groupSize")) fromJsonValue(json["groupSize"], out.group_size);
  if (json.contains("badgeRank")) fromJsonValue(json["badgeRank"], out.badge_rank);
  if (json.contains("badge")) fromJsonValue(json["badge"], out.badge);
  if (json.contains("final")) fromJsonValue(json["final"], out.final);
  if (json.contains("badgeWon")) fromJsonValue(json["badgeWon"], out.badge_won);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
}
inline bool operator==(const ::tokuly::quest::v1::Season& a, const ::tokuly::quest::v1::Season& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Season& a, const ::tokuly::quest::v1::Season& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SetShowcaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.badge_keys.empty()) obj["badgeKeys"] = toJsonValue(value.badge_keys);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SetShowcaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("badgeKeys")) fromJsonValue(json["badgeKeys"], out.badge_keys);
}
inline bool operator==(const ::tokuly::quest::v1::SetShowcaseRequest& a, const ::tokuly::quest::v1::SetShowcaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::SetShowcaseRequest& a, const ::tokuly::quest::v1::SetShowcaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SetShowcaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.showcase.empty()) obj["showcase"] = toJsonValue(value.showcase);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SetShowcaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("showcase")) fromJsonValue(json["showcase"], out.showcase);
}
inline bool operator==(const ::tokuly::quest::v1::SetShowcaseResponse& a, const ::tokuly::quest::v1::SetShowcaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::SetShowcaseResponse& a, const ::tokuly::quest::v1::SetShowcaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SetTitleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.badge_key.empty()) obj["badgeKey"] = toJsonValue(value.badge_key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SetTitleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("badgeKey")) fromJsonValue(json["badgeKey"], out.badge_key);
}
inline bool operator==(const ::tokuly::quest::v1::SetTitleRequest& a, const ::tokuly::quest::v1::SetTitleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::SetTitleRequest& a, const ::tokuly::quest::v1::SetTitleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SetTitleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.title) obj["title"] = toJsonValue(*value.title);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SetTitleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
}
inline bool operator==(const ::tokuly::quest::v1::SetTitleResponse& a, const ::tokuly::quest::v1::SetTitleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::SetTitleResponse& a, const ::tokuly::quest::v1::SetTitleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::SourceProgress& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.source) obj["source"] = toJsonValue(*value.source);
  if (value.xp_today != 0) obj["xpToday"] = toJsonValue(value.xp_today);
  if (value.capped != 0) obj["capped"] = toJsonValue(value.capped);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::SourceProgress& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("xpToday")) fromJsonValue(json["xpToday"], out.xp_today);
  if (json.contains("capped")) fromJsonValue(json["capped"], out.capped);
}
inline bool operator==(const ::tokuly::quest::v1::SourceProgress& a, const ::tokuly::quest::v1::SourceProgress& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::SourceProgress& a, const ::tokuly::quest::v1::SourceProgress& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Streak& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.friend_) obj["friend"] = toJsonValue(*value.friend_);
  if (value.days != 0) obj["days"] = toJsonValue(value.days);
  if (value.best_days != 0) obj["bestDays"] = toJsonValue(value.best_days);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (static_cast<int32_t>(value.waiting_on) != 0) obj["waitingOn"] = toJsonValue(value.waiting_on);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.next_milestone != 0) obj["nextMilestone"] = toJsonValue(value.next_milestone);
  if (!value.started_on.empty()) obj["startedOn"] = toJsonValue(value.started_on);
  if (value.lost_days != 0) obj["lostDays"] = toJsonValue(value.lost_days);
  if (value.lost_at.seconds != 0 || value.lost_at.nanos != 0) obj["lostAt"] = toJsonValue(value.lost_at);
  if (value.restorable_until.seconds != 0 || value.restorable_until.nanos != 0) obj["restorableUntil"] = toJsonValue(value.restorable_until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Streak& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friend")) fromJsonValue(json["friend"], out.friend_);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("bestDays")) fromJsonValue(json["bestDays"], out.best_days);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("waitingOn")) fromJsonValue(json["waitingOn"], out.waiting_on);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("nextMilestone")) fromJsonValue(json["nextMilestone"], out.next_milestone);
  if (json.contains("startedOn")) fromJsonValue(json["startedOn"], out.started_on);
  if (json.contains("lostDays")) fromJsonValue(json["lostDays"], out.lost_days);
  if (json.contains("lostAt")) fromJsonValue(json["lostAt"], out.lost_at);
  if (json.contains("restorableUntil")) fromJsonValue(json["restorableUntil"], out.restorable_until);
}
inline bool operator==(const ::tokuly::quest::v1::Streak& a, const ::tokuly::quest::v1::Streak& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Streak& a, const ::tokuly::quest::v1::Streak& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::StreakChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.streak) obj["streak"] = toJsonValue(*value.streak);
  if (static_cast<int32_t>(value.change) != 0) obj["change"] = toJsonValue(value.change);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::StreakChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("streak")) fromJsonValue(json["streak"], out.streak);
  if (json.contains("change")) fromJsonValue(json["change"], out.change);
}
inline bool operator==(const ::tokuly::quest::v1::StreakChanged& a, const ::tokuly::quest::v1::StreakChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::StreakChanged& a, const ::tokuly::quest::v1::StreakChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::Title& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.badge_key.empty()) obj["badgeKey"] = toJsonValue(value.badge_key);
  if (value.text) obj["text"] = toJsonValue(*value.text);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::Title& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("badgeKey")) fromJsonValue(json["badgeKey"], out.badge_key);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
}
inline bool operator==(const ::tokuly::quest::v1::Title& a, const ::tokuly::quest::v1::Title& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::Title& a, const ::tokuly::quest::v1::Title& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::UpdatePreferencesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.show_on_leaderboards) obj["showOnLeaderboards"] = toJsonValue(*value.show_on_leaderboards);
  if (value.show_on_profile) obj["showOnProfile"] = toJsonValue(*value.show_on_profile);
  if (value.streak_reminders) obj["streakReminders"] = toJsonValue(*value.streak_reminders);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::UpdatePreferencesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("showOnLeaderboards")) fromJsonValue(json["showOnLeaderboards"], out.show_on_leaderboards);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
  if (json.contains("streakReminders")) fromJsonValue(json["streakReminders"], out.streak_reminders);
}
inline bool operator==(const ::tokuly::quest::v1::UpdatePreferencesRequest& a, const ::tokuly::quest::v1::UpdatePreferencesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::UpdatePreferencesRequest& a, const ::tokuly::quest::v1::UpdatePreferencesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::UpdatePreferencesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.preferences) obj["preferences"] = toJsonValue(*value.preferences);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::UpdatePreferencesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preferences")) fromJsonValue(json["preferences"], out.preferences);
}
inline bool operator==(const ::tokuly::quest::v1::UpdatePreferencesResponse& a, const ::tokuly::quest::v1::UpdatePreferencesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::UpdatePreferencesResponse& a, const ::tokuly::quest::v1::UpdatePreferencesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::XpDay& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.xp != 0) obj["xp"] = toJsonValue(value.xp);
  if (!value.sources.empty()) obj["sources"] = toJsonValue(value.sources);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::XpDay& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("xp")) fromJsonValue(json["xp"], out.xp);
  if (json.contains("sources")) fromJsonValue(json["sources"], out.sources);
}
inline bool operator==(const ::tokuly::quest::v1::XpDay& a, const ::tokuly::quest::v1::XpDay& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::XpDay& a, const ::tokuly::quest::v1::XpDay& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::XpDaySource& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.source.empty()) obj["source"] = toJsonValue(value.source);
  if (value.xp != 0) obj["xp"] = toJsonValue(value.xp);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::XpDaySource& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("xp")) fromJsonValue(json["xp"], out.xp);
}
inline bool operator==(const ::tokuly::quest::v1::XpDaySource& a, const ::tokuly::quest::v1::XpDaySource& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::XpDaySource& a, const ::tokuly::quest::v1::XpDaySource& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::XpGained& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.xp != 0) obj["xp"] = toJsonValue(value.xp);
  if (!value.sources.empty()) obj["sources"] = toJsonValue(value.sources);
  if (value.level) obj["level"] = toJsonValue(*value.level);
  if (value.xp_today != 0) obj["xpToday"] = toJsonValue(value.xp_today);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::XpGained& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("xp")) fromJsonValue(json["xp"], out.xp);
  if (json.contains("sources")) fromJsonValue(json["sources"], out.sources);
  if (json.contains("level")) fromJsonValue(json["level"], out.level);
  if (json.contains("xpToday")) fromJsonValue(json["xpToday"], out.xp_today);
}
inline bool operator==(const ::tokuly::quest::v1::XpGained& a, const ::tokuly::quest::v1::XpGained& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::XpGained& a, const ::tokuly::quest::v1::XpGained& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::quest::v1::XpSource& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.daily_cap != 0) obj["dailyCap"] = toJsonValue(value.daily_cap);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::quest::v1::XpSource& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("dailyCap")) fromJsonValue(json["dailyCap"], out.daily_cap);
}
inline bool operator==(const ::tokuly::quest::v1::XpSource& a, const ::tokuly::quest::v1::XpSource& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::quest::v1::XpSource& a, const ::tokuly::quest::v1::XpSource& b) { return !(a == b); }

}  // namespace v1
}  // namespace quest
}  // namespace tokuly

