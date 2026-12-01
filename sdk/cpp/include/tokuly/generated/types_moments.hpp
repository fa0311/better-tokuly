// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/moments/v1/moments.proto), generator cpp-generate/1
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
namespace moments {
namespace v1 {
struct CalendarDay;
struct DeleteMomentRequest;
struct DeleteMomentResponse;
struct DeleteRealmojiRequest;
struct DeleteRealmojiResponse;
struct GetCalendarRequest;
struct GetCalendarResponse;
struct GetMomentRequest;
struct GetMomentResponse;
struct GetMomentSettingsRequest;
struct GetMomentSettingsResponse;
struct GetTodayRequest;
struct GetTodayResponse;
struct ListFriendMomentsRequest;
struct ListFriendMomentsResponse;
struct ListMapMomentsRequest;
struct ListMapMomentsResponse;
struct ListPromptRegionsRequest;
struct ListPromptRegionsResponse;
struct ListReactionsRequest;
struct ListReactionsResponse;
struct ListRealmojisRequest;
struct ListRealmojisResponse;
struct Moment;
struct MomentDay;
struct MomentReaction;
struct MomentRef;
struct MomentSettings;
struct MomentsEvent;
struct PostMomentRequest;
struct PostMomentResponse;
struct PromptRegion;
struct ReactRequest;
struct ReactResponse;
struct ReactionsChanged;
struct Realmoji;
struct RemoveReactionRequest;
struct RemoveReactionResponse;
struct SendPromptNowRequest;
struct SendPromptNowResponse;
struct SetRealmojiRequest;
struct SetRealmojiResponse;
struct UpdateMomentSettingsRequest;
struct UpdateMomentSettingsResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class MomentAudience : int32_t {
  MOMENT_AUDIENCE_UNSPECIFIED = 0,
  MOMENT_AUDIENCE_FRIENDS = 1,
  MOMENT_AUDIENCE_CLOSE_FRIENDS = 2,
};

enum class RealmojiEmoji : int32_t {
  REALMOJI_EMOJI_UNSPECIFIED = 0,
  REALMOJI_EMOJI_THUMBS_UP = 1,
  REALMOJI_EMOJI_SMILE = 2,
  REALMOJI_EMOJI_SURPRISED = 3,
  REALMOJI_EMOJI_HEART_EYES = 4,
  REALMOJI_EMOJI_LAUGHING = 5,
  REALMOJI_EMOJI_INSTANT = 6,
};

struct CalendarDay {
  std::string date{};
  std::string moment_id{};
  std::unique_ptr<::tokuly::common::v1::Image> back;
  int64_t late_seconds{};
};

struct DeleteMomentRequest {
  std::string moment_id{};
};

struct DeleteMomentResponse {
};

struct DeleteRealmojiRequest {
  ::tokuly::moments::v1::RealmojiEmoji emoji{};
};

struct DeleteRealmojiResponse {
};

struct GetCalendarRequest {
  int32_t year{};
  int32_t month{};
};

struct GetCalendarResponse {
  std::vector<std::unique_ptr<::tokuly::moments::v1::CalendarDay>> days;
  int32_t posted_count{};
  int32_t on_time_count{};
};

struct GetMomentRequest {
  std::string moment_id{};
};

struct GetMomentResponse {
  std::unique_ptr<::tokuly::moments::v1::Moment> moment;
};

struct GetMomentSettingsRequest {
};

struct GetMomentSettingsResponse {
  std::unique_ptr<::tokuly::moments::v1::MomentSettings> settings;
};

struct GetTodayRequest {
};

struct GetTodayResponse {
  std::unique_ptr<::tokuly::moments::v1::MomentDay> day;
  std::unique_ptr<::tokuly::moments::v1::Moment> mine;
  bool posted{};
  bool unlocked{};
  std::unique_ptr<::tokuly::moments::v1::MomentSettings> settings;
};

struct ListFriendMomentsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFriendMomentsResponse {
  std::vector<std::unique_ptr<::tokuly::moments::v1::Moment>> moments;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  bool unlocked{};
};

struct ListMapMomentsRequest {
};

struct ListMapMomentsResponse {
  std::vector<std::unique_ptr<::tokuly::moments::v1::Moment>> moments;
  bool unlocked{};
};

struct ListPromptRegionsRequest {
};

struct ListPromptRegionsResponse {
  std::vector<std::unique_ptr<::tokuly::moments::v1::PromptRegion>> regions;
};

struct ListReactionsRequest {
  std::string moment_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListReactionsResponse {
  std::vector<std::unique_ptr<::tokuly::moments::v1::MomentReaction>> reactions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListRealmojisRequest {
};

struct ListRealmojisResponse {
  std::vector<std::unique_ptr<::tokuly::moments::v1::Realmoji>> realmojis;
};

struct Moment {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  std::unique_ptr<::tokuly::moments::v1::MomentDay> day;
  ::tokuly::Timestamp posted_at{};
  int64_t late_seconds{};
  int32_t retakes{};
  std::unique_ptr<::tokuly::common::v1::Image> back;
  std::unique_ptr<::tokuly::common::v1::Image> front;
  std::string caption{};
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
  bool locked{};
  int32_t reaction_count{};
  std::vector<std::unique_ptr<::tokuly::moments::v1::MomentReaction>> reactions;
  std::unique_ptr<::tokuly::moments::v1::MomentReaction> my_reaction;
  bool mine{};
  ::tokuly::moments::v1::MomentAudience audience{};
};

struct MomentDay {
  std::string date{};
  std::string region{};
  ::tokuly::Timestamp prompt_at{};
  ::tokuly::Timestamp on_time_until{};
};

struct MomentReaction {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp created_at{};
  struct Oneof_reaction_realmoji { std::unique_ptr<::tokuly::moments::v1::Realmoji> value; };
  struct Oneof_reaction_stamp { std::unique_ptr<::tokuly::common::v1::StampRef> value; };
  enum class ReactionCase { kNone = 0, kRealmoji, kStamp };
  std::variant<std::monostate, Oneof_reaction_realmoji, Oneof_reaction_stamp> reaction;
  ReactionCase reaction_case() const {
    if (std::holds_alternative<Oneof_reaction_realmoji>(reaction)) return ReactionCase::kRealmoji;
    if (std::holds_alternative<Oneof_reaction_stamp>(reaction)) return ReactionCase::kStamp;
    return ReactionCase::kNone;
  }
};

struct MomentRef {
  std::string moment_id{};
  std::string author_id{};
};

struct MomentSettings {
  bool share_location{};
  ::tokuly::moments::v1::MomentAudience audience{};
  bool prompts{};
};

struct MomentsEvent {
  struct Oneof_event_prompt { std::unique_ptr<::tokuly::moments::v1::MomentDay> value; };
  struct Oneof_event_friend_posted { std::unique_ptr<::tokuly::moments::v1::MomentRef> value; };
  struct Oneof_event_deleted { std::unique_ptr<::tokuly::moments::v1::MomentRef> value; };
  struct Oneof_event_reactions_changed { std::unique_ptr<::tokuly::moments::v1::ReactionsChanged> value; };
  enum class EventCase { kNone = 0, kPrompt, kFriendPosted, kDeleted, kReactionsChanged };
  std::variant<std::monostate, Oneof_event_prompt, Oneof_event_friend_posted, Oneof_event_deleted, Oneof_event_reactions_changed> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_prompt>(event)) return EventCase::kPrompt;
    if (std::holds_alternative<Oneof_event_friend_posted>(event)) return EventCase::kFriendPosted;
    if (std::holds_alternative<Oneof_event_deleted>(event)) return EventCase::kDeleted;
    if (std::holds_alternative<Oneof_event_reactions_changed>(event)) return EventCase::kReactionsChanged;
    return EventCase::kNone;
  }
};

struct PostMomentRequest {
  std::string back_asset_id{};
  std::string front_asset_id{};
  std::string caption{};
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
  int32_t retakes{};
  ::tokuly::moments::v1::MomentAudience audience{};
};

struct PostMomentResponse {
  std::unique_ptr<::tokuly::moments::v1::Moment> moment;
};

struct PromptRegion {
  std::string region{};
  std::string date{};
  ::tokuly::Timestamp sent_at{};
  std::string sent_by{};
};

struct ReactRequest {
  std::string moment_id{};
  std::string asset_id{};
  struct Oneof_reaction_realmoji { ::tokuly::moments::v1::RealmojiEmoji value; };
  struct Oneof_reaction_stamp_id { std::string value; };
  enum class ReactionCase { kNone = 0, kRealmoji, kStampId };
  std::variant<std::monostate, Oneof_reaction_realmoji, Oneof_reaction_stamp_id> reaction;
  ReactionCase reaction_case() const {
    if (std::holds_alternative<Oneof_reaction_realmoji>(reaction)) return ReactionCase::kRealmoji;
    if (std::holds_alternative<Oneof_reaction_stamp_id>(reaction)) return ReactionCase::kStampId;
    return ReactionCase::kNone;
  }
};

struct ReactResponse {
  std::unique_ptr<::tokuly::moments::v1::MomentReaction> reaction;
};

struct ReactionsChanged {
  std::string moment_id{};
  int32_t reaction_count{};
};

struct Realmoji {
  ::tokuly::moments::v1::RealmojiEmoji emoji{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
};

struct RemoveReactionRequest {
  std::string moment_id{};
};

struct RemoveReactionResponse {
};

struct SendPromptNowRequest {
  std::string region{};
};

struct SendPromptNowResponse {
  std::unique_ptr<::tokuly::moments::v1::PromptRegion> region;
};

struct SetRealmojiRequest {
  ::tokuly::moments::v1::RealmojiEmoji emoji{};
  std::string asset_id{};
};

struct SetRealmojiResponse {
  std::unique_ptr<::tokuly::moments::v1::Realmoji> realmoji;
};

struct UpdateMomentSettingsRequest {
  std::optional<bool> share_location;
  ::tokuly::moments::v1::MomentAudience audience{};
  std::optional<bool> prompts;
};

struct UpdateMomentSettingsResponse {
  std::unique_ptr<::tokuly::moments::v1::MomentSettings> settings;
};

inline ::tokuly::Json toJsonValue(::tokuly::moments::v1::MomentAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::moments::v1::RealmojiEmoji value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::RealmojiEmoji& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::CalendarDay& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::CalendarDay& out);
inline bool operator==(const ::tokuly::moments::v1::CalendarDay& a, const ::tokuly::moments::v1::CalendarDay& b);
inline bool operator!=(const ::tokuly::moments::v1::CalendarDay& a, const ::tokuly::moments::v1::CalendarDay& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::DeleteMomentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::DeleteMomentRequest& out);
inline bool operator==(const ::tokuly::moments::v1::DeleteMomentRequest& a, const ::tokuly::moments::v1::DeleteMomentRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::DeleteMomentRequest& a, const ::tokuly::moments::v1::DeleteMomentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::DeleteMomentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::DeleteMomentResponse& out);
inline bool operator==(const ::tokuly::moments::v1::DeleteMomentResponse& a, const ::tokuly::moments::v1::DeleteMomentResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::DeleteMomentResponse& a, const ::tokuly::moments::v1::DeleteMomentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::DeleteRealmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::DeleteRealmojiRequest& out);
inline bool operator==(const ::tokuly::moments::v1::DeleteRealmojiRequest& a, const ::tokuly::moments::v1::DeleteRealmojiRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::DeleteRealmojiRequest& a, const ::tokuly::moments::v1::DeleteRealmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::DeleteRealmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::DeleteRealmojiResponse& out);
inline bool operator==(const ::tokuly::moments::v1::DeleteRealmojiResponse& a, const ::tokuly::moments::v1::DeleteRealmojiResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::DeleteRealmojiResponse& a, const ::tokuly::moments::v1::DeleteRealmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetCalendarRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetCalendarRequest& out);
inline bool operator==(const ::tokuly::moments::v1::GetCalendarRequest& a, const ::tokuly::moments::v1::GetCalendarRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::GetCalendarRequest& a, const ::tokuly::moments::v1::GetCalendarRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetCalendarResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetCalendarResponse& out);
inline bool operator==(const ::tokuly::moments::v1::GetCalendarResponse& a, const ::tokuly::moments::v1::GetCalendarResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::GetCalendarResponse& a, const ::tokuly::moments::v1::GetCalendarResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetMomentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetMomentRequest& out);
inline bool operator==(const ::tokuly::moments::v1::GetMomentRequest& a, const ::tokuly::moments::v1::GetMomentRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::GetMomentRequest& a, const ::tokuly::moments::v1::GetMomentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetMomentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetMomentResponse& out);
inline bool operator==(const ::tokuly::moments::v1::GetMomentResponse& a, const ::tokuly::moments::v1::GetMomentResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::GetMomentResponse& a, const ::tokuly::moments::v1::GetMomentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetMomentSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetMomentSettingsRequest& out);
inline bool operator==(const ::tokuly::moments::v1::GetMomentSettingsRequest& a, const ::tokuly::moments::v1::GetMomentSettingsRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::GetMomentSettingsRequest& a, const ::tokuly::moments::v1::GetMomentSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetMomentSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetMomentSettingsResponse& out);
inline bool operator==(const ::tokuly::moments::v1::GetMomentSettingsResponse& a, const ::tokuly::moments::v1::GetMomentSettingsResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::GetMomentSettingsResponse& a, const ::tokuly::moments::v1::GetMomentSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetTodayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetTodayRequest& out);
inline bool operator==(const ::tokuly::moments::v1::GetTodayRequest& a, const ::tokuly::moments::v1::GetTodayRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::GetTodayRequest& a, const ::tokuly::moments::v1::GetTodayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetTodayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetTodayResponse& out);
inline bool operator==(const ::tokuly::moments::v1::GetTodayResponse& a, const ::tokuly::moments::v1::GetTodayResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::GetTodayResponse& a, const ::tokuly::moments::v1::GetTodayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListFriendMomentsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListFriendMomentsRequest& out);
inline bool operator==(const ::tokuly::moments::v1::ListFriendMomentsRequest& a, const ::tokuly::moments::v1::ListFriendMomentsRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::ListFriendMomentsRequest& a, const ::tokuly::moments::v1::ListFriendMomentsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListFriendMomentsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListFriendMomentsResponse& out);
inline bool operator==(const ::tokuly::moments::v1::ListFriendMomentsResponse& a, const ::tokuly::moments::v1::ListFriendMomentsResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::ListFriendMomentsResponse& a, const ::tokuly::moments::v1::ListFriendMomentsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListMapMomentsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListMapMomentsRequest& out);
inline bool operator==(const ::tokuly::moments::v1::ListMapMomentsRequest& a, const ::tokuly::moments::v1::ListMapMomentsRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::ListMapMomentsRequest& a, const ::tokuly::moments::v1::ListMapMomentsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListMapMomentsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListMapMomentsResponse& out);
inline bool operator==(const ::tokuly::moments::v1::ListMapMomentsResponse& a, const ::tokuly::moments::v1::ListMapMomentsResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::ListMapMomentsResponse& a, const ::tokuly::moments::v1::ListMapMomentsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListPromptRegionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListPromptRegionsRequest& out);
inline bool operator==(const ::tokuly::moments::v1::ListPromptRegionsRequest& a, const ::tokuly::moments::v1::ListPromptRegionsRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::ListPromptRegionsRequest& a, const ::tokuly::moments::v1::ListPromptRegionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListPromptRegionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListPromptRegionsResponse& out);
inline bool operator==(const ::tokuly::moments::v1::ListPromptRegionsResponse& a, const ::tokuly::moments::v1::ListPromptRegionsResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::ListPromptRegionsResponse& a, const ::tokuly::moments::v1::ListPromptRegionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListReactionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListReactionsRequest& out);
inline bool operator==(const ::tokuly::moments::v1::ListReactionsRequest& a, const ::tokuly::moments::v1::ListReactionsRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::ListReactionsRequest& a, const ::tokuly::moments::v1::ListReactionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListReactionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListReactionsResponse& out);
inline bool operator==(const ::tokuly::moments::v1::ListReactionsResponse& a, const ::tokuly::moments::v1::ListReactionsResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::ListReactionsResponse& a, const ::tokuly::moments::v1::ListReactionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListRealmojisRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListRealmojisRequest& out);
inline bool operator==(const ::tokuly::moments::v1::ListRealmojisRequest& a, const ::tokuly::moments::v1::ListRealmojisRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::ListRealmojisRequest& a, const ::tokuly::moments::v1::ListRealmojisRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListRealmojisResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListRealmojisResponse& out);
inline bool operator==(const ::tokuly::moments::v1::ListRealmojisResponse& a, const ::tokuly::moments::v1::ListRealmojisResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::ListRealmojisResponse& a, const ::tokuly::moments::v1::ListRealmojisResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::Moment& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::Moment& out);
inline bool operator==(const ::tokuly::moments::v1::Moment& a, const ::tokuly::moments::v1::Moment& b);
inline bool operator!=(const ::tokuly::moments::v1::Moment& a, const ::tokuly::moments::v1::Moment& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentDay& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentDay& out);
inline bool operator==(const ::tokuly::moments::v1::MomentDay& a, const ::tokuly::moments::v1::MomentDay& b);
inline bool operator!=(const ::tokuly::moments::v1::MomentDay& a, const ::tokuly::moments::v1::MomentDay& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentReaction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentReaction& out);
inline bool operator==(const ::tokuly::moments::v1::MomentReaction& a, const ::tokuly::moments::v1::MomentReaction& b);
inline bool operator!=(const ::tokuly::moments::v1::MomentReaction& a, const ::tokuly::moments::v1::MomentReaction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentRef& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentRef& out);
inline bool operator==(const ::tokuly::moments::v1::MomentRef& a, const ::tokuly::moments::v1::MomentRef& b);
inline bool operator!=(const ::tokuly::moments::v1::MomentRef& a, const ::tokuly::moments::v1::MomentRef& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentSettings& out);
inline bool operator==(const ::tokuly::moments::v1::MomentSettings& a, const ::tokuly::moments::v1::MomentSettings& b);
inline bool operator!=(const ::tokuly::moments::v1::MomentSettings& a, const ::tokuly::moments::v1::MomentSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentsEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentsEvent& out);
inline bool operator==(const ::tokuly::moments::v1::MomentsEvent& a, const ::tokuly::moments::v1::MomentsEvent& b);
inline bool operator!=(const ::tokuly::moments::v1::MomentsEvent& a, const ::tokuly::moments::v1::MomentsEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::PostMomentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::PostMomentRequest& out);
inline bool operator==(const ::tokuly::moments::v1::PostMomentRequest& a, const ::tokuly::moments::v1::PostMomentRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::PostMomentRequest& a, const ::tokuly::moments::v1::PostMomentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::PostMomentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::PostMomentResponse& out);
inline bool operator==(const ::tokuly::moments::v1::PostMomentResponse& a, const ::tokuly::moments::v1::PostMomentResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::PostMomentResponse& a, const ::tokuly::moments::v1::PostMomentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::PromptRegion& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::PromptRegion& out);
inline bool operator==(const ::tokuly::moments::v1::PromptRegion& a, const ::tokuly::moments::v1::PromptRegion& b);
inline bool operator!=(const ::tokuly::moments::v1::PromptRegion& a, const ::tokuly::moments::v1::PromptRegion& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ReactRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ReactRequest& out);
inline bool operator==(const ::tokuly::moments::v1::ReactRequest& a, const ::tokuly::moments::v1::ReactRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::ReactRequest& a, const ::tokuly::moments::v1::ReactRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ReactResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ReactResponse& out);
inline bool operator==(const ::tokuly::moments::v1::ReactResponse& a, const ::tokuly::moments::v1::ReactResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::ReactResponse& a, const ::tokuly::moments::v1::ReactResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ReactionsChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ReactionsChanged& out);
inline bool operator==(const ::tokuly::moments::v1::ReactionsChanged& a, const ::tokuly::moments::v1::ReactionsChanged& b);
inline bool operator!=(const ::tokuly::moments::v1::ReactionsChanged& a, const ::tokuly::moments::v1::ReactionsChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::Realmoji& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::Realmoji& out);
inline bool operator==(const ::tokuly::moments::v1::Realmoji& a, const ::tokuly::moments::v1::Realmoji& b);
inline bool operator!=(const ::tokuly::moments::v1::Realmoji& a, const ::tokuly::moments::v1::Realmoji& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::RemoveReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::RemoveReactionRequest& out);
inline bool operator==(const ::tokuly::moments::v1::RemoveReactionRequest& a, const ::tokuly::moments::v1::RemoveReactionRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::RemoveReactionRequest& a, const ::tokuly::moments::v1::RemoveReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::RemoveReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::RemoveReactionResponse& out);
inline bool operator==(const ::tokuly::moments::v1::RemoveReactionResponse& a, const ::tokuly::moments::v1::RemoveReactionResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::RemoveReactionResponse& a, const ::tokuly::moments::v1::RemoveReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::SendPromptNowRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::SendPromptNowRequest& out);
inline bool operator==(const ::tokuly::moments::v1::SendPromptNowRequest& a, const ::tokuly::moments::v1::SendPromptNowRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::SendPromptNowRequest& a, const ::tokuly::moments::v1::SendPromptNowRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::SendPromptNowResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::SendPromptNowResponse& out);
inline bool operator==(const ::tokuly::moments::v1::SendPromptNowResponse& a, const ::tokuly::moments::v1::SendPromptNowResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::SendPromptNowResponse& a, const ::tokuly::moments::v1::SendPromptNowResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::SetRealmojiRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::SetRealmojiRequest& out);
inline bool operator==(const ::tokuly::moments::v1::SetRealmojiRequest& a, const ::tokuly::moments::v1::SetRealmojiRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::SetRealmojiRequest& a, const ::tokuly::moments::v1::SetRealmojiRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::SetRealmojiResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::SetRealmojiResponse& out);
inline bool operator==(const ::tokuly::moments::v1::SetRealmojiResponse& a, const ::tokuly::moments::v1::SetRealmojiResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::SetRealmojiResponse& a, const ::tokuly::moments::v1::SetRealmojiResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::UpdateMomentSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::UpdateMomentSettingsRequest& out);
inline bool operator==(const ::tokuly::moments::v1::UpdateMomentSettingsRequest& a, const ::tokuly::moments::v1::UpdateMomentSettingsRequest& b);
inline bool operator!=(const ::tokuly::moments::v1::UpdateMomentSettingsRequest& a, const ::tokuly::moments::v1::UpdateMomentSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::UpdateMomentSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::UpdateMomentSettingsResponse& out);
inline bool operator==(const ::tokuly::moments::v1::UpdateMomentSettingsResponse& a, const ::tokuly::moments::v1::UpdateMomentSettingsResponse& b);
inline bool operator!=(const ::tokuly::moments::v1::UpdateMomentSettingsResponse& a, const ::tokuly::moments::v1::UpdateMomentSettingsResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::moments::v1::MomentAudience value) {
  switch (value) {
    case ::tokuly::moments::v1::MomentAudience::MOMENT_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("MOMENT_AUDIENCE_UNSPECIFIED");
    case ::tokuly::moments::v1::MomentAudience::MOMENT_AUDIENCE_FRIENDS: return ::tokuly::Json("MOMENT_AUDIENCE_FRIENDS");
    case ::tokuly::moments::v1::MomentAudience::MOMENT_AUDIENCE_CLOSE_FRIENDS: return ::tokuly::Json("MOMENT_AUDIENCE_CLOSE_FRIENDS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MOMENT_AUDIENCE_UNSPECIFIED") { out = ::tokuly::moments::v1::MomentAudience::MOMENT_AUDIENCE_UNSPECIFIED; return; }
    if (name == "MOMENT_AUDIENCE_FRIENDS") { out = ::tokuly::moments::v1::MomentAudience::MOMENT_AUDIENCE_FRIENDS; return; }
    if (name == "MOMENT_AUDIENCE_CLOSE_FRIENDS") { out = ::tokuly::moments::v1::MomentAudience::MOMENT_AUDIENCE_CLOSE_FRIENDS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::moments::v1::MomentAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::moments::v1::RealmojiEmoji value) {
  switch (value) {
    case ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_UNSPECIFIED: return ::tokuly::Json("REALMOJI_EMOJI_UNSPECIFIED");
    case ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_THUMBS_UP: return ::tokuly::Json("REALMOJI_EMOJI_THUMBS_UP");
    case ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_SMILE: return ::tokuly::Json("REALMOJI_EMOJI_SMILE");
    case ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_SURPRISED: return ::tokuly::Json("REALMOJI_EMOJI_SURPRISED");
    case ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_HEART_EYES: return ::tokuly::Json("REALMOJI_EMOJI_HEART_EYES");
    case ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_LAUGHING: return ::tokuly::Json("REALMOJI_EMOJI_LAUGHING");
    case ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_INSTANT: return ::tokuly::Json("REALMOJI_EMOJI_INSTANT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::RealmojiEmoji& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REALMOJI_EMOJI_UNSPECIFIED") { out = ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_UNSPECIFIED; return; }
    if (name == "REALMOJI_EMOJI_THUMBS_UP") { out = ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_THUMBS_UP; return; }
    if (name == "REALMOJI_EMOJI_SMILE") { out = ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_SMILE; return; }
    if (name == "REALMOJI_EMOJI_SURPRISED") { out = ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_SURPRISED; return; }
    if (name == "REALMOJI_EMOJI_HEART_EYES") { out = ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_HEART_EYES; return; }
    if (name == "REALMOJI_EMOJI_LAUGHING") { out = ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_LAUGHING; return; }
    if (name == "REALMOJI_EMOJI_INSTANT") { out = ::tokuly::moments::v1::RealmojiEmoji::REALMOJI_EMOJI_INSTANT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::moments::v1::RealmojiEmoji>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::CalendarDay& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (!value.moment_id.empty()) obj["momentId"] = toJsonValue(value.moment_id);
  if (value.back) obj["back"] = toJsonValue(*value.back);
  if (value.late_seconds != 0) obj["lateSeconds"] = toJsonValue(value.late_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::CalendarDay& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("momentId")) fromJsonValue(json["momentId"], out.moment_id);
  if (json.contains("back")) fromJsonValue(json["back"], out.back);
  if (json.contains("lateSeconds")) fromJsonValue(json["lateSeconds"], out.late_seconds);
}
inline bool operator==(const ::tokuly::moments::v1::CalendarDay& a, const ::tokuly::moments::v1::CalendarDay& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::CalendarDay& a, const ::tokuly::moments::v1::CalendarDay& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::DeleteMomentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moment_id.empty()) obj["momentId"] = toJsonValue(value.moment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::DeleteMomentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("momentId")) fromJsonValue(json["momentId"], out.moment_id);
}
inline bool operator==(const ::tokuly::moments::v1::DeleteMomentRequest& a, const ::tokuly::moments::v1::DeleteMomentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::DeleteMomentRequest& a, const ::tokuly::moments::v1::DeleteMomentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::DeleteMomentResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::DeleteMomentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::moments::v1::DeleteMomentResponse& a, const ::tokuly::moments::v1::DeleteMomentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::DeleteMomentResponse& a, const ::tokuly::moments::v1::DeleteMomentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::DeleteRealmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.emoji) != 0) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::DeleteRealmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::moments::v1::DeleteRealmojiRequest& a, const ::tokuly::moments::v1::DeleteRealmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::DeleteRealmojiRequest& a, const ::tokuly::moments::v1::DeleteRealmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::DeleteRealmojiResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::DeleteRealmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::moments::v1::DeleteRealmojiResponse& a, const ::tokuly::moments::v1::DeleteRealmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::DeleteRealmojiResponse& a, const ::tokuly::moments::v1::DeleteRealmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetCalendarRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.year != 0) obj["year"] = toJsonValue(value.year);
  if (value.month != 0) obj["month"] = toJsonValue(value.month);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetCalendarRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("year")) fromJsonValue(json["year"], out.year);
  if (json.contains("month")) fromJsonValue(json["month"], out.month);
}
inline bool operator==(const ::tokuly::moments::v1::GetCalendarRequest& a, const ::tokuly::moments::v1::GetCalendarRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::GetCalendarRequest& a, const ::tokuly::moments::v1::GetCalendarRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetCalendarResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  if (value.posted_count != 0) obj["postedCount"] = toJsonValue(value.posted_count);
  if (value.on_time_count != 0) obj["onTimeCount"] = toJsonValue(value.on_time_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetCalendarResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("postedCount")) fromJsonValue(json["postedCount"], out.posted_count);
  if (json.contains("onTimeCount")) fromJsonValue(json["onTimeCount"], out.on_time_count);
}
inline bool operator==(const ::tokuly::moments::v1::GetCalendarResponse& a, const ::tokuly::moments::v1::GetCalendarResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::GetCalendarResponse& a, const ::tokuly::moments::v1::GetCalendarResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetMomentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moment_id.empty()) obj["momentId"] = toJsonValue(value.moment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetMomentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("momentId")) fromJsonValue(json["momentId"], out.moment_id);
}
inline bool operator==(const ::tokuly::moments::v1::GetMomentRequest& a, const ::tokuly::moments::v1::GetMomentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::GetMomentRequest& a, const ::tokuly::moments::v1::GetMomentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetMomentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.moment) obj["moment"] = toJsonValue(*value.moment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetMomentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moment")) fromJsonValue(json["moment"], out.moment);
}
inline bool operator==(const ::tokuly::moments::v1::GetMomentResponse& a, const ::tokuly::moments::v1::GetMomentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::GetMomentResponse& a, const ::tokuly::moments::v1::GetMomentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetMomentSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetMomentSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::moments::v1::GetMomentSettingsRequest& a, const ::tokuly::moments::v1::GetMomentSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::GetMomentSettingsRequest& a, const ::tokuly::moments::v1::GetMomentSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetMomentSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetMomentSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::moments::v1::GetMomentSettingsResponse& a, const ::tokuly::moments::v1::GetMomentSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::GetMomentSettingsResponse& a, const ::tokuly::moments::v1::GetMomentSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetTodayRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetTodayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::moments::v1::GetTodayRequest& a, const ::tokuly::moments::v1::GetTodayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::GetTodayRequest& a, const ::tokuly::moments::v1::GetTodayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::GetTodayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.day) obj["day"] = toJsonValue(*value.day);
  if (value.mine) obj["mine"] = toJsonValue(*value.mine);
  if (value.posted != 0) obj["posted"] = toJsonValue(value.posted);
  if (value.unlocked != 0) obj["unlocked"] = toJsonValue(value.unlocked);
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::GetTodayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("day")) fromJsonValue(json["day"], out.day);
  if (json.contains("mine")) fromJsonValue(json["mine"], out.mine);
  if (json.contains("posted")) fromJsonValue(json["posted"], out.posted);
  if (json.contains("unlocked")) fromJsonValue(json["unlocked"], out.unlocked);
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::moments::v1::GetTodayResponse& a, const ::tokuly::moments::v1::GetTodayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::GetTodayResponse& a, const ::tokuly::moments::v1::GetTodayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListFriendMomentsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListFriendMomentsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::moments::v1::ListFriendMomentsRequest& a, const ::tokuly::moments::v1::ListFriendMomentsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListFriendMomentsRequest& a, const ::tokuly::moments::v1::ListFriendMomentsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListFriendMomentsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moments.empty()) obj["moments"] = toJsonValue(value.moments);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.unlocked != 0) obj["unlocked"] = toJsonValue(value.unlocked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListFriendMomentsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moments")) fromJsonValue(json["moments"], out.moments);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("unlocked")) fromJsonValue(json["unlocked"], out.unlocked);
}
inline bool operator==(const ::tokuly::moments::v1::ListFriendMomentsResponse& a, const ::tokuly::moments::v1::ListFriendMomentsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListFriendMomentsResponse& a, const ::tokuly::moments::v1::ListFriendMomentsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListMapMomentsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListMapMomentsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::moments::v1::ListMapMomentsRequest& a, const ::tokuly::moments::v1::ListMapMomentsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListMapMomentsRequest& a, const ::tokuly::moments::v1::ListMapMomentsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListMapMomentsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moments.empty()) obj["moments"] = toJsonValue(value.moments);
  if (value.unlocked != 0) obj["unlocked"] = toJsonValue(value.unlocked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListMapMomentsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moments")) fromJsonValue(json["moments"], out.moments);
  if (json.contains("unlocked")) fromJsonValue(json["unlocked"], out.unlocked);
}
inline bool operator==(const ::tokuly::moments::v1::ListMapMomentsResponse& a, const ::tokuly::moments::v1::ListMapMomentsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListMapMomentsResponse& a, const ::tokuly::moments::v1::ListMapMomentsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListPromptRegionsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListPromptRegionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::moments::v1::ListPromptRegionsRequest& a, const ::tokuly::moments::v1::ListPromptRegionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListPromptRegionsRequest& a, const ::tokuly::moments::v1::ListPromptRegionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListPromptRegionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.regions.empty()) obj["regions"] = toJsonValue(value.regions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListPromptRegionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("regions")) fromJsonValue(json["regions"], out.regions);
}
inline bool operator==(const ::tokuly::moments::v1::ListPromptRegionsResponse& a, const ::tokuly::moments::v1::ListPromptRegionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListPromptRegionsResponse& a, const ::tokuly::moments::v1::ListPromptRegionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListReactionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moment_id.empty()) obj["momentId"] = toJsonValue(value.moment_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListReactionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("momentId")) fromJsonValue(json["momentId"], out.moment_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::moments::v1::ListReactionsRequest& a, const ::tokuly::moments::v1::ListReactionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListReactionsRequest& a, const ::tokuly::moments::v1::ListReactionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListReactionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reactions.empty()) obj["reactions"] = toJsonValue(value.reactions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListReactionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::moments::v1::ListReactionsResponse& a, const ::tokuly::moments::v1::ListReactionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListReactionsResponse& a, const ::tokuly::moments::v1::ListReactionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListRealmojisRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListRealmojisRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::moments::v1::ListRealmojisRequest& a, const ::tokuly::moments::v1::ListRealmojisRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListRealmojisRequest& a, const ::tokuly::moments::v1::ListRealmojisRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ListRealmojisResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.realmojis.empty()) obj["realmojis"] = toJsonValue(value.realmojis);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ListRealmojisResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("realmojis")) fromJsonValue(json["realmojis"], out.realmojis);
}
inline bool operator==(const ::tokuly::moments::v1::ListRealmojisResponse& a, const ::tokuly::moments::v1::ListRealmojisResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ListRealmojisResponse& a, const ::tokuly::moments::v1::ListRealmojisResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::Moment& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (value.day) obj["day"] = toJsonValue(*value.day);
  if (value.posted_at.seconds != 0 || value.posted_at.nanos != 0) obj["postedAt"] = toJsonValue(value.posted_at);
  if (value.late_seconds != 0) obj["lateSeconds"] = toJsonValue(value.late_seconds);
  if (value.retakes != 0) obj["retakes"] = toJsonValue(value.retakes);
  if (value.back) obj["back"] = toJsonValue(*value.back);
  if (value.front) obj["front"] = toJsonValue(*value.front);
  if (!value.caption.empty()) obj["caption"] = toJsonValue(value.caption);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (value.locked != 0) obj["locked"] = toJsonValue(value.locked);
  if (value.reaction_count != 0) obj["reactionCount"] = toJsonValue(value.reaction_count);
  if (!value.reactions.empty()) obj["reactions"] = toJsonValue(value.reactions);
  if (value.my_reaction) obj["myReaction"] = toJsonValue(*value.my_reaction);
  if (value.mine != 0) obj["mine"] = toJsonValue(value.mine);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::Moment& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("day")) fromJsonValue(json["day"], out.day);
  if (json.contains("postedAt")) fromJsonValue(json["postedAt"], out.posted_at);
  if (json.contains("lateSeconds")) fromJsonValue(json["lateSeconds"], out.late_seconds);
  if (json.contains("retakes")) fromJsonValue(json["retakes"], out.retakes);
  if (json.contains("back")) fromJsonValue(json["back"], out.back);
  if (json.contains("front")) fromJsonValue(json["front"], out.front);
  if (json.contains("caption")) fromJsonValue(json["caption"], out.caption);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("locked")) fromJsonValue(json["locked"], out.locked);
  if (json.contains("reactionCount")) fromJsonValue(json["reactionCount"], out.reaction_count);
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
  if (json.contains("myReaction")) fromJsonValue(json["myReaction"], out.my_reaction);
  if (json.contains("mine")) fromJsonValue(json["mine"], out.mine);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
}
inline bool operator==(const ::tokuly::moments::v1::Moment& a, const ::tokuly::moments::v1::Moment& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::Moment& a, const ::tokuly::moments::v1::Moment& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentDay& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (!value.region.empty()) obj["region"] = toJsonValue(value.region);
  if (value.prompt_at.seconds != 0 || value.prompt_at.nanos != 0) obj["promptAt"] = toJsonValue(value.prompt_at);
  if (value.on_time_until.seconds != 0 || value.on_time_until.nanos != 0) obj["onTimeUntil"] = toJsonValue(value.on_time_until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentDay& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("region")) fromJsonValue(json["region"], out.region);
  if (json.contains("promptAt")) fromJsonValue(json["promptAt"], out.prompt_at);
  if (json.contains("onTimeUntil")) fromJsonValue(json["onTimeUntil"], out.on_time_until);
}
inline bool operator==(const ::tokuly::moments::v1::MomentDay& a, const ::tokuly::moments::v1::MomentDay& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::MomentDay& a, const ::tokuly::moments::v1::MomentDay& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentReaction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (auto* alt = std::get_if<::tokuly::moments::v1::MomentReaction::Oneof_reaction_realmoji>(&value.reaction)) {
    if (alt->value) obj["realmoji"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::moments::v1::MomentReaction::Oneof_reaction_stamp>(&value.reaction)) {
    if (alt->value) obj["stamp"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentReaction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("realmoji")) {
    auto tmp = std::make_unique<::tokuly::moments::v1::Realmoji>();
    fromJsonValue(json["realmoji"], *tmp);
    out.reaction = ::tokuly::moments::v1::MomentReaction::Oneof_reaction_realmoji{std::move(tmp)};
  }
  if (json.contains("stamp")) {
    auto tmp = std::make_unique<::tokuly::common::v1::StampRef>();
    fromJsonValue(json["stamp"], *tmp);
    out.reaction = ::tokuly::moments::v1::MomentReaction::Oneof_reaction_stamp{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::moments::v1::MomentReaction& a, const ::tokuly::moments::v1::MomentReaction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::MomentReaction& a, const ::tokuly::moments::v1::MomentReaction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentRef& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moment_id.empty()) obj["momentId"] = toJsonValue(value.moment_id);
  if (!value.author_id.empty()) obj["authorId"] = toJsonValue(value.author_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentRef& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("momentId")) fromJsonValue(json["momentId"], out.moment_id);
  if (json.contains("authorId")) fromJsonValue(json["authorId"], out.author_id);
}
inline bool operator==(const ::tokuly::moments::v1::MomentRef& a, const ::tokuly::moments::v1::MomentRef& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::MomentRef& a, const ::tokuly::moments::v1::MomentRef& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.share_location != 0) obj["shareLocation"] = toJsonValue(value.share_location);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.prompts != 0) obj["prompts"] = toJsonValue(value.prompts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shareLocation")) fromJsonValue(json["shareLocation"], out.share_location);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("prompts")) fromJsonValue(json["prompts"], out.prompts);
}
inline bool operator==(const ::tokuly::moments::v1::MomentSettings& a, const ::tokuly::moments::v1::MomentSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::MomentSettings& a, const ::tokuly::moments::v1::MomentSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::MomentsEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::moments::v1::MomentsEvent::Oneof_event_prompt>(&value.event)) {
    if (alt->value) obj["prompt"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::moments::v1::MomentsEvent::Oneof_event_friend_posted>(&value.event)) {
    if (alt->value) obj["friendPosted"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::moments::v1::MomentsEvent::Oneof_event_deleted>(&value.event)) {
    if (alt->value) obj["deleted"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::moments::v1::MomentsEvent::Oneof_event_reactions_changed>(&value.event)) {
    if (alt->value) obj["reactionsChanged"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::MomentsEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prompt")) {
    auto tmp = std::make_unique<::tokuly::moments::v1::MomentDay>();
    fromJsonValue(json["prompt"], *tmp);
    out.event = ::tokuly::moments::v1::MomentsEvent::Oneof_event_prompt{std::move(tmp)};
  }
  if (json.contains("friendPosted")) {
    auto tmp = std::make_unique<::tokuly::moments::v1::MomentRef>();
    fromJsonValue(json["friendPosted"], *tmp);
    out.event = ::tokuly::moments::v1::MomentsEvent::Oneof_event_friend_posted{std::move(tmp)};
  }
  if (json.contains("deleted")) {
    auto tmp = std::make_unique<::tokuly::moments::v1::MomentRef>();
    fromJsonValue(json["deleted"], *tmp);
    out.event = ::tokuly::moments::v1::MomentsEvent::Oneof_event_deleted{std::move(tmp)};
  }
  if (json.contains("reactionsChanged")) {
    auto tmp = std::make_unique<::tokuly::moments::v1::ReactionsChanged>();
    fromJsonValue(json["reactionsChanged"], *tmp);
    out.event = ::tokuly::moments::v1::MomentsEvent::Oneof_event_reactions_changed{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::moments::v1::MomentsEvent& a, const ::tokuly::moments::v1::MomentsEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::MomentsEvent& a, const ::tokuly::moments::v1::MomentsEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::PostMomentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.back_asset_id.empty()) obj["backAssetId"] = toJsonValue(value.back_asset_id);
  if (!value.front_asset_id.empty()) obj["frontAssetId"] = toJsonValue(value.front_asset_id);
  if (!value.caption.empty()) obj["caption"] = toJsonValue(value.caption);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (value.retakes != 0) obj["retakes"] = toJsonValue(value.retakes);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::PostMomentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("backAssetId")) fromJsonValue(json["backAssetId"], out.back_asset_id);
  if (json.contains("frontAssetId")) fromJsonValue(json["frontAssetId"], out.front_asset_id);
  if (json.contains("caption")) fromJsonValue(json["caption"], out.caption);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("retakes")) fromJsonValue(json["retakes"], out.retakes);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
}
inline bool operator==(const ::tokuly::moments::v1::PostMomentRequest& a, const ::tokuly::moments::v1::PostMomentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::PostMomentRequest& a, const ::tokuly::moments::v1::PostMomentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::PostMomentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.moment) obj["moment"] = toJsonValue(*value.moment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::PostMomentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moment")) fromJsonValue(json["moment"], out.moment);
}
inline bool operator==(const ::tokuly::moments::v1::PostMomentResponse& a, const ::tokuly::moments::v1::PostMomentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::PostMomentResponse& a, const ::tokuly::moments::v1::PostMomentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::PromptRegion& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.region.empty()) obj["region"] = toJsonValue(value.region);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.sent_at.seconds != 0 || value.sent_at.nanos != 0) obj["sentAt"] = toJsonValue(value.sent_at);
  if (!value.sent_by.empty()) obj["sentBy"] = toJsonValue(value.sent_by);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::PromptRegion& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("region")) fromJsonValue(json["region"], out.region);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("sentAt")) fromJsonValue(json["sentAt"], out.sent_at);
  if (json.contains("sentBy")) fromJsonValue(json["sentBy"], out.sent_by);
}
inline bool operator==(const ::tokuly::moments::v1::PromptRegion& a, const ::tokuly::moments::v1::PromptRegion& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::PromptRegion& a, const ::tokuly::moments::v1::PromptRegion& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ReactRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moment_id.empty()) obj["momentId"] = toJsonValue(value.moment_id);
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (auto* alt = std::get_if<::tokuly::moments::v1::ReactRequest::Oneof_reaction_realmoji>(&value.reaction)) {
    obj["realmoji"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::moments::v1::ReactRequest::Oneof_reaction_stamp_id>(&value.reaction)) {
    obj["stampId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ReactRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("momentId")) fromJsonValue(json["momentId"], out.moment_id);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("realmoji")) {
    ::tokuly::moments::v1::ReactRequest::Oneof_reaction_realmoji alt;
    fromJsonValue(json["realmoji"], alt.value);
    out.reaction = std::move(alt);
  }
  if (json.contains("stampId")) {
    ::tokuly::moments::v1::ReactRequest::Oneof_reaction_stamp_id alt;
    fromJsonValue(json["stampId"], alt.value);
    out.reaction = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::moments::v1::ReactRequest& a, const ::tokuly::moments::v1::ReactRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ReactRequest& a, const ::tokuly::moments::v1::ReactRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ReactResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reaction) obj["reaction"] = toJsonValue(*value.reaction);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ReactResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
}
inline bool operator==(const ::tokuly::moments::v1::ReactResponse& a, const ::tokuly::moments::v1::ReactResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ReactResponse& a, const ::tokuly::moments::v1::ReactResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::ReactionsChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moment_id.empty()) obj["momentId"] = toJsonValue(value.moment_id);
  if (value.reaction_count != 0) obj["reactionCount"] = toJsonValue(value.reaction_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::ReactionsChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("momentId")) fromJsonValue(json["momentId"], out.moment_id);
  if (json.contains("reactionCount")) fromJsonValue(json["reactionCount"], out.reaction_count);
}
inline bool operator==(const ::tokuly::moments::v1::ReactionsChanged& a, const ::tokuly::moments::v1::ReactionsChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::ReactionsChanged& a, const ::tokuly::moments::v1::ReactionsChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::Realmoji& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.emoji) != 0) obj["emoji"] = toJsonValue(value.emoji);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::Realmoji& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
}
inline bool operator==(const ::tokuly::moments::v1::Realmoji& a, const ::tokuly::moments::v1::Realmoji& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::Realmoji& a, const ::tokuly::moments::v1::Realmoji& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::RemoveReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moment_id.empty()) obj["momentId"] = toJsonValue(value.moment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::RemoveReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("momentId")) fromJsonValue(json["momentId"], out.moment_id);
}
inline bool operator==(const ::tokuly::moments::v1::RemoveReactionRequest& a, const ::tokuly::moments::v1::RemoveReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::RemoveReactionRequest& a, const ::tokuly::moments::v1::RemoveReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::RemoveReactionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::RemoveReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::moments::v1::RemoveReactionResponse& a, const ::tokuly::moments::v1::RemoveReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::RemoveReactionResponse& a, const ::tokuly::moments::v1::RemoveReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::SendPromptNowRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.region.empty()) obj["region"] = toJsonValue(value.region);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::SendPromptNowRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("region")) fromJsonValue(json["region"], out.region);
}
inline bool operator==(const ::tokuly::moments::v1::SendPromptNowRequest& a, const ::tokuly::moments::v1::SendPromptNowRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::SendPromptNowRequest& a, const ::tokuly::moments::v1::SendPromptNowRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::SendPromptNowResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.region) obj["region"] = toJsonValue(*value.region);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::SendPromptNowResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("region")) fromJsonValue(json["region"], out.region);
}
inline bool operator==(const ::tokuly::moments::v1::SendPromptNowResponse& a, const ::tokuly::moments::v1::SendPromptNowResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::SendPromptNowResponse& a, const ::tokuly::moments::v1::SendPromptNowResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::SetRealmojiRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.emoji) != 0) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::SetRealmojiRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
}
inline bool operator==(const ::tokuly::moments::v1::SetRealmojiRequest& a, const ::tokuly::moments::v1::SetRealmojiRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::SetRealmojiRequest& a, const ::tokuly::moments::v1::SetRealmojiRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::SetRealmojiResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.realmoji) obj["realmoji"] = toJsonValue(*value.realmoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::SetRealmojiResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("realmoji")) fromJsonValue(json["realmoji"], out.realmoji);
}
inline bool operator==(const ::tokuly::moments::v1::SetRealmojiResponse& a, const ::tokuly::moments::v1::SetRealmojiResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::SetRealmojiResponse& a, const ::tokuly::moments::v1::SetRealmojiResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::UpdateMomentSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.share_location) obj["shareLocation"] = toJsonValue(*value.share_location);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.prompts) obj["prompts"] = toJsonValue(*value.prompts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::UpdateMomentSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shareLocation")) fromJsonValue(json["shareLocation"], out.share_location);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("prompts")) fromJsonValue(json["prompts"], out.prompts);
}
inline bool operator==(const ::tokuly::moments::v1::UpdateMomentSettingsRequest& a, const ::tokuly::moments::v1::UpdateMomentSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::UpdateMomentSettingsRequest& a, const ::tokuly::moments::v1::UpdateMomentSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::moments::v1::UpdateMomentSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::moments::v1::UpdateMomentSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::moments::v1::UpdateMomentSettingsResponse& a, const ::tokuly::moments::v1::UpdateMomentSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::moments::v1::UpdateMomentSettingsResponse& a, const ::tokuly::moments::v1::UpdateMomentSettingsResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace moments
}  // namespace tokuly

