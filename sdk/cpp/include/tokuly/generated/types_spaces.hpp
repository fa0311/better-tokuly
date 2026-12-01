// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/spaces/v1/spaces.proto), generator cpp-generate/1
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
namespace spaces {
namespace v1 {
struct AudioCredentials;
struct CancelSpaceRequest;
struct CancelSpaceResponse;
struct CreateHangoutRequest;
struct CreateHangoutResponse;
struct CreateSpaceRequest;
struct CreateSpaceResponse;
struct DeleteHangoutRequest;
struct DeleteHangoutResponse;
struct DeleteSpaceRequest;
struct DeleteSpaceResponse;
struct EndSpaceRequest;
struct EndSpaceResponse;
struct FriendInRoom;
struct GetHangoutRequest;
struct GetHangoutResponse;
struct GetSpaceRequest;
struct GetSpaceResponse;
struct GetSpacesConfigRequest;
struct GetSpacesConfigResponse;
struct Hangout;
struct HangoutInvitation;
struct HangoutMember;
struct HangoutPresence;
struct HangoutRemoved;
struct HangoutUpdated;
struct HangoutViewer;
struct InviteToHangoutRequest;
struct InviteToHangoutResponse;
struct InviteToSpaceRequest;
struct InviteToSpaceResponse;
struct InviteToStageRequest;
struct InviteToStageResponse;
struct JoinHangoutRequest;
struct JoinHangoutResponse;
struct JoinSpaceRequest;
struct JoinSpaceResponse;
struct LeaveHangoutRequest;
struct LeaveHangoutResponse;
struct LeaveSpaceRequest;
struct LeaveSpaceResponse;
struct ListBansRequest;
struct ListBansResponse;
struct ListFriendsInRoomsRequest;
struct ListFriendsInRoomsResponse;
struct ListHangoutsRequest;
struct ListHangoutsResponse;
struct ListLiveSpacesRequest;
struct ListLiveSpacesResponse;
struct ListMySpacesRequest;
struct ListMySpacesResponse;
struct ListParticipantsRequest;
struct ListParticipantsResponse;
struct ListPopularTagsRequest;
struct ListPopularTagsResponse;
struct ListSpaceInvitesRequest;
struct ListSpaceInvitesResponse;
struct ListUpcomingSpacesRequest;
struct ListUpcomingSpacesResponse;
struct MoveToAudienceRequest;
struct MoveToAudienceResponse;
struct MuteSpeakerRequest;
struct MuteSpeakerResponse;
struct PopularTag;
struct QuitHangoutRequest;
struct QuitHangoutResponse;
struct RemoveHangoutMemberRequest;
struct RemoveHangoutMemberResponse;
struct RemoveParticipantRequest;
struct RemoveParticipantResponse;
struct RespondToHangoutInviteRequest;
struct RespondToHangoutInviteResponse;
struct RespondToStageInviteRequest;
struct RespondToStageInviteResponse;
struct RevokeSpaceInviteRequest;
struct RevokeSpaceInviteResponse;
struct SendReactionRequest;
struct SendReactionResponse;
struct SetCohostRequest;
struct SetCohostResponse;
struct SetHandRaisedRequest;
struct SetHandRaisedResponse;
struct SetHangoutMutedRequest;
struct SetHangoutMutedResponse;
struct SetPinRequest;
struct SetPinResponse;
struct SetReminderRequest;
struct SetReminderResponse;
struct Space;
struct SpaceBan;
struct SpaceCounts;
struct SpaceInvitation;
struct SpaceInvite;
struct SpaceParticipant;
struct SpaceParticipantLeft;
struct SpaceParticipantUpdated;
struct SpacePin;
struct SpaceReaction;
struct SpaceUpdated;
struct SpaceViewer;
struct SpacesConfig;
struct SpacesEvent;
struct SpeakerMuted;
struct StageInvitation;
struct StartSpaceRequest;
struct StartSpaceResponse;
struct TransferHangoutRequest;
struct TransferHangoutResponse;
struct TransferHostRequest;
struct TransferHostResponse;
struct UnbanUserRequest;
struct UnbanUserResponse;
struct UpdateHangoutRequest;
struct UpdateHangoutResponse;
struct UpdateSpaceRequest;
struct UpdateSpaceResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class HangoutMemberState : int32_t {
  HANGOUT_MEMBER_STATE_UNSPECIFIED = 0,
  HANGOUT_MEMBER_STATE_INVITED = 1,
  HANGOUT_MEMBER_STATE_MEMBER = 2,
};

enum class LiveScope : int32_t {
  LIVE_SCOPE_UNSPECIFIED = 0,
  LIVE_SCOPE_FRIENDS = 1,
  LIVE_SCOPE_PUBLIC = 2,
};

enum class ParticipantFilter : int32_t {
  PARTICIPANT_FILTER_UNSPECIFIED = 0,
  PARTICIPANT_FILTER_STAGE = 1,
  PARTICIPANT_FILTER_HANDS = 2,
  PARTICIPANT_FILTER_AUDIENCE = 3,
  PARTICIPANT_FILTER_PAST = 4,
};

enum class SpaceAudience : int32_t {
  SPACE_AUDIENCE_UNSPECIFIED = 0,
  SPACE_AUDIENCE_PUBLIC = 1,
  SPACE_AUDIENCE_FRIENDS = 2,
  SPACE_AUDIENCE_INVITED = 3,
};

enum class SpaceEndReason : int32_t {
  SPACE_END_REASON_UNSPECIFIED = 0,
  SPACE_END_REASON_HOST_ENDED = 1,
  SPACE_END_REASON_HOST_LEFT = 2,
  SPACE_END_REASON_EMPTY = 3,
  SPACE_END_REASON_MODERATION = 4,
  SPACE_END_REASON_ACCOUNT_CLOSED = 5,
  SPACE_END_REASON_NEVER_STARTED = 6,
};

enum class SpaceLeaveReason : int32_t {
  SPACE_LEAVE_REASON_UNSPECIFIED = 0,
  SPACE_LEAVE_REASON_LEFT = 1,
  SPACE_LEAVE_REASON_REMOVED = 2,
  SPACE_LEAVE_REASON_BANNED = 3,
  SPACE_LEAVE_REASON_DISCONNECTED = 4,
  SPACE_LEAVE_REASON_ENDED = 5,
};

enum class SpaceRole : int32_t {
  SPACE_ROLE_UNSPECIFIED = 0,
  SPACE_ROLE_LISTENER = 1,
  SPACE_ROLE_SPEAKER = 2,
  SPACE_ROLE_COHOST = 3,
  SPACE_ROLE_HOST = 4,
};

enum class SpaceState : int32_t {
  SPACE_STATE_UNSPECIFIED = 0,
  SPACE_STATE_SCHEDULED = 1,
  SPACE_STATE_LIVE = 2,
  SPACE_STATE_ENDED = 3,
  SPACE_STATE_CANCELLED = 4,
};

struct AudioCredentials {
  std::string url{};
  std::string room{};
  std::string token{};
  ::tokuly::Timestamp expires_at{};
  bool can_publish{};
};

struct CancelSpaceRequest {
  std::string space_id{};
};

struct CancelSpaceResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
};

struct CreateHangoutRequest {
  std::string name{};
  std::string emoji{};
  bool members_can_invite{};
  std::vector<std::string> invitee_ids;
};

struct CreateHangoutResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
};

struct CreateSpaceRequest {
  std::string title{};
  std::vector<std::string> tags;
  std::string language{};
  ::tokuly::spaces::v1::SpaceAudience audience{};
  ::tokuly::Timestamp scheduled_at{};
  std::vector<std::string> invitee_ids;
};

struct CreateSpaceResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
  std::unique_ptr<::tokuly::spaces::v1::AudioCredentials> credentials;
};

struct DeleteHangoutRequest {
  std::string hangout_id{};
};

struct DeleteHangoutResponse {
};

struct DeleteSpaceRequest {
  std::string space_id{};
};

struct DeleteSpaceResponse {
};

struct EndSpaceRequest {
  std::string space_id{};
};

struct EndSpaceResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
};

struct FriendInRoom {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string space_id{};
  std::string hangout_id{};
  std::string title{};
  std::string emoji{};
  ::tokuly::spaces::v1::SpaceRole role{};
  ::tokuly::Timestamp since{};
};

struct GetHangoutRequest {
  std::string hangout_id{};
};

struct GetHangoutResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
};

struct GetSpaceRequest {
  std::string space_id{};
};

struct GetSpaceResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
};

struct GetSpacesConfigRequest {
};

struct GetSpacesConfigResponse {
  std::unique_ptr<::tokuly::spaces::v1::SpacesConfig> config;
};

struct Hangout {
  std::string id{};
  std::string name{};
  std::string emoji{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  bool members_can_invite{};
  int32_t member_count{};
  int32_t inside_count{};
  std::vector<std::unique_ptr<::tokuly::spaces::v1::HangoutMember>> members;
  ::tokuly::Timestamp last_active_at{};
  ::tokuly::Timestamp created_at{};
  std::unique_ptr<::tokuly::spaces::v1::HangoutViewer> viewer;
};

struct HangoutInvitation {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
  std::unique_ptr<::tokuly::common::v1::UserSummary> invited_by;
};

struct HangoutMember {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::spaces::v1::HangoutMemberState state{};
  bool owner{};
  bool inside{};
  ::tokuly::Timestamp inside_since{};
  std::string invited_by_id{};
  ::tokuly::Timestamp joined_at{};
};

struct HangoutPresence {
  std::string hangout_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  bool inside{};
  int32_t inside_count{};
};

struct HangoutRemoved {
  std::string hangout_id{};
};

struct HangoutUpdated {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
};

struct HangoutViewer {
  ::tokuly::spaces::v1::HangoutMemberState state{};
  bool owner{};
  bool inside{};
  bool muted{};
  bool can_invite{};
};

struct InviteToHangoutRequest {
  std::string hangout_id{};
  std::vector<std::string> user_ids;
};

struct InviteToHangoutResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
  int32_t invited_count{};
};

struct InviteToSpaceRequest {
  std::string space_id{};
  std::vector<std::string> user_ids;
};

struct InviteToSpaceResponse {
  int32_t invited_count{};
};

struct InviteToStageRequest {
  std::string space_id{};
  std::string user_id{};
};

struct InviteToStageResponse {
  std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant> participant;
  bool on_stage{};
};

struct JoinHangoutRequest {
  std::string hangout_id{};
};

struct JoinHangoutResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
  std::unique_ptr<::tokuly::spaces::v1::AudioCredentials> credentials;
};

struct JoinSpaceRequest {
  std::string space_id{};
};

struct JoinSpaceResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
  std::unique_ptr<::tokuly::spaces::v1::AudioCredentials> credentials;
  std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant> me;
};

struct LeaveHangoutRequest {
  std::string hangout_id{};
};

struct LeaveHangoutResponse {
};

struct LeaveSpaceRequest {
  std::string space_id{};
};

struct LeaveSpaceResponse {
};

struct ListBansRequest {
  std::string space_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListBansResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::SpaceBan>> bans;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFriendsInRoomsRequest {
};

struct ListFriendsInRoomsResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::FriendInRoom>> friends;
};

struct ListHangoutsRequest {
};

struct ListHangoutsResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::Hangout>> hangouts;
  std::vector<std::unique_ptr<::tokuly::spaces::v1::Hangout>> invitations;
};

struct ListLiveSpacesRequest {
  ::tokuly::spaces::v1::LiveScope scope{};
  std::string tag{};
  std::string language{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListLiveSpacesResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::Space>> spaces;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMySpacesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMySpacesResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::Space>> spaces;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListParticipantsRequest {
  std::string space_id{};
  ::tokuly::spaces::v1::ParticipantFilter filter{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListParticipantsResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant>> participants;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t hidden_count{};
};

struct ListPopularTagsRequest {
  std::string language{};
  int32_t limit{};
};

struct ListPopularTagsResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::PopularTag>> tags;
};

struct ListSpaceInvitesRequest {
  std::string space_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSpaceInvitesResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::SpaceInvite>> invites;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListUpcomingSpacesRequest {
  std::string tag{};
  std::string language{};
  bool reminders_only{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListUpcomingSpacesResponse {
  std::vector<std::unique_ptr<::tokuly::spaces::v1::Space>> spaces;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct MoveToAudienceRequest {
  std::string space_id{};
  std::string user_id{};
};

struct MoveToAudienceResponse {
  std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant> participant;
};

struct MuteSpeakerRequest {
  std::string space_id{};
  std::string user_id{};
};

struct MuteSpeakerResponse {
  int32_t muted_tracks{};
};

struct PopularTag {
  std::string tag{};
  int32_t space_count{};
  int32_t listener_count{};
};

struct QuitHangoutRequest {
  std::string hangout_id{};
};

struct QuitHangoutResponse {
};

struct RemoveHangoutMemberRequest {
  std::string hangout_id{};
  std::string user_id{};
};

struct RemoveHangoutMemberResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
};

struct RemoveParticipantRequest {
  std::string space_id{};
  std::string user_id{};
  bool ban{};
};

struct RemoveParticipantResponse {
};

struct RespondToHangoutInviteRequest {
  std::string hangout_id{};
  bool accept{};
};

struct RespondToHangoutInviteResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
};

struct RespondToStageInviteRequest {
  std::string space_id{};
  bool accept{};
};

struct RespondToStageInviteResponse {
  std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant> me;
  std::unique_ptr<::tokuly::spaces::v1::AudioCredentials> credentials;
};

struct RevokeSpaceInviteRequest {
  std::string space_id{};
  std::string user_id{};
};

struct RevokeSpaceInviteResponse {
};

struct SendReactionRequest {
  std::string space_id{};
  std::string emoji{};
  std::string nonce{};
};

struct SendReactionResponse {
};

struct SetCohostRequest {
  std::string space_id{};
  std::string user_id{};
  bool cohost{};
};

struct SetCohostResponse {
  std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant> participant;
};

struct SetHandRaisedRequest {
  std::string space_id{};
  bool raised{};
};

struct SetHandRaisedResponse {
  std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant> me;
};

struct SetHangoutMutedRequest {
  std::string hangout_id{};
  bool muted{};
};

struct SetHangoutMutedResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
};

struct SetPinRequest {
  std::string space_id{};
  std::string text{};
  std::string url{};
};

struct SetPinResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
};

struct SetReminderRequest {
  std::string space_id{};
  bool remind{};
};

struct SetReminderResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
};

struct Space {
  std::string id{};
  std::string title{};
  std::vector<std::string> tags;
  std::string language{};
  ::tokuly::spaces::v1::SpaceAudience audience{};
  ::tokuly::spaces::v1::SpaceState state{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> host;
  ::tokuly::Timestamp scheduled_at{};
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp ended_at{};
  ::tokuly::spaces::v1::SpaceEndReason end_reason{};
  int32_t listener_count{};
  int32_t speaker_count{};
  int32_t hand_count{};
  int32_t peak_listeners{};
  int32_t total_listeners{};
  int32_t max_speakers{};
  std::unique_ptr<::tokuly::spaces::v1::SpacePin> pin;
  std::vector<std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant>> stage;
  int32_t reminder_count{};
  ::tokuly::Timestamp created_at{};
  std::unique_ptr<::tokuly::spaces::v1::SpaceViewer> viewer;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> friends_inside;
};

struct SpaceBan {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string banned_by_id{};
  ::tokuly::Timestamp banned_at{};
};

struct SpaceCounts {
  std::string space_id{};
  int32_t listener_count{};
  int32_t speaker_count{};
  int32_t hand_count{};
  int32_t peak_listeners{};
};

struct SpaceInvitation {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
  std::unique_ptr<::tokuly::common::v1::UserSummary> invited_by;
};

struct SpaceInvite {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string invited_by_id{};
  ::tokuly::Timestamp invited_at{};
};

struct SpaceParticipant {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::spaces::v1::SpaceRole role{};
  ::tokuly::Timestamp hand_raised_at{};
  bool stage_invited{};
  ::tokuly::Timestamp joined_at{};
  ::tokuly::Timestamp left_at{};
  ::tokuly::spaces::v1::SpaceLeaveReason leave_reason{};
};

struct SpaceParticipantLeft {
  std::string space_id{};
  std::string user_id{};
  ::tokuly::spaces::v1::SpaceLeaveReason reason{};
};

struct SpaceParticipantUpdated {
  std::string space_id{};
  std::unique_ptr<::tokuly::spaces::v1::SpaceParticipant> participant;
};

struct SpacePin {
  std::string text{};
  std::string url{};
  ::tokuly::Timestamp pinned_at{};
  std::string pinned_by_id{};
};

struct SpaceReaction {
  std::string space_id{};
  std::string emoji{};
  std::string nonce{};
};

struct SpaceUpdated {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
};

struct SpaceViewer {
  bool inside{};
  ::tokuly::spaces::v1::SpaceRole role{};
  bool hand_raised{};
  bool stage_invited{};
  bool reminder_set{};
  bool invited{};
};

struct SpacesConfig {
  bool audio_enabled{};
  int32_t max_speakers{};
  int32_t max_cohosts{};
  int32_t max_listeners{};
  int32_t max_title_length{};
  int32_t max_tags{};
  int32_t max_schedule_days{};
  int32_t host_grace_seconds{};
  int32_t max_hangouts{};
  int32_t max_hangout_members{};
};

struct SpacesEvent {
  struct Oneof_event_space_updated { std::unique_ptr<::tokuly::spaces::v1::SpaceUpdated> value; };
  struct Oneof_event_participant_updated { std::unique_ptr<::tokuly::spaces::v1::SpaceParticipantUpdated> value; };
  struct Oneof_event_participant_left { std::unique_ptr<::tokuly::spaces::v1::SpaceParticipantLeft> value; };
  struct Oneof_event_counts { std::unique_ptr<::tokuly::spaces::v1::SpaceCounts> value; };
  struct Oneof_event_reaction { std::unique_ptr<::tokuly::spaces::v1::SpaceReaction> value; };
  struct Oneof_event_speaker_muted { std::unique_ptr<::tokuly::spaces::v1::SpeakerMuted> value; };
  struct Oneof_event_stage_invitation { std::unique_ptr<::tokuly::spaces::v1::StageInvitation> value; };
  struct Oneof_event_space_invitation { std::unique_ptr<::tokuly::spaces::v1::SpaceInvitation> value; };
  struct Oneof_event_hangout_updated { std::unique_ptr<::tokuly::spaces::v1::HangoutUpdated> value; };
  struct Oneof_event_hangout_removed { std::unique_ptr<::tokuly::spaces::v1::HangoutRemoved> value; };
  struct Oneof_event_hangout_presence { std::unique_ptr<::tokuly::spaces::v1::HangoutPresence> value; };
  struct Oneof_event_hangout_invitation { std::unique_ptr<::tokuly::spaces::v1::HangoutInvitation> value; };
  enum class EventCase { kNone = 0, kSpaceUpdated, kParticipantUpdated, kParticipantLeft, kCounts, kReaction, kSpeakerMuted, kStageInvitation, kSpaceInvitation, kHangoutUpdated, kHangoutRemoved, kHangoutPresence, kHangoutInvitation };
  std::variant<std::monostate, Oneof_event_space_updated, Oneof_event_participant_updated, Oneof_event_participant_left, Oneof_event_counts, Oneof_event_reaction, Oneof_event_speaker_muted, Oneof_event_stage_invitation, Oneof_event_space_invitation, Oneof_event_hangout_updated, Oneof_event_hangout_removed, Oneof_event_hangout_presence, Oneof_event_hangout_invitation> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_space_updated>(event)) return EventCase::kSpaceUpdated;
    if (std::holds_alternative<Oneof_event_participant_updated>(event)) return EventCase::kParticipantUpdated;
    if (std::holds_alternative<Oneof_event_participant_left>(event)) return EventCase::kParticipantLeft;
    if (std::holds_alternative<Oneof_event_counts>(event)) return EventCase::kCounts;
    if (std::holds_alternative<Oneof_event_reaction>(event)) return EventCase::kReaction;
    if (std::holds_alternative<Oneof_event_speaker_muted>(event)) return EventCase::kSpeakerMuted;
    if (std::holds_alternative<Oneof_event_stage_invitation>(event)) return EventCase::kStageInvitation;
    if (std::holds_alternative<Oneof_event_space_invitation>(event)) return EventCase::kSpaceInvitation;
    if (std::holds_alternative<Oneof_event_hangout_updated>(event)) return EventCase::kHangoutUpdated;
    if (std::holds_alternative<Oneof_event_hangout_removed>(event)) return EventCase::kHangoutRemoved;
    if (std::holds_alternative<Oneof_event_hangout_presence>(event)) return EventCase::kHangoutPresence;
    if (std::holds_alternative<Oneof_event_hangout_invitation>(event)) return EventCase::kHangoutInvitation;
    return EventCase::kNone;
  }
};

struct SpeakerMuted {
  std::string space_id{};
  std::string user_id{};
  std::string muted_by_id{};
};

struct StageInvitation {
  std::string space_id{};
  bool invited{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> invited_by;
};

struct StartSpaceRequest {
  std::string space_id{};
};

struct StartSpaceResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
  std::unique_ptr<::tokuly::spaces::v1::AudioCredentials> credentials;
};

struct TransferHangoutRequest {
  std::string hangout_id{};
  std::string user_id{};
};

struct TransferHangoutResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
};

struct TransferHostRequest {
  std::string space_id{};
  std::string user_id{};
};

struct TransferHostResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
};

struct UnbanUserRequest {
  std::string space_id{};
  std::string user_id{};
};

struct UnbanUserResponse {
};

struct UpdateHangoutRequest {
  std::string hangout_id{};
  std::optional<std::string> name;
  std::optional<std::string> emoji;
  std::optional<bool> members_can_invite;
};

struct UpdateHangoutResponse {
  std::unique_ptr<::tokuly::spaces::v1::Hangout> hangout;
};

struct UpdateSpaceRequest {
  std::string space_id{};
  std::optional<std::string> title;
  std::vector<std::string> tags;
  bool set_tags{};
  std::optional<std::string> language;
  std::optional<::tokuly::spaces::v1::SpaceAudience> audience;
  ::tokuly::Timestamp scheduled_at{};
};

struct UpdateSpaceResponse {
  std::unique_ptr<::tokuly::spaces::v1::Space> space;
};

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::HangoutMemberState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutMemberState& out);
inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::LiveScope value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LiveScope& out);
inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::ParticipantFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ParticipantFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceEndReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceEndReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceLeaveReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceLeaveReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceRole value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceRole& out);
inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceState& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::AudioCredentials& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::AudioCredentials& out);
inline bool operator==(const ::tokuly::spaces::v1::AudioCredentials& a, const ::tokuly::spaces::v1::AudioCredentials& b);
inline bool operator!=(const ::tokuly::spaces::v1::AudioCredentials& a, const ::tokuly::spaces::v1::AudioCredentials& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CancelSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CancelSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::CancelSpaceRequest& a, const ::tokuly::spaces::v1::CancelSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::CancelSpaceRequest& a, const ::tokuly::spaces::v1::CancelSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CancelSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CancelSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::CancelSpaceResponse& a, const ::tokuly::spaces::v1::CancelSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::CancelSpaceResponse& a, const ::tokuly::spaces::v1::CancelSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CreateHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CreateHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::CreateHangoutRequest& a, const ::tokuly::spaces::v1::CreateHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::CreateHangoutRequest& a, const ::tokuly::spaces::v1::CreateHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CreateHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CreateHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::CreateHangoutResponse& a, const ::tokuly::spaces::v1::CreateHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::CreateHangoutResponse& a, const ::tokuly::spaces::v1::CreateHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CreateSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CreateSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::CreateSpaceRequest& a, const ::tokuly::spaces::v1::CreateSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::CreateSpaceRequest& a, const ::tokuly::spaces::v1::CreateSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CreateSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CreateSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::CreateSpaceResponse& a, const ::tokuly::spaces::v1::CreateSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::CreateSpaceResponse& a, const ::tokuly::spaces::v1::CreateSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::DeleteHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::DeleteHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::DeleteHangoutRequest& a, const ::tokuly::spaces::v1::DeleteHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::DeleteHangoutRequest& a, const ::tokuly::spaces::v1::DeleteHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::DeleteHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::DeleteHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::DeleteHangoutResponse& a, const ::tokuly::spaces::v1::DeleteHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::DeleteHangoutResponse& a, const ::tokuly::spaces::v1::DeleteHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::DeleteSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::DeleteSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::DeleteSpaceRequest& a, const ::tokuly::spaces::v1::DeleteSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::DeleteSpaceRequest& a, const ::tokuly::spaces::v1::DeleteSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::DeleteSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::DeleteSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::DeleteSpaceResponse& a, const ::tokuly::spaces::v1::DeleteSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::DeleteSpaceResponse& a, const ::tokuly::spaces::v1::DeleteSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::EndSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::EndSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::EndSpaceRequest& a, const ::tokuly::spaces::v1::EndSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::EndSpaceRequest& a, const ::tokuly::spaces::v1::EndSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::EndSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::EndSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::EndSpaceResponse& a, const ::tokuly::spaces::v1::EndSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::EndSpaceResponse& a, const ::tokuly::spaces::v1::EndSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::FriendInRoom& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::FriendInRoom& out);
inline bool operator==(const ::tokuly::spaces::v1::FriendInRoom& a, const ::tokuly::spaces::v1::FriendInRoom& b);
inline bool operator!=(const ::tokuly::spaces::v1::FriendInRoom& a, const ::tokuly::spaces::v1::FriendInRoom& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::GetHangoutRequest& a, const ::tokuly::spaces::v1::GetHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::GetHangoutRequest& a, const ::tokuly::spaces::v1::GetHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::GetHangoutResponse& a, const ::tokuly::spaces::v1::GetHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::GetHangoutResponse& a, const ::tokuly::spaces::v1::GetHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::GetSpaceRequest& a, const ::tokuly::spaces::v1::GetSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::GetSpaceRequest& a, const ::tokuly::spaces::v1::GetSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::GetSpaceResponse& a, const ::tokuly::spaces::v1::GetSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::GetSpaceResponse& a, const ::tokuly::spaces::v1::GetSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetSpacesConfigRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetSpacesConfigRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::GetSpacesConfigRequest& a, const ::tokuly::spaces::v1::GetSpacesConfigRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::GetSpacesConfigRequest& a, const ::tokuly::spaces::v1::GetSpacesConfigRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetSpacesConfigResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetSpacesConfigResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::GetSpacesConfigResponse& a, const ::tokuly::spaces::v1::GetSpacesConfigResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::GetSpacesConfigResponse& a, const ::tokuly::spaces::v1::GetSpacesConfigResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::Hangout& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::Hangout& out);
inline bool operator==(const ::tokuly::spaces::v1::Hangout& a, const ::tokuly::spaces::v1::Hangout& b);
inline bool operator!=(const ::tokuly::spaces::v1::Hangout& a, const ::tokuly::spaces::v1::Hangout& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutInvitation& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutInvitation& out);
inline bool operator==(const ::tokuly::spaces::v1::HangoutInvitation& a, const ::tokuly::spaces::v1::HangoutInvitation& b);
inline bool operator!=(const ::tokuly::spaces::v1::HangoutInvitation& a, const ::tokuly::spaces::v1::HangoutInvitation& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutMember& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutMember& out);
inline bool operator==(const ::tokuly::spaces::v1::HangoutMember& a, const ::tokuly::spaces::v1::HangoutMember& b);
inline bool operator!=(const ::tokuly::spaces::v1::HangoutMember& a, const ::tokuly::spaces::v1::HangoutMember& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutPresence& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutPresence& out);
inline bool operator==(const ::tokuly::spaces::v1::HangoutPresence& a, const ::tokuly::spaces::v1::HangoutPresence& b);
inline bool operator!=(const ::tokuly::spaces::v1::HangoutPresence& a, const ::tokuly::spaces::v1::HangoutPresence& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutRemoved& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutRemoved& out);
inline bool operator==(const ::tokuly::spaces::v1::HangoutRemoved& a, const ::tokuly::spaces::v1::HangoutRemoved& b);
inline bool operator!=(const ::tokuly::spaces::v1::HangoutRemoved& a, const ::tokuly::spaces::v1::HangoutRemoved& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutUpdated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutUpdated& out);
inline bool operator==(const ::tokuly::spaces::v1::HangoutUpdated& a, const ::tokuly::spaces::v1::HangoutUpdated& b);
inline bool operator!=(const ::tokuly::spaces::v1::HangoutUpdated& a, const ::tokuly::spaces::v1::HangoutUpdated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutViewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutViewer& out);
inline bool operator==(const ::tokuly::spaces::v1::HangoutViewer& a, const ::tokuly::spaces::v1::HangoutViewer& b);
inline bool operator!=(const ::tokuly::spaces::v1::HangoutViewer& a, const ::tokuly::spaces::v1::HangoutViewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::InviteToHangoutRequest& a, const ::tokuly::spaces::v1::InviteToHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::InviteToHangoutRequest& a, const ::tokuly::spaces::v1::InviteToHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::InviteToHangoutResponse& a, const ::tokuly::spaces::v1::InviteToHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::InviteToHangoutResponse& a, const ::tokuly::spaces::v1::InviteToHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::InviteToSpaceRequest& a, const ::tokuly::spaces::v1::InviteToSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::InviteToSpaceRequest& a, const ::tokuly::spaces::v1::InviteToSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::InviteToSpaceResponse& a, const ::tokuly::spaces::v1::InviteToSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::InviteToSpaceResponse& a, const ::tokuly::spaces::v1::InviteToSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToStageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToStageRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::InviteToStageRequest& a, const ::tokuly::spaces::v1::InviteToStageRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::InviteToStageRequest& a, const ::tokuly::spaces::v1::InviteToStageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToStageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToStageResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::InviteToStageResponse& a, const ::tokuly::spaces::v1::InviteToStageResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::InviteToStageResponse& a, const ::tokuly::spaces::v1::InviteToStageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::JoinHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::JoinHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::JoinHangoutRequest& a, const ::tokuly::spaces::v1::JoinHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::JoinHangoutRequest& a, const ::tokuly::spaces::v1::JoinHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::JoinHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::JoinHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::JoinHangoutResponse& a, const ::tokuly::spaces::v1::JoinHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::JoinHangoutResponse& a, const ::tokuly::spaces::v1::JoinHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::JoinSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::JoinSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::JoinSpaceRequest& a, const ::tokuly::spaces::v1::JoinSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::JoinSpaceRequest& a, const ::tokuly::spaces::v1::JoinSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::JoinSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::JoinSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::JoinSpaceResponse& a, const ::tokuly::spaces::v1::JoinSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::JoinSpaceResponse& a, const ::tokuly::spaces::v1::JoinSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::LeaveHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LeaveHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::LeaveHangoutRequest& a, const ::tokuly::spaces::v1::LeaveHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::LeaveHangoutRequest& a, const ::tokuly::spaces::v1::LeaveHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::LeaveHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LeaveHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::LeaveHangoutResponse& a, const ::tokuly::spaces::v1::LeaveHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::LeaveHangoutResponse& a, const ::tokuly::spaces::v1::LeaveHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::LeaveSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LeaveSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::LeaveSpaceRequest& a, const ::tokuly::spaces::v1::LeaveSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::LeaveSpaceRequest& a, const ::tokuly::spaces::v1::LeaveSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::LeaveSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LeaveSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::LeaveSpaceResponse& a, const ::tokuly::spaces::v1::LeaveSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::LeaveSpaceResponse& a, const ::tokuly::spaces::v1::LeaveSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListBansRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListBansRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListBansRequest& a, const ::tokuly::spaces::v1::ListBansRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListBansRequest& a, const ::tokuly::spaces::v1::ListBansRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListBansResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListBansResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListBansResponse& a, const ::tokuly::spaces::v1::ListBansResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListBansResponse& a, const ::tokuly::spaces::v1::ListBansResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListFriendsInRoomsRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& a, const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& a, const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListFriendsInRoomsResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& a, const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& a, const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListHangoutsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListHangoutsRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListHangoutsRequest& a, const ::tokuly::spaces::v1::ListHangoutsRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListHangoutsRequest& a, const ::tokuly::spaces::v1::ListHangoutsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListHangoutsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListHangoutsResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListHangoutsResponse& a, const ::tokuly::spaces::v1::ListHangoutsResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListHangoutsResponse& a, const ::tokuly::spaces::v1::ListHangoutsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListLiveSpacesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListLiveSpacesRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListLiveSpacesRequest& a, const ::tokuly::spaces::v1::ListLiveSpacesRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListLiveSpacesRequest& a, const ::tokuly::spaces::v1::ListLiveSpacesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListLiveSpacesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListLiveSpacesResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListLiveSpacesResponse& a, const ::tokuly::spaces::v1::ListLiveSpacesResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListLiveSpacesResponse& a, const ::tokuly::spaces::v1::ListLiveSpacesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListMySpacesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListMySpacesRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListMySpacesRequest& a, const ::tokuly::spaces::v1::ListMySpacesRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListMySpacesRequest& a, const ::tokuly::spaces::v1::ListMySpacesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListMySpacesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListMySpacesResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListMySpacesResponse& a, const ::tokuly::spaces::v1::ListMySpacesResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListMySpacesResponse& a, const ::tokuly::spaces::v1::ListMySpacesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListParticipantsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListParticipantsRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListParticipantsRequest& a, const ::tokuly::spaces::v1::ListParticipantsRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListParticipantsRequest& a, const ::tokuly::spaces::v1::ListParticipantsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListParticipantsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListParticipantsResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListParticipantsResponse& a, const ::tokuly::spaces::v1::ListParticipantsResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListParticipantsResponse& a, const ::tokuly::spaces::v1::ListParticipantsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListPopularTagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListPopularTagsRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListPopularTagsRequest& a, const ::tokuly::spaces::v1::ListPopularTagsRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListPopularTagsRequest& a, const ::tokuly::spaces::v1::ListPopularTagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListPopularTagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListPopularTagsResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListPopularTagsResponse& a, const ::tokuly::spaces::v1::ListPopularTagsResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListPopularTagsResponse& a, const ::tokuly::spaces::v1::ListPopularTagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListSpaceInvitesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListSpaceInvitesRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListSpaceInvitesRequest& a, const ::tokuly::spaces::v1::ListSpaceInvitesRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListSpaceInvitesRequest& a, const ::tokuly::spaces::v1::ListSpaceInvitesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListSpaceInvitesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListSpaceInvitesResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListSpaceInvitesResponse& a, const ::tokuly::spaces::v1::ListSpaceInvitesResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListSpaceInvitesResponse& a, const ::tokuly::spaces::v1::ListSpaceInvitesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListUpcomingSpacesRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& a, const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& a, const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListUpcomingSpacesResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& a, const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& a, const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::MoveToAudienceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::MoveToAudienceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::MoveToAudienceRequest& a, const ::tokuly::spaces::v1::MoveToAudienceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::MoveToAudienceRequest& a, const ::tokuly::spaces::v1::MoveToAudienceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::MoveToAudienceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::MoveToAudienceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::MoveToAudienceResponse& a, const ::tokuly::spaces::v1::MoveToAudienceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::MoveToAudienceResponse& a, const ::tokuly::spaces::v1::MoveToAudienceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::MuteSpeakerRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::MuteSpeakerRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::MuteSpeakerRequest& a, const ::tokuly::spaces::v1::MuteSpeakerRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::MuteSpeakerRequest& a, const ::tokuly::spaces::v1::MuteSpeakerRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::MuteSpeakerResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::MuteSpeakerResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::MuteSpeakerResponse& a, const ::tokuly::spaces::v1::MuteSpeakerResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::MuteSpeakerResponse& a, const ::tokuly::spaces::v1::MuteSpeakerResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::PopularTag& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::PopularTag& out);
inline bool operator==(const ::tokuly::spaces::v1::PopularTag& a, const ::tokuly::spaces::v1::PopularTag& b);
inline bool operator!=(const ::tokuly::spaces::v1::PopularTag& a, const ::tokuly::spaces::v1::PopularTag& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::QuitHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::QuitHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::QuitHangoutRequest& a, const ::tokuly::spaces::v1::QuitHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::QuitHangoutRequest& a, const ::tokuly::spaces::v1::QuitHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::QuitHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::QuitHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::QuitHangoutResponse& a, const ::tokuly::spaces::v1::QuitHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::QuitHangoutResponse& a, const ::tokuly::spaces::v1::QuitHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RemoveHangoutMemberRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& a, const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& a, const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RemoveHangoutMemberResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& a, const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& a, const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RemoveParticipantRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RemoveParticipantRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::RemoveParticipantRequest& a, const ::tokuly::spaces::v1::RemoveParticipantRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::RemoveParticipantRequest& a, const ::tokuly::spaces::v1::RemoveParticipantRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RemoveParticipantResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RemoveParticipantResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::RemoveParticipantResponse& a, const ::tokuly::spaces::v1::RemoveParticipantResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::RemoveParticipantResponse& a, const ::tokuly::spaces::v1::RemoveParticipantResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RespondToHangoutInviteRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& a, const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& a, const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RespondToHangoutInviteResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& a, const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& a, const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RespondToStageInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RespondToStageInviteRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::RespondToStageInviteRequest& a, const ::tokuly::spaces::v1::RespondToStageInviteRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::RespondToStageInviteRequest& a, const ::tokuly::spaces::v1::RespondToStageInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RespondToStageInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RespondToStageInviteResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::RespondToStageInviteResponse& a, const ::tokuly::spaces::v1::RespondToStageInviteResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::RespondToStageInviteResponse& a, const ::tokuly::spaces::v1::RespondToStageInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RevokeSpaceInviteRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& a, const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& a, const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RevokeSpaceInviteResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& a, const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& a, const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SendReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SendReactionRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::SendReactionRequest& a, const ::tokuly::spaces::v1::SendReactionRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::SendReactionRequest& a, const ::tokuly::spaces::v1::SendReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SendReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SendReactionResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::SendReactionResponse& a, const ::tokuly::spaces::v1::SendReactionResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::SendReactionResponse& a, const ::tokuly::spaces::v1::SendReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetCohostRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetCohostRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::SetCohostRequest& a, const ::tokuly::spaces::v1::SetCohostRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetCohostRequest& a, const ::tokuly::spaces::v1::SetCohostRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetCohostResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetCohostResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::SetCohostResponse& a, const ::tokuly::spaces::v1::SetCohostResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetCohostResponse& a, const ::tokuly::spaces::v1::SetCohostResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetHandRaisedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetHandRaisedRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::SetHandRaisedRequest& a, const ::tokuly::spaces::v1::SetHandRaisedRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetHandRaisedRequest& a, const ::tokuly::spaces::v1::SetHandRaisedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetHandRaisedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetHandRaisedResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::SetHandRaisedResponse& a, const ::tokuly::spaces::v1::SetHandRaisedResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetHandRaisedResponse& a, const ::tokuly::spaces::v1::SetHandRaisedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetHangoutMutedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetHangoutMutedRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::SetHangoutMutedRequest& a, const ::tokuly::spaces::v1::SetHangoutMutedRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetHangoutMutedRequest& a, const ::tokuly::spaces::v1::SetHangoutMutedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetHangoutMutedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetHangoutMutedResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::SetHangoutMutedResponse& a, const ::tokuly::spaces::v1::SetHangoutMutedResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetHangoutMutedResponse& a, const ::tokuly::spaces::v1::SetHangoutMutedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetPinRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetPinRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::SetPinRequest& a, const ::tokuly::spaces::v1::SetPinRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetPinRequest& a, const ::tokuly::spaces::v1::SetPinRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetPinResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetPinResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::SetPinResponse& a, const ::tokuly::spaces::v1::SetPinResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetPinResponse& a, const ::tokuly::spaces::v1::SetPinResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetReminderRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetReminderRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::SetReminderRequest& a, const ::tokuly::spaces::v1::SetReminderRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetReminderRequest& a, const ::tokuly::spaces::v1::SetReminderRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetReminderResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetReminderResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::SetReminderResponse& a, const ::tokuly::spaces::v1::SetReminderResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::SetReminderResponse& a, const ::tokuly::spaces::v1::SetReminderResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::Space& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::Space& out);
inline bool operator==(const ::tokuly::spaces::v1::Space& a, const ::tokuly::spaces::v1::Space& b);
inline bool operator!=(const ::tokuly::spaces::v1::Space& a, const ::tokuly::spaces::v1::Space& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceBan& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceBan& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceBan& a, const ::tokuly::spaces::v1::SpaceBan& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceBan& a, const ::tokuly::spaces::v1::SpaceBan& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceCounts& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceCounts& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceCounts& a, const ::tokuly::spaces::v1::SpaceCounts& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceCounts& a, const ::tokuly::spaces::v1::SpaceCounts& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceInvitation& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceInvitation& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceInvitation& a, const ::tokuly::spaces::v1::SpaceInvitation& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceInvitation& a, const ::tokuly::spaces::v1::SpaceInvitation& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceInvite& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceInvite& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceInvite& a, const ::tokuly::spaces::v1::SpaceInvite& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceInvite& a, const ::tokuly::spaces::v1::SpaceInvite& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceParticipant& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceParticipant& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceParticipant& a, const ::tokuly::spaces::v1::SpaceParticipant& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceParticipant& a, const ::tokuly::spaces::v1::SpaceParticipant& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceParticipantLeft& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceParticipantLeft& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceParticipantLeft& a, const ::tokuly::spaces::v1::SpaceParticipantLeft& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceParticipantLeft& a, const ::tokuly::spaces::v1::SpaceParticipantLeft& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceParticipantUpdated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceParticipantUpdated& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceParticipantUpdated& a, const ::tokuly::spaces::v1::SpaceParticipantUpdated& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceParticipantUpdated& a, const ::tokuly::spaces::v1::SpaceParticipantUpdated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpacePin& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpacePin& out);
inline bool operator==(const ::tokuly::spaces::v1::SpacePin& a, const ::tokuly::spaces::v1::SpacePin& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpacePin& a, const ::tokuly::spaces::v1::SpacePin& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceReaction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceReaction& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceReaction& a, const ::tokuly::spaces::v1::SpaceReaction& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceReaction& a, const ::tokuly::spaces::v1::SpaceReaction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceUpdated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceUpdated& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceUpdated& a, const ::tokuly::spaces::v1::SpaceUpdated& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceUpdated& a, const ::tokuly::spaces::v1::SpaceUpdated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceViewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceViewer& out);
inline bool operator==(const ::tokuly::spaces::v1::SpaceViewer& a, const ::tokuly::spaces::v1::SpaceViewer& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpaceViewer& a, const ::tokuly::spaces::v1::SpaceViewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpacesConfig& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpacesConfig& out);
inline bool operator==(const ::tokuly::spaces::v1::SpacesConfig& a, const ::tokuly::spaces::v1::SpacesConfig& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpacesConfig& a, const ::tokuly::spaces::v1::SpacesConfig& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpacesEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpacesEvent& out);
inline bool operator==(const ::tokuly::spaces::v1::SpacesEvent& a, const ::tokuly::spaces::v1::SpacesEvent& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpacesEvent& a, const ::tokuly::spaces::v1::SpacesEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpeakerMuted& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpeakerMuted& out);
inline bool operator==(const ::tokuly::spaces::v1::SpeakerMuted& a, const ::tokuly::spaces::v1::SpeakerMuted& b);
inline bool operator!=(const ::tokuly::spaces::v1::SpeakerMuted& a, const ::tokuly::spaces::v1::SpeakerMuted& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::StageInvitation& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::StageInvitation& out);
inline bool operator==(const ::tokuly::spaces::v1::StageInvitation& a, const ::tokuly::spaces::v1::StageInvitation& b);
inline bool operator!=(const ::tokuly::spaces::v1::StageInvitation& a, const ::tokuly::spaces::v1::StageInvitation& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::StartSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::StartSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::StartSpaceRequest& a, const ::tokuly::spaces::v1::StartSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::StartSpaceRequest& a, const ::tokuly::spaces::v1::StartSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::StartSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::StartSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::StartSpaceResponse& a, const ::tokuly::spaces::v1::StartSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::StartSpaceResponse& a, const ::tokuly::spaces::v1::StartSpaceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::TransferHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::TransferHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::TransferHangoutRequest& a, const ::tokuly::spaces::v1::TransferHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::TransferHangoutRequest& a, const ::tokuly::spaces::v1::TransferHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::TransferHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::TransferHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::TransferHangoutResponse& a, const ::tokuly::spaces::v1::TransferHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::TransferHangoutResponse& a, const ::tokuly::spaces::v1::TransferHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::TransferHostRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::TransferHostRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::TransferHostRequest& a, const ::tokuly::spaces::v1::TransferHostRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::TransferHostRequest& a, const ::tokuly::spaces::v1::TransferHostRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::TransferHostResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::TransferHostResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::TransferHostResponse& a, const ::tokuly::spaces::v1::TransferHostResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::TransferHostResponse& a, const ::tokuly::spaces::v1::TransferHostResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UnbanUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UnbanUserRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::UnbanUserRequest& a, const ::tokuly::spaces::v1::UnbanUserRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::UnbanUserRequest& a, const ::tokuly::spaces::v1::UnbanUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UnbanUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UnbanUserResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::UnbanUserResponse& a, const ::tokuly::spaces::v1::UnbanUserResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::UnbanUserResponse& a, const ::tokuly::spaces::v1::UnbanUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UpdateHangoutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UpdateHangoutRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::UpdateHangoutRequest& a, const ::tokuly::spaces::v1::UpdateHangoutRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::UpdateHangoutRequest& a, const ::tokuly::spaces::v1::UpdateHangoutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UpdateHangoutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UpdateHangoutResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::UpdateHangoutResponse& a, const ::tokuly::spaces::v1::UpdateHangoutResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::UpdateHangoutResponse& a, const ::tokuly::spaces::v1::UpdateHangoutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UpdateSpaceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UpdateSpaceRequest& out);
inline bool operator==(const ::tokuly::spaces::v1::UpdateSpaceRequest& a, const ::tokuly::spaces::v1::UpdateSpaceRequest& b);
inline bool operator!=(const ::tokuly::spaces::v1::UpdateSpaceRequest& a, const ::tokuly::spaces::v1::UpdateSpaceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UpdateSpaceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UpdateSpaceResponse& out);
inline bool operator==(const ::tokuly::spaces::v1::UpdateSpaceResponse& a, const ::tokuly::spaces::v1::UpdateSpaceResponse& b);
inline bool operator!=(const ::tokuly::spaces::v1::UpdateSpaceResponse& a, const ::tokuly::spaces::v1::UpdateSpaceResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::HangoutMemberState value) {
  switch (value) {
    case ::tokuly::spaces::v1::HangoutMemberState::HANGOUT_MEMBER_STATE_UNSPECIFIED: return ::tokuly::Json("HANGOUT_MEMBER_STATE_UNSPECIFIED");
    case ::tokuly::spaces::v1::HangoutMemberState::HANGOUT_MEMBER_STATE_INVITED: return ::tokuly::Json("HANGOUT_MEMBER_STATE_INVITED");
    case ::tokuly::spaces::v1::HangoutMemberState::HANGOUT_MEMBER_STATE_MEMBER: return ::tokuly::Json("HANGOUT_MEMBER_STATE_MEMBER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutMemberState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "HANGOUT_MEMBER_STATE_UNSPECIFIED") { out = ::tokuly::spaces::v1::HangoutMemberState::HANGOUT_MEMBER_STATE_UNSPECIFIED; return; }
    if (name == "HANGOUT_MEMBER_STATE_INVITED") { out = ::tokuly::spaces::v1::HangoutMemberState::HANGOUT_MEMBER_STATE_INVITED; return; }
    if (name == "HANGOUT_MEMBER_STATE_MEMBER") { out = ::tokuly::spaces::v1::HangoutMemberState::HANGOUT_MEMBER_STATE_MEMBER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::spaces::v1::HangoutMemberState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::LiveScope value) {
  switch (value) {
    case ::tokuly::spaces::v1::LiveScope::LIVE_SCOPE_UNSPECIFIED: return ::tokuly::Json("LIVE_SCOPE_UNSPECIFIED");
    case ::tokuly::spaces::v1::LiveScope::LIVE_SCOPE_FRIENDS: return ::tokuly::Json("LIVE_SCOPE_FRIENDS");
    case ::tokuly::spaces::v1::LiveScope::LIVE_SCOPE_PUBLIC: return ::tokuly::Json("LIVE_SCOPE_PUBLIC");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LiveScope& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "LIVE_SCOPE_UNSPECIFIED") { out = ::tokuly::spaces::v1::LiveScope::LIVE_SCOPE_UNSPECIFIED; return; }
    if (name == "LIVE_SCOPE_FRIENDS") { out = ::tokuly::spaces::v1::LiveScope::LIVE_SCOPE_FRIENDS; return; }
    if (name == "LIVE_SCOPE_PUBLIC") { out = ::tokuly::spaces::v1::LiveScope::LIVE_SCOPE_PUBLIC; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::spaces::v1::LiveScope>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::ParticipantFilter value) {
  switch (value) {
    case ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_UNSPECIFIED: return ::tokuly::Json("PARTICIPANT_FILTER_UNSPECIFIED");
    case ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_STAGE: return ::tokuly::Json("PARTICIPANT_FILTER_STAGE");
    case ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_HANDS: return ::tokuly::Json("PARTICIPANT_FILTER_HANDS");
    case ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_AUDIENCE: return ::tokuly::Json("PARTICIPANT_FILTER_AUDIENCE");
    case ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_PAST: return ::tokuly::Json("PARTICIPANT_FILTER_PAST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ParticipantFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PARTICIPANT_FILTER_UNSPECIFIED") { out = ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_UNSPECIFIED; return; }
    if (name == "PARTICIPANT_FILTER_STAGE") { out = ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_STAGE; return; }
    if (name == "PARTICIPANT_FILTER_HANDS") { out = ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_HANDS; return; }
    if (name == "PARTICIPANT_FILTER_AUDIENCE") { out = ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_AUDIENCE; return; }
    if (name == "PARTICIPANT_FILTER_PAST") { out = ::tokuly::spaces::v1::ParticipantFilter::PARTICIPANT_FILTER_PAST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::spaces::v1::ParticipantFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceAudience value) {
  switch (value) {
    case ::tokuly::spaces::v1::SpaceAudience::SPACE_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("SPACE_AUDIENCE_UNSPECIFIED");
    case ::tokuly::spaces::v1::SpaceAudience::SPACE_AUDIENCE_PUBLIC: return ::tokuly::Json("SPACE_AUDIENCE_PUBLIC");
    case ::tokuly::spaces::v1::SpaceAudience::SPACE_AUDIENCE_FRIENDS: return ::tokuly::Json("SPACE_AUDIENCE_FRIENDS");
    case ::tokuly::spaces::v1::SpaceAudience::SPACE_AUDIENCE_INVITED: return ::tokuly::Json("SPACE_AUDIENCE_INVITED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SPACE_AUDIENCE_UNSPECIFIED") { out = ::tokuly::spaces::v1::SpaceAudience::SPACE_AUDIENCE_UNSPECIFIED; return; }
    if (name == "SPACE_AUDIENCE_PUBLIC") { out = ::tokuly::spaces::v1::SpaceAudience::SPACE_AUDIENCE_PUBLIC; return; }
    if (name == "SPACE_AUDIENCE_FRIENDS") { out = ::tokuly::spaces::v1::SpaceAudience::SPACE_AUDIENCE_FRIENDS; return; }
    if (name == "SPACE_AUDIENCE_INVITED") { out = ::tokuly::spaces::v1::SpaceAudience::SPACE_AUDIENCE_INVITED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::spaces::v1::SpaceAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceEndReason value) {
  switch (value) {
    case ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_UNSPECIFIED: return ::tokuly::Json("SPACE_END_REASON_UNSPECIFIED");
    case ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_HOST_ENDED: return ::tokuly::Json("SPACE_END_REASON_HOST_ENDED");
    case ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_HOST_LEFT: return ::tokuly::Json("SPACE_END_REASON_HOST_LEFT");
    case ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_EMPTY: return ::tokuly::Json("SPACE_END_REASON_EMPTY");
    case ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_MODERATION: return ::tokuly::Json("SPACE_END_REASON_MODERATION");
    case ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_ACCOUNT_CLOSED: return ::tokuly::Json("SPACE_END_REASON_ACCOUNT_CLOSED");
    case ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_NEVER_STARTED: return ::tokuly::Json("SPACE_END_REASON_NEVER_STARTED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceEndReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SPACE_END_REASON_UNSPECIFIED") { out = ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_UNSPECIFIED; return; }
    if (name == "SPACE_END_REASON_HOST_ENDED") { out = ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_HOST_ENDED; return; }
    if (name == "SPACE_END_REASON_HOST_LEFT") { out = ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_HOST_LEFT; return; }
    if (name == "SPACE_END_REASON_EMPTY") { out = ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_EMPTY; return; }
    if (name == "SPACE_END_REASON_MODERATION") { out = ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_MODERATION; return; }
    if (name == "SPACE_END_REASON_ACCOUNT_CLOSED") { out = ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_ACCOUNT_CLOSED; return; }
    if (name == "SPACE_END_REASON_NEVER_STARTED") { out = ::tokuly::spaces::v1::SpaceEndReason::SPACE_END_REASON_NEVER_STARTED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::spaces::v1::SpaceEndReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceLeaveReason value) {
  switch (value) {
    case ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_UNSPECIFIED: return ::tokuly::Json("SPACE_LEAVE_REASON_UNSPECIFIED");
    case ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_LEFT: return ::tokuly::Json("SPACE_LEAVE_REASON_LEFT");
    case ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_REMOVED: return ::tokuly::Json("SPACE_LEAVE_REASON_REMOVED");
    case ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_BANNED: return ::tokuly::Json("SPACE_LEAVE_REASON_BANNED");
    case ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_DISCONNECTED: return ::tokuly::Json("SPACE_LEAVE_REASON_DISCONNECTED");
    case ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_ENDED: return ::tokuly::Json("SPACE_LEAVE_REASON_ENDED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceLeaveReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SPACE_LEAVE_REASON_UNSPECIFIED") { out = ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_UNSPECIFIED; return; }
    if (name == "SPACE_LEAVE_REASON_LEFT") { out = ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_LEFT; return; }
    if (name == "SPACE_LEAVE_REASON_REMOVED") { out = ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_REMOVED; return; }
    if (name == "SPACE_LEAVE_REASON_BANNED") { out = ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_BANNED; return; }
    if (name == "SPACE_LEAVE_REASON_DISCONNECTED") { out = ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_DISCONNECTED; return; }
    if (name == "SPACE_LEAVE_REASON_ENDED") { out = ::tokuly::spaces::v1::SpaceLeaveReason::SPACE_LEAVE_REASON_ENDED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::spaces::v1::SpaceLeaveReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceRole value) {
  switch (value) {
    case ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_UNSPECIFIED: return ::tokuly::Json("SPACE_ROLE_UNSPECIFIED");
    case ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_LISTENER: return ::tokuly::Json("SPACE_ROLE_LISTENER");
    case ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_SPEAKER: return ::tokuly::Json("SPACE_ROLE_SPEAKER");
    case ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_COHOST: return ::tokuly::Json("SPACE_ROLE_COHOST");
    case ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_HOST: return ::tokuly::Json("SPACE_ROLE_HOST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceRole& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SPACE_ROLE_UNSPECIFIED") { out = ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_UNSPECIFIED; return; }
    if (name == "SPACE_ROLE_LISTENER") { out = ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_LISTENER; return; }
    if (name == "SPACE_ROLE_SPEAKER") { out = ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_SPEAKER; return; }
    if (name == "SPACE_ROLE_COHOST") { out = ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_COHOST; return; }
    if (name == "SPACE_ROLE_HOST") { out = ::tokuly::spaces::v1::SpaceRole::SPACE_ROLE_HOST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::spaces::v1::SpaceRole>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::spaces::v1::SpaceState value) {
  switch (value) {
    case ::tokuly::spaces::v1::SpaceState::SPACE_STATE_UNSPECIFIED: return ::tokuly::Json("SPACE_STATE_UNSPECIFIED");
    case ::tokuly::spaces::v1::SpaceState::SPACE_STATE_SCHEDULED: return ::tokuly::Json("SPACE_STATE_SCHEDULED");
    case ::tokuly::spaces::v1::SpaceState::SPACE_STATE_LIVE: return ::tokuly::Json("SPACE_STATE_LIVE");
    case ::tokuly::spaces::v1::SpaceState::SPACE_STATE_ENDED: return ::tokuly::Json("SPACE_STATE_ENDED");
    case ::tokuly::spaces::v1::SpaceState::SPACE_STATE_CANCELLED: return ::tokuly::Json("SPACE_STATE_CANCELLED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SPACE_STATE_UNSPECIFIED") { out = ::tokuly::spaces::v1::SpaceState::SPACE_STATE_UNSPECIFIED; return; }
    if (name == "SPACE_STATE_SCHEDULED") { out = ::tokuly::spaces::v1::SpaceState::SPACE_STATE_SCHEDULED; return; }
    if (name == "SPACE_STATE_LIVE") { out = ::tokuly::spaces::v1::SpaceState::SPACE_STATE_LIVE; return; }
    if (name == "SPACE_STATE_ENDED") { out = ::tokuly::spaces::v1::SpaceState::SPACE_STATE_ENDED; return; }
    if (name == "SPACE_STATE_CANCELLED") { out = ::tokuly::spaces::v1::SpaceState::SPACE_STATE_CANCELLED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::spaces::v1::SpaceState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::AudioCredentials& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.can_publish != 0) obj["canPublish"] = toJsonValue(value.can_publish);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::AudioCredentials& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("canPublish")) fromJsonValue(json["canPublish"], out.can_publish);
}
inline bool operator==(const ::tokuly::spaces::v1::AudioCredentials& a, const ::tokuly::spaces::v1::AudioCredentials& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::AudioCredentials& a, const ::tokuly::spaces::v1::AudioCredentials& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CancelSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CancelSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
}
inline bool operator==(const ::tokuly::spaces::v1::CancelSpaceRequest& a, const ::tokuly::spaces::v1::CancelSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::CancelSpaceRequest& a, const ::tokuly::spaces::v1::CancelSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CancelSpaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CancelSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
}
inline bool operator==(const ::tokuly::spaces::v1::CancelSpaceResponse& a, const ::tokuly::spaces::v1::CancelSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::CancelSpaceResponse& a, const ::tokuly::spaces::v1::CancelSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CreateHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.members_can_invite != 0) obj["membersCanInvite"] = toJsonValue(value.members_can_invite);
  if (!value.invitee_ids.empty()) obj["inviteeIds"] = toJsonValue(value.invitee_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CreateHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("membersCanInvite")) fromJsonValue(json["membersCanInvite"], out.members_can_invite);
  if (json.contains("inviteeIds")) fromJsonValue(json["inviteeIds"], out.invitee_ids);
}
inline bool operator==(const ::tokuly::spaces::v1::CreateHangoutRequest& a, const ::tokuly::spaces::v1::CreateHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::CreateHangoutRequest& a, const ::tokuly::spaces::v1::CreateHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CreateHangoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CreateHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
}
inline bool operator==(const ::tokuly::spaces::v1::CreateHangoutResponse& a, const ::tokuly::spaces::v1::CreateHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::CreateHangoutResponse& a, const ::tokuly::spaces::v1::CreateHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CreateSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  if (!value.invitee_ids.empty()) obj["inviteeIds"] = toJsonValue(value.invitee_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CreateSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
  if (json.contains("inviteeIds")) fromJsonValue(json["inviteeIds"], out.invitee_ids);
}
inline bool operator==(const ::tokuly::spaces::v1::CreateSpaceRequest& a, const ::tokuly::spaces::v1::CreateSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::CreateSpaceRequest& a, const ::tokuly::spaces::v1::CreateSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::CreateSpaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  if (value.credentials) obj["credentials"] = toJsonValue(*value.credentials);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::CreateSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
  if (json.contains("credentials")) fromJsonValue(json["credentials"], out.credentials);
}
inline bool operator==(const ::tokuly::spaces::v1::CreateSpaceResponse& a, const ::tokuly::spaces::v1::CreateSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::CreateSpaceResponse& a, const ::tokuly::spaces::v1::CreateSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::DeleteHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::DeleteHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
}
inline bool operator==(const ::tokuly::spaces::v1::DeleteHangoutRequest& a, const ::tokuly::spaces::v1::DeleteHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::DeleteHangoutRequest& a, const ::tokuly::spaces::v1::DeleteHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::DeleteHangoutResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::DeleteHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::DeleteHangoutResponse& a, const ::tokuly::spaces::v1::DeleteHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::DeleteHangoutResponse& a, const ::tokuly::spaces::v1::DeleteHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::DeleteSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::DeleteSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
}
inline bool operator==(const ::tokuly::spaces::v1::DeleteSpaceRequest& a, const ::tokuly::spaces::v1::DeleteSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::DeleteSpaceRequest& a, const ::tokuly::spaces::v1::DeleteSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::DeleteSpaceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::DeleteSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::DeleteSpaceResponse& a, const ::tokuly::spaces::v1::DeleteSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::DeleteSpaceResponse& a, const ::tokuly::spaces::v1::DeleteSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::EndSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::EndSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
}
inline bool operator==(const ::tokuly::spaces::v1::EndSpaceRequest& a, const ::tokuly::spaces::v1::EndSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::EndSpaceRequest& a, const ::tokuly::spaces::v1::EndSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::EndSpaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::EndSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
}
inline bool operator==(const ::tokuly::spaces::v1::EndSpaceResponse& a, const ::tokuly::spaces::v1::EndSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::EndSpaceResponse& a, const ::tokuly::spaces::v1::EndSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::FriendInRoom& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.since.seconds != 0 || value.since.nanos != 0) obj["since"] = toJsonValue(value.since);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::FriendInRoom& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("since")) fromJsonValue(json["since"], out.since);
}
inline bool operator==(const ::tokuly::spaces::v1::FriendInRoom& a, const ::tokuly::spaces::v1::FriendInRoom& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::FriendInRoom& a, const ::tokuly::spaces::v1::FriendInRoom& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
}
inline bool operator==(const ::tokuly::spaces::v1::GetHangoutRequest& a, const ::tokuly::spaces::v1::GetHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::GetHangoutRequest& a, const ::tokuly::spaces::v1::GetHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetHangoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
}
inline bool operator==(const ::tokuly::spaces::v1::GetHangoutResponse& a, const ::tokuly::spaces::v1::GetHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::GetHangoutResponse& a, const ::tokuly::spaces::v1::GetHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
}
inline bool operator==(const ::tokuly::spaces::v1::GetSpaceRequest& a, const ::tokuly::spaces::v1::GetSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::GetSpaceRequest& a, const ::tokuly::spaces::v1::GetSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetSpaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
}
inline bool operator==(const ::tokuly::spaces::v1::GetSpaceResponse& a, const ::tokuly::spaces::v1::GetSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::GetSpaceResponse& a, const ::tokuly::spaces::v1::GetSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetSpacesConfigRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetSpacesConfigRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::GetSpacesConfigRequest& a, const ::tokuly::spaces::v1::GetSpacesConfigRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::GetSpacesConfigRequest& a, const ::tokuly::spaces::v1::GetSpacesConfigRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::GetSpacesConfigResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.config) obj["config"] = toJsonValue(*value.config);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::GetSpacesConfigResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("config")) fromJsonValue(json["config"], out.config);
}
inline bool operator==(const ::tokuly::spaces::v1::GetSpacesConfigResponse& a, const ::tokuly::spaces::v1::GetSpacesConfigResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::GetSpacesConfigResponse& a, const ::tokuly::spaces::v1::GetSpacesConfigResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::Hangout& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (value.members_can_invite != 0) obj["membersCanInvite"] = toJsonValue(value.members_can_invite);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  if (value.inside_count != 0) obj["insideCount"] = toJsonValue(value.inside_count);
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (value.last_active_at.seconds != 0 || value.last_active_at.nanos != 0) obj["lastActiveAt"] = toJsonValue(value.last_active_at);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::Hangout& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("membersCanInvite")) fromJsonValue(json["membersCanInvite"], out.members_can_invite);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
  if (json.contains("insideCount")) fromJsonValue(json["insideCount"], out.inside_count);
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("lastActiveAt")) fromJsonValue(json["lastActiveAt"], out.last_active_at);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
}
inline bool operator==(const ::tokuly::spaces::v1::Hangout& a, const ::tokuly::spaces::v1::Hangout& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::Hangout& a, const ::tokuly::spaces::v1::Hangout& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutInvitation& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  if (value.invited_by) obj["invitedBy"] = toJsonValue(*value.invited_by);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutInvitation& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
  if (json.contains("invitedBy")) fromJsonValue(json["invitedBy"], out.invited_by);
}
inline bool operator==(const ::tokuly::spaces::v1::HangoutInvitation& a, const ::tokuly::spaces::v1::HangoutInvitation& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::HangoutInvitation& a, const ::tokuly::spaces::v1::HangoutInvitation& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutMember& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.owner != 0) obj["owner"] = toJsonValue(value.owner);
  if (value.inside != 0) obj["inside"] = toJsonValue(value.inside);
  if (value.inside_since.seconds != 0 || value.inside_since.nanos != 0) obj["insideSince"] = toJsonValue(value.inside_since);
  if (!value.invited_by_id.empty()) obj["invitedById"] = toJsonValue(value.invited_by_id);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutMember& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("inside")) fromJsonValue(json["inside"], out.inside);
  if (json.contains("insideSince")) fromJsonValue(json["insideSince"], out.inside_since);
  if (json.contains("invitedById")) fromJsonValue(json["invitedById"], out.invited_by_id);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
}
inline bool operator==(const ::tokuly::spaces::v1::HangoutMember& a, const ::tokuly::spaces::v1::HangoutMember& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::HangoutMember& a, const ::tokuly::spaces::v1::HangoutMember& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutPresence& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.inside != 0) obj["inside"] = toJsonValue(value.inside);
  if (value.inside_count != 0) obj["insideCount"] = toJsonValue(value.inside_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutPresence& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("inside")) fromJsonValue(json["inside"], out.inside);
  if (json.contains("insideCount")) fromJsonValue(json["insideCount"], out.inside_count);
}
inline bool operator==(const ::tokuly::spaces::v1::HangoutPresence& a, const ::tokuly::spaces::v1::HangoutPresence& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::HangoutPresence& a, const ::tokuly::spaces::v1::HangoutPresence& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutRemoved& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutRemoved& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
}
inline bool operator==(const ::tokuly::spaces::v1::HangoutRemoved& a, const ::tokuly::spaces::v1::HangoutRemoved& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::HangoutRemoved& a, const ::tokuly::spaces::v1::HangoutRemoved& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutUpdated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutUpdated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
}
inline bool operator==(const ::tokuly::spaces::v1::HangoutUpdated& a, const ::tokuly::spaces::v1::HangoutUpdated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::HangoutUpdated& a, const ::tokuly::spaces::v1::HangoutUpdated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::HangoutViewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.owner != 0) obj["owner"] = toJsonValue(value.owner);
  if (value.inside != 0) obj["inside"] = toJsonValue(value.inside);
  if (value.muted != 0) obj["muted"] = toJsonValue(value.muted);
  if (value.can_invite != 0) obj["canInvite"] = toJsonValue(value.can_invite);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::HangoutViewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("inside")) fromJsonValue(json["inside"], out.inside);
  if (json.contains("muted")) fromJsonValue(json["muted"], out.muted);
  if (json.contains("canInvite")) fromJsonValue(json["canInvite"], out.can_invite);
}
inline bool operator==(const ::tokuly::spaces::v1::HangoutViewer& a, const ::tokuly::spaces::v1::HangoutViewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::HangoutViewer& a, const ::tokuly::spaces::v1::HangoutViewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::spaces::v1::InviteToHangoutRequest& a, const ::tokuly::spaces::v1::InviteToHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::InviteToHangoutRequest& a, const ::tokuly::spaces::v1::InviteToHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToHangoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  if (value.invited_count != 0) obj["invitedCount"] = toJsonValue(value.invited_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
  if (json.contains("invitedCount")) fromJsonValue(json["invitedCount"], out.invited_count);
}
inline bool operator==(const ::tokuly::spaces::v1::InviteToHangoutResponse& a, const ::tokuly::spaces::v1::InviteToHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::InviteToHangoutResponse& a, const ::tokuly::spaces::v1::InviteToHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::spaces::v1::InviteToSpaceRequest& a, const ::tokuly::spaces::v1::InviteToSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::InviteToSpaceRequest& a, const ::tokuly::spaces::v1::InviteToSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToSpaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.invited_count != 0) obj["invitedCount"] = toJsonValue(value.invited_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("invitedCount")) fromJsonValue(json["invitedCount"], out.invited_count);
}
inline bool operator==(const ::tokuly::spaces::v1::InviteToSpaceResponse& a, const ::tokuly::spaces::v1::InviteToSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::InviteToSpaceResponse& a, const ::tokuly::spaces::v1::InviteToSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToStageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToStageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::spaces::v1::InviteToStageRequest& a, const ::tokuly::spaces::v1::InviteToStageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::InviteToStageRequest& a, const ::tokuly::spaces::v1::InviteToStageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::InviteToStageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.participant) obj["participant"] = toJsonValue(*value.participant);
  if (value.on_stage != 0) obj["onStage"] = toJsonValue(value.on_stage);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::InviteToStageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("participant")) fromJsonValue(json["participant"], out.participant);
  if (json.contains("onStage")) fromJsonValue(json["onStage"], out.on_stage);
}
inline bool operator==(const ::tokuly::spaces::v1::InviteToStageResponse& a, const ::tokuly::spaces::v1::InviteToStageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::InviteToStageResponse& a, const ::tokuly::spaces::v1::InviteToStageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::JoinHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::JoinHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
}
inline bool operator==(const ::tokuly::spaces::v1::JoinHangoutRequest& a, const ::tokuly::spaces::v1::JoinHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::JoinHangoutRequest& a, const ::tokuly::spaces::v1::JoinHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::JoinHangoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  if (value.credentials) obj["credentials"] = toJsonValue(*value.credentials);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::JoinHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
  if (json.contains("credentials")) fromJsonValue(json["credentials"], out.credentials);
}
inline bool operator==(const ::tokuly::spaces::v1::JoinHangoutResponse& a, const ::tokuly::spaces::v1::JoinHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::JoinHangoutResponse& a, const ::tokuly::spaces::v1::JoinHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::JoinSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::JoinSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
}
inline bool operator==(const ::tokuly::spaces::v1::JoinSpaceRequest& a, const ::tokuly::spaces::v1::JoinSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::JoinSpaceRequest& a, const ::tokuly::spaces::v1::JoinSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::JoinSpaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  if (value.credentials) obj["credentials"] = toJsonValue(*value.credentials);
  if (value.me) obj["me"] = toJsonValue(*value.me);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::JoinSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
  if (json.contains("credentials")) fromJsonValue(json["credentials"], out.credentials);
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
}
inline bool operator==(const ::tokuly::spaces::v1::JoinSpaceResponse& a, const ::tokuly::spaces::v1::JoinSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::JoinSpaceResponse& a, const ::tokuly::spaces::v1::JoinSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::LeaveHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LeaveHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
}
inline bool operator==(const ::tokuly::spaces::v1::LeaveHangoutRequest& a, const ::tokuly::spaces::v1::LeaveHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::LeaveHangoutRequest& a, const ::tokuly::spaces::v1::LeaveHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::LeaveHangoutResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LeaveHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::LeaveHangoutResponse& a, const ::tokuly::spaces::v1::LeaveHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::LeaveHangoutResponse& a, const ::tokuly::spaces::v1::LeaveHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::LeaveSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LeaveSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
}
inline bool operator==(const ::tokuly::spaces::v1::LeaveSpaceRequest& a, const ::tokuly::spaces::v1::LeaveSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::LeaveSpaceRequest& a, const ::tokuly::spaces::v1::LeaveSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::LeaveSpaceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::LeaveSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::LeaveSpaceResponse& a, const ::tokuly::spaces::v1::LeaveSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::LeaveSpaceResponse& a, const ::tokuly::spaces::v1::LeaveSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListBansRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListBansRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListBansRequest& a, const ::tokuly::spaces::v1::ListBansRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListBansRequest& a, const ::tokuly::spaces::v1::ListBansRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListBansResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bans.empty()) obj["bans"] = toJsonValue(value.bans);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListBansResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bans")) fromJsonValue(json["bans"], out.bans);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListBansResponse& a, const ::tokuly::spaces::v1::ListBansResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListBansResponse& a, const ::tokuly::spaces::v1::ListBansResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListFriendsInRoomsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& a, const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& a, const ::tokuly::spaces::v1::ListFriendsInRoomsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.friends.empty()) obj["friends"] = toJsonValue(value.friends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListFriendsInRoomsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friends")) fromJsonValue(json["friends"], out.friends);
}
inline bool operator==(const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& a, const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& a, const ::tokuly::spaces::v1::ListFriendsInRoomsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListHangoutsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListHangoutsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::ListHangoutsRequest& a, const ::tokuly::spaces::v1::ListHangoutsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListHangoutsRequest& a, const ::tokuly::spaces::v1::ListHangoutsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListHangoutsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangouts.empty()) obj["hangouts"] = toJsonValue(value.hangouts);
  if (!value.invitations.empty()) obj["invitations"] = toJsonValue(value.invitations);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListHangoutsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangouts")) fromJsonValue(json["hangouts"], out.hangouts);
  if (json.contains("invitations")) fromJsonValue(json["invitations"], out.invitations);
}
inline bool operator==(const ::tokuly::spaces::v1::ListHangoutsResponse& a, const ::tokuly::spaces::v1::ListHangoutsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListHangoutsResponse& a, const ::tokuly::spaces::v1::ListHangoutsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListLiveSpacesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.scope) != 0) obj["scope"] = toJsonValue(value.scope);
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListLiveSpacesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListLiveSpacesRequest& a, const ::tokuly::spaces::v1::ListLiveSpacesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListLiveSpacesRequest& a, const ::tokuly::spaces::v1::ListLiveSpacesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListLiveSpacesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.spaces.empty()) obj["spaces"] = toJsonValue(value.spaces);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListLiveSpacesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaces")) fromJsonValue(json["spaces"], out.spaces);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListLiveSpacesResponse& a, const ::tokuly::spaces::v1::ListLiveSpacesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListLiveSpacesResponse& a, const ::tokuly::spaces::v1::ListLiveSpacesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListMySpacesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListMySpacesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListMySpacesRequest& a, const ::tokuly::spaces::v1::ListMySpacesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListMySpacesRequest& a, const ::tokuly::spaces::v1::ListMySpacesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListMySpacesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.spaces.empty()) obj["spaces"] = toJsonValue(value.spaces);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListMySpacesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaces")) fromJsonValue(json["spaces"], out.spaces);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListMySpacesResponse& a, const ::tokuly::spaces::v1::ListMySpacesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListMySpacesResponse& a, const ::tokuly::spaces::v1::ListMySpacesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListParticipantsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (static_cast<int32_t>(value.filter) != 0) obj["filter"] = toJsonValue(value.filter);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListParticipantsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("filter")) fromJsonValue(json["filter"], out.filter);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListParticipantsRequest& a, const ::tokuly::spaces::v1::ListParticipantsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListParticipantsRequest& a, const ::tokuly::spaces::v1::ListParticipantsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListParticipantsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.participants.empty()) obj["participants"] = toJsonValue(value.participants);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.hidden_count != 0) obj["hiddenCount"] = toJsonValue(value.hidden_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListParticipantsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("participants")) fromJsonValue(json["participants"], out.participants);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("hiddenCount")) fromJsonValue(json["hiddenCount"], out.hidden_count);
}
inline bool operator==(const ::tokuly::spaces::v1::ListParticipantsResponse& a, const ::tokuly::spaces::v1::ListParticipantsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListParticipantsResponse& a, const ::tokuly::spaces::v1::ListParticipantsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListPopularTagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListPopularTagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::spaces::v1::ListPopularTagsRequest& a, const ::tokuly::spaces::v1::ListPopularTagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListPopularTagsRequest& a, const ::tokuly::spaces::v1::ListPopularTagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListPopularTagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListPopularTagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
}
inline bool operator==(const ::tokuly::spaces::v1::ListPopularTagsResponse& a, const ::tokuly::spaces::v1::ListPopularTagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListPopularTagsResponse& a, const ::tokuly::spaces::v1::ListPopularTagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListSpaceInvitesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListSpaceInvitesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListSpaceInvitesRequest& a, const ::tokuly::spaces::v1::ListSpaceInvitesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListSpaceInvitesRequest& a, const ::tokuly::spaces::v1::ListSpaceInvitesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListSpaceInvitesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.invites.empty()) obj["invites"] = toJsonValue(value.invites);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListSpaceInvitesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("invites")) fromJsonValue(json["invites"], out.invites);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListSpaceInvitesResponse& a, const ::tokuly::spaces::v1::ListSpaceInvitesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListSpaceInvitesResponse& a, const ::tokuly::spaces::v1::ListSpaceInvitesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (value.reminders_only != 0) obj["remindersOnly"] = toJsonValue(value.reminders_only);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListUpcomingSpacesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("remindersOnly")) fromJsonValue(json["remindersOnly"], out.reminders_only);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& a, const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& a, const ::tokuly::spaces::v1::ListUpcomingSpacesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.spaces.empty()) obj["spaces"] = toJsonValue(value.spaces);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::ListUpcomingSpacesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaces")) fromJsonValue(json["spaces"], out.spaces);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& a, const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& a, const ::tokuly::spaces::v1::ListUpcomingSpacesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::MoveToAudienceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::MoveToAudienceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::spaces::v1::MoveToAudienceRequest& a, const ::tokuly::spaces::v1::MoveToAudienceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::MoveToAudienceRequest& a, const ::tokuly::spaces::v1::MoveToAudienceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::MoveToAudienceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.participant) obj["participant"] = toJsonValue(*value.participant);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::MoveToAudienceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("participant")) fromJsonValue(json["participant"], out.participant);
}
inline bool operator==(const ::tokuly::spaces::v1::MoveToAudienceResponse& a, const ::tokuly::spaces::v1::MoveToAudienceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::MoveToAudienceResponse& a, const ::tokuly::spaces::v1::MoveToAudienceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::MuteSpeakerRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::MuteSpeakerRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::spaces::v1::MuteSpeakerRequest& a, const ::tokuly::spaces::v1::MuteSpeakerRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::MuteSpeakerRequest& a, const ::tokuly::spaces::v1::MuteSpeakerRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::MuteSpeakerResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.muted_tracks != 0) obj["mutedTracks"] = toJsonValue(value.muted_tracks);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::MuteSpeakerResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mutedTracks")) fromJsonValue(json["mutedTracks"], out.muted_tracks);
}
inline bool operator==(const ::tokuly::spaces::v1::MuteSpeakerResponse& a, const ::tokuly::spaces::v1::MuteSpeakerResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::MuteSpeakerResponse& a, const ::tokuly::spaces::v1::MuteSpeakerResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::PopularTag& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.space_count != 0) obj["spaceCount"] = toJsonValue(value.space_count);
  if (value.listener_count != 0) obj["listenerCount"] = toJsonValue(value.listener_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::PopularTag& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("spaceCount")) fromJsonValue(json["spaceCount"], out.space_count);
  if (json.contains("listenerCount")) fromJsonValue(json["listenerCount"], out.listener_count);
}
inline bool operator==(const ::tokuly::spaces::v1::PopularTag& a, const ::tokuly::spaces::v1::PopularTag& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::PopularTag& a, const ::tokuly::spaces::v1::PopularTag& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::QuitHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::QuitHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
}
inline bool operator==(const ::tokuly::spaces::v1::QuitHangoutRequest& a, const ::tokuly::spaces::v1::QuitHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::QuitHangoutRequest& a, const ::tokuly::spaces::v1::QuitHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::QuitHangoutResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::QuitHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::QuitHangoutResponse& a, const ::tokuly::spaces::v1::QuitHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::QuitHangoutResponse& a, const ::tokuly::spaces::v1::QuitHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RemoveHangoutMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& a, const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& a, const ::tokuly::spaces::v1::RemoveHangoutMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RemoveHangoutMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
}
inline bool operator==(const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& a, const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& a, const ::tokuly::spaces::v1::RemoveHangoutMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RemoveParticipantRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.ban != 0) obj["ban"] = toJsonValue(value.ban);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RemoveParticipantRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("ban")) fromJsonValue(json["ban"], out.ban);
}
inline bool operator==(const ::tokuly::spaces::v1::RemoveParticipantRequest& a, const ::tokuly::spaces::v1::RemoveParticipantRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RemoveParticipantRequest& a, const ::tokuly::spaces::v1::RemoveParticipantRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RemoveParticipantResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RemoveParticipantResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::RemoveParticipantResponse& a, const ::tokuly::spaces::v1::RemoveParticipantResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RemoveParticipantResponse& a, const ::tokuly::spaces::v1::RemoveParticipantResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  if (value.accept != 0) obj["accept"] = toJsonValue(value.accept);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RespondToHangoutInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
  if (json.contains("accept")) fromJsonValue(json["accept"], out.accept);
}
inline bool operator==(const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& a, const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& a, const ::tokuly::spaces::v1::RespondToHangoutInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RespondToHangoutInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
}
inline bool operator==(const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& a, const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& a, const ::tokuly::spaces::v1::RespondToHangoutInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RespondToStageInviteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.accept != 0) obj["accept"] = toJsonValue(value.accept);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RespondToStageInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("accept")) fromJsonValue(json["accept"], out.accept);
}
inline bool operator==(const ::tokuly::spaces::v1::RespondToStageInviteRequest& a, const ::tokuly::spaces::v1::RespondToStageInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RespondToStageInviteRequest& a, const ::tokuly::spaces::v1::RespondToStageInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RespondToStageInviteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.me) obj["me"] = toJsonValue(*value.me);
  if (value.credentials) obj["credentials"] = toJsonValue(*value.credentials);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RespondToStageInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
  if (json.contains("credentials")) fromJsonValue(json["credentials"], out.credentials);
}
inline bool operator==(const ::tokuly::spaces::v1::RespondToStageInviteResponse& a, const ::tokuly::spaces::v1::RespondToStageInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RespondToStageInviteResponse& a, const ::tokuly::spaces::v1::RespondToStageInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RevokeSpaceInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& a, const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& a, const ::tokuly::spaces::v1::RevokeSpaceInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::RevokeSpaceInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& a, const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& a, const ::tokuly::spaces::v1::RevokeSpaceInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SendReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.nonce.empty()) obj["nonce"] = toJsonValue(value.nonce);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SendReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("nonce")) fromJsonValue(json["nonce"], out.nonce);
}
inline bool operator==(const ::tokuly::spaces::v1::SendReactionRequest& a, const ::tokuly::spaces::v1::SendReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SendReactionRequest& a, const ::tokuly::spaces::v1::SendReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SendReactionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SendReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::SendReactionResponse& a, const ::tokuly::spaces::v1::SendReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SendReactionResponse& a, const ::tokuly::spaces::v1::SendReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetCohostRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.cohost != 0) obj["cohost"] = toJsonValue(value.cohost);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetCohostRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("cohost")) fromJsonValue(json["cohost"], out.cohost);
}
inline bool operator==(const ::tokuly::spaces::v1::SetCohostRequest& a, const ::tokuly::spaces::v1::SetCohostRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetCohostRequest& a, const ::tokuly::spaces::v1::SetCohostRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetCohostResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.participant) obj["participant"] = toJsonValue(*value.participant);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetCohostResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("participant")) fromJsonValue(json["participant"], out.participant);
}
inline bool operator==(const ::tokuly::spaces::v1::SetCohostResponse& a, const ::tokuly::spaces::v1::SetCohostResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetCohostResponse& a, const ::tokuly::spaces::v1::SetCohostResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetHandRaisedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.raised != 0) obj["raised"] = toJsonValue(value.raised);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetHandRaisedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("raised")) fromJsonValue(json["raised"], out.raised);
}
inline bool operator==(const ::tokuly::spaces::v1::SetHandRaisedRequest& a, const ::tokuly::spaces::v1::SetHandRaisedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetHandRaisedRequest& a, const ::tokuly::spaces::v1::SetHandRaisedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetHandRaisedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.me) obj["me"] = toJsonValue(*value.me);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetHandRaisedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
}
inline bool operator==(const ::tokuly::spaces::v1::SetHandRaisedResponse& a, const ::tokuly::spaces::v1::SetHandRaisedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetHandRaisedResponse& a, const ::tokuly::spaces::v1::SetHandRaisedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetHangoutMutedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  if (value.muted != 0) obj["muted"] = toJsonValue(value.muted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetHangoutMutedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
  if (json.contains("muted")) fromJsonValue(json["muted"], out.muted);
}
inline bool operator==(const ::tokuly::spaces::v1::SetHangoutMutedRequest& a, const ::tokuly::spaces::v1::SetHangoutMutedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetHangoutMutedRequest& a, const ::tokuly::spaces::v1::SetHangoutMutedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetHangoutMutedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetHangoutMutedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
}
inline bool operator==(const ::tokuly::spaces::v1::SetHangoutMutedResponse& a, const ::tokuly::spaces::v1::SetHangoutMutedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetHangoutMutedResponse& a, const ::tokuly::spaces::v1::SetHangoutMutedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetPinRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetPinRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
}
inline bool operator==(const ::tokuly::spaces::v1::SetPinRequest& a, const ::tokuly::spaces::v1::SetPinRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetPinRequest& a, const ::tokuly::spaces::v1::SetPinRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetPinResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetPinResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
}
inline bool operator==(const ::tokuly::spaces::v1::SetPinResponse& a, const ::tokuly::spaces::v1::SetPinResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetPinResponse& a, const ::tokuly::spaces::v1::SetPinResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetReminderRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.remind != 0) obj["remind"] = toJsonValue(value.remind);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetReminderRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("remind")) fromJsonValue(json["remind"], out.remind);
}
inline bool operator==(const ::tokuly::spaces::v1::SetReminderRequest& a, const ::tokuly::spaces::v1::SetReminderRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetReminderRequest& a, const ::tokuly::spaces::v1::SetReminderRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SetReminderResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SetReminderResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
}
inline bool operator==(const ::tokuly::spaces::v1::SetReminderResponse& a, const ::tokuly::spaces::v1::SetReminderResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SetReminderResponse& a, const ::tokuly::spaces::v1::SetReminderResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::Space& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.host) obj["host"] = toJsonValue(*value.host);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  if (static_cast<int32_t>(value.end_reason) != 0) obj["endReason"] = toJsonValue(value.end_reason);
  if (value.listener_count != 0) obj["listenerCount"] = toJsonValue(value.listener_count);
  if (value.speaker_count != 0) obj["speakerCount"] = toJsonValue(value.speaker_count);
  if (value.hand_count != 0) obj["handCount"] = toJsonValue(value.hand_count);
  if (value.peak_listeners != 0) obj["peakListeners"] = toJsonValue(value.peak_listeners);
  if (value.total_listeners != 0) obj["totalListeners"] = toJsonValue(value.total_listeners);
  if (value.max_speakers != 0) obj["maxSpeakers"] = toJsonValue(value.max_speakers);
  if (value.pin) obj["pin"] = toJsonValue(*value.pin);
  if (!value.stage.empty()) obj["stage"] = toJsonValue(value.stage);
  if (value.reminder_count != 0) obj["reminderCount"] = toJsonValue(value.reminder_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  if (!value.friends_inside.empty()) obj["friendsInside"] = toJsonValue(value.friends_inside);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::Space& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
  if (json.contains("endReason")) fromJsonValue(json["endReason"], out.end_reason);
  if (json.contains("listenerCount")) fromJsonValue(json["listenerCount"], out.listener_count);
  if (json.contains("speakerCount")) fromJsonValue(json["speakerCount"], out.speaker_count);
  if (json.contains("handCount")) fromJsonValue(json["handCount"], out.hand_count);
  if (json.contains("peakListeners")) fromJsonValue(json["peakListeners"], out.peak_listeners);
  if (json.contains("totalListeners")) fromJsonValue(json["totalListeners"], out.total_listeners);
  if (json.contains("maxSpeakers")) fromJsonValue(json["maxSpeakers"], out.max_speakers);
  if (json.contains("pin")) fromJsonValue(json["pin"], out.pin);
  if (json.contains("stage")) fromJsonValue(json["stage"], out.stage);
  if (json.contains("reminderCount")) fromJsonValue(json["reminderCount"], out.reminder_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
  if (json.contains("friendsInside")) fromJsonValue(json["friendsInside"], out.friends_inside);
}
inline bool operator==(const ::tokuly::spaces::v1::Space& a, const ::tokuly::spaces::v1::Space& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::Space& a, const ::tokuly::spaces::v1::Space& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceBan& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.banned_by_id.empty()) obj["bannedById"] = toJsonValue(value.banned_by_id);
  if (value.banned_at.seconds != 0 || value.banned_at.nanos != 0) obj["bannedAt"] = toJsonValue(value.banned_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceBan& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("bannedById")) fromJsonValue(json["bannedById"], out.banned_by_id);
  if (json.contains("bannedAt")) fromJsonValue(json["bannedAt"], out.banned_at);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceBan& a, const ::tokuly::spaces::v1::SpaceBan& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceBan& a, const ::tokuly::spaces::v1::SpaceBan& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceCounts& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.listener_count != 0) obj["listenerCount"] = toJsonValue(value.listener_count);
  if (value.speaker_count != 0) obj["speakerCount"] = toJsonValue(value.speaker_count);
  if (value.hand_count != 0) obj["handCount"] = toJsonValue(value.hand_count);
  if (value.peak_listeners != 0) obj["peakListeners"] = toJsonValue(value.peak_listeners);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceCounts& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("listenerCount")) fromJsonValue(json["listenerCount"], out.listener_count);
  if (json.contains("speakerCount")) fromJsonValue(json["speakerCount"], out.speaker_count);
  if (json.contains("handCount")) fromJsonValue(json["handCount"], out.hand_count);
  if (json.contains("peakListeners")) fromJsonValue(json["peakListeners"], out.peak_listeners);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceCounts& a, const ::tokuly::spaces::v1::SpaceCounts& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceCounts& a, const ::tokuly::spaces::v1::SpaceCounts& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceInvitation& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  if (value.invited_by) obj["invitedBy"] = toJsonValue(*value.invited_by);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceInvitation& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
  if (json.contains("invitedBy")) fromJsonValue(json["invitedBy"], out.invited_by);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceInvitation& a, const ::tokuly::spaces::v1::SpaceInvitation& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceInvitation& a, const ::tokuly::spaces::v1::SpaceInvitation& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceInvite& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.invited_by_id.empty()) obj["invitedById"] = toJsonValue(value.invited_by_id);
  if (value.invited_at.seconds != 0 || value.invited_at.nanos != 0) obj["invitedAt"] = toJsonValue(value.invited_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceInvite& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("invitedById")) fromJsonValue(json["invitedById"], out.invited_by_id);
  if (json.contains("invitedAt")) fromJsonValue(json["invitedAt"], out.invited_at);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceInvite& a, const ::tokuly::spaces::v1::SpaceInvite& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceInvite& a, const ::tokuly::spaces::v1::SpaceInvite& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceParticipant& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.hand_raised_at.seconds != 0 || value.hand_raised_at.nanos != 0) obj["handRaisedAt"] = toJsonValue(value.hand_raised_at);
  if (value.stage_invited != 0) obj["stageInvited"] = toJsonValue(value.stage_invited);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  if (value.left_at.seconds != 0 || value.left_at.nanos != 0) obj["leftAt"] = toJsonValue(value.left_at);
  if (static_cast<int32_t>(value.leave_reason) != 0) obj["leaveReason"] = toJsonValue(value.leave_reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceParticipant& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("handRaisedAt")) fromJsonValue(json["handRaisedAt"], out.hand_raised_at);
  if (json.contains("stageInvited")) fromJsonValue(json["stageInvited"], out.stage_invited);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
  if (json.contains("leftAt")) fromJsonValue(json["leftAt"], out.left_at);
  if (json.contains("leaveReason")) fromJsonValue(json["leaveReason"], out.leave_reason);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceParticipant& a, const ::tokuly::spaces::v1::SpaceParticipant& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceParticipant& a, const ::tokuly::spaces::v1::SpaceParticipant& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceParticipantLeft& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceParticipantLeft& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceParticipantLeft& a, const ::tokuly::spaces::v1::SpaceParticipantLeft& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceParticipantLeft& a, const ::tokuly::spaces::v1::SpaceParticipantLeft& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceParticipantUpdated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.participant) obj["participant"] = toJsonValue(*value.participant);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceParticipantUpdated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("participant")) fromJsonValue(json["participant"], out.participant);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceParticipantUpdated& a, const ::tokuly::spaces::v1::SpaceParticipantUpdated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceParticipantUpdated& a, const ::tokuly::spaces::v1::SpaceParticipantUpdated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpacePin& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.pinned_at.seconds != 0 || value.pinned_at.nanos != 0) obj["pinnedAt"] = toJsonValue(value.pinned_at);
  if (!value.pinned_by_id.empty()) obj["pinnedById"] = toJsonValue(value.pinned_by_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpacePin& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("pinnedAt")) fromJsonValue(json["pinnedAt"], out.pinned_at);
  if (json.contains("pinnedById")) fromJsonValue(json["pinnedById"], out.pinned_by_id);
}
inline bool operator==(const ::tokuly::spaces::v1::SpacePin& a, const ::tokuly::spaces::v1::SpacePin& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpacePin& a, const ::tokuly::spaces::v1::SpacePin& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceReaction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.nonce.empty()) obj["nonce"] = toJsonValue(value.nonce);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceReaction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("nonce")) fromJsonValue(json["nonce"], out.nonce);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceReaction& a, const ::tokuly::spaces::v1::SpaceReaction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceReaction& a, const ::tokuly::spaces::v1::SpaceReaction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceUpdated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceUpdated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceUpdated& a, const ::tokuly::spaces::v1::SpaceUpdated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceUpdated& a, const ::tokuly::spaces::v1::SpaceUpdated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpaceViewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.inside != 0) obj["inside"] = toJsonValue(value.inside);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (value.hand_raised != 0) obj["handRaised"] = toJsonValue(value.hand_raised);
  if (value.stage_invited != 0) obj["stageInvited"] = toJsonValue(value.stage_invited);
  if (value.reminder_set != 0) obj["reminderSet"] = toJsonValue(value.reminder_set);
  if (value.invited != 0) obj["invited"] = toJsonValue(value.invited);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpaceViewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("inside")) fromJsonValue(json["inside"], out.inside);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("handRaised")) fromJsonValue(json["handRaised"], out.hand_raised);
  if (json.contains("stageInvited")) fromJsonValue(json["stageInvited"], out.stage_invited);
  if (json.contains("reminderSet")) fromJsonValue(json["reminderSet"], out.reminder_set);
  if (json.contains("invited")) fromJsonValue(json["invited"], out.invited);
}
inline bool operator==(const ::tokuly::spaces::v1::SpaceViewer& a, const ::tokuly::spaces::v1::SpaceViewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpaceViewer& a, const ::tokuly::spaces::v1::SpaceViewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpacesConfig& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.audio_enabled != 0) obj["audioEnabled"] = toJsonValue(value.audio_enabled);
  if (value.max_speakers != 0) obj["maxSpeakers"] = toJsonValue(value.max_speakers);
  if (value.max_cohosts != 0) obj["maxCohosts"] = toJsonValue(value.max_cohosts);
  if (value.max_listeners != 0) obj["maxListeners"] = toJsonValue(value.max_listeners);
  if (value.max_title_length != 0) obj["maxTitleLength"] = toJsonValue(value.max_title_length);
  if (value.max_tags != 0) obj["maxTags"] = toJsonValue(value.max_tags);
  if (value.max_schedule_days != 0) obj["maxScheduleDays"] = toJsonValue(value.max_schedule_days);
  if (value.host_grace_seconds != 0) obj["hostGraceSeconds"] = toJsonValue(value.host_grace_seconds);
  if (value.max_hangouts != 0) obj["maxHangouts"] = toJsonValue(value.max_hangouts);
  if (value.max_hangout_members != 0) obj["maxHangoutMembers"] = toJsonValue(value.max_hangout_members);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpacesConfig& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("audioEnabled")) fromJsonValue(json["audioEnabled"], out.audio_enabled);
  if (json.contains("maxSpeakers")) fromJsonValue(json["maxSpeakers"], out.max_speakers);
  if (json.contains("maxCohosts")) fromJsonValue(json["maxCohosts"], out.max_cohosts);
  if (json.contains("maxListeners")) fromJsonValue(json["maxListeners"], out.max_listeners);
  if (json.contains("maxTitleLength")) fromJsonValue(json["maxTitleLength"], out.max_title_length);
  if (json.contains("maxTags")) fromJsonValue(json["maxTags"], out.max_tags);
  if (json.contains("maxScheduleDays")) fromJsonValue(json["maxScheduleDays"], out.max_schedule_days);
  if (json.contains("hostGraceSeconds")) fromJsonValue(json["hostGraceSeconds"], out.host_grace_seconds);
  if (json.contains("maxHangouts")) fromJsonValue(json["maxHangouts"], out.max_hangouts);
  if (json.contains("maxHangoutMembers")) fromJsonValue(json["maxHangoutMembers"], out.max_hangout_members);
}
inline bool operator==(const ::tokuly::spaces::v1::SpacesConfig& a, const ::tokuly::spaces::v1::SpacesConfig& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpacesConfig& a, const ::tokuly::spaces::v1::SpacesConfig& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpacesEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_space_updated>(&value.event)) {
    if (alt->value) obj["spaceUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_participant_updated>(&value.event)) {
    if (alt->value) obj["participantUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_participant_left>(&value.event)) {
    if (alt->value) obj["participantLeft"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_counts>(&value.event)) {
    if (alt->value) obj["counts"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_reaction>(&value.event)) {
    if (alt->value) obj["reaction"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_speaker_muted>(&value.event)) {
    if (alt->value) obj["speakerMuted"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_stage_invitation>(&value.event)) {
    if (alt->value) obj["stageInvitation"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_space_invitation>(&value.event)) {
    if (alt->value) obj["spaceInvitation"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_hangout_updated>(&value.event)) {
    if (alt->value) obj["hangoutUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_hangout_removed>(&value.event)) {
    if (alt->value) obj["hangoutRemoved"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_hangout_presence>(&value.event)) {
    if (alt->value) obj["hangoutPresence"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::spaces::v1::SpacesEvent::Oneof_event_hangout_invitation>(&value.event)) {
    if (alt->value) obj["hangoutInvitation"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpacesEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceUpdated")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::SpaceUpdated>();
    fromJsonValue(json["spaceUpdated"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_space_updated{std::move(tmp)};
  }
  if (json.contains("participantUpdated")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::SpaceParticipantUpdated>();
    fromJsonValue(json["participantUpdated"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_participant_updated{std::move(tmp)};
  }
  if (json.contains("participantLeft")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::SpaceParticipantLeft>();
    fromJsonValue(json["participantLeft"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_participant_left{std::move(tmp)};
  }
  if (json.contains("counts")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::SpaceCounts>();
    fromJsonValue(json["counts"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_counts{std::move(tmp)};
  }
  if (json.contains("reaction")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::SpaceReaction>();
    fromJsonValue(json["reaction"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_reaction{std::move(tmp)};
  }
  if (json.contains("speakerMuted")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::SpeakerMuted>();
    fromJsonValue(json["speakerMuted"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_speaker_muted{std::move(tmp)};
  }
  if (json.contains("stageInvitation")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::StageInvitation>();
    fromJsonValue(json["stageInvitation"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_stage_invitation{std::move(tmp)};
  }
  if (json.contains("spaceInvitation")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::SpaceInvitation>();
    fromJsonValue(json["spaceInvitation"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_space_invitation{std::move(tmp)};
  }
  if (json.contains("hangoutUpdated")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::HangoutUpdated>();
    fromJsonValue(json["hangoutUpdated"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_hangout_updated{std::move(tmp)};
  }
  if (json.contains("hangoutRemoved")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::HangoutRemoved>();
    fromJsonValue(json["hangoutRemoved"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_hangout_removed{std::move(tmp)};
  }
  if (json.contains("hangoutPresence")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::HangoutPresence>();
    fromJsonValue(json["hangoutPresence"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_hangout_presence{std::move(tmp)};
  }
  if (json.contains("hangoutInvitation")) {
    auto tmp = std::make_unique<::tokuly::spaces::v1::HangoutInvitation>();
    fromJsonValue(json["hangoutInvitation"], *tmp);
    out.event = ::tokuly::spaces::v1::SpacesEvent::Oneof_event_hangout_invitation{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::spaces::v1::SpacesEvent& a, const ::tokuly::spaces::v1::SpacesEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpacesEvent& a, const ::tokuly::spaces::v1::SpacesEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::SpeakerMuted& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.muted_by_id.empty()) obj["mutedById"] = toJsonValue(value.muted_by_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::SpeakerMuted& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("mutedById")) fromJsonValue(json["mutedById"], out.muted_by_id);
}
inline bool operator==(const ::tokuly::spaces::v1::SpeakerMuted& a, const ::tokuly::spaces::v1::SpeakerMuted& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::SpeakerMuted& a, const ::tokuly::spaces::v1::SpeakerMuted& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::StageInvitation& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.invited != 0) obj["invited"] = toJsonValue(value.invited);
  if (value.invited_by) obj["invitedBy"] = toJsonValue(*value.invited_by);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::StageInvitation& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("invited")) fromJsonValue(json["invited"], out.invited);
  if (json.contains("invitedBy")) fromJsonValue(json["invitedBy"], out.invited_by);
}
inline bool operator==(const ::tokuly::spaces::v1::StageInvitation& a, const ::tokuly::spaces::v1::StageInvitation& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::StageInvitation& a, const ::tokuly::spaces::v1::StageInvitation& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::StartSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::StartSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
}
inline bool operator==(const ::tokuly::spaces::v1::StartSpaceRequest& a, const ::tokuly::spaces::v1::StartSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::StartSpaceRequest& a, const ::tokuly::spaces::v1::StartSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::StartSpaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  if (value.credentials) obj["credentials"] = toJsonValue(*value.credentials);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::StartSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
  if (json.contains("credentials")) fromJsonValue(json["credentials"], out.credentials);
}
inline bool operator==(const ::tokuly::spaces::v1::StartSpaceResponse& a, const ::tokuly::spaces::v1::StartSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::StartSpaceResponse& a, const ::tokuly::spaces::v1::StartSpaceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::TransferHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::TransferHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::spaces::v1::TransferHangoutRequest& a, const ::tokuly::spaces::v1::TransferHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::TransferHangoutRequest& a, const ::tokuly::spaces::v1::TransferHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::TransferHangoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::TransferHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
}
inline bool operator==(const ::tokuly::spaces::v1::TransferHangoutResponse& a, const ::tokuly::spaces::v1::TransferHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::TransferHangoutResponse& a, const ::tokuly::spaces::v1::TransferHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::TransferHostRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::TransferHostRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::spaces::v1::TransferHostRequest& a, const ::tokuly::spaces::v1::TransferHostRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::TransferHostRequest& a, const ::tokuly::spaces::v1::TransferHostRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::TransferHostResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::TransferHostResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
}
inline bool operator==(const ::tokuly::spaces::v1::TransferHostResponse& a, const ::tokuly::spaces::v1::TransferHostResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::TransferHostResponse& a, const ::tokuly::spaces::v1::TransferHostResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UnbanUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UnbanUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::spaces::v1::UnbanUserRequest& a, const ::tokuly::spaces::v1::UnbanUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::UnbanUserRequest& a, const ::tokuly::spaces::v1::UnbanUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UnbanUserResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UnbanUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::spaces::v1::UnbanUserResponse& a, const ::tokuly::spaces::v1::UnbanUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::UnbanUserResponse& a, const ::tokuly::spaces::v1::UnbanUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UpdateHangoutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hangout_id.empty()) obj["hangoutId"] = toJsonValue(value.hangout_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.members_can_invite) obj["membersCanInvite"] = toJsonValue(*value.members_can_invite);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UpdateHangoutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangoutId")) fromJsonValue(json["hangoutId"], out.hangout_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("membersCanInvite")) fromJsonValue(json["membersCanInvite"], out.members_can_invite);
}
inline bool operator==(const ::tokuly::spaces::v1::UpdateHangoutRequest& a, const ::tokuly::spaces::v1::UpdateHangoutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::UpdateHangoutRequest& a, const ::tokuly::spaces::v1::UpdateHangoutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UpdateHangoutResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hangout) obj["hangout"] = toJsonValue(*value.hangout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UpdateHangoutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hangout")) fromJsonValue(json["hangout"], out.hangout);
}
inline bool operator==(const ::tokuly::spaces::v1::UpdateHangoutResponse& a, const ::tokuly::spaces::v1::UpdateHangoutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::UpdateHangoutResponse& a, const ::tokuly::spaces::v1::UpdateHangoutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UpdateSpaceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.space_id.empty()) obj["spaceId"] = toJsonValue(value.space_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (value.set_tags != 0) obj["setTags"] = toJsonValue(value.set_tags);
  if (value.language) obj["language"] = toJsonValue(*value.language);
  if (value.audience) obj["audience"] = toJsonValue(*value.audience);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UpdateSpaceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("spaceId")) fromJsonValue(json["spaceId"], out.space_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("setTags")) fromJsonValue(json["setTags"], out.set_tags);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
}
inline bool operator==(const ::tokuly::spaces::v1::UpdateSpaceRequest& a, const ::tokuly::spaces::v1::UpdateSpaceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::UpdateSpaceRequest& a, const ::tokuly::spaces::v1::UpdateSpaceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::spaces::v1::UpdateSpaceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.space) obj["space"] = toJsonValue(*value.space);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::spaces::v1::UpdateSpaceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("space")) fromJsonValue(json["space"], out.space);
}
inline bool operator==(const ::tokuly::spaces::v1::UpdateSpaceResponse& a, const ::tokuly::spaces::v1::UpdateSpaceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::spaces::v1::UpdateSpaceResponse& a, const ::tokuly::spaces::v1::UpdateSpaceResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace spaces
}  // namespace tokuly

